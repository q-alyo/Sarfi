// Presenter simulator (web, demo mode only). Mock bank SMS → clearly labelled in-site
// notification → demo ledger row via save() (math, charts, persistence, undo). No real SMS or money.
strokes.ban = "M12 3A9 9 0 1 1 11.99 3M5.6 5.6L18.4 18.4";
strokes.key = "M14 10a4 4 0 1 0 0.01 0M11 13L3 21M6 18L8 20M8 16L10 18";
strokes.atm = "M3 4H21V11H3ZM6 11V20H18V11M12 14V17M9 7H15";
const simIcon = `<svg aria-hidden=true width=18 height=18 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M7 3H17Q19 3 19 5V19Q19 21 17 21H7Q5 21 5 19V5Q5 3 7 3ZM10 18H14"/><path d="M8.5 9.5L11 12L15.5 7.5" class=simtick /></svg>`;
const simPresets = () => ({
  albaik: ["food", -1, 2550, "ALBAIK", "food", t("شراء البيك", "Albaik purchase"), t("شراء عبر مدى", "Mada purchase"), t("لدى", "At")],
  salary: ["income", 1, 210000, t("مكافأة الجامعة", "Allowance"), "income", t("راتب / مكافأة", "Salary"), t("إيداع راتب", "Salary deposit"), t("من", "From")],
  in: ["transfer", 1, 15000, t("سارة", "Sara"), "transfer", t("حوالة واردة", "Incoming transfer"), t("حوالة واردة", "Incoming transfer"), t("من", "From")],
  out: ["transfer", -1, 20000, t("خالد", "Khalid"), "transfer", t("حوالة صادرة", "Outgoing transfer"), t("حوالة صادرة", "Outgoing transfer"), t("إلى", "To")],
  refund: ["refund", 1, 8900, "Jarir", "refund", t("استرداد", "Refund"), t("استرداد مبلغ", "Refund credited"), t("من", "From")],
  atm: ["atm", -1, 30000, "ATM", "withdrawal", t("سحب صراف", "ATM"), t("سحب صراف آلي", "ATM withdrawal"), t("الموقع", "At")],
  fee: ["fee", -1, 575, t("رسوم بنكية", "Bank fee"), "fee", t("رسوم", "Fee"), t("خصم رسوم", "Fee deducted"), t("البيان", "For")],
  declined: ["ban", 0, 4200, "Uber", "", t("عملية مرفوضة", "Declined"), t("عملية مرفوضة: الرصيد غير كافٍ", "Declined: insufficient funds"), t("لدى", "At")],
  otp: ["key", 0, 9900, "noon", "", t("رمز تحقق", "OTP"), t("رمز التحقق 000000 · لا تشاركه", "OTP 000000 · never share it"), t("لدى", "At")],
});
let simSel = "albaik",
  simOpen = false,
  simTimer,
  simNoteTimer;
const simAllowed = () => demo && !mask,
  simHidden = () => S.simHidden === "1",
  simEl = (id, tag = "div") => $("#" + id) || Object.assign(document.createElement(tag), { id });
