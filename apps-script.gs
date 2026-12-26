/**
 * 急診備物快手 — Google 試算表後台（成績＋框選設定＋用物圖片）
 * 用法：
 * 1. 建立一個 Google 試算表 →「擴充功能」→「Apps Script」
 * 2. 把本檔全部貼上，並把下面 ADMIN_KEY 改成您自己的管理密碼，儲存
 * 3.「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *    執行身分：我；誰可以存取：所有人 → 部署，複製網址給 Claude
 * 之後若修改本程式：「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→ 部署（網址不變）
 */
const ADMIN_KEY = "請改成您的管理密碼";
const HEAD = ["時間", "員編", "暱稱", "模式", "情境", "包布", "包布正確", "分數", "滿分", "時間加分", "完成度%", "秒數", "醫師追加", "漏拿", "錯誤", "時間戳", "情境代碼", "扣分", "追加達成", "項目代碼", "項目"];
const API_VERSION = 2;

/* 帳號：A 員編、B 暱稱、C 密碼雜湊（不存明碼）、D 建立時間。學員忘記密碼時，刪掉該列即可重新建立 */
function accounts_() {
  const sh = sheet_("帳號");
  if (sh.getLastRow() === 0) sh.appendRow(["員編", "暱稱", "密碼雜湊", "建立時間"]);
  return sh;
}
function findAcct_(id) {
  const sh = accounts_(), n = sh.getLastRow();
  if (n < 2) return null;
  const rows = sh.getRange(2, 1, n - 1, 3).getValues();
  for (let i = 0; i < rows.length; i++) if (String(rows[i][0]).trim().toUpperCase() === id) return { row: i + 2, id, nick: String(rows[i][1]), h: String(rows[i][2]) };
  return null;
}
const unwrap_ = c => String(c).replace(/^~/, "");
const normId_ = v => String(v || "").trim().toUpperCase();

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function doPost(e) {
  const r = JSON.parse(e.postData.contents);
  if (r.type === "config") {
    if (r.key !== ADMIN_KEY) return ContentService.createTextOutput("denied");
    const sh = sheet_("框選設定"), text = JSON.stringify(r.cfg), parts = [];
    // 每格前面加「~」：避免內容以 + 或 = 開頭時被試算表當成公式（會變成 #ERROR!）
    for (let i = 0; i < text.length; i += 40000) parts.push(["~" + text.slice(i, i + 40000)]);
    sh.clear(); sh.getRange(1, 1, parts.length, 1).setValues(parts);
    return ContentService.createTextOutput("ok");
  }
  if (r.type === "img") {
    if (r.key !== ADMIN_KEY) return ContentService.createTextOutput("denied");
    // 每張圖片一列：A 欄 id，B 欄起每格最多 45000 字
    const sh = sheet_("圖片"), parts = [r.id];
    for (let i = 0; i < r.data.length; i += 45000) parts.push("~" + r.data.slice(i, i + 45000));
    sh.appendRow(parts);
    return ContentService.createTextOutput("ok");
  }
  if (r.type === "reg") {
    const id = normId_(r.id), nick = String(r.nick || "").trim().slice(0, 20), h = String(r.h || "");
    if (!id || !nick || h.length < 32) return ContentService.createTextOutput("bad");
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      if (findAcct_(id)) return ContentService.createTextOutput("exists");
      accounts_().appendRow([id, nick, h, new Date()]);
    } finally { lock.releaseLock() }
    return ContentService.createTextOutput("ok");
  }
  if (r.type === "nick") {
    const a = findAcct_(normId_(r.id)), nick = String(r.nick || "").trim().slice(0, 20);
    if (!a || a.h !== String(r.h || "") || !nick) return ContentService.createTextOutput("denied");
    accounts_().getRange(a.row, 2).setValue(nick);
    return ContentService.createTextOutput("ok");
  }
  const sh = sheet_("成績");
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  else if (sh.getLastColumn() < HEAD.length) sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
  sh.appendRow([
    new Date(r.ts), r.staffId, r.name, r.mode, r.scenario, r.pack,
    r.packOk ? "是" : "否", r.score, r.max, r.bonus, r.completion, r.secs,
    r.extra ? "有" : "無", (r.missing || []).join("、"), (r.wrong || []).join("、"),
    r.ts, r.scenarioId || "", r.pen || 0, r.extraMet ? "是" : "", r.project || "", r.projectName || ""
  ]);
  return ContentService.createTextOutput("ok");
}

