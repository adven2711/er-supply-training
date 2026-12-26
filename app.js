{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } } };
let PK = [...PACKS], PACK = Object.fromEntries(PK.map(p => [p.id, p])), BAGS = [], BAG = {};
const D = window.DESTS;
const LAND = { p1: 1, p4: 1, p12: 1 };
const dim = p => LAND[p] ? [4, 3] : [3, 4];

/* ---------- 可編輯設定（框選的用物）---------- */
let CFG = window.PRESET_CFG ? JSON.parse(JSON.stringify(window.PRESET_CFG)) : { items: {}, hotspots: {} }, ITEM = {}, ITEMS = [], HOT = {};
function applyCfg() {
  ITEM = {};
  for (const i of window.ITEMS) ITEM[i.id] = { ...i, ...(CFG.items[i.id] || {}) };
  for (const [id, v] of Object.entries(CFG.items)) if (!ITEM[id]) ITEM[id] = { id, ...v };
  ITEMS = Object.values(ITEM);
  HOT = { ...window.HOTSPOTS, ...CFG.hotspots };
  /* 管理者上傳的照片（框選「連到另一張照片」時新增）：圖片存在 IMGS，載入後才有 src */
  CFG.photos ||= {};
  for (const [id, v] of Object.entries(CFG.photos)) PHOTOS[id] = { title: v.title, img: v.img, custom: true, get src() { return IMGS[this.img] || "" } };
  CFG.text ||= {}; CFG.packs ||= []; CFG.scn ||= {};
  PK = [...PACKS, ...CFG.packs.map(p => ({ photo: PACKS[0].photo, zones: PACKS[0].zones, ...p, custom: true }))];
  PACK = Object.fromEntries(PK.map(p => [p.id, p]));
  /* 包布種類：內建（來自 PACKS）＋管理者新增；舊版自訂項目沒有指定包布時，項目本身就是一個包布 */
  CFG.bags ||= []; CFG.bagOver ||= {};
  const legacy = CFG.packs.filter(p => !p.bag).map(p => ({ id: p.id, name: p.name || p.project + "包", contents: p.contents || "" }));
  BAGS = [...PACKS.filter(p => !p.bag || p.bag === p.id).map(p => ({ id: p.id, name: p.name, contents: p.contents, cover: p.cover, photo: p.photo, zones: p.zones, pending: p.pending })), ...(window.BAGS_EXTRA || []), ...legacy, ...CFG.bags.map(b => ({ ...b, custom: true }))]
    .map(b => ({ photo: PACKS[0].photo, zones: PACKS[0].zones, ...b, ...(CFG.bagOver[b.id] || {}) })).filter(b => !b.deleted);
  BAG = Object.fromEntries(BAGS.map(b => [b.id, b]));
  const base = SCENARIOS.map(s => { const o = CFG.text["sc:" + s.id] || {}; return { ...s, title: o.title || s.title, story: o.desc || s.story, ...(CFG.scn[s.id] || {}) } });
  const extra = Object.values(CFG.scn).filter(s => s.custom && !SCENARIOS.some(x => x.id === s.id));
  SCN = [...base, ...extra].filter(s => !s.deleted && PACK[s.pack]);
}
let SCN = [], IMGS = {};
const projOf = p => { const o = CFG.text?.["pack:" + p.id] || {}; return { name: o.title || p.project || p.name, desc: o.desc || p.projectDesc || p.contents } };
const bagOf = s => s.bag || PACK[s.pack]?.bag || s.pack;
const bagSrc = b => (b.img && IMGS[b.img]) || PHOTOS[b.photo]?.src || "";
/* 選包時看到的未打開包布照片；沒有時用打開後的照片 */
const coverSrc = b => (b.coverImg && IMGS[b.coverImg]) || PHOTOS[b.cover]?.src || bagSrc(b);
const imgOf = o => (o?.img && IMGS[o.img]) || "";
applyCfg();
const onMap = () => { const s = new Set(); for (const a of Object.values(HOT)) for (const h of a) if (h.item) s.add(h.item); return s };

/* ---------- 圖示 ---------- */
const ICONS = {
  syringe: '<path d="M8 40l6-6M14 34l18-18 6 6-18 18zM30 12l8 8M34 8l8 8M20 28l4 4M24 24l4 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  needle: '<path d="M8 40L30 18M28 14l6 6M32 10l8 8M34 16l4-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  bottle: '<path d="M19 6h10v6l5 6v22a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V18l5-6z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 26h20" stroke="currentColor" stroke-width="3"/>',
  tube: '<path d="M10 38c10-4 6-14 14-18s14 2 16-12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M10 38l-2 4" stroke="currentColor" stroke-width="3"/>',
  pack: '<rect x="8" y="10" width="32" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 18h32M14 26h20M14 32h14" stroke="currentColor" stroke-width="3"/>',
  clamp: '<circle cx="13" cy="37" r="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="25" cy="39" r="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 33L38 8M22 35L40 12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
};
function cropStyle(p, x, y, w, h) {
  const [W, H] = dim(p), r = (w * W) / (h * H);
  const px = w >= 100 ? 0 : x / (100 - w) * 100, py = h >= 100 ? 0 : y / (100 - h) * 100;
  return { r, css: `background-image:url(${PHOTOS[p].src});background-size:${10000 / w}% ${10000 / h}%;background-position:${px}% ${py}%;aspect-ratio:${r}` };
}
const icon = (it, w = "60%") => `<span class="ico"><svg viewBox="0 0 48 48" width="${w}" aria-hidden="true">${ICONS[it.icon] || ICONS.pack}</svg></span>`;
const mini = it => imgOf(it) ? `<span class="crop" style="background:#000 url(${imgOf(it)}) center/cover"></span>` : it.crop ? `<span class="crop" style="${cropStyle(...it.crop).css}"></span>` : icon(it);
function bigPic(crop, it) {
  if (imgOf(it)) return `<img class="up" src="${imgOf(it)}" alt="">`;
  if (!crop) return `<span style="width:160px;display:grid">${icon(it || {}, "70%")}</span>`;
  const c = cropStyle(...crop);
  return `<span class="crop" style="${c.css};width:100%;max-width:${c.r >= 1 ? 440 : 300}px"></span>`;
}
const DOC = '<svg class="av" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#d8efe9"/><circle cx="28" cy="23" r="10" fill="#f2c9a5"/><path d="M18 20c0-8 20-8 20 0v-3c0-5-20-5-20 0z" fill="#0e5a5c"/><path d="M10 52c2-12 10-16 18-16s16 4 18 16" fill="#fff"/><path d="M24 36l4 8 4-8" fill="none" stroke="#0e5a5c" stroke-width="2"/><rect x="20" y="25" width="16" height="7" rx="3" fill="#8fd0e8"/></svg>';

function toast(t, ms = 2600) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), ms) }
let ZM = 50;
function openM(id) { $(id).style.zIndex = ++ZM; $(id).classList.add("on"); $(id).querySelector("input,select,button:not(.x)")?.focus() }
function closeM(id) { $(id).classList.remove("on") }
document.addEventListener("click", e => { if (e.target.matches("[data-close]") || e.target.classList.contains("modal")) { const m = e.target.closest(".modal"); if (m && m.id !== "mRes") m.classList.remove("on") } });
document.addEventListener("keydown", e => { if (e.key === "Escape") { const ms = [...document.querySelectorAll(".modal.on")].filter(m => m.id !== "mRes"); ms.sort((a, b) => getComputedStyle(b).zIndex - getComputedStyle(a).zIndex)[0]?.classList.remove("on") } });

/* ---------- 學員 ---------- */
let player = null, afterWho = null;
function drawWho() {
  const w = player && ACHIEVEMENTS.find(a => a.id === LS.get("er-wear-" + player.id, ""));
  $("#whoTxt").textContent = player ? `${player.name}（${player.id}）${w ? "・" + w.name : ""}` : "尚未登入學員";
  $("#whoBtn").textContent = "登出";
  $("#hNick").hidden = !player;
}
function askWho(then) { afterWho = then || null; showGate() }
$("#whoBtn").onclick = () => { player = null; LS.set("er-player", null); drawWho(); showGate(true) };
/* ---------- 帳號：員編＋五位數密碼；第一次另設暱稱 ----------
   密碼只送出雜湊（SHA-256），試算表「帳號」工作表不存明碼。沒有試算表（或舊版 Apps Script）時存在本機。 */
let regMode = false;
function gateMode(reg, msg) {
  regMode = reg;
  for (const x of document.querySelectorAll("#gate .reg")) x.hidden = !reg;
  $("#gNick").required = $("#gPin2").required = reg;
  $("#gT").textContent = reg ? "第一次使用：建立帳號" : "學員登入";
  $("#gGo").textContent = reg ? "建立帳號並開始" : "登入開始訓練";
  $("#gMode").textContent = reg ? "已經有帳號？回到登入" : "第一次使用？建立帳號";
  $("#gLead").textContent = msg || (reg ? "請設定暱稱與五位數密碼。之後登入只要輸入員編和密碼。" : "請輸入員工編號與五位數密碼。作答紀錄、稱號與榮譽榜會跟著您的員編保存。");
  $("#gErr").textContent = "";
}
$("#gMode").onclick = () => { gateMode(!regMode); (regMode ? $("#gNick") : $("#gPin")).focus() };
function showGate(clear) {
  const last = LS.get("er-last", null);
  $("#gId").value = clear ? "" : last?.id || ""; $("#gPin").value = $("#gPin2").value = $("#gNick").value = "";
  gateMode(false);
  $("#gate").hidden = false; ($("#gId").value ? $("#gPin") : $("#gId")).focus();
}
async function pinHash(id, pin) {
  const s = "er-prep|" + id + "|" + pin;
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("") }
  catch { let h1 = 0x811c9dc5, h2 = 0x1000193; for (const c of s) { h1 = Math.imul(h1 ^ c.charCodeAt(0), 16777619) >>> 0; h2 = Math.imul(h2 + c.charCodeAt(0), 2654435761) >>> 0 } return (h1.toString(16) + h2.toString(16)).padEnd(32, "0") }
}
let ACCT_REMOTE = null;  // true：試算表支援帳號；false：改用本機帳號
async function acctLogin(id, h) {
  if (CONFIG.sheetUrl && EXT && ACCT_REMOTE !== false) {
    try {
      const r = await (await fetch(`${CONFIG.sheetUrl}?type=login&id=${encodeURIComponent(id)}&h=${h}&t=${Date.now()}`)).json();
      if (r?.v >= 2) { ACCT_REMOTE = true; return r }
      ACCT_REMOTE = false;
    } catch { return { err: true } }
  }
  ACCT_REMOTE ??= false;
  const a = LS.get("er-accts", {})[id];
  return !a ? { none: true } : a.h !== h ? { bad: true } : { ok: true, nick: a.nick };
}
async function acctReg(id, nick, h) {
  if (ACCT_REMOTE) {
    try {
      await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "reg", id, nick, h }) });
      return await acctLogin(id, h);
    } catch { return { err: true } }
  }
  const all = LS.get("er-accts", {}); if (all[id]) return { exists: true };
  all[id] = { nick, h }; LS.set("er-accts", all); return { ok: true, nick };
}
function setPlayer(name, id, h) {
  player = { name, id, h }; LS.set("er-player", player); LS.set("er-last", { id }); drawWho();
  syncMine(true).then(() => { if (view === "stats") drawStats(); if (view === "honor") drawHonor() });
}
$("#gForm").addEventListener("submit", async e => {
  e.preventDefault();
  const id = $("#gId").value.trim().toUpperCase(), pin = $("#gPin").value.trim(), nick = $("#gNick").value.trim();
  const err = t => { $("#gErr").textContent = t; $("#gGo").disabled = false };
  if (!id) return err("請輸入員工編號");
  if (!/^\d{5}$/.test(pin)) return err("密碼請輸入 5 位數字");
  if (regMode) { if (!nick) return err("請輸入暱稱"); if ($("#gPin2").value.trim() !== pin) return err("兩次輸入的密碼不一樣") }
  $("#gGo").disabled = true; $("#gErr").textContent = regMode ? "建立帳號中…" : "登入中…";
  const h = await pinHash(id, pin);
  let r = await acctLogin(id, h);
  if (r.err) return err("無法連線，請確認網路後再試一次");
  if (regMode) {
    if (r.ok || r.bad) return err("這個員編已經建立過帳號，請回到登入。忘記密碼請洽教育組。");
    r = await acctReg(id, nick, h);
    if (!r.ok) return err(r.exists ? "這個員編已經建立過帳號，請回到登入" : "建立帳號失敗，請再試一次");
  } else if (r.none) { gateMode(true, "這個員編還沒有帳號。請設定暱稱，並再輸入一次密碼完成第一次登入。"); $("#gGo").disabled = false; $("#gNick").focus(); return }
  else if (r.bad) return err("密碼錯誤。忘記密碼請洽教育組重設。");
  $("#gGo").disabled = false; $("#gErr").textContent = "";
  setPlayer(r.nick || nick, id, h); $("#gate").hidden = true;
  if (view === "stats") drawStats();
  const f = afterWho; afterWho = null; f && f();
});

