function settings() {
  let groups = [
    [
      t("العرض المدرسي", "School demo"),
      t("بدء العرض أو إعادة ضبطه", "Present or reset sample data"),
      3,
    ],
    [
      t("الرسائل والخصوصية", "SMS & privacy"),
      t("استقبال الرسائل وقفل التطبيق", "Bank alerts & device lock"),
      5,
    ],
    [
      t("إدارة البيانات", "Manage data"),
      t("التصدير والنسخ الاحتياطي", "Export & backups"),
      1,
    ],
  ];
  groups.push([
    t("تصنيفاتي", "Categories"),
    t("اختر التصنيف وعدّل حدّه وشكله", "Choose a category, its limit and look"),
    2,
  ]);
  groups.push([t("التنبيهات", "Notifications"), alertLabel(alertState()), 4]);
  if (sub === 4) return manageCategories();
  if (!sub) {
    const group = (indices) =>
      `<section class=list>${join(indices.map((i) => routeButton("prefs-" + i, `go(5,${i + 1})`, groups[i][0], i === 1 ? (feed.enabled && feed.permission ? t("الرسائل مفعلة", "SMS enabled") : groups[i][1]) : i === 4 ? groups[i][1] : "", groups[i][2])))}</section>`;
    return (
      group(N ? [3, 1, 4, 2] : [3, 2]) +
      group([0]) +
      (demo ? simSetting() : "") +
      `<p>Sarfi 3.4 · ${t("مشروع مدرسي", "School edition")}</p>`
    );
  }
  return up(5, t("الإعدادات", "Settings")) + settingsPages()[sub - 1];
}
function settingsPages() {
  let active = feed.enabled && feed.permission;
  return [
    `<section><h3>${t("العرض المدرسي", "School demo")}</h3><p>${t("تظهر المبالغ الجديدة بدون اسم المتجر. قبل العرض أعد ضبط الأمثلة لإخفاء العمليات السابقة. تبقى العمليات الحقيقية في سجلك الشخصي.", "New SMS amounts appear without merchant names. Reset before presenting to hide earlier activity. Real transactions stay in Personal.")}</p>${demo ? btn(t("إعادة العرض", "Reset demo"), "switchMode(true)") : ""}${btn(demo ? t("فتح السجل الشخصي", "Open personal history") : t("ابدأ عرض جديد", "Start fresh demo"), "switchMode(!demo)", "primary")}</section>`,
    `<section><h3>${t("الرسائل والخصوصية", "SMS & privacy")}</h3><p>${t("نحسب العمليات من رسايل البنوك المدعومة بس. بياناتك تبقى بجوالك وما نحفظ نص الرسالة.", "New SMS from supported senders only. Records stay local; message bodies are not saved.")}</p>${N ? btn(active ? t("إيقاف الرسائل", "Stop SMS") : t("استقبال الرسائل", "Enable SMS"), "toggleSms()") + btn(N.locked?.() ? t("إلغاء قفل التطبيق", "Disable app lock") : t("قفل التطبيق بحماية الجهاز", "Enable device authentication"), "N.lock(!N.locked())") + (!demo ? btn(state.widget ? t("إخفاء الأداة", "Hide widget amount") : t("إظهار الحد في أداة الشاشة", "Show limit in home widget"), "toggleOption(0)") + btn(state.notify ? t("إلغاء التذكير", "Cancel reminder") : t("ذكّرني بأقرب موعد", "Remind me of next due date"), "toggleOption(1)") + `<p>${t("تتحدث الأداة عند فتح التطبيق. تنبيه واحد تقريبي قبل أقرب موعد بيوم، أو في يومه.", "Widget snapshot updates on open. One approximate reminder, a day before the next due date or on the day.")}</p>` : "") : `<p>${t("الرسائل والقفل وأداة الشاشة والتنبيه متاحة في تطبيق أندرويد فقط.", "SMS, device lock, home widget and notification require the Android APK.")}</p>`}</section>`,
    `<section>${btn(t("تصدير CSV", "Export CSV"), "csv()")}${btn(t("نسخة مشفّرة", "Encrypted backup"), "backup(false)")}${btn(t("استعادة نسخة", "Restore backup"), "backup(true)")}<small>${t("التصدير للوضع الحالي فقط. ملف CSV غير مشفّر.", "Current mode only. CSV is not encrypted.")}</small></section>`,
    "",
    alertsPage(),
  ];
}
// Transaction notifications (Android). Native posts a generic body: no bank, amount or name.
function alertState() {
  try {
    return N?.alertStatus ? JSON.parse(N.alertStatus()) : null;
  } catch {
    return null;
  }
}
function alertLabel(s) {
  return !s
    ? t("أندرويد فقط", "Android only")
    : !s.on
      ? t("متوقفة", "Off")
      : s.granted && !s.blocked
        ? t("مفعّلة", "On")
        : t("غير مسموحة من النظام", "Not allowed by Android");
}
function alertsPage() {
  let s = alertState(),
    allowed = s && s.granted && !s.blocked;
  return `<section id=alerts><h3>${t("التنبيهات · العمليات الجديدة", "Notifications · new transactions")}</h3><p><b id=alert-status>${t("الحالة: ", "Status: ")}${alertLabel(s)}</b></p><p>${t("تنبيه واحد لكل عملية جديدة: رسالة بنكية مدعومة، أو إضافة يدوية، أو سداد، أو تحويل، أو محاكاة (معلّمة «تجريبي»). نص عام بدون اسم البنك أو المبلغ أو الاسم. لا تنبيه للتعديل أو التراجع أو الاستعادة أو رموز التحقق أو المكرر.", "One alert per new transaction: supported bank SMS, manual entry, payment, transfer or simulation (labelled Demo). Generic text: no bank, amount or name. Never for edits, undo, restore, OTP or duplicates.")}</p>${
    s
      ? btn(s.on ? t("إيقاف التنبيهات", "Turn off notifications") : t("تفعيل التنبيهات", "Turn on notifications"), "alertToggle()", s.on ? "soft" : "primary", "alert-toggle") +
        (s.on ? btn(t("إرسال تنبيه تجريبي", "Send test notification"), "alertTest()", "soft", "alert-test") : "") +
        (s.on && !allowed ? `<p>${t("الإذن مرفوض أو القناة متوقفة. فعّلها من إعدادات النظام.", "Permission denied or channel muted. Allow it in system settings.")}</p>` + btn(t("فتح إعدادات النظام", "Open system settings"), "N.alertSettings()", "soft", "alert-system") : "")
      : `<p>${t("التنبيهات متاحة في تطبيق أندرويد فقط.", "Notifications require the Android APK.")}</p>`
  }</section>`;
}
function alertToggle() {
  let s = alertState();
  if (!s) return;
  N.alertSet(!s.on);
  render();
}
function alertTest() {
  toast(
    N.alertTest(ar)
      ? t("أُرسل تنبيه تجريبي", "Test notification sent")
      : t("غير مسموح. افتح إعدادات النظام", "Not allowed. Open system settings"),
  );
}
function txAlert(kind) {
  if (!N?.txAlert) return;
  N.txAlert(kind, ar, demo || kind === "sim");
  offerAlerts();
}
// Shown at most once (native remembers), in foreground, never over another dialog or SMS prompt.
function offerAlerts() {
  let s = alertState();
  if (!s || !s.on || s.granted || !s.canAsk || D.open || tour.open || mask || document.hidden) return;
  N.alertDismiss();
  modal(
    t("تنبيهات العمليات", "Transaction notifications"),
    `<section id=alert-ask><p>${t("نبّهك بكل عملية جديدة بنص عام بدون المبلغ أو الاسم؟ يطلب أندرويد إذنك مرة واحدة، وتقدر تغيّرها من الإعدادات ← التنبيهات.", "Get a private alert for each new transaction, without amount or name? Android asks once; change it anytime in Settings → Notifications.")}</p>${btn(t("السماح", "Allow"), "D.close();N.alertSet(true);render()", "primary", "alert-allow")}${btn(t("ليس الآن", "Not now"), "D.close()", "soft", "alert-later")}</section>`,
  );
}
function toggleSms() {
  if (feed.enabled && feed.permission) N.enable(false);
  else if (
    confirm(
      t(
        "اسمح للتطبيق باستقبال الرسائل الجديدة لاستخراج عمليات البنك محلياً؟ يظهر مبلغ أي عملية جديدة أثناء العرض.",
        "Receive new texts to extract bank transactions locally? New amounts will be visible in demo mode.",
      ),
    )
  )
    N.enable(true);
}
function switchMode(m) {
  if (
    !confirm(
      m
        ? t(
            "إعادة العرض وحذف تعديلاته فقط؟",
            "Reset the demo and discard its edits?",
          )
        : t(
            "بيظهر سجلك الشخصي. خلّصت العرض؟",
            "Personal history will be visible. Finished presenting?",
          ),
    )
  )
    return;
  demo = m;
  S.mode = m ? "demo" : "private";
  if (m) {
    S.removeItem(key());
    N?.widget?.("");
    lastWidget = "";
  }
  snapshot = null;
  $("aside").innerHTML = "";
  pick = today();
  load();
  go(0);
  sync();
}
function toggleOption(i) {
  let k = i ? "notify" : "widget";
  state[k] = !state[k];
  S[key()] = JSON.stringify(state);
  if (i && !state.notify) N.remind(0);
  render();
  sync(true);
}
function sync(forced = false) {
  if (!N || demo) return;
  let label = state.widget && !mask ? fmt(available) + " SAR · " + now : "";
  if (label !== lastWidget) {
    N.widget?.(label);
    lastWidget = label;
  }
  if (state.notify) {
    let times = upcoming
      .flatMap((p) =>
        [add(p.date, -1), p.date].map((s) => +new Date(s + "T09:00:00")),
      )
      .filter((v) => v > Date.now());
    let n = times.length ? Math.min(...times) : 0;
    if (n !== lastTime || forced) {
      N.remind?.(n);
      lastTime = n;
    }
    if (forced)
      toast(
        n
          ? t("موعد التنبيه: ", "Requested: ") + dateOf(n)
          : t("ما عندك مواعيد قريبة", "No upcoming dates"),
      );
  }
}
function customCat() {
  modal(
    t("فئة جديدة", "New category"),
    `<form id=custom>${field("cname", t("الاسم", "Name"), "", "text", "required maxlength=32")}${field("icon", t("رمز", "Symbol"), "★", "text", "required maxlength=4")}${colors(swatches[0])}${saveButton()}</form>`,
  );
  $("#custom").onsubmit = (e) => {
    e.preventDefault();
    save(() =>
      state.custom.push({
        id: uid(),
        name: val("cname"),
        icon: val("icon"),
        color: val("color"),
      }),
    );
  };
}
const encode = (bytes) => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 16384)
      s += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(s);
  },
  decode = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0)),
  utf = (s) => new TextEncoder().encode(s);
