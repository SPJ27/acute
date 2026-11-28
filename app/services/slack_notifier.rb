class SlackNotifier
  def initialize
    @client = Slack::Web::Client.new
  end

  def send_message(channel:, text: nil, blocks: nil)
    @client.chat_postMessage(channel: channel, text: text, blocks: blocks)
  end
end
