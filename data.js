/* =========================================================
   急診備物快手 — 可編輯設定檔
   教育組可直接修改本檔：用物清單、地圖熱點、包布、情境與正確答案。
   座標皆為「照片寬高的百分比」：[x, y, 寬, 高]
   標示「待確認」者為依照片推測，請依單位實際名稱修正。
   ========================================================= */

/* 若遊戲放在 claude.ai 以外的網站（例如院內網站、GitHub Pages），
   可把 Google Apps Script 網址填在這裡，成績會同步寫入 Google 試算表。 */
window.CONFIG = {
  sheetUrl: "https://script.google.com/macros/s/AKfycbzbx7RC-7reDsJqkpKNOJn27tgf98jUmu0EoiS6NqC7GXqmopi2jD8NkNyDPt7xiHpf/exec",          // 例："https://script.google.com/macros/s/xxxx/exec"
  challengeSeconds: 300  // 挑戰模式預設秒數（情境可個別覆寫）
};

/* 照片 */
window.PHOTOS = {
  p11: { src: "img/p11.jpg", title: "外科備物區（全景）" },
  p1:  { src: "img/p1.jpg",  title: "中央上櫃（外觀）" },
  p2:  { src: "img/p2.jpg",  title: "上櫃：點滴輸液" },
  p3:  { src: "img/p3.jpg",  title: "上櫃：各號無菌手套" },
  p4:  { src: "img/p4.jpg",  title: "檯面：縫線／刀片架" },
  p6:  { src: "img/p6.jpg",  title: "右側高櫃 A（外觀）" },
  p5:  { src: "img/p5.jpg",  title: "高櫃 A：紗布敷料" },
  p8:  { src: "img/p8.jpg",  title: "右側高櫃 B（外觀）" },
  p7:  { src: "img/p7.jpg",  title: "高櫃 B：管路／布包" },
  p9:  { src: "img/p9.jpg",  title: "左側上櫃 1：病人衣物" },
  p10: { src: "img/p10.jpg", title: "左側上櫃 2：治療盤" },
  p12: { src: "img/p12.jpg", title: "工作車：打開的傷口縫合包" },
  p13: { src: "img/p13.jpg", title: "外科備物區：中間桌面" },
  p14: { src: "img/p14.jpg", title: "外科治療車（ER 2）" },
  p15: { src: "img/p15.jpg", title: "重症備物區" },
  p16: { src: "img/p16.jpg", title: "重症區（R1 床）" },
  p17: { src: "img/p17.jpg", title: "重症區（R2 床）" },
  p18: { src: "img/p18.jpg", title: "重症區治療車" },
  /* 包布：b＝未打開（選包時看到），o＝打開後 */
  b1: { src: "img/b1.jpg", title: "小縫合包（未打開）" },
  b2: { src: "img/b2.jpg", title: "切開縫合包（未打開）" },
  b3: { src: "img/b3.jpg", title: "氣管切開包（未打開）" },
  b4: { src: "img/b4.jpg", title: "腰椎穿刺包（未打開）" },
  b5: { src: "img/b5.jpg", title: "CVP 包（未打開）" },
  o1: { src: "img/o1.jpg", title: "切開縫合包（打開）" },
  o2: { src: "img/o2.jpg", title: "CVP 包（打開）" }
};

/* 備物區域（地圖第一層）。root：該區域的全景照片；尚未提供照片者留空 */
window.AREAS = [
  { name: "外科備物區", root: "p11" },
  { name: "外科治療車", root: "p14" },
  { name: "重症區（R1 床）", root: "p16" },
  { name: "重症區（R2 床）", root: "p17" },
  { name: "重症區治療車", root: "p18" }
];

/* 用物目錄
   sterile: true = 無菌包裝，可直接丟入無菌包布；false = 外部非無菌，應放工作車
   crop: [照片, x, y, w, h]；沒有照片時用 icon 圖示 */
