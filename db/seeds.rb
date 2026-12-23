# This file should contain all the record creation needed to seed the database with its default values.
# The data can then be loaded with the bundle exec rails db:seed command (or created alongside the database with db:setup).
#
# Examples:
#
#   movies = Movie.create([{ name: 'Star Wars' }, { name: 'Lord of the Rings' }])
#   Character.create(name: 'Luke', movie: movies.first)


Like.destroy_all
Event.destroy_all
puts "destroying all Events"
User.destroy_all
puts "destroying all Users"
Category.destroy_all

{
  1 => "Music", 2 => "Sports & Fitness", 3 => "Food & Drink", 4 => "Nightlife",
  5 => "Performing & Visual Arts", 6 => "Business", 7 => "Health", 8 => "Hobbies",
  9 => "Travel & Outdoor", 10 => "Community"
}.each { |id, title| Category.create!(id: id, title: title) }
ActiveRecord::Base.connection.reset_pk_sequence!("categories")
puts "created #{Category.count} categories"


demo = User.create!(first_name: "demo", last_name: "test", email: "demo@user.com", password: "demouser")
freddy = User.create!(first_name: "Freddy", last_name: "Rendon", email: "FreddyRendon@aio.com", password: "password")



Event.create!(
                host_id: demo.id,
                category_id: 1,
                event_title: "Electric Zoo Festival",
                event_body: "This is the biggest festival of the year in NYC.",
                venue_name: "Randall's Island Park",
                city: "New York",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 7).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 7).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 2,
                event_title: "New York Yankees",
                event_body: "Dont miss out on this ultimate rivalry Boston Red Sox vs The New York Yankees",
                venue_name: "The Bronx",
                city: "The Bronx",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 14).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 14).strftime("%Y-%m-%dT22:00")
)


Event.create!(
                host_id: demo.id,
                category_id: 3,
                event_title: "Wonder Pig Korean BBQ",
                event_body: "Bringing an AYCE (All You Can Eat) K-BBQ experience",
                venue_name: "LIC",
                city: "LIC",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 21).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 21).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 1,
                event_title: "Bad Bunny Baby",
                event_body: "Picante picante como un habanero!",
                venue_name: "Queens",
                city: "Queens",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 28).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 28).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 4,
                event_title: "230 5th rooftop",
                event_body: "Dance the night away",
                venue_name: "Manhattan",
                city: "Manhattan",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 35).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 35).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 3,
                event_title: "Williamsburg Bites Brooklyn Food Tour",
                event_body: "Explore and taste your way through Brooklyn",
                venue_name: "Brooklyn",
                city: "Brooklyn",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 42).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 42).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 1,
                event_title: "Rammstein",
                event_body: "du...du hast...du hast mich",
                venue_name: "East Rutherford",
                city: "East Rutherford",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 49).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 49).strftime("%Y-%m-%dT22:00")
)


Event.create!(
                host_id: demo.id,
                category_id: 2,
                event_title: "rpm raceway",
                event_body: "RPM Raceway is the ultimate all-electric indoor go-kart",
                venue_name: "East Farmingdale",
                city: "East Farmingdale",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 56).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 56).strftime("%Y-%m-%dT22:00")
)

Event.create!(
                host_id: demo.id,
                category_id: 4,
                event_title: "Mr purple",
                event_body: "On the Hotel Indigo's 15th floor",
                venue_name: "Manhattan",
                city: "Manhattan",
                time_zone: "America/New_York",
                starts_at_local: (Date.current + 63).strftime("%Y-%m-%dT19:00"),
                ends_at_local: (Date.current + 63).strftime("%Y-%m-%dT22:00")
)


## img filed seed to events
