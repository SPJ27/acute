class ReviewProjectsJob < ApplicationJob
  queue_as :default

  def perform(*args)
    ship_id = args[0][:ship_id]
    ship = Ship.find(ship_id)

    hackatime_client = HackatimeClient.new(token: ship.hackatime_token)
    hackatime_data = hackatime_client.ai_usage(start_date: "2026-10-01", projects: JSON.parse(ship.hackatime_projects))
    data = hackatime_data.body

    ship.update(
      original_time: data["total"]["hours"],
      human_coding: data["human_coding"]["hours"],
      ai_coding: data["ai_coding"]["hours"],
      time_spent_per_file: data["files"],
      hackatime_token: nil
    )

    ship.save
    puts "Reviewing projects for ship with ID: #{ship_id}"
  end
end