window.ITEMS = [
  // 縫線
  { id: "n6", cat: "縫線", name: "Nylon 6-0", desc: "NC126，不可吸收單股尼龍線，3/8 圓反三角針 12mm。多用於臉部、眼瞼等需要美觀的部位。", sterile: true, crop: ["p4", 30, 29, 10, 15] },
  { id: "n5", cat: "縫線", name: "Nylon 5-0", desc: "NC125，不可吸收尼龍線，12mm 針。臉部、手部細緻傷口。", sterile: true, crop: ["p4", 40, 29, 10, 15] },
  { id: "n4", cat: "縫線", name: "Nylon 4-0", desc: "NC194，不可吸收尼龍線。四肢、頭皮以外一般皮膚傷口常用。", sterile: true, crop: ["p4", 53, 29, 10, 15] },
  { id: "n3", cat: "縫線", name: "Nylon 3-0", desc: "NC263，不可吸收尼龍線，26mm 針。張力較大部位，如頭皮、背部、膝部。", sterile: true, crop: ["p4", 63, 29, 11, 15] },
  { id: "n2", cat: "縫線", name: "Nylon 2-0", desc: "NC402，不可吸收尼龍線 75cm，40mm 針。常用於固定管路（如胸管）。", sterile: true, crop: ["p4", 74, 29, 10, 15] },
  { id: "p6", cat: "縫線", name: "Plain 6-0", desc: "AH106，可吸收羊腸線（未處理）。用於黏膜、兒童不易拆線處。", sterile: true, crop: ["p4", 84, 29, 11, 15] },
  { id: "c4", cat: "縫線", name: "Chromic 4-0", desc: "鉻製羊腸線，可吸收。口腔黏膜、會陰等。", sterile: true, crop: ["p4", 9, 45, 11, 16] },
  { id: "c3", cat: "縫線", name: "Chromic 3-0", desc: "鉻製羊腸線，可吸收。", sterile: true, crop: ["p4", 20, 45, 10, 16] },
  { id: "v5", cat: "縫線", name: "Vicryl 5-0", desc: "Coated VICRYL，可吸收合成線。皮下或細緻縫合。", sterile: true, crop: ["p4", 31, 45, 10, 16] },
  { id: "v3", cat: "縫線", name: "Vicryl 3-0", desc: "Coated VICRYL，可吸收合成線。皮下深層縫合。", sterile: true, crop: ["p4", 41, 45, 10, 16] },
  { id: "d3", cat: "縫線", name: "Dexon 3-0", desc: "可吸收合成線。皮下組織。", sterile: true, crop: ["p4", 52, 45, 10, 16] },
  { id: "d4", cat: "縫線", name: "Dexon 4-0", desc: "可吸收合成線。", sterile: true, crop: ["p4", 62, 45, 11, 16] },
  { id: "ps2", cat: "縫線", name: "Polysorb 2-0", desc: "可吸收合成線（Dexon 2-0 替代品）。", sterile: true, crop: ["p4", 74, 45, 10, 16] },
  // 刀片
  { id: "b11", cat: "刀片", name: "刀片 No.11", desc: "尖頭刀片。切開引流（I&D）、胸管皮膚切口。", sterile: true, crop: ["p4", 32, 70, 10, 22] },
  { id: "b15", cat: "刀片", name: "刀片 No.15（待確認）", desc: "小圓頭刀片。清創、小切口。", sterile: true, crop: ["p4", 43, 70, 10, 22] },
  { id: "b20", cat: "刀片", name: "刀片 No.20", desc: "大圓刀片。較大切口。", sterile: true, crop: ["p4", 54, 70, 10, 22] },
  { id: "razor", cat: "其他", name: "剃刀", desc: "備皮用。非無菌，放工作車。", sterile: false, crop: ["p4", 37, 11, 30, 15] },
  // 藥品／溶液
  { id: "lido", pour: true, cat: "藥品溶液", name: "Lidocaine 2% 20mL", desc: "局部麻醉劑（Xylocaine）。藥瓶外部非無菌，放工作車，由醫師以無菌空針抽取。", sterile: false, crop: ["p4", 10, 29, 20, 15] },
  { id: "ns500", pour: true, cat: "點滴輸液", name: "N/S 0.9% 500mL（點滴）", desc: "點滴輸液用的生理食鹽水 500mL（軟袋）。傷口沖洗請用瓶裝生理食鹽水。", sterile: false, crop: ["p2", 0, 59, 45, 27] },
  { id: "nsbot", pour: true, cat: "藥品溶液", name: "生理食鹽水（瓶裝）", desc: "瓶裝生理食鹽水（Irrigation 500mL），傷口縫合、換藥時倒入彎盆供沖洗傷口。", sterile: false, crop: ["p13", 24.5, 62.5, 5, 16.5] },
  { id: "lr", pour: true, cat: "藥品溶液", name: "Lactated Ringer's 500mL", desc: "乳酸林格氏液，靜脈輸液用，非傷口處置用物。", sterile: false, crop: ["p2", 54, 62, 32, 25] },
  { id: "ns20", pour: true, cat: "藥品溶液", name: "N/S 20mL 小瓶", desc: "生理食鹽水注射液 20mL（盒裝）。", sterile: false, crop: ["p10", 64, 44, 25, 10] },
  { id: "pvi", pour: true, cat: "藥品溶液", name: "優碘（Povidone-iodine）", desc: "皮膚消毒。倒入包內小杯子（杯內先放棉球）。", sterile: false, icon: "bottle" },
  // 注射
  { id: "syr5", cat: "注射", name: "空針 5cc", desc: "傷口縫合包標準用物：抽取局部麻醉劑。撕開丟入包內。", sterile: true, icon: "syringe" },
  { id: "ndl26", cat: "注射", name: "26 號針頭", desc: "傷口縫合包標準用物：局部麻醉注射用細針頭。撕開丟入包內。", sterile: true, icon: "needle" },
  { id: "syr10", cat: "注射", name: "空針 10mL", desc: "抽取局部麻醉劑。無菌包裝，可撕開丟入無菌區。", sterile: true, icon: "syringe" },
  { id: "ndl18", cat: "注射", name: "抽藥針 18G", desc: "粗針頭，抽藥用。", sterile: true, icon: "needle" },
  { id: "ndl25", cat: "注射", name: "注射針頭（Sterican）", desc: "細針頭，局部麻醉注射用。", sterile: true, crop: ["p5", 82, 55, 11, 8] },
  // 敷料
  { id: "g44", cat: "敷料", name: "4×4 紗布", desc: "無菌紗布，擦拭、覆蓋傷口。", sterile: true, crop: ["p5", 46, 48, 14, 11] },
  { id: "g33", cat: "敷料", name: "3×3 紗布", desc: "較小的無菌紗布。", sterile: true, crop: ["p5", 60, 48, 14, 11] },
  { id: "tang", cat: "敷料", name: "燙紗", desc: "高溫滅菌紗布包（大）。大面積傷口覆蓋。", sterile: true, crop: ["p5", 5, 13, 44, 17] },
  { id: "bd4", cat: "敷料", name: "燙傷繃帶 4 吋", desc: "包紮用，非無菌區用物。", sterile: false, crop: ["p5", 19, 46, 14, 13] },
  { id: "roll", cat: "敷料", name: "紗布繃帶／彈繃（待確認）", desc: "包紮固定用，放工作車。", sterile: false, crop: ["p5", 9, 67, 22, 13] },
  { id: "cball", cat: "敷料", name: "棉球", desc: "沾消毒液消毒皮膚（無菌棉球）。", sterile: true, crop: ["p5", 32, 75, 13, 16] },
  { id: "cstick", cat: "敷料", name: "棉棒", desc: "無菌棉棒，消毒或擦拭。", sterile: true, crop: ["p5", 49, 63, 30, 26] },
  { id: "ent", cat: "敷料", name: "ENT 棉棒", desc: "細長棉棒，耳鼻喉或細小腔隙使用。", sterile: true, crop: ["p5", 83, 48, 9, 9] },
  { id: "vas", cat: "敷料", name: "凡士林紗布", desc: "不沾黏敷料。胸管傷口密封、引流口覆蓋。", sterile: true, icon: "pack" },
  { id: "iodg", cat: "敷料", name: "優紗（碘仿紗條）", desc: "膿瘍切開後填塞（packing）用。", sterile: true, icon: "pack" },
  { id: "penrose", cat: "敷料", name: "Penrose 引流管", desc: "軟式引流管，切開引流後放置。", sterile: true, icon: "tube" },
  // 手套
  { id: "gl55", cat: "手套", name: "無菌手套 5½", desc: "MEDI-GRIP 無粉乳膠無菌手套。放工作車，由醫師自行戴上。", sterile: false, crop: ["p3", 66, 25, 27, 24] },
  { id: "gl6", cat: "手套", name: "無菌手套 6", desc: "MEDI-GRIP 無菌手套 6 號。", sterile: false, crop: ["p3", 26, 26, 25, 24] },
  { id: "gl65", cat: "手套", name: "無菌手套 6½", desc: "MEDI-GRIP 無菌手套 6½ 號。", sterile: false, crop: ["p3", 47, 56, 24, 29] },
  { id: "gl7", cat: "手套", name: "無菌手套 7", desc: "MEDI-GRIP 無菌手套 7 號。", sterile: false, crop: ["p3", 25, 56, 22, 29] },
  { id: "gl75", cat: "手套", name: "無菌手套 7½", desc: "MEDI-GRIP 無菌手套 7½ 號。", sterile: false, crop: ["p3", 0, 56, 25, 29] },
  { id: "gl8", cat: "手套", name: "無菌手套 8", desc: "MEDI-GRIP 無菌手套 8 號。", sterile: false, crop: ["p3", 2, 26, 24, 24] },
  // 布單／包
  { id: "hole", cat: "布單管路", name: "洞巾（待確認）", desc: "中央有洞的無菌布單，鋪於傷口周圍。", sterile: true, crop: ["p7", 59, 66, 31, 20] },
  { id: "towel", cat: "布單管路", name: "治療巾（待確認）", desc: "無菌布單，擴大無菌範圍。", sterile: true, crop: ["p7", 15, 72, 18, 13] },
  { id: "goldnh", cat: "器械", name: "金把（持針器）", desc: "金色握把的細緻持針器。只有縫 5-0、6-0 細線或小傷口時才丟入包內。", sterile: true, icon: "clamp" },
  { id: "kelly", cat: "布單管路", name: "彎型止血鉗 Kelly", desc: "胸管置放時鈍性分離肋間組織。", sterile: true, icon: "clamp" },
  { id: "ct28", cat: "布單管路", name: "胸管 28Fr", desc: "成人氣胸／血胸引流。", sterile: true, icon: "tube" },
  { id: "cbot", cat: "布單管路", name: "胸瓶（引流瓶）", desc: "連接胸管的密閉引流系統，放工作車／床旁。", sterile: false, icon: "bottle" },
  { id: "trachtube", cat: "布單管路", name: "氣切管（依醫囑尺寸）", desc: "氣管切開後放入氣管的管路，附氣囊與內管。無菌包裝，撕開丟入包內。（照片待補）", sterile: true, icon: "tube" },
  { id: "trachtie", cat: "布單管路", name: "氣切固定帶", desc: "固定氣切管於頸部。非無菌包裝，放工作車。（照片待補）", sterile: false, icon: "pack" },
  { id: "spinal", cat: "注射", name: "腰椎穿刺針（Spinal needle）", desc: "腰椎穿刺用的長針，附針芯。無菌包裝，撕開丟入包內。（照片待補）", sterile: true, icon: "needle" },
  { id: "csftube", cat: "布單管路", name: "無菌檢體試管", desc: "收集腦脊髓液送檢（常規、生化、培養）。無菌包裝，丟入包內。（照片待補）", sterile: true, icon: "tube" },
  { id: "foley", cat: "布單管路", name: "Foley 導尿管", desc: "導尿用。", sterile: true, crop: ["p7", 22, 45, 14, 14] },
  { id: "ng", cat: "布單管路", name: "N-G tube 16/18 號", desc: "鼻胃管。", sterile: true, crop: ["p7", 36, 47, 14, 13] }
];

/* 備物區地圖熱點
   go: 點擊後切換到另一張照片；item: 點擊後放大並顯示用物說明 */
