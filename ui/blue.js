const strokes = {
  home: "M3 10L10.7 3.5Q12 2.5 13.3 3.5L21 10V19Q21 21 19 21H15V15H9V21H5Q3 21 3 19Z",
  history: "M5 3H19V21L15.5 19L12 21L8.5 19L5 21ZM9 8H15M9 12H13",
  chart: "M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22Q21 3 14 2Z",
  plan: "M6 5H18Q21 5 21 8V18Q21 21 18 21H6Q3 21 3 18V8Q3 5 6 5ZM8 3V7M16 3V7M3 10H21M8 15L11 17.5L16 13",
  tools: "M4 4H10V10H4ZM4 14H10V20H4ZM14 14H20V20H14ZM17 3V10M13.5 6.5H20.5",
  prefs:
    "M3 7H6M11 7H21M3 17H13M18 17H21M6 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0",
  eye: "M2 12Q12 -2 22 12Q12 26 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  hide: "M3 3L21 21M9 5Q16 3 22 12L19 16M5 8L2 12Q8 21 16 18",
  food: "M3 9H17V14Q17 19 12 19H8Q3 19 3 14ZM17 10H19A3 3 0 0 1 19 16H17M7 3V5M12 3V5",
  ride: "M3 17V12L6 5H18L21 12V17ZM4 11H20M6 14H8M16 14H18M5 17V20M19 17V20",
  shop: "M5 8H19L21 21H3ZM9 10V6A3 3 0 0 1 15 6V10",
  fee: "M5 19L19 5M5 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  sub: "M3 10A9 9 0 0 1 19 6L21 9M21 4V9H16M21 14A9 9 0 0 1 5 18L3 15M3 20V15H8",
  income: "M19 5L5 19M5 7V19H17",
  withdrawal: "M5 19L19 5M7 5H19V17",
  transfer: "M3 7H20L16 3M21 17H4L8 21",
  refund: "M3 9L9 3M3 9L9 15M3 9H15A5 5 0 0 1 15 19H12",
  health: "M9 4H15V9H20V15H15V20H9V15H4V9H9Z",
  school: "M2 9L12 4L22 9L12 14ZM6 11V17Q12 22 18 17V11M22 9V16",
  fun: "M9 17V5L20 3V15M9 9L20 7M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17M20 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  grocery: "M2 4H5L8 15H19L22 8H6M10 19V20M18 19V20",
  other: "M3 5H14L22 13L13 22L3 12ZM8 9H8.1",
  wallet:
    "M20 8H5A2 2 0 0 1 5 4H17V8M3 6V18Q3 20 5 20H20V8M20 12H15A2 2 0 0 0 15 16H20",
  card: "M5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16V8Q2 5 5 5ZM2 10H22M6 15H9",
  target:
    "M20 11A8.5 8.5 0 1 1 13 4M15 12A3.5 3.5 0 1 1 12 9M12 12L21 3M17 3V7H21",
  clock: "M12 3A9 9 0 1 1 11.99 3M12 7V12L16 14",
  heart: "M12 21L4 13C-2 6 7 0 12 7C17 0 26 6 20 13Z",
  split: "M4 7L12 3L20 7L12 11ZM4 12L12 16L20 12M4 17L12 21L20 17",
  lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17",
  data: "M4 6C4 1 20 1 20 6C20 11 4 11 4 6ZM4 6V18C4 23 20 23 20 18V6M4 12C4 17 20 17 20 12",
  play: "M4 4H20Q22 4 22 6V16H2V6Q2 4 4 4ZM9 20H15M10 8L15 10L10 12Z",
  people:
    "M4 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M2 20Q2 14 7.5 14Q13 14 13 20M15 5Q21 8 15 11M16 14Q22 14 22 20",
  shield: "M12 3L20 6V11Q20 18 12 22Q4 18 4 11V6ZM9 12L11 14L15 10",
  check: "M5 12L10 17L20 6",
  bell: "M6 17V11A6 6 0 0 1 18 11V17L20 19H4ZM10 21H14",
  info: "M12 3A9 9 0 1 1 11.99 3M12 11V16M12 8V8.1",
  plus: "M5 12H19M12 5V19",
  sun: "M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5",
  calc: "M5 3H19V21H5ZM9 7H15M9 12H10M14 12H15M9 16H10M14 16H15",
  star: "M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z",
};
function iconSVG(k) {
  return `<svg aria-hidden="true" class="symbolic" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${Object.hasOwn(strokes, k) ? strokes[k] : strokes.other}"/></svg>`;
}
const svg = (i) =>
  iconSVG(["home", "history", "chart", "plan", "tools", "prefs", "eye"][i]);
