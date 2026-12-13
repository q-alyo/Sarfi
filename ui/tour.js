const tour = document.createElement("dialog");
tour.id = "tour";
tour.setAttribute("aria-labelledby", "tourTitle");
tour.setAttribute("aria-describedby", "tourText");
document.body.append(tour);
function helpButton() {
  return `<button id=guide aria-label="${t("جولة تعريفية", "Start guided tour")}" onclick="startTour()"><svg class=symbolic viewBox="0 0 24 24" width=22 height=22 aria-hidden=true fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round><circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.65 2.65 0 1 1 4 2.3Q12 12 12 13.5M12 16.6v.1"/></svg></button>`;
}
let tips = [],
  stepNo = 0,
  returnPage;
function startTour() {
  if (tour.open) return;
  returnPage = { tab, sub, y: scrollY };
  tab = sub = 0;
  render();
  $("main")
    .getAnimations()
    .forEach((a) => a.cancel());
  scrollTo(0, 0);
  tips = [
    ...(mask
      ? []
      : [
          [
            "#daily",
            t("كم تقدر تصرف اليوم؟", "Your daily allowance"),
            t(
              "هذا تقدير على حسب رصيدك والتزاماتك والأيام الباقية لين ينزل دخلك. اضغط ⓘ عشان تشوف الحسبة.",
              "This estimate uses your balance, commitments and days until payday. Tap ⓘ to see the calculation.",
            ),
          ],
          [
            ".actions button",
            t("ابدأ بحساباتك", "Start with accounts"),
            t(
              "أضف حساباتك وسجّل رصيد كل واحد. هنا تقدر تتابع مصروفاتك وتسجّل التحويلات بين حساباتك.",
              "Add accounts and their balances here. Track spending and record transfers without moving real money.",
            ),
          ],
          demo
            ? [
                "#sim",
                t("جرّب عملية شراء", "Try a purchase"),
                t(
                  "بعد الجولة، اضغط هنا وبتشوف عملية تجريبية بـ 25.50 ريال فوق آخر عملياتك. ما ينخصم منك شي.",
                  "After the tour, tap here to add a 25.50 SAR example at the top of your activity. No real charge.",
                ),
              ]
            : [
                ".actions button:nth-child(2)",
                t("قبل لا تشتري", "Before you buy"),
                t(
                  "اكتب السعر وحدّد الحساب عشان تعرف كم بيبقى لك بعد الشراء.",
                  "Enter a price and pick an account to see what you would have left.",
                ),
              ],
          [
            "#quick",
            t("دفعت كاش؟", "Paid cash?"),
            t(
              "إذا ما وصلتك رسالة، اضغط + وسجّل المبلغ والتصنيف والحساب بنفسك.",
              "If there’s no bank text, tap + to enter the amount, category and account yourself.",
            ),
          ],
        ]),
    [
      "#tab1",
      t("راجع عملياتك", "Find a transaction"),
      t(
        "ابحث باسم المحل أو اختر حساب أو تصنيف. اضغط على أي عملية عشان تراجع تفاصيلها.",
        "Search by merchant or filter by account or category. Tap a transaction to review it.",
      ),
    ],
    [
      "#tab2",
      t("وين راحت فلوسك؟", "Where did it go?"),
      t(
        "اختر الفترة وشوف أكثر شي صرفت عليه، أو افتح الخريطة عشان تقارن الأيام.",
        "Pick a period to see your top categories, or compare days on the heatmap.",
      ),
    ],
    [
      "#tab3",
      t("رتّب التزاماتك", "Plan ahead"),
      t(
        "حدّد موعد دخلك، وأضف فواتيرك وأقساطك. هنا بعد تلقى الديون والمستحقات وأهداف الادخار.",
        "Set payday and add bills or installments. Track what you owe, what’s owed to you and your savings goals.",
      ),
    ],
    [
      "#tab4",
      t("احسبها قبل ما تدفع", "Run the numbers"),
      t(
        "جرّب حاسبة الأقساط أو قسّم الفاتورة بينك وبين أصحابك. الحاسبات ما تخصم من رصيدك.",
        "Estimate installments or split a bill with friends. Calculators don’t change your balance.",
      ),
    ],
    [
      "[aria-label=Privacy]",
      t("خصوصيتك بلمسة", "Hide your figures"),
      t(
        "اضغط على العين عشان تخفي بياناتك، واضغط مرّة ثانية عشان ترجع تظهر.",
        "Tap the eye to hide your financial details. Tap again to reveal them.",
      ),
    ],
    [
      "[aria-label=Settings]",
      t("خلّ التطبيق يناسبك", "Make it yours"),
      t(
        "بدّل بين العرض المدرسي والوضع الشخصي. على أندرويد تقدر تفعّل استقبال رسائل البنك الجديدة بإذنك. زر ؟ يعيد الجولة.",
        "Switch between demo and personal mode. On Android, opt in to new bank texts here. Tap ? to replay this tour.",
      ),
    ],
  ];
  tour.innerHTML =
    "<div id=spot></div><article id=coach><div id=lesson aria-live=polite></div><div id=walk><button id=tskip></button><button id=tprev></button><button id=tnext></button></div></article>";
  tour.showModal();
  $("#tnext").onclick = () => showTip(stepNo + 1);
  $("#tprev").onclick = () => showTip(stepNo - 1);
  $("#tskip").onclick = exitTour;
  showTip(0);
  $("#tnext").focus({ preventScroll: true });
}
function showTip(i) {
  if (i >= tips.length) return exitTour();
  stepNo = Math.max(0, i);
  let [target, title, copy] = tips[stepNo];
  $("#lesson").innerHTML =
    `<small>${stepNo + 1} / ${tips.length}</small><h2 id=tourTitle>${title}</h2><p id=tourText>${copy}</p>`;
  $("#tskip").textContent = t("تخطّي", "Skip");
  $("#tprev").textContent = t("السابق", "Back");
  $("#tprev").disabled = !stepNo;
  $("#tnext").textContent =
    stepNo === tips.length - 1 ? t("تم", "Done") : t("التالي", "Next");
  positionTip();
  pulse($("#spot"), [{ opacity: 0.4, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], 300, "spot");
  motion(
    $("#lesson"),
    [
      { opacity: 0.35, transform: "translateY(4px)" },
      { opacity: 1, transform: "none" },
    ],
    170,
  );
}
function positionTip() {
  if (!tour.open) return;
  let el = $(tips[stepNo][0]);
  if (!el) return exitTour();
  let h = innerHeight,
    c = $("#coach"),
    b = $("#spot"),
    r = el.getBoundingClientRect();
  if (el.closest("main")) {
    scrollTo(0, Math.max(0, scrollY + r.top - 68));
  } else scrollTo(0, 0);
  r = el.getBoundingClientRect();
  let y = Math.max(2, r.top - 4),
    bottom = Math.min(h - 2, r.bottom + 4);
  Object.assign(b.style, {
    top: y + "px",
    left: r.left - 3 + "px",
    width: r.width + 6 + "px",
    height: bottom - y + "px",
    borderRadius: el.id === "daily" ? "14px" : "18px",
  });
  let below = h - bottom > y;
  let room = below ? h - bottom : y;
  c.style.maxHeight = Math.max(64, room - 24) + "px";
  c.style.top = (below ? bottom + 12 : y - 12 - c.offsetHeight) + "px";
  $("#lesson").scrollTop = 0;
}
function exitTour() {
  tour.close();
  tour.innerHTML = "";
  tab = returnPage.tab;
  sub = returnPage.sub;
  render();
  scrollTo(0, returnPage.y);
  $("#guide").focus({ preventScroll: true });
}
tour.oncancel = (e) => {
  e.preventDefault();
  exitTour();
};
addEventListener("resize", positionTip);
document.fonts.ready.then(positionTip);
