// Per-derive caches: single days use a date index (rows order kept), other spans are memoized.
const range = (a, b) => {
    if (b === add(a, 1)) {
      if (!dayIndex) {
        dayIndex = new Map();
        for (let x of rows)
          dayIndex.has(x.date)
            ? dayIndex.get(x.date).push(x)
            : dayIndex.set(x.date, [x]);
      }
      return (dayIndex.get(a) || []).slice();
    }
    let k = "r" + a + b;
    if (!memo.has(k))
      memo.set(
        k,
        rows.filter((x) => x.date >= a && x.date < b),
      );
    return memo.get(k).slice();
  },
  dayOut = (d) => {
    let k = "o" + d;
    if (!memo.has(k)) memo.set(k, out(range(d, add(d, 1))));
    return memo.get(k);
  },
  empty = () => `<p>${t("ما عندك عمليات للحين", "No activity")}</p>`,
  pct = (n, d) => (d ? Math.round((100 * n) / d) : 0),
  bar = (n, d) =>
    `<progress max="${Math.max(1, d)}" value="${Math.max(0, n)}"></progress>`,
  section = (title, s) =>
    `<h2>${title}</h2><section class=list>${s || empty()}</section>`,
  group = (xs, f, amt = (x) => -x.amount) => {
    let m = new Map();
    for (let x of xs) m.set(f(x), (m.get(f(x)) || 0) + amt(x));
    return [...m].sort((a, b) => b[1] - a[1]);
  },
  expenses = (a) => a.filter((x) => x.amount < 0 && !x.internal);
