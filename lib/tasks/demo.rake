namespace :demo do
  desc "Remove visitor-made events older than a day and rebuild the demo events with fresh dates"
  task reset: :environment do
    DemoSeed.reset!
    puts "Demo reset: #{Event.where(seeded: true).count} demo events, #{Event.where(seeded: false).count} visitor events."
  end
end