/* ---------- 分頁 ---------- */
let view = "map";
function show(v) {
  view = v;
  for (const b of document.querySelectorAll("nav button")) b.setAttribute("aria-selected", b.dataset.v === v);
  for (const s of document.querySelectorAll(".view")) s.classList.toggle("on", s.id === "v-" + v);
  if ((v === "practice" || v === "challenge") && !G[v]) setup(v);
  if (v === "stats") drawStats();
  if (v === "honor") drawHonor();
  if (location.hash.slice(1) !== v) history.replaceState(null, "", "#" + v);
}
for (const b of document.querySelectorAll("nav button")) b.onclick = () => show(b.dataset.v);

/* ---------- 地圖元件（瀏覽／拿取）---------- */
let PREVIEW = false;
const MAPLIST = ["p11", "p13", "p1", "p3", "p2", "p4", "p6", "p5", "p8", "p7", "p9", "p10", "p14", "p16", "p17", "p18", "p15", "p12"];
const mapList = () => [...MAPLIST, ...Object.keys(CFG.photos || {})];
const r1 = v => Math.round(v * 10) / 10;
function makeMap(root, mode) {
  root.innerHTML = `<div class="panel">
      <div class="maptools"><div class="crumbs"></div><div class="tools" hidden><button type="button" class="tEdit" aria-pressed="false">編輯框選</button><button type="button" class="tExport">複製設定</button><button type="button" class="tReset">還原此照片</button></div></div>
      <div class="edithelp" hidden><b>編輯中</b>：在空白處<b>拖曳</b>框出新用物；<b>拖曳框</b>可移動、拖<b>右下角黃色方塊</b>可改大小；<b>點一下框</b>可改名稱或刪除。改完自動儲存。
        <div class="nophoto"></div></div>
      <div class="areas" hidden></div><div class="mapbody"><div class="areabar" hidden></div><div class="stagewrap"><div class="stage"><img alt="" draggable="false"></div><button type="button" class="nav prev" aria-label="上一張" hidden>‹</button><button type="button" class="nav next" aria-label="下一張" hidden>›</button></div></div>
      <label class="toggle"><input type="checkbox" class="showLbl"> 顯示名稱</label>
    </div>`;
  const q = s => root.querySelector(s);
  const m = { mode, stack: ["@"], edit: false, redo: null, cur: () => m.stack[m.stack.length - 1] };
  const stage = q(".stage"), img = q(".stage img");
  img.addEventListener("load", () => { stage.classList.toggle("portrait", img.naturalHeight > img.naturalWidth * 1.05); stage.style.setProperty("--ar", img.naturalWidth / img.naturalHeight) });
  stage.classList.add("hide-labels");
  q(".showLbl").onchange = e => stage.classList.toggle("hide-labels", !e.target.checked);
  m.setHide = (v, canToggle = true) => { q(".showLbl").checked = !v; stage.classList.toggle("hide-labels", v); q(".toggle").hidden = !canToggle };
  m.go = p => { m.stack = p === "p11" ? ["@", "p11"] : ["@", "p11", p]; m.draw() };
  m.draw = () => {
    const p = m.cur(), ar = q(".areas"), cr0 = q(".crumbs");
    const top = p === "@";
    ar.hidden = !top; stage.hidden = top; q(".toggle").style.display = top ? "none" : "";
    drawBar(top);
    if (top) {
      m.edit = false; stage.classList.remove("editing"); q(".edithelp").hidden = true;
      cr0.innerHTML = `<b>選擇區域</b>`; q(".tools").hidden = true;
      ar.innerHTML = AREAS.map((a, i) => `<button type="button" class="area" data-i="${i}" ${a.root ? "" : "disabled"}>${a.root ? `<span class="cover" style="background-image:url(${PHOTOS[a.root].src})"></span>` : `<span class="cover none">照片待提供</span>`}<b>${esc(a.name)}</b></button>`).join("");
      for (const b of ar.querySelectorAll(".area")) b.onclick = () => { m.stack.push(AREAS[+b.dataset.i].root); m.draw() };
      /* 照片還沒框選的用物：暫時列在這裡，學員才拿得到 */
      const om = onMap(), np = ITEMS.filter(i => !om.has(i.id)).sort((x, y) => (x.cat || "").localeCompare(y.cat || ""));
      if (np.length) {
        const w = document.createElement("div"); w.className = "unframed";
        w.innerHTML = `<b>照片待補的用物</b><small class="note">這些用物還沒有在照片中框出位置，先從這裡${mode === "pick" ? "拿取" : "查看"}。</small><div>` + np.map(i => `<button type="button" data-u="${esc(i.id)}">${esc(i.name)}</button>`).join("") + `</div>`;
        ar.append(w);
        for (const b of w.querySelectorAll("[data-u]")) b.onclick = () => showInfo(ITEM[b.dataset.u], mode === "pick" ? take : null);
      }
      return;
    }
    if (img.getAttribute("src") !== PHOTOS[p].src) { img.src = PHOTOS[p].src; img.alt = PHOTOS[p].title }
    const cr = q(".crumbs");
    cr.innerHTML = (m.stack.length > 1 ? `<button type="button" class="back">← 返回</button>` : "") + `<b>${esc(PHOTOS[p].title)}</b>`;
    cr.querySelector(".back")?.addEventListener("click", () => { m.stack.pop(); m.draw() });
    const sib = siblings(), si = sib.indexOf(p);
    q(".prev").hidden = q(".next").hidden = m.edit || sib.length < 2 || si < 0;
    if (si >= 0) { q(".prev").title = "上一張：" + PHOTOS[sib[(si - 1 + sib.length) % sib.length]].title; q(".next").title = "下一張：" + PHOTOS[sib[(si + 1) % sib.length]].title }
    for (const h of stage.querySelectorAll(".hs")) h.remove();
    (HOT[p] || []).forEach((h, idx) => {
      const it = h.item && ITEM[h.item]; if (h.item && !it) return;
      /* 同一個用物可以放在好幾張照片：框存在 h.box；沒有時用用物本身的裁切（同一張照片才用） */
      const box = h.box || (it?.crop && it.crop[0] === p ? it.crop.slice(1) : null); if (!box) return;
      const label = it ? it.name : h.label;
      const el = document.createElement("button"); el.type = "button";
      el.className = "hs" + (h.go ? " go" : "");
      el.style.cssText = `left:${box[0]}%;top:${box[1]}%;width:${box[2]}%;height:${box[3]}%;min-height:0;padding:0`;
      el.setAttribute("aria-label", label);
      el.innerHTML = `<span>${esc(label)}</span>` + (m.edit ? `<i class="rz" aria-hidden="true"></i>` : "");
      el.dataset.idx = idx; el.dataset.box = box.join(",");
      el.onclick = () => {
        if (m.edit) return;
        if (h.go) { if (PHOTOS[h.go]) { m.stack.push(h.go); m.draw() } else toast("這張照片找不到，請管理者重新設定", 3000) }
        else if (it) showInfo(h.box ? { ...it, crop: [p, ...box] } : it, mode === "pick" ? take : null);
        else showInfo({ name: label, desc: h.info || "", crop: [p, ...box], img: h.img });
      };
      stage.append(el);
    });
    const ne = q(".nophoto");
    if (m.edit) {
      const om = onMap(), np = ITEMS.filter(i => !om.has(i.id));
      ne.innerHTML = np.length ? `<div style="margin-top:6px">還沒框選的用物（學員在照片上找不到）：</div>` + np.map(i => `<span class="tag cart">${esc(i.name)}</span>`).join("") : "";
    }
    q(".tools").hidden = !(mode === "browse" && CAN_EDIT && !PREVIEW);
    q(".tEdit").setAttribute("aria-pressed", m.edit);
    q(".edithelp").hidden = !m.edit;
    stage.classList.toggle("editing", m.edit);
    stage.classList.toggle("learner", mode === "pick" || !(CAN_EDIT && !PREVIEW));
  };
  /* 同一層的照片：全景照片之間＝各區域；更深一層＝上一張照片裡連過去的照片 */
  function siblings() {
    const st = m.stack, par = st[st.length - 2];
    if (!par) return [];
    if (par === "@") return AREAS.filter(a => a.root && PHOTOS[a.root]).map(a => a.root);
    return [...new Set((HOT[par] || []).filter(h => h.go && PHOTOS[h.go]).map(h => h.go))];
  }
  function step(d) {
    if (m.edit) return; const sib = siblings(), i = sib.indexOf(m.cur()); if (sib.length < 2 || i < 0) return;
    m.stack[m.stack.length - 1] = sib[(i + d + sib.length) % sib.length]; m.draw();
  }
  m.step = step;
  q(".prev").onclick = () => step(-1); q(".next").onclick = () => step(1);
  /* 手機：左右滑動換張 */
  let sw = null;
  stage.addEventListener("touchstart", e => { if (!m.edit && e.touches.length === 1) sw = { x: e.touches[0].clientX, y: e.touches[0].clientY } }, { passive: true });
  stage.addEventListener("touchend", e => { if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y; sw = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1) }, { passive: true });
  /* 區域捷徑列：在任何一層都能直接跳到別的區域 */
  function drawBar(top) {
    const bar = q(".areabar"); bar.hidden = top; q(".mapbody").classList.toggle("top", top);
    if (top) return;
    const curRoot = m.stack[1];
    bar.innerHTML = `<span>切換區域</span>` + AREAS.filter(a => a.root && PHOTOS[a.root]).map(a => `<button type="button" data-r="${a.root}" aria-pressed="${a.root === curRoot}">${esc(a.name)}</button>`).join("");
    for (const b of bar.querySelectorAll("[data-r]")) b.onclick = () => { m.stack = ["@", b.dataset.r]; m.draw() };
  }
  q(".tEdit").onclick = () => { m.edit = !m.edit; m.redo = null; m.draw(); if (m.edit) toast("編輯模式：拖曳空白處新增框，拖曳既有框可移動或改大小") };
  q(".tExport").onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(CFG, null, 1)); toast("已複製設定，可貼給 Claude 寫入正式版") } catch { toast("無法複製") } };
  q(".tReset").onclick = () => { const p = m.cur(); if (!CFG.hotspots[p]) return toast("這張照片沒有修改過"); delete CFG.hotspots[p]; for (const [id, v] of Object.entries(CFG.items)) if (v.crop?.[0] === p) delete CFG.items[id]; persist(); };
  // 拖曳框選
  let start = null, rect = null, tmp = null;
  let mv = null;
  stage.addEventListener("pointerdown", e => {
    if (!m.edit) return;
    const hs = e.target.closest(".hs");
    if (hs) {
      e.preventDefault(); rect = img.getBoundingClientRect();
      mv = { el: hs, idx: +hs.dataset.idx, b0: hs.dataset.box.split(",").map(Number), x: e.clientX, y: e.clientY, rz: !!e.target.closest(".rz"), b: null };
      stage.setPointerCapture(e.pointerId); return;
    }
    e.preventDefault(); rect = img.getBoundingClientRect();
    start = [(e.clientX - rect.left) / rect.width * 100, (e.clientY - rect.top) / rect.height * 100];
    tmp = document.createElement("div"); tmp.className = "draw"; stage.append(tmp);
    stage.setPointerCapture(e.pointerId);
  });
  const boxOf = e => { const x = Math.min(100, Math.max(0, (e.clientX - rect.left) / rect.width * 100)), y = Math.min(100, Math.max(0, (e.clientY - rect.top) / rect.height * 100)); return [Math.min(start[0], x), Math.min(start[1], y), Math.abs(x - start[0]), Math.abs(y - start[1])].map(r1) };
  stage.addEventListener("pointermove", e => {
    if (mv) {
      const dx = (e.clientX - mv.x) / rect.width * 100, dy = (e.clientY - mv.y) / rect.height * 100, [x, y, w, h] = mv.b0;
      const b = mv.rz ? [x, y, Math.max(2, Math.min(100 - x, w + dx)), Math.max(2, Math.min(100 - y, h + dy))] : [Math.max(0, Math.min(100 - w, x + dx)), Math.max(0, Math.min(100 - h, y + dy)), w, h];
      mv.b = b.map(r1); Object.assign(mv.el.style, { left: mv.b[0] + "%", top: mv.b[1] + "%", width: mv.b[2] + "%", height: mv.b[3] + "%" }); return;
    }
    if (!start) return; const b = boxOf(e); tmp.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%` });
  stage.addEventListener("pointerup", e => {
    if (mv) {
      const { idx, b, b0 } = mv, p = m.cur(); mv = null;
      if (!b || b.every((v, i) => Math.abs(v - b0[i]) < 0.5)) return openEdit(m, p, idx, b0);
      saveBox(p, idx, b); return;
    }
    if (!start) return; const b = boxOf(e); start = null; tmp.remove();
    if (b[2] < 1.5 || b[3] < 1.5) return;
    if (m.redo) { const r = m.redo; m.redo = null; openEdit(m, r.p, r.idx, b, r.form) } else openEdit(m, m.cur(), null, b);
  });
  return m;
}

/* ---------- 用物資訊 ---------- */
function showInfo(it, onTake) {
  $("#infoT").textContent = it.name;
  $("#infoZoom").innerHTML = bigPic(it.crop, it);
  $("#infoTags").innerHTML = (it.cat ? `<span class="tag">${esc(it.cat)}</span>` : "") + (onTake ? "" : it.pour ? `<span class="tag cart">液體：倒入小杯子／彎盆</span>` : it.sterile === true ? `<span class="tag">無菌：可丟入包內</span>` : it.sterile === false ? `<span class="tag cart">非無菌：放工作車</span>` : "");
  $("#infoD").textContent = onTake && PICK?.mode === "challenge" ? "挑戰模式不顯示用法說明，請依情境判斷。" : it.desc || "";
  const act = $("#infoAct");
  act.innerHTML = onTake ? `<button type="button" data-close>放回去</button><button class="pri" type="button" id="takeBtn">加入用物清單</button>` : "";
  if (onTake) $("#takeBtn").onclick = () => { closeM("#mInfo"); onTake(it.id) };
  openM("#mInfo");
}

/* ---------- 新增／編輯練習項目 ---------- */
function openProj(id, after) {
  const p = id ? CFG.packs.find(x => x.id === id) : null;
  $("#packT").textContent = p ? "編輯練習項目" : "新增練習項目";
  $("#kProj").value = p?.project || ""; $("#kDesc").value = p?.projectDesc || "";
  $("#kBag").innerHTML = BAGS.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join(""); $("#kBag").value = p ? bagOf({ pack: p.id }) : BAGS[0]?.id;
  $("#kDel").hidden = !p; $("#packErr").textContent = "";
  $("#packForm").onsubmit = e => {
    e.preventDefault();
    const v = { project: $("#kProj").value.trim(), projectDesc: $("#kDesc").value.trim(), bag: $("#kBag").value };
    if (!v.project) { $("#packErr").textContent = "請輸入項目名稱"; return }
    v.name = BAG[v.bag]?.name || v.project; v.contents = BAG[v.bag]?.contents || "";
    let nid = id;
    if (p) Object.assign(p, v); else { nid = "k" + Date.now().toString(36); CFG.packs.push({ id: nid, ...v }) }
    closeM("#mPack"); persist().then(() => after(nid));
  };
  $("#kDel").onclick = () => {
    const n = Object.values(CFG.scn).filter(s => s.pack === id && !s.deleted).length;
    if (!$("#kDel").dataset.sure) { $("#kDel").dataset.sure = 1; $("#kDel").textContent = n ? `確定刪除？（含 ${n} 個情境）` : "確定刪除？"; return }
    delete $("#kDel").dataset.sure; $("#kDel").textContent = "刪除項目";
    CFG.packs = CFG.packs.filter(x => x.id !== id);
    for (const [k, s] of Object.entries(CFG.scn)) if (s.pack === id) delete CFG.scn[k];
    closeM("#mPack"); persist().then(() => after(null));
  };
  delete $("#kDel").dataset.sure; $("#kDel").textContent = "刪除項目";
  openM("#mPack");
}

/* ---------- 包布種類編輯（名稱、內容、照片、小杯子／彎盆位置）---------- */
function openBag(id, after) {
  const b = id ? BAG[id] : null, B = { img: b?.img || "", newImg: null, coverImg: b?.coverImg || "", newCover: null, cover: b?.cover || "", photo: b?.photo || PACKS[0].photo, zones: JSON.parse(JSON.stringify(b?.zones || PACKS[0].zones)), mode: "" };
  $("#bagT").textContent = b ? "編輯包布" : "新增包布";
  $("#bName").value = b?.name || ""; $("#bCont").value = b?.contents || ""; $("#bagErr").textContent = "";
  $("#bImgRow").hidden = !(DB || (EXT && CONFIG.sheetUrl));
  $("#bDel").hidden = !b; delete $("#bDel").dataset.sure; $("#bDel").textContent = "刪除包布";
  const stage = $("#bStage"), im = stage.querySelector("img");
  const draw = () => {
    im.src = B.newImg || (B.img && IMGS[B.img]) || PHOTOS[B.photo]?.src || "";
    for (const x of stage.querySelectorAll(".pz")) x.remove();
    for (const z of B.zones) { const d = document.createElement("div"); d.className = "pz"; d.style.cssText = `left:${z.box[0]}%;top:${z.box[1]}%;width:${z.box[2]}%;height:${z.box[3]}%`; d.innerHTML = `<span>${esc(z.name)}</span>`; stage.append(d) }
    for (const x of document.querySelectorAll("#mBag [data-zone]")) x.setAttribute("aria-pressed", x.dataset.zone === B.mode);
    stage.classList.toggle("drawing", !!B.mode);
  };
  const drawCover = () => { const s = B.newCover || (B.coverImg && IMGS[B.coverImg]) || PHOTOS[B.cover]?.src; $("#bCovPrev").innerHTML = s ? `<img src="${s}" alt="未打開的包布照片">` : `<span class="note">尚未上傳（選包時會改用打開後的照片）</span>` };
  drawCover();
  $("#bCov").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { B.newCover = await shrink(f, 1200); drawCover() } catch { toast("無法讀取這張圖片", 4000) } };
  $("#bImg").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { B.newImg = await shrink(f, 1400); draw() } catch { toast("無法讀取這張圖片", 4000) } };
  for (const x of document.querySelectorAll("#mBag [data-zone]")) x.onclick = () => { B.mode = B.mode === x.dataset.zone ? "" : x.dataset.zone; draw() };
  $("#bNoZ").onclick = () => { B.zones = []; draw() };
  let st = null;
  stage.onpointerdown = e => { if (!B.mode) return; e.preventDefault(); const r = im.getBoundingClientRect(); st = { r, x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; stage.setPointerCapture(e.pointerId) };
  stage.onpointermove = e => {
    if (!st) return; const { r } = st, x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const box = [r1(Math.max(0, Math.min(st.x, x))), r1(Math.max(0, Math.min(st.y, y))), r1(Math.abs(x - st.x)), r1(Math.abs(y - st.y))];
    B.zones = B.zones.filter(z => z.id !== B.mode); B.zones.push({ id: B.mode, name: D[B.mode], box }); draw();
  };
  stage.onpointerup = () => { if (st) { st = null; B.mode = ""; draw() } };
  draw();
  $("#bagForm").onsubmit = async e => {
    e.preventDefault();
    const name = $("#bName").value.trim(); if (!name) { $("#bagErr").textContent = "請輸入包布名稱"; return }
    let img = B.img;
    if (B.newImg) {
      const iid = "x" + Date.now().toString(36); $("#bagErr").textContent = "上傳照片中…";
      if (!(await saveImg(iid, B.newImg))) { $("#bagErr").textContent = "照片上傳失敗（管理密碼錯誤或網路問題）"; return }
      IMGS[iid] = B.newImg; img = iid; $("#bagErr").textContent = "";
    }
    let coverImg = B.coverImg;
    if (B.newCover) {
      const cid = "x" + Date.now().toString(36) + "c"; $("#bagErr").textContent = "上傳照片中…";
      if (!(await saveImg(cid, B.newCover))) { $("#bagErr").textContent = "照片上傳失敗（管理密碼錯誤或網路問題）"; return }
      IMGS[cid] = B.newCover; coverImg = cid; $("#bagErr").textContent = "";
    }
    const v = { name, contents: $("#bCont").value.trim(), img, coverImg, zones: B.zones.filter(z => z.box[2] > 1 && z.box[3] > 1), pending: !!(b?.pending && !img) };
    if (!b) CFG.bags.push({ id: "g" + Date.now().toString(36), ...v });
    else if (b.custom) Object.assign(CFG.bags.find(x => x.id === id), v);
    else CFG.bagOver[id] = { ...(CFG.bagOver[id] || {}), ...v };
    closeM("#mBag"); persist().then(after);
  };
  $("#bDel").onclick = () => {
    if (!$("#bDel").dataset.sure) { $("#bDel").dataset.sure = 1; $("#bDel").textContent = "確定刪除？"; return }
    if (b.custom) CFG.bags = CFG.bags.filter(x => x.id !== id); else CFG.bagOver[id] = { ...(CFG.bagOver[id] || {}), deleted: true };
    closeM("#mBag"); persist().then(after);
  };
  openM("#mBag");
}

/* ---------- 情境與正確答案編輯 ---------- */
function itemOpts(sel) {
  const by = {}; for (const i of ITEMS) (by[i.cat || "其他"] ||= []).push(i);
  return `<option value="">— 選擇用物 —</option>` + Object.entries(by).map(([c, l]) => `<optgroup label="${esc(c)}">${l.map(i => `<option value="${esc(i.id)}"${i.id === sel ? " selected" : ""}>${esc(i.name)}</option>`).join("")}</optgroup>`).join("");
}
const destOpts = sel => Object.entries(D).map(([k, v]) => `<option value="${k}"${k === sel ? " selected" : ""}>${v}</option>`).join("");
function altRow(x = {}) { return `<div class="alt"><span class="arr">↳ 可接受替代</span><select class="tI">${itemOpts(x.id)}</select><input class="tN" placeholder="備註：為什麼原本的更好" value="${esc(x.note || "")}"><button type="button" class="rmA" aria-label="刪除替代">✕</button></div>` }
function ansRow(kind, r = {}) {
  const del = `<button type="button" class="rm" aria-label="刪除這列">✕</button>`;
  if (kind === "req" || kind === "ext") return `<div class="arow" data-k="${kind}"><div class="amain"><select class="aI">${itemOpts(r.id)}</select><select class="aD">${destOpts(r.dest || "sterile")}</select>${kind === "ext" ? `<label class="ck"><input type="checkbox" class="aX"${r.extraCount ? " checked" : ""}> 多一份</label>` : ""}${del}${kind === "req" ? `<button type="button" class="addA" aria-label="新增可接受替代" title="新增可接受替代">＋</button>` : ""}</div><div class="alts">${(r.alts || []).map(altRow).join("")}</div></div>`;
  return `<div class="arow" data-k="avoid"><div class="amain"><select class="aI">${itemOpts(r.id)}</select><input class="aR" placeholder="提醒（學員拿了會看到，選填）" value="${esc(r.why || "")}">${del}</div></div>`;
}
function openAns(id, pack, after) {
  const cur = id ? SCN.find(s => s.id === id) : null, builtIn = id && SCENARIOS.some(s => s.id === id);
  const s = cur || { pack, title: "", story: "", order: "", required: [], avoid: {}, neutral: [], extra: null };
  $("#ansT").textContent = cur ? "編輯情境與正確答案" : "新增情境";
  $("#aTitle").value = s.title; $("#aStory").value = s.story; $("#aOrder").value = s.order || "";
  $("#aBag").innerHTML = BAGS.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join(""); $("#aBag").value = bagOf(s);
  $("#aReq").innerHTML = (s.required.length ? s.required : [{}]).map(r => ansRow("req", r)).join("");
  $("#aAvoid").innerHTML = Object.entries(s.avoid || {}).map(([k, why]) => ansRow("avoid", { id: k, why })).join("");
  $("#aSay").value = s.extra?.say || ""; $("#aExt").innerHTML = (s.extra?.items || []).map(r => ansRow("ext", r)).join("");
  $("#aSec").value = s.extra ? Math.round(s.extra.atSec ?? (s.extra.at || 0.4) * (s.timeLimit || CONFIG.challengeSeconds)) : 60; $("#aCnt").value = s.extra?.atCount ?? 5;
  $("#aReset").hidden = !(builtIn && CFG.scn[id]); $("#aDel").hidden = !cur; $("#ansErr").textContent = "";
  delete $("#aDel").dataset.sure; $("#aDel").textContent = "刪除情境";
  const box = $("#mAns");
  box.onclick = e => {
    const add = e.target.closest("[data-add]"); if (add) { const k = add.dataset.add; $({ req: "#aReq", avoid: "#aAvoid", ext: "#aExt" }[k]).insertAdjacentHTML("beforeend", ansRow(k)); return }
    if (e.target.closest(".addA")) { e.target.closest(".arow").querySelector(".alts").insertAdjacentHTML("beforeend", altRow()); return }
    if (e.target.closest(".rmA")) { e.target.closest(".alt").remove(); return }
    if (e.target.closest(".rm")) e.target.closest(".arow").remove();
  };
  const rows = k => [...box.querySelectorAll(`.arow[data-k="${k}"]`)].filter(r => r.querySelector(".aI").value);
  const item = r => {
    const o = { id: r.querySelector(".aI").value, dest: r.querySelector(".aD").value, pts: 10 };
    const al = [...r.querySelectorAll(".alt")].map(x => ({ id: x.querySelector(".tI").value, note: x.querySelector(".tN").value.trim(), pts: 10 })).filter(x => x.id && x.id !== o.id);
    if (al.length) o.alts = al; if (r.querySelector(".aX")?.checked) o.extraCount = true; return o;
  };
  $("#ansForm").onsubmit = e => {
    e.preventDefault();
    const v = { pack: s.pack, bag: $("#aBag").value, title: $("#aTitle").value.trim(), story: $("#aStory").value.trim(), order: $("#aOrder").value.trim() };
    if (!v.title) { $("#ansErr").textContent = "請輸入情境標題"; return }
    v.required = rows("req").map(item);
    if (!v.required.length) { $("#ansErr").textContent = "請至少設定一項正確答案"; return }
    v.avoid = Object.fromEntries(rows("avoid").map(r => [r.querySelector(".aI").value, r.querySelector(".aR").value.trim() || "與本處置無關"]));
    v.neutral = [];
    const ext = rows("ext").map(item);
    v.extra = ext.length ? { at: s.extra?.at || 0.4, atSec: Math.max(0, +$("#aSec").value || 0), atCount: Math.max(1, +$("#aCnt").value || 5), say: $("#aSay").value.trim() || "醫師：再幫我多準備一些用物。", items: ext } : null;
    const nid = id || "c" + Date.now().toString(36);
    CFG.scn[nid] = { ...v, id: nid, ...(builtIn ? {} : { custom: true }) };
    if (builtIn) delete CFG.text["sc:" + nid];
    closeM("#mAns"); persist().then(() => after());
  };
  $("#aReset").onclick = () => { delete CFG.scn[id]; closeM("#mAns"); persist().then(() => after()) };
  $("#aDel").onclick = () => {
    if (!$("#aDel").dataset.sure) { $("#aDel").dataset.sure = 1; $("#aDel").textContent = "確定刪除？"; return }
    if (builtIn) CFG.scn[id] = { deleted: true }; else delete CFG.scn[id];
    closeM("#mAns"); persist().then(() => after());
  };
  openM("#mAns");
}

/* ---------- 文字編輯（練習項目、情境）---------- */
function openText(key, after) {
  const [kind, id] = key.split(":");
  const base = kind === "pack" ? (() => { const p = PACK[id]; return { title: p.project || p.name, desc: p.projectDesc || p.contents } })() : (() => { const s0 = SCENARIOS.find(x => x.id === id); return { title: s0.title, desc: s0.story } })();
  const o = CFG.text[key] || {};
  $("#textT").textContent = kind === "pack" ? "編輯練習項目" : "編輯情境";
  $("#tTitleL").textContent = kind === "pack" ? "項目名稱" : "情境標題";
  $("#tDescL").textContent = kind === "pack" ? "項目說明" : "情境內容（學員看到的病人故事）";
  $("#tTitle").value = o.title || base.title; $("#tDesc").value = o.desc || base.desc;
  $("#textForm").onsubmit = e => {
    e.preventDefault();
    const title = $("#tTitle").value.trim(), desc = $("#tDesc").value.trim();
    CFG.text[key] = { title: title === base.title ? "" : title, desc: desc === base.desc ? "" : desc };
    closeM("#mText"); persist().then(after);
  };
  $("#tReset").onclick = () => { delete CFG.text[key]; closeM("#mText"); persist().then(after) };
  openM("#mText");
}

/* ---------- 框選編輯 ---------- */
let CAN_EDIT = !window.claude?.use && /admin/.test(location.search), E = null;
function openEdit(m, p, idx, box, keep) {
  const h = idx != null ? HOT[p][idx] : null, it = h?.item ? ITEM[h.item] : null;
  E = { m, p, idx, box };
  $("#editT").textContent = idx != null ? "修改框選" : "新增框選";
  $("#editZoom").innerHTML = bigPic([p, ...box]);
  const f = keep || { type: h ? (h.item ? "item" : h.go ? "go" : "label") : "item", name: it?.name || h?.label || "", desc: it?.desc || h?.info || "", cat: it?.cat || "", st: it ? (it.pour ? "pour" : it.sterile ? "sterile" : "cart") : "sterile", go: h?.go || "p11" };
  $("#eType").value = f.type; $("#eName").value = f.name; $("#eDesc").value = f.desc; $("#eCat").value = f.cat; $("#eSt").value = f.st;
  $("#eGo").innerHTML = `<option value="__new">＋ 上傳新照片</option>` + mapList().filter(s => PHOTOS[s]).map(s => `<option value="${s}">${esc(PHOTOS[s].title)}${PHOTOS[s].custom ? "（上傳）" : ""}</option>`).join(""); $("#eGo").value = f.go;
  E.goImg = null; goUI();
  $("#catList").innerHTML = [...new Set(ITEMS.map(i => i.cat).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join("");
  const om = onMap(), byCat = {};
  for (const i of ITEMS) (byCat[i.cat || "其他"] ||= []).push(i);
  $("#eLink").innerHTML = `<option value="">＋ 新用物</option>` + Object.entries(byCat).map(([c, l]) => `<optgroup label="${esc(c)}">` + l.map(i => `<option value="${esc(i.id)}">${esc(i.name)}${om.has(i.id) && i.id !== h?.item ? "（已在其他位置）" : ""}</option>`).join("") + `</optgroup>`).join("");
  $("#eLink").value = keep?.link ?? h?.item ?? "";
  $("#eDel").hidden = idx == null; $("#editErr").textContent = "";
  E.img = (it ? it.img : h?.img) || ""; E.newImg = null;
  $("#eImgBox").hidden = !(DB || (EXT && CONFIG.sheetUrl));
  drawEImg();
  typeUI(); openM("#mEdit"); $("#eName").focus();
}
$("#eLink").onchange = () => { const it = ITEM[$("#eLink").value]; if (!it) return; $("#eName").value = it.name; $("#eDesc").value = it.desc || ""; $("#eCat").value = it.cat || ""; $("#eSt").value = it.pour ? "pour" : it.sterile ? "sterile" : "cart"; E.img = it.img || ""; E.newImg = null; drawEImg() };
function drawEImg() {
  const src = E.newImg || (E.img && IMGS[E.img]);
  $("#eImgPrev").innerHTML = src ? `<img src="${src}" alt="自訂圖片">` : `<span class="note">目前使用照片裁切</span>`;
  $("#eImgRm").hidden = !src;
}
function goUI() {
  const g = $("#eGo").value, ph = PHOTOS[g], nw = g === "__new";
  $("#eGoNew").hidden = !(nw || ph?.custom) || !(DB || (EXT && CONFIG.sheetUrl));
  $("#eGoLbl").textContent = nw ? "新照片" : "更換這張照片";
  const src = E.goImg || (!nw && ph?.src);
  $("#eGoPrev").innerHTML = src ? `<img src="${src}" alt="連結照片預覽">` : `<span class="note">${nw ? "請選擇要上傳的照片" : "照片載入中"}</span>`;
}
$("#eGo").onchange = () => { E.goImg = null; goUI() };
$("#eGoImg").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { E.goImg = await shrink(f, 1400); goUI() } catch { toast("無法讀取這張照片，請改用 JPG 或 PNG", 4000) } };
function shrink(file, max = 900) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.78)) };
    im.onerror = () => { URL.revokeObjectURL(u); rej() };
    im.src = u;
  });
}
$("#eImg").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { E.newImg = await shrink(f); drawEImg() } catch { toast("無法讀取這張圖片，請改用 JPG 或 PNG", 4000) } };
$("#eImgRm").onclick = () => { E.newImg = null; E.img = ""; drawEImg() };
async function saveImg(id, data) {
  if (DB && CAN_EDIT) { try { await DB.doc("imgs/" + id).set({ data }); return true } catch { return false } }
  if (EXT && CONFIG.sheetUrl) {
    const key = await adminKey(); if (!key) return false;
    try {
      await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "img", key, id, data }) });
      const r = await (await fetch(CONFIG.sheetUrl + "?type=hasimg&id=" + encodeURIComponent(id) + "&t=" + Date.now())).json();
      if (r?.ok && (r.len == null || (r.len === data.length && !r.bad))) return true;
      if (r?.ok) { toast("照片存進試算表時不完整，請再上傳一次", 5000); return false }
      LS.set("er-admin-key", ""); return false;
    } catch { return false }
  }
  return true;
}
const formVals = () => ({ link: $("#eLink").value, type: $("#eType").value, name: $("#eName").value.trim(), desc: $("#eDesc").value.trim(), cat: $("#eCat").value.trim(), st: $("#eSt").value, go: $("#eGo").value });
function typeUI() { $("#editForm").className = "t-" + $("#eType").value }
$("#eType").onchange = typeUI;
$("#eRedo").onclick = () => { E.m.redo = { p: E.p, idx: E.idx, form: formVals() }; closeM("#mEdit"); toast("請在照片上重新拖曳框選", 3500) };
$("#eDel").onclick = () => {
  const { p, idx } = E, arr = [...HOT[p]], [h] = arr.splice(idx, 1);
  if (h.item?.startsWith("u") && !usedElsewhere(h.item, p, idx)) delete CFG.items[h.item];
  CFG.hotspots[p] = arr; closeM("#mEdit"); persist();
};
$("#editForm").addEventListener("submit", async e => {
  e.preventDefault();
  const v = formVals(), { p, idx, box } = E;
  if (!v.name) { $("#editErr").textContent = "請輸入名稱"; return }
  let img = E.img;
  if (E.newImg) {
    const id = "x" + Date.now().toString(36);
    $("#editErr").textContent = "上傳圖片中…";
    if (!(await saveImg(id, E.newImg))) { $("#editErr").textContent = "圖片上傳失敗（管理密碼錯誤或網路問題），請再試一次"; return }
    IMGS[id] = E.newImg; img = id; $("#editErr").textContent = "";
  }
  const arr = [...(HOT[p] || [])], old = idx != null ? arr[idx] : null;
  let h;
  if (v.type === "item") {
    const id = v.link || "u" + Date.now().toString(36);
    const om = onMap(), elsewhere = om.has(id) && !(old?.item === id && !old.box);
    if (old?.item && old.item !== id && old.item.startsWith("u") && !usedElsewhere(old.item, p, idx)) delete CFG.items[old.item];
    CFG.items[id] = { ...(CFG.items[id] || {}), name: v.name, desc: v.desc, cat: v.cat || "其他", sterile: v.st === "sterile", pour: v.st === "pour", img, ...(elsewhere ? {} : { crop: [p, ...box] }) };
    h = elsewhere ? { item: id, box } : { item: id };
  } else if (v.type === "go") {
    let go = v.go;
    if (go === "__new" && !E.goImg) { $("#editErr").textContent = "請先選擇要上傳的照片"; return }
    if (E.goImg) {
      const iid = "x" + Date.now().toString(36) + "g";
      $("#editErr").textContent = "上傳照片中…";
      if (!(await saveImg(iid, E.goImg))) { $("#editErr").textContent = "照片上傳失敗（管理密碼錯誤或網路問題），請再試一次"; return }
      IMGS[iid] = E.goImg; $("#editErr").textContent = "";
      if (go === "__new") { go = "u" + Date.now().toString(36); CFG.photos[go] = { title: v.name, img: iid } }
      else CFG.photos[go] = { ...CFG.photos[go], img: iid };
    }
    h = { box, label: v.name, go };
  }
  else h = { box, label: v.name, info: v.desc, img };
  if (old) arr[idx] = h; else arr.push(h);
  CFG.hotspots[p] = arr; closeM("#mEdit"); persist();
});
/* 這個用物是否還框在別的位置 */
function usedElsewhere(id, p, idx) { return Object.entries(HOT).some(([q, a]) => a.some((h, i) => h.item === id && !(q === p && i === idx))) }
function saveBox(p, idx, box) {
  const arr = [...HOT[p]], h = arr[idx];
  if (h.item && !h.box) CFG.items[h.item] = { ...(CFG.items[h.item] || {}), crop: [p, ...box] };
  else arr[idx] = { ...h, box };
  CFG.hotspots[p] = arr; persist();
}
async function persist() {
  CFG.updated = Date.now(); applyCfg(); for (const m of MAPS) m.draw();
  if (DB && CAN_EDIT) {
    try { await DB.doc("config/map").set(JSON.parse(JSON.stringify(CFG))); toast("已儲存，所有學員都會看到") }
    catch (e) { toast("儲存失敗：" + (e?.message || "無權限")) }
  } else if (EXT && CONFIG.sheetUrl) {
    const key = await adminKey(); if (!key) return toast("未輸入管理密碼，沒有儲存");
    const mine = CFG.updated;
    try {
      await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "config", key, cfg: CFG }) });
      toast("儲存中…");
      const c = await loadSheetCfg();
      if (c?.updated === mine) toast("已儲存，學員重新整理就會看到");
      else { LS.set("er-admin-key", ""); toast("儲存失敗：管理密碼可能錯誤，請再試一次", 5000) }
    } catch { toast("儲存失敗，請檢查網路") }
  } else { LS.set("er-cfg", CFG); toast("已儲存在本機") }
}
const EXT = !window.claude?.use;
async function loadSheetCfg() {
  try {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
    const r = await fetch(CONFIG.sheetUrl + "?type=config&t=" + Date.now(), { signal: ac.signal }); clearTimeout(t);
    const c = await r.json();
    return c && c.items ? c : null;
  } catch { return null }
}
function adminKey() {
  const k = LS.get("er-admin-key", ""); if (k) return Promise.resolve(k);
  return new Promise(res => {
    $("#kIn").value = ""; openM("#mKey");
    $("#kForm").onsubmit = e => { e.preventDefault(); const v = $("#kIn").value.trim(); LS.set("er-admin-key", v); closeM("#mKey"); res(v) };
    $("#kCancel").onclick = () => { closeM("#mKey"); res("") };
  });
}

/* ---------- 遊戲 ---------- */
const G = {};
let PICK = null;      // 目前在拿取用物的遊戲
function setup(mode) {
  clearInterval(G[mode]?.tick);
  const g = G[mode] = { mode, step: "setup", pack: null, sc: null, placed: [], hand: null };
  const el = $("#v-" + mode);
  if (mode === "practice") {
    const admin = CAN_EDIT && !PREVIEW;
    const card = (attr, title, desc, key) => `<div class="cw"><button type="button" class="choice" ${attr}><b>${esc(title)}</b><small>${esc(desc)}</small></button>${admin ? `<button type="button" class="edt" data-key="${key}">編輯文字</button>` : ""}</div>`;
    el.innerHTML = `<h2>練習模式</h2><p class="lead">不限時間。先選練習項目，再選一個情境。用物要到備物區拿，可隨時按「提示」。</p>
      <h3>1. 選擇項目</h3><div class="choices" id="pPacks">${PK.map(p => { const t = projOf(p); return card(`data-k="${p.id}" aria-pressed="${g.pack === p.id}"`, t.name, t.desc, (p.custom ? "cpack:" : "pack:") + p.id) }).join("")}${admin ? `<button type="button" class="choice addc" id="addPack"><b>＋ 新增項目</b><small>例如：換藥、導尿、鼻胃管置放</small></button>` : ""}</div>
      <div id="pSc" style="margin-top:18px"></div>`;
    const showSc = () => {
      const list = SCN.filter(s => s.pack === g.pack);
      el.querySelector("#pSc").innerHTML = `<h3>2. 選擇練習情境</h3>` + `<div class="choices">${list.map(s => card(`data-s="${s.id}"`, s.title, s.story, "ans:" + s.id)).join("")}${admin ? `<button type="button" class="choice addc" id="addSc"><b>＋ 新增情境</b><small>設定病人情境與正確答案</small></button>` : ""}</div>` + (list.length || admin ? "" : `<p class="note">此項目尚未設定情境。</p>`);
      el.querySelector("#addSc")?.addEventListener("click", () => openAns(null, g.pack, refresh));
      for (const c of el.querySelectorAll("#pSc .choice[data-s]")) c.onclick = () => need(() => { g.sc = SCN.find(s => s.id === c.dataset.s); play(g) });
      bindEdit();
    };
    const refresh = (k = g.pack) => { setup("practice"); if (k && PACK[k]) $(`#pPacks .choice[data-k="${k}"]`)?.click() };
    const bindEdit = () => { for (const b of el.querySelectorAll(".edt")) { const [kind, id] = b.dataset.key.split(":"); if (kind === "ans") b.textContent = "編輯情境與答案"; b.onclick = () => kind === "ans" ? openAns(id, g.pack, refresh) : kind === "cpack" ? openProj(id, refresh) : openText(b.dataset.key, refresh) } };
    el.querySelector("#addPack")?.addEventListener("click", () => openProj(null, refresh));
    for (const b of el.querySelectorAll("#pPacks .choice[data-k]")) b.onclick = () => {
      g.pack = b.dataset.k; for (const x of el.querySelectorAll("#pPacks .choice[data-k]")) x.setAttribute("aria-pressed", x === b);
      showSc();
    };
    bindEdit();
  } else {
    el.innerHTML = `<h2>挑戰模式</h2><p class="lead">隨機抽出臨床情境，限時 ${Math.round(CONFIG.challengeSeconds / 60)} 分鐘：先選對包布，再到備物區把用物拿回來放好。過程中醫師可能臨時追加用物！</p>
      <div class="panel chal">
        <img class="chalart" src="img/challenge.jpg" alt="限時挑戰：醫師緊急追加用物，護理師快手備物">
        <button class="pri big" type="button" id="cGo"><span class="go">▶</span>開始挑戰</button>
      </div>`;
    el.querySelector("#cGo").onclick = () => need(() => { g.sc = SCN[Math.floor(Math.random() * SCN.length)]; play(g) });
  }
}
function need(f) { player ? f() : askWho(f) }

