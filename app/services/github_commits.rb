require "net/http"
require "json"

class GithubCommits
  class Error < StandardError; end

  ENDPOINT = URI("https://api.github.com/graphql")

  QUERY = <<~GQL
    query($owner: String!, $name: String!, $since: GitTimestamp, $after: String) {
      repository(owner: $owner, name: $name) {
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100, since: $since, after: $after) {
                pageInfo { hasNextPage endCursor }
                nodes {
                  oid
                  url
                  messageHeadline
                  authoredDate
                  committedDate
                  additions
                  deletions
                  changedFilesIfAvailable
                  author { name avatarUrl(size: 64) user { login } }
                }
              }
            }
          }
        }
      }
    }
  GQL

  def self.parse_repo(github_url)
    m = github_url.to_s.match(%r{github\.com/([^/\s]+)/([^/\s#?]+)})
    raise Error, "Not a GitHub repo URL: #{github_url.inspect}" unless m
    [ m[1], m[2].delete_suffix(".git") ]
  end

  def self.to_timestamp(value)
    case value
    when nil
      nil
    when Integer, Float
      seconds = value > 100_000_000_000 ? value / 1000.0 : value # tolerate milliseconds
      Time.at(seconds).utc.iso8601
    when String
      parsed = Time.zone.parse(value) or raise Error, "Invalid start date: #{value.inspect}"
      parsed.utc.iso8601
    else
      value.to_time.utc.iso8601
    end
  rescue ArgumentError
    raise Error, "Invalid start date: #{value.inspect}"
  end

  def self.fetch(github_url, since: nil, max_pages: 10)
    owner, name = parse_repo(github_url)
    commits, cursor = [], nil
    since_iso = to_timestamp(since)

    max_pages.times do
      data = post(owner:, name:, since: since_iso, after: cursor)
      repo = data.dig("data", "repository") or raise Error, "Repo not found or not accessible"
      history = repo.dig("defaultBranchRef", "target", "history")
      break unless history

      commits.concat(history["nodes"].map { |n| normalize(n) })
      break unless history.dig("pageInfo", "hasNextPage")
      cursor = history.dig("pageInfo", "endCursor")
    end

    commits
  end

  def self.normalize(n)
    {
      sha: n["oid"],
      url: n["url"],
      message: n["messageHeadline"],
      author: n.dig("author", "user", "login") || n.dig("author", "name"),
      authored_at: n["authoredDate"],
      committed_at: n["committedDate"],
      additions: n["additions"],
      deletions: n["deletions"],
      files_changed: n["changedFilesIfAvailable"],
      author_avatar_url: n.dig("author", "avatarUrl")
    }
  end

  def self.post(variables)
    req = Net::HTTP::Post.new(ENDPOINT)
    req["Authorization"] = "Bearer #{ENV.fetch('GITHUB_TOKEN')}"
    req["Content-Type"] = "application/json"
    req.body = { query: QUERY, variables: variables }.to_json

    res = Net::HTTP.start(ENDPOINT.host, ENDPOINT.port, use_ssl: true, read_timeout: 20) { |h| h.request(req) }
    raise Error, "GitHub returned HTTP #{res.code}" unless res.is_a?(Net::HTTPSuccess)

    body = JSON.parse(res.body)
    raise Error, body["errors"].map { |e| e["message"] }.join("; ") if body["errors"]
    body
  end
end