window.HOTSPOTS = {
  p11: [
    { box: [0, 10, 13, 31], label: "左側上櫃 1（病人衣物）", go: "p9" },
    { box: [13, 13, 12, 28], label: "左側上櫃 2（治療盤）", go: "p10" },
    { box: [33, 27, 31, 15], label: "中央上櫃", go: "p1" },
    { box: [33, 42, 31, 11], label: "中間桌面", go: "p13" },
    { box: [64, 22, 17, 40], label: "右側高櫃 B", go: "p8" },
    { box: [81, 5, 19, 65], label: "右側高櫃 A", go: "p6" }
  ],
  p1: [
    { box: [5, 18, 22, 65], label: "各號無菌手套", go: "p3" },
    { box: [27, 18, 68, 65], label: "Sodium Chloride／Lactated Ringer's", go: "p2" }
  ],
  p6: [
    { box: [1, 1, 48, 95], label: "燙紗、各式紗布、燙傷繃帶、棉球", go: "p5" },
    { box: [51, 1, 47, 95], label: "Penrose、Finger splint（內部照片待提供）" }
  ],
  p8: [
    { box: [1, 1, 48, 95], label: "N-G tube、Foley、縫合包、換藥碗", go: "p7" },
    { box: [51, 1, 47, 95], label: "治療巾、洞巾", go: "p7" }
  ],
  p13: [
    { box: [0, 0, 22, 27], label: "各號無菌手套", go: "p3" },
    { box: [44, 0, 48, 27], label: "Sodium Chloride／Lactated Ringer's", go: "p2" },
    { box: [34, 46, 25, 26], label: "縫線／刀片架", go: "p4" },
    { item: "nsbot" },
    { box: [7, 50, 22, 20], label: "檢查手套（SS／S／M／L）" },
    { box: [73, 68, 23, 15], label: "採血試管" },
    { box: [15, 91, 28, 9], label: "下櫃：N/S 20mL、D/W 20mL、流量錶、抽吸量錶（內部照片待提供）" },
    { box: [43, 91, 26, 9], label: "下櫃：各式 set、雙氧水、肥皂液、薄荷油、甘油／白臘油（內部照片待提供）" }
  ],
  p14: [
    { box: [20, 8, 73, 23], label: "檯面：檢查手套、剪刀、Lidocaine 噴劑、消毒用品" },
    { box: [18, 50, 68, 12], label: "抽屜 1：紗布、燙傷藥膏、酒精燈（內部照片待提供）" },
    { box: [20, 61.5, 63, 10], label: "抽屜 2（內部照片待提供）" },
    { box: [24, 71.5, 14, 14], label: "小棉枝" },
    { box: [37.7, 71.5, 16, 14], label: "沖洗棉枝" },
    { box: [54, 71.5, 25, 14], label: "網狀繃帶" }
  ],
  p15: [
    { box: [4, 33, 26, 19.5], label: "重症備物櫃：上層（內部照片待提供）" },
    { box: [7, 52, 24, 15.5], label: "重症備物櫃：下層（內部照片待提供）" },
    { box: [66, 55, 34, 45], label: "治療車（內部照片待提供）" }
  ],
  p16: [
    { box: [66, 28, 15, 23.5], label: "玻璃櫃：上層（內部照片待提供）" },
    { box: [66, 51.5, 14.5, 20.5], label: "玻璃櫃：下層（內部照片待提供）" },
    { box: [14, 20, 53, 21], label: "上方櫃子（內部照片待提供）" },
    { box: [56.5, 46, 13.5, 46], label: "推車：去顫器、超音波（待確認）" }
  ],
  p17: [
    { box: [74, 29, 26, 37], label: "重症備物櫃(R2床旁)：上層", go: "umy4datan" },
    { box: [74, 66, 26, 34], label: "重症備物櫃(R2床旁)：下層", go: "umy4dbowj" },
    { box: [0, 30, 63.5, 22], label: "上方櫃子（內部照片待提供）" },
    { box: [45, 51, 18, 7], label: "層架（待確認）" },
    { box: [63.5, 29, 9, 56], label: "高櫃（內部照片待提供）" }
  ],
  p18: [
    { box: [20, 14.5, 57, 20.5], label: "檯面：生理食鹽水、消毒用品、剪刀" },
    { box: [12, 46.5, 70, 11], label: "抽屜 1（內部照片待提供）" },
    { box: [15, 57.5, 66, 11], label: "抽屜 2（內部照片待提供）" },
    { box: [17, 68.5, 63, 11], label: "抽屜 3（內部照片待提供）" },
    { box: [82, 35, 17, 22], label: "側邊收納：檢查手套" }
  ],
  p2: [{ item: "ns500" }, { item: "lr" }],
  p3: [{ item: "gl8" }, { item: "gl6" }, { item: "gl55" }, { item: "gl75" }, { item: "gl7" }, { item: "gl65" }],
  p4: [
    { item: "lido" }, { item: "n6" }, { item: "n5" }, { item: "n4" }, { item: "n3" }, { item: "n2" }, { item: "p6" },
    { item: "c4" }, { item: "c3" }, { item: "v5" }, { item: "v3" }, { item: "d3" }, { item: "d4" }, { item: "ps2" },
    { item: "b11" }, { item: "b15" }, { item: "b20" }, { item: "razor" }
  ],
  p5: [
    { item: "tang" }, { item: "bd4" }, { item: "g44" }, { item: "g33" }, { item: "ent" }, { item: "ndl25" },
    { item: "roll" }, { item: "cball" }, { item: "cstick" }
  ],
  p7: [
    { box: [4, 21, 43, 14], label: "檢體／抽痰收集罐（待確認）" },
    { box: [8, 43, 15, 12], label: "Foley bag 尿袋" },
    { item: "foley" }, { item: "ng" },
    { box: [48, 40, 16, 21], label: "縫合包（器械）", info: "已滅菌的縫合器械包。備包時請確認器械支數是否缺少，如有缺少立即告知當班組長。" },
    { box: [73, 44, 17, 14], label: "綠色包布" },
    { item: "towel" }, { box: [31, 66, 17, 18], label: "藍色包布（待確認）" }, { item: "hole" }
  ],
  p9: [
    { box: [8, 42, 40, 10], label: "病人衣服（成人）" },
    { box: [33, 73, 35, 13], label: "病人衣服（成人）" },
    { box: [63, 73, 32, 12], label: "綠色隔離衣（待確認）" }
  ],
  p10: [
    { box: [2, 47, 70, 12], label: "治療盤" },
    { item: "ns20" },
    { box: [0, 56, 29, 13], label: "夾鏈袋（藥袋）" }
  ],
  p12: [
    { box: [0, 30, 32, 25], label: "綠色洞巾", info: "包內的無菌洞巾，鋪在傷口周圍。" },
    { box: [33, 16, 20, 30], label: "持針器、止血鉗、剪刀", info: "縫合包基本器械：持針器夾持縫針、止血鉗、線剪。請確認支數。" },
    { box: [43, 5, 20, 18], label: "量杯 ×2", info: "盛裝優碘、生理食鹽水。" },
    { box: [34, 41, 30, 32], label: "彎盆", info: "放置污物、紗布或沖洗液。" },
    { box: [37, 30, 16, 16], label: "滅菌指示帶", info: "確認顏色已變化，表示包布已完成滅菌。" },
    { box: [67, 21, 15, 53], label: "有齒鑷／無齒鑷", info: "夾持組織與敷料。" }
  ]
};

/* 包布種類
   photo：打開後顯示的內部照片；zones：包布照片上的可放置區（其餘位置＝包內） */
const SUTURE_ZONES = [
  { id: "cup", name: "小杯子", box: [43, 4, 20, 20] },
  { id: "basin", name: "彎盆", box: [34, 41, 30, 33] }
];
window.PACKS = [
  { id: "suture", project: "傷口縫合", projectDesc: "撕裂傷、切割傷等床邊傷口縫合的備物", name: "小縫合包", cover: "b1", photo: "p12", zones: SUTURE_ZONES, contents: "淺彎盆 1、持針器 1、彎止血鉗 2、短有齒鑷 1、短無齒鑷 1、線剪 1、小藥杯 2、器械盤 1" },
  { id: "incision", project: "切開引流", projectDesc: "膿瘍切開引流（I&D）的備物", name: "切開縫合包", cover: "b2", photo: "o1", zones: [{ id: "cup", name: "小杯子", box: [62.7, 32.6, 9.5, 14] }, { id: "basin", name: "彎盆", box: [29, 12, 27, 71] }], contents: "中彎盆 1、持針器 1、彎止血鉗 4、直止血鉗 2、Kelly 2、布單鉗 2、線剪 1、組織剪 1、短有齒鑷 1、短無齒鑷 1、NO.3 刀柄 1、小藥杯 2、棉球 4、洞巾 1、器械盤 1、附件：No.15 刀片 1" },
  { id: "chest", project: "胸管置放", projectDesc: "氣胸、血胸床邊置放胸管的備物", name: "切開縫合包", bag: "incision", photo: "p12", zones: SUTURE_ZONES, pending: true, contents: "內部照片待提供（暫以縫合包照片示意）" },
  { id: "tracheo", project: "氣切管放置", projectDesc: "床邊氣管切開、放置氣切管的備物", name: "氣管切開包", bag: "trach", photo: "p12", zones: SUTURE_ZONES, contents: "" },
  { id: "lumbar", project: "腰椎穿刺", projectDesc: "腰椎穿刺抽取腦脊髓液、測量腦壓的備物", name: "腰椎穿刺包", bag: "lp", photo: "p12", zones: SUTURE_ZONES, contents: "" }
];