// Exit animation holds its last frame, then hides and is discarded (instant with reduced motion).
function simOut(n, frames, ms, done) {
  if (lessMotion.matches || mask || !n.animate) return done();
  let a = n.animate(frames, { duration: ms, easing: ease, fill: "forwards" });
  a.onfinish = () => (done(), a.cancel());
}
function simSync() {
  let bar = simEl("simbar");
  if (!bar.isConnected) {
    bar.innerHTML = `<button id=simlaunch type=button aria-haspopup=dialog aria-expanded=false aria-controls=simmenu onclick="simOpen?simClose():simShow()"></button>`;
    document.body.prepend(bar);
  }
  $("#simlaunch").innerHTML = simIcon + `<span>${t("محاكاة", "Simulator")}</span>`;
  $("#simlaunch").title = t("قائمة المحاكاة للعرض · M", "Presenter simulator · M");
  bar.hidden = !simAllowed() || simHidden();
  if (bar.hidden && simOpen) simClose(false);
  if (!simAllowed()) simNote(null);
}
function simShow() {
  if (!simAllowed() || simHidden()) return;
  simNote(null);
  let m = simEl("simmenu"),
    P = simPresets();
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "false");
  m.setAttribute("aria-labelledby", "simtitle");
  m.innerHTML = `<div class=simhead>${waves()}<span class=simbadge>${simIcon}</span><div><h2 id=simtitle>${t("محاكاة العرض", "Presenter simulator")}</h2><small>${t("تجريبي فقط · لا رسائل ولا أموال حقيقية", "Demo only · no real SMS or money")}</small></div><button type=button id=simclose aria-label="${t("إغلاق", "Close")}" onclick="simClose()"><svg aria-hidden=true width=18 height=18 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round><path d="M6 6L18 18M18 6L6 18"/></svg></button></div><div class=simgrid role=group aria-label="${t("نوع الرسالة", "Message type")}">${join(
    Object.entries(P).map(([k, p]) => `<button type=button data-preset="${k}" aria-pressed=false onclick="simPick('${k}')"><span>${iconSVG(p[0])}</span>${esc(p[5])}</button>`),
  )}</div><div class=simfields><label>${t("المبلغ (ر.س)", "Amount (SAR)")}<input id=simamount type=number inputmode=decimal min=0.01 max=100000 step=0.01 dir=ltr oninput="simPreview()"></label><label>${t("الاسم", "Name")}<input id=simname maxlength=32 autocomplete=off oninput="simPreview()"></label></div><div id=simsms aria-live=polite></div><button type=button id=simsend class=primary onclick="simSend()">${iconSVG("bell")}${t("إرسال الرسالة التجريبية", "Send simulated SMS")}</button><button type=button id=simhide onclick="simHide()">${t("إخفاء زر المحاكاة · اضغط M للإظهار", "Hide launcher · press M to restore")}</button>`;
  if (!m.isConnected) document.body.append(m);
  m.hidden = false;
  simOpen = true;
  $("#simlaunch").setAttribute("aria-expanded", "true");
  simPick(simSel);
  play(m, [{ opacity: 0, transform: "translateY(-10px) scale(.96)" }, { opacity: 1, transform: "none" }], 300, "sim");
  m.querySelectorAll(".simgrid button").forEach((b, i) =>
    play(b, [{ opacity: 0, transform: "translateY(8px) scale(.9)" }, { opacity: 1, transform: "none" }], 300, "sim", 60 + i * 30),
  );
  m.querySelector(`[data-preset="${simSel}"]`).focus({ preventScroll: true });
}
function simClose(refocus = true) {
  let m = $("#simmenu");
  if (!simOpen || !m) return;
  simOpen = false;
  $("#simlaunch")?.setAttribute("aria-expanded", "false");
  simOut(m, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px) scale(.97)" }], 170, () => simOpen || (m.hidden = true));
  if (refocus && !$("#simbar").hidden) $("#simlaunch").focus({ preventScroll: true });
}
function simPick(k) {
  let p = simPresets()[k];
  if (!p) return;
  simSel = k;
  document.querySelectorAll("#simmenu [data-preset]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.preset === k));
  $("#simamount").value = (p[2] / 100).toFixed(2);
  $("#simname").value = p[3];
  simPreview();
}
function simValues() {
  let p = simPresets()[simSel],
    a = $("#simamount"),
    cents = a ? cash(a.value) : p[2],
    name = ($("#simname")?.value || "").trim().slice(0, 32) || p[3];
  return { p, cents, name, ok: Number.isSafeInteger(cents) && cents > 0 && cents <= 10000000 };
}
function simPreview() {
  let { p, cents, name, ok } = simValues();
  $("#simsms").innerHTML = `<div class=flex><b>DEMO BANK</b><span>${t("رسالة تجريبية", "Simulated SMS")}</span></div><p dir=auto>${esc(p[6])}<br>${t("المبلغ", "Amount")}: <bdi dir=ltr>${ok ? fmt(cents) : "—"} ${t("ر.س", "SAR")}</bdi><br>${esc(p[7])}: <bdi>${esc(name)}</bdi></p>`;
  $("#simsend").disabled = !ok;
}
// simSend() sends the menu's edited values; simSend(key) sends a preset with defaults.
function simSend(k) {
  if (!simAllowed() || tour.open) return;
  let menu = k === undefined && simOpen;
  if (!menu) simSel = k in simPresets() ? k : "albaik";
  let P = simPresets()[simSel],
    { p, cents, name, ok } = menu ? simValues() : { p: P, cents: P[2], name: P[3], ok: true };
  if (!ok) return pulse($("#simamount"), [0, -5, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 240, "shake");
  simClose(false);
  if (tab || D.open) go(0);
  clearTimeout(simTimer);
  simNote(p, cents, name);
  if (!p[1]) return;
  // Commit and highlight synchronously so rapid sends never drop or desync an entry.
  save(
    () =>
      state.ledger.unshift({ name, amount: p[1] * cents, time: Date.now(), date: today(), id: uid(), category: p[4], account: "p0", sim: true }),
    t("أُضيفت عملية محاكاة", "Simulated entry added"),
    "sim",
  );
  if (tab) go(0);
  highlightPayment();
  let h = $(".allowance");
  h?.classList.add("simglow");
  simTimer = setTimeout(() => h?.classList.remove("simglow"), 2400);
  play($("main .tx")?.parentElement, [{ transform: "translateY(-12px)", opacity: 0 }, { transform: "none", opacity: 1 }], 420, "simrow");
}
function simNote(p, cents, name) {
  let n = simEl("simnote");
  clearTimeout(simNoteTimer);
  if (!p) return (n.hidden = true);
  n.setAttribute("role", "status");
  n.innerHTML = `<span class=simbadge>${iconSVG(p[1] ? "bell" : p[0])}</span><div><b><i>${t("محاكاة", "Simulated")}</i> DEMO BANK</b><small dir=auto>${esc(p[6])} · <bdi dir=ltr>${p[1] > 0 ? "+" : p[1] < 0 ? "−" : ""}${fmt(cents)}</bdi> · <bdi>${esc(name)}</bdi></small><small>${p[1] ? t("أُضيفت للسجل التجريبي", "Added to demo ledger") : t("تم تجاهلها · لم تُسجّل", "Ignored · not recorded")}</small></div>`;
  if (!n.isConnected) document.body.append(n);
  n.hidden = false;
  play(n, [{ opacity: 0, transform: "translateY(-24px) scale(.96)" }, { opacity: 1, transform: "none" }], 360, "note");
  simNoteTimer = setTimeout(() => {
    simOut(n, [{ opacity: 1 }, { opacity: 0, transform: "translateY(-16px)" }], 220, () => (n.hidden = true));
  }, 3200);
}
function simHide(on = true) {
  if (on) S.simHidden = "1";
  else S.removeItem("simHidden");
  simClose(false);
  simSync();
  toast(on ? t("أُخفي زر المحاكاة · اضغط M لإظهاره", "Simulator hidden · press M to restore") : t("ظهر زر المحاكاة", "Simulator shown"));
  if (!on) play($("#simlaunch"), [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], 320, "sim");
}
function simToggle() {
  simHide(!simHidden());
  render();
}
function simSetting() {
  return `<section class=list><button id=simsetting class="row route" onclick="simToggle()"><span class=symbol>${simIcon}</span><div>${t("زر المحاكاة للعرض", "Presenter Simulator launcher")}<small>${simHidden() ? t("مخفي · اضغط هنا أو M لإظهاره", "Hidden · tap or press M to show") : t("ظاهر أعلى الشاشة · اضغط للإخفاء", "Shown top right · tap to hide")}</small></div></button></section>`;
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && simOpen) return e.preventDefault(), simClose();
  if (!(e.code === "KeyM" || /^m$/i.test(e.key)) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest?.("input,textarea,select,[contenteditable]") || D.open || tour.open || sheet.open || !simAllowed()) return;
  simHide(!simHidden());
  if (tab === 5 && !sub) render();
});
addEventListener(
  "pointerdown",
  (e) => simOpen && !e.target.closest?.("#simmenu,#simlaunch") && simClose(false),
  true,
);
addEventListener("focusin", (e) => simOpen && !e.target.closest?.("#simmenu,#simlaunch") && simClose(false));
