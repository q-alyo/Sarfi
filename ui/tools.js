function calculators() {
  return [
    [
      "وش باقي لي لين ينزل دخلي؟",
      "Daily allowance",
      [
        ["الرصيد", "Balance", Math.max(0, balance / 100)],
        ["الالتزامات", "Commitments", due / 100],
        ["محجوز", "Reserved", (balance - due - free) / 100],
        ["الأيام", "Days", remaining],
      ],
      (b, d, s, n) =>
        n > 0 && Number.isInteger(n)
          ? money(limit(cash(b), cash(d), cash(s), n)) + " / " + t("يوم", "day")
          : null,
    ],
    [
      "أقدر أشتريها؟",
      "Can I afford it?",
      [["السعر", "Price", 349]],
      (p) => {
        let left = free - cash(p),
          future = limit(left, 0, 0, remaining);
        return (
          `<h3>${left < 0 ? t("أكثر من اللي معك", "Exceeds free funds") : cash(p) > available ? t("فوق حد اليوم", "Above today’s limit") : t("ضمن الحد", "Within today’s limit")}</h3>` +
          line(
            t("الرصيد بعد الشراء", "After purchase"),
            "",
            money(balance - cash(p)),
          ) +
          line(
            t("بعد الالتزامات والادخار", "After bills & savings"),
            "",
            money(left),
          ) +
          line(
            t("الحد الجديد", "New daily limit"),
            t("كان ", "Was ") + fmt(available),
            money(future),
          ) +
          join(
            planList("goal")
              .filter((g) => g.cost > g.left)
              .map((g) =>
                line(
                  g.name,
                  t(
                    "أيام إضافية لو ادخرت الحد",
                    "Extra days if saving daily limit",
                  ),
                  `<b>${future && available ? Math.ceil((g.cost - g.left) / future) - Math.ceil((g.cost - g.left) / available) : "—"}</b>`,
                ),
              ),
          )
        );
      },
    ],
    [
      "مدة الادخار",
      "Savings timeline",
      [
        ["الهدف", "Target", 2500],
        ["المدّخر", "Saved", 500],
        ["شهريًا", "Monthly deposit", 250],
      ],
      (g, s, m) =>
        m ? Math.ceil(Math.max(g - s, 0) / m) + t(" شهر", " months") : null,
    ],
    [
      "سداد مبكر",
      "Debt payoff",
      [
        ["الباقي", "Outstanding", 2400],
        ["نسبة سنوية ٪", "Annual rate %", 0],
        ["الدفعة الشهرية", "Monthly payment", 400],
        ["زيادة شهرية", "Additional payment", 100],
      ],
      (p, r, m, e) => {
        let a = loan(p, r, m),
          b = loan(p, r, m + e);
        return [a, b]
          .map(
            (v, i) =>
              `<p>${i ? t("مع الزيادة", "With extra") : t("الحالي", "Current")}</p>${isFinite(v) ? v + t(" شهر", " months") : t("الدفعة ما تكفي للسداد", "Payment too low")}`,
          )
          .join("");
      },
    ],
    [
      "توزيع الميزانية",
      "Budget split",
      [
        ["الدخل", "Income", 2000],
        ["احتياجات ٪", "Needs %", 50],
        ["رغبات ٪", "Wants %", 30],
      ],
      (v, n, w) =>
        n + w <= 100
          ? ["احتياجات|Needs", "رغبات|Wants", "ادخار|Savings"]
              .map((s, i) =>
                line(
                  t(...s.split("|")),
                  "",
                  money(Math.round(v * [n, w, 100 - n - w][i])),
                ),
              )
              .join("")
          : null,
    ],
    [
      "تكلفة الاشتراكات",
      "Subscription cost",
      [
        ["الدفعة", "Charge", 95],
        ["مرات في السنة", "Charges per year", 12],
      ],
      (p, n) =>
        line(
          t("متوسط الشهر", "Monthly average"),
          "",
          money(cash((p * n) / 12)),
        ) + line(t("سنة", "Annual"), "", money(cash(p * n))),
    ],
    [
      "الأقساط",
      "Installments",
      [
        ["السعر", "Price", 3600],
        ["دفعة أولى", "Up front", 600],
        ["عدد الدفعات", "Payments", 6],
        ["مجموع الرسوم", "Total fees", 0],
      ],
      (p, d, n, f) =>
        n && Number.isInteger(n) && d <= p
          ? money(cash((p - d + f) / n)) + " × " + n
          : null,
    ],
    [
      "قطّة الفاتورة",
      "Split a bill",
      [
        ["الإجمالي", "Total", 130],
        ["الأشخاص", "People", 3],
      ],
      (p, n) =>
        n && Number.isInteger(n)
          ? money(Math.floor(cash(p) / n)) +
            " × " +
            n +
            `<p>${t("الباقي للتوزيع", "Remainder to allocate")} ${money(cash(p) % n)}</p>`
          : null,
    ],
    [
      "الخصم",
      "Discount",
      [
        ["السعر", "Price", 300],
        ["الخصم ٪", "Discount %", 25],
      ],
      (p, r) =>
        r <= 100
          ? money(cash(p * (1 - r / 100))) +
            `<p>${t("التوفير", "Saved")} ${money(cash((p * r) / 100))}</p>`
          : null,
    ],
    [
      "الضريبة",
      "VAT",
      [
        ["قبل الضريبة", "Before tax", 100],
        ["النسبة ٪", "Rate %", 15],
      ],
      (p, r) =>
        money(cash(p * (1 + r / 100))) +
        `<p>${t("الضريبة", "Tax")} ${money(cash((p * r) / 100))}</p>`,
    ],
    [
      "صندوق الطوارئ",
      "Emergency fund",
      [
        ["ضروريات الشهر", "Monthly essentials", 1200],
        ["الأشهر", "Months", 3],
      ],
      (p, n) => money(cash(p * n)),
    ],
    [
      "كم ساعة من وقتك؟",
      "Hours of work",
      [
        ["السعر", "Price", 350],
        ["الأجر بالساعة", "Hourly pay", 25],
      ],
      (p, h) => (h ? (p / h).toFixed(2) + t(" ساعة", " hours") : null),
    ],
  ];
}
function tools() {
  let items = calculators();
  return credit() + join(
    [
      [0, 1, 4],
      [2, 3, 5, 6, 10],
      [7, 8, 9, 11],
    ].map(
      (ids, k) =>
        `<h2>${[t("مصروفي اليومي", "Everyday spending"), t("التخطيط المالي", "Planning ahead"), t("عند الشراء", "At checkout")][k]}</h2><section class=list>${join(ids.map((i) => `<button data-calc=${i} class="row route" onclick="calc(${i})"><span class=symbol>${toolSymbol(i)}</span><div>${t(...items[i].slice(0, 2))}</div>${arrow()}</button>`))}</section>`,
    ),
  );
}
function credit() {
  return `<section class=credit><h3>${t("من إعداد", "Made by Qusai")}</h3><p dir=rtl lang=ar>اول ثانوي فصل 2 - قصي فيصل اليوسف</p></section>`;
}
function calc(i, price) {
  if (i === 0 || i === 1) return scenario(i, price);
  if (i === 11) return workValue();
  let [a, b, fields, fn] = calculators()[i];
  if (price != null) fields[0][2] = price;
  modal(
    t(a, b),
    `<p>${t("جرّب براحتك، ما راح يتغيّر سجلك.", "What-if only. Your records won’t change.")}</p><div class=result aria-live=polite></div><section class="fields calculator">${join(fields.map(([a, b, v], j) => field("v" + j, t(a, b), v, "number", "required")))}</section>${i === 1 ? `<input type=range aria-label="${t("السعر", "Price")}" step=.01 min=0 max=${Math.max(1000, balance / 100, fields[0][2])} value=${fields[0][2]} oninput="$('#v0').value=this.value">` : ""}${i === 3 ? `<p>${t("معدل ثابت، أقساط شهرية دون رسوم أخرى", "Fixed rate, monthly payments, no other fees")}</p>` : ""}`,
  );
  function update() {
    let values = fields.map((_, j) => $("#v" + j));
    if (i === 1) {
      let slider = D.querySelector("[type=range]");
      slider.max = Math.max(+slider.max, +values[0].value);
      slider.value = values[0].value;
    }
    $(".result").innerHTML =
      (values.every((x) => x.validity.valid) &&
        fn(...values.map((x) => +x.value))) ||
      t("تأكّد من الأرقام", "Check values");
  }
  if (i === 6)
    D.querySelector(".page").insertAdjacentHTML(
      "beforeend",
      btn(
        t("رتّب الأقساط", "Create schedule"),
        "splitForm(-1,{price:+val('v0') + +val('v3'),down:+val('v1'),count:+val('v2')})",
      ),
    );
  D.oninput = update;

  update();
}