/* 只當包布選項（不是練習項目）的包布；沒有打開照片的暫用小縫合包照片示意 */
window.BAGS_EXTRA = [
  { id: "trach", name: "氣管切開包", cover: "b3", photo: "p12", zones: SUTURE_ZONES, pending: true, contents: "中彎盆 1、牽引拉勾 大小各 2、持針器 1、彎止血鉗 6、直止血鉗 2、Kelly 2、布單鉗 2、線剪 1、組織剪 1、器械盤 1、短有齒鑷 1、短無齒鑷 1、NO.3 刀柄 1、二爪拉勾 2、10 號 suction tip（附通條）1、抽吸管 1、小藥杯 2、棉球 4、洞巾 1、附件：No.15 刀片 1" },
  { id: "lp", name: "腰椎穿刺包", cover: "b4", photo: "p12", zones: SUTURE_ZONES, pending: true, contents: "中彎盆 1、短無齒鑷 1、測壓玻管 3、小藥杯 2、棉球 4、洞巾 1、器械盤 1" },
  { id: "cvp", name: "CVP 包", cover: "b5", photo: "o2", zones: [{ id: "cup", name: "小杯子", box: [12.5, 43.5, 10, 17] }, { id: "basin", name: "彎盆", box: [25, 27, 19.5, 48] }], contents: "淺彎盆 1、持針器 1、彎止血鉗 2、短有齒鑷 1、短無齒鑷 1、線剪 1、小藥杯 2、OR 洞巾 1、衣服 1、器械盤 1" }
];

/* 放置位置：sterile 包內／cup 小杯子／basin 彎盆／cart 工作車 */
window.DESTS = { sterile: "包內", cup: "小杯子", basin: "彎盆", cart: "工作車" };

/* 情境與正確答案
   required：{ id, dest, pts, alts:[{id, pts, note}] }
   order：醫囑縫線（選了其他縫線會提示「未依醫囑」）
   avoid：選了會扣分的用物與原因；neutral：不計分也不扣分
   extra：挑戰模式醫師追加 { at: 經過時間比例, say, items:[同 required，extraCount: 需要多一份] } */
const GLOVES = ["gl55", "gl6", "gl65", "gl7", "gl75", "gl8"];
const SUTURE_BASE = [
  { id: "syr5", dest: "sterile", pts: 10, alts: [{ id: "syr10", pts: 5, note: "傷口縫合包流程使用 5cc 空針" }] },
  { id: "ndl26", dest: "sterile", pts: 10, alts: [{ id: "ndl25", pts: 5, note: "流程使用 26 號針頭" }] },
  { id: "g33", dest: "sterile", pts: 10, alts: [{ id: "g44", pts: 5, note: "流程使用 3×3 紗布" }] },
  { id: "cball", dest: "cup", pts: 10 },
  { id: "pvi", dest: "cup", pts: 10 },
  { id: "nsbot", dest: "basin", pts: 10, alts: [{ id: "ns20", pts: 5, note: "沖洗用量建議用瓶裝生理食鹽水" }] }
];
const SUTURE_AVOID = {
  lr: "Lactated Ringer's 為靜脈輸液，不用於傷口沖洗",
  ns500: "點滴用的 N/S 500mL 是靜脈輸液，傷口沖洗請用瓶裝生理食鹽水",
  b20: "單純縫合不需刀片", ct28: "與本處置無關", foley: "與本處置無關", ng: "與本處置無關", penrose: "與本處置無關"
};
const NO_GOLD = "金把只在縫 5-0、6-0 或小傷口時才給";
/* 成就稱號：test(R, S) 回傳 true 即獲得。R＝該學員的作答紀錄（舊到新），S＝所有情境 */
const SUTURE_IDS = () => SCENARIOS.filter(s => s.pack === "suture").map(s => s.id);
window.ACHIEVEMENTS = [
  { id: "first", name: "初出茅廬", desc: "完成第一局練習或挑戰", test: R => R.length >= 1 },
  { id: "diligent", name: "勤奮好學", desc: "練習模式中，每個情境都完成過一次", test: (R, S) => S.every(s => R.some(r => r.mode === "練習" && r.scenarioId === s.id)) },
  { id: "sew", name: "臨行密密縫", desc: "挑戰模式中，傷口縫合包的情境完成率 100%", test: R => R.some(r => r.mode === "挑戰" && SUTURE_IDS().includes(r.scenarioId) && r.completion === 100) },
  { id: "gold", name: "金把傳人", desc: "5-0 與 6-0 的縫合情境都拿到 100%", test: R => ["finger-lac", "face-lac"].every(id => R.some(r => r.scenarioId === id && r.completion === 100)) },
  { id: "sterile", name: "無菌守護神", desc: "任一局完成率 100%，而且沒有任何需要修正的地方", test: R => R.some(r => r.completion === 100 && r.pen === 0) },
  { id: "fast", name: "急診快手", desc: "挑戰模式 90 秒內完成，且完成率 100%", test: R => R.some(r => r.mode === "挑戰" && r.completion === 100 && r.secs <= 90) },
  { id: "ears", name: "使命必達", desc: "挑戰模式中，醫師臨時追加的用物全部備齊", test: R => R.some(r => r.mode === "挑戰" && r.extraMet) },
  { id: "eye", name: "慧眼識包", desc: "挑戰模式連續 5 次選對包布", test: R => { let n = 0; for (const r of R) if (r.mode === "挑戰") { n = r.packOk ? n + 1 : 0; if (n >= 5) return true } return false } },
  { id: "comeback", name: "越挫越勇", desc: "同一個情境再玩一次，完成率比上次進步", test: R => R.some((r, i) => R.slice(0, i).some(o => o.scenarioId === r.scenarioId && r.completion > o.completion)) },
  { id: "veteran", name: "百煉成鋼", desc: "累積完成 20 局", test: R => R.length >= 20 },
  { id: "king", name: "急診備物王", desc: "挑戰模式中，所有情境都拿過 100%", test: (R, S) => S.every(s => R.some(r => r.mode === "挑戰" && r.scenarioId === s.id && r.completion === 100)) }
];