function play(g) {
  g.step = "play"; g.placed = []; g.hand = null; g.basket = []; g.extraOn = false; g.start = Date.now(); g.limit = g.sc.timeLimit || CONFIG.challengeSeconds;
  g.bag = null;
  const M = g.mode, el = $("#v-" + M);
  const admin = CAN_EDIT && !PREVIEW, right = bagOf(g.sc); g.bagTries = [];
  const packPick = `<div class="panel" id="packPick" style="margin-bottom:14px"><h3 style="margin:0 0 8px">第一步：醫師要做這個處置，該打開哪一種包布？</h3><div class="choices bags">${BAGS.map(b => `<div class="cw"><button type="button" class="choice bagc" data-k="${b.id}">${coverSrc(b) ? `<span class="bimg" style="background-image:url(${coverSrc(b)})"></span>` : ""}<b>${esc(b.name)}</b><small>${esc(b.contents || "")}</small></button>${admin ? `<div class="bagadm">${b.id === right ? `<span class="rightTag">✓ 正確包布</span>` : `<button type="button" class="setR" data-b="${b.id}">設為正確</button>`}<button type="button" class="edt2" data-b="${b.id}">編輯包布</button></div>` : ""}</div>`).join("")}${admin ? `<button type="button" class="choice addc" id="addBag"><b>＋ 新增包布</b><small>例如：腰椎穿刺包</small></button>` : ""}</div>${admin ? `<p class="note">管理者：按「設為正確」指定這個情境的正確包布。學員選錯時會被提醒並重新選擇。</p>` : ""}<p class="bagmsg" id="bagMsg-${M}" role="alert"></p></div>`;
  el.innerHTML = `
    <div class="bar"><div><h2 style="margin:0">${esc(g.sc.title)}</h2><span class="note">${M === "practice" ? "練習模式" : "挑戰模式"}・${esc(player.name)}</span></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="timer tm-${M}">0:00</span>
      ${M === "practice" ? `<button type="button" class="hint">提示</button>` : ""}<button type="button" class="quit">放棄重來</button><button class="pri" type="button" id="done-${M}">確認完成</button></div></div>
    <div class="story">${DOC}<div><b>情境</b><p>${esc(g.sc.story)}</p></div></div>
    <div class="doc" id="doc-${M}" role="alert">${DOC}<div id="docT-${M}"></div></div>
    ${packPick}
    <div class="ws2" id="ws-${M}" hidden>
      <div class="pstage" id="ps-${M}"><img alt="打開的包布" draggable="false"><span class="ph" id="pn-${M}"></span></div>
      <div style="display:grid;gap:12px;align-content:start">
        <div class="hand" id="hand-${M}"></div>
        <div class="zone tray" data-z="cart" id="cart-${M}"><h3>工作車（非無菌區）</h3><div class="chips"></div></div>
        <p class="legend">到備物區把用物<b>加入清單</b>，回來後在清單選<b>放工作車</b>或<b>無菌放入</b>（再點包布上的小杯子、彎盆或包內放下）。點已放好的用物可拿回清單。</p>
      </div>
    </div>`;
  el.querySelector(".quit").onclick = () => { clearInterval(g.tick); setup(M) };
  el.querySelector(`#done-${M}`).onclick = () => finish(g);
  el.querySelector(".hint")?.addEventListener("click", () => hint(g));
  el.querySelector(`#ps-${M}`).addEventListener("click", e => packClick(g, e));
  el.querySelector(`#cart-${M}`).addEventListener("click", e => { if (e.target.closest(".chip")) return; if (g.hand) put(g, "cart") });
  for (const b of el.querySelectorAll("#packPick .bagc")) b.onclick = () => {
    const k = b.dataset.k;
    if (k !== right) {
      if (!g.bagTries.includes(k)) g.bagTries.push(k);
      b.classList.add("nope"); b.disabled = true;
      $(`#bagMsg-${M}`).textContent = `「${BAG[k]?.name}」不適合這個處置，請再想想要打開哪一種包布。`;
      toast("包布選錯了，請重新選擇", 2500); return;
    }
    g.bag = k; el.querySelector("#packPick").remove(); el.querySelector(`#ws-${M}`).hidden = false; openPack(g);
  };
  for (const b of el.querySelectorAll("#packPick .setR")) b.onclick = () => {
    const id = g.sc.id; CFG.scn[id] = { ...(CFG.scn[id] || {}), bag: b.dataset.b };
    persist().then(() => { g.sc = SCN.find(s => s.id === id) || g.sc; clearInterval(g.tick); play(g) });
  };
  for (const b of el.querySelectorAll("#packPick .edt2")) b.onclick = () => openBag(b.dataset.b, () => { clearInterval(g.tick); play(g) });
  el.querySelector("#addBag")?.addEventListener("click", () => openBag(null, () => { clearInterval(g.tick); play(g) }));
  drawPack(g);
  g.tick = setInterval(() => tick(g), 500); tick(g);
  el.scrollIntoView({ block: "start" });
}
function openPack(g) {
  const p = BAG[g.bag], el = $("#v-" + g.mode);
  el.querySelector(`#ps-${g.mode} img`).src = bagSrc(p);
  el.querySelector(`#pn-${g.mode}`).textContent = `打開的${p.name}${p.pending && !p.img ? "（示意照片）" : ""}`;
  drawPack(g);
  toast(`已在工作車上打開「${p.name}」`);
}
function drawPack(g) {
  const M = g.mode, ps = $(`#ps-${M}`); if (!ps) return;
  const zones = BAG[g.bag]?.zones || [];
  for (const x of ps.querySelectorAll(".pz,.pi")) x.remove();
  for (const z of zones) { const d = document.createElement("div"); d.className = "pz"; d.style.cssText = `left:${z.box[0]}%;top:${z.box[1]}%;width:${z.box[2]}%;height:${z.box[3]}%`; d.innerHTML = `<span>${esc(z.name)}</span>`; ps.append(d) }
  g.placed.forEach((pl, i) => {
    if (pl.dest === "cart") return;
    const it = ITEM[pl.id], b = document.createElement("button"); b.type = "button"; b.className = "pi"; b.dataset.i = i;
    b.style.cssText = `left:${pl.x}%;top:${pl.y}%`; b.title = `${it.name}（${D[pl.dest]}）`;
    b.innerHTML = `${mini(it)}<small>${esc(it.name)}</small>`; ps.append(b);
  });
  ps.classList.toggle("holding", !!g.hand);
  const cart = $(`#cart-${M} .chips`);
  const cs = g.placed.map((pl, i) => [pl, i]).filter(([pl]) => pl.dest === "cart");
  cart.innerHTML = cs.map(([pl, i]) => `<button type="button" class="chip" data-i="${i}">${mini(ITEM[pl.id])}${esc(ITEM[pl.id].name)}</button>`).join("") || `<span class="note" style="color:inherit;opacity:.8">${g.hand ? "點這裡把手上的用物放到工作車" : "非無菌或由醫師自取的用物放這裡"}</span>`;
  for (const c of cart.querySelectorAll(".chip")) { c.style.cssText = "cursor:pointer"; c.querySelector(".crop,.ico").style.cssText += ";width:32px;height:32px"; c.onclick = () => pickBack(g, +c.dataset.i) }
  const h = $(`#hand-${M}`), it = g.hand && ITEM[g.hand];
  h.innerHTML = (it ? `<div class="now">${mini(it)}<div style="flex:1"><b>無菌放入：${esc(it.name)}</b><div class="note">請點包布上的位置（小杯子、彎盆或包內）放下</div></div></div>
      <div style="display:flex;gap:8px"><button type="button" class="putBack" style="flex:1">放回清單</button></div>` : "") +
    `<div class="basket"><b>用物清單（${g.basket.length}）</b>${g.basket.length ? g.basket.map((id, i) => `<div class="brow2" data-i="${i}">${mini(ITEM[id])}<span>${esc(ITEM[id].name)}</span><button type="button" data-how="cart">放工作車</button><button type="button" class="pri" data-how="sterile">無菌放入</button><button type="button" data-how="shelf" aria-label="放回架上" title="放回架上">✕</button></div>`).join("") : `<p class="note">清單是空的。到備物區把需要的用物加入清單。</p>`}</div>` +
    `<button class="sec big goPick" type="button" ${!g.bag ? "disabled" : ""}>前往備物區拿用物</button>`;
  if (it) { const c = h.querySelector(".now .crop,.now .ico"); c.style.cssText += ";width:56px;height:56px"; h.querySelector(".putBack").onclick = () => { g.basket.push(g.hand); g.hand = null; drawPack(g) } }
  for (const r of h.querySelectorAll(".brow2")) { r.querySelector(".crop,.ico").style.cssText += ";width:36px;height:36px"; for (const b of r.querySelectorAll("[data-how]")) b.onclick = () => fromBasket(g, +r.dataset.i, b.dataset.how) }
  for (const c of ps.querySelectorAll(".pi .crop,.pi .ico")) c.style.cssText += ";width:44px;height:44px";
  h.querySelector(".goPick").onclick = () => openPicker(g);
}
function packClick(g, e) {
  const pi = e.target.closest(".pi");
  if (pi && !g.hand) return pickBack(g, +pi.dataset.i);
  if (!g.hand) { toast(g.basket.length ? "請先在用物清單按「無菌放入」" : "請先到備物區拿用物"); return }
  const r = e.currentTarget.querySelector("img").getBoundingClientRect();
  const x = r1((e.clientX - r.left) / r.width * 100), y = r1((e.clientY - r.top) / r.height * 100);
  const z = (BAG[g.bag]?.zones || []).find(z => x >= z.box[0] && x <= z.box[0] + z.box[2] && y >= z.box[1] && y <= z.box[1] + z.box[3]);
  put(g, z ? z.id : "sterile", x, y);
}
function put(g, dest, x = 50, y = 50) {
  const id = g.hand; if (!id) return;
  g.placed.push({ id, dest, x, y }); g.hand = null; drawPack(g);
  toast(`${ITEM[id].name} → ${D[dest]}`, 1400);
}
function pickBack(g, i) {
  const [pl] = g.placed.splice(i, 1); g.basket.push(pl.id); drawPack(g); toast(`已拿回用物清單：${ITEM[pl.id].name}`, 1600);
}
function fromBasket(g, i, how) {
  const [id] = g.basket.splice(i, 1);
  if (how === "cart") { g.placed.push({ id, dest: "cart", x: 50, y: 50 }); toast(`${ITEM[id].name} → 工作車`, 1400) }
  else if (how === "shelf") toast(`已把 ${ITEM[id].name} 放回架上`, 1400);
  else { if (g.hand) g.basket.push(g.hand); g.hand = id; toast(`請點包布上的位置放下 ${ITEM[id].name}`, 2600); $(`#ps-${g.mode}`).scrollIntoView({ block: "nearest", behavior: "smooth" }) }
  drawPack(g);
}
function openPicker(g) {
  PICK = g; mapB.m.setHide(true, true); mapB.m.stack = ["@"]; mapB.m.draw();
  $("#pickTm").className = `timer tm-${g.mode}`; tick(g); pickCount(g);
  openM("#mPick");
}
function take(id) {
  const g = PICK; if (!g) return;
  g.basket.push(id); pickCount(g); drawPack(g);
  toast(`已加入用物清單：${ITEM[id].name}（共 ${g.basket.length} 項）`, 2200);
}
function pickCount(g) {
  const n = g.basket.length + (g.hand ? 1 : 0);
  $("#pickCnt").textContent = n ? `用物清單 ${n} 項` : "用物清單是空的";
  $("#pickBack").textContent = n ? `回到包布放置（${n}）` : "回到包布";
}
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function tick(g) {
  const t = (Date.now() - g.start) / 1000, els = document.querySelectorAll(`.tm-${g.mode}`);
  if (g.step !== "play") return;
  if (g.mode === "challenge") {
    const left = Math.max(0, g.limit - t);
    for (const e of els) { e.textContent = "剩 " + fmt(left); e.classList.toggle("low", left <= 30) }
    if (!g.extraOn && g.sc.extra && g.bag && (t >= (g.sc.extra.atSec ?? g.sc.extra.at * g.limit) || g.placed.length >= (g.sc.extra.atCount ?? 5))) extra(g);
    if (left <= 0) { toast("時間到！"); closeM("#mPick"); closeM("#mInfo"); finish(g) }
  } else for (const e of els) e.textContent = fmt(t);
}
function extra(g) {
  g.extraOn = true;
  $(`#docT-${g.mode}`).innerHTML = `<b>醫師追加！</b><div>${esc(g.sc.extra.say.replace(/^醫師：/, ""))}</div>`;
  $(`#doc-${g.mode}`).classList.add("on"); toast("醫師追加：" + g.sc.extra.say.replace(/^醫師：/, ""), 5000);
}
function hint(g) {
  const by = {}; for (const n of g.sc.required) by[n.dest] = (by[n.dest] || 0) + 1;
  if (!g.bag) return toast(`提示：這個處置要打開「${BAG[bagOf(g.sc)]?.name || ""}」`, 5000);
  toast(`提示：共需 ${g.sc.required.length} 種用物｜` + Object.entries(by).map(([d, n]) => `${D[d]} ${n} 種`).join("、") + (g.sc.order ? `｜醫囑縫線 ${g.sc.order}` : ""), 6000);
}

