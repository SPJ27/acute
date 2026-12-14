class ReviewProjectsJob < ApplicationJob
  queue_as :default

  def perform(*args)
    ship_id = args[0][:ship_id]
    ship = Ship.find(ship_id)

    projects   = JSON.parse(ship.hackatime_projects)
    start_time = Time.at(ship.hackatime_start_date).utc
    end_time   = Time.at(ship.hackatime_end_date).utc

    hackatime_client = HackatimeClient.new(token: ship.hackatime_token)
    data = hackatime_client.ai_usage(
      start_date: ship.hackatime_start_date,
      end_date: ship.hackatime_end_date,
      projects: projects
    ).body

    commits = fetch_commits(ship, start_time, end_time)
    commits = attach_time(commits, hackatime_client, projects, start_time)

    commits_original_time = commits.sum { |c| c["total_seconds"].to_i }
    commits_adjusted_time = commits.sum { |c| c["adjusted_seconds"].to_i }
    commits_time_removed = commits_original_time - commits_adjusted_time

    total_adjusted_time = commits_adjusted_time - (2/3) * data["ai_coding"]["seconds"].to_i
    internal_audit_note = ""

    if commits_time_removed > 0
      internal_audit_note = "Coding time for each commit was limited to a maximum of 3 hours. #{(commits_time_removed / 3600.0).round(2)} hours were removed from the total coding time due to this adjustment."
    end
    if data["ai_coding"]["seconds"].to_i > 0
      internal_audit_note += " Removed #{(data["ai_coding"]["seconds"].to_i / 3600.0).round(2)} hours of AI coding time from Total Adjusted Time due to AI coding time being excluded from the final adjusted time."
    end

    cost = 0

    ship.update!(
      original_time: data["total"]["hours"],
      human_coding: data["human_coding"]["hours"],
      ai_coding: data["ai_coding"]["hours"],
      time_spent_per_file: data["files"],
      hackatime_token: nil,
      commits: commits,
      adjusted_time: total_adjusted_time/3600.0,
      internal_audit_note: internal_audit_note,
      automated_review_completed_at: Time.now.utc,
      manual_verification_status: "pending",
      automated_review_status: "completed",
      cost: cost
    )

    Rails.logger.info("Reviewed projects for ship #{ship_id}: #{commits.size} commits")
  end

  private

  def fetch_commits(ship, start_time, end_time)
    GithubCommits.fetch(ship.github_url, since: start_time)
                 .map { |c| c.merge(committed_at: Time.iso8601(c[:committed_at])) }
                 .select { |c| c[:committed_at] <= end_time }
                 .sort_by { |c| [ c[:committed_at], c[:sha] ] }
  end

  def attach_time(commits, client, projects, start_time)
    previous = nil

    commits.map do |c|
      to = c[:committed_at]
      from = previous || start_time
      previous = to

      seconds = interval_seconds(client, projects, from, to)

      human = seconds&.fetch(:human)&.to_i
      ai = seconds&.fetch(:ai)&.to_i

      total = human && ai ? human + ai : nil

      {
        "sha" => c[:sha],
        "url" => c[:url],
        "message" => c[:message],
        "author" => c[:author],
        "committed_at" => to.utc.iso8601(3),
        "additions" => c[:additions],
        "deletions" => c[:deletions],
        "human_seconds" => human,
        "ai_seconds" => ai,
        "total_seconds" => total,
        "adjusted_seconds" => total ? [10_800, total].min : nil,
        "author_avatar_url" => c[:author_avatar_url]
      }
    end
  end

  def interval_seconds(client, projects, from, to)
    return { human: 0, ai: 0 } if from >= to

    body = client.ai_usage(
      start_date: from.utc.iso8601(3),
      end_date: to.utc.iso8601(3),
      projects: projects
    ).body

    {
      human: body.dig("human_coding", "seconds"),
      ai: body.dig("ai_coding", "seconds")
    }
  rescue StandardError => e
    Rails.logger.warn("Hackatime interval #{from.iso8601}..#{to.iso8601} failed: #{e.class}: #{e.message}")
    nil
  end
end
