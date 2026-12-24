// NSYSU-HUD 主程式 v1.0.0（build d580b30729）
// 這個檔案是 `npm run build` 自動產生的，請不要直接修改；原始碼在 src/。
// 安裝：只要把 install/HUD-Loader.js 貼到 Scriptable，它會自動下載並每天更新這個檔案。
// https://github.com/andrewlin9697/nsysu-hud
'use strict';
const __HUD_BUILD__ = {"version":"1.0.0","hash":"d580b30729"};
const __HUD_MODULES__ = {
"config/campus.json": [function (module, exports, require) {
module.exports = {"_source":"大樓代號：教務處「各學院教室平面圖」https://oaa.nsysu.edu.tw/p/412-1003-27076.php（2026-12-25 查證：西SW 在圖資 10 樓、醫IL 在圖資 3 樓和 9 樓）。走路距離：Overture Maps 2026-12-16 的校園人行道與階梯（內含 OpenStreetMap，ODbL），以每分鐘 75 公尺、階梯加倍計算，再加進出大樓的時間。例如武嶺到電資大樓約 620 公尺，其中階梯 106 公尺。","_note":"walk 是走路分鐘數的預設值，在 App 的「設定」可以選宿舍、逐棟調整。spareMinutes 是提早多久叫你出門。翠亨各棟離電資大樓從 200 到 780 公尺都有，先取中間值。","dorms":{"wuling":"武嶺山莊","cuiheng":"翠亨山莊"},"defaultDorm":"wuling","spareMinutes":3,"buildings":{"EC":{"name":"電資大樓","codes":["工EC"],"walk":{"wuling":9,"cuiheng":6}},"CM":{"name":"管理學院","codes":["管CM"],"walk":{"wuling":8,"cuiheng":9}},"SS":{"name":"社科院","codes":["社SS"],"walk":{"wuling":8,"cuiheng":9}},"IL":{"name":"圖資大樓","codes":["醫IL","圖IL","圖資"],"walk":{"wuling":7,"cuiheng":8}},"SW":{"name":"圖資 10 樓","codes":["西SW"],"walk":{"wuling":10,"cuiheng":11}},"SC":{"name":"理學院","codes":["理SC","理PH","理CH","理BI","工MS"],"walk":{"wuling":9,"cuiheng":7}},"EN":{"name":"機電大樓","codes":["工EN","工EV"],"walk":{"wuling":8,"cuiheng":8}},"GE":{"name":"通識中心","codes":["通GE"],"walk":{"wuling":5,"cuiheng":11}},"MA":{"name":"海科院","codes":["海MA","海MB","海ME"],"walk":{"wuling":7,"cuiheng":14}},"IR":{"name":"國研大樓","codes":["國IR"],"walk":{"wuling":12,"cuiheng":10}},"LA":{"name":"文學院","codes":["文LA"],"walk":{"wuling":13,"cuiheng":19}},"FA":{"name":"藝術大樓","codes":["文FA"],"walk":{"wuling":10,"cuiheng":18}},"GM":{"name":"體育館","codes":["體GM","體育館"],"walk":{"wuling":11,"cuiheng":10}}}};
}, {}],

"config/courses-next.json": [function (module, exports, require) {
module.exports = {"_source":"還沒設定。選完課後到 GitHub 的 Actions →「設定課表」貼上課號，或把課號給 Claude，教室和時間會從 NSYSU-OpenDev 的課程資料自動帶入。","semester":"1152","courses":[]};
}, {}],

"config/courses.json": [function (module, exports, require) {
module.exports = {"_source":"NSYSU-OpenDev NSYSUCourseAPI 1151/20261021_160131/all.json（2026-10-22 取得），課號與教室已核對","semester":"1151","timezone":"Asia/Taipei","periods":{"1":["08:10","09:00"],"2":["09:10","10:00"],"3":["10:10","11:00"],"4":["11:10","12:00"],"5":["13:10","14:00"],"6":["14:10","15:00"],"7":["15:10","16:00"],"8":["16:10","17:00"],"9":["17:10","18:00"],"C":["12:10","13:00"]},"courses":[{"id":"EE1700B","name":"數位系統設計","short":"數位設計","nameEn":"Design of Digital Systems","teacher":"王朝欽","weekday":1,"periods":"234","room":"工EC 3009","building":"EC"},{"id":"CHEM115","name":"學術英語：化學實驗寫作與表達","short":"英語化學","nameEn":"Academic Writing for Experimental Reports in Chemistry","teacher":"傅安德","weekday":1,"periods":"567","room":"西SW 1007","building":"SW"},{"id":"GENL0001J","name":"中文思辨與表達（一）","short":"中文思辨","nameEn":"Critical Thinking and Expression in Chinese (I)","teacher":"陳明聖","weekday":2,"periods":"234","room":"醫IL 3017","building":"IL"},{"id":"GESP408","name":"國際商務領導英語（高級）","short":"商務英文","nameEn":"English for International Business Leadership (Advanced)","teacher":"傅安德","weekday":2,"periods":"567","room":"管CM 1019","building":"CM"},{"id":"EE1300B","name":"計算機概論","short":"計概","nameEn":"Introduction to Computers","teacher":"翁愷貽","weekday":3,"periods":"234","room":"工EC 2002","building":"EC"},{"id":"EE1301B","name":"計算機程式","short":"C++","nameEn":"Computer Programming","teacher":"魏家博","weekday":4,"periods":"234","room":"工EC 3014","building":"EC"},{"id":"EE1003B","name":"微積分（一）","short":"微積分","nameEn":"Calculus (I)","teacher":"陳美如","weekday":5,"periods":"234","room":"工EC 2011","building":"EC"},{"id":"PHY102E","name":"普通物理（一）","short":"普物","nameEn":"General Physics (I)","teacher":"岩本祥","weekday":5,"periods":"567","room":"工EC 3013","building":"EC"}],"buildingToYouBike":{"EC":"501209051","CM":"501209039","SW":"501209070","IL":"501209052","_note":"EC=工學院、CM=管理學院（社科院與管院之間的站）。SW、IL 沒有確認過最近的站，先用西灣藝廊、圖資大樓，之後可改。"}};
}, {}],

"config/foods.json": [function (module, exports, require) {
module.exports = {"_source":"起始清單：Overture Maps 2026-12-16 公開資料裡，哈瑪星到西子灣一帶可信度 0.9 以上的店家。沒有逐家確認是否還在營業，請在 App 的「工具」換成自己常吃的；在 App 改過之後就以手機上的清單為準。","list":["鐵男食堂","胖師傅小火鍋","福鴻現炒羊肉","拾壹船麵","汕頭莊陽春麵","丹丹漢堡","珍飽便當","美食自助餐館","新海灣手工拉麵","小豆町食堂","哈瑪星土魠魚羹","八方雲集","大丸麵食家","米栗豆鍋燒麵","岡本烏龍麵","驛站食堂"]};
}, {}],

"config/location.json": [function (module, exports, require) {
module.exports = {"name":"中山大學（西子灣）","lat":22.627,"lng":120.266,"timezone":"Asia/Taipei","weather":{"provider":"open-meteo","forecastUrl":"https://api.open-meteo.com/v1/forecast?latitude=22.627&longitude=120.266&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,uv_index,is_day,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high&daily=sunrise,sunset,uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min&current=temperature_2m,apparent_temperature,weather_code,is_day&timezone=Asia%2FTaipei&forecast_days=6","_note":"Open-Meteo 免費、免金鑰，但限制是「每個 IP 每天」。由手機直接呼叫（手機 IP 用量很小）；不要從 GitHub Actions 或雲端開發環境大量呼叫，共用 IP 很容易被擋（2026-10-22 測試時雲端 IP 已被擋）。"},"air":{"provider":"open-meteo","url":"https://air-quality-api.open-meteo.com/v1/air-quality?latitude=22.627&longitude=120.266&hourly=us_aqi,pm2_5&current=us_aqi,pm2_5&timezone=Asia%2FTaipei&forecast_days=2","_note":"空氣品質，跟天氣一樣免費、免金鑰，只由手機直接呼叫，不要從 GitHub Actions 呼叫。數值是模型推估的美國 AQI（us_aqi），不是環境部測站的實測值，數字和等級都可能跟環境部公布的不同。等級名稱用台灣的六級，只顯示等級，不寫健康或醫療建議。"}};
}, {}],

"config/macro-events.json": [function (module, exports, require) {
module.exports = {"_note":"美股大事。at 為台北時間（+08:00），已依美東夏令／冬令時間換算。confirmed=false 表示日期為預估，公司正式公布後要更新。","_sources":["FOMC: https://fedratecalc.com/fomc-meeting-schedule/ （Fed 公布之 2026 與 2027 暫定日程；決議 14:00 ET）","CPI: https://www.bls.gov/schedule/news_release/cpi.htm （08:30 ET）","NVIDIA: https://days.to/nvidia-earnings （預估，尚未官方確認；17:00 ET）"],"events":[{"type":"FOMC","title":"聯準會利率決議","at":"2026-10-29T02:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（10 月）","at":"2026-11-10T21:30:00+08:00","confirmed":true},{"type":"EARNINGS","title":"輝達財報（FY27 Q3）","at":"2026-11-19T06:00:00+08:00","confirmed":false},{"type":"FOMC","title":"聯準會利率決議（含經濟預測）","at":"2026-12-10T03:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（11 月）","at":"2026-12-10T21:30:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（12 月）","at":"2027-01-13T21:30:00+08:00","confirmed":true},{"type":"FOMC","title":"聯準會利率決議","at":"2027-01-28T03:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（1 月）","at":"2027-02-11T21:30:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（2 月）","at":"2027-03-10T21:30:00+08:00","confirmed":true},{"type":"FOMC","title":"聯準會利率決議（含經濟預測）","at":"2027-03-18T02:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（3 月）","at":"2027-04-13T20:30:00+08:00","confirmed":true},{"type":"FOMC","title":"聯準會利率決議","at":"2027-04-29T02:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（4 月）","at":"2027-05-12T20:30:00+08:00","confirmed":true},{"type":"FOMC","title":"聯準會利率決議（含經濟預測）","at":"2027-06-10T02:00:00+08:00","confirmed":true},{"type":"CPI","title":"美國 CPI（5 月）","at":"2027-06-10T20:30:00+08:00","confirmed":true}]};
}, {}],

"config/semester-next.json": [function (module, exports, require) {
module.exports = {"_source":"中山大學教務處 115 學年度行事曆中文版 ICAL（115.12.24 更新），https://oaa.nsysu.edu.tw/p/406-1003-388410,r1896.php，2026-12-25 逐條核對。選課異常處理、棄選、暑期選課在行事曆上標「暫訂」。116 學年度的開學日還沒公布，公布後加一行 nextSemesterStart。","_note":"開學日（classesStart）0 點起自動換成這一份，不用改別的地方。課表在 courses-next.json。","semester":"1152","classesStart":"2027-02-22","midtermWeek":{"start":"2027-04-12","end":"2027-04-16","note":"期中考試（授課教師另有規定者依其規定）"},"finalWeek":{"start":"2027-06-07","end":"2027-06-11","note":"期末考試"},"breakName":"暑假","winterBreakStart":"2027-06-14","semesterEnd":"2027-07-31","noClassDays":[{"date":"2027-02-28","name":"和平紀念日放假"},{"date":"2027-03-01","name":"和平紀念日補假"},{"date":"2027-04-04","name":"兒童節放假"},{"date":"2027-04-05","name":"清明節放假"},{"date":"2027-04-06","name":"兒童節補假"},{"date":"2027-04-30","name":"勞動節補假"},{"date":"2027-05-01","name":"勞動節放假"},{"date":"2027-06-09","name":"端午節放假"}],"_keyDatesSource":"選課 加退選二：教務處 115-2 學生選課須知（2026-12-24 公布）。其他：上面那份行事曆。","keyDates":[{"start":"2027-01-15","end":"2027-02-22","name":"繳學雜費","url":"https://tfstu.nsysu.edu.tw/tfstu/tfstu_login2.asp"},{"start":"2027-02-24","time":"09:00","end":"2027-02-26","endTime":"22:00","result":"2027-03-02 14:00","name":"選課 加退選二","remind":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-03-03","end":"2027-03-08","name":"選課異常處理","tentative":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-04-29","end":"2027-05-07","name":"課程棄選","tentative":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-06-07","end":"2027-07-05","name":"暑期課程選課","tentative":true,"url":"https://selcrs.nsysu.edu.tw/"}]};
}, {}],

"config/semester.json": [function (module, exports, require) {
module.exports = {"_source":"中山大學教務處 115 學年度行事曆中文版 ICAL（115.11.12 更新），https://oaa.nsysu.edu.tw/p/406-1003-386121,r1896.php","semester":"1151","classesStart":"2026-09-07","midtermWeek":{"start":"2026-10-27","end":"2026-10-30","note":"期中考試（授課教師另有規定者依其規定）"},"finalWeek":{"start":"2026-12-21","end":"2026-12-24","note":"期末考試"},"winterBreakStart":"2026-12-28","semesterEnd":"2027-01-31","noClassDays":[{"date":"2026-09-25","name":"中秋節放假"},{"date":"2026-09-28","name":"教師節放假"},{"date":"2026-10-09","name":"國慶紀念日補假"},{"date":"2026-10-10","name":"國慶紀念日放假"},{"date":"2026-10-25","name":"臺灣光復節放假"},{"date":"2026-10-26","name":"臺灣光復節補假"},{"date":"2026-12-25","name":"行憲紀念日放假"},{"date":"2027-01-01","name":"元旦放假"}],"events":[{"start":"2026-11-02","end":"2026-11-13","name":"校慶系列活動（照常上課）"}],"nextSemesterStart":"2027-02-22","_keyDatesSource":"2026-12-24 查證。繳學雜費（1/15 開放列印繳費單、2/22 截止）：上面那份 115.11.12 更新的行事曆。選課四個階段的日期、起訖時間和結果公布時間：教務處 12/24 公布的 115-2 學生選課須知（https://oaa.nsysu.edu.tw/p/406-1003-388390,r701.php 的 PDF，115.12.8 教務會議通過），行事曆上「暫訂」的日期已經過時（初選二、加退選一各晚一天，加退選二多一天）；初選一只有學士班選通識。繳費單網址取自 115 新生手冊（https://selcrs.nsysu.edu.tw/stu_enroll/115newstu_note.pdf）。高鐵：官網疏運日程表（https://www.thsrc.com.tw/ArticleContent/60dbfb79-ac20-4280-8ffb-b09e7c94f043）寫 1/5 開放預售 2/2–2/11 的車票；官網沒寫幾點，0 點是媒體報導（三立新聞）。宿舍寒假不清宿、過年不關宿，續住不用申請（https://housing-osa.nsysu.edu.tw/p/406-1092-385966,r3512.php），所以沒有列。","keyDates":[{"start":"2027-01-05","time":"00:00","name":"高鐵春節車票開賣","note":"1/4 晚上 12 點開搶","url":"https://irs.thsrc.com.tw/IMINT/?locale=tw"},{"start":"2027-01-15","end":"2027-02-22","name":"繳學雜費","url":"https://tfstu.nsysu.edu.tw/tfstu/tfstu_login2.asp"},{"start":"2027-01-29","time":"00:00","name":"高鐵 228 車票開賣","note":"1/28 晚上 12 點","url":"https://irs.thsrc.com.tw/IMINT/?locale=tw"},{"start":"2027-01-29","time":"09:00","end":"2027-02-01","endTime":"17:00","result":"2027-02-02 14:00","name":"選課 初選一","remind":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-02-11","time":"09:00","end":"2027-02-12","endTime":"17:00","result":"2027-02-15 14:00","name":"選課 初選二","remind":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-02-16","time":"09:00","end":"2027-02-17","endTime":"17:00","result":"2027-02-18 14:00","name":"選課 加退選一","remind":true,"url":"https://selcrs.nsysu.edu.tw/"},{"start":"2027-02-24","time":"09:00","end":"2027-02-26","endTime":"22:00","result":"2027-03-02 14:00","name":"選課 加退選二","remind":true,"url":"https://selcrs.nsysu.edu.tw/"}]};
}, {}],

"config/styles.json": [function (module, exports, require) {
module.exports = {"_note":"大尺寸小工具的風格輪替：照順序每天換一套。想拿掉哪一套就刪掉那一行；全部刪掉會用預設的 11 套。可用的名稱：aurora 極光、wave 邏輯波形、orbit 星球軌道、campus 校園夜景、metro 捷運路線、neon 雨夜霓虹、bay 西子灣、rpg 打王、play 正在播放、poster 大字海報、bento 資訊磚。","_rules":"rules：考試前一天到考完用 exam 的風格，下雨天用 rain 的風格，刪掉那一行就不換。special：只有那一天才出現的畫面，date 寫 12-31（每年）或 2027-02-06（只有那一年）；可用 xmas 聖誕節、fire 跨年、spring 春節、school 開學。農曆年和開學日每年不同，要自己加。整個功能也可以在 App 的設定關掉。","rules":{"exam":"rpg","rain":"neon"},"special":[{"date":"12-25","style":"xmas"},{"date":"12-31","style":"fire"},{"date":"2027-02-06","style":"spring"},{"date":"2027-02-22","style":"school"}],"rotation":["aurora","wave","orbit","campus","metro","neon","bay","rpg","play","poster","bento"]};
}, {}],

"config/watchlist.json": [function (module, exports, require) {
module.exports = {"_note":"market: tse = 上市, otc = 上櫃（TWSE MIS API 用 tse_XXXX.tw / otc_XXXX.tw）。題材分組來自使用者「科技拆解」學習內容。只顯示資訊，不要產生買賣建議或訊號。","pinned":[{"code":"2330","name":"台積電","market":"tse"}],"themes":[{"name":"ABF 載板","stocks":[{"code":"3037","name":"欣興","market":"tse"},{"code":"8046","name":"南電","market":"tse"},{"code":"3189","name":"景碩","market":"tse"}]},{"name":"800V 高壓供電","stocks":[{"code":"2308","name":"台達電","market":"tse"},{"code":"2301","name":"光寶科","market":"tse"},{"code":"6781","name":"AES-KY","market":"tse"},{"code":"3665","name":"貿聯-KY","market":"tse"}]},{"name":"矽電容","stocks":[{"code":"6770","name":"力積電","market":"tse"},{"code":"2344","name":"華邦電","market":"tse"},{"code":"6531","name":"愛普","market":"tse"}]},{"name":"玻璃基板","stocks":[{"code":"4768","name":"晶呈科技","market":"otc"},{"code":"1595","name":"川寶","market":"otc"},{"code":"8027","name":"鈦昇","market":"otc"},{"code":"3481","name":"群創","market":"tse"},{"code":"3673","name":"TPK-KY","market":"tse"},{"code":"3055","name":"蔚華科","market":"tse"}]},{"name":"被動元件","stocks":[{"code":"2327","name":"國巨","market":"tse"},{"code":"2492","name":"華新科","market":"tse"}]}],"index":{"code":"t00","name":"加權指數","market":"tse"},"calendar":{"twseExUrl":"https://openapi.twse.com.tw/v1/exchangeReport/TWT48U_ALL","tpexExUrl":"https://www.tpex.org.tw/openapi/v1/tpex_exright_prepost","holidayUrl":"https://openapi.twse.com.tw/v1/holidaySchedule/holidaySchedule","holidayYearUrl":"https://www.twse.com.tw/rwd/zh/holidaySchedule/holidaySchedule?response=json&date={year}0101","revenueSpecial":{"2027-02":"2027-02-15"},"_revenueNote":"上市櫃公司每月 10 日前公布上月營收，遇到假日順延；金管會另外公告的期限寫在 revenueSpecial（月份 → 日期）。2027-02：因應春節，1 月營收延到 2/15（中央社 2026-12-03）。","_note":"台股日程，免金鑰，由手機呼叫。twseExUrl、tpexExUrl 是上市、上櫃的除權除息預告（民國年日期；金額可能還沒公告；過去幾天的也會留著）。holidayUrl 是證交所開休市日期，一次只給一個年度，年底會先換成明年的：2026-12-23 實測已經沒有 2026-12-25 休市。所以另外用 holidayYearUrl 抓今年的，兩份合併。只呈現日期，不要產生買賣建議或訊號。"}};
}, {}],

"config/youbike.json": [function (module, exports, require) {
module.exports = {"_source":"https://apis.youbike.com.tw/json/station-yb2.json（全台約 9700 站、約 6.3 MB，含即時車數）。2026-10-22 核對過站號。","feedUrl":"https://apis.youbike.com.tw/json/station-yb2.json","fields":{"bikes":"available_spaces（可借車輛）","docks":"empty_spaces（可還空位）","total":"parking_spaces","updated":"updated_at（台北時間字串）"},"stations":[{"no":"501209051","name":"中山大學工學院","lat":22.62666,"lng":120.26659,"favorite":true},{"no":"501209052","name":"中山大學圖資大樓","lat":22.62708,"lng":120.26611,"favorite":true},{"no":"501209054","name":"中山大學材料大樓","lat":22.6271,"lng":120.26689},{"no":"501209069","name":"中山大學體育館","lat":22.62513,"lng":120.26607},{"no":"501209039","name":"中山大學社科院","lat":22.62617,"lng":120.26504},{"no":"501209070","name":"中山大學西灣藝廊","lat":22.62727,"lng":120.26503},{"no":"501209040","name":"中山大學海工館","lat":22.62875,"lng":120.26259},{"no":"501209071","name":"中山大學海資館","lat":22.63037,"lng":120.26234},{"no":"501209032","name":"西子灣風景區","lat":22.61824,"lng":120.26609},{"no":"501209026","name":"捷運哈瑪星站(1號出口)","lat":22.622126,"lng":120.273481,"favorite":true},{"no":"501209023","name":"捷運哈瑪星站(2號出口)","lat":22.62118,"lng":120.27523}]};
}, {}],

"src/lib/macro.js": [function (module, exports, require) {
'use strict';
// US macro events (config/macro-events.json). Shared by the widget and the macro-reminder workflow.

const T = require('./time');

function normalizeEvents(config) {
  const list = (config && config.events) || [];
  return list
    .map((e) => ({ ...e, time: T.parseTime(e.at) }))
    .filter((e) => e.time)
    .sort((a, b) => a.time - b.time);
}

function upcoming(config, now) {
  return normalizeEvents(config).filter((e) => e.time > now);
}

// End of "tonight": the next 06:00 Taipei after now.
function tonightEnd(now) {
  const p = T.parts(now);
  const key = p.minutes < 360 ? p.dateKey : T.addDays(p.dateKey, 1);
  return T.at(key, '06:00');
}

// Events from now until the next 06:00 (inclusive).
function tonight(config, now) {
  const end = tonightEnd(now);
  return upcoming(config, now).filter((e) => e.time <= end);
}

function shortHm(date) {
  const p = T.parts(date);
  return `${p.hh}:${T.pad2(p.mm)}`;
}

// "今晚 21:30" / "凌晨 2:00" / "清晨 6:00" for an event within tonight's window.
function nightLabel(time, now) {
  const p = T.parts(time);
  const sameDay = p.dateKey === T.dateKey(now);
  if (p.hh < 5) return `凌晨 ${shortHm(time)}`;
  if (p.hh < 7) return `清晨 ${shortHm(time)}`;
  if (sameDay && p.hh >= 18) return `今晚 ${T.hm(time)}`;
  return `${sameDay ? '今天' : '明天'} ${T.hm(time)}`;
}

function daysUntil(time, now) {
  return T.diffDays(T.dateKey(now), T.dateKey(time));
}

// "11/10（二）21:30"
function whenText(time) {
  return `${T.mdw(T.dateKey(time))}${T.hm(time)}`;
}

// "美國 CPI（10 月） 11/10（二）21:30，還有 20 天"
function countdownText(event, now) {
  const days = daysUntil(event.time, now);
  const rest = days === 0 ? '今天' : days === 1 ? '明天' : `還有 ${days} 天`;
  return `${event.title} ${whenText(event.time)}，${rest}${event.confirmed === false ? '（預估）' : ''}`;
}

function reminderLine(event, now) {
  return `${nightLabel(event.time, now)} ${event.title}${event.confirmed === false ? '（預估）' : ''}`;
}

module.exports = {
  normalizeEvents,
  upcoming,
  tonight,
  tonightEnd,
  nightLabel,
  daysUntil,
  whenText,
  countdownText,
  reminderLine,
};
}, {"./time":"src/lib/time.js"}],

"src/lib/term.js": [function (module, exports, require) {
'use strict';
// The school year has two sets of files: courses / semester for the running term and courses-next /
// semester-next for the following one. The next one takes over at midnight of its first day, and is
// attached to the running one before that, so that Sunday evening already knows Monday's first class.

/**
 * cfg: { courses, semester, nextCourses?, nextSemester? }, key: today
 * → { courses, semester }, each with `.next` while the following term is still ahead
 */
function terms(cfg, key) {
  const n = cfg.nextSemester;
  if (!n || !/^\d{4}-\d{2}-\d{2}$/.test(String(n.classesStart || '')) || n.semester === (cfg.semester || {}).semester) return { courses: cfg.courses, semester: cfg.semester };
  const list = (cfg.nextCourses && Array.isArray(cfg.nextCourses.courses) && cfg.nextCourses.semester === n.semester && cfg.nextCourses.courses) || [];
  const base = cfg.courses || {};
  const courses = { periods: base.periods || {}, ...(cfg.nextCourses || {}), courses: list };
  const semester = { ...n, noTimetable: !list.length };
  if (key >= n.classesStart) return { courses, semester };
  return { courses: { ...base, next: courses }, semester: { ...(cfg.semester || {}), next: semester } };
}

module.exports = { terms };
}, {}],

"src/lib/time.js": [function (module, exports, require) {
'use strict';
// Taipei wall-clock helpers. Taiwan has no DST, so a fixed +08:00 offset is exact,
// and doing the math by hand keeps results identical on the phone, in Actions and in tests.

const OFFSET_MS = 8 * 3600 * 1000;
const DAY_MS = 86400 * 1000;
const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parts(date) {
  const t = new Date(date.getTime() + OFFSET_MS);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth() + 1;
  const d = t.getUTCDate();
  const hh = t.getUTCHours();
  const mm = t.getUTCMinutes();
  return {
    y, m, d, hh, mm,
    ss: t.getUTCSeconds(),
    weekday: t.getUTCDay(),
    minutes: hh * 60 + mm,
    dateKey: `${y}-${pad2(m)}-${pad2(d)}`,
  };
}

function dateKey(date) {
  return parts(date).dateKey;
}

function hm(date) {
  const p = parts(date);
  return `${pad2(p.hh)}:${pad2(p.mm)}`;
}

// "HH:MM" → minutes after midnight
function toMinutes(time) {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + (m || 0);
}

function minutesToHm(min) {
  return `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;
}

// Taipei date "YYYY-MM-DD" (+ optional "HH:MM" or minutes) → Date
function at(key, time) {
  const [y, m, d] = key.split('-').map(Number);
  const min = time == null ? 0 : typeof time === 'number' ? time : toMinutes(time);
  return new Date(Date.UTC(y, m - 1, d) + min * 60000 - OFFSET_MS);
}

function addDays(key, n) {
  return dateKey(new Date(at(key).getTime() + n * DAY_MS));
}

function diffDays(fromKey, toKey) {
  return Math.round((at(toKey).getTime() - at(fromKey).getTime()) / DAY_MS);
}

function weekdayOf(key) {
  return parts(at(key)).weekday;
}

// Monday of the week containing key (weeks run Monday–Sunday)
function weekStart(key) {
  return addDays(key, -((weekdayOf(key) + 6) % 7));
}

function startOfDay(date) {
  return at(dateKey(date));
}

function addMinutes(date, min) {
  return new Date(date.getTime() + min * 60000);
}

// Accepts ISO strings with offset/Z, "YYYY-MM-DD" (Taipei midnight),
// "YYYY-MM-DDTHH:MM[:SS]" or "YYYY-MM-DD HH:MM:SS" without offset (Taipei local).
// JavaScriptCore and V8 disagree on offset-less strings, so those are parsed by hand.
function parseTime(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  const s = String(value).trim();
  const local = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (local) {
    const [, y, mo, d, h = '0', mi = '0', se = '0'] = local;
    return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +se) - OFFSET_MS);
  }
  const t = new Date(s);
  return isNaN(t.getTime()) ? null : t;
}

function weekdayName(key) {
  return WEEKDAY_NAMES[weekdayOf(key)];
}

// "10/22"
function md(key) {
  const [, m, d] = key.split('-').map(Number);
  return `${m}/${d}`;
}

// "10/22（四）"
function mdw(key) {
  return `${md(key)}（${weekdayName(key)}）`;
}

// "35 分鐘" / "1 小時 40 分" / "2 小時"
function durationText(minutes) {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} 分鐘`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} 小時 ${r} 分` : `${h} 小時`;
}

// Relative day label used for "next class" style text.
function relDayLabel(fromKey, toKey) {
  const diff = diffDays(fromKey, toKey);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  const weekDiff = diffDays(weekStart(fromKey), weekStart(toKey)) / 7;
  if (weekDiff === 0) return diff === 2 ? '後天' : `週${weekdayName(toKey)}`;
  if (weekDiff === 1) return `下週${weekdayName(toKey)}`;
  return mdw(toKey);
}

module.exports = {
  OFFSET_MS,
  DAY_MS,
  WEEKDAY_NAMES,
  pad2,
  parts,
  dateKey,
  hm,
  toMinutes,
  minutesToHm,
  at,
  addDays,
  diffDays,
  weekdayOf,
  weekStart,
  startOfDay,
  addMinutes,
  parseTime,
  weekdayName,
  md,
  mdw,
  durationText,
  relDayLabel,
};
}, {}],

"src/widget/activities-view.js": [function (module, exports, require) {
'use strict';
// EEARS sessions (English Table, Job Talk, English Club…) from Pages activities.json, for the
// widget and the dashboard. The Actions job already marks sessions that clash with a class.

const T = require('../lib/time');

function typeName(feed, code) {
  const t = feed && feed.types && feed.types[code];
  return (t && t.name) || code || '活動';
}

// Upcoming sessions (not started yet) within `days`, sorted by start time.
function upcomingSessions(feed, now, days = 14) {
  const until = now.getTime() + days * T.DAY_MS;
  return ((feed && Array.isArray(feed.events) && feed.events) || [])
    .map((e) => {
      if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.date || '')) || !/^\d{1,2}:\d{2}$/.test(String(e.start || ''))) return null;
      const startAt = T.at(e.date, e.start);
      const openAt = T.parseTime(e.openAt);
      return {
        id: e.id,
        type: e.type,
        name: typeName(feed, e.type),
        dateKey: e.date,
        start: e.start,
        end: e.end || null,
        location: e.location || null,
        avail: Number.isFinite(e.avail) ? e.avail : null,
        conflict: e.conflict || null,
        declined: e.declined === true,
        startAt,
        openAt,
      };
    })
    .filter((s) => s && s.startAt > now && s.startAt.getTime() <= until)
    .sort((a, b) => a.startAt - b.startAt);
}

// Can (and will) the user go: no class clash, not known to be full, not refused.
function attendable(s) {
  return !s.conflict && !s.declined && s.avail !== 0;
}

// Next attendable session on a given day.
function sessionOn(feed, now, dateKey) {
  return upcomingSessions(feed, now, 3).find((s) => s.dateKey === dateKey && attendable(s)) || null;
}

// Booking that opens within the next `hours` hours, for a session the user could attend.
function nextOpening(feed, now, hours = 24) {
  const until = now.getTime() + hours * 3600000;
  return upcomingSessions(feed, now, 14)
    .filter((s) => s.openAt && s.openAt > now && s.openAt.getTime() <= until && !s.conflict && !s.declined)
    .sort((a, b) => a.openAt - b.openAt)[0] || null;
}

function spotsText(s) {
  if (s.avail == null) return '';
  return s.avail === 0 ? '額滿' : `剩 ${s.avail} 位`;
}

module.exports = { upcomingSessions, attendable, sessionOn, nextOpening, spotsText, typeName };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/adapter-scriptable.js": [function (module, exports, require) {
'use strict';
// The only place that touches Scriptable's I/O APIs (Request, FileManager, CalendarEvent,
// Notification). Node tests use src/dev/fake-adapter.js with the same shape instead.

const T = require('../lib/time');
const { isSkippedCalendar } = require('./countdown');

// All-day events and reminders without a time are midnight on the phone's own clock. Abroad that is
// another moment than midnight in Taiwan, so they are moved there to stay on their day.
function sameDayInTaipei(d) {
  if (!d) return d;
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const key = `${d.getFullYear()}-${T.pad2(d.getMonth() + 1)}-${T.pad2(d.getDate())}`;
  return new Date(T.at(key, '00:00').getTime() + (d.getTime() - midnight.getTime()));
}

function createScriptableAdapter(sc) {
  const fm = sc.FileManager.local();
  const dir = fm.joinPath(fm.libraryDirectory(), 'nsysu-hud-cache');
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  const artDir = fm.joinPath(dir, 'art');
  // Gives up after `ms`, so one system call that never answers can't hold everything up.
  const within = (promise, ms, what) => (!sc.Timer ? promise : new Promise((resolve, reject) => {
    const timer = sc.Timer.schedule(ms, false, () => reject(new Error(`${what}太久沒有回應`)));
    const done = (fn) => (v) => { timer.invalidate(); fn(v); };
    Promise.resolve(promise).then(done(resolve), done(reject));
  }));
  const file = (key) => fm.joinPath(dir, `${key.replace(/[^a-z0-9_-]/gi, '_')}.json`);

  return {
    now: () => new Date(),

    async fetch(url, opts = {}) {
      const req = new sc.Request(url);
      req.timeoutInterval = opts.timeout || 12;
      req.headers = { Accept: 'application/json, text/plain, */*', ...(opts.headers || {}) };
      const body = await req.loadString();
      return { status: req.response ? req.response.statusCode : 200, body };
    },

    readCache(key) {
      const p = file(key);
      if (!fm.fileExists(p)) return null;
      try {
        return JSON.parse(fm.readString(p));
      } catch (e) {
        return null;
      }
    },

    writeCache(key, value) {
      try {
        fm.writeString(file(key), JSON.stringify(value));
      } catch (e) {
        console.log(`快取寫入失敗：${e}`);
      }
    },

    async calendarEvents(start, end) {
      const calendars = (await sc.Calendar.forEvents()).filter((c) => !isSkippedCalendar(c.title));
      if (!calendars.length) return [];
      const events = await sc.CalendarEvent.between(start, end, calendars);
      return events.map((e) => ({
        title: e.title,
        start: e.isAllDay ? sameDayInTaipei(e.startDate) : e.startDate,
        end: e.isAllDay ? sameDayInTaipei(e.endDate) : e.endDate,
        allDay: e.isAllDay,
        location: e.location || null,
        notes: e.notes || null,
        calendar: e.calendar ? e.calendar.title : null,
      }));
    },

    // Background pictures: kept on disk after the first download (raw bytes, not re-encoded).
    async image(name, url, opts = {}) {
      const p = fm.joinPath(artDir, name);
      if (!fm.fileExists(p)) {
        if (opts.cachedOnly) return null;
        const req = new sc.Request(url);
        req.timeoutInterval = opts.timeout || 12;
        const data = await req.load();
        if (!req.response || req.response.statusCode !== 200) throw new Error(`HTTP ${req.response ? req.response.statusCode : '?'}`);
        if (!fm.fileExists(artDir)) fm.createDirectory(artDir, true);
        fm.write(p, data);
      }
      try {
        const img = fm.readImage(p);
        if (img) return img;
      } catch (e) {
        // fall through: a broken file is removed and downloaded again next time
      }
      fm.remove(p);
      return null;
    },

    // A picture that is already on the phone, as a data URI for the in-app page.
    pictureUri(name) {
      const p = fm.joinPath(artDir, name);
      if (!sc.Data || !fm.fileExists(p)) return null;
      const data = sc.Data.fromFile(p);
      return data ? `data:image/${/png$/.test(name) ? 'png' : 'jpeg'};base64,${data.toBase64String()}` : null;
    },

    // Writes one event into the iPhone's default calendar (synced with Google like the rest of it).
    async addCalendarEvent(e) {
      const ev = new sc.CalendarEvent();
      ev.title = e.title;
      ev.startDate = e.start;
      ev.endDate = e.end;
      ev.isAllDay = !!e.allDay;
      if (e.location) ev.location = e.location;
      ev.calendar = await sc.Calendar.defaultForEvents();
      ev.save();
      return ev.calendar ? ev.calendar.title : null;
    },

    // Unfinished iPhone reminders due from a month ago until the end of tomorrow.
    async reminders(from, to) {
      const list = await sc.Reminder.incompleteDueBetween(from, to);
      return list.map((r) => ({ id: r.identifier, title: r.title, due: r.dueDateIncludesTime ? r.dueDate : sameDayInTaipei(r.dueDate), hasTime: r.dueDateIncludesTime, list: r.calendar ? r.calendar.title : null }));
    },

    // done = true ticks a reminder off, false brings it back.
    async completeReminder(id, from, to, done = true) {
      const list = done ? await sc.Reminder.incompleteDueBetween(from, to) : await sc.Reminder.completedDueBetween(from, to);
      const r = list.find((x) => x.identifier === id);
      if (!r) return false;
      r.isCompleted = done;
      r.save();
      return true;
    },

    // Rough position only (about 3 km), and only while the winter-break weather needs it.
    async location(opts = {}) {
      sc.Location.setAccuracyToThreeKilometers();
      const at = await within(sc.Location.current(), opts.timeout || 6000, '位置');
      const lat = Math.round(at.latitude * 100) / 100;
      const lng = Math.round(at.longitude * 100) / 100;
      let name = null;
      try {
        const g = (await within(sc.Location.reverseGeocode(lat, lng, 'zh_TW'), 4000, '地名'))[0];
        name = (g && (g.locality || g.subAdministrativeArea || g.administrativeArea)) || null;
      } catch (e) {
        // the name is only a label
      }
      return { lat, lng, name };
    },

    async pendingIds(prefix) {
      return (await sc.Notification.allPending()).map((n) => String(n.identifier)).filter((id) => id.startsWith(prefix));
    },

    async cancelNotifications(ids) {
      await sc.Notification.removePending(ids);
    },

    // iOS asks for permission when the first notification is scheduled, and only inside the app.
    async askNotifications() {
      const note = new sc.Notification();
      note.identifier = 'nsysu-hud-permission';
      note.title = 'NSYSU HUD';
      note.body = '提醒已經準備好';
      note.setTriggerDate(new Date(Date.now() + 30 * T.DAY_MS));
      await note.schedule();
      await sc.Notification.removePending([note.identifier]);
    },

    async scheduleNotification(n) {
      const note = new sc.Notification();
      note.identifier = n.id;
      note.title = n.title;
      note.body = n.body;
      note.threadIdentifier = 'nsysu-hud';
      if (n.url) note.openURL = n.url;
      if (n.sound) note.sound = n.sound; // silent without it: a phone in a pocket wouldn't even buzz
      note.setTriggerDate(n.at);
      await note.schedule();
    },

    async cancelNotification(id) {
      await sc.Notification.removePending([id]);
    },

    log(msg) {
      console.log(msg);
    },
  };
}

module.exports = { createScriptableAdapter };
}, {"../lib/time":"src/lib/time.js","./countdown":"src/widget/countdown.js"}],

"src/widget/agenda.js": [function (module, exports, require) {
'use strict';
// Everything on the calendar today and tomorrow, plus iPhone reminders that are due. Pure.

const T = require('../lib/time');
const C = require('./countdown');

// "工EC 3014" style noise that calendars sometimes add; keep locations short enough for one line.
function shortPlace(text) {
  const s = String(text || '').split(/[\n,，]/)[0].trim();
  return s.length > 16 ? `${s.slice(0, 15)}…` : s || null;
}

// A calendar entry that just repeats a class from courses.json (many people import their timetable).
function isClassCopy(ev, blocks) {
  if (ev.allDay || C.classifyTitle(ev.title).kind || /停課|調課|補課|報告|作業|討論|demo/i.test(ev.title)) return false;
  return (blocks || []).some((b) => {
    const c = b.course;
    const names = [c.name, c.short, c.nameEn, c.id].filter(Boolean);
    return Math.abs(ev.start - b.startAt) <= 15 * 60000 && names.some((n) => ev.title.includes(n));
  });
}

// events: raw calendar events; blocks: class blocks (with startAt) of that day.
function eventsOn(events, dateKey, now, blocks) {
  return (Array.isArray(events) ? events : [])
    .filter((e) => e && !C.isSkippedCalendar(e.calendar))
    .map((e) => C.normalizeEvent(e))
    .filter((e) => e && e.end > now && e.startKey <= dateKey && e.lastKey >= dateKey && !isClassCopy(e, blocks))
    .map((e) => ({ ...e, place: shortPlace(e.location), ongoing: e.start <= now }))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start || a.display.localeCompare(b.display));
}

// reminders: [{ id, title, due, hasTime, list }] → due today or earlier first, then tomorrow.
function dueReminders(reminders, now) {
  const today = T.dateKey(now);
  const tomorrow = T.addDays(today, 1);
  return (Array.isArray(reminders) ? reminders : [])
    .map((r) => {
      const due = r && T.parseTime(r.due);
      if (!r || !r.title || !due) return null;
      const key = T.dateKey(due);
      if (key > tomorrow) return null;
      return { id: String(r.id || r.title), title: String(r.title).trim(), due, hasTime: !!r.hasTime, dateKey: key, overdue: key < today || (!!r.hasTime && due < now), list: r.list || null };
    })
    .filter(Boolean)
    .sort((a, b) => a.due - b.due || a.title.localeCompare(b.title));
}

module.exports = { eventsOn, dueReminders, shortPlace, isClassCopy };
}, {"../lib/time":"src/lib/time.js","./countdown":"src/widget/countdown.js"}],

"src/widget/air.js": [function (module, exports, require) {
'use strict';
// Air quality from Open-Meteo (called from the phone, like the forecast).
// The number is a modelled US AQI, not a reading from an official station. Only the category
// name is shown: no health or medical advice anywhere.

const T = require('../lib/time');

const HOUR_MS = 3600000;

// Taiwan's six official AQI categories. `short` fits tight spots (5 characters at most) and the
// colours stay readable on a near-black background.
const LEVELS = [
  { key: 'good', label: '良好', short: '良好', color: '#30D158' },
  { key: 'moderate', label: '普通', short: '普通', color: '#FFD60A' },
  { key: 'sensitive', label: '對敏感族群不健康', short: '敏感族群', color: '#FF9F0A' },
  { key: 'unhealthy', label: '對所有族群不健康', short: '不健康', color: '#FF453A' },
  { key: 'veryUnhealthy', label: '非常不健康', short: '很不健康', color: '#BF5AF2' },
  { key: 'hazardous', label: '危害', short: '危害', color: '#D0476B' },
];
const LEVEL_MAX = [50, 100, 150, 200, 300]; // highest AQI of the first five; above that is 危害

function num(v) {
  return typeof v === 'number' && isFinite(v) ? v : null;
}

// Position in LEVELS (0–5), or null when there is no usable number.
function levelIndex(aqi) {
  const v = num(aqi);
  if (v == null || v < 0) return null;
  const i = LEVEL_MAX.findIndex((max) => Math.round(v) <= max);
  return i < 0 ? LEVEL_MAX.length : i;
}

function levelOf(aqi) {
  const i = levelIndex(aqi);
  return i == null ? null : LEVELS[i];
}

// { time, aqi, pm25 }, or null when the timestamp or the AQI itself is unusable.
function reading(t, aqi, pm25) {
  const time = T.parseTime(t);
  if (!time || levelIndex(aqi) == null) return null;
  return { time, aqi: Math.round(aqi), pm25: num(pm25) };
}

// { current, hours } or null. Every hour kept has a numeric aqi; only pm25 may be null.
function parseAir(json) {
  const h = (json && json.hourly) || {};
  const hours = (Array.isArray(h.time) ? h.time : [])
    .map((t, i) => reading(t, h.us_aqi && h.us_aqi[i], h.pm2_5 && h.pm2_5[i]))
    .filter(Boolean)
    .map(({ time, aqi, pm25 }) => {
      const p = T.parts(time);
      return { time, key: p.dateKey, hour: p.hh, aqi, pm25 };
    });
  const c = (json && json.current) || {};
  const current = reading(c.time, c.us_aqi, c.pm2_5);
  return current || hours.length ? { current, hours } : null;
}

// Is `now` within `ms` after the reading's timestamp?
function covers(r, now, ms) {
  const age = now - r.time;
  return age >= 0 && age < ms;
}

// The hour containing `now`; without it, the "current" reading while it is under 3 hours old.
function airNow(air, now) {
  if (!air) return null;
  const r = air.hours.find((h) => covers(h, now, HOUR_MS)) ||
    (air.current && covers(air.current, now, 3 * HOUR_MS) ? air.current : null);
  return r ? { aqi: r.aqi, pm25: r.pm25, level: levelOf(r.aqi), index: levelIndex(r.aqi) } : null;
}

// The worst hour left today, the current one included (the earliest one on a tie).
function airPeak(air, now) {
  if (!air) return null;
  const today = T.dateKey(now);
  const left = air.hours.filter((h) => h.key === today && now - h.time < HOUR_MS);
  if (!left.length) return null;
  const top = left.reduce((a, b) => (b.aqi > a.aqi ? b : a));
  return { aqi: top.aqi, hour: top.hour, level: levelOf(top.aqi) };
}

module.exports = { parseAir, levelOf, airNow, airPeak };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/app.js": [function (module, exports, require) {
'use strict';
// Full dashboard shown when the widget is tapped (runs inside the Scriptable app) — a native UITable
// with segment-style tabs.

const T = require('../lib/time');
const M = require('../lib/macro');
const K = require('./stocks');
const F = require('./feeds');
const W = require('./weather');
const S = require('./schedule');
const { dayInfo } = require('./semester');
const A = require('./activities-view');
const { NAMES: STYLE_NAMES, rotationOf } = require('./rotation');
const { shortTitle } = require('./notice-view');

const TABS = [
  ['agenda', '行程'],
  ['schedule', '課表'],
  ['stocks', '台股'],
  ['youbike', '單車'],
  ['notices', '公告'],
  ['activities', '活動'],
  ['weather', '天氣'],
  ['settings', '設定'],
];

// Names used by the widget's links → tabs here.
const TAB_FOR = { main: 'agenda', agenda: 'agenda', class: 'schedule', stocks: 'stocks', weather: 'weather' };

function createApp(deps) {
  const { sc, theme } = deps;
  const table = new sc.UITable();
  table.showSeparators = true;
  const wanted = TAB_FOR[deps.initialTab] || deps.initialTab;
  const state = { tab: TABS.some(([k]) => k === wanted) ? wanted : 'agenda', youbike: null, youbikeLoading: false, showHidden: false };

  const header = (title, subtitle) => {
    const r = new sc.UITableRow();
    r.isHeader = true;
    r.height = subtitle ? 56 : 40;
    const c = subtitle ? r.addText(title, subtitle) : r.addText(title);
    c.titleFont = sc.Font.boldSystemFont(subtitle ? 22 : 17);
    if (subtitle) {
      c.subtitleFont = sc.Font.systemFont(13);
      c.subtitleColor = theme('secondary');
    }
    table.addRow(r);
    return r;
  };

  const section = (title) => {
    const r = new sc.UITableRow();
    r.height = 34;
    r.backgroundColor = theme('card');
    const c = r.addText(title);
    c.titleFont = sc.Font.semiboldSystemFont(13);
    c.titleColor = theme('secondary');
    table.addRow(r);
  };

  // item = { title, subtitle, value, valueColor, titleColor, onSelect, height }
  const item = (o) => {
    const r = new sc.UITableRow();
    r.height = o.height || (o.subtitle ? 58 : 44);
    r.cellSpacing = 8;
    const left = o.subtitle ? r.addText(o.title, o.subtitle) : r.addText(o.title);
    left.titleFont = o.bold ? sc.Font.semiboldSystemFont(15) : sc.Font.systemFont(15);
    left.titleColor = theme(o.titleColor || 'primary');
    left.subtitleFont = sc.Font.systemFont(12);
    left.subtitleColor = theme('secondary');
    left.widthWeight = o.value ? 70 : 100;
    if (o.value) {
      const right = o.valueSub ? r.addText(o.value, o.valueSub) : r.addText(o.value);
      right.rightAligned();
      right.widthWeight = 30;
      right.titleFont = sc.Font.semiboldSystemFont(15);
      right.titleColor = theme(o.valueColor || 'secondary');
      right.subtitleFont = sc.Font.systemFont(11);
      right.subtitleColor = theme('secondary');
    }
    if (o.onSelect) {
      r.onSelect = o.onSelect;
      r.dismissOnSelect = false;
    }
    table.addRow(r);
    return r;
  };

  const note = (text) => item({ title: text, titleColor: 'gray' });

  const tabsRow = () => {
    const r = new sc.UITableRow();
    r.height = 44;
    for (const [key, label] of TABS) {
      const b = r.addButton(label);
      b.centerAligned();
      b.titleColor = key === state.tab ? theme('blue') : theme('secondary');
      b.titleFont = key === state.tab ? sc.Font.boldSystemFont(15) : sc.Font.systemFont(15);
      b.onTap = () => {
        state.tab = key;
        render();
      };
      b.dismissOnTap = false;
    }
    table.addRow(r);
  };

  const alertBox = async (title, message) => {
    const a = new sc.Alert();
    a.title = title;
    a.message = message;
    a.addAction('好');
    await a.presentAlert();
  };

  // ------------------------------------------------------------ tabs

  // Asks what to do with a list item; ticking it off also completes an iPhone reminder.
  async function itemMenu(i, details) {
    const a = new sc.Alert();
    a.title = i.title;
    a.message = details;
    const acts = [];
    if (i.url) { a.addAction('打開網頁'); acts.push(() => sc.Safari.open(i.url)); }
    if (i.canDone && deps.markDone) { a.addAction('標成完成'); acts.push(() => deps.markDone(i.id)); }
    if (!acts.length) {
      a.addAction('好');
      await a.presentAlert();
      return;
    }
    a.addCancelAction('取消');
    const n = await a.presentAlert();
    if (n >= 0 && acts[n]) await acts[n]();
  }

  // 「微積分小考 下週三早上十點」 → the calendar
  async function quickAdd() {
    const a = new sc.Alert();
    a.title = '新增考試、作業';
    a.message = '直接打一句話，例如「微積分小考 下週三早上十點」';
    a.addTextField('科目、類型、日期、時間', '');
    a.addAction('看看');
    a.addCancelAction('取消');
    if ((await a.presentAlert()) < 0) return;
    const draft = deps.parseAdd(a.textFieldValue(0));
    if (!draft.ok) { await alertBox('還差一點', draft.missing.includes('date') ? '看不出是哪一天，日期寫「下週三」或「3/12」都可以。' : '看不出要加什麼。'); return; }
    const b = new sc.Alert();
    b.title = draft.title;
    b.message = draft.say;
    b.addAction('加進行事曆');
    b.addCancelAction('取消');
    if ((await b.presentAlert()) < 0) return;
    const r = await deps.addEvent(draft);
    await alertBox(r.ok ? '加好了' : '沒有加成功', r.message);
  }

  function agendaTab(ctx) {
    const f = ctx.focus;
    if (deps.parseAdd) item({ title: '＋ 新增考試、作業', titleColor: 'blue', onSelect: () => quickAdd() });
    const raw = new Map(ctx.countdown.items.map((e) => [`cal:${e.title}|${e.startKey}`, e]));
    const all = f.items.filter((i) => i.kind !== 'macro'); // they have their own section below
    const h = f.hero;
    if (h.id && !all.some((i) => i.id === h.id)) {
      const key = T.addDays(ctx.today, h.days || 0);
      all.unshift({ id: h.id, title: h.title, when: h.unit === '天' ? `${h.big} 天後` : h.when, dateText: T.mdw(key), place: h.place, note: h.placeNote, color: h.color, days: h.days || 0, at: h.target || T.at(key, '00:00'), kind: h.kind, url: h.url, canDone: !['exam', 'class', 'now', 'term', 'opening'].includes(h.kind), first: true });
    }
    const show = (i) => {
      const e = raw.get(i.id);
      const range = e ? (e.allDay ? `${T.mdw(e.startKey)}${e.lastKey !== e.startKey ? `–${T.mdw(e.lastKey)}` : ''}（全天）` : `${T.mdw(e.startKey)} ${T.hm(e.start)}–${T.hm(e.end)}`) : i.when;
      const sub = [i.days >= 2 ? i.dateText : null, i.place, i.note, i.tentative ? '日期未確定' : null].filter(Boolean).join(' · ');
      item({
        title: i.title,
        subtitle: sub || null,
        value: i.when.replace(/^(?:今天|明天) (?=\d)/, ''),
        valueColor: i.color,
        bold: !!i.first,
        titleColor: i.tentative ? 'gray' : 'primary',
        onSelect: () => itemMenu(i, [range, i.place ? `地點：${i.place}${i.note === '平常教室' ? '（平常上課的教室）' : ''}` : null, e && e.calendar ? `行事曆：${e.calendar}` : null, e && e.notes ? `\n${e.notes}` : null].filter(Boolean).join('\n')),
      });
    };
    if (ctx.countdown.error) note(ctx.countdown.error);
    const groups = [['今天', all.filter((i) => i.days <= 0)], ['明天', all.filter((i) => i.days === 1)], ['接下來', all.filter((i) => i.days > 1)]];
    for (const [name, list] of groups) {
      if (!list.length && name !== '今天') continue;
      section(`${name}${name === '接下來' ? '' : ` ${T.mdw(name === '今天' ? ctx.today : ctx.tomorrow)}`}${list.length ? ` · ${list.length} 項` : ''}`);
      if (!list.length) note('今天沒有安排');
      list.sort((x, y) => x.at - y.at).slice(0, 40).forEach(show);
    }
    section('美股大事（台北時間）');
    const events = M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 6);
    if (!events.length) note('config/macro-events.json 沒有之後的事件');
    for (const e of events) {
      const days = M.daysUntil(e.time, ctx.now);
      item({
        title: e.title,
        subtitle: `${M.whenText(e.time)}${e.confirmed === false ? ' · 預估，尚未正式公布' : ''}`,
        value: days <= 0 ? '今天' : days === 1 ? '明天' : `${days} 天`,
      });
    }
  }

  function scheduleTab(ctx) {
    const st = ctx.status;
    section(`今天 ${T.mdw(ctx.today)}${ctx.todayInfo.exam ? ` · ${ctx.todayInfo.exam.label}` : ''}`);
    if (!ctx.todayInfo.classDay) note(`今天沒有課（${ctx.todayInfo.offLabel || '放假'}）`);
    else if (!st.blocks.length) note('今天沒有課');
    for (const b of st.blocks) {
      const now = st.current && st.current.startMin === b.startMin && st.current.course.id === b.course.id;
      item({
        title: `${b.start}–${b.end}  ${b.course.name}`,
        subtitle: `${b.course.room}${b.course.roomChanged ? `（原 ${b.course.configRoom}，已異動）` : ''} · ${b.course.teacher || ''}`,
        titleColor: b.endAt <= ctx.now ? 'gray' : 'primary',
        value: now ? `剩 ${st.current.minutesLeft} 分` : b.endAt <= ctx.now ? '已下課' : '',
        valueColor: now ? 'blue' : 'gray',
      });
    }
    if (st.next && st.next.dateKey !== ctx.today) {
      item({ title: `下一堂：${st.next.rel} ${st.next.start} ${st.next.course.short || st.next.course.name}`, subtitle: st.next.course.room, titleColor: 'secondary' });
    }
    const monday = T.weekStart(ctx.today);
    section(`本週課表（${T.md(monday)}–${T.md(T.addDays(monday, 4))}）`);
    for (let i = 0; i < 5; i++) {
      const key = T.addDays(monday, i);
      const info = dayInfo(key, ctx.cfg.semester || {});
      const blocks = S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {});
      const text = blocks.length ? blocks.map((b) => `${b.start} ${b.course.short || b.course.name}`).join('、') : info.offLabel || '沒有課';
      item({ title: `週${T.weekdayName(key)} ${T.md(key)}${info.exam ? ' · 考試週' : ''}`, subtitle: text, titleColor: key === ctx.today ? 'blue' : 'primary' });
    }
    const changes = (ctx.courseState && ctx.courseState.changes) || [];
    if (changes.length) {
      section('最近的課程異動');
      for (const c of changes.slice(0, 5)) item({ title: c.message, subtitle: `${T.mdw(T.dateKey(T.parseTime(c.at)))} 偵測到`, titleColor: 'orange' });
    }
  }

  function stocksTab(ctx) {
    const s = ctx.stocks;
    const dates = (ctx.market && ctx.market.events) || [];
    if (dates.length) {
      section('台股日程');
      for (const e of dates) item({ title: e.title, subtitle: e.note === T.mdw(e.key) ? null : e.note, value: T.mdw(e.key), valueColor: 'secondary' });
    }
    section(`台股觀察清單 · ${s.status.label || '—'}`);
    if (!s.ok) {
      note(`台股資料暫時抓不到${s.error ? `（${s.error}）` : ''}`);
      return;
    }
    const stockItem = (q, name) => item({
      title: `${name || q.name}  ${q.code}`,
      subtitle: `成交量 ${K.formatVolume(q.volume)}${q.priceSource !== 'trade' ? ` · 參考價（${{ bid: '買一', ask: '賣一', prev: '昨收' }[q.priceSource]}）` : ''}`,
      value: K.formatPrice(q.price),
      valueSub: `${K.formatPct(q.changePct)}${K.limitText(q.limit) ? ` ${K.limitText(q.limit)}` : ''}`,
      valueColor: K.trendColor(q.changePct),
    });
    for (const q of s.pinned) stockItem(q);
    if (s.index) item({ title: `${s.index.name}`, subtitle: `昨收 ${K.formatPrice(s.index.prev)}`, value: K.formatPrice(s.index.price), valueSub: K.formatPct(s.index.changePct), valueColor: K.trendColor(s.index.changePct) });
    const wl = ctx.cfg.watchlist || {};
    (wl.themes || []).forEach((theme, i) => {
      const sum = s.themes[i];
      section(`${theme.name}　平均 ${K.formatPct(sum && sum.avg)}`);
      for (const st of theme.stocks) {
        const q = s.quotes[st.code];
        if (q) stockItem(q, st.name);
        else item({ title: `${st.name}  ${st.code}`, subtitle: '沒有資料', titleColor: 'gray' });
      }
    });
    note('紅漲綠跌 · 資料來自證交所基本市況報導，僅供參考。');
  }

  function youbikeTab(ctx) {
    const live = state.youbike;
    const usingLive = !!(live && live.stations && live.stations.length);
    const stations = usingLive ? live.stations : [];
    section(usingLive ? `即時資料 · ${live.updatedAt ? T.hm(T.parseTime(live.updatedAt)) : ''}${live.fromCache ? '（2 分鐘內的快取）' : ''}` : '即時資料');
    if (state.youbikeLoading) note('正在抓即時資料（約 6 MB）…');
    if (live && live.error) note(`即時資料抓不到：${live.error}`);
    if (!stations.length && !state.youbikeLoading) note('沒有 YouBike 資料');
    const sorted = stations.slice().sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite));
    for (const st of sorted) {
      const upd = F.stationUpdatedAt(st, live);
      const stale = F.isStationStale(st, live, ctx.now);
      item({
        title: `${st.favorite ? '★ ' : ''}${F.shortStationName(st.name)}`,
        subtitle: `可還 ${st.docks == null ? '—' : st.docks} · 共 ${st.total == null ? '—' : st.total} 位${upd ? ` · ${T.hm(upd)} 更新` : ''}${st.status != null && st.status !== 1 ? ' · 暫停營運' : ''}`,
        value: `可借 ${st.bikes == null ? '—' : st.bikes}`,
        valueColor: stale ? 'gray' : st.bikes <= 2 ? 'orange' : 'primary',
        titleColor: stale ? 'gray' : 'primary',
      });
    }
    item({ title: '重新抓即時資料', titleColor: 'blue', onSelect: () => loadYoubike(true) });
  }

  function noticesTab(ctx) {
    const n = ctx.notices;
    const every = F.sortedNotices(n.feed);
    const list = every.filter((x) => !x.hidden);
    const hidden = every.filter((x) => x.hidden);
    const recent = new Set(n.recent.map((x) => x.id));
    if (n.deadlines && n.deadlines.length) {
      section('快截止的公告');
      for (const x of n.deadlines.slice(0, 8)) item({ title: x.short, subtitle: x.group, value: `${T.md(x.deadline)} 截止`, valueColor: T.diffDays(ctx.today, x.deadline) <= 2 ? 'orange' : 'secondary', onSelect: () => sc.Safari.open(x.url) });
    }
    section(`公告（${list.length} 則${n.checkedAt ? ` · ${T.hm(n.checkedAt)} 檢查` : ''}）`);
    if (!n.feed) note(n.missing ? '公告資料還沒建立（GitHub Actions 第一次執行後就會有）' : '公告資料暫時抓不到');
    for (const e of (n.feed && n.feed.errors) || []) note(`⚠︎ ${e.name || e.source}：${e.message}`);
    for (const x of list.slice(0, 80)) {
      item({
        title: `${recent.has(x.id) ? '🆕 ' : ''}${x.title}`,
        subtitle: `${x.group}${x.unit ? `・${x.unit}` : ''}${x.date ? ` · ${x.date.replace(/-/g, '/')}` : ''}`,
        value: x.deadline ? `${T.md(x.deadline)} 截止` : null,
        valueColor: 'secondary',
        onSelect: () => sc.Safari.open(x.url),
        height: 64,
      });
    }
    if (hidden.length) {
      section(`收起來的公告（${hidden.length} 則）`);
      item({ title: state.showHidden ? '收合' : '展開看看', subtitle: '碩博士班、替代役、徵才等，不推播也不放小工具', titleColor: 'blue', onSelect: () => { state.showHidden = !state.showHidden; render(); } });
      if (state.showHidden) for (const x of hidden.slice(0, 40)) item({ title: shortTitle(x.title), subtitle: `${x.group}${x.date ? ` · ${x.date.replace(/-/g, '/')}` : ''}`, titleColor: 'secondary', onSelect: () => sc.Safari.open(x.url) });
    }
  }

  function activitiesTab(ctx) {
    const a = ctx.activities;
    section('EEARS 活動（14 天內）');
    if (!a.feed) {
      note('活動資料還沒建立或暫時抓不到');
      return;
    }
    if (a.opening) item({ title: `🔔 ${T.mdw(T.dateKey(a.opening.openAt))}${T.hm(a.opening.openAt)} 開放預約`, subtitle: `${a.opening.name} ${T.mdw(a.opening.dateKey)}${a.opening.start}`, titleColor: 'orange' });
    if (!a.upcoming.length) note('14 天內沒有場次');
    const booking = ((a.feed && a.feed.source) || '').replace(/\/api\/?$/, '/events');
    for (const s of a.upcoming) {
      const opened = !s.openAt || s.openAt <= ctx.now;
      const when = `${T.mdw(s.dateKey)}${s.start}${s.end ? `–${s.end}` : ''}`;
      const extra = s.declined ? '這次不去' : s.conflict ? `跟「${s.conflict}」衝堂` : opened ? '' : `${T.mdw(T.dateKey(s.openAt))}${T.hm(s.openAt)} 開放預約`;
      item({
        title: s.name,
        subtitle: [when, s.location, extra].filter(Boolean).join(' · '),
        titleColor: s.conflict ? 'gray' : 'primary',
        value: A.spotsText(s) || (opened ? '' : '未開放'),
        valueColor: s.avail === 0 ? 'gray' : s.avail != null && s.avail <= 3 ? 'orange' : 'secondary',
        onSelect: booking ? () => sc.Safari.open(booking) : null,
      });
    }
  }

  function weatherTab(ctx) {
    const w = ctx.weather;
    section(`${ctx.place && ctx.place.name ? `${ctx.place.name}（現在的位置）` : ctx.cfg.location.name}天氣${w.fetchedAt ? ` · ${T.hm(w.fetchedAt)} 更新` : ''}`);
    if (!w.ok) {
      note(`天氣暫時抓不到${w.error ? `（${w.error}）` : ''}`);
      return;
    }
    if (w.current) item({ title: `現在 ${Math.round(w.current.temp)}° ${w.current.text}`, subtitle: w.current.apparent != null ? `體感 ${Math.round(w.current.apparent)}°` : null, bold: true });
    const u = w.umbrellaToday;
    if (u) item({ title: u.need ? `要帶傘：${W.rangeText(u.range)} 最可能下雨` : '到 20:00 不用帶傘', subtitle: `降雨機率最高 ${u.maxPop}%`, titleColor: u.need ? 'orange' : 'primary' });
    if (w.sun) item({ title: w.sun.text, titleColor: w.sun.kind === 'strong' ? 'orange' : 'primary' });
    if (ctx.airNow) item({ title: `空氣品質：${ctx.airNow.level.label}`, subtitle: `AQI ${ctx.airNow.aqi}${ctx.airNow.pm25 != null ? ` · PM2.5 ${Math.round(ctx.airNow.pm25)}` : ''}（模式推估，不是測站實測）` });
    if (ctx.sun) item({ title: `${ctx.sun.next === 'sunset' ? '日落' : '日出'} ${T.hm(ctx.sun.nextAt)}`, subtitle: ctx.sun.cloud != null ? `雲量約 ${Math.round(ctx.sun.cloud)}%` : null });
    const plan = w.notification;
    if (plan) item({ title: plan.action === 'schedule' ? `已排 ${plan.dayWord} 07:30 帶傘提醒` : '明早不需要帶傘提醒', titleColor: 'secondary' });
    section('逐時預報（溫度 · 降雨機率 · 雨量 · UV）');
    const hours = W.hoursBetween(w.wx, ctx.now, new Date(ctx.now.getTime() + 24 * 3600000));
    for (const h of hours) {
      const d = W.describeCode(h.code, h.isDay);
      item({
        title: `${h.key === ctx.today ? '' : '明天 '}${T.pad2(h.hour)}:00  ${d.text}`,
        subtitle: `降雨 ${h.pop == null ? '—' : h.pop}% · ${h.precip == null ? '—' : h.precip} mm · UV ${h.uv == null ? '—' : Math.round(h.uv)}`,
        value: `${Math.round(h.temp)}°`,
        valueColor: W.isWet(h) ? 'blue' : 'primary',
        height: 50,
      });
    }
  }

  function settingsTab(ctx) {
    if (deps.previewWidget) {
      section(`大尺寸小工具的風格（今天：${STYLE_NAMES[deps.styleName ? deps.styleName() : ''] || '—'}）`);
      const looks = rotationOf(ctx.cfg.styles);
      for (let k = 0; k < looks.length; k += 4) {
        const r = new sc.UITableRow();
        r.height = 44;
        for (const name of looks.slice(k, k + 4)) {
          const b = r.addButton(STYLE_NAMES[name]);
          b.centerAligned();
          b.titleColor = theme('blue');
          b.titleFont = sc.Font.systemFont(15);
          b.dismissOnTap = false;
          b.onTap = () => deps.previewWidget(name);
        }
        table.addRow(r);
      }
      if (deps.nextStyle) item({ title: '今天換下一套', subtitle: '小工具上的刷子按鈕也可以換；每天零點會自動換', titleColor: 'blue', onSelect: () => deps.nextStyle() });
      item({ title: '預覽深夜版', titleColor: 'blue', onSelect: () => deps.previewWidget('night') });
      item({ title: '預覽中尺寸', titleColor: 'blue', onSelect: () => deps.previewWidget('medium') });
      item({ title: '預覽小尺寸', titleColor: 'blue', onSelect: () => deps.previewWidget('small') });
    }
    if (deps.flags) {
      section('開關');
      const fl = deps.flags();
      const sw = (key, title, subtitle) => item({ title, subtitle, value: fl[key] ? '開' : '關', valueColor: fl[key] ? 'blue' : 'gray', onSelect: () => deps.toggleFlag(key) });
      sw('remindersOn', '顯示 iPhone 提醒事項', '到期的提醒事項會出現在行程裡，按圓圈就完成');
      sw('locationOn', '寒假天氣跟著我走', '只在寒假用大概位置（約 3 公里）查天氣');
      sw('tapOpensApp', '小工具按鈕改成打開 App', '按了沒反應時再打開');
      sw('classicLarge', '大尺寸改回原本的版面', '不想每天換風格，或畫面怪怪的時候再打開');
      if (deps.settings) {
        const st = deps.settings();
        section('提醒和自動換畫面');
        const auto = (key, title, subtitle) => item({ title, subtitle, value: st.off[key] ? '關' : '開', valueColor: st.off[key] ? 'gray' : 'blue', onSelect: () => deps.saveSettings({ off: { ...st.off, [key]: !st.off[key] } }) });
        auto('leave', '該出門了', '每天第一堂或考試，算好走路時間提醒');
        auto('select', '選課提醒', '開始前 10 分鐘、截止前 1 小時');
        auto('sunset', '夕陽預報', '70 分以上，日落前 40 分鐘');
        auto('close', '收盤小卡', '收盤後第一次更新時傳一則');
        auto('word', '天氣一句話', '前一晚 20:30，明天特別不一樣才傳');
        auto('autoStyle', '風格跟著日子換', '考試前換成打王，節日換成當天的畫面');
        const campus = ctx.cfg.campus || { dorms: {} };
        const dorms = Object.keys(campus.dorms);
        const dorm = st.dorm || campus.defaultDorm;
        item({ title: '我住在', subtitle: '用來算走到教室要幾分鐘', value: campus.dorms[dorm] || '—', valueColor: 'blue', onSelect: () => deps.saveSettings({ dorm: dorms[(dorms.indexOf(dorm) + 1) % dorms.length] }) });
        section('其他開關');
      }
      const done = Object.keys(ctx.done || {}).length;
      if (done) item({ title: `恢復已完成的 ${done} 項`, subtitle: '只影響小工具，不會動到 iPhone 提醒事項', titleColor: 'blue', onSelect: () => deps.clearDone() });
    }
    statusRows(ctx);
  }

  // How the last large-widget run went; a screenshot of this is enough to find a problem.
  function statusRows(ctx) {
    const e = deps.lastRun && deps.lastRun();
    const r = e && e.json;
    const at = e && T.parseTime(e.savedAt);
    if (deps.flags && deps.flags().notifyFailed) item({ title: '通知沒有打開', subtitle: '到 iPhone 設定 → Scriptable → 通知 打開，上課和考試提醒才會出現', titleColor: 'orange' });
    section('大尺寸小工具的狀態');
    if (!r || !at) {
      note('還沒在主畫面上畫過');
      return;
    }
    const day = T.dateKey(at) === ctx.today ? '' : `${T.md(T.dateKey(at))} `;
    const name = STYLE_NAMES[r.style] || '沒有畫出來';
    item({
      title: r.problem ? '上次有問題，請把這一頁截圖給 Claude' : `${day}${T.hm(at)} 更新正常`,
      subtitle: [r.problem, name, r.missingArt ? `少 ${r.missingArt} 張背景圖（下次再下載）` : null, Number.isFinite(r.ms) ? `${(r.ms / 1000).toFixed(1)} 秒` : null].filter(Boolean).join(' · '),
      titleColor: r.problem ? 'orange' : 'primary',
      height: r.problem ? 76 : 58,
    });
  }

  // ------------------------------------------------------------ footer

  function footer(ctx) {
    section('其他');
    if (deps.refresh) item({ title: '重新抓所有資料', titleColor: 'blue', onSelect: () => deps.refresh() });
    if (deps.updateScript) item({ title: '立即更新主程式與設定', subtitle: '平常一天自動檢查一次', titleColor: 'blue', onSelect: () => deps.updateScript() });
    const src = ctx.cfg._sources || {};
    const builtin = Object.keys(src).filter((k) => src[k] === 'builtin');
    item({
      title: `NSYSU HUD ${deps.version || ''}`,
      subtitle: builtin.length ? `設定檔使用內建版本：${builtin.join('、')}` : `模式：${ctx.mode.reason.startsWith(ctx.mode.title) ? ctx.mode.reason : `${ctx.mode.title}（${ctx.mode.reason}）`}`,
      titleColor: 'secondary',
    });
  }

  async function loadYoubike(force) {
    if (state.youbikeLoading) return;
    state.youbikeLoading = true;
    render();
    try {
      state.youbike = await deps.loadLiveYoubike({ forceRefresh: !!force });
    } catch (e) {
      state.youbike = { stations: [], error: e.message };
    }
    state.youbikeLoading = false;
    render();
  }

  const TAB_RENDER = { agenda: agendaTab, schedule: scheduleTab, stocks: stocksTab, youbike: youbikeTab, notices: noticesTab, activities: activitiesTab, weather: weatherTab, settings: settingsTab };

  function render() {
    const ctx = deps.getContext();
    table.removeAllRows();
    header('NSYSU HUD', `${ctx.mode.title} · ${T.mdw(ctx.today)} ${T.hm(ctx.now)}`);
    tabsRow();
    try {
      TAB_RENDER[state.tab](ctx);
    } catch (e) {
      note(`這一頁暫時無法顯示：${e.message}`);
    }
    footer(ctx);
    table.reload();
    if (state.tab === 'youbike' && !state.youbike && !state.youbikeLoading) loadYoubike(false);
  }

  return {
    table,
    state,
    render,
    loadYoubike,
    async present() {
      render();
      await table.present(true);
    },
  };
}

module.exports = { createApp, TABS, TAB_FOR };
}, {"../lib/time":"src/lib/time.js","../lib/macro":"src/lib/macro.js","./stocks":"src/widget/stocks.js","./feeds":"src/widget/feeds.js","./weather":"src/widget/weather.js","./schedule":"src/widget/schedule.js","./semester":"src/widget/semester.js","./activities-view":"src/widget/activities-view.js","./rotation":"src/widget/rotation.js","./notice-view":"src/widget/notice-view.js"}],

"src/widget/art.js": [function (module, exports, require) {
'use strict';
// Background pictures live in the repo's art/ folder. The phone downloads the one it needs, keeps it,
// and every style still looks fine without it (a gradient instead).

const C = require('./constants');

const NAME_RE = /^[a-z0-9-]+\.(?:jpg|png)$/;

// → { 'aurora-1.jpg': Image | undefined }
async function loadArt(adapter, names, opts = {}) {
  const out = {};
  if (!adapter.image) return out;
  await Promise.all([...new Set(names || [])].filter((n) => NAME_RE.test(n)).map(async (name) => {
    try {
      const img = await adapter.image(name, `${C.RAW_BASE}/art/${name}`, opts);
      if (img) out[name] = img;
    } catch (e) {
      if (adapter.log) adapter.log(`背景圖 ${name} 讀不到：${e.message}`);
    }
  }));
  return out;
}

module.exports = { loadArt };
}, {"./constants":"src/widget/constants.js"}],

"src/widget/bar.js": [function (module, exports, require) {
'use strict';
// The row of buttons along the bottom of the large widget. On the main view it opens a page, changes
// the style or refreshes; on a page it switches between pages. The tools page has an icon. `look` adapts it to the style.

const HIDDEN = require('./hidden');

const TABS = [['main', '重點'], ['agenda', '行程'], ['class', '課表'], ['stocks', '台股'], ['weather', '天氣']];
const HEIGHT = 28;

/**
 * look: { bg, fg, onBg, onFg, r, font } — hex strings may carry alpha as [hex, alpha]
 * env:  { tab, link(tab) }
 */
function addBar(ui, w, env, look = {}) {
  const col = (v, d) => { const x = v || d; return Array.isArray(x) ? ui.c(...x) : ui.c(x); };
  const bg = col(look.bg, ['#FFFFFF', 0.13]);
  const fg = col(look.fg, ['#FFFFFF', 0.86]);
  const onBg = col(look.onBg, '#FFFFFF');
  const onFg = col(look.onFg, '#111111');
  const r = look.r == null ? HEIGHT / 2 : look.r;
  const line = ui.row(w, { gap: 5, h: HEIGHT });
  const main = env.tab === 'main';
  const cell = (id, label, draw, on, width) => {
    const s = ui.row(line, { h: HEIGHT, w: width || 0, r, bg: on ? onBg : bg });
    if (!width) ui.fill(s);
    draw(s, on ? onFg : fg);
    if (!width) ui.fill(s);
    const tab = id.startsWith('tab:') ? id.slice(4) : '';
    ui.tap(s, { id }, label, env.link(tab));
  };
  for (const [tab, name] of TABS) {
    if (main && tab === 'main') continue;
    cell(`tab:${tab}`, name, (s, f) => ui.text(s, name, 12.5, f, { weight: 'semibold', scale: 0.8 }), tab === env.tab);
  }
  const symbol = (id, label, name, on) => cell(id, label, (s, f) => { ui.fill(s); ui.icon(s, name, 14, f); ui.fill(s); }, on, 32);
  if (!HIDDEN.has('tools')) symbol('tab:tools', '工具', 'timer', env.tab === 'tools');
  if (main) symbol('style:next', '換風格', 'paintbrush.fill', false);
  symbol('refresh', '重新整理', 'arrow.clockwise', false);
  return line;
}

module.exports = { addBar, TABS, HEIGHT };
}, {"./hidden":"src/widget/hidden.js"}],

"src/widget/close-card.js": [function (module, exports, require) {
'use strict';
// 收盤小卡: one notification after the market closes, with the index, 台積電 and the five themes.
// Numbers only: no advice, no judgement. Pure.

const T = require('../lib/time');
const K = require('./stocks');

const FROM = 13 * 60 + 33; // the index has its last value a few minutes after 13:30
const UNTIL = 16 * 60; // later than this it would be old news

const signed = (p) => (p == null ? '—' : K.formatPct(p));

function closeCard(ctx) {
  const s = ctx.stocks;
  const m = T.parts(ctx.now).minutes;
  if (!s || !s.ok || !s.status.todayTraded || s.status.open || m < FROM || m > UNTIL) return null;
  const main = [s.index, ...s.pinned].filter(Boolean);
  // Quotes fetched while the closing auction was still running are not the close.
  if (!main.length || main.some((q) => q.price == null || String(q.time || '') < '13:30')) return null;
  const line = (q) => `${q === s.index ? '加權' : q.name}　${K.formatPrice(q === s.index ? Math.round(q.price) : q.price)}　${signed(q.changePct)}`;
  const themes = s.themes.filter((t) => t.avg != null).map((t) => `${t.name.replace('高壓', '')} ${signed(t.avg)}`);
  const pairs = [];
  for (let i = 0; i < themes.length; i += 2) pairs.push(themes.slice(i, i + 2).join('　'));
  return { id: 'nsysu-hud-close', key: ctx.today, title: `收盤　${T.mdw(ctx.today)}`, body: [...main.map(line), ...pairs].join('\n'), tab: 'stocks' };
}

module.exports = { closeCard, FROM, UNTIL };
}, {"../lib/time":"src/lib/time.js","./stocks":"src/widget/stocks.js"}],

"src/widget/config-defaults.js": [function (module, exports, require) {
'use strict';
// Build-time snapshot of config/*.json, used only when the phone has never downloaded the configs.

module.exports = {
  courses: require('../../config/courses.json'),
  semester: require('../../config/semester.json'),
  location: require('../../config/location.json'),
  watchlist: require('../../config/watchlist.json'),
  'macro-events': require('../../config/macro-events.json'),
  youbike: require('../../config/youbike.json'),
  styles: require('../../config/styles.json'),
  campus: require('../../config/campus.json'),
  foods: require('../../config/foods.json'),
  'courses-next': require('../../config/courses-next.json'),
  'semester-next': require('../../config/semester-next.json'),
};
}, {"../../config/courses.json":"config/courses.json","../../config/semester.json":"config/semester.json","../../config/location.json":"config/location.json","../../config/watchlist.json":"config/watchlist.json","../../config/macro-events.json":"config/macro-events.json","../../config/youbike.json":"config/youbike.json","../../config/styles.json":"config/styles.json","../../config/campus.json":"config/campus.json","../../config/foods.json":"config/foods.json","../../config/courses-next.json":"config/courses-next.json","../../config/semester-next.json":"config/semester-next.json"}],

"src/widget/constants.js": [function (module, exports, require) {
'use strict';

const REPO = 'andrewlin9697/nsysu-hud';
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main`;
const PAGES_BASE = 'https://andrewlin9697.github.io/nsysu-hud';

module.exports = {
  REPO,
  RAW_BASE,
  PAGES_BASE,
  BUNDLE_URL: `${RAW_BASE}/dist/NSYSU-HUD.js`,
  REPO_URL: `https://github.com/${REPO}`,
  CONFIG_NAMES: ['courses', 'semester', 'location', 'watchlist', 'macro-events', 'youbike', 'styles', 'campus', 'foods', 'courses-next', 'semester-next'],
  CONFIG_TTL_MIN: 6 * 60,
};
}, {}],

"src/widget/context.js": [function (module, exports, require) {
'use strict';
// Turns raw inputs (configs + fetched data) into everything the layouts need. Pure.

const T = require('../lib/time');
const M = require('../lib/macro');
const { dayInfo, termProgress, breakNameOf } = require('./semester');
const S = require('./schedule');
const C = require('./countdown');
const W = require('./weather');
const K = require('./stocks');
const F = require('./feeds');
const { selectMode } = require('./mode');
const A = require('./activities-view');
const G = require('./agenda');
const N = require('./notice-view');
const Q = require('./air');
const D = require('./market');
const { buildFocus, describe } = require('./focus');
const { leaveInfo } = require('./leave');
const { ticketInfo } = require('./ticket');
const { gameView } = require('./game');
const { sunsetInfo } = require('./sunset');
const { studyView, foodView, foodsOf } = require('./tools');

const WEATHER_STALE_MIN = 180;
const STOCK_STALE_MIN = 20;

function ageMin(t, now) {
  const d = T.parseTime(t);
  return d ? Math.round((now - d) / 60000) : null;
}

function noticesStale(feed, now) {
  const age = ageMin(feed && (feed.checkedAt || feed.updatedAt), now);
  if (age == null) return true;
  const m = T.parts(now).minutes;
  return m >= 7 * 60 + 30 ? age > 90 : age > 8 * 60;
}

function buildWeather(src, now, blocks) {
  const wx = src && src.json ? W.parseForecast(src.json) : null;
  const today = T.dateKey(now);
  const tomorrow = T.addDays(today, 1);
  const age = src ? ageMin(src.fetchedAt, now) : null;
  return {
    wx,
    ok: !!wx,
    error: src && src.error,
    fetchedAt: src && src.fetchedAt ? T.parseTime(src.fetchedAt) : null,
    stale: !wx || age == null || age > WEATHER_STALE_MIN,
    current: W.currentConditions(wx, now),
    today: W.daySummary(wx, today),
    tomorrow: W.daySummary(wx, tomorrow),
    umbrellaToday: wx ? W.umbrellaToday(wx, now) : null,
    umbrellaTomorrow: wx ? W.umbrellaForDay(wx, tomorrow) : null,
    eveningRain: wx ? W.eveningRain(wx, now) : null,
    sun: wx ? W.sunWindow(wx, today, blocks, now) : null,
    notification: W.notificationPlan(wx, now),
  };
}

function buildStocks(src, watchlist, history, now) {
  const raw = src && src.json ? K.parseMis(src.json) : {};
  const quotes = K.withNames(watchlist, raw);
  const status = K.marketStatus(now, quotes);
  const age = src ? ageMin(src.fetchedAt, now) : null;
  const ok = Object.keys(quotes).length > 0;
  const refKey = status.dateKey || T.dateKey(now);
  const weekly = {};
  for (const s of K.symbolsOf(watchlist)) {
    const w = K.weeklyChange(history, s.code, refKey);
    if (w != null) weekly[s.code] = w;
  }
  const themes = (watchlist.themes || []).map((t) => K.themeSummary(t, quotes));
  const weeklyThemes = (watchlist.themes || []).map((t) =>
    K.themeSummary(t, quotes, (q) => (weekly[q.code] == null ? null : weekly[q.code])));
  return {
    ok,
    error: src && src.error,
    fetchedAt: src && src.fetchedAt ? T.parseTime(src.fetchedAt) : null,
    stale: !ok || (status.open && (age == null || age > STOCK_STALE_MIN)),
    quotes,
    status,
    pinned: (watchlist.pinned || []).map((s) => quotes[s.code]).filter(Boolean),
    index: watchlist.index ? quotes[watchlist.index.code] || null : null,
    themes,
    weekly,
    weeklyThemes,
    hasWeekly: Object.keys(weekly).length > 0,
  };
}

// One bad feed must only blank its own part of the widget, never the whole thing.
function safe(fn, fallback) {
  try {
    return fn();
  } catch (e) {
    return typeof fallback === 'function' ? fallback(e) : fallback;
  }
}

function buildActivities(feed, now, today, tomorrow) {
  if (!feed) return { feed: null, booking: null, upcoming: [], today: null, tomorrow: null, opening: null };
  return {
    feed,
    booking: feed.source ? String(feed.source).replace(/\/api\/?$/, '/events') : null,
    upcoming: A.upcomingSessions(feed, now, 14),
    today: A.sessionOn(feed, now, today),
    tomorrow: A.sessionOn(feed, now, tomorrow),
    opening: A.nextOpening(feed, now, 24),
  };
}

// { aqi, pm25, level, index, peak } for the current hour, or null. A model estimate, not a station.
function airInfo(air, now) {
  const cur = air && Q.airNow(air, now);
  return cur ? { ...cur, peak: Q.airPeak(air, now) } : null;
}

// Ex-dividend days, revenue deadlines and market holidays for the next two weeks. Dates only.
function marketDates(src, watchlist, now) {
  const m = src || {};
  return D.marketEvents({ ex: D.parseEx(m.twseEx, m.tpexEx, watchlist), holidays: D.parseHolidays(...(m.holidays || [])), revenueSpecial: (watchlist.calendar || {}).revenueSpecial }, now, 14);
}

function buildContext(now, cfg, data = {}) {
  const p = T.parts(now);
  const today = p.dateKey;
  const tomorrow = T.addDays(today, 1);
  const sem = cfg.semester || {};
  const courseState = data.courseState && data.courseState.json;
  const courses = S.applyCourseState(cfg.courses || { periods: {}, courses: [] }, courseState);
  const mode = selectMode(now, courses, sem);
  const status = S.classStatus(now, courses, sem);

  const calendar = data.calendar || {};
  const items = safe(() => C.countdownItems(Array.isArray(calendar.events) ? calendar.events : [], now), []);
  const alerts = C.examAlerts(items, now);

  const todayInfo = dayInfo(today, sem);
  const tomorrowInfo = dayInfo(tomorrow, sem);
  const nextInfo = status.next ? dayInfo(status.next.dateKey, sem) : null;

  const noticesFeed = data.notices && data.notices.json;

  const tomorrowBlocks = S.blocksForDate(tomorrow, courses, sem).map((b) => ({ ...b, dateKey: tomorrow, startAt: T.at(tomorrow, b.startMin), endAt: T.at(tomorrow, b.endMin) }));
  const events = Array.isArray(calendar.events) ? calendar.events : [];
  const air = safe(() => (data.air && data.air.json ? Q.parseAir(data.air.json) : null), null);
  // Copies of the timetable are copies on days off too (holidays, winter break).
  const usual = (key) => (dayInfo(key, sem).afterTerm ? [] : S.blocksForWeekday(courses, T.weekdayOf(key)).map((b) => ({ ...b, startAt: T.at(key, b.startMin) })));

  const ctx = {
    now,
    p,
    today,
    tomorrow,
    mode,
    cfg,
    courses,
    status,
    todayInfo,
    breakName: breakNameOf(sem),
    tomorrowInfo,
    nextInfo,
    countdown: { items, alerts, error: calendar.error || null },
    exams: {
      today: todayInfo.exam,
      todayWeek: todayInfo.exam ? C.examsInWeek(items, today) : null,
      next: nextInfo && nextInfo.exam ? C.examsInWeek(items, status.next.dateKey) : null,
    },
    weather: safe(() => buildWeather(data.weather, now, status.blocks), (e) => buildWeather({ error: e.message }, now, status.blocks)),
    stocks: safe(() => buildStocks(data.stocks, cfg.watchlist || {}, data.stockHistory, now), (e) => buildStocks({ error: e.message }, cfg.watchlist || {}, null, now)),
    macro: { tonight: M.tonight(cfg.macro, now), next: M.upcoming(cfg.macro, now)[0] || null },
    notices: {
      feed: noticesFeed || null,
      missing: !!(data.notices && data.notices.missing),
      error: data.notices && data.notices.error,
      recent: safe(() => N.recentVisible(noticesFeed, now), []),
      deadlines: safe(() => N.deadlines(noticesFeed, today), []),
      stale: noticesFeed ? noticesStale(noticesFeed, now) : true,
      checkedAt: noticesFeed ? T.parseTime(noticesFeed.checkedAt || noticesFeed.updatedAt) : null,
    },
    courseState: courseState || null,
    activities: safe(() => buildActivities(data.activities && data.activities.json, now, today, tomorrow), () => buildActivities(null)),
    agenda: {
      today: safe(() => G.eventsOn(events, today, now, usual(today)), []),
      tomorrow: safe(() => G.eventsOn(events, tomorrow, now, usual(tomorrow)), []),
      reminders: safe(() => G.dueReminders(data.reminders, now), []),
    },
    tomorrowBlocks,
    term: safe(() => termProgress(today, sem), null),
    done: (data.state && data.state.done) || {},
    settings: (data.state && data.state.settings) || {},
    located: !!(data.state && data.state.locationOn),
    air,
    airNow: safe(() => airInfo(air, now), null),
    sunset: null,
    sun: null,
    market: { events: safe(() => marketDates(data.market, cfg.watchlist || {}, now), []) },
    place: data.place || null,
  };
  ctx.sun = safe(() => W.sunTimes(ctx.weather.wx, now), null);
  ctx.sunset = safe(() => (ctx.place ? null : sunsetInfo(ctx.weather.wx, air, now)), null); // 西子灣 only
  ctx.stocks.history = data.stockHistory && typeof data.stockHistory === 'object' ? data.stockHistory : {};
  ctx.examList = safe(() => items.filter((e) => e.kind === 'exam').map((e) => ({ e, d: describe(e, courses) })), []);
  ctx.leave = safe(() => leaveInfo(ctx, ctx.examList), null);
  ctx.ticket = safe(() => ticketInfo(events, now, items), null);
  ctx.study = studyView(data.state, now);
  ctx.food = foodView(data.state, foodsOf(cfg, ctx.settings), now);
  const nextExam = ctx.examList.find(({ e }) => !e.uncertain && e.end > now);
  ctx.game = safe(() => gameView(data.state && data.state.game, now, nextExam && { id: `cal:${nextExam.e.title}|${nextExam.e.startKey}`, name: nextExam.d.title, key: nextExam.e.startKey, days: T.diffDays(today, nextExam.e.startKey) }), gameView(null, now, null));
  ctx.focus = buildFocus(ctx);
  return ctx;
}

module.exports = { buildContext, ageMin, noticesStale };
}, {"../lib/time":"src/lib/time.js","../lib/macro":"src/lib/macro.js","./semester":"src/widget/semester.js","./schedule":"src/widget/schedule.js","./countdown":"src/widget/countdown.js","./weather":"src/widget/weather.js","./stocks":"src/widget/stocks.js","./feeds":"src/widget/feeds.js","./mode":"src/widget/mode.js","./activities-view":"src/widget/activities-view.js","./agenda":"src/widget/agenda.js","./notice-view":"src/widget/notice-view.js","./air":"src/widget/air.js","./market":"src/widget/market.js","./focus":"src/widget/focus.js","./leave":"src/widget/leave.js","./ticket":"src/widget/ticket.js","./game":"src/widget/game.js","./sunset":"src/widget/sunset.js","./tools":"src/widget/tools.js"}],

"src/widget/countdown.js": [function (module, exports, require) {
'use strict';
// Exam / deadline countdowns from the iPhone calendar (CalendarEvent.between).

const T = require('../lib/time');

const EXAM_RE = /考試|期中|期末|小考|段考|測驗|隨堂考|上機考|實作考|補考|^考\s*\S|\S考$|\b(?:quiz|exam|midterm|final)s?\b/i;
const DEADLINE_RE = /截止|繳交|報名|\b(?:deadline|due)\b/i;
// "期末考閱卷": looking at marked papers. Worth a countdown, but it is not an exam.
const NOT_EXAM_RE = /範圍|考古題|考慮|考完|考前|考後|備考|思考|聚餐|停考|停止|停課|取消|報告|專題|project|補考申請|說明會|講解|檢討|參考|考(?:試)?週|\bfinals\b/i;
const REVIEW_RE = /閱卷|看考卷|看卷|領考卷|發考卷|考卷檢討|成績(?:公布|公告|查詢)/;
const UNCERTAIN_RE = /^\s*留意公告\s*[:：]\s*/;
// Holiday / birthday calendars are skipped entirely.
const SKIP_CALENDAR_RE = /節日|假日|節慶|holiday|birthday|生日/i;

function classifyTitle(title) {
  const raw = String(title || '').trim();
  const uncertain = UNCERTAIN_RE.test(raw);
  const display = raw.replace(UNCERTAIN_RE, '').trim();
  let kind = null;
  if (REVIEW_RE.test(display)) kind = 'review';
  else if (EXAM_RE.test(display) && !NOT_EXAM_RE.test(display)) kind = 'exam';
  // 期末報告, 期末專題: worth counting down to, but nothing to sit an exam for.
  else if ((/期中|期末|midterm|\bfinal\b/i.test(display) && /報告|專題|project/i.test(display)) || /\S\s(?:分組|口頭|書面|上台)?報告$/.test(display)) kind = 'review';
  else if (DEADLINE_RE.test(display)) kind = 'deadline';
  return { kind, uncertain, display };
}

function isSkippedCalendar(name) {
  return SKIP_CALENDAR_RE.test(String(name || ''));
}

// Raw event: { title, start, end, allDay, location?, notes?, calendar? } (Date or string times)
function normalizeEvent(ev) {
  const start = T.parseTime(ev.start);
  if (!start) return null;
  const allDay = !!ev.allDay;
  let end = T.parseTime(ev.end) || start;
  if (allDay && end <= start) end = T.at(T.addDays(T.dateKey(start), 1));
  const startKey = T.dateKey(start);
  // All-day events end at 00:00 of the following day (exclusive). Some sources use 23:59:59 instead.
  let lastKey = T.dateKey(end);
  if (allDay && T.parts(end).minutes === 0 && T.parts(end).ss === 0 && lastKey > startKey) lastKey = T.addDays(lastKey, -1);
  if (allDay) end = T.at(T.addDays(lastKey, 1));
  const c = classifyTitle(ev.title);
  return {
    title: String(ev.title || ''),
    display: c.display,
    kind: c.kind === 'exam' && allDay && lastKey > startKey ? null : c.kind,
    uncertain: c.uncertain,
    allDay,
    start,
    end,
    startKey,
    lastKey,
    location: ev.location || null,
    notes: ev.notes || null,
    calendar: ev.calendar || null,
  };
}

function urgency(days, uncertain, kind) {
  if (uncertain) return 'gray';
  if (kind === 'review') return days <= 2 ? 'orange' : 'secondary';
  if (days <= 2) return 'red';
  if (days <= 7) return 'orange';
  return 'secondary';
}

function labelFor(item, now) {
  const today = T.dateKey(now);
  const ongoing = item.start <= now && now < item.end;
  const prefix = item.uncertain ? '約 ' : '';
  if (ongoing) return prefix + (item.allDay ? '今天' : '進行中');
  const days = T.diffDays(today, item.startKey);
  if (days === 0) return prefix + (item.allDay ? '今天' : `今天 ${T.hm(item.start)}`);
  if (days === 1) return prefix + (item.allDay ? '明天' : `明天 ${T.hm(item.start)}`);
  return `${prefix}D-${days}`;
}

// Nobody sits an all-day exam in the evening: after 18:00 it is over.
const examOver = (e, now) => e.kind === 'exam' && e.allDay && now >= T.at(e.lastKey, '18:00');

// Classified, future (or ongoing) events sorted by start; unrelated events are dropped.
function countdownItems(events, now, opts = {}) {
  const today = T.dateKey(now);
  const horizon = opts.days == null ? 45 : opts.days;
  return (events || [])
    .filter((e) => !isSkippedCalendar(e.calendar))
    .map(normalizeEvent)
    .filter((e) => e && e.kind && e.end > now && !examOver(e, now))
    .map((e) => {
      const days = Math.max(0, T.diffDays(today, e.kind === 'deadline' && e.allDay ? e.lastKey : e.startKey));
      return { ...e, days, label: labelFor(e, now), color: urgency(days, e.uncertain, e.kind) };
    })
    .filter((e) => e.days <= horizon)
    .sort((a, b) => a.start - b.start || a.display.localeCompare(b.display));
}

// Exams (with a confirmed date) starting within 48 hours, or already in progress.
function examAlerts(items, now) {
  const limit = now.getTime() + 48 * 3600 * 1000;
  return items.filter((e) => e.kind === 'exam' && !e.uncertain && e.start.getTime() <= limit && e.end > now);
}

// Exams in the Monday–Sunday week containing `key` (used during exam weeks).
function examsInWeek(items, key) {
  const from = T.weekStart(key);
  const to = T.addDays(from, 6);
  return items.filter((e) => e.kind === 'exam' && e.startKey <= to && e.lastKey >= from);
}

module.exports = {
  EXAM_RE,
  examOver,
  DEADLINE_RE,
  REVIEW_RE,
  classifyTitle,
  isSkippedCalendar,
  normalizeEvent,
  countdownItems,
  examAlerts,
  examsInWeek,
  labelFor,
  urgency,
};
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/data.js": [function (module, exports, require) {
'use strict';
// Loads configs and live data through the adapter, with a local cache and offline fallbacks.
// adapter: { fetch(url, opts) → { status, body }, readCache(key), writeCache(key, value),
//            calendarEvents(start, end), log(msg) } — see adapter-scriptable.js and dev/fake-adapter.js

const T = require('../lib/time');
const K = require('./stocks');
const F = require('./feeds');
const C = require('./constants');
const DEFAULTS = require('./config-defaults');
const { terms } = require('../lib/term');
const { dayInfo } = require('./semester');

function ageMinutes(entry, now) {
  const t = entry && T.parseTime(entry.savedAt);
  return t ? (now - t) / 60000 : Infinity;
}

const RETRY_MIN = 10; // a host that didn't answer is left alone this long

/**
 * Cached JSON GET. → { json, fetchedAt, fromCache, missing, error }
 * opts: { ttl (minutes), allow404, validate(json) → true | error text, timeout,
 *         cacheOnly: anything cached will do, quick: don't wait long when there is something cached }
 */
async function cachedJson(adapter, key, url, opts = {}) {
  const now = adapter.now();
  const entry = adapter.readCache(key);
  const ttl = opts.ttl == null ? 10 : opts.ttl;
  const cached = (why) => ({ json: entry.json || null, missing: !!entry.missing, fetchedAt: entry.savedAt, fromCache: true, error: why });
  if (entry && !opts.forceRefresh) {
    if (opts.cacheOnly || ageMinutes(entry, now) < ttl) return cached(null);
    const failed = T.parseTime(entry.failedAt);
    if (failed && now - failed >= 0 && now - failed < RETRY_MIN * 60000) return cached(entry.failure || '剛剛抓不到');
  }
  let error = null;
  try {
    const timeout = opts.timeout || (entry && opts.quick ? 5 : 12);
    let res = await adapter.fetch(url, { timeout });
    // The stock exchange answers 502 now and then; asking again usually works.
    if (res.status >= 500) res = await adapter.fetch(url, { timeout });
    if (res.status === 404 && opts.allow404) {
      const saved = { savedAt: now.toISOString(), json: null, missing: true };
      adapter.writeCache(key, saved);
      return { json: null, missing: true, fetchedAt: saved.savedAt, fromCache: false, error: null };
    }
    if (res.status && (res.status < 200 || res.status >= 300)) throw new Error(`HTTP ${res.status}`);
    const json = JSON.parse(res.body);
    const ok = opts.validate ? opts.validate(json) : true;
    if (ok !== true) throw new Error(typeof ok === 'string' ? ok : '資料格式不對');
    const saved = { savedAt: now.toISOString(), json };
    adapter.writeCache(key, saved);
    return { json, missing: false, fetchedAt: saved.savedAt, fromCache: false, error: null };
  } catch (e) {
    error = (e && e.message) || String(e);
    if (adapter.log) adapter.log(`${key} 抓取失敗：${error}`);
  }
  if (entry) {
    adapter.writeCache(key, { ...entry, failedAt: now.toISOString(), failure: error });
    return cached(error);
  }
  return { json: null, missing: false, fetchedAt: null, fromCache: false, error };
}

async function loadConfig(adapter, opts = {}) {
  const cfg = {};
  const sources = {};
  await Promise.all(C.CONFIG_NAMES.map(async (name) => {
    const r = await cachedJson(adapter, `config-${name}`, `${C.RAW_BASE}/config/${name}.json`, {
      ttl: C.CONFIG_TTL_MIN,
      forceRefresh: !!opts.forceRefresh,
      cacheOnly: !!opts.cacheOnly,
      quick: !!opts.quick,
      validate: (j) => (j && typeof j === 'object' && !Array.isArray(j)) || '設定檔格式不對',
    });
    cfg[name] = r.json || DEFAULTS[name];
    sources[name] = r.json ? (r.fromCache ? 'cache' : 'network') : 'builtin';
  }));
  return {
    ...terms({ courses: cfg.courses, semester: cfg.semester, nextCourses: cfg['courses-next'], nextSemester: cfg['semester-next'] }, T.dateKey(adapter.now())),
    location: cfg.location,
    watchlist: cfg.watchlist,
    macro: cfg['macro-events'],
    youbike: cfg.youbike,
    styles: cfg.styles,
    campus: cfg.campus,
    foods: cfg.foods,
    _sources: sources,
  };
}

// Stock quotes barely change outside trading hours, so cache them much longer then.
function stockTtl(now) {
  const p = T.parts(now);
  const weekday = p.weekday >= 1 && p.weekday <= 5;
  return weekday && p.minutes >= 8 * 60 + 55 && p.minutes <= 13 * 60 + 40 ? 2 : 30;
}

async function loadCalendar(adapter, now) {
  try {
    const events = await adapter.calendarEvents(now, new Date(now.getTime() + 45 * T.DAY_MS));
    return { events: events || [], error: null };
  } catch (e) {
    return { events: [], error: '讀不到行事曆（請在 App 裡執行一次並允許取用行事曆）' };
  }
}

// iPhone reminders are read only after the user allowed it once inside the app (state.remindersOn).
async function loadReminders(adapter, now, state) {
  if (!state.remindersOn || !adapter.reminders) return [];
  try {
    const day = T.startOfDay(now);
    return await adapter.reminders(new Date(day.getTime() - 30 * T.DAY_MS), new Date(day.getTime() + 2 * T.DAY_MS));
  } catch (e) {
    if (adapter.log) adapter.log(`提醒事項讀不到：${e.message}`);
    return [];
  }
}

// During the winter break the weather follows the phone (state.locationOn), otherwise the campus.
async function loadPlace(adapter, cfg, now, state) {
  if (!state.locationOn || !adapter.location || !dayInfo(T.dateKey(now), cfg.semester || {}).winterBreak) return null;
  const entry = adapter.readCache('place');
  let here = entry && ageMinutes(entry, now) < 180 ? entry.json : null;
  if (!here) {
    try {
      here = await adapter.location();
      adapter.writeCache('place', { savedAt: now.toISOString(), json: here });
    } catch (e) {
      here = entry && ageMinutes(entry, now) < 24 * 60 ? entry.json : null;
    }
  }
  const home = cfg.location || {};
  // Still around campus: keep the usual forecast (and its cache).
  if (!here || !Number.isFinite(here.lat) || (Math.abs(here.lat - home.lat) < 0.05 && Math.abs(here.lng - home.lng) < 0.05)) return null;
  return here;
}

const moveUrl = (url, place) => (place ? url.replace(/latitude=[-\d.]+/, `latitude=${place.lat}`).replace(/longitude=[-\d.]+/, `longitude=${place.lng}`) : url);

async function loadWidgetData(adapter, cfg, opts = {}) {
  const now = adapter.now();
  const state = opts.state || {};
  const place = await loadPlace(adapter, cfg, now, state);
  const at = place ? `-${place.lat}_${place.lng}` : '';
  const cal = (cfg.watchlist && cfg.watchlist.calendar) || {};
  const year = T.dateKey(now).slice(0, 4);
  const none = Promise.resolve({ json: null });
  const pages = (f) => `${C.PAGES_BASE}/data/${f}?v=${Math.floor(now.getTime() / 300000)}`;
  const how = { forceRefresh: !!opts.forceRefresh, cacheOnly: !!opts.cacheOnly, quick: !!opts.quick };
  const [calendar, weather, stocks, notices, courseState, activities, reminders, air, twseEx, tpexEx, holidays, holidaysNow] = await Promise.all([
    loadCalendar(adapter, now),
    cachedJson(adapter, `weather${at}`, moveUrl(cfg.location.weather.forecastUrl, place), {
      ttl: 30,
      ...how,
      validate: (j) => (j && j.hourly && Array.isArray(j.hourly.time)) || (j && j.reason) || '天氣資料格式不對',
    }),
    cachedJson(adapter, 'twse', K.misUrl(cfg.watchlist, now.getTime()), {
      ttl: stockTtl(now),
      ...how,
      validate: (j) => (j && Array.isArray(j.msgArray) && j.msgArray.length > 0) || '證交所沒有回傳資料',
    }),
    cachedJson(adapter, 'notices', pages('notices.json'), { ttl: 10, allow404: true, ...how }),
    cachedJson(adapter, 'course-state', pages('course-state.json'), { ttl: 60, allow404: true, ...how }),
    cachedJson(adapter, 'activities', pages('activities.json'), { ttl: 30, allow404: true, ...how }),
    loadReminders(adapter, now, state),
    cfg.location.air ? cachedJson(adapter, `air${at}`, moveUrl(cfg.location.air.url, place), { ttl: 60, ...how, validate: (j) => !!(j && (j.hourly || j.current)) || '空品資料格式不對' }) : none,
    ...[['twse-ex', cal.twseExUrl], ['tpex-ex', cal.tpexExUrl], ['twse-holidays', cal.holidayUrl], [`twse-holidays-${year}`, cal.holidayYearUrl && cal.holidayYearUrl.replace('{year}', year)]].map(([key, url]) => (url ? cachedJson(adapter, key, url, { ttl: 24 * 60, ...how, forceRefresh: false, quick: false, validate: (j) => Array.isArray(j) || Array.isArray(j && j.data) || '台股日程格式不對' }) : none)),
  ]);
  let stockHistory = null;
  try {
    const prev = adapter.readCache('stock-history');
    stockHistory = stocks.json ? K.updateHistory(prev && prev.json, K.parseMis(stocks.json)) : prev && prev.json;
    if (stocks.json && !stocks.fromCache) adapter.writeCache('stock-history', { savedAt: now.toISOString(), json: stockHistory });
  } catch (e) {
    stockHistory = null;
  }
  return { calendar, weather, stocks, stockHistory, notices, courseState, activities, reminders, air, market: { twseEx: twseEx.json, tpexEx: tpexEx.json, holidays: [holidays.json, holidaysNow.json] }, place, state };
}

// Live YouBike for the in-app dashboard: the full ~6 MB feed, only on demand, cached 2 minutes
// (the cache keeps just the configured stations).
async function loadLiveYoubike(adapter, cfg, opts = {}) {
  const now = adapter.now();
  const entry = adapter.readCache('youbike-live');
  if (entry && ageMinutes(entry, now) < 2 && !opts.forceRefresh) return { ...entry.json, fromCache: true, error: null };
  try {
    const res = await adapter.fetch(cfg.youbike.feedUrl, { timeout: 30 });
    if (res.status && res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const { stations, missing } = F.pickStations(JSON.parse(res.body), cfg.youbike.stations);
    const json = { updatedAt: now.toISOString(), stations, missing };
    adapter.writeCache('youbike-live', { savedAt: now.toISOString(), json });
    return { ...json, fromCache: false, error: null };
  } catch (e) {
    if (entry) return { ...entry.json, fromCache: true, error: e.message };
    return { updatedAt: null, stations: [], missing: [], fromCache: false, error: (e && e.message) || String(e) };
  }
}

module.exports = { cachedJson, loadConfig, loadWidgetData, loadLiveYoubike, loadCalendar, stockTtl };
}, {"../lib/time":"src/lib/time.js","./stocks":"src/widget/stocks.js","./feeds":"src/widget/feeds.js","./constants":"src/widget/constants.js","./config-defaults":"src/widget/config-defaults.js","../lib/term":"src/lib/term.js","./semester":"src/widget/semester.js"}],

"src/widget/draw.js": [function (module, exports, require) {
'use strict';
// Drawing on a DrawContext in points, for pictures the stack layout can't make. Everything takes
// widget points; the canvas renders at SCALE× to stay sharp without using much of the widget's 30 MB.

const SCALE = 2.6;

// Rough text width in points — Scriptable can't measure. CJK is 1 em, digits and letters less.
function estimate(str, size, weight = 'regular') {
  const k = /bold|heavy|black/i.test(weight) ? 1.05 : /thin|light/i.test(weight) ? 0.97 : 1;
  let w = 0;
  for (const ch of String(str)) {
    const p = ch.codePointAt(0);
    if (p >= 0x2e80) w += 1;
    else if (/[0-9]/.test(ch)) w += 0.63;
    else if (/[A-Z]/.test(ch)) w += 0.68;
    else if (/[a-z]/.test(ch)) w += 0.53;
    else if (/[:.,;'|!il ]/.test(ch)) w += 0.29;
    else w += 0.5;
  }
  return w * size * k;
}

// Largest size ≤ `size` (not below `min`) at which the text fits `max` points.
function fitSize(str, max, size, min = 8, weight) {
  const w = estimate(str, size, weight);
  return w <= max ? size : Math.max(min, Math.floor((size * max * 2) / w) / 2);
}

// Cuts text to `max` points at a size, with an ellipsis.
function clip(str, max, size, weight) {
  const s = String(str);
  if (estimate(s, size, weight) <= max) return s;
  let out = '';
  for (const ch of s) {
    if (estimate(`${out + ch}…`, size, weight) > max) break;
    out += ch;
  }
  return `${out}…`;
}

function createCanvas(ui, w, h, o = {}) {
  const { sc } = ui;
  const S = o.scale || SCALE;
  const g = new sc.DrawContext();
  g.size = new sc.Size(Math.max(1, Math.round(w * S)), Math.max(1, Math.round(h * S)));
  g.respectScreenScale = false;
  g.opaque = !!o.opaque;
  const rect = (x, y, rw, rh) => new sc.Rect(x * S, y * S, rw * S, rh * S);
  const pt = (x, y) => new sc.Point(x * S, y * S);

  const api = {
    w, h, g, S,
    rect(x, y, rw, rh, color) { g.setFillColor(color); g.fillRect(rect(x, y, rw, rh)); },
    // iOS aborts the whole widget when a corner is larger than half a side, so it is limited here.
    round(x, y, rw, rh, r, color) {
      if (!(rw > 0 && rh > 0)) return;
      const k = Math.max(0, Math.min(r, rw / 2, rh / 2) * S - 0.01);
      const p = new sc.Path();
      p.addRoundedRect(rect(x, y, rw, rh), k, k);
      g.addPath(p);
      g.setFillColor(color);
      g.fillPath();
    },
    circle(x, y, r, color) { g.setFillColor(color); g.fillEllipse(rect(x - r, y - r, r * 2, r * 2)); },
    circleLine(x, y, r, color, line = 1) { g.setStrokeColor(color); g.setLineWidth(line * S); g.strokeEllipse(rect(x - r, y - r, r * 2, r * 2)); },
    // cmds: [['M',x,y], ['L',x,y], ['C',x1,y1,x2,y2,x,y], ['Q',cx,cy,x,y], ['Z']]
    path(cmds) {
      const p = new sc.Path();
      for (const [k, ...a] of cmds) {
        if (k === 'M') p.move(pt(a[0], a[1]));
        else if (k === 'L') p.addLine(pt(a[0], a[1]));
        else if (k === 'C') p.addCurve(pt(a[4], a[5]), pt(a[0], a[1]), pt(a[2], a[3]));
        else if (k === 'Q') p.addQuadCurve(pt(a[2], a[3]), pt(a[0], a[1]));
        else if (k === 'Z') p.closeSubpath();
      }
      return p;
    },
    fill(cmds, color) { g.addPath(api.path(cmds)); g.setFillColor(color); g.fillPath(); },
    line(cmds, color, width = 1) { g.addPath(api.path(cmds)); g.setStrokeColor(color); g.setLineWidth(width * S); g.strokePath(); },
    // A bright line with a soft halo: DrawContext has no blur, so wider, fainter strokes go underneath.
    glow(cmds, hex, width = 1.6, strength = 1) {
      for (const [k, a] of [[5.2, 0.07], [3.4, 0.1], [2.1, 0.18]]) api.line(cmds, ui.c(hex, a * strength), width * k);
      api.line(cmds, ui.c(hex), width);
    },
    // o: { size, color, weight, design, align: 'left'|'center'|'right', w, min } → clips or shrinks to w
    text(str, x, y, t) {
      const max = t.w || 1000;
      const size = t.min ? fitSize(str, max, t.size, t.min, t.weight) : t.size;
      const s = clip(str, max, size, t.weight);
      g.setFont(ui.font(size * S, t.weight, t.design));
      g.setTextColor(t.color);
      if (t.align === 'center') g.setTextAlignedCenter();
      else if (t.align === 'right') g.setTextAlignedRight();
      else g.setTextAlignedLeft();
      const left = t.align === 'center' ? x - max / 2 : t.align === 'right' ? x - max : x;
      g.drawTextInRect(s, rect(left, y, max + 2, size * 1.6));
      return size;
    },
    image(img, x, y, iw, ih) { g.drawImageInRect(img, rect(x, y, iw, ih)); },
    done() { return g.getImage(); },
  };
  return api;
}

// Small filled line chart as one image; tint it with a colour. points: numbers, oldest first.
function sparkline(ui, points, w, h) {
  const p = (points || []).filter((n) => Number.isFinite(n));
  if (p.length < 2) return null;
  const lo = Math.min(...p);
  const hi = Math.max(...p);
  const cv = createCanvas(ui, w, h, { scale: 3 });
  const xy = p.map((v, i) => [2.5 + (i / (p.length - 1)) * (w - 5), hi === lo ? h / 2 : 3 + (1 - (v - lo) / (hi - lo)) * (h - 7)]);
  const top = xy.map(([x, y], i) => [i ? 'L' : 'M', x, y]);
  cv.fill([...top, ['L', w - 2.5, h], ['L', 2.5, h], ['Z']], ui.c('#FFFFFF', 0.18));
  cv.line(top, ui.c('#FFFFFF'), 1.8);
  const [ex, ey] = xy[xy.length - 1];
  cv.circle(ex, ey, 2.4, ui.c('#FFFFFF'));
  return cv.done();
}

// Ring as an image (lock screen, and Scriptable versions without addProgress).
function ringImage(ui, value, size, o = {}) {
  const th = o.thickness || 6;
  const r = (size - th) / 2;
  const m = size / 2;
  const cv = createCanvas(ui, size, size, { scale: 3 });
  cv.circleLine(m, m, r, o.track || ui.c('#FFFFFF', 0.25), th);
  const v = Math.min(1, Math.max(0, value));
  if (v > 0) {
    const n = Math.max(2, Math.ceil(v * 72));
    const at = (i) => { const a = -Math.PI / 2 + (i / n) * v * 2 * Math.PI; return [m + r * Math.cos(a), m + r * Math.sin(a)]; };
    const color = o.color || ui.c('#FFFFFF');
    cv.line(Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...at(i)]), color, th);
    for (const i of [0, n]) cv.circle(...at(i), th / 2, color); // round ends
  }
  return cv.done();
}

module.exports = { SCALE, createCanvas, sparkline, ringImage, estimate, fitSize, clip };
}, {}],

"src/widget/feeds.js": [function (module, exports, require) {
'use strict';
// Data published by GitHub Actions on GitHub Pages: notices.json, youbike.json.

const T = require('../lib/time');

const YOUBIKE_STALE_MIN = 30;

// Notices first seen in the last `hours` hours. Baseline / old-dated items are "quiet" and never count as new.
function recentNotices(notices, now, hours = 24) {
  const since = now.getTime() - hours * 3600 * 1000;
  return validItems(notices)
    .filter((n) => {
      const t = !n.quiet && T.parseTime(n.firstSeen);
      return t && t.getTime() >= since;
    })
    .sort((a, b) => String(b.firstSeen).localeCompare(String(a.firstSeen)) || String(b.date || '').localeCompare(String(a.date || '')));
}

// Items with at least a title and a link; anything else in the feed is ignored.
function validItems(notices) {
  const items = notices && Array.isArray(notices.items) ? notices.items : [];
  return items.filter((n) => n && typeof n === 'object' && n.title && n.url);
}

function sortedNotices(notices) {
  return validItems(notices)
    .slice()
    .sort((a, b) => String(b.date || b.firstSeen || '').localeCompare(String(a.date || a.firstSeen || '')) ||
      String(b.firstSeen || '').localeCompare(String(a.firstSeen || '')));
}

function stationMap(youbike) {
  const map = {};
  const list = youbike && Array.isArray(youbike.stations) ? youbike.stations : [];
  for (const s of list) {
    if (!s || !s.no) continue;
    // Counts must be real numbers; anything else reads as "no data" for that station.
    map[s.no] = { ...s, bikes: Number.isFinite(s.bikes) && s.bikes >= 0 ? s.bikes : null, docks: Number.isFinite(s.docks) && s.docks >= 0 ? s.docks : null };
  }
  return map;
}

// Station data age: the station's own timestamp, falling back to when Actions fetched the feed.
function stationAge(station, feed, now) {
  const t = T.parseTime((station && station.updated) || (feed && feed.updatedAt));
  if (!t) return null;
  return Math.max(0, Math.round((now - t) / 60000));
}

function isStationStale(station, feed, now, maxMin = YOUBIKE_STALE_MIN) {
  const age = stationAge(station, feed, now);
  return age == null || age > maxMin;
}

function stationUpdatedAt(station, feed) {
  return T.parseTime((station && station.updated) || (feed && feed.updatedAt));
}

function stationForBuilding(building, coursesCfg) {
  const map = (coursesCfg && coursesCfg.buildingToYouBike) || {};
  return building && map[building] ? map[building] : null;
}

// Short station label: "中山大學工學院" → "工學院"
function shortStationName(name) {
  return String(name || '').replace(/^中山大學/, '').replace(/^捷運/, '') || name;
}

// Only keep the configured stations from the full station-yb2.json feed (array of ~9700 stations).
function pickStations(feed, stationsCfg) {
  const wanted = new Map((stationsCfg || []).map((s) => [String(s.no), s]));
  const found = new Map();
  for (const st of Array.isArray(feed) ? feed : []) {
    const no = String(st.station_no);
    if (!wanted.has(no)) continue;
    const cfg = wanted.get(no);
    found.set(no, {
      no,
      name: cfg.name || st.name_tw,
      bikes: typeof st.available_spaces === 'number' ? st.available_spaces : null,
      docks: typeof st.empty_spaces === 'number' ? st.empty_spaces : null,
      total: typeof st.parking_spaces === 'number' ? st.parking_spaces : null,
      status: st.status,
      updated: st.updated_at ? toIsoTaipei(st.updated_at) : null,
      favorite: !!cfg.favorite,
    });
  }
  const stations = [];
  const missing = [];
  for (const [no, cfg] of wanted) {
    if (found.has(no)) stations.push(found.get(no));
    else missing.push({ no, name: cfg.name });
  }
  return { stations, missing };
}

// "2026-10-22 02:55:33" (Taipei) → "2026-10-22T02:55:33+08:00"
function toIsoTaipei(s) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)$/.exec(String(s).trim());
  return m ? `${m[1]}T${m[2].length === 5 ? `${m[2]}:00` : m[2]}+08:00` : String(s);
}

module.exports = {
  YOUBIKE_STALE_MIN,
  recentNotices,
  sortedNotices,
  stationMap,
  stationAge,
  isStationStale,
  stationUpdatedAt,
  stationForBuilding,
  shortStationName,
  pickStations,
  toIsoTaipei,
};
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/focus.js": [function (module, exports, require) {
'use strict';
// What matters right now: one "hero" plus a ranked list of what comes next.
// Every style, page and lock-screen widget draws this model, so they always agree. Pure.

const T = require('../lib/time');
const M = require('../lib/macro');
const S = require('./schedule');
const A = require('./activities-view');
const W = require('./weather');
const { keyDates } = require('./semester');
const C = require('./countdown');

const HOUR = 3600000;
const EXAM_HOURS = 48;

// ---------------------------------------------------------------- titles and places

const TYPE_RE = /期中考試|期末考試|期中考|期末考|複習考|小考\s*\d*|考試|\bMidterm(?: Exam)?\b|\bFinal(?: Exam)?\b|\bQuiz\s*\d*\b|\bExam\b/i;
const CODE_RE = /\b(?:[A-Z]{3,5}\d{3,4}[A-Z]?|[A-Z]{2}\d{4}[A-Z])\b/g;
const ROOM_RE = /[工理管西醫社海文]?\b[A-Z]{2} ?\d{4}\b/;
const SYMBOLS_RE = /[\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF\uFE0F]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g;

function tidy(text) {
  return String(text || '')
    .replace(SYMBOLS_RE, '')
    .replace(CODE_RE, '')
    .replace(/【[^】]*】/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s:：\-–—·・,，、/+＋]+|(?:[\s:：\-–—·・,，、/＋]|(?<![A-Za-z+])\+)+$/g, '')
    .trim();
}

// "微積分（一）" → "微積分"
function baseName(name) {
  return String(name || '').replace(/[（(][一二三四五六七八九十IVX\d]+[）)]\s*$/, '').trim();
}

// Long titles lose their bracketed asides first; the full text is still in the list and the app.
function compact(name, max = 12) {
  const s = String(name || '');
  if (s.length <= max) return s;
  const t = tidy(s.replace(/[（(][^（()）]*[）)]/g, ' '));
  return t && t.length < s.length ? t : s;
}

// Courses a title clearly talks about. Longer matches win, so "計算機程式" doesn't also match "計概".
function matchCourses(title, courses) {
  const text = String(title || '');
  const hits = [];
  for (const c of courses || []) {
    const keys = [c.id, c.name, baseName(c.name), c.short].filter((k) => k && String(k).length >= 2);
    const hit = keys.filter((k) => text.includes(k)).sort((a, b) => b.length - a.length)[0];
    if (hit) hits.push({ course: c, len: hit.length });
  }
  const full = hits.filter((h) => h.len >= 3);
  return (full.length ? full : hits).map((h) => h.course);
}

// { name, type, title, course, place, usualRoom } for an exam / deadline / review from the calendar.
function describe(item, coursesCfg) {
  const courses = (coursesCfg && coursesCfg.courses) || [];
  const weekday = T.weekdayOf(item.startKey);
  const cands = matchCourses(item.display, courses);
  const course = cands.length === 1 ? cands[0] : cands.find((c) => c.weekday === weekday) || null;
  // "（暫定）" stays visible, but after the exam name instead of in front of it.
  const tentative = /[（(]\s*暫定\s*[）)]/.test(item.display);
  const typed = item.location ? null : (ROOM_RE.exec(item.display) || [])[0];
  const plain = tidy(String(item.display).replace(typed || '\u0000', ' ').replace(/[（(]\s*[）)]|@/g, ' ').replace(/[（(]\s*(?:暫定|第\s*\d+\s*週)\s*[）)]/g, ' ')) || item.display;
  // "考：機車路考", "考 C++": the label already says it is an exam.
  const clean = item.kind === 'exam' ? plain.replace(/^考\s*[:：\s]\s*(?=\S)/, '') : plain;
  const m = TYPE_RE.exec(clean);
  const type = m && item.kind === 'exam' ? m[0].replace(/\s+/g, '') : '';
  let name = clean;
  let exact = false;
  if (type) {
    const rest = tidy(clean.replace(m[0], ' '));
    const base = course ? baseName(course.name) : '';
    // Use the plain course name when the title adds nothing else ("計算機程式 期末考").
    const extra = course ? tidy(rest.replace(course.name, ' ').replace(base, ' ').replace(course.short || '\u0000', ' ')) : rest;
    exact = !!course && extra.length <= 2;
    name = exact ? base : rest || clean;
  }
  const mark = tentative ? '（暫定）' : '';
  let place = item.location ? String(item.location).split(/[\n]/)[0].trim() : typed || null;
  let usualRoom = false;
  if (!place && course && item.kind === 'exam' && course.weekday === weekday) {
    // Same weekday and inside the usual class time: most likely the usual room, and labelled as such.
    const blocks = S.courseBlocks(course, S.periodTable(coursesCfg.periods));
    const min = T.parts(item.start).minutes;
    if (item.allDay || blocks.some((b) => min >= b.startMin - 15 && min < b.endMin)) {
      place = course.room || null;
      usualRoom = !!place;
    }
  }
  return { name, type: type && `${type}${mark}`, title: `${exact ? `${name} ${type}` : clean.replace(/^考試\s*[:：]\s*/, '')}${mark}`, course, place, usualRoom };
}

// ---------------------------------------------------------------- labels

// "今天 14:00" / "明天" / "5 天後"
function whenText(key, time, today, tentative) {
  const days = T.diffDays(today, key);
  const pre = tentative ? '約 ' : '';
  if (days <= 0) return `${pre}今天${time ? ` ${time}` : ''}`;
  if (days === 1) return `${pre}明天${time ? ` ${time}` : ''}`;
  return `${pre}${days} 天後`;
}

function dayWord(days) {
  return days <= 0 ? '今天' : days === 1 ? '明天' : days === 2 ? '後天' : `${days} 天後`;
}

const RANK = { exam: 0, deadline: 0, class: 0, opening: 0, event: 0.2, todo: 0.2, ride: 0, activity: 0.3, review: 0.5, date: 0.5, notice: 4, market: 4, macro: 6 };
const ICONS = {
  exam: 'graduationcap.fill', deadline: 'clock.fill', class: 'book.fill', opening: 'bell.fill', event: 'calendar', todo: 'checkmark.circle',
  ride: 'tram.fill', activity: 'person.2.fill', review: 'doc.text.fill', date: 'flag.fill', notice: 'megaphone.fill', market: 'chart.bar.fill', macro: 'chart.bar.fill',
};

// o: { id, kind, title, short, key, time, at, place, color, url, tab, tentative, done, icon, note }
function makeItem(o, ctx) {
  const days = Math.max(0, T.diffDays(ctx.today, o.key));
  const at = o.at || T.at(o.key, o.time || '23:59');
  const color = o.color || (days <= 1 ? 'orange' : 'secondary');
  return {
    id: o.id, kind: o.kind, icon: o.icon || ICONS[o.kind] || 'circle.fill', title: o.title, short: o.short || o.title, key: o.key, time: o.time || null, at, days,
    when: o.late ? '已過期' : o.until ? o.until : whenText(o.key, o.time, ctx.today, o.tentative), dateText: T.mdw(o.key), md: T.md(o.key), place: o.place || null, note: o.note || null,
    color, url: o.url || null, tab: o.tab || 'agenda', tentative: !!o.tentative, canDone: !!o.done, overdue: !!o.late, late: o.late || 0, opened: o.opened || null, until: o.until || null, // "到 2/1", "現在": instead of a day
    // An exam within 48 hours always comes first, whatever else is on today.
    rank: o.kind === 'exam' && !o.tentative && at - ctx.now <= 72 * HOUR && days <= 2 ? -10 + days : (at - ctx.now) / T.DAY_MS + (RANK[o.kind] || 0),
  };
}

// ---------------------------------------------------------------- list

function countdownEntries(ctx) {
  return ctx.countdown.items.map((x) => {
    const e = { ...x, due: x.kind === 'deadline' && x.allDay ? x.lastKey : x.startKey < ctx.today ? ctx.today : x.startKey };
    const d = describe(e, ctx.courses);
    const time = e.allDay ? null : T.hm(e.start);
    return {
      raw: e,
      info: d,
      item: makeItem({
        id: `cal:${e.title}|${e.startKey}`, kind: e.kind, title: d.title, short: d.course && d.type ? `${d.course.short || d.name} ${d.type}` : d.name, key: e.due,
        time, at: e.allDay ? T.at(e.due, '23:59') : e.start, place: d.place, color: e.color, tentative: e.uncertain, done: e.kind !== 'exam', note: d.usualRoom ? '平常教室' : null,
      }, ctx),
    };
  });
}

function listItems(ctx, counted) {
  const out = counted.map((c) => c.item);
  const sem = ctx.cfg.semester || {};
  for (const d of keyDates(ctx.today, sem)) {
    if (T.diffDays(ctx.today, d.startKey) > 62 || (d.id === 'date:break' && d.startKey <= ctx.today)) continue;
    const long = d.endKey > d.startKey;
    const startAt = d.time ? T.at(d.startKey, d.time) : null;
    const endAt = long && d.endTime ? T.at(d.endKey, d.endTime) : null;
    // Tickets on sale, course selection open: for the first hour that is the news, link included.
    const opened = !!startAt && startAt <= ctx.now && ctx.now - startAt < HOUR;
    const open = !long && !!startAt && startAt <= ctx.now;
    if (endAt ? endAt <= ctx.now : open && !opened) continue; // over
    const running = long && (startAt ? startAt <= ctx.now : d.startKey <= ctx.today);
    const lastDay = running && d.endKey === ctx.today;
    const time = lastDay ? d.endTime : running || open ? null : d.time;
    out.push(makeItem({
      id: d.id, kind: lastDay ? 'deadline' : 'date', short: lastDay ? `${d.name}截止` : d.name, key: running ? ctx.today : d.startKey, time,
      title: lastDay ? `${d.name}截止` : d.name,
      until: open ? '現在' : running && !lastDay ? `到 ${T.md(d.endKey)}` : null, color: open || opened ? 'orange' : undefined, opened: opened ? d.time : null, at: running ? endAt || T.at(d.endKey, '23:59') : open ? new Date(startAt.getTime() + HOUR) : startAt || T.at(d.startKey, '23:59'),
      tentative: d.tentative, url: d.url, note: lastDay ? null : running ? (d.endTime ? `${T.md(d.endKey)} ${d.endTime} 截止` : null) : d.note || (long ? `到 ${T.md(d.endKey)}` : null), done: d.id !== 'date:term' && d.id !== 'date:break',
    }, ctx));
  }
  if (ctx.todayInfo.afterTerm) out.push(makeItem({ id: 'setup:term', kind: 'todo', title: '新學期課表還沒設定', key: ctx.today, at: ctx.now, color: 'orange', note: '選完課把課號給 Claude' }, ctx));
  const counting = new Set(counted.map((c) => `${c.raw.title}|${c.raw.startKey}`));
  const tk = ctx.ticket;
  if (tk && !tk.gone) {
    counting.add(tk.id.replace(/^cal:/, ''));
    const seat = [tk.car && `${tk.car} 車`, tk.seat].filter(Boolean).join(' ');
    out.push(makeItem({ id: tk.id, kind: 'ride', title: `高鐵 ${[tk.train, [tk.from, tk.to].filter(Boolean).join('→')].filter(Boolean).join(' ')}`, short: `高鐵${tk.train ? ` ${tk.train}` : ''}`, key: tk.key, time: tk.time, at: tk.departAt, place: seat || null, color: T.diffDays(ctx.today, tk.key) <= 1 ? 'orange' : 'secondary', done: true }, ctx));
  }
  for (const [key, list] of [[ctx.today, ctx.agenda.today], [ctx.tomorrow, ctx.agenda.tomorrow]]) {
    for (const e of list) {
      if (counting.has(`${e.title}|${e.startKey}`) || C.examOver(e, ctx.now)) continue;
      if (key === ctx.tomorrow && e.startKey <= ctx.today) continue; // a multi-day event already listed today
      out.push(makeItem({
        id: out.some((x) => x.id === `cal:${e.title}|${e.startKey}`) ? `cal:${e.title}|${e.startKey}|${T.hm(e.start)}` : `cal:${e.title}|${e.startKey}`, kind: 'event', title: tidy(e.display) || e.display, key, until: key === ctx.today && (e.startKey < key || e.lastKey > key) && (e.allDay ? e.lastKey > key : e.start <= ctx.now) ? `到 ${e.lastKey > key ? T.md(e.lastKey) : T.hm(e.end)}` : null, time: e.allDay || e.startKey < key ? null : T.hm(e.start), at: e.allDay ? T.at(key, '20:00') : e.start, place: e.place, color: e.ongoing && !e.allDay ? 'blue' : 'secondary', done: true,
      }, ctx));
    }
  }
  for (const r of ctx.agenda.reminders) {
    const key = r.dateKey < ctx.today ? ctx.today : r.dateKey;
    const late = r.overdue ? Math.max(1, T.diffDays(r.dateKey, ctx.today)) : 0; // days past due, at least 1
    out.push(makeItem({ id: `rem:${r.id}`, kind: 'todo', title: r.title, key, time: r.hasTime && !r.overdue ? T.hm(r.due) : null, at: r.overdue ? ctx.now : r.hasTime ? r.due : T.at(key, '21:00'), color: late ? 'red' : 'secondary', done: true, late, note: late ? `${T.md(r.dateKey)} 到期` : null }, ctx));
  }
  const booking = ctx.activities.booking;
  const o = ctx.activities.opening;
  if (o) out.push(makeItem({ id: `open:${o.id}`, kind: 'opening', title: `${o.name} 開放預約`, short: `${o.name} 預約`, key: T.dateKey(o.openAt), time: T.hm(o.openAt), at: o.openAt, color: 'orange', url: booking, note: `${T.mdw(o.dateKey)}${o.start}` }, ctx));
  for (const s of [ctx.activities.today, ctx.activities.tomorrow]) {
    if (s && !(o && o.id === s.id)) out.push(makeItem({ id: `act:${s.id}`, kind: 'activity', title: s.name, key: s.dateKey, time: s.start, at: s.startAt, place: s.location, color: 'secondary', url: booking, note: A.spotsText(s) || null }, ctx));
  }
  for (const n of ctx.notices.deadlines || []) {
    if ((n.same || []).some((id) => ctx.done[`notice:${id}`])) continue; // ticked off as the other office's post
    out.push(makeItem({ id: `notice:${n.id}`, kind: 'notice', title: n.short, key: n.deadline, at: T.at(n.deadline, '23:59'), url: n.url, note: n.group, done: true, color: T.diffDays(ctx.today, n.deadline) <= 2 ? 'orange' : 'secondary' }, ctx));
  }
  const nc = ctx.status.next;
  if (nc && T.diffDays(ctx.today, nc.dateKey) <= 4 && !counted.some(({ raw: x }) => x.kind === 'exam' && !x.uncertain && !x.allDay && x.start <= T.addMinutes(nc.startAt, 10) && x.end > nc.startAt)) out.push(makeItem({ id: `class:${nc.dateKey}:${nc.course.id}`, kind: 'class', title: nc.course.short || nc.course.name, key: nc.dateKey, time: nc.start, at: nc.startAt, place: nc.course.room, color: 'secondary', tab: 'class' }, ctx));
  for (const e of M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 2)) {
    if (e.time - ctx.now > 45 * T.DAY_MS) continue;
    out.push(makeItem({ id: `macro:${e.at}`, kind: 'macro', title: e.title, key: T.dateKey(e.time), time: T.hm(e.time), at: e.time, color: e.time - ctx.now < 12 * HOUR ? 'orange' : 'secondary', tab: 'stocks', note: e.confirmed === false ? '預估' : null }, ctx));
  }
  for (const e of (ctx.market && ctx.market.events) || []) {
    if (T.diffDays(ctx.today, e.key) > 14) continue;
    out.push(makeItem({ id: `market:${e.key}:${e.title}`, kind: 'market', title: e.title, key: e.key, color: 'secondary', tab: 'stocks', note: e.note === T.mdw(e.key) ? null : e.note }, ctx));
  }
  const seen = new Set();
  return out
    .filter((i) => !ctx.done[i.id] && !seen.has(i.id) && seen.add(i.id))
    .sort((a, b) => a.rank - b.rank || a.at - b.at || a.title.localeCompare(b.title));
}

// ---------------------------------------------------------------- hero

function ratio(now, from, to) {
  const total = to - from;
  return total > 0 ? Math.min(1, Math.max(0, (now - from) / total)) : 0;
}

function hero(o, ctx) {
  const from = o.from || (o.target ? new Date(o.target.getTime() - EXAM_HOURS * HOUR) : null);
  return {
    kind: o.kind, id: o.id || null, label: o.label, name: o.name, type: o.type || '', title: o.title || (o.type ? `${o.name} ${o.type}` : o.name), place: o.place || null, placeNote: o.placeNote || null,
    big: o.big, unit: o.unit || '', day: o.day || '', when: o.when || '', target: o.target || null, verb: o.verb || '', color: o.color || 'blue', icon: o.icon || ICONS[o.kind] || 'calendar', url: o.url || null, tab: o.tab || 'agenda',
    course: o.course || null, progress: o.progress != null ? o.progress : from && o.target ? ratio(ctx.now, from, o.target) : 0, progressLabel: o.progressLabel || '', days: o.days == null ? 0 : o.days,
  };
}

function classHero(b, ctx, opts = {}) {
  const c = b.course;
  const today = b.dateKey === ctx.today;
  const days = T.diffDays(ctx.today, b.dateKey);
  const first = !ctx.status.blocks.some((x) => x.endAt <= ctx.now);
  const prevEnd = today ? ctx.status.blocks.filter((x) => x.endAt <= ctx.now).map((x) => x.endAt).pop() : null;
  return hero({
    kind: 'class', icon: 'book.fill', id: `class:${b.dateKey}:${c.id}`, label: today ? (first ? '第一堂' : '下一堂') : `${T.relDayLabel(ctx.today, b.dateKey)}第一堂`, name: baseName(c.name).length <= 7 ? baseName(c.name) : c.short || baseName(c.name),
    place: c.room, placeNote: c.roomChanged ? '教室有改' : null, big: b.start, day: today ? '今天' : T.relDayLabel(ctx.today, b.dateKey), when: `${today ? '' : `${T.relDayLabel(ctx.today, b.dateKey)} `}${b.start}–${b.end}`,
    target: b.startAt - ctx.now < 36 * HOUR ? b.startAt : null, verb: '後上課', color: 'blue', tab: 'class', course: c, days, from: prevEnd || new Date(b.startAt.getTime() - (today ? 3 : 14) * HOUR), progressLabel: today && !first ? '下課空檔' : '離上課', ...opts,
  }, ctx);
}

function examHero(entry, ctx) {
  const e = entry.raw;
  const d = entry.info;
  const running = e.start <= ctx.now && ctx.now < e.end && !e.allDay;
  const days = Math.max(0, T.diffDays(ctx.today, e.startKey));
  const base = { kind: 'exam', id: entry.item.id, name: compact(d.name), type: d.type, title: d.title, place: d.place, placeNote: d.usualRoom ? '平常教室' : null, color: 'red', icon: ICONS.exam, course: d.course, days, day: dayWord(days), progressLabel: '48 小時倒數' };
  if (running) return hero({ ...base, label: '考試中', big: T.hm(e.end), when: `到 ${T.hm(e.end)}`, target: e.end, verb: '後結束', from: e.start, progressLabel: '考試時間' }, ctx);
  if (e.allDay) return hero({ ...base, label: `${dayWord(days)}的考試`, big: days <= 2 ? dayWord(days) : String(days), unit: days <= 2 ? '' : '天', when: `${T.mdw(e.startKey)} 全天`, progress: Math.max(0, 1 - days / 2) }, ctx);
  return hero({ ...base, label: `${dayWord(days)}的考試`, big: T.hm(e.start), when: `${dayWord(days)} ${T.hm(e.start)}`, target: e.start, verb: '後開始' }, ctx);
}

// Hero from a list item (deadline, calendar event, key date, booking).
function itemHero(i, ctx, label) {
  if (i.id === 'date:term' && i.days === 0) label = '新學期第一天';
  const soon = i.time && i.at - ctx.now < 36 * HOUR && i.at > ctx.now;
  if (i.id === 'setup:term') return hero({ kind: 'todo', id: i.id, label: '新學期', name: '課表還沒設定', title: i.title, big: T.md(ctx.today), day: '今天', when: i.note, color: 'orange', icon: i.icon, tab: 'class', progress: 1 }, ctx);
  if (i.opened) return hero({ kind: i.kind, id: i.id, label: '開始了', name: compact(i.title), title: i.title, big: '現在', day: '現在', when: `今天 ${i.opened} 開始`, color: 'orange', icon: i.icon, url: i.url, tab: i.tab, progress: 1, progressLabel: '已經開始' }, ctx);
  if (i.late) return hero({ kind: i.kind, id: i.id, label: '還沒完成', name: compact(i.title), title: i.title, big: '過期', day: '今天', when: i.note, color: 'red', icon: i.icon, url: i.url, tab: i.tab, progress: 1, progressLabel: '已過期' }, ctx);
  return hero({
    kind: i.kind, id: i.id, label: label || (i.kind === 'opening' ? `${i.when.replace(` ${i.time}`, '')}開放預約` : i.kind === 'ride' ? `${dayWord(i.days)}的高鐵` : i.kind === 'event' ? (i.until ? '進行中' : `${dayWord(i.days)}行程`) : i.kind === 'deadline' ? '快截止了' : '接下來'),
    name: i.kind === 'opening' ? i.title.replace(/ 開放預約$/, '') : compact(i.title), title: i.title, place: i.place || (i.kind === 'opening' ? `${i.note} 場次` : null), big: i.time || (i.days <= 2 ? dayWord(i.days) : String(i.days)), unit: i.time || i.days <= 2 ? '' : '天',
    day: dayWord(i.days), when: i.time ? `${dayWord(i.days)} ${i.time}` : i.until || i.dateText, target: soon ? i.at : null, verb: i.kind === 'opening' ? '後開放' : i.kind === 'ride' ? '後開車' : i.kind === 'deadline' || i.kind === 'todo' ? '後到' : '後開始',
    color: i.color === 'secondary' ? 'blue' : i.color, icon: i.icon, url: i.url, tab: i.tab, days: i.days, progress: soon ? null : Math.max(0, 1 - i.days / 30), progressLabel: soon ? '倒數' : i.days ? `還有 ${i.days} 天` : i.kind === 'todo' || i.kind === 'deadline' ? '今天到期' : '就是今天',
  }, ctx);
}

function termHero(ctx) {
  const sem = ctx.cfg.semester || {};
  if (!sem.nextSemesterStart || ctx.today >= sem.nextSemesterStart) return null;
  const days = T.diffDays(ctx.today, sem.nextSemesterStart);
  const day1 = sem.winterBreakStart ? T.diffDays(sem.winterBreakStart, ctx.today) + 1 : 1;
  const total = sem.winterBreakStart ? T.diffDays(sem.winterBreakStart, sem.nextSemesterStart) : 56;
  return hero({
    kind: 'term', id: 'date:term', label: `${ctx.breakName}第 ${day1} 天`, name: days === 1 ? '明天開學' : '開學', big: String(days), unit: '天', day: dayWord(days), when: T.mdw(sem.nextSemesterStart), color: 'blue', icon: 'flag.fill', days, tab: 'agenda',
    progress: Math.min(1, Math.max(0, (day1 - 1) / total)), progressLabel: `${ctx.breakName}過了 ${Math.round(Math.min(1, Math.max(0, (day1 - 1) / total)) * 100)}%`,
  }, ctx);
}

function pickHero(ctx, counted, items) {
  const { now, status } = ctx;
  const exams = counted.filter((c) => c.raw.kind === 'exam' && !c.raw.uncertain && c.raw.end > now);
  const nearExam = exams.filter((c) => c.raw.start - now <= EXAM_HOURS * HOUR).sort((a, b) => a.raw.startKey.localeCompare(b.raw.startKey) || Number(a.raw.allDay) - Number(b.raw.allDay) || a.raw.start - b.raw.start)[0];
  const running = exams.find((c) => !c.raw.allDay && c.raw.start <= now && now < c.raw.end);
  if (running) return examHero(running, ctx);
  if (nearExam && !nearExam.raw.allDay && nearExam.raw.start - now <= 3 * HOUR && !(status.nextToday && status.nextToday.endAt > nearExam.raw.start && status.nextToday.startAt < nearExam.raw.start)) return examHero(nearExam, ctx);
  const nt = status.nextToday;
  if (status.current) {
    const b = status.current;
    return hero({
      kind: 'now', icon: 'book.fill', id: `class:${b.dateKey}:${b.course.id}`, label: '上課中', name: baseName(b.course.name).length <= 7 ? baseName(b.course.name) : b.course.short || baseName(b.course.name), place: b.course.room, placeNote: b.course.roomChanged ? '教室有改' : null,
      big: b.end, day: '今天', when: `${b.start}–${b.end}`, target: b.endAt, verb: '後下課', from: b.startAt, color: 'blue', tab: 'class', course: b.course, progressLabel: '上課進度',
    }, ctx);
  }
  // The class you're about to walk to beats an exam on another day (the exam still tops the list).
  if (nt && (!nearExam || nearExam.raw.startKey > ctx.today || (!nearExam.raw.allDay && nt.startAt < nearExam.raw.start && nt.endAt > nearExam.raw.start)) && (nt.minutesUntil <= 240 || T.parts(now).minutes < 6 * 60)) return classHero(nt, ctx);
  if (nearExam) return examHero(nearExam, ctx);
  const soon = items.find((i) => i.time && i.at > now && i.at - now <= HOUR && ['opening', 'event', 'ride', 'deadline', 'date', 'todo'].includes(i.kind));
  if (soon) return itemHero(soon, ctx);
  if (nt) return classHero(nt, ctx);
  const opened = items.find((i) => i.opened);
  if (opened && !nt) return itemHero(opened, ctx);
  const info = ctx.todayInfo;
  const next = status.next;
  const nextDays = next ? T.diffDays(ctx.today, next.dateKey) : 99;
  if (info.winterBreak) {
    const now3 = items.find((i) => i.time && i.at > now && (i.at - now <= 3 * HOUR || (i.kind === 'deadline' && i.days === 0)) && ['event', 'ride', 'deadline', 'date'].includes(i.kind));
    const t = now3 ? itemHero(now3, ctx) : termHero(ctx);
    if (t) return t;
  }
  const event = items.find((i) => i.time && i.at > now && i.days <= 1 && ['event', 'ride', 'deadline', 'date', 'opening'].includes(i.kind) && (i.days === 0 || !(next && nextDays === 1)));
  if (event && (event.days === 0 || nextDays > 1)) return itemHero(event, ctx);
  // The last day of something without a time: before tomorrow's first class, and before a hint.
  const due = items.find((i) => i.kind === 'deadline' && i.days === 0 && !i.tentative);
  if (due) return itemHero(due, ctx);
  if (next && nextDays <= 1) return classHero(next, ctx);
  // A reminder that has been overdue for days stays in the list, but doesn't hog the big spot.
  const near = items.find((i) => i.days <= 14 && i.late <= 1 && ['exam', 'deadline', 'review', 'date', 'event', 'ride', 'todo'].includes(i.kind) && !i.tentative && !(next && nextDays <= 3 && i.days > nextDays));
  if (near && near.kind === 'exam') {
    const c = counted.find((x) => x.item.id === near.id);
    if (c) return hero({ ...examHero(c, ctx), big: near.days <= 2 ? dayWord(near.days) : String(near.days), unit: near.days <= 2 ? '' : '天', target: null, progress: Math.max(0, 1 - near.days / 14), progressLabel: `還有 ${near.days} 天`, label: '下一場考試', when: near.dateText + (near.time ? ` ${near.time}` : '') }, ctx);
  }
  if (near) return itemHero(near, ctx);
  if (next && nextDays <= 14) return classHero(next, ctx);
  const any = items.find((i) => i.days <= 45 && i.late <= 1 && i.kind !== 'macro' && i.kind !== 'market');
  if (any) return itemHero(any, ctx);
  return termHero(ctx) || hero({ kind: 'free', icon: 'sun.max.fill', label: info.offLabel || '今天', name: '沒有安排', big: T.md(ctx.today), when: T.mdw(ctx.today), color: 'blue', progress: 0 }, ctx);
}

// ---------------------------------------------------------------- weather in one line

function weatherLine(ctx) {
  const w = ctx.weather;
  if (!w.ok) return null;
  const evening = T.parts(ctx.now).minutes >= 18 * 60;
  const d = evening ? w.tomorrow : w.today;
  if (!d || d.min == null || d.max == null) return null;
  const u = evening ? w.umbrellaTomorrow : T.parts(ctx.now).hh < 6 ? W.umbrellaForDay(w.wx, ctx.today) : w.umbrellaToday;
  const lo = Math.round(d.min);
  const hi = Math.round(d.max);
  return {
    day: evening ? '明天' : '今天', lo, hi, range: `${lo}–${hi}°`, text: d.text, icon: d.symbol, need: !!(u && u.need), stale: w.stale,
    umbrella: u ? (u.need ? '要帶傘' : '不用帶傘') : '', rain: u && u.need ? W.rangeText(u.range) : null, pop: u ? u.maxPop : null,
  };
}

function buildFocus(ctx) {
  const counted = countdownEntries(ctx).filter((c) => !ctx.done[c.item.id]);
  const all = listItems(ctx, counted);
  const h = pickHero(ctx, counted, all);
  const items = all.filter((i) => i.id !== h.id && !(h.kind === 'exam' && i.kind === 'class' && h.course && i.title === (h.course.short || h.course.name) && h.days === i.days));
  const cur = ctx.weather.current;
  return {
    hero: h,
    items,
    date: T.mdw(ctx.today), md: T.md(ctx.today), weekday: T.weekdayName(ctx.today), time: T.hm(ctx.now),
    tag: ctx.todayInfo.exam ? ctx.todayInfo.exam.label : ctx.todayInfo.offLabel && !ctx.todayInfo.weekend ? ctx.todayInfo.offLabel.replace(/（.*）$/, '') : ctx.mode.title,
    temp: cur && cur.temp != null ? `${Math.round(cur.temp)}°` : null, tempIcon: cur ? cur.symbol : null,
    weather: weatherLine(ctx),
    noticeCount: ctx.notices.recent.length,
    notice: ctx.notices.recent[0] || null,
    night: T.parts(ctx.now).minutes < 6 * 60,
  };
}

module.exports = { buildFocus, describe, matchCourses, baseName, tidy, compact, whenText, dayWord, ICONS };
}, {"../lib/time":"src/lib/time.js","../lib/macro":"src/lib/macro.js","./schedule":"src/widget/schedule.js","./activities-view":"src/widget/activities-view.js","./weather":"src/widget/weather.js","./semester":"src/widget/semester.js","./countdown":"src/widget/countdown.js"}],

"src/widget/game.js": [function (module, exports, require) {
'use strict';
// 打王記分: ticking things off gives experience, every exam that is over drops one treasure, and days
// in a row with something done make a streak. Pure; the numbers live in the widget's state.

const T = require('../lib/time');

const XP = { rem: 20, cal: 30, date: 30, open: 10, act: 10, notice: 10 };
const EXAM_XP = 100;
const MAX_LOOT = 60;

// Treasures. The first ones belong to a course, the rest go round.
const ITEMS = [
  { id: 'integral', name: '積分彎刀', match: /微積分|calculus/i },
  { id: 'apple', name: '牛頓蘋果', match: /普物|物理|physics/i },
  { id: 'gate', name: '邏輯閘戒指', match: /數位|邏輯|digital/i },
  { id: 'mouse', name: '指標滑鼠', match: /C\+\+|計算機程式|程式/i },
  { id: 'disk', name: '軟碟盾牌', match: /計概|計算機概論/i },
  { id: 'flask', name: '發光燒瓶', match: /化學|chem/i },
  { id: 'quill', name: '羽毛筆', match: /英文|英語|商務|中文|english/i },
  { id: 'sword', name: '長劍' }, { id: 'potion', name: '大補藥水' }, { id: 'crown', name: '皇冠' }, { id: 'gem', name: '寶石' }, { id: 'boots', name: '飛天靴' },
];

const emptyGame = () => ({ xp: 0, last: null, streak: 0, best: 0, loot: [], exams: {}, seeded: false });

function cleanGame(raw) {
  const g = raw && typeof raw === 'object' ? raw : {};
  const out = emptyGame();
  if (Number.isFinite(g.xp) && g.xp > 0) out.xp = Math.round(g.xp);
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(g.last || ''))) out.last = g.last;
  for (const k of ['streak', 'best']) if (Number.isInteger(g[k]) && g[k] > 0) out[k] = g[k];
  out.loot = (Array.isArray(g.loot) ? g.loot : []).filter((x) => x && x.id && ITEMS.some((i) => i.id === x.item)).slice(-MAX_LOOT).map((x) => ({ id: String(x.id), item: x.item, name: String(x.name || ''), key: String(x.key || '') }));
  for (const [id, e] of Object.entries(g.exams && typeof g.exams === 'object' ? g.exams : {})) if (e && e.end) out.exams[id] = { name: String(e.name || ''), end: String(e.end) };
  out.seeded = g.seeded === true;
  return out;
}

// Something was done today: experience, and the streak goes on.
function gain(game, xp, now) {
  const today = T.dateKey(now);
  const g = { ...game, xp: Math.max(0, game.xp + xp) };
  if (xp > 0 && g.last !== today) {
    g.streak = g.last === T.addDays(today, -1) ? g.streak + 1 : 1;
    g.last = today;
    g.best = Math.max(g.best, g.streak);
  }
  return g;
}

const xpFor = (id) => XP[String(id).split(':')[0]] || 10;

// Level 1 needs 200, every level 50 more: { level, have, need }
function levelOf(xp) {
  let level = 1;
  let rest = xp;
  while (rest >= 150 + 50 * level && level < 99) { rest -= 150 + 50 * level; level += 1; }
  return { level, have: rest, need: 150 + 50 * level };
}

function itemFor(exam, loot) {
  const own = ITEMS.find((i) => i.match && i.match.test(exam.name));
  const count = (id) => loot.filter((x) => x.item === id).length;
  if (own && !count(own.id)) return own.id;
  const rest = ITEMS.filter((i) => !i.match);
  return rest.slice().sort((a, b) => count(a.id) - count(b.id))[0].id;
}

/**
 * Remembers the exams ahead and turns the ones that are over into treasure.
 * exams: [{ id, name, end: Date }] seen in the calendar now; past: the same for finished ones, given
 * once so that this term's midterms count too. → { game, dropped: [loot] } (same object when nothing changed)
 */
function settle(game, exams, now, past = null) {
  const g = { ...game, exams: { ...game.exams }, loot: game.loot.slice() };
  let changed = false;
  const dropped = [];
  const open = (id, name, end, pay) => {
    if (g.loot.some((x) => x.id === id)) return;
    const loot = { id, item: itemFor({ name }, g.loot), name, key: T.dateKey(end) };
    g.loot.push(loot);
    dropped.push(loot);
    if (pay) g.xp += EXAM_XP;
    changed = true;
  };
  if (past && !g.seeded) {
    for (const e of past) if (e.end <= now) open(e.id, e.name, e.end, true);
    g.seeded = true;
    changed = true;
  }
  for (const e of exams || []) {
    const old = g.exams[e.id];
    if (e.end > now && (!old || old.end !== e.end.toISOString() || old.name !== e.name)) { g.exams[e.id] = { name: e.name, end: e.end.toISOString() }; changed = true; }
  }
  for (const [id, e] of Object.entries(g.exams)) {
    const end = T.parseTime(e.end);
    if (!end) delete g.exams[id];
    else if (end <= now) { open(id, e.name, end, true); delete g.exams[id]; changed = true; }
    // Moved or removed from the calendar while still ahead.
    else if (exams && !exams.some((x) => x.id === id) && end - now < 40 * T.DAY_MS) { delete g.exams[id]; changed = true; }
  }
  g.loot = g.loot.slice(-MAX_LOOT);
  return { game: changed ? g : game, dropped };
}

/** What styles and pages draw: { level, have, need, total, streak, alive, loot: newest first, chest: next exam or null } */
function gameView(game, now, nextExam) {
  const g = cleanGame(game);
  const today = T.dateKey(now);
  const alive = g.last === today;
  const streak = alive || g.last === T.addDays(today, -1) ? g.streak : 0;
  return {
    ...levelOf(g.xp), total: g.xp, streak, alive, best: g.best,
    loot: g.loot.slice().reverse().map((x) => ({ ...x, label: (ITEMS.find((i) => i.id === x.item) || {}).name || '' })),
    chest: nextExam || null,
  };
}

module.exports = { ITEMS, EXAM_XP, emptyGame, cleanGame, gain, xpFor, levelOf, settle, gameView };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/hidden.js": [function (module, exports, require) {
'use strict';
// Parts of the second round that aren't finished yet. They are in the code and tested, but the widget
// doesn't show them; whoever finishes one takes it off this list.
module.exports = new Set(['campus', 'neon', 'leave']);
}, {}],

"src/widget/large.js": [function (module, exports, require) {
'use strict';
// The large widget: today's style (or the dim night view, or an opened page), always with a way back
// to the original layout if anything in here fails.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { addBar } = require('./bar');
const { styleFor } = require('./rotation');
const { autoStyle, specialView } = require('./special');
const pages = require('./pages');

const STYLES = {
  aurora: require('./styles/aurora'),
  wave: require('./styles/wave'),
  orbit: require('./styles/orbit'),
  bay: require('./styles/bay'),
  rpg: require('./styles/rpg'),
  play: require('./styles/play'),
  poster: require('./styles/poster'),
  bento: require('./styles/bento'),
  night: require('./styles/night'),
  campus: require('./styles/campus'),
  leave: require('./styles/campus').leave,
  metro: require('./styles/metro'),
  neon: require('./styles/neon'),
  ticket: require('./styles/ticket'),
  xmas: require('./styles/festival').scene('xmas'),
  fire: require('./styles/festival').scene('fire'),
  spring: require('./styles/festival').scene('spring'),
  school: require('./styles/festival').scene('school'),
};

// Which style is on: the dim night view from midnight to 06:00 (until 換風格 is tapped), a special view
// (time to go, train ticket), the look of a special day, otherwise the rotation.
// → { name, index, day, base?: the style underneath, view?: id of a special view, reason? }
function currentStyle(ctx, state, forced) {
  if (forced) return { name: forced, day: 0 };
  if (state && state.classicLarge) return { name: 'classic', index: 0, day: 0 };
  const auto = autoStyle(ctx, state);
  const s = styleFor(ctx.today, ctx.cfg.styles, state, auto && auto.name);
  if (s.first) s.reason = auto.reason;
  if (s.name === 'classic') return s;
  const fine = (name) => !(state && ((state.badStyles || {})[name] || '') >= ctx.today);
  const day = Math.abs(T.diffDays('2026-12-23', ctx.today)); // another tint every night
  if (ctx.focus.night && !(state && state.awake === ctx.today) && fine('night')) return { ...s, name: 'night', base: s.name, day };
  const v = specialView(ctx, state);
  if (v && fine(v.name)) return { ...s, name: v.name, base: s.name, view: v.id, day };
  return s;
}

/**
 * opts: { state, style: { name, day }, art: { file: Image }, link(tab) → url }
 * env, as styles and pages see it: { ctx, now, day, tab, art, state, link, bar(widget, look) }
 */
function makeEnv(sc, ctx, opts = {}) {
  const ui = createUi(sc, { actions: !(opts.state && opts.state.tapOpensApp) });
  const env = {
    ctx,
    now: ctx.now,
    day: Math.abs((opts.style && opts.style.day) || 0),
    tab: (opts.state && opts.state.tab) || 'main',
    art: opts.art || {},
    state: opts.state || { done: {} },
    link: opts.link || (() => null),
  };
  env.bar = (w, look) => addBar(ui, w, env, look);
  return { ui, env };
}

function neededArt(ctx, style, tab, state) {
  const m = STYLES[style.name];
  return m && m.art && tab === 'main' ? m.art(ctx.focus, { ctx, now: ctx.now, day: Math.abs(style.day || 0), state: state || { done: {} } }) : [];
}

function renderLarge(sc, ctx, opts = {}) {
  const style = opts.style;
  const m = STYLES[style.name];
  if (!m) throw new Error(`沒有「${style.name}」這套風格`);
  const { ui, env } = makeEnv(sc, ctx, opts);
  if (env.tab === 'main') return m.render(ui, ctx.focus, env);
  return pages.render(ui, env, m.skin(ui, env));
}

module.exports = { STYLES, currentStyle, makeEnv, neededArt, renderLarge };
}, {"../lib/time":"src/lib/time.js","./ui":"src/widget/ui.js","./bar":"src/widget/bar.js","./rotation":"src/widget/rotation.js","./special":"src/widget/special.js","./pages":"src/widget/pages.js","./styles/aurora":"src/widget/styles/aurora.js","./styles/wave":"src/widget/styles/wave.js","./styles/orbit":"src/widget/styles/orbit.js","./styles/bay":"src/widget/styles/bay.js","./styles/rpg":"src/widget/styles/rpg.js","./styles/play":"src/widget/styles/play.js","./styles/poster":"src/widget/styles/poster.js","./styles/bento":"src/widget/styles/bento.js","./styles/night":"src/widget/styles/night.js","./styles/campus":"src/widget/styles/campus.js","./styles/metro":"src/widget/styles/metro.js","./styles/neon":"src/widget/styles/neon.js","./styles/ticket":"src/widget/styles/ticket.js","./styles/festival":"src/widget/styles/festival.js"}],

"src/widget/layout.js": [function (module, exports, require) {
'use strict';
// Builds a renderer-independent layout model for each mode and widget size.
// The Scriptable renderer (render-widget.js) and the text preview (render-text.js) both draw this model.
//
// layout  = { family, mode, title, subtitle, symbol, headerRight, sections, glance, footer, refreshAt }
// section = { id, title, titleRight: [seg], rows: [row], tone }
// row     = { icon, iconColor, left: [seg], right: [seg], big, muted, url }
// seg     = { t: text, c: colour token, b: bold }

const T = require('../lib/time');
const M = require('../lib/macro');
const K = require('./stocks');
const F = require('./feeds');
const W = require('./weather');
const { nextBoundary } = require('./mode');
const A = require('./activities-view');

// Space budget in "row units" (one 13 pt row). Medium has no section titles and at most 2 rows per
// section so that more kinds of information fit.
const FAMILY = {
  large: { maxUnits: 16.5, maxSections: 5, titles: true, headerCost: 0.9, sectionCost: 0.9 },
  medium: { maxUnits: 6.5, maxSections: 4, titles: false, headerCost: 0, sectionCost: 0.3, maxRows: 2 },
  small: { glanceItems: 3 },
};

const seg = (t, c, b) => ({ t: String(t), c: c || null, b: !!b });
// A label drawn as a tinted capsule (urgent countdowns, alerts).
const pill = (t, c) => ({ t: String(t), c: c || null, b: true, p: true });
const row = (o) => ({ icon: null, iconColor: null, left: [], right: [], big: false, muted: false, url: null, ...o });

// ---------------------------------------------------------------- small helpers

function roomSegs(course) {
  return course.roomChanged ? [seg(`${course.room} ⚠︎`, 'orange')] : [seg(course.room || '', 'secondary')];
}

function classRow(block, opts = {}) {
  const c = block.course;
  const time = opts.range ? `${block.start}–${block.end}` : block.start;
  return row({
    icon: 'book',
    iconColor: 'secondary',
    left: [seg(time, 'secondary'), seg(` ${c.short || c.name}`, opts.muted ? 'secondary' : null, !opts.muted)],
    right: roomSegs(c),
    muted: !!opts.muted,
    big: !!opts.big,
  });
}

function countdownRow(item) {
  return row({
    icon: item.kind === 'exam' ? 'pencil.circle.fill' : 'clock.fill',
    iconColor: item.uncertain ? 'gray' : item.color === 'secondary' ? 'secondary' : item.color,
    left: [seg(item.display, item.uncertain ? 'gray' : null)],
    right: [item.color === 'red' || item.color === 'orange' ? pill(item.label || '', item.color) : seg(item.label || '', item.color)],
  });
}

function pinnedRow(ctx, opts = {}) {
  const s = ctx.stocks;
  const left = [];
  for (const q of s.pinned) {
    const pct = opts.weekly ? s.weekly[q.code] : q.changePct;
    const lim = !opts.weekly && K.limitText(q.limit);
    left.push(seg(`${q.name} `), seg(K.formatPrice(q.price), null, true), seg(' '), lim ? pill(lim, q.limit) : seg(K.formatPct(pct), K.trendColor(pct)), seg('　'));
  }
  if (s.index) {
    const pct = opts.weekly ? s.weekly[s.index.code] : s.index.changePct;
    left.push(seg('加權 '), seg(K.formatPrice(Math.round(s.index.price)), null, true), seg(' '), seg(K.formatPct(pct), K.trendColor(pct)));
  }
  if (!left.length) return null;
  if (left[left.length - 1].t === '　') left.pop();
  return row({ left, right: opts.right || [], muted: s.stale && s.status.open });
}

function themeRow(sum) {
  if (!sum || sum.avg == null) return row({ left: [seg(sum ? sum.name : '—', 'secondary')], right: [seg('沒有資料', 'gray')] });
  const right = [];
  // Stocks at the daily limit show a capsule like trading apps do, instead of the bare percentage.
  const pct = (m) => (m.limit && K.limitText(m.limit) ? pill(K.limitText(m.limit), m.limit === 'up' ? 'up' : 'down') : seg(K.formatPct(m.value, 1), K.trendColor(m.value)));
  if (sum.top) right.push(seg(`${sum.top.name} `, 'secondary'), pct(sum.top));
  if (sum.bottom) right.push(seg(`  ${sum.bottom.name} `, 'secondary'), pct(sum.bottom));
  return row({ left: [seg(sum.name), seg(` ${K.formatPct(sum.avg)}`, K.trendColor(sum.avg), true)], right });
}

function weatherNowRow(ctx) {
  const w = ctx.weather;
  const cur = w.current;
  const day = w.today;
  if (!cur && !day) return null;
  const left = [];
  if (cur && cur.temp != null) left.push(seg(`${Math.round(cur.temp)}°`, null, true), seg(` ${cur.text}`));
  else if (day) left.push(seg(day.text, null, true));
  if (day && day.min != null && day.max != null) left.push(seg(` · ${Math.round(day.min)}°–${Math.round(day.max)}°`, 'secondary'));
  const right = [];
  if (cur && cur.apparent != null && Math.abs(cur.apparent - cur.temp) >= 2) right.push(seg(`體感 ${Math.round(cur.apparent)}°`, 'secondary'));
  if (w.stale && w.fetchedAt) right.push(seg(` ${T.hm(w.fetchedAt)} 的資料`, 'gray'));
  return row({ icon: (cur || day).symbol, iconColor: 'secondary', left, right, muted: w.stale });
}

function umbrellaRow(u, muted, dayWord) {
  if (!u) return null;
  if (u.need) {
    const pop = u.peak && u.peak.pop != null ? `（${u.peak.pop}%）` : '';
    return row({
      icon: 'umbrella.fill',
      iconColor: 'orange',
      left: [seg(`${dayWord || ''}要帶傘`, 'orange', true), seg(` · ${W.rangeText(u.range)} 最可能下雨${pop}`, 'secondary')],
      muted,
    });
  }
  const peak = u.peak && u.peak.pop != null ? ` · 降雨機率最高 ${u.maxPop}%（${T.hm(u.peak.time)}）` : '';
  return row({ icon: 'umbrella', iconColor: 'secondary', left: [seg(`${dayWord || ''}不用帶傘`), seg(peak, 'secondary')], muted });
}

function sunRow(ctx) {
  const s = ctx.weather.sun;
  if (!s) return null;
  return row({ icon: 'sun.max.fill', iconColor: s.kind === 'strong' ? 'orange' : 'yellow', left: [seg(s.text, s.kind === 'strong' ? 'orange' : null)] });
}

// Hourly chance of rain for the next 12 hours as small bars (only shown when it will rain).
function rainBarsRow(ctx) {
  const hours = W.hoursBetween(ctx.weather.wx, ctx.now, new Date(ctx.now.getTime() + 11 * 3600000)).slice(0, 12);
  if (hours.length < 4) return null;
  const values = hours.map((h) => (h.pop == null ? 0 : h.pop));
  const peak = hours.reduce((a, b) => ((b.pop || 0) > (a.pop || 0) ? b : a));
  return row({
    kind: 'bars',
    values,
    threshold: 50,
    left: [seg(`${T.pad2(hours[0].hour)} 時`, 'secondary')],
    right: [seg(`${T.pad2(hours[hours.length - 1].hour)} 時 · 最高 ${peak.pop || 0}%`, 'secondary')],
    muted: ctx.weather.stale,
  });
}

function weatherMissingRow() {
  return row({ icon: 'cloud', iconColor: 'gray', left: [seg('天氣暫時抓不到', 'gray')], muted: true });
}

function examListRows(list, max = 4) {
  if (!list || !list.length) return [row({ left: [seg('行事曆裡沒有這週的考試', 'secondary')], muted: true })];
  return list.slice(0, max).map((e) => row({
    icon: 'pencil.circle.fill',
    iconColor: e.uncertain ? 'gray' : e.color,
    left: [seg(T.mdw(e.startKey), 'secondary'), seg(` ${e.display}`, e.uncertain ? 'gray' : null)],
    right: [seg(e.label, e.color, !e.uncertain)],
  }));
}

// Countdown items not already shown in the red 48-hour alert.
function listItems(ctx) {
  const shown = new Set(ctx.countdown.alerts.slice(0, 2));
  return ctx.countdown.items.filter((e) => !shown.has(e));
}

function examWeekTitle(exam) {
  return exam ? `本週考試（${exam.label}）` : '本週考試';
}

// ---------------------------------------------------------------- sections

function alertSection(ctx) {
  const a = ctx.countdown.alerts;
  if (!a.length) return null;
  return {
    id: 'alert',
    title: '48 小時內考試',
    tone: 'alert',
    rows: a.slice(0, 2).map((e) => row({
      icon: 'exclamationmark.triangle.fill',
      iconColor: 'red',
      left: [seg(e.display, 'red', true)],
      right: [pill(e.label, 'red')],
    })),
  };
}

function weatherTodaySection(ctx, title = '今天天氣') {
  const w = ctx.weather;
  if (!w.ok) return { id: 'weather', title, rows: [weatherMissingRow()] };
  const u = w.umbrellaToday;
  const rows = [weatherNowRow(ctx), umbrellaRow(u, w.stale), u && u.need ? rainBarsRow(ctx) : null, sunRow(ctx)].filter(Boolean);
  return { id: 'weather', title, rows };
}

function scheduleTodaySection(ctx) {
  if (!ctx.todayInfo.classDay) return null;
  if (ctx.exams.today) {
    return { id: 'exams', title: examWeekTitle(ctx.exams.today), rows: examListRows(ctx.exams.todayWeek) };
  }
  const blocks = ctx.status.blocks;
  if (!blocks.length) return { id: 'schedule', title: '今日課表', rows: [row({ left: [seg('今天沒有課', 'secondary')] })] };
  const first = blocks.find((b) => b.startAt > ctx.now);
  const titleRight = first && first === blocks[0]
    ? [seg(`第一堂還有 ${T.durationText(Math.ceil((first.startAt - ctx.now) / 60000))}`, 'secondary')]
    : [];
  return {
    id: 'schedule',
    title: '今日課表',
    titleRight,
    rows: blocks.map((b) => classRow(b, { range: true, muted: b.endAt <= ctx.now })),
  };
}

// What the large widget and the lock screen lead with and the calendar's exams don't cover: course
// selection, ticket sales, reminders, days until term. Most important first.
const WORTH = new Set(['deadline', 'date', 'event', 'todo', 'opening', 'term', 'review']);
function otherDates(ctx, listed) {
  const f = ctx.focus;
  if (!f) return [];
  const known = new Set(listed.flatMap((e) => [e.title, e.display]));
  return [f.hero, ...f.items].filter((i) => WORTH.has(i.kind) && i.id !== 'setup:term' && !known.has(i.title) && !known.has(String(i.id).replace(/^cal:|\|.*$/g, '')));
}
const dateWhen = (i) => (i.unit === '天' ? `${i.big} 天後` : i.when);
const dateRow = (i, big) => row({
  icon: i.icon, iconColor: ['red', 'orange'].includes(i.color) ? i.color : 'secondary', left: [seg(i.title)], big: !!big,
  right: [i.color === 'orange' || i.color === 'red' ? pill(dateWhen(i), i.color) : seg(dateWhen(i), 'secondary')],
});

function countdownSection(ctx, n, title = '倒數') {
  const items = listItems(ctx).slice(0, n);
  const more = otherDates(ctx, items).slice(0, n - items.length).map((i) => dateRow(i));
  if (ctx.countdown.error && !items.length) {
    return { id: 'countdown', title, rows: [row({ icon: 'calendar', iconColor: 'gray', left: [seg(ctx.countdown.error, 'gray')], muted: true })] };
  }
  if (!items.length && !more.length) {
    return ctx.countdown.alerts.length ? null : { id: 'countdown', title, rows: [row({ left: [seg('45 天內沒有考試或截止', 'secondary')] })] };
  }
  return { id: 'countdown', title, rows: [...items.map((e) => countdownRow(e)), ...more] };
}

function nowClassSection(ctx) {
  if (ctx.exams.today) {
    return { id: 'exams', title: examWeekTitle(ctx.exams.today), rows: examListRows(ctx.exams.todayWeek, 3) };
  }
  const st = ctx.status;
  if (st.current) {
    const c = st.current.course;
    const left = st.current.minutesLeft;
    return {
      id: 'now',
      title: '現在',
      titleRight: [seg(`${st.current.start}–${st.current.end}`, 'secondary')],
      rows: [row({
        icon: 'book.fill',
        iconColor: 'blue',
        left: [seg(c.short || c.name, null, true), seg(' · ', 'secondary'), ...roomSegs(c)],
        right: [seg(`還有 ${T.durationText(left)}下課`, left <= 10 ? 'orange' : 'secondary', left <= 10)],
      }), progressRow(st.current, ctx.now)],
    };
  }
  if (st.nextToday) return null; // break: the "next class" section says it all
  return { id: 'now', title: '現在', rows: [row({ icon: 'checkmark.circle.fill', iconColor: 'green', left: [seg('今天的課上完了', null, true)] })] };
}

// Thin bar showing how much of the current class has passed.
function progressRow(block, now) {
  const total = block.endAt - block.startAt;
  const value = total > 0 ? Math.min(1, Math.max(0, (now - block.startAt) / total)) : 0;
  return row({ kind: 'progress', value, color: block.minutesLeft <= 10 ? 'orange' : 'blue' });
}

// An EEARS session the user can attend (English Table…), with spots left and place.
function activityRow(s, prefix) {
  if (!s) return null;
  const spots = A.spotsText(s);
  return row({
    icon: 'person.2.fill',
    iconColor: 'blue',
    left: [seg(prefix || '', 'secondary'), seg(s.start, null, true), seg(` ${s.name}`, null, true), seg(spots ? ` · ${spots}` : '', s.avail != null && s.avail <= 3 ? 'orange' : 'secondary')],
    right: s.location ? [seg(s.location, 'secondary')] : [],
  });
}

function openingRow(ctx) {
  const o = ctx.activities.opening;
  if (!o) return null;
  const sameDay = T.dateKey(o.openAt) === ctx.today;
  return row({
    icon: 'bell.fill',
    iconColor: 'orange',
    left: [seg(`${sameDay ? '今天' : '明天'} ${T.hm(o.openAt)} `, 'orange', true), seg('開放預約 ', 'orange'), seg(`${o.name} ${T.mdw(o.dateKey)}`, 'secondary')],
  });
}

function nextClassSection(ctx) {
  if (ctx.exams.today) return null;
  const n = ctx.status.next;
  if (!n) return null;
  const c = n.course;
  const when = n.rel === '今天' ? n.start : `${n.rel} ${n.start}`;
  const right = n.rel === '今天' ? [seg(when, null, true), seg(`（${T.durationText(n.minutesUntil)}後）`, 'secondary')] : [seg(when, null, true)];
  const rows = [row({ icon: 'book.fill', iconColor: 'secondary', left: [seg(c.short || c.name, null, true), seg(' · ', 'secondary'), ...roomSegs(c)], right })];
  const st = ctx.status;
  const titleRight = !st.current && st.nextToday ? [seg(st.inBreak ? '下課空檔' : '還沒上課', 'secondary')] : [];
  return { id: 'next', title: '下一堂', titleRight, rows };
}

function stockMiniSection(ctx) {
  const s = ctx.stocks;
  if (!s.ok || !s.status.todayTraded) return null;
  const r = pinnedRow(ctx);
  if (!r) return null;
  return { id: 'stocks', title: '台股', titleRight: [seg(s.status.label, s.status.open ? 'secondary' : 'gray')], rows: [r] };
}

function stocksSection(ctx, opts = {}) {
  const s = ctx.stocks;
  const title = '台股';
  if (!s.ok) {
    return { id: 'stocks', title, rows: [row({ icon: 'chart.bar.fill', iconColor: 'gray', left: [seg('台股資料暫時抓不到', 'gray')], muted: true })] };
  }
  const weekly = opts.weekly && s.hasWeekly;
  const label = weekly ? `截至 ${T.md(s.status.dateKey)}` : s.status.label;
  const rows = [pinnedRow(ctx, { weekly })].filter(Boolean);
  const themes = weekly ? s.weeklyThemes : s.themes;
  for (const t of themes) rows.push(themeRow(t));
  return { id: 'stocks', title: weekly ? '本週台股' : '台股', titleRight: [seg(label, 'secondary')], rows };
}

function afternoonMiscSection(ctx) {
  const rows = [];
  const w = ctx.weather;
  if (w.ok && w.eveningRain) {
    const u = w.eveningRain;
    rows.push(u.need
      ? row({ icon: 'cloud.rain.fill', iconColor: 'orange', left: [seg('晚上可能下雨', 'orange', true), seg(` · ${W.rangeText(u.range)}（${u.peak.pop}%）`, 'secondary')], muted: w.stale })
      : row({ icon: 'moon.stars.fill', iconColor: 'secondary', left: [seg('晚上不會下雨'), seg(` · 降雨機率最高 ${u.maxPop}%`, 'secondary')], muted: w.stale }));
  } else if (!w.ok) rows.push(weatherMissingRow());
  rows.push(noticesCountRow(ctx));
  return { id: 'misc', title: '', rows: rows.filter(Boolean) };
}

function noticesCountRow(ctx) {
  const n = ctx.notices;
  if (!n.feed) {
    return row({ icon: 'megaphone.fill', iconColor: 'gray', left: [seg(n.missing ? '公告資料還沒建立' : '公告資料暫時抓不到', 'gray')], muted: true });
  }
  const count = n.recent.length;
  return row({
    icon: 'megaphone.fill',
    iconColor: count ? 'blue' : 'secondary',
    left: [seg('過去 24 小時新公告 '), seg(`${count} 則`, null, true)],
    right: n.stale && n.checkedAt ? [seg(`${T.hm(n.checkedAt)} 的資料`, 'gray')] : [],
    muted: n.stale,
  });
}

function week7Section(ctx) {
  const items = listItems(ctx).filter((e) => e.days <= 7);
  if (!items.length) {
    return ctx.countdown.alerts.length ? null : { id: 'week7', title: '7 天內考試／截止', rows: [row({ left: [seg('7 天內沒有考試或截止', 'secondary')] })] };
  }
  return { id: 'week7', title: '7 天內考試／截止', rows: items.slice(0, 3).map((e) => countdownRow(e)) };
}

// Next class from the evening / late-night point of view.
function upcomingFirstSection(ctx, opts = {}) {
  const n = ctx.status.next;
  const rows = [];
  // No timetable during winter break, or when there's no class in the next two weeks.
  if (!n || (ctx.nextInfo && ctx.nextInfo.winterBreak) || T.diffDays(ctx.today, n.dateKey) > 14) return null;
  if (ctx.nextInfo && ctx.nextInfo.exam) {
    const title = ctx.todayInfo.exam || n.rel === '今天' ? examWeekTitle(ctx.nextInfo.exam) : `${n.rel}起${ctx.nextInfo.exam.label}`;
    return { id: 'exams', title, rows: examListRows(ctx.exams.next, opts.big ? 2 : 3) };
  }
  rows.push(classRow(n, { big: opts.big }));
  const title = opts.title || (n.rel === '明天' ? '明天第一堂' : n.rel === '今天' ? '第一堂' : `${n.rel}第一堂`);
  // The title already names the day unless it's today's first class.
  rows[rows.length - 1].right = n.rel === '今天' ? [seg('今天', null, true), seg(' · ', 'secondary'), ...roomSegs(n.course)] : roomSegs(n.course);
  return { id: 'first', title, rows };
}

// Evening: tomorrow's first class (or holiday / exam week) and tomorrow's weather in one card.
function tomorrowSection(ctx) {
  const rows = [];
  let title = '明天';
  const n = ctx.status.next;
  const info = ctx.tomorrowInfo;
  const winter = info.winterBreak || (ctx.nextInfo && ctx.nextInfo.winterBreak);
  if (!info.classDay && info.offLabel && !(info.weekend && !n)) {
    const next = ctx.cfg.semester && ctx.cfg.semester.nextSemesterStart;
    const text = info.winterBreak && !ctx.todayInfo.winterBreak ? `明天開始放${ctx.breakName}${next ? `（${T.md(next)} 開學）` : ''}`
      : info.winterBreak ? null : info.weekend ? '明天是週末' : `明天放假：${info.offLabel}`;
    if (text) rows.push(row({ icon: 'calendar', iconColor: 'secondary', left: [seg(text, 'secondary')] }));
  }
  if (!winter && n && T.diffDays(ctx.today, n.dateKey) <= 14) {
    if (ctx.nextInfo && ctx.nextInfo.exam) {
      title = n.rel === '明天' ? `明天 · ${ctx.nextInfo.exam.label}` : `${n.rel} · ${ctx.nextInfo.exam.label}`;
      rows.push(...examListRows(ctx.exams.next, 2));
    } else {
      const c = n.course;
      rows.push(row({
        icon: 'book.fill',
        iconColor: 'secondary',
        left: [seg(n.rel === '明天' ? '第一堂 ' : `${n.rel} `, 'secondary'), seg(n.start, null, true), seg(` ${c.short || c.name}`, null, true)],
        right: roomSegs(c),
      }));
    }
  }
  const w = ctx.weather;
  const d = w.tomorrow;
  if (!w.ok) rows.push(weatherMissingRow());
  else if (d) {
    const u = w.umbrellaTomorrow;
    rows.push(row({
      icon: d.symbol,
      iconColor: 'secondary',
      left: [seg(`${Math.round(d.min)}°–${Math.round(d.max)}°`, null, true), seg(` ${d.text}`), seg(` · 降雨 ${d.popMax}%`, 'secondary')],
      right: u && u.need ? [seg('要帶傘 ', 'orange', true), seg(W.rangeText(u.range), 'orange')] : [seg('不用帶傘', 'secondary')],
      muted: w.stale,
    }));
  }
  const act = activityRow(ctx.activities.tomorrow, '活動 ');
  if (act) rows.push(act);
  const open = openingRow(ctx);
  if (open) rows.push(open);
  return rows.length ? { id: 'tomorrow', title, rows } : null;
}

function noticesTitlesSection(ctx) {
  const n = ctx.notices;
  if (!n.feed) return { id: 'notices', title: '公告', rows: [noticesCountRow(ctx)] };
  const recent = n.recent;
  if (!recent.length) return { id: 'notices', title: '今天新公告', rows: [row({ icon: 'megaphone', iconColor: 'secondary', left: [seg('過去 24 小時沒有新公告', 'secondary')], muted: n.stale })] };
  return {
    id: 'notices',
    title: '今天新公告',
    titleRight: [seg(`${recent.length} 則`, 'secondary')],
    rows: recent.slice(0, 2).map((item) => row({
      left: [seg(item.group || '公告', 'blue'), seg(` ${item.title}`)],
      url: item.url,
      muted: n.stale,
    })),
  };
}

function macroSection(ctx) {
  const m = ctx.macro;
  if (m.tonight.length) {
    return {
      id: 'macro',
      title: '今晚美股大事',
      rows: m.tonight.slice(0, 2).map((e) => row({
        icon: 'chart.bar.fill',
        iconColor: 'orange',
        left: [seg(e.title), seg(e.confirmed === false ? '（預估）' : '', 'secondary')],
        right: [seg(M.nightLabel(e.time, ctx.now), 'orange', true)],
      })),
    };
  }
  if (!m.next) return null;
  return { id: 'macro', title: '', rows: [macroNextRow(ctx, m.next)] };
}

function macroNextRow(ctx, e) {
  const days = M.daysUntil(e.time, ctx.now);
  return row({
    icon: 'chart.bar.fill',
    iconColor: 'secondary',
    left: [seg(e.title), seg(` ${M.whenText(e.time)}`, 'secondary'), seg(e.confirmed === false ? ' 預估' : '', 'gray')],
    right: [seg(days <= 1 ? (days === 0 ? '今天' : '明天') : `還有 ${days} 天`, 'secondary')],
  });
}

function nearestExamSection(ctx, big) {
  const e = ctx.countdown.items.find((x) => x.kind === 'exam');
  if (e && ctx.countdown.alerts.includes(e)) return null; // already in the red alert
  if (!e) {
    const next = otherDates(ctx, [])[0];
    if (next) return { id: 'exam', title: '接下來', rows: [dateRow(next, big)] };
    return { id: 'exam', title: '最近的考試', rows: [row({ left: [seg('45 天內沒有考試', 'secondary')], big })] };
  }
  const r = countdownRow(e);
  r.big = !!big;
  return { id: 'exam', title: '最近的考試', rows: [r] };
}

function classdayMiscSection(ctx) {
  const rows = [];
  const s = ctx.weather.sun;
  if (s && T.at(ctx.today, s.end) > ctx.now) rows.push(sunRow(ctx));
  if (ctx.weather.ok && ctx.weather.umbrellaToday && ctx.weather.umbrellaToday.need) rows.push(umbrellaRow(ctx.weather.umbrellaToday, ctx.weather.stale));
  const act = activityRow(ctx.activities.today, '今天 ');
  if (act) rows.push(act);
  if (!rows.length) return null;
  return { id: 'misc', title: '', rows };
}

// ---------------------------------------------------------------- modes

const MODE_SECTIONS = {
  morning: [alertSection, weatherTodaySection, scheduleTodaySection, (ctx) => countdownSection(ctx, 3)],
  classday: [alertSection, nowClassSection, nextClassSection, stockMiniSection, classdayMiscSection, (ctx) => countdownSection(ctx, 2)],
  afternoon: [alertSection, stocksSection, (ctx) => countdownSection(ctx, 3), afternoonMiscSection],
  evening: [alertSection, week7Section, tomorrowSection, noticesTitlesSection, macroSection],
  latenight: [alertSection, (ctx) => upcomingFirstSection(ctx, { big: true }), (ctx) => nearestExamSection(ctx, true)],
  holiday: [alertSection, (ctx) => countdownSection(ctx, 3), weatherTodaySection, (ctx) => upcomingFirstSection(ctx), (ctx) => stocksSection(ctx, { weekly: true })],
  winter: [alertSection, (ctx) => countdownSection(ctx, 3), weatherTodaySection, (ctx) => stocksSection(ctx, { weekly: true })],
};

// ---------------------------------------------------------------- small widget ("glance")

function glanceItems(ctx) {
  const items = [];
  const add = (x) => { if (x) items.push(x); };
  const a = ctx.countdown.alerts[0];
  if (a) add({ icon: 'exclamationmark.triangle.fill', color: 'red', title: a.label, detail: a.display });
  const nextClass = (prefix) => {
    const n = ctx.status.next;
    if (!n || T.diffDays(ctx.today, n.dateKey) > 14 || (ctx.nextInfo && ctx.nextInfo.winterBreak)) return null;
    if (ctx.nextInfo && ctx.nextInfo.exam) {
      const e = (ctx.exams.next || []).find((x) => x !== a);
      return e
        ? { icon: 'pencil.circle.fill', color: e.color, title: `${T.md(e.startKey)} ${e.label}`, detail: e.display }
        : { icon: 'pencil.circle.fill', title: ctx.nextInfo.exam.label, detail: '行事曆裡沒有這週的考試' };
    }
    const rel = n.rel === '今天' ? '' : `${n.rel} `;
    return { icon: 'book.fill', title: `${prefix || rel}${n.start} ${n.course.short || n.course.name}`, detail: n.course.room };
  };
  const topCountdown = () => {
    const e = ctx.countdown.items.find((x) => x !== a);
    if (e) return { icon: e.kind === 'exam' ? 'pencil.circle.fill' : 'clock.fill', color: e.color, title: e.label, detail: e.display };
    const d = otherDates(ctx, a ? [a] : [])[0];
    return d ? { icon: d.icon, color: ['red', 'orange'].includes(d.color) ? d.color : null, title: dateWhen(d), detail: d.title } : null;
  };
  const umbrella = (u, word) => (u ? { icon: u.need ? 'umbrella.fill' : 'umbrella', color: u.need ? 'orange' : null, title: `${word || ''}${u.need ? '要帶傘' : '不用帶傘'}`, detail: u.need ? W.rangeText(u.range) : `降雨 ${u.maxPop}%` } : null);
  const stocks = () => {
    const s = ctx.stocks;
    const q = s.pinned[0];
    if (!q) return null;
    return { icon: 'chart.bar.fill', color: K.trendColor(q.changePct), title: `${q.name} ${K.formatPct(q.changePct)}`, detail: s.index ? `加權 ${K.formatPct(s.index.changePct)}` : s.status.label };
  };
  const st = ctx.status;
  switch (ctx.mode.mode) {
    case 'morning':
      add(nextClass('第一堂 '));
      add(umbrella(ctx.weather.umbrellaToday));
      add(topCountdown());
      break;
    case 'classday':
      if (st.current) add({ icon: 'book.fill', color: 'blue', title: `${st.current.course.short} 剩 ${st.current.minutesLeft} 分`, detail: st.current.course.room });
      add(nextClass());
      add(topCountdown());
      break;
    case 'afternoon':
      add(stocks());
      add(topCountdown());
      add(umbrella(ctx.weather.eveningRain, '晚上'));
      break;
    case 'evening':
      add(nextClass());
      add(topCountdown());
      add(umbrella(ctx.weather.umbrellaTomorrow, '明天'));
      break;
    case 'latenight':
      add(nextClass());
      add(topCountdown());
      break;
    default:
      add(topCountdown());
      add(ctx.weather.current ? { icon: ctx.weather.current.symbol, title: `${Math.round(ctx.weather.current.temp)}° ${ctx.weather.current.text}`, detail: ctx.weather.today ? `${Math.round(ctx.weather.today.min)}°–${Math.round(ctx.weather.today.max)}°` : '' } : null);
      add(nextClass());
  }
  return items.slice(0, FAMILY.small.glanceItems);
}

// ---------------------------------------------------------------- fitting & assembly

function rowCost(r) {
  if (r.kind === 'progress') return 0.4;
  if (r.kind === 'bars') return 1.4;
  return r.big ? 1.5 : 1;
}

function fitSections(sections, family) {
  const f = FAMILY[family] || FAMILY.large;
  const out = [];
  let used = 0;
  for (const s of sections) {
    if (!s || !s.rows || !s.rows.length) continue;
    if (out.length >= f.maxSections) break;
    const head = (s.title && f.titles ? f.headerCost : 0) + f.sectionCost;
    let cost = 0;
    let n = 0;
    for (const r of s.rows.slice(0, f.maxRows || s.rows.length)) {
      if (used + head + cost + rowCost(r) > f.maxUnits + 1e-9) break;
      cost += rowCost(r);
      n++;
    }
    if (!n) continue;
    out.push({ ...s, rows: s.rows.slice(0, n), truncated: n < s.rows.length });
    used += head + cost;
  }
  return out;
}

function safeSections(ctx, builders) {
  return builders.map((b) => {
    try {
      return b(ctx);
    } catch (e) {
      return { id: 'error', title: '', rows: [row({ icon: 'exclamationmark.circle', iconColor: 'gray', left: [seg(`這區暫時無法顯示：${e.message}`, 'gray')], muted: true })] };
    }
  });
}

const ACCESSORY = new Set(['accessoryRectangular', 'accessoryCircular', 'accessoryInline']);

// Lock-screen widgets: monochrome, tiny. Built from the same "glance" items as the small widget.
function accessoryContent(ctx) {
  let items = [];
  try {
    items = glanceItems(ctx);
  } catch (e) {
    items = [];
  }
  const st = ctx.status;
  const first = items[0] || { title: ctx.mode.title, detail: T.mdw(ctx.today) };
  const second = items[1] || null;
  const lines = [first.title, first.detail || '', second ? `${second.title}${second.detail ? ` ${second.detail}` : ''}` : ''].filter(Boolean).slice(0, 3);
  // Circular: the single most useful number right now.
  let circular;
  const alert = ctx.countdown.alerts[0];
  if (st.current) circular = { big: String(st.current.minutesLeft), small: '分下課', icon: 'book.fill', progress: progressRow(st.current, ctx.now).value };
  else if (alert) circular = { big: alert.days === 0 ? '今天' : `D-${alert.days}`, small: '考試', icon: 'exclamationmark.triangle.fill' };
  else if (st.nextToday) circular = { big: st.nextToday.start, small: st.nextToday.course.short || '下一堂', icon: 'book.fill' };
  else if (ctx.weather.current && ctx.weather.current.temp != null) circular = { big: `${Math.round(ctx.weather.current.temp)}°`, small: ctx.weather.current.text, icon: ctx.weather.current.symbol };
  else circular = { big: T.md(ctx.today), small: `週${T.weekdayName(ctx.today)}`, icon: 'calendar' };
  const inline = `${first.title}${first.detail ? ` · ${first.detail}` : ''}`;
  return { icon: first.icon || ctx.mode.symbol, lines, circular, inline };
}

function buildLayout(ctx, family = 'large') {
  if (ACCESSORY.has(family)) {
    return { family, mode: ctx.mode.mode, title: ctx.mode.title, symbol: ctx.mode.symbol, accessory: accessoryContent(ctx), sections: [], glance: [], footer: { right: [] }, refreshAt: refreshAt(ctx) };
  }
  const fam = FAMILY[family] ? family : 'small';
  const modeKey = ctx.mode.mode;
  const subtitleParts = [T.mdw(ctx.today)];
  if (ctx.todayInfo.exam) subtitleParts.push(ctx.todayInfo.exam.label);
  if ((modeKey === 'holiday' || modeKey === 'winter') && ctx.todayInfo.offLabel) subtitleParts.push(ctx.todayInfo.offLabel);
  const cur = ctx.weather.current;
  const layout = {
    family: fam,
    mode: modeKey,
    title: ctx.mode.title,
    symbol: ctx.mode.symbol,
    subtitle: fam === 'small' ? '' : subtitleParts.join(' · '), // no room next to the title and the temperature
    headerRight: cur && cur.temp != null ? { icon: cur.symbol, text: `${Math.round(cur.temp)}°`, muted: ctx.weather.stale } : null,
    showTitles: !!(FAMILY[fam] && FAMILY[fam].titles),
    sections: [],
    glance: [],
    footer: footerFor(ctx),
    refreshAt: refreshAt(ctx),
  };
  if (fam === 'small') {
    try {
      layout.glance = glanceItems(ctx);
    } catch (e) {
      layout.glance = [{ icon: 'exclamationmark.circle', title: '暫時無法顯示', detail: e.message }];
    }
    return layout;
  }
  layout.sections = fitSections(safeSections(ctx, MODE_SECTIONS[modeKey]), fam);
  return layout;
}

function footerFor(ctx) {
  const parts = [seg(`更新 ${T.hm(ctx.now)}`, 'tertiary')];
  if (ctx.weather.wx && ctx.weather.stale && ctx.weather.fetchedAt) parts.unshift(seg(`天氣 ${T.hm(ctx.weather.fetchedAt)} · `, 'gray'));
  return { right: parts };
}

function refreshAt(ctx) {
  const soon = new Date(ctx.now.getTime() + 15 * 60000);
  const boundary = nextBoundary(ctx.now, ctx.courses, ctx.cfg.semester || {});
  const t = boundary < soon ? boundary : soon;
  return new Date(Math.max(t.getTime(), ctx.now.getTime() + 60000));
}

module.exports = {
  FAMILY,
  ACCESSORY,
  accessoryContent,
  MODE_SECTIONS,
  buildLayout,
  fitSections,
  glanceItems,
  seg,
  row,
};
}, {"../lib/time":"src/lib/time.js","../lib/macro":"src/lib/macro.js","./stocks":"src/widget/stocks.js","./feeds":"src/widget/feeds.js","./weather":"src/widget/weather.js","./mode":"src/widget/mode.js","./activities-view":"src/widget/activities-view.js"}],

"src/widget/leave.js": [function (module, exports, require) {
'use strict';
// 該出門了: when to leave the dorm for the first class or exam of a day. Walking times come from
// config/campus.json (real paths on campus), the dorm and corrections from the app's settings. Pure.

const T = require('../lib/time');
const S = require('./schedule');

const LONG_BREAK_MIN = 180; // after a gap this long the way starts at the dorm again
const SHOW_BEFORE_MIN = 25; // the widget switches this long before it is time to go

// "工EC 3014" → "EC"; null when the place isn't on campus (or unknown).
function buildingOf(place, campus) {
  const s = String(place || '').replace(/\s+/g, '');
  if (!s) return null;
  const all = Object.entries((campus && campus.buildings) || {});
  const hit = all.find(([, b]) => (b.codes || []).some((c) => s.includes(c)));
  if (hit) return hit[0];
  const code = /(?:^|[^A-Z])([A-Z]{2})\d{3,4}/.exec(s); // "EC 3014" without the college in front
  const id = code && all.find(([, b]) => (b.codes || []).some((c) => c.endsWith(code[1])));
  return id ? id[0] : null;
}

function dormOf(campus, settings) {
  const dorms = (campus && campus.dorms) || {};
  const id = settings && dorms[settings.dorm] ? settings.dorm : dorms[campus && campus.defaultDorm] ? campus.defaultDorm : Object.keys(dorms)[0];
  return id ? { id, name: dorms[id], short: String(dorms[id]).slice(0, 2), chosen: !!(settings && dorms[settings.dorm]) } : null;
}

function walkMinutes(building, dorm, campus, settings) {
  const own = settings && settings.walk && settings.walk[building];
  if (Number.isFinite(own)) return own;
  const b = campus && campus.buildings && campus.buildings[building];
  const n = b && b.walk && dorm && b.walk[dorm.id];
  return Number.isFinite(n) ? n : null;
}

/**
 * Every walk from the dorm in the next `days` days, soonest first:
 * [{ id, kind: 'class' | 'exam', key, title, room, usualRoom, start: '09:10', startAt, at, minutes, to: { id, name }, from: dorm }]
 * exams: [{ e: calendar item, d: describe(e) }] — an exam takes the place of the class in that slot.
 */
function departures(ctx, exams, days = 7) {
  const campus = ctx.cfg.campus;
  const dorm = dormOf(campus, ctx.settings);
  if (!dorm) return [];
  const spare = Number.isFinite(campus.spareMinutes) ? campus.spareMinutes : 3;
  const out = [];
  for (let i = 0; i < days; i++) {
    const key = T.addDays(ctx.today, i);
    const sit = exams.filter(({ e }) => !e.allDay && !e.uncertain && e.startKey === key);
    const list = S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {})
      .map((b) => ({ kind: 'class', title: b.course.short || b.course.name, room: b.course.room, start: b.start, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin), course: b.course }))
      // A quiz in the middle of a class doesn't change when that class begins.
      .filter((b) => !sit.some(({ e }) => e.start <= T.addMinutes(b.startAt, 10) && e.end > b.startAt))
      .concat(sit.map(({ e, d }) => ({ kind: 'exam', title: d.title, room: d.place, usualRoom: d.usualRoom, start: T.hm(e.start), startAt: e.start, endAt: e.end, course: d.course })))
      .sort((a, b) => a.startAt - b.startAt);
    let busyUntil = null;
    for (const x of list) {
      const away = busyUntil && x.startAt - busyUntil < LONG_BREAK_MIN * 60000;
      if (!busyUntil || x.endAt > busyUntil) busyUntil = x.endAt;
      if (away) continue;
      const to = buildingOf(x.room, campus);
      const minutes = to && walkMinutes(to, dorm, campus, ctx.settings);
      if (minutes == null) continue;
      out.push({ ...x, id: `leave:${key}:${x.start}`, key, minutes, to: { id: to, name: campus.buildings[to].name }, from: dorm, at: T.addMinutes(x.startAt, -(minutes + spare)) });
    }
  }
  return out;
}

/** The next walk, with `active` while the widget should show it, or null. */
function leaveInfo(ctx, exams) {
  const next = departures(ctx, exams, 2).find((x) => x.startAt > ctx.now);
  if (!next) return null;
  return { ...next, late: ctx.now >= next.at, active: ctx.now >= T.addMinutes(next.at, -SHOW_BEFORE_MIN) };
}

module.exports = { buildingOf, dormOf, walkMinutes, departures, leaveInfo, SHOW_BEFORE_MIN };
}, {"../lib/time":"src/lib/time.js","./schedule":"src/widget/schedule.js"}],

"src/widget/lock.js": [function (module, exports, require) {
'use strict';
// Lock-screen widgets (circular, rectangular, inline). iOS draws them in one tint, so only shapes and
// opacity count. They show the same hero as the home-screen widget and tick by themselves.
//
// The circular one can be placed several times: its widget parameter picks what it counts —
// 考試、放假、開學、學期、天氣; empty = whatever matters now.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { ringImage, fitSize } = require('./draw');
const { dayInfo } = require('./semester');

// Next day without classes that isn't a plain weekend: { key, name, days }
function nextHoliday(ctx) {
  const sem = ctx.cfg.semester || {};
  for (let i = 1; i <= 120; i++) {
    const key = T.addDays(ctx.today, i);
    const d = dayInfo(key, sem);
    if (d.winterBreak && !ctx.todayInfo.winterBreak) return { key, name: d.breakName, days: i, long: true };
    if (d.holiday && !ctx.todayInfo.winterBreak) return { key, name: d.holiday.replace(/(?:紀念日)?(?:補假|放假)$/, ''), days: i };
  }
  return null;
}

// "明天 09:10" / "到 12:00" — the class's end time doesn't fit next to the room.
function shortWhen(h) {
  if (h.kind === 'now') return `到 ${h.big}`;
  if (h.kind === 'class') return `${h.day === '今天' ? '' : `${h.day} `}${h.big}`;
  return h.when || h.label;
}

const SHORT_VERB = { 後上課: '上課', 後下課: '下課', 後開始: '開始', 後結束: '結束', 後開放: '開放', 後到: '到期', 後開車: '開車' };

// → { value 0–1, big, small, target? } for the circular widget.
function circleContent(ctx, param) {
  const f = ctx.focus;
  const h = f.hero;
  const p = String(param || '').trim();
  if (/假/.test(p)) {
    const n = nextHoliday(ctx);
    if (n) return { value: Math.max(0.02, 1 - n.days / 60), big: String(n.days), small: n.long ? `天${n.name}` : '天放假', name: n.name };
  }
  if (/開學/.test(p) && ctx.cfg.semester && ctx.cfg.semester.nextSemesterStart > ctx.today) {
    const days = T.diffDays(ctx.today, ctx.cfg.semester.nextSemesterStart);
    return { value: Math.max(0.02, 1 - days / 56), big: String(days), small: '天開學', name: '開學' };
  }
  if (/學期|週/.test(p) && ctx.term) return { value: ctx.term.week / ctx.term.total, big: String(ctx.term.week), small: `／${ctx.term.total} 週`, name: '學期進度' };
  if (/天氣|溫度/.test(p) && f.temp) {
    const w = f.weather;
    return { value: w && w.hi > w.lo ? (parseInt(f.temp, 10) - w.lo) / (w.hi - w.lo) : 0.5, big: f.temp, small: w ? (w.need ? '要帶傘' : w.text) : '', name: '氣溫' };
  }
  if (/考/.test(p)) {
    const e = h.kind === 'exam' ? { days: h.days, target: h.target } : f.items.find((i) => i.kind === 'exam');
    if (e) return { value: Math.max(0.02, 1 - e.days / 14), big: e.days ? String(e.days) : '今天', small: e.days ? '天後考' : '考試', name: '下一場考試' };
    return { value: 0, big: '—', small: '沒有考試', name: '下一場考試' };
  }
  if (h.target) return { value: h.progress, target: h.target, big: h.big, small: SHORT_VERB[h.verb] || '', name: h.title };
  return { value: h.progress, big: h.big, small: h.unit === '天' ? `天${h.kind === 'term' ? '開學' : '後'}` : h.name.slice(0, 4), name: h.title };
}

function circular(ui, w, ctx, param) {
  const { c } = ui;
  const x = circleContent(ctx, param);
  w.setPadding(0, 0, 0, 0);
  w.addAccessoryWidgetBackground = true;
  const color = c('#FFFFFF');
  const track = c('#FFFFFF', 0.25);
  ui.fill(w);
  ui.centered(w, (r) => ui.ring(r, x.value, { size: 68, thickness: 5, color, track, image: (v) => ringImage(ui, v, 68, { thickness: 5, color, track }) }, (s) => {
    if (x.target) {
      // Hours need two more characters, so they get smaller type to stay inside the ring.
      const far = x.target - ctx.now >= 3600000;
      ui.centered(s, (q) => ui.timer(q, x.target, ctx.now, far ? 11.5 : 16, color, { weight: 'bold', design: 'Rounded', w: 50 }));
    } else ui.text(s, x.big, fitSize(x.big, 46, 22, 12, 'bold'), color, { weight: 'bold', design: 'Rounded', scale: 0.5 });
    if (x.small) ui.text(s, x.small, 10, c('#FFFFFF', 0.85), { weight: 'medium', scale: 0.6 });
  }));
  ui.fill(w);
}

function rectangular(ui, w, ctx) {
  const { c } = ui;
  const h = ctx.focus.hero;
  w.setPadding(0, 2, 0, 2);
  const head = ui.row(w, { gap: 4 });
  ui.icon(head, h.icon, 14, c('#FFFFFF'));
  ui.text(head, h.title, 14.5, c('#FFFFFF'), { weight: 'semibold', scale: 0.7 });
  ui.fill(head);
  ui.space(w, 1);
  const place = h.place ? ` · ${h.place}` : '';
  ui.text(w, `${shortWhen(h)}${place}`, 12.5, c('#FFFFFF', 0.85), { scale: 0.7 });
  ui.space(w, 4);
  const foot = ui.row(w, { gap: 6 });
  if (h.target) ui.timer(foot, h.target, ctx.now, 12.5, c('#FFFFFF'), { weight: 'semibold', design: 'Rounded', h: 15 });
  else {
    const next = ctx.focus.items[0];
    ui.text(foot, next ? `${next.short} ${next.when}` : h.progressLabel || ctx.focus.date, 12, c('#FFFFFF', 0.85), { scale: 0.7 });
  }
  if (h.target) ui.meter(foot, h.progress, { w: 78, h: 5, color: c('#FFFFFF'), track: c('#FFFFFF', 0.28) });
  ui.fill(foot);
}

// One line above the clock: "明天 09:10 計算機程式"
function inlineText(ctx) {
  const h = ctx.focus.hero;
  if (h.kind === 'now') return `${h.big} 下課 · ${h.name}`;
  if (h.kind === 'term') return `${h.name}還有 ${h.big} 天`;
  const room = h.kind === 'class' && h.day === '今天' && h.place ? ` ${h.place}` : '';
  return `${shortWhen(h)} ${h.name}${room}`.trim();
}

function renderLock(sc, ctx, family, param) {
  const ui = createUi(sc);
  const w = new sc.ListWidget();
  if (family === 'accessoryCircular') circular(ui, w, ctx, param);
  else if (family === 'accessoryInline') ui.text(w, inlineText(ctx), 12, ui.c('#FFFFFF'));
  else rectangular(ui, w, ctx);
  return w;
}

module.exports = { renderLock, circleContent, inlineText, nextHoliday };
}, {"../lib/time":"src/lib/time.js","./ui":"src/widget/ui.js","./draw":"src/widget/draw.js","./semester":"src/widget/semester.js"}],

"src/widget/main.js": [function (module, exports, require) {
'use strict';
// Entry point of dist/NSYSU-HUD.js. install/HUD-Loader.js downloads the bundle and calls run().

const T = require('../lib/time');
const C = require('./constants');
const { loadConfig, loadWidgetData, loadLiveYoubike } = require('./data');
const { buildContext } = require('./context');
const { buildLayout } = require('./layout');
const { renderWidget, renderError, makeTheme } = require('./render-widget');
const { createApp } = require('./app');
const { createScriptableAdapter } = require('./adapter-scriptable');
const { currentStyle, neededArt, renderLarge } = require('./large');
const { loadArt } = require('./art');
const { renderLock } = require('./lock');
const { cleanState, applyAction } = require('./state');
const { PREFIX, reminderPlan, planSignature } = require('./reminders');
const DEFAULTS = require('./config-defaults');
const HIDDEN = require('./hidden');
const { nextBoundary } = require('./mode');
const { SHOW_BEFORE_MIN } = require('./leave');
const { NAMES: STYLE_NAMES } = require('./rotation');
const { createWebApp } = require('./webapp');
const { STUDY_ID, foodsOf } = require('./tools');
const { settle, gameView } = require('./game');
const { closeCard, FROM: CLOSE_FROM } = require('./close-card');
const { normalizeEvent, isSkippedCalendar } = require('./countdown');
const { describe } = require('./focus');
const { parseAdd, makeAdd, toEvent } = require('./quick-add');

/* global __HUD_BUILD__ */
const BUILD = typeof __HUD_BUILD__ !== 'undefined' ? __HUD_BUILD__ : { version: 'dev', hash: 'dev' };

// Scriptable classes are globals on the phone; tests pass fakes via opts.globals.
function scriptableGlobals() {
  const pick = (get) => {
    try {
      return get();
    } catch (e) {
      return undefined;
    }
  };
  /* eslint-disable no-undef */
  return {
    ListWidget: pick(() => ListWidget),
    Color: pick(() => Color),
    Font: pick(() => Font),
    SFSymbol: pick(() => SFSymbol),
    Size: pick(() => Size),
    Point: pick(() => Point),
    Rect: pick(() => Rect),
    Path: pick(() => Path),
    DrawContext: pick(() => DrawContext),
    LinearGradient: pick(() => LinearGradient),
    Reminder: pick(() => Reminder),
    Location: pick(() => Location),
    URLScheme: pick(() => URLScheme),
    Request: pick(() => Request),
    FileManager: pick(() => FileManager),
    Calendar: pick(() => Calendar),
    CalendarEvent: pick(() => CalendarEvent),
    Notification: pick(() => Notification),
    Timer: pick(() => Timer),
    Script: pick(() => Script),
    UITable: pick(() => UITable),
    UITableRow: pick(() => UITableRow),
    UITableCell: pick(() => UITableCell),
    Alert: pick(() => Alert),
    Safari: pick(() => Safari),
    WebView: pick(() => WebView),
    Data: pick(() => Data),
    Speech: pick(() => Speech),
    config: pick(() => config),
    args: pick(() => args),
  };
  /* eslint-enable no-undef */
}

const FAMILIES = new Set(['small', 'medium', 'large', 'accessoryRectangular', 'accessoryCircular', 'accessoryInline']);

function familyOf(cfg) {
  const f = cfg && cfg.widgetFamily;
  if (FAMILIES.has(f)) return f;
  if (f === 'extraLarge' || f === 'extraLargePortrait') return 'large';
  return 'small';
}

async function applyNotification(adapter, ctx) {
  const plan = ctx.weather.notification;
  if (!plan) return; // no forecast → leave whatever is scheduled
  try {
    if (plan.action === 'schedule') await adapter.scheduleNotification(plan);
    else await adapter.cancelNotification(plan.id);
  } catch (e) {
    if (adapter.log) adapter.log(`帶傘提醒設定失敗：${e.message}`);
  }
}

// Class and exam reminders.
async function applyReminders(adapter, ctx, link) {
  if (!adapter.pendingIds) return;
  // Without the calendar an exam could be missing from the plan: keep what is already scheduled.
  if (ctx.countdown.error) return;
  try {
    // Only what changed is touched, so a reminder that is about to go off is never taken away.
    const plan = reminderPlan(ctx).map((n) => ({ ...n, url: n.url || link(n.tab) }));
    const want = Object.fromEntries(plan.map((n) => [n.id, planSignature([n])]));
    const last = adapter.readCache('reminder-plan');
    const had = last && last.json && typeof last.json === 'object' ? last.json : {};
    const pending = await adapter.pendingIds(PREFIX);
    const stale = pending.filter((id) => want[id] == null || want[id] !== had[id]);
    const fresh = plan.filter((n) => (!pending.includes(n.id) || stale.includes(n.id)) && n.at - adapter.now() > 1000);
    if (!stale.length && !fresh.length) return;
    if (stale.length) await adapter.cancelNotifications(stale);
    for (const n of fresh) await adapter.scheduleNotification(n);
    adapter.writeCache('reminder-plan', { savedAt: ctx.now.toISOString(), json: want });
  } catch (e) {
    if (adapter.log) adapter.log(`上課／考試提醒設定失敗：${e.message}`);
  }
}

const readState = (adapter) => { const e = adapter.readCache('state'); return cleanState(e && e.json, adapter.now()); };
const writeState = (adapter, state) => adapter.writeCache('state', { savedAt: adapter.now().toISOString(), json: state });

// → true when the iPhone's list was really changed.
async function completeReminder(adapter, id, done = true) {
  if (!adapter.completeReminder) return false;
  const day = T.startOfDay(adapter.now());
  try {
    return await adapter.completeReminder(id, new Date(day.getTime() - 30 * T.DAY_MS), new Date(day.getTime() + 2 * T.DAY_MS), done);
  } catch (e) {
    if (adapter.log) adapter.log(`提醒事項沒辦法${done ? '標成完成' : '復原'}：${e.message}`);
    return false;
  }
}

// The end of a study session rings on the phone and the watch.
async function ringStudy(adapter, end, link) {
  try {
    if (!end) return await adapter.cancelNotification(STUDY_ID);
    return await adapter.scheduleNotification({ id: STUDY_ID, at: end, title: '時間到，休息一下', body: '離開椅子動一動，回來再按一次就開始下一輪。', url: link ? link('tools') : null, sound: 'complete' });
  } catch (e) {
    if (adapter.log) adapter.log(`讀書計時的提醒設定失敗：${e.message}`);
    return undefined;
  }
}

// What a tap needs to know but can't load in time: the food list, and which special view was drawn.
function tapContext(adapter) {
  const cfg = adapter.readCache('config-foods');
  const view = adapter.readCache('special-view');
  const fresh = view && T.dateKey(T.parseTime(view.savedAt) || new Date(0)) === T.dateKey(adapter.now());
  return { foods: foodsOf({ foods: (cfg && cfg.json) || DEFAULTS.foods }, readState(adapter).settings), view: fresh ? view.json : null };
}

// Ticks an item off (or takes that back). A reminder the iPhone refuses to complete stays in the list.
async function act(adapter, action, link) {
  const r = applyAction(readState(adapter), action, adapter.now(), tapContext(adapter));
  writeState(adapter, { ...r.state, tappedAt: adapter.now().toISOString() });
  if (r.study !== undefined) await ringStudy(adapter, r.study, link);
  if (r.complete && !(await completeReminder(adapter, r.complete))) {
    const s = readState(adapter);
    const done = { ...s.done };
    delete done[`rem:${r.complete}`];
    writeState(adapter, { ...s, done, lastDone: null });
  }
  if (r.reopen) await completeReminder(adapter, r.reopen, false);
  return r;
}

// Touching the data once makes iOS show its permission question (only possible inside the app).
async function askPermission(adapter, key) {
  try {
    if (key === 'remindersOn') await adapter.reminders(adapter.now(), new Date(adapter.now().getTime() + T.DAY_MS));
    if (key === 'locationOn') await adapter.location({ timeout: 60000 }); // the question itself takes a while
    if (key === 'notify') await adapter.askNotifications();
    return true;
  } catch (e) {
    return false;
  }
}

// First time in the app: ask for notifications and reminders right away, and for the location once the
// break is near. Asked on top of the open dashboard, so a question left unanswered doesn't block it.
async function firstRunPermissions(adapter, loaded) {
  const s = readState(adapter);
  const patch = {};
  if (!s.notifyAsked && adapter.askNotifications) Object.assign(patch, { notifyAsked: true, notifyFailed: !(await askPermission(adapter, 'notify')) });
  if (!s.remindersAsked && adapter.reminders) Object.assign(patch, { remindersAsked: true, remindersOn: await askPermission(adapter, 'remindersOn') });
  const sem = loaded.cfg.semester || {};
  const soon = sem.winterBreakStart && T.addDays(loaded.ctx.today, 7) >= sem.winterBreakStart && loaded.ctx.today < (sem.nextSemesterStart || '9999');
  if (!s.locationAsked && soon && adapter.location) Object.assign(patch, { locationAsked: true, locationOn: await askPermission(adapter, 'locationOn') });
  if (!Object.keys(patch).length) return false;
  writeState(adapter, { ...readState(adapter), ...patch });
  return !!(patch.remindersOn || patch.locationOn);
}

// opts: { forceRefresh: refetch live data, forceConfig: re-download config/*.json too,
//         cacheOnly: whatever is cached will do, quick: short waits (widget) }
async function load(adapter, opts = {}) {
  const state = readState(adapter);
  const how = { cacheOnly: !!opts.cacheOnly, quick: !!opts.quick };
  const cfg = await loadConfig(adapter, { ...how, forceRefresh: !!opts.forceConfig });
  const data = await loadWidgetData(adapter, cfg, { ...how, forceRefresh: !!opts.forceRefresh, state });
  // Something may have been ticked off while the network was busy: draw with the state of now.
  const latest = readState(adapter);
  return { cfg, data, state: latest, ctx: buildContext(adapter.now(), cfg, { ...data, state: latest }) };
}

// 打王記分: exams that are over turn into treasure. The first time, this term's earlier ones count too.
async function settleGame(adapter, loaded) {
  const { ctx, cfg } = loaded;
  try {
    const now = adapter.now();
    const s = readState(adapter);
    const name = (d) => (d.course && d.type ? `${d.course.short || d.name} ${d.type}` : d.title);
    const entry = (e, d) => ({ id: `cal:${e.title}|${e.startKey}`, name: name(d), end: e.allDay ? T.at(e.lastKey, '18:00') : e.end });
    let past = null;
    const from = cfg.semester && cfg.semester.classesStart;
    if (!s.game.seeded && from && !ctx.countdown.error) {
      const events = await adapter.calendarEvents(T.at(from), now);
      past = (events || []).filter((e) => !isSkippedCalendar(e.calendar)).map(normalizeEvent).filter((e) => e && e.kind === 'exam' && !e.uncertain && e.end <= now).map((e) => entry(e, describe(e, ctx.courses)));
    }
    const ahead = ctx.countdown.error ? null : ctx.examList.filter(({ e }) => !e.uncertain).map(({ e, d }) => entry(e, d));
    const { game } = settle(s.game, ahead, now, past);
    if (game === s.game) return;
    writeState(adapter, { ...s, game });
    ctx.game = gameView(game, now, ctx.game.chest);
  } catch (e) {
    if (adapter.log) adapter.log(`寶物結算失敗：${e.message}`);
  }
}

// 收盤小卡: sent by the first refresh after the close, once a day.
async function sendCloseCard(adapter, ctx, link) {
  if (ctx.settings.off && ctx.settings.off.close) return;
  const card = closeCard(ctx);
  const last = card && adapter.readCache('close-card');
  if (!card || (last && last.json === card.key)) return;
  try {
    await adapter.scheduleNotification({ ...card, at: new Date(adapter.now().getTime() + 3000), url: link(card.tab), sound: 'default' });
    adapter.writeCache('close-card', { savedAt: ctx.now.toISOString(), json: card.key });
  } catch (e) {
    if (adapter.log) adapter.log(`收盤小卡送不出去：${e.message}`);
  }
}

// 快速新增: writes a draft into the calendar. → { ok, message }
async function addToCalendar(adapter, draft) {
  if (!draft || !draft.ok) return { ok: false, message: draft && draft.missing.includes('date') ? '聽不出是哪一天，請說「微積分小考 下週三早上十點」' : '聽不懂要加什麼，請說「微積分小考 下週三早上十點」' };
  const e = toEvent(draft);
  try {
    const same = (await adapter.calendarEvents(e.start, new Date(Math.max(+e.end, +e.start + 60000)))).some((x) => x.title === e.title && Math.abs(new Date(x.start) - e.start) < 60000);
    if (same) return { ok: true, message: `行事曆裡已經有了：${draft.say}` };
    await adapter.addCalendarEvent(e);
    return { ok: true, message: `已加進行事曆：${draft.say}` };
  } catch (x) {
    return { ok: false, message: `沒有加成功：${x.message}。請到 iPhone 設定 → Scriptable，打開「行事曆」的完整取用權限` };
  }
}

// 捷徑 / Siri: the text it hands over is what to add. → what Siri says back
async function runShortcut(sc, adapter, text, config) {
  const cfg = await loadConfig(adapter, { quick: true });
  const r = await addToCalendar(adapter, parseAdd(text, adapter.now(), cfg.courses));
  if (config.runsWithSiri && sc.Speech) sc.Speech.speak(r.message);
  sc.Script.setShortcutOutput(r.message);
  sc.Script.complete();
  return { shortcut: r.message, ok: r.ok };
}

// Opens this script in the app, on a given tab.
function linkMaker(sc) {
  let base = null;
  try {
    base = sc.URLScheme.forRunningScript();
  } catch (e) {
    try {
      base = `scriptable:///run/${encodeURIComponent(sc.Script.name())}`;
    } catch (e2) {
      base = null;
    }
  }
  return (tab) => (base ? `${base}${base.includes('?') ? '&' : '?'}tab=${encodeURIComponent(tab || 'agenda')}` : null);
}

function refreshAt(ctx) {
  const soon = new Date(ctx.now.getTime() + 15 * 60000);
  const boundary = nextBoundary(ctx.now, ctx.courses, ctx.cfg.semester || {});
  // Also redraw right after the hero's moment has passed ("下課", "開放預約"…).
  const { leave, ticket, study, stocks } = ctx;
  const close = T.at(ctx.today, CLOSE_FROM + 1);
  const marks = [ctx.focus.hero.target, leave && T.addMinutes(leave.at, -SHOW_BEFORE_MIN), leave && leave.at, leave && leave.startAt, ticket && ticket.departAt, study.endsAt, stocks.status && stocks.status.open ? close : null];
  const times = [soon, boundary, ...marks.filter((d) => d && d > ctx.now)].map((d) => d.getTime());
  return new Date(Math.max(Math.min(...times), ctx.now.getTime() + 60000));
}

// If iOS killed the widget while it was drawing a style (memory), the note left here says which one.
// After two such crashes that style sits out for a few days, so the widget can't stay blank.
function checkGuard(adapter, state) {
  const g = adapter.readCache('render-guard');
  if (!g || !g.json || !g.json.busy) return state;
  const { style, n = 1 } = g.json;
  if (n < 2) return state;
  const next = { ...state, badStyles: { ...state.badStyles, [style]: T.addDays(T.dateKey(adapter.now()), 3) } };
  adapter.writeCache('render-guard', { savedAt: adapter.now().toISOString(), json: { style, busy: false, n: 0 } });
  writeState(adapter, next);
  return next;
}
function guard(adapter, style, busy) {
  const g = adapter.readCache('render-guard');
  const same = g && g.json && g.json.style === style && g.json.busy;
  adapter.writeCache('render-guard', { savedAt: adapter.now().toISOString(), json: { style, busy, n: busy ? (same ? (g.json.n || 1) + 1 : 1) : 0 } });
}

// The large widget in today's style; any problem falls back to the original layout.
async function drawLarge(sc, adapter, loaded, opts = {}) {
  const { ctx } = loaded;
  const state = opts.forced ? loaded.state : checkGuard(adapter, loaded.state);
  const link = linkMaker(sc);
  const style = currentStyle(ctx, state, opts.forced);
  if (!opts.forced) {
    // 換風格 has to know which special view it puts away; a rainy day stays one until midnight.
    const seen = adapter.readCache('special-view');
    if (((seen && seen.json) || null) !== (style.view || null)) adapter.writeCache('special-view', { savedAt: ctx.now.toISOString(), json: style.view || null });
    if (style.reason === '下雨' && !state.auto) writeState(adapter, { ...readState(adapter), auto: { date: ctx.today, name: style.name } });
  }
  let problem = null;
  if (style.name !== 'classic') {
    try {
      const view = opts.forced ? { ...state, tab: 'main' } : state;
      const wanted = neededArt(ctx, style, view.tab, view);
      const art = await loadArt(adapter, wanted, { timeout: opts.forced ? 15 : 8 });
      // From here on it is drawing only: being cut off during a slow download must not count as a crash.
      if (!opts.forced) guard(adapter, style.name, true);
      const w = renderLarge(sc, ctx, { state: view, style, art, link });
      w.refreshAfterDate = refreshAt(ctx);
      return { widget: w, style: style.name, missingArt: new Set(wanted).size - Object.keys(art).length };
    } catch (e) {
      problem = `「${STYLE_NAMES[style.name] || style.name}」畫不出來：${(e && e.message) || e}`;
      if (adapter.log) adapter.log(`${problem}，先用原本的版面`);
    }
  }
  return { widget: renderWidget(buildLayout(ctx, 'large'), sc), style: 'classic', problem };
}

// Medium, small and the lock screen.
function drawOther(sc, adapter, ctx, family, param) {
  if (/^accessory/.test(family)) {
    try {
      const w = renderLock(sc, ctx, family, param);
      w.refreshAfterDate = refreshAt(ctx);
      return w;
    } catch (e) {
      if (adapter.log) adapter.log(`鎖定畫面畫不出來，先用原本的版面：${e.message}`);
    }
  }
  return renderWidget(buildLayout(ctx, family), sc);
}

async function downloadBundle(sc, adapter, path) {
  const res = await adapter.fetch(C.BUNDLE_URL, { timeout: 20 });
  if (res.status !== 200 || !res.body.includes('NSYSU-HUD')) throw new Error(`下載失敗（HTTP ${res.status}）`);
  new Function('module', 'exports', res.body); // throws on a cut-off file; the old version stays then
  if (path) sc.FileManager.local().writeString(path, res.body);
}

// The loader looks for a new version once a day. After a crash that would be a long wait, so the
// newest one is fetched right away (at most once an hour) and used by the next run.
async function selfHeal(sc, adapter, path) {
  try {
    const last = adapter.readCache('self-heal');
    const at = last && T.parseTime(last.savedAt);
    if (!path || (at && adapter.now() - at < 3600000 && adapter.now() - at >= 0)) return;
    adapter.writeCache('self-heal', { savedAt: adapter.now().toISOString() });
    await downloadBundle(sc, adapter, path);
  } catch (e) {
    // still the old version, as before
  }
}

async function run(opts = {}) {
  const sc = opts.globals || scriptableGlobals();
  const config = opts.config || sc.config || {};
  const adapter = opts.adapter || createScriptableAdapter(sc);
  const inWidget = !!config.runsInWidget;
  const theme = makeTheme(sc);
  const args = opts.args || sc.args || {};
  const startedAt = Date.now();
  // The settings tab shows how the last widget run went, so a problem on the phone can be reported.
  const report = (r) => {
    try {
      adapter.writeCache('last-run', { savedAt: adapter.now().toISOString(), json: { ...r, ms: Date.now() - startedAt } });
    } catch (e) {
      // only a note
    }
  };
  try {
    // A tapped button runs the script once just to handle it; iOS then runs it again to redraw.
    if (inWidget && args.widgetAction) {
      const r = await act(adapter, args.widgetAction, linkMaker(sc));
      if (r.refresh) await load(adapter, { forceRefresh: true });
      sc.Script.complete();
      return { action: String(args.widgetAction.id || '') };
    }
    const said = !inWidget && [args.shortcutParameter, ...(Array.isArray(args.plainTexts) ? args.plainTexts : [])].find((x) => typeof x === 'string' && x.trim());
    if (said) return await runShortcut(sc, adapter, said, config);
    const applyAll = async (s) => {
      await settleGame(adapter, s);
      await applyNotification(adapter, s.ctx);
      await applyReminders(adapter, s.ctx, linkMaker(sc));
      await sendCloseCard(adapter, s.ctx, linkMaker(sc));
    };
    // The dashboard opens with what is cached and fetches fresh data right after; widget refreshes respect
    // the cache times, and the redraw after a tap doesn't wait for the network at all.
    let state = await load(adapter, inWidget ? { quick: true, cacheOnly: !!readState(adapter).tappedAt } : { cacheOnly: true });

    if (inWidget) {
      await applyAll(state);
      const family = familyOf(config);
      let style = null;
      if (family === 'large') {
        const r = await drawLarge(sc, adapter, state);
        sc.Script.setWidget(r.widget);
        if (r.style !== 'classic') guard(adapter, r.style, false);
        style = r.style;
        report({ family, style, tab: state.state.tab, problem: r.problem || null, missingArt: r.missingArt || 0 });
      } else {
        sc.Script.setWidget(drawOther(sc, adapter, state.ctx, family, args.widgetParameter));
      }
      sc.Script.complete();
      return { mode: state.ctx.mode.mode, family, style };
    }

    let app = null;
    const save = async (patch, opt = {}) => {
      writeState(adapter, { ...readState(adapter), ...patch });
      state = await load(adapter, opt);
      app.render();
    };
    const after = async (id) => {
      await act(adapter, { id }, linkMaker(sc));
      await save({});
    };
    // What both versions of the dashboard can do. Results come back as { ok, message }.
    const deps = {
      sc,
      theme,
      initialTab: args.queryParameters && args.queryParameters.tab,
      version: `${BUILD.version}（${BUILD.hash}）`,
      getContext: () => state.ctx,
      styleName: () => currentStyle(state.ctx, state.state).name,
      styleReason: () => currentStyle(state.ctx, state.state).reason || null,
      nextStyle: () => after('style:next'),
      previewWidget: async (family) => {
        const w = STYLE_NAMES[family] || family === 'large' ? (await drawLarge(sc, adapter, state, { forced: STYLE_NAMES[family] ? family : null })).widget : renderWidget(buildLayout(state.ctx, family), sc);
        if (family === 'large' || STYLE_NAMES[family]) await w.presentLarge();
        else if (family === 'medium') await w.presentMedium();
        else await w.presentSmall();
      },
      markDone: (id) => after(`done:${id}`),
      undo: () => after('undo'),
      clearDone: () => save({ done: {} }),
      act: after,
      lastRun: () => adapter.readCache('last-run'),
      flags: () => state.state,
      setFlag: async (key) => {
        const on = !state.state[key];
        const ok = on && /^(?:reminders|location)On$/.test(key) ? await askPermission(adapter, key) : true;
        if (!ok) return { ok: false, message: `到 iPhone 設定 → Scriptable，打開「${key === 'remindersOn' ? '提醒事項' : '位置'}」後再試一次。` };
        await save({ [key]: on });
        return { ok: true, message: '' };
      },
      settings: () => state.state.settings,
      saveSettings: (patch) => save({ settings: { ...readState(adapter).settings, ...patch } }),
      parseAdd: (text) => parseAdd(text, adapter.now(), state.cfg.courses),
      makeAdd: (o) => makeAdd(o, state.cfg.courses),
      addEvent: async (draft) => {
        const r = await addToCalendar(adapter, draft);
        if (r.ok) await save({});
        return r;
      },
      picture: async (name) => {
        if (!adapter.pictureUri || !/^[a-z0-9-]+\.(?:jpg|png)$/.test(String(name))) return null;
        await loadArt(adapter, [name], { timeout: 15 });
        return adapter.pictureUri(name);
      },
      loadLiveYoubike: (o) => loadLiveYoubike(adapter, state.cfg, o),
      refresh: async () => {
        state = await load(adapter, { forceRefresh: true });
        app.render();
      },
      update: async () => {
        try {
          await downloadBundle(sc, adapter, opts.path);
          state = await load(adapter, { forceRefresh: true, forceConfig: true });
          app.render();
          return { ok: true, message: '設定已重新下載；主程式會在下次執行時使用新版。' };
        } catch (e) {
          return { ok: false, message: `${e.message}。會繼續使用目前的版本。` };
        }
      },
    };
    const tell = async (title, message) => {
      const a = new sc.Alert();
      a.title = title;
      a.message = message;
      a.addAction('好');
      await a.presentAlert();
    };
    // The page in a web view; the native list stays for the switch in the settings, and in case the page
    // can't be shown.
    let closed = null;
    if (!state.state.classicApp && sc.WebView && !HIDDEN.has('webapp')) {
      try {
        app = createWebApp({ ...deps, toggleFlag: deps.setFlag, updateScript: deps.update });
        const done = app.present();
        done.catch(() => {});
        await app.loaded;
        closed = { done };
      } catch (e) {
        app = null;
        if (adapter.log) adapter.log(`新版 App 內頁打不開，先用清單：${(e && e.message) || e}`);
      }
    }
    if (!app) {
      app = createApp({
        ...deps,
        toggleFlag: async (key) => { const r = await deps.setFlag(key); if (!r.ok) await tell('還沒有權限', r.message); },
        updateScript: async () => { const r = await deps.update(); await tell(r.ok ? '更新完成' : '更新失敗', r.message); },
      });
      closed = { done: app.present() };
    }
    try {
      state = await load(adapter, { forceRefresh: true });
      app.render();
      await applyAll(state);
      if (await firstRunPermissions(adapter, state)) await save({});
    } catch (e) {
      if (adapter.log) adapter.log(`更新資料時出錯：${e.message}`);
    }
    await closed.done;
    sc.Script.complete();
    return { mode: state.ctx.mode.mode, family: 'app' };
  } catch (e) {
    await selfHeal(sc, adapter, opts.path);
    if (!inWidget) throw e;
    report({ family: familyOf(config), style: null, problem: (e && e.message) || String(e) });
    sc.Script.setWidget(renderError(sc, (e && e.message) || String(e), T.hm(new Date())));
    sc.Script.complete();
    return { error: e };
  }
}

module.exports = { run, version: BUILD.version, build: BUILD, familyOf, scriptableGlobals };
}, {"../lib/time":"src/lib/time.js","./constants":"src/widget/constants.js","./data":"src/widget/data.js","./context":"src/widget/context.js","./layout":"src/widget/layout.js","./render-widget":"src/widget/render-widget.js","./app":"src/widget/app.js","./adapter-scriptable":"src/widget/adapter-scriptable.js","./large":"src/widget/large.js","./art":"src/widget/art.js","./lock":"src/widget/lock.js","./state":"src/widget/state.js","./reminders":"src/widget/reminders.js","./config-defaults":"src/widget/config-defaults.js","./hidden":"src/widget/hidden.js","./mode":"src/widget/mode.js","./leave":"src/widget/leave.js","./rotation":"src/widget/rotation.js","./webapp":"src/widget/webapp.js","./tools":"src/widget/tools.js","./game":"src/widget/game.js","./close-card":"src/widget/close-card.js","./countdown":"src/widget/countdown.js","./focus":"src/widget/focus.js","./quick-add":"src/widget/quick-add.js"}],

"src/widget/market.js": [function (module, exports, require) {
'use strict';
// Dates for the Taiwan stock watchlist: ex-dividend days, market closures, revenue deadlines.
// Sources are in config/watchlist.json → calendar (called from the phone).
// Information only: no buy/sell suggestions, signals or scores anywhere.

const T = require('../lib/time');
const { symbolsOf } = require('./stocks');

function isKey(v) {
  // The round trip also rejects dates that don't exist, such as 2027-02-30.
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && T.dateKey(T.at(v)) === v;
}

// ROC date "1160107" → "2027-01-07" (year 1 = 1912), or null.
function rocDate(v) {
  const m = /^(\d{2,3})(\d{2})(\d{2})$/.exec(String(v == null ? '' : v).trim());
  const key = m && `${Number(m[1]) + 1911}-${m[2]}-${m[3]}`;
  return isKey(key) ? key : null;
}

function objects(v) {
  return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [];
}

// Array.sort is stable, so entries on the same day keep the order they were added in.
function byKey(a, b) {
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
}

// ------------------------------------------------------------ ex-dividend / ex-rights

// TWSE writes 息 / 權 / 權息, TPEx writes 除息 / 除權 / 除權息.
function exType(text) {
  const rights = /權/.test(text);
  const dividend = /息/.test(text);
  if (rights) return dividend ? '除權息' : '除權';
  return dividend ? '除息' : null;
}

// Rights issues carry "0" and undecided dividends "": both mean there is no amount to show.
function cashOf(v) {
  const n = parseFloat(String(v).replace(/,/g, ''));
  return isFinite(n) && n > 0 ? n : null;
}

// Pinned and theme stocks; a half-edited watchlist.json must not throw here.
function stocksOf(watchlist) {
  const w = watchlist || {};
  return symbolsOf({
    pinned: objects(w.pinned),
    themes: objects(w.themes).map((t) => ({ name: t.name, stocks: objects(t.stocks) })),
  });
}

// [{ code, name, key, type, cash }] for watchlist stocks, by date (same day: watchlist order).
// Both feeds keep days that are already over for a while; marketEvents drops those.
function parseEx(twseJson, tpexJson, watchlist) {
  const rows = [
    ...objects(twseJson).map((r) => ({ code: r.Code, name: r.Name, date: r.Date, type: r.Exdividend, cash: r.CashDividend })),
    // "ExRrights" is TPEx's own spelling.
    ...objects(tpexJson).map((r) => ({ code: r.SecuritiesCompanyCode, name: r.CompanyName, date: r.ExRrightsExDividendDate, type: r.ExRrightsExDividend, cash: r.CashDividend })),
  ];
  const out = [];
  for (const s of stocksOf(watchlist)) {
    const code = String(s.code);
    for (const r of rows) {
      const key = rocDate(r.date);
      const type = exType(r.type);
      if (!key || !type || String(r.code).trim() !== code) continue;
      const cash = cashOf(r.cash);
      const same = out.find((x) => x.code === code && x.key === key);
      if (!same) out.push({ code, name: s.name || r.name || code, key, type, cash });
      else {
        if (same.type !== type) same.type = '除權息'; // 除息 and 除權 listed as two rows
        if (same.cash == null) same.cash = cash;
      }
    }
  }
  return out.sort(byKey);
}

// ------------------------------------------------------------ market closures

function isWeekend(key) {
  const w = T.weekdayOf(key);
  return w === 0 || w === 6;
}

function nextWeekday(key) {
  let k = T.addDays(key, 1);
  while (isWeekend(k)) k = T.addDays(k, 1);
  return k;
}

// Everyday names for the long official ones; the rest are shown as published.
const SHORT_NAMES = [
  [/無交易/, null], // settlement-only days before 春節: closed, but not a holiday of their own
  [/春節/, '春節'],
  [/開國紀念日/, '元旦'],
  [/掃墓/, '清明節'],
  [/教師節/, '教師節'],
  [/光復/, '光復節'],
];

function holidayName(official) {
  const hit = SHORT_NAMES.find(([re]) => re.test(official));
  return hit ? hit[1] : official.trim();
}

// { key, name } per row, from either TWSE list: the open-data one (objects with ROC dates) or the
// website's per-year one ({ data: [[ISO date, name, description], …] }).
function holidayRows(json) {
  const rows = json && Array.isArray(json.data)
    ? json.data.filter(Array.isArray).map(([date, name]) => ({ key: isKey(date) ? date : null, name }))
    : objects(json).map((r) => ({ key: rocDate(r.Date), name: r.Name }));
  return rows.filter((r) => r.key && typeof r.name === 'string' && r.name.trim());
}

// [{ start, end, name, days }]: weekdays without trading, by date. A weekend inside a stretch
// belongs to it, one at either end doesn't (2/28 Sunday + 3/1 Monday off → just 3/1).
// days counts calendar days from start to end.
// The open-data list holds a single year and moves on to the next before the old one is over (on
// 2026-12-23 it had already lost 2026-12-25). The website's list for the current year can be
// passed along to fill that gap; days found in both count once.
function parseHolidays(...lists) {
  const closed = lists.flatMap(holidayRows)
    // The same lists also name trading days: 開始交易日, 最後交易日.
    .filter((r) => !/交易日/.test(r.name) && !isWeekend(r.key))
    .sort(byKey);
  const out = [];
  for (const r of closed) {
    const last = out[out.length - 1];
    const joins = last && r.key <= nextWeekday(last.end);
    const stretch = joins ? last : { start: r.key, names: [] };
    if (!joins) out.push(stretch);
    stretch.end = r.key;
    const name = holidayName(r.name);
    if (name && !stretch.names.includes(name)) stretch.names.push(name);
  }
  return out.map(({ start, end, names }) => ({ start, end, name: names.join('、') || null, days: T.diffDays(start, end) + 1 }));
}

// ------------------------------------------------------------ events

// Listed companies publish a month's revenue by the 10th of the next month. That is the statutory
// date only: a holiday moves it to the next working day, and for 春節 the regulator sets a later
// one (for January 2027: 2/15, not 2/10). None of the feeds carries that.
// → { key: the next 10th (today included), month: the month (1–12) whose revenue is due }, or
// null when todayKey isn't a date.
// The next revenue deadline: the 10th, moved to the next trading day when the market is closed that
// day. `special` holds dates the regulator moved, by month: { '2027-02': '2027-02-15' }.
function revenueDue(todayKey, closures = [], special = {}) {
  if (!isKey(todayKey)) return null;
  const closed = (key) => [0, 6].includes(T.weekdayOf(key)) || objects(closures).some((h) => isKey(h.start) && isKey(h.end) && h.start <= key && key <= h.end);
  let [y, m] = todayKey.split('-').map(Number);
  for (let i = 0; i < 3; i++) {
    const ym = `${y}-${T.pad2(m)}`;
    let key = isKey(special && special[ym]) ? special[ym] : `${ym}-10`;
    for (let n = 0; n < 20 && closed(key); n++) key = T.addDays(key, 1);
    if (key >= todayKey) return { key, month: m > 1 ? m - 1 : 12 };
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return null;
}

// 24.5 → "24.5", 3.321435 → "3.321"
function amountText(n) {
  return String(Math.round(n * 1000) / 1000);
}

// { ex: parseEx(…), holidays: parseHolidays(…) } → [{ key, title, short, note, kind }] from today
// to `days` days ahead, by date. note is null when there is nothing to add. While the market is
// closed, that closure's key is today.
function marketEvents(data, now, days = 14) {
  const today = T.dateKey(now);
  const last = Math.min(days, 366); // keeps the revenue loop finite whatever is passed in
  const soon = (key) => {
    const n = T.diffDays(today, key);
    return n >= 0 && n <= last;
  };
  const out = [];
  for (const h of objects(data && data.holidays)) {
    if (!isKey(h.start) || !isKey(h.end) || h.end < today) continue;
    const key = h.start < today ? today : h.start;
    if (!soon(key)) continue;
    out.push({
      key,
      title: h.name ? `台股休市（${h.name}）` : '台股休市',
      short: `${h.name || '台股'}休市`,
      note: h.start === h.end ? T.mdw(h.start) : `${T.md(h.start)}–${T.md(h.end)}`,
      kind: 'holiday',
      endKey: h.end,
    });
  }
  for (const e of objects(data && data.ex)) {
    if (!isKey(e.key) || !soon(e.key)) continue;
    out.push({
      key: e.key,
      title: `${e.name} ${e.type}`,
      short: `${e.name}${e.type}`,
      note: e.cash ? `每股 ${amountText(e.cash)} 元` : null,
      kind: 'ex',
    });
  }
  const due = (key) => revenueDue(key, data && data.holidays, data && data.revenueSpecial);
  for (let r = due(today); r && soon(r.key); r = due(T.addDays(r.key, 1))) {
    out.push({
      key: r.key,
      title: `${r.month} 月營收公布期限`,
      short: `${r.month} 月營收`,
      note: `觀察清單的公司 ${T.md(r.key)} 前公布`,
      kind: 'revenue',
    });
  }
  return out.sort(byKey);
}

module.exports = { rocDate, parseEx, parseHolidays, revenueDue, marketEvents };
}, {"../lib/time":"src/lib/time.js","./stocks":"src/widget/stocks.js"}],

"src/widget/mode.js": [function (module, exports, require) {
'use strict';
// Mode selection: which layout the widget shows, from Taipei time, weekday, timetable and semester.
// Pure function so every boundary can be unit-tested with fixed times.

const T = require('../lib/time');
const { dayInfo, breakNameOf } = require('./semester');
const { blocksForDate } = require('./schedule');

const MODES = {
  morning: { title: '早晨', symbol: 'sunrise.fill' },
  classday: { title: '上課日', symbol: 'book.fill' },
  afternoon: { title: '午後', symbol: 'cup.and.saucer.fill' },
  evening: { title: '晚間', symbol: 'moon.fill' },
  latenight: { title: '深夜', symbol: 'moon.zzz.fill' },
  holiday: { title: '假日', symbol: 'sun.max.fill' },
  winter: { title: '寒假', symbol: 'house.fill' },
};

const MORNING_START = 6 * 60; // 06:00
const CLASS_START = 9 * 60 + 10; // 09:10
const AFTERNOON_START = 13 * 60 + 30; // 13:30
const EVENING_START = 18 * 60; // 18:00

function selectMode(now, coursesCfg, sem) {
  const p = T.parts(now);
  const t = p.minutes;
  const info = dayInfo(p.dateKey, sem);
  const pick = (mode, reason) => ({ mode, reason, ...MODES[mode], day: info });

  // Late night and evening apply every day (Sunday evening needs "tomorrow's first class" too).
  if (t < MORNING_START) return pick('latenight', '00:00–06:00');
  if (t >= EVENING_START) return pick('evening', '18:00–24:00');
  if (info.winterBreak) return { ...pick('winter', info.offLabel), title: breakNameOf(sem) };
  if (info.afterTerm && !info.weekend) return { ...pick('holiday', info.offLabel), title: '新學期', symbol: 'calendar' };
  if (!info.classDay) return pick('holiday', info.offLabel || '放假');
  if (t < CLASS_START) return pick('morning', '平日 06:00–09:10');

  const blocks = blocksForDate(p.dateKey, coursesCfg, sem);
  if (blocks.length) {
    if (t < AFTERNOON_START) return pick('classday', '有課的日子 09:10–13:30');
    // After 13:30 stay in class mode while a class is running or still to come.
    if (blocks.some((b) => b.endMin > t)) return pick('classday', '還有課');
  }
  return pick('afternoon', blocks.length ? '下課後' : '今天沒課');
}

// Next time the layout may change (class start/end or a mode boundary), for refreshAfterDate.
function nextBoundary(now, coursesCfg, sem) {
  const p = T.parts(now);
  const marks = [MORNING_START, CLASS_START, AFTERNOON_START, 16 * 60, EVENING_START, 24 * 60];
  for (const b of blocksForDate(p.dateKey, coursesCfg, sem)) marks.push(b.startMin, b.endMin);
  const next = marks.filter((m) => m > p.minutes).sort((a, b) => a - b)[0];
  return T.at(p.dateKey, next == null ? 24 * 60 : next);
}

module.exports = { MODES, selectMode, nextBoundary };
}, {"../lib/time":"src/lib/time.js","./semester":"src/widget/semester.js","./schedule":"src/widget/schedule.js"}],

"src/widget/notice-view.js": [function (module, exports, require) {
'use strict';
// Notices as the widget shows them: hidden ones left out, deadlines picked up. The Actions job
// decides what is hidden and finds the deadlines (src/actions/notice-rules.js).

const T = require('../lib/time');
const F = require('./feeds');

// "【公告】機車駕訓補助宣導(-115/12/31)" → "機車駕訓補助宣導". Small tiles show the first few words only,
// so what every title starts with goes: tags, the school year, "本校學生".
const TAG_RE = /^\s*(?:[【\[［（(〔][^】\]］）)〕]{1,8}[】\]］）)〕]|(?:公告|轉知|重要|通知)\s*[_＿:：\-－]+)\s*/;
const TERM_RE = /(?:國立中山大學|中山大學|本校)?\s*1\d\d\s*(?:學年度?)?\s*(?:第\s*[12一二]\s*學期|上學期|下學期|[-－][12]\s*(?:學期)?(?![\d.\/-]))|\b1\d\d學年度(?:第\s*[12一二]\s*學期)?/;
function shortTitle(title) {
  const whole = String(title || '').trim();
  let s = whole.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, ' ');
  while (TAG_RE.test(s)) s = s.replace(TAG_RE, '');
  s = s
    .replace(/^\s*[【\[［〔]([^】\]］〕]+)[】\]］〕]\s*[-－—:：]?\s*/, '$1 ') // the title itself in brackets
    .replace(/[（(][^（()）]*(?:截止|\d{2,4}\s*[\/.]\s*\d{1,2}|\d{1,2}\s*\/\s*\d{1,2})[^（()）]*[）)]/g, '')
    .replace(/\d{0,4}[\/.]?\d{1,2}\/\d{1,2}\s*截止/g, '')
    .replace(/[，,、\s]*(?:報名|申請|收件|受理)?(?:日期|時間|期限)?(?:自|從|至|到)\s*(?:民國)?\s*\d{2,4}\s*[\/.年]\s*\d{1,2}\s*[\/.月]\s*\d{1,2}.*$/, '')
    .replace(TERM_RE, '')
    .replace(/[（(]\s*[）)]/g, '')
    .replace(/^\s*(?:國立中山大學|中山大學|本校)?(?:學生|同學)?\s*(?=\S)/, '')
    .replace(/(?:相關)?事宜[。.]?$/, '')
    .replace(/[!！~～。\s]+$/g, '')
    .replace(/^[\s:：,，、\-－—]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length >= 2 ? s : whole;
}

function recentVisible(feed, now) {
  return F.recentNotices(feed, now).filter((n) => !n.hidden).map((n) => ({ ...n, short: shortTitle(n.title) }));
}

// What a title is about, without numbers, punctuation and words every notice uses.
const GENERIC = /國立中山大學|中山大學|本校|校內|學年度|獎學金|申請|公告|截止|報名|甄選|受理|資訊|計畫|活動|簡章|[年月日第屆次]/g;
const topic = (title) => String(title || '').toLowerCase().replace(/[^a-z\u3400-\u9fff]/g, '').replace(GENERIC, '');

// Two offices often post the same thing: same deadline and mostly the same words.
function sameThing(a, b) {
  if (a.deadline !== b.deadline) return false;
  const [x, y] = [topic(a.title), topic(b.title)].sort((p, q) => p.length - q.length);
  const enough = Math.max(5, Math.ceil(x.length / 2));
  for (let i = 0; i + enough <= x.length; i++) if (y.includes(x.slice(i, i + enough))) return true;
  return false;
}

// Visible notices whose deadline is still ahead, soonest first; the same thing posted twice is listed
// once, with the other post's id in `same`.
function deadlines(feed, today, days = 45) {
  const items = feed && Array.isArray(feed.items) ? feed.items : [];
  const out = [];
  const list = items
    .filter((n) => n && n.title && n.url && !n.hidden && /^\d{4}-\d{2}-\d{2}$/.test(String(n.deadline || '')) && n.deadline >= today && T.diffDays(today, n.deadline) <= days)
    .map((n) => ({ ...n, short: shortTitle(n.title) }))
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.short.length - b.short.length);
  for (const n of list) {
    const twin = out.find((x) => sameThing(x, n));
    if (twin) twin.same.push(n.id);
    else out.push({ ...n, same: [] });
  }
  return out;
}

module.exports = { shortTitle, recentVisible, deadlines };
}, {"../lib/time":"src/lib/time.js","./feeds":"src/widget/feeds.js"}],

"src/widget/pages.js": [function (module, exports, require) {
'use strict';
// Pages opened with the buttons (行程、課表、台股、天氣、工具), dressed in today's style: the style gives a
// skin, pages/look.js makes sure everything on it can be read, and each page draws its own cards.

const { createLook } = require('./pages/look');
const { SIZE } = require('./pages/parts');

const PAGES = {
  agenda: require('./pages/agenda'),
  class: require('./pages/timetable'),
  stocks: require('./pages/stocks'),
  weather: require('./pages/weather'),
  tools: require('./pages/tools'),
};

/** skin: { bg | gradient, card, text, sec, ter, accent, bar } and optionally { r, border, bw } for cards */
function render(ui, env, skin) {
  const w = new ui.sc.ListWidget();
  w.setPadding(SIZE.pad, SIZE.side, SIZE.pad, SIZE.side);
  if (skin.gradient) w.backgroundGradient = skin.gradient;
  else w.backgroundColor = skin.bg;
  (PAGES[env.tab] || PAGES.agenda).render(ui, env, createLook(ui, skin), w);
  env.bar(w, skin.bar);
  return w;
}

module.exports = { render };
}, {"./pages/look":"src/widget/pages/look.js","./pages/parts":"src/widget/pages/parts.js","./pages/agenda":"src/widget/pages/agenda.js","./pages/timetable":"src/widget/pages/timetable.js","./pages/stocks":"src/widget/pages/stocks.js","./pages/weather":"src/widget/pages/weather.js","./pages/tools":"src/widget/pages/tools.js"}],

"src/widget/pages/agenda-model.js": [function (module, exports, require) {
'use strict';
// What the 行程 page shows, worked out from the context: the same ranked list as the main view
// (ctx.focus), so nothing is missing or listed twice, in groups, and exactly as much as fits.
// Pure; drawing is in agenda.js.

const T = require('../../lib/time');
const { estimate } = require('../draw');
const { baseName, whenText } = require('../focus');
const { hueOf } = require('./look');
const { SIZE, BODY, WIDTH } = require('./parts');

// Points: row = smallest row height (rows grow up to rowMax when there is room), pad = above and below
// a group's rows, side = left and right in a card, then the columns; top, term and note are cards.
const DIM = { row: 24, rowMax: 30, pad: 4, side: 11, label: 37, lead: 26, time: 45, top: 57, term: 54, note: 57 };
const LISTED = new Set(['exam', 'opening', 'event', 'deadline', 'date', 'todo', 'review']);
const FIXED = new Set(['date:term', 'date:break', 'setup:term']);
const NOTED = new Set(['opening', 'activity', 'date', 'macro', 'market']); // kinds whose note adds something
const LABELS = { today: '今天', tomorrow: '明天', later: '之後', dates: '寒假', notices: '公告' };

const isTime = (s) => /^\d{1,2}:\d{2}$/.test(String(s || ''));
const shown = (title) => String(title || '').replace(/^(?:考試|小考)\s*[:：]\s*/, '').trim() || '沒有標題';

// "計算機概論/計算機程式 期中考" → "計概/C++ 期中考"
function brief(title, courses) {
  let s = shown(title);
  for (const c of (courses && courses.courses) || []) {
    const name = baseName(c.name);
    if (c.short && c.short.length < name.length && s.includes(name)) s = s.replace(name, c.short);
  }
  return s;
}
// The longest form of a title that fits `room` points (it may still shrink a little): in full, with
// short course names, without what is in brackets, or the short form from the list.
function fitTitle(i, room, size, courses) {
  const short = brief(i.title, courses);
  const forms = [shown(i.title), short, short.replace(/\s*[（(][^（()）]*[）)]/g, '').trim(), shown(i.short)].filter(Boolean);
  return forms.find((t) => estimate(t, size) <= room * 1.1) || forms.sort((a, b) => estimate(a, size) - estimate(b, size))[0] || '';
}

// ---------------------------------------------------------------- model

// The hero is left out of focus.items; this turns it back into a list item. Classes and the countdown
// to the new term are drawn differently, so they give null.
function heroItem(h, ctx) {
  if (!h || !LISTED.has(h.kind)) return null;
  const running = h.kind === 'exam' && h.label === '考試中';
  const setup = h.id === 'setup:term';
  const overdue = h.big === '過期';
  const key = T.addDays(ctx.today, h.days);
  const time = isTime(h.big) && !running ? h.big : null;
  return {
    id: h.id, kind: h.kind, icon: setup ? 'pencil.circle.fill' : h.icon, title: h.title, short: h.name, key, days: h.days, time, at: overdue ? ctx.now : h.target || T.at(key, time || '23:59'),
    place: h.place, note: h.placeNote, color: h.color, url: h.url, tab: h.tab, target: h.target, verb: h.verb, overdue, tentative: false,
    canDone: !!h.id && h.kind !== 'exam' && h.kind !== 'opening' && !FIXED.has(h.id),
    when: whenText(key, time, ctx.today, false),
    // The big card: what goes in the pill, and the second line when there is no place.
    pill: setup ? h.label : running ? `到 ${h.big}` : time ? `${h.day} ${time}` : h.unit ? `${h.big} ${h.unit}後` : h.big,
    line: h.kind === 'exam' || setup || overdue ? h.when : T.mdw(key),
  };
}

// An exam in the next two days that isn't the hero right now (you're in class) still gets the big card.
function topOf(ctx) {
  const f = ctx.focus;
  if (f.hero.kind === 'term') return { term: true, days: f.hero.days, when: f.hero.when, label: f.hero.label, progress: f.hero.progress, height: DIM.term };
  const own = heroItem(f.hero, ctx);
  if (own) return { ...own, height: DIM.top };
  const e = f.items.find((i) => i.kind === 'exam' && !i.tentative && i.days <= 2);
  if (!e) return null;
  const day = e.when.split(' ')[0];
  return { ...e, pill: e.time ? `${day} ${e.time}` : e.when, target: e.time && e.at > ctx.now ? e.at : null, verb: '後開始', line: e.time ? e.dateText : `${e.dateText} 全天`, height: DIM.top };
}

// Classes of a day that are not over, without the ones replaced by an exam.
function classLine(ctx, blocks) {
  const exams = ctx.countdown.items.filter((e) => e.kind === 'exam' && !e.uncertain && !e.allDay);
  return (blocks || [])
    .filter((b) => b.endAt > ctx.now && !exams.some((e) => e.start < b.endAt && e.end > b.startAt))
    .map((b) => ({ start: b.start, end: b.end, name: b.course.short || baseName(b.course.name), hue: hueOf(b.course, ctx.courses), on: b.startAt <= ctx.now }));
}

// Overdue first, then day by day: what lasts all day before what has a time.
const allDay = (i) => !i.time && ['event', 'exam', 'date', 'market', 'review'].includes(i.kind);
const byTime = (a, b) => (b.late || 0) - (a.late || 0) || a.key.localeCompare(b.key) || Number(allDay(b)) - Number(allDay(a)) || a.at - b.at;

const groupOf = (i, ctx) => (ctx.todayInfo.winterBreak && i.kind === 'date' ? 'dates' : i.key <= ctx.today ? 'today' : i.key === ctx.tomorrow ? 'tomorrow' : 'later');

// Said out loud instead of leaving a hole: the calendar can't be read, or nothing is planned.
function noteOf(ctx, top, classes, soon) {
  if (ctx.countdown.error) return { icon: 'exclamationmark.triangle.fill', tone: 'orange', title: '讀不到行事曆', text: '打開 App 執行一次，按「允許」就好' };
  if (top || soon.length) return null;
  const busy = classes.today.length || classes.tomorrow.length;
  return { icon: 'sun.max.fill', tone: 'yellow', title: busy ? '除了上課，沒有別的事' : '這兩天沒有安排', text: '行事曆和提醒事項的事會排在這裡' };
}

/**
 * → { top, note, groups: [{ key, label, date, classes, rows }], hidden, rowH, spare }: exactly what
 * fits. spare = points left over.
 */
function agendaModel(ctx) {
  const top = topOf(ctx);
  const winter = ctx.todayInfo.winterBreak;
  const order = winter ? ['dates', 'today', 'tomorrow', 'later'] : ['today', 'tomorrow', 'later'];
  const groups = {};
  const classes = { today: classLine(ctx, ctx.status.blocks), tomorrow: classLine(ctx, ctx.tomorrowBlocks) };
  let used = SIZE.gap + (top ? top.height + SIZE.gap : 0);
  let lines = 0;
  const open = (key) => {
    if (groups[key]) return;
    const day = { today: ctx.today, tomorrow: ctx.tomorrow }[key];
    groups[key] = { key, label: key === 'dates' ? ctx.breakName : LABELS[key], date: day ? T.md(day) : null, classes: [], rows: [] };
    used += 2 * DIM.pad + SIZE.gap;
  };
  const cost = (key) => DIM.row + (groups[key] ? 0 : 2 * DIM.pad + SIZE.gap);
  for (const key of ['today', 'tomorrow']) {
    if (!classes[key].length) continue;
    open(key);
    groups[key].classes = classes[key];
    used += DIM.row;
    lines += 1;
  }

  const covered = (i) => i.kind === 'class' && i.key <= ctx.tomorrow; // already in the class line
  const all = ctx.focus.items.filter((i) => !covered(i) && !(top && i.id === top.id) && !(top && top.term && i.id === 'date:term'));
  const note = noteOf(ctx, top, classes, all.filter((i) => i.days <= 1));
  if (note) used += DIM.note + SIZE.gap;
  // In the break the dates not to miss (course selection, train tickets) come first, but leave room
  // for what is on today and tomorrow.
  const dates = winter ? all.filter((i) => i.kind === 'date') : [];
  const soon = all.filter((i) => i.days <= 1 && !dates.includes(i));
  const need = soon.length * DIM.row + new Set(soon.map((i) => i.key)).size * (2 * DIM.pad + SIZE.gap);
  const spare = Math.floor((BODY - used - need - 2 * DIM.pad - SIZE.gap) / DIM.row);
  const first = dates.slice(0, Math.min(4, Math.max(2, spare)));
  const queue = [...first, ...all.filter((i) => !first.includes(i))];
  let hidden = 0;
  for (const i of queue) {
    const key = groupOf(i, ctx);
    if (hidden || used + cost(key) > BODY) { hidden += 1; continue; }
    open(key);
    used += DIM.row;
    lines += 1;
    groups[key].rows.push(i);
  }
  // A quiet week: the latest notices fill the space instead of a hole.
  if (!hidden) {
    const listed = new Set(ctx.focus.items.map((i) => i.id));
    for (const n of ctx.notices.recent) {
      if (listed.has(`notice:${n.id}`)) continue;
      if (used + cost('notices') > BODY) break;
      open('notices');
      used += DIM.row;
      lines += 1;
      groups.notices.rows.push({ id: `new:${n.id}`, kind: 'news', icon: 'megaphone.fill', title: n.short, key: ctx.today, at: ctx.now, group: n.group, url: n.url, color: 'secondary' });
    }
  }
  const list = [...order, 'notices'].filter((k) => groups[k]).map((k) => groups[k]);
  for (const g of list) if (g.key !== 'notices') g.rows.sort(byTime);
  const rowH = lines ? Math.min(DIM.rowMax, DIM.row + Math.floor(((BODY - used) / lines) * 2) / 2) : DIM.row;
  return { top, note, groups: list, hidden, rowH, spare: BODY - used - (rowH - DIM.row) * lines };
}

// What a row says: { time, title, sub, right, live, tone }. Short enough for one line.
function rowText(i, group, ctx) {
  if (group === 'notices') return { time: '', title: i.title, sub: '', right: i.group, live: null, tone: null };
  const near = group === 'today' || group === 'tomorrow';
  const tone = ['red', 'orange', 'blue', 'gray'].includes(i.color) ? i.color : null;
  const live = !i.overdue && !i.tentative && i.time && i.at > ctx.now && i.at - ctx.now < 36 * 3600000 ? i.at : null;
  let time = T.md(i.key);
  let right = i.kind === 'notice' ? `剩 ${i.days} 天` : i.when.replace(/ \d{1,2}:\d{2}$/, '');
  if (near) {
    time = i.overdue ? overdueSince(i, ctx) : i.time || (i.kind === 'notice' ? '截止' : i.kind === 'todo' || i.kind === 'deadline' ? `${LABELS[group]}內` : '全天');
    right = i.overdue ? '已過期' : i.until && i.until !== '現在' ? i.until : i.tentative ? '日期未定' : i.time && i.at <= ctx.now ? '進行中' : '';
  }
  if (i.until) time = i.until === '現在' ? '現在' : '進行中'; // running since an earlier day
  const room = WIDTH - 2 * DIM.side - DIM.label - DIM.lead - DIM.time - 12 - (live ? 50 : estimate(right, 12));
  const title = fitTitle(i, room, 14, ctx.courses);
  // Then whatever else fits: the time if the first column has the date, the place, "到 2/1".
  let sub = '';
  for (const x of [near ? null : i.time, i.place, NOTED.has(i.kind) ? i.note : null]) {
    if (x && estimate(title, 14) + estimate(`${sub} ${x}`, 12) + 6 <= room) sub = sub ? `${sub} ${x}` : x;
  }
  return { time, title, sub, right, live, tone };
}

// Overdue reminders are listed under today; this is the day (or the time today) they were due.
function overdueSince(i, ctx) {
  const r = ctx.agenda.reminders.find((x) => `rem:${x.id}` === i.id);
  return !r ? '過期' : r.dateKey === ctx.today ? T.hm(r.due) : T.md(r.dateKey);
}

module.exports = { DIM, agendaModel, heroItem, topOf, classLine, rowText, fitTitle, brief, isTime };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","../focus":"src/widget/focus.js","./look":"src/widget/pages/look.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/pages/agenda.js": [function (module, exports, require) {
'use strict';
// 行程: today and tomorrow, then what comes after. The big card is what matters most, circles tick
// things off, classes are folded into one line per day. What to show: agenda-model.js.

const { estimate } = require('../draw');
const { DIM, agendaModel, rowText, fitTitle, isTime } = require('./agenda-model');
const { SIZE, WIDTH, header, message, countdown } = require('./parts');

function tick(ui, env, L, parent, i, h, size, p, tone) {
  const s = ui.row(parent, { w: DIM.lead, h });
  ui.icon(s, 'circle', size, tone && tone !== 'gray' ? p.tone(tone, 3) : p.ring);
  ui.fill(s);
  return ui.tap(s, { id: `done:${i.id}` }, `完成：${i.title}`, env.link('agenda'));
}

function drawTop(ui, env, L, w, t) {
  const tone = t.color === 'red' || t.color === 'orange' ? t.color : 'blue';
  const p = L.tile(tone, 0.16, L.page);
  const c = L.box(w, p, { pad: [0, DIM.side, 0, DIM.side], h: t.height, v: false, edge: true });
  if (t.canDone) tick(ui, env, L, c, t, t.height, 20, p, tone);
  else {
    const s = ui.row(c, { w: DIM.lead, h: t.height });
    ui.icon(s, t.icon, 18, p.tone(tone, 3));
    ui.fill(s);
  }
  const pillW = Math.ceil(estimate(t.pill, 14, 'semibold')) + 18;
  const room = WIDTH - 2 * DIM.side - DIM.lead - pillW - 8;
  const title = fitTitle(t, room, 16.5, env.ctx.courses);
  const long = estimate(title, 16.5, 'semibold') > room * 1.35;
  const b = ui.col(c, { gap: long ? 0 : 3 });
  ui.tap(b, { url: t.url || env.link(t.tab) }, t.title);
  const a = ui.row(b, { h: long ? 34 : 22 });
  ui.text(a, title, long ? 13.5 : 16.5, p.text, { weight: 'semibold', scale: 0.7, lines: long ? 2 : 1 });
  ui.space(a, 6);
  ui.fill(a);
  const q = L.tile(tone, 0.34, L.page);
  const pill = ui.row(a, { w: pillW, h: 21, r: 9, bg: q.bg });
  ui.fill(pill);
  ui.text(pill, t.pill, 14, q.tone(tone), { weight: 'semibold', design: 'Rounded' });
  ui.fill(pill);
  const z = ui.row(b, { h: 17 });
  ui.text(z, t.place ? `${t.place}${t.note && t.kind !== 'opening' ? `（${t.note}）` : ''}` : t.line || t.note || '', 12.5, p.sec, { scale: 0.7 });
  ui.space(z, 6);
  ui.fill(z);
  if (t.target) {
    countdown(ui, env, z, t.target, 13.5, p.tone(tone), { weight: 'semibold' });
    ui.space(z, 2);
    ui.text(z, t.verb, 11.5, p.sec);
  }
}

function drawTerm(ui, env, L, w, t) {
  const p = L.card;
  const c = L.box(w, p, { v: false, pad: [0, DIM.side + 2, 0, DIM.side + 2], h: t.height });
  ui.tap(c, { url: env.link('agenda') }, '開學倒數');
  ui.text(c, t.days === 1 ? '明天' : String(t.days), t.days === 1 ? 27 : 38, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(c, 7);
  const a = ui.col(c, { gap: 1 });
  ui.text(a, t.days === 1 ? '開學' : '天後開學', 14.5, p.text, { weight: 'semibold' });
  ui.text(a, t.when, 12, p.sec);
  ui.fill(c);
  const b = ui.col(c, { gap: 6, w: 112 });
  const l = ui.row(b);
  ui.fill(l);
  ui.text(l, t.label, 12, p.sec, { weight: 'medium' });
  ui.meter(b, Math.max(0.05, t.progress), { w: 112, h: 6, color: p.tone(L.accent, 3), track: p.well });
}

// Fills whatever height is left over: beside each other when that is little, stacked when it is a lot.
function drawNote(ui, env, L, w, n, spare) {
  if (spare > 50) return message(ui, L, w, { ...n, url: env.link('agenda') });
  const p = L.card;
  const c = L.box(w, p, { pad: [0, DIM.side, 0, DIM.side] });
  ui.tap(c, { url: env.link('agenda') }, n.title);
  ui.fill(c);
  const r = ui.row(c);
  const s = ui.row(r, { w: DIM.lead + 8 });
  ui.icon(s, n.icon, 22, p.tone(n.tone, 3));
  ui.fill(s);
  const b = ui.col(r, { gap: 2 });
  ui.text(b, n.title, 15, p.text, { weight: 'semibold', scale: 0.7 });
  ui.text(b, n.text, 12, p.sec, { scale: 0.7 });
  ui.fill(r);
  ui.fill(c);
  return c;
}

function drawClasses(ui, env, L, parent, list, h) {
  const p = L.card;
  const line = ui.row(parent, { h });
  ui.tap(line, { url: env.link('class') }, '課表');
  const s = ui.row(line, { w: DIM.lead, h });
  ui.space(s, 1);
  ui.icon(s, 'book.fill', 14, p.sec);
  ui.fill(s);
  list.forEach((c, n) => {
    if (n) ui.space(line, 5);
    const q = L.tile(c.hue, c.on ? 0.55 : 0.26);
    const chip = ui.row(line, { pad: [3, 7, 3, 7], r: 7, bg: q.bg, gap: 4 });
    if (c.on || n === 0 || list.length < 3) ui.text(chip, c.on ? `到 ${c.end}` : c.start, 11.5, q.sec, { design: 'Rounded', weight: 'medium' });
    ui.text(chip, c.name, 12, q.text, { weight: 'semibold', scale: 0.6 });
  });
  ui.fill(line);
}

function drawRow(ui, env, L, parent, i, group, h) {
  const p = L.card;
  const t = rowText(i, group, env.ctx);
  const line = ui.row(parent, { h });
  if (i.canDone) tick(ui, env, L, line, i, h, 17, p, i.overdue ? 'red' : null);
  else {
    const s = ui.row(line, { w: DIM.lead, h });
    ui.space(s, 1);
    ui.icon(s, i.icon, 14, t.tone ? p.tone(t.tone, 3) : p.sec);
    ui.fill(s);
  }
  const b = ui.row(line, { h });
  ui.tap(b, { url: i.url || env.link(i.tab || 'agenda') }, i.title);
  if (t.time) {
    const k = ui.row(b, { w: DIM.time, h });
    ui.text(k, t.time, isTime(t.time) || /\d/.test(t.time) ? 13 : 12, t.tone && t.tone !== 'gray' ? p.tone(t.tone) : p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
    ui.fill(k);
  }
  ui.text(b, t.title, 14, p.text, { scale: 0.75 });
  if (t.sub) {
    ui.space(b, 6);
    ui.text(b, t.sub, 12, p.sec, { scale: 0.8 });
  }
  ui.space(b, 5);
  ui.fill(b);
  if (t.live) countdown(ui, env, b, t.live, 12.5, t.tone ? p.tone(t.tone) : p.sec);
  else if (t.right) {
    const loud = i.overdue ? 'red' : t.tone === 'orange' || t.tone === 'red' ? t.tone : null;
    const z = ui.row(b, { w: Math.ceil(estimate(t.right, 12)) + (loud && !p.keeps(loud) ? 20 : 10), h }); // its own width: only the title gives way
    ui.fill(z);
    L.say(z, t.right, 12, p, loud, { color: p.sec, scale: 0.8 });
  }
}

function drawGroup(ui, env, L, w, g, h, o) {
  const p = L.card;
  const n = g.rows.length + (g.classes.length ? 1 : 0);
  const c = L.box(w, p, { pad: [DIM.pad, DIM.side, DIM.pad, DIM.side] });
  const r = ui.row(c, { align: 'top' });
  const side = ui.col(r, { w: DIM.label, h: n * h });
  ui.space(side, (h - 16) / 2);
  ui.text(side, g.label, 13, g.key === 'today' ? p.tone(L.accent) : p.text, { weight: 'bold' });
  if (g.date && n > 1) ui.text(side, g.date, 10.5, p.sec, { design: 'Rounded', weight: 'medium' });
  if (o.hidden) {
    ui.fill(side);
    ui.text(side, '還有', 10.5, p.sec);
    ui.text(side, `${o.hidden} 項`, 10.5, p.sec, { weight: 'semibold' });
    ui.space(side, (h - 16) / 2);
    ui.tap(side, { url: env.link('agenda') }, `還有 ${o.hidden} 項`);
  }
  const rows = ui.col(r);
  if (g.classes.length) drawClasses(ui, env, L, rows, g.classes, h);
  for (const i of g.rows) drawRow(ui, env, L, rows, i, g.key, h);
  if (o.last) ui.fill(c); // the last card takes up what a taller phone has to spare
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const f = ctx.focus;
  const m = agendaModel(ctx);
  const tag = ctx.todayInfo.exam ? ctx.todayInfo.exam.label : ctx.todayInfo.winterBreak ? ctx.breakName : ctx.todayInfo.holiday ? '放假' : '';
  const last = m.groups[m.groups.length - 1];
  const tall = !!last && last.rows.length + (last.classes.length ? 1 : 0) > 2;
  const hint = !tag && [m.top, ...m.groups.flatMap((g) => g.rows)].some((i) => i && i.canDone) ? '按圓圈就算完成' : '';
  header(ui, env, L, w, { icon: 'calendar', title: '行程', sub: [f.date, tag, m.hidden && !tall ? `還有 ${m.hidden} 項` : hint].filter(Boolean).join('・') });
  ui.space(w, SIZE.gap);
  if (m.top) {
    (m.top.term ? drawTerm : drawTop)(ui, env, L, w, m.top);
    ui.space(w, SIZE.gap);
  }
  // The note stands where the missing entries would be: after today and tomorrow.
  const at = m.note && !ctx.countdown.error ? m.groups.filter((g) => g.key === 'today' || g.key === 'tomorrow').length : 0;
  const cards = m.groups.map((g) => () => drawGroup(ui, env, L, w, g, m.rowH, { last: g === last && !m.note, hidden: g === last && tall ? m.hidden : 0 }));
  if (m.note) cards.splice(at, 0, () => drawNote(ui, env, L, w, m.note, m.spare));
  for (const draw of cards) { draw(); ui.space(w, SIZE.gap); }
}

module.exports = { render, drawRow };
}, {"../draw":"src/widget/draw.js","./agenda-model":"src/widget/pages/agenda-model.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/pages/charts.js": [function (module, exports, require) {
'use strict';
// What the 台股 and 天氣 pages share: the card their numbers stand on, and small line charts.
// DrawContext has no gradients and no round joins, so curves are sampled finely and fades are built
// up from thin layers.

const { createCanvas } = require('../draw');
const { createLook, hexOf, rgba } = require('./look');

const INK = { rgb: [24, 24, 27] }; // coloured tiles mixed into it keep their hue on any page

const hex = (color) => hexOf(rgba(color));

// The card for numbers: the skin's own. Where red or green would drown in it: a darker glass, and on
// loud pages (orange, bright blue) plain ink.
function numberPanel(L) {
  const fine = (p) => !p.loud && ['red', 'green'].every((t) => p.keeps(t));
  if (fine(L.card)) return L.card;
  for (const a of L.page.loud ? [] : [0.25, 0.4, 0.55]) {
    const p = createLook(L.ui, { ...L.skin, card: L.ui.c('#000000', a) }).card;
    if (fine(p)) return p;
  }
  return L.tile('#FFFFFF', 0.05, INK);
}

function image(ui, parent, img, w, h) {
  const i = parent.addImage(img);
  i.imageSize = new ui.sc.Size(w, h);
  return i;
}

// A smooth curve through the points that never swings past them (monotone cubic). → [[x, y], …]
function curve(xy, step = 2.5) {
  const n = xy.length;
  if (n < 3) return xy.map((p) => [...p]);
  const h = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(xy[i + 1][0] - xy[i][0]);
    m.push((xy[i + 1][1] - xy[i][1]) / h[i]);
  }
  const t = xy.map((_, i) => {
    if (i === 0) return m[0];
    if (i === n - 1) return m[n - 2];
    if (m[i - 1] * m[i] <= 0) return 0;
    const a = 2 * h[i] + h[i - 1];
    const b = h[i] + 2 * h[i - 1];
    return (a + b) / (a / m[i - 1] + b / m[i]);
  });
  const out = [[...xy[0]]];
  for (let i = 0; i < n - 1; i++) {
    const k = Math.max(1, Math.round(h[i] / step));
    for (let j = 1; j <= k; j++) {
      const s = j / k;
      const y = xy[i][1] * (1 + 2 * s) * (1 - s) ** 2 + h[i] * t[i] * s * (1 - s) ** 2 + xy[i + 1][1] * s * s * (3 - 2 * s) + h[i] * t[i + 1] * s * s * (s - 1);
      out.push([xy[i][0] + h[i] * s, y]);
    }
  }
  return out;
}

const path = (pts) => pts.map(([x, y], i) => [i ? 'L' : 'M', x, y]);

// Colour under a curve that fades out towards the floor: every layer reaches a little deeper.
// o: { top, floor, alpha, layers }
function shade(cv, ui, pts, color, o) {
  const layers = o.layers || 10;
  for (let i = 1; i <= layers; i++) {
    const y1 = o.top + ((o.floor - o.top) * i) / layers;
    const low = pts.map(([x, y]) => ['L', x, Math.max(y, y1)]).reverse();
    cv.fill([...path(pts), ...low, ['Z']], ui.c(hex(color), o.alpha / layers));
  }
}

// values → [[x, y], …] between left/right and top/bottom; a flat line runs through the middle.
function scale(values, box) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const x = (i) => box.left + (values.length < 2 ? 0 : (i / (values.length - 1)) * (box.right - box.left));
  return values.map((v, i) => [x(i), hi === lo ? (box.top + box.bottom) / 2 : box.bottom - ((v - lo) / (hi - lo)) * (box.bottom - box.top)]);
}

// Closing prices as a line with a soft fill and a dot on the latest one, `end` points from the right.
function priceLine(ui, values, w, h, color, end = 11) {
  const cv = createCanvas(ui, w, h, { scale: 3 });
  const pts = curve(scale(values, { left: 1, right: w - end - 2, top: 4, bottom: h - 8 }));
  shade(cv, ui, pts, color, { top: 0, floor: h, alpha: 0.42 });
  cv.line(path(pts), color, 1.8);
  const [x, y] = pts[pts.length - 1];
  cv.circle(x, y, 4, ui.c(hex(color), 0.3));
  cv.circle(x, y, 2.3, color);
  return cv.done();
}

module.exports = { INK, numberPanel, image, curve, path, shade, scale, priceLine, hex };
}, {"../draw":"src/widget/draw.js","./look":"src/widget/pages/look.js"}],

"src/widget/pages/look.js": [function (module, exports, require) {
'use strict';
// Colours for the pages. A page wears the skin of the day's style, which can be near-black glass, a
// loud orange poster or cream paper, while some colours carry meaning (red = exam, red/green = up/down,
// one hue per course). So every colour is checked against the surface it lands on and nudged, or put
// on a dark chip, until it can be read. pages.js makes one look per page: L = createLook(ui, skin).
//
//   L.card, L.page           panels: a surface plus colours that can be read on it (see createLook)
//     p.text .sec .ter       text colours, strongest first; p.well = empty track, p.ring = open circle
//     p.tone('red', min?)    a meaningful colour as text (min = contrast, 3 is enough for icons)
//   L.box(parent, p, o)      a card in the panel's colour, o as in ui.box (add v: false for a row)
//   L.say(parent, str, size, p, 'red', o)   text in a meaningful colour, on a chip where it must be
//   L.tile('red' | hex, k, on = L.card)     panel of a coloured tile, k = 0–1 how strong (heat map)
//   L.dim(on)                panel of a quiet, empty cell;  L.accent = the skin's accent as hex
//   L.dimmed                 true in the night view, where nothing may outshine the text
//   hueOf(course, courses)   the colour of a course

const TONES = { red: '#FF453A', orange: '#FF9F0A', yellow: '#FFD60A', green: '#30D158', blue: '#409CFF', teal: '#64D2FF', indigo: '#7D7AFF', purple: '#BF5AF2', pink: '#FF6482', gray: '#8E8E93' };
// One hue per course, in the order of config/courses.json.
const HUES = ['#0A84FF', '#64D2FF', '#FF9F0A', '#FF6482', '#30D158', '#7D7AFF', '#FF453A', '#FFD60A', '#BF5AF2', '#63E6E2'];

const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];
const INK = [24, 24, 27];
const TEXT_MIN = 4.5; // WCAG AA for small text

// ---------------------------------------------------------------- colour maths ([r, g, b])

// "#1C1C1E", "fff" or a Scriptable Color → [r, g, b, alpha], or null.
function rgba(c) {
  const isColor = c && typeof c === 'object';
  let h = String((isColor ? c.hex : c) || '').replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (!/^[0-9a-f]{6}/i.test(h)) return null;
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, isColor && Number.isFinite(c.alpha) ? c.alpha : 1];
}

const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const over = (c, base) => mix(base, c, c[3] == null ? 1 : c[3]);
const hexOf = (c) => `#${[0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(c[i]))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

function luminance(c) {
  const [r, g, b] = [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// Moves `c` towards `to` until it has `min` contrast on `on`. → { rgb, moved: 0–1, ok }
function readable(c, on, min, to) {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const rgb = mix(c, to, t);
    if (contrast(rgb, on) >= min) return { rgb, moved: t, ok: true };
  }
  return { rgb: to.slice(0, 3), moved: 1, ok: false };
}

// Strong colour of medium brightness: red, green and orange get lost on it.
function isLoud(c) {
  const hi = Math.max(c[0], c[1], c[2]);
  const lo = Math.min(c[0], c[1], c[2]);
  const l = luminance(c);
  return hi > 0 && (hi - lo) / hi > 0.45 && l > 0.07 && l < 0.75;
}

// What a coloured tile is mixed into: the surface itself, but the stronger and brighter that is, the
// more dark ink, so eight course colours stay eight colours on a purple or orange page.
function tileBase(c) {
  const hi = Math.max(c[0], c[1], c[2]);
  const strong = hi > 0 && (hi - Math.min(c[0], c[1], c[2])) / hi > 0.45 && luminance(c) < 0.75;
  return mix(c, INK, strong ? Math.min(1, Math.max(0, (luminance(c) - 0.03) / 0.04)) : 0);
}

// ---------------------------------------------------------------- panels

/**
 * A panel is a surface plus the colours that work on it:
 * { rgb, bg, text, sec, ter, well, ring, loud, light, tone(name), keeps(name) } — Colors, except rgb
 * and wellRgb (numbers) and loud / light (booleans; light = dark text goes on it).
 */
function createLook(ui, skin) {
  const color = (rgb) => ui.c(hexOf(rgb));
  const mean = (list) => [0, 1, 2].map((i) => list.reduce((a, c) => a + c[i], 0) / list.length);
  const stops = skin.gradient ? (skin.gradient.colors || []).map(rgba).filter(Boolean) : [];
  const page = stops.length ? mean(stops.map((c) => over(c, BLACK))) : over(rgba(skin.bg) || [28, 28, 30, 1], BLACK);
  const cardRaw = over(rgba(skin.card) || [255, 255, 255, 0.09], page);
  const skinText = over(rgba(skin.text) || [255, 255, 255, 1], cardRaw);
  const lightText = luminance(skinText) >= luminance(cardRaw);
  const best = contrast(lightText ? WHITE : BLACK, cardRaw);
  // On a gradient, text has to be readable where the page is closest to its own colour.
  const hardest = stops.map((c) => over(c, BLACK)).sort((a, b) => contrast(skinText, a) - contrast(skinText, b))[0] || page;
  // The night view turns its own text down: then nothing here may shine brighter than that text.
  const dim = best > 8 && contrast(skinText, cardRaw) < best * 0.5;
  // Text that is too weak on its own card: shade the card, not the text.
  const cardRgb = contrast(skinText, cardRaw) >= TEXT_MIN ? cardRaw : shade(cardRaw, skinText, lightText ? BLACK : WHITE);

  function shade(rgb, text, to) {
    for (let t = 0; t <= 0.7; t += 0.03) if (contrast(text, mix(rgb, to, t)) >= TEXT_MIN) return mix(rgb, to, t);
    return mix(rgb, to, 0.7);
  }

  // opts.own: the skin's own surface, so its own text colours are used where they can be read.
  function panel(rgb, opts = {}) {
    const text = opts.own || dim ? skinText : contrast(WHITE, rgb) >= 3.4 || contrast(WHITE, rgb) >= contrast(BLACK, rgb) ? WHITE : [17, 17, 17];
    const light = luminance(text) < luminance(rgb);
    const to = light ? BLACK : WHITE;
    const loud = isLoud(rgb);
    const most = contrast(text, rgb);
    const fade = (c, alpha, min) => color(readable(c ? over(c, rgb) : mix(rgb, text, alpha), rgb, Math.min(min, most), text).rgb);
    const fits = {};
    const fit = (name, min = TEXT_MIN) => {
      const k = `${name}|${min}`;
      if (fits[k]) return fits[k];
      const f = readable(rgba(TONES[name] || name) || text, rgb, Math.min(min, dim ? most : 99), to);
      if (dim) for (let t = 0; t < 1 && contrast(f.rgb, rgb) > most; t += 0.05) f.rgb = mix(f.rgb, rgb, 0.08);
      fits[k] = f;
      return f;
    };
    return {
      rgb, loud, light,
      bg: opts.bg || color(rgb),
      text: color(text),
      sec: fade(opts.own ? rgba(skin.sec) : null, 0.66, TEXT_MIN),
      ter: fade(opts.own ? rgba(skin.ter) : null, 0.45, 3),
      ring: fade(null, 0.5, 3),
      // Empty tracks and cells: a little lighter on dark surfaces, a little darker on the others.
      well: ui.c(light || loud ? '#000000' : '#FFFFFF', loud && !light ? 0.22 : 0.09),
      wellRgb: mix(rgb, light || loud ? BLACK : WHITE, loud && !light ? 0.22 : 0.09),
      // A meaningful colour as text or icon; the plain text colour when the hue would be gone.
      tone: (name, min) => { const f = fit(name, min); return color(f.moved <= 0.4 ? f.rgb : text); },
      keeps: (name, min) => fit(name, min).moved <= 0.4,
    };
  }

  const L = {
    ui, skin, mix, hexOf,
    dimmed: dim,
    r: Number.isFinite(skin.r) ? skin.r : 15,
    page: { ...panel(hardest, { own: true }), rgb: page, loud: isLoud(page) },
    card: { ...panel(cardRgb === cardRaw && skin.card ? over(rgba(skin.card), hardest) : cardRgb, { own: true }), rgb: cardRgb, loud: isLoud(cardRgb), bg: cardRgb === cardRaw && skin.card ? skin.card : color(cardRgb) },
    accent: hexOf(rgba(skin.accent) || rgba(TONES.blue)),
  };
  // Coloured tile: `hue` mixed into the surface (see tileBase).
  L.tile = (hue, k, on = L.card) => panel(mix(tileBase(on.rgb), rgba(TONES[hue] || hue), dim ? k * 0.5 : k));
  // A quiet cell with nothing in it.
  L.dim = (on = L.card) => panel(mix(tileBase(on.rgb), on.light && !on.loud ? BLACK : WHITE, 0.035));
  const chips = {};
  const chipOn = (p) => { const k = hexOf(p.rgb); chips[k] = chips[k] || panel(mix(p.rgb, [10, 10, 12], 0.82)); return chips[k]; };

  // A rounded box in the panel's colour. o: like ui.box; edge: draw the skin's border here too.
  L.box = (parent, p, o = {}) => ui.box(parent, { v: true, r: L.r, bg: p.bg, ...(skin.border && (p === L.card || o.edge) ? { border: skin.border, bw: skin.bw || 1 } : {}), ...o });
  // Text whose colour means something. Where that colour can't be read, it sits on a dark chip.
  L.say = (parent, str, size, p, tone, o = {}) => {
    if (!tone || p.keeps(tone)) return ui.text(parent, str, size, tone ? p.tone(tone) : o.color || p.text, o);
    const c = chipOn(p);
    const s = ui.row(parent, { pad: [1, 5, 1, 5], r: size * 0.5, bg: c.bg });
    return ui.text(s, str, size, c.tone(tone), o);
  };
  return L;
}

const hueOf = (course, courses) => {
  const i = Math.max(0, ((courses && courses.courses) || []).findIndex((c) => c.id === (course && course.id)));
  return HUES[i % HUES.length];
};

module.exports = { TONES, HUES, createLook, hueOf, rgba, mix, over, hexOf, luminance, contrast, readable, isLoud };
}, {}],

"src/widget/pages/parts.js": [function (module, exports, require) {
'use strict';
// Shared pieces of the pages.
//
//   SIZE, BODY, WIDTH        points on the user's phone; BODY = height for cards and the gaps around them
//   header(ui, env, L, w, { icon, title, sub, right? })   the title row; right defaults to the
//                            temperature, or 復原 for a few minutes after ticking something off
//   message(ui, L, parent, { icon, title, text, tone?, url? })   a calm card for "nothing here" or
//                            "couldn't load"; it fills the height that is left
//   countdown(ui, env, parent, date, size, color)   a live timer in the pages' number font
//
// A page is header, SIZE.gap, cards with SIZE.gap (or ui.fill) between them, and one more gap at the
// end: pages.js adds the button bar. Text in a column isn't squeezed by the preview as it is on the
// phone, so give narrow columns a size from draw.js fitSize().

// Points on the user's phone (352 × 351). Other iPhones differ by a few points, which the flexible
// spacers take up; text is measured against the narrowest one.
const SIZE = { h: 351, pad: 12, side: 14, bar: 28, header: 20, gap: 8 };
// What is left for cards and the gaps around them.
const BODY = SIZE.h - 2 * SIZE.pad - SIZE.bar - SIZE.header;
const WIDTH = 324;

// o: { icon, title, sub, right: { icon, text, muted } | undefined → the temperature }
function header(ui, env, L, w, o) {
  const f = env.ctx.focus;
  const p = L.page;
  const row = ui.row(w, { h: SIZE.header });
  ui.icon(row, o.icon, 16, p.tone(L.accent, 3));
  ui.space(row, 6);
  ui.text(row, o.title, 16, p.text, { weight: 'bold', scale: 0.8 });
  if (o.sub) {
    ui.space(row, 7);
    ui.text(row, o.sub, 12, p.sec, { weight: 'medium', scale: 0.7 });
  }
  ui.fill(row);
  // Right after a circle was tapped, the corner offers to take it back.
  if (env.state && env.state.lastDone && (env.tab === 'agenda' || env.tab === 'class')) {
    const undo = ui.row(row, { h: SIZE.header, r: SIZE.header / 2, gap: 3, bg: L.card.bg, pad: [0, 8, 0, 8] });
    ui.icon(undo, 'arrow.uturn.backward', 11, L.card.tone(L.accent, 3));
    ui.text(undo, '復原', 12, L.card.text, { weight: 'semibold' });
    ui.tap(undo, { id: 'undo' }, '復原', env.link('agenda'));
    return row;
  }
  const r = o.right || (f.temp ? { icon: f.tempIcon, text: f.temp } : null);
  if (!r) return row;
  const side = ui.row(row, { h: SIZE.header, gap: 4 });
  if (r.icon) ui.icon(side, r.icon, 14, p.sec);
  ui.text(side, r.text, r.muted ? 11 : 13.5, r.muted ? p.ter : p.text, r.muted ? {} : { weight: 'semibold' });
  ui.tap(side, { url: env.link('weather') }, '天氣');
  return row;
}

// A live countdown in the pages' number font.
const countdown = (ui, env, parent, at, size, color, o = {}) => ui.timer(parent, at, env.now, size, color, { design: 'Rounded', weight: 'medium', ...o });

// A calm card for "nothing here" or "couldn't load": icon, one line, one explanation. Fills the height.
function message(ui, L, parent, o) {
  const c = L.box(parent, L.card, { pad: [10, 16, 10, 16] });
  ui.fill(c);
  ui.centered(c, (r) => ui.icon(r, o.icon, 34, o.tone ? L.card.tone(o.tone, 3) : L.card.tone(L.accent, 3)));
  ui.space(c, 10);
  ui.centered(c, (r) => ui.text(r, o.title, 17, L.card.text, { weight: 'semibold', scale: 0.7 }));
  if (o.text) {
    ui.space(c, 4);
    ui.centered(c, (r) => ui.text(r, o.text, 12.5, L.card.sec, { lines: 2, scale: 0.7 }));
  }
  ui.fill(c);
  if (o.url) ui.tap(c, { url: o.url }, o.title);
  return c;
}

module.exports = { SIZE, BODY, WIDTH, header, message, countdown };
}, {}],

"src/widget/pages/stocks-model.js": [function (module, exports, require) {
'use strict';
// What the 台股 page shows, worked out from the context. Information only: prices, changes and dates,
// never advice, signals or scores. Pure; drawing is in stocks.js.

const T = require('../../lib/time');
const K = require('../stocks');

const OPEN = 9 * 60;
const CLOSE = 13 * 60 + 30;
const LINE_DAYS = 14;
const LINE_MIN = 3; // fewer closes than this don't make a line

const isKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k);
const direction = (pct) => ({ up: 'up', down: 'down' }[K.trendColor(pct)] || 'flat');

// Closes of the last trading days from the phone's own history, oldest first, ending with the price
// on the tile; [] when that is too little for a line. history: see updateHistory() in stocks.js.
function sparkPoints(history, quote, days = LINE_DAYS) {
  if (!quote || !Number.isFinite(quote.price)) return [];
  const last = quote.dateKey || '9999';
  const by = {};
  for (const [key, day] of Object.entries(history || {})) {
    const q = day && day[quote.code];
    if (isKey(key) && key <= last && q && Number.isFinite(q.close) && q.close > 0) by[key] = q.close;
  }
  if (quote.dateKey) by[quote.dateKey] = quote.price;
  const keys = Object.keys(by).sort().slice(-days);
  return keys.length < LINE_MIN ? [] : keys.map((k) => by[k]);
}

// Where the price stands between the day's low and high (0–1), or null.
function dayRange(q) {
  if (!q || ![q.low, q.high, q.price].every((n) => Number.isFinite(n) && n > 0) || q.high < q.low) return null;
  return { low: q.low, high: q.high, at: q.high === q.low ? 0.5 : Math.min(1, Math.max(0, (q.price - q.low) / (q.high - q.low))) };
}

// The n biggest gains and losses of the watchlist; the index and unchanged stocks don't count.
function movers(quotes, indexCode, n = 3) {
  const rows = Object.values(quotes || {})
    .filter((q) => q && q.code !== indexCode && direction(q.changePct) !== 'flat')
    .map((q) => ({ code: q.code, name: q.name, pct: q.changePct, limit: q.limit || null }));
  const side = (dir, sign) => rows.filter((r) => direction(r.pct) === dir).sort((a, b) => sign * (b.pct - a.pct)).slice(0, n);
  return { up: side('up', 1), down: side('down', -1) };
}

// One tile per theme: average change, how deep to colour it (3 % and more = deepest), and the stock
// that went furthest in the theme's direction.
function themeTiles(themes) {
  return (themes || []).slice(0, 5).map((t) => {
    const lead = t.avg != null && t.avg < 0 && t.bottom ? t.bottom : t.top;
    return {
      name: String(t.name || '').replace('高壓', ''), pct: t.avg, dir: direction(t.avg),
      depth: t.avg == null ? 0 : Math.min(1, Math.abs(t.avg) / 3),
      lead: lead ? { name: lead.name, limit: K.limitText(lead.limit) } : null,
    };
  });
}

// Before 09:00 the exchange already answers with today's date but without a single trade. Yesterday's
// closes from the history say more than a page of 0.00 %. → { key, quotes }, or null when not needed.
function lastCloses(stocks, today, minutes) {
  if (minutes >= OPEN || stocks.status.dateKey !== today) return null;
  const key = Object.keys(stocks.history || {}).filter((k) => isKey(k) && k < today && Object.keys(stocks.history[k] || {}).length).sort().pop();
  if (!key) return null;
  const quotes = {};
  for (const q of Object.values(stocks.quotes)) {
    const h = stocks.history[key][q.code];
    if (!h || !Number.isFinite(h.close)) continue;
    const change = h.prev ? h.close - h.prev : null;
    quotes[q.code] = { ...q, price: h.close, prev: h.prev, change, changePct: change == null ? null : (change / h.prev) * 100, limit: null, high: null, low: null, dateKey: key };
  }
  return Object.keys(quotes).length ? { key, quotes } : null;
}

// "盤中 10:35", "今日收盤", "收盤 12/22（二）" — and what is odd about the numbers, if anything.
function statusText(ctx, before) {
  const { status, fetchedAt, stale, error } = ctx.stocks;
  const key = status.dateKey;
  if (!key) return '';
  if (before) return `收盤 ${T.mdw(before.key)}・09:00 開盤`;
  const min = ctx.p.minutes;
  if (key === ctx.today && min < OPEN) return '還沒開盤';
  // Fetched during trading and never again: that isn't a closing price.
  const got = fetchedAt ? T.parts(fetchedAt) : null;
  if (got && got.dateKey === key && got.minutes < CLOSE && (stale || !status.open)) return `${key === ctx.today ? '' : `${T.md(key)} `}${T.hm(fetchedAt)} 的報價，${error ? '抓不到新的' : '還沒更新'}`;
  if (key === ctx.today) return status.label;
  if (holidayOn(ctx, ctx.today)) return `今天休市・${status.label}`;
  const weekday = T.weekdayOf(ctx.today);
  return error && weekday > 0 && weekday < 6 && min >= OPEN ? `${status.label}・抓不到今天的` : status.label;
}

const eventsOf = (ctx) => (ctx.market && ctx.market.events) || [];
const holidayOn = (ctx, key) => eventsOf(ctx).find((e) => e.kind === 'holiday' && e.key <= key && key <= (e.endKey || e.key));

const dayText = (key, today) => ['今天', '明天', '後天'][T.diffDays(today, key)] || T.md(key);

// The next two dates: ex-dividend days, closures and revenue deadlines, then US macro events.
function marketDates(ctx, n = 2) {
  const list = eventsOf(ctx).slice(0, n).map((e) => ({ key: e.key, title: e.title, short: e.short || e.title, note: e.note || null, kind: e.kind }));
  const m = ctx.macro && ctx.macro.next;
  if (m && list.length < n) list.push({ key: T.dateKey(m.time), title: m.title, short: m.title, note: T.hm(m.time), kind: 'macro' });
  return list.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map((e) => ({ ...e, day: dayText(e.key, ctx.today), days: Math.max(0, T.diffDays(ctx.today, e.key)) }));
}

/** → { ok, waiting, status, day: '今天' or '12/22 ', tiles, themes, movers, dates } */
function stocksModel(ctx) {
  const s = ctx.stocks;
  const list = ctx.cfg.watchlist || {};
  const index = (list.index && list.index.code) || null;
  const before = s.ok ? lastCloses(s, ctx.today, ctx.p.minutes) : null;
  const quotes = before ? before.quotes : s.quotes;
  const key = before ? before.key : s.status.dateKey;
  // Today's date but no trade yet, and no history to fall back on: there are no changes to show.
  const waiting = s.ok && !before && key === ctx.today && ctx.p.minutes < OPEN;
  const tiles = [(list.pinned || [])[0], list.index].filter((x) => x && x.code).map((x) => {
    const q = quotes[x.code] || null;
    return { code: x.code, name: x.name, index: x.code === index, quote: q, dir: direction(q && q.changePct), points: q ? sparkPoints(s.history, q) : [], range: dayRange(q) };
  });
  return {
    ok: s.ok,
    waiting,
    status: s.ok ? statusText(ctx, before) : '',
    day: !key || key === ctx.today ? '今天' : `${T.md(key)} `,
    tiles,
    themes: themeTiles(before ? (list.themes || []).map((t) => K.themeSummary(t, quotes)) : s.themes),
    movers: movers(quotes, index),
    dates: marketDates(ctx),
  };
}

module.exports = { sparkPoints, dayRange, movers, themeTiles, lastCloses, statusText, marketDates, stocksModel, LINE_MIN };
}, {"../../lib/time":"src/lib/time.js","../stocks":"src/widget/stocks.js"}],

"src/widget/pages/stocks.js": [function (module, exports, require) {
'use strict';
// 台股: 台積電 and the index with a line of the last closes, the themes coloured by how far they moved,
// the biggest gains and losses of the watchlist, and the next dates. Taiwan's colours: red is up,
// green is down, and ▲▼ say the same without colour. What to show: stocks-model.js.

const K = require('../stocks');
const { fitSize } = require('../draw');
const { stocksModel } = require('./stocks-model');
const { INK, numberPanel, image, priceLine } = require('./charts');
const { SIZE, header, message } = require('./parts');

// Heights in points. Fixed cards are filled to the last point, the movers take what is left.
const TILE_H = 78;
const THEME_H = 49;
const DATE_H = 28;
const ROW_H = 17;
const SIDE = 11;
const LINE = { w: 146, h: 28 }; // as wide as a tile on the narrowest iPhone; the dot lines up with the text
const HUE = { up: 'red', down: 'green', flat: 'gray' };

const tone = (p, dir, min) => (dir === 'flat' ? p.sec : p.tone(dir === 'up' ? 'red' : p.light ? '#248A3D' : 'green', min));

// Low, high and where the price is: stands in for the line until there are enough days for one.
function drawRange(ui, parent, r, color, p, show) {
  const bar = ui.row(parent, { h: 9 });
  const end = (width, bg) => (width == null ? ui.fill(ui.row(bar, { h: 3, r: 1.5, bg })) : width >= 1 && ui.block(bar, width, 3, bg, 1.5));
  const room = LINE.w - 2 * SIDE - 9;
  end(r.at > 0.5 ? null : r.at * room, p.well);
  ui.block(bar, 9, 9, color, 4.5);
  end(r.at > 0.5 ? (1 - r.at) * room : null, p.well);
  ui.space(parent, 1);
  const l = ui.row(parent, { h: 13 });
  ui.text(l, `低 ${show(r.low)}`, 10.5, p.sec, { design: 'Rounded', scale: 0.8 });
  ui.fill(l);
  ui.text(l, `高 ${show(r.high)}`, 10.5, p.sec, { design: 'Rounded', scale: 0.8 });
}

function drawTile(ui, env, L, parent, t, p, waiting) {
  const c = L.box(parent, p, { pad: [9, 0, 0, 0], h: TILE_H, edge: true });
  ui.tap(c, { url: env.link('stocks') }, t.name);
  const inner = (h) => ui.row(c, { h, pad: [0, SIDE, 0, SIDE] });
  const q = t.quote;
  const color = tone(p, t.dir);
  const show = (n) => K.formatPrice(t.index && n != null ? Math.round(n) : n);
  const a = inner(14);
  ui.text(a, t.name, 12, p.sec, { weight: 'medium', scale: 0.8 });
  ui.space(a, 4);
  ui.fill(a);
  ui.text(a, !q ? '抓不到' : waiting ? '昨收' : K.formatPct(q.changePct), 12, q && !waiting ? color : p.sec, { weight: 'semibold', design: 'Rounded' });
  const b = inner(27);
  ui.text(b, q ? show(q.price) : '—', 22, p.text, { weight: 'semibold', design: 'Rounded', scale: 0.8 });
  ui.space(b, 6);
  if (q && t.dir !== 'flat') ui.text(b, `${t.dir === 'up' ? '▲' : '▼'}${show(Math.abs(q.change))}`, 11.5, color, { weight: 'medium', design: 'Rounded', scale: 0.8 });
  ui.fill(b);
  if (t.points.length) { // 28 pt are left
    const r = ui.row(c, { h: LINE.h });
    ui.fill(r);
    image(ui, r, priceLine(ui, t.points, LINE.w, LINE.h, tone(p, t.dir, 3), SIDE), LINE.w, LINE.h);
  } else if (t.range) {
    drawRange(ui, ui.col(c, { h: 23, pad: [0, SIDE, 0, SIDE] }), t.range, tone(p, t.dir, 3), p, show);
    ui.space(c, 5);
  } else {
    const r = inner(20);
    if (q) ui.text(r, waiting ? '09:00 開盤後更新' : q.prev ? `昨收 ${show(q.prev)}` : '', 11, p.sec, { design: 'Rounded' });
    ui.fill(r);
    ui.fill(c);
  }
}

function drawTheme(ui, env, L, parent, t) {
  const p = L.tile(HUE[t.dir], t.dir === 'flat' ? 0.16 : 0.16 + 0.46 * t.depth, L.page.light ? L.page : INK);
  const c = ui.col(parent, { h: THEME_H, r: Math.min(L.r, 11), bg: p.bg });
  ui.tap(c, { url: env.link('stocks') }, t.name);
  const lead = t.lead ? `${t.lead.name}${t.lead.limit ? ` ${t.lead.limit}` : ''}` : '沒有報價';
  ui.space(c, 4.5);
  ui.centered(c, (r) => ui.text(r, t.name, fitSize(t.name, 54, 10.5, 8, 'medium'), p.text, { weight: 'medium' }));
  ui.centered(c, (r) => ui.text(r, t.pct == null ? '—' : K.formatPct(t.pct, 1), 13, p.text, { weight: 'bold', design: 'Rounded' }));
  ui.centered(c, (r) => ui.text(r, lead, fitSize(lead, 54, 9.5, 8), p.sec, {}));
  ui.fill(c);
}

function drawMovers(ui, env, L, parent, title, rows, dir, p, none) {
  const c = L.box(parent, p, { pad: [0, SIDE, 0, SIDE], edge: true });
  ui.tap(c, { url: env.link('stocks') }, title);
  ui.fill(c);
  const a = ui.row(c, { h: 14 });
  ui.text(a, title, 11.5, p.sec, { weight: 'medium' });
  ui.fill(a);
  ui.space(c, 3);
  for (let i = 0; i < 3; i++) {
    const r = ui.row(c, { h: ROW_H });
    const x = rows[i];
    if (!x) {
      if (!i) ui.text(r, none, 12, p.sec);
      ui.fill(r);
      continue;
    }
    ui.text(r, x.name, 13, p.text, { scale: 0.8 });
    ui.space(r, 4);
    ui.fill(r);
    if (x.limit) {
      const q = L.tile(HUE[dir], 0.6, INK);
      const chip = ui.row(r, { pad: [1, 4, 1, 4], r: 4, bg: q.bg });
      ui.text(chip, K.limitText(x.limit), 9.5, q.text, { weight: 'semibold' });
      ui.space(r, 4);
    }
    ui.text(r, K.formatPct(x.pct, 1), 13, tone(p, dir), { weight: 'semibold', design: 'Rounded' });
  }
  ui.fill(c);
}

function drawDates(ui, env, L, w, list, p) {
  const line = ui.row(w, { gap: SIZE.gap });
  const alone = list.length === 1;
  for (const e of list.length ? list : [null]) {
    const c = L.box(line, p, { v: false, pad: [0, SIDE, 0, SIDE], h: DATE_H, edge: true });
    ui.tap(c, { url: env.link('stocks') }, e ? e.title : '台股日程');
    if (!e) ui.text(c, '這兩週沒有休市或除權息', 12, p.sec);
    else {
      ui.text(c, e.day, 12.5, e.days <= 1 ? p.tone('orange') : p.sec, { weight: 'semibold', design: 'Rounded' });
      ui.space(c, 6);
      ui.text(c, alone ? e.title : e.short, 12.5, p.text, { scale: 0.7 });
      if (alone && e.note && (e.kind === 'ex' || e.kind === 'macro')) { ui.space(c, 6); ui.text(c, e.note, 12, p.sec, { scale: 0.8 }); }
    }
    ui.fill(c);
    if (e && alone && e.days > 2) ui.text(c, `${e.days} 天後`, 12, p.sec);
  }
}

function render(ui, env, L, w) {
  const m = stocksModel(env.ctx);
  const p = numberPanel(L);
  header(ui, env, L, w, { icon: 'chart.bar.fill', title: '台股', sub: m.status });
  ui.space(w, SIZE.gap);
  if (m.ok) {
    const top = ui.row(w, { gap: SIZE.gap });
    for (const t of m.tiles) drawTile(ui, env, L, top, t, p, m.waiting);
    ui.space(w, SIZE.gap);
    if (m.themes.length) {
      const heat = ui.row(w, { gap: 5 });
      for (const t of m.themes) drawTheme(ui, env, L, heat, t);
      ui.space(w, SIZE.gap);
    }
    const r = ui.row(w, { gap: SIZE.gap });
    drawMovers(ui, env, L, r, `${m.day}漲最多`, m.movers.up, 'up', p, m.waiting ? '開盤後才有漲跌' : '沒有上漲的股票');
    drawMovers(ui, env, L, r, `${m.day}跌最多`, m.movers.down, 'down', p, m.waiting ? '開盤後才有漲跌' : '沒有下跌的股票');
  } else message(ui, L, w, { icon: 'chart.bar.fill', title: '抓不到股價', text: '連上網路後，按下面的重新整理', url: env.link('stocks') });
  ui.space(w, SIZE.gap);
  drawDates(ui, env, L, w, m.dates, p);
  ui.space(w, SIZE.gap);
}

module.exports = { render };
}, {"../stocks":"src/widget/stocks.js","../draw":"src/widget/draw.js","./stocks-model":"src/widget/pages/stocks-model.js","./charts":"src/widget/pages/charts.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/pages/timetable-model.js": [function (module, exports, require) {
'use strict';
// What the 課表 page shows, worked out from the context. Pure; drawing is in timetable.js.
// A block is a class (see schedule.js) with startAt / endAt, and `exam` when an exam takes its place.

const T = require('../../lib/time');
const S = require('../schedule');
const { dayInfo, termProgress } = require('../semester');
const { describe, baseName } = require('../focus');
const { heroItem } = require('./agenda-model');

const HOUR = 3600000;
const AXIS = { from: 8, to: 18, w: 270 }; // hours, and points: fits the narrowest iPhone
const NAMES = ['一', '二', '三', '四', '五'];

const withTimes = (b, key) => ({ ...b, dateKey: key, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin) });

// "工EC 3009" → "EC 3009"
const roomShort = (room) => String(room || '').replace(/^[\u4E00-\u9FFF](?=[A-Z])/, '').trim();
const shortOf = (c) => c.short || baseName(c.name);
const nameOf = (c, max) => (baseName(c.name).length <= max ? baseName(c.name) : shortOf(c));

// ---------------------------------------------------------------- exams

// Exams with a fixed date on that day: { type, name, course, place, start, end, allDay }.
function examsOn(ctx, key) {
  return ctx.countdown.items
    .filter((e) => e.kind === 'exam' && !e.uncertain && e.startKey <= key && e.lastKey >= key)
    .map((e) => {
      const d = describe(e, ctx.courses);
      return { type: (d.type || '考試').replace(/（.*）$/, ''), name: d.name, course: d.course, place: d.place, start: e.start, end: e.end, allDay: e.allDay };
    });
}

// The exam held in a class's slot. An exam of another subject keeps its own name; one that is only
// called "期末考" is taken to be this class's.
function examIn(b, exams) {
  for (const x of exams) {
    const own = x.course ? x.course.id === b.course.id : !x.name || x.name === x.type;
    if (x.allDay ? own && !!x.course : x.start < b.endAt && x.end > b.startAt) {
      return { ...x, own, start: x.allDay ? b.startAt : x.start, end: x.allDay ? b.endAt : x.end };
    }
  }
  return null;
}

// ---------------------------------------------------------------- the day

// Classes of a day plus exams outside class hours, by time.
function dayBlocks(ctx, key, classes) {
  const exams = examsOn(ctx, key);
  const blocks = classes.map((b) => ({ ...b, exam: examIn(b, exams) }));
  for (const x of exams) {
    if (x.allDay || T.dateKey(x.start) !== key || blocks.some((b) => x.start < b.endAt && x.end > b.startAt)) continue;
    const startMin = T.parts(x.start).minutes;
    const endMin = Math.min(24 * 60, Math.max(startMin + 30, startMin + Math.round((x.end - x.start) / 60000)));
    blocks.push(withTimes({ course: x.course || { id: '', name: x.name, short: x.name, room: '' }, startMin, endMin, exam: { ...x, own: !!x.course } }, key));
  }
  return blocks.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
}

/** The day on the timeline: today until everything is over, then the next day with classes. */
function timelineDay(ctx) {
  const { today, status, now } = ctx;
  const own = status.blocks.length ? dayBlocks(ctx, today, status.blocks) : [];
  const isToday = own.some((b) => b.endAt > now);
  const key = isToday ? today : status.next && status.next.dateKey;
  if (!key) return null;
  const blocks = isToday ? own : dayBlocks(ctx, key, S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {}).map((b) => withTimes(b, key)));
  if (!blocks.length) return null;
  const rel = T.relDayLabel(today, key);
  const extra = /週/.test(rel) ? T.md(key) : /^\d/.test(rel) ? '' : `週${T.weekdayName(key)}`;
  const last = blocks.reduce((a, b) => Math.max(a, b.endMin), 0);
  return {
    key, blocks, today: isToday, title: `${rel}的課${extra ? `・${extra}` : ''}`,
    note: isToday ? `到 ${T.minutesToHm(last)}` : status.blocks.length ? '今天上完了' : ctx.todayInfo.holiday ? '今天放假' : `到 ${T.minutesToHm(last)}`,
  };
}

// Overlapping classes go on separate lanes, so both stay visible.
function lanesOf(blocks) {
  const lanes = [];
  for (const b of [...blocks].sort((a, c) => a.startMin - c.startMin || a.endMin - c.endMin)) {
    const lane = lanes.find((l) => l[l.length - 1].endMin <= b.startMin);
    if (lane) lane.push(b);
    else lanes.push([b]);
  }
  return lanes;
}

// The hours shown: 08–18, more if something starts earlier or ends later. x(minutes) → points.
function axisOf(blocks) {
  const from = Math.min(AXIS.from, ...blocks.map((b) => Math.floor(b.startMin / 60)));
  const to = Math.max(AXIS.to, ...blocks.map((b) => Math.ceil(b.endMin / 60)));
  const perMin = AXIS.w / ((to - from) * 60);
  return { from, to, w: AXIS.w, x: (min) => Math.round((min - from * 60) * perMin * 2) / 2 };
}

/** One lane from left to right: { x, w } for a gap, { x, w, block } for a class. */
function piecesOf(lane, axis) {
  const out = [];
  let x = 0;
  for (const block of lane) {
    const a = axis.x(block.startMin);
    const z = axis.x(block.endMin);
    if (a > x) out.push({ x, w: a - x });
    out.push({ x: a, w: z - a, block });
    x = z;
  }
  return out;
}

/** The line under the timeline: what is on or comes next. `at` is set when a countdown makes sense. */
function nextLine(ctx, day) {
  const b = day.blocks.find((x) => x.endAt > ctx.now);
  if (!b) return null;
  const e = b.exam;
  const start = e ? e.start : b.startAt;
  const on = start <= ctx.now;
  const at = on ? (e ? e.end : b.endAt) : start;
  const place = e ? e.place || (e.own ? b.course.room : '') : b.course.room;
  return {
    name: !e ? nameOf(b.course, 9) : e.own ? `${nameOf(b.course, 7)} ${e.type}` : e.name, course: b.course, place: place || '', changed: !!b.course.roomChanged && !e, exam: !!e, on,
    at: at > ctx.now && at - ctx.now < 36 * HOUR ? at : null, time: T.hm(at), verb: on ? (e ? '後考完' : '後下課') : e ? '後開始' : '後上課',
  };
}

// ---------------------------------------------------------------- the week

const PARTS = ['上午', '下午', '晚上'];
const partOf = (b) => (b.startMin < 12 * 60 ? 0 : b.startMin < 18 * 60 ? 1 : 2);

// Why there is no class on a weekday: { label, name }.
function offOf(info) {
  if (info.classDay) return null;
  if (info.holiday) return { label: '放假', name: info.holiday.replace(/(?:補假|放假)$/, '') };
  return { label: info.winterBreak ? info.breakName : info.beforeStart ? '還沒開學' : '', name: '' };
}

/**
 * Monday to Friday of the week around `key`: { monday, examWeek, rows, days }. A row is a part of the day with
 * its label (the start time when all its classes share it); day.cells holds the blocks per row.
 */
function weekModel(ctx, key) {
  const sem = ctx.cfg.semester || {};
  const monday = T.weekStart(key);
  const table = [1, 2, 3, 4, 5].map((wd) => S.blocksForWeekday(ctx.courses, wd));
  const rows = [0, 1, 2].map((part) => {
    const perDay = table.map((bs) => bs.filter((b) => partOf(b) === part));
    const starts = [...new Set(perDay.flat().map((b) => b.start))];
    return { part, label: starts.length === 1 ? starts[0] : PARTS[part], most: Math.max(...perDay.map((l) => l.length)) };
  }).filter((r) => r.most > 0);
  const infos = table.map((bs, i) => dayInfo(T.addDays(monday, i), sem));
  const days = table.map((bs, i) => {
    const info = infos[i];
    const k = info.dateKey;
    const off = offOf(info);
    const exams = examsOn(ctx, k);
    const blocks = off ? [] : bs.map((b) => withTimes(b, k)).map((b) => { const x = examIn(b, exams); return { ...b, exam: x && x.own ? x : null }; });
    return {
      key: k, name: NAMES[i], md: T.md(k), today: k === ctx.today, past: k < ctx.today, off, cells: rows.map((r) => blocks.filter((b) => partOf(b) === r.part)),
      mark: exams.length ? 'exam' : info.exam && !off ? 'week' : null, // a real exam that day, or just exam week
    };
  });
  return { monday, days, rows, examWeek: infos.map((x) => x.exam && x.exam.label).find(Boolean) || null };
}

// Rows with more classes in one half-day get more of the height.
function rowHeights(rows, total, gap) {
  const free = total - gap * (rows.length - 1);
  const weight = rows.map((r) => 2 + Math.min(3, r.most));
  const sum = weight.reduce((a, b) => a + b, 0);
  return weight.map((n) => Math.floor((free * n) / sum));
}

// ---------------------------------------------------------------- term and winter break

/** Term progress; before the term starts: { week: 0, total, exams, start, text }. */
function termOf(ctx) {
  const sem = ctx.cfg.semester || {};
  if (ctx.term || !ctx.todayInfo.beforeStart) return ctx.term || null;
  const first = termProgress(sem.classesStart, sem);
  const days = T.diffDays(ctx.today, sem.classesStart);
  return first && { ...first, week: 0, start: `${T.mdw(sem.classesStart)}開學`, text: days === 1 ? '明天' : `還有 ${days} 天` };
}

const termSegments = (t) => Array.from({ length: t.total }, (_, i) => ({ week: i + 1, state: i + 1 < t.week ? 'done' : i + 1 === t.week ? 'now' : 'next', exam: t.exams.includes(i + 1) }));

/** Days until the next term, and the weeks of the break as segments like the term's. */
function breakModel(ctx) {
  const sem = ctx.cfg.semester || {};
  if (!ctx.todayInfo.winterBreak || !sem.nextSemesterStart) return null;
  const passed = T.diffDays(sem.winterBreakStart, ctx.today);
  const total = Math.max(1, Math.ceil(T.diffDays(sem.winterBreakStart, sem.nextSemesterStart) / 7));
  return { days: T.diffDays(ctx.today, sem.nextSemesterStart), day: passed + 1, when: T.mdw(sem.nextSemesterStart), term: { week: Math.floor(passed / 7) + 1, total, exams: [] } };
}

/** Key dates that are still ahead (course selection, train tickets…), soonest first, as list items. */
function comingDates(ctx, max = 5) {
  const own = heroItem(ctx.focus.hero, ctx);
  const items = [...(own ? [own] : []), ...ctx.focus.items].filter((i) => i.kind === 'date' && i.id !== 'date:term' && i.id !== 'date:break');
  return items.sort((a, b) => a.at - b.at).slice(0, max);
}

module.exports = { AXIS, roomShort, shortOf, nameOf, examsOn, examIn, dayBlocks, timelineDay, lanesOf, axisOf, piecesOf, nextLine, weekModel, rowHeights, termOf, termSegments, breakModel, comingDates };
}, {"../../lib/time":"src/lib/time.js","../schedule":"src/widget/schedule.js","../semester":"src/widget/semester.js","../focus":"src/widget/focus.js","./agenda-model":"src/widget/pages/agenda-model.js"}],

"src/widget/pages/timetable.js": [function (module, exports, require) {
'use strict';
// 課表: the day as a timeline (today, or the next day with classes), the whole week as a grid, and how
// far the term is. In the winter break: days until the next term and the course selection dates.
// What to show is worked out in timetable-model.js.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize } = require('../draw');
const { hueOf, contrast, rgba } = require('./look');
const M = require('./timetable-model');
const { DIM } = require('./agenda-model');
const { drawRow } = require('./agenda');
const { SIZE, BODY, header, message, countdown } = require('./parts');

const BAR_H = 34;
const GRID_H = 78; // all rows of the week together
const CELL_W = 45; // room for text in a day's column on the user's phone
const NEW_TERM = '選完課把課號給 Claude，這裡就會換成新課表';

// The longest form of a room that fits: "工EC 3009", "EC 3009" or just "3009". → { text, size }
function fitRoom(room, width, size) {
  const short = M.roomShort(room);
  const forms = [String(room || ''), short, (/\d{3,}/.exec(short) || [short])[0]];
  const text = forms.find((t) => estimate(t, size) <= width * 1.12) || forms[2];
  return { text, size: fitSize(text, width, size, 8) };
}

// ---------------------------------------------------------------- timeline

function marker(ui, parent, color) {
  const cv = createCanvas(ui, 9, 6, { scale: 3 });
  cv.fill([['M', 0, 0], ['L', 9, 0], ['L', 4.5, 6], ['Z']], color);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(9, 6);
}

function drawBlock(ui, L, parent, piece, h, now) {
  const b = piece.block;
  const hue = b.exam ? 'red' : piece.hue;
  const past = b.endAt <= now;
  const on = b.startAt <= now && !past;
  const p = L.tile(hue, past ? 0.2 : 0.78);
  const s = ui.col(parent, { w: piece.w, h, r: Math.min(7, h / 2, piece.w / 2), bg: p.bg, pad: [0, piece.w < 34 ? 5 : 8, 0, 0] });
  if (on) {
    // The part that is over is darker; the marker above points at the edge.
    const v = Math.min(0.99, Math.max(0.01, (now - b.startAt) / (b.endAt - b.startAt)));
    const old = L.tile(hue, p.light ? 0.6 : 0.5).bg; // dark text needs the darker part to stay fairly bright
    s.backgroundGradient = ui.gradient([[0, old], [v, old], [v, p.bg], [1, p.bg]], 'h');
  }
  const color = past ? p.sec : p.text;
  const inner = piece.w - (piece.w < 34 ? 6 : 12);
  const name = b.exam && !b.exam.own ? b.exam.name : M.shortOf(b.course);
  // A single period is only wide enough for the first character or two.
  const text = estimate(name, 12) * 0.72 <= inner ? name : [...name].slice(0, Math.max(1, Math.floor(inner / 12))).join('');
  const two = h >= 30 && piece.w >= 40;
  const room = b.exam ? { text: b.exam.type, size: fitSize(b.exam.type, inner, 10, 8) } : fitRoom(b.course.room, inner, 10);
  const size = fitSize(text, inner, Math.min(12, Math.floor(h / 1.25)), 8); // three lanes are only 10 pt high each
  ui.space(s, two ? (h - 27) / 2 : Math.max(0, (h - size * 1.2) / 2));
  ui.text(s, text, size, color, { weight: 'semibold', scale: 0.7 });
  if (two) ui.text(s, room.text, room.size, b.exam || on ? p.text : p.sec, { weight: 'medium', scale: 0.7 });
}

function drawTimeline(ui, env, L, w, day) {
  const { ctx, now } = env;
  const p = L.card;
  const c = L.box(w, p, { pad: [7, 11, 7, 11] });
  ui.tap(c, { url: env.link('class') }, '課表');
  const a = ui.row(c, { h: 14 });
  ui.text(a, day.title, 11.5, p.sec, { weight: 'semibold' });
  ui.fill(a);
  if (day.note) ui.text(a, day.note, 11.5, p.ter);

  const axis = M.axisOf(day.blocks);
  const min = T.parts(now).minutes;
  const showNow = day.today && min >= axis.from * 60 && min <= axis.to * 60;
  const m = ui.row(c, { h: 8, align: 'bottom' });
  if (showNow) {
    ui.space(m, Math.max(0, axis.x(min) - 4.5));
    marker(ui, m, p.tone('red', 3));
  }
  ui.fill(m);
  ui.space(c, 1);
  const lanes = M.lanesOf(day.blocks).slice(0, 3);
  const h = lanes.length > 1 ? (BAR_H - 2 * (lanes.length - 1)) / lanes.length : BAR_H;
  const bar = ui.col(c, { r: 9, bg: p.well, h: BAR_H, gap: lanes.length > 1 ? 2 : 0 });
  for (const lane of lanes) {
    const r = ui.row(bar, { h });
    for (const q of M.piecesOf(lane, axis)) {
      if (q.block) drawBlock(ui, L, r, { ...q, hue: hueOf(q.block.course, ctx.courses) }, h, now);
      else {
        const x = showNow ? axis.x(min) - q.x - 0.75 : -1;
        if (x > 0 && x < q.w - 1.5) { ui.space(r, x); ui.block(r, 1.5, h, p.tone('red', 3)); ui.space(r, q.w - x - 1.5); } else ui.space(r, q.w);
      }
    }
    ui.fill(r);
  }
  ui.space(c, 2);
  const k = ui.row(c, { h: 11 });
  const step = axis.to - axis.from > 12 ? 3 : 2;
  for (let x = axis.from; x <= axis.to; x += step) {
    const last = x + step > axis.to;
    const q = ui.row(k, last ? {} : { w: axis.x((x + step) * 60) - axis.x(x * 60) });
    ui.text(q, T.pad2(x), 9.5, p.ter, { weight: 'medium', design: 'Rounded' });
    if (!last) ui.fill(q);
  }
  ui.fill(k);
  ui.space(c, 2);
  drawNext(ui, env, L, c, M.nextLine(ctx, day), day);
}

function drawNext(ui, env, L, c, n, day) {
  const p = L.card;
  const r = ui.row(c, { h: 20 });
  if (!n) { ui.fill(r); return; }
  const hue = n.exam ? 'red' : hueOf(n.course, env.ctx.courses);
  ui.block(r, 4, 15, p.tone(hue, 2), 2);
  ui.space(r, 7);
  ui.text(r, n.name, 15, p.text, { weight: 'semibold', scale: 0.7 });
  ui.space(r, 6);
  ui.text(r, n.place, 12, p.sec, { scale: 0.7 });
  if (n.changed) { ui.space(r, 5); L.say(r, '教室有改', 11, p, 'orange', { weight: 'semibold' }); }
  ui.space(r, 5);
  ui.fill(r);
  if (n.at) {
    countdown(ui, env, r, n.at, 15, p.tone(n.exam ? 'red' : L.accent), { weight: 'semibold' });
    ui.space(r, 2);
    ui.text(r, n.verb, 12, p.sec);
  } else ui.text(r, `${day.today ? '' : `${T.relDayLabel(env.ctx.today, day.key)} `}${n.time}`, 14, p.tone(L.accent), { weight: 'semibold', design: 'Rounded' });
}

// ---------------------------------------------------------------- week grid

function drawCell(ui, L, parent, list, h, day, ctx) {
  if (!list.length) { ui.fill(ui.row(parent, { h, r: 9, bg: L.dim(L.page).bg })); return; }
  const gap = 2;
  const show = list.length > 3 ? list.slice(0, 2) : list;
  const parts = show.length + (list.length > 3 ? 1 : 0);
  const each = (h - gap * (parts - 1)) / parts;
  const box = parts > 1 ? ui.col(parent, { h, gap }) : parent;
  for (const b of show) {
    const on = b.startAt <= ctx.now && ctx.now < b.endAt;
    const p = L.tile(b.exam ? 'red' : hueOf(b.course, ctx.courses), on ? 0.62 : day.past ? 0.13 : b.exam ? 0.45 : day.today ? 0.38 : 0.22, L.page);
    const text = day.past && !day.today ? p.sec : p.text;
    const q = ui.col(box, { h: each, r: parts > 1 ? 6 : 9, bg: p.bg, pad: [0, 5, 0, 4] });
    const second = b.exam ? b.exam.type : fitRoom(M.roomShort(b.course.room), CELL_W, 9.5).text;
    const two = each >= 30;
    ui.space(q, two ? (each - 27) / 2 : Math.max(0, (each - (each < 15 ? 11 : 13)) / 2));
    const name = M.shortOf(b.course);
    ui.text(q, name, fitSize(name, CELL_W, two ? 11 : each < 15 ? 9 : 10.5, 8), text, { weight: 'semibold', scale: 0.7 });
    if (two) { ui.space(q, 1.5); ui.text(q, second, fitSize(second, CELL_W, 9.5, 8), b.exam ? text : b.course.roomChanged ? p.tone('orange') : p.sec, { weight: 'medium', scale: 0.7 }); }
    ui.fill(ui.row(q)); // stretches the cell to the column
  }
  if (parts > show.length) {
    const p = L.dim(L.page);
    const q = ui.row(box, { h: each, r: 6, bg: p.bg, pad: [0, 5, 0, 4] });
    ui.text(q, `還有 ${list.length - show.length} 堂`, 9, p.sec, { scale: 0.7 });
    ui.fill(q);
  }
}

function drawWeek(ui, env, L, w, week) {
  const { ctx } = env;
  const p = L.page;
  const heights = M.rowHeights(week.rows, GRID_H, 4);
  const r = ui.row(w, { gap: 4, align: 'top' });
  ui.tap(r, { url: env.link('class') }, '課表');
  const lab = ui.col(r, { w: 30, gap: 4 });
  ui.space(lab, 16);
  week.rows.forEach((row, i) => {
    const q = ui.col(lab, { h: heights[i] });
    ui.space(q, 6);
    ui.text(q, row.label, 9.5, p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  for (const d of week.days) {
    const c = ui.col(r, { gap: 4 });
    const on = d.today;
    const t = on ? L.tile(L.accent, 1, L.page) : p;
    const hd = ui.row(c, { h: 16, r: 8, ...(on ? { bg: t.bg } : {}) });
    ui.fill(hd);
    ui.text(hd, d.name, 11.5, t.text, { weight: on ? 'bold' : 'semibold' });
    ui.space(hd, 3);
    ui.text(hd, d.md, 9.5, on ? t.text : p.sec, { design: 'Rounded', weight: 'medium' });
    // A red dot for a day with an exam, orange for the rest of an exam week.
    if (d.mark) { ui.space(hd, 3); ui.block(hd, 4, 4, on ? t.text : p.tone(d.mark === 'exam' ? 'red' : 'orange', 3), 2); }
    ui.fill(hd);
    if (d.off) {
      const q = L.dim(L.page);
      const s = ui.col(c, { h: heights.reduce((a, b) => a + b, 0) + 4 * (heights.length - 1), r: 9, bg: q.bg, pad: [0, 3, 0, 3] });
      ui.fill(s);
      ui.centered(s, (x) => ui.text(x, d.off.label, 12, q.sec, { weight: 'semibold' }));
      if (d.off.name) { ui.space(s, 2); ui.centered(s, (x) => ui.text(x, d.off.name, 9.5, q.ter, { scale: 0.6 })); }
      ui.fill(s);
    } else d.cells.forEach((list, i) => drawCell(ui, L, c, list, heights[i], d, ctx));
  }
}

// ---------------------------------------------------------------- term

function segments(ui, L, parent, list, p, h = 8) {
  const r = ui.row(parent, { gap: 3, h });
  // Some skins have a white accent: past weeks then step back, so this week still stands out.
  const accent = p.tone(L.accent, 3);
  const past = contrast(rgba(p.text), rgba(accent)) < 1.4 ? p.ter : accent;
  for (const s of list) {
    const color = s.state === 'now' ? p.text : s.exam && s.state === 'next' ? p.tone('orange', 3) : s.state === 'done' ? past : p.well;
    ui.fill(ui.row(r, { h, r: 3, bg: color }));
  }
}

function drawTerm(ui, env, L, w, term) {
  const p = L.card;
  const c = L.box(w, p, { pad: [6, 11, 8, 11] });
  ui.tap(c, { url: env.link('class') }, '學期進度');
  const a = ui.row(c, { h: 16 });
  ui.text(a, term.week ? `第 ${term.week} 週` : term.start, 13.5, p.text, { weight: 'semibold', design: 'Rounded' });
  if (term.week) {
    ui.space(a, 5);
    ui.text(a, `共 ${term.total} 週`, 12, p.sec);
  }
  ui.fill(a);
  ui.text(a, term.text, 12, p.sec, { weight: 'medium' });
  ui.space(c, 4);
  segments(ui, L, c, M.termSegments(term), p);
}

// ---------------------------------------------------------------- winter break and after

function drawBreak(ui, env, L, w, b) {
  const p = L.card;
  const c = L.box(w, p, { pad: [4, 14, 12, 14] }); // BREAK_H high
  ui.tap(c, { url: env.link('agenda') }, '開學倒數');
  const a = ui.row(c, { h: 58 });
  ui.text(a, b.days === 1 ? '明天' : String(b.days), b.days === 1 ? 34 : 48, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(a, 9);
  const t = ui.col(a, { gap: 2 });
  ui.text(t, b.days === 1 ? '開學' : '天後開學', 17, p.text, { weight: 'semibold' });
  ui.text(t, b.when, 13, p.sec);
  ui.fill(a);
  const r = ui.col(a, { gap: 3 });
  for (const [str, color] of [[`${env.ctx.breakName}第 ${b.day} 天`, p.tone(L.accent)], [`第 ${b.term.week} 週，共 ${b.term.total} 週`, p.sec]]) {
    const q = ui.row(r, { w: 112 });
    ui.fill(q);
    ui.text(q, str, 12.5, color, { weight: 'medium', scale: 0.8 });
  }
  ui.space(c, 6);
  segments(ui, L, c, M.termSegments(b.term), p, 9);
}

const BREAK_H = 89;

// Key dates with the same circles as on 行程. `above` = height of the card on top of this one.
function drawDates(ui, env, L, w, list, title, above) {
  const p = L.card;
  const c = L.box(w, p, { pad: [8, DIM.side, 9, DIM.side] });
  const a = ui.row(c, { h: 16 });
  ui.text(a, title, 12, p.sec, { weight: 'semibold' });
  ui.fill(a);
  if (list.some((i) => i.canDone)) ui.text(a, '按圓圈就算完成', 11, p.ter);
  ui.space(c, 2);
  const hint = list.length < 5; // five dates need its place
  const room = BODY - 3 * SIZE.gap - above - 35 - (hint ? 22 : 0);
  for (const i of list) drawRow(ui, env, L, c, i, 'dates', Math.min(30, Math.floor(room / list.length)));
  ui.fill(c);
  if (!hint) return;
  const r = ui.row(c, { h: 18 });
  ui.icon(r, 'pencil.circle.fill', 15, p.tone(L.accent, 3));
  ui.space(r, 6);
  ui.text(r, NEW_TERM, 12, p.sec, { scale: 0.7 });
  ui.fill(r);
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const info = ctx.todayInfo;
  const head = (title, sub) => { header(ui, env, L, w, { icon: 'book.fill', title, sub }); ui.space(w, SIZE.gap); };
  const missing = (o) => message(ui, L, w, { icon: 'pencil.circle.fill', title: '新學期課表還沒設定', text: NEW_TERM, url: env.link('class'), ...o });
  const b = M.breakModel(ctx);
  if (b || info.afterTerm) {
    const dates = M.comingDates(ctx);
    head('課表', b ? `${ctx.focus.date}・${ctx.breakName}` : ctx.focus.date);
    if (b) { drawBreak(ui, env, L, w, b); ui.space(w, SIZE.gap); }
    if (b && dates.length) drawDates(ui, env, L, w, dates, `這個${ctx.breakName}別忘了`, BREAK_H);
    else missing();
    ui.space(w, SIZE.gap);
    return;
  }
  const day = M.timelineDay(ctx);
  const key = day ? day.key : ctx.today;
  const week = M.weekModel(ctx, key);
  const weeks = Math.round(T.diffDays(T.weekStart(ctx.today), week.monday) / 7);
  const range = `${T.md(week.monday)}–${T.md(T.addDays(week.monday, 4))}`;
  head(weeks === 1 ? '下週課表' : weeks > 1 ? '課表' : '本週課表', `${range}${week.examWeek ? `・${week.examWeek}` : ''}`);
  const term = M.termOf(ctx);
  // Fixed cards share the spare height between them; the message takes all of it itself.
  const gap = () => (day ? ui.fill(w) : ui.space(w, SIZE.gap));
  if (day) drawTimeline(ui, env, L, w, day);
  else message(ui, L, w, noClasses(ctx, env));
  gap();
  if (week.rows.length) {
    drawWeek(ui, env, L, w, week);
    gap();
  }
  if (term) {
    drawTerm(ui, env, L, w, term);
    gap();
  }
}

// No class in the next 30 days: the term is over, or there is no timetable at all.
function noClasses(ctx, env) {
  const sem = ctx.cfg.semester || {};
  if (!((ctx.courses && ctx.courses.courses) || []).length) return { icon: 'book.fill', title: '還沒有課表', text: '把課號給 Claude，這裡就會有課表', url: env.link('class') };
  return { icon: 'checkmark.circle.fill', title: '這學期的課上完了', text: sem.winterBreakStart && sem.winterBreakStart > ctx.today ? `寒假 ${T.mdw(sem.winterBreakStart)}開始` : '', url: env.link('class') };
}

module.exports = { render };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./look":"src/widget/pages/look.js","./timetable-model":"src/widget/pages/timetable-model.js","./agenda-model":"src/widget/pages/agenda-model.js","./agenda":"src/widget/pages/agenda.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/pages/tools-model.js": [function (module, exports, require) {
'use strict';
// What the 工具 page and the 打王 style say about the study timer, today's pick and the score. Pure.

const T = require('../../lib/time');
const { ITEMS } = require('../game');
const { fitSize } = require('../draw');
const { brief, em, CJK_RE } = require('../styles/shorten');

// 75 → "75 分鐘", 150 → "2 小時 30 分"
const duration = (n) => (n < 120 ? `${n} 分鐘` : n % 60 ? `${Math.floor(n / 60)} 小時 ${n % 60} 分` : `${n / 60} 小時`);

/**
 * Which exam it was, at most `max` characters wide: "計算機概論/計算機程式 期中考" → "計概期中".
 * A long name loses its end, never the part that says which exam.
 */
function examShort(name, max, courses) {
  for (const room of [0.1, max]) { // as short as it gets, so that all of them look alike; else the first words
    const b = brief(name, room, courses);
    if (em(b) <= max) return b;
  }
  const s = brief(name, 0.1, courses);
  const m = /^(.+?)\s*(期[中末]|小考)考?\s*\d*$/.exec(s);
  const tail = m ? m[2] : '';
  const head = (m ? m[1] : s).split(/[/／、]/)[0].trim();
  let out = '';
  for (const ch of head) {
    if (em(out + ch + tail) > max + 0.05) break;
    out += ch;
  }
  // "數位設計" loses two characters rather than one.
  if (out.length === 3 && head.length === 4 && CJK_RE.test(head[0])) out = out.slice(0, 2);
  return `${out.trim()}${tail}` || s;
}

const opens = (days, long) => (days <= 0 ? '今天打開' : days === 1 ? '明天打開' : days === 2 ? '後天打開' : `${days} 天後${long ? '打開' : ''}`);

/**
 * The shelf: the latest treasures from old to new, then the chest of the next exam, then shadows of
 * treasures that are still out there. → [{ kind: 'loot' | 'chest' | 'empty', item, name, exam, when }]
 * o: { n: how many, fill: with shadows, max: the width of the exam's name in characters }
 */
function shelf(game, courses, o = {}) {
  const n = o.n || 4;
  const max = o.max || 6;
  const out = game.loot.slice(0, game.chest ? n - 1 : n).reverse().map((x) => ({ kind: 'loot', item: x.item, name: x.label, exam: x.name ? examShort(x.name, max, courses) : T.parseTime(x.key) ? T.md(x.key) : '' }));
  if (game.chest) out.push({ kind: 'chest', item: 'chest', name: game.chest.name, exam: examShort(game.chest.name, max, courses), when: opens(game.chest.days, o.fill) });
  const rest = o.fill ? ITEMS.filter((i) => !game.loot.some((x) => x.item === i.id)) : [];
  while (rest.length && out.length < n) out.push({ kind: 'empty', item: rest.shift().id });
  return out;
}

function studyPart(s) {
  const top = Math.max(50, ...s.week.map((d) => d.minutes));
  const sum = s.week.reduce((a, d) => a + d.minutes, 0);
  return {
    running: s.running, endsAt: s.endsAt, progress: s.progress, until: s.running ? `到 ${T.hm(s.endsAt)}` : '',
    starts: s.lengths.map((n) => ({ id: `study:${n}`, label: `${n} 分鐘` })),
    bars: s.week.map((d, i) => ({ day: d.day.slice(-1), today: i === s.week.length - 1, value: d.minutes ? Math.max(0.12, d.minutes / top) : 0 })),
    week: sum ? `一週共 ${sum < 120 ? `${sum} 分鐘` : `${Math.round(sum / 6) / 10} 小時`}` : '',
  };
}

// room: points for the name of the place. One line if it can stay big, else two.
function foodPart(f, room) {
  const size = f.pick ? fitSize(f.pick, room, 19, 10) : 19;
  const two = size < 15;
  return {
    pick: f.pick, title: `${f.meal}吃${f.pick ? '' : '什麼'}`, button: f.pick ? '再抽一次' : '抽一間', hint: f.count >= 2 ? `第 ${f.count} 次抽` : '', none: !f.list.length,
    size: two ? fitSize(f.pick, room * 1.8, 17, 11) : size, lines: two ? 2 : 1,
  };
}

function scorePart(g, courses, max) {
  return {
    level: `Lv.${g.level}`, xp: `${g.have}/${g.need}`, value: g.need ? g.have / g.need : 0,
    streak: g.streak, alive: g.alive, days: g.streak ? `連續 ${g.streak} 天` : '打勾點火',
    shelf: shelf(g, courses, { n: 4, fill: true, max }),
  };
}

function toolsModel(ctx, o = {}) {
  const courses = (ctx.courses && ctx.courses.courses) || [];
  return {
    today: ctx.study.today > 0 ? `今天讀了 ${duration(ctx.study.today)}` : '',
    study: studyPart(ctx.study), food: foodPart(ctx.food, o.foodRoom || 90), score: scorePart(ctx.game, courses, o.examRoom || 6.05),
  };
}

module.exports = { toolsModel, shelf, examShort, duration, opens };
}, {"../../lib/time":"src/lib/time.js","../game":"src/widget/game.js","../draw":"src/widget/draw.js","../styles/shorten":"src/widget/styles/shorten.js"}],

"src/widget/pages/tools.js": [function (module, exports, require) {
'use strict';
// 工具: the study timer, what to eat, and the score of 打王. What to say: tools-model.js.

const { createCanvas, ringImage } = require('../draw');
const { picture } = require('../styles/rpg-loot');
const { toolsModel } = require('./tools-model');
const { image, hex } = require('./charts');
const { rgba, contrast, readable } = require('./look');
const { SIZE, header } = require('./parts');

// Heights in points; the score takes what is left.
const TOP_H = 122;
const PAD = 10;
const SIDE = 11;
const FOOD_W = 114;
const RING = 92; // beside it, 51 pt are left on the narrowest iPhone
const WEEK = { w: 76, h: 81, bar: 7, letter: 8.5 };
const TREASURE = 7 / 3; // points per art pixel: 7 screen pixels
const FLAME = 2;
const STEPS = 10;

const TINT = (L) => (L.card.light ? 0.16 : 0.26);

// The accent, or the text's colour where the accent would vanish in the card (cream on cream).
const accentOf = (L) => (contrast(rgba(L.accent), L.card.rgb) >= 1.7 ? L.accent : L.hexOf(rgba(L.card.text)));

// A button in the accent colour, or in a tint of it. At night nothing is filled.
function button(ui, env, L, parent, label, id, o) {
  const q = L.tile(accentOf(L), o.strong && !L.dimmed ? 1 : TINT(L));
  const other = q.light ? '#FFFFFF' : '#111111';
  const on = (c) => contrast(rgba(c), q.rgb);
  const fg = on(q.text) >= 4.4 || on(other) <= on(q.text) ? q.text : ui.c(other);
  const b = ui.row(parent, { h: o.h, r: Math.min(L.r, o.h / 2), bg: q.bg, pad: [0, 5, 0, 5] });
  ui.fill(b);
  if (o.icon) { ui.icon(b, o.icon, 10, fg); ui.space(b, 4); }
  ui.text(b, label, o.size, fg, { weight: 'semibold', scale: 0.7 });
  ui.fill(b);
  return ui.tap(b, id.id ? id : { url: id.url }, o.say || label, env.link('tools'));
}

// The last seven days, today on the right.
function weekImage(ui, L, p, bars) {
  const cv = createCanvas(ui, WEEK.w, WEEK.h, { scale: 3 });
  const color = p.tone(accentOf(L), 3);
  const step = WEEK.w / bars.length;
  const floor = WEEK.h - 15;
  bars.forEach((b, i) => {
    const x = step * (i + 0.5);
    cv.round(x - WEEK.bar / 2, 0, WEEK.bar, floor, WEEK.bar / 2, p.well);
    if (b.value) cv.round(x - WEEK.bar / 2, floor * (1 - b.value), WEEK.bar, floor * b.value, WEEK.bar / 2, b.today ? color : ui.c(hex(color), 0.62));
    cv.text(b.day, x, WEEK.h - 11.5, { size: WEEK.letter, color: b.today ? p.text : p.sec, weight: b.today ? 'bold' : 'medium', align: 'center', w: step + 4 });
  });
  return cv.done();
}

function drawStudy(ui, env, L, parent, s) {
  const p = L.card;
  const c = L.box(parent, p, { pad: [PAD, SIDE, PAD, SIDE], h: TOP_H });
  const color = p.tone(accentOf(L), 3);
  if (s.running) {
    const r = ui.row(c, { h: TOP_H - 2 * PAD });
    const size = s.endsAt - env.now >= 3600000 ? 16 : 22;
    ui.ring(r, s.progress, { size: RING, thickness: 8, color, track: p.well, image: (v) => ringImage(ui, v, RING, { thickness: 8, color, track: p.well }) }, (inner) => {
      ui.centered(inner, (q) => {
        ui.space(q, 3); // the box is a little wider than the digits
        const box = ui.row(q, { w: ui.timerWidth(s.endsAt, env.now, size, 'Rounded'), h: Math.ceil(size * 1.24) });
        const d = box.addDate(s.endsAt);
        d.applyTimerStyle();
        d.centerAlignText();
        ui.style(d, size, p.text, { design: 'Rounded', weight: 'semibold', scale: 0.5 });
      });
    });
    ui.space(r, 10);
    const b = ui.col(r, { h: RING });
    ui.fill(b);
    const words = ui.col(b, { gap: 2 });
    ui.text(words, '讀書中', 15, p.text, { weight: 'semibold', scale: 0.8 });
    ui.text(words, s.until, 12.5, p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
    ui.tap(words, { url: env.link('tools') }, '讀書計時');
    ui.space(b, 9);
    button(ui, env, L, b, '結束', { id: 'study:stop' }, { h: 32, size: 13.5, say: '結束讀書計時' });
    ui.fill(b);
    return;
  }
  const a = ui.row(c, { h: 14 });
  ui.text(a, '讀書計時', 12, p.sec, { weight: 'medium' });
  ui.fill(a);
  if (s.week) ui.text(a, s.week, 10.5, p.sec, { design: 'Rounded', scale: 0.7 });
  ui.space(c, 7);
  const r = ui.row(c, { h: WEEK.h });
  const b = ui.col(r, { gap: 7 });
  s.starts.forEach((x, i) => button(ui, env, L, b, x.label, { id: x.id }, { h: (WEEK.h - 7) / 2, size: 14.5, icon: 'play.fill', strong: !i, say: `讀書 ${x.label}` }));
  ui.space(r, 11);
  const w = ui.row(r, { w: WEEK.w, h: WEEK.h });
  image(ui, w, weekImage(ui, L, p, s.bars), WEEK.w, WEEK.h);
  ui.tap(w, { url: env.link('tools') }, '讀書時間');
}

// A rice bowl with chopsticks and steam, for as long as nothing is picked.
function bowl(ui, parent, color, size) {
  const cv = createCanvas(ui, 40, 36, { scale: 3 });
  cv.line([['M', 23, 13], ['L', 35, 1.5]], color, 2);
  cv.line([['M', 28, 13.5], ['L', 38.5, 5]], color, 2);
  for (const x of [9, 16]) cv.line([['M', x, 11.5], ['C', x - 3.5, 8.5, x + 3.5, 6, x, 2.5]], color, 1.8);
  cv.fill([['M', 2, 15], ['L', 38, 15], ['C', 37, 24, 33, 29, 27, 31], ['L', 13, 31], ['C', 7, 29, 3, 24, 2, 15], ['Z']], color);
  cv.round(13, 32, 14, 3, 1.5, color);
  return image(ui, parent, cv.done(), size, size * 0.9);
}

function drawFood(ui, env, L, parent, f) {
  const p = L.card;
  const c = L.box(parent, p, { pad: [PAD, SIDE, PAD, SIDE], w: FOOD_W, h: TOP_H });
  const t = ui.col(c, { h: TOP_H - 2 * PAD - 38 });
  ui.tap(t, { url: env.link('tools') }, '吃什麼');
  const a = ui.row(t, { h: 14 });
  ui.text(a, f.title, 12, p.sec, { weight: 'medium', scale: 0.8 });
  ui.fill(a);
  if (f.hint) ui.text(a, f.hint, 10, p.sec, { scale: 0.7 });
  ui.fill(t);
  if (f.pick) ui.text(t, f.pick, f.size, p.text, { weight: 'bold', lines: f.lines, scale: 0.7 });
  else ui.centered(t, (r) => bowl(ui, r, p.tone(accentOf(L), 3), 36));
  ui.fill(t);
  ui.space(c, 7);
  if (f.none) button(ui, env, L, c, '加幾家店', { url: env.link('tools') }, { h: 31, size: 13.5 });
  else button(ui, env, L, c, f.button, { id: 'food:next' }, { h: 31, size: 13.5, strong: !f.pick, say: `${f.title}：${f.button}` });
}

// The accent as small text in a slot, which is a little darker or lighter than the card around it.
function inSlot(ui, L, p) {
  const f = readable(rgba(accentOf(L)), p.wellRgb, 4.5, p.light ? [0, 0, 0] : [255, 255, 255]);
  return L.dimmed || f.moved > 0.4 ? p.tone(accentOf(L)) : ui.c(L.hexOf(f.rgb));
}

function drawSlot(ui, L, parent, x, p, soft) {
  const chest = x.kind === 'chest';
  const c = ui.col(parent, { r: Math.min(L.r, 10), bg: p.well, ...(chest ? { border: p.tone(accentOf(L), 3), bw: 1.5 } : {}) });
  ui.fill(c);
  ui.centered(c, (r) => { const img = picture(ui, r, x.item, TREASURE, x.kind === 'empty' ? soft : null); if (L.dimmed) img.imageOpacity = 0.5; });
  if (x.kind !== 'empty') {
    ui.space(c, 4);
    ui.centered(c, (r) => ui.text(r, chest ? x.when : x.name, 11, chest ? inSlot(ui, L, p) : p.text, { weight: 'semibold', scale: 0.7 }));
    ui.centered(c, (r) => ui.text(r, x.exam || ' ', 10, p.sec, { scale: 0.7 }));
  }
  ui.fill(c);
}

function drawScore(ui, env, L, w, m) {
  const p = L.card;
  const c = L.box(w, p, { pad: [PAD, SIDE, PAD, SIDE] });
  ui.tap(c, { url: env.link('tools') }, '打王記分');
  const veil = (alpha) => ui.c(p.light ? '#000000' : '#FFFFFF', alpha); // see-through, for cards on a gradient
  const color = p.tone(accentOf(L), 3);
  const a = ui.row(c, { h: 20 });
  ui.text(a, m.level, 17, p.tone(accentOf(L)), { weight: 'bold', design: 'Rounded' });
  ui.space(a, 8);
  // Ten steps; the one in progress is filled up to where it is.
  for (let i = 0; i < STEPS; i++) {
    if (i) ui.space(a, 2.5);
    const v = Math.min(1, Math.max(0, m.value * STEPS - i));
    const s = ui.row(a, { h: 8, r: 2.5, ...(v > 0 && v < 1 ? { gradient: ui.gradient([[0, color], [v, color], [v, p.well], [1, p.well]], 'h') } : { bg: v ? color : p.well }) });
    ui.fill(s);
  }
  ui.space(a, 8);
  ui.text(a, m.xp, 11.5, p.sec, { weight: 'medium', design: 'Rounded' });
  ui.space(a, 11);
  const f = picture(ui, a, 'flame', FLAME, m.alive ? null : veil(0.32));
  if (L.dimmed) f.imageOpacity = 0.45;
  ui.space(a, 4);
  ui.text(a, m.days, 12, m.alive ? p.text : p.sec, { weight: 'semibold' });
  ui.space(c, 9);
  const r = ui.row(c, { gap: 6 });
  for (const x of m.shelf) drawSlot(ui, L, r, x, p, veil(0.14));
}

function render(ui, env, L, w) {
  const m = toolsModel(env.ctx, { foodRoom: FOOD_W - 2 * SIDE - 2 });
  const top = header(ui, env, L, w, { icon: 'timer', title: '工具', sub: m.today });
  ui.space(top, 9);
  const add = ui.row(top, { h: SIZE.header, r: SIZE.header / 2, gap: 3, bg: L.card.bg, pad: [0, 9, 0, 8] });
  ui.icon(add, 'plus', 10, L.card.tone(L.accent, 3));
  ui.text(add, '新增', 12, L.card.text, { weight: 'semibold' });
  ui.tap(add, { url: env.link('add') }, '新增');
  ui.space(w, SIZE.gap);
  const r = ui.row(w, { gap: SIZE.gap });
  drawStudy(ui, env, L, r, m.study);
  drawFood(ui, env, L, r, m.food);
  ui.space(w, SIZE.gap);
  drawScore(ui, env, L, w, m.score);
  ui.space(w, SIZE.gap);
}

module.exports = { render };
}, {"../draw":"src/widget/draw.js","../styles/rpg-loot":"src/widget/styles/rpg-loot.js","./tools-model":"src/widget/pages/tools-model.js","./charts":"src/widget/pages/charts.js","./look":"src/widget/pages/look.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/pages/weather-model.js": [function (module, exports, require) {
'use strict';
// What the 天氣 page shows, worked out from the context: the next useful twelve hours, whether and when
// to take an umbrella, air quality and the sun. Pure; drawing is in weather.js.

const T = require('../../lib/time');
const W = require('../weather');

const EVENING = 18; // from here on tomorrow matters more than tonight, as in focus.js
const MORNING = 6;
const HOURS = 12;
const DAY_FROM = 8; // a day out of the house: 08:00–20:00
const POP_SHOWN = 30; // % from which the number is written out
const LIVE_MIN = 180; // a countdown runs in the last three hours before sunrise or sunset

const popOf = (h) => (h.pop == null ? 0 : Math.min(100, Math.max(0, h.pop)));

// Twelve hours of forecast: the next full hours by day, tomorrow 08–20 from the evening on, today
// 08–20 in the small hours. → { kind: 'next' | 'tomorrow' | 'today', hours }, or null without data.
function pickHours(wx, now) {
  if (!wx) return null;
  const p = T.parts(now);
  const from = (date) => wx.hours.filter((h) => h.time >= date && h.temp != null).slice(0, HOURS);
  const next = from(new Date(Math.floor(now.getTime() / 3600000 + 1) * 3600000));
  const kind = p.hh >= EVENING ? 'tomorrow' : p.hh < MORNING ? 'today' : 'next';
  if (kind !== 'next') {
    const hours = from(T.at(kind === 'today' ? p.dateKey : T.addDays(p.dateKey, 1), DAY_FROM * 60));
    if (hours.length === HOURS) return { kind, hours };
  }
  return next.length >= 4 ? { kind: 'next', hours: next } : null;
}

// The hours in pairs, one column each: temperature and icon at the first hour, the higher rain chance
// of the two. An hour that is likely wet decides the icon. → [{ hour, temp, icon, pop, wet }]
function hourColumns(hours) {
  const out = [];
  for (let i = 0; i < hours.length; i += 2) {
    const pair = hours.slice(i, i + 2);
    const rain = pair.reduce((a, b) => (popOf(b) > popOf(a) ? b : a));
    const look = W.isWet(rain) ? rain : pair[0];
    const pop = popOf(rain);
    out.push({ hour: pair[0].hour, temp: Math.round(pair[0].temp), icon: W.describeCode(look.code, look.isDay).symbol, pop: pop >= POP_SHOWN ? Math.round(pop) : null, wet: W.isWet(rain) });
  }
  return out;
}

// { need, title, sub }: whether to take an umbrella and when it is expected to rain; null without data.
function umbrellaAdvice(ctx) {
  const w = ctx.weather;
  if (!w.ok) return null;
  const { now, today } = ctx;
  const hour = T.parts(now).hh;
  const chance = (u) => (u.peak && u.peak.pop != null ? ` ${Math.round(u.peak.pop)}%` : '');
  const when = (u) => `${u.range.start <= now ? `現在到 ${T.hm(u.range.end)}` : W.rangeText(u.range)}${chance(u)}`;
  const dry = (u) => `降雨機率最高 ${Math.round(u.maxPop)}%`;
  const day = hour < MORNING ? W.umbrellaForDay(w.wx, today) : w.umbrellaToday;
  const night = w.eveningRain;
  const next = w.umbrellaTomorrow;
  if (hour < EVENING) {
    if (day && day.need) return { need: true, title: '要帶傘', sub: when(day) };
    if (night && night.need) return { need: true, title: '晚上要帶傘', sub: when(night) };
    const u = day || night;
    return u ? { need: false, title: '不用帶傘', sub: dry(u) } : null;
  }
  const wet = [night && night.need, next && next.need];
  if (wet[0] && wet[1]) return { need: true, title: '今晚、明天要帶傘', sub: when(night) };
  if (wet[0]) return { need: true, title: '今晚要帶傘', sub: when(night) };
  if (wet[1]) return { need: true, title: '明天要帶傘', sub: when(next) };
  const u = next || night;
  return u ? { need: false, title: next ? '明天不用帶傘' : '今晚不用帶傘', sub: dry(u) } : null;
}

// The line under sunrise / sunset: { live } a countdown, or { text }.
function sunLine(ctx) {
  const s = ctx.sun;
  // 夕陽預報: tonight's score, from the evening on tomorrow's.
  const q = ctx.sunset && T.diffDays(ctx.today, ctx.sunset.key) <= 1 ? ctx.sunset : null;
  const tonight = q && q.key === ctx.today;
  if (s.minutes > 0 && s.minutes <= LIVE_MIN) return { live: s.nextAt, text: s.next === 'sunset' ? `後日落${tonight ? `・${q.score} 分` : ''}` : '後日出' };
  const uv = ctx.weather.sun;
  if (uv && s.next === 'sunset') return { text: `UV ${uv.uv} ${uv.kind === 'strong' ? '很強' : '曬太陽'} ${T.minutesToHm(uv.start)}–${T.minutesToHm(uv.end)}` };
  if (q && (tonight ? s.next === 'sunset' : ctx.now > s.sunset)) return { text: `${tonight ? '今天' : '明天'}夕陽 ${q.score} 分，${q.label}` };
  if (s.next === 'sunset') return { text: s.cloud == null ? `日出 ${T.hm(s.sunrise)}` : `日落時雲量 ${s.cloud}%` };
  return { text: `${ctx.now < s.sunrise ? '日落' : '今天日落'} ${T.hm(s.sunset)}` };
}

// Where the sun is on its circle: day 0–1 from sunrise to sunset, night 0–1 from sunset to sunrise.
function sunPosition(s, now) {
  if (s.isUp) return { up: true, at: s.dayProgress };
  const night = now < s.sunrise ? [new Date(s.sunset.getTime() - T.DAY_MS), s.sunrise] : [s.sunset, s.nextAt];
  return { up: false, at: Math.min(1, Math.max(0, (now - night[0]) / (night[1] - night[0]))) };
}

// The measured "now", or the forecast for this hour when the last reading is hours old.
function nowOf(wx, now) {
  if (!wx) return null;
  const c = wx.current;
  const fresh = c && c.temp != null && c.time && now - c.time < 2 * 3600000;
  const x = fresh ? c : W.hoursBetween(wx, now, now)[0];
  if (!x || x.temp == null) return null;
  const d = W.describeCode(x.code, x.isDay);
  return { temp: `${Math.round(x.temp)}°`, icon: d.symbol, text: d.text === '—' ? '' : d.text, feels: x.apparent == null ? null : `體感 ${Math.round(x.apparent)}°` };
}

/** → { place, status, now, umbrella, strip, air, sun }; every part is null when its data is missing. */
function weatherModel(ctx) {
  const w = ctx.weather;
  const picked = pickHours(w.wx, ctx.now);
  const d = w.today;
  const tomorrow = w.tomorrow;
  const range = (x) => (x && x.min != null && x.max != null ? `${Math.round(x.min)}–${Math.round(x.max)}°` : '');
  const place = ctx.place ? ctx.place.name || '目前位置' : '西子灣';
  const old = w.ok && w.stale && w.fetchedAt;
  const title = picked && { next: `接下來 ${picked.hours.length} 小時`, today: `今天 ${T.mdw(ctx.today)}`, tomorrow: `明天 ${T.mdw(ctx.tomorrow)}` }[picked.kind];
  return {
    place,
    status: old ? `${place}・${T.dateKey(w.fetchedAt) === ctx.today ? '' : `${T.md(T.dateKey(w.fetchedAt))} `}${T.hm(w.fetchedAt)} 的預報` : place,
    now: nowOf(w.wx, ctx.now),
    hiLo: d && d.min != null && d.max != null ? { hi: Math.round(d.max), lo: Math.round(d.min) } : null,
    umbrella: umbrellaAdvice(ctx),
    strip: picked && { kind: picked.kind, title, range: picked.kind === 'tomorrow' ? range(tomorrow) : '', hours: picked.hours, columns: hourColumns(picked.hours), maxPop: Math.max(...picked.hours.map(popOf)) },
    air: ctx.airNow || null,
    sun: ctx.sun ? { ...ctx.sun, line: sunLine(ctx), position: sunPosition(ctx.sun, ctx.now) } : null,
  };
}

module.exports = { pickHours, hourColumns, nowOf, umbrellaAdvice, sunLine, sunPosition, weatherModel, popOf, POP_SHOWN };
}, {"../../lib/time":"src/lib/time.js","../weather":"src/widget/weather.js"}],

"src/widget/pages/weather.js": [function (module, exports, require) {
'use strict';
// 天氣: now and whether to take an umbrella, the next twelve hours (icons, temperature curve, rain
// chance), air quality, and the sun over 西子灣. What to show: weather-model.js.

const T = require('../../lib/time');
const { levelOf } = require('../air');
const { createCanvas, estimate } = require('../draw');
const { weatherModel, popOf } = require('./weather-model');
const { numberPanel, image, curve, path, shade, scale, hex } = require('./charts');
const { hexOf, rgba, contrast } = require('./look');
const { SIZE, header, message, countdown } = require('./parts');

// Heights in points; the two tiles at the bottom take what is left.
// The top row stands on the page itself, or on a card where the page is too loud for small text. A line
// of text is 1.2 × its size high, so on the page it brings its own air.
const NOW = { page: { size: 43, icon: 33, h: 52, gap: 4 }, card: { size: 36, icon: 28, h: 44, gap: SIZE.gap } };
const STRIP_H = 126;
const ICON_H = 30;
const COL = 50; // one of the six columns; together they fit the narrowest iPhone
const SIDE = 11;
const CHART = { h: 38, curve: 20, bars: 16 };
const ARC = { w: 58, h: 32 };
const TILE_IN = 124; // inside of a small tile on the narrowest iPhone
const STEPS = [25, 75, 125, 175, 250].map((aqi) => levelOf(aqi).color); // the scale under the number
const YELLOW = levelOf(75).color;

// Colours by meaning, dark enough on light skins.
const warm = (p, min = 3) => p.tone(p.light ? 'orange' : 'yellow', min);
const water = (p, min = 3) => p.tone(p.light ? 'blue' : 'teal', min);
const levelColor = (p, color, min) => p.tone(p.light && color === YELLOW ? '#A87B00' : color, min);
const iconColor = (p, name) => (/rain|drizzle|snow/.test(name) ? water(p) : /sun/.test(name) ? warm(p) : p.sec);

const quietPage = (L) => (L.skin.gradient ? L.skin.gradient.colors : [L.skin.bg]).every((c) => contrast(rgba(L.page.text), rgba(c)) >= 4.5);

function drawNow(ui, env, L, w, m, card) {
  const p = card || L.page;
  const d = card ? NOW.card : NOW.page;
  const r = card ? L.box(w, card, { v: false, pad: [0, SIDE, 0, SIDE], h: d.h, edge: true }) : ui.row(w, { h: d.h });
  ui.tap(r, { url: env.link('weather') }, '天氣');
  if (m.now) {
    ui.icon(r, m.now.icon, d.icon, iconColor(p, m.now.icon));
    ui.space(r, 7);
    ui.text(r, m.now.temp, d.size, p.text, { weight: 'semibold', design: 'Rounded' });
    ui.space(r, 6);
    const a = ui.col(r, { gap: 2 });
    if (m.now.text) ui.text(a, m.now.text, 15, p.text, { weight: 'semibold', scale: 0.7 });
    if (m.now.feels) ui.text(a, m.now.feels, 12.5, p.sec, { weight: 'medium' });
  }
  ui.space(r, 6);
  ui.fill(r);
  if (!m.umbrella) return;
  const u = m.umbrella;
  ui.icon(r, u.need ? 'umbrella.fill' : 'umbrella', 21, u.need ? water(p) : p.sec);
  ui.space(r, 6);
  const b = ui.col(r, { gap: 2 });
  ui.text(b, u.title, 15, u.need ? water(p, 4.5) : p.text, { weight: 'semibold', scale: 0.7 });
  ui.text(b, u.sub, 12, p.sec, { weight: 'medium', scale: 0.7 });
}

// The temperature as a curve with a dot per column, and a bar for the rain chance of every hour.
function stripChart(ui, p, hours, w) {
  const cv = createCanvas(ui, w, CHART.h, { scale: 3 });
  const hot = warm(p);
  const step = COL / 2;
  const at = scale(hours.map((h) => h.temp), { left: step, right: step * hours.length, top: 4, bottom: CHART.curve - 2 });
  // Run on to both edges instead of stopping in the middle of a column.
  const pts = curve([[0, at[0][1]], ...at.filter(([x]) => x < w - 1), [w, at[at.length - 1][1]]]);
  shade(cv, ui, pts, hot, { top: 0, floor: CHART.curve + 8, alpha: 0.32 });
  cv.line(path(pts), hot, 2);
  for (let i = 0; i < hours.length; i += 2) {
    cv.circle(...at[i], 3.8, ui.c(hexOf(p.rgb)));
    cv.circle(...at[i], 2.4, hot);
  }
  hours.forEach((h, i) => {
    const pop = popOf(h);
    const height = 2.5 + ((CHART.bars - 2.5) * pop) / 100;
    cv.round(step * i + (step - 16) / 2, CHART.h - height, 16, height, 3, ui.c(hex(water(p)), 0.4 + (0.6 * pop) / 100));
  });
  return cv.done();
}

function drawStrip(ui, env, L, w, s, p) {
  const c = L.box(w, p, { pad: [6, 0, 0, 0], h: STRIP_H, edge: true });
  ui.tap(c, { url: env.link('weather') }, '逐時天氣');
  const a = ui.row(c, { h: 15, pad: [0, SIDE, 0, SIDE] });
  ui.text(a, s.title, 12, p.sec, { weight: 'semibold' });
  if (s.range) {
    ui.space(a, 6);
    ui.text(a, s.range, 12.5, p.text, { weight: 'semibold', design: 'Rounded' });
  }
  ui.fill(a);
  ui.block(a, 7, 7, water(p), 2);
  ui.space(a, 4);
  ui.text(a, '降雨機率', 11, p.sec);
  ui.space(c, 2);
  const width = s.columns.length * COL;
  const line = (h, draw) => {
    const r = ui.row(c, { h });
    ui.fill(r);
    const b = ui.row(r, { w: width, h });
    for (const x of s.columns) draw(ui.col(b, { w: COL, h }), x);
    ui.fill(r);
  };
  const mid = (cell, str, size, color, weight) => ui.centered(cell, (r) => ui.text(r, str, size, color, { weight, design: 'Rounded' }));
  line(13, (q, x) => mid(q, `${T.pad2(x.hour)} 時`, 10.5, p.sec, 'medium'));
  line(ICON_H, (q, x) => {
    const air = x.pop == null ? (ICON_H - 18) / 2 : 0;
    ui.space(q, air);
    ui.centered(q, (r) => ui.icon(r, x.icon, 18, iconColor(p, x.icon)));
    if (x.pop != null) mid(q, `${x.pop}%`, 10, water(p, 4.5), 'semibold');
    ui.space(q, air);
  });
  line(17, (q, x) => mid(q, `${x.temp}°`, 13.5, p.text, 'semibold'));
  const r = ui.row(c, { h: CHART.h });
  ui.fill(r);
  image(ui, r, stripChart(ui, p, s.hours, width), width, CHART.h);
  ui.fill(r);
  ui.space(c, STRIP_H - 6 - 15 - 2 - 13 - ICON_H - 17 - CHART.h);
}

// ---------------------------------------------------------------- air and sun

function tile(ui, env, L, parent, p, o) {
  const c = L.box(parent, p, { pad: [0, SIDE, 0, SIDE], edge: true });
  ui.tap(c, { url: env.link('weather') }, o.label);
  ui.fill(c);
  const a = ui.row(c, { h: 15 });
  ui.icon(a, o.icon, 14, o.color);
  ui.space(a, 5);
  ui.text(a, o.label, 11.5, p.sec, { weight: 'medium', scale: 0.8 });
  ui.space(a, 4);
  ui.fill(a);
  if (o.note) ui.text(a, o.note, 10, p.ter, { scale: 0.8 });
  const b = ui.row(c, { h: 33 });
  ui.text(b, o.big, 27, p.text, { weight: 'semibold', design: 'Rounded', scale: 0.8 });
  o.draw(b, ui.row(c, { h: 15 }));
  ui.fill(c);
}

const missing = (ui, p, text) => (b, z) => { ui.fill(b); ui.text(z, text, 11, p.sec); ui.fill(z); };

function drawAir(ui, env, L, parent, a, p) {
  if (!a) return tile(ui, env, L, parent, p, { icon: 'aqi.medium', color: p.sec, label: '空氣品質', big: '—', draw: missing(ui, p, '現在抓不到') });
  const color = levelColor(p, a.level.color);
  // Beside the level: the worst hour still to come if it is clearly worse, else PM2.5 — if it fits.
  const worse = a.peak && a.peak.aqi >= a.aqi + 10;
  const room = TILE_IN - estimate(a.aqi, 27, 'semibold') - estimate(a.level.short, 13.5, 'semibold') - 13;
  const extra = (worse ? [`${a.peak.hour} 時最高 ${a.peak.aqi}`, `最高 ${a.peak.aqi}`] : a.pm25 == null ? [] : [`PM2.5 ${Math.round(a.pm25)}`]).find((t) => estimate(t, 10.5) * 0.85 <= room);
  return tile(ui, env, L, parent, p, {
    icon: 'aqi.medium', color, label: '空氣品質', note: '模型估計', big: String(a.aqi),
    draw(b, z) {
      ui.space(b, 5);
      ui.text(b, a.level.short, 13.5, color, { weight: 'semibold', scale: 0.7 });
      ui.space(b, 4);
      ui.fill(b);
      if (extra) ui.text(b, extra, 10.5, p.sec, { design: 'Rounded', scale: 0.7 });
      const on = Math.min(STEPS.length - 1, a.index);
      STEPS.forEach((step, i) => {
        if (i) ui.space(z, 3);
        ui.fill(ui.row(z, { h: 5, r: 2.5, bg: i === on ? levelColor(p, a.level.color, 3) : ui.c(hex(levelColor(p, step, 3)), 0.27) }));
      });
    },
  });
}

// The sun's way over the horizon; at night it travels back underneath.
function sunArc(ui, p, s) {
  const cv = createCanvas(ui, ARC.w, ARC.h, { scale: 3 });
  const mid = ARC.w / 2;
  const line = ARC.h - 9;
  const rx = mid - 6;
  const at = (t, up) => { const a = Math.PI * t; return up ? [mid - rx * Math.cos(a), line - 17 * Math.sin(a)] : [mid + rx * Math.cos(a), line + 5.5 * Math.sin(a)]; };
  const arc = (from, to, up) => Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24, up));
  const hot = p.tone('orange', 3);
  const dim = ui.c(hex(p.sec), 0.45);
  cv.line(path(arc(0, 1, true)), dim, 1.6);
  cv.line([['M', 0, line], ['L', ARC.w, line]], ui.c(hex(p.sec), 0.4), 1);
  const [x, y] = at(s.at, s.up);
  if (s.up) {
    const done = arc(0, s.at, true);
    cv.fill([...path(done), ['L', x, line], ['Z']], ui.c(hex(hot), 0.16));
    cv.line(path(done), hot, 2.2);
    for (const [r, a] of [[8, 0.14], [6, 0.25]]) cv.circle(x, y, r, ui.c(hex(hot), a));
    cv.circle(x, y, 3.8, hot);
  } else {
    cv.line(path(arc(0, 1, false)), ui.c(hex(p.sec), 0.25), 1.2);
    cv.circle(x, y, 3, p.sec);
  }
  return cv.done();
}

function drawSun(ui, env, L, parent, s, p) {
  const where = env.ctx.place ? '' : '西子灣';
  if (!s) return tile(ui, env, L, parent, p, { icon: 'sunset.fill', color: p.sec, label: `${where}日落`, big: '—', draw: missing(ui, p, '現在抓不到') });
  const down = s.next === 'sunset';
  return tile(ui, env, L, parent, p, {
    icon: down ? 'sunset.fill' : 'sunrise.fill', color: p.tone('orange', 3), label: down ? `${where}日落` : '日出', note: T.dateKey(s.nextAt) === env.ctx.today ? '' : '明天', big: T.hm(s.nextAt),
    draw(b, z) {
      ui.space(b, 4);
      ui.fill(b);
      image(ui, b, sunArc(ui, p, s.position), ARC.w, ARC.h);
      if (s.line.live) countdown(ui, env, z, s.line.live, 12, p.tone('orange'), { weight: 'semibold' });
      ui.text(z, s.line.text, 11, p.sec, { scale: 0.7 });
      ui.fill(z);
    },
  });
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const m = weatherModel(ctx);
  const p = numberPanel(L);
  header(ui, env, L, w, { icon: 'cloud.sun.fill', title: '天氣', sub: m.status, right: m.hiLo && { text: `高 ${m.hiLo.hi}° 低 ${m.hiLo.lo}°` } });
  const card = quietPage(L) ? null : p;
  const lead = ctx.weather.ok && (m.now || m.umbrella) ? (card ? NOW.card : NOW.page) : null;
  ui.space(w, lead ? lead.gap : SIZE.gap);
  if (lead) {
    drawNow(ui, env, L, w, m, card);
    ui.space(w, lead.gap);
  }
  if (m.strip) drawStrip(ui, env, L, w, m.strip, p);
  else message(ui, L, w, { icon: 'cloud.fill', title: ctx.weather.ok ? '沒有接下來幾小時的預報' : '抓不到天氣', text: '連上網路後，按下面的重新整理', url: env.link('weather') });
  ui.space(w, SIZE.gap);
  if (ctx.weather.ok || m.air) {
    const r = ui.row(w, { gap: SIZE.gap });
    drawAir(ui, env, L, r, m.air, p);
    if (ctx.weather.ok) drawSun(ui, env, L, r, m.sun, p);
    ui.space(w, SIZE.gap);
  }
}

module.exports = { render };
}, {"../../lib/time":"src/lib/time.js","../air":"src/widget/air.js","../draw":"src/widget/draw.js","./weather-model":"src/widget/pages/weather-model.js","./charts":"src/widget/pages/charts.js","./look":"src/widget/pages/look.js","./parts":"src/widget/pages/parts.js"}],

"src/widget/quick-add.js": [function (module, exports, require) {
'use strict';
// 快速新增: 「微積分小考 下週三早上十點」 → a calendar event. Used by the form in the app and by Siri
// (through a shortcut that hands over the dictated text). Pure.

const T = require('../lib/time');
const S = require('./schedule');
const { matchCourses, baseName } = require('./focus');

const NUM = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const WEEKDAY = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };

// "十二" → 12, "二十五" → 25, "三十" → 30
function chineseNumber(s) {
  if (/^\d+$/.test(s)) return Number(s);
  const m = /^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/.exec(s);
  if (m) return (m[1] ? NUM[m[1]] : 1) * 10 + (m[2] ? NUM[m[2]] : 0);
  return s.length === 1 && s in NUM ? NUM[s] : null;
}

function normalize(text) {
  return String(text || '')
    .replace(/[０-９Ａ-Ｚａ-ｚ：／]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[，。、；！？]/g, ' ')
    .replace(/禮拜|星期|周(?=[一二三四五六日天])/g, '週')
    .replace(/[Cc]\s*(?:加加|plus\s*plus)|西加加/g, 'C++')
    // Chinese numbers only where a date or a time follows, so names keep theirs.
    .replace(/[零〇一二兩三四五六七八九十]{1,3}(?=\s*(?:月|號|日(?!曆|常)|點|分(?!析|子|鐘)|天後|週後|節))/g, (s) => { const n = chineseNumber(s); return n == null ? s : String(n); })
    .replace(/(\d+\s*月\s*)([一二三四五六七八九十]{1,3})(?![一二三四五六七八九十])/g, (all, m, s) => { const n = chineseNumber(s); return n == null ? all : `${m}${n}日`; })
    .replace(/(\d+\s*點\s*)([一二三四五六七八九十]{2,3})(?!\s*分)/g, (all, m, s) => { const n = chineseNumber(s); return n == null ? all : `${m}${n}分`; });
}

// A number right behind ("作業五", "小考 3") belongs to it, unless it starts a date or a time.
const NTH = '(?:\\s*(?:\\d{1,2}(?![\\d\\s]*[\\/月日號點:.天週節])(?!\\d)|[一二三四五六七八九十]{1,2}(?![月日號點天週節])))?';
const TYPES = [
  ['期中考', /期中考試?|期中(?!報告|專題|書面|口頭)|midterm/i], ['期末考', /期末考試?|期末(?!報告|專題|書面|口頭)|\bfinal\b/i], ['小考', new RegExp(`(?:小考|隨堂考|\\bquiz\\b)${NTH}`, 'i')],
  ['報告', /(?:期[中末])?(?:專題|口頭|書面|上台|分組)?(?:報告|簡報)|期[中末]專題|presentation/i], ['作業', new RegExp(`(?:作業|習題|功課|homework|\\bhw\\b|assignment)${NTH}`, 'i')],
  ['考試', /考試|測驗|段考|補考|\bexam\b|\btest\b|考(?![慮古])/i],
];

// Words a title doesn't need. "要", "有" and the like come from dictation.
const FILLER = /^(?:我|幫我|請|新增|加入|加上|加|提醒我?|記得|要|有|的|在|是|交|繳|寫|到|於|一個|一場|\s)+|(?:要|有|的|在|是|到|於|\s)+$/g;

function findCourse(text, courses) {
  const hit = matchCourses(text, courses);
  if (hit.length) return { course: hit[0], word: [hit[0].id, hit[0].name, baseName(hit[0].name), hit[0].short].filter((k) => k && text.includes(k)).sort((a, b) => b.length - a.length)[0] };
  // The first two characters, as people say them ("數位", "普物", "商務"), when only one course has them.
  const cut = (k) => String(k || '').slice(0, 2);
  const found = [];
  for (const c of courses) {
    const words = [...new Set([cut(c.short), cut(baseName(c.name)), ...(/物理/.test(c.name) ? ['物理'] : []), ...(/程式/.test(c.name) ? ['程式'] : []), ...(/化學/.test(c.name) ? ['化學'] : [])])].filter((w) => w.length === 2 && w !== '普通');
    const word = words.find((w) => text.includes(w));
    if (word) found.push({ course: c, word });
  }
  return found.length === 1 ? found[0] : { course: null, word: null };
}

// → { key, rest } — rest is the text without the words used up
function findDate(text, today) {
  const take = (m, key) => ({ key, rest: text.replace(m[0], ' ') });
  let m = /(20\d\d)\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})\s*[日號]?/.exec(text);
  const build = (y, mo, d) => { const key = `${y}-${T.pad2(mo)}-${T.pad2(d)}`; return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && T.md(key) === `${mo}/${d}` && T.dateKey(T.at(key)) === key ? key : null; };
  const year = Number(today.slice(0, 4));
  if (m && build(+m[1], +m[2], +m[3])) return take(m, build(+m[1], +m[2], +m[3]));
  m = /(\d{1,2})\s*(?:[\/]|月)\s*(\d{1,2})\s*[日號]?/.exec(text);
  if (m) {
    const key = build(year, +m[1], +m[2]);
    const next = build(year + 1, +m[1], +m[2]);
    if (key && key >= today) return take(m, key);
    if (next) return take(m, next);
  }
  m = /大後天|後天|明天|明早|明晚|今天|今早|今晚|今日|明日/.exec(text);
  if (m) {
    const n = m[0] === '大後天' ? 3 : m[0] === '後天' ? 2 : /明/.test(m[0]) ? 1 : 0;
    return { key: T.addDays(today, n), rest: text.replace(m[0], /早$/.test(m[0]) ? ' 早上' : /晚$/.test(m[0]) ? ' 晚上' : ' ') };
  }
  m = /(下+個?|這個?|本)?\s*週\s*([一二三四五六日天])/.exec(text);
  if (m) {
    const day = WEEKDAY[m[2]] - 1;
    const weeks = m[1] && /^下/.test(m[1]) ? (m[1].match(/下/g) || []).length : 0;
    let key = T.addDays(T.weekStart(today), day + weeks * 7);
    if (!m[1] && key < today) key = T.addDays(key, 7);
    if (key >= today) return take(m, key);
  }
  m = /(\d{1,2})\s*(天|週)後/.exec(text);
  if (m) return take(m, T.addDays(today, +m[1] * (m[2] === '週' ? 7 : 1)));
  m = /(?<![\d\/])(\d{1,2})\s*[號日]/.exec(text);
  if (m) {
    const mo = Number(today.slice(5, 7));
    const now = build(year, mo, +m[1]);
    const next = mo === 12 ? build(year + 1, 1, +m[1]) : build(year, mo + 1, +m[1]);
    const key = now && now >= today ? now : next;
    if (key) return take(m, key);
  }
  return { key: null, rest: text };
}

const PART = '(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|晚間)?';
const CLOCK = new RegExp(`${PART}\\s*(\\d{1,2})\\s*(?::\\s*(\\d{2})|點\\s*(?:(半)|(\\d{1,2})\\s*分?|(\\d)刻)?)(?:\\s*(?:到|至|[-–~～])\\s*${PART}\\s*(\\d{1,2})\\s*(?::\\s*(\\d{2})|點\\s*(?:(半)|(\\d{1,2})\\s*分?)?))?`);

function toMinutesOf(part, h, min, before) {
  let hour = Number(h);
  if (hour > 24 || min > 59) return null;
  if (/下午|傍晚|晚/.test(part || '') && hour < 12) hour += 12;
  else if (/中午/.test(part || '') && hour < 6) hour += 12;
  else if (/凌晨/.test(part || '') && hour === 12) hour = 0;
  else if (!part && hour >= 1 && hour < 8) hour += 12; // "三點", "7 點": nobody sits an exam at three in the morning
  if (!part && before != null && hour * 60 + min <= before && hour < 12) hour += 12;
  return hour * 60 + min;
}

// → { start, end: minutes | null, rest }
function findTime(text, table) {
  let m = /第?\s*([1-9Cc])\s*(?:[-–~～到至、]\s*([1-9Cc]))?\s*節/.exec(text);
  if (m) {
    const at = (k) => table.find((p) => p.key === String(k).toUpperCase());
    const [a, b] = [at(m[1]), at(m[2] || m[1])];
    if (a && b) return { start: a.startMin, end: b.endMin, rest: text.replace(m[0], ' ') };
  }
  m = CLOCK.exec(text);
  if (m) {
    const mins = (colon, half, plain, quarter) => (colon != null ? +colon : half ? 30 : plain != null ? +plain : quarter ? 15 * +quarter : 0);
    const start = toMinutesOf(m[1], m[2], mins(m[3], m[4], m[5], m[6]), null);
    const end = m[8] != null ? toMinutesOf(m[7], m[8], mins(m[9], m[10], m[11]), start) : null;
    if (start != null) return { start, end: end != null && end > start ? end : null, rest: text.replace(m[0], ' ') };
  }
  return { start: null, end: null, rest: text };
}

const LENGTH = { 期中考: 120, 期末考: 120, 考試: 120, 小考: 50, 報告: 60, 作業: 0 };

/**
 * From the form or the parser: { course: id | null, name, type, key, time, endTime, place } → draft:
 * { ok, title, type, course, key, time, endTime, allDay, place, missing: ['date' | 'title'], say }
 */
function makeAdd(o, coursesCfg) {
  const courses = (coursesCfg && coursesCfg.courses) || [];
  const course = courses.find((c) => c.id === o.course) || null;
  const type = o.type || null;
  const name = String(o.name || '').trim() || (course ? course.short || baseName(course.name) : '');
  const missing = [];
  if (!name && !type) missing.push('title');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.key || ''))) missing.push('date');
  const exact = String(o.label || '').replace(/\s+/g, ''); // "作業五", "期中專題報告"
  const label = type === '作業' ? `${/[作習]/.test(exact) ? exact : '作業'}繳交` : /[\u4e00-\u9fff]/.test(exact) && exact !== '隨堂考' ? exact : type || '';
  const title = [name, label && !name.includes(type) && !(type === '考試' && /^考/.test(name)) ? label : ''].filter(Boolean).join(' ') || label;
  let { time = null, endTime = null } = o;
  let place = String(o.place || '').trim() || null;
  const block = course && !missing.includes('date') && T.weekdayOf(o.key) === course.weekday % 7 ? S.courseBlocks(course, S.periodTable(coursesCfg.periods))[0] : null;
  const exam = type !== '作業' && type !== null;
  if (block && exam && (!time || (T.toMinutes(time) >= block.startMin - 15 && T.toMinutes(time) < block.endMin))) {
    if (!time) time = block.start;
    if (!endTime && T.toMinutes(time) < block.endMin) endTime = block.end;
    if (!place) place = course.room || null;
  }
  if (time && !endTime) { const end = Math.min(24 * 60 - 1, T.toMinutes(time) + (LENGTH[type] == null ? 60 : LENGTH[type])); endTime = T.minutesToHm(end); }
  const say = missing.length ? '' : `${T.mdw(o.key)}${time ? `${time} ` : ''}${title}${place ? `，${place}` : ''}`;
  return { ok: !missing.length, title, type, course: course ? course.id : null, key: missing.includes('date') ? null : o.key, time, endTime, allDay: !time, place, missing, say };
}

function parseAdd(text, now, coursesCfg) {
  const table = S.periodTable((coursesCfg && coursesCfg.periods) || {});
  let s = normalize(text);
  const { course, word } = findCourse(s, (coursesCfg && coursesCfg.courses) || []);
  if (word) s = s.replace(word, ' ');
  const kind = TYPES.find(([, re]) => re.test(s));
  const said = kind ? kind[1].exec(s)[0] : '';
  // "考駕照" stays as it is; "微積分考試" loses the word, it comes back as the type.
  if (kind && !(said === '考' && !course)) s = s.replace(kind[1], ' ');
  const room = /(?:在|@)?\s*([工理管西醫社海文通國圖]?\s?[A-Z]{2}\s?\d{4})/.exec(s);
  if (room) s = s.replace(room[0], ' ');
  const d = findDate(s, T.dateKey(now));
  const t = findTime(d.rest, table);
  // "今晚" without a word: a time alone means the next time the clock shows it.
  if (!d.key && t.start != null) d.key = T.addDays(T.dateKey(now), t.start > T.parts(now).minutes ? 0 : 1);
  const left = t.rest.replace(/\s+/g, ' ').trim().replace(FILLER, '').trim();
  // With a course, what is left is a detail ("第三章"); without one it is the title.
  const name = course ? [course.short || baseName(course.name), left.length >= 2 && left.length <= 12 ? left : ''].filter(Boolean).join(' ') : left;
  return makeAdd({
    course: course && course.id, name, type: kind ? kind[0] : null, label: said, key: d.key, time: t.start == null ? null : T.minutesToHm(t.start), endTime: t.end == null ? null : T.minutesToHm(t.end),
    place: room ? room[1].replace(/\s/g, '').replace(/(\d{4})$/, ' $1') : null,
  }, coursesCfg);
}

// What goes into the calendar.
function toEvent(draft) {
  const start = draft.allDay ? T.at(draft.key) : T.at(draft.key, draft.time);
  const end = draft.allDay ? T.at(T.addDays(draft.key, 1)) : T.at(draft.key, draft.endTime || draft.time);
  return { title: draft.title, start, end: end < start ? start : end, allDay: draft.allDay, location: draft.place || null };
}

module.exports = { parseAdd, makeAdd, toEvent, chineseNumber };
}, {"../lib/time":"src/lib/time.js","./schedule":"src/widget/schedule.js","./focus":"src/widget/focus.js"}],

"src/widget/reminders.js": [function (module, exports, require) {
'use strict';
// Local notifications planned on the phone, shown on Apple Watch too: 該出門了 for the first class or
// exam of the day, 10 minutes before the others, 21:00 the evening before an exam, course selection
// (10 minutes before it opens, an hour before it closes), a sunset worth seeing, and one line about
// tomorrow's weather when it is unusual. Pure: returns the full wanted set and main.js swaps it for
// whatever was scheduled before.

const T = require('../lib/time');
const S = require('./schedule');
const W = require('./weather');
const { describe, baseName } = require('./focus');
const { departures } = require('./leave');
const { keyDates } = require('./semester');
const { sunsetNotes } = require('./sunset');
const { tomorrowWord } = require('./word');

const PREFIX = 'nsysu-hud-r-';
const MAX_PLANNED = 40; // iOS keeps at most 64 pending notifications per app
const CLASS_DAYS = 7;
const EXAM_DAYS = 30;

function courseTitle(c) {
  const n = baseName(c.name);
  return n.length <= 10 ? n : c.short || n;
}

// opts: { classLeadMinutes: 10 | 0 = off, examEveAt: '21:00' | null = off }
function reminderPlan(ctx, opts = {}) {
  const lead = opts.classLeadMinutes == null ? 10 : opts.classLeadMinutes;
  const eveAt = opts.examEveAt === undefined ? '21:00' : opts.examEveAt;
  const { now, courses } = ctx;
  const sem = ctx.cfg.semester || {};
  const plan = [];
  const exams = ctx.countdown.items
    .filter((e) => e.kind === 'exam' && !ctx.done[`cal:${e.title}|${e.startKey}`])
    .map((e) => ({ e, d: describe(e, courses) }));

  const off = (ctx.settings && ctx.settings.off) || {};
  const walks = off.leave ? [] : departures(ctx, exams, CLASS_DAYS);
  const walked = new Set(walks.map((x) => +x.startAt)); // these get 該出門了 instead of the 10-minute one
  const rain = (at) => { const u = ctx.weather.wx && T.dateKey(at) <= ctx.tomorrow ? W.umbrellaCheck(W.hoursBetween(ctx.weather.wx, at, T.addMinutes(at, 60))) : null; return !!(u && u.need); };
  for (const x of walks) {
    const at = new Date(Math.min(+x.at, +T.addMinutes(x.startAt, -lead)));
    plan.push({ id: `${PREFIX}leave-${x.key}-${x.start.replace(':', '')}`, at, title: `該出門了：${x.start} ${x.title}`, body: `走到${x.to.name} ${x.minutes} 分鐘　${x.room}${x.usualRoom ? '（平常教室）' : ''}${rain(x.at) ? '　記得帶傘' : ''}`, tab: x.kind === 'exam' ? 'agenda' : 'class' });
  }

  if (lead > 0) {
    for (let i = 0; i < CLASS_DAYS; i++) {
      const key = T.addDays(ctx.today, i);
      for (const b of S.blocksForDate(key, courses, sem)) {
        const start = T.at(key, b.startMin);
        // An exam in that slot gets its own reminder instead of "上課".
        const exam = exams.find((x) => !x.e.allDay && x.e.start <= T.addMinutes(start, lead) && x.e.end > start);
        if (exam || walked.has(+start)) continue;
        plan.push({ id: `${PREFIX}class-${key}-${b.start.replace(':', '')}`, at: T.addMinutes(start, -lead), title: `${lead} 分鐘後上課：${courseTitle(b.course)}`, body: `${b.start}　${b.course.room || ''}${b.course.roomChanged ? '（教室有改）' : ''}`.trim(), tab: 'class' });
      }
    }
    for (const { e, d } of exams) {
      if (e.allDay || walked.has(+e.start) || T.diffDays(ctx.today, e.startKey) >= CLASS_DAYS) continue;
      plan.push({ id: `${PREFIX}exam-${e.startKey}-${T.hm(e.start).replace(':', '')}`, at: T.addMinutes(e.start, -lead), title: `${lead} 分鐘後考試：${d.title}`, body: `${T.hm(e.start)}${d.place ? `　${d.place}${d.usualRoom ? '（平常教室）' : ''}` : ''}`, tab: 'agenda' });
    }
  }

  if (eveAt) {
    const byDay = new Map();
    for (const x of exams) {
      const days = T.diffDays(ctx.today, x.e.startKey);
      if (days < 1 || days > EXAM_DAYS) continue;
      if (!byDay.has(x.e.startKey)) byDay.set(x.e.startKey, []);
      if (!byDay.get(x.e.startKey).some((y) => +y.e.start === +x.e.start && y.d.title === x.d.title)) byDay.get(x.e.startKey).push(x);
    }
    for (const [key, list] of byDay) {
      const sure = list.filter((x) => !x.e.uncertain);
      const line = ({ e, d }) => `${e.allDay ? '時間看行事曆' : T.hm(e.start)}${d.place ? `　${d.place}${d.usualRoom ? '（平常教室）' : ''}` : ''}${e.uncertain ? '　日期還沒確定' : ''}`;
      plan.push({
        id: `${PREFIX}eve-${key}`,
        at: T.at(T.addDays(key, -1), eveAt),
        title: list.length > 1 ? `明天${sure.length ? '' : '可能'}考 ${list.length} 科` : `明天${sure.length ? '' : '可能'}考：${list[0].d.title}`,
        body: list.length > 1 ? list.map((x) => `${x.d.title}　${line(x)}`).join('\n') : line(list[0]),
        tab: 'agenda',
      });
    }
  }
  if (!off.select) {
    for (const d of keyDates(ctx.today, sem)) {
      if (!d.remind || !d.time) continue;
      const name = d.name.replace(/^選課\s*/, '');
      const id = d.startKey.replace(/-/g, '');
      plan.push({ id: `${PREFIX}select-${id}-open`, at: T.addMinutes(T.at(d.startKey, d.time), -10), title: `10 分鐘後開始選課：${name}`, body: `${d.time} 開始，到 ${T.mdw(d.endKey)}${d.endTime || ''}。按一下直接開選課系統`, url: d.url, tab: 'agenda' });
      if (d.endTime) plan.push({ id: `${PREFIX}select-${id}-close`, at: T.addMinutes(T.at(d.endKey, d.endTime), -60), title: `${name} 1 小時後截止`, body: `今天 ${d.endTime} 截止，按一下直接開選課系統`, url: d.url, tab: 'agenda' });
    }
  }
  // At home for the holidays the sunset at school is of no interest.
  const atSchool = !ctx.place && (!ctx.todayInfo.winterBreak || ctx.located);
  if (!off.sunset && atSchool) for (const n of sunsetNotes(ctx.sunset, ctx.today)) plan.push({ ...n, id: `${PREFIX}${n.id}` });
  const word = off.word ? null : tomorrowWord(ctx, ctx.air);
  if (word) plan.push({ ...word, id: `${PREFIX}${word.id}` });
  const seen = new Set();
  return plan
    .filter((n) => n.at > now && !seen.has(n.id) && seen.add(n.id))
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
    .slice(0, MAX_PLANNED)
    .map((n) => ({ ...n, sound: 'default' }));
}

// Changes only when something the user would see changes, so unchanged plans aren't rescheduled.
function planSignature(plan) {
  return plan.map((n) => `${n.id}|${n.at.toISOString()}|${n.title}|${n.body}|${n.sound || ''}`).join('\n');
}

module.exports = { PREFIX, reminderPlan, planSignature };
}, {"../lib/time":"src/lib/time.js","./schedule":"src/widget/schedule.js","./weather":"src/widget/weather.js","./focus":"src/widget/focus.js","./leave":"src/widget/leave.js","./semester":"src/widget/semester.js","./sunset":"src/widget/sunset.js","./word":"src/widget/word.js"}],

"src/widget/render-widget.js": [function (module, exports, require) {
'use strict';
// Draws the layout model with Scriptable's ListWidget. All Scriptable classes come in through `sc`
// (the real globals on the phone, fakes in Node tests).

// [light, dark] — iOS system colours
const PALETTE = {
  bg: ['#FFFFFF', '#1C1C1E'],
  card: ['#F2F2F7', '#2C2C2E'],
  alertCard: ['#FFECEB', '#3A1F1D'],
  primary: ['#000000', '#FFFFFF'],
  secondary: ['#3C3C43', '#EBEBF5', 0.6],
  tertiary: ['#3C3C43', '#EBEBF5', 0.35],
  gray: ['#8E8E93', '#8E8E93'],
  red: ['#FF3B30', '#FF453A'],
  orange: ['#FF9500', '#FF9F0A'],
  yellow: ['#FFCC00', '#FFD60A'],
  green: ['#34C759', '#30D158'],
  blue: ['#007AFF', '#0A84FF'],
  track: ['#E5E5EA', '#3A3A3C'],
};
const ALIASES = { up: 'red', down: 'green' };

function makeTheme(sc) {
  const cache = {};
  return (token) => {
    // "tint:red" → the same hue, translucent, for capsule and bar backgrounds.
    const tint = /^tint:(.+)$/.exec(String(token || ''));
    if (tint) {
      const base = ALIASES[tint[1]] || (PALETTE[tint[1]] ? tint[1] : 'gray');
      const k = `tint:${base}`;
      if (!cache[k]) cache[k] = sc.Color.dynamic(new sc.Color(PALETTE[base][0], 0.16), new sc.Color(PALETTE[base][1], 0.3));
      return cache[k];
    }
    const key = ALIASES[token] || (PALETTE[token] ? token : 'primary');
    if (!cache[key]) {
      const [light, dark, alpha] = PALETTE[key];
      cache[key] = sc.Color.dynamic(new sc.Color(light, alpha == null ? 1 : alpha), new sc.Color(dark, alpha == null ? 1 : alpha));
    }
    return cache[key];
  };
}

const SIZES = {
  large: { pad: [12, 14, 10, 14], title: 15, sub: 12, header: 11, row: 13, big: 18, foot: 9, cardPad: [5, 9, 5, 9], gap: 5, rowGap: 2 },
  medium: { pad: [11, 14, 9, 14], title: 14, sub: 11.5, header: 10.5, row: 12.5, big: 16, foot: 8.5, cardPad: [0, 0, 0, 0], gap: 4, rowGap: 1.5 },
  small: { pad: [12, 12, 10, 12], title: 13, sub: 10.5, header: 10, row: 12.5, big: 15, foot: 8.5, cardPad: [0, 0, 0, 0], gap: 6, rowGap: 1 },
};

function addSymbol(sc, stack, name, size, color) {
  if (!name) return null;
  let sym = sc.SFSymbol.named(name);
  if (!sym || !sym.image) sym = sc.SFSymbol.named('circle.fill');
  if (!sym || !sym.image) return null;
  sym.applyFont(sc.Font.systemFont(size));
  const img = stack.addImage(sym.image);
  img.imageSize = new sc.Size(size + 2, size + 2);
  img.tintColor = color;
  img.resizable = true;
  return img;
}

function addText(sc, stack, text, font, color, opts = {}) {
  const t = stack.addText(text);
  t.font = font;
  t.textColor = color;
  t.lineLimit = opts.lines || 1;
  t.minimumScaleFactor = opts.scale || 0.75;
  return t;
}

function addSegs(sc, stack, segs, size, theme, muted, defaultColor) {
  for (const s of segs || []) {
    if (!s.t) continue;
    const token = muted ? 'gray' : s.c || defaultColor || 'primary';
    const font = s.b ? sc.Font.semiboldSystemFont(size) : sc.Font.systemFont(size);
    if (s.p) {
      // Capsule: tinted background, same-hue text.
      const cap = stack.addStack();
      cap.backgroundColor = theme(`tint:${token}`);
      cap.cornerRadius = Math.round(size * 0.6);
      cap.setPadding(1, 6, 1, 6);
      addText(sc, cap, s.t, font, theme(token));
    } else {
      addText(sc, stack, s.t, font, theme(token));
    }
  }
}

// Narrow enough for the smallest phones (iPhone SE large widget is ~321 pt wide).
const BAR_WIDTH = { large: 250, medium: 270, small: 110 };

// Progress bar made of two fixed-size stacks, so it follows light/dark mode like everything else.
function renderProgress(sc, parent, r, theme, family) {
  const width = BAR_WIDTH[family] || 280;
  const track = parent.addStack();
  track.layoutHorizontally();
  track.size = new sc.Size(width, 4);
  track.cornerRadius = 2;
  track.backgroundColor = theme('track');
  const fill = track.addStack();
  fill.size = new sc.Size(Math.max(4, Math.round(width * r.value)), 4);
  fill.cornerRadius = 2;
  fill.backgroundColor = theme(r.muted ? 'gray' : r.color || 'blue');
  track.addSpacer();
  return track;
}

// Small bar chart (chance of rain per hour); bars at or above the threshold are solid.
function renderBars(sc, parent, r, z, theme) {
  const st = parent.addStack();
  st.layoutHorizontally();
  st.bottomAlignContent();
  st.spacing = 3;
  addSegs(sc, st, r.left, z.row - 3, theme, r.muted, 'secondary');
  st.addSpacer(4);
  const max = 20;
  for (const v of r.values || []) {
    const bar = st.addStack();
    bar.size = new sc.Size(9, Math.max(2, Math.round((Math.min(100, Math.max(0, v)) / 100) * max)));
    bar.cornerRadius = 2;
    bar.backgroundColor = theme(r.muted ? 'gray' : v >= (r.threshold || 50) ? 'blue' : 'tint:blue');
  }
  st.addSpacer(4);
  addSegs(sc, st, r.right, z.row - 3, theme, r.muted, 'secondary');
  st.addSpacer();
  return st;
}

function renderRow(sc, parent, r, z, theme, family) {
  if (r.kind === 'progress') return renderProgress(sc, parent, r, theme, family);
  if (r.kind === 'bars') return renderBars(sc, parent, r, z, theme);
  const st = parent.addStack();
  st.layoutHorizontally();
  st.centerAlignContent();
  st.spacing = 0;
  const size = r.big ? z.big : z.row;
  if (r.icon) {
    addSymbol(sc, st, r.icon, size - 1, r.muted ? theme('gray') : theme(r.iconColor || 'secondary'));
    st.addSpacer(5);
  }
  addSegs(sc, st, r.left, size, theme, r.muted);
  st.addSpacer();
  if (r.right && r.right.length) {
    st.addSpacer(6);
    addSegs(sc, st, r.right, size - (r.big ? 3 : 1), theme, r.muted, 'secondary');
  }
  if (r.url) st.url = r.url;
  return st;
}

function renderHeader(sc, w, layout, z, theme) {
  const h = w.addStack();
  h.layoutHorizontally();
  h.centerAlignContent();
  addSymbol(sc, h, layout.symbol, z.title - 1, theme('secondary'));
  h.addSpacer(5);
  addText(sc, h, layout.title, sc.Font.boldSystemFont(z.title), theme('primary'));
  h.addSpacer(6);
  addText(sc, h, layout.subtitle, sc.Font.mediumSystemFont(z.sub), theme('secondary'), { scale: 0.6 });
  h.addSpacer();
  if (layout.headerRight) {
    const color = layout.headerRight.muted ? theme('gray') : theme('secondary');
    addSymbol(sc, h, layout.headerRight.icon, z.sub, color);
    h.addSpacer(3);
    addText(sc, h, layout.headerRight.text, sc.Font.semiboldSystemFont(z.sub + 1), layout.headerRight.muted ? theme('gray') : theme('primary'));
  }
}

function renderSection(sc, w, s, z, theme, family) {
  const card = w.addStack();
  card.layoutVertically();
  card.spacing = z.rowGap;
  if (family === 'large') {
    card.backgroundColor = s.tone === 'alert' ? theme('alertCard') : theme('card');
    card.cornerRadius = 12;
    card.setPadding(...z.cardPad);
  }
  if (family === 'large' && (s.title || (s.titleRight && s.titleRight.length))) {
    const h = card.addStack();
    h.layoutHorizontally();
    h.centerAlignContent();
    addText(sc, h, s.title || '', sc.Font.semiboldSystemFont(z.header), s.tone === 'alert' ? theme('red') : theme('secondary'));
    h.addSpacer();
    addSegs(sc, h, s.titleRight, z.header, theme, false, 'secondary');
  }
  for (const r of s.rows) renderRow(sc, card, r, z, theme, family);
  return card;
}

function renderSmall(sc, w, layout, z, theme) {
  for (const g of layout.glance) {
    const item = w.addStack();
    item.layoutVertically();
    item.spacing = 0;
    const top = item.addStack();
    top.layoutHorizontally();
    top.centerAlignContent();
    addSymbol(sc, top, g.icon, z.row - 1, theme(g.color || 'secondary'));
    top.addSpacer(4);
    addText(sc, top, g.title, sc.Font.semiboldSystemFont(z.row), theme(g.color === 'gray' ? 'gray' : g.color || 'primary'));
    if (g.detail) addText(sc, item, g.detail, sc.Font.systemFont(z.sub), theme('secondary'));
    w.addSpacer(z.gap);
  }
}

function renderFooter(sc, w, layout, z, theme) {
  const f = w.addStack();
  f.layoutHorizontally();
  f.addSpacer();
  addSegs(sc, f, layout.footer.right, z.foot, theme, false, 'tertiary');
}

// Lock screen (iOS 16+): the system draws these monochrome, so no colours or backgrounds.
function renderAccessory(layout, sc) {
  const a = layout.accessory || { lines: [layout.title], circular: { big: '—', small: '' }, inline: layout.title };
  const w = new sc.ListWidget();
  const white = new sc.Color('#FFFFFF');
  if (layout.family === 'accessoryInline') {
    addText(sc, w, a.inline, sc.Font.systemFont(12), white);
  } else if (layout.family === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    const st = w.addStack();
    st.layoutVertically();
    st.centerAlignContent();
    const top = st.addStack();
    top.addSpacer();
    addText(sc, top, a.circular.big, sc.Font.boldRoundedSystemFont(a.circular.big.length > 4 ? 13 : 17), white, { scale: 0.5 });
    top.addSpacer();
    const bottom = st.addStack();
    bottom.addSpacer();
    addText(sc, bottom, a.circular.small || '', sc.Font.systemFont(9), white, { scale: 0.6 });
    bottom.addSpacer();
  } else {
    const head = w.addStack();
    head.centerAlignContent();
    addSymbol(sc, head, a.icon, 12, white);
    head.addSpacer(4);
    addText(sc, head, a.lines[0] || '', sc.Font.semiboldSystemFont(14), white, { scale: 0.6 });
    for (const line of a.lines.slice(1)) addText(sc, w, line, sc.Font.systemFont(12), white, { scale: 0.6 });
  }
  if (layout.refreshAt) w.refreshAfterDate = layout.refreshAt;
  return w;
}

function renderWidget(layout, sc) {
  if (/^accessory/.test(layout.family)) return renderAccessory(layout, sc);
  const theme = makeTheme(sc);
  const family = layout.family;
  const z = SIZES[family] || SIZES.small;
  const w = new sc.ListWidget();
  w.backgroundColor = theme('bg');
  w.setPadding(...z.pad);
  renderHeader(sc, w, layout, z, theme);
  w.addSpacer(6);
  if (family === 'small') {
    renderSmall(sc, w, layout, z, theme);
  } else {
    layout.sections.forEach((s, i) => {
      if (i) w.addSpacer(z.gap);
      renderSection(sc, w, s, z, theme, family);
    });
  }
  w.addSpacer();
  renderFooter(sc, w, layout, z, theme);
  if (layout.refreshAt) w.refreshAfterDate = layout.refreshAt;
  return w;
}

// Shown when something unexpected breaks before a layout exists.
function renderError(sc, message, now) {
  const theme = makeTheme(sc);
  const w = new sc.ListWidget();
  w.backgroundColor = theme('bg');
  w.setPadding(14, 14, 12, 14);
  const h = w.addStack();
  h.centerAlignContent();
  addSymbol(sc, h, 'exclamationmark.triangle.fill', 13, theme('orange'));
  h.addSpacer(5);
  addText(sc, h, 'NSYSU HUD 暫時出錯', sc.Font.boldSystemFont(14), theme('primary'));
  w.addSpacer(6);
  addText(sc, w, message, sc.Font.systemFont(11), theme('secondary'), { lines: 4 });
  w.addSpacer();
  addText(sc, w, `點一下重試 · ${now}`, sc.Font.systemFont(9), theme('tertiary'));
  w.refreshAfterDate = new Date(Date.now() + 15 * 60000);
  return w;
}

module.exports = { renderWidget, renderError, makeTheme, PALETTE };
}, {}],

"src/widget/rotation.js": [function (module, exports, require) {
'use strict';
// Which look the large widget wears today: config/styles.json lists the rotation, one per day, and
// the 換風格 button moves on to the next one until midnight. Pure.

const T = require('../lib/time');
const HIDDEN = require('./hidden');

const DEFAULT_ROTATION = ['aurora', 'wave', 'orbit', 'campus', 'metro', 'neon', 'bay', 'rpg', 'play', 'poster', 'bento'];
const NAMES = { aurora: '極光', wave: '邏輯波形', orbit: '星球軌道', bay: '西子灣', rpg: '打王', play: '正在播放', poster: '大字海報', bento: '資訊磚', campus: '校園夜景', metro: '捷運路線', neon: '雨夜霓虹', night: '深夜', classic: '原本的版面',
  leave: '該出門了', ticket: '高鐵車票', xmas: '聖誕節', fire: '跨年', spring: '春節', school: '開學' };

function rotationOf(cfg) {
  const list = (cfg && Array.isArray(cfg.rotation) ? cfg.rotation : DEFAULT_ROTATION).filter((k, i, a) => DEFAULT_ROTATION.includes(k) && !HIDDEN.has(k) && a.indexOf(k) === i);
  return list.length ? list : DEFAULT_ROTATION.filter((k) => !HIDDEN.has(k));
}

function dayNumber(dateKey) {
  return T.diffDays('2026-12-23', dateKey);
}

/**
 * → { name, index, day } — `day` counts how often the rotation has gone round, so it is one higher
 * every time a style returns and `day % variants` walks through all of its variants.
 * state.style = { date, n }: taps on 換風格 today; state.badStyles = { name: until } for ones that crashed.
 * first: a style that goes before today's (rain, exam, festival); 換風格 then continues with the usual ones.
 */
function styleFor(dateKey, cfg, state = {}, first = null) {
  const bad = state.badStyles || {};
  const fine = (k) => !(bad[k] && bad[k] >= dateKey);
  const usable = rotationOf(cfg).filter(fine);
  const n = dayNumber(dateKey);
  const len = usable.length;
  const today = usable.map((_, k) => ({ name: usable[(((n + k) % len) + len) % len], day: Math.floor((n + k) / len) }));
  const order = first && NAMES[first] && !HIDDEN.has(first) && fine(first) ? [{ name: first, day: Math.abs(n), first: true }, ...today.filter((s) => s.name !== first)] : today;
  if (!order.length) return { name: 'classic', index: 0, day: 0 };
  const taps = state.style && state.style.date === dateKey ? state.style.n || 0 : 0;
  const i = ((taps % order.length) + order.length) % order.length;
  const s = order[i];
  return { name: s.name, index: usable.indexOf(s.name), day: s.day + (s.first ? 0 : Math.floor(taps / order.length)), ...(s.first ? { first: true } : {}) };
}

module.exports = { DEFAULT_ROTATION, NAMES, rotationOf, styleFor };
}, {"../lib/time":"src/lib/time.js","./hidden":"src/widget/hidden.js"}],

"src/widget/schedule.js": [function (module, exports, require) {
'use strict';
// Class schedule (config/courses.json): merge consecutive periods, find current/next class.

const T = require('../lib/time');
const { dayInfo } = require('./semester');

// Period keys sorted by start time. (Object key order can't be trusted: "C" would sort after "9".)
function periodTable(periods) {
  return Object.keys(periods || {})
    .map((key) => {
      const [start, end] = periods[key];
      return { key, start, end, startMin: T.toMinutes(start), endMin: T.toMinutes(end) };
    })
    .sort((a, b) => a.startMin - b.startMin);
}

// One course → one or more blocks; consecutive periods (e.g. "234") merge into 09:10–12:00.
function courseBlocks(course, table) {
  const index = new Map(table.map((p, i) => [p.key, i]));
  const idx = [...new Set(String(course.periods || '').split(''))]
    .filter((k) => index.has(k))
    .map((k) => index.get(k))
    .sort((a, b) => a - b);
  const blocks = [];
  for (const i of idx) {
    const last = blocks[blocks.length - 1];
    if (last && last.lastIndex === i - 1) {
      last.lastIndex = i;
      last.endMin = table[i].endMin;
      last.periods += table[i].key;
    } else {
      blocks.push({ firstIndex: i, lastIndex: i, startMin: table[i].startMin, endMin: table[i].endMin, periods: table[i].key });
    }
  }
  return blocks.map((b) => ({
    course,
    weekday: course.weekday,
    periods: b.periods,
    startMin: b.startMin,
    endMin: b.endMin,
    start: T.minutesToHm(b.startMin),
    end: T.minutesToHm(b.endMin),
  }));
}

function blocksForWeekday(coursesCfg, weekday) {
  const table = periodTable(coursesCfg.periods);
  return (coursesCfg.courses || [])
    .filter((c) => c.weekday === weekday || (weekday === 0 && c.weekday === 7))
    .flatMap((c) => courseBlocks(c, table))
    .sort((a, b) => a.startMin - b.startMin);
}

function blocksForDate(key, coursesCfg, sem) {
  if (sem && sem.next && key >= sem.next.classesStart) return blocksForDate(key, coursesCfg.next || { ...coursesCfg, courses: [] }, sem.next);
  if (!dayInfo(key, sem).classDay) return [];
  return blocksForWeekday(coursesCfg, T.weekdayOf(key));
}

function withTimes(block, key) {
  return { ...block, dateKey: key, startAt: T.at(key, block.startMin), endAt: T.at(key, block.endMin) };
}

// First class strictly after `now`, searching up to maxDays ahead (holidays are skipped).
function findNextClass(now, coursesCfg, sem, maxDays = 30) {
  const today = T.dateKey(now);
  const nowMin = T.parts(now).minutes;
  for (let i = 0; i <= maxDays; i++) {
    const key = T.addDays(today, i);
    const blocks = blocksForDate(key, coursesCfg, sem);
    const b = i === 0 ? blocks.find((x) => x.startMin > nowMin) : blocks[0];
    if (b) {
      const block = withTimes(b, key);
      return {
        ...block,
        rel: T.relDayLabel(today, key),
        minutesUntil: Math.ceil((block.startAt - now) / 60000),
      };
    }
  }
  return null;
}

// Current class, remaining minutes, and the next class (today or a later day).
function classStatus(now, coursesCfg, sem) {
  const p = T.parts(now);
  const today = p.dateKey;
  const info = dayInfo(today, sem);
  const blocks = blocksForDate(today, coursesCfg, sem).map((b) => withTimes(b, today));
  const cur = blocks.find((b) => b.startAt <= now && now < b.endAt) || null;
  const current = cur ? { ...cur, minutesLeft: Math.ceil((cur.endAt - now) / 60000) } : null;
  const next = findNextClass(now, coursesCfg, sem);
  const nextToday = next && next.dateKey === today ? next : null;
  const doneToday = blocks.length > 0 && blocks.every((b) => b.endAt <= now);
  return {
    today: info,
    blocks,
    current,
    next,
    nextToday,
    inBreak: !current && !!nextToday && blocks.some((b) => b.endAt <= now),
    doneToday,
    hasClassToday: blocks.length > 0,
  };
}

// Parses NSYSUCourseAPI room strings such as "五5,6,7(工EC 3013)" → ["工EC 3013"].
function parseRooms(room) {
  const out = [];
  const re = /\(([^()]+)\)/g;
  let m;
  while ((m = re.exec(String(room || '')))) {
    const r = m[1].trim();
    if (r && !out.includes(r)) out.push(r);
  }
  return out;
}

function buildingOf(room) {
  const m = /([A-Z]{2,3})\s*-?\s*\d/.exec(String(room || ''));
  return m ? m[1] : null;
}

// Applies room changes recorded by the course-watch workflow (Pages course-state.json).
// Only unambiguous single-room changes are applied; the original stays in config.
function applyCourseState(coursesCfg, state) {
  if (!state || !state.courses) return coursesCfg;
  // The state follows one term at a time; without a mark it is the first one's.
  const mine = !state.semester || !coursesCfg.semester || state.semester === coursesCfg.semester;
  if (!mine) return coursesCfg.next ? { ...coursesCfg, next: applyCourseState(coursesCfg.next, state) } : coursesCfg;
  const courses = (coursesCfg.courses || []).map((c) => {
    const s = state.courses[c.id];
    if (!s) return c;
    const rooms = s.rooms || parseRooms(s.room);
    if (rooms.length !== 1 || rooms[0] === c.room) return c;
    return { ...c, room: rooms[0], building: buildingOf(rooms[0]) || c.building, roomChanged: true, configRoom: c.room };
  });
  return { ...coursesCfg, courses };
}

module.exports = {
  periodTable,
  courseBlocks,
  blocksForWeekday,
  blocksForDate,
  findNextClass,
  classStatus,
  parseRooms,
  buildingOf,
  applyCourseState,
};
}, {"../lib/time":"src/lib/time.js","./semester":"src/widget/semester.js"}],

"src/widget/semester.js": [function (module, exports, require) {
'use strict';
// Semester calendar (config/semester.json): holidays, exam weeks, winter break.

const T = require('../lib/time');

function inRange(key, range) {
  return !!range && !!range.start && key >= range.start && key <= (range.end || range.start);
}

function examWeekOf(key, sem) {
  if (inRange(key, sem.midtermWeek)) return { kind: 'midterm', label: '期中考週', ...sem.midtermWeek };
  if (inRange(key, sem.finalWeek)) return { kind: 'final', label: '期末考週', ...sem.finalWeek };
  return null;
}

const breakNameOf = (sem) => (sem && sem.breakName) || '寒假';

function dayInfo(key, sem) {
  if (sem && sem.next && key >= sem.next.classesStart) return dayInfo(key, sem.next);
  const weekday = T.weekdayOf(key);
  const weekend = weekday === 0 || weekday === 6;
  const holiday = ((sem && sem.noClassDays) || []).find((h) => h.date === key) || null;
  const winterBreak = !!(sem && sem.winterBreakStart) && key >= sem.winterBreakStart &&
    (!sem.nextSemesterStart || key < sem.nextSemesterStart);
  const beforeStart = !!(sem && sem.classesStart) && key < sem.classesStart;
  // courses.json only covers this term: once the next one starts, showing (or reminding about) the
  // old timetable would be wrong, so there are no classes until the config is updated.
  const afterTerm = !winterBreak && !beforeStart && !!sem && (!!sem.noTimetable || (!!sem.nextSemesterStart && key >= sem.nextSemesterStart));
  const exam = sem ? examWeekOf(key, sem) : null;
  const classDay = !weekend && !holiday && !winterBreak && !beforeStart && !afterTerm;
  let offLabel = null;
  if (afterTerm && !weekend) offLabel = '新學期課表還沒設定';
  else if (holiday) offLabel = holiday.name;
  else if (winterBreak) offLabel = sem.nextSemesterStart ? `${breakNameOf(sem)}（${T.md(sem.nextSemesterStart)} 開學）` : breakNameOf(sem);
  else if (beforeStart) offLabel = `開學前（${T.md(sem.classesStart)} 開學）`;
  else if (weekend) offLabel = '週末';
  return {
    dateKey: key,
    weekday,
    weekend,
    breakName: breakNameOf(sem),
    holiday: holiday ? holiday.name : null,
    winterBreak,
    beforeStart,
    afterTerm,
    exam,
    classDay,
    offLabel,
  };
}

// Which week of the term it is, for the progress bar: { week, total, exams: [week numbers], next }.
function termProgress(key, sem) {
  if (!sem || !sem.classesStart || !sem.finalWeek || !sem.finalWeek.start) return null;
  const first = T.weekStart(sem.classesStart);
  const weekOf = (k) => Math.floor(T.diffDays(first, T.weekStart(k)) / 7) + 1;
  const total = weekOf(sem.finalWeek.start);
  const week = weekOf(key);
  const lastDay = sem.winterBreakStart ? T.addDays(sem.winterBreakStart, -1) : sem.finalWeek.end || sem.finalWeek.start;
  if (key < sem.classesStart || key > lastDay || total < 1) return null;
  const marks = [];
  if (sem.midtermWeek && sem.midtermWeek.start) marks.push({ week: weekOf(sem.midtermWeek.start), label: '期中考' });
  marks.push({ week: total, label: '期末考' });
  const upcoming = marks.find((m) => m.week > week) || null;
  const text = marks.some((m) => m.week === week) ? `${marks.find((m) => m.week === week).label}週`
    : upcoming ? (upcoming.week - week === 1 ? `下週${upcoming.label}` : `${upcoming.label}還有 ${upcoming.week - week} 週`) : '';
  return { week: Math.min(week, total), total, exams: marks.map((m) => m.week), text };
}

// Dates worth counting down to (config/semester.json keyDates) plus the break and the next term.
// → [{ id, name, startKey, endKey, time, tentative, note, url }] that aren't over yet, soonest first.
function keyDates(key, sem) {
  if (!sem) return [];
  const list = (Array.isArray(sem.keyDates) ? sem.keyDates : [])
    .filter((d) => d && d.name && /^\d{4}-\d{2}-\d{2}$/.test(String(d.start || '')))
    .map((d) => ({
      id: `date:${d.start}:${d.name}`,
      name: d.name,
      startKey: d.start,
      endKey: /^\d{4}-\d{2}-\d{2}$/.test(String(d.end || '')) ? d.end : d.start,
      time: /^\d{1,2}:\d{2}$/.test(String(d.time || '')) ? d.time : null,
      endTime: /^\d{1,2}:\d{2}$/.test(String(d.endTime || '')) ? d.endTime : null,
      tentative: !!d.tentative,
      note: d.note || null,
      url: d.url || null,
      remind: d.remind === true, // a notification before it opens and before it closes
    }));
  // "result": when the outcome is announced; listed once the period itself is over.
  for (const d of Array.isArray(sem.keyDates) ? sem.keyDates : []) {
    const m = d && d.name && /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?$/.exec(String(d.result || ''));
    if (m && key > String(d.end || d.start)) list.push({ id: `date:${d.start}:${d.name}:result`, name: `${String(d.name).replace(/^選課\s*/, '')}結果公布`, startKey: m[1], endKey: m[1], time: m[2] || null, endTime: null, tentative: !!d.tentative, note: null, url: d.url || null });
  }
  if (sem.winterBreakStart) list.push({ id: 'date:break', name: `${breakNameOf(sem)}開始`, startKey: sem.winterBreakStart, endKey: sem.winterBreakStart, time: null, tentative: false, note: null, url: null });
  if (sem.nextSemesterStart) list.push({ id: 'date:term', name: '開學', startKey: sem.nextSemesterStart, endKey: sem.nextSemesterStart, time: null, tentative: false, note: null, url: null });
  return list.filter((d) => d.endKey >= key).sort((a, b) => a.startKey.localeCompare(b.startKey) || String(a.time || '').localeCompare(String(b.time || '')));
}

module.exports = { dayInfo, breakNameOf, examWeekOf, inRange, termProgress, keyDates };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/special.js": [function (module, exports, require) {
'use strict';
// When the large widget doesn't simply wear today's style:
//  - special views take over for a while: time to go (leave), the train ticket
//  - the style itself follows the day: a festival, an exam (打王), rain (雨夜霓虹)
// 換風格 puts a special view away, and walks on from the style of the day. Pure.

const T = require('../lib/time');
const HIDDEN = require('./hidden');

const isDay = (d, today) => {
  const s = String(d || '');
  return s === today || s === today.slice(5);
};

// config/styles.json: { special: [{ date: '12-31' | '2027-02-06', style }], rules: { exam: 'rpg', rain: 'neon' } }
function autoStyle(ctx, state) {
  const cfg = ctx.cfg.styles || {};
  if (ctx.settings && ctx.settings.off && ctx.settings.off.autoStyle) return null;
  const fest = (Array.isArray(cfg.special) ? cfg.special : []).find((x) => x && isDay(x.date, ctx.today) && x.style);
  if (fest) return { name: fest.style, reason: '節日' };
  const rules = cfg.rules || {};
  const exam = (ctx.examList || []).some(({ e }) => !e.uncertain && e.end > ctx.now && T.diffDays(ctx.today, e.startKey) <= 1);
  if (rules.exam && exam) return { name: rules.exam, reason: '考試' };
  const w = ctx.weather;
  // Once it was a rainy day it stays one until midnight, so the look doesn't flip back and forth.
  const wet = (state && state.auto && state.auto.name === rules.rain) || (w && w.ok && !w.stale && w.umbrellaToday && w.umbrellaToday.need);
  if (rules.rain && wet) return { name: rules.rain, reason: '下雨' };
  return null;
}

// → { name, id } of the view that should be on the screen now, or null.
function specialView(ctx, state) {
  const off = (ctx.settings && ctx.settings.off) || {};
  const hidden = state && state.hidden;
  const views = [];
  if (ctx.leave && ctx.leave.active && !off.leave) views.push({ name: 'leave', id: ctx.leave.id });
  // Put away the evening before, the ticket is back on the day of the ride.
  if (ctx.ticket && ctx.ticket.active && !off.ticket) views.push({ name: 'ticket', id: `ticket:${ctx.ticket.id}:${T.diffDays(ctx.today, ctx.ticket.key)}` });
  return views.find((v) => v.id !== hidden && !HIDDEN.has(v.name)) || null;
}

module.exports = { autoStyle, specialView };
}, {"../lib/time":"src/lib/time.js","./hidden":"src/widget/hidden.js"}],

"src/widget/state.js": [function (module, exports, require) {
'use strict';
// What the user did on the widget: the open tab, today's style changes, finished items. Pure; the
// adapter stores it. Buttons send { id } and applyAction returns the next state.

const T = require('../lib/time');
const G = require('./game');
const { pickFood } = require('./tools');

const TABS = ['main', 'agenda', 'class', 'stocks', 'weather', 'tools'];
const TAB_MINUTES = 12; // an opened tab falls back to the main view after this long
const KEEP_DONE_DAYS = 60;
const UNDO_MINUTES = 10; // how long 復原 stays after ticking something off
const TAP_SECONDS = 45; // a redraw this soon after a tap answers from the cache
const NIGHT_END = 6 * 60; // the dim view lasts from midnight until 06:00
const FLAGS = ['remindersOn', 'remindersAsked', 'locationOn', 'locationAsked', 'notifyAsked', 'notifyFailed', 'tapOpensApp', 'classicLarge', 'classicApp'];
const SWITCHES = ['leave', 'sunset', 'close', 'word', 'select', 'autoStyle', 'ticket']; // all on until switched off

// What the user chose in the app: { dorm, walk: { EC: 9 }, foods: [names] | null, off: { sunset: true } }
function cleanSettings(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const walk = {};
  for (const [k, n] of Object.entries(s.walk && typeof s.walk === 'object' ? s.walk : {})) if (/^[A-Z]{2}$/.test(k) && Number.isFinite(n) && n >= 1 && n <= 90) walk[k] = Math.round(n);
  const foods = Array.isArray(s.foods) ? s.foods.map((x) => String(x || '').trim().slice(0, 20)).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 80) : null;
  const off = {};
  for (const k of SWITCHES) if (s.off && s.off[k] === true) off[k] = true;
  return { dorm: /^[a-z]+$/.test(String(s.dorm || '')) ? s.dorm : null, walk, foods: foods && foods.length ? foods : null, off };
}

// A session that ran to its end counts by itself, even if nothing looked at the state in between.
function cleanStudy(s, out, now) {
  const oldest = T.addDays(T.dateKey(now), -20);
  for (const [key, n] of Object.entries(s.studyLog && typeof s.studyLog === 'object' ? s.studyLog : {})) if (/^\d{4}-\d{2}-\d{2}$/.test(key) && key >= oldest && Number.isFinite(n) && n > 0) out.studyLog[key] = Math.round(n);
  const start = s.study && T.parseTime(s.study.startedAt);
  const minutes = s.study && s.study.minutes;
  if (!start || !Number.isFinite(minutes) || minutes <= 0 || minutes > 240 || start > now) return;
  const end = new Date(start.getTime() + minutes * 60000);
  if (end > now) out.study = { startedAt: start.toISOString(), minutes };
  else if (now - end < 2 * T.DAY_MS) {
    const key = T.dateKey(start);
    out.studyLog[key] = (out.studyLog[key] || 0) + minutes;
    out.game = G.gain(out.game, minutes, end);
  }
}

function cleanState(raw, now) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const today = T.dateKey(now);
  const out = { tab: 'main', tabAt: null, style: null, awake: null, done: {}, lastDone: null, badStyles: {}, play: null, settings: cleanSettings(s.settings), game: G.cleanGame(s.game), study: null, studyLog: {}, food: null, hidden: null, auto: null };
  // Switches from the app: what the user allowed, and whether taps should open the app instead.
  for (const k of FLAGS) out[k] = s[k] === true;
  cleanStudy(s, out, now);
  if (s.food && s.food.date === today && s.food.pick) out.food = { date: today, n: Number.isInteger(s.food.n) ? s.food.n : 1, pick: String(s.food.pick) };
  if (typeof s.hidden === 'string') out.hidden = s.hidden; // the special view 換風格 took away
  if (s.auto && s.auto.date === today && s.auto.name) out.auto = { date: today, name: String(s.auto.name) };
  const tabAt = T.parseTime(s.tabAt);
  // The tools page stays open while the study timer runs.
  if (TABS.includes(s.tab) && tabAt && now - tabAt >= 0 && (now - tabAt < TAB_MINUTES * 60000 || (s.tab === 'tools' && out.study))) Object.assign(out, { tab: s.tab, tabAt: tabAt.toISOString() });
  if (s.style && s.style.date === today && Number.isInteger(s.style.n)) out.style = { date: today, n: s.style.n };
  if (s.awake === today) out.awake = today;
  const tapped = T.parseTime(s.tappedAt);
  if (tapped && now - tapped >= 0 && now - tapped < TAP_SECONDS * 1000) out.tappedAt = s.tappedAt;
  if (s.play && s.play.date === today && Number.isInteger(s.play.n) && T.parseTime(s.play.at) && now - T.parseTime(s.play.at) < TAB_MINUTES * 60000) out.play = s.play;
  for (const [id, at] of Object.entries(s.done && typeof s.done === 'object' ? s.done : {})) {
    const t = T.parseTime(at);
    // Reminders are read from the iPhone every time, so there the tick only has to last as long as 復原:
    // if completing it failed, or it repeats, it comes back.
    if (t && now - t < (id.startsWith('rem:') ? UNDO_MINUTES * 60000 : KEEP_DONE_DAYS * T.DAY_MS)) out.done[id] = at;
  }
  const l = s.lastDone;
  const lastAt = l && T.parseTime(l.at);
  if (lastAt && out.done[l.id] && now - lastAt >= 0 && now - lastAt < UNDO_MINUTES * 60000) out.lastDone = { id: String(l.id), at: l.at };
  for (const [k, until] of Object.entries(s.badStyles && typeof s.badStyles === 'object' ? s.badStyles : {})) if (String(until) >= today) out.badStyles[k] = until;
  return out;
}

// opts: { foods: names to choose from, view: id of the special view on screen }
// → { state, refresh, complete, reopen, study } — refresh: refetch live data; complete / reopen: the id of an
// iPhone reminder to tick off, or to bring back; study: the end of the session to ring at, or null to cancel.
function applyAction(state, action, now, opts = {}) {
  const id = String((action && action.id) || '');
  const next = { ...state, done: { ...state.done } };
  const today = T.dateKey(now);
  if (id.startsWith('tab:')) {
    const tab = id.slice(4);
    if (TABS.includes(tab)) Object.assign(next, { tab, tabAt: tab === 'main' ? null : now.toISOString() });
    return { state: next };
  }
  if (id === 'style:next') {
    // In the dim night view the first tap brings back today's style; further taps change it.
    if (T.parts(now).minutes < NIGHT_END && state.awake !== today) next.awake = today;
    // The same for a special view (time to go, train ticket): the first tap only puts it away.
    else if (opts.view && state.hidden !== opts.view) next.hidden = opts.view;
    else next.style = { date: today, n: (state.style && state.style.date === today ? state.style.n : 0) + 1 };
    Object.assign(next, { tab: 'main', tabAt: null, play: null });
    return { state: next };
  }
  if (id === 'play:next' || id === 'play:prev') {
    const n = (state.play ? state.play.n : 0) + (id === 'play:next' ? 1 : -1);
    next.play = n > 0 ? { date: today, n, at: now.toISOString() } : null;
    return { state: next };
  }
  if (id.startsWith('done:')) {
    const item = id.slice(5);
    if (!state.done[item]) next.game = G.gain(state.game || G.emptyGame(), G.xpFor(item), now);
    next.done[item] = now.toISOString();
    next.lastDone = { id: item, at: now.toISOString() };
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, complete: item.startsWith('rem:') ? item.slice(4) : null };
  }
  if (id === 'undo') {
    const last = state.lastDone && state.lastDone.id;
    if (!last) return { state: next };
    delete next.done[last];
    if (state.game) next.game = G.gain(state.game, -G.xpFor(last), now);
    next.lastDone = null;
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, reopen: last.startsWith('rem:') ? last.slice(4) : null };
  }
  if (/^study:\d{1,3}$/.test(id)) {
    const minutes = Math.min(240, Math.max(1, Number(id.slice(6))));
    next.study = { startedAt: now.toISOString(), minutes };
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, study: new Date(now.getTime() + minutes * 60000) };
  }
  if (id === 'study:stop') {
    const start = state.study && T.parseTime(state.study.startedAt);
    const spent = start ? Math.floor((now - start) / 60000) : 0;
    next.study = null;
    if (spent >= 1) {
      next.studyLog = { ...state.studyLog, [today]: ((state.studyLog || {})[today] || 0) + spent };
      next.game = G.gain(state.game || G.emptyGame(), spent, now);
    }
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, study: null };
  }
  if (id === 'food:next') {
    const before = state.food && state.food.date === today ? state.food : null;
    const pick = pickFood(opts.foods || [], before && before.pick, now);
    next.food = pick ? { date: today, n: (before ? before.n : 0) + 1, pick } : null;
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next };
  }
  if (id === 'refresh') return { state: next, refresh: true };
  return { state: next };
}

module.exports = { TABS, SWITCHES, NIGHT_END, cleanState, cleanSettings, applyAction };
}, {"../lib/time":"src/lib/time.js","./game":"src/widget/game.js","./tools":"src/widget/tools.js"}],

"src/widget/stocks.js": [function (module, exports, require) {
'use strict';
// Taiwan stock watchlist via the TWSE MIS API (called from the phone).
// Information only: no buy/sell suggestions, signals or scores anywhere.

const T = require('../lib/time');

const MIS_BASE = 'https://mis.twse.com.tw/stock/api/getStockInfo.jsp';

function symbolsOf(watchlist) {
  const out = [];
  const seen = new Set();
  const add = (s, theme) => {
    if (!s || !s.code) return;
    const key = `${s.market || 'tse'}_${s.code}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ code: s.code, name: s.name, market: s.market || 'tse', theme: theme || null, key });
  };
  (watchlist.pinned || []).forEach((s) => add(s));
  (watchlist.themes || []).forEach((t) => (t.stocks || []).forEach((s) => add(s, t.name)));
  if (watchlist.index) add(watchlist.index);
  return out;
}

// One request for every symbol: ex_ch=tse_2330.tw|otc_4768.tw|tse_t00.tw
function misUrl(watchlist, nowMs) {
  const ch = symbolsOf(watchlist).map((s) => `${s.key}.tw`).join('|');
  return `${MIS_BASE}?ex_ch=${encodeURIComponent(ch)}&json=1&delay=0${nowMs ? `&_=${nowMs}` : ''}`;
}

function toNum(s) {
  if (s == null) return null;
  const n = parseFloat(String(s).replace(/,/g, ''));
  return isFinite(n) ? n : null;
}

// First positive price from "2415.0000_2410.0000_2405.0000_"
function firstLevel(s) {
  for (const part of String(s || '').split('_')) {
    const n = toNum(part);
    if (n != null && n > 0) return n;
  }
  return null;
}

function parseQuote(row) {
  const prev = toNum(row.y);
  let price = toNum(row.z);
  let priceSource = 'trade';
  if (price == null || price <= 0) {
    // z = "-" (no trade yet in this interval): fall back to best bid / ask, then yesterday's close.
    price = firstLevel(row.b);
    priceSource = 'bid';
    if (price == null) { price = firstLevel(row.a); priceSource = 'ask'; }
    if (price == null) { price = prev; priceSource = 'prev'; }
  }
  const change = price != null && prev ? price - prev : null;
  const d = String(row.d || '');
  // MIS gives today's limit prices: u = 漲停價, w = 跌停價. Only an actual trade counts.
  const up = toNum(row.u);
  const down = toNum(row.w);
  let limit = null;
  if (priceSource === 'trade' && price != null) {
    if (up && Math.abs(price - up) < 1e-6) limit = 'up';
    else if (down && Math.abs(price - down) < 1e-6) limit = 'down';
  }
  return {
    code: row.c,
    misName: row.n,
    market: row.ex,
    price,
    priceSource,
    prev,
    change,
    changePct: change != null && prev ? (change / prev) * 100 : null,
    limit,
    open: toNum(row.o),
    high: toNum(row.h),
    low: toNum(row.l),
    volume: toNum(row.v),
    dateKey: /^\d{8}$/.test(d) ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null,
    time: row.t || null,
  };
}

function parseMis(json) {
  const map = {};
  for (const row of (json && json.msgArray) || []) {
    if (!row || !row.c) continue;
    map[row.c] = parseQuote(row);
  }
  return map;
}

function latestDate(quotes) {
  return Object.values(quotes).map((q) => q.dateKey).filter(Boolean).sort().pop() || null;
}

// { open, dateKey, label } — "盤中 10:35" or "收盤 10/21（三）"
function marketStatus(now, quotes) {
  const p = T.parts(now);
  const dateKey = latestDate(quotes || {});
  const weekday = p.weekday >= 1 && p.weekday <= 5;
  const open = weekday && dateKey === p.dateKey && p.minutes >= 9 * 60 && p.minutes <= 13 * 60 + 30;
  // Before the opening bell the exchange may already send today's date with yesterday's prices.
  const early = dateKey === p.dateKey && p.minutes < 9 * 60;
  const todayTraded = dateKey === p.dateKey && !early;
  let label = '';
  if (early) label = '還沒開盤';
  else if (open) label = `盤中 ${T.hm(now)}`;
  else if (dateKey) label = todayTraded ? '今日收盤' : `收盤 ${T.mdw(dateKey)}`;
  return { open, todayTraded, dateKey, label };
}

function withNames(watchlist, quotes) {
  const out = {};
  for (const s of symbolsOf(watchlist)) {
    const q = quotes[s.code];
    if (q) out[s.code] = { ...q, name: s.name || q.misName, theme: s.theme };
  }
  return out;
}

// Theme row: average change and the biggest gainer / loser.
function themeSummary(theme, quotes, metric = (q) => q.changePct) {
  const rows = (theme.stocks || [])
    .map((s) => ({ s, q: quotes[s.code] }))
    .filter((x) => x.q && metric(x.q) != null)
    .map((x) => ({ code: x.s.code, name: x.s.name, value: metric(x.q), limit: x.q.limit || null }));
  if (!rows.length) return { name: theme.name, count: 0, avg: null, top: null, bottom: null };
  const avg = rows.reduce((a, r) => a + r.value, 0) / rows.length;
  const top = rows.reduce((a, b) => (b.value > a.value ? b : a));
  const bottom = rows.reduce((a, b) => (b.value < a.value ? b : a));
  return { name: theme.name, count: rows.length, avg, top, bottom: rows.length > 1 ? bottom : null };
}

// Local history of daily closes, used for the weekend "this week" view.
function updateHistory(history, quotes, keepDays = 15) {
  const h = {};
  // Keep only well-formed days from the stored history.
  if (history && typeof history === 'object' && !Array.isArray(history)) {
    for (const [k, v] of Object.entries(history)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') h[k] = v;
  }
  for (const q of Object.values(quotes || {})) {
    if (!q.dateKey || q.price == null) continue;
    h[q.dateKey] = { ...(h[q.dateKey] || {}), [q.code]: { close: q.price, prev: q.prev } };
  }
  const keys = Object.keys(h).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - keepDays))) delete h[k];
  return h;
}

// Change since last week's close (%), or null when the history doesn't cover it.
function weeklyChange(history, code, refKey) {
  if (!history || typeof history !== 'object') return null;
  const monday = T.weekStart(refKey);
  const keys = Object.keys(history).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && history[k] && history[k][code]).sort();
  const thisWeek = keys.filter((k) => k >= monday && k <= refKey);
  if (!thisWeek.length) return null;
  const last = history[thisWeek[thisWeek.length - 1]][code].close;
  const before = keys.filter((k) => k < monday).pop();
  let base = before ? history[before][code].close : null;
  if (base == null && T.weekdayOf(thisWeek[0]) === 1) base = history[thisWeek[0]][code].prev;
  if (!base || last == null) return null;
  return ((last - base) / base) * 100;
}

// "2,420" / "341.5" / "46,887.77"
function formatPrice(n) {
  if (n == null) return '—';
  const fixed = Math.abs(n) >= 1000 && Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2).replace(/\.?0+$/, '');
  const [i, f] = fixed.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? `.${f}` : '');
}

// "▲0.62%" / "▼1.73%" / "0.00%"
function formatPct(p, digits = 2) {
  if (p == null) return '—';
  const v = Math.abs(p).toFixed(digits);
  if (Number(v) === 0) return `${(0).toFixed(digits)}%`;
  return `${p > 0 ? '▲' : '▼'}${v}%`;
}

// Taiwan convention: red = up, green = down.
function trendColor(p) {
  if (p == null || Math.abs(p) < 0.005) return 'secondary';
  return p > 0 ? 'up' : 'down';
}

// "漲停" / "跌停" (Taiwan convention: limit up red, limit down green), or null.
function limitText(limit) {
  return limit === 'up' ? '漲停' : limit === 'down' ? '跌停' : null;
}

function formatVolume(v) {
  if (v == null) return '—';
  if (v >= 10000) return `${(v / 10000).toFixed(1)} 萬張`;
  return `${formatPrice(Math.round(v))} 張`;
}

module.exports = {
  MIS_BASE,
  symbolsOf,
  misUrl,
  parseQuote,
  parseMis,
  marketStatus,
  withNames,
  themeSummary,
  updateHistory,
  weeklyChange,
  formatPrice,
  formatPct,
  trendColor,
  limitText,
  formatVolume,
};
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/styles/aurora.js": [function (module, exports, require) {
'use strict';
// 極光: a full-bleed northern sky (art/aurora-N.jpg, made by scripts/art/aurora.py) behind a huge,
// ultra-light clock. Every appearance brings another sky: other colours, other curtains, other land.
// All text is native; the pictures are dark where it sits, and a gradient stands in without them.

const { estimate, clip } = require('../draw');
const { brief, itemName, CJK_RE } = require('./shorten');

// accent: the timer and small marks; glow: the light around the number; sky: the stand-in for the
// picture, top to bottom; page: background of the opened pages.
const SKIES = [
  {
    art: 'aurora-1.jpg', accent: '#7CFFD0', glow: '#5CFFC8',
    sky: [[0, '#080A20'], [0.2, '#0E2040'], [0.38, '#0F6468'], [0.53, '#22B98A'], [0.575, '#0B3038'], [0.7, '#051418'], [1, '#02070B']],
    page: ['#0A1230', '#0D3B4A', '#06161C'],
  },
  {
    art: 'aurora-2.jpg', accent: '#FFB3E0', glow: '#FF8AD8',
    sky: [[0, '#0D0826'], [0.2, '#34145E'], [0.38, '#8A35B0'], [0.52, '#D85AB4'], [0.575, '#2E1840'], [0.7, '#120920'], [1, '#05030B']],
    page: ['#1A0F3C', '#4A2064', '#120A22'],
  },
  {
    art: 'aurora-3.jpg', accent: '#9BE6FF', glow: '#6CCBFF',
    sky: [[0, '#050A1C'], [0.2, '#0B2456'], [0.36, '#1E66C4'], [0.46, '#58BFEA'], [0.51, '#123C5E'], [0.62, '#21485C'], [1, '#06121B']],
    page: ['#081433', '#14486E', '#081822'],
  },
  {
    art: 'aurora-4.jpg', accent: '#FFD07A', glow: '#C8FF9A',
    sky: [[0, '#171008'], [0.2, '#4A3A16'], [0.36, '#3F8A44'], [0.48, '#2FB872'], [0.54, '#12302A'], [0.62, '#0A1C18'], [1, '#040C0C']],
    page: ['#1C170C', '#1E4A34', '#07140F'],
  },
  {
    art: 'aurora-5.jpg', accent: '#9CFFB4', glow: '#FF7A72',
    sky: [[0, '#1C0612'], [0.2, '#7A1626'], [0.38, '#C8433F'], [0.48, '#45B56A'], [0.54, '#14302C'], [0.62, '#0A1416'], [1, '#05090B']],
    page: ['#2C0A18', '#4E1C28', '#0A1614'],
  },
];
const SIDE = 20; // text margin; the buttons sit a little further out, following the widget's corner
const BEARING = 6; // empty space left of a digit this big, taken off so it lines up with the text
const ROOM = 312; // points for one line of facts on the user's phone

const skyOf = (env) => SKIES[(env.day || 0) % SKIES.length];
const barLook = (s) => ({ bg: ['#FFFFFF', 0.12], fg: ['#FFFFFF', 0.9], onBg: s.accent, onFg: '#06121A' });

function skin(ui, env) {
  const s = skyOf(env);
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(s.page[0])], [0.5, c(s.page[1])], [1, c(s.page[2])]]),
    card: c('#FFFFFF', 0.09), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.72), ter: c('#FFFFFF', 0.5), accent: c(s.accent), bar: barLook(s),
  };
}

// ---------------------------------------------------------------- facts

// "今天 14:00" / "明天" / "5 天後" / "約 5 天後"
function whenOf(i) {
  if (i.overdue) return '已過期';
  if (i.until) return i.until;
  if (i.days >= 2) return `${i.tentative ? '約 ' : ''}${i.days} 天後`;
  return `${i.tentative ? '可能' : ''}${i.days ? '明天' : '今天'}${i.time ? ` ${i.time}` : ''}`;
}

const wxColor = (icon) => (/rain|drizzle|bolt|snow/.test(icon) ? '#9FD8FF' : /sun|moon/.test(icon) ? '#FFE08A' : '#E3EAF2');

// Weather, then what comes next: as many as fit in one line without squeezing their names.
function factsOf(f, courses) {
  const wx = f.weather && { icon: f.weather.icon, text: f.weather.range, mark: f.weather.need ? '帶傘' : '', tab: 'weather', label: '天氣' };
  const note = f.notice && f.noticeCount ? { icon: 'megaphone.fill', text: brief(f.notice.short, 4.6, courses), url: f.notice.url, tab: 'agenda', label: '公告' } : null;
  const one = (i, max) => ({ text: itemName(i, max, courses), max, when: whenOf(i), hot: i.color === 'red' ? 'red' : i.color === 'orange' && i.days <= 1 ? 'orange' : '', url: i.url, tab: i.tab, label: i.title });
  const width = (x) => estimate(x.text, 12.5, 'medium') + (x.icon ? 18 : 0) + (x.mark ? 5 + estimate(x.mark, 12.5, 'semibold') : 0) + (x.when ? 5 + estimate(x.when, 12.5, 'semibold') : 0);
  const total = (list) => list.reduce((a, x) => a + width(x), 0) + (list.length - 1) * 15;
  const items = f.items;
  for (const [n, max] of [[3, 5.2], [2, 7], [2, 5.2], [2, 4.2], [1, 12]]) {
    const picked = items.slice(0, n).map((i) => one(i, max));
    if (picked.length < Math.min(n, items.length)) continue;
    const list = [wx, ...picked].filter(Boolean);
    if (!picked.every((x) => estimate(x.text, 1, 'medium') <= x.max + 0.3) || total(list) > ROOM) continue;
    if (note && items.length < 3 && total([...list, note]) <= ROOM) list.push(note);
    return list;
  }
  const first = items.slice(0, 1).map((i) => { const x = one(i, 9); return { ...x, text: clip(x.text, 130, 12.5, 'medium') }; });
  return [wx, ...first, !items.length && note].filter(Boolean);
}

// ---------------------------------------------------------------- picture

// Size of the big number: a time like "09:10" fills the line; "明天" is as tall as the digits.
function bigSize(h) {
  const room = ROOM - (h.unit ? 40 : 0);
  return Math.min(CJK_RE.test(h.big) ? 88 : 112, Math.floor(room / Math.max(0.1, estimate(h.big, 1, 'light'))));
}

// Has a real start and end, so "how far along" means something.
const underWay = (h) => h.kind === 'now' || h.kind === 'term' || h.progressLabel === '考試時間' || h.progressLabel === '下課空檔';

function render(ui, f, env) {
  const { c } = ui;
  const s = skyOf(env);
  const h = f.hero;
  const courses = env.ctx.courses && env.ctx.courses.courses;
  const white = c('#FFFFFF');
  const soft = { color: c('#000000', 0.55), radius: 3, y: 0.5 }; // keeps small text clear of bright rays
  const w = new ui.sc.ListWidget();
  w.setPadding(0, 0, 0, 0);
  const img = env.art[s.art];
  if (img) w.backgroundImage = img;
  else w.backgroundGradient = ui.gradient(s.sky.map(([at, hex]) => [at, c(hex)]));

  // Top line: what the number is about; date and temperature on the right.
  const top = ui.row(w, { pad: [17, SIDE, 0, SIDE], gap: 6 });
  ui.icon(top, h.icon, 15, white);
  ui.text(top, h.label, 13, white, { weight: 'semibold', shadow: soft });
  ui.fill(top);
  ui.text(top, f.date, 13, c('#FFFFFF', 0.88), { weight: 'medium', shadow: soft });
  if (f.temp) {
    const t = ui.row(top, { gap: 3 });
    if (f.tempIcon) ui.icon(t, f.tempIcon, 13, c('#FFFFFF', 0.88));
    ui.text(t, f.temp, 13, c('#FFFFFF', 0.88), { weight: 'medium', shadow: soft });
    ui.tap(t, { url: env.link('weather') }, '天氣');
  }

  // The number high in the sky, the name over the dark land; the whole area opens the hero.
  const mid = ui.col(w, { bg: c('#000000', 0.01) });
  ui.tap(mid, { url: h.url || env.link(h.tab) }, h.title);
  const num = ui.row(mid, { align: 'bottom', gap: 6, pad: [CJK_RE.test(h.big) ? 14 : 0, SIDE - BEARING, 0, SIDE] });
  const glow = { color: c(s.glow, 0.75), radius: 11 };
  ui.text(num, h.big, bigSize(h), white, { weight: 'thin', scale: 0.6, shadow: glow }); // SF's thin is the mock-up's extra-light
  if (h.unit) {
    const u = ui.col(num, { pad: [0, 0, 21, 0] });
    ui.text(u, h.unit, 28, white, { weight: 'light', shadow: glow });
  }
  ui.fill(num);
  ui.fill(mid);
  const names = ui.row(mid, { align: 'bottom', gap: 10, pad: [0, SIDE, 0, SIDE] });
  const clockW = h.target ? Math.ceil(ui.timerWidth(h.target, env.now, 19) * 0.9) : 0;
  const title = brief(h.title, 9.4, courses, 'bold');
  // A title that would have to shrink a lot gets two smaller lines instead.
  const tight = estimate(title, 23, 'bold') * 0.7 > ROOM - clockW - 10;
  ui.text(names, title, tight ? 18 : 23, white, { weight: 'bold', lines: tight ? 2 : 1, scale: tight ? 0.8 : 0.62, shadow: soft });
  ui.fill(names);
  if (h.target) ui.timer(names, h.target, env.now, 19, c(s.accent), { weight: 'light', design: 'Rounded', w: clockW, h: 25 });
  ui.space(mid, 3);
  const where = ui.row(mid, { gap: 10, pad: [0, SIDE, 0, SIDE] });
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.when;
  const right = h.target ? h.verb : h.place ? h.when : h.kind === 'term' && h.progress > 0.01 ? h.progressLabel : '';
  if (place) ui.text(where, clip(place, (ROOM - (right ? estimate(right, 12) + 12 : 0)) / 0.8, 13), 13, c('#FFFFFF', 0.78), { scale: 0.7 });
  ui.fill(where);
  if (right) ui.text(where, right, 12, c('#FFFFFF', 0.66));

  // Hairline, then a few facts. While something is under way (a class, a break, the holidays) the
  // line fills up like a comet's trail: a gradient, so it needs no measuring.
  const low = ui.col(w, { pad: [11, SIDE, 0, SIDE] });
  const p = underWay(h) ? Math.min(1, Math.max(0, h.progress)) : 0;
  const rest = c('#FFFFFF', 0.2);
  const rule = p > 0.02
    ? ui.row(low, { h: 2, r: 1, gradient: ui.gradient([[0, c(s.accent, 0.12)], [p, c(s.accent)], [Math.min(1, p + 0.001), rest], [1, rest]], 'h') })
    : ui.row(low, { h: 1, bg: rest });
  ui.fill(rule);
  ui.space(low, p > 0.02 ? 9 : 10);
  const facts = ui.row(low, { h: 17 });
  const list = factsOf(f, courses);
  const HOT = { red: c('#FF9A94'), orange: c('#FFC98A'), '': white };
  if (!list.length) ui.text(facts, '接下來沒有別的安排', 12.5, c('#FFFFFF', 0.7));
  list.forEach((x, k) => {
    if (k) ui.fill(facts);
    const q = ui.row(facts, { gap: 5 });
    if (x.icon) ui.icon(q, x.icon, 13, c(x.tab === 'weather' ? wxColor(x.icon) : s.accent));
    ui.text(q, x.text, 12.5, c('#FFFFFF', 0.86), { weight: 'medium', scale: 0.8 });
    if (x.mark) ui.text(q, x.mark, 12.5, c('#9FD8FF'), { weight: 'semibold', scale: 0.8 });
    if (x.when) ui.text(q, x.when, 12.5, HOT[x.hot], { weight: 'semibold', scale: 0.8 });
    ui.tap(q, { url: x.url || env.link(x.tab) }, x.label);
  });
  if (list.length < 2) ui.fill(facts);

  const foot = ui.col(w, { pad: [11, 12, 12, 12] });
  env.bar(foot, barLook(s));
  return w;
}

module.exports = { art: (f, env) => [skyOf(env).art], skin, render, factsOf, SKIES };
}, {"../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/bay.js": [function (module, exports, require) {
'use strict';
// 西子灣: the view from the campus seawall, painted ahead of time for every part of the day
// (scripts/art/bay.py). Which picture is shown follows the real sunrise, sunset and weather; every
// word on it is native text, over the sky at the top and on the dark seawall at the bottom.

const T = require('../../lib/time');
const { estimate, clip } = require('../draw');
const { brief, itemName, whenShort, em } = require('./shorten');

const VERSION = 1; // same number as in bay.py; the phone keeps a picture for ever under its name
const RISE = 6 * 60 + 30; // when the forecast is missing
const SET = 17 * 60 + 30;

// Colours for the pages, and for the widget while its picture isn't on the phone yet.
// sky: top, middle, just above the sea; sea: far, near; wall: rim, face.
const SCENES = {
  night: { sky: ['#040819', '#0B1635', '#22365F'], sea: ['#182850', '#080E20'], wall: ['#131828', '#06080F'], accent: '#FFD58A' },
  predawn: { sky: ['#0D143B', '#2B3770', '#7C7393'], sea: ['#4A5080', '#171E42'], wall: ['#1D2138', '#0B0E1B'], accent: '#C9B8F0' },
  dawn: { sky: ['#28376C', '#6D6290', '#8E6C92'], sea: ['#6F7DA6', '#35507C'], wall: ['#2C3452', '#121828'], accent: '#FFB9C4' },
  sunrise: { sky: ['#264E8A', '#4C6FA4', '#8A7FA4'], sea: ['#8E8FAE', '#2E6488'], wall: ['#383A50', '#151926'], accent: '#FFC9A3' },
  morning: { sky: ['#184E8E', '#2164A6', '#3079B6'], sea: ['#3E86B4', '#125C80'], wall: ['#304656', '#15222D'], accent: '#8ED8FF' },
  noon: { sky: ['#0C4A92', '#1160AC', '#1E77BC'], sea: ['#2C86BE', '#0A6090'], wall: ['#2A4A5E', '#12242F'], accent: '#7FE0F5' },
  afternoon: { sky: ['#234F82', '#2C6194', '#4580AC'], sea: ['#6A8CA0', '#275A74'], wall: ['#34434E', '#172129'], accent: '#FFE3A3' },
  golden: { sky: ['#31447A', '#545F8C', '#8A748C'], sea: ['#A08678', '#4A5068'], wall: ['#3D3648', '#17141F'], accent: '#FFD07A' },
  lowsun: { sky: ['#1F1A4E', '#6A2F6C', '#C25A62'], sea: ['#C06A58', '#4A2850'], wall: ['#301F42', '#130C1E'], accent: '#FFB760' },
  sunset: { sky: ['#181445', '#572867', '#AF4662'], sea: ['#AE4E54', '#3A1E4C'], wall: ['#2A1A3C', '#100A1B'], accent: '#FFA45C' },
  lastlight: { sky: ['#12123E', '#432561', '#8E3C64'], sea: ['#8C3E54', '#2C1A46'], wall: ['#221738', '#0D0918'], accent: '#FF9466' },
  dusk: { sky: ['#0D1036', '#30275E', '#6C4070'], sea: ['#5E3A64', '#1C183E'], wall: ['#1B1733', '#0A0916'], accent: '#F79AA6' },
  blue: { sky: ['#081238', '#1B326C', '#6A7099'], sea: ['#4A5E92', '#122046'], wall: ['#16243F', '#080E1B'], accent: '#FFC58C' },
  evening: { sky: ['#060D2A', '#0F2150', '#3A5488'], sea: ['#263E70', '#0A1430'], wall: ['#131C32', '#070B16'], accent: '#FFD58A' },
  cloudy: { sky: ['#3A4751', '#4C5A65', '#6C7981'], sea: ['#7C8C92', '#34525C'], wall: ['#343D45', '#151A20'], accent: '#D5E3E8' },
  rain: { sky: ['#2A333C', '#3B4852', '#5E6D74'], sea: ['#66767C', '#324A52'], wall: ['#2A333A', '#10151A'], accent: '#FFCB63' },
  cloudynight: { sky: ['#0B0E1A', '#171D2E', '#343849'], sea: ['#2A3044', '#0C111F'], wall: ['#161A26', '#080A10'], accent: '#FFD58A' },
  rainnight: { sky: ['#090D17', '#131B2A', '#2C3548'], sea: ['#242D40', '#0A101C'], wall: ['#151C28', '#070B11'], accent: '#FFC45E' },
};
const fileOf = (scene) => `bay-${scene}-${VERSION}.jpg`;

// ---------------------------------------------------------------- which scene

// First minute of each scene on a clear day, from sunrise and sunset (minutes after midnight). A picture
// stays on the screen for about a quarter of an hour, so the quick ones start a little early.
function timetable(rise, set) {
  const mid = (rise + set) / 2;
  return [
    [rise - 80, 'predawn'], [rise - 38, 'dawn'], [rise - 10, 'sunrise'], [rise + 45, 'morning'], [mid - 75, 'noon'], [mid + 90, 'afternoon'], [set - 105, 'golden'],
    [set - 42, 'lowsun'], [set - 17, 'sunset'], [set - 4, 'lastlight'], [set + 9, 'dusk'], [set + 27, 'blue'], [set + 55, 'evening'], [set + 240, 'night'],
  ];
}

// WMO codes, see describeCode in weather.js. Snow doesn't happen here; a grey sky is close enough.
const isWet = (c) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
const isGrey = (c) => c === 3 || c === 45 || c === 48 || (c >= 71 && c <= 77) || c === 85 || c === 86;

const minuteOf = (d) => (d && typeof d.getTime === 'function' && !Number.isNaN(d.getTime()) ? T.parts(d).minutes : null);

/** (now, sunrise, sunset: Date | null, WMO weather code | null) → name of a scene. Only times of day count. */
function sceneAt(now, sunrise, sunset, code) {
  const m = T.parts(now).minutes;
  let [rise, set] = [minuteOf(sunrise), minuteOf(sunset)];
  if (rise == null || set == null || set - rise < 6 * 60) [rise, set] = [RISE, SET];
  if (isWet(code) || isGrey(code)) {
    const light = m >= rise - 25 && m < set + 15;
    return `${isWet(code) ? 'rain' : 'cloudy'}${light ? '' : 'night'}`;
  }
  return timetable(rise, set).reduce((scene, [from, name]) => (m >= from ? name : scene), 'night');
}
/** The same, as the file name of the picture: "bay-noon-1.jpg". */
const pictureAt = (...a) => fileOf(sceneAt(...a));

// { rise, set, next }: today's times or null; next = { up, at } is the coming sunrise or sunset, if known.
function sunOf(ctx) {
  const days = (ctx.weather && ctx.weather.wx && ctx.weather.wx.days) || [];
  const day = (key) => days.find((d) => d.key === key) || {};
  const today = day(ctx.today);
  const rise = today.sunrise || (ctx.sun && ctx.sun.sunrise) || null;
  const set = today.sunset || (ctx.sun && ctx.sun.sunset) || null;
  const next = [[true, rise], [false, set], [true, day(ctx.tomorrow).sunrise]].find(([, at]) => at && at > ctx.now);
  return { rise, set, next: next ? { up: next[0], at: next[1] } : null };
}

// The weather code of this moment: the last observation while it is fresh, else the forecast for this hour.
function codeNow(ctx) {
  const wx = ctx.weather && ctx.weather.wx;
  if (!wx) return null;
  const c = wx.current;
  if (c && c.code != null && c.time && Math.abs(ctx.now - c.time) < 90 * 60000) return c.code;
  const h = wx.hours.find((x) => ctx.now - x.time >= 0 && ctx.now - x.time < 3600000);
  return h ? h.code : null;
}

function sceneOf(ctx) {
  const s = sunOf(ctx);
  return sceneAt(ctx.now, s.rise, s.set, codeNow(ctx));
}

function art(f, env) {
  return [fileOf(sceneOf(env.ctx))];
}

// ---------------------------------------------------------------- words

const SMALL = 12;
const GAP = 13;

function sunLine(ctx) {
  const { next } = sunOf(ctx);
  if (!next) return ctx.focus.date; // never a made-up time
  return next.up ? `日出 ${T.hm(next.at)}` : `太陽 ${T.hm(next.at)} 下山`;
}

/** The line on the seawall: the weather, then as many of the coming things as fit into `room` points. */
function facts(f, room, courses) {
  const out = [];
  let used = 0;
  const add = (x) => {
    const w = (x.icon ? 17 : 0) + (x.name ? estimate(x.name, SMALL) + 4 : 0) + estimate(x.value, SMALL, 'semibold');
    if (used + w + (out.length ? GAP : 0) > room) return false;
    used += w + (out.length ? GAP : 0);
    out.push(x);
    return true;
  };
  const wx = f.weather;
  if (wx) add({ icon: wx.icon, name: wx.need ? wx.range : wx.day === '明天' ? '明天' : '', value: wx.need ? (wx.day === '明天' ? '明天帶傘' : '要帶傘') : wx.range, tab: 'weather', label: '天氣', hot: wx.need });
  const when = (i) => (i.overdue ? '已過期' : whenShort(i).replace(/^約 /, '約'));
  const fact = (i, name) => ({ name: name.replace(/^(寒假|暑假)開始$/, '$1'), value: when(i), url: i.url, tab: i.tab, label: i.title, hot: i.color === 'red' || i.overdue });
  const first = out.length;
  for (const i of f.items) {
    if (out.length >= first + 3) break;
    for (const max of [6.2, 5.2, 4.2]) {
      const name = itemName(i, max, courses);
      if (name && em(name) <= max + 0.6 && add(fact(i, name))) break;
    }
  }
  // Only things with long names: the first one, cut.
  if (out.length === first && f.items.length) {
    const i = f.items[0];
    add(fact(i, clip(itemName(i, 8, courses), room - used - GAP * 2 - estimate(when(i), SMALL, 'semibold'), SMALL)));
  }
  if (out.length < first + 2 && f.noticeCount) add({ name: '新公告', value: `${f.noticeCount} 則`, url: f.notice && f.notice.url, tab: 'agenda', label: '公告' });
  if (!out.length) out.push({ name: f.date, value: f.tag, tab: 'agenda', label: '行程' });
  return out;
}

// ---------------------------------------------------------------- widget

const barLook = (s) => ({ bg: ['#FFFFFF', 0.14], fg: ['#FFFFFF', 0.9], onBg: s.accent, onFg: s.wall[1] });

function skin(ui, env) {
  const { c } = ui;
  const s = SCENES[sceneOf(env.ctx)];
  return {
    bg: c(s.wall[1]), gradient: ui.gradient([[0, c(s.sky[0])], [0.5, c(s.sky[1])], [1, c(s.wall[1])]]), card: c('#FFFFFF', 0.11),
    text: c('#FFFFFF'), sec: c('#FFFFFF', 0.78), ter: c('#FFFFFF', 0.56), accent: c(s.accent), bar: barLook(s),
  };
}

// How far the words reach: they end before the sun while it is low (same widths as in bay_scenes.py).
const WIDE = 232;
const BESIDE_SUN = { golden: 204, lowsun: 195, sunset: 204, lastlight: 204 };
const iconColor = (name) => (/rain|drizzle|bolt/.test(name) ? '#9CCBFF' : /^(sun|moon)|cloud\.sun|cloud\.moon/.test(name) ? '#FFD98A' : '#DCE6EE');

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const h = f.hero;
  const scene = sceneOf(ctx);
  const s = SCENES[scene];
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const white = (a = 1) => c('#FFFFFF', a);
  const shade = (radius, a) => ({ color: c('#000000', a), radius, y: 1 });

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(s.sky[0]);
  const picture = env.art[fileOf(scene)];
  if (picture) w.backgroundImage = picture;
  else w.backgroundGradient = ui.gradient([[0, c(s.sky[0])], [0.34, c(s.sky[1])], [0.564, c(s.sky[2])], [0.566, c(s.sea[0])], [0.776, c(s.sea[1])], [0.779, c(s.wall[0])], [1, c(s.wall[1])]]);
  w.setPadding(13, 18, 12, 18); // top, left, bottom, right

  // What it is; on the right the sun and the temperature.
  const open = { url: h.url || env.link(h.tab) };
  const wide = BESIDE_SUN[scene] || WIDE;
  const top = ui.row(w, { h: 16 });
  const tag = ui.row(top, { gap: 5 });
  ui.tap(tag, open, h.title);
  ui.icon(tag, h.icon, 14, white());
  ui.text(tag, h.label, 13, white(), { weight: 'semibold', shadow: shade(4, 0.35) });
  ui.fill(top);
  const sky = ui.row(top, { gap: 9 });
  ui.tap(sky, { url: env.link('weather') }, '天氣');
  ui.text(sky, sunLine(ctx), SMALL, white(0.94), { shadow: shade(4, 0.35) });
  if (f.temp) ui.text(sky, f.temp, 13, white(), { weight: 'semibold', shadow: shade(4, 0.35) });

  // The big one, straight on the sky.
  const hero = ui.col(w, { w: wide });
  ui.tap(hero, open, h.title);
  const big = ui.row(hero, { align: 'bottom', gap: 5 });
  ui.text(big, h.big, /[^\d:]/.test(h.big) ? 56 : 64, white(), { weight: 'light', scale: 0.5, shadow: shade(12, 0.28) });
  if (h.unit) ui.text(ui.col(big, { pad: [0, 0, 11, 0] }), h.unit, 24, white(), { weight: 'regular', shadow: shade(8, 0.3) });
  ui.text(hero, brief(h.title, 18, courses, 'bold'), 18, white(), { weight: 'bold', scale: 0.6, shadow: shade(6, 0.4) });
  ui.space(hero, 2);
  const line = ui.row(hero, { h: 17, gap: 7 });
  let where = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target ? '' : h.when;
  const o = { weight: 'medium', shadow: shade(4, 0.4) };
  if (h.target) {
    const clock = ui.timerWidth(h.target, env.now, 13);
    const rest = wide - clock - estimate(h.verb, 13, 'medium') - 7 - 4;
    // "平常教室" is left out rather than making the room itself hard to read.
    if (h.placeNote && estimate(where, 13, 'medium') > rest / 0.8) where = h.place;
    if (where) ui.text(estimate(where, 13, 'medium') > rest ? ui.row(line, { w: Math.max(40, rest) }) : line, where, 13, white(), { ...o, scale: 0.65 });
    const count = ui.row(line, { gap: 4 });
    ui.timer(count, h.target, env.now, 13, white(), { ...o, w: clock });
    ui.text(count, h.verb, 13, white(), o);
  } else ui.text(line, where || h.progressLabel || f.date, 13, white(), { ...o, scale: 0.65 });
  ui.fill(w);

  // On the seawall: the weather and what comes next.
  const wall = ui.row(w, { h: 17 });
  const list = facts(f, 329 - 36, courses);
  list.forEach((x, n) => {
    if (n) { if (list.length > 2) ui.fill(wall); else ui.space(wall, 22); }
    const q = ui.row(wall, { gap: 4 });
    ui.tap(q, { url: x.url || env.link(x.tab) }, x.label);
    if (x.icon) ui.icon(q, x.icon, 13, c(iconColor(x.icon)));
    if (x.name) ui.text(q, x.name, SMALL, white(0.84));
    ui.text(q, x.value, SMALL, c(x.hot ? '#FFC36B' : '#FFFFFF'), { weight: 'semibold' });
  });
  if (list.length <= 2) ui.fill(wall);
  ui.space(w, 9);
  env.bar(w, barLook(s));
  return w;
}

module.exports = { art, skin, render, sceneAt, pictureAt, timetable, facts, sunLine, codeNow, SCENES, fileOf };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/bento-tiles.js": [function (module, exports, require) {
'use strict';
// The tiles under the headline of 資訊磚: which four, what they say, and the small instrument each
// one carries on its right: a calendar of dots, a clock, the sky, a gauge, the day's classes.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { formatPrice, formatPct, trendColor, limitText } = require('../stocks');
const { hueOf } = require('../pages/look');
const { brief, itemName } = require('./shorten');

// The picture an instrument is drawn on. It sits flush in the tile's upper right corner, so glows can
// run to the edge while the drawing itself keeps to RIGHT.
const ART = { w: 68, h: 52 };
const RIGHT = ART.w - 12;
const UP = '#FF6259'; // Taiwan: red = up, green = down
const DOWN = '#3BD671';
const RED = '#FF6A61';
const ORANGE = '#FFB340';

// ---------------------------------------------------------------- instruments (cv = canvas in points)

/** Weeks as rows of seven dots, Monday first. The way from today to the target is lit. */
function calendarDots(cv, c, hue, today, days) {
  const start = (T.weekdayOf(today) + 6) % 7; // today's column
  const rows = Math.max(3, Math.ceil((start + days + 1) / 7));
  if (rows > 5) return;
  const pitch = rows > 4 ? 6.4 : rows > 3 ? 7.2 : 8;
  const r = pitch * 0.28;
  const x0 = RIGHT - pitch * 6 - r;
  const y0 = 14 + r;
  for (let i = 0; i < rows * 7; i++) {
    const x = x0 + (i % 7) * pitch;
    const y = y0 + Math.floor(i / 7) * pitch;
    const d = i - start;
    if (d === days) { cv.circle(x, y, r + 2.4, c(hue, 0.25)); cv.circle(x, y, r + 0.9, c(hue)); } else if (d === 0) cv.circle(x, y, r + 0.3, c('#FFFFFF', 0.95));
    else cv.circle(x, y, r, c('#FFFFFF', d > 0 && d < days ? 0.45 : d < 0 ? 0.09 : 0.15));
  }
}

// A clock face with its marks. → turn (0–1, clockwise from 12) and distance to a point
function face(cv, c, x, y, r) {
  const p = (turn, len) => [x + Math.sin(turn * 2 * Math.PI) * len, y - Math.cos(turn * 2 * Math.PI) * len];
  cv.circle(x, y, r, c('#000000', 0.24));
  cv.circleLine(x, y, r - 0.5, c('#FFFFFF', 0.16), 1);
  return p;
}
function hand(cv, c, p, turn, len, width, color) {
  cv.line([['M', ...p(turn + 0.5, 2.4)], ['L', ...p(turn, len)]], color, width);
  cv.circle(...p(turn, len), width / 2, color);
}
function clock(cv, c, hue, time) {
  const [hh, mm] = time.split(':').map(Number);
  const r = 17;
  const p = face(cv, c, RIGHT - r, 13 + r, r);
  for (let i = 0; i < 12; i++) cv.line([['M', ...p(i / 12, r - 2.6)], ['L', ...p(i / 12, r - (i % 3 ? 4.1 : 5.6))]], c('#FFFFFF', i % 3 ? 0.3 : 0.75), 1);
  hand(cv, c, p, ((hh % 12) + mm / 60) / 12, 6.8, 2.6, c('#FFFFFF'));
  hand(cv, c, p, mm / 60, 10.6, 1.9, c(hue));
  cv.circle(...p(0, 0), 2, c(hue));
}

// Today's classes as arcs on a clock face (08:00–20:00 goes round once), with a hand for now.
function dayDial(cv, c, ctx) {
  const r = 19;
  const p = face(cv, c, RIGHT - r, 13 + r, r);
  const turn = (min) => (Math.min(20 * 60 - 1, Math.max(8 * 60, min)) % 720) / 720;
  const arc = (a, b, color, width) => { const n = Math.max(2, Math.ceil((b - a) / 12)); cv.line(Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...p(turn(a + ((b - a) * i) / n), r - 4.5)]), color, width); };
  for (let i = 0; i < 12; i++) cv.circle(...p(i / 12, r - 4.5), i % 3 ? 0.6 : 0.95, c('#FFFFFF', i % 3 ? 0.3 : 0.65));
  const now = ctx.p.minutes;
  for (const b of ctx.status.blocks) {
    const [a, z] = [Math.max(8 * 60, b.startMin), Math.min(20 * 60 - 1, b.endMin)];
    const hue = hueOf(b.course, ctx.courses);
    if (z - a < 5) continue;
    if (now > a) arc(a, Math.min(z, now), c(hue, 0.38), 5);
    if (now < z) arc(Math.max(a, now), z, c(hue), 5);
  }
  if (now >= 8 * 60 && now < 20 * 60) { hand(cv, c, p, turn(now), r - 3, 1.7, c('#FFFFFF')); cv.circle(...p(0, 0), 2, c('#FFFFFF')); }
}

const CLOUD = [[10, 19, 8], [19.5, 13, 11.5], [30, 17.5, 8.5]];
function cloud(cv, c, x, y, k, top, base) {
  const part = (dx, dy, color, s) => { for (const [a, b, r] of CLOUD) cv.circle(x + (a + dx) * k, y + (b + dy) * k, r * k * s, color); };
  part(0, 1.4, c(base), 1);
  cv.round(x + 2 * k, y + 17 * k, 36.5 * k, 11.4 * k, 5.7 * k, c(base));
  part(0, 0, c(top), 1);
  cv.round(x + 2 * k, y + 16 * k, 36.5 * k, 10.4 * k, 5.2 * k, c(top));
}
// Light around a disc. It stops before the picture's lower and left edge, or that edge would show.
function glow(cv, c, x, y, r, hex, a) {
  const reach = Math.min(ART.h - y, x, r * 3) - r;
  for (let i = 10; i > 0; i--) cv.circle(x, y, r + (i / 10) * reach, c(hex, a));
}
function sun(cv, c, x, y, r) {
  glow(cv, c, x, y, r, '#FFE27A', 0.045);
  cv.circle(x, y, r, c('#FFC93C'));
  cv.circle(x - r * 0.08, y - r * 0.1, r * 0.84, c('#FFDB62'));
}

// Sky colours behind the weather, and what is drawn in it.
const SKIES = [
  [/bolt/, ['#23264D', '#4A4378']], [/rain|drizzle|snow/, ['#1E3355', '#3C6187']], [/fog|smoke/, ['#3B4653', '#5A6876']], [/sun\.max|sun\.min/, ['#15519E', '#2E83CF']], [/sun|moon/, ['#1C4E8F', '#3F7DB8']], [/./, ['#33465E', '#55697F']],
];
const skyOf = (icon) => SKIES.find(([re]) => re.test(icon))[1];
function weatherArt(cv, c, icon) {
  const x = RIGHT - 42;
  const wet = /rain|drizzle|snow|bolt/.test(icon);
  if (/sun\.max|sun\.min/.test(icon)) { sun(cv, c, RIGHT - 20, 29, 11.5); return; }
  if (/moon/.test(icon) && !/cloud/.test(icon)) { cv.circle(RIGHT - 18, 31, 12.5, c('#E9EEF7')); return; }
  if (/sun|moon/.test(icon)) sun(cv, c, RIGHT - 13, 22, 9);
  const fog = /fog|smoke/.test(icon);
  cloud(cv, c, x, wet || fog ? 8 : 15, 1, /bolt|heavy/.test(icon) ? '#C3CDDB' : '#F4F8FD', /bolt|heavy/.test(icon) ? '#94A2B5' : '#C2D2E4');
  const drops = /heavy/.test(icon) ? 6 : /drizzle/.test(icon) ? 4 : 5;
  if (/snow/.test(icon)) for (let i = 0; i < 5; i++) cv.circle(x + 7 + i * 7, 42 + (i % 2) * 5, 1.5, c('#FFFFFF', 0.95));
  else if (wet) for (let i = 0; i < drops; i++) {
    const dx = x + 8 + (i * 27) / (drops - 1);
    const dy = 39.5 + (i % 2) * 4;
    const len = /drizzle/.test(icon) ? 3 : 5.5;
    if (/bolt/.test(icon) && i > 1 && i < 4) continue;
    cv.line([['M', dx, dy], ['L', dx - len * 0.36, dy + len]], c('#9ADCFF', 0.95), 1.7);
  }
  if (/bolt/.test(icon)) cv.fill([['M', x + 22, 33], ['L', x + 15, 43], ['L', x + 20, 43], ['L', x + 17, 51], ['L', x + 27, 40], ['L', x + 21.5, 40], ['L', x + 25, 33], ['Z']], c('#FFD23F'));
  if (fog) for (let i = 0; i < 3; i++) cv.round(x + 2 + i * 3, 39.5 + i * 4.2, 34 - i * 5, 2, 1, c('#FFFFFF', 0.6 - i * 0.12));
}

// Sunset or sunrise over the sea.
function seaArt(cv, c) {
  const x = RIGHT - 22;
  const y = 29;
  glow(cv, c, x, y, 13, '#FFD08A', 0.05);
  cv.circle(x, y, 13, c('#FFB44A'));
  cv.circle(x, y - 1, 11, c('#FFC766'));
  for (const [w, dy, a] of [[52, 3, 1], [44, 7, 0.9], [36, 11, 0.8], [26, 15, 0.7]]) {
    cv.round(x - w / 2, y + dy - 1.4, w, 2.8, 1.4, c('#6E2B3E', a));
    cv.round(x - w / 4, y + dy + 1.8, w / 2, 1, 0.5, c('#FFD08A', 0.55 * a));
  }
}

const LEVELS = ['#30D158', '#FFD60A', '#FF9F0A', '#FF453A', '#BF5AF2', '#D0476B'];
const LEVEL_TOP = [0, 50, 100, 150, 200, 300, 500];
function gauge(cv, c, aqi, index) {
  const [x, y, r] = [RIGHT - 21.5, 36, 19];
  const pt = (a, len) => [x - Math.cos(a) * len, y - Math.sin(a) * len];
  LEVELS.forEach((hex, i) => {
    const a0 = ((i + 0.09) / 6) * Math.PI;
    const a1 = ((i + 0.91) / 6) * Math.PI;
    cv.line(Array.from({ length: 6 }, (_, k) => [k ? 'L' : 'M', ...pt(a0 + ((a1 - a0) * k) / 5, r)]), c(hex, i === index ? 1 : 0.3), 5);
  });
  const lo = LEVEL_TOP[index];
  const a = ((index + Math.min(1, (aqi - lo) / (LEVEL_TOP[index + 1] - lo))) / 6) * Math.PI;
  cv.line([['M', ...pt(a, 0)], ['L', ...pt(a, 13)]], c('#FFFFFF'), 2);
  cv.circle(x, y, 3, c('#FFFFFF'));
}

function spark(cv, c, hue, points) {
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const [x0, x1, y0, y1] = [2, RIGHT - 3, 17, 42];
  const xy = points.map((v, i) => [x0 + (i / (points.length - 1)) * (x1 - x0), hi === lo ? (y0 + y1) / 2 : y1 - ((v - lo) / (hi - lo)) * (y1 - y0)]);
  const top = xy.map(([a, b], i) => [i ? 'L' : 'M', a, b]);
  for (const [k, a] of [[1, 0.1], [0.66, 0.1], [0.33, 0.1]]) cv.fill([...top, ...[...xy].reverse().map(([p, q]) => ['L', p, q + (y1 + 6 - q) * k]), ['Z']], c(hue, a));
  cv.line(top, c(hue), 2);
  const [ex, ey] = xy[xy.length - 1];
  cv.circle(ex, ey, 5, c(hue, 0.25));
  cv.circle(ex, ey, 2.7, c('#FFFFFF'));
}

function weekDots(cv, c, hue, term) {
  const [cols, pitch, r] = [6, 8, 2.2];
  for (let i = 0; i < term.total; i++) {
    const x = RIGHT - (cols - 1 - (i % cols)) * pitch - r;
    const y = 15 + Math.floor(i / cols) * pitch;
    const now = i + 1 === term.week;
    const exam = term.exams.includes(i + 1);
    if (now) cv.circle(x, y, r + 1.9, c('#FFFFFF', 0.3));
    cv.circle(x, y, r + (now ? 0.5 : 0), now ? c('#FFFFFF') : exam ? c(ORANGE) : i + 1 < term.week ? c(hue, 0.75) : c('#FFFFFF', 0.16));
  }
}

// ---------------------------------------------------------------- the tiles
// { key, icon, hue, label, pre, big, unit, unitHue, sub, subHue, lines, sky, draw, tab | url | id, title }

const timed = (t) => /^\d{1,2}:\d{2}$/.test(t || '');

function weatherTile(f) {
  const wx = f.weather;
  if (!wx) return null;
  return {
    key: 'weather', icon: null, label: `${wx.day}天氣`, big: `${wx.hi}°`, unit: `/ ${wx.lo}°`, sub: wx.need && wx.rain ? `${wx.umbrella} ${wx.rain}` : wx.umbrella || wx.text, subHue: wx.need ? '#FFD98A' : null,
    sky: skyOf(wx.icon), draw: (cv, c) => weatherArt(cv, c, wx.icon), tab: 'weather', title: '天氣',
  };
}

// The class after the one in the headline, with the whole day on a dial.
function classTile(ctx, h, m) {
  const next = ctx.status.blocks.filter((b) => b.startAt > ctx.now && !(h.kind === 'class' && h.target && b.startAt.getTime() === h.target.getTime()))[0];
  if (!next || !['now', 'class', 'exam'].includes(h.kind)) return null;
  return {
    key: 'class', icon: 'book.fill', hue: m.a, label: h.kind === 'class' ? '再下一堂' : '下一堂', big: next.start, sub: next.course.short || next.course.name, more: next.course.room,
    draw: (cv, c) => dayDial(cv, c, ctx), tab: 'class', title: '今天的課',
  };
}

const KIND_HUE = { class: 'a', term: 'a', date: 'a', opening: 'b', activity: 'b', event: 'b', review: 'c', todo: 'c', deadline: 'c', notice: 'd', market: 'd', macro: 'd' };

function itemTile(i, ctx, m) {
  const courses = ctx.courses && ctx.courses.courses;
  const hue = i.color === 'red' ? RED : i.color === 'orange' && i.days <= 2 ? ORANGE : i.kind === 'exam' ? RED : m[KIND_HUE[i.kind] || 'a'];
  const near = i.days <= 1;
  const t = { key: i.id, icon: i.icon, hue, url: i.url, tab: i.tab, title: i.title, label: i.dateText };
  if (i.overdue) Object.assign(t, { big: '過期', label: i.note || i.dateText, bigHue: RED });
  else if (i.until === '現在') Object.assign(t, { big: '現在', label: '開始了' });
  else if (i.until) Object.assign(t, { pre: '到', big: i.until.replace(/^到 /, ''), label: '進行中', draw: (cv, c) => calendarDots(cv, c, hue, ctx.today, Math.max(0, T.diffDays(ctx.today, T.dateKey(i.at)))) });
  else if (near && timed(i.time)) Object.assign(t, { big: i.time, label: i.days ? '明天' : '今天', draw: (cv, c) => clock(cv, c, hue, i.time) });
  else if (near) Object.assign(t, { big: i.days ? '明天' : '今天' });
  else Object.assign(t, { big: String(i.days), unit: '天後' });
  if (i.tentative) t.pre = near ? '可能' : '約';
  if (!t.draw && !i.overdue) t.draw = (cv, c) => calendarDots(cv, c, hue, ctx.today, i.days);
  // Short enough for one line, or two lines when that would lose something.
  const one = itemName(i, 11, courses);
  const wide = estimate(one, 12.5, 'semibold');
  Object.assign(t, wide <= 160 ? { sub: one } : { sub: clip(brief(i.title, 21, courses), 300, 12.5, 'medium'), lines: 2 });
  if (!t.lines && i.place && wide + 6 + estimate(i.place, 11.5) <= 136) t.more = i.place;
  return t;
}

function sunTile(ctx) {
  const s = ctx.sun;
  if (!s) return null;
  const set = s.next === 'sunset';
  return { key: 'sun', icon: null, label: set ? '日落' : '日出', big: T.hm(s.nextAt), sub: set && s.cloud != null ? `雲量 ${s.cloud}%` : `${T.dateKey(s.nextAt) === ctx.today ? '今天' : '明天'}早上`, sky: ['#47244F', '#B4503A'], draw: seaArt, tab: 'weather', title: '日出日落' };
}

function airTile(ctx) {
  const a = ctx.airNow;
  if (!a || !a.level) return null;
  const more = a.peak && a.peak.aqi > a.aqi + 5;
  return { key: 'air', icon: 'aqi.medium', hue: a.level.color, label: '空氣品質', big: String(a.aqi), unit: a.level.short, unitHue: a.level.color, sub: more ? `今天最高 ${a.peak.aqi}，${a.peak.hour} 時` : a.pm25 != null ? `PM2.5　${Math.round(a.pm25)}` : 'AQI', draw: (cv, c) => gauge(cv, c, a.aqi, a.index), tab: 'weather', title: '空氣品質' };
}

const trendHue = (p) => ({ up: UP, down: DOWN }[trendColor(p)] || null);
function stockTile(ctx) {
  const s = ctx.stocks;
  const q = s.pinned[0];
  if (!q || q.price == null) return null;
  const x = s.index;
  const days = Object.keys(s.history || {}).sort().map((k) => (s.history[k] && s.history[k][q.code] ? s.history[k][q.code].close : null)).filter((n) => Number.isFinite(n)).slice(-14);
  const hue = trendHue(q.changePct) || '#C8CCD4';
  return {
    key: 'stock', icon: 'chart.bar.fill', hue, label: q.name, big: formatPrice(q.price), unit: days.length > 2 ? '' : limitText(q.limit) || formatPct(q.changePct), unitHue: hue,
    sub: days.length > 2 ? `${formatPct(q.changePct)}　${s.status.label}` : x && x.price != null ? `加權 ${formatPrice(Math.round(x.price))} ${formatPct(x.changePct)}` : s.status.label,
    subHue: days.length > 2 ? hue : x && x.price != null ? trendHue(x.changePct) : null, draw: days.length > 2 ? (cv, c) => spark(cv, c, hue, days) : null, tab: 'stocks', title: '台股',
  };
}

function noticeTile(f, m) {
  if (!f.noticeCount || !f.notice) return null;
  return { key: 'notice', icon: 'megaphone.fill', hue: m.d, label: `${f.notice.group || '公告'}${f.noticeCount > 1 ? `・${f.noticeCount} 則` : ''}`, big: null, sub: clip(brief(f.notice.short, 22).replace(/[\s\-–—,，、:：]+$/, ''), 300, 13, 'medium'), lines: 2, url: f.notice.url, tab: 'agenda', title: f.notice.short };
}

function termTile(ctx, m) {
  const t = ctx.term;
  if (!t) return null;
  return { key: 'term', icon: 'flag.fill', hue: m.a, label: '這學期', pre: '第', big: String(t.week), unit: '週', sub: t.text || `共 ${t.total} 週`, draw: (cv, c) => weekDots(cv, c, m.a, t), tab: 'class', title: '這學期' };
}

function nextClassTile(ctx, h, m) {
  const n = ctx.status.next;
  if (!n || h.kind === 'class' || n.dateKey === ctx.today || T.diffDays(ctx.today, n.dateKey) > 21) return null;
  return { key: 'next', icon: 'book.fill', hue: m.a, label: `${n.rel}第一堂`, big: n.start, sub: n.course.short || n.course.name, more: n.course.room, draw: (cv, c) => clock(cv, c, m.a, n.start), tab: 'class', title: '下次上課' };
}

function offlineTile(ctx) {
  if (ctx.weather.ok || ctx.stocks.ok || ctx.notices.feed) return null;
  return { key: 'offline', icon: 'arrow.clockwise', hue: ORANGE, label: '沒有抓到資料', big: null, sub: '網路可能斷了，按這裡再試一次', lines: 2, id: 'refresh', tab: 'agenda', title: '重新整理' };
}

function dateTile(ctx, f, m) {
  const [y, mo, d] = ctx.today.split('-').map(Number);
  const first = `${y}-${T.pad2(mo)}-01`;
  const lead = (T.weekdayOf(first) + 6) % 7;
  const count = T.diffDays(first, mo === 12 ? `${y + 1}-01-01` : `${y}-${T.pad2(mo + 1)}-01`);
  const month = (cv, c) => {
    const pitch = 6;
    for (let i = 0; i < count; i++) {
      const x = RIGHT - (6 - ((lead + i) % 7)) * pitch - 2;
      const y0 = 17 + Math.floor((lead + i) / 7) * pitch;
      if (i + 1 === d) cv.circle(x, y0, 4.2, c(m.a, 0.3));
      cv.circle(x, y0, i + 1 === d ? 2.6 : 1.7, i + 1 === d ? c(m.a) : c('#FFFFFF', i + 1 < d ? 0.12 : 0.34));
    }
  };
  return { key: 'date', icon: 'calendar', hue: m.a, label: `${y} 年`, big: f.md, unit: `週${f.weekday}`, sub: f.tag, draw: month, tab: 'agenda', title: '行程' };
}

/** Up to four tiles, the most useful first. A class day shows its bar; quiet days get the air, the
 *  sunset, a stock or the term instead of something that is still weeks away. */
function tilesFor(f, env, m) {
  const { ctx } = env;
  const h = f.hero;
  const out = [];
  const add = (t) => { if (t && out.length < 4 && !out.some((x) => x.key === t.key)) out.push(t); };
  const minor = (i) => ['market', 'macro', 'notice'].includes(i.kind);
  add(weatherTile(f));
  const classes = classTile(ctx, h, m);
  add(classes);
  const items = f.items.filter((i) => !(classes && i.kind === 'class' && !i.days));
  const bad = ctx.airNow && ctx.airNow.index >= 2;
  const near = items.filter((i) => (minor(i) ? i.days <= 2 : i.days <= 14));
  near.slice(0, bad ? 2 : 4).forEach((i) => add(itemTile(i, ctx, m)));
  if (bad) add(airTile(ctx));
  near.forEach((i) => add(itemTile(i, ctx, m)));
  if (ctx.sun && ctx.sun.isUp && ctx.sun.minutes <= 300) add(sunTile(ctx));
  add(offlineTile(ctx));
  add(airTile(ctx));
  add(noticeTile(f, m));
  add(stockTile(ctx));
  add(termTile(ctx, m));
  add(nextClassTile(ctx, h, m));
  items.forEach((i) => add(itemTile(i, ctx, m)));
  add(dateTile(ctx, f, m));
  return out;
}

/** The instrument as a transparent picture, ART.w × ART.h, or null. */
function artOf(ui, t) {
  if (!t.draw) return null;
  const cv = createCanvas(ui, ART.w, ART.h, { scale: 3 });
  t.draw(cv, ui.c);
  return cv.done();
}

module.exports = { tilesFor, artOf, ART };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","../stocks":"src/widget/stocks.js","../pages/look":"src/widget/pages/look.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/bento.js": [function (module, exports, require) {
'use strict';
// 資訊磚: the headline on a glowing tile, a ring for the time left, and four small tiles that each
// carry their own instrument (bento-tiles.js). Every appearance is made of another material; the
// headline keeps its colour, because that one means something: red = exam, blue = class.

const { createCanvas, estimate } = require('../draw');
const { mix, rgba, hexOf } = require('../pages/look');
const { brief, variantOf, CJK_RE } = require('./shorten');
const { tilesFor, artOf, ART } = require('./bento-tiles');

// bg: behind the tiles, card: a tile from top to bottom, edge: its hairline. Accents, by meaning:
// a = classes and dates, b = events, c = things to do, d = news and markets.
const MATERIALS = [
  { name: '石墨', bg: ['#1C1C1F', '#121214'], card: ['#38383E', '#28282C'], edge: '#FFFFFF', a: '#5AB0FF', b: '#C39BFF', c: '#5FE0A5', d: '#FFC65A' },
  { name: '午夜', bg: ['#0E1526', '#080C17'], card: ['#273454', '#19223A'], edge: '#A9C4FF', a: '#7CC4FF', b: '#FFA9C6', c: '#7FE7CB', d: '#FFC877' },
  { name: '松林', bg: ['#0D1814', '#070E0B'], card: ['#21382E', '#152620'], edge: '#A9F0CE', a: '#86E3AE', b: '#8FD8F2', c: '#FFD777', d: '#FFAB8C' },
  { name: '梅紫', bg: ['#1A0F1F', '#0F0912'], card: ['#3B2745', '#271A2E'], edge: '#EBC0FF', a: '#C6A4FF', b: '#FF9CCB', c: '#85E3DE', d: '#FFC97C' },
  { name: '赤陶', bg: ['#1C120C', '#110A06'], card: ['#3F2D21', '#2A1D15'], edge: '#FFD9B5', a: '#FFB982', b: '#F4DD94', c: '#A5DDB8', d: '#FF9C88' },
  { name: '黑曜', bg: ['#050506', '#000000'], card: ['#222226', '#121214'], edge: '#FFFFFF', a: '#4DA3FF', b: '#D07CFF', c: '#3ADB76', d: '#FFB02E' },
];

// The headline's tile by colour. glow: soft lights [x, y, radius, colour, strength]; ring: tail → head.
const MOODS = {
  red: { base: ['#561519', '#2C0A11'], ink: '#FFC2BC', ring: ['#A3182C', '#FF6B52'], glow: [[208, 4, 128, '#FF3B30', 0.05], [226, 118, 84, '#FF9330', 0.034], [30, 138, 84, '#C2185B', 0.036]] },
  orange: { base: ['#54310A', '#2B1804'], ink: '#FFDFAE', ring: ['#B25A00', '#FFC04D'], glow: [[208, 4, 128, '#FF9F0A', 0.045], [226, 118, 84, '#FF5E3A', 0.036], [30, 138, 84, '#D98A00', 0.03]] },
  blue: { base: ['#15346A', '#0A1B3C'], ink: '#B9DBFF', ring: ['#1746B5', '#54C1FF'], glow: [[208, 4, 128, '#2F7DFF', 0.052], [226, 118, 84, '#22C7E8', 0.034], [30, 138, 84, '#6A4DFF', 0.036]] },
  teal: { base: ['#0D4242', '#072325'], ink: '#B4F3E6', ring: ['#0C7C6E', '#5DF0C8'], glow: [[208, 4, 128, '#16C7A5', 0.046], [226, 118, 84, '#3E9BFF', 0.036], [30, 138, 84, '#1FA36B', 0.03]] },
  gray: { base: ['#3A404E', '#1F232C'], ink: '#DCE3EE', ring: ['#5A6478', '#C9D4E8'], glow: [[208, 4, 128, '#8EA0C0', 0.04], [226, 118, 84, '#B7A5D8', 0.026], [30, 138, 84, '#6E7D99', 0.03]] },
};
const moodOf = (h) => (h.kind === 'term' || h.kind === 'free' ? MOODS.teal : MOODS[h.color] || MOODS.blue);

const HERO = { w: 224, h: 122 };
const RING = { w: 100, size: 80, top: 9 };
const GAP = 8;
const R = 22; // the widget's corner minus the margin, so the curves run in parallel
const blend = (a, b, t) => hexOf(mix(rgba(a), rgba(b), t));

const barLook = (m) => ({ bg: [m.edge, 0.13], fg: ['#FFFFFF', 0.88], onBg: blend(m.a, '#FFFFFF', 0.2), onFg: '#101114' });

function skin(ui, env) {
  const m = MATERIALS[variantOf(env, MATERIALS.length)];
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(m.bg[0])], [1, c(m.bg[1])]]), card: c(blend(m.card[0], m.card[1], 0.5)), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.68), ter: c('#FFFFFF', 0.46),
    accent: c(m.a), border: c(m.edge, 0.12), bw: 0.7, r: 16, bar: barLook(m),
  };
}

// Light from above: a bright hairline along the top, then the colour falls off.
function lit(ui, [top, bottom]) {
  const { c } = ui;
  const shine = c(blend(top, '#FFFFFF', 0.2));
  return ui.gradient([[0, shine], [0.012, shine], [0.028, c(top)], [1, c(bottom)]]);
}
// The same, painted. Pictures behind text are opaque, so nothing depends on what shows through them.
function litCanvas(ui, w, h, [top, bottom], scale) {
  const cv = createCanvas(ui, w, h, { opaque: true, scale });
  const n = 40;
  for (let i = 0; i < n; i++) cv.rect(0, (h / n) * i, w, h / n + 1, ui.c(blend(top, bottom, i / (n - 1))));
  cv.rect(0, 0, w, 1.2, ui.c(blend(top, '#FFFFFF', 0.26)));
  return cv;
}
const at = (B, u, cjk) => Math.max(0, (B - u) * 0.712 - (cjk ? u * 0.16 : 0)); // top padding that puts text of size u on the baseline of size B in a centred row

// ---------------------------------------------------------------- the headline

function heroArt(ui, mood) {
  const { c } = ui;
  const cv = litCanvas(ui, HERO.w, HERO.h, mood.base);
  // Soft lights: many faint discs, packed like a bell curve so no edge shows.
  const n = 34;
  for (const [x, y, r, hex, a] of mood.glow) for (let i = 1; i <= n; i++) cv.circle(x, y, r * Math.sqrt(Math.log((n + 1) / i) / Math.log(n + 1)) * 1.25, c(hex, a * 0.55));
  for (let i = 0; i < 6; i++) cv.circleLine(HERO.w - 6, 6, 34 + i * 25, c('#FFFFFF', 0.085 - i * 0.012), 1);
  return cv.done();
}

const DOES = { 後開始: '開始', 後下課: '下課', 後上課: '上課', 後開放: '開放', 後結束: '結束' };

/** Words and sizes: title and place share a line when they fit, else the number gets smaller.
 *  Heights are counted with 1.4 × size for a line with Chinese in it, which is what iOS may use. */
function heroText(h, courses) {
  const room = HERO.w - 28;
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target && h.kind !== 'now' ? '' : h.when;
  const unit = h.unit || (/^\d{1,2}:\d{2}$/.test(h.big) ? DOES[h.verb] || '' : '');
  const title = brief(h.title, 13.5, courses);
  const tw = estimate(title, 15, 'semibold');
  if (!place || tw + 8 + estimate(place, 12) <= room) return { title, place, unit, size: 52, rows: 1 };
  if (tw <= room / 0.85) return { title, place, unit, size: 40, rows: 2 };
  return { title: brief(h.title, 25, courses), place, unit, size: 37, rows: 3 };
}

function heroTile(ui, parent, h, env) {
  const { c } = ui;
  const mood = moodOf(h);
  const t = heroText(h, env.ctx.courses && env.ctx.courses.courses);
  const white = c('#FFFFFF');
  const soft = c('#FFFFFF', 0.78);
  const p = ui.col(parent, { r: R, h: HERO.h, pad: [11, 14, 8, 14], image: heroArt(ui, mood), border: c('#FFFFFF', 0.14), bw: 0.7 });
  ui.tap(p, { url: h.url || env.link(h.tab) }, h.title);
  const head = ui.row(p, { gap: 5, h: 17.5 });
  ui.icon(head, h.icon, 14, c(mood.ink));
  const day = ['接下來', '快截止了'].includes(h.label) && h.target ? `・${h.day}` : '';
  ui.text(head, `${h.label}${day}${t.rows === 3 && t.place ? `・${t.place}` : ''}`, 12.5, c(mood.ink), { weight: 'semibold', scale: 0.8 });
  ui.fill(head);
  ui.fill(p);
  const size = CJK_RE.test(h.big) ? t.size * 0.86 : t.size;
  const num = ui.row(p, { gap: 5 });
  ui.text(num, h.big, size, white, { weight: 'bold', design: 'Rounded', scale: 0.6, shadow: { color: c('#000000', 0.3), radius: 6, y: 2 } });
  if (t.unit) ui.text(ui.col(num, { pad: [at(size, 15, true), 0, 0, 0] }), t.unit, 15, soft, { weight: 'semibold' });
  ui.fill(num);
  const line = ui.row(p, { gap: 7 });
  ui.text(line, t.title, t.rows === 3 ? 13.5 : 15, white, { weight: 'semibold', scale: 0.72, lines: t.rows === 3 ? 2 : 1 });
  if (t.rows === 1 && t.place) ui.text(ui.col(line, { pad: [at(15, 12), 0, 0, 0] }), t.place, 12, soft, { scale: 0.8 });
  ui.fill(line);
  if (t.rows === 2) ui.text(p, t.place, 12, soft, { scale: 0.75 });
}

// ---------------------------------------------------------------- the ring

/**
 * What the ring says: { n, unit, icon, below }. `timer` = the size of the live countdown inside the ring,
 * so nothing standing still can contradict it; only from 10 hours on (too wide for the ring) it goes
 * below (null) and the ring shows the hours.
 */
function ringText(h, now) {
  if (h.target) {
    const min = Math.max(0, Math.ceil((h.target - now) / 60000));
    if (min < 600) return { timer: min < 60 ? 17 : 12.5, below: h.verb };
    return { n: String(Math.round(min / 60)), unit: '小時', below: null };
  }
  if (h.kind === 'term') return { n: String(Math.round(h.progress * 100)), unit: '%', below: h.progressLabel.replace(/\s*\d+%$/, '') };
  if (h.days > 0) return { n: String(h.days), unit: '天', below: h.kind === 'class' ? h.day : h.unit || !h.when ? '倒數' : h.when };
  return { icon: h.icon, below: h.kind === 'exam' ? '全天' : h.progressLabel || h.day || '今天' };
}

// The ring on its tile: it brightens towards its head and glows a little.
function ringArt(ui, value, [tail, head], card) {
  const { c } = ui;
  const cv = litCanvas(ui, RING.w, HERO.h, card, 3);
  const [x, y, th] = [RING.w / 2, RING.top + RING.size / 2, 8.5];
  const r = RING.size / 2 - th / 2 - 3;
  const v = Math.min(1, Math.max(0, value));
  const pt = (t) => { const a = t * 2 * Math.PI - Math.PI / 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; };
  const arc = (a, b) => { const n = Math.max(1, Math.ceil((b - a) * 80)); return Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...pt(a + ((b - a) * i) / n)]); };
  cv.circleLine(x, y, r, c('#000000', 0.26), th);
  cv.circleLine(x, y, r, c(head, 0.12), th);
  if (v <= 0) return cv.done();
  const w = Math.max(v, 0.004);
  // Glow: the same shape a little wider, with round ends, twice.
  const cap = (t, wide, dir) => { const [px, py] = pt(t); const a0 = t * 2 * Math.PI - Math.PI / 2; return Array.from({ length: 9 }, (_, i) => { const a = a0 + (dir > 0 ? 0 : Math.PI) + (i / 8) * Math.PI; return ['L', px + wide * Math.cos(a), py + wide * Math.sin(a)]; }); };
  const edge = (a, b, len) => { const k = Math.max(2, Math.ceil(Math.abs(b - a) * 80)); return Array.from({ length: k + 1 }, (_, i) => { const t = (a + ((b - a) * i) / k) * 2 * Math.PI - Math.PI / 2; return ['L', x + len * Math.cos(t), y + len * Math.sin(t)]; }); };
  if (w < 0.97) for (const extra of [4.2, 2.8, 1.4]) { const wide = th / 2 + extra; const line = [...edge(0, w, r + wide), ...cap(w, wide, 1), ...edge(w, 0, r - wide), ...cap(0, wide, -1)]; line[0] = ['M', line[0][1], line[0][2]]; cv.fill([...line, ['Z']], c(head, 0.07)); }
  else for (const extra of [4.2, 2.8, 1.4]) cv.circleLine(x, y, r, c(head, 0.07), th + extra * 2);
  cv.circle(...pt(0), th / 2, c(tail));
  const n = Math.max(1, Math.ceil(w * 64));
  for (let i = 0; i < n; i++) cv.line(arc((w * i) / n, Math.min(w, (w * (i + 1)) / n + 0.004)), c(blend(tail, head, n > 1 ? i / (n - 1) : 1)), th);
  if (w > 0.93) cv.circle(...pt(w + 0.012), th / 2, c('#000000', 0.28));
  cv.circle(...pt(w), th / 2, c(head));
  cv.circle(...pt(w), 1.7, c('#FFFFFF', 0.95));
  return cv.done();
}

function ringTile(ui, parent, h, env, m) {
  const { c } = ui;
  const t = ringText(h, env.now);
  const mood = moodOf(h);
  const q = ui.col(parent, { r: R, h: HERO.h, w: RING.w, pad: [RING.top, 0, 0, 0], image: ringArt(ui, h.progress, mood.ring, m.card), border: c(m.edge, 0.12), bw: 0.7 });
  ui.tap(q, { url: h.url || env.link(h.tab) }, h.title);
  const s = ui.col(q, { h: RING.size });
  ui.fill(s);
  if (t.timer) ui.centered(s, (x) => ui.timer(x, h.target, env.now, t.timer, c('#FFFFFF'), { design: 'Rounded', weight: 'bold' }));
  else if (t.icon) ui.centered(s, (x) => ui.icon(x, t.icon, 26, c(mood.ink)));
  else {
    ui.centered(s, (x) => ui.text(x, t.n, t.n.length > 2 ? 20 : 25, c('#FFFFFF'), { weight: 'bold', design: 'Rounded' }));
    ui.centered(s, (x) => ui.text(x, t.unit, 10.5, c('#FFFFFF', 0.66), { weight: 'medium' }));
  }
  ui.fill(s);
  ui.space(q, 4);
  ui.centered(ui.col(q, { pad: [0, 7, 0, 7] }), (r) => (t.below == null
    ? ui.timer(r, h.target, env.now, 13, c('#FFFFFF', 0.86), { design: 'Rounded', weight: 'semibold', w: Math.ceil(ui.timerWidth(h.target, env.now, 13) * 0.96) })
    : ui.text(r, t.below, 11.5, c('#FFFFFF', 0.72), { weight: 'medium', scale: 0.7 })));
  ui.fill(q);
}

// ---------------------------------------------------------------- the small tiles

const NUM = 24;
function smallTile(ui, parent, t, env, m) {
  const { c } = ui;
  const white = c('#FFFFFF');
  const sec = c('#FFFFFF', t.sky ? 0.86 : 0.66);
  const q = ui.col(parent, { r: R, gradient: lit(ui, t.sky || m.card), border: c(t.sky ? '#FFFFFF' : m.edge, t.sky ? 0.18 : 0.12), bw: 0.7 });
  ui.tap(q, t.id ? { id: t.id } : { url: t.url || env.link(t.tab) }, t.title, env.link(t.tab));
  const two = t.lines === 2 && t.big != null; // a long title: the date moves up to the number
  const art = two ? null : artOf(ui, t);

  // Upper part: words on the left, the instrument in the corner.
  const top = ui.row(q, { align: 'top' });
  const left = ui.col(top, { pad: [two ? 7 : 8, 12, 0, 0] });
  if (!two) {
    const row = ui.row(left, { h: 15.5, gap: 5 });
    if (t.icon) ui.icon(row, t.icon, 12.5, c(t.hue));
    ui.text(row, t.label, 11, sec, { weight: 'medium', scale: 0.75 });
    ui.fill(left);
  }
  if (t.big != null) {
    const size = two ? 19 : NUM;
    const n = ui.row(left, { h: two ? 23 : 29, gap: 3 });
    const small = (str, hue) => ui.text(ui.col(n, { pad: [at(size, 12.5, CJK_RE.test(str)), 0, 0, 0] }), str, 12.5, hue ? c(hue) : sec, { weight: hue ? 'semibold' : 'medium', scale: 0.8 });
    if (two && t.icon) { ui.icon(n, t.icon, 13, c(t.hue)); ui.space(n, 2); }
    if (t.pre) small(t.pre);
    ui.text(n, t.big, CJK_RE.test(t.big) ? size - 3 : size, t.bigHue ? c(t.bigHue) : white, { weight: 'bold', design: 'Rounded', scale: 0.7 });
    if (t.unit) small(t.unit, t.unitHue);
    if (two) small(` ${t.label}`);
  }
  ui.fill(top);
  if (art) { const img = top.addImage(art); img.imageSize = new ui.sc.Size(ART.w, ART.h); }

  if (two) ui.fill(q);

  // Lower part: the name, or a longer text.
  if (t.lines === 2) {
    const s = ui.col(q, { pad: [0, 12, 8, 12] });
    ui.text(s, t.sub, two ? 12.5 : 13, white, { weight: 'medium', lines: 2, scale: 0.8 });
    ui.fill(ui.row(s)); // keeps the tile full width
  } else {
    const s = ui.row(q, { h: 25, pad: [0, 12, 7.5, 12], gap: 6 });
    ui.text(s, t.sub, 12.5, t.subHue ? c(t.subHue) : white, { weight: 'medium', scale: 0.72 });
    if (t.more) ui.text(s, t.more, 11.5, sec, { scale: 0.8 });
    ui.fill(s);
  }
}

function render(ui, f, env) {
  const { c } = ui;
  const m = MATERIALS[variantOf(env, MATERIALS.length)];
  const w = new ui.sc.ListWidget();
  w.backgroundGradient = ui.gradient([[0, c(m.bg[0])], [1, c(m.bg[1])]]);
  w.setPadding(10, 10, 10, 10);
  const top = ui.row(w, { gap: GAP, align: 'top' });
  heroTile(ui, top, f.hero, env);
  ringTile(ui, top, f.hero, env, m);
  const tiles = tilesFor(f, env, m);
  // Four tiles make two rows; with fewer, the first ones get a whole row each.
  const rows = tiles.length > 3 ? [tiles.slice(0, 2), tiles.slice(2, 4)] : tiles.length === 3 ? [tiles.slice(0, 1), tiles.slice(1)] : tiles.map((t) => [t]);
  for (const list of rows) {
    ui.space(w, GAP);
    const line = ui.row(w, { gap: GAP });
    for (const t of list) smallTile(ui, line, t, env, m);
  }
  ui.space(w, GAP);
  env.bar(w, barLook(m));
  return w;
}

module.exports = { skin, render, heroText, ringText, MATERIALS };
}, {"../draw":"src/widget/draw.js","../pages/look":"src/widget/pages/look.js","./shorten":"src/widget/styles/shorten.js","./bento-tiles":"src/widget/styles/bento-tiles.js"}],

"src/widget/styles/campus.js": [function (module, exports, require) {
'use strict';
// Placeholder until this style is finished.
const bento = require('./bento');

module.exports = { art: bento.art, skin: bento.skin, render: bento.render, leave: bento };
}, {"./bento":"src/widget/styles/bento.js"}],

"src/widget/styles/festival.js": [function (module, exports, require) {
'use strict';
// 節日限定: a picture for one special day (聖誕節, 跨年, 大年初一, 開學) that is gone again the next morning.
// The pictures are made ahead of time (scripts/art/festival.py). The day's real information stays on them:
// date and weather at the top, and what matters most in a panel above the buttons.

const T = require('../../lib/time');
const { estimate } = require('../draw');
const { brief } = require('./shorten');

const SOON = 3 * 3600000;
const INNER = 329 - 32 - 24; // room inside the panel on the narrowest iPhone
const ANIMALS = '鼠牛虎兔龍蛇馬羊猴雞狗豬';

// back: colours while the picture isn't on the phone yet. line: the panel; strong: the same for an exam, a
// class or anything within three hours. skin: the pages. A picture shows one certain year if it has `year`.
const SCENES = {
  xmas: {
    file: 'fest-xmas-1.jpg', words: '聖誕快樂', back: [[0, '#0B1430'], [0.5, '#17301F'], [0.52, '#33190D'], [1, '#0C0604']], ink: '#FFFFFF', shade: '#05070F', warn: '#FFD27A', title: '#FFE3A6',
    line: { bg: ['#0B1710', 0.72], fg: '#FFF8E7', sec: ['#FFF8E7', 0.78], accent: '#FFD27A' }, strong: { bg: '#FBE8BC', fg: '#12301F', sec: ['#12301F', 0.86], accent: '#A8121A' },
    bar: { bg: ['#0F2A1C', 0.88], fg: '#FFE7B8', onBg: '#FFD27A', onFg: '#0C2417' }, skin: { top: '#103222', bottom: '#06130D', text: '#FFF8E7', accent: '#FFD27A' },
  },
  fire: {
    file: 'fest-fire-0.jpg', year: 2027, words: '跨年倒數', back: [[0, '#0B0B22'], [0.55, '#2A1640'], [0.68, '#141030'], [1, '#07060F']], ink: '#FFFFFF', shade: '#000000', warn: '#FFD27A', title: '#FFFFFF',
    line: { bg: ['#120B26', 0.78], fg: '#FFF4DF', sec: ['#FFF4DF', 0.78], accent: '#FFC95C' }, strong: { bg: '#FFDFA0', fg: '#1B1033', sec: ['#1B1033', 0.86], accent: '#9A1246' },
    bar: { bg: ['#1C1236', 0.86], fg: '#FFE9C6', onBg: '#FFC95C', onFg: '#1B1033' }, skin: { top: '#1A1440', bottom: '#07060F', text: '#FFF6E6', accent: '#FFC24D' },
  },
  spring: {
    file: 'fest-spring-0.jpg', words: '大年初一', back: [[0, '#B1151A'], [0.6, '#8E0D12'], [1, '#5A0608']], ink: '#FFF1CF', shade: '#5A0305', warn: '#FFE08A', title: '#FFE9B8',
    line: { bg: ['#5C0507', 0.88], fg: '#FFF1D6', sec: ['#FFF1D6', 0.82], accent: '#FFD884' }, strong: { bg: '#FFE9B4', fg: '#5E080A', sec: ['#5E080A', 0.88], accent: '#A8121A' },
    bar: { bg: ['#6E0608', 0.92], fg: '#FFE6AE', onBg: '#FFD884', onFg: '#5E080A' }, skin: { top: '#7A0F12', bottom: '#360406', text: '#FFF4DE', accent: '#FFD884' },
  },
  school: {
    file: 'fest-school-0.jpg', words: '開學', back: [[0, '#6DBBFF'], [0.6, '#3E97F2'], [1, '#2C7BE5']], ink: '#08285F', shade: null, warn: '#8A2A00', title: '#FFFFFF',
    line: { bg: ['#FFFFFF', 0.95], fg: '#123A7A', sec: ['#123A7A', 0.86], accent: '#B93A06' }, strong: { bg: '#10397F', fg: '#FFFFFF', sec: ['#FFFFFF', 0.88], accent: '#FFD83A' },
    bar: { bg: '#FFFFFF', fg: '#14479A', onBg: '#FFD83A', onFg: '#10397F' }, skin: { top: '#17499C', bottom: '#0A2456', text: '#FFFFFF', accent: '#FFD83A' },
  },
};

// The next 1 January, 00:00 in Taipei.
function newYear(now) {
  const year = T.parts(now).y + 1;
  return { year, at: T.at(`${year}-01-01`) };
}
// 2027 → 羊. Only right from 大年初一 on, which is when it is used.
const animalOf = (year) => ANIMALS[(((year - 4) % 12) + 12) % 12];

const isStrong = (h, now) => ['exam', 'now', 'class'].includes(h.kind) || (!!h.target && h.target > now && h.target - now < SOON);

function fileOf(name, ctx) {
  const s = SCENES[name];
  return s.year && newYear(ctx.now).year !== s.year ? null : s.file;
}

function firstClass(ctx) {
  const b = ((ctx.status && ctx.status.blocks) || [])[0];
  return b && b.startAt ? `第一堂 ${T.hm(b.startAt)}${b.course && b.course.short ? ` ${b.course.short}` : ''}` : '';
}

// ---------------------------------------------------------------- parts

// "09:10", "明天 09:10", "53 天", "12:00 下課"
function whenText(h) {
  if (h.kind === 'now') return `${h.big} 下課`;
  if (/\D/.test(h.big) && h.when && h.when.includes(h.big) && h.when.length <= 9) return h.when;
  return `${/:/.test(h.big) && h.day && h.day !== '今天' ? `${h.day} ` : ''}${h.big}${h.unit ? ` ${h.unit}` : ''}`;
}

function heroPanel(ui, w, f, env, s) {
  const c = (v) => ui.c(...[].concat(v));
  const h = f.hero;
  const strong = isStrong(h, env.now);
  const look = strong ? s.strong : s.line;
  const courses = (env.ctx.courses && env.ctx.courses.courses) || [];
  const right = whenText(h);
  const clock = h.target ? ui.timerWidth(h.target, env.now, 13) + 3 + estimate(h.verb, 12, 'medium') : 0;
  const sub = !h.target && h.when && !right.includes(h.when) && !h.when.includes(right) ? h.when : '';
  const free = INNER - 20 - estimate(right, 14, 'bold') - 8;
  const one = free - (clock || (sub ? estimate(sub, 12, 'medium') : 0)) - 8;
  const open = (box) => ui.tap(box, { url: h.url || env.link(h.tab) }, h.title);
  const count = (row) => {
    const q = ui.row(row, { gap: 3 });
    ui.timer(q, h.target, env.now, 13, c(look.fg), { weight: 'semibold' });
    ui.text(q, h.verb, 12, c(look.sec), { weight: 'medium' });
  };
  const title = (row, size, room, weight) => {
    const name = brief(h.title, room / size, courses, weight);
    ui.text(estimate(name, size, weight) > room ? ui.row(row, { w: room }) : row, name, size, c(look.fg), { weight, scale: 0.6 });
  };
  if (!strong && one >= 72) {
    const row = open(ui.row(w, { h: 32, gap: 6, pad: [0, 12, 0, 12], r: 16, bg: c(look.bg) }));
    ui.icon(row, h.icon, 14, c(look.accent));
    title(row, 14, one, 'semibold');
    ui.fill(row);
    if (sub) ui.text(row, sub, 12, c(look.sec), { weight: 'medium' });
    ui.text(row, right, 14, c(look.accent), { weight: 'bold' });
    if (h.target) count(row);
    return;
  }
  const box = open(ui.col(w, { h: 46, gap: 2, pad: [6, 12, 6, 12], r: 15, bg: c(look.bg) }));
  const a = ui.row(box, { h: 19, gap: 6 });
  ui.icon(a, h.icon, 14, c(look.accent));
  title(a, 15, free, 'bold');
  ui.fill(a);
  ui.text(a, right, 15, c(look.accent), { weight: 'bold' });
  const b = ui.row(box, { h: 15, gap: 8 });
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.label;
  const room = INNER - clock - 8;
  ui.text(estimate(place, 12, 'medium') > room ? ui.row(b, { w: room }) : b, place, 12, c(look.sec), { weight: 'medium', scale: 0.7 });
  ui.fill(b);
  if (h.target) count(b);
  else if (sub) ui.text(b, sub, 12, c(look.sec), { weight: 'medium' });
}

function header(ui, w, f, env, s) {
  const { c } = ui;
  const o = { weight: 'semibold', shadow: s.shade ? { color: c(s.shade, 0.85), radius: 4, y: 1 } : null };
  const top = ui.row(w, { h: 18 });
  const date = ui.row(top);
  ui.tap(date, { url: env.link('agenda') }, '行程');
  ui.text(date, f.date, 14, c(s.ink), o);
  ui.fill(top);
  const wx = f.weather;
  if (!wx && !f.temp) return;
  const sky = ui.row(top, { gap: 4 });
  ui.tap(sky, { url: env.link('weather') }, '天氣');
  const symbol = wx ? wx.icon : f.tempIcon;
  if (symbol) ui.icon(sky, symbol, 14, c(s.ink));
  ui.text(sky, wx ? `${wx.day === '明天' ? '明天 ' : ''}${wx.range}` : f.temp, 13, c(s.ink), o);
  if (wx && wx.need) ui.text(sky, '要帶傘', 13, c(s.warn), o);
}

// ---------------------------------------------------------------- the four days

const line = (ui, w, str, size, color, o) => ui.centered(w, (r) => ui.text(r, str, size, color, { scale: 0.6, ...o }));
const halo = (ui, hex, radius, a, y = 2) => ({ color: ui.c(hex, a), radius, y });

const MIDDLE = {
  xmas(ui, w, f, env, s, picture) {
    if (picture) return; // the words stand on the table in the picture
    line(ui, w, s.words, 50, ui.c(s.title), { weight: 'heavy', design: 'Rounded', shadow: halo(ui, '#FFB040', 16, 0.55, 0) });
    ui.fill(w);
  },
  fire(ui, w, f, env, s) {
    line(ui, w, s.words, 14, ui.c(s.title), { weight: 'bold', shadow: halo(ui, s.shade, 6, 1, 1) });
    ui.centered(w, (r) => ui.timer(r, newYear(env.now).at, env.now, 40, ui.c(s.title), { weight: 'heavy', h: 46, shadow: halo(ui, '#FFB040', 12, 0.9, 0) }));
    ui.space(w, 6);
  },
  spring(ui, w, f, env, s) {
    line(ui, w, s.words, 32, ui.c(s.title), { weight: 'heavy', shadow: halo(ui, s.shade, 6, 0.95) });
    line(ui, w, `${animalOf(T.parts(env.now).y)}年快樂`, 15, ui.c(s.title), { weight: 'bold', shadow: halo(ui, s.shade, 5, 1, 1) });
    ui.space(w, 9);
  },
  school(ui, w, f, env, s) {
    line(ui, w, s.words, 60, ui.c(s.title), { weight: 'black', shadow: halo(ui, '#0E3A86', 4, 0.9, 3) });
    line(ui, w, f.md, 24, ui.c('#FFE14A'), { weight: 'heavy', design: 'Rounded', shadow: halo(ui, '#0B3479', 3, 1, 2) });
    const first = firstClass(env.ctx);
    if (first) line(ui, w, first, 14, ui.c(s.title), { weight: 'bold', shadow: halo(ui, '#0B3479', 4, 1, 1) });
    ui.fill(w);
  },
};

function render(ui, f, env, name) {
  const { c } = ui;
  const s = SCENES[name];
  const w = new ui.sc.ListWidget();
  const picture = env.art[fileOf(name, env.ctx)];
  w.backgroundColor = c(s.back[0][1]);
  if (picture) w.backgroundImage = picture;
  else w.backgroundGradient = ui.gradient(s.back.map(([at, hex]) => [at, c(hex)]));
  w.setPadding(13, 16, 12, 16); // top, left, bottom, right
  header(ui, w, f, env, s);
  ui.fill(w);
  MIDDLE[name](ui, w, f, env, s, !!picture);
  heroPanel(ui, w, f, env, s);
  ui.space(w, 9);
  env.bar(w, s.bar);
  return w;
}

function skin(ui, env, name) {
  const { c } = ui;
  const { skin: k, bar } = SCENES[name];
  return { bg: c(k.bottom), gradient: ui.gradient([[0, c(k.top)], [1, c(k.bottom)]]), card: c('#FFFFFF', 0.10), text: c(k.text), sec: c(k.text, 0.78), ter: c(k.text, 0.56), accent: c(k.accent), bar: name === 'school' ? { bg: ['#FFFFFF', 0.16], fg: '#FFFFFF', onBg: bar.onBg, onFg: bar.onFg } : bar };
}

const scene = (name) => ({
  art: (f, env) => [fileOf(name, env.ctx)].filter(Boolean),
  skin: (ui, env) => skin(ui, env, name),
  render: (ui, f, env) => render(ui, f, env, name),
});

module.exports = { scene, SCENES, newYear, animalOf, isStrong, fileOf, whenText };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/metro-lines.js": [function (module, exports, require) {
'use strict';
// 捷運路線圖, the pure part: four maps, which things become stations, where the red line runs and where
// the names go. Every line runs at a multiple of 45°, so a shape is its extent along four axes (x, y,
// x+y, x−y), and two shapes are clear of each other when one of the four keeps them apart.

const { estimate, clip } = require('../draw');
const { itemName, whenShort, em, CJK_RE } = require('./shorten');

const W = 352;
const H = 351;
const MAIN = 24; // the orange line
const THIN = 11; // the other lines
const EDGE = 2.5; // the dark edge where lines cross
const AREA = { x0: 15, x1: 337, y0: 109, y1: 306 }; // names stay between the sign and the buttons
const WX = { y0: 283, y1: 303 };
const NAME = [12.5, 11.5]; // a long name may be a little smaller
const WHEN = 11;
const SPOT = 9.5; // radius of a station with its edge
const CROSS = 12.5; // … of one on the red line
const HERO = 25;
const TRAIN = 23; // half its length
const R2 = Math.SQRT2;
const CJK_ALL = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF…]/g;
// Chinese is one em wide in every weight; only the rest has to be estimated.
function widthOf(str, size) {
  const rest = String(str).replace(CJK_ALL, '');
  return (String(str).length - rest.length) * size + estimate(rest, size, 'bold');
}

// ---------------------------------------------------------------- shapes

const box = (x0, y0, x1, y1) => [x0, x1, y0, y1, x0 + y0, x1 + y1, x0 - y1, x1 - y0];
const disc = (x, y, r) => [x - r, x + r, y - r, y + r, x + y - r * R2, x + y + r * R2, x - y - r * R2, x - y + r * R2];
const CAP = 5; // lines reach a little beyond their corners
function strip([ax, ay], [bx, by], width) {
  const h = width / 2 + EDGE;
  const [flat, tall] = [ay === by, ax === bx];
  const [gx, gy] = [flat ? CAP : tall ? h : h / R2 + CAP, tall ? CAP : flat ? h : h / R2 + CAP];
  const [gu, gv] = flat || tall ? [h + CAP, h + CAP] : (bx - ax) * (by - ay) > 0 ? [CAP * R2, h * R2] : [h * R2, CAP * R2];
  const span = (p, q, g) => [Math.min(p, q) - g, Math.max(p, q) + g];
  return [...span(ax, bx, gx), ...span(ay, by, gy), ...span(ax + ay, bx + by, gu), ...span(ax - ay, bx - by, gv)];
}
const strips = (pts, width) => pts.slice(1).map((p, i) => strip(pts[i], p, width));
const hit = (a, b, gap = 0) => a[0] < b[1] + gap && b[0] < a[1] + gap && a[2] < b[3] + gap && b[2] < a[3] + gap
  && a[4] < b[5] + gap * R2 && b[4] < a[5] + gap * R2 && a[6] < b[7] + gap * R2 && b[6] < a[7] + gap * R2;

// A line with round corners: { cmds for the canvas, pts and at[] = distance of each point from the start }
function course(points, radius) {
  const cmds = [['M', ...points[0]]];
  const pts = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [p, q, r] = [points[i - 1], points[i], points[i + 1]];
    const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const [u, v] = [unit(q, p), unit(q, r)];
    const d = radius * Math.tan((Math.PI - Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])))) / 2);
    const [a, b] = [[q[0] + u[0] * d, q[1] + u[1] * d], [q[0] + v[0] * d, q[1] + v[1] * d]];
    cmds.push(['L', ...a], ['Q', ...q, ...b]);
    for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([0, 1].map((n) => (1 - t) * (1 - t) * a[n] + 2 * t * (1 - t) * q[n] + t * t * b[n])); }
  }
  pts.push(points[points.length - 1]);
  cmds.push(['L', ...points[points.length - 1]]);
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { cmds, pts, at };
}

// [x, y, direction x, direction y] at a distance along a course
function along(road, s) {
  let i = 1;
  while (i < road.pts.length - 1 && road.at[i] < s) i += 1;
  const [a, b] = [road.pts[i - 1], road.pts[i]];
  const l = road.at[i] - road.at[i - 1] || 1;
  const t = (s - road.at[i - 1]) / l;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
}
// How far along a course a point on it lies.
function distanceTo(road, [x, y]) {
  let best = [1e9, 0];
  for (let i = 1; i < road.pts.length; i++) {
    const [a, b] = [road.pts[i - 1], road.pts[i]];
    const l = road.at[i] - road.at[i - 1] || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l)));
    const d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y);
    if (d < best[0]) best = [d, road.at[i - 1] + t * l];
  }
  return best[1];
}
// '-', '/' or '\': which way the line runs there
const wayOf = ([, , dx, dy]) => (Math.abs(dy) < 0.38 ? '-' : dx * dy > 0 ? '\\' : '/');

// ---------------------------------------------------------------- the four maps

// Drawn with the hero early on the line. When several things come before it the map is mirrored, so the
// hero stands near the end. exit: the corner of the yellow sign that stays put; time: left edge and top
// of its line; near: a station before the hero; spots: 1–4 after it. Mirrored: far: 1–3 before, tail: 1–2 after;
// turned: what isn't simply mirrored then, because the corner with the weather stays at the left.
const MAPS = [
  { // up to the hero, then down to the right
    main: [[-24, 214], [62, 214], [100, 176], [174, 176], [253, 255], [376, 255]], hero: [138, 176], exit: [120, 151, 'r', 'b'], time: [168, 108],
    near: [[[81, 195]]], spots: [[[277, 255]], [[215, 217], [302, 255]], [[212, 214], [275, 255], [327, 255]], [[201, 203], [231, 233], [277, 255], [328, 255]]],
    far: [[[220, 222]], [[266, 255], [207, 209]], [[272, 255], [234, 236], [202, 204]]], tail: [[[81, 195]], [[84, 192], [30, 214]]],
    lines: [[0, [[-24, 132], [94, 132], [138, 176]]], [1, [[-24, 266], [168, 266], [200, 298], [200, 375]]]], sea: [[-2, 250], [80, 250], [181, 351], [-2, 351]],
  },
  { // a long climb, then straight along the top
    main: [[-24, 262], [66, 262], [172, 156], [376, 156]], hero: [130, 198], exit: [109, 175, 'r', 'b'], time: [170, 198],
    near: [[[85, 243]]], spots: [[[256, 156]], [[214, 156], [298, 156]], [[204, 156], [262, 156], [320, 156]], [[196, 156], [242, 156], [287, 156], [332, 156]]],
    far: [[[236, 156]], [[264, 156], [204, 156]], [[270, 156], [230, 156], [190, 156]]], tail: [[[32, 262]], [[86, 242], [28, 262]]],
    lines: [[0, [[-24, 198], [130, 198]]], [1, [[376, 279], [222, 279], [190, 311], [190, 375]]], [2, [[376, 293], [229, 293], [204, 318], [204, 375]]]], sea: [[-2, 262], [95, 262], [184, 351], [-2, 351]],
    turned: { lines: [[0, [[376, 198], [222, 198]]], [1, [[222, 198], [206, 198], [206, 375]]]], sea: [[-2, 268], [100, 268], [183, 351], [-2, 351]] },
  },
  { // low at first, then up to the right
    main: [[-24, 256], [214, 256], [304, 166], [376, 166]], hero: [142, 256], exit: [142, 229, 'c', 'b'], time: [18, 108],
    near: [[[84, 256]]], spots: [[[256, 214]], [[236, 234], [326, 166]], [[192, 256], [256, 214], [326, 166]], [[190, 256], [238, 232], [274, 196], [331, 166]]],
    far: [[[250, 220]], [[276, 194], [236, 234]], [[287, 183], [259, 211], [231, 239]]], tail: [[[80, 256]], [[92, 256], [40, 256]]],
    lines: [[0, [[-24, 190], [142, 190], [142, 256]]], [1, [[376, 284], [260, 284], [233, 311], [233, 375]]]], sea: [[-2, 256], [100, 256], [195, 351], [-2, 351]],
    turned: { lines: [[0, [[376, 190], [210, 190], [210, 256]]], [1, [[376, 290], [252, 290], [231, 311], [231, 375]]]], sea: [[-2, 264], [96, 264], [183, 351], [-2, 351]] },
  },
  { // along the top, then down
    main: [[-24, 150], [214, 150], [304, 240], [376, 240]], hero: [142, 150], exit: [142, 177, 'c', 't'], time: [18, 209],
    near: [[[84, 150]]], spots: [[[256, 192]], [[236, 172], [326, 240]], [[192, 150], [256, 192], [326, 240]], [[190, 150], [238, 174], [274, 210], [328, 240]]],
    far: [[[250, 186]], [[276, 212], [236, 172]], [[287, 223], [259, 195], [231, 167]]], tail: [[[80, 150]], [[92, 150], [40, 150]]],
    lines: [[0, [[-24, 206], [142, 206], [142, 150]]], [1, [[376, 297], [295, 297], [281, 311], [281, 375]]]], sea: [[-2, 272], [100, 272], [179, 351], [-2, 351]],
  },
];

// ---------------------------------------------------------------- what stops where

const isMarket = (i) => i.kind === 'macro' || i.kind === 'market';
const isRunning = (h) => h.kind === 'now' || h.verb === '後結束';

/** The things on the line, in order of time. → { before, after, far } */
function stops(f) {
  const h = f.hero;
  const running = isRunning(h);
  const early = (i) => i.overdue || (h.target ? i.at < h.target : i.days < h.days);
  const late = f.items.find((i) => i.overdue);
  const plain = f.items.filter((i) => !isMarket(i) && (!i.overdue || (i === late && !running)));
  // One thing from the stock market: big news first, if it is not too far away.
  const news = f.items.find((i) => i.kind === 'macro' && i.days <= 30) || f.items.find(isMarket) || null;
  const first = plain.filter((i) => !running && early(i));
  const rest = plain.filter((i) => !first.includes(i));
  const newsFirst = !!news && !running && early(news);
  const far = newsFirst || first.length >= 2; // only the long side has room for the red line
  const [a, b] = far ? [3, 2] : [1, 4];
  const line = (list, room, mine) => [...list.slice(0, room - (mine ? 1 : 0)), ...(mine ? [news] : [])].sort((x, y) => x.at - y.at || x.rank - y.rank);
  return { before: line(first, a, newsFirst), after: line(rest, b, !!news && !newsFirst), far };
}

// Shorter still, when there is no room for more.
const LESS = [[/^高鐵.*開賣$/, '高鐵開賣'], [/^選課\s*(?=初選|加退選)/, ''], [/圖書館的/, ''], [/^(\d+ 月營收).*$/, '$1']];
function cutTo(s, max) {
  const t = clip(s, max, 1, 'bold').slice(0, -1);
  const gap = t.lastIndexOf(' ');
  return `${(gap > 3 && /[A-Za-z]$/.test(t) && /^[A-Za-z]/.test(s.slice(t.length)) ? t.slice(0, gap) : t).trim()}…`; // whole English words
}

// From the longest name to the shortest that still says something: [{ text, cost }]. Cutting comes last.
function namesOf(i, courses) {
  const out = [];
  const fits = (s, max) => em(s, 'bold') <= max * 1.05 + 0.2;
  const named = i.kind === 'market' ? { ...i, short: i.title.replace(/(營收公布)期限$/, '$1') } : i;
  [8.2, 7.2, 6.2, 5.2, 4.3].forEach((max, n) => {
    let text = itemName(named, max, courses);
    if (!fits(text, max)) text = LESS.reduce((x, [re, to]) => (fits(x, max) ? x : x.replace(re, to)), text);
    const cut = !fits(text, max);
    if (cut) text = cutTo(text, max);
    if (!out.some((x) => x.text === text)) out.push({ text, cost: n * 2.2 + (cut ? 9 : 0) });
  });
  return out;
}

/** The words on the yellow sign: the room, or the date when there is none. → one or two lines, or [] */
function exitWords(h, target) {
  const width = (s) => estimate(s, 1, 'bold');
  const fold = (s) => {
    const cuts = [...s].map((ch, i) => i).filter((i) => i && (/\s/.test(s[i]) || s[i - 1] === '）'));
    const pair = cuts.map((i) => [s.slice(0, i).trim(), s.slice(i).trim()]).filter((p) => p[1]).sort((p, q) => Math.max(...p.map(width)) - Math.max(...q.map(width)))[0];
    return (width(s) <= 4.1 ? [s] : pair || [s]).map((x) => clip(x, 6, 1, 'bold'));
  };
  if (h.place) {
    const s = String(h.place).replace(/\s+/g, ' ').trim();
    if (h.placeNote === '教室有改') return [clip(s, 6, 1, 'bold'), '教室有改'];
    return fold(/^\d+\/\d+（/.test(s) ? s : s.replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim() || s);
  }
  const m = /(\d{1,2}\/\d{1,2})(?:（(.)）|\s+(到期))/.exec(target || h.when || '');
  return m && m[1] !== h.big ? [m[1], m[3] || `週${m[2]}`] : [];
}

// ---------------------------------------------------------------- names next to stations

// Every place a name could go: under or over a flat line, on either side of a climbing one.
function options(s) {
  const out = [];
  const off = MAIN / 2 + EDGE + 3;
  for (const { text: name, cost: loss } of s.names) for (const size of NAME) {
    for (const lines of s.when ? [2, 1] : [1]) {
      const [a, b] = [widthOf(name, size), s.when ? widthOf(s.when, lines === 2 ? WHEN : size) : 0];
      const w = Math.ceil(lines === 2 ? Math.max(a, b) : a + (b ? b + 4 : 0)) + 1;
      const h = lines === 2 ? 26 : 14;
      const base = loss + (size < NAME[0] ? 1.2 : 0) + (lines === 1 && s.when ? 4 : 0);
      const push = (side, x0, y0, align, cost) => {
        if (x0 >= AREA.x0 && x0 + w <= AREA.x1 && y0 >= AREA.y0 && y0 + h <= AREA.y1) out.push({ kind: `${name}|${lines}|${side}`, name, size, lines, align, x0, y0, w, h, cost: base + cost, shape: box(x0, y0, x0 + w, y0 + h) });
      };
      for (const way of s.ways) if (way === '-') {
        for (const [y0, c] of [[s.y + off, 0], [s.y - off - h, 0.4]]) {
          for (const part of [0, 0.2, -0.2, 0.4, -0.4]) { // centred, or moved to one side
            const x0 = Math.min(AREA.x1 - w, Math.max(AREA.x0, s.x - w / 2 + part * w));
            const moved = x0 - (s.x - w / 2);
            if (Math.abs(moved) < w / 2 - 3) push(c, x0, y0, moved > 1 ? 'left' : moved < -1 ? 'right' : 'center', c + Math.abs(moved) * 0.06);
          }
          push(c, s.x + CROSS, y0, 'left', c + 2.6); // beside a line that crosses here
          push(c, s.x - CROSS - w, y0, 'right', c + 2.6);
        }
      } else {
        const q = off * R2;
        for (const dy of [0, -5, 5, -10, 10, -15, 15, -20, 20, -26, 26, -32, 32]) {
          const y0 = s.y + dy - h / 2;
          const [right, left] = way === '\\' ? [s.x - s.y + q + y0 + h, s.x - s.y - q + y0] : [s.x + s.y + q - y0, s.x + s.y - q - y0 - h];
          const [x0, x1] = [Math.max(right, s.x + s.r + 4), Math.min(left, s.x - s.r - 4)];
          push('r', x0, y0, 'left', Math.abs(dy) * 0.13 + (x0 - s.x - 14) * 0.12);
          push('l', x1 - w, y0, 'right', Math.abs(dy) * 0.13 + (s.x - x1 - 14) * 0.12 + 0.3);
        }
      }
    }
  }
  return out;
}

const cheap = (a, b) => a.cost - b.cost;

// The cheapest set of places that keeps the names clear of `lines` and of each other; null if there is none.
// The list runs along the line, so names that could meet are tried one after the other.
function settle(choices, lines) {
  // A few of every kind (name, one or two lines, side), so that short names are tried as well.
  const lists = choices.map((c) => { const n = {}; return c.filter((o) => (n[o.kind] || 0) < 4 && !lines.some((b) => hit(o.shape, b, 2)) && (n[o.kind] = (n[o.kind] || 0) + 1)).slice(0, 60); });
  if (lists.some((l) => !l.length)) return null;
  const least = lists.map((l, i) => lists.slice(i).reduce((sum, q) => sum + q[0].cost, 0)); // the rest costs at least this
  const picked = [];
  let best = null;
  let steps = 0;
  const go = (k, cost) => {
    if (k === lists.length) { best = { cost, picked: picked.slice() }; return; }
    for (const o of lists[k]) {
      steps += 1;
      if ((best && cost + o.cost + (least[k + 1] || 0) >= best.cost) || steps > 2500) return;
      let free = true;
      for (let i = k - 1; free && i >= 0; i--) free = !hit(picked[i].shape, o.shape, 4);
      if (!free) continue;
      picked[k] = o;
      go(k + 1, cost + o.cost);
    }
  };
  go(0, 0);
  return best;
}

// ---------------------------------------------------------------- the red line

// The lower corners of the LED sign: a line may pass behind the sign, but not peep out beside it.
const CORNERS = [box(19, 90, 28, 103), box(324, 90, 333, 103)];

// Ways for the red line through a station: out of the picture on one or two sides, never through
// `solid` and never touching the orange line again. The longest come first.
function redWays(s, solid, orange) {
  const [x, y] = [s.x, s.y];
  const arms = [];
  const add = (dir, pts) => {
    const [p1, p2] = pts;
    const skip = 15 / Math.max(15, Math.hypot(p2[0] - x, p2[1] - y)); // its first bit is under the station
    const parts = strips([[x + (p2[0] - x) * skip, y + (p2[1] - y) * skip], ...pts.slice(1)], THIN);
    const own = disc(...p1, 1);
    if (parts.some((p, i) => solid.some((b) => hit(p, b, 3)) || orange.some((b) => !(i === 0 && hit(b, own)) && hit(p, b, 3)))) return;
    const seen = pts.slice(1).reduce((sum, p, i) => {
      const q = pts[i];
      const n = 12;
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]) / n;
      for (let k = 0; k < n; k++) { const [a, b] = [q[0] + ((p[0] - q[0]) * k) / n, q[1] + ((p[1] - q[1]) * k) / n]; if (a > 0 && a < W && b > 106 && b < 308) sum += l; }
      return sum;
    }, 0);
    arms.push({ dir, pts, seen, bends: pts.length - 2 });
  };
  add('N', [[x, y], [x, 94]]);
  add('S', [[x, y], [x, 375]]);
  if (s.ways[0] !== '-') { add('E', [[x, y], [376, y]]); add('W', [[x, y], [-24, y]]); }
  for (const d of [26, 31, 40, 54, 68, 82, 96, 111]) {
    for (const side of [1, -1]) {
      const wide = side > 0 ? 376 - x : x + 24;
      const up = Math.min(wide, y - d - 94);
      const down = Math.min(wide, 375 - y - d);
      if (up > 20) add('N', [[x, y], [x, y - d], [x + side * up, y - d - up]]);
      if (down > 24) add('S', [[x, y], [x, y + d], [x + side * down, y + d + down]]);
    }
  }
  const ways = arms.map((a) => ({ dir: a.dir, arms: [a.pts], seen: a.seen, bends: a.bends }));
  for (const a of arms) for (const b of arms) if ((a.dir === 'N' && b.dir === 'S') || (a.dir === 'W' && b.dir === 'E')) ways.push({ dir: a.dir + b.dir, arms: [a.pts, b.pts], seen: a.seen + b.seen, bends: a.bends + b.bends });
  const kept = {}; // a few of every kind, as each leaves other places free for the names
  return ways.map((r) => ({ ...r, cost: 7 - Math.min(7, r.seen / 30) + r.bends * 0.5 })).sort((a, b) => a.cost - b.cost).filter((r) => { kept[r.dir] = (kept[r.dir] || 0) + 1; return kept[r.dir] <= 3; });
}

const heading = (a, b) => `${Math.sign(b[0] - a[0]) * Math.sign(b[1] - a[1])}${a[0] === b[0] ? 'v' : a[1] === b[1] ? 'h' : ''}`;
// Two lines on top of each other for a while, instead of crossing.
const together = (p, q) => p.some((a, i) => i && q.some((b, j) => j && heading(p[i - 1], a) === heading(q[j - 1], b) && hit(strip(p[i - 1], a, THIN), strip(q[j - 1], b, THIN), 1)));

// ---------------------------------------------------------------- the whole picture

/**
 * o: { courses, wx: width of the weather, target: "12/24（四）" of the hero }
 * → { far, road, hero, exit, time, train, now, stations, red, lines, sea, right: the weather is there, fixed } in points
 */
function plan(f, day, o = {}) {
  const spec = MAPS[day % MAPS.length];
  const h = f.hero;
  const s = stops(f);
  const turn = s.far ? ([x, y]) => [W - x, y] : (p) => p;
  const main = s.far ? spec.main.map(turn).reverse() : spec.main;
  const road = course(main, 16);
  const [hx, hy] = turn(spec.hero);
  const orange = strips(main, MAIN);

  const words = exitWords(h, o.target);
  const [ew, eh] = [Math.max(36, Math.ceil(Math.max(0, ...words.map((t) => widthOf(t, 12))) + 13)), words.length * 15 + 8];
  const [ex, ey] = turn(spec.exit);
  const exit = words.length ? { words, w: ew, h: eh, x: spec.exit[2] === 'c' ? ex - ew / 2 : s.far ? ex : ex - ew, y: spec.exit[3] === 'b' ? ey - eh : ey } : null;
  const size = CJK_RE.test(h.big) ? 46 : 54;
  const tw = Math.min(168, estimate(h.big, size, 'heavy') + (h.unit ? 28 : 0));
  const time = { x: s.far ? W - spec.time[0] - tw : spec.time[0], y: spec.time[1], w: tw, size, right: s.far };

  const place = (item, [x, y], side) => ({ item, side, x, y, market: isMarket(item), r: isMarket(item) ? CROSS : SPOT, names: namesOf(item, o.courses), when: item.overdue ? '已過期' : whenShort(item), ways: [wayOf(along(road, distanceTo(road, [x, y])))] });
  const put = (list, spots, side) => list.map((item, i) => place(item, turn(spots[list.length - 1][i]), side));
  const stations = [...put(s.before, s.far ? spec.far : spec.near, 'before'), ...put(s.after, s.far ? spec.tail : spec.spots, 'after')];

  // The train rolls towards the hero as time runs out, but not past a station before it.
  const from = main[1][0] < 60 ? 49 : 57;
  const stop = !s.far && s.before.length ? distanceTo(road, [stations[0].x, stations[0].y]) - SPOT - 3 : distanceTo(road, [hx, hy]) - HERO - 1;
  const gone = s.far ? 0 : isRunning(h) ? 1 : Math.max(0, Math.min(1, h.progress || 0));
  const train = from + Math.max(0, stop - TRAIN - 2.5 - from) * gone;
  const body = along(road, train);
  const [sea, others, right] = s.far && spec.turned ? [spec.turned.sea, spec.turned.lines, false] : [spec.sea.map(turn), spec.lines.map(([tone, pts]) => [tone, pts.map(turn)]), s.far];

  const solid = [
    box(time.x - 2, time.y + 11, time.x + time.w + 2, time.y + 55), disc(hx, hy, HERO), ...[-14, 0, 14].map((d) => disc(...along(road, train + d).slice(0, 2), 13)),
    ...(exit ? [box(exit.x - 1, exit.y - 1, exit.x + exit.w + 1, exit.y + exit.h + 1)] : []),
    ...(o.wx ? [right ? box(W - 18 - o.wx, WX.y0, W - 16, WX.y1) : box(16, WX.y0, 18 + o.wx, WX.y1)] : []),
  ];
  const dots = stations.map((q) => disc(q.x, q.y, q.r));
  const here = wayOf(body);
  const bent = here !== '-' && [-16, 16].some((d) => wayOf(along(road, train + d)) !== here);
  const now = { names: [{ text: '現在', cost: 0 }], when: '', x: body[0], y: body[1], r: 0, ways: here === '-' ? ['-'] : bent ? [here, '-'] : [here] };
  const extra = others.map(([tone, pts]) => ({ tone, pts }));
  const cross = stations.find((q) => q.market);
  const around = [...solid, ...dots.filter((d, i) => stations[i] !== cross)];
  const free = cross ? redWays(cross, [...around, ...CORNERS], orange) : [{ arms: [], cost: 0 }];
  const ways = free.length ? free : redWays(cross, around, orange);

  // Everything if it fits; then without the other lines, without 「現在」, at last with one thing less.
  const still = [...solid, ...dots, ...orange];
  const [where, ...choices] = [now, ...stations].map((q) => options(q).filter((x) => !still.some((d) => hit(x.shape, d, 2))).sort(cheap));
  const all = [where, ...choices];
  let best = null;
  for (const [lines, list] of [[extra, all], [extra.slice(0, 1), all], [extra.slice(1), all], [extra, choices], [[], all], [[], choices]]) {
    const loss = (extra.length - lines.length) * 6 + (list === all ? 0 : 9); // rather one line less than a name cut short
    if (list.some((l) => !l.length) || (best && loss >= best.cost)) continue;
    const beside = lines.flatMap((l) => strips(l.pts, THIN));
    for (const way of ways) {
      if (best && way.cost + loss >= best.cost) break; // they come cheapest first
      if (lines.some((l) => way.arms.some((a) => together(l.pts, a)))) continue;
      const red = way.arms.flatMap((a) => strips(a, THIN));
      const got = settle(list, [...beside, ...red]);
      const cost = got && got.cost + way.cost + loss;
      if (got && (!best || cost < best.cost)) best = { cost, picked: list === all ? [...got.picked.slice(1), got.picked[0]] : got.picked, red: way.arms, lines, fixed: [...still, ...beside, ...red] };
    }
  }
  if (!best) {
    const least = ways.length ? stations.map((q) => q.item).sort((x, y) => y.rank - x.rank)[0] : cross.item;
    return plan({ ...f, items: f.items.filter((i) => i !== least) }, day, o);
  }
  return {
    far: s.far, road, hero: [hx, hy], exit, time, train, now: best.picked[stations.length] || null, stations: stations.map((q, i) => ({ ...q, label: best.picked[i] })),
    red: best.red, lines: best.lines, sea, right, fixed: best.fixed,
  };
}

module.exports = { plan, stops, widthOf, exitWords, redWays, course, along, distanceTo, box, disc, strip, strips, hit, isMarket, isRunning, MAPS, W, H, MAIN, THIN, EDGE, NAME, WHEN, AREA, HERO, TRAIN };
}, {"../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/metro.js": [function (module, exports, require) {
'use strict';
// 捷運路線圖: everything ahead is a station on the orange line, in order of time; the next one is on the LED
// sign, and where the red line crosses it is news from the stock market. metro-lines.js works out where
// everything goes. The map is one drawing, the sign another; the time, the countdown and the taps are native.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { variantOf, CJK_RE } = require('./shorten');
const { plan, along, course, isRunning, widthOf, W, H, MAIN, THIN, EDGE, WHEN, HERO } = require('./metro-lines');

const DOTS = 'metro-led-1.png'; // the dark mask between the lamps of the sign
const SIGN = { w: 320, h: 92, pad: 16, row: 17 };
const AMBER = { hot: '#FFCB66', glow: '#FF9A17' };
const GREEN = { hot: '#A6FFC0', glow: '#2FE070' };
const RED = { hot: '#FFA79C', glow: '#FF3B2E' };

// rim: the edge of stations and trains; edge: between crossing lines
const LOOKS = [
  { // 夜
    bg: '#101A2E', edge: '#0C1424', rim: '#0C1424', sea: ['#16335F', '#0F2140'], shore: '#2C5590', text: '#FFFFFF', sub: '#C2D1E8', soon: '#FFC66E', late: '#FF9FAA', market: '#FFB3BC',
    main: '#FF9E1B', shine: '#FFC66E', red: '#F2364B', lines: ['#12B981', '#2E7CF6', '#8B6CF0'], metal: ['#7A8492', '#1D232B'], bar: { bg: '#FFFFFF', fg: '#101A2E', onBg: '#FF9E1B', onFg: '#101A2E', r: 7 },
  },
  { // 日
    bg: '#F5F2EA', edge: '#F5F2EA', rim: '#20252D', sea: ['#CBE3EF', '#DDEDF3'], shore: '#8DBBD2', text: '#16191F', sub: '#4E5663', soon: '#A84300', late: '#C4122F', market: '#C4122F',
    main: '#FA8A16', shine: '#FFC98A', red: '#E3172F', lines: ['#008C5F', '#0070BD', '#8246AF'], metal: ['#8C95A1', '#2A3038'], bar: { bg: '#20252D', fg: '#FFFFFF', onBg: '#FA8A16', onFg: '#16191F', r: 7 },
  },
  { // 湖水綠
    bg: '#0A2B2C', edge: '#061D1E', rim: '#061D1E', sea: ['#14494B', '#0D3537'], shore: '#2F807D', text: '#FFFFFF', sub: '#BFDAD5', soon: '#FFCE7A', late: '#FFA3A3', market: '#FFB7B0',
    main: '#FF9E1B', shine: '#FFD08A', red: '#FF4A4A', lines: ['#F3D250', '#4BB9F2', '#A8E05F'], metal: ['#7B918F', '#172524'], bar: { bg: '#F6F1E3', fg: '#0A2B2C', onBg: '#FF9E1B', onFg: '#0A2B2C', r: 7 },
  },
  { // 夜紫
    bg: '#211733', edge: '#160E25', rim: '#160E25', sea: ['#3A2760', '#2B1C49'], shore: '#6E52A6', text: '#FFFFFF', sub: '#D0C6E8', soon: '#FFC66E', late: '#FFA0B4', market: '#FFB0C4',
    main: '#FF9630', shine: '#FFC98F', red: '#FF3D64', lines: ['#2BD0BE', '#6D8BFF', '#D77BF0'], metal: ['#857C99', '#211B2C'], bar: { bg: '#FFFFFF', fg: '#211733', onBg: '#FF9630', onFg: '#211733', r: 7 },
  },
];
const lookOf = (env) => LOOKS[variantOf(env, LOOKS.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// Text by its middle: Chinese sits lower in its line than digits do.
const mid = (cv, str, x, y, o) => cv.text(str, x, y - o.size * (CJK_RE.test(str) ? 0.68 : 0.6), o);

// ---------------------------------------------------------------- the sign

// { label, tone, day, right, lines: [1 or 2], size }
function signWords(h, p) {
  const label = h.big === '過期' ? '過站了' : isRunning(h) ? '本站' : h.big === '現在' ? '到站了' : h.kind === 'term' ? '終點站' : h.kind === 'free' ? h.label
    : p.stations.some((s) => s.side === 'before') ? '下一大站' : '下一站';
  const day = h.target && h.day && h.day !== '今天' ? h.day : '';
  const wide = SIGN.w - 2 * SIGN.pad;
  const title = h.title;
  const size = fitSize(title, wide, 33, 23, 'bold');
  // Without a countdown: the date, unless the yellow sign has it already.
  const dated = !h.place && p.exit;
  const right = h.target ? h.verb : dated ? (h.kind === 'term' || h.big === '過期' ? h.label : h.day) : h.when && h.when !== h.big ? h.when : '';
  const out = { label, tone: h.big === '過期' ? RED : GREEN, day, right, lines: [title], size };
  if (estimate(title, size, 'bold') <= wide) return out;
  // Two smaller lines; the first ends at a gap if there is one near its end.
  out.size = 18.5;
  let n = 1;
  while (n < title.length && estimate(title.slice(0, n + 1), out.size, 'bold') <= wide) n += 1;
  const gap = Math.max(...[' ', '/', '）', '、', '，'].map((ch) => title.lastIndexOf(ch, n - 1)));
  const cut = gap > n * 0.4 ? gap + 1 : n;
  out.lines = [title.slice(0, cut).trim(), clip(title.slice(cut).trim(), wide, out.size, 'bold')].filter(Boolean);
  return out;
}

const RING = [1.3, 2.8].flatMap((r) => Array.from({ length: 8 }, (_, i) => [r * Math.cos((i * Math.PI) / 4), r * Math.sin((i * Math.PI) / 4)]));

function signPicture(ui, k, s, dots) {
  const { c } = ui;
  const { w, h, pad } = SIGN;
  const cv = createCanvas(ui, w, h, { scale: 3 });
  // A metal frame with the light from above.
  cv.round(0, 0, w, h, 13, c(k.metal[1]));
  cv.round(0, 0, w, h - 16, 13, c(k.metal[0]));
  for (let i = 0; i < 20; i++) cv.rect(0, 13 + i * 3.3, w, 3.4, c(mix(k.metal[0], k.metal[1], (i + 1) / 20)));
  cv.round(9, 0.6, w - 18, 1, 0.5, c('#FFFFFF', 0.4));
  cv.round(4, 4, w - 8, h - 8, 9.8, c('#030303'));
  cv.round(5, 5, w - 10, h - 10, 9, c('#0A0705'));
  cv.round(7, 7, w - 14, h - 14, 6, c('#33240F')); // lamps that are off

  const words = [{ t: s.label, x: pad, y: 24.5, size: SIGN.row, tone: s.tone, align: 'left', w: 100 }];
  const after = pad + widthOf(s.label, SIGN.row) + 9;
  if (s.day) words.push({ t: s.day, x: after, y: 24.5, size: SIGN.row, tone: AMBER, align: 'left', w: 80 });
  if (s.right) words.push({ t: s.right, x: w - pad, y: 24.5, size: SIGN.row, tone: AMBER, align: 'right', w: w - pad - after - 4, min: 11 });
  const [one] = s.lines;
  if (s.lines.length === 1 && one.length > 1 && one.length <= 5 && [...one].every((ch) => CJK_RE.test(ch))) {
    // Short names are spaced out, as on real signs.
    const step = Math.min(56, (w - 2 * pad - s.size) / (one.length - 1));
    [...one].forEach((ch, i) => words.push({ t: ch, x: pad + i * step, y: 61, size: s.size, tone: AMBER, align: 'left', w: 50 }));
  } else s.lines.forEach((t, i) => words.push({ t, x: pad, y: s.lines.length === 1 ? 61 : 50 + i * 22.5, size: s.size, tone: AMBER, align: 'left', w: w - 2 * pad + 4 }));
  const say = (q, color, dx = 0, dy = 0) => mid(cv, q.t, q.x + dx, q.y + dy, { size: q.size, color, weight: 'bold', align: q.align, w: q.w, min: q.min });
  for (const q of words) for (const [dx, dy] of RING) say(q, c(q.tone.glow, 0.075), dx, dy);
  for (const q of words) say(q, c(q.tone.hot));
  if (dots) cv.image(dots, 5, 5, w - 10, h - 10);
  else {
    // The same grid from straight lines while the picture isn't on the phone yet.
    const grid = new ui.sc.Path();
    for (let x = 7; x < w - 7; x += 2) grid.addRect(new ui.sc.Rect(Math.round(x * 3), 21, 2, (h - 14) * 3));
    for (let y = 7; y < h - 7; y += 2) grid.addRect(new ui.sc.Rect(21, Math.round(y * 3), (w - 14) * 3, 2));
    cv.g.addPath(grid);
    cv.g.setFillColor(c('#0A0705', 0.86));
    cv.g.fillPath();
  }
  // The glow between and around the lamps.
  for (const q of words) for (const [dx, dy] of RING.slice(0, 8)) say(q, c(q.tone.glow, 0.05), dx, dy);
  for (const q of words) say(q, c(q.tone.hot, 0.42));
  return cv.done();
}

// ---------------------------------------------------------------- the map

function drawLine(cv, c, k, pts, color) {
  const { cmds } = course(pts, 11);
  cv.line(cmds, c(k.edge), THIN + 2 * EDGE);
  cv.line(cmds, c(color), THIN);
}

// A rounded box in the train's own measures (along the line, across it), so that it bends with the line.
function onLine(road, s, [a0, o0, a1, o1], rear, front) {
  const list = [];
  const arc = (a, o, r, from) => { for (let i = 0; i <= 5; i++) { const q = ((from + i * 18) * Math.PI) / 180; list.push([a + r * Math.cos(q), o + r * Math.sin(q)]); } };
  const side = (o, from, to) => { const n = Math.max(1, Math.round(Math.abs(to - from) / 5)); for (let i = 1; i < n; i++) list.push([from + ((to - from) * i) / n, o]); };
  arc(a0 + rear, o0 + rear, rear, 180);
  side(o0, a0 + rear, a1 - front);
  arc(a1 - front, o0 + front, front, 270);
  arc(a1 - front, o1 - front, front, 0);
  side(o1, a1 - front, a0 + rear);
  arc(a0 + rear, o1 - rear, rear, 90);
  return [...list.map(([a, o], i) => { const [x, y, dx, dy] = along(road, s + a); return [i ? 'L' : 'M', x - dy * o, y + dx * o]; }), ['Z']];
}

function drawTrain(cv, c, k, road, s) {
  const part = (b, color, rear = 1.5, front = 1.5) => cv.fill(onLine(road, s, b, rear, front), c(color));
  part([-25.2, -13, 25.2, 13], k.rim, 9, 12);
  part([-23, -10.8, 23, 10.8], '#FFFFFF', 7, 10);
  part([13.5, -10.8, 23, 10.8], '#1A2230', 0.5, 9.4);
  for (const a of [-18.5, -8, 2.5]) part([a, -6.6, a + 8, 0.6], '#1A2230');
  part([-21, 4, 12.5, 6.6], k.main, 0.5, 0.5);
}

function drawMap(cv, ui, k, p) {
  const { c } = ui;
  cv.rect(0, 0, W, H, c(k.bg));
  // Water: 西子灣 lies at the end of the orange line.
  const [a, b, d, e] = p.sea;
  const way = Math.sign(b[0] - a[0]);
  for (let i = 0; i < 10; i++) cv.fill([['M', a[0], a[1] + i * 9], ['L', b[0] - way * i * 2, b[1] + i * 9], ['L', d[0] - way * i * 11, d[1]], ['L', ...e], ['Z']], c(mix(k.sea[0], k.sea[1], i / 9)));
  cv.line([['M', ...a], ['L', ...b], ['L', ...d]], c(k.shore), 1.5);

  for (const l of p.lines) drawLine(cv, c, k, l.pts, k.lines[l.tone]);
  // Both halves first in the dark, so the line has no seam at the station.
  for (const arm of p.red) cv.line(course(arm, 11).cmds, c(k.edge), THIN + 2 * EDGE);
  for (const arm of p.red) cv.line(course(arm, 11).cmds, c(k.red), THIN);
  cv.line(p.road.cmds, c(k.edge), MAIN + 2 * EDGE);
  cv.line(p.road.cmds, c(k.main), MAIN);
  cv.line(p.road.cmds, c(k.shine, 0.6), 2);

  for (const s of p.stations) {
    const { x, y, market } = s;
    cv.circle(x, y, s.r, c(k.rim));
    cv.circle(x, y, market ? 10 : 6.8, c('#FFFFFF'));
    if (market) cv.circleLine(x, y, 6.2, c(k.red), 3.6);
    else if (s.item.overdue) cv.circle(x, y, 3.4, c(k.red));
  }
  const [hx, hy] = p.hero;
  cv.circle(hx, hy, HERO, c(k.rim));
  cv.circle(hx, hy, 21.3, c('#FFFFFF'));
  cv.circleLine(hx, hy, 14.5, c(k.main), 7);
  cv.circle(hx, hy, 4.2, c(k.rim));
  drawTrain(cv, c, k, p.road, p.train);

  if (p.exit) {
    const { x, y, w, h, words } = p.exit;
    cv.round(x - 2.5, y - 2.5, w + 5, h + 5, 7, c(k.edge));
    cv.round(x, y, w, h, 5, c('#FFD21F'));
    words.forEach((t, i) => mid(cv, t, x + w / 2, y + 4 + 7.5 + i * 15, { size: 12, color: c('#111111'), weight: 'bold', align: 'center', w: w - 4 }));
  }
  const tone = (s) => (s.item.overdue ? k.late : s.market ? k.market : s.item.days <= 1 && !s.item.tentative ? k.soon : k.sub);
  const write = (l, str, dy, o) => mid(cv, str, l.align === 'center' ? l.x0 + l.w / 2 : l.align === 'right' ? l.x0 + l.w : l.x0, l.y0 + dy, { align: l.align, w: l.w + 12, ...o });
  for (const s of p.stations) {
    const l = s.label;
    if (l.lines === 1) { write(l, `${l.name} ${s.when}`, 7, { size: l.size, color: c(s.market || s.item.overdue ? tone(s) : k.text), weight: 'bold' }); continue; }
    write(l, l.name, 6.8, { size: l.size, color: c(k.text), weight: 'bold' });
    write(l, s.when, 20, { size: WHEN, color: c(tone(s)), weight: 'semibold' });
  }
  if (p.now) write(p.now, '現在', 7, { size: 11.5, color: c(k.sub), weight: 'semibold' });
  cv.round(12.5, 307.5, W - 25, 35, 10.5, c(k.bg)); // the lines pass behind the buttons
}

// ---------------------------------------------------------------- widget

const art = () => [DOTS];

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  const light = k === LOOKS[1];
  return { bg: c(k.bg), card: light ? c('#FFFFFF') : c('#FFFFFF', 0.09), text: c(k.text), sec: c(k.sub), ter: c(k.sub, 0.8), accent: c(light ? '#AD4700' : k.main), r: 10, bar: k.bar };
}

// Which thing each strip of the map belongs to, from left to right: [{ x0, x1, to }]
function cells(targets, y, keep) {
  const out = [];
  for (let x = 4; x < W; x += 8) {
    let to = null;
    let best = 1e9;
    for (const t of targets) for (const [x0, y0, x1, y1] of t.boxes) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)); if (d < best) [best, to] = [d, t]; }
    if (keep && x > keep.x0 && x < keep.x1) to = keep.to;
    const last = out[out.length - 1];
    if (last && last.to === to) last.x1 = x + 4;
    else out.push({ x0: x - 4, x1: x + 4, to });
  }
  return out;
}

function render(ui, f, env) {
  const { c } = ui;
  const k = lookOf(env);
  const h = f.hero;
  const wx = f.weather;
  const sky = wx ? [`${wx.day === '明天' ? '明天 ' : ''}${wx.range}`, wx.need ? '要帶傘' : ''].filter(Boolean) : [];
  const p = plan(f, variantOf(env, LOOKS.length), {
    courses: (env.ctx.courses && env.ctx.courses.courses) || [], target: h.target ? T.mdw(T.dateKey(h.target)) : '', wx: sky.length ? 20 + sky.reduce((a, s) => a + estimate(s, 12.5, 'semibold') + 5, 0) : 0,
  });
  const cv = createCanvas(ui, W, H, { opaque: true });
  drawMap(cv, ui, k, p);
  const words = signWords(h, p);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(k.bg);
  w.backgroundImage = cv.done();
  w.setPadding(14, 0, 12, 0);
  const open = { url: h.url || env.link(h.tab), title: h.title };

  const top = ui.row(w);
  ui.fill(top);
  const sign = ui.col(top, { w: SIGN.w, h: SIGN.h, pad: [11, SIGN.pad, 0, SIGN.pad], image: signPicture(ui, k, words, env.art[DOTS]) });
  ui.tap(sign, open, h.title);
  const row = ui.row(sign, { h: 27 });
  ui.fill(row);
  if (h.target) {
    ui.timer(row, h.target, env.now, SIGN.row, c(AMBER.hot), { weight: 'semibold', design: 'Monospaced', shadow: { color: c(AMBER.glow, 0.9), radius: 5 } });
    ui.space(row, Math.ceil(widthOf(words.right, SIGN.row)) + 6); // the word after it is part of the sign
  }
  ui.fill(sign);
  ui.fill(top);

  // Over the map: the time, and invisible cells that open what is drawn below them.
  const hero = { ...open, boxes: [[p.hero[0] - HERO, p.hero[1] - HERO, p.hero[0] + HERO, p.hero[1] + HERO], ...(p.exit ? [[p.exit.x, p.exit.y, p.exit.x + p.exit.w, p.exit.y + p.exit.h]] : [])] };
  const targets = [hero, ...p.stations.map((s) => ({ url: s.item.url || env.link(s.item.tab), title: s.item.title, boxes: [[s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r], [s.label.x0, s.label.y0, s.label.x0 + s.label.w, s.label.y0 + s.label.h]] }))];
  const strip = (parent, y, o, keep, draw) => {
    const line = ui.row(parent, o);
    const list = cells(targets, y, keep);
    list.forEach((q, i) => {
      const cell = ui.row(line, { w: i < list.length - 1 ? q.x1 - q.x0 : 0, h: o.h || 0, align: 'center' });
      ui.tap(cell, { url: q.to.url }, q.to.title);
      if (keep && q.to === keep.to && q.x1 > keep.x0 && q.x0 < keep.x1) draw(cell, q);
      else ui.fill(cell);
    });
    return line;
  };
  // The time keeps its distance to the sign or, low on the map, to the buttons; whatever another
  // iPhone is higher or lower goes to the other side.
  const t = p.time;
  const [head, foot] = [t.y - 106, 283 - t.y - 66];
  const bands = (y, h) => {
    const n = Math.max(1, Math.round(h / 34));
    for (let i = 0; i < n; i++) {
      const band = ui.col(w);
      ui.fill(band);
      strip(band, y + (h * (i + 0.5)) / n, { h: 12 });
      ui.fill(band);
    }
  };
  if (head > foot) bands(106, head); else ui.space(w, head);
  strip(w, t.y + 33, { h: 66 }, { x0: t.x - 8, x1: t.x + t.w + 8, to: { ...open } }, (cell, q) => {
    const last = q.x1 >= W;
    if (t.right) ui.fill(cell); else ui.space(cell, Math.max(0, t.x - q.x0));
    const inner = ui.row(cell, { align: 'bottom', gap: 4 });
    ui.text(inner, h.big, t.size, c(k.text), { weight: 'heavy', design: 'Rounded', scale: 0.5, shadow: { color: c(k.bg), radius: 6 } });
    if (h.unit) ui.text(ui.col(inner, { pad: [0, 0, 9, 0] }), h.unit, 21, c(k.text), { weight: 'bold' });
    if (t.right) ui.space(cell, Math.max(0, (last ? W : q.x1) - t.x - t.w)); else ui.fill(cell);
  });
  if (head > foot) ui.space(w, foot); else bands(t.y + 66, foot);
  const last = ui.row(w, { h: 20, pad: [0, 18, 0, 18] });
  if (p.right || !sky.length) ui.fill(last);
  if (sky.length) {
    const s = ui.row(last, { gap: 5, h: 20 });
    ui.tap(s, { url: env.link('weather') }, '天氣');
    ui.icon(s, wx.icon, 15, c(/^(sun|moon)|cloud\.sun|cloud\.moon/.test(wx.icon) ? (k === LOOKS[1] ? '#D98200' : '#FFD84A') : k.sub));
    sky.forEach((x, i) => ui.text(s, x, 12.5, c(i ? k.soon : k.text), { weight: 'semibold' }));
    if (!p.right) ui.fill(last);
  }
  ui.space(w, 8);
  env.bar(ui.row(w, { pad: [0, 16, 0, 16] }), k.bar);
  return w;
}

module.exports = { art, skin, render, signWords, LOOKS };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js","./metro-lines":"src/widget/styles/metro-lines.js"}],

"src/widget/styles/neon.js": [function (module, exports, require) {
'use strict';
// Placeholder until this style is finished.
const bento = require('./bento');

module.exports = { art: bento.art, skin: bento.skin, render: bento.render };
}, {"./bento":"src/widget/styles/bento.js"}],

"src/widget/styles/night.js": [function (module, exports, require) {
'use strict';
// 深夜: from midnight to 06:00 the widget turns its light down, whatever the style of the day is.
// Pure black, and nothing on it is brighter than 45 % white (LIMIT). One drawing: the moon in
// tonight's phase travels along an arc from midnight to sunrise, over faint stars and a
// constellation of the season. 換風格 wakes the style of the day.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName, CJK_RE } = require('./shorten');

const HOUR = 3600000;
const LIMIT = 0.171; // relative luminance of 45 % white on black

// Solid colours, strongest first: hi = the big number, mid = names, low = the rest, line = hairlines
// and buttons, link = between stars. The red keeps eyes used to the dark; the blue is moonlight.
const LOOKS = [
  { hi: '#717171', mid: '#5C5C5C', low: '#484848', line: '#1B1B1B', link: '#262626', faint: '#101010', moon: [112, 112, 112] },
  { hi: '#A3301F', mid: '#892719', low: '#701F13', line: '#260B06', link: '#371009', faint: '#160603', moon: [146, 44, 29] },
  { hi: '#4C6793', mid: '#3F567C', low: '#344766', line: '#111A29', link: '#192439', faint: '#0A0F18', moon: [76, 102, 146] },
];
const lookOf = (env) => LOOKS[(env.day || 0) % LOOKS.length];
const barLook = (k) => ({ bg: k.line, fg: k.mid, onBg: k.low, onFg: '#000000' });

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  return { bg: c('#000000'), card: c(k.faint), text: c(k.hi), sec: c(k.mid), ter: c(k.low), accent: c(k.mid), border: c(k.line), bar: barLook(k) };
}

// ---------------------------------------------------------------- the moon

/** Tonight's moon: { angle, lit } — angle 0 = new, 180 = full, 360 = new again; lit = 0–1.
 *  Main terms of Meeus, Astronomical Algorithms, ch. 48: right to within a few hours. */
function moonPhase(date) {
  const t = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  const sin = (deg) => Math.sin((deg * Math.PI) / 180);
  const d = 297.8501921 + 445267.1114034 * t;
  const sun = 357.5291092 + 35999.0502909 * t;
  const moon = 134.9633964 + 477198.8675055 * t;
  const e = d + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * d - moon) + 0.658 * sin(2 * d) + 0.214 * sin(2 * moon) + 0.11 * sin(d);
  const angle = ((e % 360) + 360) % 360;
  return { angle, lit: (1 - Math.cos((angle * Math.PI) / 180)) / 2 };
}

const PHASES = [[12, '新月'], [80, '眉月'], [100, '上弦月'], [168, '盈凸月'], [192, '滿月'], [260, '虧凸月'], [280, '下弦月'], [348, '殘月'], [361, '新月']];
const phaseName = (angle) => PHASES.find(([to]) => angle < to)[1];

// The dark plains on the disc: x, y, radius on a disc of radius 1, north up. Overlapping, so they
// run into each other like the real ones.
const PLAINS = [
  [-0.6, -0.2, 0.24], [-0.68, 0.02, 0.2], [-0.56, 0.18, 0.17], [-0.42, -0.02, 0.18], [-0.4, -0.5, 0.24], [-0.2, -0.5, 0.26], [-0.3, -0.34, 0.2], [0.2, -0.46, 0.19], [0.27, -0.34, 0.17],
  [0.36, -0.16, 0.2], [0.5, -0.08, 0.18], [0.77, -0.32, 0.09], [0.64, 0.12, 0.13], [0.7, 0.22, 0.1], [0.48, 0.27, 0.09], [-0.24, 0.26, 0.18], [-0.12, 0.38, 0.15], [-0.55, 0.42, 0.1], [0, -0.14, 0.12],
];
const BRIGHT = [[-0.1, 0.7, 0.06], [-0.3, -0.14, 0.045], [-0.64, -0.4, 0.035]];

/** Draws the disc with its plains, then lays the night side over it. turn: degrees clockwise. */
function drawMoon(cv, ui, k, x, y, r, phase, turn) {
  const { c } = ui;
  const black = (a) => c('#000000', a);
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  const at = (px, py) => [x + r * (px * cos - py * sin), y + r * (px * sin + py * cos)];
  const tone = (f) => c(`#${k.moon.map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join('')}`);
  cv.circle(x, y, r + 5, black(1)); // the arc stops short of the moon
  cv.circle(x, y, r, tone(0.94));
  for (const f of [1.3, 1.12, 0.94, 0.76, 0.56]) for (const [px, py, pr] of PLAINS) cv.circle(...at(px, py), pr * r * f, black(0.052));
  for (const [px, py, pr] of BRIGHT) cv.circle(...at(px, py), pr * r, tone(1));
  for (const [f, a] of [[0.97, 0.2], [0.92, 0.12], [0.86, 0.07]]) cv.circleLine(x, y, r * f, black(a), r * 0.07); // darker towards the edge
  // Waxing: the left side is dark, waning: the right. Several edges close together make a soft one.
  const waxing = phase.angle < 180;
  const edge = Math.cos((phase.angle * Math.PI) / 180) * (waxing ? 1 : -1);
  const side = waxing ? -1 : 1;
  if (phase.lit < 0.985) {
    for (const soft of [-0.1, -0.05, 0, 0.05, 0.1]) {
      const e = Math.max(-1, Math.min(1, edge + soft));
      const pts = [];
      for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (i / 24) * Math.PI; pts.push(at(side * 1.03 * Math.cos(a), 1.03 * Math.sin(a))); }
      for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + (i / 24) * Math.PI; pts.push(at(e * Math.cos(a), 1.03 * Math.sin(a))); }
      cv.fill([...pts.map(([a, b], i) => [i ? 'L' : 'M', a, b]), ['Z']], black(0.36));
    }
  }
  cv.circleLine(x, y, r - 0.3, tone(0.3), 0.6);
}

// ---------------------------------------------------------------- the sky

// Constellations that are up between midnight and dawn, in degrees around their middle (north up,
// as seen from Taiwan): [name, stars [x, y, size], lines].
const SKY = {
  orion: ['獵戶座', [[-5, -7.4, 3], [2.5, -6.3, 2], [-1.6, 1.9, 2], [-0.3, 1.2, 2], [0.7, 0.3, 2], [-3.3, 9.7, 2], [5.1, 8.2, 3], [0, -9.9, 1]], [[0, 2], [2, 3], [3, 4], [4, 1], [2, 5], [4, 6], [0, 7], [7, 1]]],
  leo: ['獅子座', [[9, 6, 3], [9.1, 1.2, 1], [5.9, -1.8, 2], [6.5, -5.4, 1], [11.7, -8, 1], [13.5, -5.8, 1], [-6.8, -2.5, 2], [-7, 2.6, 1], [-15.5, 3.4, 2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0], [6, 7]]],
  scorpius: ['天蠍座', [[10.1, -12.2, 2], [11.1, -9.4, 2], [11, -5.9, 1], [6.1, -6.4, 1], [4.3, -5.6, 3], [2.6, -3.8, 1], [-0.4, 2.3, 2], [-0.8, 6, 1], [-1.1, 10.4, 1], [-4.4, 11.2, 1], [-9, 11, 2], [-11.4, 8.1, 1], [-9.1, 5.1, 2]], [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]]],
  cassiopeia: ['仙后座', [[6.2, 0.9, 2], [2.3, 3.5, 2], [0, -0.7, 2], [-3.6, -0.2, 2], [-6.4, -3.7, 1]], [[0, 1], [1, 2], [2, 3], [3, 4]]],
  dipper: ['北斗七星', [[10.2, -6.2, 3], [12.2, -0.9, 2], [5.3, 1.8, 2], [2, -1.5, 1], [-3.4, -0.5, 2], [-7.8, 0.6, 2], [-12.6, 6.2, 2]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]],
};
const BY_MONTH = ['orion', 'dipper', 'leo', 'dipper', 'scorpius', 'scorpius', 'scorpius', 'cassiopeia', 'cassiopeia', 'cassiopeia', 'orion', 'orion'];

// The same stars all night, others tomorrow.
function dice(text) {
  let a = [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const W = 352;
const H = 351;
const ARC = { x: 176, top: 79, r: 316, from: 46, to: 306 }; // the moon goes from x = from to x = to
const MOON = 21;
const arcY = (x) => ARC.top + ARC.r - Math.sqrt(ARC.r ** 2 - (x - ARC.x) ** 2);

/** How much of the night (midnight to sunrise) has gone, 0–1. */
function nightGone(ctx) {
  const start = T.at(ctx.today, 0);
  const end = ctx.sun && ctx.sun.sunrise > start ? ctx.sun.sunrise : T.at(ctx.today, '06:00');
  return Math.min(1, Math.max(0, (ctx.now - start) / (end - start)));
}

function drawSky(ui, k, ctx) {
  const { c } = ui;
  const cv = createCanvas(ui, W, H, { opaque: true });
  cv.rect(0, 0, W, H, c('#000000'));
  const p = nightGone(ctx);
  const mx = ARC.from + (ARC.to - ARC.from) * p;
  const my = arcY(mx);
  const rnd = dice(ctx.today);

  // The constellation stands where the moon isn't.
  const [, stars, lines] = SKY[BY_MONTH[ctx.p.m - 1]];
  const wide = Math.max(...stars.map((s) => s[0])) - Math.min(...stars.map((s) => s[0]));
  const tall = Math.max(...stars.map((s) => s[1])) - Math.min(...stars.map((s) => s[1]));
  const zoom = Math.min(62 / wide, 46 / tall);
  const cx = p < 0.5 ? 272 : 80;
  const cy = 66;
  const star = ([x, y]) => [cx + x * zoom, cy + y * zoom];

  const far = (x, y) => Math.hypot(x - mx, y - my) > MOON + 12 && Math.hypot(x - cx, y - cy) > 42 && Math.abs(y - arcY(x)) > 5;
  for (let i = 0, n = 0; n < 30 && i < 200; i++) {
    const x = 16 + rnd() * 320;
    const y = 40 + rnd() ** 1.4 * (x < 130 ? 88 : 104); // the headline starts below
    const big = rnd();
    if (!far(x, y)) continue;
    cv.circle(x, y, 0.45 + big ** 3 * 0.6, c(big > 0.8 ? k.low : big > 0.4 ? k.line : k.faint));
    n += 1;
  }
  cv.line(lines.flatMap(([a, b]) => [['M', ...star(stars[a])], ['L', ...star(stars[b])]]), c(k.link), 0.7);
  for (const s of stars) { cv.circle(...star(s), 2.4 + s[2] * 0.3, c('#000000')); cv.circle(...star(s), 0.5 + s[2] * 0.32, c(s[2] > 2 ? k.mid : k.low)); }

  // The arc: travelled part clearer, both ends fading out, a mark on every hour.
  const seg = (a, b, color, width) => { const n = Math.max(1, Math.ceil((b - a) / 9)); cv.line(Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [i ? 'L' : 'M', x, arcY(x)]; }), color, width); };
  for (let i = 0; i < 6; i++) { seg(-2 + i * 8, -2 + (i + 1) * 8, c(k.low, (i + 1) / 7), 1); seg(306 + i * 8, 306 + (i + 1) * 8, c(k.line, 1 - i / 6), 1); }
  if (mx > 46) seg(46, mx, c(k.low), 1);
  if (mx < 306) seg(Math.max(46, mx), 306, c(k.line), 1);
  const hours = ctx.sun && ctx.sun.sunrise ? (ctx.sun.sunrise - T.at(ctx.today, 0)) / HOUR : 6;
  for (let hr = 0; hr <= hours; hr++) { const x = ARC.from + ((ARC.to - ARC.from) * hr) / hours; cv.circle(x, arcY(x), 1.5, c(x <= mx ? k.low : k.line)); }
  drawMoon(cv, ui, k, mx, my, MOON, moonPhase(ctx.now), (p - 0.5) * 70);
  return cv.done();
}

// ---------------------------------------------------------------- words

/** The first thing with a time today. The headline can be an evening exam while a class comes first. */
function firstToday(ctx) {
  const h = ctx.focus.hero;
  const times = [
    ...ctx.status.blocks.map((b) => b.startAt),
    ...ctx.focus.items.filter((i) => i.time && !i.days && !['macro', 'market', 'notice'].includes(i.kind)).map((i) => i.at),
    ...(h.target && T.dateKey(h.target) === ctx.today ? [h.target] : []),
  ].filter((t) => t > ctx.now);
  return times.sort((a, b) => a - b)[0] || null;
}

/** "睡 7 小時還來得及", or '' when that isn't true: it needs half an hour more than it says, up to
 *  40 minutes before the first thing of the day. */
function sleepText(ctx) {
  const first = firstToday(ctx);
  const hours = first ? Math.floor(((first - ctx.now) / 60000 - 40 - 30) / 60) : 0;
  return hours >= 7 ? `睡 ${Math.min(8, hours)} 小時還來得及` : '';
}

// One more thing at most: what comes before the headline today, else the next thing this week.
function oneMore(ctx) {
  const list = ctx.focus.items.filter((i) => i.days <= 7 && !['macro', 'market', 'notice'].includes(i.kind));
  const first = firstToday(ctx);
  const i = list.find((x) => first && x.time && !x.days && x.at.getTime() === first.getTime()) || list[0];
  if (!i) return null;
  const when = i.overdue ? '已過期' : i.until ? i.until : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天後` : `${i.tentative ? '可能' : ''}${i.days ? '明天' : '今天'}${i.time ? ` ${i.time}` : ''}`;
  return { item: i, when };
}

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const k = lookOf(env);
  const h = f.hero;
  const courses = ctx.courses && ctx.courses.courses;
  const [hi, mid, low] = [c(k.hi), c(k.mid), c(k.low)];
  const w = new ui.sc.ListWidget();
  w.backgroundColor = c('#000000');
  w.backgroundImage = drawSky(ui, k, ctx);
  w.setPadding(16, 12, 13, 12);
  const clear = c('#000000', 0.01); // taps need a background, and even 1 % white can be seen on black
  const line = (o) => ui.row(w, { pad: [0, 9, 0, 9], ...o });

  const top = line({ gap: 5, h: 17 });
  ui.icon(top, 'moon.stars.fill', 13, low);
  ui.text(top, `深夜　${f.date}　${phaseName(moonPhase(env.now).angle)}`, 12, low, { weight: 'medium' });
  ui.fill(top);
  if (ctx.sun && ctx.sun.sunrise > ctx.now) { ui.icon(top, 'sunrise.fill', 12, low); ui.text(top, `日出 ${T.hm(ctx.sun.sunrise)}`, 12, low, { weight: 'medium' }); }
  ui.fill(w);

  const a = ui.col(w, { pad: [0, 9, 0, 9], bg: clear });
  ui.tap(a, { url: h.url || env.link(h.tab) }, h.title);
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target ? '' : h.when;
  const title = brief(h.title, place ? 12 : 18, courses);
  // A long title gets two lines, and the place moves up to the label.
  const long = estimate(title, 16, 'semibold') * 0.8 + (place ? estimate(place, 13) * 0.8 + 8 : 0) > 308;
  ui.text(a, long && place ? `${h.label}・${place}` : h.label, 12.5, mid, { weight: 'medium', scale: 0.8 });
  const size = CJK_RE.test(h.big) || long ? 46 : 60;
  const num = ui.row(a, { gap: 6 });
  ui.text(num, h.big, size, hi, { weight: 'semibold', design: 'Rounded', scale: 0.5 });
  if (h.unit) ui.text(ui.col(num, { pad: [(size - 20) * 0.712, 0, 0, 0] }), h.unit, 20, mid, { weight: 'semibold' });
  ui.fill(num);
  const names = ui.row(a, { gap: 8 });
  ui.text(names, long ? clip(title, 560, 15, 'semibold') : title, long ? 15 : 16, mid, { weight: 'semibold', scale: 0.75, lines: long ? 2 : 1 });
  if (place && !long) ui.text(names, place, 13, low, { scale: 0.7 });
  ui.fill(names);
  const sleep = sleepText(ctx);
  if (h.target || sleep) {
    ui.space(a, 2);
    const t = ui.row(a, { gap: 5 });
    if (h.target) { ui.timer(t, h.target, env.now, 13, low, { design: 'Rounded', weight: 'medium', w: Math.ceil(ui.timerWidth(h.target, env.now, 13) * 0.93) }); ui.text(t, sleep ? `${h.verb}，${sleep}` : h.verb, 13, low, { scale: 0.8 }); } else ui.text(t, sleep, 13, low);
    
    ui.fill(t);
  }

  const more = oneMore(ctx);
  const wx = f.weather;
  if (wx || more) factsLine(ui, w, env, k, wx, more, line, clear);
  ui.space(w, wx || more ? 9 : 14);
  env.bar(w, barLook(k));
  return w;
}

// A hairline, then the weather on the left and one more thing on the right.
function factsLine(ui, w, env, k, wx, more, line, clear) {
  const { c } = ui;
  const [mid, low] = [c(k.mid), c(k.low)];
  const courses = env.ctx.courses && env.ctx.courses.courses;
  ui.space(w, 9);
  ui.fill(ui.row(line({}), { h: 1, bg: c(k.line) }));
  ui.space(w, 8);
  const facts = line({ h: 17 });
  const name = more ? itemName(more.item, 7, courses) : '';
  const room = 308 - (more ? estimate(name, 12) + estimate(more.when, 12, 'medium') + 5 + 14 : 0);
  if (wx) {
    const q = ui.row(facts, { gap: 5, bg: clear });
    ui.icon(q, wx.icon, 13, low);
    const say = wx.umbrella || wx.text;
    const ways = [`${wx.day} ${wx.range} ${wx.rain ? `${wx.rain} ` : ''}${say}`, `${wx.range} ${wx.rain ? `${wx.rain} ` : ''}${say}`, `${wx.range} ${say}`];
    ui.text(q, ways.find((x) => estimate(x, 12) + 18 <= room) || ways[2], 12, low, { scale: 0.8 });
    ui.tap(q, { url: env.link('weather') }, '天氣');
  }
  ui.fill(facts);
  if (more) {
    const q = ui.row(facts, { gap: 5, bg: clear });
    ui.text(q, name, 12, low, { scale: 0.75 });
    ui.text(q, more.when, 12, mid, { weight: 'medium', scale: 0.8 });
    ui.tap(q, { url: more.item.url || env.link(more.item.tab) }, more.item.title);
  }
}

module.exports = { skin, render, moonPhase, phaseName, nightGone, firstToday, sleepText, oneMore, LOOKS, LIMIT };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/orbit-layout.js": [function (module, exports, require) {
'use strict';
// 星球軌道: where every planet and its name go. Pure, in points of the 352 × 351 canvas.
//
// The star (today) sits in the lower left corner. Whatever comes sooner is closer to it; distances grow
// with the logarithm of the time. Planets may stand anywhere on their orbit, so a small search looks for
// the places where no name touches another name, a planet, the title, the hero's time or the buttons.

const W = 352;
const H = 351;
const STAR = { x: 6, y: 354, r: 100 }; // same as in scripts/art/orbit.py
// Other iPhones cut up to 9 points off the left and right of the picture.
const SAFE = { x0: 18, x1: 334, y0: 87, y1: 303 };
const TITLE = { x: 0, y: 0, w: W, h: 83 };
const DRIFT = 11; // how far text laid out by iOS can be off the drawing on those phones
const NARROW = 317; // where text that starts at the left has to end on the narrowest phone
const LINE = 29; // height of a two-line label
const GAP = 5; // planet to label
const KEEP = 380; // candidate places per planet, and combinations followed at the same time
const BEAM = 36;
const RING = 7; // hero planet to its progress ring
const FAR = 392; // the last orbit that still has room
const MIN_STEP = 10; // between two orbits
// Native parts of the widget, from the top: title block, the hero's time, weather line, buttons.
const TOP = 83;
const FOOT = { bar: 40, line: 16, air: 5 };
const SLACK = 4; // above and below the hero's time; stretches on taller phones

const rad = (deg) => (deg * Math.PI) / 180;
const at = (d, deg) => ({ x: STAR.x + d * Math.cos(rad(deg)), y: STAR.y - d * Math.sin(rad(deg)) });
const grow = (days) => Math.log(1 + Math.max(0, days) / 0.35);
const dist = (p) => Math.hypot(p.x - STAR.x, STAR.y - p.y);

// Empty space between two boxes; negative when they overlap.
function gap(a, b) {
  const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
  const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
  return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
}

// The same, but anything from `max` on counts as far enough; made for the inner loop of the search.
function closeTo(a, b, max) {
  const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
  if (dx >= max) return max;
  const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
  if (dy >= max) return max;
  return dx > 0 && dy > 0 ? Math.min(max, Math.sqrt(dx * dx + dy * dy)) : Math.max(dx, dy);
}

const union = (a, b) => { const x = Math.min(a.x, b.x); const y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };

// Space between a box and the round star.
function gapToStar(b) {
  const x = Math.max(b.x, Math.min(STAR.x, b.x + b.w));
  const y = Math.max(b.y, Math.min(STAR.y, b.y + b.h));
  return Math.hypot(x - STAR.x, STAR.y - y) - STAR.r;
}

const inside = (b) => b.x >= SAFE.x0 && b.x + b.w <= SAFE.x1 && b.y >= SAFE.y0 && b.y + b.h <= SAFE.y1;

// Space a planet takes; a ring makes it wider than high.
const bodyBox = (x, y, r, ringed) => { const [a, b] = ringed ? [r * 2.12, r * 1.18] : [r + 1.5, r + 1.5]; return { x: x - a, y: y - b, w: 2 * a, h: 2 * b }; };

const SIDES = { right: 0, left: 5, below: 8, above: 10 }; // what each costs
const SIDE_NAMES = Object.keys(SIDES);
function labelBox(body, side, w) {
  const mx = body.x + body.w / 2;
  const my = body.y + body.h / 2;
  if (side === 'right') return { x: body.x + body.w + GAP, y: my - LINE / 2, w, h: LINE };
  if (side === 'left') return { x: body.x - GAP - w, y: my - LINE / 2, w, h: LINE };
  return { x: mx - w / 2, y: side === 'below' ? body.y + body.h + 1 : body.y - 1 - LINE, w, h: LINE };
}

/**
 * The hero's planet and the box of its (native) big time.
 * size: { w, h } of that text; place: { d, deg, side, r }
 */
function heroAt(place, size) {
  const p = at(place.d, place.deg);
  const reach = place.r + RING + (place.side === 'left' ? 9 : 11);
  const x = place.side === 'left' ? p.x - reach - size.w : p.x + reach;
  const text = { x, y: p.y - size.h / 2 - 1, w: size.w, h: size.h };
  const body = { x: p.x - place.r - RING - 2, y: p.y - place.r - RING - 2, w: 2 * (place.r + RING + 2), h: 2 * (place.r + RING + 2) };
  // On narrower phones the text sits a little further away from the planet.
  const room = { x: place.side === 'left' ? x - DRIFT : x - 3, y: text.y - 3, w: size.w + DRIFT + 3, h: size.h + 6 };
  return { x: p.x, y: p.y, r: place.r, d: place.d, side: place.side, body, text, room };
}

// Candidate places for one planet, best first. want: the distance its time asks for.
function options(p, want, lo, hi, blocks) {
  const best = {};
  const seen = {};
  for (const off of [0, 8, -8, 17, -17, 27, -27, 38, -38, 50, -50, 64, -64, 80, 98, 118, 140, 165]) {
    const d = Math.round(Math.max(lo, Math.min(hi, want + off)));
    if (seen[d]) continue;
    seen[d] = true;
    for (let deg = 9; deg <= 88; deg += 2.2) {
      const c = at(d, deg);
      const body = bodyBox(c.x, c.y, p.r, p.ringed);
      if (!inside(body) || gapToStar(body) < 8) continue;
      let base = Math.abs(d - want) * 0.28;
      for (const b of blocks) {
        const g = closeTo(body, b, 13);
        base += g < 4 ? 1000 : (13 - g) * 0.5;
      }
      if (base >= 1000) continue;
      SIDE_NAMES.forEach((side, k) => p.widths.forEach((w, width) => {
        const label = labelBox(body, side, w);
        if (!inside(label)) return;
        let score = base + SIDES[side] + width * 7; // a shorter name costs a little
        const cell = ((Math.round(label.x / 11) * 50 + Math.round(label.y / 9)) * 4 + k) * 4 + width;
        if ((best[cell] && best[cell].score <= score) || gapToStar(label) < 9) return;
        for (const b of blocks) {
          const g = closeTo(label, b, 12);
          score += g < 4 ? 1000 : (12 - g) * 0.5;
        }
        if (score < 1000 && !(best[cell] && best[cell].score <= score)) best[cell] = { d, deg, x: c.x, y: c.y, r: p.r, body, label, all: union(body, label), side, width, group: k * 16 + Math.round(deg / 9), score };
      }));
    }
  }
  return Object.values(best).sort((a, b) => a.score - b.score).slice(0, KEEP);
}

// Best combination of places, one planet after the other from the star outwards, or null.
function search(planets, hero, first, blocks) {
  let beam = [{ placed: [], score: 0 }];
  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    const inner = i < first; // comes before the hero
    const lo = inner ? STAR.r + p.r + 12 + i * MIN_STEP : hero.d + MIN_STEP + (i - first) * MIN_STEP;
    const hi = inner ? hero.d - MIN_STEP * (first - i) : FAR - (planets.length - 1 - i) * MIN_STEP;
    const share = inner ? grow(p.t) / Math.max(0.1, grow(hero.t)) : grow(p.t - hero.t + 0.15) / grow(60);
    const cands = hi < lo ? [] : options(p, lo + (hi - lo) * Math.min(1, share), lo, hi, blocks);
    const next = {};
    beam.forEach((s, from) => {
      const last = s.placed[s.placed.length - 1];
      for (const c of cands) {
        if (last && c.d < last.d + MIN_STEP) continue;
        // Keep different ideas alive: only the best of those that are nearly the same.
        const key = from * 64 + c.group;
        let score = s.score + c.score;
        if (last && Math.abs(c.deg - last.deg) < 15) score += (15 - Math.abs(c.deg - last.deg)) * 0.35;
        if (next[key] && next[key].score <= score) continue;
        let ok = true;
        for (const q of s.placed) {
          if (closeTo(c.all, q.all, 20) >= 20) continue;
          const g = Math.min(closeTo(c.label, q.label, 20), closeTo(c.label, q.body, 20), closeTo(c.body, q.label, 20), closeTo(c.body, q.body, 20));
          if (g < 5) { ok = false; break; }
          score += (20 - g) * 0.45;
        }
        if (ok && !(next[key] && next[key].score <= score)) next[key] = { placed: [...s.placed, c], score };
      }
    });
    beam = Object.values(next).sort((a, b) => a.score - b.score).slice(0, BEAM);
    if (!beam.length) return null;
  }
  return beam[0];
}

// Where the hero may stand: next to the star; a little further out when things come before it; or, when
// it is days away and the last of them all, far out on the right. That planet moves in as the days pass.
function heroPlaces(before, after, days, size) {
  if (days >= 3 && !after) {
    const d = 262 + 74 * Math.min(1, grow(days) / grow(60));
    const far = [];
    for (const deg of [29, 33, 26, 37, 42]) for (const less of [0, 14, 28]) {
      const p = at(d - less, deg);
      if (p.x + 38 <= SAFE.x1 && p.x - 45 - size.w - DRIFT > STAR.x + 60) far.push({ d: d - less, deg, r: 29, side: 'left' });
    }
    if (far.length) return far;
  }
  if (before === 0) return [{ d: 151, deg: 47.5, r: 27 }, { d: 153, deg: 45, r: 27 }, { d: 151, deg: 51, r: 26 }, { d: 153, deg: 56, r: 26 }];
  return [{ d: 170, deg: 47, r: 27 }, { d: 176, deg: 51, r: 27 }, { d: 182, deg: 45, r: 26 }, { d: 190, deg: 49, r: 26 }, { d: 198, deg: 46, r: 26 }, { d: 200, deg: 54, r: 26 }];
}

/**
 * planets: [{ t: days from the start of today, r, ringed, widths: [of its names, longest first] }], by time
 * hero: { t, size: { w, h } }; corner: width of the weather line above the buttons (0 = none)
 * → { hero: { x, y, r, d, side, text }, planets: [{ x, y, r, d, side, label, width: which name }] }
 * Leaves out the last planets when there is really no room for them.
 */
function layout(planets, hero, corner = 0) {
  const blocks = [TITLE];
  if (corner) blocks.push({ x: W - 14 - corner - DRIFT, y: H - FOOT.bar - FOOT.air - FOOT.line - 2, w: corner + DRIFT + 14, h: 40 });
  for (let n = planets.length; n > 0; n--) for (const shrink of [0, 3]) { // smaller planets before fewer planets
    const some = planets.slice(0, n).map((p) => ({ ...p, r: p.ringed ? p.r - shrink / 3 : Math.max(10.5, p.r - shrink) }));
    const before = some.filter((p) => p.t < hero.t).length;
    let best = null;
    for (const place of heroPlaces(before, n - before, hero.t, hero.size).slice(0, shrink ? 3 : 6)) {
      const h = { ...heroAt(place, hero.size), t: hero.t };
      if (h.text.x < SAFE.x0 || h.text.x + h.text.w > (h.side === 'left' ? SAFE.x1 : NARROW) || h.body.y < SAFE.y0 - 2 || h.body.y + h.body.h > SAFE.y1) continue;
      const found = search(some, h, before, [...blocks, h.body, h.room]);
      if (found && (!best || found.score < best.score - 6)) best = { ...found, h };
      if (best && best.score < 14 * n) break; // good enough
    }
    if (best) return { hero: best.h, planets: best.placed };
  }
  return { hero: { ...heroAt(heroPlaces(0, 0, hero.t, hero.size)[0], hero.size), t: hero.t }, planets: [] };
}

/** Where iOS puts the native parts on a phone of w × h points: { title, time, weather, bar }. */
function nativeBoxes(plan, corner, w, h) {
  const text = plan.hero.text;
  const y = Math.round(text.y) + (h - H) / 2;
  const x = plan.hero.side === 'left' ? text.x + w - W : text.x;
  return {
    title: { x: 0, y: 0, w, h: TOP },
    time: { x, y, w: text.w, h: text.h },
    weather: corner ? { x: w - 14 - corner, y: h - FOOT.bar - FOOT.air - FOOT.line, w: corner, h: FOOT.line } : null,
    bar: { x: 0, y: h - FOOT.bar, w, h: FOOT.bar },
  };
}

/** How the canvas ends up on a phone: scaled to fill, centred. → { s, x, y }: point → x + s * point */
function onPhone(w, h) {
  const s = Math.max(w / W, h / H);
  return { s, x: (w - W * s) / 2, y: (h - H * s) / 2 };
}

module.exports = { layout, nativeBoxes, onPhone, gap, gapToStar, dist, W, H, STAR, SAFE, RING, LINE, TOP, FOOT, SLACK };
}, {}],

"src/widget/styles/orbit.js": [function (module, exports, require) {
'use strict';
// 星球軌道: today is the star in the corner and every coming thing a planet, the sooner the closer.
// Sky and planets are pictures (scripts/art/orbit.py, orbit_planets.py); orbits and names are drawn on
// one canvas behind the widget; title, big time, live countdown and buttons are native on top.

const { createCanvas, estimate, SCALE } = require('../draw');
const { itemName, whenShort, variantOf } = require('./shorten');
const { layout, W, H, STAR, RING, LINE, TOP, FOOT, SLACK } = require('./orbit-layout');

const PAD = { top: 16, side: 14, bottom: 12 };
const IN = 6; // text starts a little further in than the buttons
const NAME = 12.5;
const WHEN = 11;
const SHOWN = 5;

// ---------------------------------------------------------------- looks

// One sky per visit. star: colours from the edge to the middle, for when the picture is missing;
// day: the word on the star; bar: smoked glass that works on the star and on black.
const SKIES = [
  { id: 'gold', space: ['#07060F', '#141A46', '#4A1838'], star: ['#FF7A2B', '#FFC861', '#FFF6D8'], glow: '#FF7A35', day: '#3B1200', bar: ['#33233A', 0.68], accent: '#FFC36B', page: ['#12173E', '#0A0814', '#3A1420'] },
  { id: 'red', space: ['#05090D', '#0C4A4E', '#4A0E12'], star: ['#8E1408', '#E0431C', '#FF9A5A'], glow: '#F0401F', day: '#FFE9DC', bar: ['#2A2B33', 0.68], accent: '#7FE8DA', page: ['#0B3A3E', '#070A10', '#3C0D10'] },
  { id: 'blue', space: ['#040814', '#4A3413', '#0B2C6A'], star: ['#2E78F0', '#8CCBFF', '#FFFFFF'], glow: '#3F86FF', day: '#06225C', bar: ['#1C2C52', 0.70], accent: '#9CD2FF', page: ['#3A2A18', '#070A18', '#0C2A60'] },
  { id: 'violet', space: ['#0A0416', '#2B1F7A', '#5A1458'], star: ['#C23AA8', '#FF8FD0', '#FFF4FB'], glow: '#E04FC0', day: '#4A0A48', bar: ['#352052', 0.70], accent: '#FFB0E4', page: ['#241A66', '#0C0618', '#4A1048'] },
  { id: 'jade', space: ['#040B0C', '#0A4A44', '#3A3A0A'], star: ['#E0A02A', '#FFE07A', '#FFFFF4'], glow: '#C8B43A', day: '#3E2A00', bar: ['#1F3436', 0.70], accent: '#9CF0C4', page: ['#0A3C3C', '#060D10', '#2E2E0C'] },
  { id: 'eclipse', space: ['#05070E', '#14254A', '#38302C'], star: ['#101014', '#0A0A0D', '#08080A'], glow: '#FFE2BC', day: '#FFE9CF', bar: ['#2B2D3A', 0.72], accent: '#FFDDB0', page: ['#13224A', '#080A12', '#2C2624'], dark: true },
];

// ball: radius of the ball ÷ half the picture. body: [lit, middle, dark] for when the picture is missing.
const PLANETS = {
  lava: { ball: 66 / 80, glow: '#FF3A1C', tint: '#FFA28E', body: ['#FF9A7A', '#E8331F', '#3A0810'] },
  crimson: { ball: 66 / 80, glow: '#FF4A2E', tint: '#FFAA92', body: ['#FFC08A', '#D8372A', '#380810'] },
  rust: { ball: 66 / 80, glow: '#FF7A3C', tint: '#FFB78E', body: ['#FFC08A', '#C2602E', '#34140C'] },
  desert: { ball: 66 / 80, glow: '#FFB42E', tint: '#FFDB8E', body: ['#FFF0B8', '#DFA032', '#3E240A'] },
  striped: { ball: 66 / 80, glow: '#FFB070', tint: '#FFD6A8', body: ['#FFF2DC', '#D79A62', '#40200F'] },
  ringed: { ball: 34 / 80, glow: '#FFC878', tint: '#FFE0AC', body: ['#FFEBC0', '#E0AC62', '#46280E'], ringed: true },
  jade: { ball: 66 / 80, glow: '#3FE08A', tint: '#A6F2C2', body: ['#C8F5A8', '#2F9A5A', '#062A22'] },
  teal: { ball: 66 / 80, glow: '#3FE6CC', tint: '#9AF5E4', body: ['#C4FFEE', '#22A698', '#04303A'] },
  ocean: { ball: 66 / 80, glow: '#3F9BFF', tint: '#A2D3FF', body: ['#BCE6FF', '#2C7BE0', '#06184A'] },
  ice: { ball: 66 / 80, glow: '#8FDCFF', tint: '#C2ECFF', body: ['#FFFFFF', '#9CD0EC', '#1F4668'] },
  violet: { ball: 66 / 80, glow: '#A45CFF', tint: '#DABAFF', body: ['#FFD0F0', '#8E48D8', '#200A4C'] },
  moon: { ball: 66 / 80, glow: '#B8C0D8', tint: '#DCE2F0', body: ['#EDE8E0', '#8E8A86', '#201F24'] },
};

// Which planets a kind of thing can be; its id picks one, so the same thing keeps its planet every day.
const FAMILY = {
  exam: ['lava', 'crimson', 'rust'], deadline: ['desert'], review: ['moon'], todo: ['moon', 'desert'], class: ['ocean', 'jade', 'teal', 'violet', 'striped', 'ice'], now: ['ocean', 'jade', 'teal', 'violet', 'striped', 'ice'],
  event: ['jade', 'violet'], activity: ['violet', 'jade'], opening: ['ringed'], date: ['ringed', 'striped'], notice: ['ice'], market: ['striped', 'ice'], macro: ['teal'], term: ['ocean'], free: ['jade', 'violet'],
};
const FIXED = { 'date:term': 'ocean', 'date:break': 'ice', 'setup:term': 'moon' }; // back to earth; winter

const hash = (s) => [...String(s)].reduce((a, ch) => (a * 41 + ch.codePointAt(0)) % 1000003, 41);

function planetOf(o) {
  const id = String(o.id || o.title || o.kind || '');
  if (FIXED[id]) return FIXED[id];
  const key = /^class:/.test(id) ? id.split(':').pop() : id; // a course keeps its planet all term
  const list = FAMILY[o.kind] || FAMILY.event;
  return list[hash(key) % list.length];
}

const skyOf = (env) => SKIES[variantOf(env, SKIES.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// ---------------------------------------------------------------- what is shown

const DAY = 86400000;
const clock = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? (m[1] * 60 + +m[2]) / 1440 : null; };

// Days from the start of today; things without a time count as the end of their day.
function timeOf(o, now) {
  if (o.overdue) return 0;
  const time = clock(o.time || (o.target ? o.big : null));
  if (o.target && !(o.days > 0) && o.target - now > DAY / 2 && time != null && time < 0.5) return 1 + time; // just after midnight
  return Math.max(0, o.days || 0) + (time == null ? 0.88 : time);
}

// A thing's names, longest first. A shorter one never loses the word that says what it is about.
const POINT = /作業|閱卷|期中|期末|小考|複習|截止|報名|預約|開賣|休市|營收|選課/;
function namesOf(item, courses) {
  const say = (max) => itemName(item, max, courses).replace(/營收公布期限$/, '營收');
  const names = [say(6.4)];
  const point = POINT.exec(names[0]);
  for (const max of [5.3, 4.3]) {
    const n = say(max);
    if (!names.includes(n) && estimate(n, 1) < estimate(names[names.length - 1], 1) && (!point || n.includes(point[0]))) names.push(n);
  }
  return names;
}

/** The planets of this picture, by time: [{ item, planet, t, r, ringed, names, when, widths }] */
function pick(f, env) {
  const h = f.hero;
  const t0 = h.target || h.days ? timeOf(h, env.now) : 0;
  const courses = (env.ctx && env.ctx.courses && env.ctx.courses.courses) || [];
  const far = !h.target && h.days >= 3;
  const all = (f.items || []).map((item) => ({ item, t: timeOf(item, env.now) }));
  // Two things at most fit between the star and a hero that comes soon; a hero weeks away has them all inside.
  const early = all.filter((x) => x.t < t0);
  const inner = far && early.length > 2 ? early.slice(0, SHOWN) : early.slice(0, 2);
  const outer = far && early.length > 2 ? [] : all.filter((x) => x.t >= t0).slice(0, SHOWN - inner.length);
  const list = [...inner, ...outer].sort((a, b) => a.t - b.t || a.item.at - b.item.at);
  return {
    t0,
    planets: list.map(({ item, t }, i) => {
      const planet = planetOf(item);
      const ringed = !!PLANETS[planet].ringed;
      const when = item.overdue ? '已過期' : whenShort(item);
      const names = namesOf(item, courses);
      const limit = 6.6 * NAME;
      const widths = names.map((n) => Math.ceil(Math.min(limit, Math.max(estimate(n, NAME, 'semibold'), estimate(when, WHEN, 'medium'))) + 3));
      const r = ringed ? 11 : Math.max(11, 15.5 - i * 0.9 + (item.kind === 'exam' ? 1 : 0));
      return { item, planet, t, r, ringed, names, when, widths };
    }),
  };
}

function art(f, env) {
  const { planets } = pick(f, env);
  return [`orbit-sky-${skyOf(env).id}.jpg`, ...new Set([planetOf(f.hero), ...planets.map((p) => p.planet)].map((n) => `orbit-${n}.png`))];
}

// ---------------------------------------------------------------- drawing

function dots(cv, ui, list, color) {
  if (!list.length) return;
  const p = new ui.sc.Path();
  for (const [x, y, r] of list) p.addEllipse(new ui.sc.Rect((x - r) * cv.S, (y - r) * cv.S, 2 * r * cv.S, 2 * r * cv.S));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}

// Light that fades outwards: circles of the same faint colour on top of each other.
function halo(cv, color, x, y, from, to, strength, steps = 20) {
  for (let i = 0; i < steps; i++) cv.circle(x, y, to + (from - to) * (1 - (i / (steps - 1)) ** 0.8), color(strength / steps));
}

// Without the pictures: glow, stars and a star, from circles.
function drawSky(cv, ui, sky) {
  const { c } = ui;
  const [deep, cold, warm] = sky.space;
  cv.rect(0, 0, W, H, c(deep));
  halo(cv, (a) => c(cold, a), 330, 24, 250, 20, 1.5, 26);
  halo(cv, (a) => c(warm, a), STAR.x, STAR.y, 390, STAR.r, 2.1, 44);
  halo(cv, (a) => c(sky.glow, a), STAR.x, STAR.y, STAR.r + 78, STAR.r - 4, 1.5, 56);
  let s = 11;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const groups = [[], [], []];
  for (let i = 0; i < 130; i++) { const b = rnd() ** 2; groups[b < 0.2 ? 0 : b < 0.6 ? 1 : 2].push([rnd() * W, rnd() * H, 0.3 + b * 0.7]); }
  groups.forEach((g, i) => dots(cv, ui, g, c('#FFFFFF', [0.32, 0.5, 0.8][i])));
  const [edge, mid, core] = sky.star;
  if (sky.dark) halo(cv, (a) => c('#FFFFFF', a), STAR.x, STAR.y, STAR.r + 12, STAR.r - 1, 2.6, 26);
  for (let i = 0; i < 40; i++) {
    const t = i / 39;
    cv.circle(STAR.x, STAR.y, STAR.r * (1 - t * 0.92), c(t < 0.5 ? mix(edge, mid, t * 2) : mix(mid, core, t * 2 - 1)));
  }
}

// Without its picture: a ball lit from the lower left, from circles that shrink towards the light.
function drawBall(cv, ui, kind, x, y, r) {
  const { body, ringed } = PLANETS[kind];
  const [lit, mid, dark] = body;
  const n = Math.round(12 + r * 0.8);
  const ring = (from, to) => {
    const cmds = [];
    for (let i = 0; i <= 24; i++) {
      const a = from + ((to - from) * i) / 24;
      const [u, v] = [2.02 * r * Math.cos(a), 0.60 * r * Math.sin(a)];
      cmds.push([i ? 'L' : 'M', x + u * 0.94 + v * 0.342, y + u * 0.342 - v * 0.94]);
    }
    cv.line(cmds, ui.c(lit, 0.85), r * 0.26);
  };
  if (ringed) ring(0, Math.PI);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const q = r * (1 - t * 0.86);
    cv.circle(x - (r - q) * 0.55, y + (r - q) * 0.50, q, ui.c(t < 0.45 ? mix(dark, mid, t / 0.45) : mix(mid, lit, (t - 0.45) / 0.55)));
  }
  if (ringed) ring(Math.PI, 2 * Math.PI);
}

function drawPlanet(cv, ui, env, kind, x, y, r) {
  const img = env.art[`orbit-${kind}.png`];
  if (!img) return drawBall(cv, ui, kind, x, y, r);
  const k = r / PLANETS[kind].ball;
  return cv.image(img, x - k, y - k, 2 * k, 2 * k);
}

// Dotted orbit, brightest around its planet; it leaves out names and planets.
function drawOrbit(cv, ui, p, avoid) {
  const groups = [[], [], [], [], [], []];
  const n = Math.floor((p.d * Math.PI) / 2 / 5.4);
  const here = Math.atan2(STAR.y - p.y, p.x - STAR.x);
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2 + 0.02);
    const x = STAR.x + p.d * Math.cos(a);
    const y = STAR.y - p.d * Math.sin(a);
    if (x > W || y < 0) continue;
    const near = Math.min(...avoid.map((b) => Math.max(b.x - x, x - b.x - b.w, b.y - y, y - b.y - b.h)), 40);
    if (near < 2) continue;
    const k = (0.30 + 0.70 * Math.exp(-((((a - here) * p.d) / 62) ** 2))) * Math.min(1, near / 9) * Math.min(1, (y + 16) / 80);
    groups[Math.max(0, Math.min(5, Math.ceil(k * 6) - 1))].push([x, y, 0.72]);
  }
  groups.forEach((g, i) => dots(cv, ui, g, ui.c('#FFFFFF', (0.86 * (i + 1)) / 6)));
}

// The hero's orbit is a line of light, brightest around the planet.
function drawHeroOrbit(cv, ui, hero, tint, avoid) {
  const here = Math.atan2(STAR.y - hero.y, hero.x - STAR.x);
  const n = 64;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * (Math.PI / 2 + 0.04), ((i + 1) / n) * (Math.PI / 2 + 0.04)];
    const m = (a + b) / 2;
    const x = STAR.x + hero.d * Math.cos(m);
    const y = STAR.y - hero.d * Math.sin(m);
    if (x > W + 4 || y < -4 || Math.hypot(x - hero.x, y - hero.y) < hero.r + RING + 1.5) continue;
    const near = Math.min(...avoid.map((q) => Math.max(q.x - x, x - q.x - q.w, q.y - y, y - q.y - q.h)), 30);
    const alpha = 0.72 * Math.exp(-Math.abs(m - here) * 1.5) * Math.max(0, Math.min(1, (near - 1) / 12));
    if (alpha < 0.03) continue;
    const on = (t) => [STAR.x + hero.d * Math.cos(t), STAR.y - hero.d * Math.sin(t)];
    cv.line([['M', ...on(a)], ['L', ...on(m)], ['L', ...on(b)]], ui.c(tint, alpha), 1.3);
  }
}

// How far along the class or the countdown is: a ring around the planet, a small moon at its end.
function drawProgress(cv, ui, hero, tint, value) {
  const r = hero.r + RING;
  cv.circleLine(hero.x, hero.y, r, ui.c('#FFFFFF', 0.20), 1);
  const v = Math.max(0, Math.min(1, value || 0));
  if (v > 0.005) {
    const n = Math.max(2, Math.ceil(v * 60));
    const on = (i) => { const a = -Math.PI / 2 + (i / n) * v * 2 * Math.PI; return [hero.x + r * Math.cos(a), hero.y + r * Math.sin(a)]; };
    const cmds = Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...on(i)]);
    cv.line(cmds, ui.c(tint, 0.95), 1.8);
    const [x, y] = on(n);
    for (const [q, a] of [[5.4, 0.14], [4.2, 0.22]]) cv.circle(x, y, q, ui.c(tint, a));
    cv.circle(x, y, 2.7, ui.c('#FFFFFF'));
  }
}

const URGENT = { red: '#FF9D92', orange: '#FFC98A' };

function drawLabel(cv, ui, p, place) {
  const { c } = ui;
  const { label, side } = place;
  const align = side === 'right' ? 'left' : side === 'left' ? 'right' : 'center';
  const x = align === 'left' ? label.x : align === 'right' ? label.x + label.w : label.x + label.w / 2;
  for (const k of [9, 7, 5, 3.2, 1.6]) cv.round(label.x - k, label.y - k * 0.5, label.w - 3 + 2 * k, LINE + k, LINE, c('#000000', 0.045));
  const say = (str, y, o) => {
    cv.text(str, x, y + 0.7, { ...o, color: c('#000000', 0.55), align, w: label.w });
    cv.text(str, x, y, { ...o, align, w: label.w });
  };
  say(p.names[place.width] || p.names[p.names.length - 1], label.y - 1.2, { size: NAME, min: 9.5, weight: 'semibold', color: c('#FFFFFF') });
  say(p.when, label.y + LINE - WHEN * 1.36, { size: WHEN, min: 9, weight: 'medium', design: 'Rounded', color: c(URGENT[p.item.color] || '#FFFFFF', URGENT[p.item.color] ? 1 : 0.80) });
}

function paint(ui, f, env, planets, plan) {
  const { c } = ui;
  const sky = skyOf(env);
  const cv = createCanvas(ui, W, H, { opaque: true });
  const back = env.art[`orbit-sky-${sky.id}.jpg`];
  if (back) cv.image(back, 0, 0, Math.round(W * SCALE) / SCALE, Math.round(H * SCALE) / SCALE);
  else drawSky(cv, ui, sky);
  const kind = planetOf(f.hero);
  const { tint, glow, ringed } = PLANETS[kind];
  const words = [...plan.planets.map((p) => p.label), ...plan.planets.map((p) => p.body), plan.hero.text];
  const all = [...words, plan.hero.body];
  drawHeroOrbit(cv, ui, plan.hero, tint, words);
  for (const p of plan.planets) drawOrbit(cv, ui, p, all);
  halo(cv, (a) => c(glow, a), plan.hero.x, plan.hero.y, plan.hero.r * 2.3, plan.hero.r * 0.9, 0.95, 24);
  drawPlanet(cv, ui, env, kind, plan.hero.x, plan.hero.y, ringed ? plan.hero.r * 0.62 : plan.hero.r);
  drawProgress(cv, ui, plan.hero, tint, f.hero.progress);
  plan.planets.forEach((p, i) => drawPlanet(cv, ui, env, planets[i].planet, p.x, p.y, p.r));
  plan.planets.forEach((p, i) => drawLabel(cv, ui, planets[i], p));
  halo(cv, (a) => c(sky.dark ? '#000000' : sky.star[1], a), 37, 290, 25, 8, 0.75, 14);
  cv.text('今天', 23, 281, { size: 13.5, weight: 'bold', color: c(sky.day), w: 40 });
  return cv.done();
}

// ---------------------------------------------------------------- widget

const barLook = (sky) => ({ bg: sky.bar, fg: ['#FFFFFF', 0.95], onBg: sky.accent, onFg: '#14101C' });

function skin(ui, env) {
  const { c } = ui;
  const sky = skyOf(env);
  const g = new ui.sc.LinearGradient();
  g.colors = sky.page.map((hex) => c(hex));
  g.locations = [0, 0.5, 1];
  g.startPoint = new ui.sc.Point(1, 0);
  g.endPoint = new ui.sc.Point(0, 1);
  return { gradient: g, card: c('#FFFFFF', 0.10), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.52), accent: c(sky.accent), bar: barLook(sky), border: c('#FFFFFF', 0.10), bw: 1 };
}

// The hero's time, sized by what it is: "09:10", "56 天", "明天".
function bigText(h) {
  const cjk = /[\u2E80-\u9FFF]/.test(h.big);
  const size = cjk ? 38 : h.unit ? 50 : 44;
  return { size, unit: h.unit ? 19 : 0, w: Math.ceil(estimate(h.big, size, 'bold') + (h.unit ? 5 + estimate(h.unit, 19, 'bold') : 0)) + 4 };
}

/** Everything that decides the picture: texts with their sizes, and which planet stands where. */
function scene(ui, f, env) {
  const h = f.hero;
  const wx = f.weather;
  const rain = wx ? (wx.need ? `${wx.umbrella}${wx.rain ? ` ${wx.rain}` : ''}` : wx.umbrella || wx.text) : '';
  const corner = wx ? `${wx.day} ${wx.range}　${rain}` : f.noticeCount ? `${f.noticeCount} 則新公告` : '';
  const cornerW = corner ? Math.ceil(estimate(corner, 11.5, 'medium')) + 17 + 4 + IN : 0; // with its icon and padding
  // Beside the planet: the big time with the live countdown under it.
  const big = bigText(h);
  const under = h.target ? 'timer' : h.kind === 'term' && h.progressLabel ? 'text' : '';
  const timerW = h.target ? Math.ceil(ui.timerWidth(h.target, env.now, 17, 'Rounded')) : 0;
  const underW = h.target ? timerW + 4 + Math.ceil(estimate(h.verb, 12, 'medium')) + 3 : under ? Math.ceil(estimate(h.progressLabel, 12, 'medium')) + 4 : 0;
  const size = { w: Math.max(big.w, underW), h: 50 + (under ? 21 : 0) };
  const { t0, planets } = pick(f, env);
  const plan = layout(planets, { t: t0, size }, cornerW);
  return { corner, cornerW, big, under, timerW, size, plan, shown: planets.slice(0, plan.planets.length) };
}

function render(ui, f, env) {
  const { c } = ui;
  const sky = skyOf(env);
  const h = f.hero;
  const { tint, glow } = PLANETS[planetOf(h)];
  const open = { url: h.url || env.link(h.tab) };
  const white = (a) => c('#FFFFFF', a);
  const wx = f.weather;
  const { corner, cornerW, big, under, timerW, size, plan, shown } = scene(ui, f, env);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(sky.space[0]);
  w.backgroundImage = paint(ui, f, env, shown, plan);
  w.setPadding(PAD.top, PAD.side, PAD.bottom, PAD.side);

  // Title block.
  const line = ui.row(w, { h: 16, pad: [0, IN, 0, IN] });
  const what = ui.row(line, { gap: 5, h: 16 });
  ui.tap(what, open, h.title);
  ui.icon(what, h.icon, 13, c(tint));
  ui.text(what, h.label, 12.5, c(tint), { weight: 'semibold' });
  ui.fill(line);
  const right = ui.row(line, { gap: 4, h: 16 });
  ui.tap(right, { url: env.link('weather') }, '天氣');
  ui.text(right, f.date, 12, white(0.78), { weight: 'medium' });
  if (f.temp) {
    ui.space(right, 2);
    ui.icon(right, f.tempIcon || 'cloud.fill', 12, white(0.78));
    ui.text(right, f.temp, 12, white(0.9), { weight: 'semibold', design: 'Rounded' });
  }
  ui.space(w, 3);
  const title = ui.row(w, { h: 30, pad: [0, IN, 0, IN] });
  ui.tap(title, open, h.title);
  ui.text(title, h.type ? `${h.name} ${h.type}` : h.name, 24, white(1), { weight: 'bold', scale: 0.5, shadow: { color: c('#000000', 0.5), radius: 5 } });
  ui.fill(title);
  const sub = ui.row(w, { h: 18, gap: 10, pad: [0, IN, 0, IN] });
  ui.tap(sub, open, h.title);
  if (h.when) ui.text(sub, h.when, 13, white(0.92), { weight: 'semibold', scale: 0.7 });
  if (h.place) ui.text(sub, `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}`, 13, white(0.80), { weight: 'medium', scale: 0.6 });
  ui.fill(sub);

  // The scene: invisible rows of tap areas over the drawn planets, with the hero's time among them.
  const y0 = TOP;
  const mid = { y: Math.round(plan.hero.text.y), h: Math.round(size.h) };
  const targets = [{ url: open.url, name: h.title, boxes: [plan.hero.body, plan.hero.text] }, ...plan.planets.map((p, i) => ({ url: shown[i].item.url || env.link(shown[i].item.tab), name: shown[i].item.title, boxes: [p.body, p.label] }))];
  const strip = (parent, x0, x1, y, height, edge) => cells(ui, parent, targets, x0, x1, y, height, edge);
  const upper = mid.y - SLACK - y0;
  ui.fill(w);
  const rows = Math.max(1, Math.round(upper / 30));
  for (let i = 0; i < rows; i++) strip(w, PAD.side, W - PAD.side, y0 + (upper / rows) * (i + 0.5), upper / rows);

  const left = plan.hero.side !== 'left';
  const band = ui.row(w, { h: mid.h });
  const lead = Math.round(plan.hero.text.x) - PAD.side;
  if (left) strip(band, PAD.side, PAD.side + lead, mid.y + mid.h / 2, mid.h, 'fixed');
  else split(band, PAD.side, PAD.side + lead, false);
  const box = ui.col(band, { w: Math.ceil(size.w), h: mid.h });
  ui.tap(box, open, h.title);
  const time = ui.row(box, { h: 50, align: big.unit ? 'bottom' : 'center', gap: 4 });
  if (!left) ui.fill(time);
  ui.text(time, h.big, big.size, white(1), { weight: 'bold', design: 'Rounded', scale: 0.6, shadow: { color: c(glow, 0.95), radius: 12 } });
  if (big.unit) { const u = ui.col(time, { pad: [0, 0, 8, 0] }); ui.text(u, h.unit, big.unit, white(0.95), { weight: 'bold' }); }
  if (under) {
    const t = ui.row(box, { h: 21, gap: 4 });
    if (!left) ui.fill(t);
    if (h.target) {
      ui.timer(t, h.target, env.now, 17, c(tint), { weight: 'semibold', design: 'Rounded', w: timerW, h: 21, shadow: { color: c('#000000', 0.6), radius: 4 } });
      ui.text(t, h.verb, 12, white(0.88), { weight: 'medium', shadow: { color: c('#000000', 0.6), radius: 4 } });
    } else ui.text(t, h.progressLabel, 12, white(0.88), { weight: 'medium' });
  }
  if (left) split(band, Math.round(plan.hero.text.x + size.w), W - PAD.side, true);
  else strip(band, Math.round(plan.hero.text.x + size.w), W - PAD.side, mid.y + mid.h / 2, mid.h, 'fixed');

  // Beside the hero there can be more than one planet: two or three short rows.
  function split(parent, x0, x1, last) {
    const part = ui.col(parent, last ? { h: mid.h } : { w: x1 - x0, h: mid.h });
    const n = 3;
    for (let i = 0; i < n; i++) strip(part, x0, x1, mid.y + (mid.h / n) * (i + 0.5), mid.h / n);
  }

  ui.fill(w);
  const y1 = mid.y + mid.h + SLACK;
  const y2 = H - FOOT.bar - FOOT.air - FOOT.line; // top of the weather line
  if (y2 - y1 > 3) strip(w, PAD.side, W - PAD.side, (y1 + y2) / 2, y2 - y1);
  const foot = ui.row(w, { h: FOOT.line });
  strip(foot, PAD.side, W - PAD.side - cornerW, y2 + 8, FOOT.line);
  if (corner) {
    const s = ui.row(foot, { gap: 5, h: 16, pad: [0, 4, 0, IN] });
    ui.tap(s, { url: wx ? env.link('weather') : (f.notice && f.notice.url) || env.link('agenda') }, wx ? '天氣' : '公告');
    ui.icon(s, wx ? wx.icon : 'megaphone.fill', 12, wx && wx.need ? c('#FFC98A') : white(0.85));
    ui.text(s, corner, 11.5, wx && wx.need ? c('#FFD3A0') : white(0.85), { weight: 'medium', scale: 0.7 });
  }
  ui.space(w, FOOT.air);
  env.bar(w, barLook(sky));
  return w;
}

// One row of tap areas: every stretch belongs to the planet (or name) nearest to it.
function cells(ui, parent, targets, x0, x1, y, height, edge) {
  const row = ui.row(parent, edge === 'fixed' ? { w: x1 - x0, h: height } : { h: height });
  const owner = (x) => {
    let best = null;
    for (const t of targets) for (const b of t.boxes) {
      const d = Math.max(0, b.x - x, x - b.x - b.w) + Math.max(0, b.y - y - height / 2, y - height / 2 - b.y - b.h) * 1.5 + Math.abs(b.y + b.h / 2 - y) * 0.05;
      if (!best || d < best.d) best = { t, d };
    }
    return best && best.d < 34 ? best.t : null;
  };
  const parts = [];
  for (let x = x0 + 4; x < x1; x += 8) {
    const t = owner(x);
    if (parts.length && parts[parts.length - 1].t === t) parts[parts.length - 1].x1 = x + 4;
    else parts.push({ t, x0: x - 4, x1: x + 4 });
  }
  parts.forEach((p, i) => {
    const last = i === parts.length - 1;
    const s = ui.row(row, last ? { h: height } : { w: p.x1 - p.x0, h: height });
    if (p.t) ui.tap(s, { url: p.t.url }, p.t.name);
    ui.fill(s);
  });
  if (!parts.length) ui.fill(row);
  return row;
}

module.exports = { art, skin, render, scene, pick, planetOf, namesOf, SKIES, PLANETS };
}, {"../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js","./orbit-layout":"src/widget/styles/orbit-layout.js"}],

"src/widget/styles/play-covers.js": [function (module, exports, require) {
'use strict';
// Album covers for 正在播放: one per course, plus one per kind of thing that can be "played".
// Each cover is a few flat shapes on a 120×120 sheet, drawn through a small painter, so the same
// drawing becomes the textured picture in art/ (scripts/art/play.js), the 34 pt covers in the queue,
// and the big cover whenever its picture hasn't been downloaded yet.

const RAD = Math.PI / 180;
const at = (cx, cy, r, deg) => [cx + r * Math.cos(deg * RAD), cy + r * Math.sin(deg * RAD)];

// Circular arc as Bézier curves; angles in degrees, clockwise from 3 o'clock.
function arc(cx, cy, r, a0, a1) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9));
  const d = (a1 - a0) / n;
  const k = (4 / 3) * Math.tan((d * RAD) / 4) * r;
  const out = [];
  for (let i = 0; i < n; i++) {
    const [s, e] = [a0 + d * i, a0 + d * (i + 1)];
    const [x0, y0] = at(cx, cy, r, s);
    const [x1, y1] = at(cx, cy, r, e);
    out.push(['C', x0 - k * Math.sin(s * RAD), y0 + k * Math.cos(s * RAD), x1 + k * Math.sin(e * RAD), y1 - k * Math.cos(e * RAD), x1, y1]);
  }
  return out;
}

// Everything is built from the painter's fill / circle / ring / rect.
function kit(p) {
  const poly = (pts, color, a) => p.fill([...pts.map(([x, y], i) => [i ? 'L' : 'M', x, y]), ['Z']], color, a);
  return {
    ...p,
    poly,
    // Straight bar with round (default) or square ends.
    bar(x0, y0, x1, y1, w, color, square) {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const [nx, ny] = [(-(y1 - y0) / len) * (w / 2), ((x1 - x0) / len) * (w / 2)];
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], color);
      if (!square) { p.circle(x0, y0, w / 2, color); p.circle(x1, y1, w / 2, color); }
    },
    // Part of a disc from angle a0 to a1; a half disc is cut straight, a quarter goes to the centre.
    slice(cx, cy, r, a0, a1, color, a) {
      const [x, y] = at(cx, cy, r, a0);
      const start = Math.abs(a1 - a0) === 180 ? [['M', x, y]] : [['M', cx, cy], ['L', x, y]];
      p.fill([...start, ...arc(cx, cy, r, a0, a1), ['Z']], color, a);
    },
    // Thick arc between two radii.
    band(cx, cy, r0, r1, a0, a1, color, a) {
      p.fill([['M', ...at(cx, cy, r1, a0)], ...arc(cx, cy, r1, a0, a1), ['L', ...at(cx, cy, r0, a1)], ...arc(cx, cy, r0, a1, a0), ['Z']], color, a);
    },
    plus(cx, cy, size, w, color) {
      p.rect(cx - w / 2, cy - size / 2, w, size, color);
      p.rect(cx - size / 2, cy - w / 2, size, w, color);
    },
  };
}

const COVERS = {
  // ---- courses
  cpp: { // C++: the C is the ring, with its two plus signs
    glow: ['#FF5A36', '#7B2FF0', '#1180A6', '#4A149A', '#2A0F48'],
    draw(p) {
      p.bg('#FF4F2E');
      p.circle(30, 96, 62, '#1B1464');
      p.band(30, 96, 18, 41, 34, 326, '#FFB400');
      p.circle(30, 96, 18, '#FF4F2E');
      p.plus(90, 34, 40, 12, '#FFF4E0');
      p.plus(90, 86, 40, 12, '#FFF4E0');
    },
  },
  calc: { // an integral sign over the bars of its sum
    glow: ['#F0566C', '#A8184E', '#2C4BB4', '#2A1450', '#2A0B24'],
    draw(p) {
      p.bg('#F3EADB');
      [18, 27, 39, 52, 62, 68, 70, 67].forEach((h, i) => p.rect(i * 15, 120 - h, 15.2, h, i % 2 ? '#2B3FBF' : '#16204F'));
      p.stroke([['M', 82, 25], ['C', 76, 9, 61, 12, 57.5, 34], ['C', 54.5, 53, 53, 67, 50.5, 86], ['C', 47.5, 108, 32, 111, 26, 95]], '#E4263D', 12.5);
      p.circle(82, 25, 9.4, '#E4263D');
      p.circle(26, 95, 9.4, '#E4263D');
    },
  },
  digital: { // a NAND gate
    glow: ['#4A6BFF', '#0E93B4', '#4B22C8', '#0C1F78', '#0A1140'],
    draw(p) {
      p.bg('#2742F5');
      p.rect(0, 35, 40, 11, '#FFD23F');
      p.rect(0, 74, 40, 11, '#FFD23F');
      p.fill([['M', 28, 16], ['L', 52, 16], ...arc(52, 60, 44, -90, 90), ['L', 28, 104], ['Z']], '#FFF6E6');
      p.fill([['M', 41, 35], ['L', 52, 35], ...arc(52, 60, 25, -90, 90), ['L', 41, 85], ['Z']], '#0D1440');
      p.circle(103, 60, 10, '#FF5A3C');
      p.rect(112, 55, 8, 10, '#FF5A3C');
    },
  },
  chem: { // a flask at work
    glow: ['#FF7DA3', '#7E3CC4', '#0E8496', '#5A1650', '#2C0B38'],
    draw(p) {
      p.bg('#FF9DB4');
      p.circle(96, 26, 15, '#FFD23F');
      p.poly([[48, 16], [72, 16], [72, 46], [106, 106], [14, 106], [48, 46]], '#FFF6EA');
      p.poly([[37.8, 64], [82.2, 64], [106, 106], [14, 106]], '#0B6E78');
      p.rect(42, 10, 36, 9, '#0D2E3E');
      p.circle(52, 88, 9, '#FFD23F');
      p.circle(73, 80, 5.5, '#FF9DB4');
      p.circle(80, 95, 4, '#FFF6EA');
      p.circle(61, 72, 3.4, '#FFF6EA');
    },
  },
  chinese: { // 「」 around two halves of one question
    glow: ['#8C2418', '#D0301C', '#86143A', '#260A0C', '#1C080A'],
    draw(p) {
      p.bg('#16130F');
      p.rect(16, 16, 46, 14, '#F5EBD8');
      p.rect(16, 16, 14, 60, '#F5EBD8');
      p.rect(58, 90, 46, 14, '#F5EBD8');
      p.rect(90, 44, 14, 60, '#F5EBD8');
      p.slice(60, 55, 21, 90, 270, '#F0452F');
      p.slice(60, 65, 21, -90, 90, '#B4281B');
    },
  },
  business: { // collar and tie
    glow: ['#21A070', '#0F6E92', '#0C6A52', '#06362A', '#07281F'],
    draw(p) {
      p.bg('#0E4A39');
      p.poly([[22, 0], [98, 0], [60, 92]], '#FFF3DF');
      p.poly([[0, 0], [22, 0], [60, 92], [60, 120], [0, 120]], '#0A372B');
      p.poly([[22, 0], [46, 0], [60, 20], [38, 44]], '#F4C9A8');
      p.poly([[98, 0], [74, 0], [60, 20], [82, 44]], '#F4C9A8');
      p.poly([[50, 17], [70, 17], [66, 33], [54, 33]], '#D94F30');
      p.poly([[54, 33], [66, 33], [75, 92], [60, 108], [45, 92]], '#FF7A55');
      p.poly([[52.3, 44], [68, 51.5], [69.2, 59.5], [51.1, 52]], '#FFD27A');
      p.poly([[49.6, 62], [71.3, 71], [72.5, 79], [48.4, 70]], '#FFD27A');
    },
  },
  computer: { // 0 1 / 1 0
    glow: ['#FFA51E', '#E4461C', '#9A2078', '#5C1430', '#38101C'],
    draw(p) {
      p.bg('#FFC814');
      p.rect(60, 0, 60, 60, '#141210');
      p.rect(0, 60, 60, 60, '#F6EFE2');
      p.rect(60, 60, 60, 60, '#F0502B');
      p.ring(30, 30, 15.5, 11, '#141210');
      p.rect(84.5, 9, 11, 42, '#FFC814');
      p.rect(24.5, 69, 11, 42, '#141210');
      p.ring(90, 90, 15.5, 11, '#F6EFE2');
    },
  },
  physics: { // one swing of a pendulum
    glow: ['#7E52FF', '#E23E80', '#2458E6', '#2A1078', '#1C0C48'],
    draw(p) {
      p.bg('#5B2CEB');
      const swing = [-38, -25.5, -12.8, 0, 12.8, 25.5, 38];
      swing.forEach((d) => p.bar(60, 14, ...at(60, 14, 77, 90 - d), 1.6, '#C9B6FF', true));
      ['#7C55F2', '#9A5CE8', '#BE5FD0', '#E063A8', '#F96E7C', '#FF8A55', '#FFC93C'].forEach((color, i) => p.circle(...at(60, 14, 77, 90 - swing[i]), 10.8, color));
      p.rect(34, 9, 52, 6.5, '#FFF4E0');
      p.circle(60, 16, 5, '#FFF4E0');
    },
  },
  // ---- everything else
  exam: { // an answer sheet
    glow: ['#FF5266', '#7A22BC', '#B0123A', '#3C0820', '#2C0714'],
    draw(p) {
      p.bg('#DB2340');
      const marked = [1, 3, 0, 2, 4];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.circle(18 + x * 21, 18 + y * 21, 8.4, marked[y] === x ? '#1A0A10' : '#FFEDE3');
      p.circle(18 + 4 * 21, 18 + 4 * 21, 8.4, '#FFC93C');
    },
  },
  deadline: { // the sand is running
    glow: ['#FF9A30', '#E03418', '#962070', '#521030', '#340D18'],
    draw(p) {
      p.bg('#FF8E1C');
      p.poly([[22, 18], [98, 18], [64, 60], [98, 102], [22, 102], [56, 60]], '#241208');
      p.poly([[42, 31], [78, 31], [60, 53.5]], '#FFF1DA');
      p.rect(59, 50, 2, 40, '#FFF1DA');
      p.slice(60, 95, 22, 180, 360, '#FFF1DA');
      p.rect(16, 11, 88, 9, '#FFF1DA');
      p.rect(16, 100, 88, 9, '#FFF1DA');
    },
  },
  table: { // a round table seen from above, also a speech bubble
    glow: ['#5FB6F4', '#4657E6', '#0F8494', '#0C2A6C', '#0A1C48'],
    draw(p) {
      p.bg('#7CC9F8');
      p.poly([[109, 42], [84, 68], [111, 88]], '#17317C');
      p.circle(77, 42, 32, '#17317C');
      p.poly([[10, 69], [40, 97], [8, 112]], '#FFF6E6');
      p.circle(45, 69, 35, '#FFF6E6');
      ['#FF5A3C', '#FFC02E', '#17317C'].forEach((color, i) => p.circle(27 + i * 18, 69, 6.4, color));
    },
  },
  todo: { // done!
    glow: ['#32CF8C', '#0E86AA', '#17804A', '#074030', '#062C1E'],
    draw(p) {
      p.bg('#13B36B');
      p.circle(60, 60, 47, '#0B3B2A');
      p.bar(35, 61, 53, 79, 14, '#FFF3DC');
      p.bar(53, 79, 87, 42, 14, '#FFF3DC');
    },
  },
  notice: { // megaphone
    glow: ['#FF55A8', '#7D32F2', '#CC1C66', '#4A0838', '#34072C'],
    draw(p) {
      p.bg('#E32B82');
      for (const r of [22, 38, 54]) p.band(64, 56, r, r + 8, -36, 36, '#FFC93C');
      p.poly([[34, 78], [50, 78], [56, 106], [42, 106]], '#2A0B2E');
      p.poly([[24, 42], [76, 18], [76, 94], [24, 70]], '#FFF3E4');
      p.rect(12, 42, 18, 28, '#2A0B2E');
    },
  },
  market: { // bars and a line
    glow: ['#5AA2FF', '#2B50CC', '#0F7486', '#0C2458', '#0A1838'],
    draw(p) {
      p.bg('#10204A');
      [58, 40, 66, 48, 74, 54].forEach((h, i) => p.rect(9 + i * 18, 120 - h, 12, h, i % 2 ? '#F2B63D' : '#FFF1D6'));
      p.stroke([['M', 15, 46], ['L', 33, 24], ['L', 51, 40], ['L', 69, 18], ['L', 87, 34], ['L', 105, 22]], '#5AA2FF', 5);
      p.circle(15, 46, 5, '#5AA2FF');
      p.circle(105, 22, 7.5, '#5AA2FF');
    },
  },
  train: { // high-speed rail, coming in
    glow: ['#4C8CDC', '#3A4FCC', '#0F7C9A', '#0C2C5C', '#0A1C38'],
    draw(p) {
      p.bg('#17365C');
      p.circle(84, 44, 27, '#FF8129');
      p.fill([['M', 0, 46], ['L', 50, 46], ['C', 80, 46, 103, 64, 113, 84], ['C', 116, 91, 112, 96, 104, 96], ['L', 0, 96], ['Z']], '#FFF8EE');
      p.fill([['M', 60, 53], ['C', 76, 55, 87, 62, 95, 71], ['L', 71, 71], ['C', 64, 71, 60, 67, 60, 61], ['Z']], '#0C1E36');
      p.rect(6, 56, 15, 13, '#0C1E36');
      p.rect(28, 56, 15, 13, '#0C1E36');
      p.fill([['M', 0, 79], ['L', 110, 79], ['C', 112, 82, 113.5, 85, 114, 88], ['L', 0, 88], ['Z']], '#FF8129');
      p.rect(0, 102, 120, 4, '#FFF8EE');
      p.rect(0, 14, 40, 3.4, '#6F93BE');
      p.rect(14, 24, 34, 3.4, '#6F93BE');
    },
  },
  school: { // a new book
    glow: ['#B49CFF', '#D64A92', '#3F54DC', '#2A1C7C', '#1C144C'],
    draw(p) {
      p.bg('#C3B1FF');
      p.circle(60, 40, 25, '#FF7A3D');
      p.poly([[60, 52], [12, 38], [12, 94], [60, 108]], '#FFF6E6');
      p.poly([[60, 52], [108, 38], [108, 94], [60, 108]], '#1C2261');
      for (const k of [0, 1, 2]) {
        p.poly([[21, 55 + k * 13], [51, 63.75 + k * 13], [51, 69.75 + k * 13], [21, 61 + k * 13]], '#1C2261');
        p.poly([[99, 55 + k * 13], [69, 63.75 + k * 13], [69, 69.75 + k * 13], [99, 61 + k * 13]], '#C3B1FF');
      }
    },
  },
  break: { // 西子灣, evening
    glow: ['#1BB2B2', '#EC4E78', '#0E70A8', '#064C64', '#063048'],
    draw(p) {
      p.bg('#0E8A92');
      p.circle(60, 72, 34, '#FFD166');
      p.rect(0, 76, 120, 44, '#073B4C');
      [[84, 60], [92, 44], [100, 28], [108, 14]].forEach(([y, w]) => p.rect(60 - w / 2, y - 1.6, w, 3.2, '#FFD166'));
      p.rect(0, 26, 34, 3.4, '#BDEBE4');
      p.rect(12, 34, 44, 3.4, '#BDEBE4');
      p.rect(84, 18, 36, 3.4, '#BDEBE4');
    },
  },
  free: { // a cup of coffee from above
    glow: ['#F07A40', '#C2302C', '#84225A', '#481420', '#2C0F16'],
    draw(p) {
      p.bg('#D9603B');
      p.circle(57, 63, 48, '#FFF3E0');
      p.bar(80, 40, 91, 29, 13, '#1E5F5B');
      p.circle(57, 63, 34, '#1E5F5B');
      p.circle(57, 63, 27, '#3A1C10');
      p.band(57, 63, 14, 20, 150, 285, '#C98550');
    },
  },
  // ---- patterns for courses that aren't listed above, and for ordinary events
  mix0: {
    glow: ['#FF6B6E', '#C62C7C', '#2F6FE8', '#201C68', '#181844'],
    draw(p) {
      p.bg('#FFF1DC');
      p.rect(0, 0, 60, 60, '#1B2A6B');
      p.slice(60, 60, 60, 180, 270, '#FF5A5F');
      p.circle(90, 30, 22, '#FFB92E');
      p.slice(0, 120, 60, -90, 0, '#2D7DD2');
      p.slice(0, 120, 28, -90, 0, '#FFF1DC');
      p.rect(60, 60, 60, 60, '#FF5A5F');
      p.slice(60, 90, 30, -90, 90, '#1B2A6B');
      p.slice(90, 90, 30, -90, 90, '#FFB92E');
    },
  },
  mix1: {
    glow: ['#21B7A8', '#3560DC', '#A82C8C', '#0C3458', '#0A2440'],
    draw(p) {
      p.bg('#0FA396');
      for (const [r, color] of [[104, '#FFF1DC'], [82, '#F2578A'], [60, '#1C2561'], [38, '#FFC233'], [17, '#FFF1DC']]) p.slice(0, 120, r, -90, 0, color);
      p.circle(96, 24, 14, '#1C2561');
    },
  },
  mix2: {
    glow: ['#4660F0', '#7E32CC', '#D22C60', '#2A1258', '#1E0E40'],
    draw(p) {
      p.bg('#F4B02E');
      p.poly([[0, 0], [120, 0], [0, 120]], '#1D2B8C');
      p.circle(60, 60, 34, '#FFF1DC');
      p.slice(60, 60, 34, -45, 135, '#E23D5C');
      p.circle(20, 20, 9, '#F4B02E');
      p.circle(100, 100, 9, '#1D2B8C');
    },
  },
  mix3: {
    glow: ['#7FCB3C', '#1F8FD6', '#7A3FE8', '#143470', '#10224C'],
    draw(p) {
      p.bg('#FFF1DC');
      const petal = (x, y, dx, dy, color) => p.fill([['M', x, y], ...(dx * dy > 0 ? arc(x + dx * 52, y, 52, dx > 0 ? 180 : 0, dx > 0 ? 90 : -90) : arc(x + dx * 52, y, 52, dx > 0 ? 180 : 0, dx > 0 ? 270 : 90)), ...(dx * dy > 0 ? arc(x, y + dy * 52, 52, dx > 0 ? 0 : 180, dx > 0 ? -90 : 90) : arc(x, y + dy * 52, 52, dx > 0 ? 0 : 180, dx > 0 ? 90 : 270)), ['Z']], color);
      petal(60, 60, -1, -1, '#6C3BE4');
      petal(60, 60, 1, -1, '#1F8FE0');
      petal(60, 60, 1, 1, '#17B07A');
      petal(60, 60, -1, 1, '#FF5A5F');
      p.circle(60, 60, 13, '#FFB92E');
    },
  },
};

module.exports = { COVERS, kit, arc };
}, {}],

"src/widget/styles/play.js": [function (module, exports, require) {
'use strict';
// 正在播放: a music player. The hero is the track, its album cover is the course (or the kind of
// thing it is), the scrubber is the time passing, and the queue is what comes next. ⏮ ⏭ step through
// the queue (state.play.n). Three looks take turns: the cover, the record leaving its sleeve, and the
// cover printed on the record itself.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { matchCourses, compact } = require('../focus');
const { formatPrice, formatPct } = require('../stocks');
const { COVERS, kit } = require('./play-covers');

const HOUR = 3600000;
const COVER = 108;
const DISC = 26; // how far the record sticks out of its sleeve
const PAD = [15, 20, 12, 20];
const CONTENT = 312; // between the margins on the user's phone
const TITLE = 338 - 40 - COVER - 14 - 3; // room for the title on the narrower iPhones

// ---------------------------------------------------------------- which cover

const COURSE = { EE1301B: 'cpp', EE1003B: 'calc', EE1700B: 'digital', CHEM115: 'chem', GENL0001J: 'chinese', GESP408: 'business', EE1300B: 'computer', PHY102E: 'physics' };
// Next term's courses find a cover by name; the rest get one of the patterns, always the same one.
const SUBJECTS = [
  [/微積分|calculus/i, 'calc'], [/物理|physics/i, 'physics'], [/化學|chem/i, 'chem'], [/數位|邏輯|digital|logic/i, 'digital'], [/程式|C\+\+|programming/i, 'cpp'],
  [/計算機|計概|computer/i, 'computer'], [/商務|business/i, 'business'], [/中文|國文|chinese/i, 'chinese'], [/英文|英語|english/i, 'table'],
];
const THINGS = [[/高鐵|[台臺]鐵|火車|車票/, 'train'], [/吃飯|聚餐|咖啡|[早午晚]餐/, 'free'], [/寒假|暑假|放假|連假|春節|過年/, 'break'], [/English|Job Talk/i, 'table']];
const KINDS = { exam: 'exam', review: 'exam', deadline: 'deadline', opening: 'table', activity: 'table', todo: 'todo', notice: 'notice', market: 'market', macro: 'market', term: 'break', date: 'school', free: 'free' };

// FNV-1a: the same words always give the same one of the four patterns.
const pattern = (s) => `mix${([...String(s)].reduce((h, ch) => Math.imul(h ^ ch.codePointAt(0), 16777619), 2166136261) >>> 13) % 4}`;
const byName = (list, s) => (list.find(([re]) => re.test(s)) || [])[1];
const courseCover = (c) => COURSE[c.id] || byName(SUBJECTS, `${c.name} ${c.nameEn || ''}`) || pattern(c.id);

// o: a hero or a list item. A course wins ("微積分 閱卷" gets the calculus cover), then what the title
// says ("高鐵…"), then the kind.
function coverOf(o, courses) {
  const title = String(o.title || o.name || '');
  if (o.id === 'setup:term') return 'school';
  let course = o.course || null;
  if (!course && o.kind === 'class') course = courses.find((c) => String(o.id).endsWith(`:${c.id}`)) || null;
  if (!course && ['exam', 'review', 'deadline', 'todo'].includes(o.kind)) {
    const hits = matchCourses(title, courses);
    if (hits.length === 1) course = hits[0];
  }
  if (course) return courseCover(course);
  const word = ['event', 'date', 'todo', 'deadline', 'notice'].includes(o.kind) ? byName(THINGS, title) : null;
  return word || KINDS[o.kind] || pattern(title);
}
const coursesOf = (env) => (env.ctx && env.ctx.courses && env.ctx.courses.courses) || [];

// ---------------------------------------------------------------- the track

const dayName = (i) => (i.days <= 0 ? '今天' : i.days === 1 ? '明天' : i.days === 2 ? '後天' : i.dateText);
const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s);
const spaced = (...parts) => parts.filter(Boolean).join(' ');
const START = { exam: '開演', class: '上課', opening: '開放預約', macro: '公布', event: '開始', activity: '開始', review: '開始', date: '開始' };

/**
 * What the player shows for one thing:
 * kicker / name / type / sub / extra — the words next to the cover
 * progress, left | since (a Date: elapsed time, ticking), mid, target (Date: time left, ticking) | right
 * playing — it is going on right now; url, tab — where a tap leads
 */
function heroTrack(h, env) {
  const t = { name: h.name, type: h.type, sub: h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : '', extra: '', progress: h.progress, left: h.progressLabel, since: null, mid: '', target: h.target, right: '', playing: false, url: h.url, tab: h.tab };
  const teacher = (h.course && h.course.teacher) || '';
  if (!h.target) t.right = h.unit ? `剩 ${h.big} ${h.unit}` : h.day;
  // Days away: name what the whole bar stands for, the number of days is on the right already.
  if (!h.target && /^還有/.test(h.progressLabel)) t.left = h.kind === 'exam' ? '兩週倒數' : '30 天倒數';

  if (h.target && (h.kind === 'now' || h.verb === '後結束')) {
    // When it began, worked out from how far along it is.
    const p = Math.min(0.999, h.progress);
    Object.assign(t, { playing: true, kicker: `正在播放・${h.label}`, since: new Date((env.now.getTime() - p * h.target.getTime()) / (1 - p)), mid: `${h.big} ${h.kind === 'now' ? '下課' : '結束'}`, extra: teacher });
  } else if (h.kind === 'term') {
    const nth = /第 \d+ 天/.exec(h.label);
    Object.assign(t, { playing: true, kicker: '正在播放', name: env.ctx.breakName, sub: nth ? nth[0] : h.label, extra: h.name === '開學' ? `${h.when} 開學` : h.name });
  } else if (h.kind === 'free') {
    const day = T.parts(env.now).minutes / 1440;
    Object.assign(t, { playing: true, kicker: `${h.label}・${h.when}`, sub: '想做什麼都可以', progress: day, left: `今天過了 ${Math.round(day * 100)}%`, right: '' });
  } else if (h.id === 'setup:term') Object.assign(t, { kicker: `${h.label}・${h.big}`, sub: h.when, left: '歌單還是空的', right: '' });
  else if (h.big === '過期') Object.assign(t, { kicker: `${h.label}・已過期`, sub: h.when, left: '時間到了', right: '' });
  else if (h.kind === 'class') Object.assign(t, { kicker: `${h.label} ${h.big} 上課`, extra: teacher });
  else if (h.kind === 'deadline' || h.kind === 'todo') t.kicker = `${h.kind === 'todo' ? '待辦' : '快截止了'}・${spaced(h.day, isTime(h.big) && h.big)}`;
  else if (isTime(h.big)) t.kicker = spaced(h.day, h.big, START[h.kind]);
  else t.kicker = h.when.startsWith(h.day) ? h.when : `${h.day}・${h.when.replace(' ', '')}`;
  if (t.left === '倒數') t.left = '48 小時倒數';
  if (/今天$/.test(t.left)) t.right = '';
  return t;
}

const SPANS = [[2, '48 小時倒數'], [7, '一週倒數'], [30, '30 天倒數'], [62, '兩個月倒數']];

function itemTrack(i, env) {
  const wait = i.at - env.now;
  const live = !!i.time && wait > 0 && wait < 36 * HOUR;
  const [days, label] = SPANS.find(([n]) => wait <= n * T.DAY_MS) || SPANS[SPANS.length - 1];
  // A calendar entry about a deadline may only be the reminder for it; a notice's date is the deadline.
  const verb = i.kind === 'notice' ? '截止' : i.time ? START[i.kind] : '';
  const opening = i.kind === 'opening';
  // Without a time the day is on the right already, so the kicker gives the date.
  const when = i.time ? spaced(dayName(i), i.time, verb) : spaced(i.dateText, verb);
  const t = {
    kicker: i.kind === 'todo' ? `待辦・${when}` : `${i.tentative ? '可能是 ' : ''}${when}`, name: opening ? i.title.replace(/ 開放預約$/, '') : compact(i.title, 14), type: '',
    sub: i.place ? `${i.place}${i.note === '平常教室' ? '（平常教室）' : ''}` : i.note ? `${i.note}${opening ? ' 場次' : ''}` : '', extra: '',
    progress: 1 - wait / (days * T.DAY_MS), left: label, since: null, mid: '', target: live ? i.at : null,
    right: i.until ? i.until : i.days <= 2 ? `${i.tentative ? '可能' : ''}${dayName(i)}` : `${i.tentative ? '約' : '剩'} ${i.days} 天`, playing: false, url: i.url, tab: i.tab,
  };
  if (i.overdue) Object.assign(t, { kicker: '還沒完成・已過期', left: '時間到了', right: '', progress: 1 });
  return t;
}

// ---------------------------------------------------------------- titles

const LATIN = /[A-Za-z0-9.:+#'’&%-]/;
const wide = (s, size) => estimate(s, size, 'bold');

// Cost of starting a new line before s[i]; null inside a word or number.
function breakCost(s, i) {
  const [a, b] = [s[i - 1], s[i]];
  if (b === ' ' || /[）)」』】，、。！？：；]/.test(b)) return null;
  if (/[（(「『【]/.test(b)) return -0.4; // an aside on its own line
  if (a === ' ') return /[0-9]/.test(s[i - 2] || '') && !LATIN.test(b) ? 0.9 : 0; // "116 學測" belongs together
  if (/[／/、，：；）)」』】]/.test(a)) return 0.4;
  if (/[（(「『【]/.test(a) || (LATIN.test(a) && LATIN.test(b))) return null;
  return LATIN.test(a) !== LATIN.test(b) ? 1 : 2.2;
}

// Splits into at most `max` lines of about the same length, preferably between words. → { lines, cost } | null
function wrap(s, max, width, size) {
  const text = s.trim();
  if (wide(text, size) <= width) return { lines: [text], cost: 0 };
  if (max < 2) return null;
  let best = null;
  for (let i = 1; i < text.length; i++) {
    const c = breakCost(text, i);
    if (c == null) continue;
    const head = text.slice(0, i).trim();
    if (wide(head, size) > width) break;
    const rest = wrap(text.slice(i), max - 1, width, size);
    if (!rest) continue;
    const short = Math.min(...[head, ...rest.lines].map((l) => wide(l, 1)));
    const cost = c + rest.cost + (wide(head, 1) - wide(rest.lines[0], 1)) ** 2 * 0.02 + (short < 1.9 ? 6 : 0);
    if (!best || cost < best.cost) best = { lines: [head, ...rest.lines], cost };
  }
  return best;
}

// The biggest title that fits next to the cover, broken where a person would. `height` in points;
// Chinese lines are 1.4 em high on the phone. [lines, largest, smallest size, highest break cost]
const FITS = [[1, 26, 19, 0], [2, 24, 17, 2], [1, 18, 17, 0], [2, 24, 17, 99], [3, 20, 14, 2], [3, 18, 14, 99]];
function fitTitle(name, type, width, height) {
  const extra = type ? [type] : [];
  for (const [lines, from, to, cost] of FITS) {
    if (lines <= extra.length) continue;
    for (let size = from; size >= to; size -= 1) {
      if (lines * size * 1.4 > height || extra.some((x) => wide(x, size) > width)) continue;
      const w = wrap(name, lines - extra.length, width, size);
      if (w && w.cost <= cost) return { text: [...w.lines, ...extra].join('\n'), size, lines: w.lines.length + extra.length };
    }
  }
  const lines = Math.max(1, Math.floor(height / (14 * 1.4)) - extra.length);
  return { text: [clip(name, width * lines * 0.94, 14, 'bold'), ...extra].join('\n'), size: 14, lines: lines + extra.length };
}

// ---------------------------------------------------------------- pictures

// The flat cover, straight from the shapes.
function paintCover(ui, cv, id, x, y, size) {
  const k = size / 120;
  const X = (n) => x + n * k;
  const Y = (n) => y + n * k;
  const move = (cmds) => cmds.map(([c, ...v]) => [c, ...v.map((n, i) => (i % 2 ? Y(n) : X(n)))]);
  COVERS[id].draw(kit({
    bg: (c) => cv.rect(x, y, size, size, ui.c(c)),
    rect: (a, b, w, h, c) => cv.rect(X(a), Y(b), w * k, h * k, ui.c(c)),
    circle: (a, b, r, c) => cv.circle(X(a), Y(b), r * k, ui.c(c)),
    ring: (a, b, r, w, c) => cv.circleLine(X(a), Y(b), r * k, ui.c(c), w * k),
    fill: (cmds, c) => cv.fill(move(cmds), ui.c(c)),
    stroke: (cmds, c, w) => cv.line(move(cmds), ui.c(c), w * k),
  }));
}
function coverImage(ui, id, size) {
  const cv = createCanvas(ui, size, size, { scale: 3, opaque: true });
  paintCover(ui, cv, id, 0, 0, size);
  return cv.done();
}

// Grooves and the light that runs across them.
function grooves(ui, cv, x, y, from, to, k) {
  const { c } = ui;
  const { band } = kit({ fill: (cmds, color) => cv.fill(cmds, color) });
  for (let r = to - 2.5, i = 0; r > from; r -= 2.4, i += 1) cv.circleLine(x, y, r, c('#FFFFFF', (i % 3 ? 0.055 : 0.11) * k), 0.7);
  for (const mid of [-38, 142]) for (const [spread, a] of [[17, 0.05], [10, 0.06], [5, 0.08]]) band(x, y, from, to - 1, mid - spread, mid + spread, c('#FFFFFF', a * k));
}

// A 12-inch in its square sleeve, the record a little way out.
function recordImage(ui, id, art) {
  const { c } = ui;
  const cv = createCanvas(ui, COVER + DISC, COVER, { scale: 3 });
  const R = COVER / 2 - 3;
  const x = COVER + DISC - R - 1;
  const y = COVER / 2;
  cv.circle(x, y, R, c('#0B0B0D'));
  grooves(ui, cv, x, y, 20, R, 1);
  // The sleeve's shadow, only where it falls on the record.
  for (const [w, a] of [[5.5, 0.12], [3.4, 0.18], [1.6, 0.26]]) { const h = Math.sqrt(R * R - (COVER + w - x) ** 2) * 2; cv.rect(COVER, y - h / 2, w, h, c('#000000', a)); }
  if (art) cv.image(art, 0, 0, COVER, COVER);
  else paintCover(ui, cv, id, 0, 0, COVER);
  return cv.done();
}

// The cover printed on the record. Cropped to a circle by the image's corner radius.
function pictureDisc(ui, id, art) {
  const { c } = ui;
  const cv = createCanvas(ui, COVER, COVER, { scale: 3, opaque: true });
  const m = COVER / 2;
  if (art) cv.image(art, 0, 0, COVER, COVER);
  else paintCover(ui, cv, id, 0, 0, COVER);
  grooves(ui, cv, m, m, 17, m, 1.5);
  cv.circleLine(m, m, m - 1.2, c('#000000', 0.28), 2.4);
  cv.circle(m, m, 16, c('#FFFFFF', 0.13));
  cv.circleLine(m, m, 16, c('#FFFFFF', 0.4), 0.8);
  cv.circle(m, m, 3.4, c('#0B0B0D'));
  cv.circleLine(m, m, 3.7, c('#FFFFFF', 0.6), 0.8);
  return cv.done();
}

// Bar, knob, bar. One side has a fixed width and the other stretches, so it always spans the widget
// and the knob is exact near both ends, where it matters.
function scrubber(ui, parent, value) {
  const { c } = ui;
  const [H, h, K] = [16, 6, 8]; // row, bar, room for half a knob
  const on = c('#FFFFFF');
  const off = c('#FFFFFF', 0.28);
  const y0 = (H - h) / 2;
  const cap = h / 2;
  const v = Math.min(1, Math.max(0, value || 0));
  const early = v < 0.5;
  const fixed = Math.round((early ? v : 1 - v) * (CONTENT - 2 * K));
  const w = fixed + 2 * K;
  const mid = early ? fixed + K : K;
  // Rounded end of a bar: a half disc at x, opening to the left (dir -1) or right (1).
  const end = (cv, x, y, dir, color) => cv.fill([['M', x, y], ['C', x + dir * 4, y, x + dir * 4, y + h, x, y + h], ['Z']], color);

  const cv = createCanvas(ui, w, H, { scale: 3 });
  const from = early ? cap : 0;
  const to = early ? w : w - cap;
  if (early) end(cv, cap, y0, -1, on);
  if (mid > from) cv.rect(from, y0, mid - from, h, on);
  if (to > mid) cv.rect(mid, y0, to - mid, h, off);
  if (!early) end(cv, w - cap, y0, 1, off);
  for (const [r, a] of [[K - 0.2, 0.07], [K - 0.5, 0.1]]) cv.circle(mid, H / 2 + 0.6, r - 0.4, c('#000000', a));
  cv.circle(mid, H / 2, 7, on);

  const line = ui.row(parent, { h: H });
  const add = (img, iw, ih) => { const i = line.addImage(img); i.imageSize = new ui.sc.Size(iw, ih); };
  const tip = (dir, color) => { const k = createCanvas(ui, cap, h, { scale: 3 }); end(k, dir < 0 ? cap : 0, 0, dir, color); add(k.done(), cap, h); };
  const stretch = (color) => ui.fill(ui.row(line, { h, bg: color }));
  if (early) { add(cv.done(), w, H); stretch(off); tip(1, off); } else { tip(-1, on); stretch(on); add(cv.done(), w, H); }
}

// ---------------------------------------------------------------- colour fields

const lin = (n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
const srgb = (n) => (n <= 0.0031308 ? n * 12.92 : 1.055 * n ** (1 / 2.4) - 0.055);
// The same hue, no brighter than `max`, so white text stays readable on it.
function hold(hex, max) {
  const v = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  const k = l > max ? max / l : 1;
  return `#${v.map((n) => Math.round(srgb(n * k) * 255).toString(16).padStart(2, '0')).join('')}`;
}
function ramp(ui, [x0, y0, x1, y1], stops) {
  const g = new ui.sc.LinearGradient();
  g.colors = stops.map(([, color]) => color);
  g.locations = stops.map(([p]) => p);
  g.startPoint = new ui.sc.Point(x0, y0);
  g.endPoint = new ui.sc.Point(x1, y1);
  return g;
}
// Without the picture: three soft lights, as gradients on stacks that each fill the widget.
function lights(ui, w, glow) {
  const { c } = ui;
  const fade = (hex) => [[0, c(hex, 0.92)], [0.16, c(hex, 0.74)], [0.34, c(hex, 0.36)], [0.5, c(hex, 0.1)], [0.62, c(hex, 0)]];
  w.setPadding(0, 0, 0, 0);
  w.backgroundGradient = ramp(ui, [1, 0.1, 0, 0.95], [[0, c(hold(glow[1], 0.1))], [0.45, c(hold(glow[1], 0.07))], [1, c(hold(glow[3], 0.04))]]);
  const low = ui.col(w, { gradient: ramp(ui, [0.85, 1, 0.2, 0.1], fade(hold(glow[2], 0.1))) });
  return ui.col(low, { gradient: ramp(ui, [0, 0, 0.75, 0.9], fade(hold(glow[0], 0.2))), pad: PAD });
}

// ---------------------------------------------------------------- style

const BAR = { bg: ['#FFFFFF', 0.17], fg: ['#FFFFFF', 0.94], onBg: '#FFFFFF', onFg: '#17131F' };

function current(f, env) {
  const n = Math.max(0, Math.min((env.state && env.state.play && env.state.play.n) || 0, f.items.length));
  return { n, source: n ? f.items[n - 1] : f.hero };
}

function art(f, env) {
  const id = coverOf(current(f, env).source, coursesOf(env));
  return look(env) === 2 ? [`play-${id}.jpg`] : [`play-${id}.jpg`, `play-bg-${id}.jpg`];
}
const look = (env) => (env.day || 0) % 3;

function skin(ui, env) {
  const { c } = ui;
  const { glow } = COVERS[coverOf(env.ctx.focus.hero, coursesOf(env))];
  const gradient = ramp(ui, [0, 0, 0.8, 1], [[0, c(hold(glow[0], 0.062))], [0.5, c(hold(glow[1], 0.048))], [1, c(hold(glow[3], 0.026))]]);
  return { bg: c(hold(glow[3], 0.022)), gradient, card: c('#000000', 0.28), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.5), accent: c('#FFFFFF'), bar: BAR };
}

// Two rows after the current track. When the queue runs out, things worth knowing fill in: a notice,
// tonight's sunset, the main stock. → [{ cover, title, sub, right, url }]
function queue(f, env, n) {
  const { ctx } = env;
  const courses = coursesOf(env);
  const rows = f.items.slice(n, n + 2).map((i) => ({
    cover: coverOf(i, courses),
    title: compact(i.title, 15),
    sub: i.overdue || (i.until && i.note) ? i.note : i.until ? '進行中' : spaced(i.days || !i.time ? i.dateText : '今天', i.time, i.place),
    right: i.overdue ? '已過期' : i.until ? i.until : i.time && !i.days ? i.time : `${i.tentative ? (i.days <= 2 ? '可能' : '約 ') : ''}${i.days <= 2 ? dayName(i) : `${i.days} 天後`}`,
    url: i.url || env.link(i.tab),
  }));
  const spare = [];
  if (f.notice) spare.push({ cover: 'notice', title: compact(f.notice.short, 15), sub: f.notice.group || '學校公告', right: `${f.noticeCount} 則公告`, url: f.notice.url || env.link('agenda') });
  if (ctx.sun && ctx.sun.next === 'sunset' && ctx.sun.nextAt) spare.push({ cover: 'break', title: `${(ctx.place && ctx.place.name) || '西子灣'}日落`, sub: T.dateKey(ctx.sun.nextAt) === ctx.today ? '今天傍晚' : '明天傍晚', right: T.hm(ctx.sun.nextAt), url: env.link('weather') });
  const q = ctx.stocks && ctx.stocks.ok && ctx.stocks.pinned && ctx.stocks.pinned[0];
  if (q && q.price != null) spare.push({ cover: 'market', title: q.name, sub: (ctx.stocks.status && ctx.stocks.status.label) || '台股', right: spaced(formatPrice(q.price), q.changePct == null ? '' : formatPct(q.changePct)), url: env.link('stocks') });
  if (!rows.length && !spare.length) spare.push({ cover: 'free', title: '沒有其他安排', sub: '後面都空著', right: '', url: env.link('agenda') });
  return [...rows, ...spare].slice(0, 2);
}

function render(ui, f, env) {
  const { c } = ui;
  const white = (a) => c('#FFFFFF', a);
  const { n, source } = current(f, env);
  const t = n ? itemTrack(source, env) : heroTrack(source, env);
  const id = coverOf(source, coursesOf(env));
  const open = { url: t.url || env.link(t.tab) };
  const kind = look(env);
  const w = new ui.sc.ListWidget();
  let page = w;
  const field = kind === 2 ? null : env.art[`play-bg-${id}.jpg`];
  if (field) {
    w.backgroundImage = field;
    w.setPadding(...PAD);
  } else page = lights(ui, w, COVERS[id].glow);

  // Cover and words.
  const top = ui.row(page, { h: COVER });
  const width = COVER + (kind === 1 ? DISC : 0);
  const sleeve = ui.row(top, { w: width, h: COVER });
  ui.tap(sleeve, open, t.name);
  const picture = env.art[`play-${id}.jpg`];
  const img = sleeve.addImage(kind === 1 ? recordImage(ui, id, picture) : kind === 2 ? pictureDisc(ui, id, picture) : picture || coverImage(ui, id, COVER));
  img.imageSize = new ui.sc.Size(width, COVER);
  if (kind !== 1) img.cornerRadius = kind === 2 ? COVER / 2 : 12;
  ui.space(top, 14);
  // Centred by the row: a flexible spacer in here could take the room the title needs.
  const words = ui.col(top);
  ui.tap(words, open, t.name);
  const title = fitTitle(t.name, t.type, TITLE - (width - COVER), COVER - 20 - (t.sub ? 23 : 0));
  const kicker = ui.row(words, { gap: 5 });
  if (t.playing) ui.icon(kicker, 'waveform', 13, white(0.9));
  ui.text(kicker, t.kicker, 12, white(0.88), { weight: 'semibold', scale: 0.7 });
  ui.space(words, 3);
  ui.text(words, title.text, title.size, white(1), { weight: 'bold', lines: title.lines, scale: 0.75 });
  if (t.sub) { ui.space(words, 3); ui.text(words, t.sub, 14, white(0.88), { scale: 0.65 }); }
  if (t.extra && title.lines < 2) { ui.space(words, 1); ui.text(words, t.extra, 12, white(0.8), { scale: 0.7 }); }
  ui.fill(top);
  ui.fill(page);

  // Scrubber. Left: time gone (or what is being counted); right: time left, ticking.
  scrubber(ui, page, t.progress);
  const times = ui.row(page, { h: 16 });
  const side = t.mid ? { w: 96, h: 16 } : { h: 16 };
  const l = ui.row(times, side);
  if (t.since) ui.timer(l, t.since, env.now, 12, white(0.86), { w: ui.timerWidth(t.since, new Date(env.now.getTime() + 20 * 60000), 12) });
  else ui.text(l, t.left || '倒數', 11.5, white(0.82), { scale: 0.7 });
  if (t.mid) ui.fill(l);
  ui.fill(times);
  if (t.mid) { ui.text(times, t.mid, 11.5, white(0.86), { weight: 'medium' }); ui.fill(times); }
  const r = ui.row(times, side);
  if (t.mid) ui.fill(r);
  if (t.target) {
    ui.text(r, '剩', 11.5, white(0.82));
    ui.space(r, 4);
    // timerWidth leaves some air; a tighter box puts the last digit on the margin.
    ui.timer(r, t.target, env.now, 12.5, white(1), { weight: 'semibold', w: Math.ceil(ui.timerWidth(t.target, env.now, 12.5) * 0.98) });
  } else ui.text(r, t.right, 12, white(1), { weight: 'semibold' });

  // Transport: real buttons. A dimmed one has nowhere to go.
  const keys = ui.row(page, { h: 34, gap: 8 });
  ui.fill(keys);
  const key = (what, label, symbol, size, a) => {
    const s = ui.row(keys, { w: 76, h: 34 });
    ui.tap(s, what, label, env.link('agenda'));
    ui.fill(s);
    ui.icon(s, symbol, size, white(a));
    ui.fill(s);
  };
  key({ id: 'play:prev' }, '上一首', 'backward.fill', 31, n ? 1 : 0.4);
  key(open, `打開${t.name}`, t.playing ? 'pause.fill' : 'play.fill', 30, 1);
  key({ id: 'play:next' }, '下一首', 'forward.fill', 31, n < f.items.length ? 1 : 0.4);
  ui.fill(keys);
  ui.fill(page);

  // Queue, with the weather in its heading.
  const head = ui.row(page, { h: 16 });
  ui.text(head, n < f.items.length ? '接著播放' : '播到最後了', 11.5, white(0.84), { weight: 'semibold' });
  ui.fill(head);
  if (f.weather) {
    const wx = f.weather;
    const s = ui.row(head, { gap: 4 });
    ui.tap(s, { url: env.link('weather') }, '天氣');
    ui.icon(s, wx.icon, 13, white(0.92));
    ui.text(s, `${wx.day} ${wx.range}`, 11.5, white(0.88), { weight: 'medium' });
    if (wx.umbrella) ui.text(s, wx.need ? spaced(wx.umbrella, wx.rain) : wx.umbrella, 11.5, white(wx.need ? 1 : 0.84), { weight: wx.need ? 'semibold' : 'regular', scale: 0.8 });
  }
  ui.space(page, 4);
  queue(f, env, n).forEach((q, i) => {
    if (i) ui.space(page, 5);
    const s = ui.row(page);
    ui.tap(s, { url: q.url }, q.title);
    const m = s.addImage(coverImage(ui, q.cover, 34));
    m.imageSize = new ui.sc.Size(34, 34);
    m.cornerRadius = 6;
    ui.space(s, 10);
    // A fixed width, so that a long title shrinks or ends in "…" instead of pushing the date away.
    const room = Math.floor(329 - 40 - 34 - 10 - 8 - estimate(q.right, 13, 'medium') * 1.06);
    const about = ui.col(s, { w: room });
    ui.text(about, clip(q.title, room / 0.82, 14, 'semibold'), 14, white(1), { weight: 'semibold', scale: 0.8 });
    ui.text(about, clip(q.sub, room / 0.82, 11), 11, white(0.8), { scale: 0.8 });
    ui.fill(s);
    if (q.right) ui.text(s, q.right, 13, white(0.92), { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  ui.fill(page);
  env.bar(page, BAR);
  return w;
}

module.exports = { art, skin, render, coverOf, fitTitle, heroTrack, itemTrack };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","../focus":"src/widget/focus.js","../stocks":"src/widget/stocks.js","./play-covers":"src/widget/styles/play-covers.js"}],

"src/widget/styles/poster-digits.js": [function (module, exports, require) {
'use strict';
// Letter outlines for 大字海報, as SVG paths (absolute M L H V Q Z, y grows downwards, baseline at 0).
// Digits, ":" and "/": Barlow Condensed Black, © 2017 The Barlow Project Authors, SIL OFL 1.1; capital height 700.
// Chinese characters: Noto Sans TC Black, © 2014–2021 Adobe, SIL OFL 1.1; 1000 units to the em.
// Licence: https://scripts.sil.org/OFL
// [advance width, path]
module.exports = {
  '0': [459, 'M16 -206V-494Q16 -559 42 -608Q69 -658 118 -685Q166 -712 229 -712Q293 -712 342 -685Q390 -658 416 -608Q443 -559 443 -494V-206Q443 -141 416 -92Q390 -42 342 -15Q293 12 229 12Q166 12 118 -15Q69 -42 42 -92Q16 -141 16 -206ZM255 -195V-505Q255 -526 248 -538Q241 -551 229 -551Q218 -551 211 -538Q204 -526 204 -505V-195Q204 -174 211 -162Q218 -149 229 -149Q241 -149 248 -162Q255 -174 255 -195Z'],
  '1': [303, 'M104 -700H268Q275 -700 279 -696Q283 -692 283 -685V-15Q283 -8 279 -4Q275 0 268 0H110Q103 0 99 -4Q95 -8 95 -15V-523Q95 -529 89 -529H23Q16 -529 12 -533Q8 -537 8 -544V-660Q8 -673 20 -677L86 -697Q95 -700 104 -700Z'],
  '2': [463, 'M252 -161H438Q445 -161 449 -157Q453 -153 453 -146V-15Q453 -8 449 -4Q445 0 438 0H33Q26 0 22 -4Q18 -8 18 -15V-150Q18 -161 25 -169L86 -237Q136 -292 162 -323Q189 -354 210 -385Q257 -453 257 -504Q257 -547 231 -547Q219 -547 212 -538Q204 -528 204 -512V-470Q204 -463 200 -459Q196 -455 189 -455H29Q22 -455 18 -459Q14 -463 14 -470V-520Q18 -576 48 -618Q77 -661 127 -684Q177 -708 240 -708Q301 -708 348 -682Q395 -657 421 -610Q447 -564 447 -504Q447 -448 431 -404Q415 -361 378 -312Q345 -268 300 -222Q256 -175 249 -168Q246 -166 247 -164Q248 -161 252 -161Z'],
  '3': [454, 'M437 -685V-551Q437 -540 430 -532L327 -424Q325 -422 326 -420Q326 -417 330 -417Q376 -413 406 -372Q437 -332 437 -276V-172Q437 -120 410 -79Q384 -38 337 -15Q290 8 230 8Q167 8 118 -15Q69 -38 42 -79Q14 -120 14 -172V-217Q14 -224 18 -228Q22 -232 29 -232H187Q194 -232 198 -228Q202 -224 202 -217V-190Q202 -173 210 -163Q217 -153 230 -153Q243 -153 251 -164Q259 -174 259 -190V-303Q259 -319 251 -330Q243 -340 230 -340Q214 -340 195 -323Q188 -318 184 -318Q179 -318 174 -323L94 -406Q90 -410 90 -416Q90 -423 95 -427L205 -533Q208 -535 207 -538Q206 -540 202 -540H45Q38 -540 34 -544Q30 -548 30 -555V-685Q30 -692 34 -696Q38 -700 45 -700H422Q429 -700 433 -696Q437 -692 437 -685Z'],
  '4': [530, 'M522 -322V-182Q522 -175 518 -171Q514 -167 507 -167H477Q471 -167 471 -161V-15Q471 -8 467 -4Q463 0 456 0H298Q291 0 287 -4Q283 -8 283 -15V-161Q283 -167 277 -167H23Q16 -167 12 -171Q8 -175 8 -182V-293Q8 -302 11 -311L132 -688Q136 -700 149 -700H318Q326 -700 330 -696Q333 -691 331 -683L228 -344Q227 -337 233 -337H277Q283 -337 283 -343V-411Q283 -418 287 -422Q291 -426 298 -426H456Q463 -426 467 -422Q471 -418 471 -411V-343Q471 -337 477 -337H507Q514 -337 518 -333Q522 -329 522 -322Z'],
  '5': [459, 'M445 -260V-171Q445 -87 387 -40Q329 8 231 8Q141 8 86 -35Q30 -78 20 -164L18 -189Q18 -204 33 -204H191Q206 -204 207 -192Q207 -183 208 -180Q212 -152 231 -152Q243 -152 250 -161Q257 -170 257 -184V-250Q257 -264 250 -273Q243 -282 231 -282Q215 -282 208 -270Q204 -263 201 -260Q198 -257 192 -257H32Q25 -257 21 -261Q17 -265 17 -272V-685Q17 -692 21 -696Q25 -700 32 -700H428Q435 -700 439 -696Q443 -692 443 -685V-554Q443 -547 439 -543Q435 -539 428 -539H211Q205 -539 205 -533V-419Q205 -415 207 -414Q209 -413 212 -415Q228 -429 248 -436Q269 -444 291 -444Q362 -444 404 -394Q445 -345 445 -260Z'],
  '6': [460, 'M446 -260V-171Q446 -87 388 -40Q330 8 232 8Q141 8 84 -35Q28 -78 21 -164Q19 -188 19 -204L17 -524Q16 -609 74 -658Q133 -708 229 -708Q322 -708 380 -658Q437 -608 437 -524V-485Q437 -478 433 -474Q429 -470 422 -470H264Q257 -470 253 -474Q249 -478 249 -485V-511Q249 -525 242 -534Q236 -543 229 -543Q219 -543 212 -534Q206 -525 206 -511V-419Q206 -415 208 -414Q210 -413 213 -415Q229 -429 250 -436Q270 -444 292 -444Q363 -444 404 -394Q446 -345 446 -260ZM231 -312Q220 -312 213 -303Q206 -294 206 -280V-184Q206 -170 213 -161Q220 -152 231 -152Q242 -152 248 -161Q255 -170 255 -184V-280Q255 -294 248 -303Q242 -312 231 -312Z'],
  '7': [435, 'M71 -17 229 -532Q230 -539 224 -539H163Q157 -539 157 -533V-505Q157 -498 153 -494Q149 -490 142 -490H21Q14 -490 10 -494Q6 -498 6 -505L7 -685Q7 -692 11 -696Q15 -700 22 -700H414Q421 -700 425 -696Q429 -692 429 -685V-548Q429 -539 426 -530L266 -12Q263 0 249 0H84Q76 0 72 -4Q69 -9 71 -17Z'],
  '8': [452, 'M370 -357Q402 -337 419 -298Q436 -256 436 -207Q436 -160 419 -117Q396 -60 344 -26Q293 8 226 8Q158 8 106 -26Q55 -59 32 -117Q16 -158 16 -207Q16 -259 32 -298Q47 -334 80 -356Q86 -361 81 -364Q48 -389 32 -427Q16 -466 16 -513Q16 -562 32 -600Q55 -653 107 -684Q159 -715 226 -715Q292 -715 344 -686Q396 -656 419 -600Q436 -560 436 -513Q436 -468 419 -427Q404 -391 370 -365Q365 -362 370 -357ZM226 -429Q237 -429 244 -440Q251 -451 251 -469V-515Q251 -532 244 -543Q237 -554 226 -554Q215 -554 208 -543Q201 -532 201 -515V-469Q201 -451 208 -440Q215 -429 226 -429ZM226 -288Q215 -288 208 -277Q201 -266 201 -248V-192Q201 -175 208 -164Q215 -153 226 -153Q237 -153 244 -164Q251 -175 251 -192V-248Q251 -266 244 -277Q237 -288 226 -288Z'],
  '9': [456, 'M227 8Q134 8 76 -42Q19 -92 19 -176V-215Q19 -222 23 -226Q27 -230 34 -230H192Q199 -230 203 -226Q207 -222 207 -215V-189Q207 -175 214 -166Q220 -157 227 -157Q237 -157 244 -166Q250 -175 250 -189V-281Q250 -285 248 -286Q246 -287 243 -285Q208 -256 164 -256Q93 -256 52 -306Q10 -355 10 -440V-529Q10 -613 68 -660Q126 -708 224 -708Q315 -708 372 -665Q428 -622 435 -536Q437 -512 437 -496L439 -176Q440 -91 382 -42Q323 8 227 8ZM250 -420V-516Q250 -530 243 -539Q236 -548 225 -548Q214 -548 208 -539Q201 -530 201 -516V-420Q201 -406 208 -397Q214 -388 225 -388Q236 -388 243 -397Q250 -406 250 -420Z'],
  ':': [318, 'M67 -416Q67 -458 94 -484Q120 -510 161 -510Q202 -510 228 -484Q255 -458 255 -416Q255 -376 228 -349Q201 -322 161 -322Q120 -322 94 -348Q67 -375 67 -416ZM67 -94Q67 -136 94 -162Q120 -188 161 -188Q202 -188 228 -162Q255 -136 255 -94Q255 -54 228 -27Q201 0 161 0Q120 0 94 -26Q67 -53 67 -94Z'],
  '/': [470, 'M14 -17 258 -688Q262 -700 275 -700H432Q440 -700 444 -696Q447 -691 444 -683L200 -12Q196 0 183 0H26Q18 0 14 -4Q11 -9 14 -17Z'],
  '今': [1000, 'M151 -384H750V-235H151ZM560 -808Q595 -769 643 -730Q691 -690 748 -653Q805 -616 864 -584Q924 -551 981 -527Q962 -511 940 -487Q918 -463 898 -438Q879 -413 866 -392Q810 -422 752 -462Q693 -502 636 -548Q580 -594 528 -644Q477 -694 435 -745ZM472 -869 618 -800Q556 -707 478 -630Q400 -552 312 -490Q224 -427 132 -378Q114 -410 82 -448Q51 -487 19 -515Q106 -552 192 -604Q277 -656 350 -723Q423 -790 472 -869ZM735 -384H760L785 -391L901 -337Q867 -286 827 -231Q787 -176 744 -120Q701 -63 658 -7Q615 49 574 100L421 30Q463 -19 508 -74Q553 -128 596 -182Q638 -237 674 -285Q710 -333 735 -369ZM339 -551H691V-414H339Z'],
  '明': [1000, 'M138 -804H426V-180H138V-312H292V-673H138ZM140 -559H343V-430H140ZM570 -816H859V-682H570ZM570 -580H859V-450H570ZM570 -348H859V-218H570ZM62 -804H196V-97H62ZM805 -816H949V-64Q949 -11 936 20Q924 51 892 68Q859 85 814 90Q768 95 706 95Q703 75 695 49Q687 23 677 -2Q667 -27 656 -45Q680 -44 706 -44Q731 -43 752 -43Q773 -43 781 -43Q795 -43 800 -48Q805 -53 805 -66ZM482 -816H625V-450Q625 -384 617 -308Q609 -233 587 -158Q565 -82 522 -14Q479 53 409 103Q398 89 378 70Q358 51 336 33Q315 15 299 6Q362 -39 399 -94Q436 -150 454 -211Q472 -272 477 -333Q482 -394 482 -451Z'],
  '後': [1000, 'M528 -446 659 -408Q613 -304 540 -212Q466 -120 383 -61Q374 -75 356 -95Q339 -115 321 -135Q303 -155 289 -167Q365 -214 428 -288Q492 -361 528 -446ZM722 -553 833 -609Q856 -576 884 -536Q911 -496 936 -458Q961 -419 976 -390L857 -323Q844 -353 820 -393Q797 -433 771 -475Q745 -517 722 -553ZM415 -346Q460 -260 536 -195Q611 -130 718 -88Q825 -46 961 -27Q946 -12 930 10Q913 33 898 56Q884 80 875 99Q732 72 623 19Q514 -34 434 -116Q354 -197 297 -309ZM549 -334H802V-220H446ZM755 -334H782L805 -339L895 -299Q861 -211 807 -145Q753 -79 682 -31Q610 17 524 49Q438 81 340 101Q334 83 322 60Q311 38 298 16Q285 -6 273 -21Q360 -34 438 -58Q515 -83 578 -120Q641 -156 686 -205Q731 -254 755 -315ZM224 -633 352 -587Q322 -526 280 -464Q238 -401 190 -346Q143 -291 95 -250Q89 -266 76 -292Q63 -318 48 -344Q33 -371 21 -387Q79 -431 134 -497Q190 -563 224 -633ZM209 -855 337 -805Q306 -760 267 -714Q228 -668 186 -627Q144 -586 103 -554Q95 -569 82 -588Q68 -608 54 -628Q40 -647 28 -660Q62 -685 96 -718Q131 -752 160 -788Q190 -824 209 -855ZM141 -400 267 -526 278 -522V96H141ZM376 -561Q372 -576 364 -600Q356 -625 347 -652Q338 -678 330 -697Q347 -701 363 -710Q379 -718 398 -730Q411 -738 438 -757Q465 -776 496 -802Q527 -828 552 -858L698 -795Q645 -748 579 -702Q513 -657 451 -628V-624Q451 -624 440 -618Q428 -611 414 -602Q399 -592 388 -581Q376 -570 376 -561ZM376 -561 375 -650 437 -685 698 -688Q683 -665 668 -634Q652 -602 644 -582Q568 -580 520 -578Q472 -576 444 -573Q415 -570 400 -567Q385 -564 376 -561ZM355 -357Q352 -370 345 -394Q338 -418 330 -444Q321 -470 313 -488Q341 -493 366 -504Q391 -516 427 -536Q447 -546 484 -569Q522 -592 569 -624Q616 -656 664 -694Q712 -733 751 -773L886 -700Q783 -612 664 -540Q544 -468 431 -419V-414Q431 -414 420 -408Q408 -403 393 -394Q378 -385 366 -376Q355 -366 355 -357ZM355 -357 352 -453 421 -493 848 -515Q850 -490 854 -458Q859 -426 863 -406Q741 -398 657 -392Q573 -386 520 -382Q466 -377 434 -373Q403 -369 385 -366Q367 -362 355 -357Z'],
  '天': [1000, 'M573 -416Q620 -282 722 -188Q823 -93 987 -52Q970 -36 951 -12Q932 12 915 38Q898 63 887 84Q768 46 682 -18Q597 -82 538 -174Q478 -265 436 -382ZM101 -794H898V-644H101ZM62 -496H936V-346H62ZM414 -743H568V-550Q568 -488 559 -418Q550 -348 524 -276Q498 -204 448 -136Q398 -68 318 -10Q237 47 117 88Q108 70 92 46Q75 22 56 -1Q38 -24 22 -38Q127 -71 198 -118Q268 -166 311 -222Q354 -277 376 -335Q399 -393 406 -449Q414 -505 414 -552Z'],
  '過': [1000, 'M340 -522H880V-414H465V-83H340ZM409 -828H854V-490H724V-723H534V-490H409ZM563 -386H763V-159H563V-248H660V-296H563ZM798 -522H929V-201Q929 -161 921 -136Q913 -112 887 -98Q862 -85 830 -82Q799 -79 760 -79Q757 -105 748 -136Q738 -168 727 -191Q744 -190 762 -190Q779 -190 785 -190Q798 -190 798 -202ZM498 -386H600V-134H498ZM569 -674H779V-586H672V-465H569ZM57 -790 166 -855Q201 -820 236 -778Q272 -736 293 -705L180 -627Q168 -649 147 -678Q126 -706 102 -736Q79 -765 57 -790ZM40 -620H248V-506H40ZM257 -199Q282 -131 326 -98Q371 -66 436 -56Q502 -47 587 -46Q641 -46 712 -48Q783 -51 856 -55Q930 -59 990 -65Q980 -51 971 -27Q962 -3 955 22Q948 48 944 68Q889 71 829 74Q769 76 707 77Q645 78 584 78Q497 78 430 69Q363 60 312 36Q262 11 224 -36Q187 -84 160 -162ZM195 -381H239L261 -384L320 -360Q299 -192 245 -76Q191 39 110 99Q101 85 84 66Q67 47 48 30Q30 12 16 3Q90 -47 135 -140Q180 -232 195 -360ZM61 -254V-356L108 -381H250L249 -270H124Q107 -270 88 -266Q68 -261 61 -254ZM61 -254Q58 -269 50 -291Q41 -313 32 -334Q23 -356 17 -368Q30 -371 43 -378Q56 -385 71 -401Q82 -411 101 -436Q120 -461 142 -493Q165 -525 186 -556Q206 -586 219 -607V-611L254 -625L340 -587Q323 -561 300 -527Q277 -493 252 -457Q226 -421 201 -388Q176 -354 155 -330Q155 -330 141 -322Q127 -315 108 -303Q89 -291 75 -278Q61 -265 61 -254Z'],
  '期': [1000, 'M617 -813H865V-682H617ZM617 -589H865V-462H617ZM617 -363H865V-234H617ZM803 -813H943V-58Q943 -8 932 22Q921 52 892 69Q863 86 822 91Q781 96 724 95Q721 66 710 26Q698 -15 684 -42Q712 -40 742 -40Q773 -40 783 -40Q794 -40 798 -44Q803 -49 803 -60ZM557 -813H693V-443Q693 -383 690 -312Q686 -240 676 -166Q666 -93 647 -25Q628 43 597 96Q585 83 564 66Q542 50 520 36Q498 21 482 14Q517 -49 533 -128Q549 -208 553 -290Q557 -372 557 -443ZM36 -746H532V-620H36ZM174 -578H404V-469H174ZM174 -424H404V-315H174ZM25 -267H521V-141H25ZM111 -844H241V-223H111ZM334 -844H467V-223H334ZM141 -142 278 -102Q250 -47 209 8Q168 62 128 98Q115 85 94 69Q73 53 51 38Q29 22 12 13Q51 -16 86 -58Q121 -99 141 -142ZM292 -89 402 -150Q422 -129 444 -103Q467 -77 488 -52Q508 -26 520 -5L403 63Q393 43 374 16Q355 -10 334 -38Q312 -66 292 -89Z'],
  '月': [1000, 'M279 -811H766V-669H279ZM280 -573H771V-435H280ZM276 -339H763V-198H276ZM176 -811H326V-467Q326 -402 318 -326Q311 -250 291 -172Q271 -95 232 -26Q193 43 130 95Q119 80 98 59Q78 38 56 19Q33 0 17 -10Q72 -56 104 -112Q136 -168 152 -229Q167 -290 172 -351Q176 -412 176 -468ZM697 -811H852V-81Q852 -20 836 14Q820 48 782 66Q742 85 686 90Q631 94 554 94Q550 72 540 44Q530 16 518 -12Q506 -40 494 -59Q526 -57 562 -56Q597 -55 626 -55Q654 -55 666 -55Q683 -55 690 -62Q697 -68 697 -83Z'],
  '現': [1000, 'M37 -802H393V-668H37ZM44 -515H382V-382H44ZM10 -173Q60 -184 124 -200Q187 -215 258 -234Q328 -252 397 -271L416 -144Q322 -116 224 -88Q126 -59 46 -36ZM563 -555V-515H789V-555ZM563 -406V-367H789V-406ZM563 -703V-663H789V-703ZM428 -820H931V-249H428ZM675 -301H814V-68Q814 -44 816 -38Q819 -33 828 -33Q830 -33 834 -33Q838 -33 842 -33Q847 -33 849 -33Q856 -33 860 -41Q864 -49 866 -74Q868 -99 869 -148Q883 -137 904 -126Q926 -116 949 -108Q972 -100 990 -95Q984 -23 970 18Q956 58 930 74Q905 91 865 91Q858 91 850 91Q841 91 832 91Q824 91 816 91Q808 91 801 91Q749 91 722 76Q695 61 685 26Q675 -9 675 -67ZM494 -264H636Q631 -199 618 -144Q605 -88 576 -42Q546 4 492 40Q438 76 351 102Q344 84 331 62Q318 39 302 18Q287 -4 272 -18Q344 -35 387 -59Q430 -83 452 -114Q473 -144 482 -182Q490 -219 494 -264ZM148 -749H288V-162L148 -142Z'],
  '在': [1000, 'M51 -725H952V-586H51ZM386 -397H909V-263H386ZM348 -65H947V69H348ZM578 -548H725V6H578ZM359 -856 511 -820Q473 -696 416 -576Q358 -456 276 -353Q195 -250 84 -176Q77 -197 64 -223Q52 -249 39 -274Q26 -300 15 -318Q83 -360 138 -421Q193 -482 236 -554Q279 -627 310 -704Q340 -781 359 -856ZM158 -433H305V94H158Z'],
};
}, {}],

"src/widget/styles/poster.js": [function (module, exports, require) {
'use strict';
// 大字海報: a Swiss poster. The one big value is set as large as the format allows, on flat colour, and
// a few small bold blocks hang from thick rules that line up with the edges of the digits.
//
// layout() is pure: it decides where everything goes, for any size of widget. render() draws the
// letters and colour fields on one picture and puts the text, the countdown and the taps on top.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName } = require('./shorten');
const GLYPHS = require('./poster-digits');

// The user's widget. Others are narrower for their height, so the picture is a little taller than
// this one: here its top and bottom (BLEED) are cut off, there it fits without losing the sides.
const W = 352;
const H = 351;
const BLEED = 9;
const M = 20; // margin
const FOOT = 42; // the bar along the bottom edge
const AREA = H - FOOT;
const RULE = 5;

// ---------------------------------------------------------------- colours

// field, ink (text and the first number), pop (the second number or a second field), text on pop, bar,
// and the cards of the opened pages, on which ink can be read as well. The first is the one from the mock-up.
const SCHEMES = [
  { name: '朱紅', field: '#FF3D1F', ink: '#0B0B0B', pop: '#FFF6EA', onPop: '#0B0B0B', bar: '#0B0B0B', barText: '#FFF6EA', card: '#FFF6EA' },
  { name: '鈷藍', field: '#1335E0', ink: '#FFFFFF', pop: '#FFE100', onPop: '#0B1C8C', bar: '#FFFFFF', barText: '#1335E0', card: '#0B1C8C' },
  { name: '酸黃', field: '#F4F000', ink: '#0B0B0B', pop: '#FF1C78', onPop: '#0B0B0B', bar: '#0B0B0B', barText: '#F4F000', card: '#FFFFFF' },
  { name: '深綠', field: '#004D38', ink: '#FFF1DC', pop: '#FF9FC6', onPop: '#003325', bar: '#FFF1DC', barText: '#004D38', card: '#00382A' },
  { name: '紫羅蘭', field: '#5A1EF5', ink: '#FFFFFF', pop: '#C8FF1E', onPop: '#2A0A8A', bar: '#FFFFFF', barText: '#5A1EF5', card: '#2E0C9C' },
  { name: '黑', field: '#0A0A0A', ink: '#FFFFFF', pop: '#FF331F', onPop: '#0A0A0A', bar: '#FFFFFF', barText: '#0A0A0A', card: '#1F1F1F' },
  { name: '琥珀', field: '#FFAA00', ink: '#1B0F66', pop: '#C4002F', onPop: '#FFFFFF', bar: '#1B0F66', barText: '#FFAA00', card: '#FFF4DF' },
  { name: '粉紅', field: '#FFB3D1', ink: '#74001A', pop: '#DB0022', onPop: '#FFFFFF', bar: '#74001A', barText: '#FFB3D1', card: '#FFF1F5' },
  { name: '米白', field: '#F3EBDC', ink: '#111111', pop: '#F23B1D', onPop: '#111111', bar: '#111111', barText: '#F3EBDC', card: '#FFFFFF' },
];

// Where both numbers are light, a line in the field's colour keeps them apart when they overlap.
const KEYLINE = new Set(['鈷藍', '深綠', '紫羅蘭']);

// ---------------------------------------------------------------- letters

const CAP = 700;
const KERN = -14;
// Where a digit can be made taller without touching its curves or strokes: at heights where every
// outline runs straight up. [from, to, share of the extra height]; from ≠ to is a diagonal, pulled along.
const GROW = {
  0: [[-350, -350, 1]], 1: [[-300, -300, 1]], 2: [[-504, -504, 1]], 3: [[-530, -428, 0.42], [-200, -200, 0.58]], 4: [[-680, -350, 0.8], [-90, -90, 0.2]],
  5: [[-480, -480, 0.5], [-188, -188, 0.5]], 6: [[-500, -500, 0.5], [-220, -220, 0.5]], 7: [[-525, -20, 1]], 8: [[-513, -513, 0.5], [-207, -207, 0.5]], 9: [[-480, -480, 0.5], [-200, -200, 0.5]],
  ':': [[-250, -250, 1]], '/': [[-683, -17, 1]],
};

const parsed = {};
// "M16 -206V-494Q…" → [['M', 16, -206], ['L', 16, -494], ['Q', …], ['Z']]
function outline(ch) {
  if (parsed[ch]) return parsed[ch];
  const out = [];
  let at = [0, 0];
  for (const part of GLYPHS[ch][1].match(/[MLHVQZ][^MLHVQZ]*/g)) {
    const n = (part.match(/-?\d+/g) || []).map(Number);
    const k = part[0];
    if (k === 'Z') { out.push(['Z']); continue; }
    const v = k === 'H' ? [n[0], at[1]] : k === 'V' ? [at[0], n[0]] : n;
    out.push([k === 'H' || k === 'V' ? 'L' : k, ...v]);
    at = v.slice(-2);
  }
  parsed[ch] = out;
  return out;
}

// Moves everything above `a` up by `d`. What lies between a and b is pulled along; an outline that
// turns exactly on the cut gets a straight piece there.
function raise(cmds, [a, b, share], extra) {
  const d = extra * share;
  const map = (y, up) => (y < a || (y === a && up) ? y - d : y >= b ? y : b - (b - y) * (1 + d / (b - a)));
  const out = [];
  let at = null;
  let went = null;
  for (const [k, ...v] of cmds) {
    if (k === 'Z') { out.push([k]); continue; }
    if (k === 'M') { went = map(v[1], a !== b); out.push([k, v[0], went]); at = v; continue; }
    const up = a !== b || Math.min(at[1], ...v.filter((n, i) => i % 2)) < a;
    const from = map(at[1], up);
    if (from !== went) out.push(['L', at[0], from]);
    const to = v.map((n, i) => (i % 2 ? map(n, up) : n));
    out.push([k, ...to]);
    at = v.slice(-2);
    went = to[to.length - 1];
  }
  return out;
}

const drawable = (s) => !!s && [...s].every((ch) => GLYPHS[ch]);
const isHan = (s) => /[\u2E80-\u9FFF]/.test(s);

/** Sets a word in font units. → { cmds, w, top, bottom, inks: [[left, right] of each letter] }, ink starting at x = 0 */
function set(str, extra = 0) {
  const cmds = [];
  const inks = [];
  let [x, top, bottom] = [0, 0, 0];
  for (const ch of str) {
    const c = extra && GROW[ch] ? GROW[ch].reduce((p, cut) => raise(p, cut, extra), outline(ch)) : outline(ch);
    const xs = c.flatMap(([, ...v]) => v.filter((n, i) => i % 2 === 0));
    const ys = c.flatMap(([, ...v]) => v.filter((n, i) => i % 2));
    for (const [k, ...v] of c) cmds.push([k, ...v.map((n, i) => (i % 2 ? n : n + x))]);
    inks.push([Math.min(...xs) + x, Math.max(...xs) + x]);
    if (isHan(ch)) [top, bottom] = [Math.min(top, ...ys), Math.max(bottom, ...ys)];
    x += GLYPHS[ch][0] + KERN;
  }
  if (!isHan(str)) [top, bottom] = [-CAP - extra, 0];
  const x0 = inks[0][0];
  return { cmds: cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? n : n - x0))]), w: inks[inks.length - 1][1] - x0, top, bottom, inks: inks.map((i) => i.map((n) => n - x0)) };
}

/**
 * A word filling a box: as wide as `w`, unless that makes it higher than `max`; digits then grow
 * taller until they are `min` high. Round letters rise a little above the line, as they should.
 * → { cmds, w, h, inks } in points, top left at 0, 0. What has no outline here comes back as { text, size, … }.
 */
function fitWord(str, { w, min = 0, max = 1000 }) {
  if (!drawable(str)) {
    const em = widthOf(str, 1, 'black');
    const size = Math.min(w / em, max / 0.94);
    return { text: str, size, w: em * size, h: 0.94 * size, inks: [[0, em * size]] };
  }
  let s = set(str);
  const han = isHan(str);
  const kx = Math.min(w / s.w, max / (s.bottom - s.top));
  let ky = kx;
  if ((s.bottom - s.top) * kx < min) {
    if (han) ky = Math.min(kx * 1.22, min / (s.bottom - s.top));
    else s = set(str, min / kx - CAP);
  }
  return { cmds: s.cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? (n - s.top) * ky : n * kx))]), w: s.w * kx, h: (s.bottom - s.top) * ky, inks: s.inks.map((i) => i.map((n) => n * kx)) };
}

// ---------------------------------------------------------------- small text

const CJK_ALL = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF…]/g;
// Chinese is exactly one em wide in every weight; only the rest is an estimate.
function widthOf(str, size, weight = 'bold') {
  const rest = String(str).replace(CJK_ALL, '');
  const wide = (rest.match(/[+%&@MWmw]/g) || []).length * 0.2; // wider than the estimate thinks
  return (String(str).length - rest.length + wide) * size + estimate(rest, size, weight);
}

const NO_START = /^[）」』，。、！？：；／/・…%°]/;
const NO_END = /[（「『]$/;
const memo = new Map(); // emptied for every poster

// A title cut into pieces that stay whole, their widths in em, and what a break before each one costs.
function pieces(text) {
  const key = `p|${text}`;
  if (memo.has(key)) return memo.get(key);
  const atoms = String(text).replace('課表還沒', '課表\u200B還沒').match(/[A-Za-z0-9.:+#'’&%_-]+|\s+|[^\s]/g) || [];
  const run = []; // how many Chinese characters in a row end here
  atoms.forEach((x, i) => { run[i] = /^[\u2E80-\u9FFF\uF900-\uFAFF]$/.test(x) ? (run[i - 1] || 0) + 1 : 0; });
  // Free at a space, cheap between words of two characters, dear for a single one left alone.
  const cost = atoms.map((x, i) => {
    if (!i) return 0;
    const before = atoms[i - 1];
    if (NO_START.test(x) || NO_END.test(before)) return 9;
    if (/^[\s\u200B]/.test(x) || /[\s\u200B]$/.test(before) || /^[/・、，]$/.test(before)) return 0.05;
    if (!run[i] || !run[i - 1]) return /\d$/.test(before) ? 2.5 : 0.4; // "10樓"
    return (!run[i + 1] && run[i] === run[i - 1] + 1 ? 2.5 : 0) + (run[i - 1] === 1 ? 2.5 : 0) + (run[i - 1] % 2 ? 1.3 : 0.3);
  });
  const out = { atoms, cost, em: atoms.map((x) => (x === '\u200B' ? 0 : widthOf(x, 1, 'heavy'))) };
  memo.set(key, out);
  return out;
}

/** The best way to break a title into at most `max` lines. → { lines, cost }, or null if it doesn't fit */
function breakLines(text, width, size, max) {
  const key = `${text}|${width}|${size}|${max}`;
  if (memo.has(key)) return memo.get(key);
  const { atoms, cost, em } = pieces(text);
  const join = (s, e) => atoms.slice(s, e).join('').replace(/\u200B/g, '').trim();
  const best = Array.from({ length: max + 1 }, () => []);
  best[0][0] = { c: 0, from: -1 };
  let found = null;
  for (let n = 1; n <= max && !found; n++) {
    for (let e = 1; e <= atoms.length; e++) {
      let w = atoms[e - 1].trim() ? 0 : -em[e - 1] * size; // a space at the end takes no room
      for (let s = e - 1; s >= 0; s--) { // backwards: of two equal ways, the longer first line wins
        w += em[s] * size;
        if (w > width) break;
        const p = best[n - 1][s];
        if (!p || !atoms[s].trim()) continue;
        const slack = 1 - w / width;
        const c = p.c + slack * slack + (s ? cost[s] : 0);
        if (!best[n][e] || c < best[n][e].c - 1e-9) best[n][e] = { c, from: s };
      }
    }
    const end = best[n][atoms.length];
    if (!end) continue;
    found = { lines: [], cost: end.c };
    for (let k = n, e = atoms.length; k > 0; k--) { const { from } = best[k][e]; found.lines.unshift(join(from, e)); e = from; }
  }
  memo.set(key, found);
  return found;
}

const SIZES = [27, 25, 23, 21, 19, 18, 17, 16, 15, 14, 13];
/** Name and type as one tight block. o: { w, h, max, top } → { lines, size } */
function fitTitle(name, type, o) {
  let pick = null;
  for (const size of SIZES) {
    if (size > (o.top || 27)) continue;
    const a = breakLines(name, o.w, size, 4);
    const b = type ? breakLines(type, o.w, size, 2) : { lines: [], cost: 0 };
    if (!a || !b) continue;
    const lines = [...a.lines, ...b.lines];
    if (lines.length > (o.max || 3) || lines.length * lead(size) > o.h) continue;
    const score = size - 5 * (a.lines.length - 1) - 5 * (a.cost + b.cost);
    if (!pick || score > pick.score) pick = { lines, size, score };
  }
  if (pick) return pick;
  // Too long for this column: the first lines at the smallest size.
  const size = SIZES[SIZES.length - 1];
  const rows = Math.max(1, Math.min(o.max || 3, Math.floor(o.h / lead(size))) - (type ? 1 : 0));
  const lines = [];
  let line = '';
  for (const ch of String(name)) {
    if (widthOf(line + ch, size, 'heavy') > o.w) { lines.push(line.trim()); line = ''; }
    line += ch;
  }
  lines.push(line.trim());
  const cut = lines.slice(0, rows);
  if (lines.length > rows) cut[rows - 1] = `${cut[rows - 1].slice(0, -1)}…`;
  return { lines: type ? [...cut, type] : cut, size, score: 0, cut: true };
}
const lead = (size) => Math.round(size * 1.2 * 2) / 2;

// ---------------------------------------------------------------- what the poster says

// "09:10" → ["09", "10"], "56" + 天, "明天" → ["明", "天"], "2/23" → ["2/", "23"]
function split(big, unit) {
  const s = String(big);
  let m = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (m) return { kind: 'time', a: m[1].padStart(2, '0'), b: m[2] };
  m = /^(\d{1,2}\/)(\d{1,2})$/.exec(s);
  if (m) return { kind: 'date', a: m[1], b: m[2], month: `${m[1].slice(0, -1)}月` };
  if (/^\d+$/.test(s)) return { kind: 'days', a: s, b: unit || null };
  if (s.length === 2 && drawable(s)) return { kind: 'word', a: s[0], b: s[1] };
  return { kind: 'other', a: s, b: unit || null };
}

function content(f, env) {
  const h = f.hero;
  const { ctx } = env;
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const aside = /^(.{2,}?)\s*[（(]([^（）()]{2,})[）)]$/.exec(h.name); // 機車駕照（苓雅監理站）
  const md = h.days > 0 ? T.md(T.addDays(ctx.today, h.days)) : '';
  const rest = h.day && h.when.startsWith(`${h.day} `) ? h.when.slice(h.day.length + 1) : h.when;
  const facts = [];
  // The calendar gave no room: the one of the usual class is a guess and has to read like one.
  const place = h.place ? (h.placeNote === '平常教室' ? `平常在${h.place}` : h.place) : aside ? aside[2] : null;
  if (place) facts.push(place);
  if (h.placeNote && h.placeNote !== '平常教室') facts.push(h.placeNote);
  const p = split(h.big, h.unit);
  if (p.kind === 'days') facts.push(h.when);
  else if (p.kind === 'date' && h.when !== f.date) facts.push(`${h.day} ${f.date}`.trim(), h.when);
  else if (h.kind === 'class' || h.kind === 'now') facts.push(rest);
  else if (h.kind === 'exam' && p.kind === 'time') facts.push(h.when, md ? T.mdw(T.addDays(ctx.today, h.days)) : null);
  else facts.push(h.when);
  const type = h.type === '考試' && /考|駕照|測/.test(h.name) ? '' : h.type;
  const name = aside ? aside[1] : h.name;
  // "期末考" and "明天 09:10" already say it all; "後天的考試" is said when the day is the big word.
  const obvious = (!!type && p.kind !== 'word') || h.kind === 'event' || h.label === '接下來';
  const kicker = obvious && h.verb !== '後結束' ? '' : h.label;
  const told = [kicker, name, ...facts].join('|');
  const plain = p.kind === 'days' ? `${h.big} ${h.unit}後` : (p.kind === 'word' || p.kind === 'other') && !told.includes(h.big) ? (h.big === '過期' ? '已過期' : h.big) : '';
  return {
    ...p,
    kicker, name, type, place,
    facts: facts.filter(Boolean),
    big: String(h.big), target: h.target, verb: h.verb, doing: h.verb === '後到' ? '到期' : h.verb.replace(/^後/, ''), plain,
    hero: { url: h.url || env.link(h.tab), label: h.title },
    weather: f.weather ? { a: f.weather.range, day: f.weather.day, b: f.weather.umbrella ? f.weather.umbrella.replace('不用帶傘', '免帶傘') : f.weather.text, need: f.weather.need, url: env.link('weather') } : null,
    notices: f.noticeCount && f.notice ? { a: `${f.noticeCount} 則`, b: '新公告', url: f.notice.url || env.link('agenda'), label: '新公告' } : null,
    items: f.items.slice(0, 5).map((i) => ({ ...rowOf(i), names: namesOf(i, courses), url: i.url || env.link(i.tab || 'agenda'), label: i.title })),
  };
}

// From the full name to the shortest one that still says it.
function namesOf(i, courses) {
  const names = [12, 9, 7, 5.5, 4.2].map((n) => itemName(i, n, courses));
  return [...names, names[4].replace(/公布期限$/, '公布')];
}

// First column of the timetable: "23:59", "明天", "5 天", "過期".
const rowOf = (i) => ({ a: i.overdue ? '過期' : i.until ? i.until : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天` : i.tentative ? `約${i.days ? '明天' : '今天'}` : i.days === 1 ? '明天' : i.time || '今天' });

// ---------------------------------------------------------------- blocks of text

const SMALL = 12;
const LINE = 17.5;
const COL = 49; // first column of the timetable
const timerEm = (target, now) => { const s = Math.abs(target - now) / 1000; return s >= 36000 ? 4.86 : s >= 3600 ? 4.16 : s >= 600 ? 3.12 : 2.42; };

// The block with what, where and when. o: { w, h, max, top, rule, tw: width of the title if smaller }. Facts are worth a smaller title.
const GAIN = [0, 8, 13, 15.5, 16.5];
function titleBlock(c, o, color) {
  const line = (s) => ({ t: 'text', s, size: 13, weight: 'bold', h: 18, color });
  const kick = c.kicker ? [line(c.kicker)] : [];
  const room = o.h - RULE - 6 - 3 - kick.length * 18;
  // A long fact takes two lines when there is room for them. Otherwise a place keeps its first words;
  // anything else is said in full or not at all.
  const fits = (t) => widthOf(t, 13) <= o.w * 1.12;
  const short = (t) => (fits(t) ? [t] : t === c.place ? [clip(brief(t, o.w / 13), o.w * 1.05, 13, 'bold')] : []);
  const two = (t) => { const b = !fits(t) && breakLines(t, o.w, 13, 2); return b ? b.lines : short(t); };
  let best = null;
  for (const form of [two, short]) {
    for (let n = Math.min(c.facts.length, 4); n >= 0; n--) {
      const told = c.facts.slice(0, n).map(form).filter((t) => t.length);
      const facts = told.flat();
      const title = fitTitle(c.name, c.type, { w: o.tw || o.w, h: room - facts.length * 18, max: o.max || 3, top: o.top });
      const score = title.score + GAIN[told.length] - (title.cut ? 40 - 7 * title.lines.length : 0) - facts.filter((t) => t.endsWith('…')).length * 2 - (form === two ? 0 : 1);
      if (!best || score > best.score) best = { title, facts, score };
    }
  }
  const { title, facts } = best;
  const rows = [{ t: 'rule', h: RULE, w: o.rule || o.w, color }, { t: 'gap', h: 6 }, ...kick,
    ...title.lines.map((s) => ({ t: 'text', s, size: title.size, weight: 'heavy', h: lead(title.size), color, scale: 1 })), { t: 'gap', h: 3 }, ...facts.map(line)];
  rows.cut = !!title.cut || title.size < 15;
  return rows;
}

// The countdown, then a small timetable: weather and what comes next.
function timeBlock(c, o, color, now) {
  const rows = [{ t: 'rule', h: RULE, w: o.rule || o.w, color }, { t: 'gap', h: 5 }];
  if (c.target) {
    const size = Math.min(o.timer || 28, Math.floor((o.w / timerEm(c.target, now)) * 2) / 2);
    rows.push({ t: 'timer', size, h: Math.ceil(size * 1.2), w: Math.min(o.w, Math.ceil(size * timerEm(c.target, now))), color, at: c.target });
    if (c.verb) rows.push({ t: 'text', s: c.verb, named: `${c.big} ${c.doing}`, size: 13, weight: 'bold', h: 18, color });
  } else if (c.plain) rows.push({ t: 'text', s: c.plain, size: 19, weight: 'heavy', h: 24, color });
  let room = o.h - rows.reduce((n, r) => n + r.h, 0);
  const wide = o.w - COL;
  const table = [];
  if (c.weather) table.push({ a: c.weather.a, b: [`${c.weather.day}${c.weather.b}`, c.weather.b].find((s) => widthOf(s, SMALL) <= wide) || c.weather.b, strong: c.weather.need, url: c.weather.url, label: '天氣' });
  for (const i of c.items) table.push({ a: i.a, b: i.names.find((s) => widthOf(s, SMALL) <= wide * 1.17) || clip(i.names[i.names.length - 1], wide * 1.1, SMALL, 'bold'), url: i.url, label: i.label });
  if (c.notices) table.push(c.notices);
  for (const r of table.slice(0, o.max == null ? 9 : o.max)) {
    if (room < LINE) break;
    rows.push({ t: 'pair', h: LINE, size: SMALL, color, ...r });
    room -= LINE;
  }
  return rows;
}
const heightOf = (rows) => (rows || []).reduce((n, r) => n + r.h, 0);

// ---------------------------------------------------------------- compositions

const shape = (word, x, y, color) => ({ ...word, x, y, color });
// On the narrowest phone the picture shrinks around its middle while the columns keep to the edges:
// how far a column on the right has to stay from a letter that ends at x, and how wide one on the
// left can be next to a letter that starts at x.
const NARROW = 329 / W;
const APART = W - 329 + 6; // two columns that keep to opposite edges come this much closer
const clear = (x) => Math.max(16, W - 329 + 3 - x * (1 - NARROW));
const before = (x) => Math.min(x - M - 17, x * NARROW - M - 4, 190);


// 對角: the first part top left, the second bottom right and over it, text in the two free corners.
function diagonal(c, k, now) {
  const b = c.b || '';
  const pa = fitWord(c.a, { w: isHan(c.a) ? 166 : 190, min: 150, max: 160 });
  // Digits run on behind the bar and always reach 20 points into the first number; characters stand free.
  const tall = AREA + 13 - (M + pa.h - 20);
  const pb = b ? fitWord(b, isHan(b) ? { w: 158, max: 158 } : { w: 182, min: tall, max: tall }) : null;
  const by = pb ? (isHan(b) ? AREA - 10 : AREA + 13) - pb.h : 180;
  const bx = W - M - (pb ? pb.w : 0);
  const shapes = [shape(pa, M, M, k.ink)];
  if (pb) shapes.push({ ...shape(pb, bx, by, k.pop), line: KEYLINE.has(k.name) ? 5 : 0 });
  const right = M + pa.w;
  const edge = (pb ? pb.inks : []).map(([x]) => bx + x).reverse().find((x) => x >= right + clear(right) && W - M - x >= 92);
  const tx = edge || right + clear(right);
  const lw = Math.min(before(bx), tx - M - APART);
  const ly = M + pa.h + 14;
  return {
    shapes, fields: [],
    cols: [
      { x: M, w: lw, side: 'l', bottom: timeBlock(c, { w: lw, h: AREA - 13 - ly, rule: Math.min(lw, pa.inks[0][1]) }, k.ink, now) },
      { x: tx, w: W - M - tx, side: 'r', top: titleBlock(c, { w: W - M - tx, h: by - M - 8 }, k.ink), padTop: M },
    ],
  };
}

// 疊放: two rows of the same width, each standing on the edge of its field, all text beside them.
function stacked(c, k, now) {
  const b = c.b || '';
  const ratio = (s) => (s ? fitWord(s, { w: 100 }).h / 100 : 0);
  const gap = 14;
  const w = Math.max(118, Math.min(172, (AREA - M - gap) / (ratio(c.a) + ratio(b))));
  const pa = fitWord(c.a, { w, min: 118, max: 156 });
  const cut = Math.round(M + pa.h + (isHan(c.a) ? 8 : 0));
  const room = AREA - cut - gap;
  const pb = b ? fitWord(b, { w, min: isHan(b) ? 0 : room, max: isHan(b) ? room - 10 : room }) : null;
  const x = M + Math.max(pa.w, pb ? pb.w : 0) + 18;
  const cw = W - M - x;
  return {
    shapes: [shape(pa, M, M, k.ink), ...(pb ? [shape(pb, M, cut + gap, k.field)] : [])],
    fields: [{ y: cut, h: AREA - cut, color: k.pop }],
    cols: [{ x, w: cw, side: 'r', top: titleBlock(c, { w: cw, h: cut - M - 6 }, k.ink), padTop: M, bottom: timeBlock(c, { w: cw, h: AREA - 13 - cut - gap }, k.onPop, now), hang: cut + gap }],
    split: cut,
  };
}

// 巨字: one number as a wall from edge to edge, everything else in a narrow column.
function wall(c, k, now) {
  const [big, small] = c.month ? [c.b, c.month] : [c.a, c.b];
  const han = isHan(big);
  const pa = fitWord(big, { w: 218, min: AREA + 22, max: AREA + 22 });
  const ax = big.length === 1 && !han ? M : -8;
  const ay = han ? (AREA - pa.h) / 2 : -9;
  const x = Math.max(ax + pa.w + 13, 214);
  const cw = W - M - x;
  const pb = small ? fitWord(small, { w: cw, max: 78 }) : null;
  const top = pb ? M + pb.h + 17 : M;
  let cols;
  for (const max of [2, 1, 0]) {
    const tb = timeBlock(c, { w: cw, h: 118, max, timer: 23 }, k.ink, now);
    const tt = titleBlock(c, { w: cw, h: AREA - 13 - heightOf(tb) - 8 - top, max: 3 + 2 - max }, k.ink);
    cols = [{ x, w: cw, side: 'r', top: tt, padTop: top, bottom: tb }];
    if (!tt.cut) break;
  }
  return { shapes: [shape(pa, ax, ay, k.pop), ...(pb ? [shape(pb, x, M, k.ink)] : [])], fields: [], cols };
}

// 橫幅: the whole value on one line across the poster; under each half a block of text of its width.
function banner(c, k, now) {
  const w = W - 2 * M;
  const size = 168;
  const shapes = [];
  let bx;
  if (c.b && !isHan(c.a + c.b) && drawable(c.a + c.b)) {
    const [na, nb] = [set(c.a).w, set(c.b).w];
    const colon = c.kind === 'time';
    const gap = colon ? 236 : 22;
    const u = Math.min(w / (na + gap + nb), 0.24);
    const pa = fitWord(c.a, { w: na * u, min: size });
    const pb = fitWord(c.b, { w: nb * u, min: size });
    bx = W - M - pb.w;
    shapes.push(shape(pa, M, M, k.ink), shape(pb, bx, M, k.pop));
    if (colon) {
      const d = 150 * u;
      const x = (M + pa.w + bx - d) / 2;
      for (const y of [0.3, 0.7]) shapes.push(shape({ cmds: [['M', 0, 0], ['L', d, 0], ['L', d, d], ['L', 0, d], ['Z']], w: d, h: d, inks: [[0, d]] }, x, M + size * y - d / 2, k.ink));
    }
  } else {
    const pb = c.b ? fitWord(c.b, isHan(c.a) ? { w: (w - 12) / 2, min: size, max: size } : { w: Math.max(118, Math.min(w - fitWord(c.a, { w: 999, max: size }).w - 26, 170)) }) : null;
    const pa = fitWord(c.a, { w: w - (pb ? pb.w + 14 : 0), min: size, max: size });
    bx = pb ? W - M - pb.w : W - M - 120;
    shapes.push(shape(pa, M, M, k.ink));
    if (pb) shapes.push(shape(pb, bx, M + pa.h - pb.h, k.pop));
  }
  bx = Math.min(bx, W - M - 118);
  const y = M + Math.max(...shapes.map((s) => s.h)) + 14;
  const h = AREA - 11 - y;
  const lw = bx - M - 14;
  const cw = W - M - bx;
  return {
    shapes, fields: [],
    cols: [
      { x: M, w: lw, side: 'l', flex: true, bottom: titleBlock(c, { w: lw, tw: lw - APART, h, max: 3, rule: Math.min(lw, shapes[0].w) }, k.ink), hang: y },
      { x: bx, w: cw, side: 'r', bottom: timeBlock(c, { w: cw, h, timer: 22 }, k.ink, now), hang: y },
    ],
  };
}

const COMPS = [diagonal, stacked, wall, banner];

/**
 * Pure: everything about today's poster on the user's phone (W × H).
 * → { scheme, comp, fields: [{ y, h, color }], shapes: [{ cmds, x, y, w, h, inks, color }], cols, hero }
 * cols: [{ x, w, side, top, padTop, bottom, hang }]; top and bottom are lists of rows, `hang` is where
 * bottom starts. On other phones 'l' columns keep to the left edge, 'r' ones to the right edge, and
 * bottom blocks to the bar; a `flex` column gives way in between. 9 schemes and 4 compositions: 36 posters, neighbours differ in both.
 */
function layout(f, env) {
  memo.clear();
  const scheme = SCHEMES[env.day % SCHEMES.length];
  const c = content(f, env);
  const l = COMPS[env.day % COMPS.length](c, scheme, env.now);
  for (const col of l.cols) if (col.bottom && col.hang == null) col.hang = AREA - 13 - heightOf(col.bottom);
  // When the line "明天 09:10" found no room, the one under the countdown names the time: "09:10 開始".
  const rows = l.cols.flatMap((col) => [...(col.top || []), ...(col.bottom || [])]);
  if (!rows.some((r) => String(r.s || '').includes(c.big))) for (const r of rows) if (r.named) r.s = r.named;
  return { ...l, scheme, comp: COMPS[env.day % COMPS.length].name, hero: c.hero };
}

// ---------------------------------------------------------------- drawing

function drawPicture(ui, k, l) {
  const cv = createCanvas(ui, W, H + 2 * BLEED, { opaque: true });
  cv.rect(0, 0, W, H + 2 * BLEED, ui.c(k.field));
  for (const f of l.fields) cv.rect(0, f.y + BLEED, W, H + BLEED - f.y, ui.c(f.color));
  for (const s of l.shapes) {
    if (s.text) { cv.text(s.text, s.x, s.y + BLEED - 0.2 * s.size, { size: s.size, color: ui.c(s.color), weight: 'black', w: s.w * 1.1 }); continue; }
    const cmds = s.cmds.map(([c, ...v]) => [c, ...v.map((n, i) => (i % 2 ? n + s.y + BLEED : n + s.x))]);
    if (s.line) cv.line(cmds, ui.c(k.field), s.line);
    cv.fill(cmds, ui.c(s.color));
  }
  return cv.done();
}

function drawRow(ui, env, parent, r, w, under) {
  if (r.t === 'gap') return ui.space(parent, r.h);
  const color = ui.c(r.color);
  if (r.t === 'rule') return r.w > 0 ? ui.block(parent, r.w, r.h, color) : ui.fill(ui.row(parent, { h: r.h, bg: color }));
  if (r.t === 'timer') return ui.timer(parent, r.at, env.now, r.size, color, { weight: 'heavy', w: r.w, h: r.h });
  const line = ui.row(parent, { w, h: r.h, bg: under });
  if (r.t === 'pair') {
    ui.tap(line, { url: r.url }, r.label);
    const a = ui.row(line, { w: COL, h: r.h });
    ui.text(a, r.a, r.size, color, { weight: 'heavy', scale: 0.8 });
    ui.fill(a);
    ui.text(line, r.b, r.size, color, { weight: r.strong ? 'heavy' : 'semibold', scale: 0.75 });
  } else ui.text(line, r.s, r.size, color, { weight: r.weight, scale: r.scale || 0.72 });
  return ui.fill(line);
}

// An invisible area over the letters that opens what they are about. Its colour is the field's own.
function hit(ui, parent, l, o = {}) {
  const s = ui.col(parent, { ...o, bg: ui.c(l.scheme.field, 0.01) });
  ui.tap(s, { url: l.hero.url }, l.hero.label);
  if (!o.w) ui.fill(ui.row(s));
  ui.fill(s);
  return s;
}

function drawBlock(ui, env, parent, rows, l, w, under) {
  let part = null; // rows about the hero share one tap area
  for (const r of rows) {
    if (r.t === 'pair') { part = null; drawRow(ui, env, parent, r, w, under); continue; }
    if (!part) { part = ui.col(parent, { w, bg: under }); ui.tap(part, { url: l.hero.url }, l.hero.label); }
    drawRow(ui, env, part, r, w);
  }
}

// In a flexible column a rule of full width is as flexible.
const wide = (col) => (col.flex ? col.bottom.map((r) => (r.t === 'rule' && r.w >= col.w - 1 ? { ...r, w: 0 } : r)) : col.bottom);

function render(ui, f, env) {
  const w = new ui.sc.ListWidget();
  const l = layout(f, env);
  const k = l.scheme;
  w.backgroundColor = ui.c(k.field);
  w.backgroundImage = drawPicture(ui, k, l);
  w.setPadding(0, 0, 0, 0);
  const body = ui.row(w, { align: 'top' });
  l.cols.forEach((col, i) => {
    const prev = l.cols[i - 1];
    if (i === 0 && col.side === 'l') ui.space(body, col.x);
    else if (prev && prev.flex) ui.space(body, col.x - prev.x - prev.w);
    else hit(ui, body, l);
    const cw = col.flex ? 0 : col.w;
    const s = ui.col(body, { w: cw });
    if (col.top) { ui.space(s, col.padTop); drawBlock(ui, env, s, col.top, l, cw, ui.c(k.field, 0.01)); }
    hit(ui, s, l, { w: cw });
    if (col.bottom) { drawBlock(ui, env, s, wide(col), l, cw, ui.c(l.split ? k.pop : k.field, 0.01)); ui.space(s, AREA - col.hang - heightOf(col.bottom)); }
  });
  const last = l.cols[l.cols.length - 1];
  ui.space(body, W - last.x - last.w);
  // The buttons are cut out of a solid bar on which the letters stand.
  const bar = ui.col(w, { h: FOOT, bg: ui.c(k.bar), pad: [7, 14, 7, 14] });
  env.bar(bar, { bg: [k.bar, 0.01], fg: k.barText, onBg: k.barText, onFg: k.bar, r: 0 });
  return w;
}

// The opened pages: the same flat colours, square cards that everything can be read on, square buttons.
function skin(ui, env) {
  const { c } = ui;
  const k = SCHEMES[env.day % SCHEMES.length];
  return {
    bg: c(k.field), card: c(k.card), text: c(k.ink), sec: c(k.ink, 0.74), ter: c(k.ink, 0.56), accent: c(k.pop), r: 0,
    bar: { bg: k.bar, fg: k.barText, onBg: k.pop, onFg: k.onPop, r: 0 },
  };
}

module.exports = { render, skin, layout, fitWord, breakLines, split, widthOf, SCHEMES, COMPS, SIZE: { W, H, BLEED, M, FOOT } };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js","./poster-digits":"src/widget/styles/poster-digits.js"}],

"src/widget/styles/rpg-loot.js": [function (module, exports, require) {
'use strict';
// The treasures of 打王, the chest and the flame: pixel maps (rpg-loot.json) painted by code, so the
// style and the tools page need no pictures for them. scripts/art/rpg_loot.py turns the same maps into
// art/rpg-loot-*.png for the app.

const { createCanvas } = require('../draw');
const { colors, maps } = require('./rpg-loot.json');

const runs = {};
// Rows of letters → [[colour, [[x, y, length], …]], …]: one entry, and later one fill, per colour.
function runsOf(name) {
  if (runs[name]) return runs[name];
  const by = {};
  maps[name].forEach((row, y) => {
    for (let x = 0, n = 1; x < row.length; x += n) {
      for (n = 1; row[x + n] === row[x];) n += 1;
      if (row[x] !== '.') (by[row[x]] = by[row[x]] || []).push([x, y, n]);
    }
  });
  runs[name] = Object.entries(by).map(([k, list]) => [colors[k], list]);
  return runs[name];
}

// Paints a map with its corner at x, y and `k` points per art pixel. flat: all of it in one colour,
// like the shadow of something that isn't found yet.
function paint(ui, cv, name, x, y, k, flat) {
  const layers = flat ? [[null, runsOf(name).flatMap(([, list]) => list)]] : runsOf(name);
  const u = k * cv.S;
  for (const [hex, list] of layers) {
    const p = new ui.sc.Path();
    p.addRects(list.map(([rx, ry, n]) => new ui.sc.Rect(x * cv.S + rx * u, y * cv.S + ry * u, n * u, u)));
    cv.g.addPath(p);
    cv.g.setFillColor(flat || ui.c(hex));
    cv.g.fillPath();
  }
}

// A map as an image in `parent`. k × 3 should be a whole number, so that every art pixel is sharp.
function picture(ui, parent, name, k, flat) {
  const w = maps[name][0].length * k;
  const h = maps[name].length * k;
  const cv = createCanvas(ui, w, h, { scale: 3 });
  paint(ui, cv, name, 0, 0, k, flat);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(w, h);
  return img;
}

module.exports = { maps, colors, runsOf, paint, picture };
}, {"../draw":"src/widget/draw.js","./rpg-loot.json":"src/widget/styles/rpg-loot.json"}],

"src/widget/styles/rpg-loot.json": [function (module, exports, require) {
module.exports = {"colors":{"K":"#140A26","W":"#FFFFFF","L":"#D3DEF6","M":"#8FA0CB","D":"#525E8E","Y":"#FFF1A6","G":"#FFC83A","O":"#DB8420","Z":"#FF8B2C","B":"#7A4218","T":"#C27A3A","A":"#F0B674","P":"#FF9AAC","R":"#F4334F","C":"#A3123A","I":"#B9F3FF","S":"#3CC4F0","N":"#2C68E4","V":"#1D3A9C","E":"#D2FF9C","F":"#46D867","H":"#17844C","J":"#EBD3FF","U":"#BE85FF","Q":"#7C45E0"},"maps":{"integral":["..........KKKK..",".........KWWLLK.","........KWLLKKMK",".......KWWLK.KK.",".......KWLMK....","......KWWLMK....","......KWLMK.....","......KWLMK.....","...KKKKWLMKKK...","...KYGGGGGGOK...","...KKKKRCKKKK...",".KK..KPRCK......","KYGK.KRRCK......","KGOKKPRCK.......",".KKRRRCK........","...KKKK........."],"apple":[".......KK.KKK...",".......KBKEFFK..","........KBKFHK..","...KKKK.KBKKK...","..KRRRRKKRRRRK..",".KRPPRRRRRRRRCK.",".KPWPRRRRRRRRCK.","KRPPRRRRRRRRRCCK","KRPRRRRRRRRRRCCK","KRRRRRRRRRRRRCCK","KRRRRRRRRRRRCCCK",".KRRRRRRRRRRCCK.",".KRRRRRRRRRCCCK.","..KCRRRRRRCCCK..","...KCCCKKCCCK...","....KKK..KKK...."],"gate":["....KKKKK.......","..KKKJUUKK......","..KMMJUUUQK.....","..KKKJUUUUQMMK..","..KMMJUUUQKKK...","..KKKJUQKK......","...KKGGGGGKKK...","..KYGKKKKKKGOK..",".KYGK......KGOK.",".KYGK......KGOK.",".KGGK......KGOK.",".KGGK......KOOK.",".KGGGK....KGOOK.","..KGGGKKKKGOOK..","...KGGGGGOOOK...","....KKKKKKKK...."],"mouse":[".....KKKKKKK....","....KMMMMMMMK...","....KMKKKKKK....","..KKKMKKK.......",".KWWWDLLLK......","KWWWWSLLLMK.....","KWWWWSLLKMK.....","KWWWWDLLKYK.....","KWWWWDLLKYGK....","KMMMMDMMKYGGK...","KWWWLLLLKYGGGK..","KWWLLLLLKYGGGGK.","KWLLLLLLKYGGGGGK",".KLLLLLMKYGGOKKK","..KMMMMKKYKGOK..","...KKKK.KK.KKK.."],"disk":[".KKKKKKKKKKKKK..","KSNKLLLLDDLKNNK.","KSNKLLLLDDLKNNNK","KSNKLLLLDDLKNNVK","KSNKMMMMMMMKNNVK","KSNNKKKKKKKNNNVK","KSNNNNNNNNNNNNVK","KSNKKKKKKKKKKNVK","KSNKWWWWWWWWKNVK","KSNKWRRRRRRWKNVK","KNNKWWWWWWWWKNVK",".KNNKWRRRRWKNVK.","..KNNKWWWWKNVK..","...KNNKKKKNVK...","....KKNNVVKK....","......KKKK......"],"flask":[".....KKKKKK.....",".....KWWLMK.....","......KWMK......","......KWMK...E..","..E...KWMK......","......KWMK......",".....KWLLMK...E.",".....KWLLMK.....","....KEEEEFFK....","....KEFFEFFK....","...KEFFFFFFHK...",".E.KEFFFFEFHK...","..KEFFEFFFFFHK..","..KFFFFFFEFHHK..","..KFFFFFFHHHHK..","...KKKKKKKKKK..."],"quill":["............KKK.","..........KKIWK.","........KKIIWSK.",".......KIIIWSSK.","......KIIIWSSNK.",".....KIIIWSSNK..",".....KIIWSSNK...","....KIIIWSKNK...","....KIIWSSNK....","....KIWSSNK.....","....KWSNKK......","...KYKKK........","...KGK..........","..KYOK..KK......","..KGK.KKNNKK.K..","..KK.KNNKKNNKNK."],"sword":[".............KKK","............KWWK","...........KWLMK","..........KWLMK.",".........KWLMK..","........KWLMK...",".......KWLMK....","......KWLMK.....",".KKK.KWLMK......",".KYGKWLMK.......",".KGGGKMK........","..KGGGK.........","..KTKGGGK.......",".KTBK.KGOK......","KPRK...KKK......","KKK............."],"potion":[".....KKKKKK.....",".....KATTBK.....","....KKKKKKKK....","....KWLLLLMK....",".....KWLLMK.....",".....KWLLMK.....","...KKKLLLMKKK...","..KWLLLLLLLLMK..",".KWRRRRRRRRRCMK.",".KRPPRRRRRRRCCK.","KRPWPRRRPRRRRCCK","KRPPRRRRRRRRCCCK","KRRRRRRRRPRRCCCK",".KRRRPRRRRRCCCK.","..KCRRRRRCCCCK..","...KKKKKKKKKK..."],"crown":[".......KK.......","......KPRK......",".KK...KRCK...KK.","KISK...KK...KISK","KSNK..KYGK..KSNK",".KK...KYGK...KK.",".KYK.KYGGOK.KGK.",".KYGKKYGGOKKGOK.",".KYGGYGGGGOGGOK.",".KYGGGGGGGGGGOK.",".KYGPRGISGPRGOK.",".KYGRCGSNGRCGOK.",".KYGGGGGGGGGGOK.",".KOOOOOOOOOOOOK.","..KKKKKKKKKKKK..","................"],"gem":["................","...KKKKKKKKKK...","..KWIIISSISSNK..",".KWWIIWSSSISSNK.","KWWIIWWISSSISSNK","KNNNNNNNNNNNNVVK","KIIISWIISSSNSNVK",".KIISWIISSSNNVK.","..KIISWISSNNVK..","...KIISISSNVK...","....KIISSNVK....",".....KISSNK.....","......KSNK......",".......KK.......","................","................"],"boots":["......KKKKKKK...",".KKK..KYGGGOK...","KWWWKKKKKKKKK...","KLWWWWKATTTBK...",".KKLWWWKTTTBK...",".KWWLWWKTTTBK...",".KLWWLWKTTTBK...","..KKLWWKTTTBK...","...KWLKATTTBK...","....KKKATTTTKKK.","......KATTTTTTTK","......KTTTTTTTBK","......KTTBBBBBBK","......KBBBBBBBBK","......KYGGGGGGOK","......KKKKKKKKKK"],"chest":["................","..KKKKKKKKKKKK..",".KATTTTTTTTTTBK.","KYGATTTTTTTTBGOK","KYGTTTTTTTTTBGOK","KYGTTTTTTTTTBGOK","KYGBBBKKKKBBBGOK","KKKKKKKYGKKKKKKK","KYGAATKGOKTTTGOK","KYGTTTKKKKTTBGOK","KYGTTTTTTTTTBGOK","KYGTTTTTTTTTBGOK","KYGBBBBBBBBBBGOK","KOOOOOOOOOOOOOOK",".KKKKKKKKKKKKKK.","................"],"flame":["..RR...","..RZR..",".RZZRR.",".RZYZR.","RZYYZZR","RZYWYZR",".RYWYR."]}};
}, {}],

"src/widget/styles/rpg-mini.json": [function (module, exports, require) {
module.exports = {"hero":{"w":38,"h":34,"colors":["#140A26","#44263A","#22131F","#FFCFA6","#FFF1A6","#A85E0A","#1F4BB0","#FFD84A","#F2A818","#3B82F6","#B5603F","#F5AE5A","#E9A077","#FF6B6B","#8FC1FF","#FFC2A8","#F02B4C","#A8123A","#12255C","#74443F","#5E0A28","#D07A2E","#2A1430","#F7D2A2","#C98A5B","#4A2412","#FF9DB0","#C2506B","#A66A48","#33334F","#FF9C8A","#DCEBFF","#FFE9CF","#8C4A1E","#8B93B5","#FFFFFF","#E2465C","#8E1F38","#A8513F","#DDE4F5"],"runs":[[11,0,2,16,0,2,9,1,2,18,1,2,8,2,1,20,2,2,7,3,1,22,3,1,34,3,1,7,4,1,23,4,1,33,4,1,35,4,1,6,5,1,23,5,1,32,5,1,35,5,1,6,6,1,23,6,1,31,6,1,35,6,1,6,7,1,23,7,1,30,7,1,35,7,1,6,8,1,24,8,1,29,8,1,35,8,1,6,9,1,24,9,1,29,9,1,34,9,1,6,10,1,24,10,1,28,10,1,34,10,1,7,11,1,24,11,1,28,11,1,33,11,1,4,12,4,23,12,1,27,12,1,32,12,1,3,13,1,23,13,1,27,13,1,32,13,1,0,14,1,2,14,1,10,14,1,22,14,1,26,14,1,31,14,1,1,15,1,7,15,15,25,15,1,31,15,1,4,16,3,22,16,1,25,16,1,30,16,1,3,17,1,6,17,1,17,17,2,22,17,1,24,17,1,30,17,1,2,18,1,7,18,1,16,18,1,19,18,3,24,18,1,29,18,1,0,19,1,2,19,1,8,19,2,15,19,1,21,19,1,23,19,1,28,19,1,1,20,2,8,20,1,10,20,6,22,20,2,28,20,1,2,21,1,8,21,1,16,21,1,23,21,3,27,21,1,2,22,1,7,22,1,17,22,1,22,22,1,26,22,2,2,23,1,7,23,1,18,23,1,21,23,1,27,23,1,2,24,1,7,24,1,19,24,3,27,24,1,2,25,1,7,25,1,20,25,3,26,25,1,3,26,1,7,26,1,19,26,1,23,26,3,4,27,16,24,27,1,8,28,1,14,28,1,19,28,1,23,28,1,7,29,1,13,29,1,20,29,2,23,29,1,8,30,1,14,30,1,20,30,1,22,30,1,9,31,5,15,31,5],[15,0,1,11,1,1,14,1,2,9,2,2,12,2,2,17,2,3,8,3,3,15,3,2,18,3,4,8,4,2,15,4,3,19,4,3,7,5,3,12,5,7,20,5,2,7,6,2,11,6,4,16,6,4,21,6,2,7,7,7,16,7,2,19,7,2,22,7,1,7,8,7,16,8,1,19,8,1,22,8,1,8,9,5,9,10,3,9,11,3,10,12,2,11,13,1],[13,0,2,12,1,2,16,1,2,11,2,1,16,2,1,17,3,1,18,4,1,22,4,1,19,5,1,22,5,1,15,6,1,20,6,1,14,7,2,18,7,1,21,7,1,15,8,1,18,8,1,21,8,1,7,9,1,7,10,2,8,11,1,8,12,2,9,13,2],[14,8,1,17,8,1,20,8,1,13,9,8,12,10,9,12,11,3,16,11,4,12,12,3,16,12,2,12,13,2,15,13,2,25,22,1,24,23,2,22,24,3],[30,8,2,30,9,1,29,10,1,29,11,1,28,12,1,28,13,1,27,14,1,26,15,2,26,16,1,25,17,2,25,18,1,24,19,1,24,20,1],[33,9,1,32,10,2,32,11,1,31,12,1,31,13,1,30,14,1,30,15,1,29,16,1,28,17,2,28,18,1,27,19,1,27,20,1,26,21,1],[20,19,1,17,20,2,21,20,1,12,21,2,15,21,1,18,21,2,22,21,1,12,22,2,15,22,2,20,22,1,12,23,6,11,24,7,18,25,1],[32,8,1,31,9,1,30,10,1,30,11,1,29,12,1,29,13,1,28,14,1,28,15,1,27,16,1,26,18,1,25,19,1,25,20,1],[32,9,1,31,10,1,31,11,1,30,12,1,30,13,1,29,14,1,29,15,1,28,16,1,27,17,1,27,18,1,26,19,1,26,20,1],[18,18,1,18,19,2,16,20,1,19,20,2,10,21,2,20,21,2,11,22,1,21,22,1,9,23,3,9,24,2,18,24,1,9,25,1],[23,9,1,23,10,1,22,11,2,21,12,2,20,13,1,22,13,1,19,14,3,26,23,1,26,24,1,25,25,1],[4,17,2,3,18,4,3,19,1,3,20,1,3,21,1,3,22,1,3,23,1,3,24,1,3,25,1,4,26,1],[23,8,1,21,9,2,21,10,2,21,11,1,18,12,2,17,13,3,11,14,6,25,24,1,23,25,2],[7,13,1,5,14,5,4,15,1,9,16,4,0,17,1,2,17,1,7,17,1,11,17,2,16,17,1],[17,18,1,16,19,2,9,20,1,9,21,1,8,22,3,8,23,1,8,24,1,8,25,1,8,26,1],[4,13,3,3,14,2,0,15,1,2,15,2,2,16,1,7,16,2,13,16,7,13,17,3],[8,13,1,0,16,1,3,16,1,20,16,1,1,17,1,8,17,3,12,18,3],[5,15,2,1,16,1,19,17,1,0,18,2,11,18,1,15,18,1],[17,21,1,18,22,2,19,23,2,10,25,8,19,25,1,9,26,10],[14,2,2,11,3,2,10,4,4,10,5,2,9,6,2],[21,16,1,20,17,2,8,18,3,1,19,1,10,19,5],[4,19,4,4,20,4,4,21,4,4,23,3,4,24,1],[15,11,1,20,11,1,15,12,1,20,12,1],[33,5,1,32,6,1,31,7,2],[33,6,2,33,7,2,33,8,2],[4,22,3,5,25,2,5,26,2],[20,26,1,20,27,2,20,28,1],[22,27,1,21,28,2,22,29,1],[13,3,2,14,4,1],[34,4,1,34,5,1],[14,13,1,21,13,1],[14,21,1,14,22,1],[23,22,2,22,23,2],[5,24,2,4,25,1],[22,26,1,23,27,1],[9,28,5,15,28,4],[8,29,5,14,29,6],[9,30,5,15,30,5],[17,14,2],[21,26,1]]},"slime":{"w":64,"h":58,"colors":["#140A26","#37C1E8","#93ECF8","#EAFFFF","#FFFFFF","#B9A79C","#1382B8","#0B4A7A","#F8F1DF","#1A0A20","#F4F7FF","#A8123A","#F02B4C","#FF6B6B","#FF9DB0"],"runs":[[33,3,2,32,4,1,35,4,1,31,5,1,35,5,1,30,6,1,36,6,1,29,7,1,36,7,1,28,8,1,37,8,1,27,9,1,38,9,1,26,10,1,39,10,1,24,11,2,40,11,1,23,12,1,41,12,1,22,13,1,42,13,1,21,14,1,43,14,1,20,15,1,44,15,1,19,16,1,45,16,1,19,17,1,45,17,1,18,18,1,46,18,1,17,19,1,46,19,1,17,20,1,47,20,1,16,21,1,47,21,1,15,22,2,48,22,1,14,23,1,49,23,1,12,24,2,50,24,2,11,25,1,52,25,1,10,26,1,53,26,1,9,27,1,54,27,1,9,28,1,25,28,2,38,28,2,54,28,1,8,29,1,24,29,1,27,29,1,37,29,1,40,29,1,55,29,1,7,30,1,24,30,1,27,30,1,37,30,1,40,30,1,56,30,1,7,31,1,20,31,5,27,31,11,40,31,4,56,31,1,7,32,1,19,32,1,24,32,1,27,32,1,37,32,1,40,32,1,44,32,1,56,32,1,6,33,1,19,33,1,24,33,1,27,33,1,37,33,1,40,33,1,44,33,1,57,33,1,6,34,1,19,34,1,25,34,2,38,34,2,44,34,1,57,34,1,6,35,1,19,35,1,44,35,1,57,35,1,6,36,1,19,36,1,44,36,1,57,36,1,6,37,1,17,37,3,44,37,1,46,37,1,57,37,1,6,38,1,15,38,2,19,38,2,44,38,2,47,38,2,57,38,1,7,39,1,14,39,1,21,39,1,43,39,1,49,39,1,56,39,1,7,40,1,13,40,1,22,40,1,42,40,1,50,40,1,56,40,1,7,41,1,13,41,1,22,41,1,42,41,1,50,41,1,56,41,1,8,42,1,13,42,1,22,42,1,42,42,1,50,42,1,55,42,1,9,43,1,13,43,1,22,43,1,42,43,1,50,43,1,54,43,1,9,44,1,14,44,1,21,44,1,43,44,1,49,44,1,54,44,1,10,45,1,15,45,2,19,45,2,44,45,2,47,45,2,53,45,1,11,46,1,17,46,2,45,46,2,52,46,1,12,47,2,18,47,1,45,47,1,50,47,2,14,48,1,18,48,1,45,48,1,49,48,1,15,49,2,18,49,1,45,49,1,47,49,2,17,50,2,45,50,2,19,51,26,22,52,20],[34,6,1,34,7,2,34,8,2,33,9,3,34,10,2,34,11,3,33,12,5,33,13,6,33,14,7,32,15,9,31,16,14,30,17,15,28,18,14,27,19,13,45,19,1,26,20,14,26,21,14,46,21,1,25,22,15,46,22,1,24,23,15,44,23,3,24,24,15,43,24,4,23,25,5,29,25,6,36,25,3,43,25,5,23,26,6,35,26,5,42,26,7,22,27,8,34,27,14,51,27,3,21,28,4,27,28,11,40,28,4,46,28,8,19,29,5,28,29,9,41,29,10,53,29,1,18,30,6,28,30,9,41,30,9,51,30,5,17,31,3,44,31,9,16,32,3,45,32,6,15,33,4,45,33,6,14,34,5,45,34,4,13,35,6,45,35,4,12,36,7,45,36,3,10,37,7,45,37,1,47,37,1,12,38,3,11,39,3,19,39,1,48,39,1,10,40,3,19,40,1,10,41,3,18,41,1,47,41,1,10,42,3,16,42,2,45,42,1,12,43,1,12,44,1,12,45,1,14,47,2],[34,4,1,34,5,1,33,6,1,33,7,1,33,8,1,36,8,1,32,9,1,36,9,2,32,10,2,36,10,3,32,11,2,37,11,3,32,12,1,38,12,3,31,13,2,39,13,3,30,14,3,40,14,3,28,15,4,41,15,3,27,16,4,26,17,4,24,18,4,24,19,3,23,20,3,23,21,3,23,22,2,47,22,1,23,23,1,47,23,2,23,24,1,47,24,3,48,25,3,22,26,1,49,26,4,21,27,1,48,27,3,16,28,1,19,28,2,14,29,5,54,29,1,14,30,4,13,31,4,12,32,4,11,33,4,11,34,3,10,35,3,8,36,4,7,37,3,7,38,5,18,38,1,8,39,3,47,39,1,8,40,2,18,40,1,47,40,1,8,41,2,17,41,1,45,41,2,9,42,1,14,42,2,43,42,2,10,43,2,10,44,2,11,45,1],[33,4,1,32,5,2,31,6,2,30,7,3,29,8,4,28,9,4,27,10,5,26,11,6,24,12,8,23,13,2,28,13,3,22,14,3,28,14,2,21,15,3,27,15,1,20,16,4,20,17,6,19,18,5,18,19,3,22,19,2,18,20,1,17,21,2,17,22,1,15,23,2,14,24,3,12,25,5,51,25,1,11,26,6,10,27,7,10,28,6,9,29,5,8,30,6,8,31,5,8,32,4,7,33,4,7,34,4,7,35,3,7,36,1,17,38,1,46,38,1,15,39,4,44,39,3,14,40,4,43,40,4,14,41,3,43,41,2],[25,13,3,25,14,3,24,15,3,24,16,3,21,19,1,19,20,4,19,21,4,18,22,2,22,22,1,17,23,2,20,23,1,40,23,1,17,24,2,17,25,2,17,26,3,17,27,4,20,37,24,21,38,23,22,39,1,25,39,1,28,39,1,31,39,1,34,39,1,37,39,1,40,39,3,25,40,1,28,40,1,31,40,1,34,40,1,37,40,1,40,40,2,23,41,19,23,42,19,25,43,1,28,43,1,31,43,1,34,43,1,37,43,1,40,43,2],[23,39,2,26,39,2,29,39,2,32,39,2,35,39,2,38,39,2,23,40,2,26,40,2,29,40,2,32,40,2,35,40,2,38,40,2,23,43,2,26,43,2,29,43,2,35,43,2,38,43,2,23,44,2,26,44,2,29,44,2,35,44,2,38,44,2,23,47,2,26,47,2,29,47,2,32,47,2,35,47,2,38,47,2,23,48,2,26,48,2,29,48,2,32,48,2,35,48,2,38,48,2],[35,6,1,42,18,4,40,19,5,40,20,7,40,21,6,42,22,4,43,23,1,51,29,2,50,30,1,53,31,3,51,32,5,51,33,6,49,34,8,49,35,5,48,36,5,48,37,3,49,38,2,20,39,1,48,40,1,19,41,1,18,42,1,46,42,1,15,43,2,43,43,3,13,44,1,13,45,2,12,46,5,16,47,1,15,48,2,17,49,1],[54,35,3,53,36,4,51,37,6,51,38,6,50,39,6,20,40,2,49,40,1,51,40,5,20,41,2,48,41,2,51,41,5,19,42,3,47,42,3,51,42,4,14,43,1,17,43,5,46,43,4,51,43,3,15,44,6,44,44,5,50,44,4,17,45,2,46,45,1,49,45,4,47,46,5,17,47,1,46,47,4,17,48,1,46,48,3,46,49,1],[22,44,1,25,44,1,28,44,1,31,44,1,34,44,1,37,44,1,40,44,3,21,45,23,19,46,26,19,47,4,25,47,1,28,47,1,31,47,1,34,47,1,37,47,1,40,47,5,19,48,4,25,48,1,28,48,1,31,48,1,34,48,1,37,48,1,40,48,5,19,49,26,19,50,26],[20,22,2,40,22,2,19,23,1,21,23,2,39,23,1,41,23,2,19,24,4,39,24,4,19,25,4,28,25,1,35,25,1,39,25,4,20,26,2,29,26,1,34,26,1,40,26,2,30,27,4],[25,29,2,38,29,2,25,30,2,38,30,2,25,31,2,38,31,2,25,32,2,38,32,2,25,33,2,38,33,2],[35,32,2,41,32,3,35,33,2,41,33,3,35,34,3,40,34,4,35,35,9,35,36,9],[28,32,7,28,33,7,27,34,8,26,35,9,26,36,9,32,43,2,32,44,2],[30,26,4,20,32,4,20,33,4,20,34,5,20,35,6,20,36,6],[17,28,2,44,28,2]]}};
}, {}],

"src/widget/styles/rpg.js": [function (module, exports, require) {
'use strict';
// 打王: the day as a 16-bit role-playing game. Exams are bosses (one per course), classes are stages
// with a smaller monster, a deadline is a chest, a booking a locked gate, the winter break a rest by
// the fire. Pictures come from art/rpg-*.png (scripts/art/rpg.py); one art pixel is 2 pt everywhere.

const { createCanvas, estimate, clip } = require('../draw');
const T = require('../../lib/time');
const { xpFor, EXAM_XP } = require('../game');
const { shelf } = require('../pages/tools-model');
const loot = require('./rpg-loot');
const MINI = require('./rpg-mini.json');

const PX = 2; // one art pixel in points
const CJK = /[\u2E80-\u9FFF]/;
const INNER = 285; // text width inside a window on the narrowest phone
const FILL = '#120A2A';
const BAND = '#2A1C52'; // behind the student's own line: level, experience, days in a row
const INK = '#140A26';
const C = { white: '#FFFFFF', text: '#E9E3FF', dim: '#A99CDB', yellow: '#FFD23E', red: '#FF6B7E', orange: '#FFA64D', green: '#5BE584', cyan: '#5FD8F5' };

// ---------------------------------------------------------------- who and where

// Course → monster. The words also cover next term's courses, and exams that name no course.
const CAST = [
  { id: 'EE1301B', re: /程式|C\+\+|Python|Java|資料結構|演算法/i, boss: 'cpp', mob: 'cpp' },
  { id: 'EE1300B', re: /計算機|計概|電腦|作業系統|網路/, boss: 'intro', mob: 'intro' },
  { id: 'EE1700B', re: /數位|邏輯設計|電路|電子學|晶片|微處理/, boss: 'digital', mob: 'digital' },
  { id: 'EE1003B', re: /微積分|數學|線性代數|微分方程|機率|統計/, boss: 'calculus', mob: 'calculus' },
  { id: 'PHY102E', re: /物理|普物|力學|電磁/, boss: 'physics', mob: 'physics' },
  { id: 'CHEM115', re: /化學|實驗/, boss: 'parrot', mob: 'flask' },
  { id: 'GESP408', re: /英文|英語|英聽|English|BESTEP|TOEIC|TOEFL|IELTS|多益|托福|雅思|商務/i, boss: 'book', mob: 'case' },
  { id: 'GENL0001J', re: /中文|國文|國語|思辨|文學|歷史|哲學|通識/, boss: 'ink', mob: 'drop' },
];
const BATTLE = ['dungeon', 'roof', 'ruins'];
const REST = ['camp', 'inn', 'beach'];
const SIZE = { boss: [152, 140], mob: [88, 84], thing: [128, 116] };

const hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7);
const castOf = (h) => CAST.find((x) => h.course && h.course.id === x.id) || CAST.find((x) => x.re.test(h.course ? `${h.course.name} ${h.title}` : h.title)) || null;

// → { bg, who, type } — the scene, the picture on the right (or none) and its size class.
function stage(h, day) {
  const at = (list) => list[day % list.length];
  if (h.kind === 'term') return { bg: at(REST) };
  if (h.kind === 'free') return { bg: 'village' };
  const c = castOf(h);
  if (h.kind === 'exam') return { bg: at(BATTLE), who: `boss-${c ? c.boss : 'exam'}`, type: 'boss' };
  if (h.kind === 'class' || h.kind === 'now') return { bg: at(BATTLE), who: `mob-${c ? c.mob : CAST[hash(h.title) % CAST.length].mob}`, type: 'mob' };
  if (h.kind === 'opening' || /票|開賣|搶|預約/.test(h.title)) return { bg: at(['ruins', 'dungeon', 'roof']), who: 'gate', type: 'thing', open: h.big === '現在' };
  if (h.kind === 'deadline') return { bg: at(['dungeon', 'ruins', 'roof']), who: 'chest', type: 'thing' };
  if (h.kind === 'review') return { bg: at(['dungeon', 'ruins', 'roof']), who: 'prize', type: 'thing' };
  if (h.kind === 'todo') return { bg: at(['field', 'roof', 'ruins']), who: 'letter', type: 'thing' };
  return { bg: at(['field', 'ruins', 'roof']), who: 'slime', type: 'thing' };
}
const files = (s) => [`rpg-bg-${s.bg}.png`, ...(s.who ? [`rpg-${s.who}.png`] : [])];

// ---------------------------------------------------------------- pixel drawing

// 3×5 and 5×7 letters, one string per row; only what the labels need.
const SMALL = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111',
  L: '100100100100111', v: '000101101101010', H: '101101111101101', P: '111101111100100', E: '111100111100111', X: '101101010101101', '%': '101001010100101', '+': '000010111010000', '.': '000000000000010', '/': '001001010100100', ' ': '000000000000000',
};
const BIG = { B: '11110110111101111110110111101111110', O: '01110110111101111011110111101101110', S: '01111110001100001110000110001111110' };

// Fills art pixels: runs = [x, y, length, height = 1] in art pixels.
function pixels(ui, cv, runs, color) {
  if (!runs.length) return;
  const k = PX * cv.S;
  const p = new ui.sc.Path();
  p.addRects(runs.map(([x, y, n, m = 1]) => new ui.sc.Rect(x * k, y * k, n * k, m * k)));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}
const canvas = (ui, w, h) => createCanvas(ui, w * PX, h * PX, { scale: 3 });

function glyphRuns(str, font, w, h, x0, y0) {
  const runs = [];
  let x = x0;
  for (const ch of str) {
    const g = font[ch];
    if (!g) continue;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (g[y * w + i] === '1') runs.push([x + i, y0 + y, 1]);
    x += ch === '.' ? 3 : w + 1;
  }
  return { runs, width: x - 1 - x0 };
}

// A label in pixel letters with a dark drop shadow, as an image.
function label(ui, parent, str, color, big = false) {
  const [font, w, h] = big ? [BIG, 5, 7] : [SMALL, 3, 5];
  const { runs, width } = glyphRuns(str, font, w, h, 0, 0);
  const cv = canvas(ui, width + 1, h + 1);
  pixels(ui, cv, runs.map(([x, y, n]) => [x + 1, y + 1, n]), ui.c('#000000', 0.55));
  pixels(ui, cv, runs, ui.c(color));
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size((width + 1) * PX, (h + 1) * PX);
  return img;
}

// Small fallback sprites (first run, before the pictures are downloaded): { w, h, colors, runs }.
function mini(ui, parent, name) {
  const s = MINI[name];
  const cv = canvas(ui, s.w, s.h);
  s.runs.forEach((list, i) => {
    const runs = [];
    for (let k = 0; k < list.length; k += 3) runs.push([list[k], list[k + 1], list[k + 2]]);
    pixels(ui, cv, runs, ui.c(s.colors[i]));
  });
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(s.w * PX, s.h * PX);
  return img;
}

// ---------------------------------------------------------------- windows

// A menu window: dark line, white line, violet line, stepped corners. Built from pieces, so the frame
// stays whole on every widget width. rows: [{ h, bg, draw(row) }] fill it from top to bottom; the
// window is 12 pt higher than its rows.
const LINE = ['#0A0518', C.white, '#5B4A94']; // one art pixel each, from outside to inside
const CORNER = ['..DDD', '.DWWW', 'DWWVV'];

function corners(ui) {
  return [[false, false], [true, false], [false, true], [true, true]].map(([fx, fy]) => {
    const cv = canvas(ui, 5, 3);
    LINE.forEach((hex, i) => {
      const runs = [];
      CORNER.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'DWV'[i]) runs.push([fx ? 4 - x : x, fy ? 2 - y : y, 1]); }));
      pixels(ui, cv, runs, ui.c(hex));
    });
    return cv.done();
  });
}

function frame(ui, parent, corner, rows) {
  const { sc } = ui;
  // dir: where the outside is. The sides also carry two pixels of the row's colour.
  const edge = (p, o, dir, fill) => {
    const line = fill ? [...LINE, fill, fill] : LINE;
    const g = ui.gradient(line.flatMap((hex, i) => [[i / line.length, ui.c(hex)], [(i + 1) / line.length, ui.c(hex)]]));
    [g.startPoint, g.endPoint] = { t: [[0, 0], [0, 1]], b: [[0, 1], [0, 0]], l: [[0, 0], [1, 0]], r: [[1, 0], [0, 0]] }[dir].map(([x, y]) => new sc.Point(x, y));
    const s = ui.row(p, { ...o, gradient: g });
    ui.fill(s);
  };
  const piece = (p, img) => { const i = p.addImage(img); i.imageSize = new sc.Size(10, 6); };
  const box = ui.col(parent);
  const line = (a, b, dir) => { const r = ui.row(box, { h: 6 }); piece(r, corner[a]); edge(r, { h: 6 }, dir); piece(r, corner[b]); };
  line(0, 1, 't');
  for (const { h, bg, draw } of rows) {
    const r = ui.row(box, { h });
    edge(r, { w: 10, h }, 'l', bg);
    draw(ui.col(r, { h, bg: ui.c(bg) }));
    edge(r, { w: 10, h }, 'r', bg);
  }
  line(2, 3, 'b');
  return box;
}

// Segmented bar in a white frame. n segments of 4 pixels; two shades and a glint per segment.
const gaugeWidth = (n) => n * 5 + 3; // in art pixels
function paintGauge(ui, cv, x, value, n, ramp) {
  const c = (hex) => ui.c(hex);
  const wide = gaugeWidth(n);
  pixels(ui, cv, [[x + 1, 0, wide - 2, 6], [x, 1, wide, 4]], c(C.white));
  pixels(ui, cv, [[x + 1, 1, wide - 2, 4]], c('#05020C'));
  const on = value <= 0 ? 0 : Math.max(1, Math.round(value * n));
  const seg = (list, y, m) => list.map((i) => [x + 2 + i * 5, y, 4, m]);
  const all = Array.from({ length: n }, (_, i) => i);
  pixels(ui, cv, seg(all.slice(on), 2, 2), c('#2A1F48'));
  const parts = ramp.length > 1 ? [all.slice(0, on).filter((i) => i < n * 0.7), all.slice(0, on).filter((i) => i >= n * 0.7)] : [all.slice(0, on)];
  parts.forEach((list, k) => {
    const [lite, base, dark] = ramp[k];
    pixels(ui, cv, seg(list, 1, 1), c(lite));
    pixels(ui, cv, seg(list, 2, 2), c(base));
    pixels(ui, cv, seg(list, 4, 1), c(dark));
  });
}
function gauge(ui, parent, value, n, ramp) {
  const cv = canvas(ui, gaugeWidth(n), 6);
  paintGauge(ui, cv, 0, value, n, ramp);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(gaugeWidth(n) * PX, 6 * PX);
  return img;
}

// Small pixel letters with their shadow on a canvas that holds more. → width in art pixels
const lettersWidth = (str) => glyphRuns(str, SMALL, 3, 5, 0, 0).width;
function letters(ui, cv, str, x, y, color) {
  const { runs, width } = glyphRuns(str, SMALL, 3, 5, x, y);
  pixels(ui, cv, runs.map(([a, b, n]) => [a + 1, b + 1, n]), ui.c('#000000', 0.55));
  pixels(ui, cv, runs, ui.c(color));
  return width;
}

// The student thinks out loud: a pixel speech bubble whose tail points at the hero's head. 26 pt high.
function bubble(ui, parent, str) {
  const size = 11;
  const w = Math.max(24, Math.ceil((estimate(str, size, 'semibold') + 18) / PX));
  const cv = canvas(ui, w, 11);
  pixels(ui, cv, [[1, 0, w - 2, 11], [0, 1, w, 9]], ui.c(INK));
  pixels(ui, cv, [[2, 1, w - 4, 9], [1, 2, w - 2, 7], [16, 10, 3]], ui.c(C.white));
  const s = ui.row(parent, { w: w * PX, h: 22, image: cv.done() });
  ui.fill(s);
  ui.text(s, str, size, ui.c('#22123F'), { weight: 'semibold', scale: 0.7 });
  ui.fill(s);
  const tail = canvas(ui, 5, 2);
  pixels(ui, tail, [[0, 0, 5], [1, 1, 3]], ui.c(INK));
  pixels(ui, tail, [[1, 0, 3], [2, 1, 1]], ui.c(C.white));
  const r = ui.row(parent);
  ui.space(r, 15 * PX);
  const img = r.addImage(tail.done());
  img.imageSize = new ui.sc.Size(5 * PX, 2 * PX);
}

// ---------------------------------------------------------------- words

// Cuts a text that would not fit `room` points even at its smallest scale.
const fitted = (str, room, size, scale, weight = 'bold') => clip(String(str).trim(), Math.max(40, room) / scale, size, weight);

// How full the HP bar is: time left before (or in) whatever it is, or how rested you are on holiday.
const hp = (h) => Math.min(1, Math.max(0, h.kind === 'term' ? Math.max(0.02, h.progress) : h.kind === 'free' ? 1 : 1 - h.progress));
const pct = (v) => `${Math.round(v * 100)}%`;
const HEAD = { class: '關卡', now: '戰鬥中', opening: '搶票戰', event: '行程', deadline: '限時', date: '日程', todo: '任務', review: '開寶箱', term: '回血中', free: '村莊' };
const TAG = { exam: '討伐', class: '關卡', opening: '搶票', event: '行程', deadline: '限時', date: '日程', todo: '任務', review: '開獎', activity: '練功', notice: '告示', macro: '情報', market: '情報' };

const SAYS = {
  examFar: ['現在讀還來得及', '考古題在哪裡', '先存檔再說', '從第一章開始…'],
  examEve: ['今晚早點睡', '再看一章就睡', '筆放進書包了嗎', '學生證帶了沒'],
  examSoon: ['會的先寫！', '深呼吸', '手機先關靜音', '先去一趟廁所'],
  examNow: ['會的先寫！', '姓名學號寫了嗎', '還有時間，別急'],
  examMaybe: ['日期還沒定…', '先讀一點放著'],
  classToday: ['水壺裝滿了嗎', '早餐買了沒', '這關要簽到嗎', '電梯等超久的'],
  classEve: ['鬧鐘設了嗎', '明天再戰', '書包先收好'],
  nowStart: ['筆記，開！', '先撐過第一節'],
  nowMid: ['老師說這會考！', '筆記抄到哪了', '還有體力'],
  nowEnd: ['快下課了，撐住！', '等等吃什麼'],
  opening: ['網路先連好', '先登入比較快', '手指準備好了'],
  event: ['出門記得帶鑰匙', '別遲到就贏了', '路上小心'],
  deadline: ['交出去才算數', '檔名別打錯', '先交再修'],
  date: ['記在小本本了', '時間過好快'],
  todo: ['做完就能打勾', '順手做一做吧'],
  late: ['現在做還來得及', '躲不掉的，上吧'],
  review: ['拜託是好消息', '開箱！'],
  term: ['睡到自然醒', '作業？什麼作業', '今天也沒鬧鐘', '體力慢慢回來'],
  termEnd: ['書包去哪了…', '假期剩沒幾天', '準備出發！'],
  free: ['今天沒有怪', '適合發呆', '散步也算練功'],
  setup: ['新地圖還沒開', '選課選好了嗎'],
};

// Something was ticked off in the last minutes: → "+20！按我復原"
const justDone = (env) => (env.state && env.state.lastDone ? `+${xpFor(env.state.lastDone.id)}！按我復原` : null);

function saying(h, env) {
  const left = h.target ? (h.target - env.now) / 3600000 : h.days * 24;
  const late = h.big === '過期';
  const key = h.kind === 'exam' ? (h.label === '考試中' ? 'examNow' : left <= 3 && h.target ? 'examSoon' : h.days <= 1 ? 'examEve' : 'examFar')
    : h.kind === 'class' ? (h.days ? 'classEve' : 'classToday')
      : h.kind === 'now' ? (h.progress < 0.3 ? 'nowStart' : h.progress > 0.72 ? 'nowEnd' : 'nowMid')
        : h.kind === 'term' ? (h.days <= 7 ? 'termEnd' : 'term')
          : h.id === 'setup:term' ? 'setup' : late ? 'late' : SAYS[h.kind] ? h.kind : 'event';
  const list = SAYS[key];
  const p = T.parts(env.now);
  return list[(hash(p.dateKey) + Math.floor(p.hh / 3)) % list.length];
}

// First line of the message window: when, and what that means here. → [main, aside]
function order(h) {
  const at = h.place ? h.place : '';
  const note = h.placeNote || '';
  if (h.kind === 'exam' && h.label === '考試中') return [`到 ${h.big}　決戰中 ${at}`, note];
  if (h.kind === 'exam') return [`${h.when}　${at ? `決戰 ${at}` : '準備開戰'}`, note];
  if (h.kind === 'now') return [`撐到 ${h.big}　${at}`, note];
  if (h.kind === 'class') return [`${h.when}　${at ? `前往 ${at}` : ''}`, note];
  if (h.kind === 'opening') return [`${h.when} 開搶`, at];
  if (h.kind === 'review') return [`${h.when}　看考卷去`, at];
  if (h.kind === 'term') return [`${h.when} ${h.name}`, h.progressLabel];
  if (h.kind === 'free') return [`${h.when}　${h.name}`, ''];
  if (h.id === 'setup:term') return [h.when || h.label, ''];
  return [`${h.when}　${at || h.progressLabel || h.label}`, ''];
}

const NAME = {
  'mob-cpp': '程式蟲', 'mob-intro': '磁片怪', 'mob-digital': '晶片怪', 'mob-calculus': 'π 怪', 'mob-physics': '磁鐵怪', 'mob-flask': '燒瓶怪', 'mob-case': '公事包怪', 'mob-drop': '墨水精',
  chest: '限時寶箱', prize: '成績寶箱', gate: '還沒開的門', letter: '飛來的信', slime: '月曆史萊姆',
};

// "第 2／3 節" while in class, "連續 3 節" before it, '' when it can't be told.
function periodsOf(h, env) {
  const st = env.ctx.status || {};
  const b = [st.current, st.nextToday, st.next].find((x) => x && x.course && h.id === `class:${x.dateKey}:${x.course.id}`);
  const keys = b ? [...String(b.periods || '')] : [];
  if (!keys.length) return '';
  if (h.kind !== 'now') return keys.length > 1 ? `連續 ${keys.length} 節` : '只有 1 節';
  const table = (env.ctx.courses && env.ctx.courses.periods) || {};
  const min = T.parts(env.now).minutes;
  const n = keys.filter((k) => table[k] && T.toMinutes(table[k][0]) <= min).length;
  return `第 ${Math.max(1, n)}／${keys.length} 節`;
}

const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s);

// What stands in the countdown's place when there is nothing to count by the second. → [big, unit, label]
function still(h) {
  const verb = { exam: '後開戰', term: '後開學', deadline: '後截止', event: '後出發', review: '後開獎', opening: '後開搶' }[h.kind] || '後到';
  if (h.unit) return [h.big, h.unit, verb];
  if (isTime(h.big)) return [h.big, '', h.day === '今天' ? h.label : h.day];
  return [h.big, '', h.kind === 'exam' ? (/全天/.test(h.when) ? '全天考試' : '就要開戰') : h.kind === 'free' ? '和平的一天' : h.label];
}

// What finishing it is worth: an exam pays when it is over, the rest when it is ticked off.
const gainOf = (i) => (i.kind === 'exam' ? (i.tentative || /暫定/.test(i.type || '') ? 0 : EXAM_XP) : i.canDone ? xpFor(i.id) : 0);

// List item → { tag, title, when, color, done: id to tick off, gain }
function quest(i) {
  const late = i.overdue;
  const rest = i.id === 'date:break';
  const when = late ? '過期' : i.until ? i.until : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天` : `${i.tentative ? '可能' : ''}${i.days === 1 ? '明天' : '今天'}${i.time ? ` ${i.time}` : ''}`;
  return {
    tag: rest ? '補給' : i.id === 'date:term' ? '新章' : i.id === 'setup:term' ? '新章' : TAG[i.kind] || '任務',
    title: rest ? '寒假回血' : i.title, when,
    color: rest ? C.green : late || i.color === 'red' ? C.red : i.days <= 1 && !i.tentative ? C.orange : C.yellow,
    url: i.url, tab: i.tab, done: i.canDone ? i.id : null, gain: gainOf(i),
  };
}

// ---------------------------------------------------------------- the three parts

const BAR = { bg: '#46338F', fg: C.white, onBg: C.yellow, onFg: '#22123F', r: 4 };
const RAMP = {
  enemy: [['#FF9DB0', '#FF3B5C', '#A81238'], ['#FFD0A0', '#FF8A3B', '#B24A12']],
  time: [['#FFF3A8', '#FFC93E', '#B9780F']],
  low: [['#FF9DB0', '#FF3B5C', '#A81238']],
  mid: [['#FFF3A8', '#FFC93E', '#B9780F']],
  good: [['#C8FFD2', '#46D977', '#1C8A4A']],
};

function header(ui, f, env, w, corner, plate) {
  const { c } = ui;
  const h = f.hero;
  const rest = h.kind === 'term' || h.kind === 'free';
  const draw = (q) => {
    ui.space(q, 2);
    const a = ui.row(q, { h: 21 });
    if (h.kind === 'exam') { label(ui, a, 'BOSS', C.yellow, true); ui.space(a, 9); } else {
      ui.text(a, HEAD[h.kind] || '任務', 13, c(rest ? C.green : C.yellow), { weight: 'heavy' });
      ui.space(a, 8);
    }
    ui.text(a, fitted(h.kind === 'exam' || h.kind === 'opening' ? h.title : rest ? h.label : h.name, INNER - 105 - (plate ? 20 : 0), 15, 0.62), 15, c(C.white), { weight: 'bold', scale: 0.6 });
    ui.space(a, 8);
    ui.fill(a);
    const gain = gainOf(h);
    if (plate) plateText(ui, a, plate);
    else if (gain) label(ui, a, `+${gain}`, C.green);
    // HP: how much time is left (or, on holiday, how rested you are)
    const v = hp(h);
    const ramp = rest ? (v < 0.25 ? RAMP.low : v < 0.6 ? RAMP.mid : RAMP.good) : h.kind === 'exam' ? RAMP.enemy : RAMP.time;
    const b = ui.row(q, { h: 12 });
    label(ui, b, 'HP', C.text);
    ui.space(b, 6);
    gauge(ui, b, v, 21, ramp);
    ui.fill(b);
    label(ui, b, pct(v), C.text);
    ui.fill(q);
    ui.tap(q, { url: h.url || env.link(h.tab) }, h.title);
  };
  frame(ui, w, corner, [{ h: 38, bg: FILL, draw }]);
}

// The monster's name, and for a class how many periods it takes. → [name, periods]
function plateOf(h, s, env) {
  if (!s.who || s.type === 'boss') return null;
  return [s.open ? '門開了' : NAME[s.who], s.type === 'mob' ? periodsOf(h, env) : ''];
}
function plateText(ui, parent, [name, n]) {
  ui.text(parent, name, 11.5, ui.c(C.yellow), { weight: 'bold', scale: 0.7 });
  if (!n) return;
  ui.space(parent, 6);
  ui.text(parent, n, 11.5, ui.c(C.text), { weight: 'semibold', scale: 0.7 });
}

// The latest treasures and the chest of the next exam, where nothing big stands in the picture.
const SLOT = { w: 43, h: 50, gap: 4 };
const farOff = (h, env) => !!h.target && h.target - env.now >= 10 * 3600000; // "13:20:00" needs the room of the fourth
function slotsOf(h, s, env) {
  if (s.who && s.type !== 'mob') return [];
  const { courses } = env.ctx;
  return shelf(env.ctx.game, (courses && courses.courses) || [], { n: farOff(h, env) ? 3 : 4, max: 4.05 });
}
function drawSlots(ui, env, parent, list) {
  const { c } = ui;
  const line = ui.row(parent, { gap: SLOT.gap });
  for (const x of list) {
    const chest = x.kind === 'chest';
    const q = ui.col(line, { w: SLOT.w, h: SLOT.h, r: 4, bg: c(FILL, 0.84), border: c(chest ? C.yellow : '#6E5BB0'), bw: chest ? 2 : 1.5 });
    ui.space(q, 3);
    ui.centered(q, (r) => loot.picture(ui, r, x.item, PX));
    ui.fill(q);
    ui.centered(q, (r) => ui.text(r, chest ? x.when : x.exam, 9.5, c(chest ? C.yellow : C.text), { weight: 'semibold', scale: 0.7 }));
    ui.space(q, 3);
    ui.tap(q, { url: env.link('tools') }, chest ? `寶箱：${x.name}` : x.name);
  }
}

// Between the windows (144 pt on the user's phone): countdown, thought and hero left, monster right.
function picture(ui, f, env, w, s, haveBg, slots) {
  const { c, sc } = ui;
  const h = f.hero;
  const line = ui.row(w, { align: 'bottom' });
  const go = { url: h.url || env.link(h.tab) };
  const hard = { color: c(h.kind === 'exam' || h.color === 'red' ? '#D81B3C' : '#4A2FB5'), radius: 0.01, x: 2, y: 2 };
  const soft = { color: c(INK), radius: 2, x: 0, y: 1 };

  // Beside the slots the words get just the room they need.
  const left = ui.col(line, slots.length ? { w: farOff(h, env) ? 139 : 121 } : {});
  const a = ui.col(left, {});
  ui.tap(a, go, h.title);
  ui.space(a, 5);
  const t = ui.row(a, { h: 31, align: 'bottom' });
  ui.space(t, 5);
  const [big, unit, note] = still(h);
  if (h.target) ui.timer(t, h.target, env.now, 26, c(C.white), { design: 'Monospaced', weight: 'heavy', shadow: hard, h: 31 });
  else {
    ui.text(t, big, 27, c(C.white), { weight: 'heavy', design: CJK.test(big) ? '' : 'Monospaced', shadow: hard, scale: 0.6 });
    if (unit) { ui.space(t, 5); ui.text(t, unit, 17, c(C.white), { weight: 'heavy', shadow: hard }); }
  }
  ui.fill(t);
  const u = ui.row(a, { h: 17 });
  ui.space(u, 6);
  ui.text(u, h.target ? (h.kind === 'exam' && h.verb === '後開始' ? '後開戰' : h.verb) : note, 12, c(C.text), { weight: 'bold', shadow: soft, scale: 0.7 });
  ui.fill(u);
  const said = justDone(env);
  const b = ui.col(left, {});
  bubble(ui, b, said || saying(h, env));
  if (said) ui.tap(b, { id: 'undo' }, '復原', env.link('agenda'));
  else ui.tap(b, go, h.title);
  ui.fill(left); // the student is part of the picture below the bubble
  if (!haveBg) {
    const me = ui.row(left, { h: 65 });
    ui.space(me, 4);
    mini(ui, me, 'hero');
    ui.fill(me);
  }
  if (!s.who && !slots.length) return;

  const m = ui.col(line, {});
  const plate = plateOf(h, s, env);
  if (slots.length) {
    ui.space(m, 6);
    const r = ui.row(m);
    ui.fill(r);
    drawSlots(ui, env, r, slots);
  } else if (plate) {
    ui.space(m, 6);
    const r = ui.row(m, { h: 20 });
    ui.fill(r);
    plateText(ui, ui.row(r, { h: 20, pad: [0, 7, 0, 7], r: 4, bg: c(FILL, 0.78) }), plate);
  }
  ui.fill(m);
  if (!s.who) return;
  const r = ui.row(m);
  ui.tap(r, go, h.title);
  ui.fill(r);
  const img = env.art[`rpg-${s.who}.png`];
  if (img) r.addImage(img).imageSize = new sc.Size(...SIZE[s.type]);
  else mini(ui, r, 'slime');
  // Centres the smaller ones where a boss would stand.
  if (s.type !== 'boss') ui.space(r, s.type === 'mob' ? 32 : 12);
}

// The student's own line: level, experience to the next one, days in a row with something done.
function status(ui, env, q) {
  const g = env.ctx.game;
  const [lv, xp, days] = [`Lv.${g.level}`, `${g.have}/${g.need}`, String(g.streak)];
  const flame = loot.maps.flame[0].length;
  const right = g.streak ? flame + 2 + lettersWidth(days) + 1 : flame; // in art pixels, before the words
  const word = g.streak ? '天' : '打勾點火';
  const free = Math.floor((INNER - right * PX - 3 - 11 * word.length - 8) / PX) - lettersWidth(lv) - lettersWidth(xp) - 7;
  const n = Math.max(6, Math.min(14, Math.floor((free - 3) / 5)));
  const a = ui.row(q, { h: 15 });
  const width = lettersWidth(lv) + 3 + gaugeWidth(n) + 3 + lettersWidth(xp) + 1;
  const cv = canvas(ui, width, 6);
  let x = letters(ui, cv, lv, 0, 0, C.yellow) + 3;
  paintGauge(ui, cv, x, g.need ? g.have / g.need : 0, n, RAMP.good);
  x += gaugeWidth(n) + 3;
  letters(ui, cv, xp, x, 0, C.text);
  a.addImage(cv.done()).imageSize = new ui.sc.Size(width * PX, 6 * PX);
  ui.space(a, 8);
  ui.fill(a);
  const fire = canvas(ui, right, 7);
  loot.paint(ui, fire, 'flame', 0, 0, PX, g.alive ? null : ui.c('#6E5BB0'));
  if (g.streak) letters(ui, fire, days, flame + 2, 1, g.alive ? C.white : C.dim);
  a.addImage(fire.done()).imageSize = new ui.sc.Size(right * PX, 7 * PX);
  ui.space(a, 3);
  ui.text(a, word, 11, ui.c(g.alive ? C.white : C.dim), { weight: 'bold', scale: 0.8 });
  ui.tap(q, { url: env.link('tools') }, '打王記分');
}

function checkbox(ui, parent) {
  const cv = canvas(ui, 6, 6);
  pixels(ui, cv, [[0, 0, 6], [0, 5, 6], [0, 1, 1, 4], [5, 1, 1, 4]], ui.c(C.white));
  parent.addImage(cv.done()).imageSize = new ui.sc.Size(6 * PX, 6 * PX);
}

const ROW = 16.8; // a line of Chinese at 12 pt
function orders(ui, f, env, q) {
  const { c } = ui;
  const h = f.hero;
  const a = ui.row(q, { h: 20.4 });
  const cv = canvas(ui, 5, 7);
  pixels(ui, cv, [[0, 0, 1], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 3], [0, 5, 2], [0, 6, 1]], c(C.yellow));
  const cur = a.addImage(cv.done());
  cur.imageSize = new ui.sc.Size(10, 14);
  ui.space(a, 6);
  const [main, aside] = order(h);
  ui.text(a, fitted(main, INNER - 16 - (aside ? Math.min(110, estimate(aside, 11)) + 6 : 0), 14.5, 0.64), 14.5, c(C.white), { weight: 'bold', scale: 0.62 });
  if (aside) { ui.space(a, 6); ui.text(a, fitted(aside, 110, 11, 0.72), 11, c(h.placeNote === '教室有改' ? C.orange : C.dim), { weight: 'semibold', scale: 0.7 }); }
  ui.fill(a);
  ui.tap(a, { url: h.url || env.link(h.tab) }, h.title);

  const rows = f.items.map(quest);
  const last = [];
  const wx = f.weather;
  if (wx) last.push({ tag: wx.need ? '裝備' : '天候', title: wx.need ? `雨傘　${wx.rain || ''}` : `${wx.text}　${wx.umbrella}`, when: wx.range, color: wx.need ? C.orange : C.cyan, tab: 'weather' });
  const lines = [...rows.slice(0, 3 - last.length), ...last];
  const more = (l) => { if (lines.length < 3) lines.splice(lines.length - last.length, 0, l); };
  if (!rows.length) more({ tag: '任務', title: '目前沒有任務', when: '', color: C.yellow, tab: 'agenda' });
  if (f.notice) more({ tag: '告示', title: String(f.notice.short).split(/ [-–—] /)[0], when: f.noticeCount > 1 ? `${f.noticeCount} 則` : '', color: C.yellow, url: f.notice.url });
  const term = env.ctx.term;
  if (term) more({ tag: '旅程', title: term.text || '這學期', when: `${term.week}／${term.total} 週`, color: C.cyan, tab: 'class' });
  for (const l of lines.slice(0, 3)) {
    const r = ui.row(q, { h: ROW });
    const s = ui.row(r, { w: 30, h: ROW });
    if (l.done) {
      checkbox(ui, s);
      ui.tap(s, { id: `done:${l.done}` }, `完成：${l.title}`, env.link('agenda'));
    } else ui.text(s, l.tag, 11, c(C.dim), { weight: 'bold' });
    ui.fill(s);
    const b = ui.row(r, { h: ROW });
    ui.text(b, fitted(l.title, INNER - 38 - (l.gain ? 34 : 0) - estimate(l.when, 12, 'bold'), 12, 0.78, 'semibold'), 12, c(C.text), { weight: 'semibold', scale: 0.74 });
    ui.space(b, 6);
    ui.fill(b);
    if (l.gain) { label(ui, b, `+${l.gain}`, C.green); if (l.when) ui.space(b, 7); }
    if (l.when) ui.text(b, l.when, 12, c(l.color), { weight: 'bold' });
    ui.tap(b, { url: l.url || env.link(l.tab || 'agenda') }, l.title);
  }
  ui.fill(q);
}

function skin(ui) {
  const { c } = ui;
  return { bg: c('#150C2B'), card: c('#21143F'), text: c(C.white), sec: c('#C9BEEE'), ter: c('#9384C6'), accent: c(C.yellow), bar: BAR, border: c('#EDE8FF'), bw: 2, r: 6 };
}

function render(ui, f, env) {
  const { c } = ui;
  const s = stage(f.hero, env.day);
  const w = new ui.sc.ListWidget();
  w.setPadding(12, 12, 12, 12);
  const bg = env.art[`rpg-bg-${s.bg}.png`];
  if (bg) w.backgroundImage = bg;
  else w.backgroundGradient = ui.gradient([[0, c('#1C1140')], [0.55, c('#3B2468')], [0.56, c('#241647')], [1, c('#140B2C')]]);
  const corner = corners(ui);
  // Until its picture is here, a bigger monster stands in and needs the room of the treasures.
  const slots = s.who && !env.art[`rpg-${s.who}.png`] ? [] : slotsOf(f.hero, s, env);
  header(ui, f, env, w, corner, slots.length ? plateOf(f.hero, s, env) : null);
  picture(ui, f, env, w, s, !!bg, slots);
  frame(ui, w, corner, [{ h: 15, bg: BAND, draw: (q) => status(ui, env, q) }, { h: 71, bg: FILL, draw: (q) => orders(ui, f, env, q) }]);
  ui.space(w, 7);
  env.bar(w, BAR);
  return w;
}

module.exports = { art: (f, env) => files(stage(f.hero, env.day)), skin, render, stage, files, hp, periodsOf, gainOf, slotsOf, CAST, SIZE };
}, {"../draw":"src/widget/draw.js","../../lib/time":"src/lib/time.js","../game":"src/widget/game.js","../pages/tools-model":"src/widget/pages/tools-model.js","./rpg-loot":"src/widget/styles/rpg-loot.js","./rpg-mini.json":"src/widget/styles/rpg-mini.json"}],

"src/widget/styles/shorten.js": [function (module, exports, require) {
'use strict';
// Small shared helpers for the drawn styles (邏輯波形、星球軌道): names that fit next to a pulse or a
// planet, "5 天" / "明天 12:00", and which colour variant comes up this time. Pure.

const { estimate } = require('../draw');

const CJK_RE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
const CJK = '[\\u2E80-\\u9FFF\\uF900-\\uFAFF]';
const CJK_GAP = new RegExp(`(${CJK}) (?=${CJK})`, 'g');
const em = (s, weight) => estimate(s, 1, weight);

// Whole titles that have a well-known shorter form.
const SAME = [[/^考試\s*[:：]\s*/, ''], [/新學期課表還沒設定/, '設定新課表'], [/期[中末]考閱卷/, '閱卷'], [/聯準會利率決議/, '利率決議'], [/^美國 (?=[A-Z])/, ''], [/車票開賣/, '開賣']];

/**
 * A shorter way to say the same thing, at most `max` characters wide (1 = one Chinese character).
 * Drops asides, uses the courses' short names, closes gaps, then keeps only the first words. What
 * still doesn't fit is returned as is, for the drawing code to shrink or cut.
 */
function brief(title, max, courses, weight = 'semibold') {
  const fits = (s) => s !== '' && em(s, weight) <= max;
  let s = String(title == null ? '' : title).replace(/\s+/g, ' ').trim();
  if (!s || fits(s)) return s;
  s = s.replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim() || s; // "（英文）"
  if (fits(s)) return s;
  for (const c of courses || []) {
    const name = String(c.name || '').replace(/[（(][^（）()]*[）)]\s*$/, '');
    if (name && c.short) s = s.split(name).join(c.short);
  }
  if (fits(s)) return s;
  for (const [re, to] of SAME) {
    s = s.replace(re, to);
    if (fits(s)) return s;
  }
  s = s.replace(CJK_GAP, '$1'); // "微積分 閱卷" → "微積分閱卷"
  if (fits(s)) return s;
  if (/期[中末]考$/.test(s)) return s.replace(/ ?(期[中末])考$/, '$1'); // "普物期中考" → "普物期中"
  // First words that still make sense alone: "學測報名 11/10 截止" → "學測報名", not "English Table" → "English".
  const words = String(title).replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim().split(' ');
  for (let n = words.length - 1; n > 0; n--) {
    const head = words.slice(0, n).join(' ');
    const latin = /[A-Za-z]$/.test(head) && /^[A-Za-z]/.test(words[n]);
    if (fits(head) && em(head) >= 2.9 && !latin && !/\d$/.test(head)) return head;
  }
  return s;
}

// Short name of a list item; an exam keeps saying which exam it is.
function itemName(i, max, courses) {
  const title = i.id === 'setup:term' ? '設定新課表' : i.title;
  const base = i.kind === 'exam' && !/考|測驗|exam|quiz/i.test(i.short) && /期[中末]考/.test(title) ? title : i.id === 'setup:term' ? title : i.short || title;
  return brief(base, max, courses);
}

// "今天 14:00" / "明天" / "5 天" / "約 5 天" / "可能明天"
function whenShort(i) {
  if (i.until) return i.until;
  if (i.days >= 2) return `${i.tentative ? '約 ' : ''}${i.days} 天`;
  return `${i.tentative ? '可能' : ''}${i.days === 1 ? '明天' : '今天'}${i.time ? ` ${i.time}` : ''}`;
}

// Which of `n` looks a style wears this time: env.day counts how often it has come back.
const variantOf = (env, n) => Math.abs(env.day || 0) % n;

module.exports = { brief, itemName, whenShort, variantOf, em, CJK_RE };
}, {"../draw":"src/widget/draw.js"}],

"src/widget/styles/ticket.js": [function (module, exports, require) {
'use strict';
// 高鐵車票: the ride from the calendar as a paper ticket whose stub counts down, the line 南港–左營 with the
// user's stops lit up below it, then what comes next. Without a ride (preview) the hero is printed on
// the ticket. The ticket and the line are drawn; every word that matters is native text on top.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName, whenShort, CJK_RE } = require('./shorten');

const STATIONS = ['南港', '台北', '板橋', '桃園', '新竹', '苗栗', '台中', '彰化', '雲林', '嘉義', '台南', '左營'];

const LOOKS = [
  { bg: ['#1A2F50', '#0B1424'], paper: '#FBF6EC', weave: '#F2E7D1', ink: '#1D1B18', soft: '#6A6055', head: '#C9480A', chip: '#EADFCB', stub: '#F2690F', lamp: '#FF8A3A', hot: '#FFB27A' }, // 橘
];

// Always the orange one the user picked.
const lookOf = () => LOOKS[0];

// ---------------------------------------------------------------- what is printed

/**
 * { head, date, big, unit, route: [from, to], arrive, line, chips, seed, stub }
 * stub: { top, target | word, foot, icon }. Anything unknown is simply not on the ticket.
 */
function printed(f, ctx) {
  const tk = ctx.ticket;
  if (tk) {
    return {
      head: tk.train || '高鐵', date: T.mdw(tk.key), big: tk.time, unit: '', route: [tk.from, tk.to].filter(Boolean), arrive: tk.arriveAt ? `${T.hm(tk.arriveAt)} 到` : '', line: '',
      chips: [tk.car && `${tk.car} 車`, tk.seat].filter(Boolean), seed: `${tk.train || ''}${tk.key}${tk.time}`,
      stub: tk.gone ? { top: '', word: '已開車', foot: '', icon: 'tram.fill' } : { top: '還有', target: tk.departAt, foot: '後開車' },
    };
  }
  const h = f.hero;
  // "還有 9 天", "寒假過了 13%" → the number large, like the hours on a stub.
  const m = /^(\D+?)\s*(\d+%?)\s*(\D*)$/.exec(h.progressLabel || '');
  return {
    head: h.label, date: h.target ? T.mdw(T.dateKey(h.target)) : h.when && h.when !== h.big && /\//.test(h.when) ? h.when : f.date, big: h.big, unit: h.unit, route: [], arrive: '', line: h.title,
    chips: h.place ? [h.place] : [], seed: `${h.id || h.title}`,
    stub: h.target ? { top: '還有', target: h.target, foot: h.verb } : m ? { top: m[1].trim(), word: m[2], foot: m[3].trim() } : { top: '', word: h.day || f.weekday, foot: '', icon: h.icon },
  };
}

// The hero as one of the things below the ticket, when it isn't the ride itself.
function heroThing(h, courses) {
  const clock = /^\d{1,2}:\d{2}$/.test(h.big);
  const when = h.kind === 'now' || h.verb === '後結束' ? `到 ${h.big}` : clock ? `${h.day && h.day !== '今天' ? `${h.day} ` : ''}${h.big}` : h.unit ? `${h.big} ${h.unit}` : h.big;
  return { name: brief(h.title, 7, courses), when, url: h.url, tab: h.tab, title: h.title, hot: h.color === 'red', target: h.target, verb: h.verb };
}

/** Up to three things after the ride: [{ name, when, url, tab, title, hot, target? }] */
function nextThings(f, ctx) {
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const tk = ctx.ticket;
  const h = f.hero;
  const mine = h.kind === 'ride' && (!tk || h.id === tk.id);
  const things = f.items.filter((i) => !tk || i.id !== tk.id).map((i) => ({
    name: itemName(i, 7, courses), when: i.overdue ? '已過期' : whenShort(i), url: i.url, tab: i.tab, title: i.title, hot: i.overdue || i.color === 'red',
  }));
  if (tk && !mine && h.kind !== 'free') things.splice(h.kind === 'term' ? 3 : 0, 0, heroThing(h, courses)); // the first day of term can wait
  return things.slice(0, 3);
}

// ---------------------------------------------------------------- drawing

const PIC = { w: 328, h: 194 }; // the ticket and a little room for its shadow
const TICKET = { x: 4, y: 1, w: 320, h: 186, perf: 210, r: 14, notch: 9.5 };
const PAD = 18;
const CHIP = { h: 26, size: 14, bottom: 17 };
const LINE = { w: 320, h: 42, x0: 15, step: 290 / 11, y: 21 };
const K = 0.5523;

// One part of the ticket. Corners clockwise from the top left: positive = rounded, negative = punched out.
function piece(x, y, w, h, [tl, tr, br, bl]) {
  const out = [];
  const corner = (cx, cy, r, ax, ay, bx, by) => {
    const q = Math.abs(r);
    const [x1, y1, x2, y2] = [cx + ax * q, cy + ay * q, cx + bx * q, cy + by * q];
    const k = q * (1 - K);
    out.push([out.length ? 'L' : 'M', x1, y1]);
    if (r > 0) out.push(['C', cx + ax * k, cy + ay * k, cx + bx * k, cy + by * k, x2, y2]);
    else out.push(['C', x1 + bx * q * K, y1 + by * q * K, x2 + ax * q * K, y2 + ay * q * K, x2, y2]);
  };
  corner(x, y, tl, 0, 1, 1, 0);
  corner(x + w, y, tr, -1, 0, 0, 1);
  corner(x + w, y + h, br, 0, -1, -1, 0);
  corner(x, y + h, bl, 1, 0, 0, -1);
  return [...out, ['Z']];
}

const chipWidth = (s) => Math.min(150, Math.ceil(estimate(s, CHIP.size, 'bold')) + 18);

// Only decoration: the bars mean nothing.
function barcode(cv, ui, x, y, w, h, seed) {
  const p = new ui.sc.Path();
  const end = Math.round((x + w) * cv.S);
  let at = Math.round(x * cv.S);
  let n = [...seed].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7);
  while (at < end) {
    n = (n * 137 + 41) % 9973;
    const bar = Math.min([3, 3, 6, 9][n % 4], end - at);
    p.addRect(new ui.sc.Rect(at, Math.round(y * cv.S), bar, Math.round(h * cv.S)));
    at += bar + [3, 4, 7][Math.floor(n / 7) % 3];
  }
  cv.g.addPath(p);
  cv.g.setFillColor(ui.c('#1D1B18'));
  cv.g.fillPath();
}

function ticketPicture(ui, k, t) {
  const { c } = ui;
  const { x, y, w, h, perf, r, notch } = TICKET;
  const cv = createCanvas(ui, PIC.w, PIC.h, { scale: 3 });
  for (let i = 0; i < 9; i++) { const g = 3.6 - i * 0.9; cv.round(x - g, y + 7 - g, w + 2 * g, h + 2 * g, r + g, c('#000000', 0.05)); }
  cv.fill(piece(x, y, perf, h, [r, -notch, -notch, r]), c(k.paper));
  cv.fill(piece(x + perf, y, w - perf, h, [-notch, r, r, -notch]), c(k.stub));
  // The fine waves of security paper, all in one path per part.
  const waves = (x0, x1) => {
    const out = [];
    for (let j = 0; j < 17; j++) {
      const at = (px) => y + 13 + j * 10 + 4.2 * Math.sin(px / 13 + j * 0.62) + 2.2 * Math.sin(px / 5.6 - j * 0.9);
      for (let px = x0; px <= x1 + 0.1; px += (x1 - x0) / Math.round((x1 - x0) / 4)) out.push([px === x0 ? 'M' : 'L', px, at(px)]);
    }
    return out;
  };
  cv.line(waves(x + 5, x + perf - 11), c(k.weave), 0.8);
  cv.line(waves(x + perf + 11, x + w - 5), c('#FFFFFF', 0.13), 0.8);
  // Where it tears.
  const holes = new ui.sc.Path();
  const n = 23;
  for (let i = 0; i <= n; i++) { const q = 1.15; const cy = y + 16 + (i * (h - 32)) / n; holes.addEllipse(new ui.sc.Rect((x + perf - q) * cv.S, (cy - q) * cv.S, 2 * q * cv.S, 2 * q * cv.S)); }
  cv.g.addPath(holes);
  cv.g.setFillColor(c(k.bg[1], 0.62));
  cv.g.fillPath();
  const chips = t.chips.reduce((a, s) => a + chipWidth(s) + 8, 0);
  const left = x + PAD + chips + (chips ? 5 : 0);
  if (x + perf - PAD - left > 24) barcode(cv, ui, left, y + h - CHIP.bottom - CHIP.h, x + perf - PAD - left, CHIP.h, t.seed);
  return cv.done();
}

const stationX = (i) => LINE.x0 + i * LINE.step;

// A small white train, its nose at the left; `dir` 1 turns it round.
function train(cv, c, mid, y, dir, stripe) {
  const L = 31;
  const at = (x) => (dir < 0 ? mid - L / 2 + x : mid + L / 2 - x);
  const shape = (cmds, color) => cv.fill(cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? y + n : at(n)))]), color);
  const bar = (a, b, t, h, color) => shape([['M', a, t], ['L', b, t], ['L', b, t + h], ['L', a, t + h], ['Z']], color);
  shape([['M', 0.3, 8.1], ['C', 1, 5.6, 5.4, 0.7, 12, 0.5], ['L', L, 0.5], ['L', L, 9], ['L', 2.2, 9], ['C', 0.8, 9, 0.1, 8.8, 0.3, 8.1], ['Z']], c('#FFFFFF'));
  shape([['M', 6.4, 4.4], ['C', 7.9, 3, 9.2, 2.3, 10.9, 2.1], ['L', 10.9, 4.4], ['Z']], c('#1B2430'));
  for (let i = 0; i < 4; i++) bar(13.4 + i * 4.3, 16.2 + i * 4.3, 2.3, 2.1, c('#1B2430'));
  bar(3.4, L, 6.3, 1.2, c(stripe));
}

/** The whole line with the user's stops. tk may be null: then nothing is lit. */
function linePicture(ui, k, tk) {
  const { c } = ui;
  const cv = createCanvas(ui, LINE.w, LINE.h, { scale: 3 });
  const [a, b] = tk ? [STATIONS.indexOf(tk.from), STATIONS.indexOf(tk.to)] : [-1, -1];
  const y = LINE.y;
  cv.round(stationX(0), y - 1.5, stationX(11) - stationX(0), 3, 1.5, c('#FFFFFF', 0.22));
  if (a >= 0 && b >= 0) {
    const [p, q] = [stationX(Math.min(a, b)), stationX(Math.max(a, b))];
    cv.round(p, y - 5, q - p, 10, 1, c(k.lamp, 0.2));
    cv.round(p, y - 2.5, q - p, 5, 1, c(k.lamp));
  }
  STATIONS.forEach((name, i) => {
    const x = stationX(i);
    const on = i === a || i === b;
    const between = a >= 0 && b >= 0 && i > Math.min(a, b) && i < Math.max(a, b);
    if (on) {
      cv.circle(x, y, 10, c(k.lamp, 0.22));
      cv.circle(x, y, 6.4, c(k.lamp));
      cv.circle(x, y, 3.5, c('#FFFFFF'));
    } else {
      cv.circle(x, y, 3.3, c(between ? '#FFFFFF' : '#A9B4C2'));
      cv.circle(x, y, 1.9, c(between ? k.lamp : k.bg[1]));
    }
    const size = on ? 12 : 10.5;
    cv.text(name, x, 37 - size * 0.68, { size, color: c('#FFFFFF', on ? 1 : 0.62), weight: on ? 'bold' : 'medium', align: 'center', w: 34 });
  });
  // The train waits above the platform. Which way it goes is only known with two stops, or at the end of the line.
  const dir = a >= 0 && b >= 0 ? Math.sign(b - a) : a === 11 ? -1 : a === 0 ? 1 : 0;
  if (dir) train(cv, c, Math.max(16, Math.min(LINE.w - 16, stationX(a) + (tk.gone ? dir * LINE.step * 1.4 : 0))), tk.gone ? y - 13.5 : y - 17.5, dir, k.lamp);
  return cv.done();
}

// ---------------------------------------------------------------- widget

const barLook = (k) => ({ bg: ['#FFFFFF', 0.13], fg: '#FFFFFF', onBg: k.stub, onFg: '#FFFFFF', r: 9 });

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  return { gradient: ui.gradient([[0, c(k.bg[0])], [1, c(k.bg[1])]]), card: c('#FFFFFF', 0.1), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.56), accent: c(k.hot), r: 14, bar: barLook(k) };
}

function drawMain(ui, parent, k, t) {
  const { c } = ui;
  const ink = c(k.ink);
  const main = ui.col(parent, { w: TICKET.perf, h: TICKET.h, pad: [8, PAD, CHIP.bottom, 8] });
  const top = ui.row(main, { h: 27, gap: 9 });
  ui.text(top, t.head, 19, c(k.head), { weight: 'bold', design: 'Rounded', scale: 0.6 });
  ui.text(top, t.date, 14, c(k.soft), { weight: 'semibold', scale: 0.7 });
  ui.fill(top);
  const twoLines = estimate(t.line, 20, 'heavy') > 176;
  const plain = !t.route.length && !t.line; // no station known: the time gets the room
  if (plain) ui.fill(main);
  const size = plain ? 62 : (twoLines ? 44 : 57) - (CJK_RE.test(t.big) ? 8 : 0);
  const big = ui.row(main, { h: Math.ceil(size * 1.2), align: 'bottom', gap: 4 });
  ui.text(big, t.big, size, ink, { weight: 'heavy', design: 'Rounded', scale: 0.5 });
  if (t.unit) ui.text(ui.col(big, { pad: [0, 0, 9, 0] }), t.unit, 22, ink, { weight: 'heavy' });
  ui.fill(big);
  if (t.route.length) {
    const stops = ui.row(main, { h: 31, gap: 6 });
    t.route.forEach((name, i) => {
      if (i) ui.text(stops, '→', 21, c(k.head), { weight: 'heavy' });
      ui.text(stops, name, 23, ink, { weight: 'heavy' });
    });
    if (t.arrive) ui.text(stops, t.arrive, 13, c(k.soft), { weight: 'semibold', scale: 0.7 });
    ui.fill(stops);
  } else if (t.line) {
    const name = ui.row(main);
    ui.text(name, t.line, twoLines ? 16 : 20, ink, { weight: 'heavy', lines: twoLines ? 2 : 1, scale: 0.6 });
    ui.fill(name);
  }
  ui.fill(main);
  const foot = ui.row(main, { h: CHIP.h, gap: 8 });
  for (const s of t.chips) {
    const chip = ui.row(foot, { w: chipWidth(s), h: CHIP.h, r: 7, bg: c(k.chip), pad: [0, 7, 0, 7] });
    ui.fill(chip);
    ui.text(chip, s, CHIP.size, ink, { weight: 'bold', scale: 0.6 });
    ui.fill(chip);
  }
  ui.fill(foot); // the barcode is part of the picture
}

function drawStub(ui, parent, t, now) {
  const white = ui.c('#FFFFFF');
  const wide = TICKET.w - TICKET.perf;
  const stub = ui.col(parent, { w: wide, h: TICKET.h, gap: 3 });
  const say = (str, size, o) => ui.centered(stub, (r) => ui.text(r, str, size, white, { weight: 'bold', scale: 0.5, ...o }));
  const { top, target, word, foot, icon } = t.stub;
  ui.fill(stub);
  if (icon) { ui.centered(stub, (r) => ui.icon(r, icon, 30, white)); ui.space(stub, 4); }
  if (top) say(top, 15.5);
  if (target) {
    // As large as the digits still to come allow.
    const size = Math.min(33, Math.floor((188 / ui.timerWidth(target, now, 100)) * 100) / 2);
    ui.centered(stub, (r) => ui.timer(r, target, now, size, white, { weight: 'heavy', design: 'Rounded' }));
  } else say(word, /^\d/.test(word) ? 42 : 23, { weight: 'heavy', design: 'Rounded' });
  if (foot) say(foot, 15.5);
  ui.fill(stub);
}

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const k = lookOf(env);
  const h = f.hero;
  const tk = ctx.ticket;
  const t = printed(f, ctx);
  const white = (a = 1) => c('#FFFFFF', a);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(k.bg[1]);
  w.backgroundGradient = ui.gradient([[0, c(k.bg[0])], [1, c(k.bg[1])]]);
  w.setPadding(14, 0, 12, 0);

  const mid = ui.row(w);
  ui.fill(mid);
  const ticket = ui.row(mid, { w: PIC.w, h: PIC.h, pad: [TICKET.y, TICKET.x, PIC.h - TICKET.h - TICKET.y, TICKET.x], image: ticketPicture(ui, k, t), align: 'top' });
  ui.tap(ticket, { url: tk ? env.link('agenda') : h.url || env.link(h.tab) }, tk ? '高鐵車票' : h.title);
  drawMain(ui, ticket, k, t);
  drawStub(ui, ticket, t, env.now);
  ui.fill(mid);

  const line = ui.row(w);
  ui.fill(line);
  const rail = line.addImage(linePicture(ui, k, tk));
  rail.imageSize = new ui.sc.Size(LINE.w, LINE.h);
  ui.fill(line);
  ui.fill(w);

  // What comes next, two in a line; the weather takes the last place.
  const things = nextThings(f, ctx);
  const live = tk && tk.gone && things[0] && things[0].target ? things.shift() : null; // the next thing takes over the countdown
  const cells = things.slice(0, live ? 1 : 3);
  const wx = f.weather;
  if (wx) cells.push({ icon: wx.icon, name: wx.day === '明天' ? '明天' : '', when: wx.need ? `${wx.range} 要帶傘` : wx.range, tab: 'weather', title: '天氣', hot: wx.need });
  if (cells.length < (live ? 2 : 4) && f.noticeCount) cells.push({ name: '新公告', when: `${f.noticeCount} 則`, url: f.notice && f.notice.url, tab: 'agenda', title: '公告' });
  const put = (parent, q, full) => {
    const s = ui.row(parent, { gap: 5, h: 18 });
    ui.tap(s, { url: q.url || env.link(q.tab) }, q.title);
    if (q.icon) ui.icon(s, q.icon, 14, c(/^(sun|moon)|cloud\.sun|cloud\.moon/.test(q.icon) ? '#FFD98A' : '#BFD6EC'));
    // The day is never cut; a long name is.
    const room = (full ? 200 : 158 - (q.icon ? 19 : 0)) - estimate(q.when, 12.5, 'semibold');
    if (q.name) ui.text(s, clip(q.name, room, 12.5, 'medium'), 12.5, white(0.84), { weight: 'medium', scale: 0.75 });
    ui.text(s, q.when, 12.5, c(q.hot ? k.hot : '#FFFFFF'), { weight: 'semibold', scale: 0.75 });
    ui.fill(s);
    if (full && q.target) {
      ui.timer(s, q.target, env.now, 13, c(k.hot), { weight: 'semibold', design: 'Monospaced' });
      ui.text(s, q.verb, 12.5, white(0.84), { weight: 'medium' });
    }
  };
  const lines = [...(live ? [[live]] : [])];
  for (let i = 0; i < cells.length; i += 2) lines.push(cells.slice(i, i + 2));
  lines.forEach((list, i) => {
    if (i) ui.space(w, 3);
    const r = ui.row(w, { gap: 10, pad: [0, 19, 0, 19] });
    for (const q of list) put(r, q, q === live);
    if (list.length === 1 && !live) { const s = ui.row(r, { h: 18 }); ui.fill(s); } // keeps the left half in place
  });
  if (lines.length) ui.fill(w);
  env.bar(ui.row(w, { pad: [0, 16, 0, 16] }), barLook(k));
  return w;
}

module.exports = { art: () => [], skin, render, printed, nextThings, STATIONS, LOOKS };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/styles/wave-signals.js": [function (module, exports, require) {
'use strict';
// 邏輯波形, the data half: one day as digital signals, like a logic analyser would record it.
// Everything is in minutes after that day's midnight. Pure, so every kind of day can be tested.

const T = require('../../lib/time');
const W = require('../weather');
const K = require('../stocks');
const { describe, baseName } = require('../focus');

const HOUR = 60;
const FROM = 6 * HOUR;
const TO = 22 * HOUR;
const EVENING = 18 * HOUR;
const MAX_ROWS = 6; // with CLK
const MIN_ROWS = 5;
const POINTS = new Set(['opening', 'deadline', 'date', 'todo', 'macro', 'market']); // things with a moment, not a length

const minutesOn = (key, date) => Math.round((date - T.at(key)) / 60000);
const doneId = (e) => `cal:${e.title}|${e.startKey}`;
const holds = (e, key) => e.startKey <= key && e.lastKey >= key;

// [{ a, b }] sorted and with overlaps joined.
function union(list) {
  const out = [];
  for (const p of [...list].sort((x, y) => x.a - y.a)) {
    const last = out[out.length - 1];
    if (last && p.a <= last.b) last.b = Math.max(last.b, p.b);
    else out.push({ a: p.a, b: p.b });
  }
  return out;
}

// Sunrise and sunset without a forecast (sunrise equation, good to a couple of minutes), so the
// diagram is never empty. Kaohsiung unless told otherwise.
function sunTimes(key, lat = 22.62, lng = 120.27) {
  const rad = Math.PI / 180;
  const n = T.diffDays('2000-01-01', key) + 0.0008 - lng / 360;
  const m = (357.5291 + 0.98560028 * n) % 360;
  const c = 1.9148 * Math.sin(m * rad) + 0.02 * Math.sin(2 * m * rad) + 0.0003 * Math.sin(3 * m * rad);
  const l = (m + c + 180 + 102.9372) % 360;
  const noon = n + 0.0053 * Math.sin(m * rad) - 0.0069 * Math.sin(2 * l * rad); // days since J2000 (12:00 UTC)
  const dec = Math.asin(Math.sin(l * rad) * Math.sin(23.4397 * rad));
  const cos = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  const half = Math.acos(Math.min(1, Math.max(-1, cos))) / rad / 360;
  const min = (d) => Math.round(((d + 0.5 + 8 / 24) - T.diffDays('2000-01-01', key)) * 24 * HOUR);
  return { a: min(noon - half), b: min(noon + half) };
}

function sunOn(ctx, key) {
  const d = ctx.weather.wx && ctx.weather.wx.days.find((x) => x.key === key);
  if (d && d.sunrise && d.sunset && d.sunset > d.sunrise) return { a: minutesOn(key, d.sunrise), b: minutesOn(key, d.sunset) };
  const loc = (ctx.weather.place || (ctx.cfg && ctx.cfg.location)) || {};
  const lat = Number(loc.lat == null ? loc.latitude : loc.lat);
  const lng = Number(loc.lng == null ? loc.longitude : loc.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) < 60 ? sunTimes(key, lat, lng) : sunTimes(key);
}

// Last day of a closure from ctx.market.events.
const closureEnd = (e) => e.endKey || e.key;

/**
 * null when the Taiwan stock market trades that day, else { why, id: of the list item saying so }:
 * weekends, holidays, announced closures and — once today's quotes should be moving — a day the
 * exchange itself skipped (typhoon).
 */
function marketClosed(ctx, key, info) {
  const wd = T.weekdayOf(key);
  if (wd === 0 || wd === 6) return { why: '週末休市', id: null };
  const list = (ctx.market && Array.isArray(ctx.market.events) && ctx.market.events) || [];
  const hit = list.find((e) => e && e.kind === 'holiday' && e.key <= key && closureEnd(e) >= key);
  if (hit) return { why: String(hit.title || '').replace(/^台股/, '') || '休市', id: `market:${hit.key}:${hit.title}` };
  if (info.holiday) return { why: '休市', id: null };
  const s = ctx.stocks || {};
  const asked = s.fetchedAt && T.parts(s.fetchedAt);
  const skipped = key === ctx.today && s.ok && s.status && !s.status.todayTraded && asked && asked.dateKey === key && asked.minutes > 9 * HOUR + 10;
  return skipped ? { why: '今天休市', id: null } : null;
}

// "開盤", or how the index did once there are quotes from that day: "+1.28%". No ▲▼ as elsewhere, as
// triangles mark edges in this picture.
function marketLabel(ctx, key) {
  const s = ctx.stocks || {};
  const pct = key === ctx.today && !s.stale && s.status && s.status.todayTraded && s.index ? s.index.changePct : null;
  return Number.isFinite(pct) ? K.formatPct(pct).replace('▲', '+').replace('▼', '−') : '開盤';
}

// ---------------------------------------------------------------- one function per signal

function examPulses(ctx, key) {
  return ctx.countdown.items.filter((e) => e.kind === 'exam' && !e.uncertain && holds(e, key) && !ctx.done[doneId(e)]).map((e) => {
    const d = describe(e, ctx.courses);
    const name = d.course ? d.course.short || baseName(d.course.name) : d.name;
    return { a: minutesOn(key, e.start), b: minutesOn(key, e.end), label: e.allDay ? `${name}（全天）` : name, allDay: e.allDay, id: doneId(e), course: d.course ? d.course.id : null };
  });
}

function classPulses(blocks, exams, key) {
  const same = (b, e) => !e.allDay && e.a < b.endMin && e.b > b.startMin && (e.course === b.course.id || (Math.abs(e.a - b.startMin) <= 15 && !e.course));
  return blocks.filter((b) => !exams.some((e) => same(b, e))) // the exam takes the class's place
    .map((b) => ({ a: b.startMin, b: b.endMin, label: b.course.short || baseName(b.course.name), course: b.course.id, id: `class:${key}:${b.course.id}` }));
}

function eventPulses(ctx, key, list, session) {
  const out = list.filter((e) => !['exam', 'deadline'].includes(e.kind) && !e.uncertain && !ctx.done[doneId(e)]).map((e) => ({
    a: minutesOn(key, e.start), b: Math.max(minutesOn(key, e.end), minutesOn(key, e.start)), label: e.display, allDay: e.allDay || (e.start <= T.at(key) && e.end >= T.at(T.addDays(key, 1))), id: doneId(e),
  }));
  if (session && session.dateKey === key && !ctx.done[`act:${session.id}`]) {
    const a = T.toMinutes(session.start);
    const b = /^\d{1,2}:\d{2}$/.test(String(session.end || '')) ? T.toMinutes(session.end) : a + 50;
    out.push({ a, b: b > a ? b : a + 50, label: session.name, id: `act:${session.id}` });
  }
  return out;
}

// Booking openings, deadlines, timed to-dos, big market dates: a moment each.
function pointPulses(ctx, key) {
  const h = ctx.focus.hero;
  const out = ctx.focus.items.filter((i) => POINTS.has(i.kind) && i.time && i.key === key && !i.overdue)
    .map((i) => ({ a: T.toMinutes(i.time), label: i.short || i.title, id: i.id, weak: i.kind === 'macro' || i.kind === 'market' }));
  if (POINTS.has(h.kind) && h.target && T.dateKey(h.target) === key) out.push({ a: minutesOn(key, h.target), label: h.kind === 'opening' ? `${h.name} 預約` : h.name, id: h.id, hero: true });
  return out.map((p) => ({ ...p, b: p.a, point: true }));
}

function rainOn(ctx, key) {
  const hours = ctx.weather.wx ? ctx.weather.wx.hours.filter((h) => h.key === key) : [];
  if (!hours.length) return null;
  const max = (list) => Math.max(...list.map((h) => h.pop || 0));
  const pulses = union(hours.filter(W.isWet).map((h) => ({ a: h.hour * HOUR, b: (h.hour + 1) * HOUR }))).map((p) => {
    const pop = max(hours.filter((h) => h.hour * HOUR >= p.a && h.hour * HOUR < p.b));
    return { ...p, label: pop > 0 ? `${pop}%` : '有雨' };
  });
  const day = hours.filter((h) => h.hour >= FROM / HOUR && h.hour < TO / HOUR);
  return { pulses, dry: max(day.length ? day : hours) };
}

function uvOn(ctx, key) {
  const hours = ctx.weather.wx ? ctx.weather.wx.hours.filter((h) => h.key === key && h.uv != null) : [];
  const strong = hours.filter((h) => Math.round(h.uv) >= 6);
  if (!strong.length) return null;
  const top = Math.max(...strong.map((h) => Math.round(h.uv)));
  return union(strong.map((h) => ({ a: h.hour * HOUR, b: (h.hour + 1) * HOUR }))).map((p) => ({ ...p, label: `最高 ${top}` }));
}

// Free stretches of an hour or more between 08:00 and 22:00: the NOR of everything planned.
function freeOn(busy, from) {
  const out = [];
  let at = Math.max(8 * HOUR, from);
  for (const p of [...union(busy.map((b) => ({ a: b.a, b: Math.max(b.b, b.a + 1) }))), { a: TO, b: TO }]) {
    if (Math.min(p.a, TO) - at >= HOUR) out.push({ a: at, b: Math.min(p.a, TO) });
    at = Math.max(at, p.b);
  }
  if (!out.length) return [];
  const long = out.reduce((x, y) => (y.b - y.a > x.b - x.a ? y : x));
  const hours = Math.floor((long.b - long.a) / HOUR);
  return out.map((p) => ({ ...p, goesOn: p.b === TO, label: p !== long ? '' : !busy.length && from <= 8 * HOUR ? '整天有空' : `${hours} 小時` }));
}

// ---------------------------------------------------------------- the diagram

// Overlapping pulses can't share a line: what clashes goes to a second one.
function lanes(pulses) {
  const first = [];
  const second = [];
  let end = -Infinity; // things that began yesterday start before 0
  for (const p of [...pulses].sort((x, y) => x.a - y.a || (y.b - y.a) - (x.b - x.a))) {
    if (p.a >= end) { first.push(p); end = Math.max(p.b, p.a); } else second.push(p);
  }
  // More than two at once is rare: join them and say how many.
  const joined = [];
  for (const p of second) {
    const last = joined[joined.length - 1];
    if (last && p.a < last.b) Object.assign(last, { b: Math.max(last.b, p.b), more: (last.more || 0) + 1, hero: last.hero || p.hero });
    else joined.push({ ...p });
  }
  return [first, joined.map((p) => (p.more ? { ...p, label: `${p.label} ＋${p.more}` } : p))];
}

/** Which day to draw: today, or tomorrow in the evening and once nothing is left today. */
function pickDay(ctx, left) {
  const target = ctx.focus.hero.target;
  const key = target ? T.dateKey(target) : null;
  if (key === ctx.today) return ctx.today;
  if (ctx.p.minutes >= EVENING) return ctx.tomorrow;
  return key === ctx.tomorrow && !left ? ctx.tomorrow : ctx.today;
}

function rowsFor(ctx, key) {
  const today = key === ctx.today;
  const info = today ? ctx.todayInfo : ctx.tomorrowInfo;
  const now = today ? ctx.p.minutes : -1;
  const hero = ctx.focus.hero;
  const agenda = today ? ctx.agenda.today : ctx.agenda.tomorrow;
  const exams = examPulses(ctx, key);
  const classes = classPulses(today ? ctx.status.blocks : ctx.tomorrowBlocks, exams, key);
  const events = eventPulses(ctx, key, agenda, today ? ctx.activities.today : ctx.activities.tomorrow);
  const timed = events.filter((e) => !e.allDay);
  const allDay = events.filter((e) => e.allDay);
  const points = pointPulses(ctx, key);
  const rain = rainOn(ctx, key);
  const day = today ? ctx.weather.today : ctx.weather.tomorrow;
  const closed = marketClosed(ctx, key, info);
  const rows = [];
  const add = (id, name, tab, rank, pulses, o = {}) => rows.push({ id, name, tab, rank, pulses, note: null, aside: null, ...o });

  if (exams.length) add('exam', '考試', 'agenda', 100, exams);
  if (classes.length) add('class', '上課', 'class', 90, classes);
  // The new term has begun but its timetable isn't in the config: the signal exists, its value doesn't.
  if (info.afterTerm && !info.weekend && !info.holiday) add('class', '上課', 'class', 62, [{ a: 0, b: 24 * HOUR, label: '課表還沒設定', allDay: true, unknown: true }]);
  const [first, second] = lanes([...timed, ...points]);
  if (first.length) add('event', '行程', 'agenda', first.every((p) => p.weak) ? 48 : 80, first);
  if (second.some((p) => !p.point)) add('clash', '撞期', 'agenda', 78, second);
  else if (second.length) add('point', '提醒', 'agenda', second.every((p) => p.weak) ? 47 : 76, second);
  if (!classes.length && !exams.length && !info.classDay) {
    const why = info.holiday || (info.winterBreak ? `${ctx.breakName}第 ${T.diffDays(ctx.cfg.semester.winterBreakStart, key) + 1} 天` : info.weekend ? '週末' : info.beforeStart ? '還沒開學' : null);
    if (why) add('off', '放假', 'agenda', 60, [{ a: 0, b: 24 * HOUR, label: why, allDay: true }]);
  }
  if (allDay.length) add('allday', '全天', 'agenda', 58, [{ a: 0, b: 24 * HOUR, label: allDay.map((e) => e.label).join('、'), allDay: true, ids: allDay.map((e) => e.id) }]);
  if (!closed) add('stock', '台股', 'stocks', 45, [{ a: 9 * HOUR, b: 13 * HOUR + 30, label: marketLabel(ctx, key) }]);
  else if (!info.weekend) add('stock', '台股', 'stocks', 28, [], { note: closed.why, ids: [closed.id] });
  const sun = sunOn(ctx, key);
  add('sun', '太陽', 'weather', 50, [{ ...sun, label: day && day.max != null ? `日照 ${Math.round(day.max)}°` : '日照', ends: [T.minutesToHm(sun.a), T.minutesToHm(sun.b)] }]);
  const umbrella = today ? ctx.weather.umbrellaToday : ctx.weather.umbrellaTomorrow;
  if (rain && rain.pulses.length) add('rain', '下雨', 'weather', 70, rain.pulses, { aside: umbrella && umbrella.need ? '要帶傘' : null });
  else if (rain) add('rain', '下雨', 'weather', 30, [], { note: `降雨機率最高 ${rain.dry}%${umbrella && !umbrella.need ? '，不用帶傘' : ''}` });
  const busy = [...exams, ...classes, ...timed];
  if (!exams.some((e) => e.allDay)) { const free = freeOn(busy, Math.max(0, now)); if (free.length) add('free', '空檔', 'agenda', 25, free); }
  const uv = uvOn(ctx, key);
  if (uv) add('uv', 'UV', 'weather', 20, uv);

  // The hero's own pulse is drawn brighter.
  for (const r of rows) for (const p of r.pulses) if (hero.id && p.id === hero.id) p.hero = true;
  const c = hero.course && (hero.kind === 'class' || hero.kind === 'now') ? classes.find((p) => p.course === hero.course.id && hero.target && [p.a, p.b].includes(minutesOn(key, hero.target))) : null;
  if (c) c.hero = true;
  return rows;
}

const ORDER = ['exam', 'class', 'event', 'clash', 'point', 'off', 'allday', 'stock', 'sun', 'rain', 'free', 'uv'];
const PLANS = ['exam', 'class', 'event', 'clash', 'point'];

/**
 * → { key, tomorrow, from, to, cursor: { min, now, row }, edge, rows }
 * rows: [{ id, name, tab, pulses: [{ a, b, label, hero, point, allDay, unknown, ends }], note, aside }],
 * CLK not included; note: words on a line that stays low, aside: words next to the first pulse still
 * to come.
 * cursor: where the dashed line goes (now, or the hero's edge on tomorrow's diagram); edge: the hero's
 * moment on today's diagram, for the Δt between the two.
 */
function signals(ctx) {
  const hero = ctx.focus.hero;
  let rows = rowsFor(ctx, ctx.today);
  const left = rows.some((r) => [...PLANS, 'stock', 'rain'].includes(r.id) && r.pulses.some((p) => !p.unknown && Math.max(p.a, p.b) > ctx.p.minutes));
  const key = pickDay(ctx, left);
  const tomorrow = key === ctx.tomorrow;
  if (tomorrow) rows = rowsFor(ctx, key);

  const target = hero.target && T.dateKey(hero.target) === key ? minutesOn(key, hero.target) : null;
  // The axis runs 06–22 and stretches for anything important outside it.
  let from = FROM;
  let to = TO;
  const main = rows.filter((r) => PLANS.includes(r.id)).flatMap((r) => r.pulses).filter((p) => !p.allDay && !p.weak);
  for (const p of main) {
    if (p.a >= 0 && p.a < from) from = Math.floor(p.a / HOUR) * HOUR;
    if (p.b > to || (p.point && p.a >= to)) to = 24 * HOUR;
  }
  if (target != null && target < from) from = Math.max(0, Math.floor(target / HOUR) * HOUR);
  const rise = rows.find((r) => r.id === 'sun').pulses[0].a;
  if (rise < from - 10) from = Math.min(from, 5 * HOUR); // a summer sunrise still gets its edge
  if (target != null && target >= to) to = 24 * HOUR;
  if (!tomorrow) {
    from = Math.min(from, Math.floor(ctx.p.minutes / HOUR) * HOUR);
    if (ctx.p.minutes > to - 30) to = 24 * HOUR;
  }

  const clip = (p) => {
    const a = Math.max(from, Math.min(to, p.a));
    const b = Math.max(from, Math.min(to, p.b));
    return { ...p, a, b, openStart: p.a < from - 10, openEnd: p.b > to || (p.b === to && (!!p.goesOn || to === 24 * HOUR)) };
  };
  rows = rows.map((r) => ({ ...r, pulses: r.pulses.filter((p) => (p.point || p.a === p.b ? p.a >= from && p.a <= to : p.b > from && p.a < to)).map(clip) }))
    .filter((r) => r.pulses.length || r.note);
  // Keep the most telling rows, always in the same order.
  const byRank = [...rows].sort((x, y) => y.rank - x.rank);
  const must = byRank.filter((r) => r.rank > 28).slice(0, MAX_ROWS - 1);
  for (const r of byRank) if (must.length < MIN_ROWS - 1 && !must.includes(r)) must.push(r);
  rows = must.sort((x, y) => ORDER.indexOf(x.id) - ORDER.indexOf(y.id));

  let cursor;
  if (!tomorrow) cursor = { min: Math.max(from, Math.min(to, ctx.p.minutes)), now: true, row: null };
  else {
    const at = (r) => r.pulses.find((p) => !p.allDay && !p.openStart);
    const heroRow = target == null ? null : rows.find((r) => r.pulses.some((p) => p.hero)) || rows.find((r) => r.pulses.some((p) => p.a === target || p.b === target));
    const next = ['exam', 'class', 'event', 'stock', 'sun'].map((id) => rows.find((r) => r.id === id && at(r))).find(Boolean);
    cursor = target != null ? { min: Math.max(from, Math.min(to, target)), now: false, row: heroRow ? heroRow.id : null }
      : next ? { min: at(next).a, now: false, row: next.id } : { min: from, now: false, row: null };
  }
  const edge = !tomorrow && target != null && target > cursor.min && target <= to ? target : null;
  return { key, tomorrow, from, to, cursor, edge, rows };
}

// 1, 0 or X (unknown) at a minute, the way an analyser lists each signal's value at the cursor.
function valueAt(row, min) {
  const p = row.pulses.find((q) => (q.point ? Math.abs(q.a - min) < 1 : q.a <= min && min < q.b));
  return !p ? '0' : p.unknown ? 'X' : '1';
}

// Ids of the list items the diagram names, so the line below it can tell something else.
const drawnIds = (s) => new Set(s.rows.flatMap((r) => [...(r.ids || []), ...r.pulses.flatMap((p) => p.ids || [p.id])]).filter(Boolean));

module.exports = { signals, valueAt, drawnIds, lanes, union, sunTimes, freeOn, marketClosed, closureEnd, HOUR, FROM, TO, MAX_ROWS, MIN_ROWS };
}, {"../../lib/time":"src/lib/time.js","../weather":"src/widget/weather.js","../stocks":"src/widget/stocks.js","../focus":"src/widget/focus.js"}],

"src/widget/styles/wave.js": [function (module, exports, require) {
'use strict';
// 邏輯波形: the day as a timing diagram, the way a logic analyser shows signals. The traces are one
// drawing behind the widget; the big time, the live countdown and the buttons are native on top.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { signals, valueAt, drawnIds, HOUR } = require('./wave-signals');
const { brief, itemName, whenShort, variantOf, CJK_RE } = require('./shorten');

// Canvas size and where the diagram sits on it, in widget points.
const W = 352;
const H = 351;
const PLOT = { x0: 76, x1: 334, top: 110, bottom: 264, mark: 97, axis: 268 };
const LABEL = 10.5;
const SMALL = 9.5;
const TINY = 9;
const ARROW = 2.9; // half the width of the arrow on the awaited edge

// One look per visit, all the same instrument. Colours by signal; `exam` is only for exams and what
// is overdue. `accent` marks the open page and the like, so it must differ from the text colour;
// scan: strength of the CRT lines, fill: of the light inside a pulse (1 unless given).
const LOOKS = [
  { // 霓虹
    bg: ['#04090D', '#0A1720'], text: '#FFFFFF', sec: '#8FAAB9', grid: '#9FD8FF', clk: '#6E8EA3', accent: '#45C8FF', scan: 0,
    exam: '#FF3D71', class: '#45C8FF', event: '#B58CFF', clash: '#FF9F43', off: '#7DF0A8', allday: '#B58CFF', stock: '#FFC53D', sun: '#37E2D5', rain: '#5B97FF', free: '#7DF0A8', uv: '#FF9F43',
  },
  { // 綠磷光
    bg: ['#020A05', '#04150B'], text: '#E9FFF0', sec: '#6FBF8B', grid: '#3BFF8A', clk: '#2F9A57', accent: '#4BFF93', scan: 0.3,
    exam: '#D8FF5E', class: '#4BFF93', event: '#4BFF93', clash: '#D8FF5E', off: '#38D977', allday: '#38D977', stock: '#38D977', sun: '#38D977', rain: '#38D977', free: '#2FC468', uv: '#2FC468',
  },
  { // 青與洋紅
    bg: ['#0A0416', '#170A2C'], text: '#FFFFFF', sec: '#A99BD0', grid: '#FF4FD8', clk: '#8B7BC8', accent: '#28E0FF', scan: 0,
    exam: '#FF3DB8', class: '#28E0FF', event: '#B196FF', clash: '#FFD166', off: '#28E0FF', allday: '#B196FF', stock: '#FFD166', sun: '#FF8A5C', rain: '#6AA5FF', free: '#28E0FF', uv: '#FF8A5C',
  },
  { // 琥珀終端
    bg: ['#0D0702', '#1A0E04'], text: '#FFF4DC', sec: '#C79A5A', grid: '#FFB347', clk: '#B07A33', accent: '#FFB01F', scan: 0.3,
    exam: '#FF6A3D', class: '#FFB01F', event: '#FFB01F', clash: '#FF6A3D', off: '#E8962A', allday: '#E8962A', stock: '#E8962A', sun: '#E8962A', rain: '#E8962A', free: '#D08A2C', uv: '#D08A2C',
  },
  { // 藍圖
    bg: ['#072450', '#0A2F6A'], text: '#FFFFFF', sec: '#B4CFF4', grid: '#CFE3FF', clk: '#93B5E6', accent: '#8DEBFF', scan: 0, fill: 0.75,
    exam: '#FF9DAC', class: '#FFFFFF', event: '#FFE27A', clash: '#FFB36B', off: '#9FF0C8', allday: '#FFE27A', stock: '#FFE27A', sun: '#8DEBFF', rain: '#B9D0FF', free: '#9FF0C8', uv: '#FFC08A',
  },
];

const lookOf = (env) => LOOKS[variantOf(env, LOOKS.length)];
const endOf = (p, xOf) => Math.max(xOf(p.b), xOf(p.a) + 3); // a moment is a spike 3 points wide
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// Bright colours (yellow, mint, white) light a pulse less, so the name inside stays readable.
function lightOf(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  return Math.min(1, 0.42 / (0.2126 * r + 0.7152 * g + 0.0722 * b));
}

// ---------------------------------------------------------------- layout (pure)

/**
 * Where each pulse's name goes: inside it, else beside it over the low line (right first, then left),
 * else cut to fit. xOf: minutes → x. → [{ text, size, x, w, side } | null] in the order of `pulses`.
 */
function placeLabels(pulses, xOf, x0, x1, courses) {
  const PAD = 4;
  const IN = 2.6; // four characters have to fit a three-hour class
  const width = (s, size) => estimate(s, size, 'semibold');
  let taken = x0 - PAD; // right end of whatever is already written or drawn to the left
  return pulses.map((p, i) => {
    const [a, b] = [xOf(p.a), endOf(p, xOf)];
    const next = i + 1 < pulses.length ? xOf(pulses[i + 1].a) : x1 + PAD;
    const room = { in: b - a - IN * 2, right: next - b - PAD * 2, left: a - taken - PAD * 2 };
    taken = Math.max(taken, b);
    if (!p.label) return null;
    const names = [...new Set([p.label, brief(p.label, 8, courses), brief(p.label, 6, courses), brief(p.label, 4.2, courses)])];
    let pick = null;
    // A shorter name inside beats a long one outside.
    for (const s of names) if (!pick && width(s, SMALL) <= room.in) pick = [s, 'in'];
    for (const s of names) for (const side of ['right', 'left']) if (!pick && width(s, SMALL) <= room[side]) pick = [s, side];
    if (!pick) {
      const side = ['in', 'right', 'left'].sort((m, n) => room[n] - room[m])[0];
      if (room[side] < 15) return null;
      pick = [clip(names[names.length - 1], room[side], SMALL, 'semibold'), side];
    }
    const [text, side] = pick;
    const size = fitSize(text, room[side], LABEL, SMALL, 'semibold');
    const w = Math.min(room[side], width(text, size));
    const x = side === 'in' ? (a + b) / 2 - w / 2 : side === 'right' ? b + PAD : a - PAD - w;
    if (side === 'right') taken = x + w;
    return { text, size, x, w, side };
  });
}

/**
 * The diagram in points: { xOf, tall, hiOf(row), labels }, row 0 being CLK.
 * labels: [{ text, size, x, w, y (middle), align, row, past, soft, quiet, warn, plate }], x and w are
 * the box the words are expected to fill.
 */
function layout(s, courses) {
  const { x0, x1, top, bottom } = PLOT;
  const xOf = (min) => x0 + ((min - s.from) / (s.to - s.from)) * (x1 - x0);
  const n = s.rows.length + 1;
  const pitch = Math.min(33, (bottom - top) / n);
  const tall = Math.min(19, pitch * 0.63);
  const y0 = top + (bottom - top - pitch * n) / 2;
  const hiOf = (i) => y0 + pitch * i + (pitch - tall) / 2;
  const now = s.cursor.now ? s.cursor.min : -1;
  const goal = s.cursor.now ? s.edge : s.cursor.min;
  const labels = [];
  s.rows.forEach((r, k) => {
    const y = hiOf(k + 1) + tall / 2;
    const mine = [];
    const add = (l) => mine.push({ align: 'left', y, row: k + 1, ...l });
    const free = (x, w) => x >= x0 && x + w <= x1 + 1 && mine.every((l) => l.x + l.w + 3 < x || l.x > x + w + 3);
    placeLabels(r.pulses, xOf, x0, x1, courses).forEach((t, i) => {
      if (!t) return;
      const p = r.pulses[i];
      if (p.hero && t.side === 'in') t.x += p.a === goal ? ARROW / 2 : p.b === goal ? -ARROW / 2 : 0; // away from the arrow on the edge
      add({ ...t, align: t.side === 'in' ? 'center' : t.side === 'left' ? 'right' : 'left', past: p.b <= now, plate: !!p.unknown });
      if (!p.ends) return;
      // Sunrise and sunset at the two ends of the sun's pulse.
      const [a, b] = [xOf(p.a), xOf(p.b)];
      const w = estimate('00:00', TINY);
      if (!p.openStart && t.x - a > w + 11) add({ text: p.ends[0], size: TINY, x: a + 5, w, soft: true, past: p.a < now });
      if (!p.openEnd && b - t.x - t.w > w + 11) add({ text: p.ends[1], size: TINY, x: b - 5 - w, w, align: 'right', soft: true, past: p.b <= now });
    });
    if (r.note) add({ text: r.note, size: SMALL, x: x0 + 6, w: estimate(r.note, SMALL), soft: true, quiet: true });
    if (r.aside) {
      // "要帶傘" next to the first shower still to come, on whichever side is free.
      const p = r.pulses.find((q) => q.b > now) || r.pulses[0];
      const w = estimate(r.aside, SMALL, 'semibold');
      const clear = (x) => free(x, w) && r.pulses.every((q) => xOf(q.b) + 3 < x || xOf(q.a) > x + w + 3);
      const x = [xOf(p.a) - 5 - w, xOf(p.b) + 5].find(clear);
      if (x != null) add({ text: r.aside, size: SMALL, x, w, align: x < xOf(p.a) ? 'right' : 'left', warn: true, past: p.b <= now });
    }
    labels.push(...mine);
  });
  return { xOf, tall, hiOf, labels };
}

const GAP = 13; // at least this much between two facts

/**
 * The line of facts above the buttons: what comes next and isn't in the diagram already, then new
 * notices and the umbrella if there is room left. It all fits `room` points, whole words only.
 * o: { room, courses, rain: the diagram has a rain row, drawn: Set of item ids in it }
 * → [{ name, when, w, url, tab, title, warn }]
 */
function factLine(f, o) {
  const out = [];
  let used = 0;
  const add = (x) => {
    const w = estimate(x.name, LABEL) + (x.name && x.when ? 4 : 0) + estimate(x.when, LABEL, 'medium');
    const all = used + w + (out.length ? GAP : 0);
    if (all > o.room) return false;
    used = all;
    out.push({ ...x, w });
    return true;
  };
  // The umbrella goes last but books its room first; usually the 下雨 row already says it.
  const wx = f.weather && f.weather.umbrella && !o.rain ? { name: '', when: f.weather.umbrella, tab: 'weather', title: '天氣', warn: f.weather.need } : null;
  if (wx) used = estimate(wx.when, LABEL, 'medium') + GAP;
  // Next month's CPI or the holiday after next adds nothing: one fact per topic, bracketed part aside.
  const topic = (i) => i.title.replace(/\s*[（(][^（）()]*[）)]\s*/g, '');
  const news = f.items.filter((i) => !(o.drawn && o.drawn.has(i.id)));
  for (const item of news.filter((i, k) => news.findIndex((j) => topic(j) === topic(i)) === k).slice(0, 5)) {
    if (out.length === 3) break;
    const when = whenShort(item).replace(/^約 /, '約').replace(/(\d) 天$/, '$1天');
    [7, 5.5, 4.2].some((max) => {
      const name = itemName(item, max, o.courses);
      return estimate(name, 1) <= 8 && add({ name, when, url: item.url, tab: item.tab, title: item.title });
    });
  }
  if (out.length < 3 && f.noticeCount) add({ name: '新公告', when: `${f.noticeCount}則`, url: f.notice && f.notice.url, tab: 'agenda', title: '公告' });
  if (wx) out.push({ ...wx, w: estimate(wx.when, LABEL, 'medium') });
  return out;
}

// ---------------------------------------------------------------- drawing

const px = (cv, v) => Math.round(v * cv.S);

// Many rectangles in one colour, on whole pixels so thin lines stay even.
function rects(cv, ui, list, color) {
  if (!list.length) return;
  const p = new ui.sc.Path();
  for (const [x, y, w, h] of list) p.addRect(new ui.sc.Rect(px(cv, x), px(cv, y), Math.max(1, px(cv, w)), Math.max(1, px(cv, h))));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}

// A lit line: the halo is built from wide, faint strokes, more of them than draw.js's glow(), as
// these long straight traces show every step.
function neon(cv, ui, cmds, hex, width, strength) {
  for (const [w, a] of [[8.5, 0.035], [6.6, 0.05], [5, 0.07], [3.6, 0.1], [2.4, 0.16]]) cv.line(cmds, ui.c(hex, a * strength), width + w);
  cv.line(cmds, ui.c(hex), width);
}

// Text by its middle: Chinese sits lower in its line than digits do.
function mid(cv, str, x, y, o) {
  cv.text(str, x, y - o.size * (CJK_RE.test(str) ? 0.68 : 0.6), o);
}

function pulse(p, xOf, hi, lo) {
  const [a, b] = [xOf(p.a), endOf(p, xOf)];
  return [...(p.openStart ? [['M', a, hi]] : [['M', a, lo], ['L', a, hi]]), ['L', b, hi], ...(p.openEnd ? [] : [['L', b, lo]])];
}

function trace(row, xOf, hi, lo) {
  const start = row.pulses[0] && row.pulses[0].openStart ? hi : lo;
  const cmds = [['M', PLOT.x0, start]];
  let level = start;
  const go = (x, y) => { cmds.push(['L', x, level], ['L', x, y]); level = y; };
  for (const p of row.pulses) {
    if (!p.openStart) go(xOf(p.a), hi);
    if (!p.openEnd) go(endOf(p, xOf), lo);
  }
  cmds.push(['L', PLOT.x1, level]);
  return cmds;
}

function drawBackground(cv, ui, look) {
  const N = 26;
  for (let i = 0; i < N; i++) rects(cv, ui, [[0, (H / N) * i, W, H / N + 1]], ui.c(mix(look.bg[0], look.bg[1], i / (N - 1))));
  // The screen is a little brighter behind the traces.
  cv.g.setFillColor(ui.c(look.grid, 0.008));
  for (let i = 0; i < 14; i++) {
    const [rx, ry] = [200 - i * 11, 124 - i * 7];
    cv.g.fillEllipse(new ui.sc.Rect((204 - rx) * cv.S, (190 - ry) * cv.S, rx * 2 * cv.S, ry * 2 * cv.S));
  }
}

// "Unknown" the way timing diagrams show it: both levels at once, hatched in between.
function hatch(cv, ui, x0, x1, hi, lo, hex) {
  const { c } = ui;
  rects(cv, ui, [[x0, hi, x1 - x0, lo - hi]], c(hex, 0.08));
  const lines = [];
  const step = 7;
  const tall = lo - hi;
  for (let x = x0 - tall; x < x1; x += step) {
    const [a, b] = [Math.max(x, x0), Math.min(x + tall, x1)];
    lines.push(['M', a, lo - (a - x)], ['L', b, lo - (b - x)]);
  }
  cv.line(lines, c(hex, 0.34), 0.8);
  for (const y of [hi, lo]) neon(cv, ui, [['M', x0, y], ['L', x1, y]], hex, 1.3, 0.6);
}

function drawDiagram(cv, ui, look, s, h, hot, courses) {
  const { c } = ui;
  const { x0, x1, top, bottom, mark, axis } = PLOT;
  const { xOf, tall, hiOf, labels } = layout(s, courses);
  const cx = xOf(s.cursor.min);
  const colorOf = (id) => look[id] || look.event;

  // Graph paper: a faint line every hour, a clearer one every three.
  const hours = [];
  for (let m = Math.ceil(s.from / HOUR) * HOUR; m <= s.to; m += HOUR) hours.push(m);
  rects(cv, ui, hours.filter((m) => m % 180).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 4]), c(look.grid, 0.07));
  rects(cv, ui, hours.filter((m) => m % 180 === 0).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 6]), c(look.grid, 0.2));
  for (const m of hours.filter((v) => v % 180 === 0)) mid(cv, T.pad2(m / HOUR), xOf(m), axis + 5, { size: SMALL, color: c(look.sec), design: 'Monospaced', align: 'center', w: 24 });

  // CLK: one pulse an hour. It makes the hours easy to count.
  const clk = [['M', x0, hiOf(0) + tall]];
  for (let m = s.from; m < s.to; m += HOUR) clk.push(['L', xOf(m), hiOf(0) + tall], ['L', xOf(m), hiOf(0)], ['L', xOf(m + 30), hiOf(0)], ['L', xOf(m + 30), hiOf(0) + tall]);
  clk.push(['L', x1, hiOf(0) + tall]);
  neon(cv, ui, clk, look.clk, 1.1, 0.45);

  s.rows.forEach((r, k) => {
    const hi = hiOf(k + 1);
    const lo = hi + tall;
    const color = colorOf(r.id);
    if (r.pulses.some((p) => p.unknown)) { hatch(cv, ui, x0, x1, hi, lo, color); return; }
    for (const p of r.pulses) {
      // Light falling from the top of the pulse: layers that all start there and reach less and less far.
      const tint = p.hero ? hot : color;
      const alpha = (p.hero ? 0.085 : 0.055) * lightOf(tint) * (look.fill || 1);
      const layers = 8;
      for (let i = 1; i <= layers; i++) rects(cv, ui, [[xOf(p.a), hi, endOf(p, xOf) - xOf(p.a), (tall * i) / layers]], c(tint, alpha));
    }
    neon(cv, ui, trace(r, xOf, hi, lo), color, 1.5, 0.85);
  });

  // The pulse everything is waiting for, in the colour of the big time.
  const target = h.target && (s.edge != null || !s.cursor.now) ? (s.edge == null ? s.cursor.min : s.edge) : null;
  s.rows.forEach((r, k) => {
    for (const p of r.pulses.filter((q) => q.hero)) neon(cv, ui, pulse(p, xOf, hiOf(k + 1), hiOf(k + 1) + tall), hot, 1.9, 1.25);
  });

  // What is over today fades out.
  if (s.cursor.now && cx > x0 + 1) rects(cv, ui, [[x0 - 4, top - 3, cx - x0 + 4, bottom - top + 4]], c(mix(look.bg[0], look.bg[1], 0.5), 0.52));

  // The dashed cursors never run through a word. On tomorrow's diagram there is only one, on what it marks.
  const main = s.cursor.now ? look.text : target != null ? hot : colorOf(s.cursor.row);
  const dash = (x, color, alpha) => {
    const list = [];
    for (let y = mark + 9; y < bottom; y += 5) if (!labels.some((l) => x > l.x - 2.5 && x < l.x + l.w + 2.5 && y + 3 > l.y - 6.5 && y < l.y + 6.5)) list.push([x - 0.4, y, 0.8, 2.8]);
    rects(cv, ui, list, c(color, alpha));
  };
  const flag = (x, color) => cv.fill([['M', x - 4.6, mark], ['L', x + 4.6, mark], ['L', x, mark + 7], ['Z']], c(color));
  const ex = s.cursor.now && target != null ? xOf(target) : null;
  if (ex != null) dash(ex, hot, 0.75);
  dash(cx, main, 0.95);

  // Δt, measured the way a scope does it: from now to the edge everybody is waiting for.
  const my = mark + 3.4;
  const [a, b] = target == null ? [0, 0] : s.cursor.now ? [cx + 6.5, ex - 6.5] : [x0, cx - 6.5];
  if (b - a > 2) {
    const word = b - a > 24 ? estimate('Δt', TINY) + 5 : 0;
    const m = (a + b) / 2;
    for (const [p, q] of word ? [[a, m - word / 2], [m + word / 2, b]] : [[a, b]]) cv.line([['M', p, my], ['L', q, my]], c(hot, 0.8), 0.9);
    if (!s.cursor.now) cv.fill([['M', x0 + 4.5, my - 3], ['L', x0 - 0.5, my], ['L', x0 + 4.5, my + 3], ['Z']], c(hot, 0.9));
    if (word) mid(cv, 'Δt', m, my, { size: TINY, color: c(hot), weight: 'medium', align: 'center', w: 20 });
  }
  if (ex != null) flag(ex, hot);
  flag(cx, main);

  // An arrow on the edge itself, the way data sheets mark the one that counts.
  s.rows.forEach((r, k) => {
    const p = r.pulses.find((q) => q.hero && !q.point);
    if (!p || target == null) return;
    const y = hiOf(k + 1) + tall / 2;
    const way = p.b === target ? 1 : -1;
    const x = xOf(target);
    cv.fill([['M', x - ARROW, y - 2.4 * way], ['L', x + ARROW, y - 2.4 * way], ['L', x, y + 3 * way], ['Z']], c(look.text));
  });

  // Names, and what each signal reads at the cursor, like the value column of an analyser.
  mid(cv, `${s.tomorrow ? '明天' : '今天'} ${T.md(s.key)}`, 18, my, { size: SMALL, color: c(look.sec), w: 56 });
  const side = (name, i, color, v) => {
    const y = hiOf(i) + tall / 2;
    mid(cv, name, 18, y, { size: 11.5, color: c(color), weight: 'semibold', design: CJK_RE.test(name) ? '' : 'Monospaced', w: 40 });
    mid(cv, v, x0 - 9, y, { size: LABEL, color: v === '0' ? c(look.sec, 0.8) : c(look.text), weight: 'medium', design: 'Monospaced', align: 'right', w: 12 });
  };
  side('CLK', 0, look.clk, s.cursor.min % HOUR < 30 ? '1' : '0');
  s.rows.forEach((r, k) => side(r.name, k + 1, colorOf(r.id), valueAt(r, s.cursor.min)));

  for (const l of labels) {
    if (l.plate) rects(cv, ui, [[l.x - 5, l.y - 6.5, l.w + 10, 13]], c(mix(look.bg[0], look.bg[1], 0.5), 0.9));
    const color = l.quiet ? c(look.sec) : l.warn && !l.past ? c(look.stock) : c(look.text, l.past ? 0.64 : l.soft ? 0.85 : 1);
    const x = l.align === 'center' ? l.x + l.w / 2 : l.align === 'right' ? l.x + l.w : l.x;
    mid(cv, l.text, x, l.y, { size: l.size, color, weight: l.soft ? 'regular' : 'semibold', align: l.align, w: l.w + 14 }); // some slack: widths are estimates
  }
}

// CRT looks: scan lines over everything drawn.
function drawGlass(cv, ui, look) {
  if (!look.scan) return;
  const lines = [];
  for (let y = 0; y < H * cv.S; y += 8) lines.push(new ui.sc.Rect(0, y, W * cv.S + 1, 3));
  const p = new ui.sc.Path();
  p.addRects(lines);
  cv.g.addPath(p);
  cv.g.setFillColor(ui.c('#000000', look.scan));
  cv.g.fillPath();
}

// The little step in front of "下一個上升緣".
function edgeIcon(ui, color, falling) {
  const cv = createCanvas(ui, 13, 10, { scale: 3 });
  const [a, b] = falling ? [1.5, 8.5] : [8.5, 1.5];
  cv.line([['M', 0.5, a], ['L', 6.5, a], ['L', 6.5, b], ['L', 12.5, b]], color, 1.6);
  return cv.done();
}

// ---------------------------------------------------------------- widget

const falls = (h) => h.kind === 'now' || h.verb === '後結束';
// The line above the big time. null = no edge to wait for, so no little step in front of it either.
function edgeWord(h) {
  if (h.kind === 'free') return ['整天低電位', null];
  if (h.id === 'setup:term') return ['沒有訊號', null];
  if (h.big === '過期') return ['已經逾時', null];
  return falls(h) ? ['下一個下降緣', 'fall'] : ['下一個上升緣', 'rise'];
}
const HERO_ROW = { exam: 'exam', now: 'class', class: 'class', event: 'event', opening: 'event', deadline: 'event', date: 'event', todo: 'event', review: 'event', term: 'off', free: 'off' };
const heroColor = (look, h) => (h.color === 'red' ? look.exam : look[HERO_ROW[h.kind]] || look.class);

const barLook = (look) => ({ bg: [look.grid, 0.13], fg: look.text, onBg: look.accent, onFg: look.bg[0], r: 7 });

function skin(ui, env) {
  const look = lookOf(env);
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(look.bg[0])], [1, c(look.bg[1])]]), card: c(look.grid, 0.09), text: c(look.text), sec: c(look.sec), ter: c(look.sec, 0.75), accent: c(look.accent), r: 9, bar: barLook(look),
  };
}

function render(ui, f, env) {
  const { c } = ui;
  const look = lookOf(env);
  const s = signals(env.ctx);
  const h = f.hero;
  const hot = heroColor(look, h);
  const courses = env.ctx.courses.courses;
  const cv = createCanvas(ui, W, H, { opaque: true });
  drawBackground(cv, ui, look);
  drawDiagram(cv, ui, look, s, h, hot, courses);
  drawGlass(cv, ui, look);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(look.bg[0]);
  w.backgroundImage = cv.done();
  w.setPadding(15, 18, 12, 18);

  const line = ui.row(w, { gap: 5, h: 15 });
  const [word, step] = edgeWord(h);
  if (step) {
    const g = line.addImage(edgeIcon(ui, c(hot), step === 'fall'));
    g.imageSize = new ui.sc.Size(13, 10);
  }
  ui.text(line, word, LABEL, c(look.sec), { weight: 'medium' });
  ui.text(line, h.label, LABEL, c(hot), { weight: 'semibold' });
  ui.fill(line);
  const right = ui.row(line, { gap: 3 });
  ui.tap(right, { url: env.link('weather') }, '天氣');
  ui.text(right, f.date, LABEL, c(look.sec));
  if (f.temp) {
    ui.space(right, 2);
    ui.icon(right, f.tempIcon || 'cloud.fill', 11, c(look.sec));
    ui.text(right, f.temp, LABEL, c(look.sec), { design: 'Monospaced' });
  }

  const head = ui.row(w, { gap: 13, h: 60 });
  ui.tap(head, { url: h.url || env.link(h.tab) }, h.title);
  // A fixed box, or a long title next to it would squeeze the time.
  const wide = [...h.big].reduce((n, ch) => n + (CJK_RE.test(ch) ? 1 : 0.625), 0) * 45 + 2;
  const big = ui.row(head, { align: 'bottom', gap: 2, w: Math.ceil(wide + (h.unit ? 18 : 0)) });
  const glow = { color: c(hot, 0.85), radius: 11 };
  ui.text(big, h.big, 45, c(look.text), { weight: 'bold', design: 'Monospaced', scale: 0.5, shadow: glow });
  if (h.unit) {
    const u = ui.col(big, { pad: [0, 0, 7, 0] }); // sits on the digits' baseline
    ui.text(u, h.unit, 16, c(look.text), { weight: 'semibold' });
  }
  // The other column takes what is left; each line sits in a row so that long ones shrink to it.
  const side = ui.col(head, { gap: 2 });
  const say = (str, size, color, o) => { const r = ui.row(side); ui.text(r, str, size, color, o); ui.fill(r); };
  say(h.title, 15, c(look.text), { weight: 'bold', scale: 0.6 });
  // Without a place: the date, as the time and "明天" are already there.
  const where = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target ? T.mdw(T.dateKey(h.target)) : h.when;
  if (where) say(where, 11.5, c(hot), { scale: 0.65, weight: 'medium' });
  if (h.target) {
    const t = ui.row(side, { gap: 4 });
    ui.text(t, 'Δt', 11, c(look.sec));
    ui.timer(t, h.target, env.now, 12.5, c(look.text), { design: 'Monospaced', weight: 'medium' });
    ui.text(t, h.verb, 11, c(look.sec));
    ui.fill(t);
  } else if (h.kind === 'term') say(h.progressLabel, 11, c(look.sec)); // "寒假過了 13%"

  // Invisible rows over the traces: tapping one opens what it is about.
  ui.space(w, 20);
  const area = ui.col(w);
  for (const r of [{ tab: 'agenda', name: '時間' }, ...s.rows]) {
    const q = ui.col(area);
    ui.tap(q, { url: env.link(r.tab) }, r.name);
    const full = ui.row(q);
    ui.fill(full);
    ui.fill(q);
  }
  ui.space(w, 22);

  const next = ui.row(w, { h: 14, gap: 0 });
  const facts = factLine(f, { room: 329 - 36, courses, rain: s.rows.some((r) => r.id === 'rain'), drawn: drawnIds(s) });
  facts.forEach((q, k) => {
    if (k) ui.fill(next);
    const cell = ui.row(next, { gap: 4 });
    ui.tap(cell, { url: q.url || env.link(q.tab) }, q.title);
    if (q.name) ui.text(cell, q.name, LABEL, c(look.sec));
    ui.text(cell, q.when, LABEL, c(q.tab !== 'weather' ? look.text : q.warn ? look.stock : look.sun), { weight: 'medium' });
  });
  if (facts.length < 2) ui.fill(next); // one fact stays left, and no stack is ever empty
  ui.space(w, 9);
  env.bar(w, barLook(look));
  return w;
}

module.exports = { skin, render, layout, placeLabels, factLine, edgeWord, LOOKS, PLOT, GAP };
}, {"../../lib/time":"src/lib/time.js","../draw":"src/widget/draw.js","./wave-signals":"src/widget/styles/wave-signals.js","./shorten":"src/widget/styles/shorten.js"}],

"src/widget/sunset.js": [function (module, exports, require) {
'use strict';
// 夕陽預報: a score for tonight's sunset at 西子灣 from the cloud forecast. Clouds high up catch the
// colour, low ones over the sea hide the sun. A rule of thumb, to be tuned after a few weeks. Pure.

const T = require('../lib/time');

const NOTIFY_FROM = 70;
const LEAD_MIN = 40;
const CLEAR = 62; // a clean sky: the sun drops into the sea, but without a show

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const mean = (list) => { const l = list.filter((x) => x != null); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };

// hours: the forecast hours either side of the sunset. → { score, reason } or null without cloud data.
function judge(hours, aqi) {
  const total = mean(hours.map((h) => h.cloud));
  let low = mean(hours.map((h) => h.cloudLow));
  let up = mean(hours.map((h) => (h.cloudMid == null && h.cloudHigh == null ? null : Math.min(100, 0.7 * (h.cloudMid || 0) + 0.8 * (h.cloudHigh || 0)))));
  if (low == null && up == null) {
    if (total == null) return null;
    low = total * 0.45; // only the total is known: assume a mixture
    up = total * 0.6;
  }
  low = low || 0;
  up = up || 0;
  const wet = hours.some((h) => (h.pop != null && h.pop >= 50) || (h.precip != null && h.precip >= 0.5));
  const fog = hours.some((h) => h.code === 45 || h.code === 48);
  const canvas = up <= 90 ? 28 * (1 - ((up - 45) / 45) ** 2) : -(up - 90) * 2.5;
  const block = Math.max(0, low - 15) * 0.75;
  const haze = aqi == null ? 0 : aqi > 100 ? Math.min(15, (aqi - 100) * 0.2) : aqi <= 50 ? -4 : 0;
  const score = Math.round(clamp(CLEAR + canvas - block - haze - (wet ? 35 : 0) - (fog ? 40 : 0), 0, 100));
  const reason = wet ? '傍晚可能下雨' : fog ? '起霧' : block >= 14 ? '海面上有雲擋住' : up > 90 ? '雲太厚' : canvas >= 14 ? '高空有雲，雲量剛好' : haze >= 8 ? '空氣有點濁' : up < 8 ? '天空很乾淨，沒什麼雲' : '雲不多不少';
  return { score, reason };
}

const labelOf = (s) => (s >= 85 ? '很漂亮' : s >= NOTIFY_FROM ? '值得去看' : s >= 50 ? '普通' : s >= 30 ? '不太行' : '看不到');

/** → { score, at: Date, label, reason, days: [{ key, wd, score, at, label, reason }] } from the next sunset on, or null. */
function sunsetInfo(wx, air, now) {
  if (!wx) return null;
  const days = [];
  for (const d of wx.days) {
    if (!d.sunset || d.sunset.getTime() + 10 * 60000 <= now.getTime()) continue;
    const near = wx.hours.filter((h) => Math.abs(h.time - d.sunset) < 3600000);
    const aqi = air && air.hours ? mean(air.hours.filter((h) => Math.abs(h.time - d.sunset) < 3600000).map((h) => h.aqi)) : null;
    const j = near.length ? judge(near, aqi) : null;
    if (j) days.push({ key: d.key, wd: T.weekdayName(d.key), at: d.sunset, label: labelOf(j.score), ...j });
  }
  if (!days.length) return null;
  const first = days[0];
  return { score: first.score, at: first.at, key: first.key, label: first.label, reason: first.reason, days: days.slice(0, 5) };
}

// Forty minutes before a sunset worth going to; today's and tomorrow's.
function sunsetNotes(info, today) {
  return ((info && info.days) || []).filter((d) => d.score >= NOTIFY_FROM && T.diffDays(today, d.key) <= 1).map((d) => ({
    id: `sunset-${d.key}`, at: T.addMinutes(d.at, -LEAD_MIN), title: `${LEAD_MIN} 分鐘後日落，今天 ${d.score} 分`, body: `西子灣 ${T.hm(d.at)} 日落，${d.reason}`, tab: 'weather',
  }));
}

module.exports = { NOTIFY_FROM, LEAD_MIN, judge, labelOf, sunsetInfo, sunsetNotes };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/ticket.js": [function (module, exports, require) {
'use strict';
// 高鐵車票: one calendar line, "高鐵 0653 左營 14:55　7車12A", becomes a ticket on the widget. Pure.

const T = require('../lib/time');
const C = require('./countdown');

const STATIONS = ['南港', '台北', '板橋', '桃園', '新竹', '苗栗', '台中', '彰化', '雲林', '嘉義', '台南', '左營'];
const STATION_RE = new RegExp(STATIONS.join('|'), 'g');
const NOT_A_RIDE_RE = /開賣|搶票|訂票|買票|購票|取票|付款|退票|改票|開搶|預購/;
const SHOW_BEFORE_MS = 24 * 3600000;
const AFTER_MS = 10 * 60000; // stays this long after departure (the doors, the wrong platform…)

function parseRide(text) {
  const s = String(text || '').replace(/臺/g, '台').replace(/[：]/g, ':').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
  const times = [...s.matchAll(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/g)].map((m) => `${T.pad2(Number(m[1]))}:${m[2]}`);
  const seat = /(?:第)?\s*(\d{1,2})\s*(?:號)?\s*車(?:廂)?\s*[-－,，、]?\s*(\d{1,2})\s*(?:排|[-－])?\s*([A-Ea-e])(?![a-z])/.exec(s) || /車廂\s*[:]?\s*(\d{1,2})\s*[,，、\/]?\s*(?:座位|位子)?\s*[:]?\s*(\d{1,2})\s*(?:排|[-－])?\s*([A-Ea-e])(?![a-z])/.exec(s);
  const rest = s.replace(seat ? seat[0] : '\u0000', ' ').replace(/\d{1,2}:\d{2}/g, ' ').replace(/\d{1,4}[\/.]\d{1,2}(?:[\/.]\d{1,2})?/g, ' ');
  const train = /(?<![\dA-Za-z])(\d{3,4})(?!\d)\s*(?:車?次)?/.exec(rest);
  const stops = [...new Set(rest.match(STATION_RE) || [])];
  return { train: train ? train[1] : null, from: stops[0] || null, to: stops[1] || null, times, car: seat ? String(Number(seat[1])) : null, seat: seat ? `${Number(seat[2])}${seat[3].toUpperCase()}` : null };
}

// One calendar event (normalized) → ride, or null when it isn't one.
function rideOf(e) {
  const title = String(e.title || '').replace(/臺/g, '台');
  if (!/高鐵|\bTHSR\b/i.test(title) || NOT_A_RIDE_RE.test(title)) return null;
  const a = parseRide(title);
  const b = parseRide([e.location, e.notes].filter(Boolean).join(' '));
  const times = a.times.length ? a.times : e.allDay ? b.times : [];
  const x = { train: a.train || b.train, from: a.from || b.from, to: a.from ? a.to : b.to, car: a.car || b.car, seat: a.seat || b.seat };
  if (!x.train && !(x.from && (times.length || !e.allDay))) return null;
  const departAt = times[0] ? T.at(e.startKey, times[0]) : e.allDay ? null : e.start;
  if (!departAt) return null;
  let arriveAt = times[1] ? T.at(e.startKey, times[1]) : !e.allDay && !times[0] && e.end > e.start ? e.end : null;
  if (arriveAt && (arriveAt <= departAt || arriveAt - departAt > 3 * 3600000)) arriveAt = null;
  return { id: `cal:${e.title}|${e.startKey}`, ...x, key: e.startKey, departAt, arriveAt, time: T.hm(departAt) };
}

/** The next ride, with `active` while the widget should be the ticket; null without one. */
function ticketInfo(events, now, exams = []) {
  const rides = (Array.isArray(events) ? events : []).map((e) => e && C.normalizeEvent(e)).filter(Boolean).map(rideOf)
    .filter((r) => r && r.departAt.getTime() + AFTER_MS > now.getTime()).sort((a, b) => a.departAt - b.departAt);
  const r = rides[0];
  if (!r) return null;
  // An exam before the train matters more until it is over.
  const examFirst = exams.some((e) => e.kind === 'exam' && !e.uncertain && e.end > now && e.start < r.departAt);
  return { ...r, gone: r.departAt <= now, active: !examFirst && r.departAt - now <= SHOW_BEFORE_MS };
}

module.exports = { parseRide, rideOf, ticketInfo };
}, {"../lib/time":"src/lib/time.js","./countdown":"src/widget/countdown.js"}],

"src/widget/tools.js": [function (module, exports, require) {
'use strict';
// 讀書計時 and 今晚吃什麼, as the tools page and the app show them. Pure.

const T = require('../lib/time');

const STUDY_ID = 'nsysu-hud-study';
const LENGTHS = [25, 50];

// state.study = { startedAt, minutes }; state.studyLog = { 'YYYY-MM-DD': minutes }
function studyView(state, now) {
  const s = (state && state.study) || null;
  const log = (state && state.studyLog) || {};
  const today = T.dateKey(now);
  const start = s && T.parseTime(s.startedAt);
  const end = start && new Date(start.getTime() + s.minutes * 60000);
  const running = !!end && end > now;
  const week = Array.from({ length: 7 }, (_, i) => T.addDays(today, i - 6)).map((key) => ({ key, day: T.weekdayName(key), minutes: log[key] || 0 }));
  return {
    running, startedAt: running ? start : null, endsAt: running ? end : null, minutes: running ? s.minutes : null,
    progress: running ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0,
    today: log[today] || 0, week, lengths: LENGTHS,
  };
}

const foodsOf = (cfg, settings) => (settings && settings.foods && settings.foods.length ? settings.foods : ((cfg && cfg.foods && cfg.foods.list) || []));

// The pick stays until the next morning.
function foodView(state, foods, now) {
  const f = (state && state.food) || null;
  const pick = f && f.date === T.dateKey(now) && foods.includes(f.pick) ? f.pick : null;
  return { pick, count: pick ? f.n : 0, list: foods, meal: T.parts(now).minutes < 10 * 60 + 30 ? '早餐' : T.parts(now).minutes < 15 * 60 ? '中午' : '今晚' };
}

function pickFood(foods, before, now) {
  const rest = foods.filter((x) => x !== before);
  const from = rest.length ? rest : foods;
  if (!from.length) return null;
  // Good enough shuffling from the clock, and repeatable in tests.
  const x = Math.abs(Math.imul(Math.floor(now.getTime() / 1000) ^ 0x5bd1e995, 0x27d4eb2d)) >>> 3;
  return from[x % from.length];
}

module.exports = { STUDY_ID, LENGTHS, studyView, foodsOf, foodView, pickFood };
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/ui.js": [function (module, exports, require) {
'use strict';
// Building blocks for the large widget's styles and pages, on top of Scriptable's stacks.
//
// Things the phone does that are easy to forget:
//  - Text has no measuring API: give long text `scale` (minimumScaleFactor) and a flexible neighbour.
//  - A live timer takes all the width it is offered and starts at the left, so timer() boxes it.
//  - A tappable stack needs a background, or taps do nothing: tap() adds an invisible one.
//  - The widget is 352×351 pt on the user's phone but 338×354 or 364×382 on others, so rows use
//    spacers instead of fixed widths wherever they can.

const FONT = { ultraLight: 'ultraLight', thin: 'thin', light: 'light', regular: 'regular', medium: 'medium', semibold: 'semibold', bold: 'bold', heavy: 'heavy', black: 'black' };

// opts.actions === false: every tap opens the app instead (the user's switch if buttons don't react).
function createUi(sc, opts = {}) {
  const colors = new Map();
  const c = (hex, alpha = 1) => {
    const k = `${hex}|${alpha}`;
    if (!colors.has(k)) colors.set(k, new sc.Color(hex, alpha));
    return colors.get(k);
  };
  // design: '' | 'Rounded' | 'Monospaced'
  const font = (size, weight = 'regular', design = '') => {
    const w = FONT[weight] || 'regular';
    if (!design && w === 'regular') return sc.Font.systemFont(size);
    return sc.Font[`${w}${design}SystemFont`](size);
  };

  // o: { v, gap, pad: n | [t,l,b,r], bg, r, w, h, align: 'top'|'center'|'bottom', border, bw, gradient, image }
  function box(parent, o = {}) {
    const s = parent.addStack();
    if (o.v) s.layoutVertically();
    else {
      s.layoutHorizontally();
      if (o.align === 'bottom') s.bottomAlignContent();
      else if (o.align === 'top') s.topAlignContent();
      else s.centerAlignContent();
    }
    if (o.gap) s.spacing = o.gap;
    if (o.pad != null) s.setPadding(...(Array.isArray(o.pad) ? o.pad : [o.pad, o.pad, o.pad, o.pad]));
    if (o.bg) s.backgroundColor = o.bg;
    if (o.gradient) s.backgroundGradient = o.gradient;
    if (o.image) s.backgroundImage = o.image;
    if (o.r) s.cornerRadius = o.r;
    if (o.w || o.h) s.size = new sc.Size(o.w || 0, o.h || 0);
    if (o.border) {
      s.borderColor = o.border;
      s.borderWidth = o.bw || 1;
    }
    return s;
  }
  const row = (parent, o) => box(parent, o);
  const col = (parent, o) => box(parent, { ...o, v: true });
  const fill = (parent) => parent.addSpacer(null);
  const space = (parent, n) => parent.addSpacer(n);

  // o: { weight, design, lines, scale, shadow: { color, radius, x, y }, opacity }
  function style(t, size, color, o = {}) {
    t.font = o.font || font(size, o.weight, o.design);
    t.textColor = color;
    t.lineLimit = o.lines || 1;
    t.minimumScaleFactor = o.scale || 0.7;
    if (o.shadow) {
      t.shadowColor = o.shadow.color;
      t.shadowRadius = o.shadow.radius;
      t.shadowOffset = new sc.Point(o.shadow.x || 0, o.shadow.y || 0);
    }
    if (o.opacity != null) t.textOpacity = o.opacity;
    return t;
  }
  const text = (parent, str, size, color, o) => style(parent.addText(String(str == null ? '' : str)), size, color, o);

  function icon(parent, name, size, color) {
    let sym = sc.SFSymbol.named(name);
    if (!sym || !sym.image) sym = sc.SFSymbol.named('circle.fill');
    if (!sym || !sym.image) return null;
    sym.applyFont(sc.Font.systemFont(size));
    const img = parent.addImage(sym.image);
    img.imageSize = new sc.Size(size, size);
    img.tintColor = color;
    img.resizable = true;
    return img;
  }

  // Width a timer needs: "13:20:05" is 6 digits and 2 colons. A little slack, as digits differ in width.
  function timerWidth(date, now, size, design) {
    const s = Math.abs(date - now) / 1000;
    const digits = s >= 36000 ? 6 : s >= 3600 ? 5 : s >= 600 ? 4 : 3;
    const colons = s >= 3600 ? 2 : 1;
    return design === 'Monospaced' ? Math.ceil((digits + colons) * size * 0.62 + 2) : Math.ceil(digits * size * 0.64 + colons * size * 0.3 + 2);
  }
  // A countdown that ticks by itself. Falls back to nothing sensible only if addDate is missing.
  function timer(parent, date, now, size, color, o = {}) {
    const s = box(parent, { w: o.w || timerWidth(date, now, size, o.design), h: o.h || Math.ceil(size * 1.24) });
    const d = s.addDate(date);
    d.applyTimerStyle();
    style(d, size, color, { scale: 0.5, ...o });
    return s;
  }

  // A plain coloured shape. It gets a spacer so it is never an empty stack.
  function block(parent, w, h, bg, r = 0) {
    const s = row(parent, { w, h, r, bg });
    fill(s);
    return s;
  }

  // Linear progress with a known width. value 0–1.
  function meter(parent, value, o = {}) {
    const w = o.w || 300;
    const h = o.h || 5;
    const track = row(parent, { w, h, r: h / 2, bg: o.track || c('#FFFFFF', 0.2) });
    const v = Math.min(1, Math.max(0, value));
    if (v > 0) block(track, Math.max(h, Math.round(w * v)), h, o.color || c('#FFFFFF'), h / 2);
    fill(track);
    return track;
  }

  // Ring with content in the middle: draw(inner) fills a vertical, centred stack.
  function ring(parent, value, o = {}, draw = null) {
    const size = o.size || 64;
    const v = Math.min(1, Math.max(0, value));
    const th = o.thickness || 6;
    const color = o.color || c('#FFFFFF');
    const track = o.track || c('#FFFFFF', 0.2);
    let s;
    if (typeof parent.addProgress === 'function') {
      s = parent.addProgress(Math.round(v * 1000) / 10, { style: 'circular', progressColor: color, trackColor: track, thickness: th });
      s.size = new sc.Size(size, size);
      s.layoutVertically();
      if (draw) draw(s);
      return s;
    }
    // Before Scriptable 1.8: draw the ring as an image and put the content over it.
    s = col(parent, { w: size, h: size, image: o.image ? o.image(v) : null });
    if (draw) {
      fill(s);
      draw(s);
      fill(s);
    }
    return s;
  }

  // Centres whatever `draw` adds, in a column.
  function centered(parent, draw) {
    const r = row(parent);
    fill(r);
    draw(r);
    fill(r);
    return r;
  }

  const clear = c('#FFFFFF', 0.01);
  // what: { id } runs a widget action; { url } opens the app. `fallback` is used when actions don't exist.
  function tap(stack, what, label, fallback) {
    if (!stack.backgroundColor && !stack.backgroundImage && !stack.backgroundGradient) stack.backgroundColor = clear;
    if (what.id && opts.actions !== false && typeof stack.setAction === 'function') stack.setAction(label, { id: what.id });
    else if (what.url || fallback) stack.url = what.url || fallback;
    return stack;
  }

  function gradient(stops, dir = 'v') {
    const g = new sc.LinearGradient();
    g.colors = stops.map(([, color]) => color);
    g.locations = stops.map(([at]) => at);
    g.startPoint = new sc.Point(0, 0);
    g.endPoint = dir === 'h' ? new sc.Point(1, 0) : dir === 'd' ? new sc.Point(1, 1) : new sc.Point(0, 1);
    return g;
  }

  return { sc, c, font, box, row, col, fill, space, text, style, icon, timer, timerWidth, block, meter, ring, centered, tap, gradient };
}

module.exports = { createUi };
}, {}],

"src/widget/weather.js": [function (module, exports, require) {
'use strict';
// Open-Meteo forecast (called from the phone): umbrella check, sunshine window, local reminder.

const T = require('../lib/time');

const RAIN_POP = 50; // %
const RAIN_MM = 0.5; // mm per hour
const UMBRELLA_NOTIFICATION_ID = 'nsysu-hud-umbrella';

function num(v) {
  return typeof v === 'number' && isFinite(v) ? v : null;
}

function parseForecast(json) {
  if (!json || !json.hourly || !Array.isArray(json.hourly.time)) return null;
  const h = json.hourly;
  const hours = h.time.map((t, i) => {
    const time = T.parseTime(t);
    if (!time) return null; // skip malformed timestamps instead of failing the whole forecast
    const p = T.parts(time);
    return {
      time,
      key: p.dateKey,
      hour: p.hh,
      temp: num(h.temperature_2m && h.temperature_2m[i]),
      apparent: num(h.apparent_temperature && h.apparent_temperature[i]),
      pop: num(h.precipitation_probability && h.precipitation_probability[i]),
      precip: num(h.precipitation && h.precipitation[i]),
      code: num(h.weather_code && h.weather_code[i]),
      uv: num(h.uv_index && h.uv_index[i]),
      cloud: num(h.cloud_cover && h.cloud_cover[i]), // null in forecasts cached before this was requested
      cloudLow: num(h.cloud_cover_low && h.cloud_cover_low[i]),
      cloudMid: num(h.cloud_cover_mid && h.cloud_cover_mid[i]),
      cloudHigh: num(h.cloud_cover_high && h.cloud_cover_high[i]),
      isDay: h.is_day ? h.is_day[i] === 1 : p.hh >= 6 && p.hh < 18,
    };
  }).filter(Boolean);
  const d = json.daily || {};
  const days = (Array.isArray(d.time) ? d.time : []).map((key, i) => ({
    key,
    max: num(d.temperature_2m_max && d.temperature_2m_max[i]),
    min: num(d.temperature_2m_min && d.temperature_2m_min[i]),
    popMax: num(d.precipitation_probability_max && d.precipitation_probability_max[i]),
    uvMax: num(d.uv_index_max && d.uv_index_max[i]),
    sunrise: d.sunrise ? T.parseTime(d.sunrise[i]) : null,
    sunset: d.sunset ? T.parseTime(d.sunset[i]) : null,
  })).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x.key)));
  const c = json.current && typeof json.current === 'object' ? json.current : null;
  const current = c ? {
    time: T.parseTime(c.time),
    temp: num(c.temperature_2m),
    apparent: num(c.apparent_temperature),
    code: num(c.weather_code),
    isDay: c.is_day === 1,
  } : null;
  return { hours, days, current };
}

// Hours whose timestamp lies in [floor(from), to].
function hoursBetween(wx, from, to) {
  if (!wx) return [];
  const start = from.getTime() - (from.getTime() % 3600000);
  return wx.hours.filter((h) => h.time.getTime() >= start && h.time <= to);
}

function isWet(h) {
  return (h.pop != null && h.pop >= RAIN_POP) || (h.precip != null && h.precip >= RAIN_MM);
}

function score(h) {
  return (h.pop || 0) * 100 + (h.precip || 0);
}

// { need, maxPop, peak, range: { start, end } } — range is the wet stretch around the peak hour.
function umbrellaCheck(hours) {
  if (!hours.length) return null;
  const need = hours.some(isWet);
  let peakIdx = 0;
  hours.forEach((h, i) => { if (score(h) > score(hours[peakIdx])) peakIdx = i; });
  if (need && !isWet(hours[peakIdx])) peakIdx = hours.findIndex(isWet);
  const peak = hours[peakIdx];
  let range = null;
  if (need) {
    let a = peakIdx;
    let b = peakIdx;
    while (a > 0 && isWet(hours[a - 1])) a--;
    while (b < hours.length - 1 && isWet(hours[b + 1])) b++;
    range = { start: hours[a].time, end: new Date(hours[b].time.getTime() + 3600000) };
  }
  const maxPop = Math.max(...hours.map((h) => h.pop || 0));
  return { need, maxPop, peak, range };
}

// Now until 20:00 today.
function umbrellaToday(wx, now) {
  return umbrellaCheck(hoursBetween(wx, now, T.at(T.dateKey(now), '20:00')));
}

// A whole day, 07:00–20:00.
function umbrellaForDay(wx, key) {
  return umbrellaCheck(hoursBetween(wx, T.at(key, '07:00'), T.at(key, '20:00')));
}

// Tonight 18:00–23:00 (or from now if later).
function eveningRain(wx, now) {
  const key = T.dateKey(now);
  const from = now > T.at(key, '18:00') ? now : T.at(key, '18:00');
  return umbrellaCheck(hoursBetween(wx, from, T.at(key, '23:00')));
}

function rangeText(range) {
  return `${T.hm(range.start)}–${T.hm(range.end)}`;
}

// Sunshine window between 09:00 and 15:00, preferring time without class.
// blocks: today's class blocks ({ startMin, endMin }).
function sunWindow(wx, key, blocks, now) {
  if (!wx) return null;
  const DAY_START = 9 * 60;
  const DAY_END = 15 * 60;
  const busy = (blocks || []).map((b) => [b.startMin, b.endMin]).sort((a, b) => a[0] - b[0]);
  // Free gaps; a gap that starts right after a class gets 10 minutes to walk outside.
  const gaps = [];
  let cursor = DAY_START;
  let afterClass = false;
  for (const [s, e] of busy) {
    if (e <= DAY_START || s >= DAY_END) continue;
    if (s > cursor) gaps.push({ from: cursor + (afterClass ? 10 : 0), to: s });
    cursor = Math.max(cursor, e);
    afterClass = true;
  }
  if (cursor < DAY_END) gaps.push({ from: cursor + (afterClass ? 10 : 0), to: DAY_END });
  const nowMin = T.dateKey(now) === key ? T.parts(now).minutes : -1;
  const hours = wx.hours.filter((h) => h.key === key && h.hour >= 9 && h.hour < 15 && h.uv != null);
  const good = [];
  const strong = [];
  for (const h of hours) {
    const uv = Math.round(h.uv); // the UV index is reported as an integer scale
    const slotStart = h.hour * 60;
    const slotEnd = slotStart + 60;
    for (const g of gaps) {
      if (g.to - g.from < 20) continue; // a few minutes between classes isn't a break outside
      const start = Math.max(g.from, slotStart, nowMin);
      if (start >= slotEnd || start >= g.to) continue;
      const room = g.to - start;
      if (uv >= 3 && uv <= 7 && room >= 15) good.push({ start, end: start + Math.min(30, room), uv });
      else if (uv >= 8 && room >= 10) strong.push({ start, end: start + 10, uv });
    }
  }
  const future = (w) => w.end > nowMin;
  const pick = (list, better) => list.filter(future).reduce((best, w) => (!best || better(w, best) ? w : best), null);
  const g = pick(good, (a, b) => a.uv > b.uv);
  if (g) return { kind: 'good', ...g, text: `曬太陽好時段 ${T.minutesToHm(g.start)}–${T.minutesToHm(g.end)}（UV ${g.uv}）` };
  const s = pick(strong, (a, b) => a.uv < b.uv || (a.uv === b.uv && a.start < b.start)); // the mildest strong hour
  if (s) return { kind: 'strong', ...s, text: `UV 很強（${s.uv}），10 分鐘就夠 ${T.minutesToHm(s.start)}–${T.minutesToHm(s.end)}` };
  return null;
}

// Today's sunrise and sunset, and whichever comes next (after sunset: tomorrow's sunrise).
// cloud = average cloud cover (%) of the forecast hours either side of today's sunset.
// null when a needed time is missing, e.g. in the evening with a forecast cached yesterday.
function sunTimes(wx, now) {
  if (!wx) return null;
  const today = T.dateKey(now);
  const dayOf = (key) => wx.days.find((d) => d.key === key) || {};
  const { sunrise, sunset } = dayOf(today);
  if (!sunrise || !sunset || sunset <= sunrise) return null;
  const isUp = now >= sunrise && now < sunset;
  const nextAt = isUp ? sunset : now < sunrise ? sunrise : dayOf(T.addDays(today, 1)).sunrise;
  if (!nextAt) return null;
  const clouds = wx.hours.filter((h) => h.cloud != null && Math.abs(h.time - sunset) < 3600000).map((h) => h.cloud);
  return {
    sunrise,
    sunset,
    isUp,
    next: isUp ? 'sunset' : 'sunrise',
    nextAt,
    minutes: Math.ceil((nextAt - now) / 60000),
    cloud: clouds.length ? Math.round(clouds.reduce((a, c) => a + c, 0) / clouds.length) : null,
    dayProgress: Math.min(1, Math.max(0, (now - sunrise) / (sunset - sunrise))),
  };
}

// What to do with the 07:30 umbrella reminder. null = no data, leave the existing one alone.
function notificationPlan(wx, now) {
  if (!wx) return null;
  const today = T.dateKey(now);
  const key = now < T.at(today, '07:30') ? today : T.addDays(today, 1);
  const u = umbrellaForDay(wx, key);
  if (!u) return null;
  if (!u.need) return { action: 'cancel', id: UMBRELLA_NOTIFICATION_ID };
  const dayWord = key === today ? '今天' : '明天';
  return {
    action: 'schedule',
    id: UMBRELLA_NOTIFICATION_ID,
    at: T.at(key, '07:30'),
    title: '今天要帶傘 ☂️',
    body: `${rangeText(u.range)} 可能下雨（降雨機率 ${u.peak.pop == null ? '?' : u.peak.pop}%），出門記得帶傘。`,
    forDate: key,
    dayWord,
  };
}

// WMO weather codes → Chinese text and SF Symbol.
function describeCode(code, isDay = true) {
  const c = code == null ? -1 : code;
  const sun = isDay ? 'sun.max.fill' : 'moon.stars.fill';
  if (c === 0) return { text: '晴', symbol: sun };
  if (c === 1) return { text: '晴時多雲', symbol: isDay ? 'sun.max.fill' : 'moon.fill' };
  if (c === 2) return { text: '多雲', symbol: isDay ? 'cloud.sun.fill' : 'cloud.moon.fill' };
  if (c === 3) return { text: '陰', symbol: 'cloud.fill' };
  if (c === 45 || c === 48) return { text: '起霧', symbol: 'cloud.fog.fill' };
  if (c >= 51 && c <= 57) return { text: '毛毛雨', symbol: 'cloud.drizzle.fill' };
  if (c === 61 || c === 66) return { text: '小雨', symbol: 'cloud.rain.fill' };
  if (c === 63) return { text: '下雨', symbol: 'cloud.rain.fill' };
  if (c === 65 || c === 67) return { text: '大雨', symbol: 'cloud.heavyrain.fill' };
  if (c >= 71 && c <= 77) return { text: '下雪', symbol: 'cloud.snow.fill' };
  if (c === 80) return { text: '陣雨', symbol: isDay ? 'cloud.sun.rain.fill' : 'cloud.moon.rain.fill' };
  if (c === 81 || c === 82) return { text: '強陣雨', symbol: 'cloud.heavyrain.fill' };
  if (c === 85 || c === 86) return { text: '陣雪', symbol: 'cloud.snow.fill' };
  if (c >= 95) return { text: '雷雨', symbol: 'cloud.bolt.rain.fill' };
  return { text: '—', symbol: 'cloud.fill' };
}

// Weather for a whole day from hourly data (Open-Meteo daily has no weather_code in our URL).
function daySummary(wx, key) {
  if (!wx) return null;
  const hours = wx.hours.filter((h) => h.key === key);
  if (!hours.length) return null;
  const d = wx.days.find((x) => x.key === key) || {};
  const temps = hours.map((h) => h.temp).filter((t) => t != null);
  const daytime = hours.filter((h) => h.hour >= 8 && h.hour <= 18);
  const noon = hours.find((h) => h.hour === 12) || hours[Math.floor(hours.length / 2)];
  const worst = (daytime.length ? daytime : hours).reduce((a, b) => (score(b) > score(a) ? b : a));
  const codeHour = worst.pop != null && worst.pop >= RAIN_POP ? worst : noon;
  return {
    key,
    max: d.max != null ? d.max : temps.length ? Math.max(...temps) : null,
    min: d.min != null ? d.min : temps.length ? Math.min(...temps) : null,
    popMax: d.popMax != null ? d.popMax : Math.max(...hours.map((h) => h.pop || 0)),
    uvMax: d.uvMax != null ? d.uvMax : Math.max(...hours.map((h) => h.uv || 0)),
    code: codeHour.code,
    ...describeCode(codeHour.code, true),
  };
}

function currentConditions(wx, now) {
  if (!wx) return null;
  const hour = hoursBetween(wx, now, now)[0] || null;
  // A cached reading can be hours old (no network): then this hour's forecast is closer to the truth.
  const read = wx.current && wx.current.temp != null ? wx.current : null;
  const old = read && read.time && Math.abs(now - read.time) > 90 * 60000 && hour && hour.temp != null;
  const c = read && !old ? read : hour;
  if (!c) return null;
  return {
    temp: c.temp,
    apparent: c.apparent,
    code: c.code,
    isDay: c.isDay,
    ...describeCode(c.code, c.isDay),
  };
}

module.exports = {
  RAIN_POP,
  RAIN_MM,
  UMBRELLA_NOTIFICATION_ID,
  parseForecast,
  hoursBetween,
  isWet,
  umbrellaCheck,
  umbrellaToday,
  umbrellaForDay,
  eveningRain,
  rangeText,
  sunWindow,
  sunTimes,
  notificationPlan,
  describeCode,
  daySummary,
  currentConditions,
};
}, {"../lib/time":"src/lib/time.js"}],

"src/widget/webapp.js": [function (module, exports, require) {
'use strict';
// The in-app dashboard: one HTML page in Scriptable's WebView, with the same job as the native list in
// app.js (which stays as the fallback). This file loads the page, sends it the data and does what its
// buttons ask for. The page itself is in webapp/.

const BASE = 'https://hud.local/';
const LOAD_MS = 12000; // a page that isn't there by then never comes: main.js opens the list instead
const LAST_MS = 6000; // closing the page still lets a change that has just been made finish

function createWebApp(deps) {
  // Here and not above: the widget itself never needs the page.
  const { appModel, bikeModel } = require('./webapp/model');
  const { pageHtml, json } = require('./webapp/page');
  const { sc } = deps;
  let wv = null;
  let open = false;
  let changes = Promise.resolve();
  const sent = new Set();
  const asked = new Map();

  // Scriptable has no setTimeout. The set keeps running timers from being collected.
  const timers = new Set();
  const after = (ms, fn) => {
    if (!sc.Timer) return () => {};
    const t = sc.Timer.schedule(ms, false, () => { timers.delete(t); fn(); });
    timers.add(t);
    return () => { t.invalidate(); timers.delete(t); };
  };
  const pause = (ms) => new Promise((done) => { if (sc.Timer) after(ms, done); else done(); });
  // Gives up after `ms`, and leaves no timer behind that would keep the script running.
  const within = (p, ms, what) => new Promise((ok, no) => {
    const cancel = after(ms, () => no(new Error(what)));
    Promise.resolve(p).then((v) => { cancel(); ok(v); }, (e) => { cancel(); no(e); });
  });
  const log = (text) => { if (typeof console !== 'undefined') console.log(`App 內頁：${text}`); };
  const ask = (fn, other) => { try { const v = fn(); return v == null ? other : v; } catch (e) { return other; } };

  const model = () => appModel(deps.getContext(), {
    version: deps.version, styleName: ask(() => deps.styleName(), 'bento'), styleReason: ask(() => deps.styleReason(), null),
    flags: ask(() => deps.flags(), {}), settings: ask(() => deps.settings(), null), lastRun: ask(() => deps.lastRun(), null),
  });

  // Errors after closing are normal (the web view is gone) and must not surface.
  const tell = async (name, ...args) => {
    if (!open) return;
    try {
      await wv.evaluateJavaScript(`HUD.${name}(${args.map(json).join(',')});0`);
    } catch (e) {
      if (open) log(`${name} 送不進去：${e.message}`);
    }
  };

  // Each file is asked for once; what couldn't be had is asked for again next time.
  const picture = (file) => {
    if (!asked.has(file)) asked.set(file, Promise.resolve().then(() => deps.picture(file)).then((uri) => { if (!uri) asked.delete(file); return uri || null; }, () => { asked.delete(file); return null; }));
    return asked.get(file);
  };
  async function pictures(m) {
    for (const file of [m.style.art.back, m.style.art.front]) {
      if (!file || sent.has(file) || !open) continue;
      const uri = await picture(file); // null without network: the drawn scene stays
      if (!uri || sent.has(file)) continue;
      sent.add(file);
      await tell('picture', file, uri);
    }
  }

  function render() {
    if (!open) return;
    try {
      const m = model();
      tell('update', m);
      pictures(m).catch(() => {});
    } catch (e) {
      log(`畫面更新失敗：${e.message}`);
    }
  }

  // ------------------------------------------------------------ what the page asks for

  const allDay = (d) => (d && d.ok ? { ...d, allDay: true, time: null, endTime: null } : d);
  const isWeb = (url) => /^https?:\/\//i.test(String(url || ''));

  // Changes to the saved state run one after another; the rest doesn't wait for them.
  const CHANGE = {
    done: (e) => deps.markDone(String(e.id)),
    undo: () => deps.undo(),
    clear: () => deps.clearDone(),
    style: () => deps.nextStyle(),
    act: (e) => (/^(?:study:(?:\d{1,3}|stop)|food:next)$/.test(e.id) ? deps.act(e.id) : null),
    flag: (e) => deps.toggleFlag(String(e.key)),
    save: (e) => deps.saveSettings(e.patch),
    add: (e) => deps.addEvent(e.draft),
    stale: () => deps.act('refresh'), // rebuilds everything for the new moment, from the cache where it is fresh
  };
  const OTHER = {
    parse: (e) => deps.parseAdd(String(e.text)),
    make: async (e) => { const d = await deps.makeAdd(e.form); return e.allDay ? allDay(d) : d; },
    bikes: async (e) => bikeModel(await deps.loadLiveYoubike({ forceRefresh: !!e.force }), deps.now ? deps.now() : new Date()),
    refresh: async () => { await deps.refresh(); return { ok: true }; },
    update: () => deps.updateScript(),
    preview: (e) => deps.previewWidget(String(e.name)),
    open: (e) => { if (isWeb(e.url)) sc.Safari.open(String(e.url)); },
    log: (e) => log(e.text),
  };

  async function handle(e) {
    let value = null;
    try {
      const fn = CHANGE[e.type];
      if (fn) {
        const run = changes.then(() => fn(e));
        changes = run.catch(() => {});
        value = await run;
      } else if (OTHER[e.type]) value = await OTHER[e.type](e);
    } catch (x) {
      log(`${e.type} 失敗：${(x && x.message) || x}`);
      value = { ok: false, message: (x && x.message) || '沒有成功，再試一次' };
      if (e.n == null) await tell('toast', value.message, 'bad');
    }
    if (e.n != null) await tell('reply', e.n, value == null ? null : value);
  }

  // The page keeps a queue and answers as soon as something is in it, so no tap gets lost in between.
  async function listen(closed) {
    let misses = 0;
    while (open) {
      let raw = null;
      try {
        raw = await Promise.race([wv.evaluateJavaScript('HUD.next(completion);0', true), closed]);
        misses = 0;
      } catch (e) {
        if (!open || (misses += 1) > 8) return;
        await pause(150 * misses);
      }
      if (!open || !raw) continue;
      let events = [];
      try { events = JSON.parse(raw); } catch (e) { log(`看不懂頁面說的：${e.message}`); }
      for (const e of Array.isArray(events) ? events : []) handle(e).catch(() => {});
    }
  }

  // ------------------------------------------------------------ start

  async function start() {
    const m = model();
    const file = m.style.art.back;
    // The picture usually lies on the phone: then it is there from the first frame on.
    const uri = file ? await within(picture(file), 700, '').catch(() => null) : null;
    if (uri) sent.add(file);
    wv = new sc.WebView();
    let loaded = false;
    wv.shouldAllowRequest = (r) => !loaded || /^about:/.test(String(r && r.url)); // links go to Safari, never in here
    await within(wv.loadHTML(pageHtml({ model: m, tab: deps.initialTab || null, pics: uri ? { [file]: uri } : {} }), BASE), LOAD_MS, '頁面載入太久');
    if (Number(await within(wv.evaluateJavaScript('typeof HUD==="object"&&HUD.ok?1:0'), LOAD_MS, '頁面沒有回應')) !== 1) throw new Error('頁面沒有啟動');
    loaded = true;
    return m;
  }

  let ready;
  let failed;
  const loaded = new Promise((ok, no) => { ready = ok; failed = no; });
  loaded.catch(() => {});

  async function run() {
    let m;
    let closed;
    try {
      m = await start();
      open = true;
      let broken = null;
      closed = Promise.resolve(wv.present(true)).then(() => { open = false; }, (e) => { open = false; broken = e; });
      await Promise.race([closed, pause(0)]);
      if (broken) throw broken;
    } catch (e) {
      open = false;
      failed(e);
      throw e;
    }
    ready();
    listen(closed).catch(() => {});
    pictures(m).catch(() => {});
    await closed;
    await within(changes, LAST_MS, '').catch(() => {});
  }

  return {
    loaded,
    render,
    present() {
      const done = run();
      done.catch(() => {});
      return done;
    },
  };
}

module.exports = { createWebApp };
}, {"./webapp/model":"src/widget/webapp/model.js","./webapp/page":"src/widget/webapp/page.js"}],

"src/widget/webapp/client.js": [function (module, exports, require) {
'use strict';
// Runs the page: paints what changed, tabs, sheets, gestures, countdowns, and the bridge to the script.
// page.js calls client(window, K, D, V, boot) inside the web view; what it returns is the global HUD.
// boot: { model, tab, pics: { file: data URI }, at: only in the preview, the moment to pretend it is }

module.exports = function client(win, K, D, V, boot) {
  const doc = win.document;
  const { left, clock, clamp, ratio, slug } = K;
  const $ = (id) => doc.getElementById(id);
  const skew = boot.at ? boot.at - Date.now() : 0;
  const now = () => Date.now() + skew;
  const calm = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const later = (fn, ms) => win.setTimeout(fn, ms);
  const NAMES = { main: '重點', class: '課表', stocks: '台股', weather: '天氣', more: '更多', notices: '公告', acts: '活動', bikes: '單車', tools: '工具', settings: '設定' };
  const TABS = ['main', 'class', 'stocks', 'weather', 'more'];
  const LINKS = { agenda: 'main', schedule: 'class', activities: 'acts', youbike: 'bikes' }; // old names

  let M = boot.model;
  const S = { tab: 'main', page: null, week: null, q: '', all: false, hidden: false, moreWalk: false, len: 25, gone: {}, sw: {}, off: null, walk: {}, dorm: null, foods: null, bikes: null, busy: {}, sheet: null, form: null, hold: 0, asked: 0, w: Math.min(win.innerWidth || 390, 640) };

  // ------------------------------------------------------------ bridge: page → script

  const queue = [];
  const waits = {};
  let waiter = null;
  let calls = 0;
  const flush = () => { if (!waiter || !queue.length) return; const f = waiter; waiter = null; f(JSON.stringify(queue.splice(0))); };
  const send = (type, o) => { queue.push({ type, ...o }); flush(); };
  const call = (type, o) => new Promise((done) => { calls += 1; waits[calls] = done; send(type, { ...o, n: calls }); });

  // A light tap where iOS offers one to web pages (toggling a native switch). Elsewhere nothing happens.
  const haptic = () => { try { if ('switch' in win.HTMLInputElement.prototype) $('hap').click(); } catch (e) { /* only a nicety */ } };

  // ------------------------------------------------------------ painting

  // parts: [[key, { html }]]. Only sections whose HTML changed are touched, so scrolling, focus and
  // running transitions survive new data.
  function put(box, parts) {
    const had = box._parts || new Map();
    const next = new Map();
    let at = box.firstElementChild;
    for (const [key, x] of parts) {
      const html = x && x.html;
      if (!html) continue;
      const p = had.get(key) || { el: doc.createElement('section'), html: null };
      if (p.html !== html) { p.el.innerHTML = html; p.html = html; }
      if (p.el === at) at = at.nextElementSibling;
      else box.insertBefore(p.el, at || null);
      next.set(key, p);
    }
    for (const [key, p] of had) if (!next.has(key)) p.el.remove();
    box._parts = next;
  }

  function tick(box) {
    const t = now();
    box.querySelectorAll('[data-t]').forEach((el) => { const s = left(Number(el.dataset.t) - t); if (el.textContent !== s) el.textContent = s; });
    box.querySelectorAll('[data-bar]').forEach((el) => { const [a, b] = el.dataset.bar.split(',').map(Number); el.style.width = `${(ratio(t, a, b) * 100).toFixed(2)}%`; });
    box.querySelectorAll('[data-ring]').forEach((el) => { const [a, b] = el.dataset.ring.split(',').map(Number); const p = ratio(t, a, b); el.setAttribute('stroke-dashoffset', (Number(el.getAttribute('stroke-dasharray')) * (1 - p)).toFixed(1)); el.setAttribute('opacity', p > 0 ? 1 : 0); });
  }

  const here = () => (S.tab === 'more' && S.page ? S.page : S.tab);
  function paint(id) {
    const box = $(`in-${id}`);
    let parts;
    try {
      parts = V.panels[id](M, S, { now: now(), w: S.w });
    } catch (e) {
      send('log', { text: `${id}: ${e.message}` });
      parts = [['sorry', { html: `<div class="lt"><p></p><h1>${NAMES[id]}</h1></div><div class="card sorry"><b>這一頁暫時畫不出來</b><p>下拉重新抓一次資料</p></div>` }]];
    }
    put(box, parts);
    if (id === 'weather') sky();
    tick(box);
  }
  function render() {
    if (Date.now() < S.hold) return;
    paint(S.tab);
    if (here() !== S.tab) paint(S.page);
    if (S.sheet) paintSheet();
  }

  // ------------------------------------------------------------ springs

  // From x to `to`, starting at v points per second. → stop(). Critically damped unless a flick started it.
  function spring(x, to, v, set, done, o = {}) {
    if (calm || !win.requestAnimationFrame) { set(to); if (done) done(); return () => {}; }
    const w = (2 * Math.PI) / (o.response || 0.38);
    const z = o.damping || 1;
    const d0 = x - to;
    const wd = w * Math.sqrt(Math.max(0, 1 - z * z));
    const from = win.performance.now();
    let id = 0;
    const step = (t) => {
      const s = Math.max(0, (t - from) / 1000);
      const e = Math.exp(-z * w * s);
      const d = z < 1 ? e * (d0 * Math.cos(wd * s) + ((v + z * w * d0) / wd) * Math.sin(wd * s)) : e * (d0 + (v + w * d0) * s);
      if (s > 0.12 && Math.abs(d) < 0.5 && e < 0.02) { set(to); if (done) done(); return; }
      set(to + d);
      id = win.requestAnimationFrame(step);
    };
    id = win.requestAnimationFrame(step);
    return () => win.cancelAnimationFrame(id);
  }

  // A drag along one axis that hands over its speed. o: { axis, ok(e), start(), move(d), end(d, v), hold: nothing
  // in it can be tapped }
  function pan(el, o) {
    let at = null;
    const pos = (e) => (o.axis === 'x' ? e.clientX : e.clientY);
    el.addEventListener('pointerdown', (e) => { if (at || (o.ok && !o.ok(e))) return; at = { id: e.pointerId, from: pos(e), log: [[e.timeStamp, pos(e)]], on: false }; if (o.hold) try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } });
    el.addEventListener('pointermove', (e) => {
      if (!at || e.pointerId !== at.id) return;
      const d = pos(e) - at.from;
      if (!at.on) { if (Math.abs(d) < 5) return; at.on = true; at.from = pos(e); try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } o.start(); }
      at.log.push([e.timeStamp, pos(e)]);
      if (at.log.length > 6) at.log.shift();
      o.move(pos(e) - at.from);
    });
    const end = (e) => {
      if (!at || e.pointerId !== at.id) return;
      const a = at.log[0];
      const b = at.log[at.log.length - 1];
      const v = b[0] > a[0] ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
      const was = at;
      at = null;
      if (was.on) o.end(pos(e) - was.from, e.type === 'pointercancel' ? 0 : v);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  // ------------------------------------------------------------ tabs and pages

  function frame() {
    const id = here();
    TABS.forEach((t) => $(`p-${t}`).classList.toggle('on', t === S.tab));
    ['notices', 'acts', 'bikes', 'tools', 'settings'].forEach((p) => { const el = $(`p-${p}`); el.classList.toggle('on', S.tab === 'more' && S.page === p); el.style.transform = S.page === p ? 'none' : ''; });
    $('p-more').style.transform = '';
    $('app').classList.toggle('sub', S.tab === 'more' && !!S.page);
    $('app').classList.toggle('wea', S.tab === 'weather' && !!M.weather && M.weather.ok);
    $('bt').textContent = NAMES[id];
    $('thumb').style.transform = `translateX(${TABS.indexOf(S.tab) * 100}%)`;
    TABS.forEach((t) => { const b = $(`t-${t}`); b.classList.toggle('on', t === S.tab); b.setAttribute('aria-selected', String(t === S.tab)); });
    scrolled($(`p-${id}`));
    sky();
  }
  const toTop = (el) => { if (el.scrollTo) el.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else el.scrollTop = 0; };

  function tab(id) {
    if (id === S.tab) { if (S.page && id === 'more') pop(); else toTop($(`p-${id}`)); return; }
    S.tab = id;
    render();
    frame();
  }

  let slide = () => {};
  const shift = (x, w) => { $(`p-${S.page}`).style.transform = `translateX(${x}px)`; $('p-more').style.transform = `translateX(${(-0.28 * (w - x)).toFixed(1)}px)`; };
  function push(id) {
    S.page = id;
    S.tab = 'more';
    if (id === 'bikes' && !S.bikes) bikes(false);
    render();
    frame();
    $(`p-${id}`).scrollTop = 0;
    const w = win.innerWidth;
    slide();
    shift(w, w);
    slide = spring(w, 0, 0, (x) => S.page && shift(x, w), () => { $('p-more').style.transform = ''; });
  }
  function pop(x = 0, v = 0) {
    if (!S.page) return;
    const w = win.innerWidth;
    slide();
    paint('more');
    slide = spring(x, w, v, (n) => S.page && shift(n, w), () => { S.page = null; frame(); });
    $('app').classList.remove('sub');
    $('bt').textContent = NAMES.more;
  }

  function scrolled(el) {
    const y = el.scrollTop || 0;
    $('bar').classList.toggle('solid', y > (el.classList.contains('page') ? 44 : 28));
    if (el.id === 'p-main') { const a = el.querySelector('[data-art]'); if (a) a.style.transform = y > 0 ? `translateY(${(y * 0.34).toFixed(1)}px)` : y < 0 ? `translateY(${y}px) scale(${(1 - y / 440).toFixed(3)})` : ''; }
    // iOS lets the list be pulled below its top: scrollTop turns negative.
    if (!S.busy.refresh) { S.pull = y < -72 ? 1 : 0; $('ptr').style.opacity = clamp((-y - 16) / 56, 0, 1); $('ptr').firstElementChild.style.transform = `rotate(${Math.round(-y * 3)}deg)`; }
  }

  // ------------------------------------------------------------ sheets

  let Y = 0; // how far the open sheet is pulled down
  let H = 1;
  let stop = () => {};
  let glide = () => {};
  function setY(y) {
    Y = y;
    const p = clamp(1 - y / H, 0, 1);
    $('sheet').style.transform = `translateY(${y.toFixed(1)}px)`;
    $('dim').style.opacity = (0.56 * p).toFixed(3);
    const a = $('app').style;
    a.transform = p > 0.001 ? `translateY(${(10 * p).toFixed(1)}px) scale(${(1 - 0.05 * p).toFixed(4)})` : '';
    a.borderRadius = p > 0.001 ? `${Math.round(34 * p)}px` : '';
  }
  const item = (id) => { const d = M.main; const all = [...(d ? d.groups.flatMap((g) => g.items) : []), ...((M.classes || {}).dates || [])]; return all.find((i) => i.id === id) || (d && d.hero.id === id ? d.hero : null); };
  const FIND = { item, course: (id) => M.courses[id], stock: (c) => M.stocks && M.stocks.quotes[c], theme: (n) => M.stocks && M.stocks.themes[n], add: () => S.form };

  function paintSheet() {
    const s = S.sheet;
    const x = FIND[s.kind] ? FIND[s.kind](s.arg) || s.last : true;
    if (!x) return;
    s.last = x;
    const v = V.sheet[s.kind](M, x, S);
    const top = K.h`${s.from ? K.raw('<button class="cl" data-a="sheetback" aria-label="返回" style="margin:-6px 0 -6px -8px"><i style="background:none;color:#58aaff">') : ''}${s.from ? K.ic('left', 24) : ''}${s.from ? K.raw('</i></button>') : v.icon || ''}<h2>${v.title}</h2><button class="cl" data-a="close" aria-label="關閉"><i>${K.ic('x', 17)}</i></button>`.html;
    const g = $('grab');
    if (g._html !== top) { g.innerHTML = top; g._html = top; }
    const strip = () => $('body').querySelector('.strip');
    const x0 = strip() ? strip().scrollLeft : 0;
    put($('body'), v.parts);
    fields();
    const el = strip();
    if (el) { // the days stay where they were, and glide along when another one is chosen
      if (el.scrollLeft !== x0) el.scrollLeft = x0;
      const on = el.querySelector('.on');
      if (on && S.day !== S.form.key) {
        const to = clamp(on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, 0, el.scrollWidth - el.clientWidth);
        glide();
        glide = spring(x0, to, 0, (x) => { if (strip()) strip().scrollLeft = x; });
      }
      S.day = S.form.key;
    }
    tick($('body'));
  }
  function open(kind, arg, from) {
    const was = S.sheet;
    S.sheet = { kind, arg, from: from || null };
    if (!FIND[kind] || FIND[kind](arg)) { /* found */ } else { S.sheet = was; return; }
    paintSheet();
    $('body').scrollTop = 0;
    const el = $('sheet');
    el.style.visibility = 'visible';
    $('dim').style.pointerEvents = 'auto';
    const from0 = was ? Y : 1e4;
    H = el.offsetHeight || 600;
    stop();
    stop = spring(Math.min(from0, H), 0, 0, setY, null, { response: 0.42 });
    sky();
  }
  function close(v = 0) {
    if (!S.sheet) return;
    if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
    $('dim').style.pointerEvents = 'none';
    stop();
    H = $('sheet').offsetHeight || H;
    stop = spring(Y, H, v, setY, () => { $('sheet').style.visibility = 'hidden'; $('body')._parts = null; $('body').innerHTML = ''; }, { response: 0.34 });
    S.sheet = null;
    S.form = null;
    sky();
  }

  let clear = 0;
  function toast(text, o = {}) {
    const el = $('toast');
    if (!text) return;
    el.firstElementChild.innerHTML = K.h`${o.kind === 'ok' ? K.raw('<span class="ok">') : ''}${o.kind === 'ok' ? K.ic('check', 21) : ''}${o.kind === 'ok' ? K.raw('</span>') : ''}<span class="${o.kind === 'bad' ? 'bad' : ''}">${text}</span>${o.label ? K.h`<button data-a="undo">${o.label}</button>` : ''}`.html;
    el.classList.add('on');
    win.clearTimeout(clear);
    clear = later(() => el.classList.remove('on'), o.ms || (o.label ? 5000 : 3200));
  }

  // ------------------------------------------------------------ 新增

  const inClass = (f) => { const c = M.courses[f.course]; return !!(c && f.key && c.start && new Date(`${f.key}T00:00:00Z`).getUTCDay() === c.wd); };
  let turn = 0;
  // Fills in what the user hasn't chosen, then asks the script for the finished draft.
  async function remake() {
    const f = S.form;
    const c = M.courses[f.course];
    if (!f.own.key && c) f.key = ((M.add.held || {})[f.course] || [])[0] || f.key;
    if (!f.own.mode || (f.mode === 'class' && !inClass(f))) f.mode = inClass(f) && f.type !== '作業' ? 'class' : 'all';
    const mine = (turn += 1);
    if (!(c || f.name) || !f.key) { f.draft = null; paintSheet(); return; }
    paintSheet();
    const set = f.mode === 'set';
    const sits = f.mode === 'class' && f.type !== '作業'; // in the usual room, until the end of the class
    const draft = await call('make', { form: { course: c ? f.course : null, name: f.name || (c ? c.short : ''), type: f.type, key: f.key, time: set ? f.time || null : f.mode === 'class' ? c.start : null, endTime: set ? f.end || null : sits ? c.end : null, place: f.place || (sits ? c.room : '') }, allDay: f.mode === 'all' || (set && !f.time) });
    if (mine !== turn || S.form !== f) return;
    f.draft = draft;
    paintSheet();
  }
  function add(course) {
    S.day = null;
    S.form = { course: course || null, name: '', type: '考試', key: null, mode: 'all', time: '', end: '', place: '', draft: null, busy: false, own: {} };
    open('add');
    remake();
  }
  // What was typed in one go, from the script's parser.
  function typed(d) {
    const f = S.form;
    if (!f || !d || (!d.title && !d.key)) return;
    f.course = d.course || (d.title ? 'other' : f.course);
    f.name = d.title || '';
    f.type = d.type || null;
    if (d.key) Object.assign(f, { key: d.key, own: { ...f.own, key: true } });
    const c = M.courses[f.course];
    f.own.mode = true;
    f.mode = d.allDay || !d.time ? 'all' : inClass(f) && d.time === c.start && d.endTime === c.end ? 'class' : 'set';
    if (f.mode === 'set') Object.assign(f, { time: d.time, end: d.endTime || '' });
    f.place = d.place && !(c && d.place === c.room) ? d.place : '';
    turn += 1;
    f.draft = d;
    paintSheet();
  }
  // Inputs keep their own text while they have the focus.
  function fields() {
    if (!S.form) return;
    doc.querySelectorAll('#body input[data-f]').forEach((el) => { const v = S.form[el.dataset.f] || ''; if (el !== doc.activeElement && el.dataset.f !== 'text' && el.value !== v) el.value = v; });
  }
  async function save() {
    const f = S.form;
    if (!f || !f.draft || !f.draft.ok || f.busy) return;
    f.busy = true;
    paintSheet();
    const r = (await call('add', { draft: f.draft })) || {};
    f.busy = false;
    if (r.ok) { haptic(); if (S.form === f) close(); toast(r.message || '已加進行事曆', { kind: 'ok' }); } else { if (S.form === f) paintSheet(); toast(r.message || '沒有寫進去', { kind: 'bad', ms: 5000 }); }
  }

  // ------------------------------------------------------------ what the buttons do

  function done(d, el) {
    const id = d.id;
    if (S.gone[id] > now()) return;
    const from = el.closest('.it');
    const x = item(id);
    if (S.sheet) close();
    haptic();
    el.classList.add('on');
    S.gone[id] = now() + 20000;
    S.hold = Date.now() + 850;
    send('done', { id });
    if (from) {
      from.classList.add('bye');
      later(() => { from.style.height = `${from.offsetHeight}px`; from.style.minHeight = '0'; void from.offsetHeight; from.style.height = '0'; from.style.opacity = '0'; }, 420);
    }
    later(() => { S.hold = 0; render(); }, from ? 860 : 300);
    S.last = id;
    toast(`完成「${short((x && x.title) || d.name || '')}」`, { label: '復原' });
  }
  const short = (t) => (t.length > 13 ? `${t.slice(0, 12)}…` : t);

  async function refresh() {
    if (S.busy.refresh) return;
    S.busy.refresh = true;
    $('ptr').classList.add('spin');
    const r = await call('refresh');
    S.busy.refresh = false;
    $('ptr').classList.remove('spin');
    $('ptr').style.opacity = 0;
    render();
    toast(r && r.ok === false ? r.message || '抓不到新資料' : '已經是最新的', { kind: r && r.ok === false ? 'bad' : 'ok', ms: 1800 });
  }
  async function bikes(force) {
    S.busy.bikes = true;
    if (S.page === 'bikes') paint('bikes');
    const r = (await call('bikes', { force })) || {};
    S.bikes = r.list ? r : { error: r.message || '沒有回應', list: (S.bikes || {}).list || [], updated: (S.bikes || {}).updated || '' };
    S.busy.bikes = false;
    if (here() === 'bikes') paint('bikes');
  }

  // Names fly by, slower and slower, until the script has picked one.
  async function food() {
    if (S.rolling) return;
    const f = (M.tools || {}).food || { list: [] };
    const list = f.list;
    S.rolling = true;
    let ready = false;
    call('act', { id: 'food:next' }).then(() => { ready = true; });
    if (!calm && list.length > 1) {
      S.hold = Date.now() + 9000;
      let n = Math.floor(Math.random() * list.length);
      for (let ms = 46; ms < 230 || (!ready && ms < 1200); ms *= 1.14) {
        n = (n + 1) % list.length;
        doc.querySelectorAll('[data-pick]').forEach((el) => { el.textContent = list[n]; el.classList.add('roll'); });
        await new Promise((r) => later(r, ms));
      }
      S.hold = 0;
    }
    S.rolling = false;
    render();
    doc.querySelectorAll('[data-pick]').forEach((el) => { el.textContent = ((M.tools || {}).food || {}).pick || el.textContent; el.classList.remove('roll'); if (el.animate && !calm) el.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }); });
    haptic();
  }

  let soon = 0;
  const patch = async (p, after) => { await call('save', { patch: p }); after(); render(); };
  const foods = (list) => { S.foods = list; render(); patch({ foods: list }, () => { if (S.foods === list) S.foods = null; }); };

  const DO = {
    tab: (d) => tab(d.to),
    page: (d) => push(d.to),
    back: () => pop(),
    add: (d) => add(d.course),
    close: () => close(),
    sheetback: () => open(...S.sheet.from),
    item: (d) => { const x = item(d.id); if (x && x.course) open('course', x.course); else open('item', d.id); },
    hero: () => { const x = M.main.hero; if (x.course) open('course', x.course); else if (x.kind === 'term') tab('class'); else if (x.id) open('item', x.id); },
    course: (d) => { if (d.id) open('course', d.id); },
    stock: (d) => open('stock', d.id, S.sheet && S.sheet.kind === 'theme' ? ['theme', S.sheet.arg] : null),
    theme: (d) => open('theme', Number(d.n)),
    week: (d) => { S.week = Number(d.n); paint('class'); },
    open: (d) => { if (d.url) send('open', { url: d.url }); },
    tick: done,
    undo: () => { if (S.last) delete S.gone[S.last]; S.last = null; $('toast').classList.remove('on'); send('undo'); render(); },
    refresh,
    bikes: () => bikes(true),
    all: () => { S.all = true; paint('notices'); },
    hidden: () => { S.hidden = !S.hidden; paint('notices'); },
    len: (d) => { S.len = Number(d.n); paint('tools'); },
    study: async (d) => { haptic(); const n = Number(d.n) || S.len; await call('act', { id: `study:${n}` }); toast(`開始，${n} 分鐘後叫你`, { kind: 'ok' }); },
    stop: async () => { await call('act', { id: 'study:stop' }); toast('結束了，時間有記下來', { kind: 'ok' }); },
    eat: () => { open('eat'); if (!((M.tools || {}).food || {}).pick) food(); },
    food,
    foods: () => open('foods', null, S.sheet && S.sheet.kind === 'eat' ? ['eat'] : null),
    fooddel: (d) => foods((S.foods || M.tools.food.list).filter((x) => x !== d.id)),
    foodreset: () => patch({ foods: null }, () => { S.foods = null; }),
    style: async () => { haptic(); await call('style'); toast(`換成「${M.style.name}」`, { kind: 'ok', ms: 2000 }); },
    preview: (d) => { toast('正在畫…', { ms: 1600 }); send('preview', { name: d.id }); },
    flag: async (d) => { const k = d.k; S.sw[k] = !(k in S.sw ? S.sw[k] : M.settings.flags[k]); haptic(); render(); const r = await call('flag', { key: k }); delete S.sw[k]; render(); if (r && r.ok === false) toast(r.message, { kind: 'bad', ms: 6000 }); },
    sw: (d) => {
      const k = d.k;
      S.off = S.off || { ...M.settings.off };
      if (S.off[k]) delete S.off[k]; else S.off[k] = true;
      S.sw[k] = !S.off[k];
      haptic();
      render();
      const off = S.off;
      patch({ off: { ...off } }, () => { delete S.sw[k]; if (!Object.keys(S.sw).length) S.off = null; });
    },
    dorm: (d) => { S.dorm = d.id; render(); patch({ dorm: d.id }, () => { S.dorm = null; }); },
    step: (d) => {
      const b = M.settings.walk.find((x) => x.id === d.id);
      S.walk[d.id] = clamp((d.id in S.walk ? S.walk[d.id] : b.min) + Number(d.n), 1, 90);
      paint('settings');
      win.clearTimeout(soon);
      soon = later(() => { const mine = { ...S.walk }; patch({ walk: { ...M.settings.own, ...mine } }, () => { for (const k of Object.keys(mine)) if (S.walk[k] === mine[k]) delete S.walk[k]; }); }, 600);
    },
    walks: () => { S.moreWalk = !S.moreWalk; paint('settings'); },
    clear: async () => { await call('clear'); toast('都回來了', { kind: 'ok' }); },
    update: async () => { if (S.busy.update) return; S.busy.update = true; render(); const r = (await call('update')) || {}; S.busy.update = false; render(); toast(r.message || (r.ok ? '更新好了' : '更新失敗'), { kind: r.ok ? 'ok' : 'bad', ms: 5000 }); },
    siri: () => open('siri'),
    subject: (d) => { const f = S.form; Object.assign(f, { course: f.course === d.id ? null : d.id, name: '', place: '' }); if (d.id === 'other') f.own.key = f.own.key || !!f.key; remake(); if (f.course === 'other') later(() => $('f-name') && $('f-name').focus(), 60); },
    type: (d) => { S.form.type = d.id; if (S.form.course !== 'other') S.form.name = ''; remake(); },
    date: (d) => { Object.assign(S.form, { key: d.id }); S.form.own.key = true; remake(); },
    mode: (d) => { S.form.mode = d.id; S.form.own.mode = true; remake(); },
    save,
  };

  doc.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const fn = DO[el.dataset.a];
    if (fn) Promise.resolve(fn(el.dataset, el)).catch((x) => send('log', { text: `${el.dataset.a}: ${x && x.message}` }));
  });
  let wait = 0;
  doc.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'q') { S.q = el.value; paint('notices'); return; }
    const k = el.dataset && el.dataset.f;
    if (!k || !S.form) return;
    win.clearTimeout(wait);
    if (k === 'text') { const text = el.value; if (text.trim()) wait = later(async () => { const d = await call('parse', { text }); if ($('f-text') && $('f-text').value === text) typed(d); }, 240); return; }
    S.form[k] = el.value;
    if (k === 'key') S.form.own.key = !!el.value;
    wait = later(remake, k === 'key' ? 0 : 160);
  });
  doc.addEventListener('submit', (e) => {
    e.preventDefault();
    const el = $('f-food');
    const name = el ? el.value.trim().slice(0, 20) : '';
    const list = S.foods || M.tools.food.list;
    if (!name) return;
    el.value = '';
    if (list.includes(name)) toast('清單裡已經有了');
    else foods([name, ...list]);
  });
  doc.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.blur && e.target.id !== 'f-food') e.target.blur(); if (e.key === 'Escape') close(); });

  // ------------------------------------------------------------ gestures

  doc.addEventListener('touchstart', () => {}, { passive: true }); // without it iOS never shows :active
  TABS.concat(['notices', 'acts', 'bikes', 'tools', 'settings']).forEach((id) => { const el = $(`p-${id}`); el.addEventListener('scroll', () => { if (here() === id) scrolled(el); }, { passive: true }); });
  doc.addEventListener('touchend', () => { if (S.pull && !S.busy.refresh) { S.pull = 0; haptic(); refresh(); } }, { passive: true });

  pan($('grab'), {
    axis: 'y', ok: (e) => !!S.sheet && !e.target.closest('button'),
    start: () => { stop(); H = $('sheet').offsetHeight || H; },
    move: (d) => setY(d > 0 ? d : (d * 60) / (60 + Math.abs(d))),
    end: (d, v) => { if (d + v * 0.18 > H * 0.42 || v > 900) close(Math.max(v, 0)); else stop = spring(Y, 0, v, setY, null, { response: 0.36, damping: 0.86 }); },
  });
  pan($('edge'), {
    axis: 'x', hold: true, ok: () => !!S.page && S.tab === 'more',
    start: () => { slide(); paint('more'); },
    move: (d) => shift(Math.max(0, d), win.innerWidth),
    end: (d, v) => { const w = win.innerWidth; if (d + v * 0.18 > w * 0.42) pop(Math.max(0, d), v); else slide = spring(Math.max(0, d), 0, v, (x) => S.page && shift(x, w), () => { $('p-more').style.transform = ''; }); },
  });
  $('dim').addEventListener('click', () => close());

  // A finger on a chart: the hour or day under it, with its numbers in the line above.
  let plot = null;
  function scrub(x) {
    const r = plot.getBoundingClientRect();
    const rd = plot.previousElementSibling; // the line above the chart
    if (!rd || !r.width) return;
    if (plot._rd == null) plot._rd = rd.innerHTML;
    const near = (xs, at) => xs.reduce((b, q, i) => (Math.abs(q - at) < Math.abs(xs[b] - at) ? i : b), 0);
    const id = plot.dataset.plot;
    let i = 0;
    if (id === 'hours') {
      const l = M.weather.hours;
      const w = S.w - 64;
      const xs = D.hourXs(l.length, w);
      i = near(xs, ((x - r.left) * w) / r.width);
      const g = plot.querySelector('.cur');
      g.style.display = '';
      g.setAttribute('transform', `translate(${xs[i]} 0)`);
      g.lastElementChild.setAttribute('cy', D.dayY(l, i));
      rd.innerHTML = V.hourText(l[i]).html;
    } else {
      const q = M.stocks.quotes[id];
      const v = q.pts.map((p) => p[1]);
      const xs = v.map((_, k) => 16 + ((r.width - 32) * k) / (v.length - 1));
      i = near(xs, x - r.left);
      const lo = Math.min(...v);
      const hi = Math.max(...v);
      const c = plot.querySelector('.pc');
      c.style.display = 'block';
      c.style.left = `${xs[i]}px`;
      c.firstElementChild.style.top = `${16 + 138 * (hi === lo ? 0.5 : (hi - v[i]) / (hi - lo))}px`;
      rd.innerHTML = K.h`<b>${q.pts[i][0]}</b><b class="num">${v[i].toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>`.html;
    }
    if (plot._i !== i) { plot._i = i; haptic(); }
  }
  const lift = () => { if (!plot) return; const c = plot.querySelector('.cur, .pc'); if (c) c.style.display = 'none'; if (plot._rd != null && plot.previousElementSibling) plot.previousElementSibling.innerHTML = plot._rd; plot._rd = null; plot = null; S.hold = 0; };
  doc.addEventListener('pointerdown', (e) => { const el = e.target.closest && e.target.closest('.plot'); if (!el) return; plot = el; S.hold = Date.now() + 60000; scrub(e.clientX); });
  doc.addEventListener('pointermove', (e) => { if (plot) scrub(e.clientX); });
  doc.addEventListener('pointerup', lift);
  doc.addEventListener('pointercancel', lift);

  // The keyboard covers the page instead of shrinking it: lift the sheet above it.
  const vv = win.visualViewport;
  if (vv) {
    const fit = () => {
      const kb = Math.max(0, Math.round(win.innerHeight - vv.height - vv.offsetTop));
      doc.documentElement.style.setProperty('--kb', `${kb > 80 ? kb : 0}px`);
      $('sheet').classList.toggle('kb', kb > 80);
      if (kb > 80) { win.scrollTo(0, 0); const a = doc.activeElement; if (a && a.scrollIntoView && $('body').contains(a)) a.scrollIntoView({ block: 'center' }); }
    };
    vv.addEventListener('resize', fit);
  }
  win.addEventListener('resize', () => { const w = Math.min(win.innerWidth, 640); if (w && w !== S.w) { S.w = w; render(); } fx.kind = '-'; sky(); }); // the page is loaded before it has a size

  // ------------------------------------------------------------ the sky behind the weather page

  const fx = { id: 0, kind: '' };
  function sky() {
    const w = M.weather;
    const k = w && w.ok ? w.sky : null;
    $('sky').className = k ? `${k.time} ${k.mood}` : 'off';
    const kind = !k || calm || S.tab !== 'weather' || S.sheet || doc.hidden ? '' : /rain|storm/.test(k.mood) ? 'rain' : k.time === 'night' && /clear|cloudy/.test(k.mood) ? 'stars' : '';
    if (kind === fx.kind) return;
    fx.kind = kind;
    win.cancelAnimationFrame(fx.id);
    const c = $('fx');
    const g = c.getContext && c.getContext('2d');
    if (!g) return;
    const [W, T] = [win.innerWidth, win.innerHeight];
    c.width = W * 2;
    c.height = T * 2;
    g.scale(2, 2);
    if (!kind) return;
    const many = Array.from({ length: kind === 'rain' ? 80 : 90 }, () => ({ x: Math.random() * W * 1.2, y: Math.random() * T, z: 0.4 + Math.random() * 0.6, p: Math.random() * 6.3 }));
    let last = 0;
    const step = (t) => {
      fx.id = win.requestAnimationFrame(step);
      if (kind === 'stars' && t - last < 66) return; // slow twinkling needs no more
      const dt = Math.min(40, t - last || 16);
      last = t;
      g.clearRect(0, 0, W, T);
      for (const d of many) {
        if (kind === 'rain') {
          d.y += d.z * dt * 1.05;
          d.x -= d.z * dt * 0.16;
          if (d.y > T) { d.y = -20; d.x = Math.random() * W * 1.2; }
          g.strokeStyle = `rgba(200,225,255,${0.1 + 0.2 * d.z})`;
          g.lineWidth = d.z * 1.3;
          g.beginPath();
          g.moveTo(d.x, d.y);
          g.lineTo(d.x - 2.6 * d.z, d.y + 17 * d.z);
          g.stroke();
        } else {
          g.fillStyle = `rgba(255,255,255,${(0.18 + 0.6 * d.z * Math.abs(Math.sin(t / 1900 + d.p))).toFixed(2)})`;
          g.beginPath();
          g.arc(d.x, d.y * 0.72, d.z * 1.1, 0, 6.3);
          g.fill();
        }
      }
    };
    fx.id = win.requestAnimationFrame(step);
  }

  // ------------------------------------------------------------ time goes on

  // Something the page counted down to has happened, a new day began, or the data got old.
  function old() {
    const t = now();
    const c = (M.classes || {}).top;
    const list = [M.main && M.main.hero.at, M.leave && M.leave.at, M.leave && M.leave.start, M.ticket && M.ticket.at, M.tools && M.tools.study.to, c && (c.on ? c.to : c.live ? c.from : null)];
    return clock(t).key !== M.today || t - M.now > 15 * 60000 || list.some((x) => x && x > M.now && x + 1000 < t);
  }
  let beat = 0;
  function loop() {
    if (!doc.hidden) {
      beat += 1;
      tick($(`in-${here()}`));
      if (S.sheet) tick($('body'));
      const y = (M.tools || {}).study;
      if (y && y.on && y.to <= now() && S.rang !== y.to) { S.rang = y.to; toast(`${y.min} 分鐘到了，休息一下`, { kind: 'ok', ms: 8000 }); }
      if (Date.now() - S.asked > 20000 && old()) { S.asked = Date.now(); send('stale'); }
      if (beat % 20 === 0) render();
    }
    later(loop, 1000 - (now() % 1000) + 5);
  }
  doc.addEventListener('visibilitychange', () => { sky(); if (!doc.hidden) { render(); if (old()) { S.asked = Date.now(); send('stale'); } } });
  win.addEventListener('error', (e) => send('log', { text: String(e.message) }));

  // ------------------------------------------------------------ script → page

  const HUD = {
    ok: true,
    next(fn) { waiter = fn; flush(); },
    reply(n, value) { const f = waits[n]; delete waits[n]; if (f) f(value); },
    update(model) { M = model; render(); },
    picture(name, uri) { const el = $('pics'); el.sheet.insertRule(`.pic-${slug(name)}{background-image:url("${uri}");opacity:1!important}`, el.sheet.cssRules.length); },
    toast: (text, kind) => toast(text, { kind }),
    state: S,
  };

  for (const [name, uri] of Object.entries(boot.pics || {})) HUD.picture(name, uri);
  const want = LINKS[boot.tab] || boot.tab;
  if (TABS.includes(want)) S.tab = want;
  else if (NAMES[want]) Object.assign(S, { tab: 'more', page: want });
  if (S.page === 'bikes') bikes(false);
  render();
  frame();
  if (want === 'add') add();
  loop();
  return HUD;
};
}, {}],

"src/widget/webapp/css.js": [function (module, exports, require) {
'use strict';
// The look of the in-app dashboard: iOS in dark mode, system fonts only. One string, embedded by page.js.
// --sat / --sab are the safe areas, --kb the height of the keyboard (set by client.js).

module.exports = `
:root{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px);--kb:0px;--card:#1c1c1e;--card2:#2c2c2e;--card3:#3a3a3d;--sec:rgba(235,235,245,.66);--ter:rgba(235,235,245,.5);--sep:rgba(120,120,128,.28);--fill:rgba(118,118,128,.26);--blue:#0a84ff;--blu:#58aaff;--red:#ff453a;--orange:#ff9f0a;--yellow:#ffd60a;--green:#30d158;--ease:cubic-bezier(.32,.72,0,1);--pop:cubic-bezier(.34,1.5,.64,1);--num:ui-rounded,"SF Pro Rounded",-apple-system,Inter,"PingFang TC","Noto Sans TC",sans-serif;color-scheme:dark}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html,body{height:100%;background:#000;overscroll-behavior:none}
body{position:fixed;inset:0;overflow:hidden;color:#fff;font:400 17px/1.35 -apple-system,BlinkMacSystemFont,Inter,"PingFang TC","Noto Sans TC",sans-serif;-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
button{all:unset;box-sizing:border-box;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
button:focus-visible{outline:2px solid var(--blu);outline-offset:2px}.fld:focus-within,.find:focus-within{box-shadow:inset 0 0 0 1.500px var(--blu)!important}
[data-a]{cursor:pointer}
input{font:inherit;font-size:17px;color:#fff;background:none;border:0;outline:0;border-radius:0;-webkit-appearance:none;appearance:none;min-width:0;-webkit-user-select:text;user-select:text}
input::placeholder{color:var(--ter)}
.sel{-webkit-user-select:text;user-select:text}
.i{display:block;fill:currentColor;flex:none}.wx{display:block;flex:none;overflow:visible}
b,h1,h2,h3,h4{font-weight:600}small,em,i{font-style:normal;font-size:inherit}
.num{font-family:var(--num);font-variant-numeric:tabular-nums}

/* ---- frame */
#app{position:absolute;inset:0;background:#000;overflow:hidden;transform-origin:50% 0}
.panel{position:absolute;inset:0;overflow-y:scroll;overflow-x:hidden;overscroll-behavior:contain;visibility:hidden;opacity:0;background:#000;scrollbar-width:none;transition:opacity .16s,visibility 0s .16s}
.panel::-webkit-scrollbar{display:none}
.panel.on{visibility:visible;opacity:1;transition:opacity .2s}
.panel.page{opacity:1;z-index:3;transform:translateX(100%);transition:none}
.in{position:relative;z-index:0;min-height:calc(100% + 1px);max-width:640px;margin:0 auto;padding-bottom:calc(var(--sab) + 116px)}
.glow{position:absolute;z-index:-1;left:0;right:0;top:0;height:360px;pointer-events:none;background:radial-gradient(90% 100% at 50% 0,var(--g),transparent 72%);opacity:.3}
#bar{position:absolute;left:0;right:0;top:0;height:calc(var(--sat) + 56px);padding:var(--sat) 16px 0;z-index:5;pointer-events:none;display:flex;align-items:center;justify-content:space-between}
#bar::before{content:"";position:absolute;inset:0 0 -14px;background:linear-gradient(rgba(0,0,0,.9) 40%,rgba(0,0,0,.55) 74%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);-webkit-mask:linear-gradient(#000 74%,transparent);mask:linear-gradient(#000 74%,transparent);opacity:0;transition:opacity .2s}
#bar.solid::before{opacity:1}.wea #bar::before{background:linear-gradient(rgba(8,16,40,.62) 40%,rgba(8,16,40,.36) 74%,transparent)}
#bar span{position:absolute;left:72px;right:72px;text-align:center;font-weight:600;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .3s var(--ease)}
#bar.solid span{opacity:1;transform:none}
#bar button{position:relative;width:44px;height:44px;margin:0 -4px;display:grid;place-items:center;pointer-events:auto}
#bar button i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;transition:transform .16s}
#bar button:active i{transform:scale(.88)}
#plus i{background:linear-gradient(#2f97ff,#0a7bf2);box-shadow:inset 0 .5px 0 rgba(255,255,255,.5),0 4px 14px rgba(10,132,255,.35)}
#back i{background:rgba(72,72,78,.6);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
#back{opacity:0;pointer-events:none!important;transition:opacity .2s}.sub #back{opacity:1;pointer-events:auto!important}
#tabs{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:30px 14px max(calc(var(--sab) - 10px),12px);background:linear-gradient(transparent,rgba(0,0,0,.72) 42%,#000 78%);pointer-events:none}.wea #tabs{background:linear-gradient(transparent,rgba(5,10,28,.5) 50%,rgba(5,10,28,.82))}
#tabs nav{position:relative;display:flex;height:64px;max-width:440px;margin:0 auto;padding:4px;border-radius:32px;background:rgba(46,46,50,.68);-webkit-backdrop-filter:blur(26px) saturate(180%);backdrop-filter:blur(26px) saturate(180%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16),inset 0 1px .5px rgba(255,255,255,.12),0 10px 34px rgba(0,0,0,.55);pointer-events:auto}
#tabs button{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:28px;font-size:11px;font-weight:600;color:rgba(235,235,245,.72);transition:color .2s,transform .16s}
#tabs button:active{transform:scale(.93)}#tabs button.on{color:var(--blu)}
#tabs nav>i{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/5);border-radius:28px;background:rgba(255,255,255,.12);transition:transform .45s var(--ease)}
#ptr{position:absolute;left:0;right:0;top:calc(var(--sat) + 14px);z-index:4;display:grid;place-items:center;opacity:0;pointer-events:none}
#ptr i{width:26px;height:26px;border-radius:50%;border:3px solid rgba(255,255,255,.28);border-top-color:#fff}
#ptr.spin{opacity:1!important}#ptr.spin i{animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* ---- pieces */
.lt{position:relative;padding:calc(var(--sat) + 9px) 72px 14px 20px;min-height:calc(var(--sat) + 76px)}
.lt p{font-size:14px;line-height:19px;min-height:19px;font-weight:600;color:var(--sec);display:flex;align-items:center;gap:8px;white-space:nowrap}
.lt h1{font-size:34px;line-height:41px;font-weight:700;letter-spacing:-.4px}
.page .lt{padding-top:calc(var(--sat) + 58px)}.page .lt p{min-height:0}
.sh{display:flex;align-items:baseline;gap:8px;margin:26px 20px 10px}.sh h2{font-size:21px;font-weight:700;letter-spacing:-.2px}.sh small{font-size:14px;font-weight:500;color:var(--sec)}.sh button{margin-left:auto;color:var(--blu);font-size:16px;padding:6px 0 6px 12px}
.card{position:relative;background:var(--card);border-radius:24px;margin:0 16px 12px;padding:16px;overflow:hidden}
.card.flat{padding:0}
.sorry{display:grid;justify-items:center;gap:6px;text-align:center;padding:30px 24px;color:var(--sec);font-size:15px}.sorry b{color:#fff;font-size:17px}.sorry .i{color:var(--ter);margin-bottom:4px}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 16px;border-radius:18px;background:var(--fill);color:#fff;font-size:15px;font-weight:600;transition:transform .16s,background .16s}.pill:active{transform:scale(.95);background:rgba(118,118,128,.42)}.sorry .pill{margin-top:8px;min-height:44px;border-radius:22px;padding:0 20px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:26px;background:var(--card3);font-size:17px;font-weight:600;text-align:center;transition:transform .16s,filter .16s,opacity .2s}.btn:active{transform:scale(.97);filter:brightness(1.15)}.btn.main{background:linear-gradient(#2f97ff,#0a7bf2)}.btn[disabled]{opacity:.42;pointer-events:none}.btns{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px;margin-top:16px}
.bdg{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--tb);color:var(--tc);flex:none}
.t-red{--tc:#ff7a70;--tb:rgba(255,69,58,.2)}.t-orange{--tc:#ffb340;--tb:rgba(255,159,10,.19)}.t-blue{--tc:#58aaff;--tb:rgba(10,132,255,.22)}.t-green{--tc:#4be07a;--tb:rgba(48,209,88,.18)}.t-pink{--tc:#ff8fb0;--tb:rgba(255,100,130,.18)}.t-sec{--tc:rgba(235,235,245,.78);--tb:rgba(118,118,128,.24)}.t-gray{--tc:rgba(235,235,245,.6);--tb:rgba(118,118,128,.18)}
.it{position:relative;display:flex;align-items:stretch;min-height:60px;transition:height .34s var(--ease),opacity .24s;overflow:hidden}
.it+.it::before,.li+.li::before{content:"";position:absolute;left:60px;right:0;top:0;height:.5px;background:var(--sep)}
.ck{width:58px;flex:none;display:grid;place-items:center;padding-left:4px}
.ck>i{width:27px;height:27px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--tc);opacity:.95;display:grid;place-items:center;transition:background .18s,transform .3s var(--pop)}.ck>i .i{opacity:0;transform:scale(.4);color:#000;transition:transform .3s var(--pop),opacity .12s}
.ck.t-sec>i,.ck.t-gray>i{box-shadow:inset 0 0 0 2px rgba(235,235,245,.42)}
button.ck:active>i{transform:scale(.86)}.ck.on>i{background:var(--green);box-shadow:none}.ck.on>i .i{opacity:1;transform:none}.it.bye .tx{opacity:.45}
.tx{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:10px 16px 10px 0;transition:opacity .2s}.tx:active{opacity:.6}
.ti{flex:1;min-width:0}.ti b{display:block;font-size:17px;line-height:1.3;font-weight:500;overflow-wrap:anywhere;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.ti small{display:block;font-size:14px;color:var(--sec);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt{flex:none;text-align:right;color:var(--tc);font-size:13px;line-height:1.25;max-width:38%}.rt.t-sec{color:#fff}.rt b{font-size:19px;font-weight:600}.rt b+em{font-size:14px;margin-left:2px}.rt b.w{font-size:15px}.rt small{display:block;color:var(--sec);font-size:13px}
.li{position:relative;display:flex;align-items:center;gap:12px;min-height:54px;padding:9px 16px;width:100%}.li>.g{width:31px;height:31px;border-radius:9px;display:grid;place-items:center;flex:none;color:#fff;background:var(--gc,#636366)}button.li:active{background:rgba(118,118,128,.2)}.li .ti b{font-weight:400}.li .ti small{white-space:normal}.li>.i{color:var(--ter)}.li .v{color:var(--sec);font-size:16px}.li.blue .ti b{color:var(--blu)}.li.no::before,.li.no+.li::before{left:16px}
.sw{flex:none;width:51px;height:31px;border-radius:16px;background:rgba(120,120,128,.36);position:relative;transition:background .25s}.sw::after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:14px;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.25);transition:transform .32s var(--ease),width .2s}.sw.on{background:var(--green)}.sw.on::after{transform:translateX(20px)}.li:active .sw::after{width:31px}.li:active .sw.on::after{transform:translateX(16px)}
.seg{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:rgba(118,118,128,.24);border-radius:13px;padding:2px;height:40px}.seg button::after,.sp button::after{content:"";position:absolute;inset:-6px 0}.seg button{position:relative;display:grid;place-items:center;font-size:15px;font-weight:500;padding:0 13px;text-align:center;color:rgba(255,255,255,.86)}.seg button.on{font-weight:600;color:#fff}.seg>i{position:absolute;top:2px;bottom:2px;left:2px;width:calc((100% - 4px)/var(--n));border-radius:11px;background:#636368;box-shadow:0 2px 8px rgba(0,0,0,.25);transition:transform .32s var(--ease)}
.note{margin:10px 22px 0;font-size:13px;line-height:1.45;color:var(--sec)}
.pb{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden}.pb>i{display:block;height:100%;border-radius:3px;background:var(--pc,#fff);transition:width 1s linear}

/* ---- 重點 */
.hero{position:relative;display:flex;flex-direction:column;min-height:calc(var(--sat) + 486px)}
.art{position:absolute;left:0;right:0;top:0;height:100%;overflow:hidden;transform-origin:50% 0;will-change:transform;-webkit-mask:linear-gradient(#000 58%,transparent 97%);mask:linear-gradient(#000 58%,transparent 97%)}
.art .scene,.pic{position:absolute;inset:0;width:100%;height:100%}.pic{background-size:cover;background-position:50% 0;opacity:0;transition:opacity .6s}.turn .scene,.turn .pic{transform:rotate(180deg)}.wave .scene{opacity:.55}.soft{position:absolute;inset:-40px;filter:blur(26px) saturate(1.25)}.pic.fit{height:80%;-webkit-mask:linear-gradient(#000 66%,transparent);mask:linear-gradient(#000 66%,transparent)}.px{image-rendering:pixelated}
.scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.05) 26%,rgba(0,0,0,.02) 38%,rgba(0,0,0,.58) 68%,#000 98%)}
.front{position:absolute;right:14px;top:calc(var(--sat) + 92px);width:148px;height:148px;background-size:contain;background-position:50% 100%;background-repeat:no-repeat;opacity:0;transition:opacity .6s}.f-play{width:126px;height:126px;right:22px;border-radius:16px;background-size:cover;box-shadow:0 16px 44px rgba(0,0,0,.5)}
.hero .lt p,.hero .lt h1{text-shadow:0 1px 12px rgba(0,0,0,.55)}.hero .lt p{color:rgba(255,255,255,.9)}.gl{display:flex;align-items:center;gap:4px}
.hb{position:relative;margin-top:auto;padding:30px 20px 18px;display:block;width:100%}
.tag{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 8px;border-radius:14px;font-size:14px;font-weight:600;background:rgba(20,20,24,.5);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2);color:#fff}.tag .i{color:var(--tc)}
.big{font:700 88px/1 var(--num);font-variant-numeric:tabular-nums;letter-spacing:-3px;margin:8px 0 4px -3px;text-shadow:0 4px 30px rgba(0,0,0,.4);display:flex;align-items:baseline;gap:6px}.big em{font:700 30px/1 var(--num);letter-spacing:0}.big.cjk{font-size:70px;letter-spacing:-1px}
.hb h2{font-size:27px;line-height:1.2;font-weight:700;letter-spacing:-.2px;text-shadow:0 2px 16px rgba(0,0,0,.5);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere}
.hb p{font-size:16px;color:rgba(255,255,255,.82);margin-top:3px}
.cd{display:flex;align-items:center;gap:12px;margin-top:14px;height:44px;padding:0 16px;border-radius:22px;background:rgba(255,255,255,.13);-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2)}.cd b{font-size:20px;font-weight:700}.cd span{font-size:15px;color:rgba(255,255,255,.85);margin-left:-5px;white-space:nowrap}.cd .pb{flex:1}.hb.t-red{--pc:#ff6259}.hb.t-orange{--pc:#ffb340}.hb.t-blue{--pc:#58aaff}
.okb{position:absolute;right:20px;top:34px;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:transform .16s}.okb:active{transform:scale(.9)}
.lv{position:relative;margin:2px 16px 8px;width:auto;display:block;border-radius:24px;padding:13px 14px;background:rgba(14,14,18,.62);-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2),0 10px 30px rgba(0,0,0,.3)}.lv>div{display:flex;align-items:center;gap:12px}.lv .w{width:44px;height:44px;border-radius:50%;background:linear-gradient(#ffc24b,#ff9500);color:#201300;display:grid;place-items:center;flex:none}.lv.late .w{background:linear-gradient(#ff7a6b,#ff3b30);color:#fff}.lv b{display:block;font-size:18px;font-weight:700}.lv small{display:block;font-size:14px;color:rgba(255,255,255,.8)}.lv .c{margin-left:auto;text-align:right;flex:none}.lv .c b{font-size:22px}.way{margin-top:11px;font-size:13px;font-weight:600;color:rgba(255,255,255,.85);gap:9px!important}.way i{flex:1;height:4px;background:radial-gradient(circle,#ffc24b 1.700px,transparent 2px) 0 50%/9px 4px repeat-x}.way u{width:9px;height:9px;border-radius:50%;background:#fff;text-decoration:none;flex:none}.way u+i+u{background:#ffc24b}
.tk{position:relative;margin:2px 16px 10px;display:flex;width:auto;color:#1d1b18;filter:drop-shadow(0 8px 18px rgba(0,0,0,.4))}.tk .a,.tk .b{--c:#fbf6ec;padding:13px 16px 13px 18px;background:radial-gradient(circle at 100% 0,transparent 8px,var(--c) 8.500px) top/100% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 8px,var(--c) 8.500px) bottom/100% 51% no-repeat}.tk .a{flex:1;min-width:0;border-radius:16px 0 0 16px;overflow:hidden}.tk .b{--c:#ff7a1a;color:#fff;width:104px;flex:none;border-radius:0 16px 16px 0;padding:13px 8px;display:grid;align-content:center;justify-items:center;text-align:center;font-size:13px;font-weight:600;background:radial-gradient(circle at 0 0,transparent 8px,var(--c) 8.500px) top/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 8px,var(--c) 8.500px) bottom/100% 51% no-repeat;position:relative}.tk .b::before{content:"";position:absolute;left:-1px;top:12px;bottom:12px;border-left:2px dotted rgba(29,27,24,.4)}.tk .b b{font-size:19px;font-weight:800}.tk .h{display:flex;gap:8px;font-size:14px;font-weight:600;color:#6a6259}.tk .h b{color:#c94808;font-weight:800}.tk .m{display:flex;align-items:baseline;gap:10px;white-space:nowrap}.tk .m b{font-size:36px;line-height:1.15;font-weight:800;letter-spacing:-1px}.tk .m span{font-size:18px;font-weight:700}.tk .f{display:flex;gap:7px;font-size:14px;font-weight:700;margin-top:4px}.tk .f span{background:#eadfcb;border-radius:7px;padding:2px 9px}
.qa{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 16px}.qa button{height:88px;border-radius:24px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font-size:13px;font-weight:600;text-align:center;transition:transform .18s,background .18s}.qa button:active{transform:scale(.94);background:var(--card2)}.qa button>span{white-space:nowrap}.qa .bdg{width:38px;height:38px}.qa .ring{margin:-1px}
.rg{position:relative;display:grid;place-items:center}.rg>b{position:absolute}

/* ---- 課表 */
.term{display:flex;gap:3px;margin:0 20px 14px}.term i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.13)}.term i.d{background:rgba(255,255,255,.44)}.term i.n{background:var(--blue);box-shadow:0 0 10px rgba(10,132,255,.8)}.term i.e{background:rgba(255,69,58,.45)}.term i.e.d{background:rgba(255,69,58,.8)}.term i.e.n{background:var(--red);box-shadow:0 0 12px rgba(255,69,58,.9)}
.now{display:block;width:calc(100% - 32px);color:#fff;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 62%,#101014),color-mix(in srgb,var(--c) 26%,#101014));box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--c) 60%,transparent),0 12px 34px color-mix(in srgb,var(--c) 22%,transparent);--pc:#fff}.now.lt1{background:linear-gradient(150deg,color-mix(in srgb,var(--c) 45%,#101014),color-mix(in srgb,var(--c) 20%,#101014))}.now .r{display:flex;align-items:center;justify-content:space-between;font-size:15px;font-weight:600}.now .r b{font-size:22px;font-weight:700}.now .r .l{display:flex;align-items:center;gap:7px}.now .r .l::before{content:"";width:8px;height:8px;border-radius:50%;background:#fff}.now.on .r .l::before{animation:beat 2s infinite}@keyframes beat{50%{opacity:.3}}.now h3{font-size:26px;font-weight:700;margin:8px 0 1px;letter-spacing:-.2px}.now p{font-size:16px;color:rgba(255,255,255,.88)}.now .pb{margin:13px 0 6px}.now .k{display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:rgba(255,255,255,.85)}
.wh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:10px}.wh b{font-size:17px}.wh small{color:var(--sec);font-size:14px;margin-left:7px}.wh .seg{width:136px;height:36px}.wh .seg button{font-size:14px;padding:0}
.tt{display:grid;grid-template-columns:28px repeat(5,minmax(0,1fr));gap:0 5px;margin:0 -4px 0 -6px}.tt .d{text-align:center;font-size:13px;font-weight:600;color:var(--sec);padding-bottom:8px}.tt .d b{display:grid;place-items:center;width:32px;height:32px;margin:1px auto 0;border-radius:50%;font:600 18px/1 var(--num);color:#fff}.tt .d.today{color:var(--blu)}.tt .d.today b{background:var(--blue)}.tt .d.past b{color:var(--sec)}.tt .d i{display:block;width:5px;height:5px;border-radius:50%;margin:2px auto -7px;background:var(--red)}
.ax{position:relative}.ax span{position:absolute;right:1px;transform:translateY(-50%);font:500 12px/1 var(--num);color:var(--sec);font-variant-numeric:tabular-nums}.ax span.n{color:#ff6b61;font-weight:700;background:var(--card);padding:2px 0;z-index:3}
.co{position:relative;border-radius:13px;background:rgba(255,255,255,.035)}.co.today{background:rgba(10,132,255,.13)}.co.off{background:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 5px,rgba(255,255,255,.02) 5px 11px);display:grid;place-items:center}.co.off span{writing-mode:vertical-rl;letter-spacing:3px;font-size:14px;font-weight:600;color:var(--sec);max-height:96%}
.bk{position:absolute;left:0;right:0;border-radius:12px;padding:8px 4px 8px 7px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;overflow:hidden;background:linear-gradient(168deg,color-mix(in srgb,var(--c) 50%,#131316),color-mix(in srgb,var(--c) 25%,#131316));box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--c) 55%,transparent);transition:transform .16s,filter .16s}.bk:active{transform:scale(.95);filter:brightness(1.25)}.bk b{font-size:16px;line-height:1.24;font-weight:700}.bk em{font:600 13px/1.2 var(--num);color:color-mix(in srgb,var(--c) 38%,#fff);display:block}.bk em u{display:block;text-decoration:none;color:#fff;font-weight:700}
.bk.past{opacity:.62}.bk.live{background:linear-gradient(168deg,var(--c),color-mix(in srgb,var(--c) 66%,#000));box-shadow:0 6px 24px color-mix(in srgb,var(--c) 48%,transparent);z-index:1}.bk.live em{color:#fff}.bk.live.lt1,.bk.live.lt1 em,.bk.live.lt1 u{color:#16140a}.bk.ex{box-shadow:inset 0 0 0 2px var(--red)}
.nl{position:absolute;left:0;right:-1px;height:2px;margin-top:-1px;background:#ff453a;border-radius:1px;z-index:2;pointer-events:none}.nl::before{content:"";position:absolute;left:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:#ff453a}
.wait{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:18px;background:linear-gradient(150deg,#1b3f86,#1a1f4a);padding:20px}.wait .rg>b{font-size:44px;font-weight:700;letter-spacing:-1px}.wait h3{font-size:24px;font-weight:700}.wait p{color:rgba(255,255,255,.82);font-size:16px}
.db{width:46px;flex:none;text-align:center;border-radius:13px;background:rgba(118,118,128,.22);padding:6px 0 5px;line-height:1.1}.db b{display:block;font:700 16px/1.15 var(--num);letter-spacing:-.3px}.db small{font-size:12px;color:var(--sec)}.db.hot{background:rgba(255,159,10,.2)}.db.hot b,.db.hot small{color:#ffb84d}
.dl{display:flex;align-items:center;gap:13px;padding:10px 16px;min-height:62px;position:relative;width:100%}.dl+.dl::before{content:"";position:absolute;left:75px;right:0;top:0;height:.5px;background:var(--sep)}button.dl:active{background:rgba(118,118,128,.2)}.dl .ti b{font-size:16px}.dl .ti small{white-space:normal}.dl .x{flex:none;font-size:15px;font-weight:600;color:var(--sec);text-align:right}.dl .x.hot{color:#ffb340}.dl .x.new{color:var(--blu)}

/* ---- 台股 */
.up{--q:#ff6a60;--qb:255,69,58}.down{--q:#3ddc6c;--qb:48,209,88}.flat{--q:rgba(235,235,245,.7);--qb:142,142,147}
.q2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 16px 12px}.qt{position:relative;border-radius:24px;padding:15px 15px 13px;background:linear-gradient(180deg,rgba(var(--qb),.2),rgba(var(--qb),.05) 70%),var(--card);display:flex;flex-direction:column;overflow:hidden;min-height:190px;transition:transform .18s}.qt:active{transform:scale(.97)}.qt>b{font-size:15px}.qt .p{font:700 27px/1.15 var(--num);font-variant-numeric:tabular-nums;letter-spacing:-.8px;margin-top:4px;white-space:nowrap}.qt .c{display:flex;gap:7px;align-items:baseline;font:600 16px/1.3 var(--num);color:var(--q);font-variant-numeric:tabular-nums}.qt .c small{font-size:14px}.qt .spark{margin:10px -15px 8px;width:calc(100% + 30px);flex:1}.qt .z{margin-top:auto}
.dr{position:relative;height:4px;border-radius:2px;background:rgba(255,255,255,.18);margin:2px 0 6px}.dr i{position:absolute;top:-3px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px var(--card)}.dk{display:flex;justify-content:space-between;font:500 12px/1.2 var(--num);color:var(--sec);font-variant-numeric:tabular-nums}
.heat{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:0 16px}.heat button{grid-column:span 2;border-radius:18px;padding:11px 12px;min-height:92px;display:flex;flex-direction:column;justify-content:space-between;transition:transform .18s;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.1)}.heat button:active{transform:scale(.95)}.heat .w3{grid-column:span 3}.heat b{font-size:14px;line-height:1.25}.heat .num{font-size:21px;font-weight:700;letter-spacing:-.4px}.heat .w3 .num{font-size:25px}.heat small{font-size:12px;color:rgba(255,255,255,.86);display:block}
.qr{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 64px 92px;align-items:center;gap:10px;padding:10px 16px;min-height:62px;width:100%}.qr+.qr::before{content:"";position:absolute;left:16px;right:0;top:0;height:.5px;background:var(--sep)}.qr:active{background:rgba(118,118,128,.2)}.qr b{display:block;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qr small{font-size:13px;color:var(--sec)}.qr .e{text-align:right}.qr .e b{font-family:var(--num);font-variant-numeric:tabular-nums}.qp{display:inline-block;min-width:78px;text-align:center;border-radius:8px;padding:2px 7px;background:rgba(var(--qb),.24);color:var(--q);font:600 14px/1.35 var(--num);font-variant-numeric:tabular-nums}
.mv{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 16px 0}.mv>div{background:var(--card);border-radius:22px;padding:12px 0 6px}.mv h4{font-size:14px;color:var(--sec);padding:0 14px 4px}.mv button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:44px;padding:0 14px;font-size:16px;gap:8px}.mv button:active{opacity:.6}.mv button span:last-child{color:var(--q);font:600 15px var(--num);font-variant-numeric:tabular-nums}
.us{font-size:12px;font-weight:600;border-radius:5px;padding:1px 5px;background:rgba(125,122,255,.24);color:#b3b1ff;margin-right:6px}
.st{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px 8px;margin-top:14px}.st div{font-size:13px;color:var(--sec)}.st b{display:block;color:#fff;font:600 17px/1.3 var(--num);font-variant-numeric:tabular-nums}
.plot{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none;cursor:crosshair}.plot svg{display:block}.pc{position:absolute;top:0;bottom:0;width:1.500px;background:rgba(255,255,255,.75);display:none;pointer-events:none}.pc i{position:absolute;left:-5px;width:11px;height:11px;margin-top:-5.500px;border-radius:50%;background:#fff}

/* ---- 天氣 */
.sky{position:sticky;top:0;height:0;z-index:0}.sky>div{position:absolute;left:0;right:0;top:0;height:100vh;height:100dvh;overflow:hidden;background:linear-gradient(var(--a),var(--b));transition:background .6s}.sky canvas{position:absolute;inset:0;width:100%;height:100%}.sky u{position:absolute;border-radius:50%;filter:blur(34px);background:#fff;opacity:var(--o,.2);animation:drift 60s linear infinite alternate}@keyframes drift{to{transform:translateX(90px)}}
.day{--a:#1257b8;--b:#4c97dd}.day.cloudy{--a:#2a5e9e;--b:#7ea3c4;--o:.3}.day.overcast{--a:#3c4a5d;--b:#74818f;--o:.22}.day.rain{--a:#1d2b3e;--b:#46596e;--o:.12}.day.storm{--a:#131826;--b:#363f55;--o:.1}.day.fog{--a:#4b5662;--b:#7f8991;--o:.3}.night{--a:#040919;--b:#1b2456;--o:.05}.night.cloudy{--a:#080d1e;--b:#26304d;--o:.08}.night.overcast{--a:#0c111c;--b:#2a3141;--o:.08}.night.rain,.night.storm{--a:#070b15;--b:#222b3c;--o:.07}.night.fog{--a:#12161e;--b:#353b45;--o:.12}.dusk{--a:#2b2a6d;--b:#d9694f;--o:.14}.dawn{--a:#2a3a78;--b:#d98c78;--o:.16}.dusk.rain,.dawn.rain,.dusk.storm{--a:#262a48;--b:#6b5160}.off{--a:#17233a;--b:#0a0f1a;--o:0}
#p-weather .in{z-index:1}#p-weather .lt p{color:rgba(255,255,255,.85)}
#p-weather .card{background:rgba(6,14,32,.32);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.14)}#p-weather .card h4{font-size:14px;color:rgba(255,255,255,.8);display:flex;align-items:center;gap:6px;margin-bottom:10px}#p-weather{--sec:rgba(255,255,255,.8);--ter:rgba(255,255,255,.6)}
.wn{position:relative;display:flex;align-items:center;justify-content:space-between;padding:0 22px 20px;text-shadow:0 2px 16px rgba(0,0,0,.2)}.wn .t{font:200 104px/1 -apple-system,Inter,sans-serif;letter-spacing:-5px;margin-left:-5px}.wn p{font-size:20px;font-weight:600;margin-top:4px}.wn small{font-size:16px;font-weight:500;color:rgba(255,255,255,.88);display:block}.wn .wx{margin-right:-4px;filter:drop-shadow(0 8px 22px rgba(0,0,0,.28))}
.um{display:flex;align-items:center;gap:14px}.um .bdg{width:46px;height:46px;background:rgba(255,255,255,.16);color:#fff}.um.need .bdg{background:#0a84ff}.um b{display:block;font-size:19px}.um small{font-size:15px;color:var(--sec)}
.ct{font:500 13px var(--num);fill:rgba(255,255,255,.82);font-variant-numeric:tabular-nums}.ct.b{font-weight:700;fill:#fff}
.rd{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;font-weight:600;min-height:24px;margin-bottom:6px;gap:8px;white-space:nowrap}.rd b{font-size:17px}.rd span{color:var(--sec)}
.lg{display:flex;gap:16px;font-size:13px;color:var(--sec);margin-top:8px;flex-wrap:wrap}.lg span{display:flex;align-items:center;gap:6px}.lg i{width:9px;height:9px;border-radius:3px;background:#5cc0ff}.lg i.u{width:22px;height:6px;background:linear-gradient(90deg,#30d158,#ffd60a,#ff9f0a,#ff453a,#bf5af2)}
.fd{display:grid;grid-template-columns:46px 30px 42px 34px 1fr 34px;align-items:center;gap:8px;min-height:46px;font-size:17px;font-weight:500;position:relative}.fd+.fd::before{content:"";position:absolute;left:0;right:0;top:0;height:.5px;background:rgba(255,255,255,.16)}.fd small{font:600 13px var(--num);color:#8fd6ff}.fd .num{text-align:right}.fd .cool{color:var(--sec)}.fd .tr{height:5px;border-radius:3px;background:rgba(0,0,0,.26);position:relative}.fd .tr i{position:absolute;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#7ccbff,#ffe08a,#ffb84d)}
.w2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 16px 12px}.w2 .card{margin:0}.aq b{font:700 34px/1.1 var(--num)}.aq p{font-size:16px;font-weight:600}.aq small{font-size:13px;color:var(--sec);display:block;margin-top:6px}.aq .g{height:6px;border-radius:3px;margin:12px 0 0;position:relative;background:linear-gradient(90deg,#30d158,#ffd60a 25%,#ff9f0a 45%,#ff453a 60%,#bf5af2 80%,#8a2f4a)}.aq .g i{position:absolute;top:-3px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
.ss{background:linear-gradient(165deg,#2c2263,#b0405f 58%,#ff9b4d)!important;color:#fff}.ss .r{display:flex;justify-content:space-between;gap:14px}.ss .s{font:700 64px/1 var(--num);letter-spacing:-2px}.ss .s em{font-size:20px;letter-spacing:0;margin-left:3px}.ss p{font-size:18px;font-weight:700;margin-top:4px}.ss small{font-size:14px;color:rgba(255,255,255,.9)}.ss .bars{display:flex;align-items:flex-end;gap:9px;height:112px}.ss .bars div{display:grid;justify-items:center;gap:4px;font-size:12px;font-weight:600;color:rgba(255,255,255,.88);text-align:center}.ss .bars i{width:17px;border-radius:6px;background:rgba(255,255,255,.42)}.ss .bars .on{color:#fff}.ss .bars .on i{background:#fff}.ss .bars b{font:700 12px var(--num)}
.sn{display:flex;justify-content:space-between;font-size:15px;color:var(--sec)}.sn b{display:block;color:#fff;font:600 20px var(--num)}

/* ---- 更多 and its pages */
.mo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 16px}.mo button{position:relative;border-radius:24px;padding:15px;min-height:132px;display:flex;flex-direction:column;background:var(--card);overflow:hidden;transition:transform .18s}.mo button:active{transform:scale(.97)}.mo .wide{grid-column:span 2}.mo .top{display:flex;align-items:center;justify-content:space-between}.mo .g{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--gc);box-shadow:inset 0 .5px 0 rgba(255,255,255,.35)}.mo h3{font-size:19px;font-weight:700;margin-top:auto;padding-top:12px}.mo p{font-size:15px;color:var(--sec);line-height:1.35;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.mo .n{font-size:14px;font-weight:700;background:var(--red);border-radius:13px;min-width:26px;height:26px;padding:0 8px;display:grid;place-items:center}.mo .ln{display:flex;gap:9px;font-size:15px;color:var(--sec);margin-top:5px;width:100%;min-width:0}.mo .ln b{flex:none;color:#ffb340;font-family:var(--num);font-variant-numeric:tabular-nums}.mo .ln b.f{color:var(--blu)}.mo .ln span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mo .mini{display:flex;align-items:flex-end;gap:5px;height:40px}.mo .mini i{width:9px;border-radius:4px;background:rgba(255,159,10,.4);min-height:4px}.mo .mini i.on{background:var(--orange)}.mo .low{min-height:0;flex-direction:row;align-items:center;gap:14px}.mo .low h3{margin:0;padding:0}.mo .low .ti{min-width:0}
.find{display:flex;align-items:center;gap:8px;margin:0 16px 4px;height:44px;border-radius:22px;padding:0 14px;background:var(--fill)}.find .i{color:var(--ter)}.find input{flex:1;height:100%}
.nt b{font-size:16px!important;-webkit-line-clamp:3!important}.dotn{width:9px;height:9px;border-radius:50%;background:var(--blue);flex:none;margin-left:-2px}.dl.pl{padding-left:20px}.dl.pl+.dl.pl::before{left:40px}.dl.pl .o{width:9px;flex:none}
.bi{display:grid;grid-template-columns:64px 1fr auto;align-items:center;gap:14px;padding:12px 16px;position:relative}.bi+.bi::before{content:"";position:absolute;left:94px;right:0;top:0;height:.5px;background:var(--sep)}.bi .n{font:700 34px/1 var(--num);text-align:center}.bi .n small{display:block;font:500 12px/1.4 -apple-system,Inter,sans-serif;color:var(--sec)}.bi b{font-size:17px}.bi .pb{margin-top:8px;height:5px;--pc:var(--green)}.bi.low .n{color:#ffb340}.bi.low .pb{--pc:#ff9f0a}.bi.old{opacity:.5}.bi>small{font-size:13px;color:var(--sec);text-align:right}.bi u{color:var(--yellow);text-decoration:none;margin-right:4px}
.sy{display:grid;justify-items:center;padding:22px 16px 18px}.sy .rg>div{position:absolute;text-align:center}.sy .rg .num{font-size:54px;font-weight:700;letter-spacing:-1.500px;line-height:1.1}.sy .rg small{font-size:15px;color:var(--sec)}.sy .btns{width:100%;margin-top:18px}
.wb{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;height:104px;margin-top:4px}.wb div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;font-size:13px;color:var(--sec)}.wb i{width:100%;max-width:26px;border-radius:7px;background:rgba(255,159,10,.42);min-height:4px}.wb .on{color:#fff;font-weight:600}.wb .on i{background:var(--orange)}.wb b{font:600 12px var(--num);color:#fff}
.wt{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}.wt b{font-size:17px}.wt small{font-size:14px;color:var(--sec)}
.fo{background:linear-gradient(150deg,#1f5f3a,#14301f);text-align:center;padding:22px 16px 16px}.fo>small{font-size:15px;color:rgba(255,255,255,.85);font-weight:600}.fo .pick{font-size:36px;line-height:1.2;font-weight:700;min-height:88px;display:grid;place-items:center;letter-spacing:-.3px;overflow-wrap:anywhere}.fo .pick.roll{filter:blur(1.200px);opacity:.86}.fo .btn{background:rgba(255,255,255,.18)}
.ga{background:#1b1035;box-shadow:inset 0 0 0 2px rgba(190,133,255,.35)}.ga .r{display:flex;align-items:center;gap:12px}.ga .lv1{font:800 26px/1 var(--num);color:#ffd23f}.ga .xp{flex:1}.ga .xp .pb{height:14px;border-radius:4px;background:#0a0518;box-shadow:inset 0 0 0 2px #fff;padding:3px}.ga .xp .pb i{border-radius:1px;background:repeating-linear-gradient(90deg,#3be57d 0 7px,#22b85d 7px 9px)}.ga .xp small{font:600 13px var(--num);color:#d6c8ff;display:block;margin-top:4px}.ga .fl{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600}.ga .fl b{font:800 22px var(--num)}.lo{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}.lo div{background:#0f0823;border-radius:14px;box-shadow:inset 0 0 0 1.500px #4c3a86;display:grid;justify-items:center;align-content:center;gap:5px;padding:11px 3px 9px;min-height:100px;text-align:center}.lo b{font-size:13px;line-height:1.2}.lo small{font-size:12px;color:#c9bbf0;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.lo .q{box-shadow:inset 0 0 0 1.500px #ffd23f}.lo .q small{color:#ffd23f}.lo .e{opacity:.4;border:0}
.sg{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 12px}.sg button{display:grid;gap:6px;justify-items:center;font-size:13px;font-weight:500;transition:transform .18s;color:rgba(255,255,255,.88)}.sg button:active{transform:scale(.93)}.sg span{display:block;width:100%;aspect-ratio:1;border-radius:20px;overflow:hidden;position:relative;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2)}.sg span .scene{width:100%;height:100%;display:block}.sg .on{font-weight:700;color:#fff}.sg .on span{box-shadow:0 0 0 2.500px var(--card),0 0 0 5px var(--blue)}
.sp{display:flex;align-items:center;background:var(--fill);border-radius:18px;height:36px;flex:none}.sp button{position:relative;width:44px;height:36px;display:grid;place-items:center;border-radius:18px}.sp button:active{background:rgba(118,118,128,.35)}.sp b{min-width:46px;text-align:center;font:600 16px var(--num);font-variant-numeric:tabular-nums}

/* ---- sheets and toast */
#dim{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:10}
#sheet{position:absolute;left:0;right:0;bottom:var(--kb);z-index:11;max-width:640px;margin:0 auto;max-height:calc(100% - var(--sat) - 12px - var(--kb));display:flex;flex-direction:column;background:#1c1c1e;border-radius:32px 32px 0 0;visibility:hidden;transform:translateY(100%);box-shadow:inset 0 .5px 0 rgba(255,255,255,.2),0 -10px 50px rgba(0,0,0,.45)}#sheet::after{content:"";position:absolute;left:0;right:0;top:100%;height:200px;background:#1c1c1e}
.gr{position:relative;flex:none;padding:20px 16px 8px;touch-action:none;display:flex;align-items:center;gap:12px;min-height:60px}.gr::before{content:"";position:absolute;left:50%;top:7px;width:38px;height:5px;margin-left:-19px;border-radius:3px;background:rgba(235,235,245,.28)}.gr h2{flex:1;font-size:22px;line-height:1.25;font-weight:700;min-width:0;overflow-wrap:anywhere}.gr h2 small{display:block;font-size:14px;font-weight:500;color:var(--sec)}.gr .cl{width:44px;height:44px;margin:-6px -6px -6px 0;display:grid;place-items:center;flex:none}.gr .cl i{width:31px;height:31px;border-radius:50%;background:var(--card3);display:grid;place-items:center;color:var(--sec)}
.sb{overflow-y:auto;overscroll-behavior:contain;padding:4px 16px calc(max(var(--sab),14px) + 8px);scrollbar-width:none}.sb::-webkit-scrollbar{display:none}.sb .card{margin:0 0 12px}.sb .card:not(.fo){background:var(--card2)}
.kv div{display:flex;gap:14px;padding:11px 0;font-size:17px}.kv div+div{border-top:.5px solid var(--sep)}.kv dt{color:var(--sec);width:64px;flex:none}.kv dd{flex:1;min-width:0;overflow-wrap:anywhere}
.ntx{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px;line-height:1.5;color:rgba(255,255,255,.9)}
.hd{border-radius:22px;padding:16px;margin-bottom:12px;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 60%,#101014),color-mix(in srgb,var(--c) 24%,#101014))}.hd b{font:700 34px/1.15 var(--num);display:block}.hd p{font-size:16px;color:rgba(255,255,255,.9)}
.sb h4{font-size:14px;color:var(--sec);margin:14px 2px 7px}
.fld{display:flex;align-items:center;gap:10px;height:50px;border-radius:16px;background:var(--card2);padding:0 14px;margin-top:10px}.fld .i{color:var(--ter)}.fld input{flex:1;height:100%}.fld.mag{background:linear-gradient(100deg,rgba(10,132,255,.26),rgba(191,90,242,.26));box-shadow:inset 0 0 0 1px rgba(255,255,255,.13);margin-top:2px}.fld.mag .i{color:#b9a6ff}.fld.mag input::placeholder{color:rgba(235,235,245,.62)}
.chips{display:flex;flex-wrap:wrap;gap:7px}.chip{display:inline-grid;place-items:center;height:44px;min-width:50px;padding:0 10px;border-radius:14px;font-size:15px;font-weight:600;background:color-mix(in srgb,var(--c,#8e8e93) 24%,#1c1c1e);color:color-mix(in srgb,var(--c,#c7c7cc) 45%,#fff);transition:transform .16s,background .16s}.chip:active{transform:scale(.94)}.chip.on{background:var(--c,#8e8e93);color:#fff}.chip.on.lt1{color:#17140a}
.strip{display:flex;gap:7px;overflow-x:auto;margin:0 -16px;padding:0 16px;scrollbar-width:none;overscroll-behavior:contain}.strip::-webkit-scrollbar{display:none}.strip>*{position:relative;flex:none;width:52px;height:64px;border-radius:16px;background:var(--card2);display:grid;align-content:center;justify-items:center;gap:1px;font-size:13px;font-weight:500;color:var(--sec);transition:background .16s,transform .16s}.strip>*:active{transform:scale(.94)}.strip b{font:600 20px/1.2 var(--num);color:#fff}.strip b.s{font-size:16px;line-height:24px}.strip .we{color:rgba(235,235,245,.42)}.strip .on{background:var(--blue);color:rgba(255,255,255,.92)}.strip i{position:absolute;bottom:5px;width:5px;height:5px;border-radius:50%;background:var(--c)}.strip .on i{background:#fff}.strip input{position:absolute;inset:0;opacity:0;width:100%;height:100%}
.tms{display:flex;gap:8px;flex-wrap:wrap}.tms .fld{height:46px;margin:0;flex:1;min-width:0;color:var(--sec)}.tms input{text-align:center;font-family:var(--num);flex:1}
.say{display:flex;gap:12px;align-items:stretch;border-radius:18px;background:var(--card2);padding:12px 14px;margin-top:14px;min-height:68px}.say>i{width:4px;border-radius:2px;background:var(--c,#0a84ff);flex:none}.say b{display:block;font-size:18px;overflow-wrap:anywhere}.say small{font-size:15px;color:var(--sec)}.say .q{align-self:center;color:var(--sec)}
.sb>section:has(.go){position:sticky;bottom:0;z-index:2}.kb.kb{--sab:0px}.kb .sb>section:has(.go){position:static}.go{position:relative;padding-top:12px}.go::before{content:"";position:absolute;inset:-6px -16px -60px;background:linear-gradient(transparent,#1c1c1e 26px)}.go .btn{position:relative}.steps{counter-reset:s}.steps li{list-style:none;counter-increment:s;display:flex;gap:12px;padding:11px 0;font-size:17px}.steps li::before{content:counter(s);width:27px;height:27px;border-radius:50%;background:var(--blue);font:700 15px/27px var(--num);text-align:center;flex:none}.steps li+li{border-top:.5px solid var(--sep)}
#toast{position:absolute;left:16px;right:16px;bottom:calc(max(calc(var(--sab) - 10px),12px) + 76px);z-index:20;display:flex;justify-content:center;pointer-events:none;opacity:0;transform:translateY(24px) scale(.96);transition:opacity .2s,transform .42s var(--ease)}#toast.on{opacity:1;transform:none}#toast>div{display:flex;align-items:center;gap:12px;max-width:440px;min-height:50px;padding:8px 18px;border-radius:25px;background:rgba(58,58,62,.92);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.18),0 12px 34px rgba(0,0,0,.5);font-size:16px;font-weight:500}#toast.on>div{pointer-events:auto}#toast button{color:#ffd23f;font-weight:700;padding:10px 4px 10px 8px;margin:-6px -4px -6px 0;white-space:nowrap}#toast .bad{color:#ff8a80}#toast .ok{color:#4be07a}
#edge{position:absolute;left:0;top:calc(var(--sat) + 70px);bottom:120px;width:18px;z-index:7;touch-action:pan-y;display:none}.sub #edge{display:block}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition-duration:.01ms!important}.panel,#toast,.pic,.front{transition:opacity .2s!important}}
@media (prefers-reduced-transparency:reduce){#tabs nav,#toast>div,.lv,.cd,.tag{-webkit-backdrop-filter:none;backdrop-filter:none;background:#2c2c2e}}
`;
}, {}],

"src/widget/webapp/draw.js": [function (module, exports, require) {
'use strict';
// Drawings for the page as SVG text: weather icons, charts, pixel treasures and one small scene per style.
// Runs inside the web view (see kit.js), so it only uses its parameters. K = kit(), PX = styles/rpg-loot.json.

module.exports = function draw(K, PX) {
  const { raw, esc, clamp } = K;
  const f1 = (n) => Math.round(n * 10) / 10;

  // ------------------------------------------------------------ weather icons

  const rays = (x, y, a, b, w) => Array.from({ length: 8 }, (_, i) => { const r = (i * Math.PI) / 4; return `M${f1(x + a * Math.cos(r))} ${f1(y + a * Math.sin(r))}L${f1(x + b * Math.cos(r))} ${f1(y + b * Math.sin(r))}`; }).join('').replace(/^/, `<path stroke="#FFC933" stroke-width="${w}" stroke-linecap="round" d="`) + '"/>';
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFC933"/>${rays(x, y, r * 1.5, r * 2, r * 0.34)}`;
  const moon = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" fill="#F3E3A8" d="M3-14.500A14.800 14.800 0 1 0 14.500 4 12.200 12.200 0 0 1 3-14.500Z"/>`;
  const CLOUD = 'M20 50a10.500 10.500 0 0 1-1.500-20.900 14.500 14.500 0 0 1 28-2.600A11.800 11.800 0 0 1 46 50z';
  const drops = (xs, y, len, w, c) => `<path stroke="${c}" stroke-width="${w}" stroke-linecap="round" d="${xs.map((x) => `M${x} ${y}l${f1(-len * 0.35)} ${len}`).join('')}"/>`;

  function wxBody(name) {
    const n = String(name || 'cloud.fill');
    const has = (x) => n.includes(x);
    const wet = /rain|drizzle|snow|fog|bolt/.test(n);
    if (!has('cloud')) return has('moon') ? `${moon(31, 32, 1.35)}${has('stars') ? '<path fill="#fff" d="M46 14l1.600 4.400L52 20l-4.400 1.600L46 26l-1.600-4.400L40 20l4.400-1.600ZM53 32l1 2.700 2.700 1-2.700 1L53 39.400l-1-2.700-2.700-1 2.700-1Z"/>' : ''}` : sun(32, 32, 12.5);
    let o = has('sun') ? sun(23, wet ? 16 : 23, 8.6) : has('moon') ? moon(24, wet ? 16 : 23, 0.92) : '';
    o += `<path transform="translate(${/sun|moon/.test(n) ? 4 : 0} ${wet ? -9 : 2})" fill="#EEF3F9" d="${CLOUD}"/>`;
    if (has('drizzle')) o += drops([22, 33, 44], 48, 4, 4, '#5CC8FF');
    else if (has('heavyrain')) o += drops([19, 28, 37, 46], 47, 12, 4.2, '#3FB2FF');
    else if (has('bolt')) o += `<path fill="#FFC933" d="M35 44h-9l-4 11h6l-3 9 13-13h-7Z"/>${drops([17, 47], 47, 9, 4, '#3FB2FF')}`;
    else if (has('rain')) o += drops([22, 33, 44], 47, 9, 4.2, '#5CC8FF');
    else if (has('snow')) o += '<g fill="#fff"><circle cx="21" cy="50" r="3"/><circle cx="32" cy="55" r="3"/><circle cx="43" cy="50" r="3"/></g>';
    else if (has('fog')) o += '<path stroke="#C5D0DC" stroke-width="4" stroke-linecap="round" d="M14 48h36M20 56h26"/>';
    return o;
  }
  const wx = (name, size, at) => raw(`<svg class="wx" ${at ? `x="${at[0]}" y="${at[1]}" ` : ''}width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${wxBody(name)}</svg>`);

  // ------------------------------------------------------------ charts

  // A smooth line through the points that never overshoots (monotone cubic).
  function smooth(p) {
    const n = p.length;
    if (n < 2) return '';
    const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0] || 1));
    const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
    return p.slice(1).reduce((s, q, i) => { const k = (q[0] - p[i][0]) / 3; return `${s}C${f1(p[i][0] + k)} ${f1(p[i][1] + m[i] * k)} ${f1(q[0] - k)} ${f1(q[1] - m[i + 1] * k)} ${f1(q[0])} ${f1(q[1])}`; }, `M${f1(p[0][0])} ${f1(p[0][1])}`);
  }

  const TREND = { up: '#FF5A50', down: '#30D158', flat: '#98989F' };

  // Closing prices. id keeps gradients apart; dots = mark every close (the large chart).
  function spark(values, o) {
    if (!values || values.length < 3) return raw('');
    const { w, h, id } = o;
    const pad = o.pad == null ? 5 : o.pad;
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const y = (v) => pad + (h - 2 * pad) * (hi === lo ? 0.5 : (hi - v) / (hi - lo));
    const p = values.map((v, i) => [pad + ((w - 2 * pad) * i) / (values.length - 1), y(v)]);
    const c = TREND[o.dir] || TREND.flat;
    const line = smooth(p);
    const end = p[p.length - 1];
    return raw(`<svg class="spark" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" ${o.stretch ? 'preserveAspectRatio="none" ' : ''}aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${line}L${f1(end[0])} ${h}L${pad} ${h}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${c}" stroke-width="${o.line || 2}" stroke-linecap="round" stroke-linejoin="round"/>${o.dots ? p.map((q) => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.200" fill="${c}"/>`).join('') : ''}${o.end === false ? '' : `<circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="6" fill="${c}" opacity=".3"/><circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="3.200" fill="${c}"/>`}</svg>`);
  }

  const uvColor = (u) => (u >= 11 ? '#BF5AF2' : u >= 8 ? '#FF453A' : u >= 6 ? '#FF9F0A' : u >= 3 ? '#FFD60A' : u >= 1 ? '#30D158' : 'rgba(255,255,255,.16)');

  // 24 hours in one picture: icons, temperature, hours, chance of rain, UV. xs() is shared with the finger.
  const hourXs = (n, w) => Array.from({ length: n }, (_, i) => 14 + ((w - 28) * i) / Math.max(1, n - 1));
  function dayChart(hours, w) {
    const n = hours.length;
    const xs = hourXs(n, w);
    const t = hours.map((x) => x.t);
    const lo = Math.min(...t);
    const hi = Math.max(...t);
    const y = (v) => 60 + 58 * (hi === lo ? 0.5 : (hi - v) / (hi - lo));
    const p = hours.map((x, i) => [xs[i], y(x.t)]);
    const line = smooth(p);
    const mark = (i, dy) => `<circle cx="${f1(xs[i])}" cy="${f1(p[i][1])}" r="4" fill="#fff"/><text x="${f1(clamp(xs[i], 16, w - 16))}" y="${f1(p[i][1] + dy)}" text-anchor="middle" class="ct b">${Math.round(t[i])}°</text>`;
    const a = t.indexOf(hi);
    const b = t.indexOf(lo);
    const step = w / n;
    const top = Math.max(...hours.map((x) => x.pop));
    const wet = hours.findIndex((x) => x.pop === top);
    let o = `<defs><linearGradient id="tl" gradientUnits="userSpaceOnUse" x1="0" y1="56" x2="0" y2="122"><stop offset="0" stop-color="#FFB84D"/><stop offset=".55" stop-color="#FFE08A"/><stop offset="1" stop-color="#7CCBFF"/></linearGradient><linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC668" stop-opacity=".38"/><stop offset="1" stop-color="#7CCBFF" stop-opacity="0"/></linearGradient></defs>`;
    hours.forEach((x, i) => {
      if (i % 3 === 0) {
        if (i < n - 1 || n < 4) o += wx(x.icon, 24, [f1(clamp(xs[i] - 12, 0, w - 24)), 4]).html;
        o += `<text x="${f1(clamp(xs[i], 12, w - 8))}" y="158" text-anchor="middle" class="ct">${i ? x.h : '現在'}</text>`;
      }
      if (x.h === 0 && i) o += `<path d="M${f1(xs[i])} 34V142" stroke="rgba(255,255,255,.22)" stroke-dasharray="2 4"/>`;
      const bh = Math.max(2, (x.pop / 100) * 34);
      o += `<rect x="${f1(xs[i] - step * 0.31)}" y="${f1(208 - bh)}" width="${f1(step * 0.62)}" height="${f1(bh)}" rx="${f1(Math.min(step * 0.31, 3, bh / 2))}" fill="${x.wet ? '#4DB8FF' : 'rgba(120,200,255,.5)'}"/>`;
      if (x.uv != null) o += `<rect x="${f1(xs[i] - step * 0.42)}" y="216" width="${f1(step * 0.84)}" height="6" rx="3" fill="${uvColor(x.uv)}"/>`;
    });
    o += `<path d="${line}L${f1(xs[n - 1])} 130L${f1(xs[0])} 130Z" fill="url(#tf)"/><path d="${line}" fill="none" stroke="url(#tl)" stroke-width="3.200" stroke-linecap="round"/>${mark(a, -11)}${b !== a ? mark(b, 19) : ''}`;
    if (top >= 20) o += `<text x="${f1(clamp(xs[wet], 16, w - 16))}" y="${f1(202 - Math.max(2, (top / 100) * 34))}" text-anchor="middle" class="ct b" fill="#8FD6FF">${top}%</text>`;
    return raw(`<svg class="day" width="100%" height="226" viewBox="0 0 ${w} 226" aria-hidden="true">${o}<g class="cur" style="display:none"><path d="M0 34V224" stroke="#fff" stroke-width="1.500"/><circle cx="0" cy="0" r="6" fill="#fff" stroke="rgba(0,0,0,.4)" stroke-width="2"/></g></svg>`);
  }
  const dayY = (hours, i) => { const t = hours.map((x) => x.t); const lo = Math.min(...t); const hi = Math.max(...t); return 60 + 58 * (hi === lo ? 0.5 : (hi - t[i]) / (hi - lo)); };

  // A ring from the top, clockwise. Inside: any HTML the caller puts over it.
  function ring(p, o) {
    const r = (o.size - o.w) / 2;
    const c = 2 * Math.PI * r;
    return raw(`<svg class="ring" width="${o.size}" height="${o.size}" viewBox="0 0 ${o.size} ${o.size}" aria-hidden="true"><defs><linearGradient id="${o.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.from}"/><stop offset="1" stop-color="${o.to}"/></linearGradient></defs><g transform="rotate(-90 ${o.size / 2} ${o.size / 2})" fill="none" stroke-width="${o.w}"><circle cx="${o.size / 2}" cy="${o.size / 2}" r="${r}" stroke="${o.track || 'rgba(120,120,128,.24)'}"/><circle ${o.live ? `data-ring="${o.live}" ` : ''}cx="${o.size / 2}" cy="${o.size / 2}" r="${r}" stroke="url(#${o.id})" stroke-linecap="round" stroke-dasharray="${f1(c)}" stroke-dashoffset="${f1(c * (1 - clamp(p, 0, 1)))}"${p <= 0 ? ' opacity="0"' : ''}/></g></svg>`);
  }

  // The way of the sun from sunrise to sunset; p = 0–1, or null at night.
  function arc(p, w) {
    const r = w / 2 - 16;
    const [cx, cy] = [w / 2, 78];
    const k = 58 / r;
    const at = (q) => { const a = Math.PI * (1 - q); return [cx + r * Math.cos(a), cy - r * k * Math.sin(a)]; };
    const [x, y] = at(p == null ? 0 : p);
    const path = `M${f1(cx - r)} ${cy}A${f1(r)} 58 0 0 1 ${f1(cx + r)} ${cy}`;
    const len = 400;
    return raw(`<svg width="100%" height="92" viewBox="0 0 ${w} 92" aria-hidden="true"><path d="M0 ${cy}H${w}" stroke="rgba(255,255,255,.18)"/><path d="${path}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${p == null ? '' : `<path d="${path}" pathLength="${len}" fill="none" stroke="#FFC933" stroke-width="3" stroke-linecap="round" stroke-dasharray="${f1(len * p)} ${len}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="#FFC933" opacity=".22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#FFC933"/>`}</svg>`);
  }

  // ------------------------------------------------------------ pixel treasures

  function pixel(id, size) {
    const map = PX.maps[id] || PX.maps.gem;
    const side = Math.max(map.length, ...map.map((r) => r.length));
    let o = '';
    map.forEach((row, y) => { for (let x = 0; x < row.length;) { let e = x; while (e < row.length && row[e] === row[x]) e++; if (PX.colors[row[x]]) o += `<path fill="${PX.colors[row[x]]}" d="M${x} ${y}h${e - x}v1h${x - e}z"/>`; x = e; } });
    return raw(`<svg width="${size}" height="${size}" viewBox="${(Math.max(...map.map((r) => r.length)) - side) / 2} ${map.length - side} ${side} ${side}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`);
  }

  // ------------------------------------------------------------ one scene per style
  // The previews in the settings, and the background of the big card while there is no picture.

  const grad = (id, stops, xy) => `<linearGradient id="${id}" ${xy || 'x1="0" y1="0" x2="0" y2="1"'}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const glow = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 3.2}" opacity=".2" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const stars = (list, c) => `<g fill="${c || '#fff'}">${list.map(([x, y, r, a]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${a || 0.8}"/>`).join('')}</g>`;
  const house = (x, y, w, d, hh) => { // a lit block seen from above
    const [a, b] = [w * 0.5, d * 0.5];
    let win = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) win += `M${f1(x - w + a * 0.55 * (i + 0.5))} ${f1(y - hh + a * 0.3 * (i + 0.5) + 1.6 + j * hh * 0.42)}h2.200v1.500h-2.200z`;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) win += `M${f1(x + 2 + b * 0.75 * i)} ${f1(y - hh + w * 0.5 - b * 0.42 * i + 1.6 + j * hh * 0.42)}h2.200v1.500h-2.200z`;
    return `<path fill="#24405a" d="M${x - w} ${y}L${x} ${y + a}V${y + a - hh}L${x - w} ${y - hh}Z"/><path fill="#1a3148" d="M${x} ${y + a}L${x + d} ${y + a - b}V${y + a - b - hh}L${x} ${y + a - hh}Z"/><path fill="#48637c" d="M${x - w} ${y - hh}L${x} ${y + a - hh}L${x + d} ${y + a - b - hh}L${x + d - w} ${y - b - hh}Z"/><path fill="#FFD98A" d="${win}"/>`;
  };

  const SCENES = {
    aurora: (u) => `<defs>${grad(`${u}a`, [[0, '#051320'], [0.55, '#0a3a3c'], [1, '#03100f']])}${grad(`${u}b`, [[0, '#2affc0', 0], [0.55, '#2affa8', 0.75], [1, '#46ffc4', 0]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/>${stars([[12, 9, 0.5], [31, 14, 0.4], [58, 7, 0.5], [81, 12, 0.4], [92, 22, 0.5]])}${[[4, 9, 0.35], [15, 12, 0.6], [30, 7, 0.45], [40, 14, 0.8], [57, 9, 0.5], [68, 13, 0.75], [84, 10, 0.4]].map(([x, w, a]) => `<path d="M${x} 0q7 30-3 60h${w}q8-30 3-60z" fill="url(#${u}b)" opacity="${a}"/>`).join('')}<path d="M0 63 12 55l10 6 15-12 14 12 12-8 13 9 12-10 12 7v41H0Z" fill="#06191b"/><path d="M0 75l20-7 26 8 24-9 30 8v25H0Z" fill="#030c0d"/>`,
    wave: (u) => `<defs>${grad(`${u}a`, [[0, '#0b2028'], [1, '#050e14']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100" stroke="#8fd3e6" stroke-width=".4" opacity=".16"/><path d="M8 28V18h6v10h6V18h6v10h6V18h6v10h6V18h6v10h6V18h6v10h6V18h6v10h6V18h6v10h6" fill="none" stroke="#7f9ba6" stroke-width="1.200"/>${glow('M8 46H38V34H60V46H94', '#FF3D77', 1.7)}${glow('M8 62H30V50H72V62H94', '#FFC24B', 1.7)}${glow('M8 78V66H66V78H94', '#3FE0C8', 1.7)}<path d="M38 10V92" stroke="#FF3D77" stroke-width=".8" stroke-dasharray="2 2"/>`,
    orbit: (u) => `<defs><radialGradient id="${u}a" cx=".75" cy=".25" r=".9"><stop offset="0" stop-color="#274a9c"/><stop offset=".5" stop-color="#2a1550"/><stop offset="1" stop-color="#070512"/></radialGradient><radialGradient id="${u}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".6" stop-color="#FF9D2E"/><stop offset="1" stop-color="#D4480F"/></radialGradient><radialGradient id="${u}c" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffb19a"/><stop offset="1" stop-color="#5b1420"/></radialGradient></defs><rect width="100" height="100" fill="url(#${u}a)"/>${stars([[14, 16, 0.6], [32, 30, 0.4], [57, 11, 0.5], [88, 14, 0.7], [71, 45, 0.4], [92, 62, 0.6], [44, 52, 0.4]])}<g fill="none" stroke="#fff" stroke-dasharray="1.500 2.500" opacity=".35"><circle cx="8" cy="96" r="48"/><circle cx="8" cy="96" r="74"/></g><circle cx="8" cy="96" r="38" fill="#FF9D2E" opacity=".16"/><circle cx="8" cy="96" r="26" fill="url(#${u}b)"/><circle cx="47" cy="66" r="10" fill="url(#${u}c)"/><circle cx="74" cy="34" r="6" fill="#e9d2a6"/><ellipse cx="74" cy="34" rx="12" ry="3" fill="none" stroke="#cfae78" stroke-width="1.600" transform="rotate(-18 74 34)"/>`,
    campus: (u) => `<defs>${grad(`${u}a`, [[0, '#0b2430'], [1, '#061019']])}${grad(`${u}b`, [[0, '#FFD98A', 0], [1, '#FFE7A8', 0.75]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M0 52Q24 60 42 74T70 100H0Z" fill="#0b2340"/><path d="M0 52Q24 60 42 74T70 100" fill="none" stroke="#C79A5B" stroke-width="2.400"/><path d="M0 56Q22 64 39 77T64 100" fill="none" stroke="#fff" stroke-width=".6" opacity=".4"/>${house(26, 34, 14, 12, 11)}${house(76, 28, 15, 13, 10)}${house(84, 62, 14, 14, 11)}<path d="M50 0h7v38h-7z" fill="url(#${u}b)"/>${house(54, 48, 16, 15, 14)}<circle cx="17" cy="84" r="1.300" fill="#FFD98A"/><path d="M12 86h11l-2 3h-7z" fill="#2c3f52"/>`,
    metro: () => `<rect width="100" height="100" fill="#101d3a"/><path d="M0 74H34L62 100H0Z" fill="#16305c"/><g fill="none" stroke-width="8" stroke-linejoin="round"><path d="M-6 34H16L74 92V110" stroke="#13B37E"/><path d="M78 110V62L110 30" stroke="#F0384F"/><path d="M62 110L88 78H110" stroke="#2E7BFF"/><path d="M-6 58H12L30 40H46L70 70H110" stroke="#FF9F1C" stroke-width="10"/></g><g fill="#fff" stroke="#101d3a" stroke-width="2.200"><circle cx="38" cy="40" r="7.500"/><circle cx="60" cy="57.500" r="4.600"/><circle cx="83" cy="70" r="4.600"/></g><circle cx="38" cy="40" r="3.400" fill="#101d3a"/>`,
    neon: (u) => `<defs>${grad(`${u}a`, [[0, '#1d0d33'], [0.62, '#0b0716'], [1, '#150a28']])}${grad(`${u}b`, [[0, '#FF3D9A', 0.55], [1, '#FF3D9A', 0]])}${grad(`${u}c`, [[0, '#29E6E0', 0.5], [1, '#29E6E0', 0]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M0 0h16l22 62H0ZM100 0H84L62 62h38Z" fill="#160b28"/><path d="M36 62h28l24 38H12Z" fill="#0a0613"/><path d="M12 66h13v34H12z" fill="url(#${u}c)"/><path d="M46 66h34v30H46z" fill="url(#${u}b)"/>${glow('M12 13h12v42H12z', '#29E6E0', 1.6)}${glow('M42 12h42v18H42z', '#FF3D9A', 1.8)}${glow('M70 38h9v20h-9z', '#FFB13D', 1.4)}${glow('M34 40h8v14h-8z', '#7CFF6B', 1.2)}<path d="M8 6l-3 9M30 20l-3 9M54 36l-3 9M66 8l-3 9M92 40l-3 9M20 62l-3 9M86 70l-3 9M58 80l-3 9" stroke="#cfe6ff" stroke-width=".7" opacity=".45"/>`,
    bay: (u) => `<defs>${grad(`${u}a`, [[0, '#26235e'], [0.45, '#a2446f'], [0.62, '#ff9b5c'], [0.63, '#33376d'], [1, '#0d1330']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><circle cx="68" cy="54" r="7" fill="#FFE1A3"/><circle cx="68" cy="54" r="15" fill="#FFC477" opacity=".28"/><path d="M61 66h14M58 71h20M62 76h12M60 82h16M64 88h8" stroke="#FFD08A" stroke-width="1.600" stroke-linecap="round" opacity=".75"/><path d="M0 63c8-9 18-14 27-14 6 0 14 8 22 14Z" fill="#1c1733"/><path d="M22 50l1-8h3l1 8Z" fill="#efe5f0"/><circle cx="24.500" cy="41" r="2" fill="#FFF1B8"/><path d="M24.500 41 0 34v11z" fill="#FFF1B8" opacity=".3"/><path d="M0 92q26-7 50-3t50-2v13H0Z" fill="#070918"/>`,
    rpg: () => `<rect width="100" height="100" fill="#2f1f5c"/><path d="M0 14H100M0 30H100M0 46H100M0 62H100M20 0V14M62 0V14M40 14V30M84 14V30M18 30V46M64 30V46M42 46V62M86 46V62" stroke="#1b1138" stroke-width="2"/><rect y="68" width="100" height="32" fill="#1a1035"/><ellipse cx="50" cy="80" rx="38" ry="8" fill="#7a3cf0" opacity=".5"/><svg x="21" y="16" width="60" height="60" viewBox="0 0 16 16" shape-rendering="crispEdges">${pixel('chest', 16).html.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><path d="M8 88h84v6H8z" fill="#fff"/><path d="M10 90h52v2H10z" fill="#FF3B5C"/>`,
    play: (u) => `<defs>${grad(`${u}a`, [[0, '#e5452f'], [0.5, '#7a25c9'], [1, '#1c6fc4']], 'x1="0" y1="0" x2="1" y2="1"')}</defs><rect width="100" height="100" fill="url(#${u}a)"/><rect x="22" y="12" width="56" height="56" rx="7" fill="#FF6A3D"/><circle cx="50" cy="42" r="19" fill="#221a5e"/><circle cx="50" cy="42" r="12" fill="#FFC21F"/><circle cx="50" cy="42" r="5" fill="#FF5533"/><path d="M14 78H86" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/><path d="M14 78H56" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="56" cy="78" r="2.800" fill="#fff"/><path d="M46 85v11l9-5.500z" fill="#fff"/>`,
    poster: (u, t) => { const m = /^(\d{1,2}):(\d\d)$/.exec(t || ''); const [a, b] = m ? [K.p2(Number(m[1])), m[2]] : ['23', '日']; return `<rect width="100" height="100" fill="#FF3B1C"/><g font-family="Impact,ui-rounded,-apple-system,Inter,sans-serif" font-weight="900" font-size="62" letter-spacing="-4"><text x="3" y="51" fill="#0c0a09">${esc(a)}</text><text x="97" y="94" text-anchor="end" fill="#FFF4E4">${esc(b)}</text></g><path d="M66 12h28M66 18h20M8 66h24M8 72h16" stroke="#0c0a09" stroke-width="2.600"/>`; },
    bento: (u) => `<defs>${grad(`${u}a`, [[0, '#7d1420'], [1, '#ff8a2b']], 'x1="0" y1="0" x2="1" y2="1"')}${grad(`${u}b`, [[0, '#2b6fd8'], [1, '#6fb2f5']])}</defs><rect width="100" height="100" fill="#0b0b0d"/><rect x="7" y="7" width="54" height="40" rx="9" fill="url(#${u}a)"/><path d="M14 32h26M14 38h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="66" y="7" width="27" height="40" rx="9" fill="#232327"/><circle cx="79.500" cy="24" r="8" fill="none" stroke="#5a2a2c" stroke-width="3"/><path d="M79.500 16a8 8 0 1 1-8 8" fill="none" stroke="#FF453A" stroke-width="3" stroke-linecap="round"/><rect x="7" y="52" width="41" height="41" rx="9" fill="url(#${u}b)"/><circle cx="34" cy="66" r="6" fill="#FFC933"/><path d="M20 80h15a5 5 0 0 0 0-10 7 7 0 0 0-13-1 5.500 5.500 0 0 0-2 11z" fill="#fff"/><rect x="53" y="52" width="40" height="18" rx="7" fill="#232327"/><rect x="53" y="75" width="40" height="18" rx="7" fill="#232327"/><circle cx="62" cy="61" r="2.600" fill="#FFD60A"/><circle cx="62" cy="84" r="2.600" fill="#30D158"/><path d="M69 61h16M69 84h12" stroke="#6a6a70" stroke-width="2.600" stroke-linecap="round"/>`,
    night: () => `<rect width="100" height="100" fill="#030304"/>${stars([[12, 16, 0.6, 0.5], [22, 10, 0.5, 0.4], [20, 27, 0.6, 0.5], [30, 20, 0.5, 0.4], [55, 12, 0.5, 0.4], [90, 46, 0.6, 0.4], [68, 60, 0.5, 0.3]])}<path d="M12 16l10-6 8 10-10 7z" fill="none" stroke="#55555c" stroke-width=".5"/><path d="M-4 62Q50 14 104 46" fill="none" stroke="#3a3a40" stroke-width="1"/><circle cx="74" cy="34" r="12" fill="#8d8d92"/><g fill="#6c6c72"><circle cx="70" cy="30" r="3"/><circle cx="78" cy="37" r="2.200"/><circle cx="72" cy="40" r="1.600"/><circle cx="79" cy="29" r="1.500"/></g>`,
    xmas: (u) => `<defs>${grad(`${u}a`, [[0, '#26315a'], [1, '#5a2f1d']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><g fill="#FFCB6B" opacity=".5"><circle cx="12" cy="18" r="6"/><circle cx="30" cy="10" r="4"/><circle cx="80" cy="14" r="7"/><circle cx="92" cy="34" r="5"/><circle cx="8" cy="46" r="4"/></g><circle cx="50" cy="46" r="29" fill="#3f5c94" stroke="#dfe9ff" stroke-width="1.600"/><path d="M22 54a29 29 0 0 0 56 0q-14-6-28-4t-28 4Z" fill="#fff"/><path d="M50 22 62 40h-5l9 13H34l9-13h-5Z" fill="#1f8a4c"/><path d="M50 16l1.800 4.200 4.600.4-3.500 3 1.100 4.400-4-2.400-4 2.400 1.100-4.400-3.500-3 4.600-.4Z" fill="#FFD23F"/><path d="M26 72h48l6 13H20Z" fill="#8a4a22"/>${stars([[36, 34, 1], [64, 30, 1], [40, 26, 0.8], [66, 44, 1], [33, 46, 0.9]])}`,
    fire: (u) => `<defs>${grad(`${u}a`, [[0, '#160a2c'], [0.7, '#2a1546'], [1, '#0b0716']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/>${[[30, 28, 20, '#FFC94A'], [70, 24, 17, '#FF5D8F'], [54, 46, 13, '#6BE3FF']].map(([x, y, r, c]) => `<g stroke="${c}" stroke-width="1.300" stroke-linecap="round">${Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `<path d="M${f1(x + r * 0.35 * Math.cos(a))} ${f1(y + r * 0.35 * Math.sin(a))}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}"/>`; }).join('')}</g>`).join('')}<path d="M0 76V68h8v-5h7v7h9v-9h6v12h10V60h3V44h2v16h3v14h9v-9h8v7h10v-9h9v6h9v7Z" fill="#050309"/><path d="M0 76H100V100H0Z" fill="#0c0820"/><path d="M22 82h14M60 86h18M40 92h12" stroke="#FFC94A" stroke-width="1.200" opacity=".5"/>`,
    spring: () => `<rect width="100" height="100" fill="#C41A1A"/><circle cx="50" cy="44" r="27" fill="#DC2A22" stroke="#F2C465" stroke-width="2"/><text x="50" y="57" text-anchor="middle" font-size="38" font-weight="800" fill="#F6D27C">春</text><path d="M14 0V14M88 0V10" stroke="#F2C465"/><ellipse cx="14" cy="22" rx="9" ry="8" fill="#F0412F" stroke="#F2C465" stroke-width="1.200"/><ellipse cx="88" cy="18" rx="8" ry="7" fill="#F0412F" stroke="#F2C465" stroke-width="1.200"/><path d="M0 84q10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0v16H0Z" fill="#E8432C"/><path d="M0 84q10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0" fill="none" stroke="#F2C465" stroke-width="1.300"/>`,
    school: () => `<rect width="100" height="100" fill="#3E8EF7"/><rect x="18" y="18" width="36" height="46" rx="4" fill="#1E3A78" transform="rotate(-14 36 41)"/><rect x="27" y="29" width="18" height="10" rx="1.500" fill="#fff" transform="rotate(-14 36 41)"/><g transform="rotate(24 70 52)"><path d="M64 22h12v48l-6 11-6-11Z" fill="#FFC42E"/><path d="M64 70h12l-6 11Z" fill="#FFE7C2"/><path d="M64 16h12v7H64z" fill="#FF7B9C"/></g><g fill="#fff" opacity=".7"><circle cx="14" cy="80" r="2.200"/><circle cx="88" cy="18" r="2.600"/><circle cx="58" cy="86" r="1.800"/></g>`,
    leave: (u) => `${SCENES.campus(u)}<path d="M82 78 70 60 58 66 46 54 28 46" fill="none" stroke="#FFE0A6" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 5"/><circle cx="82" cy="78" r="4" fill="#fff"/><circle cx="28" cy="46" r="4" fill="#FFC46B"/>`,
    ticket: () => `<rect width="100" height="100" fill="#2a2622"/><g transform="rotate(-9 50 50)"><path d="M8 30h58v40H8a4 4 0 0 1-4-4V34a4 4 0 0 1 4-4Z" fill="#FBF6EC"/><path d="M68 30h22a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H68Z" fill="#FF7A1A"/><path d="M12 40h20" stroke="#D9500B" stroke-width="3.500"/><path d="M12 52h34" stroke="#1D1B18" stroke-width="6"/><path d="M12 62h14M30 62h12" stroke="#b9ab94" stroke-width="4"/><path d="M75 44h12M77 54h8" stroke="#fff" stroke-width="4"/></g>`,
  };
  const scene = (id, u, text) => raw(`<svg class="scene" viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${(SCENES[id] || SCENES.bento)(u, text)}</svg>`);

  return { wx, smooth, spark, dayChart, hourXs, dayY, uvColor, ring, arc, pixel, scene, SCENES };
};
}, {}],

"src/widget/webapp/icons.js": [function (module, exports, require) {
'use strict';
// Icon shapes on a 56 × 56 grid. From framework7-icons 5.0.5 (MIT, © Vladimir Kharlampidi), minified, plus a
// few drawn for this page (from "plus" on).

module.exports = {
  star: '<path d="M12 52.3q1.4 1 3.6-.6l12.4-9 12.4 9q2.2 1.6 3.7.6 1.5-1.1.5-3.6L39.7 34l12.6-9q2.1-1.5 1.6-3.3T50.6 20l-15.3.1-4.7-14.6Q29.8 3 28 3q-1.7 0-2.6 2.6l-4.7 14.6H5.4q-2.8 0-3.3 1.6-.6 1.8 1.7 3.3l12.5 9-5 14.6q-.8 2.5.7 3.6"/>',
  cal: '<path d="M12 49.6h32q7.4 0 7.4-7.3V13.7q0-7.2-7.4-7.3H12q-7.4 0-7.4 7.3v28.6q0 7.3 7.4 7.3m-.3-3.8q-3.2 0-3.3-3.3v-22q0-3.4 3.3-3.4h32.6q3.2 0 3.3 3.3v22.1q0 3.3-3.3 3.3Zm11.7-20.2h1.4q1.1 0 1-1.1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1 0 1-1.1V23q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1 0 1-1.1v-1.4q.1-1.1-1-1H39q-1.2-.1-1.1 1v1.4q0 1.1 1 1m-23.4 7.6H17q1.1.1 1.1-1v-1.4q0-1.1-1-1h-1.5q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1H39q-1.2-.1-1.1 1v1.4q0 1.1 1 1M15.6 41H17q1.1 0 1.1-1v-1.5q0-1.1-1-1h-1.5q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1m7.8 0h1.4q1.1 0 1-1v-1.5q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1m7.8 0h1.4q1.1 0 1-1v-1.5q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1"/>',
  chart: '<path d="M44.7 49.3h6.7q4.5 0 4.6-4.4V12.5Q56 8 51.4 8h-6.7q-4.5 0-4.6 4.5v32.4q0 4.4 4.6 4.4m-20 0h6.6q4.6 0 4.7-4.4v-26q0-4.3-4.7-4.3h-6.6q-4.5 0-4.6 4.4v25.9q0 4.4 4.6 4.4m-20 0h6.6q4.6 0 4.6-4.4V25.5q0-4.5-4.6-4.5H4.6Q.1 21 0 25.5v19.4q0 4.4 4.6 4.4"/>',
  cloudsun: '<path d="M36 17.8q1.5-.1 1.6-1.6V12a1.6 1.6 0 1 0-3.2 0v4.2q.1 1.5 1.6 1.6m-11.2 3.7c.6.7 1.7.7 2.3 0s.6-1.6 0-2.2l-3-3a1.6 1.6 0 1 0-2.3 2.3Zm20.1 0c.6.7 1.7.7 2.3 0l3-3c.6-.5.6-1.6 0-2.2q-1.2-.9-2.3 0l-3 3q-.9 1.1 0 2.2m-4 17.3a10 10 0 0 0 4.7-8.3 9.5 9.5 0 0 0-17.8-5q1.3 1.3 2.1 3a11 11 0 0 1 11 10.3M8 49.4h21c5.4 0 9.7-4.1 9.7-9.5 0-5.3-4.4-9.3-10.1-9.4A12.2 12.2 0 0 0 5.4 35 7 7 0 0 0 0 42.1c0 4.3 3.3 7.3 8 7.3m42.2-17.3h4.2q1.5-.1 1.6-1.6-.1-1.5-1.6-1.6h-4.2q-1.5.1-1.6 1.6.1 1.5 1.6 1.6M48 44.7q1 .9 2.3 0 .9-1.2 0-2.3l-3-3q-1.2-.9-2.3 0-.9 1.2 0 2.3Z"/>',
  grid: '<path d="M34.4 26h10.7q4.5 0 4.5-4.5V11q0-4.6-4.5-4.6H34.4Q30 6.4 30 11v10.5q0 4.5 4.4 4.6M11 26h10.7q4.5 0 4.5-4.5V11q0-4.6-4.5-4.6H10.9q-4.5 0-4.5 4.6v10.5Q6.4 26 11 26m0 23.6h10.7q4.5 0 4.5-4.6V34.5q0-4.5-4.5-4.6H10.9q-4.5 0-4.5 4.6V45q0 4.6 4.5 4.6m23.5 0h10.7q4.5 0 4.5-4.6V34.5q0-4.5-4.5-4.6H34.4Q30 30 30 34.5V45q0 4.6 4.4 4.6"/>',
  bell: '<path d="M9.4 43.2h37.2q3.4-.1 3.5-2.8c0-2.3-2.4-4.4-4.4-6.5-1.5-1.6-2-5-2.1-7.7-.2-9-2.6-15.2-8.8-17.4A7 7 0 0 0 28 3.3a7 7 0 0 0-6.8 5.5c-6.2 2.2-8.6 8.4-8.8 17.4-.1 2.7-.5 6-2.1 7.7-2 2-4.4 4.2-4.4 6.5q.1 2.7 3.5 2.8M21 46.4a7 7 0 0 0 7.1 6.3 7 7 0 0 0 7.2-6.3Z"/>',
  people: '<path d="M38.7 28.5c4.4 0 8.2-3.9 8.2-9s-3.8-8.9-8.2-8.9a8.6 8.6 0 0 0-8.2 9c0 5 3.8 9 8.2 9m-23.6.5c3.8 0 7.1-3.4 7.1-7.9s-3.3-7.7-7.1-7.7a7.5 7.5 0 0 0-7.2 7.8c0 4.4 3.3 7.8 7.2 7.8M3.6 47.6h15.6c-2.1-3.1.5-9.4 5-12.8a16 16 0 0 0-9.1-2.6C5.8 32.2 0 39 0 44.7q-.2 2.8 3.6 2.9m22.2 0h25.8c3.2 0 4.4-1 4.4-2.8 0-5.3-6.6-12.6-17.3-12.6-10.6 0-17.3 7.3-17.3 12.6q-.2 2.8 4.4 2.8"/>',
  timer: '<path d="M28 52a24 24 0 0 0 24-24A24 24 0 0 0 28 4q-1.8.1-1.8 2v9.2a1.7 1.7 0 1 0 3.4 0v-7a19.8 19.8 0 1 1-16.8 7q1.1-1.5 0-2.9c-.8-.8-2.1-.8-3 .3A24 24 0 0 0 4.2 28 24 24 0 0 0 28 52m3.7-20.4c1.9-2 1.5-4.5-.7-6l-12.4-8.7c-1.2-.9-2.4.4-1.6 1.5l8.7 12.4c1.5 2.3 4.2 2.7 6 .8"/>',
  gear: '<path fill-rule="evenodd" d="M22.8 51.4q-3.8-.7-6.9-2.7l.1-2.4a5.3 5.3 0 0 0-5.6-5.7l-2.7.2q-2-3-2.9-6.5l2.1-2a5.3 5.3 0 0 0 0-8l-2.2-2q.8-3.4 2.6-6.4l3 .1c3.4.2 6-2.3 5.7-5.6V7.3q3-1.7 6.4-2.6l2 2.2a5.3 5.3 0 0 0 8 0l2-2q3.5.8 6.5 2.8l-.2 2.7a5.3 5.3 0 0 0 5.7 5.6h2.4q2 3 2.7 6.8l-1.7 1.5a5.3 5.3 0 0 0 0 8l1.6 1.5q-.9 3.7-3 7l-2-.2a5.3 5.3 0 0 0-5.7 5.7l.1 2a24 24 0 0 1-7 3l-1.3-1.6a5.3 5.3 0 0 0-8 0zM28 38a10 10 0 1 0 0-20 10 10 0 0 0 0 20"/>',
  book: '<path d="M17 44.9c4 0 6.6 1.5 7.7 2.3.5.2 1.6 1 2 1V12.6c-1.7-2.7-6.1-5-10.7-5-6 0-11 3.3-12 5.6v33.1c0 1.6 1 2.1 2 2.1a3 3 0 0 0 2-.7c1.5-1.3 4.7-2.8 9-2.8m22 0c4.3 0 7.5 1.5 9 2.8a3 3 0 0 0 2 .7c1 0 2-.5 2-2.1v-33c-1.1-2.4-6-5.7-12-5.7-4.6 0-9 2.3-10.6 5.1v35.5c.3 0 1.5-.8 2-1a13 13 0 0 1 7.5-2.3"/>',
  brush: '<path d="M19.3 22.7 35 38.4q2.7 2.5 5.2-.2l11.6-11.5q2.7-2.6.2-5.3l-2.4-2.3c-2.8 2.5-10.6 8-11.8 6.8q-.4-.6.1-1c2.6-2.6 6-6.8 6.5-11L32 1.4a4 4 0 0 0-4.7.2c-2.4 3.4-2.4 9-8 15.7-1.5 1.9-1.8 3.5 0 5.3M5.5 52.8c3 3 7 3.2 9.7.4 2.2-2.1 4.5-8 6-10.6l6.6 6.5q3 2.9 5.7.2l1.5-1.5q2.6-2.9-.1-5.7L16.3 23.5q-3-3-5.7-.2L9 24.8q-2.7 2.8.1 5.7l6.6 6.6C13 38.6 7.3 40.9 5 43c-2.8 2.8-2.7 6.7.4 9.7m3.2-3.3a2 2 0 1 1 2.9 0 2 2 0 0 1-3 0"/>',
  clock: '<path d="M28 52a24 24 0 0 0 24-24C52 15 41 4 28 4A24 24 0 0 0 4 28a24 24 0 0 0 24 24M15.7 30.4q-1.5-.1-1.6-1.6.1-1.6 1.6-1.6h10.7V13q.1-1.5 1.6-1.6 1.5.1 1.6 1.6v15.8q-.1 1.5-1.6 1.6Z"/>',
  flag: '<path d="M9 51q1.7-.1 1.8-1.8v-13a16 16 0 0 1 6.2-1c8.7 0 14 4.2 22.3 4.2 3.7 0 5-.4 6.8-1.2q2.6-1 2.7-4.1V10.2q-.1-1.9-2.4-2c-1.2 0-3.3 1-7.4 1C30.8 9.3 25.4 5 16.7 5c-3.7 0-5 .4-6.8 1.2q-2.6 1-2.7 4v39Q7.3 51 9 51"/>',
  doc: '<path d="M15.6 53.1h24.8q7.3 0 7.3-7.3V24.5h-17q-4.4 0-4.4-4.4V2.9H15.6q-7.3 0-7.3 7.3v35.6q0 7.3 7.3 7.3m15.2-31.8h16.7q-.3-1.4-2-3L32.5 5q-1.5-1.7-3-2v17q0 1.2 1.3 1.2M19 34.7q-1.6-.1-1.7-1.6.1-1.6 1.7-1.6h18a1.6 1.6 0 1 1 0 3.2Zm0 8.9q-1.6-.1-1.7-1.6.1-1.6 1.7-1.6h18a1.6 1.6 0 1 1 0 3.2Z"/>',
  tram: '<path d="M10.4 53.6q-.4.5-.4 1 0 1.3 1.4 1.4.8 0 1.4-.8l.7-1.3h28l.7 1.3q.5.8 1.3.8 1.5-.1 1.4-1.3 0-.6-.4-1.1l-6.1-9.7q1.2 0 2.3-.3c3-.3 4.5-2.4 4.7-5.4a210 210 0 0 0 0-32q-.3-4.6-4.7-5.4a102 102 0 0 0-26.5 0c-2.9.4-4.5 2.5-4.7 5.5a211 211 0 0 0 0 32c.2 2.9 1.8 5 4.7 5.3l2.3.3Zm6.7-43q-2.2-.1-2.3-2.2Q15 6.2 17 6h20.8q2.1.1 2.3 2.3-.2 2.1-2.3 2.3Zm10.4 17.7c-3.9 0-8.2-.3-11.5-.7q-1.5-.2-1.7-1.6a65 65 0 0 1 0-9.2q.2-1.3 1.7-1.6a104 104 0 0 1 23 0q1.6.3 1.6 1.6a53 53 0 0 1 0 9.2q-.1 1.4-1.6 1.6c-3.2.4-7.4.7-11.5.7m-8 10.5a3.4 3.4 0 0 1-3.6-3.5 3.5 3.5 0 1 1 7 0c0 2-1.5 3.5-3.5 3.5m16.1 0c-2 0-3.5-1.5-3.5-3.5s1.5-3.6 3.5-3.6 3.6 1.6 3.6 3.6-1.6 3.5-3.6 3.5M27 44.5q4.1 0 8.2-.3l1.6 2.5H18l1.6-2.5zm-12 7 1.4-2.4h21.9l1.5 2.4Z"/>',
  loc: '<path d="M5.1 28.2c.9.8 1.7 1.1 3.3 1.1H26q.3 0 .4.2l.1.3v17.8c.1 1.6.4 2.4 1.2 3.3 1 1 2.6.9 3.8-.2q.8-1 1.5-2.6L51 9.4q1.3-3-.2-4.3-1.5-1.5-4.3-.2L7.9 23q-1.6.7-2.6 1.5-1.7 2-.2 3.8"/>',
  umbrella: '<path d="M7.8 30.7q1 0 1.6-1.2a6 6 0 0 1 5.2-3.2q3.3.1 4.8 3.2.5 1.1 1.5 1.2t1.5-1.2a7 7 0 0 1 3.6-3v19.9c0 1.8-1.3 3.2-3.2 3.2s-3.2-1.4-3.2-3.2c0-1.5-1-2.3-2-2.3q-1.9 0-2 2.3c0 4 3 7.1 7.2 7.1a7 7 0 0 0 7.2-7.1V26.5a7 7 0 0 1 3.6 3q.4 1.1 1.5 1.2 1 0 1.5-1.2 1.5-3.1 4.8-3.2 3.5.2 5.2 3.4.6 1 1.6 1a2 2 0 0 0 1.9-2c0-8.4-6.3-20-20.1-21V4.4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v3.1a21.4 21.4 0 0 0-20 21q.1 2 1.8 2"/>',
  refresh: '<path d="M27.1 26.2q.9 0 1.4-.6l9.7-9.7q.5-.5.5-1.4t-.5-1.4l-9.7-9.8q-.5-.5-1.4-.5-1.7.1-1.8 1.9 0 .8.5 1.3l6.3 6.2q-2.1-.4-4.1-.4a20.6 20.6 0 1 0 0 41.4c11.5 0 20.7-9.2 20.7-20.7q-.1-1.8-2-2-1.6.2-1.8 2a16.9 16.9 0 1 1-17-17q2.8 0 5 .5l-7 7q-.6.5-.6 1.3.1 1.7 1.8 1.9"/>',
  trash: '<path d="m11.6 14.7 1.5 34.2q.4 4.5 4.8 4.5h20.2q4.6 0 4.8-4.5l1.5-34.2H47q1.6-.2 1.7-1.8-.2-1.7-1.7-1.8h-9.7V7.8c0-3.2-2-5.2-5.1-5.2h-8.6a5 5 0 0 0-5.2 5.2V11H9q-1.5.2-1.7 1.8.2 1.7 1.7 1.8Zm10.1-7q.1-2 2.4-2.2H32q2.3.2 2.4 2.3V11H21.7Zm14 41q-1.6-.1-1.6-1.8l1-27.2q.2-1.6 1.5-1.7 1.5.1 1.6 1.7l-1 27.2q-.2 1.6-1.6 1.7m-15.3 0q-1.4-.1-1.5-1.8l-1-27.2q0-1.6 1.5-1.7 1.3.2 1.6 1.7l1 27.2q-.1 1.6-1.6 1.7m9.2-1.8q-.1 1.6-1.6 1.7c-.8 0-1.6-.7-1.6-1.7v-27q.2-1.6 1.6-1.7 1.5.2 1.6 1.7Z"/>',
  pencil: '<path d="m43.3 17 2.4-2.4q1.8-1.9.1-3.6l-.7-.8q-1.7-1.5-3.6.3l-2.4 2.3ZM15.7 44.4l25.5-25.6-4-4-25.7 25.5-2.2 5.2q-.1 1.1 1 1Z"/>',
  flame: '<path d="M8.1 37.4c0 9.5 7.8 16.2 18.8 16.2 12.4 0 21-8 21-21.2 0-20.6-18.1-30-31.3-30q-3.1.2-3.1 2.2 0 1.3 1.3 2.8c1.8 2.6 5 6.4 5 11v1.3a7 7 0 0 0-6.5-4.2q-1.2 0-1.2 1.2c0 .8.2 1.4.2 4 0 4.8-4.2 8.1-4.2 16.7m19.2 9.7c-4.6 0-7.8-2.9-7.8-7.1 0-4.4 3.2-6 3.6-8.9q0-.4.4-.1a9 9 0 0 1 2.4 3.7q.2.4.4.1a18 18 0 0 0 1.3-9.8q0-.4.3-.3c5.5 2.6 8.4 8 8.4 13s-3 9.4-9 9.4"/>',
  mic: '<path d="M35.1 28V11.3A7 7 0 0 0 28 3.7a7 7 0 0 0-7.1 7.6V28a7 7 0 1 0 14.2 0m-18 20.7c-1 0-1.8.9-1.8 1.8q.1 1.6 1.8 1.8h21.8q1.6-.1 1.8-1.8-.1-1.6-1.8-1.8h-9.1v-5A15 15 0 0 0 43.9 28v-5.5q-.2-1.6-1.7-1.7-1.6.2-1.7 1.7V28A12 12 0 0 1 28 40.4 12 12 0 0 1 15.5 28v-5.5q-.2-1.6-1.7-1.7-1.6.2-1.7 1.7V28a15 15 0 0 0 14.1 15.6v5.1Z"/>',
  warn: '<path d="M9.6 50.2h36.8c3.5 0 5.7-2.5 5.7-5.7q0-1.6-.7-2.8l-18.5-33c-1-2-3-3-4.9-3q-3.2 0-5 3l-18.4 33Q4 43 4 44.5c0 3.2 2.2 5.7 5.7 5.7m18.4-16q-1.9-.1-2-2l-.3-11.6q.2-2 2.3-2.2 2.1.2 2.3 2.2L30 32.2q0 2-1.9 2m0 8.6a2.6 2.6 0 1 1 0-5.1 2.6 2.6 0 1 1 0 5.1"/>',
  undo: '<path d="M50.1 35c0-9-6-15.2-16.7-15.2H17.7l-5.5.2 4.4-3.8 6.8-6.6q.5-.5.5-1.4a2 2 0 0 0-2-2q-1 0-1.6.6L6.6 20.3q-.7.7-.7 1.6 0 .7.7 1.5L20.3 37q.6.6 1.6.6a2 2 0 0 0 2-2q0-1-.5-1.5l-6.8-6.6-4.4-3.8 5.5.3h16c8 0 12.3 4.4 12.3 10.7s-4.3 11-12.3 11h-5.3a2 2 0 0 0-2.2 2q.1 2 2.2 2.2h5.4c10.5 0 16.3-6 16.3-15"/>',
  phone: '<path d="M38 2a4 4 0 0 1 4 4v44a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4zm-1 7H19a1 1 0 0 0-1 1v39q0 1 1 1h18q1 0 1-1V10q0-1-1-1m-4 37a1 1 0 0 1 0 2H23a1 1 0 0 1 0-2zM31.5 5h-5a.5.5 0 1 0 0 1h5a.5.5 0 1 0 0-1m-7 0a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1"/>',
  house: '<path d="M.6 27.8c0 1.1 1 1.8 2 1.8q1 0 1.7-.8L27.2 8q.3-.4.8-.4t.8.4l22.9 20.8q.7.8 1.7.8c1 0 2-.7 2-1.8a2 2 0 0 0-.7-1.5l-8.1-7.4V5q-.1-1.6-1.7-1.6h-3.1q-1.6 0-1.7 1.6v8l-9.3-8.5A4 4 0 0 0 28 3.4q-1.5 0-2.8 1.1L1.3 26.3a2 2 0 0 0-.7 1.5m6.7 19.7q.2 5 5.3 5.1h9.5V36q0-1.7 1.8-1.8h8.3q1.6 0 1.8 1.8v16.6h9.4q5.1-.1 5.3-5.1V30.3l-20-17.9q-.3-.3-.7-.3-.5 0-.8.3l-19.9 18Z"/>',
  person: '<path d="M28 27.4c5 0 9.4-4.5 9.4-10.4 0-5.8-4.4-10-9.4-10s-9.4 4.3-9.4 10A10 10 0 0 0 28 27.5M13.3 49h29.4c3.7 0 5-1 5-3.1 0-6-7.5-14.4-19.7-14.4S8.3 39.9 8.3 46c0 2 1.3 3 5 3"/>',
  bolt: '<path d="M13.2 32.5h13.2l-7 19c-.9 2.4 1.6 3.7 3.2 1.7L44 26.6q.6-.7.6-1.5-.1-1.5-1.7-1.6H29.6l7-19c.9-2.4-1.6-3.7-3.2-1.7L12.1 29.4q-.6.8-.6 1.5.1 1.5 1.7 1.6"/>',
  pin: '<path d="M28 4c9.4 0 17 7 17 19 0 9.1-9.8 22.3-14.5 28.1a3 3 0 0 1-5 0A59 59 0 0 1 11 23c0-12 7.6-19 17-19m0 11a6 6 0 1 0 0 12 6 6 0 0 0 0-12"/>',
  mega: '<path d="M46 9c-1-.4-2 0-3 .8-4.5 3.7-10 6.2-17 7.2H15C9.5 17 5 21 5 27s4.5 10 10 10h1l3 10.5c.5 1.6 1.6 2.5 3 2.5h3.5c2 0 3-1.6 2.5-3.5L25.5 37.2C32.5 38.2 38.5 40.5 43 44.2c1 .8 2 1.2 3 .8 1.2-.5 2-1.6 2-3V12c0-1.4-.8-2.5-2-3Z"/>',
  cap: '<path d="M28 9 3 21.5 28 34l21-10.5V37c0 1.2.9 2 2 2s2-.8 2-2V21.5Z"/><path d="M13 30.5V40c0 3.5 7 7.5 15 7.5S43 43.5 43 40v-9.5L28 38Z"/>',
  bike: '<g fill="none" stroke="currentColor" stroke-width="4"><circle cx="14" cy="36" r="9.5"/><circle cx="42" cy="36" r="9.5"/><path d="M14 36l8-17h13l7 17M22 19l8 17H14M30 36l6-14M19 15h6M35 19l-2-6h6" stroke-linecap="round" stroke-linejoin="round"/></g>',
  search: '<path d="M24 41.8a18 18 0 0 0 10.4-3.4l11.1 11.1a2.7 2.7 0 0 0 3.8-3.8l-11-11a18 18 0 1 0-14.3 7m0-4a14.1 14.1 0 1 1 14-14C38 31.5 31.8 38 24 38"/>',
  arrowup: '<path d="M44 36.2v-22a2 2 0 0 0-2.2-2.2h-22a2 2 0 0 0-2.2 2 2 2 0 0 0 2 2.1h7l11.2-.4-4.2 3.8-21 21a2 2 0 0 0-.6 1.4c0 1 1 2.1 2.1 2.1q.8 0 1.5-.6l21-21 3.7-4.2-.4 10.6v7.5c0 1 1 2 2 2a2 2 0 0 0 2.1-2"/>',
  today: '<path d="M12 50h32q7.4 0 7.4-7.3V14.1q0-7.2-7.4-7.3H12q-7.4 0-7.4 7.3v28.6Q4.6 50 12 50m-.3-3.8q-3.2 0-3.3-3.3V21q0-3.4 3.3-3.4h32.6q3.2 0 3.3 3.3V43q0 3.3-3.3 3.3zm11.7-20.3h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1V25q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1V25q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1H39q-1.2-.1-1.1 1V25q0 1.1 1 1m-23.4 7.7H17q1.1.1 1.1-1v-1.4q0-1.1-1-1h-1.5q-1.1-.1-1 1v1.4q-.1 1.1 1 1m7.8 0h1.4q1.1.1 1-1v-1.4q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1m8.5 2a3.6 3.6 0 1 0 0-7.4 3.6 3.6 0 0 0 0 7.3m7-2h1.5q1.1.1 1-1v-1.4q.1-1.1-1-1H39q-1.2-.1-1.1 1v1.4q0 1.1 1 1m-23.3 7.7H17q1.1 0 1.1-1v-1.5q0-1.1-1-1h-1.5q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1m7.8 0h1.4q1.1 0 1-1v-1.5q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1m7.8 0h1.4q1.1 0 1-1v-1.5q.1-1.1-1-1h-1.4q-1.1-.1-1 1v1.4q-.1 1.1 1 1.1"/>',
  map: '<path d="M34.2 51.4V12.2l-11.6-7q-.6-.4-1.3-.6v39.7L33.1 51zm-28-.7a4 4 0 0 0 2-.6l9.9-5.3V5l-1.3.7-11.1 6.4q-2.1 1.2-2.1 3.5V48q0 2.7 2.7 2.7m31.2.7.7-.4 12.3-7q2-1 2-3.4V8.1q0-2.6-2.7-2.7-.9 0-2 .6l-10.3 5.8Z"/>',
  leaf: '<path fill-rule="evenodd" d="M31.8 36.2a14 14 0 0 0 0 8.6c1.5 4.2 7.1 5.4 7.4 6.5S31.7 53 27.4 53s-9.8-.8-9.8-1.7 5.1-2 6.7-6.6q1.3-4-.3-9.3l-.9.1q-2-.1-2.4-1.7-1.2.8-3 .9a5 5 0 0 1-4.8-3.5l-1 .1C9.7 31.3 8 29.8 8 28q.1-1.9 2-2.9a2 2 0 0 1-1-1.7l.1-.7q-1-.5-1.1-1.4.1-1.1 1.6-1.5-1.6-1-1.6-2.6c0-1.7 1.6-3 3.7-3.3q-.8-1-.8-2.2c0-2 2-3.7 4.4-3.7h.7a4 4 0 0 1 4.2-2.5q.8 0 1.5.2A4 4 0 0 1 25.6 3c2 0 3.5 1.2 3.8 2.8q1.1-1 3-1.1c2.1 0 3.9 1.5 3.9 3.3a3 3 0 0 1-.6 1.7h.6c2 0 3.7 1.3 3.9 3q.9-.6 2-.5c2.1 0 3.8 1.5 3.8 3.3q-.1 2-2 3 1.9.9 2 2.8 0 1.7-1.5 2.7a2 2 0 0 1 .5 2.1 5 5 0 0 1 3 4.4c0 2.8-2.6 5-5.9 5q-1.2 0-2.3-.4-1.4 1.2-3.5 1.2-1.6 0-3-.8-.7.5-1.5.7"/>',
  sunset: '<path d="M28 24.2q.5 0 1.2-.5l6.8-6.4q.5-.5.5-1.2 0-1.3-1.5-1.4-.6 0-1.1.5L31 17.9l-1.6 2 .3-3.4V8.3c0-1-.8-2-1.8-2s-1.8 1-1.8 2v8.2l.3 3.3-1.4-1.7-3-3q-.5-.3-1.1-.4-1.4.1-1.5 1.4 0 .7.5 1.2l6.8 6.4q.7.5 1.2.5m11.3 6q1.2 1 2.6-.1l3.8-3.8c.8-.8.8-2 .1-2.6-.6-.7-1.8-.7-2.6 0l-3.8 3.9c-.8.8-.8 2-.1 2.6M14 30.1c.8.8 2 .8 2.6.1q1-1.2 0-2.6l-3.9-3.8c-.8-.8-2-.8-2.6-.1-.7.6-.7 1.8 0 2.6ZM1.9 52h52.2q1.7-.2 1.9-1.8-.2-1.6-1.9-1.7H37.5q2.3-3 2.4-7A12 12 0 0 0 28 29.6a11.7 11.7 0 0 0-9.5 18.9H2q-1.7.2-1.9 1.7Q.3 51.9 2 52m2.8-9.3h5.4q1.9-.1 2-1.8-.1-1.6-2-1.8H4.7a2 2 0 0 0-1.9 1.8q.1 1.6 2 1.8m41.2 0h5.4c1 0 2-.8 2-1.8s-1-1.8-2-1.8H46a2 2 0 0 0-2 1.8q.2 1.6 2 1.8"/>',
  eye: '<path d="M28 46.4c16.6 0 28-13.4 28-17.6 0-4.1-11.5-17.5-28-17.5-16.4 0-28 13.4-28 17.5C0 33 11.7 46.4 28 46.4m0-6a11.5 11.5 0 1 1 0-23.1 11.5 11.5 0 1 1 0 23m0-7.4a4.2 4.2 0 1 0-4.2-4.2c0 2.3 1.9 4.2 4.2 4.2"/>',
  plus: '<path d="M28 11v34M11 28h34" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  minus: '<path d="M12 28h32" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  x: '<path d="M15 15l26 26M41 15 15 41" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
  right: '<path d="M21 12l16 16-16 16" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
  left: '<path d="M35 11 18 28l17 17" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="M12 21l16 16 16-16" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M12 30l11 11 21-26" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>',
  tick: '<circle cx="28" cy="28" r="19" fill="none" stroke="currentColor" stroke-width="4.5"/><path d="M19.5 28.5l6.2 6.2 11-13" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>',
  fork: '<path d="M13 7a2 2 0 0 1 4 0v11h2.7V7a2 2 0 0 1 4 0v11h2.7V7a2 2 0 0 1 4 0v13c0 4-2.3 6.5-5.2 7.4V46a3.5 3.5 0 0 1-7 0V27.4C15.3 26.5 13 24 13 20ZM37 10c0-3 1.5-4.6 3.5-4 3.4 1.6 5.5 8 5.5 15.5 0 5-1.2 8.3-3 9.5v15a3.5 3.5 0 0 1-6 2.3Z"/>',
  walk: '<circle cx="31" cy="8.5" r="5.2"/><path d="M29 18 26 33M26 33l8.5 6.5L37 51M26 33l-4 9-7.5 8M28.5 19l-9 5.5-2 9M30 20l5.5 7.5 8 2.5" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>',
  spark: '<path d="M28 5c1.8 13.6 7.4 19.6 21 23-13.6 3.4-19.2 9.4-21 23-1.8-13.6-7.4-19.6-21-23C20.6 24.6 26.2 18.6 28 5Z"/>',
  play: '<path d="M17 11.5c0-2.3 2.4-3.7 4.4-2.6l25 16.5a3 3 0 0 1 0 5.2l-25 16.5c-2 1.1-4.4-.3-4.4-2.6Z"/>',
  stop: '<rect x="14" y="14" width="28" height="28" rx="6"/>',
};
}, {}],

"src/widget/webapp/kit.js": [function (module, exports, require) {
'use strict';
// Small helpers for the page. Runs inside the web view: page.js embeds the function's source, so it must
// not use anything from outside itself.

module.exports = function kit() {
  const esc = (s) => String(s).replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
  // h`…${value}…`: every value is escaped unless it is itself made with h or raw. Missing ones leave nothing.
  const show = (v) => (v == null || v === true || v === false || v !== v ? '' : Array.isArray(v) ? v.map(show).join('') : typeof v === 'object' ? String(v.html || '') : esc(v));
  const raw = (s) => ({ html: String(s == null ? '' : s) });
  const h = (s, ...v) => raw(s.reduce((a, t, i) => a + t + (i < v.length ? show(v[i]) : ''), ''));

  const p2 = (n) => String(n).padStart(2, '0');
  const TPE = 8 * 3600000; // the page thinks in Taiwan time, wherever the phone is
  const clock = (t) => { const d = new Date(t + TPE); return { key: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), hm: `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}` }; };
  const wd = (key) => '日一二三四五六'[new Date(`${key}T00:00:00Z`).getUTCDay()] || '';
  const md = (key) => `${Number(key.slice(5, 7))}/${Number(key.slice(8, 10))}`;
  // 1:02:03, or 2:03 in the last hour
  const left = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const hh = Math.floor(s / 3600); return `${hh ? `${hh}:${p2(Math.floor((s % 3600) / 60))}` : Math.floor(s / 60)}:${p2(s % 60)}`; };
  const rel = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? '現在' : m < 60 ? `${m} 分後` : `${Math.floor(m / 60)} 小時${m % 60 >= 30 && m < 600 ? '半' : ''}後`; };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const ratio = (t, a, b) => (b > a ? clamp((t - a) / (b - a), 0, 1) : 0);

  const ic = (name, size, cls) => raw(`<svg class="i${cls ? ` ${cls}` : ''}" width="${size || 24}" height="${size || 24}" viewBox="0 0 56 56" aria-hidden="true"><use href="#i-${name}"/></svg>`);
  const slug = (file) => String(file || '').replace(/[^a-z0-9]+/gi, '-');
  // Is dark text easier to read on this colour?
  const light = (hex) => { const n = parseInt(String(hex).slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 145; };
  return { h, raw, esc, show, ic, clock, wd, md, left, rel, clamp, ratio, slug, light, p2 };
};
}, {}],

"src/widget/webapp/model.js": [function (module, exports, require) {
'use strict';
// Everything the in-app dashboard shows, worked out from the widget's context as plain JSON: texts are
// final, moments are epoch milliseconds. A part that fails is null and only blanks itself. Pure.

const T = require('../../lib/time');
const M = require('../../lib/macro');
const S = require('../schedule');
const W = require('../weather');
const K = require('../stocks');
const F = require('../feeds');
const A = require('../activities-view');
const C = require('../countdown');
const { describe, baseName } = require('../focus');
const { shortTitle } = require('../notice-view');
const { buildingOf, dormOf, walkMinutes } = require('../leave');
const { NAMES, rotationOf, styleFor } = require('../rotation');
const { hueOf } = require('../pages/look');
const TT = require('../pages/timetable-model');
const { stocksModel, lastCloses } = require('../pages/stocks-model');
const { nowOf, umbrellaAdvice, popOf } = require('../pages/weather-model');
const { neededArt } = require('../large');
const HIDDEN = require('../hidden');

const safe = (fn) => { try { return fn(); } catch (e) { return null; } };
const ms = (d) => (d instanceof Date && !isNaN(d.getTime()) ? d.getTime() : null);
const join = (list, by = '・') => list.filter(Boolean).join(by);
const isWeb = (url) => (/^https?:\/\//i.test(String(url || '')) ? String(url) : null);
const isKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k || ''));

const ICONS = { exam: 'cap', now: 'book', class: 'book', deadline: 'clock', opening: 'bell', event: 'today', todo: 'tick', ride: 'tram', activity: 'people', review: 'doc', date: 'flag', term: 'flag', notice: 'mega', market: 'chart', macro: 'chart', free: 'leaf' };
const iconOf = (kind) => ICONS[kind] || 'today';
const toneOf = (color) => (['red', 'orange', 'blue', 'gray'].includes(color) ? color : 'sec');

// ---------------------------------------------------------------- today's style and its picture

// How a style's picture sits behind the big card: turn = upside down (the star of 星球軌道 goes to the
// top right), pixel = keep hard edges, y / zoom = which part is shown, fit = smaller, so that the lettering in
// the festival pictures stays above the big number.
const FEST = { fit: true };
const SET = { orbit: { turn: true }, rpg: { pixel: true, y: 60 }, neon: { zoom: 1.35, y: 100 }, xmas: FEST, fire: FEST, spring: FEST, school: FEST };

// The variant counter isn't passed on by main.js, but rotation.js tells which tap gives this style.
function dayOf(name, ctx) {
  const n = rotationOf(ctx.cfg.styles).length;
  for (let i = 0; i < n; i++) {
    const s = styleFor(ctx.today, ctx.cfg.styles, { style: { date: ctx.today, n: i } });
    if (s.name === name) return s.day;
  }
  return Math.abs(T.diffDays('2026-12-23', ctx.today));
}

function artOf(name, ctx) {
  const files = safe(() => neededArt(ctx, { name, day: dayOf(name, ctx) }, 'main', { done: {} })) || [];
  const back = files.find((f) => /-(?:bg|sky)-/.test(f)) || files.find((f) => /\.jpg$/.test(f)) || null;
  const front = name === 'play' ? files.find((f) => f !== back && /\.jpg$/.test(f)) : name === 'rpg' ? files.find((f) => f !== back && /\.png$/.test(f)) : null;
  return { back, front: front || null, ...(SET[name] || {}) };
}

function styleModel(ctx, x) {
  const id = x.styleName || 'bento';
  let look = id;
  let art = artOf(id, ctx);
  // Time to go and the ticket have a card of their own here: behind it stays the picture of the day.
  if ((id === 'leave' || id === 'ticket') && !art.back) { look = styleFor(ctx.today, ctx.cfg.styles, {}).name; art = artOf(look, ctx); }
  const extra = ['night', 'xmas', 'fire', 'spring', 'school', ...(ctx.leave ? ['leave'] : []), ...(ctx.ticket ? ['ticket'] : [])];
  return {
    id, name: NAMES[id] || '原本的版面', reason: x.styleReason || null, look, art,
    list: rotationOf(ctx.cfg.styles).map((k) => ({ id: k, name: NAMES[k] })), extra: extra.filter((k) => NAMES[k] && !HIDDEN.has(k)).map((k) => ({ id: k, name: NAMES[k] })),
  };
}

// ---------------------------------------------------------------- 重點

const NO_TICK = new Set(['exam', 'class', 'now', 'term', 'opening', 'free', 'macro', 'market', 'activity']);
const FIXED = new Set(['date:term', 'date:break', 'setup:term']);

// The calendar entry behind a list item: exact time, calendar and notes for the details.
function entries(ctx) {
  const map = new Map();
  for (const e of [...ctx.agenda.tomorrow, ...ctx.agenda.today, ...ctx.countdown.items]) map.set(`cal:${e.title}|${e.startKey}`, e);
  return map;
}

function rangeOf(e) {
  if (e.allDay) return `${T.mdw(e.startKey)}${e.lastKey !== e.startKey ? `–${T.mdw(e.lastKey)}` : ''} 全天`;
  const end = T.dateKey(e.end) === e.startKey ? T.hm(e.end) : `${T.mdw(T.dateKey(e.end))}${T.hm(e.end)}`;
  return `${T.mdw(e.startKey)}${T.hm(e.start)}${e.end > e.start ? `–${end}` : ''}`;
}

const placeText = (place, note) => (place ? `${place}${note === '平常教室' ? '（平常上課的教室）' : note === '教室有改' ? '（教室有改）' : ''}` : null);
const notesOf = (e) => (e && e.notes ? String(e.notes).slice(0, 1500) : null);

function itemOf(i, ctx, raw) {
  const e = raw.get(i.id);
  const group = i.days <= 0 ? 'today' : i.days === 1 ? 'tomorrow' : 'later';
  const usual = i.note === '平常教室';
  const running = i.until && i.until !== '現在';
  let main = i.time || '全天';
  if (i.overdue) main = '過期';
  else if (i.until) main = i.until;
  else if (group === 'later') main = `${i.tentative ? '約 ' : ''}${i.days} 天`;
  else if (i.tentative) main = '未定';
  else if (!i.time && i.kind === 'notice') main = '截止';
  else if (!i.time && (i.kind === 'todo' || i.kind === 'deadline')) main = group === 'today' ? '今天內' : '明天內';
  const date = i.dateText || T.mdw(i.key);
  const when = group === 'later' && !running ? `${date}${i.time || ''}` : null;
  return {
    id: i.id, kind: i.kind, icon: iconOf(i.kind), tone: toneOf(i.color), title: i.title || '沒有標題', group,
    sub: join([when, i.place, usual ? '平常教室' : i.note, i.tentative && group !== 'later' ? '日期還沒確定' : null]),
    main, at: !i.overdue && !i.tentative && i.time && i.at > ctx.now && i.at - ctx.now < 24 * 3600000 ? ms(i.at) : null,
    tick: !!i.canDone, url: isWeb(i.url), go: i.tab === 'class' ? 'class' : i.tab === 'stocks' ? 'stocks' : null,
    course: i.kind === 'class' ? i.id.split(':').slice(2).join(':') : null,
    rows: [
      ['時間', e ? rangeOf(e) : running ? i.until : `${date}${i.time || ''}`],
      ['地點', placeText(i.place, i.note)],
      ['補充', usual ? null : i.note],
      ['行事曆', e && e.calendar],
      ['狀態', i.tentative ? '日期還沒確定' : i.overdue ? '已經過期' : null],
    ].filter((r) => r[1]),
    notes: notesOf(e),
  };
}

function heroModel(ctx, raw) {
  const h = ctx.focus.hero;
  const at = ms(h.target);
  const now = ctx.now.getTime();
  const p = Math.min(1, Math.max(0, Number(h.progress) || 0));
  const e = raw.get(h.id);
  const day = T.addDays(ctx.today, h.days || 0);
  const inClass = h.kind === 'now' || h.kind === 'class';
  return {
    kind: h.kind, id: h.id, icon: iconOf(h.kind), label: h.label, title: h.course && inClass ? h.course.name : h.title || h.name, big: h.big, unit: h.unit, tone: toneOf(h.color), place: h.place, note: h.placeNote,
    when: h.kind === 'now' || h.kind === 'free' ? null : T.mdw(day),
    at, verb: h.verb, from: at && p < 1 ? Math.round(at - (at - now) / (1 - p)) : null, p, bar: at || h.kind !== 'exam' ? h.progressLabel || '' : h.days > 0 ? `還有 ${h.days} 天` : '就是今天',
    tick: !!h.id && !NO_TICK.has(h.kind) && !FIXED.has(h.id), url: isWeb(h.url), course: h.course && inClass ? h.course.id : null,
    rows: [['時間', e ? rangeOf(e) : `${T.mdw(day)}${/^\d{1,2}:\d{2}$/.test(h.big) ? h.big : ''}`], ['地點', placeText(h.place, h.placeNote)], ['行事曆', e && e.calendar]].filter((r) => r[1]),
    notes: notesOf(e),
  };
}

function todayModel(ctx) {
  const raw = entries(ctx);
  const all = ctx.focus.items.map((i) => ({ i, m: itemOf(i, ctx, raw) }));
  const by = (g) => all.filter((o) => o.m.group === g).sort((a, b) => (b.i.late || 0) - (a.i.late || 0) || a.i.at - b.i.at).slice(0, 60).map((o) => o.m);
  const w = ctx.focus.weather;
  return {
    hero: heroModel(ctx, raw),
    line: join([ctx.focus.date, ctx.focus.tag]),
    glance: w ? { icon: ctx.focus.tempIcon || w.icon, temp: ctx.focus.temp || w.range, text: w.umbrella ? `${w.day === '明天' ? '明天' : ''}${w.umbrella}` : w.text } : null,
    error: ctx.countdown.error ? String(ctx.countdown.error) : null,
    groups: [
      { key: 'today', name: '今天', date: T.mdw(ctx.today), items: by('today') },
      { key: 'tomorrow', name: '明天', date: T.mdw(ctx.tomorrow), items: by('tomorrow') },
      { key: 'later', name: '接下來', date: null, items: by('later') },
    ],
  };
}

function leaveModel(ctx) {
  const l = ctx.leave;
  if (!l || !l.active) return null;
  return { at: ms(l.at), start: ms(l.startAt), time: T.hm(l.at), minutes: l.minutes, to: l.to.name, from: l.from.short, what: l.title, room: l.room || '', begins: l.start, exam: l.kind === 'exam', late: !!l.late };
}

function ticketModel(ctx) {
  const t = ctx.ticket;
  if (!t || !t.active) return null;
  return { id: t.id, train: t.train, from: t.from, to: t.to, depart: t.time, arrive: t.arriveAt ? T.hm(t.arriveAt) : null, car: t.car, seat: t.seat, date: T.mdw(t.key), day: T.relDayLabel(ctx.today, t.key), at: ms(t.departAt), gone: !!t.gone };
}

// ---------------------------------------------------------------- 課表

function walkOf(room, ctx, settings) {
  const campus = ctx.cfg.campus;
  const dorm = dormOf(campus, settings);
  const id = dorm && buildingOf(room, campus);
  const minutes = id ? walkMinutes(id, dorm, campus, settings) : null;
  return minutes == null ? null : { minutes, to: campus.buildings[id].name, from: dorm.short };
}

const periodText = (p) => { const s = String(p || ''); return s.length > 1 ? `第 ${s[0]}–${s[s.length - 1]} 節` : s ? `第 ${s} 節` : ''; };

// The following term's timetable is attached to this one's until its first day.
const nextTerm = (ctx) => ((ctx.cfg.semester || {}).next && ctx.courses.next && (ctx.courses.next.courses || []).length ? ctx.courses.next : null);

function courseMap(ctx, settings) {
  const out = {};
  const table = S.periodTable(ctx.courses.periods);
  const exams = ctx.countdown.items.filter((e) => e.kind === 'exam').map((e) => ({ e, d: describe(e, ctx.courses) }));
  const next = nextTerm(ctx);
  for (const [c, list] of [...(next ? next.courses.map((x) => [x, next]) : []), ...(ctx.courses.courses || []).map((x) => [x, ctx.courses])]) {
    const blocks = S.courseBlocks(c, table);
    out[c.id] = {
      id: c.id, name: c.name, short: c.short || baseName(c.name), en: c.nameEn || null, teacher: c.teacher || null, room: c.room || null, was: c.roomChanged ? c.configRoom : null, hue: hueOf(c, list),
      wd: c.weekday % 7, start: blocks[0] ? blocks[0].start : null, end: blocks[0] ? blocks[0].end : null,
      when: blocks.map((b) => `週${T.WEEKDAY_NAMES[c.weekday % 7]} ${b.start}–${b.end}`).join('、') || null, periods: blocks.map((b) => periodText(b.periods)).join('、'),
      walk: safe(() => walkOf(c.room, ctx, settings)),
      exams: exams.filter(({ d }) => d.course && d.course.id === c.id).slice(0, 4).map(({ e, d }) => ({ title: d.title, when: `${T.mdw(e.startKey)}${e.allDay ? '' : T.hm(e.start)}`, left: e.days <= 0 ? '今天' : e.days === 1 ? '明天' : `${e.days} 天` })),
    };
  }
  return out;
}

const examOf = (x) => (x ? { type: x.type || '考試', name: x.name || '', start: T.hm(x.start), end: T.hm(x.end), own: !!x.own } : null);

function weekOf(now, key, label) {
  const n = (now.cfg.semester || {}).next;
  const ctx = n && T.addDays(T.weekStart(key), 4) >= n.classesStart ? { ...now, courses: now.courses.next || { ...now.courses, courses: [] }, cfg: { ...now.cfg, semester: n } } : now;
  const m = TT.weekModel(ctx, key);
  return {
    label, range: `${T.md(m.monday)}–${T.md(T.addDays(m.monday, 4))}`, exam: m.examWeek,
    days: m.days.map((d) => ({
      key: d.key, name: d.name, date: Number(d.key.slice(8)), today: d.today, past: d.past, off: d.off, mark: d.mark,
      blocks: d.cells.flat().map((b) => ({ id: b.course.id, name: TT.shortOf(b.course), room: TT.roomShort(b.course.room), s: b.startMin, e: b.endMin, from: ms(b.startAt), to: ms(b.endAt), hue: hueOf(b.course, ctx.courses), changed: !!b.course.roomChanged, exam: examOf(b.exam) })),
    })),
  };
}

// The class (or exam) of this moment, or the next one.
function topClass(ctx, settings) {
  const { now } = ctx;
  const day = safe(() => TT.timelineDay(ctx));
  const b = day && day.blocks.find((x) => x.endAt > now);
  if (!b) return null;
  const x = b.exam;
  const from = x ? x.start : b.startAt;
  const to = x ? x.end : b.endAt;
  const on = from <= now;
  const first = !day.blocks.some((y) => y.endAt <= now);
  const place = x ? x.place || (x.own ? b.course.room : null) : b.course.room;
  return {
    on, id: b.course.id || null, hue: b.course.id ? hueOf(b.course, nextTerm(ctx) && nextTerm(ctx).courses.some((c) => c.id === b.course.id) ? nextTerm(ctx) : ctx.courses) : '#FF453A', exam: x ? x.type : null,
    label: on ? (x ? '考試中' : '上課中') : day.today ? (x ? '等一下考試' : first ? '第一堂' : '下一堂') : `${T.relDayLabel(ctx.today, day.key)}${x ? '的考試' : '第一堂'}`,
    name: x && !x.own ? x.name : b.course.name, place, changed: !!b.course.roomChanged && !x, teacher: x ? null : b.course.teacher || null,
    start: T.hm(from), end: T.hm(to), from: ms(from), to: ms(to), verb: on ? (x ? '後考完' : '後下課') : x ? '後開始' : '後上課', live: on || from - now < 36 * 3600000,
    walk: on ? null : safe(() => walkOf(place, ctx, settings)),
  };
}

function classModel(ctx, settings) {
  const info = ctx.todayInfo;
  const monday = T.weekStart(ctx.today);
  const weekend = T.weekdayOf(ctx.today) % 6 === 0;
  let weeks = [weekOf(ctx, monday, '這週'), weekOf(ctx, T.addDays(monday, 7), '下週')];
  if (!weeks.some((w) => w.days.some((d) => d.blocks.length))) weeks = ctx.status.next ? [weekOf(ctx, ctx.status.next.dateKey, `${T.md(T.weekStart(ctx.status.next.dateKey))} 那週`)] : [];
  const blocks = weeks.flatMap((w) => w.days.flatMap((d) => d.blocks));
  const brk = safe(() => TT.breakModel(ctx));
  const term = safe(() => TT.termOf(ctx));
  const raw = entries(ctx);
  const starts = (ctx.cfg.semester || {}).classesStart;
  // Exams of the week shown, also those outside class hours (Saturdays, evenings).
  const exams = weeks.length ? C.examsInWeek(ctx.countdown.items, weekend ? T.addDays(monday, 7) : monday) : [];
  return {
    top: topClass(ctx, settings), weeks, pick: weekend && weeks.length > 1 ? 1 : 0,
    from: blocks.length ? Math.floor(Math.min(...blocks.map((y) => y.s)) / 60) : 9, to: blocks.length ? Math.ceil(Math.max(...blocks.map((y) => y.e)) / 60) : 16,
    line: brk ? `${ctx.breakName || '寒假'}第 ${brk.day} 天` : term ? (term.week ? `第 ${term.week} 週${info.exam ? `・${info.exam.label}` : term.text ? `・${term.text}` : ''}` : term.start) : info.offLabel || '',
    term: term && term.week ? { week: term.week, total: term.total, exams: term.exams } : null,
    wait: brk ? { days: brk.days, label: `${ctx.breakName || '寒假'}第 ${brk.day} 天`, name: '開學', when: brk.when, week: brk.term.week, total: brk.term.total }
      : info.beforeStart && term ? { days: T.diffDays(ctx.today, starts), label: '還沒開學', name: '開學', when: T.mdw(starts), week: 0, total: 0 } : null,
    unset: !!info.afterTerm,
    dates: brk || !weeks.length ? TT.comingDates(ctx, 8).map((i) => itemOf({ ...i, days: i.days || 0 }, ctx, raw)) : [],
    exams: exams.map((e) => { const d = describe(e, ctx.courses); return { title: d.title, md: T.md(e.startKey), wd: T.weekdayName(e.startKey), when: e.allDay ? '全天' : `${T.hm(e.start)}–${T.hm(e.end)}`, place: d.place || null, hue: d.course ? hueOf(d.course, ctx.courses) : '#FF453A', tentative: !!e.uncertain }; }),
    changes: ((ctx.courseState && ctx.courseState.changes) || []).slice(0, 5).map((c) => { const at = T.parseTime(c.at); return { text: String(c.message || ''), when: at ? `${T.mdw(T.dateKey(at))} 發現` : '' }; }).filter((c) => c.text),
  };
}

// ---------------------------------------------------------------- 台股

// Closes the phone has collected, with their dates, ending with the price on the tile.
function closesOf(history, q) {
  if (!q || !Number.isFinite(q.price)) return [];
  const by = {};
  for (const [key, day] of Object.entries(history || {})) {
    const v = day && day[q.code] && day[q.code].close;
    if (isKey(key) && (!q.dateKey || key <= q.dateKey) && Number.isFinite(v) && v > 0) by[key] = v;
  }
  if (q.dateKey) by[q.dateKey] = q.price;
  const keys = Object.keys(by).sort();
  return keys.length < 3 ? [] : keys.map((k) => [T.mdw(k), by[k]]);
}

function quoteOf(q, name, s, waiting) {
  if (!q || !Number.isFinite(q.price)) return null;
  const pct = waiting ? null : q.changePct;
  const c = waiting ? null : q.change;
  const money = (n) => (Number.isFinite(n) && n > 0 ? K.formatPrice(n) : null);
  const inDay = [q.low, q.high].every((n) => Number.isFinite(n) && n > 0) && q.high > q.low;
  return {
    code: q.code, name: name || q.name || q.code, price: K.formatPrice(q.price), pct: Number.isFinite(pct) ? K.formatPct(pct) : '—', dir: { up: 'up', down: 'down' }[K.trendColor(Number.isFinite(pct) ? pct : null)] || 'flat',
    chg: Number.isFinite(c) ? `${c > 0 ? '+' : c < 0 ? '−' : ''}${K.formatPrice(Math.round(Math.abs(c) * 100) / 100)}` : null,
    lim: K.limitText(q.limit), src: { bid: '買一價', ask: '賣一價', prev: '昨收價' }[q.priceSource] || null,
    open: money(q.open), high: money(q.high), low: money(q.low), prev: money(q.prev), vol: q.code === 't00' || !(q.volume > 0) ? null : K.formatVolume(q.volume),
    week: s.weekly && Number.isFinite(s.weekly[q.code]) ? K.formatPct(s.weekly[q.code]) : null, at: inDay ? Math.min(1, Math.max(0, (q.price - q.low) / (q.high - q.low))) : null, pts: closesOf(s.history, q),
  };
}

function stockModel(ctx) {
  const s = ctx.stocks;
  const list = ctx.cfg.watchlist || {};
  const m = stocksModel(ctx);
  const before = s.ok ? lastCloses(s, ctx.today, ctx.p.minutes) : null;
  const raw = before ? before.quotes : s.quotes || {};
  const quotes = {};
  for (const x of K.symbolsOf(list)) { const q = quoteOf(raw[x.code], x.name, s, m.waiting); if (q) quotes[x.code] = q; }
  const index = list.index && list.index.code;
  const dates = [
    ...((ctx.market && ctx.market.events) || []).map((e) => ({ key: e.key, title: e.title, note: e.note === T.mdw(e.key) ? null : e.note, us: false })),
    ...M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 6).map((e) => ({ key: T.dateKey(e.time), title: e.title, note: `${T.hm(e.time)}${e.confirmed === false ? '・預估，還沒公布' : ''}`, us: true })),
  ].sort((a, b) => a.key.localeCompare(b.key)).slice(0, 14);
  return {
    ok: s.ok, error: s.error ? String(s.error) : null, status: m.status, waiting: m.waiting, quotes,
    tiles: m.tiles.map((t) => t.code).filter((c) => quotes[c]).sort((a, b) => Number(b === index) - Number(a === index)),
    themes: (s.ok ? m.themes : []).map((t, i) => { const th = (list.themes || [])[i] || {}; return { name: th.name || t.name, pct: m.waiting || t.pct == null ? '—' : K.formatPct(t.pct), dir: m.waiting ? 'flat' : t.dir, k: m.waiting ? 0 : t.depth, lead: m.waiting || !t.lead ? null : t.lead.name, stocks: (th.stocks || []).map((x) => ({ code: x.code, name: x.name })) }; }),
    up: m.waiting ? [] : m.movers.up.map((x) => x.code), down: m.waiting ? [] : m.movers.down.map((x) => x.code),
    dates: dates.map((d) => ({ md: T.md(d.key), wd: T.weekdayName(d.key), title: d.title, note: d.note, us: d.us, left: d.key <= ctx.today ? '今天' : d.key === ctx.tomorrow ? '明天' : `${T.diffDays(ctx.today, d.key)} 天` })),
  };
}

// ---------------------------------------------------------------- 天氣

const moodOf = (code) => (code == null ? 'cloudy' : code >= 95 ? 'storm' : code >= 51 ? 'rain' : code >= 45 ? 'fog' : code === 3 ? 'overcast' : code === 2 ? 'cloudy' : 'clear');

function skyOf(ctx, code) {
  const s = ctx.sun;
  const h = T.parts(ctx.now).hh;
  let time = h >= 6 && h < 18 ? 'day' : 'night';
  if (s) {
    const near = (d) => Math.abs(ctx.now - d) < 40 * 60000;
    time = near(s.sunset) ? 'dusk' : near(s.sunrise) ? 'dawn' : s.isUp ? 'day' : 'night';
  }
  return { time, mood: moodOf(code) };
}

function sunsetModel(ctx) {
  const s = ctx.sunset;
  if (!s || !Number.isFinite(s.score)) return null;
  const time = (d) => { const t = T.parseTime(d); return t ? T.hm(t) : null; };
  const at = T.parseTime(s.at);
  const key = s.key || (at ? T.dateKey(at) : ctx.today);
  const word = (k) => (k === ctx.today ? '今天' : k === ctx.tomorrow ? '明天' : null);
  const score = (n) => Math.round(Math.min(100, Math.max(0, Number(n) || 0)));
  return {
    score: score(s.score), time: at ? T.hm(at) : null, at: ms(at), day: word(key) || T.mdw(key), label: s.label || '', reason: s.reason || '',
    days: (Array.isArray(s.days) ? s.days : []).filter((d) => d && Number.isFinite(d.score)).slice(0, 5).map((d) => ({ name: word(d.key) || (isKey(d.key) ? `週${T.weekdayName(d.key)}` : String(d.wd || '')), score: score(d.score), time: time(d.at), label: d.label || '', reason: d.reason || '' })),
  };
}

function weatherModel(ctx) {
  const w = ctx.weather;
  const span = (d) => (d && d.min != null && d.max != null ? { hi: Math.round(d.max), lo: Math.round(d.min) } : null);
  const hours = !w.ok ? [] : W.hoursBetween(w.wx, ctx.now, new Date(ctx.now.getTime() + 24 * 3600000)).filter((h) => h.temp != null).slice(0, 25).map((h) => {
    const d = W.describeCode(h.code, h.isDay);
    return { h: h.hour, day: h.key === ctx.today ? '今天' : '明天', t: Math.round(h.temp * 10) / 10, pop: Math.round(popOf(h)), mm: h.precip, uv: h.uv == null ? null : Math.round(h.uv), icon: d.symbol, text: d.text === '—' ? '' : d.text, wet: W.isWet(h) };
  });
  const a = ctx.airNow;
  const s = ctx.sun;
  const t = w.tomorrow;
  const plan = w.notification;
  return {
    ok: w.ok, error: w.error ? String(w.error) : null, place: ctx.place && ctx.place.name ? ctx.place.name : '西子灣', here: !!(ctx.place && ctx.place.name),
    updated: w.fetchedAt ? `${T.dateKey(w.fetchedAt) === ctx.today ? '' : `${T.md(T.dateKey(w.fetchedAt))} `}${T.hm(w.fetchedAt)} 更新` : '', stale: !!w.stale,
    now: safe(() => nowOf(w.wx, ctx.now)), span: span(w.today), umbrella: safe(() => umbrellaAdvice(ctx)), hours, sky: skyOf(ctx, w.current ? w.current.code : null), sunshine: w.sun ? { text: w.sun.text, strong: w.sun.kind === 'strong' } : null,
    tomorrow: t ? { ...(span(t) || {}), text: t.text === '—' ? '' : t.text, icon: t.symbol, pop: t.popMax == null ? null : Math.round(t.popMax), uv: t.uvMax == null ? null : Math.round(t.uvMax), date: T.mdw(ctx.tomorrow), need: !!(w.umbrellaTomorrow && w.umbrellaTomorrow.need) } : null,
    air: a && a.level ? { aqi: a.aqi, pm: a.pm25 == null ? null : Math.round(a.pm25), label: a.level.label, color: a.level.color, peak: a.peak && a.peak.aqi > a.aqi + 5 ? `今天最高 ${a.peak.aqi}（${a.peak.hour} 點）` : null } : null,
    sun: s ? { rise: T.hm(s.sunrise), set: T.hm(s.sunset), up: s.isUp, from: ms(s.sunrise), to: ms(s.sunset), next: s.next === 'sunset' ? '日落' : '日出', nextAt: ms(s.nextAt), cloud: s.cloud } : null,
    sunset: safe(() => sunsetModel(ctx)),
    days: safe(() => w.wx.days.filter((d) => d.key >= ctx.today).map((d) => ({ d: W.daySummary(w.wx, d.key), key: d.key })).filter(({ d }) => span(d)).slice(0, 6).map(({ d, key }) => ({ name: key === ctx.today ? '今天' : key === ctx.tomorrow ? '明天' : `週${T.weekdayName(key)}`, ...span(d), icon: d.symbol, pop: Math.round(d.popMax || 0) }))) || [],
    plan: plan ? (plan.action === 'schedule' ? `${plan.dayWord} 07:30 會提醒你帶傘` : '明早不用帶傘，不會提醒') : null,
  };
}

// ---------------------------------------------------------------- 公告, 活動, 單車

function noticeModel(ctx) {
  const n = ctx.notices;
  const every = F.sortedNotices(n.feed);
  const fresh = new Set((n.recent || []).map((x) => x.id));
  const row = (x) => ({ id: String(x.id || x.url), title: shortTitle(x.title), full: String(x.title), from: join([x.group, x.unit]), date: isKey(x.date) ? T.md(x.date) : '', url: isWeb(x.url), fresh: fresh.has(x.id), due: isKey(x.deadline) && x.deadline >= ctx.today ? T.md(x.deadline) : null });
  return {
    ok: !!n.feed, text: n.feed ? null : n.missing ? '公告還沒準備好，晚點再看' : '公告暫時抓不到', checked: n.checkedAt ? `${T.dateKey(n.checkedAt) === ctx.today ? '' : `${T.md(T.dateKey(n.checkedAt))} `}${T.hm(n.checkedAt)} 檢查過` : '', fresh: fresh.size,
    errors: ((n.feed && n.feed.errors) || []).map((e) => `${e.name || e.source || '某個來源'}：${e.message || '抓不到'}`),
    due: (n.deadlines || []).slice(0, 10).map((x) => ({ ...row(x), title: x.short, md: T.md(x.deadline), wd: T.weekdayName(x.deadline), left: x.deadline === ctx.today ? '今天' : x.deadline === ctx.tomorrow ? '明天' : `${T.diffDays(ctx.today, x.deadline)} 天`, hot: T.diffDays(ctx.today, x.deadline) <= 2 })),
    list: every.filter((x) => !x.hidden).slice(0, 200).map(row), hidden: every.filter((x) => x.hidden).slice(0, 60).map(row),
  };
}

function activityModel(ctx) {
  const a = ctx.activities;
  const o = a.opening;
  return {
    ok: !!a.feed, url: isWeb(a.booking), opening: o ? { name: o.name, at: ms(o.openAt), when: `${T.mdw(T.dateKey(o.openAt))}${T.hm(o.openAt)}`, slot: `${T.mdw(o.dateKey)}${o.start}` } : null,
    list: (a.upcoming || []).slice(0, 60).map((s) => {
      const opened = !s.openAt || s.openAt <= ctx.now;
      return { name: s.name, no: !!s.declined, md: T.md(s.dateKey), wd: T.weekdayName(s.dateKey), time: `${s.start}${s.end ? `–${s.end}` : ''}`, place: s.location || '', clash: s.conflict || null, spots: opened ? A.spotsText(s) || null : null, full: s.avail === 0, few: s.avail != null && s.avail > 0 && s.avail <= 3, opens: opened ? null : `${T.mdw(T.dateKey(s.openAt))}${T.hm(s.openAt)} 開放預約` };
    }),
  };
}

/** What deps.loadLiveYoubike() gave → rows for the page. */
function bikeModel(live, now) {
  const list = live && Array.isArray(live.stations) ? live.stations : [];
  const at = live && live.updatedAt ? T.parseTime(live.updatedAt) : null;
  const num = (n) => (Number.isFinite(n) && n >= 0 ? n : null);
  return {
    error: live && live.error ? String(live.error) : null, updated: at ? `${T.hm(at)} 更新` : '',
    list: list.slice().sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite)).map((s) => {
      const upd = F.stationUpdatedAt(s, live);
      return { name: F.shortStationName(s.name), star: !!s.favorite, bikes: num(s.bikes), docks: num(s.docks), total: num(s.total), stale: F.isStationStale(s, live, now), closed: s.status != null && s.status !== 1, time: upd ? T.hm(upd) : '' };
    }),
  };
}

// ---------------------------------------------------------------- 工具, 設定, 新增

function toolsModel(ctx, settings) {
  const s = ctx.study || {};
  const g = ctx.game || {};
  const f = ctx.food || {};
  const week = (s.week || []).map((d) => ({ day: d.day, min: d.minutes || 0, today: d.key === ctx.today }));
  const chest = g.chest;
  return {
    study: { on: !!s.running, from: ms(s.startedAt), to: ms(s.endsAt), min: s.minutes || null, today: s.today || 0, week, sum: week.reduce((a, d) => a + d.min, 0), lengths: s.lengths || [25, 50] },
    food: { pick: f.pick || null, n: f.count || 0, list: f.list || [], meal: f.meal || '今晚', own: !!(settings.foods && settings.foods.length) },
    game: { level: g.level || 1, have: g.have || 0, need: g.need || 200, streak: g.streak || 0, alive: !!g.alive, best: g.best || 0, chest: chest ? { name: chest.name, left: chest.days <= 0 ? '今天' : chest.days === 1 ? '明天' : `${chest.days} 天後` } : null, loot: (g.loot || []).slice(0, 40).map((l) => ({ item: l.item, label: l.label || '寶物', name: l.name || '', md: isKey(l.key) ? T.md(l.key) : '' })) },
  };
}

const SWITCHES = [
  ['leave', '該出門了', '每天第一堂或考試，算好走路時間'], ['sunset', '夕陽', '70 分以上，日落前 40 分鐘'], ['close', '收盤小卡', '收盤後第一次更新時傳一則'],
  ['word', '天氣一句話', '前一晚 20:30，明天特別不一樣才傳'], ['select', '選課提醒', '開始前 10 分鐘、截止前 1 小時'],
];

function statusOf(ctx, last) {
  const r = last && last.json;
  const at = last && T.parseTime(last.savedAt);
  if (!r || !at) return { title: '還沒在主畫面上畫過', sub: '把大尺寸小工具放到主畫面，這裡就會有紀錄', bad: false };
  const day = T.dateKey(at) === ctx.today ? '' : `${T.md(T.dateKey(at))} `;
  return {
    title: r.problem ? '上次有問題，請截圖給 Claude' : `${day}${T.hm(at)} 更新正常`, bad: !!r.problem,
    sub: join([r.problem, NAMES[r.style] || (r.family && r.family !== 'large' ? '中、小尺寸' : '沒有畫出來'), r.missingArt ? `少 ${r.missingArt} 張背景圖，下次再下載` : null, Number.isFinite(r.ms) ? `${(r.ms / 1000).toFixed(1)} 秒` : null]),
  };
}

function settingsModel(ctx, x, settings) {
  const campus = ctx.cfg.campus || {};
  const dorm = dormOf(campus, settings);
  const mine = new Set((ctx.courses.courses || []).map((c) => buildingOf(c.room, campus)).filter(Boolean));
  const f = x.flags || {};
  const off = settings.off || {};
  const src = ctx.cfg._sources || {};
  const builtin = Object.keys(src).filter((k) => src[k] === 'builtin');
  return {
    dorm: dorm ? { id: dorm.id, list: Object.entries(campus.dorms || {}).map(([id, name]) => ({ id, name })) } : null,
    walk: Object.entries(campus.buildings || {}).map(([id, b]) => ({ id, name: b.name, code: (b.codes || [])[0] || id, min: walkMinutes(id, dorm, campus, settings), mine: mine.has(id) })).filter((b) => b.min != null).sort((a, b) => Number(b.mine) - Number(a.mine)),
    own: settings.walk || {}, off, switches: SWITCHES.map(([key, name, sub]) => ({ key, name, sub, on: off[key] !== true })),
    auto: off.autoStyle !== true, ticket: off.ticket !== true,
    flags: Object.fromEntries(['remindersOn', 'locationOn', 'tapOpensApp', 'classicLarge', 'classicApp'].map((k) => [k, !!f[k]])), muted: !!f.notifyFailed,
    done: Object.keys(ctx.done || {}).length, status: statusOf(ctx, x.lastRun), version: x.version || '', builtin: builtin.length ? `設定檔用內建版本：${builtin.join('、')}` : null,
  };
}

// For the 新增 form: the days ahead, and per course which of them it is held on.
function addModel(ctx) {
  const sem = ctx.cfg.semester || {};
  const held = {};
  for (let i = 0; i < 60; i++) {
    const key = T.addDays(ctx.today, i);
    for (const b of S.blocksForDate(key, ctx.courses, sem)) if (T.at(key, b.startMin) > ctx.now) (held[b.course.id] = held[b.course.id] || []).push(key);
  }
  return { days: Array.from({ length: 17 }, (_, i) => T.addDays(ctx.today, i)), order: ((ctx.todayInfo.winterBreak && nextTerm(ctx)) || ctx.courses).courses.map((c) => c.id), held };
}

/**
 * ctx → everything the page draws. x: { version, styleName, styleReason, flags, settings, lastRun }
 */
function appModel(ctx, x = {}) {
  const settings = { walk: {}, foods: null, off: {}, dorm: null, ...(x.settings || ctx.settings || {}) };
  return {
    now: ms(ctx.now), today: ctx.today, style: safe(() => styleModel(ctx, x)) || { id: 'bento', name: '', reason: null, look: 'bento', art: {}, list: [], extra: [] },
    main: safe(() => todayModel(ctx)), leave: safe(() => leaveModel(ctx)), ticket: safe(() => ticketModel(ctx)), courses: safe(() => courseMap(ctx, settings)) || {},
    classes: safe(() => classModel(ctx, settings)), stocks: safe(() => stockModel(ctx)), weather: safe(() => weatherModel(ctx)), notices: safe(() => noticeModel(ctx)), activities: safe(() => activityModel(ctx)),
    tools: safe(() => toolsModel(ctx, settings)), settings: safe(() => settingsModel(ctx, x, settings)), add: safe(() => addModel(ctx)) || { days: [], order: [], held: {} },
  };
}

module.exports = { appModel, bikeModel };
}, {"../../lib/time":"src/lib/time.js","../../lib/macro":"src/lib/macro.js","../schedule":"src/widget/schedule.js","../weather":"src/widget/weather.js","../stocks":"src/widget/stocks.js","../feeds":"src/widget/feeds.js","../activities-view":"src/widget/activities-view.js","../countdown":"src/widget/countdown.js","../focus":"src/widget/focus.js","../notice-view":"src/widget/notice-view.js","../leave":"src/widget/leave.js","../rotation":"src/widget/rotation.js","../pages/look":"src/widget/pages/look.js","../pages/timetable-model":"src/widget/pages/timetable-model.js","../pages/stocks-model":"src/widget/pages/stocks-model.js","../pages/weather-model":"src/widget/pages/weather-model.js","../large":"src/widget/large.js","../hidden":"src/widget/hidden.js"}],

"src/widget/webapp/page.js": [function (module, exports, require) {
'use strict';
// The whole page as one HTML string: styles, icons, the frame, and the functions that run in it (their
// source comes from toString(), so the bundler needs to know nothing about this). No network, no files.

const css = require('./css');
const icons = require('./icons');
const kit = require('./kit');
const draw = require('./draw');
const views = require('./views');
const client = require('./client');
const pixels = require('../styles/rpg-loot.json');

// JSON that is safe inside a <script> and in evaluateJavaScript().
const json = (v) => JSON.stringify(v === undefined ? null : v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
// Without indentation and comment lines: about a tenth less to load.
const source = (fn) => String(fn).replace(/^\s*\/\/.*$/gm, '').replace(/\n\s+/g, '\n').replace(/<\/(?=script)/gi, '<\\/');

const TABS = [['main', '重點', 'star'], ['class', '課表', 'cal'], ['stocks', '台股', 'chart'], ['weather', '天氣', 'cloudsun'], ['more', '更多', 'grid']];
const PAGES = ['notices', 'acts', 'bikes', 'tools', 'settings'];

/** boot: { model, tab, pics: { file: data URI }, at: only in the preview, the moment to pretend it is } */
function pageHtml(boot) {
  const { ic } = kit();
  const panel = (id, cls) => `<div class="panel${cls || ''}" id="p-${id}" role="tabpanel">${id === 'weather' ? '<div class="sky"><div id="sky"><u style="left:-60px;top:70px;width:300px;height:110px"></u><u style="left:180px;top:200px;width:320px;height:120px;animation-duration:85s"></u><u style="left:-20px;top:380px;width:340px;height:120px;animation-duration:70s"></u><canvas id="fx"></canvas></div></div>' : ''}<div class="in" id="in-${id}"></div></div>`;
  return `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="dark"><title>NSYSU HUD</title><style>${css}</style><style id="pics"></style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 56 56">${v}</symbol>`).join('')}</svg>
<div id="app">${TABS.map(([id]) => panel(id)).join('')}${PAGES.map((id) => panel(id, ' page')).join('')}
<div id="ptr"><i></i></div><div id="edge"></div>
<header id="bar"><button id="back" data-a="back" aria-label="返回"><i>${ic('left', 21).html}</i></button><span id="bt"></span><button id="plus" data-a="add" aria-label="新增"><i>${ic('plus', 21).html}</i></button></header>
<div id="tabs"><nav role="tablist"><i id="thumb"></i>${TABS.map(([id, name, icon]) => `<button id="t-${id}" role="tab" data-a="tab" data-to="${id}">${ic(icon, 28).html}${name}</button>`).join('')}</nav></div></div>
<div id="dim"></div><div id="sheet" role="dialog" aria-modal="true"><div class="gr" id="grab"></div><div class="sb" id="body"></div></div><div id="toast" role="status"><div></div></div>
<label id="hap" style="position:absolute;left:-99px;opacity:0;pointer-events:none" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>
<script>(function(){'use strict';var K=(${source(kit)})();var D=(${source(draw)})(K,${json(pixels)});var V=(${source(views)})(K,D);window.HUD=(${source(client)})(window,K,D,V,${json(boot)});})();</script></body></html>`;
}

module.exports = { pageHtml, json };
}, {"./css":"src/widget/webapp/css.js","./icons":"src/widget/webapp/icons.js","./kit":"src/widget/webapp/kit.js","./draw":"src/widget/webapp/draw.js","./views":"src/widget/webapp/views.js","./client":"src/widget/webapp/client.js","../styles/rpg-loot.json":"src/widget/styles/rpg-loot.json"}],

"src/widget/webapp/views.js": [function (module, exports, require) {
'use strict';
// What every tab, page and sheet of the dashboard looks like: (model, UI state, { now, w }) → [[key, html]].
// client.js only touches the parts whose HTML changed. Runs inside the web view (see kit.js): K = kit(),
// D = draw(). Moments that tick (data-t, data-bar, data-ring) are filled in by client.js.

module.exports = function views(K, D) {
  const { h, raw, ic, rel, clock, wd, md, clamp, slug, light } = K;
  const join = (l) => l.filter(Boolean).join('・');
  const pct = (n) => `${(clamp(n, 0, 1) * 100).toFixed(1)}%`;

  // ------------------------------------------------------------ pieces

  const title = (t, sub, glow) => ['title', h`${glow ? h`<div class="glow" style="--g:${glow}"></div>` : ''}<div class="lt"><p>${sub || ''}</p><h1>${t}</h1></div>`];
  const head = (t, note, btn) => h`<div class="sh"><h2>${t}</h2>${note ? h`<small>${note}</small>` : ''}${btn || ''}</div>`;
  const sorry = (icon, t, sub, btn) => h`<div class="card sorry">${ic(icon, 34)}<b>${t}</b>${sub ? h`<p>${sub}</p>` : ''}${btn || ''}</div>`;
  const again = h`<button class="pill" data-a="refresh">${ic('refresh', 17)}重新抓</button>`;
  const badge = (icon, tone, n) => h`<span class="bdg t-${tone || 'sec'}">${ic(icon, n || 21)}</span>`;
  const bar = (p, live) => h`<span class="pb"><i ${live ? raw(`data-bar="${Number(live[0])},${Number(live[1])}" style="width:0"`) : raw(`style="width:${pct(p)}"`)}></i></span>`;
  const seg = (n, on, buttons, cls) => h`<div class="seg ${cls || ''}" style="--n:${n}"><i style="transform:translateX(${on * 100}%)${on < 0 ? ';opacity:0' : ''}"></i>${buttons}</div>`;
  const count = (t) => h`<b class="num" data-t="${t}">0:00</b>`;

  // One line of a list. "5 天" gets a big number.
  function row(i, now) {
    const m = /^(約 )?(\d+) 天$/.exec(i.main);
    const soon = i.group === 'today' && i.at > now ? rel(i.at - now) : '';
    const right = m ? h`${m[1] ? h`<em>約 </em>` : ''}<b class="num">${m[2]}</b><em>天</em>` : h`<b class="${/^\d/.test(i.main) ? 'num' : 'w'}">${i.main}</b>`;
    return h`<div class="it" data-row="${i.id}">${i.tick
      ? h`<button class="ck t-${i.tone}" data-a="tick" data-id="${i.id}" aria-label="完成：${i.title}"><i>${ic('check', 17)}</i></button>`
      : h`<span class="ck">${badge(i.icon, i.tone, 19)}</span>`}<button class="tx" data-a="item" data-id="${i.id}"><span class="ti"><b>${i.title}</b>${i.sub ? h`<small>${i.sub}</small>` : ''}</span><span class="rt t-${i.tone}">${right}${soon ? h`<small>${soon}</small>` : ''}</span></button></div>`;
  }

  // ------------------------------------------------------------ 重點

  const picture = (file, cls, style) => (file ? h`<div class="${cls} pic-${slug(file)}" style="${style || ''}"></div>` : '');

  function leaveCard(l) {
    return h`<button class="lv${l.late ? ' late' : ''}" data-a="tab" data-to="class"><div><span class="w">${ic('walk', 27)}</span><span><b>${l.late ? '該出門了' : `${l.time} 出門`}</b><small>走到${l.to} ${l.minutes} 分鐘</small></span><span class="c">${count(l.late ? l.start : l.at)}<small>${l.late ? (l.exam ? '後開始' : '後上課') : '後出門'}</small></span></div><div class="way"><span>${l.from}</span><u></u><i></i><u></u><span>${l.room || l.to}・${l.begins} ${l.what}</span></div></button>`;
  }

  function ticketCard(t) {
    return h`<button class="tk" data-a="item" data-id="${t.id}"><div class="a"><div class="h"><b>${t.train ? `高鐵 ${t.train}` : '高鐵'}</b><span>${t.day.includes('/') ? t.date : `${t.day} ${t.date}`}</span></div><div class="m"><b class="num">${t.depart}</b><span>${join([t.from, t.to]).replace('・', ' → ')}</span></div><div class="f">${t.car ? h`<span>${t.car} 車</span>` : ''}${t.seat ? h`<span>${t.seat}</span>` : ''}${t.arrive ? h`<span>${t.arrive} 到</span>` : ''}${!t.car && !t.seat && !t.arrive ? h`<span>座位沒有寫在行事曆</span>` : ''}</div></div><div class="b">${t.gone ? h`<b>開車了</b>` : h`<em>還有</em>${count(t.at)}`}</div></button>`;
  }

  function hero(m, done) {
    const d = m.main.hero;
    const a = m.style.art || {};
    const g = m.main.glance;
    const big = String(d.big || '');
    const at = `${a.zoom ? `background-size:auto ${a.zoom * 100}%;` : ''}${a.y != null ? `background-position:50% ${a.y}%;` : ''}`;
    return h`<div class="hero"><div class="art${a.turn ? ' turn' : ''}${m.style.look === 'wave' ? ' wave' : ''}" data-art>${/^(?:wave|metro|night)$/.test(m.style.look) ? D.scene(m.style.look, 'hero', big) : h`<div class="soft">${D.scene(m.style.look, 'hero', big)}</div>`}${picture(a.back, `pic${a.pixel ? ' px' : ''}${a.fit ? ' fit' : ''}`, at)}</div>${m.leave || m.ticket ? '' : picture(a.front, `front f-${m.style.look}${a.pixel ? ' px' : ''}`)}<div class="scrim"></div>
<div class="lt"><p>${m.main.line}${g ? h`<span class="gl">${D.wx(g.icon, 19)}${g.temp}${g.text ? ` ${g.text}` : ''}</span>` : ''}</p><h1>重點</h1></div>${m.leave ? leaveCard(m.leave) : ''}${m.ticket ? ticketCard(m.ticket) : ''}
<div class="hb t-${d.tone === 'sec' ? 'blue' : d.tone}" data-a="hero" role="button" style="${done ? 'opacity:.45' : ''}"><span class="tag">${ic(d.icon, 17)}${d.label}</span><div class="big${/[\u3400-\u9fff]/.test(big) ? ' cjk' : ''}">${big}${d.unit ? h`<em>${d.unit}</em>` : ''}</div><h2>${d.title}</h2>${d.place || d.when ? h`<p>${join([d.at || !d.when ? null : d.when, d.place, d.note])}</p>` : ''}${d.at || d.bar || d.p ? h`<div class="cd">${d.at ? h`${count(d.at)}<span>${d.verb}</span>` : d.bar ? h`<span style="margin:0">${d.bar}</span>` : ''}${bar(d.p, d.at && d.from ? [d.from, d.at] : null)}</div>` : ''}${d.tick ? h`<button class="okb" data-a="tick" data-id="${d.id}" data-name="${d.title}" aria-label="完成">${ic('check', 26)}</button>` : ''}</div></div>`;
  }

  function quick(m) {
    const t = m.tools || {};
    const s = t.study || {};
    const f = t.food || {};
    return h`<div class="qa"><button data-a="add">${badge('plus', 'blue', 24)}<span>新增</span></button>${s.on
      ? h`<button data-a="page" data-to="tools"><span class="rg">${D.ring(0, { size: 40, w: 5, id: 'qr', from: '#ffc24b', to: '#ff8a00', live: `${s.from},${s.to}` })}<b>${ic('book', 16)}</b></span><span class="num" data-t="${s.to}">0:00</span></button>`
      : h`<button data-a="study" data-n="25">${badge('timer', 'orange', 24)}<span>讀書 25 分</span></button>`}<button data-a="eat">${badge('fork', 'green', 22)}<span>${f.pick ? String(f.pick).slice(0, 6) : `${f.meal || '今晚'}吃什麼`}</span></button><button data-a="style">${badge('brush', 'pink', 22)}<span>換風格</span></button></div>`;
  }

  function main(m, s, e) {
    const d = m.main;
    if (!d) return [title('重點'), ['sorry', sorry('warn', '這一頁暫時畫不出來', '下拉重新抓一次資料', again)]];
    const gone = (id) => s.gone[id] > e.now;
    const out = [['hero', hero(m, gone(d.hero.id))], ['quick', quick(m)]];
    if (d.error) out.push(['error', h`<div style="height:12px"></div>${sorry('warn', '讀不到行事曆', `${d.error}。到 iPhone 設定 → Scriptable，打開「行事曆」。`)}`]);
    for (const g of d.groups) {
      const list = g.items.filter((i) => !gone(i.id));
      if (!list.length && g.key !== 'today') continue;
      out.push([`g-${g.key}`, h`${head(g.name, join([g.date, list.length > 1 ? `${list.length} 項` : null]))}<div class="card flat">${list.length ? list.map((i) => row(i, e.now)) : h`<div class="it"><span class="ck">${badge('leaf', 'green', 19)}</span><span class="tx"><span class="ti"><b>今天沒有別的事</b></span></span></div>`}</div>`]);
    }
    return out;
  }

  // ------------------------------------------------------------ 課表

  function nowCard(t) {
    return h`<button class="card now${t.on ? ' on' : ''}${light(t.hue) ? ' lt1' : ''}" style="--c:${t.hue}" data-a="course" data-id="${t.id || ''}"><div class="r"><span class="l">${t.label}</span>${t.live ? h`<span>${count(t.on ? t.to : t.from)} ${t.verb}</span>` : h`<span>${t.start}</span>`}</div><h3>${t.name}${t.exam && t.exam !== t.name ? ` ${t.exam}` : ''}</h3><p>${join([t.place, t.changed ? '教室有改' : null, t.teacher]) || '地點沒有寫'}</p>${t.on ? bar(0, [t.from, t.to]) : h`<div style="height:10px"></div>`}<div class="k"><span>${t.start}${t.on ? '' : `–${t.end}`}</span><span>${t.on ? t.end : t.walk ? `${t.walk.from}走過去 ${t.walk.minutes} 分` : ''}</span></div></button>`;
  }

  const half = (n) => (/^[\u3400-\u9fff]{4}$/.test(n) ? h`${n.slice(0, 2)}<br>${n.slice(2)}` : n);

  function grid(w, c, now) {
    const H = 52; // points per hour
    const y = (min) => ((min - c.from * 60) * H) / 60;
    const t = clock(now);
    const on = w.days.some((d) => d.key === t.key) && t.min >= c.from * 60 && t.min <= c.to * 60;
    const height = (c.to - c.from) * H;
    const hours = Array.from({ length: c.to - c.from + 1 }, (_, i) => c.from + i);
    const block = (b, d) => {
      const live = b.from <= now && now < b.to;
      const [code, no] = String(b.room || '').split(/ (?=\d)/);
      return h`<button class="bk${b.to <= now ? ' past' : live ? ' live' : ''}${light(b.hue) ? ' lt1' : ''}${b.exam ? ' ex' : ''}" style="--c:${b.hue};top:${y(b.s).toFixed(1)}px;height:${(((b.e - b.s) * H) / 60).toFixed(1)}px" data-a="course" data-id="${b.id}" data-day="${d.key}"><b>${half(b.name)}</b><em>${b.exam ? h`<u>${b.exam.type}</u>` : ''}${code}${no ? h`<br>${no}` : ''}</em></button>`;
    };
    return h`<div class="tt"><span></span>${w.days.map((d) => h`<div class="d${d.key === t.key ? ' today' : d.key < t.key ? ' past' : ''}">${d.name}<b>${d.date}</b>${d.mark === 'exam' ? h`<i></i>` : ''}</div>`)}
<div class="ax" style="height:${height}px">${hours.map((x) => (on && Math.abs(x * 60 - t.min) < 17 ? '' : h`<span style="top:${y(x * 60)}px">${x}</span>`))}${on ? h`<span class="n" style="top:${y(t.min).toFixed(1)}px">${t.hm}</span>` : ''}</div>${w.days.map((d) => h`<div class="co${d.key === t.key ? ' today' : ''}${d.off && !d.blocks.length ? ' off' : ''}">${d.off && !d.blocks.length ? h`<span>${d.off.name || d.off.label || '沒有課'}</span>` : d.blocks.map((b) => block(b, d))}${on && d.key === t.key ? h`<i class="nl" style="top:${y(t.min).toFixed(1)}px"></i>` : ''}</div>`)}</div>`;
  }

  const dateRow = (x, right, sub, attr) => h`<${raw(attr ? `button ${attr}` : 'div')} class="dl"><span class="db"><b>${x.md}</b><small>${x.wd}</small></span><span class="ti"><b>${x.title}</b>${sub ? h`<small>${sub}</small>` : ''}</span>${right || ''}</${raw(attr ? 'button' : 'div')}>`;

  function classes(m, s, e) {
    const c = m.classes;
    if (!c) return [title('課表'), ['sorry', sorry('cal', '課表暫時畫不出來', '下拉重新抓一次資料', again)]];
    const out = [title('課表', c.line, c.top ? c.top.hue : '#0a84ff')];
    if (c.term) out.push(['term', h`<div class="term">${Array.from({ length: c.term.total }, (_, i) => h`<i class="${i + 1 < c.term.week ? 'd' : i + 1 === c.term.week ? 'n' : ''}${c.term.exams.includes(i + 1) ? ' e' : ''}"></i>`)}</div>`]);
    if (c.top) out.push(['top', nowCard(c.top)]);
    if (c.wait) out.push(['wait', h`<div class="card wait"><div class="rg">${D.ring(c.wait.total ? c.wait.week / c.wait.total : 0, { size: 116, w: 11, id: 'wr', from: '#7cc4ff', to: '#0a84ff', track: 'rgba(255,255,255,.16)' })}<b class="num">${c.wait.days}</b></div><div><p>${c.wait.label}</p><h3>還有 ${c.wait.days} 天${c.wait.name}</h3><p>${c.wait.when}</p></div></div>`]);
    if (c.unset) out.push(['unset', sorry('cal', '新學期課表還沒設定', '選完課，把課號給 Claude 就會更新')]);
    const n = c.weeks.length;
    if (n) {
      const k = Math.min(s.week == null ? c.pick : s.week, n - 1);
      const w = c.weeks[k];
      out.push(['grid', h`<div class="card"><div class="wh"><div><b>${w.exam || (n > 1 ? '課表' : w.label)}</b><small>${w.range}</small></div>${n > 1 ? seg(n, k, c.weeks.map((x, i) => h`<button class="${i === k ? 'on' : ''}" data-a="week" data-n="${i}">${x.label}</button>`)) : ''}</div>${grid(w, c, e.now)}</div>`]);
    } else if (!c.wait && !c.unset) out.push(['none', sorry('leaf', '這陣子沒有課')]);
    if (c.exams.length) out.push(['exams', h`${head(c.pick ? '下週的考試' : '這週的考試')}<div class="card flat">${c.exams.map((x) => dateRow(x, h`<span class="x">${x.tentative ? '未確定' : ''}</span>`, join([x.when, x.place])))}</div>`]);
    if (c.dates.length) out.push(['dates', h`${head('重要日期')}<div class="card flat">${c.dates.map((i) => row(i, e.now))}</div>`]);
    if (c.changes.length) out.push(['changes', h`${head('課程有異動')}<div class="card flat">${c.changes.map((x) => h`<div class="it"><span class="ck">${badge('bolt', 'orange', 19)}</span><span class="tx"><span class="ti"><b>${x.text}</b><small>${x.when}</small></span></span></div>`)}</div>`]);
    return out;
  }

  // ------------------------------------------------------------ 台股

  const values = (q) => q.pts.map((p) => p[1]);

  function tile(q) {
    return h`<button class="qt ${q.dir}" data-a="stock" data-id="${q.code}"><b>${q.name}</b><span class="p">${q.price}</span><span class="c">${q.pct}${q.lim ? ` ${q.lim}` : ''}${q.chg ? h`<small>${q.chg}</small>` : ''}</span>${q.pts.length > 2 ? D.spark(values(q), { w: 180, h: 62, id: `s${q.code}`, dir: q.dir, line: 2.4 }) : h`<span style="flex:1;min-height:26px"></span>`}<div class="z">${q.at == null ? '' : h`<div class="dr"><i style="left:${pct(q.at)}"></i></div><div class="dk"><span>${q.low}</span><span>${q.high}</span></div>`}</div></button>`;
  }

  function quoteRow(q, name) {
    if (!q) return h`<div class="qr"><span><b>${name.name}</b><small>${name.code}</small></span><span></span><span class="e"><small>沒有資料</small></span></div>`;
    return h`<button class="qr ${q.dir}" data-a="stock" data-id="${q.code}"><span><b>${q.name}</b><small>${q.code}${q.lim ? `・${q.lim}` : ''}</small></span><span>${q.pts.length > 2 ? D.spark(values(q), { w: 64, h: 30, id: `r${q.code}`, dir: q.dir, line: 1.8, end: false, pad: 3 }) : ''}</span><span class="e"><b>${q.price}</b><span class="qp">${q.pct}</span></span></button>`;
  }

  // Deeper colour = bigger move; white text stays readable on the deepest one.
  const heat = (t) => { const [r, g, b] = { up: [190, 36, 30], down: [22, 118, 56], flat: [70, 70, 76] }[t.dir]; const k = 0.34 + 0.66 * clamp(t.k, 0, 1); return `rgb(${[r, g, b].map((v, i) => Math.round([30, 30, 33][i] * (1 - k) + v * k)).join(',')})`; };

  function stocks(m) {
    const s = m.stocks;
    const flow = s && s.tiles[0] && s.quotes[s.tiles[0]] ? s.quotes[s.tiles[0]].dir : 'flat';
    const out = [title('台股', s ? s.status : '', { up: '#ff453a', down: '#30d158', flat: '#5b6b85' }[flow])];
    if (!s) return [...out, ['sorry', sorry('chart', '台股暫時畫不出來', '', again)]];
    if (!s.ok || !Object.keys(s.quotes).length) out.push(['sorry', sorry('chart', '抓不到台股報價', s.error || '等一下再試一次', again)]);
    else {
      if (s.tiles.length) out.push(['tiles', h`<div class="q2">${s.tiles.map((c) => tile(s.quotes[c]))}</div>`]);
      if (s.themes.length) out.push(['themes', h`${head('題材', s.waiting ? '開盤後才有漲跌' : '顏色越深，漲跌越多')}<div class="heat">${s.themes.map((t, i) => h`<button class="${i < 2 || s.themes.length < 3 ? 'w3' : ''}" style="background:${heat(t)}" data-a="theme" data-n="${i}"><b>${t.name}</b><span><span class="num">${t.pct}</span>${t.lead ? h`<small>${t.lead}</small>` : ''}</span></button>`)}</div>`]);
      const side = (t, l) => h`<div><h4>${t}</h4>${l.map((c) => s.quotes[c]).filter(Boolean).map((q) => h`<button class="${q.dir}" data-a="stock" data-id="${q.code}"><span>${q.name}</span><span>${q.pct}</span></button>`)}</div>`;
      if (s.up.length || s.down.length) out.push(['movers', h`<div class="mv">${s.up.length ? side('漲最多', s.up) : ''}${s.down.length ? side('跌最多', s.down) : ''}</div>`]);
    }
    if (s.dates.length) out.push(['dates', h`${head('台股日程')}<div class="card flat">${s.dates.map((d) => dateRow({ ...d, title: d.title }, h`<span class="x">${d.left}</span>`, h`${d.us ? h`<span class="us">美股</span>` : ''}${d.note || (d.us ? '' : '台股')}`))}</div>`]);
    out.push(['note', h`<p class="note">紅漲綠跌。報價來自證交所基本市況報導，只供參考。</p>`]);
    return out;
  }

  // ------------------------------------------------------------ 天氣

  const hourText = (x) => h`<b>${x.day} ${x.h}:00</b><span>${Math.round(x.t)}°${x.text ? `・${x.text}` : ''}・降雨 ${x.pop}%${x.uv != null ? `・UV ${x.uv}` : ''}</span>`;

  function weather(m, s, e) {
    const w = m.weather;
    if (!w || !w.ok) return [title('天氣', w ? w.place : ''), ['sorry', sorry('cloudsun', '抓不到天氣', (w && w.error) || '等一下再試一次', again)]];
    const out = [title('天氣', join([w.place, w.stale ? `${w.updated}，還沒更新` : w.updated]))];
    const n = w.now;
    if (n) out.push(['now', h`<div class="wn"><div><div class="t">${n.temp}</div><p>${n.text || '—'}</p><small>${join([n.feels, w.span ? `${w.span.lo}–${w.span.hi}°` : null])}</small></div>${D.wx(n.icon, 128)}</div>`]);
    if (w.umbrella) out.push(['umbrella', h`<div class="card um${w.umbrella.need ? ' need' : ''}">${badge('umbrella', '', 26)}<div><b>${w.umbrella.title}</b><small>${w.umbrella.sub}</small></div></div>`]);
    if (w.hours.length > 3) {
      const pop = Math.max(...w.hours.map((x) => x.pop));
      const uv = Math.max(...w.hours.map((x) => x.uv || 0));
      const at = w.hours.find((x) => (x.uv || 0) === uv);
      out.push(['hours', h`<div class="card"><div class="rd"><b>接下來 24 小時</b><span>手指滑過看每小時</span></div><div class="plot" data-plot="hours">${D.dayChart(w.hours, Math.min(e.w, 640) - 64)}</div><div class="lg"><span><i></i>降雨機率，最高 ${pop}%</span>${uv >= 1 ? h`<span><i class="u"></i>UV 最高 ${uv}（${at.h} 點）</span>` : ''}</div></div>`]);
    }
    if (w.sunset) {
      const x = w.sunset;
      out.push(['sunset', h`<div class="card ss"><div class="r"><div><small>${x.day}的夕陽</small><div class="s">${x.score}<em>分</em></div><p>${x.label}</p><small>${join([x.reason, x.time ? `${x.time} 日落` : null])}</small></div>${x.days.length > 1 ? h`<div class="bars">${x.days.map((d, i) => h`<div class="${i ? '' : 'on'}"><b>${d.score}</b><i style="height:${Math.round(8 + d.score * 0.62)}px"></i>${d.name.replace(/^週/, '')}</div>`)}</div>` : ''}</div></div>`]);
    }
    if (w.days.length > 2) {
      const lo = Math.min(...w.days.map((d) => d.lo));
      const hi = Math.max(...w.days.map((d) => d.hi));
      const at = (v) => (hi === lo ? 0 : (v - lo) / (hi - lo));
      out.push(['days', h`<div class="card"><h4>${ic('cal', 17)}接下來幾天</h4>${w.days.map((d) => h`<div class="fd"><span>${d.name}</span>${D.wx(d.icon, 30)}<small>${d.pop >= 20 ? `${d.pop}%` : ''}</small><span class="num cool">${d.lo}°</span><span class="tr"><i style="left:${pct(at(d.lo))};right:${pct(1 - at(d.hi))}"></i></span><span class="num">${d.hi}°</span></div>`)}</div>`]);
    } else if (w.tomorrow) {
      const t = w.tomorrow;
      out.push(['days', h`<div class="card um">${D.wx(t.icon, 46)}<div><b>明天 ${t.lo == null ? '' : `${t.lo}–${t.hi}°`}</b><small>${join([t.text, t.pop == null ? null : `降雨 ${t.pop}%`, t.uv == null ? null : `UV ${t.uv}`])}</small></div></div>`]);
    }
    const a = w.air;
    const x = w.sun;
    if (a || x) {
      out.push(['pair', h`<div class="w2">${a ? h`<div class="card aq"><h4>${ic('leaf', 17)}空氣品質</h4><b>${a.aqi}</b><p>${a.label}</p><div class="g"><i style="left:${pct(clamp(a.aqi / 300, 0.03, 0.97))}"></i></div><small>${join([a.pm == null ? null : `PM2.5 ${a.pm}`, a.peak])}${a.pm != null || a.peak ? '。' : ''}模式推估，不是測站實測</small></div>` : ''}${x ? h`<div class="card"><h4>${ic('sunset', 17)}${x.next}</h4><div class="sn"><span><b data-t="${x.nextAt}">0:00</b>後${x.next}</span></div>${D.arc(x.up ? clamp((e.now - x.from) / (x.to - x.from), 0, 1) : null, 140)}<div class="sn" style="font-size:13px;margin-top:-6px"><span>${x.rise}</span><span>${x.set}</span></div></div>` : ''}</div>`]);
    }
    if (w.sunshine || w.plan) out.push(['tips', h`<div class="card" style="display:grid;gap:12px">${w.sunshine ? h`<div class="um">${badge('sunset', '', 25)}<div><small>${w.sunshine.text}</small></div></div>` : ''}${w.plan ? h`<div class="um">${badge('bell', '', 23)}<div><small>${w.plan}</small></div></div>` : ''}</div>`]);
    return out;
  }

  // ------------------------------------------------------------ 更多

  const box = (icon, color) => h`<span class="g" style="--gc:${color}">${ic(icon, 23)}</span>`;
  const RED = 'linear-gradient(#ff6b5e,#e8352b)';
  const GREEN = 'linear-gradient(#4fe07f,#1fae4c)';
  const BLUE = 'linear-gradient(#4aa5ff,#0a72e8)';
  const ORANGE = 'linear-gradient(#ffb84a,#f58400)';
  const GRAY = 'linear-gradient(#9a9aa1,#636369)';
  const VIOLET = 'linear-gradient(#a78bff,#6a45e8)';

  function more(m) {
    const n = m.notices || { due: [], fresh: 0 };
    const a = m.activities || { list: [] };
    const t = m.tools || {};
    const next = a.list.find((x) => !x.clash && !x.full && !x.no);
    const study = t.study || {};
    const g = t.game || {};
    const lines = [...(n.due || []).slice(0, 2).map((x) => [x.md, `${x.title} 截止`]), ...(n.list || []).filter((x) => x.fresh).map((x) => ['新的', x.title, true])].slice(0, 3);
    const top = Math.max(30, ...(study.week || []).map((d) => d.min));
    return [title('更多', '', '#7d7aff'), ['cards', h`<div class="mo"><button class="wide" data-a="page" data-to="notices"><span class="top">${box('mega', RED)}${n.fresh ? h`<span class="n">${n.fresh}</span>` : ''}</span><h3>公告</h3>${lines.length ? lines.map(([k, t, f]) => h`<span class="ln"><b class="${f ? 'f' : ''}">${k}</b><span>${t}</span></span>`) : h`<p>${n.text || '沒有新的，也沒有快截止的'}</p>`}</button>
<button data-a="page" data-to="acts">${box('people', BLUE)}<h3>活動</h3><p>${next ? `${next.md}（${next.wd}）${next.name}` : a.ok ? '這兩週沒有場次' : '暫時抓不到'}</p></button><button data-a="page" data-to="bikes">${box('bike', GREEN)}<h3>單車</h3><p>打開看即時車數</p></button>
<button class="wide" data-a="page" data-to="tools"><span class="top">${box('timer', ORANGE)}${study.on ? h`<span class="num" style="font-size:24px;font-weight:700" data-t="${study.to}">0:00</span>` : h`<span class="mini">${(study.week || []).map((d) => h`<i class="${d.today ? 'on' : ''}" style="height:${Math.round((d.min / top) * 40)}px"></i>`)}</span>`}</span><h3>工具</h3><p>${join([study.today ? `今天讀了 ${study.today} 分` : '讀書計時', '今晚吃什麼', `打王記分 Lv.${g.level || 1}`])}</p></button><button class="wide low" data-a="page" data-to="settings">${box('gear', GRAY)}<span class="ti"><h3>設定</h3><p>${m.style.name ? `今天的風格：${m.style.name}` : '風格、通知、走路時間'}</p></span>${ic('right', 20)}</button></div>`]];
  }

  function notices(m, s) {
    const n = m.notices;
    if (!n || !n.ok) return [title('公告'), ['sorry', sorry('mega', (n && n.text) || '公告暫時抓不到', '', again)]];
    const q = String(s.q || '').trim().toLowerCase();
    const hit = (x) => !q || `${x.full} ${x.from}`.toLowerCase().includes(q);
    const line = (x) => h`<button class="dl pl nt" data-a="open" data-url="${x.url || ''}">${x.fresh ? h`<i class="dotn"></i>` : h`<i class="o"></i>`}<span class="ti"><b>${x.title}</b><small>${join([x.from, x.date])}</small></span>${x.due ? h`<span class="x">${x.due} 截止</span>` : x.fresh ? h`<span class="x new">新的</span>` : ''}</button>`;
    const due = n.due.filter(hit);
    const list = n.list.filter(hit);
    const hidden = n.hidden.filter(hit);
    const out = [title('公告', join([n.checked])), ['find', h`<label class="find">${ic('search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="找公告" aria-label="找公告"></label>`]];
    if (n.errors.length && !q) out.push(['errors', h`<p class="note">${n.errors.join('；')}</p>`]);
    if (due.length) out.push(['due', h`${head('快截止')}<div class="card flat">${due.map((x) => h`<button class="dl nt" data-a="open" data-url="${x.url || ''}"><span class="db${x.hot ? ' hot' : ''}"><b>${x.md}</b><small>${x.wd}</small></span><span class="ti"><b>${x.title}</b><small>${x.from}</small></span><span class="x${x.hot ? ' hot' : ''}">${x.left}</span></button>`)}</div>`]);
    out.push(['list', list.length ? h`${head(q ? '找到的公告' : '全部', `${list.length} 則`)}<div class="card flat">${list.slice(0, s.all ? 200 : 40).map(line)}${list.length > 40 && !s.all ? h`<button class="li blue no" data-a="all"><span class="ti"><b>再看 ${list.length - 40} 則</b></span></button>` : ''}</div>` : sorry('search', q ? '找不到這個詞' : '目前沒有公告')]);
    if (hidden.length) out.push(['hidden', h`${head('收起來的', `${hidden.length} 則`, h`<button data-a="hidden">${s.hidden || q ? '收合' : '展開'}</button>`)}${s.hidden || q ? h`<div class="card flat">${hidden.map(line)}</div>` : h`<p class="note" style="margin-top:0">碩博士班、替代役、徵才這類，不通知也不放在小工具上。</p>`}`]);
    return out;
  }

  function acts(m) {
    const a = m.activities;
    if (!a || !a.ok) return [title('活動'), ['sorry', sorry('people', '活動暫時抓不到', '', again)]];
    const out = [title('活動', 'EEARS，接下來 14 天')];
    if (a.opening) out.push(['opening', h`<button class="card um" style="width:calc(100% - 32px);background:linear-gradient(150deg,#7a4a00,#3a2300)" data-a="open" data-url="${a.url || ''}">${badge('bell', 'orange', 24)}<div><b>${a.opening.when} 開放預約</b><small>${a.opening.name}，${a.opening.slot}</small></div></button>`]);
    out.push(['list', a.list.length ? h`<div class="card flat">${a.list.map((x) => dateRow({ md: x.md, wd: x.wd, title: x.name }, x.spots ? h`<span class="x${x.few ? ' hot' : ''}">${x.spots}</span>` : '', h`${join([x.time, x.place])}${x.no || x.clash || x.opens ? h`<br><span${raw(x.no || x.clash ? '' : ' style="color:#ffb340"')}>${x.no ? '這次不去' : x.clash ? `跟「${x.clash}」衝堂` : x.opens}</span>` : ''}`, a.url ? `data-a="open" data-url="${K.esc(a.url)}"${x.clash || x.full || x.no ? ' style="opacity:.5"' : ''}` : ''))}</div>` : sorry('leaf', '這兩週沒有場次')]);
    out.push(['note', h`<p class="note">點一下打開預約網站。跟上課衝堂或額滿的會變淡。</p>`]);
    return out;
  }

  function bikes(m, s) {
    const b = s.bikes;
    const out = [title('單車', s.busy.bikes ? '正在抓即時車數…' : b ? b.updated : '')];
    if (!b) return [...out, ['wait', sorry('bike', s.busy.bikes ? '抓資料中' : '還沒有資料', '全台資料約 6 MB，用行動網路會慢一點')]];
    if (b.error) out.push(['error', h`<p class="note" style="margin-bottom:10px">抓不到最新的：${b.error}</p>`]);
    out.push(['list', b.list.length ? h`<div class="card flat">${b.list.map((x) => h`<div class="bi${x.stale || x.closed ? ' old' : x.bikes != null && x.bikes <= 2 ? ' low' : ''}"><div class="n">${x.bikes == null ? '—' : x.bikes}<small>可借</small></div><div><b>${x.star ? h`<u>★</u>` : ''}${x.name}</b>${x.total ? bar((x.bikes || 0) / x.total) : ''}</div><small>${x.closed ? '暫停' : x.docks == null ? '' : `可還 ${x.docks}`}${x.time ? h`<br>${x.time}` : ''}</small></div>`)}</div>` : sorry('bike', '沒有站點資料')]);
    out.push(['again', h`<div style="padding:4px 16px 0"><button class="btn" data-a="bikes" ${s.busy.bikes ? raw('disabled') : ''}>${ic('refresh', 19)}重新抓</button></div>`]);
    return out;
  }

  // ------------------------------------------------------------ 工具

  function foodCard(m, s) {
    const f = (m.tools || {}).food || { list: [] };
    const n = (s.foods || f.list).length;
    return h`<div class="card fo"><small>${f.meal || '今晚'}吃</small><div class="pick" data-pick>${f.pick || (n ? '還沒抽' : '清單是空的')}</div><div class="btns" style="margin-top:8px"><button class="btn" data-a="food" ${n ? '' : raw('disabled')}>${f.pick ? '再抽一次' : '抽一個'}</button><button class="btn" data-a="foods">清單（${n}）</button></div></div>`;
  }

  function tools(m, s) {
    const t = m.tools;
    if (!t) return [title('工具'), ['sorry', sorry('timer', '工具暫時畫不出來', '', again)]];
    const y = t.study;
    const g = t.game;
    const top = Math.max(60, ...y.week.map((d) => d.min));
    const k = Math.max(0, y.lengths.indexOf(s.len));
    const face = y.on ? h`<div class="num" data-t="${y.to}">0:00</div><small>${y.min} 分鐘</small>` : h`<div class="num">${y.lengths[k]}:00</div><small>今天 ${y.today} 分</small>`;
    return [title('工具', '', '#ff9f0a'),
      ['study', h`<div class="card sy"><div class="rg">${D.ring(0, { size: 216, w: 15, id: 'sr', from: '#ffc24b', to: '#ff7a00', track: 'rgba(255,159,10,.2)', live: y.on ? `${y.from},${y.to}` : null })}<div>${face}</div></div>${y.on ? '' : h`<div style="width:100%;margin-top:18px">${seg(y.lengths.length, k, y.lengths.map((n, i) => h`<button class="${i === k ? 'on' : ''}" data-a="len" data-n="${n}">${n} 分鐘</button>`))}</div>`}<div class="btns">${y.on ? h`<button class="btn" data-a="stop">${ic('stop', 18)}結束</button>` : h`<button class="btn main" data-a="study">${ic('play', 18)}開始讀書</button>`}</div></div>`],
      ['week', h`<div class="card"><div class="wt"><b>這 7 天</b><small>共 ${y.sum} 分鐘</small></div><div class="wb">${y.week.map((d) => h`<div class="${d.today ? 'on' : ''}">${d.min ? h`<b>${d.min}</b>` : ''}<i style="height:${Math.round((d.min / top) * 58)}px"></i>${d.day}</div>`)}</div></div>`],
      ['food', foodCard(m, s)],
      ['game', h`<div class="card ga"><div class="r"><span class="lv1">Lv.${g.level}</span><div class="xp">${bar(g.have / g.need)}<small>${g.have}/${g.need}</small></div><span class="fl">${D.pixel('flame', 24)}<span><b>${g.streak}</b> 天</span></span></div><div class="lo">${g.chest ? h`<div class="q">${D.pixel('chest', 44)}<small>${g.chest.left}打開</small></div>` : ''}${g.loot.map((l) => h`<div>${D.pixel(l.item, 44)}<b>${l.label}</b><small>${l.name}</small></div>`)}${!g.chest && !g.loot.length ? h`<div class="e">${D.pixel('chest', 44)}<small>還沒有寶物</small></div>` : ''}</div></div>`],
      ['note', h`<p class="note">完成事情和讀書會加經驗值，考完一科掉一件寶物。${g.best > 1 ? `最長連續 ${g.best} 天。` : ''}</p>`]];
  }

  // ------------------------------------------------------------ 設定

  const sw = (on) => h`<span class="sw${on ? ' on' : ''}"></span>`;
  const toggle = (attr, on, t, sub, icon) => h`<button class="li${icon ? '' : ' no'}" role="switch" aria-checked="${String(!!on)}" ${raw(attr)}>${icon || ''}<span class="ti"><b>${t}</b>${sub ? h`<small>${sub}</small>` : ''}</span>${sw(on)}</button>`;
  const link = (attr, t, sub) => h`<button class="li blue no" ${raw(attr)}><span class="ti"><b>${t}</b>${sub ? h`<small>${sub}</small>` : ''}</span></button>`;
  const si = (icon, color) => h`<span class="g" style="--gc:${color}">${ic(icon, 20)}</span>`;

  function settings(m, s) {
    const d = m.settings;
    const st = m.style;
    if (!d) return [title('設定'), ['sorry', sorry('gear', '設定暫時畫不出來', '', again)]];
    const flag = (k) => (k in s.sw ? s.sw[k] : d.flags[k]);
    const on = (k, v) => (k in s.sw ? s.sw[k] : v);
    const thumb = (x) => h`<button data-a="preview" data-id="${x.id}" class="${x.id === st.id ? 'on' : ''}" aria-label="預覽${x.name}"><span>${D.scene(x.id, `t-${x.id}`, '09:10')}</span>${x.name}</button>`;
    const min = (b) => (b.id in s.walk ? s.walk[b.id] : b.min);
    const step = (b) => h`<div class="li no"><span class="ti"><b>${b.name}</b><small>${b.code}</small></span><span class="sp"><button data-a="step" data-id="${b.id}" data-n="-1" aria-label="${b.name}少一分鐘">${ic('minus', 18)}</button><b>${min(b)} 分</b><button data-a="step" data-id="${b.id}" data-n="1" aria-label="${b.name}多一分鐘">${ic('plus', 18)}</button></span></div>`;
    const mine = d.walk.filter((b) => b.mine);
    const rest = d.walk.filter((b) => !b.mine);
    const dorm = d.dorm ? Math.max(0, d.dorm.list.findIndex((x) => x.id === (s.dorm || d.dorm.id))) : 0;
    const icons = { leave: ['walk', ORANGE], sunset: ['sunset', 'linear-gradient(#ff9a5a,#d8456f)'], close: ['chart', RED], word: ['cloudsun', BLUE], select: ['book', GREEN] };
    return [title('設定'),
      ['style', h`${head('今天的風格', join([st.name, { 考試: '因為要考試', 下雨: '因為下雨', 節日: '因為是節日' }[st.reason]]))}<div class="card"><div class="sg">${st.list.map(thumb)}</div><div class="btns"><button class="btn" data-a="style">${ic('brush', 19)}換下一套</button></div></div>`],
      ['special', h`${head('特別版', '點一下看大圖')}<div class="card"><div class="sg">${st.extra.map(thumb)}</div><div class="btns"><button class="btn" data-a="preview" data-id="medium">中尺寸</button><button class="btn" data-a="preview" data-id="small">小尺寸</button></div></div><div class="card flat">${toggle('data-a="sw" data-k="autoStyle"', on('autoStyle', d.auto), '風格跟著天氣或考試換', '下雨、考試前、節日會先換成那一套', si('brush', VIOLET))}${toggle('data-a="sw" data-k="ticket"', on('ticket', d.ticket), '高鐵車票畫面', '開車前一天換成車票', si('tram', ORANGE))}</div>`],
      ['notify', h`${head('通知')}<div class="card flat">${d.muted ? h`<div class="li"><span class="g" style="--gc:${RED}">${ic('warn', 20)}</span><span class="ti"><b>通知沒有打開</b><small>到 iPhone 設定 → Scriptable → 通知，打開才收得到</small></span></div>` : ''}${d.switches.map((x) => toggle(`data-a="sw" data-k="${x.key}"`, on(x.key, x.on), x.name, x.sub, si(...(icons[x.key] || ['bell', GRAY]))))}</div>`],
      ['walk', h`${head('走路時間')}<div class="card">${d.dorm ? seg(d.dorm.list.length, dorm, d.dorm.list.map((x, i) => h`<button class="${i === dorm ? 'on' : ''}" data-a="dorm" data-id="${x.id}">${x.name}</button>`)) : ''}<div style="margin:8px -16px -14px">${mine.map(step)}${s.moreWalk ? rest.map(step) : ''}${rest.length ? link('data-a="walks"', s.moreWalk ? '收合' : `其他 ${rest.length} 棟`) : ''}</div></div>`],
      ['phone', h`${head('小工具和 App')}<div class="card flat">${toggle('data-a="flag" data-k="remindersOn"', flag('remindersOn'), 'iPhone 提醒事項', '到期的會出現在「重點」，按圓圈就完成', si('tick', BLUE))}${toggle('data-a="flag" data-k="locationOn"', flag('locationOn'), '放假時天氣跟著我走', '寒暑假才用大概位置查天氣', si('loc', GREEN))}${toggle('data-a="flag" data-k="tapOpensApp"', flag('tapOpensApp'), '小工具按鈕改成打開 App', '按了沒反應時再打開', si('phone', GRAY))}${toggle('data-a="flag" data-k="classicLarge"', flag('classicLarge'), '大尺寸改回原本的版面', '不想每天換風格的時候', si('grid', GRAY))}${toggle('data-a="flag" data-k="classicApp"', flag('classicApp'), 'App 改回舊的清單', '下次打開 App 時生效', si('doc', GRAY))}</div>`],
      ['do', h`${head('資料')}<div class="card flat">${link('data-a="siri"', '用 Siri 新增考試', '說一句話就寫進行事曆')}${link('data-a="refresh"', s.busy.refresh ? '正在抓…' : '重新抓資料')}${link('data-a="update"', s.busy.update ? '正在更新…' : '立即更新主程式與設定', '平常一天自動檢查一次')}${d.done ? link('data-a="clear"', `恢復已完成的 ${d.done} 項`, '只影響小工具，不會動到 iPhone 提醒事項') : ''}</div>`],
      ['status', h`${head('大尺寸小工具')}<div class="card um">${badge(d.status.bad ? 'warn' : 'check', d.status.bad ? 'orange' : 'green', 22)}<div class="sel"><b>${d.status.title}</b><small>${d.status.sub}</small></div></div>`],
      ['version', h`<p class="note sel">NSYSU HUD ${d.version}${d.builtin ? h`<br>${d.builtin}` : ''}</p>`]];
  }

  // ------------------------------------------------------------ sheets: (model, state, env) → { title, parts }

  const kv = (rows) => h`<dl class="kv">${rows.map(([k, v]) => h`<div><dt>${k}</dt><dd class="sel">${v}</dd></div>`)}</dl>`;

  const sheet = {
    item(m, i) {
      return { title: h`${i.title}`, icon: badge(i.icon, i.tone, 21), parts: [['kv', h`<div class="card" style="padding:4px 16px">${kv(i.rows)}</div>`], ['notes', i.notes ? h`<div class="card"><p class="ntx sel">${i.notes}</p></div>` : ''], ['do', i.url || i.tick || i.go === 'stocks' ? h`<div class="btns" style="margin-top:4px">${i.url ? h`<button class="btn${i.tick ? '' : ' main'}" data-a="open" data-url="${i.url}">${ic('arrowup', 18)}打開網頁</button>` : ''}${i.tick ? h`<button class="btn main" data-a="tick" data-id="${i.id}" data-name="${i.title}">${ic('check', 19)}標成完成</button>` : ''}</div>` : '']] };
    },
    course(m, c) {
      return { title: h`${c.name}${c.en ? h`<small>${c.en}</small>` : ''}`, parts: [
        ['hd', h`<div class="hd" style="--c:${c.hue}"><b>${c.room || '教室沒有寫'}</b><p>${c.was ? `教室有改，原本在 ${c.was}` : c.walk ? `${c.walk.to}，${c.walk.from}走過去 ${c.walk.minutes} 分鐘` : ''}</p></div>`],
        ['kv', h`<div class="card" style="padding:4px 16px">${kv([['時間', join([c.when, c.periods])], ['老師', c.teacher], ['課號', c.id], ...c.exams.map((x) => ['考試', h`${x.title}<br><small style="color:var(--sec)">${x.when}，${x.left}</small>`])].filter((r) => r[1]))}</div>`],
        ['do', h`<div class="btns" style="margin-top:4px"><button class="btn main" data-a="add" data-course="${c.id}">${ic('plus', 20)}新增考試或作業</button></div>`]] };
    },
    stock(m, q) {
      const v = values(q);
      return { title: h`${q.name}<small>${q.code === 't00' ? '台股大盤' : q.code}</small>`, parts: [
        ['p', h`<div class="${q.dir}"><div class="num" style="font-size:44px;font-weight:700;line-height:1.1;letter-spacing:-1.200px">${q.price}</div><div class="num" style="font-size:19px;font-weight:600;color:var(--q)">${join([`${q.pct}${q.chg ? `（${q.chg}）` : ''}`, q.lim, q.src])}</div></div>`],
        ['plot', v.length > 2 ? h`<div class="rd" style="margin:12px 0 0"><b>最近 ${v.length} 個交易日</b><span>收盤價</span></div><div class="plot" data-plot="${q.code}" style="margin:0 -16px">${D.spark(v, { w: 400, h: 170, id: 'big', dir: q.dir, line: 2.6, pad: 16, dots: v.length < 22, stretch: false })}<div class="pc"><i></i></div></div>` : h`<p class="note" style="margin:14px 0 0">手機收集三天以上的收盤價之後，這裡會有走勢圖。</p>`],
        ['st', h`<div class="card" style="margin-top:14px"><div class="st" style="margin:0">${[['開盤', q.open], ['最高', q.high], ['最低', q.low], ['昨收', q.prev], ['成交量', q.vol], ['這週', q.week]].filter((x) => x[1]).map(([k, x]) => h`<div>${k}<b>${x}</b></div>`)}</div></div>`]] };
    },
    theme(m, t) {
      return { title: h`${t.name}<small>平均 ${t.pct}</small>`, parts: [['list', h`<div class="card flat">${t.stocks.map((x) => quoteRow(m.stocks.quotes[x.code], x))}</div>`]] };
    },
    eat(m, _, s) { return { title: '吃什麼', parts: [['food', foodCard(m, s)]] }; },
    foods(m, _, s) {
      const f = m.tools.food;
      const list = s.foods || f.list;
      return { title: h`吃什麼清單<small>${list.length} 家</small>`, parts: [
        ['new', h`<form data-form="food"><label class="fld">${ic('plus', 20)}<input id="f-food" type="text" maxlength="20" enterkeyhint="done" autocomplete="off" placeholder="加一家"></label></form><div style="height:12px"></div>`],
        ['list', list.length ? h`<div class="card flat">${list.map((x) => h`<div class="li no"><span class="ti"><b>${x}</b></span><button class="cl" style="color:#ff7a70;padding:8px;margin:-4px -6px" data-a="fooddel" data-id="${x}" aria-label="刪掉${x}">${ic('trash', 21)}</button></div>`)}</div>` : ''],
        ['reset', f.own || s.foods ? h`<button class="btn" style="width:100%" data-a="foodreset">換回原本的清單</button>` : '']] };
    },
    siri() {
      const one = (t) => h`<li><span>${t}</span></li>`;
      return { title: '用 Siri 新增', parts: [['steps', h`<div class="card" style="padding:5px 16px"><ol class="steps">${[h`打開「捷徑」App，按右上角 ＋，名稱取「新增考試」`, h`加入「聽寫文字」，語言選中文（台灣）`, h`加入 Scriptable 的「執行工序指令」，選 NSYSU HUD`, h`參數選「聽寫的文字」，按完成`].map(one)}</ol></div><div class="card"><p class="ntx">說「嘿 Siri，新增考試」，再說「微積分小考，下週三早上十點」。</p></div>`]] };
    },
    add(m, f) {
      const c = m.courses[f.course];
      const t = m.add;
      const hue = c ? c.hue : '#8e8e93';
      const types = ['考試', '小考', '作業', '報告'];
      const known = types.includes(f.type) ? f.type : /考/.test(f.type || '') ? '考試' : null;
      const k = types.indexOf(known);
      const other = f.key && !t.days.includes(f.key);
      const word = (key, i) => ['今天', '明天', '後天'][i] || `週${wd(key)}`;
      const held = f.course && t.held[f.course] ? t.held[f.course] : [];
      const inClass = c && f.key && c.start && new Date(`${f.key}T00:00:00Z`).getUTCDay() === c.wd;
      const g = f.draft;
      const pill = (id, label) => h`<button class="chip${f.mode === id ? ' on' : ''}" style="--c:${f.mode === id ? '#0a84ff' : '#8e8e93'}" data-a="mode" data-id="${id}">${label}</button>`;
      return { title: '新增', parts: [
        ['text', h`<label class="fld mag">${ic('spark', 22)}<input id="f-text" data-f="text" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" placeholder="直接打：微積分小考 下週三 10 點"></label>`],
        ['course', h`<h4>科目</h4><div class="chips">${t.order.map((id) => m.courses[id]).filter(Boolean).map((x) => h`<button class="chip${f.course === x.id ? ' on' : ''}${light(x.hue) ? ' lt1' : ''}" style="--c:${x.hue}" data-a="subject" data-id="${x.id}">${x.short}</button>`)}<button class="chip${f.course === 'other' ? ' on' : ''}" data-a="subject" data-id="other">其他</button></div>`],
        ['name', f.course === 'other' ? h`<label class="fld">${ic('pencil', 20)}<input id="f-name" data-f="name" type="text" enterkeyhint="done" autocomplete="off" placeholder="名稱，例如：健康檢查"></label>` : ''],
        ['type', h`<h4>類型</h4>${seg(4, k, types.map((x) => h`<button class="${x === known ? 'on' : ''}" data-a="type" data-id="${x}">${x}</button>`))}`],
        ['date', h`<h4>日期</h4><div class="strip" style="--c:${hue}">${t.days.map((key, i) => h`<button class="${key === f.key ? 'on' : /[六日]/.test(wd(key)) ? 'we' : ''}" data-a="date" data-id="${key}">${word(key, i)}${key.slice(8) === '01' || i === 0 ? h`<b class="s">${md(key)}</b>` : h`<b>${Number(key.slice(8))}</b>`}${held.includes(key) ? h`<i></i>` : ''}</button>`)}<label class="${other ? 'on' : ''}">${other ? h`${`週${wd(f.key)}`}<b class="s">${md(f.key)}</b>` : h`${ic('cal', 24)}其他`}<input type="date" data-f="key" min="${t.days[0] || ''}" aria-label="選其他日期"></label></div>`],
        ['time', h`<h4>時間</h4><div class="tms">${inClass ? pill('class', `上課時間 ${c.start}`) : ''}${pill('all', '全天')}${f.mode === 'set' ? '' : pill('set', '選時間')}</div>${f.mode === 'set' ? h`<div class="tms" style="margin-top:8px"><label class="fld">從<input type="time" id="f-time" data-f="time" aria-label="開始時間"></label><label class="fld">到<input type="time" id="f-end" data-f="end" aria-label="結束時間"></label></div>` : ''}`],
        ['place', h`<label class="fld">${ic('pin', 20)}<input id="f-place" data-f="place" type="text" enterkeyhint="done" autocomplete="off" placeholder="${inClass && known !== '作業' && c.room ? c.room : '地點，可以不填'}"></label>`],
        ['say', h`<div class="say" style="--c:${c ? c.hue : '#0a84ff'}"><i></i>${g && g.ok ? h`<div><b>${md(g.key)}（${wd(g.key)}）${g.allDay ? '全天' : `${g.time}${g.endTime && g.endTime !== g.time ? `–${g.endTime}` : ''}`}</b><small>${join([g.title, g.place])}</small></div>` : h`<span class="q">${!f.course ? '選科目，或在上面直接打' : f.course === 'other' && !f.name ? '打一個名稱' : !f.key ? '選一個日期' : '…'}</span>`}</div>`],
        ['go', h`<div class="go"><button class="btn main" style="width:100%" data-a="save" ${g && g.ok && !f.busy ? '' : raw('disabled')}>${f.busy ? '寫進去…' : '加進行事曆'}</button></div>`]] };
    },
  };

  return { panels: { main, class: classes, stocks, weather, more, notices, acts, bikes, tools, settings }, sheet, hourText, row, quoteRow };
};
}, {}],

"src/widget/word.js": [function (module, exports, require) {
'use strict';
// 天氣一句話: one message the evening before, and only when tomorrow is different: much colder, rain
// during a class, or really bad air. Otherwise nothing. Pure.

const T = require('../lib/time');
const W = require('./weather');
const Q = require('./air');

const SEND_AT = '20:30';
const COLDER = 5; // degrees
const BAD_AIR = 151;

// busy: tomorrow's classes and exams [{ title, start: '09:10', startAt, endAt }]
function tomorrowWord(ctx, air) {
  const wx = ctx.weather.wx;
  const { today, tomorrow } = ctx;
  const a = ctx.weather.today;
  const b = ctx.weather.tomorrow;
  if (!wx || !a || !b) return null;
  const exams = (ctx.examList || []).filter(({ e }) => !e.allDay && !e.uncertain && e.startKey === tomorrow).map(({ e, d }) => ({ title: d.title, start: T.hm(e.start), startAt: e.start, endAt: e.end }));
  const busy = [...exams, ...ctx.tomorrowBlocks.filter((x) => !exams.some((y) => y.startAt < x.endAt && y.endAt > x.startAt)).map((x) => ({ title: x.course.short || x.course.name, start: x.start, startAt: x.startAt, endAt: x.endAt }))].sort((x, y) => x.startAt - y.startAt);
  const first = busy[0] || null;
  const parts = [];

  const drop = (p, q) => (p == null || q == null ? 0 : Math.round(p) - Math.round(q));
  const hi = drop(a.max, b.max);
  const lo = drop(a.min, b.min);
  if (Math.max(hi, lo) >= COLDER) {
    const high = hi >= lo;
    parts.push({ title: `明天最${high ? '高' : '低'} ${Math.round(high ? b.max : b.min)}°，比今天低 ${Math.max(hi, lo)}°`, body: first ? `${first.start} 有課，多帶一件外套` : '出門多帶一件外套' });
  }

  const wetClass = busy.map((x) => ({ ...x, u: W.umbrellaCheck(W.hoursBetween(wx, T.addMinutes(x.startAt, -30), new Date(x.endAt.getTime() - 60000))) })).find((x) => x.u && x.u.need);
  if (wetClass) parts.push({ title: `明天 ${wetClass.start} ${wetClass.title}的時候可能下雨`, body: `${W.rangeText(wetClass.u.range)} 降雨機率 ${wetClass.u.maxPop}%，記得帶傘` });

  const worst = air ? air.hours.filter((h) => h.key === tomorrow && h.hour >= 8 && h.hour <= 18).sort((x, y) => y.aqi - x.aqi)[0] : null;
  if (worst && worst.aqi >= BAD_AIR) parts.push({ title: `明天空氣很差，AQI 大約 ${worst.aqi}`, body: `最差是 ${T.pad2(worst.hour)}:00 前後，${Q.levelOf(worst.aqi).label}` });

  if (!parts.length) return null;
  const [main, ...rest] = parts;
  return { id: `word-${today}`, at: T.at(today, SEND_AT), title: main.title, body: [main.body, ...rest.map((p) => p.title.replace(/^明天\s*/, '也留意：'))].join('\n'), tab: 'weather' };
}

module.exports = { SEND_AT, tomorrowWord };
}, {"../lib/time":"src/lib/time.js","./weather":"src/widget/weather.js","./air":"src/widget/air.js"}]
};
const __HUD_CACHE__ = {};
function __hudRequire(id) {
  if (__HUD_CACHE__[id]) return __HUD_CACHE__[id].exports;
  const def = __HUD_MODULES__[id];
  if (!def) throw new Error('NSYSU-HUD: missing module ' + id);
  const mod = { exports: {} };
  __HUD_CACHE__[id] = mod;
  def[0].call(mod.exports, mod, mod.exports, (spec) => __hudRequire(def[1][spec]));
  return mod.exports;
}
module.exports = __hudRequire("src/widget/main.js");