/* ---------- 計分 ---------- */
function needs(g) {
  const list = g.sc.required.map(n => ({ ...n, count: 1 }));
  if (g.extraOn && g.sc.extra) for (const n of g.sc.extra.items) {
    const prev = list.filter(x => x.id === n.id).length;
    list.push({ ...n, extra: true, count: n.extraCount ? prev + 1 : 1 });
  }
  return list;
}
function evaluate(g) {
  /* 只算完成率：正確答案每一樣算 1 樣，放對位置（或用可接受替代品放對位置）才算完成；其他用物一律不計分，只列出提醒 */
  const rows = [], C = {}; let done = 0, pen = 0, em = 0;
  for (const pl of g.placed) { const c = C[pl.id] ||= {}; c[pl.dest] = (c[pl.dest] || 0) + 1 }
  const left = JSON.parse(JSON.stringify(C));
  const tot = (o, id) => Object.values(o[id] || {}).reduce((a, b) => a + b, 0);
  const take1 = (id, pref) => { const p = left[id]; if (!p) return; const z = p[pref] > 0 ? pref : Object.keys(p).find(k => p[k] > 0); p[z]--; if (!tot(left, id)) delete left[id] };
  const has = (id, z) => (C[id]?.[z] || 0) > 0;
  const list = needs(g);
  const right = bagOf(g.sc), tries = g.bagTries || [], packOk = g.bag === right && !tries.length;
  rows.push(packOk ? { k: "ok", t: `包布：${BAG[g.bag].name}` } : g.bag === right ? { k: "warn", t: `包布：先選錯 ${tries.length} 次才選對「${BAG[right]?.name}」`, d: "選錯：" + tries.map(x => BAG[x]?.name || x).join("、"), wrong: "包布：" + tries.map(x => BAG[x]?.name || x).join("、") } : { k: "bad", t: `包布未選`, d: `應選「${BAG[right]?.name || right}」`, wrong: "包布：未選" });
  if (!packOk) pen++;
  for (const n of list) {
    const it = ITEM[n.id], tag = n.extra ? "（醫師追加）" : "";
    if (n.count > 1) {
      if (tot(C, n.id) >= n.count) { take1(n.id, n.dest); done++; if (n.extra) em++; rows.push({ k: "ok", t: `${it.name} ×${n.count}${tag}` }) }
      else rows.push({ k: "bad", t: `漏拿：${it.name} 需 ${n.count} 份${tag}`, d: `目前只有 ${tot(C, n.id)} 份`, miss: it.name });
      continue;
    }
    if (left[n.id]) {
      const ok = has(n.id, n.dest); take1(n.id, n.dest);
      if (ok) { done++; if (n.extra) em++; rows.push({ k: "ok", t: `${it.name}${tag}`, d: `放在${D[n.dest]}` }) }
      else rows.push({ k: "bad", t: `${it.name}${tag}：放錯位置`, d: `應放${D[n.dest]}`, wrong: it.name + "(位置)" });
      continue;
    }
    const alt = (n.alts || []).find(x => left[x.id]);
    if (alt) {
      const ai = ITEM[alt.id], ok = has(alt.id, n.dest); take1(alt.id, n.dest);
      if (ok) { done++; if (n.extra) em++; rows.push({ k: "warn", t: `${ai.name}${tag}：可接受，更好的選擇是 ${it.name}`, d: alt.note || "", better: it.name }) }
      else rows.push({ k: "bad", t: `${ai.name}${tag}：放錯位置`, d: `可接受替代 ${it.name}，但應放${D[n.dest]}`, wrong: ai.name + "(位置)" });
      continue;
    }
    rows.push({ k: "bad", t: `漏拿：${it.name}${tag}`, d: n.note || `應放${D[n.dest]}`, miss: it.name });
  }
  for (const id of Object.keys(left)) {
    const it = ITEM[id], n = tot(left, id), why = g.sc.avoid?.[id];
    const d = why || (it.cat === "縫線" && g.sc.order ? `醫囑縫線為 ${g.sc.order}` : list.some(x => x.id === id) ? `多準備了 ${n} 份` : "本情境不需要");
    rows.push({ k: "neu", t: `${it.name}${n > 1 ? ` ×${n}` : ""}`, d, wrong: why ? it.name : undefined });
  }
  for (const pl of new Set(g.placed.map(p => p.id + "|" + p.dest))) {
    const [id, dest] = pl.split("|"), it = ITEM[id];
    const dirty = dest === "sterile" ? !it.sterile : (dest === "cup" || dest === "basin") ? !it.sterile && !it.pour : false;
    if (dirty) { pen++; rows.push({ k: "bad", t: `污染無菌區：${it.name} 放入${D[dest]}`, d: "外部非無菌，放入會污染無菌區，應放工作車", wrong: it.name + "(污染)" }) }
  }
  pen += rows.filter(r => r.k === "bad" && !r.miss && !String(r.t).startsWith("包布") && !String(r.t).startsWith("污染")).length;
  const completion = list.length ? Math.round(done / list.length * 100) : 0;
  const secs = Math.round((Date.now() - g.start) / 1000);
  const extraMet = !!g.extraOn && em === list.filter(n => n.extra).length;
  const bonus = g.mode === "challenge" && completion >= 80 ? Math.floor(Math.max(0, g.limit - secs) / 10) : 0;
  return { extraMet, rows, list, done, total: list.length, pen, completion, secs, packOk, bonus };
}

