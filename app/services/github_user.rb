class GithubUser
  ENDPOINT = "https://api.github.com/graphql".freeze
  YEARS_PER_REQUEST = 10
  CACHE_TTL = 12.hours

  class Error < StandardError; end

  REPOS_QUERY = <<~GQL.freeze
    query($login: String!, $cursor: String) {
      user(login: $login) {
        repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false) {
          pageInfo { hasNextPage endCursor }
          nodes { primaryLanguage { name } }
        }
      }
    }
  GQL

  CREATED_AT_QUERY = <<~GQL.freeze
    query($login: String!) { user(login: $login) { createdAt } }
  GQL

  attr_reader :login

  def initialize(login, token: ENV.fetch("GITHUB_TOKEN"))
    @login = login
    @token = token
  end

  def to_h
    Rails.cache.fetch("github_user/#{login.downcase}/stats", expires_in: CACHE_TTL) do
      { contributions: contributions, reposwithlang: repos_with_lang }
    end
  end

  def contributions
    @contributions ||= (created_year..Time.current.utc.year).each_slice(YEARS_PER_REQUEST).each_with_object({}) do |years, result|
      aliases = years.map { |year| year_alias(year) }.join("\n")
      user = graphql("query($login: String!) { user(login: $login) { #{aliases} } }", login: login).fetch("user")

      years.each do |year|
        result[:"y#{year}"] = user.dig("y#{year}", "contributionCalendar", "totalContributions")
      end
    end
  end

  def repos_with_lang
    @repos_with_lang ||= begin
      counts = Hash.new(0)
      cursor = nil

      loop do
        repos = graphql(REPOS_QUERY, login: login, cursor: cursor).dig("user", "repositories")
        repos["nodes"].each do |repo|
          counts[(repo.dig("primaryLanguage", "name") || "none").downcase.to_sym] += 1
        end

        break unless repos.dig("pageInfo", "hasNextPage")

        cursor = repos.dig("pageInfo", "endCursor")
      end

      counts.sort_by { |_, count| -count }.to_h
    end
  end

  def created_year
    @created_year ||= Time.zone.parse(
      graphql(CREATED_AT_QUERY, login: login).dig("user", "createdAt")
    ).year
  end

  private

  def year_alias(year)
    from = "#{year}-01-01T00:00:00Z"
    to = year == Time.current.utc.year ? Time.current.utc.iso8601 : "#{year}-12-31T23:59:59Z"

    %(y#{year}: contributionsCollection(from: "#{from}", to: "#{to}") { contributionCalendar { totalContributions } })
  end

  def graphql(query, variables = {})
    response = connection.post(nil, { query: query, variables: variables })
    body = response.body

    if body["errors"].present?
      raise Error, body["errors"].map { |e| e["message"] }.join("; ")
    end

    body.fetch("data")
  rescue Faraday::Error => e
    raise Error, "GitHub request failed: #{e.message}"
  end

  def connection
    @connection ||= Faraday.new(url: ENDPOINT) do |f|
      f.request :json
      f.response :json
      f.response :raise_error
      f.headers["Authorization"] = "Bearer #{@token}"
      f.headers["User-Agent"] = "github-user-stats"
      f.options.timeout = 15
      f.options.open_timeout = 5
    end
  end
end
