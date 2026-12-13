const productTypes = () => ({
  electronics: t("إلكترونيات", "Electronics"),
  home: t("أثاث وأجهزة منزلية", "Home & appliances"),
  style: t("ملابس وإكسسوارات", "Fashion"),
  mobility: t("سيارة وتنقّل", "Transport"),
  education: t("دراسة", "Education"),
  health: t("صحة", "Health"),
  other: t("غيرها", "Other"),
});
function kindsOf(k) {
  const lists = {
    electronics: [
      "phone:جوال:Phone",
      "laptop:لابتوب:Laptop",
      "tablet:تابلت:Tablet",
      "console:جهاز ألعاب:Console",
      "audio:سماعات:Headphones",
      "watch:ساعة ذكية:Smartwatch",
      "screen:شاشة:Display",
    ],
    home: [
      "furniture:أثاث:Furniture",
      "appliance:جهاز منزلي:Appliance",
      "ac:مكيّف:Air conditioner",
    ],
    style: ["clothes:ملابس:Clothes", "shoes:جزمة:Shoes", "bag:شنطة:Bag"],
    mobility: ["car:سيارة:Car", "repair:صيانة:Service", "parts:قطع غيار:Parts"],
    education: ["fees:رسوم:Tuition", "books:كتب:Books", "course:دورة:Course"],
    health: [
      "dental:أسنان:Dental",
      "glasses:نظارة:Eyewear",
      "care:علاج:Treatment",
    ],
  };
  return Object.fromEntries(
    [...(lists[k] || []), "other:غيره:Other"].map((s) => {
      let [key, a, b] = s.split(":");
      return [key, t(a, b)];
    }),
  );
}
function purchaseFields(p) {
  let k = p?.product || "other";
  return `<section class=fields>${label(t("نوع المشتريات", "Product group"), select("product", productTypes(), k, "productChanged()"))}<div id=kindBox>${label(t("وش بالضبط؟", "Item type"), select("modelKind", kindsOf(k), p?.modelKind))}</div></section>${field("storeName", t("المتجر", "Store"), p?.store, "text", 'maxlength=50 placeholder="Jarir"')}${funding(p)}`;
}
function productChanged() {
  let k = val("product");
  $("#kindBox").innerHTML = label(
    t("وش بالضبط؟", "Item type"),
    select("modelKind", kindsOf(k)),
  );
  $("#splitCat").value =
    { health: "health", education: "school", mobility: "ride" }[k] || "shop";
  syncChoices();
}
function funding(p) {
  return label(
    t("الحساب المرتبط", "Linked account"),
    select(
      "payFrom",
      { "": t("بدون تخصيص", "Unassigned"), ...accountMap() },
      p?.payFrom || "",
    ),
  );
}
function productDetails(p) {
  return `<section class=list>${line(productTypes()[p.product] || cats()[p.category], kindsOf(p.product)[p.modelKind] || "", `<bdi>${esc(p.store)}</bdi>`)}${line(providerName(p.provider), accountMap()[p.payFrom] || t("بدون تخصيص", "Unassigned"), money(p.total))}</section>`;
}
function projection(id) {
  const all = id === "all",
    a = accounts.find((x) => x.id === id),
    items = upcoming.filter((x) => x.date < end && x.type !== "credit"),
    chosen = items.filter((x) => all || x.payFrom === id),
    goals = planList("goal").filter((x) => all || x.payFrom === id),
    funds = all ? balance : a?.cost || 0,
    bills = sum(chosen, (x) => x.cost),
    held = (all ? state.reserve : 0) + sum(goals, (x) => x.left),
    unassigned =
      state.reserve +
      sum(
        items.filter((x) => !x.payFrom),
        (x) => x.cost,
      ) +
      sum(
        planList("goal").filter((x) => !x.payFrom),
        (x) => x.left,
      );
  return { funds, bills, held, unassigned, chosen, goals };
}
const linked = (x, id) => x.account === id || x.to === id;
function accountDetails(i, n = 0) {
  let a = accounts[i],
    id = a.id,
    from = [start, add(now, -6), add(now, -29), "0001-01-01"][n],
    list = rows
      .filter((x) => linked(x, id) && x.date >= from)
      .sort((a, b) => b.time - a.time),
    spent = out(list),
    received = inc(list),
    byCat = group(expenses(list), (x) => cats()[x.category]),
    moves = list.filter((x) => x.internal),
    proj = projection(id),
    dates = n === 3 ? t("كل السجل", "All history") : dt(from) + " – " + dt(now);
  modal(
    a.name,
    `<section class=hero><small>${t("رصيد الحساب الحين", "Balance now")}</small><div class=big>${money(a.cost)}</div><p>${t("التزامات قبل", "Due before")} ${dt(end)} · ${money(proj.bills)}</p></section><div class=split>${btn(t("سجّل تحويل", "Log transfer"), `transferForm(${i})`, "primary", "move")}${btn(t("أقدر أشتريها؟", "Can I afford it?"), `scenario(1,0,${i})`)}</div>` +
      chips(
        ar
          ? ["هالفترة", "٧ أيام", "٣٠ يوم", "الكل"]
          : ["Cycle", "7 days", "30 days", "All"],
        n,
        "changeAccountPeriod",
      ) +
      `<p>${dates}</p><section class=list>${line(t("صرفك", "Spent"), "", money(spent))}${line(t("دخل لك", "Received"), "", money(received))}${line(t("بين حساباتك", "Internal transfers"), t("ما تدخل في الصرف", "Excluded from spending"), money(sum(moves, (x) => (x.to === id ? -x.amount : x.amount))))}</section>` +
      (byCat.length
        ? section(
            t("أكثر شي صرفت عليه", "Top spending"),
            join(
              byCat
                .slice(0, 4)
                .map(([k, v]) => line(k, pct(v, spent) + "%", money(v))),
            ),
          )
        : "") +
      `<div class='flex heading'><h2>${t("آخر العمليات", "Recent activity")}</h2>${btn(t("شوف الكل", "See all"), `accountHistory(${i})`, "")}</div>` +
      transactions(list.slice(0, 5), id) +
      btn(
        t("تعديل الاسم والرصيد الافتتاحي", "Edit name & opening balance"),
        `openAccount(${i})`,
      ),
  );
  window.changeAccountPeriod = (j) => accountDetails(i, j);
}
function accountHistory(i) {
  go(1);
  bankFilter = accounts[i].id;
  render();
}
function transferForm(i = 0) {
  if (!accounts.length) return newPlan("account");
  let from = accounts[i] || accounts[0],
    to = accounts.find((x) => x !== from);
  modal(
    t("سجّل تحويل", "Log a transfer"),
    `<p>${t("للتسجيل بس، ما نحول فلوس من البنك. لا تكرر عملية مسجّلة برسالة.", "Records only, no bank payment. Skip transfers already logged by SMS.")}</p><form id=transferForm>${select("route", { own: t("بين حساباتي", "My accounts"), out: t("حوّلت لشخص", "Sent to someone"), in: t("وصلني تحويل", "Received from someone") }, to ? "own" : "out", "routeChanged()")}<section class=fields>${label(t("حسابي", "My account"), select("origin", accountMap(), from.id))}<div id=otherEnd>${label(t("إلى", "To"), select("target", accountMap(), to?.id))}</div>${field("movedOn", t("التاريخ", "Date"), now, "date", `max=${now} min=2000-01-01 required`)}</section>${!to ? btn(t("أضف حساب ثاني للتحويل بين حساباتك", "Add another account for internal transfers"), `newPlan('account')`) : ""}<div id=who>${field("person", t("اسم الطرف الثاني", "Other person"), "", "text", "maxlength=48")}</div><div class=split>${field("send", t("المبلغ", "Amount"), "", "number", "required")}${field("charge", t("الرسوم", "Fee"), 0)}</div>${field("reason", t("السبب أو المرجع", "Purpose or reference"), "", "text", "maxlength=100")}<section id=after></section><button class=primary>${t("حفظ بالسجل", "Save to history")}</button></form>`,
  );
  let form = $("#transferForm");
  function preview() {
    let own = val("route") === "own",
      incoming = val("route") === "in",
      a = accounts.find((x) => x.id === val("origin")),
      b = accounts.find((x) => x.id === val("target")),
      amount = amt("send"),
      fee = amt("charge"),
      next = a.cost + (incoming ? amount : -amount) - fee;
    $("#after").innerHTML =
      own && a === b
        ? t("اختر حساب ثاني للتحويل", "Select a different destination")
        : line(
            a.name,
            t("بعد التحويل والرسوم", "After transfer & fee"),
            money(next),
          ) +
          (own
            ? line(
                b.name,
                t("بعد التحويل", "After transfer"),
                money(b.cost + amount),
              )
            : "") +
          (next < 0
            ? `<p class=red>${t("الرصيد المسجل ما يكفي. راجع الرصيد الافتتاحي.", "Recorded funds are short. Check the opening balance.")}</p>`
            : "");
  }
  window.routeChanged = () => {
    let own = val("route") === "own";
    $("#otherEnd").hidden = !own;
    $("#who").hidden = own;
    $("#person").required = !own;
    preview();
  };
  form.oninput = preview;
  routeChanged();
  form.onsubmit = (e) => {
    e.preventDefault();
    let route = val("route"),
      own = route === "own",
      a = val("origin"),
      b = val("target"),
      fee = amt("charge"),
      n = amt("send"),
      date = val("movedOn"),
      person = val("person"),
      name = own ? t("تحويل بين حساباتي", "Account transfer") : person;
    if (!n || (own && a === b) || (!own && !person))
      return alert(t("راجع المبلغ والحسابات", "Check amount and accounts"));
    let link = uid(),
      x = {
        id: link,
        time: date === now ? Date.now() : +new Date(date + "T12:00:00"),
        name,
        date,
        note: val("reason"),
        account: a,
        to: own ? b : "",
        internal: own,
        category: route === "in" ? "income" : "transfer",
        amount: route === "in" ? n : -n,
        route,
        fee,
      };
    save(() => {
      state.ledger.unshift(x);
      if (fee)
        state.ledger.splice(1, 0, {
          id: uid(),
          parent: link,
          name: t("رسوم تحويل", "Transfer fee"),
          time: x.time,
          date,
          amount: -fee,
          account: a,
          category: "fee",
          note: x.note,
        });
    }, undefined, "transfer");
  };
}
function transferInfo(i) {
  let x = rows[i];
  if (x.parent) x = rows.find((y) => y.id === x.parent) || x;
  let m = accountMap();
  modal(
    x.name,
    `<section class=list>${line(t("من", "From"), x.date, `<bdi>${esc(x.route === "in" ? x.name : m[x.account])}</bdi>`)}${line(t("إلى", "To"), x.note, `<bdi>${esc(x.route === "in" ? m[x.account] : x.to ? m[x.to] : x.name)}</bdi>`)}${line(t("المبلغ", "Amount"), "", money(Math.abs(x.amount)))}${line(t("الرسوم", "Fee"), "", money(x.fee || 0))}</section>` +
      removeBtn(`deleteTransfer(${rows.indexOf(x)})`),
  );
}
function deleteTransfer(i) {
  let id = rows[i].id;
  save(
    () =>
      (state.ledger = state.ledger.filter(
        (x) => x.id !== id && x.parent !== id,
      )),
  );
}
function scenario(i, price = 0, idx = -1) {
  let buy = i === 1;
  modal(
    t(...calculators()[i].slice(0, 2)),
    `${label(t("احسب من", "Calculate from"), select("scope", { all: t("كل حساباتي", "All accounts"), ...accountMap() }, accounts[idx]?.id || "all", "resetProjection()"))}<p>${t("من اليوم", "From today")} ${dt(now)} ${t("إلى", "through")} ${dt(add(end, -1))} · ${remaining} ${t("يوم", "days")}</p><small id=excluded></small>${buy ? field("v0", t("سعر الشراء بالريال", "Purchase price · SAR"), price || "", "number", 'placeholder="0.00"') + `<input type=range step=.01 min=0 value="${price || 0}" oninput="$('#v0').value=this.value">` : ""}<div class=result aria-live=polite></div><div id=breakdown></div>${buy ? "" : `<details id=what><summary>${t("جرّب ميزانية ثانية", "Try different numbers")}</summary><p>${t("تجربة بس، ما تغيّر حساباتك.", "These values won’t change your records.")}</p>${[t("الرصيد", "Balance"), t("الالتزامات", "Bills"), t("محجوز", "Reserved"), t("الأيام", "Days")].map((v, j) => field("v" + j, v)).join("")}${btn(t("رجّع بياناتي", "Reset scenario"), "resetProjection()")}</details>`}${btn(t("راجع حساباتك", "Review accounts"), "go(1,2)")}${btn(t("ضبط موعد الدخل", "Edit payday"), "cycleForm()")}`,
  );
  let p,
    custom = false;
  function update() {
    let cost = buy ? amt("v0") : 0,
      res = $(".result"),
      n = custom ? +val("v3") : remaining,
      b = custom ? amt("v0") : p.funds,
      d = custom ? amt("v1") : p.bills,
      h = custom ? amt("v2") : p.held,
      left = b - d - h,
      after = left - cost;
    if (buy) {
      let slider = D.querySelector("[type=range]");
      slider.max = Math.max(1000, b / 100, cost / 100);
      slider.value = cost / 100;
    }
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      d < 0 ||
      h < 0 ||
      cost < 0 ||
      [...D.querySelectorAll("input[type=number]")].some(
        (el) => el.validity.badInput || el.validity.stepMismatch,
      )
    ) {
      res.textContent = t("راجع الأرقام", "Check values");
      return;
    }
    let status = !buy
      ? "daily"
      : !cost
        ? "empty"
        : cost > b
          ? "funds"
          : after < 0
            ? "short"
            : cost > limit(b, d, h, n)
              ? "tight"
              : "ok";
    res.dataset.status = status;
    let titles = {
      daily: custom
        ? t("حدّك التجريبي", "Simulated daily limit")
        : t("حدّك اليوم", "Daily allowance"),
      empty: t("اكتب السعر عشان نقارنه", "Enter a price to compare"),
      funds: t("الرصيد ما يكفي", "Not enough balance"),
      short: t("بتنقصك فلوس للالتزامات", "Would leave commitments short"),
      tight: t("تقدر، بس فوق حدّ اليوم", "Covered, above today’s limit"),
      ok: t("ضمن حدّ اليوم", "Within today’s limit"),
    };
    res.innerHTML =
      `<h3>${titles[status]}</h3>` +
      (buy && cost
        ? line(t("بعد الشراء", "Balance after purchase"), "", money(b - cost))
        : "") +
      line(
        t("المتاح بعد الالتزامات", "Free after commitments"),
        "",
        money(after),
      ) +
      line(
        t("لكل يوم", "Per day"),
        buy && cost ? t("قبل ", "Before ") + fmt(limit(b, d, h, n)) : "",
        money(limit(b - cost, d, h, n)),
      ) +
      (left < 0
        ? `<p>${t("قبل أي شراء، عندك عجز مسجّل قدره", "Existing shortfall before buying:")} ${money(-left)}</p>`
        : "") +
      (custom
        ? `<small>${t("الأرقام تحت من سجلك، مو من التجربة", "Breakdown below uses saved values.")}</small>`
        : "");
  }
  window.resetProjection = () => {
    let id = val("scope");
    p = projection(id);
    $("#excluded").textContent =
      id === "all"
        ? ""
        : t(
            "الحسبة لهالحساب بس. غير المخصّص مستبعد.",
            "Linked commitments only; unassigned costs excluded.",
          );
    custom = false;
    if (!buy) {
      [p.funds / 100, p.bills / 100, p.held / 100, remaining].forEach(
        (n, j) => ($("#v" + j).value = n),
      );
      $("#what").open = false;
    }
    $("#breakdown").innerHTML =
      section(
        t("كيف حسبناها؟", "What’s counted"),
        line(
          t("الرصيد المسجّل", "Recorded balance"),
          t("الافتتاحي مع كل العمليات", "Opening balance plus all activity"),
          money(p.funds),
        ) +
          line(
            t("التزامات", "Due"),
            t("تشمل المتأخرات", "Includes overdue payments"),
            money(-p.bills),
          ) +
          line(t("ادخار واحتياطي", "Savings & reserves"), "", money(-p.held)),
      ) +
      (p.goals.length || (id === "all" && state.reserve)
        ? `<details><summary>${t("تفاصيل المبلغ المحجوز", "Show reserved amounts")}</summary>${join(p.goals.map((g) => line(g.name, "", money(g.left))))}${id === "all" ? line(t("الاحتياطي", "Reserve"), "", money(state.reserve)) : ""}</details>`
        : "") +
      (p.chosen.length
        ? `<details><summary>${t("تفاصيل الالتزامات", "Show due payments")}</summary>${bills(p.chosen)}</details>`
        : "") +
      (id !== "all"
        ? `<p>${t("نحسب المرتبط بهالحساب بس. مبالغ غير مخصّصة ما حسبناها:", "Only linked commitments count. Unassigned and excluded:")} ${money(p.unassigned)}</p>`
        : "");
    update();
  };
  D.oninput = (e) => {
    if (e.target.id === "scope") return;
    custom = !buy;
    update();
  };
  resetProjection();
}
function workValue() {
  modal(
    t("كم ساعة من وقتك؟", "How much work is that?"),
    `${field("priceTime", t("سعر اللي بتشتريه", "Purchase price"), 100)}${label(t("طريقة حساب دخلك", "Pay basis"), select("basis", { hour: t("بالساعة", "Hourly"), day: t("باليوم", "Daily"), month: t("راتب شهري", "Monthly salary") }, "hour", "basisChanged()"))}<div class=result id=timeAnswer></div><section class=fields>${field("earn", t("صافي الأجر بالريال", "Take-home pay · SAR"), 50)}<div id=daysWork>${field("workdays", t("أيام العمل بالشهر", "Workdays / month"), 22)}</div>${field("hours", t("ساعات العمل باليوم", "Hours / day"), 8)}</section><p>${t("نحسب وقت العمل اللي يغطي سعر الشراء من صافي دخلك، بدون مصاريفك الثانية.", "Uses take-home pay before other spending. Your records won’t change.")}</p>`,
  );
  function update() {
    let b = val("basis"),
      d = b === "month" ? +val("workdays") : 1,
      h = +val("hours"),
      pay = +val("earn"),
      price = +val("priceTime"),
      rate = b === "hour" ? pay : pay / (b === "day" ? h : h * d),
      mins = Math.round((60 * price) / rate);
    $("#daysWork").hidden = b !== "month";
    $("#timeAnswer").innerHTML =
      pay > 0 &&
      price > 0 &&
      h > 0 &&
      h <= 24 &&
      Number.isInteger(d) &&
      d >= 1 &&
      d <= 31
        ? `<strong>${Math.floor(mins / 60)} ${t("ساعة", "h")}${mins % 60 ? " · " + (mins % 60) + t(" دقيقة", " min") : ""}</strong>` +
          line(
            t("ما يعادل بالأيام", "Equivalent workdays"),
            "",
            `<b>${(price / rate / h).toFixed(2)}</b>`,
          ) +
          line(t("قيمة الساعة", "Hourly rate"), "", money(cash(rate))) +
          line(
            t("نسبة من دخلك", "Share of pay"),
            $("#basis").selectedOptions[0].textContent,
            `<b>${((price * 100) / pay).toFixed(1)}%</b>`,
          )
        : t("راجع الأرقام", "Check inputs");
  }
  window.basisChanged = () => {
    $("#earn").value = "";
    update();
  };
  D.oninput = update;
  update();
}