function finish(g) {
  if (g.step !== "play") return;
  const left = g.basket.length + (g.hand ? 1 : 0);
  if (left && !(g.sure > Date.now())) { g.sure = Date.now() + 6000; toast(`用物清單還有 ${left} 項沒有放置，不會計分。確定完成請再按一次「確認完成」`, 5000); return } g.step = "done"; clearInterval(g.tick);
  if (!g.bag) g.bag = "";
  const r = evaluate(g);
  const rec = { ts: Date.now(), name: player.name, staffId: player.id, mode: g.mode === "practice" ? "練習" : "挑戰", scenarioId: g.sc.id, scenario: g.sc.title, project: g.sc.pack, projectName: PACK[g.sc.pack] ? projOf(PACK[g.sc.pack]).name : "", pack: BAG[g.bag]?.name || "未選", packOk: r.packOk, score: r.done, max: r.total, bonus: r.bonus, completion: r.completion, secs: r.secs, extra: !!g.extraOn, extraMet: r.extraMet, pen: r.pen, missing: r.rows.filter(x => x.miss).map(x => x.miss), wrong: r.rows.filter(x => x.wrong).map(x => x.wrong) };
  const grp = k => r.rows.filter(x => x.k === k);
  const li = x => `<li><span class="k-${x.k}">${x.k === "ok" ? "✓" : x.k === "warn" ? "△" : x.k === "neu" ? "–" : "✗"}</span><span>${esc(x.t)}${x.d ? `<small>${esc(x.d)}</small>` : ""}</span><span></span></li>`;
  const key = r.list.map(n => `<li><span class="k-ok">•</span><span>${esc(ITEM[n.id].name)}${n.count > 1 ? ` ×${n.count}` : ""}${n.extra ? "（醫師追加）" : ""}<small>${n.alts?.length ? "可接受替代：" + esc(n.alts.map(a => ITEM[a.id]?.name + (a.note ? `（${a.note}）` : "")).join("、")) : ""}</small></span><span class="tag${n.dest === "cart" ? " cart" : ""}">${D[n.dest]}</span></li>`).join("");
  $("#resBox").innerHTML = `<h2 id="resT" tabindex="-1">${esc(g.sc.title)}・結果</h2><p class="note">${esc(player.name)}（${esc(player.id)}）・${rec.mode}模式</p>
    <div class="score"><div><small>完成率</small><b>${r.completion}%</b><div class="meter"><i style="width:${r.completion}%"></i></div></div>
      <div><small>完成用物</small><b>${r.done} / ${r.total}</b><small>樣</small></div>
      <div><small>包布</small><b class="${r.packOk ? "k-ok" : "k-bad"}">${r.packOk ? "一次選對" : g.bag ? `選錯 ${(g.bagTries || []).length} 次` : "未選"}</b></div>
      <div><small>用時</small><b>${fmt(r.secs)}</b>${g.mode === "challenge" ? `<small>${r.bonus ? `剩餘時間加分 +${r.bonus}` : r.completion >= 80 ? "沒有剩餘時間" : "完成率 80% 以上才有時間加分"}</small>` : ""}</div></div>
    <div class="save" id="saveSt">儲存成績中…</div>
    <div id="newAch"></div>
    ${grp("bad").length ? `<h3>需要修正</h3><ul class="rl">${grp("bad").map(li).join("")}</ul>` : ""}
    ${grp("warn").length ? `<h3>可以更好</h3><ul class="rl">${grp("warn").map(li).join("")}</ul>` : ""}
    <h3>做對了</h3><ul class="rl">${grp("ok").map(li).join("") || "<li><span></span><span>—</span><span></span></li>"}</ul>
    ${grp("neu").length ? `<h3>其他用物（不計分）</h3><ul class="rl">${grp("neu").map(li).join("")}</ul>` : ""}
    <details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">查看標準答案</summary><ul class="rl">${key}</ul></details>
    <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:end;margin-top:12px"><button type="button" id="rCopy">複製成績</button><button type="button" id="rMenu">回到選單</button><button class="pri" type="button" id="rAgain">再玩一次</button></div>`;
  openM("#mRes"); $("#resBox").scrollTop = 0; $("#resT").focus();
  $("#rAgain").onclick = () => { closeM("#mRes"); g.step = "play"; play(g) };
  $("#rMenu").onclick = () => { closeM("#mRes"); setup(g.mode) };
  $("#rCopy").onclick = async () => { try { await navigator.clipboard.writeText(`${rec.name}\t${rec.staffId}\t${rec.mode}\t${rec.scenario}\t完成 ${rec.score}/${rec.max} 樣\t完成率${rec.completion}%\t${fmt(rec.secs)}\t漏:${rec.missing.join("、")}\t錯:${rec.wrong.join("、")}`); toast("已複製") } catch { toast("無法複製，請截圖") } };
  const fresh = checkAch(rec);
  if (fresh.length) {
    $("#newAch").innerHTML = `<div class="newach"><b>獲得新稱號！</b><div class="achs">${fresh.map(a => achCard(a, true)).join("")}</div></div>`;
    toast("獲得新稱號：" + fresh.map(a => a.name).join("、"), 5000);
  }
  saveRec(rec).then(t => $("#saveSt").textContent = t);
}
/* ---------- 成就 ---------- */
const myRecs = (extra) => { const R = LS.get("er-records", []).filter(r => player && String(r.staffId).toUpperCase() === player.id); if (extra) R.push(extra); return R.sort((a, b) => a.ts - b.ts) };
function unlocked(R) { const out = []; for (const a of ACHIEVEMENTS) { try { if (a.test(R, SCN)) out.push(a) } catch { } } return out }
function checkAch(rec) {
  const k = "er-ach-" + player.id, got = LS.get(k, {}), fresh = [];
  for (const a of unlocked(myRecs(rec))) if (!got[a.id]) { got[a.id] = rec.ts; fresh.push(a) }
  LS.set(k, got); return fresh;
}
/* 每個稱號各自的獎牌：等級決定外框與緞帶，圖案代表稱號 */
const TIER = { b: ["#d08a4a", "#8a5222"], s: ["#c9d1da", "#7d8894"], g: ["#f2c23c", "#b37a08"], k: ["#f2c23c", "#b0181b"] };
const MEDALS = {
  first: { t: "b", c: "#3aa757", r: ["#3aa757", "#1e6e36"], i: '<path d="M12 21v-8"/><path d="M12 13C12 9 9 7 5 7c0 4 3 6 7 6z" fill="#fff"/><path d="M12 11c0-4 3-6 7-6 0 4-3 6-7 6z" fill="#fff"/>' },
  diligent: { t: "b", c: "#3b7dd8", r: ["#3b7dd8", "#1f4f94"], i: '<path d="M3 6c3-1 6-1 9 1 3-2 6-2 9-1v12c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 7v12"/>' },
  sew: { t: "s", c: "#14a3a3", r: ["#14a3a3", "#0b6464"], i: '<path d="M5 19L18 6"/><circle cx="18.5" cy="5.5" r="1.8"/><path d="M4 21c2-4 5-1 7-4s5-2 8-6" stroke-dasharray="2 2"/>' },
  gold: { t: "g", c: "#c9861a", r: ["#e0a422", "#8a5a10"], i: '<circle cx="7" cy="18" r="2.6"/><circle cx="17" cy="18" r="2.6"/><path d="M8.6 16L15 3.5M15.4 16L9 3.5"/>' },
  sterile: { t: "s", c: "#2a8fd6", r: ["#2a8fd6", "#175a8a"], i: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8 12l3 3 5-6"/>' },
  fast: { t: "g", c: "#e0352b", r: ["#e0352b", "#8f1d17"], i: '<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="#fff"/>' },
  ears: { t: "s", c: "#7a4bd1", r: ["#7a4bd1", "#4a2a8a"], i: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="3.5"/><path d="M11 13L20 4M16 4h4v4"/>' },
  eye: { t: "s", c: "#0e5a5c", r: ["#0e5a5c", "#08393a"], i: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="#fff"/>' },
  comeback: { t: "b", c: "#e07a1f", r: ["#e07a1f", "#94480c"], i: '<path d="M3 18l6-6 4 4 8-8"/><path d="M15 8h6v6"/>' },
  veteran: { t: "g", c: "#b83a2a", r: ["#b83a2a", "#6e1f15"], i: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 3-3 4-3 4s0-3-2-6c-1 4-5 6-5 11 0 4 3 7 7 7z"/>' },
  king: { t: "k", c: "#b0181b", r: ["#b0181b", "#f2c23c"], i: '<path d="M3 19h18"/><path d="M4 16L3 7l5 4 4-7 4 7 5-4-1 9z" fill="#fff"/>' }
};
const MEDAL = (on, id) => {
  const m = MEDALS[id] || MEDALS.first, [rim, rimD] = on ? TIER[m.t] : ["#d6d6d6", "#a8a8a8"], [r1c, r2c] = on ? m.r : ["#bdbdbd", "#9a9a9a"], face = on ? m.c : "#c4c4c4";
  const star = m.t === "k" && on ? '<path d="M32 15l1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.4 3.5-.5z" fill="#f2c23c"/>' : "";
  return `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M17 2h12l-5 22h-12z" fill="${r1c}"/><path d="M35 2h12l5 22h-12z" fill="${r2c}"/>${star}<circle cx="32" cy="45" r="25" fill="${rim}" stroke="${rimD}" stroke-width="3"/><circle cx="32" cy="45" r="19" fill="${face}"/><g transform="translate(20 33)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="${on ? 1 : .8}">${m.i}</g></svg>`;
};
function achCard(a, on, ts, worn) {
  return `<button type="button" class="ach${on ? " on" : ""}${worn ? " worn" : ""}" data-a="${a.id}" ${on ? "" : "disabled"}>${MEDAL(on, a.id)}<b>${esc(a.name)}</b><small>${esc(a.desc)}</small>${ts ? `<small class="when">${new Date(ts).toLocaleDateString()} 獲得${worn ? "・配戴中" : ""}</small>` : ""}</button>`;
}
function achPanel() {
  const k = "er-ach-" + player.id, got = LS.get(k, {});
  const mr = myRecs();
  for (const a of unlocked(mr)) got[a.id] ||= mr[mr.length - 1]?.ts || Date.now();
  LS.set(k, got);
  const wear = LS.get("er-wear-" + player.id, "");
  const n = ACHIEVEMENTS.filter(a => got[a.id]).length;
  return `<div class="panel" style="margin-bottom:16px" id="achP"><div class="bar"><h3 style="margin:0">我的徽章 ${n} / ${ACHIEVEMENTS.length}</h3><small class="note">點已獲得的稱號，可配戴在名字旁邊</small></div>
    <div class="meter big"><i style="width:${n / ACHIEVEMENTS.length * 100}%"></i></div><div class="achs">${ACHIEVEMENTS.map(a => achCard(a, !!got[a.id], got[a.id], wear === a.id)).join("")}</div>
    ${EXT && CONFIG.sheetUrl ? "" : `<p class="note">稱號紀錄存在這台裝置；換裝置作答會重新累積。</p>`}</div>`;
}
function bindAch() {
  const wear = LS.get("er-wear-" + player.id, "");
  for (const b of document.querySelectorAll("#achP .ach.on")) b.onclick = () => { LS.set("er-wear-" + player.id, wear === b.dataset.a ? "" : b.dataset.a); drawWho(); drawHonor() };
}

/* ---------- 榮譽榜：我的徽章＋各項目挑戰模式排行榜 ---------- */
const projOfRec = r => r.project || SCN.find(s => s.id === r.scenarioId)?.pack || SCENARIOS.find(s => s.id === r.scenarioId)?.pack || "";
function boardFrom(recs) {
  const best = {};
  for (const r of recs) {
    const p = projOfRec(r);
    if (!p || r.mode !== "挑戰" || r.completion < 100 || !r.packOk || !(r.secs >= 0)) continue;
    const id = String(r.staffId).toUpperCase(), b = (best[p] ||= {});
    if (!b[id] || r.secs < b[id].secs || (r.secs === b[id].secs && r.ts < b[id].ts)) b[id] = { nick: r.name, secs: r.secs, ts: r.ts, scenario: r.scenario, me: player && id === player.id };
  }
  const out = {}; for (const [p, m] of Object.entries(best)) out[p] = Object.values(m).sort((x, y) => x.secs - y.secs || x.ts - y.ts).slice(0, 3);
  return out;
}
async function loadBoard() {
  if (CONFIG.sheetUrl && EXT) {
    try { const r = await (await fetch(`${CONFIG.sheetUrl}?type=board&t=${Date.now()}`)).json(); if (r?.v >= 2) { for (const l of Object.values(r.board || {})) for (const x of l) x.me = player && x.nick === player.name; return { board: r.board || {}, src: "全院" } } } catch { }
  }
  if (DB) { try { const sn = await DB.collection("attempts").get(); return { board: boardFrom(sn.docs.flatMap(d => d.data().list || [])), src: "全院" } } catch { } }
  return { board: boardFrom(LS.get("er-records", [])), src: "這台裝置" };
}
async function drawHonor() {
  const body = $("#honorBody");
  body.innerHTML = `<p class="note">載入中…</p>`;
  await Promise.race([ready, new Promise(r => setTimeout(r, 5000))]);
  if (player) await Promise.race([syncMine(), new Promise(r => setTimeout(r, 5000))]);
  const { board, src } = await loadBoard();
  if (view !== "honor") return;
  /* 示範：網址加 ?demo 時，在傷口縫合榜放一筆「快手GM」（只顯示在這個畫面，不會存進成績） */
  if (new URLSearchParams(location.search).has("demo")) board.suture = [{ nick: "快手GM", secs: 58, ts: Date.now(), scenario: "小腿撕裂傷縫合", demo: true }, { nick: "縫合小天使", secs: 72, ts: Date.now() - 864e5, scenario: "手指切割傷", demo: true }, { nick: "急診新星", secs: 95, ts: Date.now() - 2 * 864e5, scenario: "兒童額頭撕裂傷", demo: true }];
  const medal = ["🥇", "🥈", "🥉"], dd = t => { const x = new Date(t); return `${x.getFullYear()}/${x.getMonth() + 1}/${x.getDate()}` };
  const boards = PK.map(p => {
    const l = board[p.id] || [];
    return `<div class="panel board"><h3>${esc(projOf(p).name)}</h3>${l.length ? `<ol>${l.map((x, i) => `<li class="${x.me ? "me" : ""}"><span class="rk" aria-label="第 ${i + 1} 名">${medal[i]}</span><span><b>${esc(x.nick || "（未命名）")}</b>${x.demo ? ` <span class="tag cart">示範</span>` : ""}<small>${esc(x.scenario || "")}・${dd(x.ts)}</small></span><span class="tm">${fmt(x.secs)}</span></li>`).join("")}</ol>` : `<p class="empty">還沒有人上榜，快去挑戰！</p>`}</div>`;
  }).join("");

  body.innerHTML = `<div class="bar" style="margin-bottom:8px"><h3 style="margin:0">挑戰模式排行榜</h3><small class="note">資料來源：${src}</small></div><div class="boards">${boards}</div>
    ${player ? achPanel() : `<div class="panel"><p>登入後可以看到自己的徽章。</p></div>`}`;
  if (player) bindAch();
}
{
  $("#hNick").addEventListener("click", async () => {
    const n = (prompt("新的暱稱（最多 12 個字）", player.name) || "").trim().slice(0, 12);
    if (!n || n === player.name) return;
    if (ACCT_REMOTE) { try { await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "nick", id: player.id, h: player.h, nick: n }) }) } catch { return toast("修改失敗，請再試一次") } }
    else { const all = LS.get("er-accts", {}); if (all[player.id]) { all[player.id].nick = n; LS.set("er-accts", all) } }
    player.name = n; LS.set("er-player", player); drawWho(); if (view === "stats") drawStats(); if (view === "honor") drawHonor(); toast("暱稱已更新");
  });
}

