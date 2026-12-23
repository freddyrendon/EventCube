// Formats event times in the event's own time zone (never the viewer's).

function parts(isoString, timeZone) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  return Object.fromEntries(fmt.formatToParts(new Date(isoString)).map((p) => [p.type, p.value]));
}

const dateOf = (p) => `${p.weekday}, ${p.month} ${p.day}`;
const clockOf = (p) => `${p.hour}:${p.minute}`;

export function formatEventDate(isoString, timeZone) {
  return dateOf(parts(isoString, timeZone));
}

export function formatEventTime(isoString, timeZone) {
  const p = parts(isoString, timeZone);
  return `${clockOf(p)} ${p.dayPeriod} ${p.timeZoneName}`;
}

export function formatEventRange(startIso, endIso, timeZone) {
  const s = parts(startIso, timeZone);
  const e = parts(endIso, timeZone);

  if (dateOf(s) !== dateOf(e)) {
    return `${dateOf(s)}, ${clockOf(s)} ${s.dayPeriod} – ${dateOf(e)}, ${clockOf(e)} ${e.dayPeriod} ${e.timeZoneName}`;
  }
  const startClock = s.dayPeriod === e.dayPeriod ? clockOf(s) : `${clockOf(s)} ${s.dayPeriod}`;
  return `${dateOf(s)} · ${startClock} – ${clockOf(e)} ${e.dayPeriod} ${e.timeZoneName}`;
}

// Zones offered in the event form. Each must be in Rails' ActiveSupport::TimeZone::MAPPING
// (checked by test/models/event_time_zones_test.rb).
export const TIME_ZONES = [
  ["America/New_York", "Eastern (New York)"],
  ["America/Chicago", "Central (Chicago)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Los_Angeles", "Pacific (Los Angeles)"],
  ["America/Juneau", "Alaska"],
  ["Pacific/Honolulu", "Hawaii (Honolulu)"],
  ["Europe/London", "London"],
];

export function defaultTimeZone(browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  return TIME_ZONES.some(([zone]) => zone === browserZone) ? browserZone : "America/New_York";
}
