class SlackProfile
  def initialize
    @client = Slack::Web::Client.new
  end

  def get_profile(slack_id)
    user = @client.users_profile_get(user: slack_id).profile
    { "real_name"=>user.real_name, "display_name"=>user.display_name, "profile_picture"=>user.image_original }
  end
end