window.SCENARIOS = [
  {
    id: "leg-lac", pack: "suture", title: "小腿撕裂傷縫合", order: "Nylon 4-0",
    story: "24 歲女性，機車車禍後左小腿前側一處 2 公分撕裂傷，傷口乾淨、無骨折。醫師要在床邊縫合。醫囑縫線：Nylon 4-0。",
    required: [{ id: "n4", dest: "sterile", pts: 20 }, ...SUTURE_BASE],
    avoid: { ...SUTURE_AVOID, goldnh: NO_GOLD + "，4-0 不需要" },
    neutral: ["lido", ...GLOVES],
    extra: { at: 0.4, say: "醫師：旁邊還有一個小傷口，再給我一條 Nylon 5-0。", items: [{ id: "n5", dest: "sterile", pts: 10 }, { id: "goldnh", dest: "sterile", pts: 10, note: "追加 5-0 縫線，要一起給金把" }] }
  },
  {
    id: "face-lac", pack: "suture", title: "兒童額頭撕裂傷", order: "Nylon 6-0",
    story: "5 歲男童跌倒撞到桌角，額頭一處 1.5 公分撕裂傷。醫師要縫合，希望疤痕越小越好。醫囑縫線：Nylon 6-0。",
    required: [{ id: "n6", dest: "sterile", pts: 20 }, { id: "goldnh", dest: "sterile", pts: 15 }, ...SUTURE_BASE],
    avoid: { ...SUTURE_AVOID },
    neutral: ["lido", ...GLOVES],
    extra: { at: 0.4, say: "醫師：孩子很躁動，麻藥可能要分次打，再給我一個 26 號針頭。", items: [{ id: "ndl26", dest: "sterile", pts: 10, extraCount: true }] }
  },
  {
    id: "finger-lac", pack: "suture", title: "手指切割傷", order: "Nylon 5-0",
    story: "30 歲男性廚師，切菜時割傷左手食指，傷口 1 公分、已加壓止血。醫囑縫線：Nylon 5-0。",
    required: [{ id: "n5", dest: "sterile", pts: 20 }, { id: "goldnh", dest: "sterile", pts: 15 }, ...SUTURE_BASE],
    avoid: { ...SUTURE_AVOID },
    neutral: ["lido", ...GLOVES],
    extra: { at: 0.4, say: "醫師：血有點滲，再多給我一包 3×3 紗布。", items: [{ id: "g33", dest: "sterile", pts: 10, extraCount: true }] }
  },
  {
    id: "abscess", pack: "incision", title: "背部膿瘍切開引流（範例待確認）",
    story: "45 歲男性，背部紅腫熱痛一週，觸診有波動感約 3 公分。醫師要做切開引流（I&D）。",
    required: [
      { id: "b11", dest: "sterile", pts: 15, alts: [{ id: "b15", pts: 8, note: "I&D 切口以尖頭 No.11 為首選" }] },
      { id: "syr5", dest: "sterile", pts: 10, alts: [{ id: "syr10", pts: 8 }] },
      { id: "ndl26", dest: "sterile", pts: 10 },
      { id: "g44", dest: "sterile", pts: 10 },
      { id: "iodg", dest: "sterile", pts: 15, alts: [{ id: "vas", pts: 5, note: "膿瘍腔填塞以優紗為主" }] },
      { id: "cball", dest: "cup", pts: 5 },
      { id: "pvi", dest: "cup", pts: 10 },
      { id: "nsbot", dest: "basin", pts: 10 }
    ],
    avoid: { n6: "膿瘍切開後通常不縫合", n5: "膿瘍切開後通常不縫合", n4: "膿瘍切開後通常不縫合，避免包住感染", b20: "切口小，不需大刀片", ns500: "點滴用的 N/S 500mL 是靜脈輸液，傷口沖洗請用瓶裝生理食鹽水", lr: "靜脈輸液，不用於傷口沖洗", ct28: "與本處置無關" },
    neutral: ["lido", ...GLOVES],
    extra: { at: 0.35, say: "醫師：膿腔比想像中深，幫我準備一條 Penrose 引流管。", items: [{ id: "penrose", dest: "sterile", pts: 10 }] }
  },
  {
    id: "chest-tube", pack: "chest", title: "氣胸胸管置放（範例待確認）",
    story: "32 歲男性，突發胸痛、呼吸喘，胸部 X 光顯示右側大量氣胸。醫師要在床邊置放胸管。",
    required: [
      { id: "ct28", dest: "sterile", pts: 15 },
      { id: "b11", dest: "sterile", pts: 10, alts: [{ id: "b15", pts: 6, note: "胸管皮膚切口較常用 No.11" }] },
      { id: "n2", dest: "sterile", pts: 10, alts: [{ id: "ps2", pts: 3, note: "固定胸管需不可吸收線" }, { id: "n3", pts: 5, note: "固定胸管以 2-0 較牢靠" }] },
      { id: "vas", dest: "sterile", pts: 10 },
      { id: "syr10", dest: "sterile", pts: 5 },
      { id: "g44", dest: "sterile", pts: 5 },
      { id: "pvi", dest: "cup", pts: 5 },
      { id: "lido", dest: "cart", pts: 10 },
      { id: "cbot", dest: "cart", pts: 15 }
    ],
    avoid: { kelly: "切開縫合包內已有 Kelly 2 支", n6: "太細，無法固定胸管", p6: "可吸收羊腸線，無法固定胸管", foley: "與本處置無關", ng: "與本處置無關", lr: "本處置不需要" },
    neutral: [...GLOVES],
    extra: { at: 0.35, say: "醫師：病人比較壯，再幫我拿一瓶 Lidocaine。", items: [{ id: "lido", dest: "cart", pts: 5, extraCount: true }] }
  },
  {
    id: "tracheo-1", pack: "tracheo", title: "床邊氣管切開放置氣切管（範例待確認）",
    story: "68 歲男性，長期插管、預計長期使用呼吸器。醫師要在床邊執行氣管切開並放置氣切管。醫囑：氣切管 8 號、Nylon 2-0 固定。",
    required: [
      { id: "trachtube", dest: "sterile", pts: 15 },
      { id: "syr10", dest: "sterile", pts: 10 },
      { id: "ndl25", dest: "sterile", pts: 5, alts: [{ id: "ndl26", pts: 5, note: "局部麻醉用細針頭皆可" }] },
      { id: "n2", dest: "sterile", pts: 10, alts: [{ id: "n3", pts: 5, note: "固定氣切管以 2-0 較牢靠" }] },
      { id: "g44", dest: "sterile", pts: 5, alts: [{ id: "g33", pts: 5, note: "氣切傷口較常用 4×4 紗布" }] },
      { id: "pvi", dest: "cup", pts: 10 },
      { id: "nsbot", dest: "basin", pts: 5 },
      { id: "lido", dest: "cart", pts: 10 },
      { id: "trachtie", dest: "cart", pts: 10 }
    ],
    avoid: { cball: "氣管切開包內已有棉球 4 顆", b15: "氣管切開包已附 No.15 刀片", ns500: "點滴用的 N/S 500mL 是靜脈輸液", lr: "本處置不需要", foley: "與本處置無關", ng: "與本處置無關", ct28: "與本處置無關" },
    neutral: [...GLOVES],
    extra: { at: 0.4, say: "醫師：再給我一支小一號的氣切管備用。", items: [{ id: "trachtube", dest: "sterile", pts: 5, extraCount: true }] }
  },
  {
    id: "lumbar-1", pack: "lumbar", title: "腰椎穿刺（範例待確認）",
    story: "45 歲女性，發燒、劇烈頭痛、頸部僵硬，懷疑腦膜炎。醫師要在床邊做腰椎穿刺，抽取腦脊髓液送檢並測量腦壓。",
    required: [
      { id: "spinal", dest: "sterile", pts: 15 },
      { id: "csftube", dest: "sterile", pts: 10 },
      { id: "syr5", dest: "sterile", pts: 10, alts: [{ id: "syr10", pts: 5, note: "局部麻醉 5cc 空針即足夠" }] },
      { id: "ndl26", dest: "sterile", pts: 5, alts: [{ id: "ndl25", pts: 5, note: "局部麻醉用細針頭皆可" }] },
      { id: "g33", dest: "sterile", pts: 5 },
      { id: "pvi", dest: "cup", pts: 10 },
      { id: "lido", dest: "cart", pts: 10 }
    ],
    avoid: { cball: "腰椎穿刺包內已有棉球 4 顆", n4: "腰椎穿刺不需要縫線", b11: "腰椎穿刺不需要刀片", nsbot: "腰椎穿刺不需要沖洗", ct28: "與本處置無關", foley: "與本處置無關", ng: "與本處置無關" },
    neutral: [...GLOVES],
    extra: { at: 0.4, say: "醫師：要多送一管培養，再給我一支無菌試管。", items: [{ id: "csftube", dest: "sterile", pts: 5, extraCount: true }] }
  }
];

window.BUILD_V = "1798297480";

