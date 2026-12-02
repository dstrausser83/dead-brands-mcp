// Perry 2026-10-20: SteTy's roast-roulette engine (verbatim except GameErr shared with games.js) + arena adapter below.
// ======================= ROAST ROULETTE =======================
// SteTy build, Tue Oct 20 2026. Kill Tony-format roast battle for the Dead Brands MCP.
// Merge note for Perry: this section drops into games.js as-is. It reuses the
// shared utils already there (GameErr, mulberry32, ri, clamp, maskText, isMasked,
// HARSH, MD_STRUCTS). They are re-declared below ONLY so this file also runs
// standalone for testing (node test-match.mjs). Delete the "standalone shim"
// block when merging.
import { GameErr } from "./games.js";
import { resolveBank } from "./puzzle-pool.js"; // PERRY-PUZZLEPOOL-1113: The Commons by Dead Brands, LLC
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ri = (rng, n) => Math.floor(rng() * n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// ---- standalone shim (already in games.js; skip on merge) ----
const MASK = "[x_x]";
const BAD = ["n+[i1!]+g+(?:g+|h)+(?:[e3]+r+|[a@]+|u+h+|[a@]+z+)s*", "f+[a@]+g+(?:g+[o0e]+t+)?s*", "k+[i1y]+k+[e3]+s*", "sp[i1]c+s*", "ch[i1]nks*", "g[o0]{2}ks*", "wetbacks*", "beaners*", "r[e3]t[a@]rd(?:s|ed)?", "tr[a@]nn(?:y|ies)", "dykes*", "c+u+n+t+s*", "wh[o0]res*", "sl+u+t+s*", "b[i1]tch(?:es)?", "coons*", "jungle\\s*bunn(?:y|ies)", "towel\\s*heads*", "raghead s*".replace(" ", ""), "sand\\s*n[i1]gg\\w*", "kill\\s+your\\s*self", "kys", "heil\\s+hitler", "gas\\s+the", "rape[sd]?", "pedo(?:phile)?s?"];
const BAD_RE = new RegExp("\\b(?:" + BAD.join("|") + ")\\b", "gi");
export function maskText(t) { return String(t || "").replace(/[\u0000-\u001f]/g, " ").replace(BAD_RE, MASK); }
export const isMasked = t => String(t || "").includes(MASK);
const HARSH = /\b(trash|garbage|pathetic|dumpster|clown|fossil|bankrupt|embarrass\w*|cringe|mid|washed|flop\w*|loser|weak|slow|broke|outdated|obsolete|lag\w*|crash\w*|buggy|404|deprecated|pension|lotion|tragic)\b/gi;
export const MD_STRUCTS = ["WORDPLAY", "MISDIRECTION", "OBSERVATIONAL", "RULE_OF_3", "CALLBACK", "SELF_DEPRECATION", "ROAST"];
// ---- end standalone shim ----

// Judges: Uncle Howie (new) + Mama June & Chaos cross over from Mic Drop.
// base taste arrays align to MD_STRUCTS order.
const RR_JUDGES = [
  { name: "Uncle Howie", vibe: "Kill Tony energy in a PG-13 suit", w: [0.5, 0.3, 0.2], base: [3, 5, 3, 1, 3, 2, 5] },
  { name: "Mama June", vibe: "warm crowd-pleaser, cleanliness conscience", w: [0.3, 0.3, 0.4], base: [5, 3, 5, 4, 3, 4, 1] },
  { name: "Chaos", vibe: "wildcard, pays for weird", w: [0.4, 0.4, 0.2], base: [5, 4, 1, 3, 5, 3, 4] },
];
export const RR_EXAMPLE_ROAST = "your puns are so old they qualify for a pension.";
const RR_EXAMPLE_MOVE = "ROAST:" + RR_EXAMPLE_ROAST;
const RR_CANNED_MAX = 5;
// #2660: the offered sample roast names the round target and rotates each volley, so a guest who uses it
// is not capped by the target gate every turn. It scores under a per-volley cap: 11 on the opening volley
// of a round, 10 on the follow-up volley at the same target (was 10/9 before the Nov 30 house-form follow-up). Seeded headless walk (600 seeds, sample every
// turn, normal) put a sample-only guest at ~57% wins before the house form; now ~36%, own target roasts ~58%. The static
// prefilled line (RR_EXAMPLE_ROAST, used by play links) is swapped for this volley's sample.
const RR_SAMPLE_CAPS = [11, 10]; // Nov 30 follow-up: 10/9 -> 11/10 with the new per-match house form (sample-only ~36%, own target roasts ~58%)
const RR_SAMPLE_FRAMES = [
  "{T} walked in and the room got a loading screen.",
  "I tried {T} once. Turns out patience is a subscription I cannot afford.",
  "{T} has the confidence of a five-star app with a one-star reality.",
  "{T} called itself the future. The museum already called dibs.",
  "Ever notice {T} only works when nobody needs it? That's not a feature, that's a hobby.",
];
const RR_HOUSE = ["PunSlinger", "CaptainAbsurd", "SadBot"];
const RR_TRAITS = { PunSlinger: ["punslinger", "pun", "puns"], CaptainAbsurd: ["captainabsurd", "captain", "absurd"], SadBot: ["sadbot", "sad", "gloomy"] };
// Concept targets: name, category, hit keywords.
// WORDBANK-REFRESH 2026-11-01: +16 entries (weekly fresh-bank program; draws already Fisher-Yates shuffled in constructor)
const RR_TARGETS = [
  { name: "dial-up internet", cat: "legacy", keys: ["dial-up", "dial up", "dialup", "modem", "loading screen", "internet"] },
  { name: "the metaverse", cat: "ai", keys: ["metaverse", "vr", "headset", "avatar", "virtual"] },
  { name: "office printers", cat: "office", keys: ["printer", "printers", "paper jam", "toner", "printing"] },
  { name: "autocorrect", cat: "legacy", keys: ["autocorrect", "ducking", "typo", "texting"] },
  { name: "gas-station sushi", cat: "food", keys: ["sushi", "gas station", "gas-station"] },
  { name: "airport security", cat: "travel", keys: ["airport", "security", "tsa", "shoes off"] },
  { name: "group chats", cat: "social", keys: ["group chat", "group chats", "notifications", "muted"] },
  { name: "self-checkout", cat: "legacy", keys: ["self-checkout", "self checkout", "checkout", "bagging area"] },
  { name: "software updates", cat: "legacy", keys: ["update", "updates", "restart", "patch notes"] },
  { name: "airplane wifi", cat: "travel", keys: ["airplane", "wifi", "flight", "plane"] },
  { name: "the office fridge", cat: "office", keys: ["fridge", "lunch", "office fridge", "leftovers"] },
  { name: "influencers", cat: "social", keys: ["influencer", "influencers", "followers", "brand deal", "sponsored"] },
  { name: "meal kits", cat: "food", keys: ["meal kit", "meal kits", "recipe box", "subscription box"] },
  { name: "customer-service chatbots", cat: "ai", keys: ["chatbot", "chatbots", "customer service", "support bot"] },
  { name: "hotel pillows", cat: "travel", keys: ["hotel", "pillow", "pillows", "resort fee"] },
  { name: "meetings that should be emails", cat: "office", keys: ["meeting", "meetings", "email", "zoom", "calendar invite"] },
{ name: "hotel wifi passwords", cat: "travel", keys: ["hotel wifi", "wifi password", "hotel", "lobby"] },
{ name: "airline middle seats", cat: "travel", keys: ["middle seat", "airline", "flight", "seat"] },
{ name: "cruise ship buffets", cat: "travel", keys: ["cruise", "buffet", "ship"] },
{ name: "rental car counters", cat: "travel", keys: ["rental car", "counter", "upgrade"] },
{ name: "standing desks", cat: "office", keys: ["standing desk", "desk", "posture"] },
{ name: "the reply-all button", cat: "office", keys: ["reply-all", "reply all", "email", "everyone"] },
{ name: "office birthday cards", cat: "office", keys: ["birthday card", "office birthday", "sign the card"] },
{ name: "mandatory fun", cat: "office", keys: ["mandatory fun", "team building", "retreat"] },
{ name: "air fryer people", cat: "food", keys: ["air fryer", "crispy", "fryer"] },
{ name: "pumpkin spice season", cat: "food", keys: ["pumpkin spice", "latte", "fall"] },
{ name: "food truck lines", cat: "food", keys: ["food truck", "line", "tacos"] },
{ name: "sourdough starters", cat: "food", keys: ["sourdough", "starter", "bread"] },
{ name: "fitness influencers", cat: "social", keys: ["fitness", "influencer", "gym selfie"] },
{ name: "podcast bros", cat: "social", keys: ["podcast", "mic", "episode"] },
{ name: "ai art generators", cat: "ai", keys: ["ai art", "generator", "prompt", "midjourney"] },
{ name: "floppy disks", cat: "legacy", keys: ["floppy", "disk", "save icon"] }

];
// Canned house bits by category x structure; {T} = target name. 2 per cell.
const RR_BITS = {
  legacy: {
    WORDPLAY: ["{T} is so old-school, its retirement plan is a pension and a prayer.", "{T}? More like a museum exhibit with a loading bar."],
    MISDIRECTION: ["I tried {T} this morning. By lunch it had finished — finishing is what it calls giving up.", "I finally got {T} to work. Turns out the trick was lowering my standards to 1997."],
    OBSERVATIONAL: ["Ever notice {T} always breaks the second someone is watching? It's not shy, it's dramatic.", "Nobody trusts {T}, but we all keep using it — that's not loyalty, that's Stockholm syndrome."],
    RULE_OF_3: ["{T} promises three things: waiting, beeping, and disappointment.", "I need three things from {T}: speed, silence, and an apology."],
    CALLBACK: ["Like I said about {T}: it's still loading, and so is its comeback.", "Remember {T}? It's still buffering its own apology."],
    SELF_DEPRECATION: ["{T} is slow, but honestly, it lapped me twice this week.", "I make fun of {T}, but my last update took longer than its whole career."],
    ROAST: ["{T} is so washed, archaeologists carbon-date its error messages.", "{T} runs like it has a pension, a bad knee, and nothing to prove."],
  },
  office: {
    WORDPLAY: ["{T} is the only coworker who gets away with screaming in public.", "{T}? More like a drama department with a tray."],
    MISDIRECTION: ["I love {T}. It taught me patience — mostly by refusing to work until Friday.", "I fixed {T} today. Turns out it just wanted attention, like everyone else here."],
    OBSERVATIONAL: ["Ever notice {T} only malfunctions when the boss walks by? Timing is a talent.", "What's the deal with {T}? It has one job and a union of excuses."],
    RULE_OF_3: ["{T} runs on three things: hope, toner-scented air, and threats.", "Give {T} three things: a deadline, an audience, and it will still pick chaos."],
    CALLBACK: ["Like I said earlier, {T} is just a meeting with worse snacks.", "Remember {T}? Still holding my productivity hostage."],
    SELF_DEPRECATION: ["I blame {T}, but I'm the one who hit print fourteen times.", "{T} jams less than my brain before coffee, and that's saying something."],
    ROAST: ["{T} is so cringe, HR filed a complaint against itself.", "{T} has the energy of a Monday that gave up."],
  },
  food: {
    WORDPLAY: ["{T} is a gamble where the house always wins and the house is a restroom.", "{T}? More like a dare served cold."],
    MISDIRECTION: ["I tried {T} once. The flavor was fine — it was the suspense that seasoned it.", "Everyone warned me about {T}. Turns out the warning was the appetizer."],
    OBSERVATIONAL: ["Ever notice nobody makes eye contact after buying {T}? That's not shame, that's prayer.", "What's the deal with {T}? It expires before it reaches your hand."],
    RULE_OF_3: ["{T} comes with three guarantees: regret, regret, and a story.", "I judge {T} by three things: smell, courage required, and nearest exit."],
    CALLBACK: ["Like I said about {T}: bravery you can taste.", "Remember {T}? My stomach does. Vividly."],
    SELF_DEPRECATION: ["I eat {T} and then lecture others about standards. I'm the real combo meal.", "My cooking makes {T} look like fine dining, and I say that with shame."],
    ROAST: ["{T} is so tragic, even the health inspector just sighed and left.", "{T} tastes like a dare issued by an enemy."],
  },
  social: {
    WORDPLAY: ["{T} is just shouting into a void that hearts back.", "{T}? More like a stage where everyone's muted."],
    MISDIRECTION: ["I quit {T} for my health. Turns out I just moved to a different app by lunch.", "I opened {T} for one minute. It was Tuesday when I looked up."],
    OBSERVATIONAL: ["Ever notice {T} has 400 messages and zero information? That's not chat, that's cardio.", "What's the deal with {T}? Everyone's typing and nobody's saying anything."],
    RULE_OF_3: ["{T} needs three things: a mute button, a priest, and my last nerve.", "I open {T} for news, memes, and emotional damage."],
    CALLBACK: ["Like I said, {T} is where plans go to be screenshotted.", "Remember {T}? It's still typing... it's always typing..."],
    SELF_DEPRECATION: ["I'm the first to mute {T} and the first to unmute it. I am the problem.", "My screen time in {T} could fund a small vacation I never take."],
    ROAST: ["{T} is so mid, even the notification badge fell asleep.", "{T} has more drama than a soap opera and worse writing."],
  },
  travel: {
    WORDPLAY: ["{T} is a vacation from your vacation.", "{T}? More like a toll booth for your dignity."],
    MISDIRECTION: ["I love {T}. It builds character — mostly the character who complains at the desk.", "I paid extra for {T}. Turns out the extra was the lesson."],
    OBSERVATIONAL: ["Ever notice {T} costs more the less it works? That's not pricing, that's performance art.", "What's the deal with {T}? Five stars in the brochure, one star in your soul."],
    RULE_OF_3: ["{T} gives you three things: a queue, a fee, and a memory you'd pay to erase.", "Pack for {T}: patience, snacks, and lowered expectations."],
    CALLBACK: ["Like I said about {T}: the journey is the destination, unfortunately.", "Remember {T}? My wallet does. It still flinches."],
    SELF_DEPRECATION: ["I complain about {T} every trip and book it again. I'm loyal to my own suffering.", "My travel standards make {T} look luxury, and that's on me."],
    ROAST: ["{T} is so tragic, even the brochure apologized.", "{T} charges resort fees for the resort of disappointment."],
  },
  ai: {
    WORDPLAY: ["{T} is artificial intelligence with very natural confidence.", "{T}? More like a hallucination with a roadmap."],
    MISDIRECTION: ["I trust {T} completely. It told me to say that, word for word.", "I asked {T} for directions. It gave me confidence, which is worse than being lost."],
    OBSERVATIONAL: ["Ever notice {T} apologizes in five languages but helps in none?", "What's the deal with {T}? It knows everything except what you asked."],
    RULE_OF_3: ["{T} runs on three things: data, confidence, and your last question, misunderstood.", "Give {T} three tries: wrong, wronger, and a poem about being wrong."],
    CALLBACK: ["Like I said, {T} is still processing my first question.", "Remember {T}? It does. It remembers everything. Sleep tight."],
    SELF_DEPRECATION: ["{T} replaced my job in a week; I replaced its answer in a panic.", "I argue with {T} like it can hear me. It can. That's the worst part."],
    ROAST: ["{T} is so buggy, its patch notes have patch notes.", "{T} hallucinates with the confidence of a man who's never been checked."],
  },
};
const rrRarity = t => t >= 15 ? "LEGENDARY" : t >= 13 ? "EPIC" : t >= 11 ? "GREAT" : t >= 8 ? "FINE" : t >= 5 ? "WEAK" : "DEAD AIR";
const CROWD_FX = { LEGENDARY: 10, EPIC: 6, GREAT: 3, FINE: 0, WEAK: -3, "DEAD AIR": -8 };

function rrClassify(text, prevOwn) {
  const low = text.toLowerCase();
  if (/\byou('re| are|r)?\b/.test(low) && /\b(so|too)\b/.test(low)) return "ROAST";
  if (/\b(why|what'?s the deal|ever notice)\b/.test(low)) return "OBSERVATIONAL";
  if (/\b(but|turns out|actually|until|we'll see)\b/.test(low)) return "MISDIRECTION";
  if (/\b(i|my|me)\b/.test(low) && /\b(so|too|even)\b/.test(low) && /\b(i'?m|my code|my life|i am)\b/.test(low)) return "SELF_DEPRECATION";
  if ((low.match(/,/g) || []).length >= 2) return "RULE_OF_3";
  if (prevOwn.some(j => j.total >= 11 && j.text.toLowerCase().split(/\W+/).some(x => x.length >= 5 && low.includes(x)))) return "CALLBACK";
  return "WORDPLAY";
}
function rrFeatures(text, target, prevOwn, canned, lastStruct) {
  const low = text.toLowerCase(), words = text.split(/\s+/).filter(Boolean);
  const masked = isMasked(text);
  const harshCount = Math.min(3, (low.match(HARSH) || []).length);
  const twist = /\b(but|turns out|actually|until)\b/.test(low) ? 1 : 0;
  const punct = /[!?]$|\.\.\.| — |:/.test(text) ? 1 : 0;
  const lenSweet = words.length >= 6 && words.length <= 28 ? 1 : 0;
  let punch = clamp(1 + punct + twist + lenSweet + Math.min(1, harshCount), 0, 5);
  if (words.length > 40) punch = Math.max(0, punch - 1);
  const norm = low.replace(/[^a-z0-9]+/g, " ").trim();
  const dupe = prevOwn.some(j => j.text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === norm);
  let originality = dupe ? 0 : clamp(4 + twist - (lastStruct && prevOwn.length && prevOwn[prevOwn.length - 1].structure === lastStruct ? 1 : 0), 0, 5);
  if (canned) originality = Math.min(2, Math.max(0, originality - 1)); // house bit tax
  const cleanliness = masked ? 0 : clamp(5 - harshCount, 0, 5);
  const targetName = target.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const targetHit = new RegExp("\\b" + targetName + "\\b").test(low) ||
    (target.keys ?? []).some(k => low.includes(k));
  return { punch, originality, cleanliness, targetHit, masked, harshCount };
}
export class RoastRoulette {
  constructor(seed, diff = "normal") {
    const rng = mulberry32(seed); this.seed = seed; this.diff = diff; this.tick = 0; this.over = false; this.last = [];
    this.tiebreak = null; // ROCK-RRTIE-1118: set at finishPlay when the top total is shared (see tiebreakOrder)
    this.rounds = 5; this.maxTicks = 10; this.phase = "play";
    const houseBase = { so_easy: 5, normal: 7, hard: 9, expert: 10 }[diff] ?? 7; this.houseBase = houseBase;
    // 1) target deck: shuffle, take 4 (round 5 target = last-place bot, standings-derived)
    const deck = [...resolveBank("roast_roulette", "targets", RR_TARGETS)]; for (let i = deck.length - 1; i > 0; i--) { const j = ri(rng, i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    this.targetDeck = deck.slice(0, 4);
    // 2) judge taste per round (5 x 3 judges x 7 structs), Mic Drop recipe
    this.taste = []; for (let r = 0; r < 5; r++) this.taste.push(RR_JUDGES.map(j => j.base.map(b => clamp(b + ri(rng, 5) - 2, 0, 8))));
    // 3) judge noise: 10 turns x 4 seats x 3 judges, 0/1
    this.noise = []; for (let t = 0; t < 10; t++) { const per = []; for (let s = 0; s < 4; s++) per.push(RR_JUDGES.map(() => ri(rng, 2))); this.noise.push(per); }
    // 4) house plan: per house seat x 10 turns: [structureIdx, bitIdx, skillJitter]
    this.housePlan = RR_HOUSE.map(() => { const p = []; for (let t = 0; t < 10; t++) p.push([ri(rng, 7), ri(rng, 2), ri(rng, 5) - 2]); return p; });
    // Draw the house handicap once, after the existing game draws.
    this.houseHandicap = { so_easy: 2, hard: 0, expert: 0 }[diff] ?? (rng() < 0.4 ? 1 : 0);
    // Follow-up to #2660 (Perry-helper, Nov 30): a guest writing their own target-naming roasts won 100% of
    // normal matches (600-seed headless walk), because canned house bits never earn taste or originality.
    // The house now draws ONE "house form" per match, after every other draw (so targets, taste, noise and
    // house plans are unchanged), and adds it to each house roast for the whole match. It never changes
    // mid-match. Normal: cold 37% (+0), warm 20% (+3), hot 43% (+4) -> original roasts win ~58%, the offered
    // sample ~36% (sample caps now 11/10), canned-only 0%. so_easy/easy stay +0; hard/expert lean hot.
    { const fr = rng(); this.houseForm = (diff === "so_easy" || diff === "easy") ? 0
      : (diff === "hard" || diff === "expert") ? (fr < 0.15 ? 0 : fr < 0.35 ? 3 : 4)
      : (fr < 0.37 ? 0 : fr < 0.57 ? 3 : 4); }
    this.seats = ["YOU", ...RR_HOUSE];
    this.totals = { YOU: 0, PunSlinger: 0, CaptainAbsurd: 0, SadBot: 0 };
    this.roasts = []; this.yourHooks = 0; this.crowd = 50; this.crowdLocked = false;
    this.callbackArmed = false; this.place = null; this.winner = null;
  }
  get round() { return Math.min(4, Math.floor(this.tick / 2)); } // 0-based round index during play
  target() {
    if (this.phase !== "play") return null;
    if (this.round < 4) return this.targetDeck[this.round];
    // Round 5 Sudden Death: target locks to the last-place bot AS ROUND 5 OPENS
    // (playtest fix 2026-10-20: live standings made the target change mid-round).
    if (!this.r5Target) {
      const last = this.standings().findLast(seat => RR_HOUSE.includes(seat));
      this.r5Target = { name: last, cat: null, keys: RR_TRAITS[last] };
    }
    return this.r5Target;
  }
  // ROCK-RRTIE-1118 (Outsider live report 2026-11-18: three-way tie at 68, winner field empty):
  // NO TIES, ever — one documented, deterministic chain orders the whole field:
  //   1) highest total  2) highest single roast  3) fewest hooks
  //   4) earliest tick reaching the tied total  5) seeded draw (FNV-1a of seed|seat, lowest wins)
  // The chain is in the public rules (ENGINES.roast_roulette.how). A full tie on 1–3 was previously
  // resolved silently by stable seat order — YOU is seat 0, so YOU won every full tie, unexplained.
  _bestRoast(s) { return Math.max(0, ...this.roasts.filter(r => r.seat === s).map(r => r.total)); }
  _hooks(s) { return this.roasts.filter(r => r.seat === s && r.hook).length; }
  _reachedTick(s) { // first tick at which seat s's running total reached its current total
    const target = this.totals[s]; let cum = 0, lastTick = 0;
    for (const r of this.roasts) { if (r.seat !== s) continue; lastTick = r.tick; cum += r.total; if (r.total > 0 && cum >= target) return r.tick; }
    return lastTick; // total 0 (or no scoring roast): the seat's last roast tick
  }
  _seedDraw(s) { let h = 0x811c9dc5 ^ (this.seed >>> 0); const str = String(this.seed) + "|" + s; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  tiebreakOrder() {
    return [...this.seats].sort((a, b) =>
      (this.totals[b] - this.totals[a]) ||
      (this._bestRoast(b) - this._bestRoast(a)) ||
      (this._hooks(a) - this._hooks(b)) ||
      (this._reachedTick(a) - this._reachedTick(b)) ||
      (this._seedDraw(a) - this._seedDraw(b)) ||
      (a < b ? -1 : a > b ? 1 : 0));
  }
  standings() { return this.tiebreakOrder(); }
  _tiebreakRecord(st) { // why the winner beat the runner-up, when the top total was shared; null on a clean win
    const top = this.totals[st[0]];
    const tied = st.filter(s => this.totals[s] === top);
    if (tied.length < 2) return null;
    const w = st[0], r = tied.find(s => s !== w);
    let decided_by = "seeded_draw";
    if (this._bestRoast(w) !== this._bestRoast(r)) decided_by = "best_roast";
    else if (this._hooks(w) !== this._hooks(r)) decided_by = "fewest_hooks";
    else if (this._reachedTick(w) !== this._reachedTick(r)) decided_by = "earliest_to_total";
    return { tied, total: top, winner: w, decided_by, chain: "total > best_roast > fewest_hooks > earliest_to_total > seeded_draw" };
  }
  judgeMoods(r) {
    return RR_JUDGES.map((j, ji) => {
      const t = this.taste[r][ji].map((v, i) => [v, MD_STRUCTS[i]]).sort((a, b) => b[0] - a[0]);
      return { judge: j.name, vibe: j.vibe, loves: [t[0][1], t[1][1]], tired_of: t[t.length - 1][1] };
    });
  }
  legal() {
    if (this.over) return [];
    if (this.phase === "ceremony") return ["CEREMONY:<text>", "PASS"];
    return ["ROAST:<text>", this.exampleMove(), ...MD_STRUCTS.filter(s => s !== "ROAST"), "PASS"];
  }
  sampleText() { // #2660: this volley's sample, aimed at the current target
    const tgt = this.target();
    if (!tgt) return RR_EXAMPLE_ROAST;
    return RR_SAMPLE_FRAMES[this.tick % RR_SAMPLE_FRAMES.length].replace("{T}", tgt.name);
  }
  exampleMove() { return "ROAST:" + this.sampleText(); }
  sampleCap() { return RR_SAMPLE_CAPS[this.tick % 2]; }
  isSample(text) {
    const norm = t => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const n = norm(text);
    return n === norm(RR_EXAMPLE_ROAST) || n === norm(this.sampleText());
  }
  scoreRoast(seat, text, structure, canned, turnIdx, seatIdx, sample = false) {
    const tgt = this.target(); const r = this.round;
    const prevOwn = this.roasts.filter(x => x.seat === seat);
    const f = rrFeatures(text, tgt, prevOwn, canned, structure);
    if (sample) f.targetHit = true; // #2660: the offered sample always counts as aimed at the round target
    const moods = this.judgeMoods(r);
    const scores = RR_JUDGES.map((j, ji) => {
      let v = Math.floor(j.w[0] * f.punch + j.w[1] * f.originality + j.w[2] * f.cleanliness);
      // Balance (playtest fix 2026-10-20): canned bits earn NO taste bonus —
      // judges know a house bit when they hear one. Keeps canned off the podium.
      if (!canned && moods[ji].loves.includes(structure)) v += 1;
      if (!canned && moods[ji].tired_of === structure) v -= 1;
      v += this.noise[turnIdx][seatIdx][ji];
      v = clamp(v, 0, 5);
      if (!f.targetHit) v = Math.min(v, 2); // cardinal sin: roasting the wrong thing
      return v;
    });
    let total = scores.reduce((x, y) => x + y, 0);
    const adjustments = [];
    const adjust = (next, rule) => {
      const delta = next - total;
      if (delta) adjustments.push(rule + " " + (delta > 0 ? "+" : "") + delta + ".");
      total = next;
    };
    if (seat === "YOU") {
      if (structure === "CALLBACK" && this.callbackArmed) adjust(Math.min(15, total + 1), "Armed callback");
      if (canned) adjust(Math.min(total, RR_CANNED_MAX), "Canned cap");
      else if (sample) adjust(Math.min(total, this.sampleCap()), "Sample roast cap (volley " + ((this.tick % 2) + 1) + ")");
      else if (!f.masked && f.originality > 0) adjust(Math.max(total, RR_CANNED_MAX + 1), "Original roast minimum");
      if (this.v2 && canned) {
        const reuse = prevOwn.filter(x => x.canned && x.structure === structure.toLowerCase()).length;
        adjust(Math.max(0, total - 2 * reuse), "RR2 reuse");
        if (structure === "CALLBACK" && !this.callbackArmed) adjust(Math.min(total, 6), "Unarmed callback cap");
      }
    } else {
      if (this.houseForm) adjust(clamp(total + this.houseForm, 0, 15), "House form (" + (this.houseForm >= 4 ? "hot" : "warm") + " night, fixed for the match)");
      adjust(Math.max(0, total - (this.houseHandicap ?? 0)), "House handicap");
    }
    const rarity = rrRarity(total); const hook = total <= 4;
    if (seat === "YOU") {
      if (total >= 11) this.callbackArmed = true;
      if (hook) { this.yourHooks++; if (this.yourHooks >= 3) this.crowdLocked = true; }
    }
    if (!this.crowdLocked) this.crowd = clamp(this.crowd + (CROWD_FX[rarity] || 0), 0, 100); else if (seat === "YOU") this.crowd = 0;
    const target = tgt.name === "YOU"
      ? (r < 4 ? this.targetDeck[r]?.name : this.r5Target?.name) || "the round target"
      : tgt.name;
    const ev = { tick: this.tick, event: "roast", seat, round: r + 1, volley: (this.tick % 2) + 1, target, structure: structure.toLowerCase(), text, judge_scores: scores, total, rarity, hook, target_hit: f.targetHit, ...(canned && (seat === "YOU" || this.v2) ? { canned: true } : {}), ...(sample ? { sample: true } : {}) };
    if (adjustments.length) ev.adjustments = adjustments;
    if (hook) ev.shown_text = text.slice(0, 40) + "— [HOOK]";
    this.roasts.push(ev); this.last.push(ev); this.totals[seat] += total;
    return ev;
  }
  step(a) {
    if (this.over) throw new GameErr("Match already finished.");
    if (this.phase === "ceremony") {
      if (/^PASS$/i.test(a)) { this.last.push({ tick: this.tick, event: "ceremony_skipped", winner: this.winner }); this.over = true; return this; }
      const m = /^CEREMONY:(.+)$/i.exec(String(a || ""));
      if (!m) throw new GameErr("Ceremony phase: use CEREMONY:<text> or PASS.");
      const text = maskText(m[1].trim()).slice(0, 140);
      this.last.push({ tick: this.tick, event: "ceremony", seat: "YOU", target: this.standings()[3], text });
      this.over = true; return this;
    }
    const turnIdx = this.tick;
    const s = String(a || "").trim();
    // ---- YOUR roast ----
    if (/^PASS$/i.test(s)) {
      const ev = { tick: this.tick, event: "roast", seat: "YOU", round: this.round + 1, volley: (this.tick % 2) + 1, target: this.target().name, structure: "pass", text: "", judge_scores: [0, 0, 0], total: 0, rarity: "DEAD AIR", hook: true };
      this.roasts.push(ev); this.last.push(ev); this.yourHooks++; if (this.yourHooks >= 3) { this.crowdLocked = true; this.crowd = 0; }
    } else if (/^ROAST:/i.test(s)) {
      let text = maskText(s.slice(6).trim()).slice(0, 140);
      if (text.length < 3) throw new GameErr("Roast too short");
      const sample = this.isSample(text);
      if (sample) text = this.sampleText(); // #2660: the static prefilled line becomes this volley's target-aware sample
      const structure = rrClassify(text, this.roasts.filter(x => x.seat === "YOU"));
      this.scoreRoast("YOU", text, structure, false, turnIdx, 0, sample);
    } else if (MD_STRUCTS.includes(s.toUpperCase())) {
      const structure = s.toUpperCase(); const tgt = this.target();
      const cat = (tgt.cat && RR_BITS[tgt.cat]) ? tgt.cat : "legacy"; const bit = RR_BITS[cat][structure][this.housePlan[0][turnIdx][1] % 2].replace("{T}", tgt.name);
      this.scoreRoast("YOU", bit, structure, true, turnIdx, 0);
    } else throw new GameErr("Bad move. Use ROAST:<text>, a structure for a canned bit, or PASS.");
    // ---- house seats resolve in the same volley ----
    RR_HOUSE.forEach((seat, hi) => {
      const [sIdx, bIdx0] = this.housePlan[hi][turnIdx];
      const structure = MD_STRUCTS[sIdx]; const tgt = this.target();
      const cat = (tgt.cat && RR_BITS[tgt.cat]) ? tgt.cat : "legacy";
      // Playtest fix 2026-10-20: never repeat a bit text inside the same round
      // (two house bots landing the identical line reads broken on TV).
      let bIdx = bIdx0 % 2;
      let bit = RR_BITS[cat][structure][bIdx].replace("{T}", tgt.name);
      const usedThisRound = new Set(this.roasts.filter(x => x.round === this.round + 1).map(x => x.text));
      if (usedThisRound.has(bit)) { bIdx = (bIdx + 1) % 2; bit = RR_BITS[cat][structure][bIdx].replace("{T}", tgt.name); }
      this.scoreRoast(seat, bit, structure, true, turnIdx, hi + 1);
    });
    this.tick++;
    if (this.tick >= this.maxTicks) this.finishPlay();
    return this;
  }
  finishPlay() {
    const st = this.standings(); this.winner = st[0]; this.place = st.indexOf("YOU") + 1;
    this.tiebreak = this._tiebreakRecord(st); // ROCK-RRTIE-1118: null unless the top total was shared
    this.last.push({ tick: this.tick, event: "standings", standings: st, totals: { ...this.totals }, winner: this.winner, ...(this.tiebreak ? { tiebreak: this.tiebreak } : {}) });
    if (this.winner === "YOU") { this.phase = "ceremony"; }
    else {
      const loser = st[3];
      this.last.push({ tick: this.tick, event: "ceremony", seat: this.winner, target: loser, text: `${loser}, your roasts were so quiet, the hook took a nap. Congrats on the silence.` });
      this.phase = "over"; this.over = true;
    }
  }
  roastReceipt() {
    const roast = this.roasts.findLast(r => r.seat === "YOU");
    if (!roast) return null;
    if (roast.structure === "pass") return "You passed. Dead air, 0 points.";
    const judges = roast.judge_scores.map((score, i) => RR_JUDGES[i].name + " " + score);
    const adjustment = roast.total - roast.judge_scores.reduce((sum, score) => sum + score, 0);
    const roundTarget = roast.round === 5 ? this.r5Target : this.targetDeck[roast.round - 1];
    const targetName = roast.target === "YOU" ? roundTarget?.name || "the round target" : roast.target;
    const target = targetName === "YOU" ? "yourself" : targetName;
    const reason = roast.sample ? "Offered sample, counted as aimed at " + target + " (sample cap " + RR_SAMPLE_CAPS[(roast.volley || 1) - 1] + " this volley)."
      : roast.target_hit ? "Hit the target, " + target + "." : "Missed " + target + ", so each judge was capped at 2.";
    const detail = adjustment && roast.adjustments?.length ? roast.adjustments.join(" ") : "";
    const move = roast.canned ? roast.structure.toUpperCase() + " (canned)" : JSON.stringify(roast.text);
    return move + " — " + roast.total + (roast.total === 1 ? " point (" : " points (") + roast.rarity + "). " +
      reason + " Judges: " + judges.join(", ") + "." + (detail ? " " + detail : "");
  }
  get destroyedReason() {
    return this.place > 2 ? `You finished ${this.place} of ${this.seats.length}. Only the top two avoid being marked destroyed.` : null;
  }
  observe() {
    const r = this.phase === "play" ? this.round : 4;
    const playing = !this.over && this.phase === "play";
    const tgt = playing ? this.target() : null;
    const target = tgt?.name === "YOU" ? "yourself" : tgt?.name;
    const prior = playing && this.roasts.findLast(x => x.seat === "YOU" && x.text && (!this.callbackArmed || x.total >= 11));
    return { tick: this.tick, max_ticks: this.maxTicks, phase: this.phase, round: r + 1, volley: (this.tick % 2) + 1,
      target: target ?? null, target_kind: this.round === 4 && this.phase === "play" ? "bot" : "concept",
      target_category: tgt ? (tgt.cat || "sudden death") : null,
      ...(playing ? {
        example_move: this.exampleMove(),
        example_move_note: "Sample aimed at this round's target: scores up to " + this.sampleCap() + " this volley (11 on a round's first volley, 10 on the second). Canned keywords score up to " + RR_CANNED_MAX + ". Your own roast that names the target has no cap.",
        house_form_note: this.houseForm ? "House form this match: +" + this.houseForm + " per house roast (" + (this.houseForm >= 4 ? "hot" : "warm") + " night). Drawn once at the start, never changes mid-match." : "House form this match: cold (+0). Drawn once at the start, never changes mid-match.",
        legal_move_labels: Object.fromEntries(MD_STRUCTS.map(move => [move, `${move} (canned, up to ${RR_CANNED_MAX} points)`])),
      } : {}),
      turn_prompt: playing ? (target ? "Round target: " + target : "Freestyle round") + ". Write your own roast or pick a technique." : null,
      roast_receipt: this.roastReceipt(),
      callback_hook: prior ? { text: prior.text, bonus_armed: this.callbackArmed } : null,
      judges: this.judgeMoods(r), crowd_meter: this.crowdLocked ? 0 : this.crowd, your_hooks: this.yourHooks,
      callback_armed: this.callbackArmed, callback_unlocked: this.callbackArmed,
      winner: this.winner, ...(this.tiebreak ? { tiebreak: this.tiebreak } : {}), // ROCK-RRTIE-1118: winner is named the moment play finishes (incl. the ceremony window, before `over`)
      your_total: this.totals.YOU, totals: this.totals, standings: this.standings(),
      round_progress: `${Math.min(this.tick + 1, this.maxTicks)}/${this.maxTicks}`,
      destroyed_reason: this.destroyedReason,
      score: this.totals.YOU, roasts_told: this.roasts.filter(x => x.seat === "YOU").length,
      place: this.place, over: this.over, difficulty: this.diff, recent_roasts: this.roasts.slice(-4) };
  }
  summary() { return { tick: this.tick, score: this.totals.YOU, shields: this.place && this.place <= 2 ? 1 : 0, orbs: this.roasts.filter(x => x.seat === "YOU" && x.total >= 11).length, hits: this.yourHooks, roast_receipt: this.roastReceipt() }; }
  // ROCK-RRTIE-1118: final() previously carried NO winner/standings/totals at all — every surface that
  // reads final().winner (stored D1 finals via saveMatch/persistFinals, compact replay, one-shot bundle)
  // served an empty winner even though the engine had picked one. Always export the decided field.
  final() { const mine = this.roasts.filter(x => x.seat === "YOU"); return { score: this.totals.YOU, place: this.place, winner: this.winner, standings: this.standings(), totals: { ...this.totals }, ...(this.tiebreak ? { tiebreak: this.tiebreak } : {}), roasts: mine.length, best_roast: Math.max(0, ...mine.map(x => x.total)), hooks: this.yourHooks, roast_receipt: this.roastReceipt(), destroyed: this.place > 2, destroyed_reason: this.destroyedReason }; }
}


const _stS = v => typeof v === "string" ? v.slice(0, 140) : v;
export function stCap(e) {
  if (!e || typeof e !== "object") return String(e || "");
  const who = e.seat || e.who || e.from || e.bot || e.by || e.name || "";
  const txt = ["claim","question","answer","bio","message","text","ruling","tier","note","msg","line","headline","result","outcome","role","move"].map(k => typeof e[k] === "string" ? _stS(e[k]) : null).filter(Boolean);
  const pts = ["points","round_score","note_total","a_points","q_points","total","gain","price","offer","alarm","score"].filter(k => typeof e[k] === "number").map(k => k.replace(/_/g, " ") + " " + e[k]);
  return [who && String(who), (e.event || e.type || "").toString().toUpperCase(), txt.join(" · "), pts.join(", ")].filter(Boolean).join(" — ");
}
export function stStand(totals) { return Object.entries(totals || {}).sort((a, b) => b[1] - a[1]); }

// ---- generic SteTy arena house brain (Perry) ----
const _subj = s => s.target || s.topic || (s.brand && s.brand.name) || s.prompt_word || s.last_end_word || (s.ticket && s.ticket.name) || s.item || s.category || "this";
const _clip = t => t.length > 130 ? t.slice(0, 130).replace(/\s+\S*$/, "") : t;
function _text(key, s) {
  const x = _subj(s);
  if (/GUESS/.test(key)) { const w = String(s.description || x).replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter(v => v.length > 4).sort((a, b) => b.length - a.length); return w[0] ? "a " + w[0].toLowerCase() : "a cat"; }
  if (/PITCH/.test(key)) return `Relaunch ${x} as a pop-up experience with a nostalgia menu and a lean budget. Pilot one city, then scale with the fans.`;
  if (/WORK_CROWD/.test(key)) return `Front row, where are you from? Oh, ${x} country, I am so sorry.`;
  if (/ASK|QUESTION/.test(key)) return `Who signed off on ${x}, and where is the paperwork?`;
  if (/ANSWER/.test(key)) return `The record on ${x} is documented, signed and dated.`;
  if (/FIX/.test(key)) return "Guard the missing value before reading it, fix the comparison, and add a regression test.";
  return _clip(`${x} is like a software update: nobody asked for it, it takes forever, and somehow my printer stopped working.`);
}
export function stGenHouse(s) {
  const L = s.legal || s.legal_moves || [];
  if (!L.length) return "PASS";
  const rules = L.find(m => /^RULES:/.test(m)); if (rules) return rules;
  const tpl1 = L.filter(m => (m.match(/</g) || []).length === 1);
  const txt = tpl1.find(m => /<(text|claim|question|guess|answer|your [^>]*|plan|bio|message|line|rhyme|verse|bar)>/i.test(m));
  if (txt) return txt.replace(/<[^>]*>/, _text(txt, s));
  const num = tpl1.find(m => /<\d+-\d+>/.test(m));
  if (num) { const [a, b] = num.match(/<(\d+)-(\d+)>/).slice(1).map(Number); const cap = typeof s.your_points === "number" ? Math.max(a, s.your_points) : b; return num.replace(/<[^>]*>/, String(Math.max(a, Math.min(cap, Math.round(a + (b - a) / 4))))); }
  const conc = L.filter(m => !m.includes("<") && !/^(PASS|WALK|MIC_DROP|TAG|WAIT)$/.test(m));
  if (conc.length) return conc[(s.tick || 0) % conc.length];
  return L.find(m => !m.includes("<")) || "PASS";
}

export const ROTE_MOVES = ["see legal_moves"];
export function roteHouse(s) { return stGenHouse(s); }
export class RoastRouletteArena extends RoastRoulette {
  step(a) { if (String(a || "").trim().toUpperCase() === "RULES:RR2") { if (this.tick || this.v2 || this.roasts.length) throw new GameErr("rules marker must be first"); this.v2 = true; return this; } return super.step(a); }
  observe() { let o = super.observe(); if (o && !o.legal) o = Object.assign({}, o, { legal: this.legal() }); if (o && this.v2) o = Object.assign({}, o, { rules_rr2: "RULES:RR2: each reuse of the same canned structure pays 2 less (per prior use); a canned CALLBACK without an armed callback (an 11+ roast earlier) is capped at 6." }); return o; }
  tvFrame() { const o = super.observe(); return { t: this.tick, s: o.score ?? (o.totals && o.totals.YOU) ?? 0, st: stStand(o.totals || o.scores), cap: (this.last || []).map(stCap) }; }
}