/* ---------- 儲存 ---------- */
let DB = null, UID = null;
const MAPS = [];
const ready = (async () => {
  try {
    if (!window.claude?.use) {
      if (CONFIG.sheetUrl) {
        const c = await loadSheetCfg(), pre = window.PRESET_CFG;
        if (c && !(pre?.updated > (c.updated || 0))) { CFG = c; applyCfg() }
        else if (c && CAN_EDIT && LS.get("er-admin-key", "")) {
          // 網站內建的設定比試算表新（例如從 Claude 預覽合併過來），管理者開啟時自動寫回試算表
          fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "config", key: LS.get("er-admin-key", ""), cfg: CFG }) }).then(() => toast("已把最新設定同步到 Google 試算表")).catch(() => { });
        }
        fetch(CONFIG.sheetUrl + "?type=imgs&t=" + Date.now()).then(r => r.json()).then(o => { if (o && typeof o === "object") { Object.assign(IMGS, o); redrawMaps() } }).catch(() => { });
      }
      else { const c = CAN_EDIT && LS.get("er-cfg", null); if (c) { CFG = c; applyCfg() } }
      for (const m of MAPS) m.draw();
      return;
    }
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (user) CAN_EDIT = !!(await user.canEdit?.()) || !!(await user.isOwner?.());
    if (db) {
      DB = db;
      db.collection("imgs").get().then(sn => { for (const d of sn.docs) IMGS[d.id] = d.data().data; redrawMaps() }).catch(() => { });
      try { const s = await db.doc("config/map").get(); if (s.exists) { CFG = JSON.parse(JSON.stringify(s.data())); CFG.items ||= {}; CFG.hotspots ||= {}; applyCfg() } } catch { }
      if (user) UID = await user.id();
    }
  } catch { DB = null }
  for (const m of MAPS) m.draw();
})();
/* 從試算表抓回本人的紀錄（換裝置也能看到自己的成績與稱號）*/
let syncP = null;
function syncMine(force) {
  if (!(CONFIG.sheetUrl && EXT && player)) return Promise.resolve();
  if (syncP && !force) return syncP;
  const who = player;
  return syncP = fetch(`${CONFIG.sheetUrl}?type=mine&id=${encodeURIComponent(who.id)}&name=${encodeURIComponent(who.name)}&h=${who.h || ""}&t=${Date.now()}`).then(r => r.json()).then(list => {
    if (!Array.isArray(list) || player !== who) return;
    const local = LS.get("er-records", []), k = r => r.staffId + "|" + Math.floor(r.ts / 1000) + "|" + r.scenario;
    const have = new Set(local.map(k));
    for (const r of list) {
      if (!r.ts || have.has(k(r))) continue;
      if (!r.scenarioId) r.scenarioId = SCENARIOS.find(s => s.title === r.scenario || SCN.find(x => x.id === s.id)?.title === r.scenario)?.id || "";
      local.push(r); have.add(k(r));
    }
    local.sort((x, y) => x.ts - y.ts); LS.set("er-records", local.slice(-600));
  }).catch(() => { });
}
async function saveRec(rec) {
  const local = LS.get("er-records", []); local.push(rec); LS.set("er-records", local.slice(-600));
  const msgs = [];
  if (CONFIG.sheetUrl && EXT) {
    try { await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec) }); msgs.push("已送出到 Google 試算表") } catch { msgs.push("Google 試算表送出失敗") }
  }
  await Promise.race([ready, new Promise(r => setTimeout(r, 4000))]);
  if (DB && UID) {
    try {
      const ref = DB.doc("attempts/" + UID), snap = await ref.get();
      const list = snap.exists ? [...(snap.data().list || [])] : [];
      list.push(rec);
      await ref.set({ list: list.slice(-400), updated: Date.now() });
      msgs.push("✓ 成績已上傳到教育組後台");
    } catch (e) { msgs.push("後台上傳失敗（" + (e?.message || "無權限") + "），成績已存在本機") }
  } else if (!(CONFIG.sheetUrl && EXT)) msgs.push("目前未連線後台（未登入 Claude），成績只存在這台裝置；請按「複製成績」或截圖交給教育組。");
  return msgs.join("；");
}

