const select = (id, opts, val, js = "") =>
    `<button class=choose type=button id="pick-${id}" onclick="choose(this)" aria-haspopup=dialog></button><select hidden id="${id}" onchange="${js}">${join(Object.entries(opts).map(([k, v]) => `<option value="${esc(k)}" ${String(val) === k ? "selected" : ""}>${esc(v)}</option>`))}</select>`,
  label = (name, s) => `<label>${esc(name)}${s}</label>`,
  field = (id, name, val = "", type = "number", extra = "") =>
    type === "date"
      ? label(
          name,
          `<button class=choose type=button id="pick-${id}" aria-haspopup=dialog onclick="datePicker(this)"></button><input hidden type=date id="${id}" value="${esc(val)}" ${extra}>`,
        )
      : label(
          name,
          `<input id="${id}" type="${type}" value="${esc(val)}" ${type === "number" ? "inputmode=decimal step=.01 min=0 max=99999999" : ""} ${extra}>`,
        ),
  tick = (id, name, on = false) =>
    `<label><input id=${id} type=checkbox ${on ? "checked" : ""}> ${esc(name)}</label>`,
  val = (id) => $("#" + id).value.trim(),
  amt = (id) => cash(val(id)),
  saveButton = () => `<button class=primary>${t("حفظ", "Save")}</button>`,
  accountMap = () =>
    Object.fromEntries([
      ...accounts.map((x) => [x.id, x.name]),
      ...(!accounts.length ? [["cash", t("نقد", "Cash")]] : []),
    ]),
  planList = (type) => state.plans.filter((x) => x.type === type),
  removeBtn = (fn) => btn(t("حذف", "Delete"), fn, "red");
