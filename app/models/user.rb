class User < ApplicationRecord
  validates :provider, :uid, presence: true
  def self.from_omniauth(auth)
      user = find_or_initialize_by(provider: auth.provider, uid: auth.uid)
      user.name  = auth.info.name
      user.email = auth.info.email
      user.slack_id = auth.info.slack_id
      user.save!
      user
  end

  def set_admin!
    update!(admin: true)
  end

  def remove_admin!
    update!(admin: false)
  end
end
