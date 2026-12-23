json.upcoming @upcoming, partial: "api/organizer/events/row", as: :event, locals: { stats: @stats }
json.past @past, partial: "api/organizer/events/row", as: :event, locals: { stats: @stats }
json.totals @totals
