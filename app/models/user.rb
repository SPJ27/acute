class User < ApplicationRecord
  validates :slack_id, presence: true, uniqueness: true
  after_create_commit :send_welcome
  after_destroy_commit :send_goodbye

  def send_welcome
    Rails.logger.info("Ok. Added #{slack_id} to the reviewing team!")
    SlackMessagesJob.perform_later(channel: slack_id,
     blocks: [
                {
                  "type": "section",
                  "text": {
                      "type": "mrkdwn",
                      "text": "Congratulations! You have been granted the *reviewer* role. You can review on <http://localhost:3000|Acute>."
                  }
                }
              ]
    )
  end

  def send_goodbye
    Rails.logger.info("Ok. Removed #{slack_id} from the reviewing team!")
    SlackMessagesJob.perform_later(
      channel: slack_id,
      text: "you have been removed from the review team. you can no longer review ships at localhost:3000",
     )
  end
end