function download(name, mime, s) {
  if (N?.save) return N.save(name, mime, encode(utf(s)));
  let a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([s], { type: mime }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function csv() {
  let quote = (s) =>
    '"' +
    String(s)
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  download(
    "Sarfi.csv",
    "text/csv",
    "\ufeffDate,Name,SAR,Category,Account,Notes,Internal\r\n" +
      join(
        rows.map(
          (x) =>
            [
              x.date,
              quote(x.name),
              (x.amount / 100).toFixed(2),
              quote(cats()[x.category]),
              quote(accountMap()[x.account]),
              quote(x.note || ""),
              !!x.internal,
            ].join(",") + "\r\n",
        ),
      ),
  );
}
function printView() {
  if (N?.print) N.print();
  else window.print();
}
async function deriveKey(password, salt) {
  let base = await crypto.subtle.importKey(
    "raw",
    utf(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
function backup(restore) {
  modal(
    restore ? t("استعادة", "Restore") : t("تشفير", "Encrypt"),
    `<form id=backup>${restore ? field("file", "Sarfi.json", "", "file", 'accept="application/json" required') : ""}${field("password", t("كلمة مرور · ١٢ حرفًا على الأقل", "Password · at least 12 characters"), "", "password", "required minlength=12 autocomplete=off")}<p>${t("لو نسيت كلمة المرور ما نقدر نرجعها. استخدم نسختك بس.", "No password recovery. Restore only your own backup.")}</p><button class=primary>${t("متابعة", "Continue")}</button><p id=error></p></form>`,
  );
  let form = $("#backup");
  form.onsubmit = async (e) => {
    e.preventDefault();
    let pwd = val("password");
    if (pwd.length < 12) return;
    form.querySelector("button").disabled = true;
    try {
      if (!restore) {
        let salt = crypto.getRandomValues(new Uint8Array(16)),
          iv = crypto.getRandomValues(new Uint8Array(12)),
          k = await deriveKey(pwd, salt),
          s = JSON.stringify({
            demo,
            state: {
              ...state,
              notify: false,
              widget: false,
              imported: demo
                ? []
                : [
                    ...new Map(
                      [...state.imported, ...feed.rows].map((x) => [x.id, x]),
                    ).values(),
                  ],
            },
          }),
          body = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            k,
            utf(s),
          );
        if (!form.isConnected || !D.open) return;
        download(
          "Sarfi.json",
          "application/json",
          JSON.stringify({
            salt: encode(salt),
            iv: encode(iv),
            body: encode(new Uint8Array(body)),
          }),
        );
        D.close();
      } else {
        let f = $("#file").files[0];
        if (f.size > 24000000) throw Error();
        let b = JSON.parse(await f.text()),
          k = await deriveKey(pwd, decode(b.salt)),
          data = JSON.parse(
            new TextDecoder().decode(
              await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: decode(b.iv) },
                k,
                decode(b.body),
              ),
            ),
          ),
          s = data.state;
        if (
          data.demo !== demo ||
          ![s.plans, s.ledger, s.custom, s.imported].every(Array.isArray) ||
          !Number.isInteger(s.pay) ||
          s.pay < 1 ||
          s.pay > 31 ||
          [...s.ledger, ...s.plans].some(
            (x) => !/^\d{4}-\d\d-\d\d$/.test(x.date),
          ) ||
          s.plans.some(
            (p) =>
              ![0, 1, 3, 12].includes(p.freq) ||
              !Number.isFinite(p.cost) ||
              !Number.isFinite(p.left),
          )
        )
          throw Error();
        if (!form.isConnected || !D.open) return;
        if (
          confirm(
            t(
              "استبدال خطة هذا الوضع وعملياته اليدوية؟",
              "Replace this mode’s plan and manual entries?",
            ),
          )
        ) {
          s.notify = s.widget = false;
          if (demo) s.since = Date.now();
          else N?.remind?.(0);
          save(() => (state = s));
        }
      }
    } catch (err) {
      if (form.isConnected)
        $("#error").textContent = t(
          "تعذر التنفيذ. تحقق من الملف وكلمة المرور والوضع.",
          "Check file, password, mode and encryption support.",
        );
    } finally {
      form.querySelector("button").disabled = false;
    }
  };
}
window.onSarfiSaved = (ok) =>
  toast(ok ? t("تم التصدير", "Exported") : t("لم يتم الحفظ", "Not saved"));