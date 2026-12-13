// Sarfi 3.4 · presenter simulator mod menu (web, demo only).
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  url = "file://" + __dirname + "/assets/index.html";
const hit = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
async function run(b, { w, h, lang, shot, reduce }) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? "reduce" : "no-preference" });
  const p = await ctx.newPage(),
    errors = [],
    tag = `${w}px ${lang}${reduce ? " reduced" : ""}`;
  p.setDefaultTimeout(4000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  p.on("request", (r) => assert(r.url().startsWith("file:") || r.url().startsWith("data:"), "network: " + r.url()));
  await p.addInitScript((l) => localStorage.lang || (localStorage.lang = l), lang);
  await p.goto(url);
  const ev = (f, a) => p.evaluate(f, a),
    box = (s) => p.locator(s).boundingBox().then((r) => r && { ...r, right: r.x + r.width, bottom: r.y + r.height, left: r.x, top: r.y }),
    noOverflow = async (m) => assert(await ev(() => document.documentElement.scrollWidth <= innerWidth), "horizontal overflow " + m + " " + tag),
    L = "#simlaunch",
    M = "#simmenu",
    state0 = () => ev(() => ({ n: state.ledger.length, balance, available, top: rows[0].name, amt: rows[0].amount }));

  // Launcher: compact, SVG, physical top-right, outside header, never overlapping.
  await p.waitForSelector(L);
  assert(await p.isVisible(L), "launcher visible " + tag);
  assert(await p.locator(L + " svg").count(), "launcher svg");
  assert.match(await p.innerText(L), lang === "ar" ? /محاكاة/ : /Simulator/);
  assert(!(await ev(() => !!document.querySelector("header #simlaunch"))), "outside header");
  const lb = await box(L), hb = await box("header"), mb = await box("main");
  assert(w - lb.right < 28 && lb.top < 70, "top right " + JSON.stringify(lb));
  assert(!hit(lb, hb) && !hit(lb, mb), "launcher overlaps header/main " + tag);
  if (w >= 1000) assert(lb.left >= mb.right, "desktop launcher outside content column");
  assert(lb.width <= 170 && lb.height <= 48, "compact");
  await noOverflow("closed");

  // Menu: open, accessible, presets, no Android prompts; Escape + outside close.
  await p.click(L);
  await p.waitForSelector(M, { state: "visible" });
  assert.equal(await p.getAttribute(L, "aria-expanded"), "true");
  assert.equal(await p.getAttribute(M, "role"), "dialog");
  assert((await p.locator(M + " [data-preset]").count()) >= 9, "presets");
  assert((await p.locator(M + " [data-preset] svg").count()) >= 9, "preset icons");
  let text = await p.innerText(M);
  assert(!/android|أندرويد|apk/i.test(text), "no Android prompts");
  assert.match(text, lang === "ar" ? /تجريبي|محاكاة/ : /Demo|Simulated/);
  const menuBox = await box(M);
  assert(menuBox.left >= 0 && menuBox.right <= w + 0.5, "menu inside viewport");
  await noOverflow("open");
  if (shot) {
    await p.waitForTimeout(reduce ? 0 : 600);
    await p.screenshot({ path: shot });
  }
  await p.keyboard.press("Escape");
  await p.waitForSelector(M, { state: "hidden" });
  assert.equal(await ev(() => document.activeElement.id), "simlaunch", "focus returns");
  assert.equal(await p.getAttribute(L, "aria-expanded"), "false");
  await p.click(L);
  await p.waitForSelector(M, { state: "visible" });
  await p.mouse.click(12, lb.top + lb.height / 2);
  await p.waitForSelector(M, { state: "hidden" });

  // Positive: salary preset, edited amount & name → notification → top ledger row, allowance up.
  let s0 = await state0();
  await p.click(L);
  await p.click(M + ' [data-preset="salary"]');
  await p.focus("#simname");
  await p.keyboard.press("m");
  assert(await p.isVisible(L), "typing m in a field never hides launcher");
  await p.fill("#simamount", "500");
  await p.fill("#simname", "Test Allowance");
  assert.match(await p.innerText("#simsms"), /500\.00/);
  assert.match(await p.innerText("#simsms"), /Test Allowance/);
  await p.click("#simsend");
  await p.waitForSelector("#simnote", { state: "visible" });
  assert.match(await p.innerText("#simnote"), lang === "ar" ? /محاكاة/ : /Simulated/);
  await p.waitForFunction(() => rows[0].name === "Test Allowance");
  let s1 = await state0();
  assert.equal(s1.amt, 50000);
  assert.equal(s1.n, s0.n + 1);
  assert.equal(s1.balance - s0.balance, 50000, "balance math");
  assert(s1.available > s0.available, "allowance up");
  assert.equal(await ev(() => tab), 0, "home shown");
  assert.match(await p.innerText("main .tx >> nth=0 >> xpath=.."), /Test Allowance/);
  assert(await ev(() => !!document.querySelector(".allowance.simglow")), "allowance highlighted");
  // Undo restores everything.
  await p.click("aside button");
  let s2 = await state0();
  assert.deepEqual([s2.n, s2.balance, s2.available], [s0.n, s0.balance, s0.available], "undo");

  // Negative: Albaik purchase default, persisted after reload.
  await p.click(L);
  await p.click(M + ' [data-preset="albaik"]');
  await p.click("#simsend");
  await p.waitForFunction(() => rows[0].name === "ALBAIK" && rows[0].sim);
  let s3 = await state0();
  assert.equal(s3.amt, -2550);
  assert.equal(s0.balance - s3.balance, 2550);
  assert(s3.available <= s0.available, "allowance down");
  await p.reload();
  assert.equal(await ev(() => rows[0].name), "ALBAIK", "persists");

  // Each other preset has the right sign; declined & OTP are ignored.
  const signs = { in: 1, out: -1, refund: 1, atm: -1, fee: -1 };
  for (const [k, sg] of Object.entries(signs)) {
    let n = (await state0()).n;
    await p.click(L);
    await p.click(`${M} [data-preset="${k}"]`);
    await p.click("#simsend");
    await p.waitForFunction((n) => state.ledger.length === n + 1, n);
    assert.equal(Math.sign(await ev(() => rows[0].amount)), sg, k);
  }
  for (const k of ["declined", "otp"]) {
    let before = await state0();
    await p.click(L);
    await p.click(`${M} [data-preset="${k}"]`);
    await p.click("#simsend");
    await p.waitForSelector("#simnote", { state: "visible" });
    assert.match(await p.innerText("#simnote"), lang === "ar" ? /تجاهل|لم تُسجّل/ : /ignored|not recorded/i);
    await p.waitForTimeout(reduce ? 50 : 1300);
    assert.deepEqual(await state0(), before, k + " ignored");
  }

  // Hide entirely → M restores; Settings option restores too.
  await p.click(L);
  await p.click("#simhide");
  await p.waitForSelector(L, { state: "hidden" });
  await p.waitForSelector(M, { state: "hidden" });
  await p.reload();
  assert(!(await p.isVisible(L)), "hidden persists");
  await p.keyboard.press("m");
  await p.waitForSelector(L, { state: "visible" });
  await p.keyboard.press("M");
  await p.waitForSelector(L, { state: "hidden" });
  await ev(() => go(5));
  assert.match(await p.innerText("#simsetting"), lang === "ar" ? /محاكاة/ : /Simulator/);
  await p.click("#simsetting");
  await p.waitForSelector(L, { state: "visible" });

  // Privacy: never in masked or personal mode; send is a no-op there.
  await p.click("header button[aria-label=Privacy]");
  await p.waitForSelector(L, { state: "hidden" });
  await p.keyboard.press("m");
  assert(!(await p.isVisible(L)), "masked stays hidden");
  await p.click("header button[aria-label=Privacy]");
  await p.waitForSelector(L, { state: "visible" });
  await ev(() => switchMode(false));
  await p.waitForSelector(L, { state: "hidden" });
  await p.keyboard.press("m");
  assert(!(await p.isVisible(L)), "personal stays hidden");
  assert.equal(await ev(() => (simSend("albaik"), state.ledger.length)), 0, "personal never simulated");
  assert(!(await p.isVisible("#simnote")));
  if (reduce) assert.equal(await ev(() => document.getAnimations().length), 0, "reduced motion");
  await noOverflow("end");
  assert.deepEqual(errors, [], tag);
  await ctx.close();
  return tag;
}
(async () => {
  const b = await chromium.launch(),
    done = [];
  try {
    done.push(await run(b, { w: 1280, h: 800, lang: "en", shot: "out/menu.png" }));
    done.push(await run(b, { w: 1280, h: 800, lang: "ar" }));
    done.push(await run(b, { w: 390, h: 844, lang: "ar", shot: "out/mobile.png" }));
    done.push(await run(b, { w: 360, h: 740, lang: "en", reduce: true }));
    console.log("mod ok · " + done.join(" · "));
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
