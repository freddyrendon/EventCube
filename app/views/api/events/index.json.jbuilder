json.events @search.results, partial: "api/events/event", as: :event
json.page @search.page
json.total_pages @search.total_pages
json.total_count @search.total_count
json.cities @search.cities
