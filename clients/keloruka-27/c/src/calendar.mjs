// Reads the cabin's calendars (Google + Airbnb iCal links) and writes only the booked dates, never names or notes.
// Usage: CAL_URLS="https://...ics https://...ics" node c/src/calendar.mjs [output folder]
// The links are private: give them as a secret on the server, never put them in this repository.
// Writes booked.json for the site and varatut.ics, both calendars in one link, for Mökkivuokra if it reads only one.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const next = (d, n = 1) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' });
const date = v => { const m = v.trim().match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z?))?$/); if (!m) throw Error('Unknown date ' + v); return m[7] ? local.format(new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`)) : `${m[1]}-${m[2]}-${m[3]}`; };
export function read(ics) {
  if (!/^\uFEFF?BEGIN:VCALENDAR/.test(ics) || !ics.includes('END:VCALENDAR')) throw Error('Not a complete calendar');
  return ics.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).flatMap(e => {
    const get = k => e.split('END:VEVENT')[0].match(new RegExp(`^${k}(?:;[^:\\r\\n]*)?:(.*)$`, 'm'))?.[1].trim();
    if (get('STATUS') === 'CANCELLED') return []; if (get('RRULE')) throw Error('Repeating events are not supported');
    const a = date(get('DTSTART') ?? ''), end = get('DTEND'), b = end ? date(end) : next(a); return [[a, b > a ? b : next(a)]];
  });
}
// one list without overlaps, and nothing older than yesterday
export const merge = (list, from) => list.filter(x => x[1] >= from).sort((x, y) => x[0] < y[0] ? -1 : 1).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a <= l[1]) { if (b > l[1]) l[1] = b; } else o.push([a, b]); return o; }, []);
export const write = list => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keloruka 27//Booked dates//EN', ...list.flatMap(([a, b]) => { const s = a.replaceAll('-', ''), e = b.replaceAll('-', ''); return ['BEGIN:VEVENT', `UID:${s}-${e}@keloruka27`, `DTSTAMP:${s}T000000Z`, `DTSTART;VALUE=DATE:${s}`, `DTEND;VALUE=DATE:${e}`, 'SUMMARY:Booked', 'END:VEVENT']; }), 'END:VCALENDAR', ''].join('\r\n');
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const urls = (process.env.CAL_URLS || '').split(/\s+/).filter(Boolean), out = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../site/assets'); if (!urls.length) throw Error('CAL_URLS is empty');
  // if any calendar fails, stop here: the old dates stay, so booked days never open by mistake
  const all = await Promise.all(urls.map(async (u, i) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error('HTTP ' + r.status); return read(await r.text()); } catch (e) { throw Error(`Calendar ${i + 1} could not be read: ${e.message}`); } }));
  const list = merge(all.flat(), next(local.format(new Date()), -1)); fs.writeFileSync(path.join(out, 'booked.json'), JSON.stringify(list) + '\n'); fs.writeFileSync(path.join(out, 'varatut.ics'), write(list)); console.log(`${list.length} booked periods`);
}
