class SlackMessagesJob < ApplicationJob
  queue_as :default

  def perform(channel:, text: nil, blocks: nil)
    SlackNotifier.new.send_message(channel: "U0A4H78N1BR", text: text, blocks: blocks)
  end
end