function transactions(items, scope = bankFilter) {
  const names = cats(),
    accs = accountMap();
  return (
    "<section class=list>" +
    (join(
      items.map((x) => {
        let c = categoryStyle(x.category),
          signed = x.to && x.to === scope ? -x.amount : x.amount;
        return line(
          x.name,
          [
            x.sms
              ? t("رسالة مباشرة", "Live SMS")
              : x.sim
                ? t("محاكاة", "Simulated")
                : x.sample
                  ? t("مثال", "Sample")
                  : "",
            x.to
              ? accs[x.account] + (ar ? " ← " : " → ") + accs[x.to]
              : x.internal
                ? t("تحويل داخلي", "Internal")
                : names[x.category],
            dt(x.date),
          ]
            .filter(Boolean)
            .join(" · "),
          `<bdi dir=ltr class="${signed > 0 ? "up" : ""}">${signed > 0 ? "+" : "−"}${fmt(Math.abs(x.amount))}</bdi>`,
          "entry(" + (rowIndex.get(x) ?? rows.indexOf(x)) + ")",
          { key: x.internal ? "transfer" : x.category },
          c?.color,
        );
      }),
    ) || empty()) +
    "</section>"
  );
}
function bars(vals) {
  return `<div class=bars>${join(vals.map(([s, v, l]) => `<button onclick="$('#detail').textContent=this.title" title="${esc(l + " · " + fmt(v) + " SAR")}"><i style="height:${Math.max(3, (v / Math.max(1, ...vals.map((x) => x[1]))) * 86)}px"></i>${esc(s)}</button>`))}</div><small id=detail>${t("اضغط على العمود وشوف التفاصيل", "Tap a bar for details")}</small>`;
}
function bills(a) {
  return join(
    a.map((p) =>
      line(
        p.name,
        (p.date < now ? t("متأخر · ", "Overdue · ") : "") +
          dt(p.date) +
          " · " +
          freqs()[p.freq],
        money(p.type === "credit" ? p.cost : -p.cost),
        "editPlan(" + state.plans.findIndex((x) => x.id === p.id) + ")",
        p.type === "credit" ? "↙" : "↗",
      ),
    ),
  );
}
function home() {
  let week = Array.from({ length: 7 }, (_, i) => add(now, i - 6)),
    spent = out(range(start, add(now, 1))),
    next = upcoming.filter((x) => x.date < end);
  return (
    `<section class="hero allowance">${waves()}<div class=flex><small>${t("تقدر تصرف اليوم", "Available today")}</small><button aria-label="${t("كيف حسبناها؟", "How it works")}" onclick="explain()">${iconSVG("info")}</button></div><div id=daily><bdi class=big>${fmt(available)}</bdi> ${t("ر.س", "SAR")}</div><p>${remaining} ${t("يوم لين ينزل دخلك", "days until payday")} · ${dt(end)}</p><div class=split><div><small>${iconSVG("wallet")}${t("رصيدك التقريبي", "Est. balance")}</small><b>${money(balance)}</b></div><div><small>${iconSVG("plan")}${t("اللي عليك هالفترة", "Bills left")}</small><b>${money(due)}</b></div></div></section>` +
    (!demo && !state.plans.length
      ? btn(
          t(
            "ابدأ برصيدك وحدّد متى ينزل مصروفك",
            "Set opening balances & payday",
          ),
          "go(3)",
        )
      : "") +
    actionStrip() +
    `<div class="flex heading"><h2>${t("آخر عملياتك", "Latest activity")}</h2>${btn(t("شوف الكل", "See all"), "go(1)", "")}${quick()}</div>` +
    transactions(rows.slice(0, 3)) +
    `<section><div class=flex><h3>${t("آخر ٧ أيام", "Last 7 days")}</h3>${money(out(range(week[0], add(now, 1))))}</div>` +
    bars(
      week.map((d) => [
        dt(d, { weekday: ar ? "narrow" : "short" }),
        out(range(d, add(d, 1))),
        dt(d),
      ]),
    ) +
    `</section><section><small>${t("صرفك من", "Spent since")} ${dt(start)}</small><b>${money(spent)}</b>${state.budget ? " / " + money(state.budget) + bar(spent, state.budget) : ""}<p>${esc(alerts()[0] || "")}</p>${btn(t("وين راحت فلوسك؟", "Explore spending"), "go(2)")}</section>` +
    section(t("قبل ما ينزل دخلك", "Before payday"), bills(next.slice(0, 4))) +
    (N
      ? btn(
          feed.enabled && feed.permission
            ? t("● الرسائل مفعّلة", "● SMS enabled")
            : t("إعداد الرسائل", "Set up SMS"),
          "go(5,2)",
        )
      : "")
  );
}
function explain() {
  modal(
    t("حد اليوم", "Today’s limit"),
    `<p>${t("نحجز فواتيرك وأقساطك ومدّخراتك، ونقسّم الباقي على الأيام لين ينزل دخلك، بما فيها اليوم. حدّك يتغيّر مع كل عملية.", "Remaining balance less unpaid bills, installments, saved goal funds and reserves, divided by days including today. Unspent money rolls forward. Future income is excluded. Recomputed after each entry.")}</p>` +
      line(t("الرصيد", "Balance"), "", money(balance)) +
      line(t("المستحق", "Due"), "", money(-due)) +
      line(t("محجوز", "Reserved"), "", money(free - balance + due)) +
      line(
        t("الباقي", "Free"),
        remaining + " " + t("يوم", "days"),
        money(free),
      ) +
      btn(t("تعديل الخطة", "Adjust plan"), "go(3)"),
  );
}
function activity() {
  return (
    chips(
      [
        t("السجل", "History"),
        t("التقويم", "Calendar"),
        t("الحسابات", "Accounts"),
      ],
      sub,
      "activityTab",
    ) +
    (sub === 2
      ? accountView()
      : sub === 1
        ? calendar()
        : `<div class="flex search"><input placeholder="${t("بحث بالاسم أو الملاحظة", "Search merchant or note")}" oninput="filter=this.value;runFilter()" value="${esc(filter)}">${quick()}</div><div class=split>${select("category", { "": t("كل التصنيفات", "All categories"), ...cats() }, catFilter, "catFilter=this.value;runFilter()")}${select("account", { "": t("كل الحسابات", "All accounts"), ...accountMap() }, bankFilter, "bankFilter=this.value;runFilter()")}</div><div id=matches>${filtered()}</div>`)
  );
}
const PAGE = 200;
function activityTab(i) {
  go(1, i);
}
// Long histories render in pages of 200 rows; "Show more" appends the next page.
function filtered() {
  let q = filter.toLowerCase(),
    list = rows.filter(
      (x) =>
        (!catFilter || x.category === catFilter) &&
        (!bankFilter || linked(x, bankFilter)) &&
        (!q || (x.name + " " + (x.note || "")).toLowerCase().includes(q)),
    );
  return (
    transactions(list.slice(0, shown)) +
    (list.length > shown
      ? btn(
          t("عرض المزيد", "Show more") + ` (${list.length - shown})`,
          "runFilter(true)",
          "soft",
          "more",
        )
      : "")
  );
}
function runFilter(more = false) {
  shown = more ? shown + PAGE : PAGE;
  $("#matches").innerHTML = filtered();
}
function calendar(heat = false) {
  let first = pick.slice(0, 8) + "01",
    n = days(first, advance(first, 1)),
    dates = Array.from({ length: n }, (_, i) => add(first, i)),
    amounts = dates.map(dayOut),
    peak = Math.max(1, ...amounts),
    a = range(pick, add(pick, 1)),
    future = upcoming.filter((x) => x.date === pick);
  return (
    `<section><div class=flex dir=ltr>${btn("‹", "month(-1)", "")}<b>${dt(first, { month: "long", year: "numeric" })}</b>${btn("›", "month(1)", "")}</div><div class=grid>${join(Array.from({ length: 7 }, (_, i) => `<small>${dt(add("2026-01-04", i), { weekday: "narrow" })}</small>`))}${"<div></div>".repeat(new Date(first).getUTCDay())}${join(dates.map((s, i) => `<button style="background:rgba(37,99,235,${(amounts[i] / peak) * 0.45})" class="${s === pick ? "picked" : ""}" onclick="pick='${s}';render()">${i + 1}<span>${amounts[i] ? "<b class=red>●</b>" : ""}${inc(range(s, add(s, 1))) ? "<b class=up>●</b>" : ""}${upcoming.some((x) => x.date === s) ? '<b style="color:#d49423">●</b>' : ""}${advance(s, 0, state.pay) === s ? "◆" : ""}</span></button>`))}</div><p>${t("أحمر مصروف · أخضر دخل · ذهبي موعد · ◆ دخل متوقع", "Red out · Green in · Gold due · ◆ Payday")}</p><h3>${dt(pick)} · ${money(out(a))}</h3>${bills(future)}${
      pick >= now
        ? `<p>${t("بعد الالتزامات فقط، دون دخل مستقبلي", "After commitments only, no future income")} ${money(
            balance -
              sum(
                schedule(state.plans, add(pick, 1)).filter(
                  (x) => x.type !== "credit",
                ),
                (x) => x.cost,
              ),
          )}</p>`
        : ""
    }</section>` + transactions(a)
  );
}
function month(n) {
  pick = advance(pick, n, 1);
  render();
}
function recurring() {
  let byName = new Map(),
    found = [];
  for (let x of expenses(rows).sort((a, b) => b.time - a.time)) {
    if (
      (demo && x.sms) ||
      x.internal ||
      ["transfer", "withdrawal", "fee"].includes(x.category)
    )
      continue;
    let key = x.name.trim().toLowerCase();
    if (!key) continue;
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(x);
  }
  for (let a of byName.values()) {
    if (a.length < 3) continue;
    let [x, y, z] = a,
      gap = days(y.date, x.date),
      old = days(z.date, y.date);
    let pair = [
      [7, 0, 1],
      [30, 1, 3],
      [91, 3, 5],
      [365, 12, 5],
    ].find(([d, f, w]) => Math.abs(gap - d) <= w && Math.abs(old - d) <= w);
    if (
      !pair ||
      days(x.date, now) > pair[0] + 7 ||
      !(x.amount === y.amount || y.amount === z.amount)
    )
      continue;
    found.push({
      name: x.name,
      cost: -x.amount,
      freq: pair[1],
      date: pair[1] ? advance(x.date, pair[1]) : add(x.date, 7),
      rise: x.amount < y.amount || y.amount < z.amount,
    });
  }
  return found;
}
function alerts() {
  let k = "alerts" + ar;
  if (!memo.has(k)) memo.set(k, cycleNotes());
  return memo.get(k).slice();
}
function cycleNotes() {
  let m = [],
    a = expenses(range(start, add(now, 1))),
    avg = out(range(add(now, -30), now)) / 30;
  if (free < 0)
    m.push(t("التزاماتك تتجاوز الرصيد", "Commitments exceed balance"));
  if (state.budget && out(a) >= state.budget * 0.8)
    m.push(
      t("استهلكت من الميزانية ", "Budget used: ") +
        pct(out(a), state.budget) +
        "%",
    );
  for (let p of state.plans.filter((x) => x.type === "budget"))
    if (out(a.filter((x) => x.category === p.category)) >= p.cost * 0.8)
      m.push(
        cats()[p.category] +
          t(" · اقتربت من الحد أو تجاوزته", " · near or above limit"),
      );
  if (avg > available)
    m.push(
      t(
        "المبلغ يكفيك تقريبًا هالعدد من الأيام: ",
        "Free funds at 30-day pace, days: ",
      ) + Math.max(0, Math.floor(free / avg)),
    );
  let seen = new Map();
  for (const x of expenses(rows).sort((a, b) => b.time - a.time)) {
    let y = seen.get(x.name);
    if (y && x.amount === y.amount && y.time - x.time < 600000)
      m.push(t("يمكن انحسبت مرتين: ", "Possible duplicate: ") + x.name);
    seen.set(x.name, x);
  }
  for (const r of recurring()) {
    m.push(
      t("دفع متكرر محتمل: ", "Possible recurring payment: ") +
        r.name +
        (r.rise ? t(" · ارتفع السعر", " · price rose") : "") +
        " · " +
        t("لسّه تحتاج الاشتراك؟", "review renewal"),
    );
  }
  if (a.length && avg && a.some((x) => -x.amount > 3 * avg))
    m.push(
      t(
        "عملية تتجاوز ثلاثة أضعاف متوسط اليوم",
        "One charge exceeds 3× average daily spending",
      ),
    );
  let top = group(a, (x) => x.name)[0];
  if (top)
    m.push(
      t("خفض ١٠٪ من الإنفاق لدى ", "Cut 10% at ") +
        top[0] +
        t(" لتوفير ", " to save ") +
        fmt(Math.round(top[1] / 10)) +
        " SAR",
    );
  return m;
}
function setPeriod(i) {
  period = i;
  render();
  chartIn();
}
function insightTab(i) {
  go(2, i);
}
function insights() {
  let head = chips(
    [t("ملخص", "Summary"), t("الخريطة", "Heatmap"), t("الإنجازات", "Awards")],
    sub,
    "insightTab",
  );
  if (sub === 1) return head + calendar();
  if (sub === 2) return head + awards();
  let first = now.slice(0, 8) + "01",
    p = period,
    from = [
      now,
      add(now, -6),
      first,
      now.slice(0, 4) + "-01",
      rows.reduce((a, x) => (a < x.date ? a : x.date), now),
    ][p],
    n = days(from, now) + 1,
    a = range(from, add(now, 1)),
    e = expenses(a),
    total = out(a),
    prior = out(range(add(from, -n), from)),
    catsum = group(e, (x) => cats()[x.category]),
    most = group(
      e,
      (x) => x.name,
      () => 1,
    ),
    byDay = group(e, (x) => x.date),
    high = e.slice().sort((a, b) => a.amount - b.amount)[0],
    weekend = out(
      e.filter((x) => [5, 6].includes(new Date(x.date).getUTCDay())),
    ),
    avg = Math.round(total / n),
    palette = [
      "#2563EB",
      "#68B7FF",
      "#e9b24a",
      "#d9766a",
      "#655FCE",
      "#5277AD",
    ],
    acc = 0,
    colors = catsum.map(
      ([k, v], i) => `${palette[i % 6]} ${acc}% ${(acc += (100 * v) / total)}%`,
    ),
    months = Array.from({ length: 6 }, (_, i) => advance(first, i - 5)),
    series = months.map((x) => [
      dt(x, { month: "short" }),
      out(range(x, advance(x, 1))),
      x.slice(0, 7),
    ]),
    // One pass of daily totals feeds weekly blocks and the cumulative line.
    daily = Array.from({ length: n + 7 }, (_, i) => dayOut(add(from, i))),
    weeks = Array.from({ length: Math.ceil(n / 7) }, (_, i) => [
      add(from, i * 7),
      sum(daily.slice(i * 7, i * 7 + 7), (v) => v),
    ])
      .filter(([s]) => days(s, now) >= 6)
      .sort((a, b) => a[1] - b[1]);
  let trend = 0,
    cur = 0,
    path = Array.from({ length: Math.min(n, 100) }, (_, i) => {
      let pos = Math.ceil(((i + 1) * n) / Math.min(n, 100));
      while (cur < pos) trend += daily[cur++];
      return `${(300 * pos) / n},${90 - (85 * trend) / Math.max(1, total)}`;
    }).join(" ");
  const rank = (label, pairs, count = false) =>
    section(
      label,
      join(
        pairs
          .slice(0, 5)
          .map(([k, v], i) =>
            line(
              k,
              "",
              count ? `<b>${v}×</b>` : money(v),
              "",
              "●",
              palette[i % 6],
            ),
          ),
      ),
    );
  return (
    head +
    chips(
      ar
        ? ["اليوم", "٧ أيام", "الشهر", "السنة", "الكل"]
        : ["Day", "7 days", "Month", "Year", "All time"],
      period,
      "setPeriod",
    ) +
    `<section class=hero><small>${dt(from) + " – " + dt(now)}</small><div class=big>${money(total)}</div><p>${t("الدخل", "Money in")} ${money(inc(a))} · ${t("الصافي", "Net")} ${money(inc(a) - total)}</p><small>${p !== 4 && prior ? pct(total - prior, prior) + "% " + t("مقارنة بالفترة السابقة بنفس الطول", "vs previous equal span") : ""}</small></section>` +
    `<section class=mix><h3>${t("وين صرفت؟", "Spending mix")}</h3>${total ? `<div class=ring style="background:conic-gradient(${colors})"></div>` : ""}${join(catsum.map(([k, v], i) => line(k, pct(v, total) + "%", money(v), "", "●", palette[i % 6]))) || empty()}</section>` +
    section(
      t("الأرقام", "In numbers"),
      line(t("المتوسط اليومي", "Daily average"), "", money(avg)) +
        line(
          t("أعلى يوم", "Highest day"),
          byDay[0]?.[0] || "—",
          money(byDay[0]?.[1] || 0),
        ) +
        line(
          t("أوفر ٧ أيام كاملة", "Lowest full 7-day block"),
          weeks[0]?.[0] || "—",
          money(weeks[0]?.[1] || 0),
        ) +
        line(
          t("أكبر عملية", "Largest charge"),
          high?.name || "—",
          money(-high?.amount || 0),
        ) +
        line(
          t("الجمعة والسبت", "Fri & Sat"),
          t("بقية الأيام ", "Other days ") + fmt(total - weekend),
          money(weekend),
        ) +
        line(
          t("توقع نهاية الشهر", "Month-end spend estimate"),
          t("حسب متوسط الفترة", "At selected pace"),
          money(
            out(range(first, add(now, 1))) +
              avg * (days(now, advance(first, 1)) - 1),
          ),
        ) +
        line(
          t("الرصيد المتوقع عند موعد الدخل", "Estimated pre-payday balance"),
          t(
            "قد يتداخل المتوسط مع الفواتير",
            "Average may include future bill types",
          ),
          money(balance - due - avg * (remaining - 1)),
        ),
    ) +
    `<section><h3>${t("الإنفاق التراكمي", "Cumulative outflow")}</h3><svg viewBox="0 0 305 100" width="100%"><polyline points="0,90 ${path}" fill=none stroke="var(--a)" stroke-width=3 /></svg><h3>${t("مقارنة الشهور", "Monthly comparison")}</h3>${bars(series)}<h3>${t("التدفق النقدي", "Cash flow")}</h3><p>${t("دخل", "In")} ${money(inc(a))}</p>${bar(inc(a), Math.max(total, inc(a)))}<p>${t("مصروف", "Out")} ${money(total)}</p>${bar(total, Math.max(total, inc(a)))}</section>` +
    rank(t("الأكثر زيارة", "Most visited"), most, true) +
    rank(
      t("حسب الحساب", "By account"),
      group(e, (x) => accountMap()[x.account] || x.account),
    ) +
    rank(
      t("أعلى ساعات الإنفاق", "Top hours"),
      group(e, (x) => new Date(x.time).getHours() + ":00"),
    ) +
    section(
      t("ملاحظات الدورة الحالية", "This cycle"),
      join(alerts().map((s) => line(s, ""))),
    ) +
    btn(t("طباعة / PDF", "Print / PDF"), "printView()")
  );
}
function awards() {
  let goals = state.plans.filter((p) => p.type === "goal"),
    week = Array.from({ length: 7 }, (_, i) => add(now, -i)),
    prior = cycle(add(start, -1), state.pay)[0],
    covered = rows.some((x) => x.date <= week[6]),
    aw = [
      ["أول هدف", "First goal", goals.length],
      [
        "٧ أيام تحت الحد الحالي",
        "7 days within current limit",
        covered && week.every((s) => out(range(s, add(s, 1))) <= available),
      ],
      [
        "٥ أيام بلا مصروف في أسبوع",
        "5 no-spend days in a week",
        covered && week.filter((s) => !out(range(s, add(s, 1)))).length >= 5,
      ],
      [
        "ألف ريال ادخار",
        "1,000 SAR saved",
        sum(goals, (x) => x.left) >= 100000,
      ],
      [
        "الدورة السابقة ضمن الميزانية",
        "Last cycle within budget",
        state.budget &&
          rows.some((x) => x.date <= prior) &&
          out(range(prior, start)) <= state.budget,
      ],
      [
        "سداد دين",
        "Debt cleared",
        state.plans.some((p) => p.type === "debt" && !p.left),
      ],
    ];
  return section(
    t("حسب السجل المتاح", "Based on recorded history"),
    join(
      aw.map(([a, b, ok]) =>
        line(
          t(a, b),
          ok ? t("تحقق", "Earned") : t("قيد التقدم", "In progress"),
          "",
          "",
          ok ? "✓" : "○",
        ),
      ),
    ),
  );
}
