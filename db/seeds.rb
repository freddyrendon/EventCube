# Demo users, categories and ~40 upcoming events. Safe to re-run.
# The demo account is demo@user.com / demouser.
DemoSeed.run!
puts "Seeded #{Category.count} categories and #{Event.where(seeded: true).count} demo events."
