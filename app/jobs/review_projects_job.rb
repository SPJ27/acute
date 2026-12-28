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


    chat = RubyLLM.chat(
        model: "qwen/qwen3-32b",
        provider: :openai,
        assume_model_exists: true,
      )

    prompt = <<~PROMPT
        Do you think the time spent on each file is reasonable, given the project is #{ship.name} and is described as #{ship.description}? Please provide a 2-3 lines justification.#{' '}
        Total time spent: #{total_adjusted_time / 3600.0} hours
        Here is the time spent on each file:
        #{data["files"][1..20]}
        Provide me a JSON response with the following keys:
        {
          "justification": "Your justification here",
          "is_reasonable": true/false
          "adjusted_time": "Adjusted time in hours"
        }
        Do not be too harsh in your judgement, and consider that the project may have been done by a beginner. If you think the time spent is reasonable, please provide a justification for why it is reasonable. If you think the time spent is not reasonable, please provide a justification for why it is not reasonable and suggest an adjusted time that would be more reasonable.
      PROMPT

      response = chat.ask(prompt)
      original_response = response.raw.body

content = JSON.parse(
  response.content.gsub(/```json|```/, "").strip
)


    ship.update!(
      original_time: data["total"]["hours"],
      human_coding: data["human_coding"]["hours"],
      ai_coding: data["ai_coding"]["hours"],
      time_spent_per_file: data["files"],
      hackatime_token: nil,
      commits: commits,
      adjusted_time: content["adjusted_time"],
internal_audit_note: [ internal_audit_note, content["justification"] ].reject(&:blank?).join("\n\n"),
      automated_review_completed_at: Time.now.utc,
      manual_verification_status: "pending",
      automated_review_status: "completed",
      cost: original_response.dig("usage", "cost")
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
        "adjusted_seconds" => total ? [ 10_800, total ].min : nil,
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
