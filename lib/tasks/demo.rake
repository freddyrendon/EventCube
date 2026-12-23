namespace :demo do
  desc "Remove visitor-made events older than a day and rebuild the demo events with fresh dates"
  task reset: :environment do
    purge = DemoSeed.storage_reachable?
    DemoSeed.reset!(purge_files: purge)
    puts "Demo reset: #{Event.where(seeded: true).count} demo events, #{Event.where(seeded: false).count} visitor events."
    puts "Photo storage isn't configured here, so visitors' old photos were kept for a later run." unless purge
  end
end
