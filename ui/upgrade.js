const sheet = document.createElement("dialog");
sheet.id = "sheet";
document.body.append(sheet);
const glyphs = {
  food: "☕",
  ride: "🚕",
  shop: "🛍",
  fee: "٪",
  sub: "↻",
  income: "↓",
  withdrawal: "↑",
  transfer: "⇄",
  refund: "↩",
  other: "●",
  health: "✚",
  school: "✎",
  fun: "♫",
  grocery: "🛒",
};
function categoryStyle(k) {
  return (
    state.appearance?.[k] ||
    state.custom.find((c) => c.id === k) || {
      icon: glyphs[k] || "●",
      color: "#2563EB",
    }
  );
}
function syncChoices() {
  for (let b of document.querySelectorAll("button.choose")) {
    let el = b.nextElementSibling;
    if (!el) continue;
    const text =
      el.tagName === "SELECT"
        ? el.selectedOptions[0]?.textContent
        : el.value
          ? dt(el.value, { year: "numeric", month: "short", day: "numeric" })
          : "";
    if (b.textContent !== text) b.textContent = text || "—";
  }
}
new MutationObserver((m) => {
  if (
    m.some((x) =>
      [...x.addedNodes].some(
        (n) =>
          (n.nodeType === 1 &&
            n.matches?.("button.choose,select,input[type=date]")) ||
          n.querySelector?.(".choose"),
      ),
    )
  )
    syncChoices();
}).observe(document.body, { childList: true, subtree: true });
function picker(title, content) {
  sheet.innerHTML = `<div class=flex><h3>${esc(title)}</h3><button type=button aria-label="${t("إغلاق", "Close")}" onclick="sheet.close()">×</button></div>${content}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  motion(sheet, [
    { transform: "translateY(28px)", opacity: 0.6 },
    { transform: "none", opacity: 1 },
  ]);
}
function choose(b) {
  let el = b.nextElementSibling;
  let isCat = ["category", "cat", "splitCat"].includes(el.id);
  let grid = ["anchor", "count", "pay"].includes(el.id);
  picker(
    b.closest("label")?.firstChild?.textContent || t("وش تختار؟", "Choose"),
    `<div class="options ${grid ? "numbers" : ""}">` +
      join(
        [...el.options].map(
          (o, i) =>
            `<button type=button data-value="${esc(o.value)}" aria-pressed="${o.selected}">${isCat && o.value ? `<span>${categorySymbol(o.value)}</span>` : ""}<bdi>${esc(o.textContent)}</bdi>${!grid && o.selected ? " ✓" : ""}</button>`,
        ),
      ) +
      "</div>",
  );
  sheet.querySelectorAll("[data-value]").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        el.selectedIndex = i;
        sheet.close();
        syncChoices();
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }),
  );
}
function datePicker(b) {
  const el = b.nextElementSibling;
  let first = (el.value || now).slice(0, 8) + "01",
    min = el.min || "2000-01-01",
    max = el.max || "2099-12-31";
  function draw() {
    let dates = Array.from({ length: days(first, advance(first, 1)) }, (_, i) =>
      add(first, i),
    );
    picker(
      t("اختر التاريخ", "Choose a date"),
      `<div dir=ltr class="flex dates"><button id=prevMonth ${first <= min ? "disabled" : ""}>‹</button><button id=year>${dt(first, { year: "numeric", month: "long" })} ⌄</button><button id=nextMonth ${advance(first, 1) > max ? "disabled" : ""}>›</button></div><div class=grid dir=ltr>${join(Array.from({ length: 7 }, (_, i) => `<small>${dt(add("2026-01-04", i), { weekday: "narrow" })}</small>`))}${"<div></div>".repeat(new Date(first).getUTCDay())}${join(dates.map((s, i) => `<button data-day="${i + 1}" aria-label="${s}" aria-pressed="${s === el.value}" class="${s === now ? "picked" : ""}" ${s < min || s > max ? "disabled" : ""}>${i + 1}</button>`))}</div>${now >= min && now <= max ? btn(t("اليوم", "Today"), "", "soft", "thisDay") : ""}`,
    );
    $("#prevMonth").onclick = () => {
      first = advance(first, -1);
      draw();
    };
    $("#nextMonth").onclick = () => {
      first = advance(first, 1);
      draw();
    };
    $("#year").onclick = () => {
      const a = +min.slice(0, 4),
        z = +max.slice(0, 4);
      picker(
        t("اختر السنة", "Year"),
        '<div class="options years">' +
          join(
            Array.from(
              { length: z - a + 1 },
              (_, i) =>
                `<button aria-pressed="${a + i === +first.slice(0, 4)}">${a + i}</button>`,
            ),
          ) +
          "</div>",
      );
      sheet.querySelectorAll(".years button").forEach(
        (btn) =>
          (btn.onclick = () => {
            first = btn.textContent + first.slice(4);
            if (first > max) first = max.slice(0, 8) + "01";
            draw();
          }),
      );
      sheet
        .querySelector("[aria-pressed=true]")
        ?.scrollIntoView({ block: "center" });
    };
    if ($("#thisDay")) $("#thisDay").onclick = () => set(now);
    sheet
      .querySelectorAll("[data-day]")
      .forEach((b) => (b.onclick = () => set(dates[+b.dataset.day - 1])));
  }
  function set(s) {
    el.value = s;
    sheet.close();
    syncChoices();
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  draw();
}
function manageCategories() {
  return (
    up(5, t("الإعدادات", "Settings")) +
    `<h2>${t("تصنيفاتي", "Categories")}</h2><p>${t("اختر تصنيف عشان تضبط حد الصرف أو تغيّر شكله.", "Pick a category to set its limit, icon or color.")}</p><section class=list>` +
    join(
      Object.entries(cats()).map(([id, name], i) => {
        let c = categoryStyle(id),
          cap = planList("budget").find((x) => x.category === id)?.cost;
        return `<button id="manage-${esc(id)}" class=row onclick="editCategory(${i})"><span class=badge style="color:${/^#[a-f0-9]{6}$/i.test(c.color) ? c.color : "inherit"}">${categorySymbol(id)}</span><div>${esc(name)}</div>${cap ? money(cap) : ""}${ar ? "‹" : "›"}</button>`;
      }),
    ) +
    "</section>" +
    btn(t("＋ تصنيف جديد", "＋ Custom category"), "customCat()")
  );
}
const swatches = [
  "#2563EB",
  "#3180cb",
  "#775bd6",
  "#cf5265",
  "#cd8523",
  "#009dab",
];
function colors(current) {
  return `<div class=colors>${join(swatches.map((color, i) => `<button type=button style="background:${color}" aria-label="${color}" aria-pressed="${color === current}" onclick="$('#color').value='${color}';document.querySelectorAll('.colors button').forEach(x=>x.setAttribute('aria-pressed',x===this))"></button>`))}</div><input type=hidden id=color value="${esc(current)}">`;
}
function editCategory(i) {
  let [id, name] = Object.entries(cats())[i],
    style = categoryStyle(id),
    cost = planList("budget").find((x) => x.category === id)?.cost || 0,
    spent = out(range(start, end).filter((x) => x.category === id));
  modal(
    name,
    `<form id=categoryEdit><section><small>${t("صرفك هالفترة", "Spent this cycle")}</small><h2>${money(spent)}</h2>${cost ? bar(spent, cost) : ""}</section>${field("alias", t("اسم التصنيف", "Label"), name, "text", "required maxlength=32")}${field("cap", t("حد الصرف لكل دورة · صفر بدون حد", "Limit each cycle · 0 for none"), cost / 100)}${field("icon", t("الرمز", "Icon"), style.icon, "text", "required maxlength=6")}${colors(style.color)}${saveButton()}</form>`,
  );
  $("#categoryEdit").onsubmit = (e) => {
    e.preventDefault();
    let n = val("alias"),
      cost = amt("cap");
    if (!n || !val("icon")) return;
    save(() => {
      state.appearance ??= {};
      state.appearance[id] = {
        icon: val("icon"),
        color: val("color"),
        name: n === baseCats()[id] ? "" : n,
      };
      state.plans = state.plans.filter(
        (x) => x.type !== "budget" || x.category !== id,
      );
      if (cost)
        state.plans.push({
          id: uid(),
          type: "budget",
          name: id,
          category: id,
          date: now,
          cost,
          left: 0,
          freq: 1,
        });
    });
  };
}
const numbers = (n, min = 1) =>
  Object.fromEntries(
    Array.from({ length: n - min + 1 }, (_, i) => [min + i, String(min + i)]),
  );
function splitList() {
  let a = planList("split");
  return (
    up(3, t("التخطيط", "Plan")) +
    `<h2>${t("أقساطي", "Installments")}</h2><section class=hero><small>${t("باقي عليك", "Still to pay")}</small><div class=big>${money(sum(a, (p) => p.left))}</div></section>` +
    btn(
      t("＋ قسّط مشترياتك", "＋ Add installment plan"),
      "splitForm()",
      "primary",
      "newSplit",
    ) +
    join(
      a.map((p) => {
        let xs = installments(p),
          x = xs.find((x) => x.cost);
        return (
          `<section>` +
          line(
            p.name,
            x
              ? providerName(p.provider) +
                  " · " +
                  dt(x.date) +
                  " · " +
                  fmt(x.cost) +
                  " SAR"
              : t("سدّدت كل الأقساط", "Paid off"),
            money(p.left),
            "splitInfo(" + state.plans.indexOf(p) + ")",
          ) +
          bar(p.total - p.left, p.total) +
          `<small>${xs.filter((x) => !x.cost).length} / ${p.count} ${t("دفعات مكتملة", "payments completed")}</small></section>`
        );
      }),
    ) +
    `<p>${t("هنا تتابع أقساطك بس. التطبيق ما يسحب من حسابك.", "Tracking only. Sarfi never charges your account.")}</p>`
  );
}
function splitForm(i = -1, seed = {}) {
  const p = state.plans[i],
    first = p?.first || now;
  modal(
    t("جدول الأقساط", "Installment schedule"),
    `<form id=splitForm>${purchaseFields(p)}${field("item", t("وش شريت؟", "Purchase"), p?.name, "text", "required maxlength=55")}${label(t("عن طريق", "Provider"), select("provider", { Tamara: t("تمارا", "Tamara"), Tabby: t("تابي", "Tabby"), Other: t("غيرها", "Other") }, p?.provider))}${field("price", t("الإجمالي مع الرسوم", "Total incl. fees"), p ? p.total / 100 : (seed.price ?? ""), "number", "required")}<div class=split>${field("down", t("دفعة مقدّمة", "Down payment"), p ? (p.down || 0) / 100 : seed.down || 0)}${field("paid", t("سدّدت من الأقساط", "Installments paid"), p ? (p.total - p.left - (p.down || 0)) / 100 : 0, "number", "required")}</div><section class=fields>${label(t("عدد الدفعات", "Payments"), select("count", numbers(60, 2), p?.count || seed.count || 4))}${field("first", t("أول دفعة", "First installment"), first, "date", "required min=2000-01-01 max=2099-12-31")}${label(t("يوم السداد بالشهر", "Monthly due day"), select("anchor", numbers(31), p?.anchor || day(first)))}${label(t("التصنيف", "Category"), select("splitCat", cats(), p?.category || "shop"))}</section><p>${t("نقسّم الباقي بعد الدفعة المقدّمة. اللي سدّدته من الأقساط ما ينخصم مرّتين. إذا الشهر أقصر، السداد آخر يوم فيه.", "We split the total after your down payment. Past payments are not charged again. Short months use their last day.")}</p><div id=preview></div>${saveButton()}</form>`,
  );
  let draft;
  function preview() {
    let total = amt("price"),
      down = amt("down"),
      paid = amt("paid") + down,
      anchor = +val("anchor"),
      count = +val("count");
    draft = null;
    if (
      total - down < count ||
      down < 0 ||
      paid < 0 ||
      paid > total ||
      !val("first")
    ) {
      $("#preview").textContent = t(
        "راجع الإجمالي والمبلغ المدفوع",
        "Check total and amount paid",
      );
      return;
    }
    let first = advance(val("first"), 0, anchor);
    draft = {
      ...p,
      type: "split",
      name: val("item"),
      product: val("product"),
      modelKind: val("modelKind"),
      store: val("storeName"),
      payFrom: val("payFrom"),
      total,
      down,
      left: total - paid,
      provider: val("provider"),
      count,
      anchor,
      first,
      date: first,
      category: val("splitCat"),
      freq: 1,
      cost: Math.ceil((total - down) / count),
    };
    $("#preview").innerHTML = timeline(draft);
  }
  $("#first").onchange = () => {
    $("#anchor").value = day(val("first"));
    syncChoices();
    preview();
  };
  $("#anchor").onchange = () => {
    $("#first").value = advance(val("first"), 0, +val("anchor"));
    syncChoices();
    preview();
  };
  $("#splitForm").oninput = preview;
  preview();
  $("#splitForm").onsubmit = (e) => {
    e.preventDefault();
    preview();
    if (!draft || !draft.name) return;
    save(() => {
      if (p) state.plans[i] = draft;
      else state.plans.push({ ...draft, id: uid() });
      tab = 3;
      sub = 7;
    });
  };
}
function timeline(p) {
  return (
    `<section><div class=flex><strong>${t("باقي عليك", "Remaining")}</strong>${money(p.left)}</div>${bar(p.total - p.left, p.total)}<small>${t("سدّدت", "Paid")} ${money(p.total - p.left)} / ${money(p.total)}</small></section><section class=list>${p.down ? line(t("دفعة مقدّمة", "Down payment"), t("مدفوعة", "Paid"), money(p.down), "", "✓") : ""}` +
    join(
      installments(p).map((x) =>
        line(
          dt(x.date, { day: "numeric", month: "short", year: "numeric" }),
          !x.cost
            ? t("مدفوعة", "Paid")
            : x.cost !== x.amount
              ? t("باقي من الدفعة", "Partially paid · due")
              : x.date < now
                ? t("متأخرة", "Overdue")
                : t("موعد الدفعة", "Scheduled"),
          money(x.cost || x.amount),
          "",
          x.cost ? String(x.number) : "✓",
        ),
      ),
    ) +
    "</section>"
  );
}
function providerName(k) {
  return (
    {
      Tamara: t("تمارا", "Tamara"),
      Tabby: t("تابي", "Tabby"),
      Other: t("غيرها", "Other"),
    }[k] || ""
  );
}
function splitInfo(i) {
  let p = state.plans[i];
  modal(
    p.name,
    productDetails(p) +
      (p.left
        ? btn(
            t("سجّل دفعة", "Record payment"),
            `splitPay(${i})`,
            "primary",
            "payNext",
          )
        : "") +
      timeline(p) +
      btn(t("تعديل الجدول", "Edit schedule"), `splitForm(${i})`) +
      removeBtn(`removePlan(${i})`),
  );
}
function splitPay(i) {
  let p = state.plans[i],
    x = installments(p).find((x) => x.cost);
  modal(
    p.name,
    `<form id=payForm><p>${dt(x.date)} · ${money(x.cost)}</p>${field("portion", t("كم دفعت؟", "Payment amount"), x.cost / 100, "number", "required")}${label(t("من أي حساب؟", "Account"), select("acct", accountMap(), p.payFrom))}${tick("recorded", t("العملية مسجّلة من الرسائل، لا تخصمها مرتين", "Already logged by SMS — skip ledger entry"))}${saveButton()}</form>`,
  );
  $("#payForm").onsubmit = (e) => {
    e.preventDefault();
    let n = amt("portion");
    if (!n || n > p.left)
      return alert(t("راجع المبلغ المتبقي", "Check the outstanding amount"));
    save(() => {
      p.left -= n;
      if (!$("#recorded").checked)
        state.ledger.unshift({
          id: uid(),
          time: Date.now(),
          date: now,
          name: p.name,
          amount: -n,
          account: val("acct"),
          category: p.category,
        });
    }, undefined, "payment");
  };
}