function routeSymbol(id) {
  return iconSVG(
    {
      "folder-bill": "sub",
      "folder-dues": "transfer",
      "folder-split": "split",
      "folder-budget": "chart",
      "folder-goal": "target",
      "folder-wish": "heart",
      "prefs-0": "play",
      "prefs-1": "lock",
      "prefs-2": "data",
      "prefs-3": "other",
      "prefs-4": "bell",
    }[id] || "wallet",
  );
}
const toolSymbol = (i) =>
  iconSVG(
    [
      "sun",
      "shop",
      "target",
      "transfer",
      "chart",
      "sub",
      "split",
      "people",
      "fee",
      "calc",
      "shield",
      "clock",
    ][i],
  );
function categorySymbol(k) {
  let c = categoryStyle(k);
  return c.icon && c.icon !== glyphs[k] && c.icon !== "●"
    ? esc(c.icon)
    : iconSVG(k);
}
function badgeHTML(ic, color, fn) {
  let tx = ic && typeof ic === "object";
  let sym = tx
    ? categorySymbol(ic.key)
    : {
        "↙": "income",
        "↗": "withdrawal",
        "✓": "check",
        "▤": "wallet",
        "○": "star",
      }[ic];
  if (!sym && !ic && fn.startsWith("editPlan(")) {
    let plan = state.plans[parseInt(fn.slice(9))];
    sym = {
      goal: "target",
      credit: "income",
      debt: "withdrawal",
      budget: "chart",
      bill: "sub",
      wish: "heart",
      split: "split",
    }[plan?.type];
  }
  if (!ic && !sym) return "";
  let style =
    /^#[a-f0-9]{6}$/i.test(color) && color !== "#2da784"
      ? `style="color:${color}"`
      : "";
  return `<span class="badge ${tx ? "tx" : ic === "●" ? "legend" : ""}" ${style}>${tx ? sym : sym ? iconSVG(sym) : esc(ic)}</span>`;
}
function actionStrip() {
  return `<div class=actions>${[["wallet", t("حساباتي", "Accounts"), "go(1,2)"], ["shop", t("أقدر أشتريها؟", "Afford it?"), "calc(1)"], demo ? ["play", t("جرّب شراء", "Simulate"), "simulate()"] : ["transfer", t("تحويل", "Transfer"), "transferForm()"]].map(([k, v, fn]) => `<button ${k === "play" ? "id=sim" : ""} onclick="${fn}">${iconSVG(k)}${v}</button>`).join("")}</div>`;
}
function waves() {
  return `<svg aria-hidden=true viewBox="0 0 190 160" class=waves fill=none stroke="currentColor" stroke-width=".82">${Array.from({ length: 23 }, (_, i) => `<path d="M${i * 5 - 10} 175 C${50 + i * 4} 100 ${125 - i * 2} ${155 - i * 4} 205 ${12 - i * 4}"/>`).join("")}</svg>`;
}
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
function motion(node, frames, ms = 260) {
  if (!node || lessMotion.matches || !node.animate) return;
  node.animate(frames, { duration: ms, easing: "cubic-bezier(.22,.8,.2,1)" });
}
function stagger(root) {
  if (!root || lessMotion.matches || mask) return;
  [...root.children]
    .filter((n) => n.offsetParent && n.getBoundingClientRect().top < innerHeight)
    .slice(0, 7)
    .forEach((n, i) =>
      n.animate(
        [
          { opacity: 0, transform: `translate3d(0,10px,0)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 320, delay: i * 40, easing: "cubic-bezier(.22,.8,.2,1)", fill: "backwards" },
      ),
    );
  root.querySelectorAll("progress,.meter,.bar").forEach((n) =>
    n.animate([{ transform: "scaleX(.2)", opacity: 0.4 }, { transform: "none", opacity: 1 }], {
      duration: 420, delay: 120, easing: "cubic-bezier(.22,.8,.2,1)", fill: "backwards",
    }),
  );
  root.querySelectorAll(".waves").forEach((w) =>
    w.animate([{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }], { duration: 560, easing: "ease-out" }),
  );
}
function pulse(node, frames, ms = 220, id = "fx") {
  if (!node || lessMotion.matches || mask || !node.animate) return;
  node.getAnimations().forEach((a) => a.id === id && a.cancel());
  node.animate(frames, { duration: ms, easing: "cubic-bezier(.22,.8,.2,1)", id });
}
const pressSel =
  "button,summary,label,select,.chip *,[role=switch],[role=tab],[onclick]";
addEventListener(
  "pointerdown",
  (e) => {
    const n = e.target.closest?.(pressSel);
    if (!n || n.disabled) return;
    const icon = n.querySelector(":scope > svg, :scope > .badge, :scope > span > svg");
    pulse(n, [{ transform: "scale(.97)" }, { transform: "none" }], 200, "press");
    if (icon) pulse(icon, [{ transform: "scale(.86)" }, { transform: "scale(1.08)", offset: 0.6 }, { transform: "none" }], 260, "icon");
  },
  { passive: true },
);
addEventListener("change", (e) => {
  const n = e.target;
  if (!n.matches?.("input[type=checkbox],input[type=radio],input[type=range],select")) return;
  pulse(n.closest("label") || n, [{ transform: "scale(.96)" }, { transform: "scale(1.02)", offset: 0.55 }, { transform: "none" }], 240, "pick");
});
addEventListener(
  "invalid",
  (e) => pulse(e.target, [0, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), 260, "shake"),
  true,
);
const ease = "cubic-bezier(.22,.8,.2,1)",
  play = (n, frames, ms, id, delay = 0) =>
    n && !lessMotion.matches && !mask && n.animate?.(frames, { duration: ms, delay, easing: ease, id, fill: "backwards" });
// Cold open: logo, header and dashboard rise in once (transform/opacity only, ≤560ms).
function launchIn() {
  play($("header svg"), [{ opacity: 0, transform: "scale(.6) rotate(-12deg)" }, { opacity: 1, transform: "none" }], 460, "launch");
  play($("header h1"), [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], 380, "launch", 60);
  play($("main"), [{ opacity: 0, transform: "translateY(14px) scale(.985)" }, { opacity: 1, transform: "none" }], 440, "launch", 100);
  play($("nav"), [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 380, "launch", 140);
}
// Analytics reveal: donut sweeps in, cumulative line draws, bars grow.
function chartIn() {
  play($(".ring"), [{ opacity: 0, transform: "rotate(-120deg) scale(.7)" }, { opacity: 1, transform: "none" }], 520, "chart");
  play($("main polyline"), [{ strokeDasharray: "0 2000" }, { strokeDasharray: "2000 0" }], 560, "chart");
  document.querySelectorAll("main .bars i").forEach((n, i) =>
    play(n, [{ transform: "scaleY(0)" }, { transform: "none" }], 360, "chart", Math.min(i, 6) * 30),
  );
}
function changePage(prev, next) {
  // Outgoing tab icon settles down while the incoming one pops (no content snapshot, no input block).
  if (prev !== next && prev < 5)
    play($(`#tab${prev} svg`), [{ transform: "scale(1.12)", opacity: 1 }, { transform: "translateY(2px) scale(.9)", opacity: 0.55 }, { transform: "none", opacity: 1 }], 320, "tabout");
  document.getAnimations().forEach((a) => a.effect.target?.closest?.("main") && a.cancel());
  stagger($("main"));
  motion(
    $("nav .on svg"),
    [
      { transform: "scale(.85)" },
      { transform: "scale(1.14)", offset: 0.6 },
      { transform: "scale(1)" },
    ],
    300,
  );
}
function highlightPayment() {
  motion(
    $("#daily"),
    [
      { transform: "translateY(4px)", opacity: 0.45 },
      { transform: "none", opacity: 1 },
    ],
    360,
  );
  motion(
    $(".tx")?.parentElement,
    [
      { transform: "translateY(-6px)", background: "var(--soft)" },
      { transform: "none", background: "transparent" },
    ],
    550,
  );
}
