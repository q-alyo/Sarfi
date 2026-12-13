const iso = (d) => d.toISOString().slice(0, 10),
  dateOf = (ms) => {
    let d = new Date(ms);
    return iso(new Date(+d - d.getTimezoneOffset() * 60000));
  },
  add = (s, n) => iso(new Date(Date.parse(s) + 86400000 * n)),
  days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000),
  day = (s) => +s.slice(8);
function advance(s, n, anchor = day(s)) {
  let d = new Date(s);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n + 1);
  d.setUTCDate(0);
  d.setUTCDate(Math.min(anchor, d.getUTCDate()));
  return iso(d);
}
function cycle(s, p) {
  return advance(s, 0, p) <= s
    ? [advance(s, 0, p), advance(s, 1, p)]
    : [advance(s, -1, p), advance(s, 0, p)];
}
const nextDue = (x) =>
  +x.freq ? advance(x.date, +x.freq, x.anchor || day(x.date)) : add(x.date, 7);
function installments(p) {
  if (
    !Number.isInteger(p.count) ||
    p.count < 1 ||
    p.count > 60 ||
    !Number.isSafeInteger(p.total) ||
    p.total < p.count ||
    !Number.isInteger(p.anchor) ||
    p.anchor < 1 ||
    p.anchor > 31 ||
    !/^\d{4}-\d\d-\d\d$/.test(p.first) ||
    !Number.isFinite(Date.parse(p.first))
  )
    return [];
  const principal = p.total - (p.down || 0);
  if (principal < p.count) return [];
  let paid = principal - p.left;
  return Array.from({ length: p.count }, (_, i) => {
    let amount =
        Math.floor(principal / p.count) + Number(i < principal % p.count),
      credit = Math.min(paid, amount);
    paid -= credit;
    return {
      ...p,
      date: advance(p.first, i, p.anchor),
      number: i + 1,
      amount,
      cost: amount - credit,
    };
  });
}
function schedule(plans, end) {
  let a = [];
  for (let p of plans) {
    if (p.type === "split" && !p.paused) {
      a.push(...installments(p).filter((x) => x.date < end && x.cost > 0));
      continue;
    }
    if (!["bill", "debt", "credit"].includes(p.type) || p.paused) continue;
    let r = { ...p, anchor: p.anchor || day(p.date) },
      left = p.type === "bill" ? Infinity : p.left;
    for (let i = 0; r.date < end && left > 0 && i < 1500; i++) {
      let cost = Math.min(left, r.cost);
      a.push({ ...r, cost });
      left -= cost;
      r.date = nextDue(r);
    }
  }
  return a.sort((a, b) => a.date.localeCompare(b.date));
}
const limit = (balance, due, save, n) =>
    Math.max(0, Math.floor((balance - due - save) / Math.max(1, n))),
  loan = (p, apr, m) =>
    !p
      ? 0
      : m <= (p * apr) / 1200
        ? Infinity
        : Math.ceil(
            apr
              ? -Math.log1p((-p * apr) / (1200 * m)) / Math.log1p(apr / 1200)
              : p / m,
          ),
  sum = (a, f = (x) => x.amount) => a.reduce((s, x) => s + f(x), 0),
  out = (a) => sum(a, (x) => (x.internal ? 0 : Math.max(0, -x.amount))),
  inc = (a) => sum(a, (x) => (x.internal ? 0 : Math.max(0, x.amount)));