function doGet(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (e.parameter.type === "config") {
    const sh = sheet_("框選設定"), n = sh.getLastRow();
    if (!n) return out(null);
    return out(JSON.parse(sh.getRange(1, 1, n, 1).getValues().map(r => unwrap_(r[0])).join("")));
  }
  if (e.parameter.type === "login") {
    // 登入：none＝還沒建立帳號；bad＝密碼錯誤；ok＝成功並回傳暱稱
    const a = findAcct_(normId_(e.parameter.id));
    if (!a) return out({ v: API_VERSION, none: true });
    if (a.h !== String(e.parameter.h || "")) return out({ v: API_VERSION, bad: true });
    return out({ v: API_VERSION, ok: true, nick: a.nick });
  }
  if (e.parameter.type === "board") {
    // 快手榜：挑戰模式、完成率 100%、包布一次選對；每個項目每人取最快一次，前三名
    const sh = sheet_("成績"), n = sh.getLastRow(), best = {};
    if (n < 2) return out({ v: API_VERSION, board: {} });
    const nick = {}, an = accounts_().getLastRow();
    if (an > 1) for (const a of accounts_().getRange(2, 1, an - 1, 2).getValues()) nick[normId_(a[0])] = String(a[1]);
    for (const r of sh.getRange(2, 1, n - 1, Math.max(sh.getLastColumn(), 21)).getValues()) {
      const proj = String(r[19] || ""), id = normId_(r[1]), secs = Number(r[11]);
      if (!proj || r[3] !== "挑戰" || Number(r[10]) < 100 || r[6] !== "是" || !(secs >= 0)) continue;
      if (!best[proj]) best[proj] = {};
      const b = best[proj], ts = Number(r[15]) || new Date(r[0]).getTime();
      if (!b[id] || secs < b[id].secs || (secs === b[id].secs && ts < b[id].ts)) b[id] = { nick: nick[id] || String(r[2]), secs, ts, scenario: String(r[4]) };
    }
    const board = {};
    for (const [p, m] of Object.entries(best)) board[p] = Object.values(m).sort((x, y) => x.secs - y.secs || x.ts - y.ts).slice(0, 3);
    return out({ v: API_VERSION, board });
  }
  if (e.parameter.type === "mine" || e.parameter.type === "all") {
    // mine：學員本人的紀錄（需員編＋密碼雜湊；舊版帳號用員編＋姓名）；all：全體紀錄（需管理密碼）
    const all = e.parameter.type === "all";
    if (all && e.parameter.key !== ADMIN_KEY) return out({ denied: true });
    const id = String(e.parameter.id || "").trim(), name = String(e.parameter.name || "").trim();
    let byId = false;
    if (!all && e.parameter.h) {
      const a = findAcct_(normId_(id));
      if (!a || a.h !== String(e.parameter.h)) return out([]);
      byId = true;
    }
    const sh = sheet_("成績"), n = sh.getLastRow();
    if ((!all && !id) || n < 2) return out([]);
    const rows = sh.getRange(2, 1, n - 1, Math.max(sh.getLastColumn(), 15)).getValues();
    const list = rows.filter(r => all || (byId ? normId_(r[1]) === normId_(id) : String(r[1]).trim() === id && String(r[2]).trim() === name)).map(r => ({
      ts: Number(r[15]) || new Date(r[0]).getTime(), staffId: String(r[1]), name: String(r[2]), mode: r[3], scenario: r[4], pack: r[5],
      packOk: r[6] === "是", score: Number(r[7]), max: Number(r[8]), bonus: Number(r[9]), completion: Number(r[10]), secs: Number(r[11]),
      extra: r[12] === "有", missing: r[13] ? String(r[13]).split("、") : [], wrong: r[14] ? String(r[14]).split("、") : [],
      scenarioId: r[16] || "", pen: r[17] === "" || r[17] == null ? null : Number(r[17]), extraMet: r[18] === "是", project: r[19] || ""
    }));
    return out(all ? list.slice(-5000) : list.slice(-300));
  }
  if (e.parameter.type === "imgs" || e.parameter.type === "hasimg") {
    const sh = sheet_("圖片"), n = sh.getLastRow(), o = {};
    if (n) for (const row of sh.getRange(1, 1, n, sh.getLastColumn()).getValues()) o[row[0]] = row.slice(1).map(unwrap_).join("");
    if (e.parameter.type === "hasimg") return out({ ok: !!o[e.parameter.id], len: (o[e.parameter.id] || "").length, bad: /#ERROR|#NAME/.test(o[e.parameter.id] || "") });
    return out(o);
  }
  return out({ ok: true });
}
