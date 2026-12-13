const $ = (s) => document.querySelector(s),
  N = window.Sarfi,
  S = localStorage,
  D = $("dialog"),
  uid = () => crypto.getRandomValues(new Uint32Array(3)).join("-"),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  t = (a, b) => (ar ? a : b),
  fmt = (n) =>
    ((n === 0 ? 0 : n) / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  money = (n) => `<bdi dir=ltr>${fmt(n)} ${t("ر.س", "SAR")}</bdi>`,
  dt = (s, opt = { month: "short", day: "numeric" }) =>
    new Date(s + "T12:00:00").toLocaleDateString(
      ar ? "ar-SA-u-ca-gregory" : "en-GB",
      opt,
    ),
  cash = (v) => Math.round(Number(v) * 100),
  today = () => dateOf(Date.now()),
  key = () => (demo ? "class2" : "real2"),
  join = (a) => a.join("");
let ar = S.lang !== "en",
  demo = S.mode !== "private",
  tab = 0,
  sub = 0,
  period = 2,
  pick = today(),
  mask = false,
  state,
  feed = { rows: [] },
  rows,
  balance,
  due,
  free,
  available,
  remaining,
  start,
  end,
  now,
  upcoming,
  accounts,
  snapshot,
  timer,
  filter = "",
  catFilter = "",
  bankFilter = "",
  lastTime = 0,
  lastWidget = null,
  lastRaw = null,
  smsWas = null,
  memo = new Map(),
  rowIndex = new Map(),
  dayIndex = null,
  shown = 200;
const types = () => ({
    bill: t("الاشتراكات والفواتير", "Subscriptions & bills"),
    split: t("أقساطي", "Installments"),
    debt: t("مبالغ عليك تسدّدها", "You owe"),
    credit: t("مبالغ لك تستلمها", "Owed to you"),
    goal: t("الادخار", "Savings goals"),
    wish: t("الأمنيات", "Wishlist"),
    account: t("الحسابات", "Accounts"),
    budget: t("ميزانية التصنيفات", "Category budgets"),
  }),
  baseCats = () => ({
    food: t("مطاعم وكافيهات", "Dining"),
    school: t("الدراسة", "School"),
    health: t("الصحة", "Health"),
    fun: t("ترفيه", "Entertainment"),
    grocery: t("المقاضي", "Groceries"),
    ride: t("مواصلات", "Travel"),
    shop: t("تسوّق", "Shopping"),
    sub: t("اشتراكات", "Subscriptions"),
    transfer: t("حوالة", "Transfer"),
    withdrawal: t("سحب", "Cash withdrawal"),
    fee: t("رسوم", "Fees"),
    income: t("دخل", "Income"),
    refund: t("استرداد", "Refund"),
    other: t("أخرى", "Other"),
    ...Object.fromEntries(state.custom.map((x) => [x.id, x.name])),
  }),
  cats = () => ({
    ...baseCats(),
    ...Object.fromEntries(
      Object.entries(state.appearance || {})
        .filter(([, v]) => v.name)
        .map(([k, v]) => [k, v.name]),
    ),
  }),
  freqs = () => ({
    0: t("أسبوعي", "Weekly"),
    1: t("شهري", "Monthly"),
    3: t("ربع سنوي", "Quarterly"),
    12: t("سنوي", "Yearly"),
  });
function seed() {
  const s = {
    since: Date.now(),
    pay: 1,
    reserve: 0,
    budget: 0,
    plans: [],
    custom: [],
    ledger: [],
    edits: {},
    rules: {},
    imported: [],
  };
  if (!demo) return s;
  s.reserve = 15000;
  s.budget = 180000;
  s.pay = day(add(today(), 12));
  let plans = [
    ["account", "Mada", 0, 0, 0, 0],
    ["account", "Cash", 25000],
    ["bill", "ChatGPT", 9500, 3],
    ["bill", "iCloud", 400, 6],
    ["bill", "Spotify", 2200, 10],
    ["debt", "Tabby · iPad", 15000, 8, 45000],
    ["credit", "Omar", 5000, 4, 10000],
    ["goal", "AirPods", 95000, 65, 32000],
    ["wish", "Camera", 155000, 100],
    ["budget", "food", 35000],
  ];
  s.plans = plans.map(([type, name, cost, d = 0, left = 0], i) => ({
    type,
    name,
    cost,
    date: add(today(), d),
    left,
    total: left,
    id: "p" + i,
    payFrom: ["bill", "debt", "goal"].includes(type) ? "p0" : "",
    freq: 1,
    category: type === "budget" ? name : "other",
  }));
  for (let i = 0; i < 112; i++) {
    let date = add(today(), -i);
    function push(name, amount, category, h) {
      s.ledger.push({
        name,
        amount,
        category,
        account: "p0",
        date,
        time: +new Date(date + `T${h}:20:00`),
        id: uid(),
        sample: true,
      });
    }
    if (i % 30 === 10) push("Allowance", 210000, "income", 10);
    if (i === 27 || i === 57 || i === 87)
      push("ChatGPT", i === 87 ? -8500 : -9500, "sub", 11);
    if (i % 6 === 4) continue;
    let j = (i * 7 + Math.floor(i / 5)) % 5;
    push(
      ["Barn’s", "Uber", "Jarir", "Albaik", "Danube"][j],
      -([1650, 2400, 6900, 3250, 4680][j] + (i % 3) * 100),
      ["food", "ride", "shop", "food", "shop"][j],
      12 + (i % 9),
    );
  }
  s.plans[0].cost = 185000 - sum(s.ledger);
  return s;
}
function load() {
  state = S[key()] ? JSON.parse(S[key()]) : seed();
  S[key()] = JSON.stringify(state);
}
load();
N?.alertLang?.(ar);
function guessCategory(name) {
  return /albaik|البيك|barn.?s|قهوة|coffee|starbucks/i.test(name)
    ? "food"
    : /uber|careem|كريم|أوبر/i.test(name)
      ? "ride"
      : /jarir|جرير|amazon|noon|دانوب/i.test(name)
        ? "shop"
        : /chatgpt|netflix|icloud|spotify/i.test(name)
          ? "sub"
          : "other";
}
function derive() {
  now = today();
  [start, end] = cycle(now, state.pay);
  remaining = days(now, end);
  let seen = new Set(),
    sms = [...feed.rows, ...state.imported]
      .filter(
        (x) =>
          !seen.has(x.id) && seen.add(x.id) && (!demo || x.time >= state.since),
      )
      .map((x) => ({
        date: dateOf(x.time),
        time: x.time,
        amount: x.amount,
        name: demo ? t("عملية بنكية", "Bank activity") : x.merchant || x.bank,
        account: demo ? "p0" : x.bank,
        id: x.id,
        category:
          x.kind === "purchase"
            ? guessCategory(demo ? "" : x.merchant)
            : x.kind,
        sms: true,
      }));
  rows = [...sms, ...state.ledger]
    .map((x) => ({
      ...x,
      category: state.rules[x.name] || x.category,
      ...state.edits[x.id],
    }))
    .filter((x) => !x.ignore)
    .sort(
      (a, b) =>
        (demo
          ? Number(!!b.sms) - Number(!!a.sms) ||
            Number(!!a.sample) - Number(!!b.sample)
          : 0) || b.time - a.time,
    );
  memo = new Map();
  dayIndex = null;
  rowIndex = new Map(rows.map((x, i) => [x, i]));
  accounts = state.plans
    .filter((p) => p.type === "account")
    .map((x) => ({ ...x }));
  for (let r of rows) {
    for (let id of [r.account || "cash", r.to].filter(Boolean)) {
      let a = accounts.find((x) => x.id === id);
      if (!a)
        accounts.push(
          (a = {
            id,
            name: id === "cash" ? t("نقد", "Cash") : id,
            type: "account",
            cost: 0,
          }),
        );
      a.cost += id === r.to ? -r.amount : r.amount;
    }
  }
  balance = sum(accounts, (x) => x.cost);
  upcoming = schedule(state.plans, advance(now, 13));
  due = sum(
    upcoming.filter((x) => x.date < end && x.type !== "credit"),
    (x) => x.cost,
  );
  let reserve =
    state.reserve +
    sum(
      state.plans.filter((x) => x.type === "goal"),
      (x) => x.left,
    );
  free = balance - due - reserve;
  available = limit(balance, due, reserve, remaining);
}
function toast(msg, undo = false) {
  clearTimeout(timer);
  $("aside").innerHTML =
    esc(msg) +
    (undo
      ? ' <button onclick="undo()">' + t("تراجع", "Undo") + "</button>"
      : "");
  timer = setTimeout(() => ($("aside").innerHTML = ""), 4800);
}
// kind: "manual" | "payment" | "transfer" | "sim"; notifies only if a ledger row was created.
function save(change, msg, kind) {
  const before = JSON.stringify(state),
    count = state.ledger.length;
  try {
    change();
    S[key()] = JSON.stringify(state);
  } catch (e) {
    state = JSON.parse(before);
    alert(t("تعذر الحفظ. تحقق من المساحة", "Save failed. Check storage."));
    return;
  }
  snapshot = before;
  D.close();
  render();
  toast(msg || t("تم الحفظ", "Saved"), true);
  sync();
  if (kind && state.ledger.length > count) txAlert(kind);
}
function undo() {
  if (!snapshot) return;
  state = JSON.parse(snapshot);
  snapshot = null;
  S[key()] = JSON.stringify(state);
  $("aside").innerHTML = "";
  render();
  sync();
}
const arrow = () =>
  `<svg width=18 height=20 viewBox="0 0 18 20" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M12 3L5 10L12 17"/></svg>`;
const up = (id, title) =>
  `<button class=upLink id=up onclick="go(${id})">${arrow()}${title}</button>`;
const quick = () =>
  `<button id=quick title="${t("إضافة عملية يدوية", "Add entry")}" aria-label="${t("إضافة عملية يدوية", "Add entry")}" onclick="entry()"><span>+</span></button>`;
function routeButton(id, js, name, caption, icon) {
  return `<button id="${id}" class="row route" onclick="${js}"><span class=symbol>${routeSymbol(id)}</span><div>${esc(name)}${caption ? `<small>${esc(caption)}</small>` : ""}</div>${arrow()}</button>`;
}
function modal(title, html) {
  D.oninput = null;
  D.innerHTML = `<div class=page><div class=topbar><button id=back type=button onclick="D.close()">${arrow()}${t("رجوع", "Back")}</button></div><h2 id=pagetitle>${esc(title)}</h2>${html}</div>`;
  D.setAttribute("aria-labelledby", "pagetitle");
  if (!D.open) D.showModal();
  D.scrollTop = 0;
  motion(D.querySelector(".page"), [
    { opacity: 0.4, transform: "translateY(14px)" },
    { opacity: 1, transform: "none" },
  ]);
  stagger(D.querySelector(".page"));
  $("#back").focus({ preventScroll: true });
}
function btn(text, js, cl = "soft", id = "") {
  return `<button type=button class="${cl}" id="${id}" onclick="${js}">${esc(text)}</button>`;
}
function chips(labels, i, fn) {
  return (
    "<div class=chip>" +
    join(
      labels.map((v, j) => btn(v, fn + "(" + j + ")", j === i ? "on" : "")),
    ) +
    "</div>"
  );
}
function line(name, caption, right = "", fn = "", icon = "", color = "") {
  let tag = fn ? "button" : "div";
  return `<${tag} class=row ${fn ? 'onclick="' + fn + '"' : ""}>${badgeHTML(icon, color, fn)}<div><bdi>${esc(name)}</bdi><small>${esc(caption)}</small></div>${right}</${tag}>`;
}
function go(i, j = 0) {
  D.close();
  const prev = tab;
  tab = i;
  sub = j;
  filter = bankFilter = catFilter = "";
  shown = 200;
  render();
  scrollTo(0, 0);
  changePage(prev, i);
}
function render() {
  if (tour.open) return;
  derive();
  const tabs = ar
    ? ["الرئيسية", "العمليات", "التحليل", "التخطيط", "الأدوات"]
    : ["Home", "Activity", "Insights", "Plan", "Tools"];
  document.documentElement.lang = ar ? "ar-SA" : "en";
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.body.className = mask ? "private" : "";
  $("header").innerHTML =
    `${!tab ? logo : ""}<h1>${tab === 5 ? t("الإعدادات", "Settings") : tab ? tabs[tab] : t("صَرْفي", "Sarfi")}</h1><span>${demo ? t("تجريبي", "Demo") : t("شخصي", "Personal")}</span>${ar ? helpButton() : ""}<button id=lang onclick="ar=!ar;S.lang=ar?'ar':'en';N?.alertLang?.(ar);render()">${t("EN", "عربي")}</button>${ar ? "" : helpButton()}<button aria-label=Privacy onclick="mask=!mask;D.close();$('aside').innerHTML='';render();sync()">${mask ? iconSVG("hide") : svg(6)}</button><button aria-label=Settings onclick="go(5)">${svg(5)}</button>`;
  $("nav").innerHTML = join(
    tabs.map(
      (v, i) =>
        `<button class="${tab === i ? "on" : ""}" id=tab${i} onclick="go(${i})"><span>${svg(i)}</span>${v}</button>`,
    ),
  );
  $("main").innerHTML = mask
    ? ""
    : [home, activity, insights, plan, tools, settings][tab]();
  simSync();
  if (!render.done) {
    render.done = true;
    launchIn();
  }
}
// Native calls refresh() on resume: skip render/sync when nothing changed.
// Native passes force=true after lock, SMS or notification permission changes.
function refresh(force = false) {
  let prev = feed.rows[0]?.id,
    raw = N ? N.data() : null;
  if (raw === "null") return;
  if (!force && raw !== null && raw === lastRaw && now === today()) return;
  lastRaw = raw;
  let result = raw === null ? { rows: [] } : JSON.parse(raw);
  if (!result) return;
  feed = result;
  let smsOn = !!(feed.enabled && feed.permission),
    smsStarted = smsWas === false && smsOn;
  smsWas = smsOn;
  if (
    prev !== feed.rows[0]?.id &&
    demo &&
    !D.open &&
    !tour.open &&
    feed.rows[0]?.time >= state.since
  ) {
    D.close();
    go(0);
    highlightPayment();
  } else render();
  sync();
  if (smsStarted) offerAlerts();
}
function simulate() {
  let x = N?.simulate
    ? JSON.parse(N.simulate())
    : { amount: -2550, time: Date.now(), merchant: "ALBAIK" };
  save(
    () =>
      state.ledger.unshift({
        name: x.merchant,
        amount: x.amount,
        time: x.time,
        date: today(),
        id: uid(),
        category: "food",
        account: "p0",
        sim: true,
      }),
    t("شراء تجريبي", "Simulated purchase"),
    "sim",
  );
  highlightPayment();
}