function directionTo(k) {
  $("#direction").value = k;
  $("#dest").hidden = k !== "move";
  document
    .querySelectorAll("[data-kind]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === k));
  if (
    k === "move" &&
    $("#from").value === $("#to").value &&
    $("#to").options.length > 1
  )
    $("#to").selectedIndex = $("#from").selectedIndex === 0 ? 1 : 0;
  queueMicrotask(syncChoices);
  $("#cat").value = k === "move" ? "transfer" : k === "in" ? "income" : "other";
}
function entry(i = -1) {
  if (rows[i]?.route || rows[i]?.parent) return transferInfo(i);
  let x = rows[i] || {
      amount: -0,
      date: now,
      name: "",
      category: "other",
      account: accounts[0]?.id || "cash",
    },
    read = x.sms;
  modal(
    i < 0
      ? t("إضافة يدوية", "Manual entry")
      : t("تفاصيل العملية", "Transaction details"),
    `<form id=record>${
      read
        ? `<section><h3>${esc(x.name)} · ${money(x.amount)}</h3><small>${x.date}</small></section>`
        : `
    <div class=segments>${[
      ["out", t("مصروف", "Expense")],
      ["in", t("دخل", "Income")],
      ["move", t("تحويل", "Transfer")],
    ]
      .map(
        ([k, l]) =>
          `<button type=button data-kind=${k} aria-pressed="${(x.internal ? "move" : x.amount > 0 ? "in" : "out") === k}" onclick="directionTo('${k}')">${l}</button>`,
      )
      .join("")}</div>
    <input id=direction type=hidden value="${x.internal ? "move" : x.amount > 0 ? "in" : "out"}">
    <label class=payment><span>${t("المبلغ بالريال", "Amount in SAR")}</span><input id=amount type=number dir=ltr inputmode=decimal min=.01 max=99999999 step=.01 placeholder="0.00" required value="${i < 0 ? "" : Math.abs(x.amount) / 100}"></label>
    ${field("merchant", t("الاسم", "Name"), x.name, "text", `required maxlength=64 placeholder="${t("مثلاً: مقصف المدرسة", "e.g. School café")}"`)}
    <section class=fields>${field("when", t("التاريخ", "Date"), x.date, "date", `required min=2000-01-01 max=${now}`)}${label(t("الحساب", "Account"), select("from", accountMap(), x.account))}<div id=dest ${x.internal ? "" : "hidden"}>${label(t("إلى", "To"), select("to", accountMap(), x.to))}</div>`
    }
    ${read ? "<section class=fields>" : ""}${label(t("التصنيف", "Category"), select("cat", cats(), x.category))}</section>
    ${read ? tick("own", t("تحويل داخلي (استبعاد من المصروف)", "Internal transfer (exclude from spending)"), x.internal) : ""}
    <details ${x.note || x.receipt ? "open" : ""}><summary>${t("تفاصيل إضافية", "More details")}<small>${t("ملاحظة، إيصال، تذكّر التصنيف", "Note, receipt, category memory")}</small></summary>${field("note", t("ملاحظة", "Note"), x.note, "text", "maxlength=200")}${x.receipt ? `<img src="${esc(x.receipt)}">${tick("clearPic", t("إزالة", "Remove receipt"))}` : ""}${field("receipt", t("صورة الإيصال · 350 كيلوبايت", "Receipt · 350 KB max"), "", "file", 'accept="image/jpeg,image/png,image/webp"')}${tick("learn", t("خلّ هالتصنيف لنفس الاسم", "Remember category for this name"))}</details>${saveButton()}</form>` +
      (i >= 0
        ? removeBtn("removeEntry(" + i + ")")
        : `<p class=hint>${t("للي دفعته كاش أو ما وصلتك عليه رسالة.", "For cash purchases or missing SMS alerts.")}</p>`),
  );
  $("#record").onsubmit = async (e) => {
    e.preventDefault();
    let r = {
        category: val("cat"),
        note: val("note"),
        receipt: $("#clearPic")?.checked ? "" : x.receipt,
        internal: read ? $("#own").checked : val("direction") === "move",
      },
      learn = $("#learn").checked,
      file = $("#receipt").files[0];
    if (!read) {
      if (
        !val("merchant") ||
        amt("amount") <= 0 ||
        (r.internal && val("from") === val("to"))
      )
        return alert(
          t(
            "تحقق من الاسم والمبلغ والحسابين",
            "Check name, amount and distinct accounts",
          ),
        );
      Object.assign(r, {
        name: val("merchant"),
        amount: amt("amount") * (val("direction") === "in" ? 1 : -1),
        date: val("when"),
        account: val("from"),
        to: r.internal ? val("to") : "",
        time:
          x.time && x.date === val("when")
            ? x.time
            : val("when") === now
              ? Date.now()
              : +new Date(val("when") + "T12:00:00"),
      });
    }
    if (file) {
      if (file.size > 350000 || !/^image\/(png|jpeg|webp)$/.test(file.type))
        return alert("PNG / JPEG / WebP ≤ 350 KB");
      r.receipt =
        "data:" +
        file.type +
        ";base64," +
        encode(new Uint8Array(await file.arrayBuffer()));
    }
    save(() => {
      if (learn) state.rules[r.name || x.name] = r.category;
      if (read) state.edits[x.id] = r;
      else if (i < 0) state.ledger.unshift({ ...r, id: uid() });
      else
        Object.assign(
          state.ledger.find((z) => z.id === x.id),
          r,
        );
    }, undefined, i < 0 && !read ? "manual" : "");
  };
}
function removeEntry(i) {
  let x = rows[i];
  save(() => {
    if (x.sms) state.edits[x.id] = { ignore: true };
    else state.ledger = state.ledger.filter((y) => y.id !== x.id);
  });
}
function accountView() {
  let worth =
    balance +
    sum(planList("credit"), (p) => p.left) -
    sum([...planList("debt"), ...planList("split")], (p) => p.left);
  return (
    `<section class=hero><small>${t("صافي الثروة التقديري", "Estimated net worth")}</small><div class=big>${money(worth)}</div><p>${t("حساباتك + اللي لك − اللي عليك", "Accounts + receivables − debts")}</p></section>` +
    (accounts.length
      ? btn(
          t("سجّل تحويل", "Log transfer"),
          "transferForm()",
          "primary",
          "transfer",
        ) +
        section(
          t("حساباتي", "My accounts"),
          join(
            accounts.map((a, i) =>
              routeButton(
                "acct-" + i,
                `accountDetails(${i})`,
                a.name,
                fmt(a.cost) +
                  " SAR · " +
                  t("صرفك ", "Spent ") +
                  fmt(out(range(start, end).filter((x) => x.account === a.id))),
                0,
              ),
            ),
          ),
        )
      : `<p>${t("أضف حسابك ورصيده قبل أول عملية عشان نتابع صرفك.", "Add an account and its starting balance to track spending.")}</p>`) +
    btn(t("＋ حساب أو محفظة", "＋ Account or wallet"), "newPlan('account')")
  );
}
function openAccount(i) {
  let a = accounts[i],
    k = state.plans.findIndex((p) => p.id === a.id);
  editPlan(k, "account", k < 0 ? { ...a, cost: 0 } : {});
}
function plan() {
  let keys = ["bill", "debt", "credit", "goal", "budget", "wish", "split"],
    annual = sum(
      planList("bill").filter((x) => !x.paused),
      (x) => x.cost * (x.freq ? 12 / x.freq : 52),
    );
  const active = keys[sub - 1];
  if (active === "debt" || active === "credit")
    return (
      up(3, t("التخطيط", "Plan")) +
      `<h2>${t("الديون والمستحقات", "Debts & receivables")}</h2>` +
      join(
        ["debt", "credit"].map((k) => {
          const list = planList(k).sort(
              (a, b) =>
                Number(!a.left) - Number(!b.left) ||
                a.date.localeCompare(b.date),
            ),
            total = sum(list, (x) => x.left);
          return `<section id="dues-${k}"><div class=flex><h3>${types()[k]}</h3>${btn(t("＋ إضافة", "＋ Add"), `newPlan('${k}')`, "", "add-" + k)}</div><h2>${money(total)}</h2>${join(list.map((p) => line(p.name, !p.left ? t("مكتمل", "Paid in full") : p.paused ? t("متوقف", "Paused") : (k === "debt" ? t("تسدّد", "Pay") : t("تستلم", "Receive")) + " " + fmt(Math.min(p.left, p.cost)) + " " + t("ر.س", "SAR") + " · " + dt(p.date), money(p.left), "editPlan(" + state.plans.indexOf(p) + ")"))) || `<p>${k === "debt" ? t("ما عليك أي مبالغ مسجّلة", "No debts recorded") : t("ما عندك مبالغ تنتظرها", "No payments expected")}</p>`}</section>`;
        }),
      )
    );
  if (active === "split") return splitList();
  if (!active) {
    const spent = out(range(start, end));
    return (
      `<section class=cycle><div class=flex><b>${dt(start)} – ${dt(add(end, -1))}</b>${btn(t("ضبط الدورة", "Edit cycle"), "cycleForm()", "")}</div><p>${t("صرفك هالفترة", "Cycle spending")}</p><h3>${money(spent)} ${state.budget ? " / " + money(state.budget) : ""}</h3>${state.budget ? bar(spent, state.budget) : ""}<p>${t("احتياطي إضافي", "Extra reserve")} ${money(state.reserve)}</p></section>` +
      join(
        [
          [0, 6, 1],
          [3, 4, 5],
        ].map(
          (ids, j) =>
            `<h2>${j ? t("أهداف وميزانيات", "Goals & budgets") : t("التزامات", "Commitments")}</h2><section class=list>${join(
              ids.map((i) => {
                if (i === 1)
                  return routeButton(
                    "folder-dues",
                    "go(3,2)",
                    t("الديون والمستحقات", "Debts & receivables"),
                    t(
                      "مبالغ تسدّدها ومبالغ تستلمها",
                      "Track what you pay and receive",
                    ),
                    1,
                  );
                let k = keys[i],
                  ps = planList(k),
                  amount = sum(ps, (p) =>
                    ["debt", "credit", "goal", "split"].includes(k)
                      ? p.left
                      : p.cost,
                  );
                let caption = !ps.length
                  ? t("إضافة", "Add")
                  : i === 0
                    ? fmt(Math.round(annual / 12)) +
                      t(" ر.س شهرياً", " SAR / month")
                    : fmt(amount) +
                      " SAR" +
                      (k === "goal" ? t(" مدّخرة", " saved") : "");
                return routeButton(
                  "folder-" + k,
                  `go(3,${i + 1})`,
                  types()[k],
                  caption,
                  [3, 1, 1, 2, 4, 0, 3][i],
                );
              }),
            )}</section>`,
        ),
      ) +
      `<section class=list>${routeButton("accounts", "go(1,2)", t("الحسابات وصافي الثروة", "Accounts & net worth"), "", 0)}</section>`
    );
  }
  return (
    up(3, t("التخطيط", "Plan")) +
    (active === "bill"
      ? join(
          recurring().map((r, i) =>
            planList("bill").some(
              (p) => p.name.toLowerCase() === r.name.toLowerCase(),
            )
              ? ""
              : btn(
                  t("يمكن عندك اشتراك · ", "Possible subscription · ") + r.name,
                  "suggest(" + i + ")",
                ),
          ),
        )
      : "") +
    join(
      [active].map(
        (k) =>
          `<div class=flex><h2>${types()[k]}</h2>${btn(t("＋ إضافة", "＋ Add"), `newPlan('${k}')`, "")}</div><section class=list>${k === "bill" ? `<p>${money(Math.round(annual / 12))} / ${t("شهر", "mo")} · ${money(annual)} / ${t("سنة", "yr")}</p>` : ""}${
            join(
              planList(k).map((p) => {
                let goal = k === "goal",
                  debt = ["debt", "credit"].includes(k),
                  budget = k === "budget",
                  done = budget
                    ? out(
                        range(start, end).filter(
                          (x) => x.category === p.category,
                        ),
                      )
                    : p.left,
                  cap = debt ? p.total || p.left : p.cost;
                return (
                  line(
                    budget ? cats()[p.category] : p.name,
                    p.paused
                      ? t("متوقف", "Paused")
                      : budget
                        ? fmt(done) + " / " + fmt(cap)
                        : goal
                          ? fmt(done) + " / " + fmt(cap) + " · " + dt(p.date)
                          : k === "wish"
                            ? dt(p.date)
                            : debt && !p.left
                              ? t("مكتمل", "Complete")
                              : (p.trial
                                  ? t("نهاية التجربة · ", "Trial ends · ")
                                  : "") +
                                dt(p.date) +
                                " · " +
                                freqs()[p.freq] +
                                (debt
                                  ? " · ×" + Math.ceil(p.left / p.cost)
                                  : ""),
                    money(debt ? p.left : p.cost),
                    "editPlan(" + state.plans.indexOf(p) + ")",
                  ) +
                  (debt || goal || budget
                    ? bar(debt ? cap - done : done, cap)
                    : "")
                );
              }),
            ) || empty()
          }</section>`,
      ),
    )
  );
}
function cycleForm() {
  modal(
    t("خطتك للشهر", "Cycle plan"),
    `<form id=cycleform>${label(t("متى ينزل دخلك؟", "Monthly payday"), select("pay", numbers(31), state.pay))}${field("budget", t("حد المصروف", "Spending target"), state.budget / 100)}${field("reserve", t("احتياطي غير الأهداف", "Reserve beyond saved goals"), state.reserve / 100)}${saveButton()}</form>`,
  );
  $("#cycleform").onsubmit = (e) => {
    e.preventDefault();
    const pay = +val("pay");
    if (pay < 1 || pay > 31 || !Number.isInteger(pay)) return alert("1–31");
    save(() =>
      Object.assign(state, {
        pay,
        budget: amt("budget"),
        reserve: amt("reserve"),
      }),
    );
  };
}
function suggest(i) {
  editPlan(-1, "bill", recurring()[i]);
}
function newPlan(type) {
  editPlan(-1, type);
}
function editPlan(i, type, base = {}) {
  if (state.plans[i]?.type === "split") return splitInfo(i);
  let p = state.plans[i] || {
      type,
      name: "",
      date: now,
      cost: 0,
      left: 0,
      freq: 1,
      ...base,
    },
    k = p.type,
    debt = ["debt", "credit"].includes(k),
    bill = k === "bill",
    goal = k === "goal",
    budget = k === "budget",
    account = k === "account",
    scheduled = debt || bill;
  let pace = Math.max(0, p.cost - p.left),
    eta = Math.max(1, days(now, p.date)),
    daily = Math.ceil(pace / eta),
    monthly = Math.ceil((pace * 30) / eta),
    rate = Math.max(0, Math.floor(free / Math.max(1, remaining))),
    count = Math.ceil(p.left / p.cost);
  modal(
    types()[k],
    `<form id=edit>${budget ? select("category", cats(), p.category) : field("name", debt ? (k === "credit" ? t("مين بيرجّع لك المبلغ؟", "Who owes you?") : t("لمين بتسدّد؟", "Who do you owe?")) : t("الاسم", "Name"), p.name, "text", "required maxlength=45")}${field("cost", account ? t("الرصيد قبل العمليات المسجلة", "Opening balance before recorded transactions") : debt ? t("القسط", "Installment") : goal ? t("الهدف", "Target") : t("المبلغ", "Amount"), i < 0 && !account && !p.cost ? "" : p.cost / 100, "number", "required")}${goal || debt ? field("left", goal ? t("محجوز من الرصيد", "Reserved from balance") : k === "credit" ? t("باقي لك", "Still owed to you") : t("باقي عليك", "You still owe"), p.left / 100, "number", "required") : ""}${!account && !budget ? field("date", scheduled ? t("الموعد التالي", "Next due") : t("التاريخ المستهدف", "Target date"), p.date, "date", "required min=2000-01-01 max=2099-12-31") : ""}${scheduled || goal ? funding(p) : ""}${scheduled ? select("freq", freqs(), p.freq) + tick("paused", t("إيقاف مؤقت", "Paused"), p.paused) : ""}${bill ? tick("trial", t("الموعد نهاية التجربة", "Date is trial expiry"), p.trial) : ""}${saveButton()}</form>` +
      (i >= 0
        ? (goal
            ? `<p>${money(daily)} / ${t("يوم", "day")} · ${money(monthly)} / ${t("٣٠ يوم", "30 days")}</p><p>${t("لو خصصت كامل الحد اليومي", "Saving the full daily limit")}: ${rate && pace / rate < 30000 ? add(now, Math.ceil(pace / rate)) : "—"}</p>` +
              btn(t("تخصيص مبلغ", "Reserve savings"), "settle(" + i + ")")
            : "") +
          (debt && p.left
            ? `<p>${t("تاريخ آخر دفعة تقريبي", "Estimated final payment")}: ${count > 1000 ? "1000+" : p.freq ? advance(p.date, (count - 1) * p.freq, p.anchor) : add(p.date, (count - 1) * 7)}</p>`
            : "") +
          (scheduled && (!debt || p.left)
            ? btn(
                k === "credit"
                  ? t("سجّل مبلغ استلمته", "Record money received")
                  : k === "debt"
                    ? t("سجّل مبلغ سدّدته", "Record repayment")
                    : t("سجّل دفعة", "Record payment"),
                "settle(" + i + ")",
              )
            : "") +
          (k === "wish"
            ? btn(
                t("أقدر أشتريها؟", "Can I afford it?"),
                "calc(1," + p.cost / 100 + ")",
              )
            : "") +
          removeBtn("removePlan(" + i + ")")
        : " "),
  );
  if (account) $("#cost").min = -99999999;
  $("#edit").onsubmit = (e) => {
    e.preventDefault();
    let cost = amt("cost"),
      left = goal || debt ? amt("left") : 0,
      date = $("#date")?.value || now;
    if (
      (!account && !cost) ||
      (goal && left > cost) ||
      (!budget && !val("name"))
    )
      return alert(t("تأكّد من الأرقام", "Check values"));
    let r = {
      ...p,
      id: p.id || uid(),
      name: budget ? val("category") : val("name"),
      category: budget ? val("category") : "other",
      cost,
      left,
      total: Math.max(p.total || 0, left),
      date,
      anchor: p.date === date && p.anchor ? p.anchor : day(date),
      freq: scheduled ? +val("freq") : 1,
      payFrom: scheduled || goal ? val("payFrom") : "",
      paused: !!$("#paused")?.checked,
      trial: !!$("#trial")?.checked,
    };
    save(
      () => {
        if (budget) {
          state.plans = state.plans.filter(
            (x) =>
              x.id !== p.id &&
              !(x.type === "budget" && x.category === r.category),
          );
          state.plans.push(r);
          return;
        }
        if (i < 0) state.plans.push(r);
        else state.plans[i] = r;
      },
      goal && left === cost ? t("★ تحقق الهدف!", "★ Goal reached!") : undefined,
    );
  };
}
function removePlan(i) {
  let p = state.plans[i];
  if (
    p.type === "account" &&
    (rows.some((x) => x.account === p.id || x.to === p.id) ||
      state.plans.some((z) => z.payFrom === p.id))
  )
    return alert(t("الحساب مرتبط بعمليات", "This account has transactions"));
  save(() => state.plans.splice(i, 1));
}
function settle(i) {
  let p = state.plans[i],
    goal = p.type === "goal",
    bill = p.type === "bill",
    max = goal ? p.cost - p.left : bill ? p.cost : p.left;
  modal(
    p.name,
    `<form id=settle>${field("part", t("المبلغ", "Amount"), (goal ? 0 : Math.min(max, p.cost)) / 100, "number", "required")}${goal ? "" : label(t("الحساب", "Account"), select("acct", accountMap(), p.payFrom)) + tick("already", t("مسجّلة من الرسائل، لا تخصمها مرتين", "Already in SMS history — don’t record twice"))}${saveButton()}</form>`,
  );
  $("#settle").onsubmit = (e) => {
    e.preventDefault();
    let n = amt("part");
    if (!n || n > max || (bill && n !== max))
      return alert(t("تحقق من المبلغ", "Check amount"));
    save(
      () => {
        if (goal) {
          p.left += n;
          return;
        }
        if (!$("#already").checked)
          state.ledger.unshift({
            id: uid(),
            date: now,
            time: Date.now(),
            name: p.name,
            amount: p.type === "credit" ? n : -n,
            category: bill ? "sub" : "transfer",
            account: val("acct"),
          });
        if (!bill) p.left -= n;
        if (n >= Math.min(p.cost, max)) {
          p.date = nextDue(p);
          p.trial = false;
        }
      },
      goal && n === max ? t("★ تحقق الهدف!", "★ Goal reached!") : undefined,
      goal ? "" : "payment",
    );
  };
}
