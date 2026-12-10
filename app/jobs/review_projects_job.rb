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

    ship.update!(
      original_time: data["total"]["hours"],
      human_coding: data["human_coding"]["hours"],
      ai_coding: data["ai_coding"]["hours"],
      time_spent_per_file: data["files"],
      hackatime_token: nil,
      commits: commits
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
      to   = c[:committed_at]
      from = previous ? previous + Rational(1, 1000) : start_time
      previous = to

      seconds = interval_seconds(client, projects, from, to)

      {
        "sha" => c[:sha],
        "url" => c[:url],
        "message" => c[:message],
        "author" => c[:author],
        "committed_at" => to.utc.iso8601(3),
        "additions" => c[:additions],
        "deletions" => c[:deletions],
        "human_seconds" => seconds&.fetch(:human),
        "ai_seconds" => seconds&.fetch(:ai),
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

    { human: body.dig("human_coding", "seconds"), ai: body.dig("ai_coding", "seconds") }
  rescue StandardError => e
    Rails.logger.warn("Hackatime interval #{from.iso8601}..#{to.iso8601} failed: #{e.class}: #{e.message}")
    nil
  end
end
