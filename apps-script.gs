/**
 * 急診備物王 — Google 試算表後台（成績＋框選設定＋用物圖片）
 * 用法：
 * 1. 建立一個 Google 試算表 →「擴充功能」→「Apps Script」
 * 2. 把本檔全部貼上，並把下面 ADMIN_KEY 改成您自己的管理密碼，儲存
 * 3.「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *    執行身分：我；誰可以存取：所有人 → 部署，複製網址給 Claude
 * 之後若修改本程式：「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→ 部署（網址不變）
 */
const ADMIN_KEY = "請改成您的管理密碼";
const HEAD = ["時間", "員編", "姓名", "模式", "情境", "包布", "包布正確", "分數", "滿分", "時間加分", "完成度%", "秒數", "醫師追加", "漏拿", "錯誤"];

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function doPost(e) {
  const r = JSON.parse(e.postData.contents);
  if (r.type === "config") {
    if (r.key !== ADMIN_KEY) return ContentService.createTextOutput("denied");
    const sh = sheet_("框選設定"), text = JSON.stringify(r.cfg), parts = [];
    for (let i = 0; i < text.length; i += 40000) parts.push([text.slice(i, i + 40000)]);
    sh.clear(); sh.getRange(1, 1, parts.length, 1).setValues(parts);
    return ContentService.createTextOutput("ok");
  }
  if (r.type === "img") {
    if (r.key !== ADMIN_KEY) return ContentService.createTextOutput("denied");
    // 每張圖片一列：A 欄 id，B 欄起每格最多 45000 字
    const sh = sheet_("圖片"), parts = [r.id];
    for (let i = 0; i < r.data.length; i += 45000) parts.push(r.data.slice(i, i + 45000));
    sh.appendRow(parts);
    return ContentService.createTextOutput("ok");
  }
  const sh = sheet_("成績");
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  sh.appendRow([
    new Date(r.ts), r.staffId, r.name, r.mode, r.scenario, r.pack,
    r.packOk ? "是" : "否", r.score, r.max, r.bonus, r.completion, r.secs,
    r.extra ? "有" : "無", (r.missing || []).join("、"), (r.wrong || []).join("、")
  ]);
  return ContentService.createTextOutput("ok");
}

function doGet(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (e.parameter.type === "config") {
    const sh = sheet_("框選設定"), n = sh.getLastRow();
    if (!n) return out(null);
    return out(JSON.parse(sh.getRange(1, 1, n, 1).getValues().map(r => r[0]).join("")));
  }
  if (e.parameter.type === "imgs" || e.parameter.type === "hasimg") {
    const sh = sheet_("圖片"), n = sh.getLastRow(), o = {};
    if (n) for (const row of sh.getRange(1, 1, n, sh.getLastColumn()).getValues()) o[row[0]] = row.slice(1).join("");
    if (e.parameter.type === "hasimg") return out({ ok: !!o[e.parameter.id] });
    return out(o);
  }
  return out({ ok: true });
}
