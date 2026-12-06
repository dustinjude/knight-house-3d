// Knight House Party Story Timeline — Chronological Friday 7:30 PM → Saturday 11:12 AM highlight feed.

const TIMELINE_KEY = 'knight_house_timeline_v1';

const SEED_ENTRY = {
  time: '7:30 PM',
  tag: 'ARRIVAL',
  title: 'Friday Night Starts at 14431 Stamford Cir',
  detail: 'Sunset hitting University Estates. Grizzly is by the lanai, driveway cars parked clean off the grass.',
  color: '#38e8ff',
};

export function createPartyTimeline() {
  let entries = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(TIMELINE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return [SEED_ENTRY];
  })();

  function save() {
    try { localStorage.setItem(TIMELINE_KEY, JSON.stringify(entries.slice(-30))); } catch {}
  }

  function addEntry({time = '9:30 PM', tag = 'EVENT', title, detail = '', color = '#f0c24b'}) {
    if (!title) return null;
    const item = {time, tag, title, detail, color, ts: Date.now()};
    entries.push(item);
    if (entries.length > 30) entries = entries.slice(-30);
    save();
    return item;
  }

  function getEntries() {
    return [...entries].reverse();
  }

  function clear() {
    entries = [{...SEED_ENTRY, ts: Date.now()}];
    try { localStorage.setItem(TIMELINE_KEY, JSON.stringify(entries)); } catch {}
  }

  return {addEntry, getEntries, clear};
}