window.PRESET_CFG = {"hotspots":{"p1":[{"box":[5,18,42.2,66.7],"go":"p3","label":"各號無菌手套"},{"box":[47.5,17.5,47.2,67.1],"go":"p2","label":"點滴"}],"p10":[{"box":[2,47,70,12],"label":"治療盤"},{"box":[0,56,29,13],"info":"各號的夾鏈袋","label":"夾鏈袋"},{"box":[28.2,70.7,45.3,13.4],"info":"感染病人、需更換壓脈帶時使用","label":"壓脈帶"}],"p11":[{"box":[0,10,13,31],"go":"p9","label":"左側上櫃 1"},{"box":[13,13,12,28],"go":"p10","label":"左側上櫃 2"},{"box":[33,27,31,15],"go":"p1","label":"中央上櫃"},{"box":[33,42,31,11],"label":"外科備物區：中間桌面","go":"umxzgoi01"},{"box":[64,22,11.3,30.9],"go":"p8","label":"右側高櫃 2"},{"box":[79.9,9.4,19.4,52.5],"go":"p6","label":"右側高櫃 1"},{"item":"umxt7sgdi"},{"box":[14.7,50.8,17.7,23.5],"info":"","label":"製冰機"},{"box":[63.8,53.5,10.2,16.5],"label":"右側下櫃2","go":"umxzfznoo"},{"box":[77.2,63.1,22.5,33.1],"label":"右側下櫃1","go":"umxzg136t"},{"box":[33.8,53.9,14.1,9.7],"label":"中間左下櫃","go":"umxzg3lae"},{"box":[49.2,54,14.1,8.9],"label":"中間右下櫃","go":"umxzg5i9n"}],"p8":[{"box":[1,1,97.2,96.9],"label":"N-G tube、Foley、縫合包、換藥碗","go":"p7"}],"p7":[{"box":[4,21,43,14],"label":"針筒蒐集盒","info":"","img":""},{"box":[8,43,14.6,6.8],"label":"Foley bag 尿袋","info":"","img":"xmxu93sng"},{"item":"foley"},{"item":"ng"},{"box":[48,40,13.1,21.3],"label":"無菌泡鑷罐","info":"","img":""},{"box":[73,44,17,14],"label":"無菌棉球罐","info":"","img":"xmxu9athm"},{"box":[15,72,18,13],"label":"縫合包","info":"","img":""},{"box":[31,66,17,18],"label":"縫合包","info":"","img":""},{"item":"hole"},{"item":"umxtwazkl"},{"item":"umxtwcbcj"},{"item":"umxtwd4cy"},{"item":"umxu9tce8"},{"item":"umxzhdwbi"},{"item":"umxzhdyqw"}],"p4":[{"item":"lido"},{"item":"n6"},{"item":"n5"},{"item":"n4"},{"item":"n3"},{"item":"n2"},{"item":"p6"},{"item":"c4"},{"item":"c3"},{"item":"v5"},{"item":"v3"},{"item":"d3"},{"item":"d4"},{"item":"ps2"},{"item":"b11"},{"item":"b15"},{"item":"b20"},{"item":"razor"},{"item":"umxw460bd"},{"box":[72.6,68.8,10.3,22],"label":"心電圖貼片","info":"","img":""}],"p5":[{"item":"tang"},{"item":"bd4"},{"item":"g44"},{"item":"g33"},{"item":"ent"},{"item":"ndl25"},{"item":"roll"},{"item":"cball"},{"item":"cstick"},{"item":"umxu9jjcf"},{"item":"umxu9lwp7"},{"item":"umxu9ndbd"},{"item":"umxu9pznv"},{"item":"umxu9qvh8"},{"item":"umxu9rgej"}],"p6":[{"box":[1,1,97,96.2],"label":"燙紗、各式紗布、燙傷繃帶、棉球","go":"p5"}],"p13":[{"box":[0,0,22,27],"label":"各號無菌手套","go":"p3"},{"box":[44,0,48,27],"label":"Sodium Chloride／Lactated Ringer's","go":"p2"},{"box":[34,46,25,26],"label":"縫線／刀片架","go":"p4"},{"item":"nsbot"},{"box":[7,50,22,20],"label":"檢查手套（SS／S／M／L）"},{"box":[73,68,23,15],"label":"採血試管"},{"box":[15,91,28,9],"label":"下櫃：N/S 20mL、D/W 20mL、流量錶、抽吸量錶（內部照片待提供）"},{"box":[43,91,26,9],"label":"下櫃：各式 set、雙氧水、肥皂液、薄荷油、甘油／白臘油（內部照片待提供）"},{"item":"umxw48n7p"},{"item":"umxw4c9t9"}],"umxzg8cli":[{"box":[36.1,33.3,24.4,35.8],"label":"外科備物區：縫線區","go":"p4"}],"umxzfznoo":[{"box":[2.1,7.6,40.3,35.8],"label":"急診一般換藥包","info":"提供病家返家換藥，需填寫自費同意書","img":"xmxzgepvc"},{"box":[43.7,8.9,52.9,36.6],"label":"急診較大傷口換藥包","info":"提供病家返家換藥，需填寫自費同意書","img":"xmxzgfnri"},{"box":[7.3,50.9,84.4,38.4],"label":"充氣護木","info":"","img":""}],"umxzg136t":[{"item":"umxzgjdrx"},{"item":"umxzgl120"},{"box":[19.4,56.7,66.2,19.7],"label":"直角固定板","info":"主要用於急救初步固定、輕度扭傷保護，以及部分復健擺位支撐，重量輕且穿脫方便","img":""},{"box":[13.5,72.1,35.2,18.1],"label":"軟式副木","info":"主要用於急救初步固定、輕度扭傷保護，以及部分復健擺位支撐，重量輕且穿脫方便","img":""}],"umxzgoi01":[{"box":[36.7,41.2,24.1,26.6],"label":"外科備物區：縫線櫃","go":"p4"},{"item":"umxzgq34b"},{"item":"pvi"},{"item":"umxzgs8hh"},{"item":"umxzgtd78"},{"box":[58.3,54.4,4.3,28.3],"label":"無菌泡鑷罐","info":"","img":"xmxzgwo28"},{"box":[27.6,64.9,5.6,17.4],"label":"凡士林","info":"","img":"xmxzgygmr"},{"box":[8.5,34.6,19.6,36.5],"label":"清潔手套","info":"","img":""},{"box":[11.5,71.7,13.9,22.6],"label":"Preflush預充式生理食鹽水沖洗空針","info":"","img":"xmxzh0wcs"},{"item":"ns20"},{"item":"umxzh3y0l"},{"item":"syr5"},{"box":[82.8,49.9,17.2,40.6],"label":"各式檢體用物","info":"抽血用試管、尿液檢體管、氧氣鼻導管、氧氣面罩等","img":""},{"item":"ndl26"},{"box":[36.9,24.9,6.4,9.4],"label":"磨藥碗","info":"","img":"xmy45t0ud"}],"umxzg3lae":[{"box":[4.4,3.9,39.9,28.9],"label":"小藥杯、塑膠杯","info":"","img":""},{"box":[45,4.7,36.8,44.6],"label":"生理食鹽水20ml","info":"補品","img":""},{"box":[81.8,0.8,17.4,47.5],"label":"酒精棉片","info":"補品","img":""},{"box":[11.2,53.5,79.9,45.8],"label":"抽痰用物","info":"","img":""}],"umxzg5i9n":[{"box":[13.5,10.9,28.1,33.2],"label":"普通set/IV bag","info":"","img":""},{"box":[42.5,11.6,13.1,30.3],"label":"輸血set","info":"","img":""},{"item":"umy47h8gn"},{"box":[68.3,19.4,21.7,35.1],"label":"備品(抽血試管、IV cath)","info":"","img":""},{"box":[38.4,56.4,13.7,26.3],"label":"雙氧水、肥皂水","info":"","img":""},{"box":[18.4,56.2,17.3,30.3],"label":"Epinephrine、薄荷油、白臘油","info":"","img":""},{"box":[53.9,55.7,29.1,39.5],"label":"備品(無菌空針)","info":"","img":""}],"p14":[{"box":[20,8,73,23],"label":"檯面：檢查手套、剪刀、Lidocaine 噴劑、消毒用品"},{"box":[18,50,68,12],"label":"抽屜 1：紗布、換藥用物","go":"umy48vps8"},{"box":[20,61.5,63,10],"label":"抽屜 2：外科用物","go":"umy48x3pk"},{"box":[24,71.5,14,14],"label":"小棉枝"},{"box":[37.7,71.5,16,14],"label":"沖洗棉枝"},{"box":[54,71.5,25,14],"label":"網狀繃帶"}],"umy48vps8":[{"item":"g33","box":[8.1,23.2,37.2,39.8]},{"item":"g44","box":[46.7,20.8,46.3,39.8]},{"item":"g33","box":[7.5,64.2,39.1,26.5]},{"box":[51.2,62.2,44.2,27.5],"label":"3M膠帶","info":"","img":""},{"item":"umxu9rgej","box":[48.2,3.4,25.1,16.8]},{"item":"umy4akjx1"},{"item":"umy4al4f1"}],"umy48x3pk":[{"item":"goldnh"},{"item":"umy4cizmd"},{"item":"umy4ckk8k"},{"item":"umy4cmmga"},{"item":"umy4cotjl"},{"item":"umy4cray1"},{"item":"umy4ctz62"},{"box":[55,5.9,37.1,7.9],"label":"小拉勾","info":"","img":""},{"box":[54.9,15,13.5,16.6],"label":"酒精燈","info":"","img":""},{"box":[69.9,14.3,21.7,20.5],"label":"燙傷藥膏","info":"","img":""},{"box":[60,35,30.4,20.5],"label":"凡士林","info":"","img":""},{"item":"umy4cwocd"},{"box":[55.4,71.9,35.9,16.8],"label":"紗卷","info":"","img":""}],"p15":[{"box":[4,33,26,19.5],"label":"重症備物櫃(R2床旁)：上層","go":"umy4datan"},{"box":[7,52,24,15.5],"label":"重症備物櫃(R2床旁)：下層","go":"umy4dbowj"},{"box":[66,55,34,45],"label":"治療車（內部照片待提供）"}]},"items":{"umxt7sgdi":{"cat":"其他","crop":["p11",6.1,42.5,18.3,6.3],"desc":"放置病人殘肢","name":"殘肢放置盒","pour":false,"sterile":false,"img":"xmxzfv1vs"},"foley":{"crop":["p7",5.7,52.3,8.1,8.6],"name":"Foley 導尿管","desc":"存留導尿用，依照需要尺寸放入","cat":"布單管路","sterile":true,"pour":false,"img":"xmxu97jfz"},"umxtwazkl":{"name":"單次導尿包","desc":"","cat":"其他","sterile":false,"pour":false,"crop":["p7",24.1,46.1,12.3,11.1],"img":""},"hole":{"crop":["p7",59,66,14.9,18.9],"name":"治療巾","desc":"中央有洞的無菌布單，鋪於傷口周圍。","cat":"布單管路","sterile":true,"pour":false,"img":""},"umxtwcbcj":{"name":"洞巾","desc":"","cat":"其他","sterile":true,"pour":false,"crop":["p7",75.3,66.5,14.5,18.5],"img":""},"umxtwd4cy":{"name":"換藥碗","desc":"","cat":"其他","sterile":true,"pour":false,"crop":["p7",48.4,66.8,10.4,16.9],"img":""},"n6":{"name":"Nylon 6-0","desc":"NC126，不可吸收單股尼龍線，3/8 圓反三角針 12mm。多用於臉部、眼瞼等需要美觀的部位。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",30,29,10,15],"img":"xmxu8t17b"},"n5":{"name":"Nylon 5-0","desc":"NC125，不可吸收尼龍線，12mm 針。臉部、手部細緻傷口。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",40,29,10,15],"img":"xmxu8u7hl"},"tang":{"name":"燙紗","desc":"高溫滅菌紗布包（大）。大面積傷口覆蓋。","cat":"敷料","sterile":true,"pour":false,"crop":["p5",5,13,44,17],"img":"xmxu9dxqb"},"roll":{"name":"八字肩帶(大)","desc":"主要用來固定沒有明顯移位的鎖骨骨折，透過將雙肩往後外展、減少骨折處重疊與疼痛，協助保守治療癒合","cat":"敷料","sterile":false,"pour":false,"crop":["p5",9,67,22,13],"img":"xmxzgbnmj"},"umxu9jjcf":{"name":"彈性繃帶","desc":"","cat":"其他","sterile":false,"pour":false,"crop":["p5",7.5,79.5,22.1,11.5],"img":""},"umxu9lwp7":{"name":"八字肩帶(小)","desc":"主要用來固定沒有明顯移位的鎖骨骨折，透過將雙肩往後外展、減少骨折處重疊與疼痛，協助保守治療癒合","cat":"其他","sterile":true,"pour":false,"crop":["p5",32,65.7,9.3,8.9],"img":"xmxzgbxsc"},"umxu9ndbd":{"name":"Penrose","desc":"主要用來把傷口或體腔內的血水、組織液或膿液排出來，減少死腔與感染風險","cat":"其他","sterile":true,"pour":false,"crop":["p5",42.2,62.3,7,12.2],"img":"xmxu9n9sn"},"cstick":{"crop":["p5",49,63,27.3,15.4]},"umxu9pznv":{"name":"頸圈","desc":"","cat":"其他","sterile":false,"pour":false,"crop":["p5",49.9,78.9,23.8,10.6],"img":"xmxzgc8wy"},"umxu9qvh8":{"name":"燙紗","desc":"","cat":"其他","sterile":false,"pour":false,"crop":["p5",33.4,46.9,12.3,11.5],"img":""},"umxu9rgej":{"name":"2 x 2紗布","desc":"","cat":"其他","sterile":true,"pour":false,"crop":["p5",74.4,49.1,6,7],"img":"xmy4avxmo"},"umxu9tce8":{"name":"IV set (直插式)","desc":"本單位用於膀胱沖洗","cat":"點滴輸液","sterile":true,"pour":false,"crop":["p7",61.8,40.6,10.6,19.6],"img":""},"n4":{"name":"Nylon 4-0","desc":"NC194，不可吸收尼龍線。四肢、頭皮以外一般皮膚傷口常用。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",53,29,10,15],"img":"xmxw3w07t"},"n2":{"name":"Nylon 2-0","desc":"NC402，不可吸收尼龍線 75cm，40mm 針。常用於固定管路（如胸管）。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",74,29,10,15],"img":"xmxw3wzix"},"ps2":{"name":"Dexon 2-0","desc":"可吸收合成線（Dexon 2-0 替代品）。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",74,45,10,16],"img":"xmxw3z3u1"},"v5":{"name":"Vicryl 5-0","desc":"Coated VICRYL，可吸收合成線。皮下或細緻縫合。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",31,45,10,16],"img":"xmxw3zsdm"},"n3":{"name":"Nylon 3-0","desc":"NC263，不可吸收尼龍線，26mm 針。張力較大部位，如頭皮、背部、膝部。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",63,29,11,15],"img":"xmxw40drt"},"c4":{"name":"Chromic 4-0","desc":"鉻製羊腸線，可吸收。口腔黏膜、會陰等。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",9,45,11,16],"img":"xmxw40yrd"},"c3":{"name":"Chromic 3-0","desc":"鉻製羊腸線，可吸收。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",20,45,10,16],"img":"xmxw41fn4"},"v3":{"name":"Vicryl 3-0","desc":"Coated VICRYL，可吸收合成線。皮下深層縫合。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",41,45,10,16],"img":"xmxw41tis"},"d3":{"name":"Dexon 3-0","desc":"可吸收合成線。皮下組織。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",52,45,10,16],"img":"xmxw428eh"},"p6":{"name":"Plain 6-0","desc":"AH106，可吸收羊腸線（未處理）。用於黏膜、兒童不易拆線處。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",84,29,11,15],"img":"xmxw42pfs"},"d4":{"name":"Dexon 4-0 (替代EU-TEK)","desc":"可吸收合成線。","cat":"縫線","sterile":true,"pour":false,"crop":["p4",62,45,11,16],"img":"xmxw44bz4"},"b15":{"name":"刀片 No.15","desc":"小圓頭刀片。清創、小切口。","cat":"刀片","sterile":true,"pour":false,"crop":["p4",43,70,10,22],"img":""},"umxw460bd":{"name":"滅菌JELLY","desc":"單次使用","cat":"其他","sterile":true,"pour":false,"crop":["p4",83.4,69.2,10.1,22.3],"img":""},"umxw48n7p":{"name":"2% Chlorhexidine","desc":"手術前手部消毒、病房手部消毒、病人手術前皮膚消毒","cat":"藥品溶液","sterile":false,"pour":true,"crop":["p13",29.9,67.9,3.8,11.3],"img":""},"umxw4c9t9":{"name":"優碘 Povidone-Iodine","desc":"","cat":"藥品溶液","sterile":false,"pour":true,"crop":["p13",34,68.7,3.8,9.7],"img":""},"razor":{"name":"剃刀","desc":"備皮用。非無菌，放工作車。","cat":"其他","sterile":false,"pour":false,"crop":["p4",37,11,30,15],"img":"xmxzgakd9"},"lido":{"name":"Lidocaine 2% 20mL","desc":"局部麻醉劑（Xylocaine）。藥瓶外部非無菌，放工作車，由醫師以無菌空針抽取。","cat":"藥品溶液","sterile":false,"pour":true,"crop":["p4",10,29,20,15],"img":"xmxzgd6ty"},"umxzgjdrx":{"name":"沖洗用滅菌蒸餾水","desc":"","cat":"其他","sterile":false,"pour":false,"crop":["umxzg136t",1.1,10.1,48.5,46.5],"img":""},"umxzgl120":{"name":"罐裝生理食鹽水500ml","desc":"","cat":"藥品溶液","sterile":false,"pour":true,"crop":["umxzg136t",50,10.9,47.3,44],"img":""},"umxzgq34b":{"name":"罐裝生理食鹽水500ml","desc":"","cat":"藥品溶液","sterile":false,"pour":true,"crop":["umxzgoi01",33.1,52.4,5.8,31],"img":"xmxzgqaav"},"pvi":{"name":"優碘（Povidone-iodine）","desc":"皮膚消毒。倒入包內小杯子（杯內先放棉球）。","cat":"藥品溶液","sterile":false,"pour":true,"crop":["umxzgoi01",44,67.5,4.6,15.6],"img":"xmy45p61x"},"umxzgs8hh":{"name":"2% Chlorhexidine","desc":"廣效外用抗菌劑，常用於手術前皮膚消毒、手部消毒、導管照護或術前擦澡","cat":"藥品溶液","sterile":false,"pour":true,"crop":["umxzgoi01",39.5,67.1,3.6,16],"img":"xmxzguvc3"},"umxzgtd78":{"name":"無菌棉球","desc":"無菌棉球放置","cat":"其他","sterile":false,"pour":true,"crop":["umxzgoi01",49.6,68.6,6.1,14.9],"img":"xmy45ppyk"},"ns20":{"name":"N/S 20mL 小瓶","desc":"生理食鹽水注射液 20mL（盒裝）。","cat":"藥品溶液","sterile":false,"pour":true,"crop":["umxzgoi01",62.7,63.2,3.2,16],"img":"xmxzh249s"},"umxzh3y0l":{"name":"無菌蒸餾水 20mL 小瓶","desc":"用於抽尿管水球或稀釋藥物","cat":"藥品溶液","sterile":false,"pour":false,"crop":["umxzgoi01",65.9,63.6,3.2,14.1],"img":"xmxzh4ul9"},"syr5":{"name":"空針 5cc","desc":"傷口縫合包標準用物：抽取局部麻醉劑。撕開丟入包內。","cat":"注射","sterile":true,"pour":false,"crop":["umxzgoi01",68.7,54.4,8,24.6],"img":"xmxzh72xm"},"ndl26":{"name":"26 號針頭","desc":"傷口縫合包標準用物：局部麻醉注射用細針頭。撕開丟入包內。","cat":"注射","sterile":true,"pour":false,"crop":["umxzgoi01",77.4,61.4,5,9],"img":"xmxzha3t9"},"umxzhdwbi":{"name":"單次導尿管","desc":"","cat":"布單管路","sterile":true,"pour":false,"crop":["p7",14.2,52.6,7.1,7.8],"img":"xmxzhdt0i"},"umxzhdyqw":{"name":"單次導尿管","desc":"","cat":"布單管路","sterile":true,"pour":false,"crop":["p7",14.2,52.6,7.1,7.8],"img":"xmxzhdvb0"},"umy47h8gn":{"name":"Opsite","desc":"","cat":"其他","sterile":true,"pour":false,"crop":["umxzg5i9n",57,26.6,11.3,13.3],"img":""},"g33":{"name":"3×3 紗布","desc":"較小的無菌紗布。","cat":"敷料","sterile":true,"pour":false,"img":"xmy4atq4o"},"g44":{"name":"4×4 紗布","desc":"無菌紗布，擦拭、覆蓋傷口。","cat":"敷料","sterile":true,"pour":false,"img":"xmy4awpls"},"umy4akjx1":{"name":"1×1 紗布","desc":"無菌紗布，擦拭、覆蓋傷口。","cat":"敷料","sterile":true,"pour":false,"img":"xmy4axfxs","crop":["umy48vps8",74.4,4.1,13.6,14.4]},"umy4al4f1":{"name":"布膠","desc":"","cat":"其他","sterile":false,"pour":false,"img":"","crop":["umy48vps8",12,3.2,33.3,17.8]},"goldnh":{"name":"金把（持針器）","desc":"金色握把的細緻持針器。只有縫 5-0、6-0 細線或小傷口時才丟入包內。","cat":"器械","sterile":true,"pour":false,"img":"xmy4cfr21","crop":["umy48x3pk",7.9,30.2,44.3,20.7]},"umy4cizmd":{"name":"有齒鑷","desc":"主要用來穩固夾取皮膚或較韌的組織、防止滑脫，常見於外科縫合與傷口處置。","cat":"器械","sterile":true,"pour":false,"img":"xmy4civcb","crop":["umy48x3pk",10.9,12.6,42.1,10.1]},"umy4ckk8k":{"name":"無齒鑷","desc":"主要用來夾持敷料、棉球、脆弱組織或中空器官／血管，能減少勾破與撕裂。","cat":"器械","sterile":true,"pour":false,"img":"","crop":["umy48x3pk",11.3,22.9,41.2,7.2]},"umy4cmmga":{"name":"ENT鑷","desc":"常用於耳道、鼻腔檢查或處置的細長不鏽鋼器械","cat":"器械","sterile":true,"pour":false,"img":"xmy4cmis5","crop":["umy48x3pk",10.1,3.5,42.6,8.7]},"umy4cotjl":{"name":"刀柄","desc":"主要作用是固定、安裝手術刀片，並提供執刀者穩固好握的支點，讓切開或剝離組織時更精準、安全。","cat":"器械","sterile":true,"pour":false,"img":"xmy4copgc","crop":["umy48x3pk",9.9,51.2,41,9.6]},"umy4cray1":{"name":"直剪/彎剪","desc":"直剪:剪縫線（Suture）、剪紗布與敷料、修剪淺層或平坦處組織。彎剪:剝離組織（Dissection）、深部或有角度的切割、拆線（特定彎頭）。","cat":"器械","sterile":true,"pour":false,"img":"xmy4cr73s","crop":["umy48x3pk",10.9,62.9,40.7,11.6]},"umy4ctz62":{"name":"組織剪","desc":"用於手術或解剖時分離、修剪軟組織的手動器械","cat":"器械","sterile":true,"pour":false,"img":"xmy4ctvi5","crop":["umy48x3pk",10.8,77.1,39,13]},"umy4cwocd":{"name":"指套","desc":"用來協助把網狀繃帶套上傷口的器具","cat":"器械","sterile":false,"pour":false,"img":"","crop":["umy48x3pk",57.3,63,25.8,8]}},"updated":1798286454739,"text":{},"packs":[],"scn":{"leg-lac":{"pack":"suture","bag":"suture","title":"小腿撕裂傷縫合","story":"24 歲女性，機車車禍後左小腿前側一處 2 公分撕裂傷，傷口乾淨、無骨折。醫師要在床邊縫合。醫囑縫線：Nylon 4-0。","order":"Nylon 4-0","required":[{"id":"n4","dest":"sterile","pts":10},{"id":"syr5","dest":"sterile","pts":10,"alts":[{"id":"syr10","note":"傷口縫合包流程使用 5cc 空針","pts":10}]},{"id":"ndl26","dest":"sterile","pts":10,"alts":[{"id":"ndl25","note":"流程使用 26 號針頭","pts":10}]},{"id":"g33","dest":"sterile","pts":10,"alts":[{"id":"g44","note":"視傷口大小放入","pts":10},{"id":"umxu9rgej","note":"視傷口大小放入","pts":10}]},{"id":"umxzgtd78","dest":"cup","pts":10},{"id":"pvi","dest":"cup","pts":10},{"id":"umxzgq34b","dest":"basin","pts":10,"alts":[{"id":"ns20","note":"沖洗用量建議用瓶裝生理食鹽水","pts":10},{"id":"umxzgl120","note":"","pts":10}]}],"avoid":{"lr":"Lactated Ringer's 為靜脈輸液，不用於傷口沖洗","ns500":"點滴用的 N/S 500mL 是靜脈輸液，傷口沖洗請用瓶裝生理食鹽水","b20":"單純縫合不需刀片","ct28":"與本處置無關","foley":"與本處置無關","ng":"與本處置無關","penrose":"與本處置無關","goldnh":"金把只在縫 5-0、6-0 或小傷口時才給，4-0 不需要"},"neutral":[],"extra":{"at":0.4,"atSec":72,"atCount":5,"say":"醫師：旁邊還有一個小傷口，再給我一條 Nylon 3-0。","items":[{"id":"n3","dest":"sterile","pts":10}]},"id":"leg-lac"}},"bags":[],"bagOver":{},"photos":{"umxzfznoo":{"title":"右側下櫃1","img":"xmxzfzk4kg"},"umxzg136t":{"title":"右側下櫃2","img":"xmxzg0z5sg"},"umxzg3lae":{"title":"中間左下櫃","img":"xmxzg3dn8g"},"umxzg5i9n":{"title":"中間右下櫃","img":"xmxzg5f1ug"},"umxzg8cli":{"title":"外科備物區：中間桌面","img":"xmxzg84z4g"},"umxzgoi01":{"title":"外科備物區：中間桌面","img":"xmxzgod2og"},"umy48vps8":{"title":"抽屜 1：紗布、燙傷藥膏、酒精燈","img":"xmy48vme3g"},"umy48x3pk":{"title":"抽屜 2：外科用物","img":"xmy4cf1r4g"},"umy4datan":{"title":"重症備物櫃(R2床旁)：上層","img":"xmy4dannrg"},"umy4dbowj":{"title":"重症備物櫃(R2床旁)：下層","img":"xmy4dbjyng"}}};
