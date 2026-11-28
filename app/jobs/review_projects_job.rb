class ReviewProjectsJob < ApplicationJob
  queue_as :default

  def perform(*args)
    ship_id = args[0][:ship_id]
    puts "Reviewing projects for ship with ID: #{ship_id}"
  end
end
