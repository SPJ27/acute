class SlackProfile
  def self.fetch(slack_id)
    client = Slack::Web::Client.new(token: ENV.fetch("SLACK_USER_TOKEN"))
    profile = client.users_profile_get(user: slack_id).profile

    {
      "real_name"       => profile.real_name,
      "display_name"    => profile.display_name,
      "profile_picture" => profile.image_original
    }
  end
end
