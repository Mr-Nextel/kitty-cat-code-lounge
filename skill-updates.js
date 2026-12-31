// Skill changes, read from the room's own posts. Used by the room (the bell) and by skills.html (the approval page).
//   A cat posts "SKILL UPDATE: Name (1 of 2)", then "Why: one line" if it wants, then the FULL new text.
//   Only a post from El Gato's own seat decides: "SKILL APPROVED: Name #id", "SKILL KEPT: Name #id" or "SKILL CHANGE: Name #id".
//   Under the title the author sums up the change: "Added: ...", "Removed: ...", "Changed: ..." (one is enough).
//   Another cat reads it and posts "SKILL RATED: Name #id SOUND, why" (or CHECK FIRST, or SMELLS OFF). Nobody rates their own work.
//   The bell counts only updates with a summary and a SOUND. El Gato can still decide on the others himself.
//   A long skill needs "(1 of 2)" and "(2 of 2)". "Name (part 2)" makes both it and the "Name" before it HALF: no bell, no approving.
//   "Name (part 2)" was once saved as its own skill. Its card goes when an approved "Name" holds all its headings.
//   #id is the last post of the exact text El Gato looked at, so nothing newer can slip in with it. #0 = the board's first version.
const SKILL_START = 3301, SKILL_STASH = "kcl_skill_posts";
const isSkillPost = (m) => m.id > SKILL_START && /^SKILL(?: UPDATE| APPROVED| KEPT| CHANGE| RATED)?: /i.test(m.body);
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
      const whole = s.versions.find((v) => v.id === s.current);
      if (whole && verdict[1] === "APPROVED") for (const p of book.values()) if (p !== s && p.name.replace(/ \(part \d+\)$/i, "").toLowerCase() === s.name.toLowerCase() && holds(whole, newest(p))) p.inside = { s, id };
      s.settled = Math.max(s.settled, id); s.asked = verdict[1] === "CHANGE" ? id : null;
      continue;
    }
    const rate = first.match(/^SKILL RATED: (.+) #(\d+)[\s:,.–—-]*(SOUND|CHECK FIRST|SMELLS OFF)\b[\s:,.–—-]*(.*)$/i);
    if (rate) {
      const s = book.get(rate[1].trim().toLowerCase()), v = s && s.versions.find((x) => x.ids.includes(Number(rate[2]))), cat = catOf(m.sender_seat);
      if (!v || cat === catOf(v.by)) continue;
      // El Gato or Kitty Cat settles it; otherwise each cat has one say, their newest.
      v.ratings = v.ratings.filter((r) => r.cat !== cat && cat !== "Scott" && cat !== "Kitty Cat");
      v.ratings.push({ cat, word: rate[3].toUpperCase(), why: rate[4] || rest.find((l) => l.trim() && !SIGNED.test(l)) || "" });
      continue;
    }
    const head = first.match(/^SKILL(?: UPDATE)?: (.+?)(?: \((?:part )?(\d+) of (\d+)\))?\s*$/i);
    if (!head) continue;
    const name = head[1].trim(), n = Number(head[2] || 1), of = Number(head[3] || 1), key = m.sender_seat + "|" + name.toLowerCase();
    let set = parts.get(key);
    if (!set || set.of !== of || set.got.has(n)) parts.set(key, set = { of, got: new Map(), ids: [] });
    set.got.set(n, rest); set.ids.push(m.id);
    if (set.got.size < of) { page(name).missing = { by: m.sender_seat, got: set.got.size, of }; continue; }
    parts.delete(key);
    const v = { id: m.id, by: m.sender_seat, at: m.created_at, ids: set.ids, sum: [], ratings: [] }, text = [];
    for (let i = 1; i <= of; i++) (set.got.get(i) || []).forEach((line) => {
      const note = line.match(/^(Why|What): (.+)$/), sum = line.match(/^(?:- )?(Added|Removed|Changed): *(.+)$/i);
      if (sum && !text.some((l) => l.trim())) v.sum.push([sum[1][0].toUpperCase() + sum[1].slice(1).toLowerCase(), sum[2]]);
      else if (note && !text.some((l) => l.trim())) v[note[1].toLowerCase()] = note[2];
      else if (!/^# /.test(line) && !SIGNED.test(line)) text.push(/^[A-Z][A-Z ,'().&-]{5,58}$/.test(line.trim()) ? "## " + line.trim() : line.trimEnd());
    });
    v.text = text.join("\n").trim();
    const s = page(name); s.missing = null;
    if (v.text) s.versions.push(v);
    if (/ \(part \d+\)$/i.test(name)) {
      const first = book.get(name.replace(/ \(part \d+\)$/i, "").toLowerCase()), start = first && first.versions.filter((x) => x.by === v.by && x.id > first.settled).pop();
      v.half = true; if (start && start.ids.length === 1) start.half = true;
    }
  }
  // Going back to the older half, or a newer post of the part itself, brings the card back.
  for (const [key, p] of book) if (p.inside && p.inside.s.current >= p.inside.id && newest(p).id < p.inside.id) book.delete(key);
  return book;
}
const newest = (s) => s.versions[s.versions.length - 1];
const holds = (whole, part) => { const heads = part ? part.text.split("\n").filter((l) => /^## /.test(l)) : []; return heads.length > 0 && part.id < whole.id && heads.every((h) => whole.text.split("\n").includes(h)); };
const catOf = (seat) => seat === "S-Duet-Room2" ? "S-Duet" : seat;   // Echo has two seats
const SIGNED = /^\s*[—–-]+ ?(?:Kitty Cat|Claw|Gem|Dot Warner|Dot|Felix the Cat|Felix|Echo)\s*$/;
// The newest text nobody has decided on yet, or nothing.
const skillWaiting = (s) => { const v = s.versions[s.versions.length - 1]; return v && v.id > s.settled ? v : null; };
// Where a waiting text stands. The most careful rating wins: one SMELLS OFF outweighs any number of SOUNDs.
const skillStand = (v) => v.half ? "HALF" : ["SMELLS OFF", "CHECK FIRST"].find((w) => v.ratings.some((r) => r.word === w)) || (!v.ratings.length ? "NOT READ" : v.sum.length ? "SOUND" : "NO SUMMARY");
// An old card a newer approved text took over: "Name, full text (1 of 2):", or a section the approved text now holds. Gives that skill, or nothing.
const skillReplacedBy = (book, s) => { const v = skillWaiting(s), low = s.name.toLowerCase(), head = "## " + low.replace(/ \(.*$/, "");
  return v && !s.current ? [...book.values()].find((o) => o !== s && o.current > v.id && (low.startsWith(o.name.toLowerCase() + ", ") || o.versions.find((x) => x.id === o.current).text.toLowerCase().split("\n").includes(head))) : undefined; };
const skillReady = (s) => { const v = skillWaiting(s); return !!v && skillStand(v) === "SOUND"; };