/* ---------- 成績統計 ---------- */
let statQ = "";
async function drawStats() {
  const lead = $("#statLead"), body = $("#statBody");
  lead.textContent = "載入中…";
  await Promise.race([ready, new Promise(r => setTimeout(r, 6000))]);
  await Promise.race([syncMine(), new Promise(r => setTimeout(r, 6000))]);
  let recs = null, src = "";
  if (DB) {
    try { const snap = await DB.collection("attempts").get(); recs = snap.docs.flatMap(d => d.data().list || []); src = "全體學員（後台資料）" } catch { recs = null }
  }
  const admin0 = CAN_EDIT && !PREVIEW;
  if (!recs && admin0 && EXT && CONFIG.sheetUrl) {
    const key = await adminKey();
    if (key) try {
      const r = await (await fetch(`${CONFIG.sheetUrl}?type=all&key=${encodeURIComponent(key)}&t=${Date.now()}`)).json();
      if (Array.isArray(r)) {
        recs = r.map(x => (x.scenarioId || (x.scenarioId = SCENARIOS.find(s => s.title === x.scenario || SCN.find(y => y.id === s.id)?.title === x.scenario)?.id || ""), x));
        src = "全體學員（Google 試算表）";
      } else if (r?.denied) { LS.set("er-admin-key", ""); toast("管理密碼錯誤，只顯示本裝置紀錄", 4000) }
      else toast("試算表尚未更新到新版 Apps Script，只顯示本裝置紀錄", 5000);
    } catch { }
  }
  if (!recs) { recs = LS.get("er-records", []); src = DB ? "僅本裝置紀錄（全體成績只有管理者可檢視）" : CONFIG.sheetUrl && EXT ? "本人紀錄已與 Google 試算表同步（全體學員成績請看試算表）" : "僅本裝置紀錄（未連線後台）" }
  recs = recs.filter(r => r && r.ts).sort((a, b) => b.ts - a.ts);
  const admin = CAN_EDIT && !PREVIEW;
  if (!admin) {
    if (!player) { lead.textContent = "請先登入，才能查看自己的學習紀錄。"; body.innerHTML = `<div class="panel"><button class="pri" type="button" id="sWho">登入</button></div>`; $("#sWho").onclick = () => askWho(drawStats); return }
    recs = recs.filter(r => String(r.staffId).toUpperCase() === player.id); src = `${player.name}（${player.id}）的個人成績`;
  }
  lead.textContent = `資料來源：${src}・共 ${recs.length} 筆`;
  const ach = "";
  if (!recs.length) { body.innerHTML = `<div class="panel"><p>還沒有作答紀錄。完成一次練習或挑戰後，成績會出現在這裡。</p></div>`; return }
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  for (const r of recs) r.staffId = String(r.staffId || "").trim().toUpperCase();
  const people = {}; for (const r of recs) { const p = people[r.staffId] ||= { name: r.name, unit: r.unit, n: 0, best: 0, comp: [], last: 0 }; p.n++; p.best = Math.max(p.best, r.completion || 0); p.comp.push(r.completion); p.last = Math.max(p.last, r.ts) }
  const bySc = {}; for (const r of recs) (bySc[r.scenario] ||= []).push(r.completion);
  const freq = k => { const m = {}; for (const r of recs) for (const x of r[k] || []) m[x] = (m[x] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8) };
  const bars = (arr, unit, red, maxv) => arr.length ? `<div class="bars">${arr.map(([l, v]) => `<div class="brow"><span>${esc(l)}</span><span class="t"><i class="${red ? "r" : ""}" style="width:${v / (maxv || Math.max(...arr.map(a => a[1]))) * 100}%"></i></span><b>${v}${unit}</b></div>`).join("")}</div>` : `<p class="note">無資料</p>`;
  const d = t => { const x = new Date(t); return `${x.getMonth() + 1}/${x.getDate()} ${String(x.getHours()).padStart(2, "0")}:${String(x.getMinutes()).padStart(2, "0")}` };
  const shown = recs.filter(r => !statQ || (r.name + r.staffId + r.scenario + r.unit).toLowerCase().includes(statQ));
  const titles = id => unlocked(recs.filter(r => r.staffId === id).sort((a, b) => a.ts - b.ts));
  body.innerHTML = `
    ${ach}<div class="kpis">${admin ? `<div><small>學員人數</small><b>${Object.keys(people).length}</b></div>` : ""}<div><small>作答次數</small><b>${recs.length}</b></div>
      <div><small>平均完成率</small><b>${avg(recs.map(r => r.completion))}%</b></div></div>
    <div class="cols2">
      <div class="panel"><h3 style="margin-top:0">各情境平均完成率</h3>${bars(Object.entries(bySc).map(([k, v]) => [k, avg(v)]), "%", false, 100)}</div>
      <div class="panel"><h3 style="margin-top:0">最常漏拿</h3>${bars(freq("missing"), "次", true)}</div>
      <div class="panel"><h3 style="margin-top:0">最常拿錯／放錯</h3>${bars(freq("wrong"), "次", true)}</div>
    </div>
    <div class="panel" style="margin-bottom:16px" ${admin ? "" : "hidden"}><h3 style="margin-top:0">學員總覽</h3><div class="scroll"><table class="stack"><thead><tr><th>員編</th><th>暱稱</th><th>次數</th><th>最佳完成率</th><th>平均完成率</th><th>最近作答</th><th>稱號</th></tr></thead><tbody>
      ${Object.entries(people).map(([id, p]) => { const t = admin ? titles(id) : []; return `<tr><td>${esc(id)}</td><td>${esc(p.name)}</td><td>${p.n}</td><td>${p.best}%</td><td>${avg(p.comp)}%</td><td>${d(p.last)}</td><td>${t.length}／${ACHIEVEMENTS.length}<div class="mini-ach">${t.map(x => `<span title="${esc(x.name)}">${MEDAL(true, x.id)}</span>`).join("")}</div></td></tr>` }).join("")}</tbody></table></div></div>
    <div class="panel"><div class="bar"><h3 style="margin:0">作答明細</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="search" id="sQ" placeholder="搜尋員編、暱稱、情境" aria-label="搜尋作答明細" style="width:220px"><button type="button" id="sCsv">複製 CSV（可貼到 Excel）</button></div></div>
      <div class="scroll"><table class="stack"><thead><tr><th>時間</th><th>員編</th><th>暱稱</th><th>模式</th><th>情境</th><th>包布</th><th>完成率</th><th>用時</th><th>漏拿／錯誤</th></tr></thead><tbody>
      ${shown.slice(0, 300).map(r => `<tr><td>${d(r.ts)}</td><td>${esc(r.staffId)}</td><td>${esc(r.name)}</td><td>${esc(r.mode)}</td><td>${esc(r.scenario)}</td><td>${r.packOk ? "✓" : "✗ "}${esc(r.pack)}</td><td>${r.completion}%</td><td>${fmt(r.secs)}</td><td>${esc([...(r.missing || []), ...(r.wrong || [])].join("、"))}</td></tr>`).join("")}</tbody></table></div></div>`;
  const q = $("#sQ"); q.value = statQ; q.oninput = () => { statQ = q.value.trim().toLowerCase(); const pos = q.selectionStart; drawStats().then(() => { const n = $("#sQ"); n.focus(); n.setSelectionRange(pos, pos) }) };
  $("#sCsv").onclick = async () => {
    const head = ["時間", "員編", "暱稱", "模式", "情境", "包布", "包布正確", "完成樣數", "應備樣數", "完成率%", "秒數", "漏拿", "錯誤"];
    const cell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [head, ...shown.map(r => [new Date(r.ts).toLocaleString(), r.staffId, r.name, r.mode, r.scenario, r.pack, r.packOk ? "是" : "否", r.score, r.max, r.completion, r.secs, (r.missing || []).join("、"), (r.wrong || []).join("、")])].map(a => a.map(cell).join(",")).join("\n");
    try { await navigator.clipboard.writeText(csv); toast("已複製，可直接貼到 Excel") } catch { toast("無法複製") }
  };
}

