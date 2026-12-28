// Skill changes, read from the room's own posts. Used by the room (the bell) and by skills.html (the approval page).
//   A cat posts "SKILL UPDATE: Name (1 of 2)", then "Why: one line" if it wants, then the FULL new text.
//   Only a post from El Gato's own seat decides: "SKILL APPROVED: Name #id", "SKILL KEPT: Name #id" or "SKILL CHANGE: Name #id".
//   #id is the last post of the exact text El Gato looked at, so nothing newer can slip in with it. #0 = the board's first version.
const SKILL_START = 3301, SKILL_STASH = "kcl_skill_posts";
const isSkillPost = (m) => m.id > SKILL_START && /^SKILL(?: UPDATE| APPROVED| KEPT| CHANGE)?: /i.test(m.body);
function skillBook(posts) {
  const book = new Map(), parts = new Map();
  const page = (name) => { const key = name.toLowerCase(); if (!book.has(key)) book.set(key, { name, versions: [], current: 0, before: null, settled: 0, asked: null }); return book.get(key); };
  for (const m of posts) {
    const [first, ...rest] = m.body.split("\n"), verdict = first.match(/^SKILL (APPROVED|KEPT|CHANGE): (.+) #(\d+)\s*$/);
    if (verdict) {
      if (m.sender_seat !== "Scott") continue;
      const s = page(verdict[2].trim()), id = Number(verdict[3]);
      if (id && !s.versions.some((v) => v.id === id)) continue;
      if (verdict[1] === "APPROVED" && id !== s.current) { s.before = s.current; s.current = id; s.since = m.created_at; }
      s.settled = Math.max(s.settled, id); s.asked = verdict[1] === "CHANGE" ? id : null;
      continue;
    }
    const head = first.match(/^SKILL(?: UPDATE)?: (.+?)(?: \((?:part )?(\d+) of (\d+)\))?\s*$/i);
    if (!head) continue;
    const name = head[1].trim(), n = Number(head[2] || 1), of = Number(head[3] || 1), key = m.sender_seat + "|" + name.toLowerCase();
    let set = parts.get(key);
    if (!set || set.of !== of || set.got.has(n)) parts.set(key, set = { of, got: new Map() });
    set.got.set(n, rest);
    if (set.got.size < of) { page(name).missing = { by: m.sender_seat, got: set.got.size, of }; continue; }
    parts.delete(key);
    const v = { id: m.id, by: m.sender_seat, at: m.created_at }, text = [];
    for (let i = 1; i <= of; i++) (set.got.get(i) || []).forEach((line) => {
      const note = line.match(/^(Why|What): (.+)$/);
      if (note && !text.some((l) => l.trim())) v[note[1].toLowerCase()] = note[2];
      else if (!/^# /.test(line) && !SIGNED.test(line)) text.push(/^[A-Z][A-Z ,'().&-]{5,58}$/.test(line.trim()) ? "## " + line.trim() : line.trimEnd());
    });
    v.text = text.join("\n").trim();
    const s = page(name); s.missing = null;
    if (v.text) s.versions.push(v);
  }
  return book;
}
const SIGNED = /^\s*[—–-]+ ?(?:Kitty Cat|Claw|Gem|Dot Warner|Dot|Felix the Cat|Felix|Echo)\s*$/;
// The newest text nobody has decided on yet, or nothing.
const skillWaiting = (s) => { const v = s.versions[s.versions.length - 1]; return v && v.id > s.settled ? v : null; };