/* ---------- 學員視角 ---------- */
function drawView() {
  const b = $("#viewBtn"); b.hidden = !CAN_EDIT;
  b.textContent = PREVIEW ? "回到管理者視角" : "學員視角";
  b.setAttribute("aria-pressed", PREVIEW);
  $("#pvBar").hidden = !PREVIEW;
  document.querySelector('nav button[data-v=stats]').textContent = $("#statH").textContent = CAN_EDIT && !PREVIEW ? "學習紀錄（全體學員）" : "學習紀錄";
  if (view === "stats") drawStats();
}
$("#viewBtn").onclick = () => { PREVIEW = !PREVIEW; for (const m of MAPS) m.edit = false; for (const m of MAPS) m.draw(); drawView();
  if (G.practice?.step === "setup") { const k = G.practice.pack; setup("practice"); if (k) $(`#pPacks .choice[data-k="${k}"]`)?.click() }
  toast(PREVIEW ? "目前為學員視角：看不到編輯功能" : "已回到管理者視角") };

/* ---------- 啟動 ---------- */
const mapA = { m: makeMap($("#mapA"), "browse") }, mapB = { m: makeMap($("#mapB"), "pick") };
/* 自動更新：瀏覽器可能沿用舊網頁約 10 分鐘，發現有新版就直接換成新版 */
(() => {
  const u = new URL(location.href);
  if (u.searchParams.has("_v")) { u.searchParams.delete("_v"); history.replaceState(null, "", u.pathname + u.search + u.hash) }
  if (!window.BUILD_V || location.protocol === "file:") return;
  const check = () => fetch("version.txt?t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(v => {
    v = v.trim(); if (!/^\d+$/.test(v) || +v <= +window.BUILD_V) return;
    if (sessionStorage.getItem("er-upd") === v) return; sessionStorage.setItem("er-upd", v);
    if (Object.values(G).some(x => x && x.step && !["setup", "done", "result"].includes(x.step))) return toast("網站有新版本，完成這局後重新整理即可更新", 6000);
    const n = new URL(location.href); n.searchParams.set("_v", v); location.replace(n.href);
  }).catch(() => { });
  check(); document.addEventListener("visibilitychange", () => { if (!document.hidden) check() });
})();
document.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  if (e.target.closest?.("input,textarea,select")) return;
  const open = [...document.querySelectorAll(".modal.on")].map(d => d.id);
  if (open.some(id => id !== "mPick")) return;
  const x = open.includes("mPick") ? mapB : (view === "map" ? mapA : null);
  if (!x || !x.m.stack.length || x.m.cur() === "@") return;
  x.m.step(e.key === "ArrowLeft" ? -1 : 1);
});
function redrawMaps() { for (const x of [mapA, mapB]) if (x.m.stack.length) x.m.draw() }
MAPS.push(mapA.m, mapB.m);
addEventListener("claude:export", e => e.detail?.setRows?.("#statBody table:last-of-type", LS.get("er-records", []).map(r => ({ 時間: new Date(r.ts).toLocaleString(), 員編: r.staffId, 姓名: r.name, 情境: r.scenario, 分數: r.score, 完成率: r.completion + "%" }))));
function start(d) {
  showGate(); drawWho(); drawView(); ready.then(drawView); for (const m of MAPS) m.draw();
  const h = location.hash.slice(1);
  show(h === "ach" ? "honor" : ["map", "practice", "challenge", "honor", "stats"].includes(h) ? h : d?.view || "map");
}
window.claude?.hot?.snapshot?.(() => ({ view }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (["map", "practice", "challenge", "honor", "stats"].includes(h) && h !== view) show(h) });
}
