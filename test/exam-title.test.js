'use strict';
// Which calendar titles are an exam. A wrong "明天考" is worse than a missing one, so every wording that
// went wrong once belongs in here.
const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyTitle } = require('../src/widget/countdown');

const EXAMS = [
  '計概 期末考', '數位系統設計 期末考', '微積分 期末考', '計算機程式 期末考', '期中考：計算機程式（progB）', '期中考：普通物理（一）PHY102E', '期中考:微積分（一）EE1003B',
  '普物助教課 小考1', '普物助教課 複習+小考2', '普物助教課 複習+小考3【會點名 2%】', '微積分助教課 複習+小考6（Ch7–8）【會點名 2%】', '考試：BESTEP 說寫場', '考試：機車駕照（苓雅監理站）', '考：機車路考',
  '計算機概論/計算機程式 期中考(第8週)', '留意公告:數位系統設計 期中考(第10週)', '微積分小考', '普物期中', '微積分 期末', '微積分 期中考 SC1005', '期末考 微積分', '考 C++', '考駕照', '多益考試', '模擬考',
  '英檢考', '微積分（期末考）', '【小考】普物', '期末考 第一次', '微積分 補考', '英文閱讀 期末考', '寫作 期中考', '領導英語 期末考', '看護學 期末考', '普物 隨堂考 10:10', '🚨 微積分 期末考！', 'Calculus Midterm', 'Midterm Exam', 'Physics Quiz 3', 'Final Exam', '期末考、期末報告', '機車路考', '微積分 期末考 @ 工EC 2011',
];
const REVIEWS = ['計概 期末考卷查閱', '微積分 期末考閱卷', '數位系統設計 期末考閱卷', '微積分 小考6閱卷', '看普物期中考考卷', '領期末考卷', '期末考成績公布', '普物期末考成績查詢', '查成績', '期末報告', '微積分 期末專題', 'Final project', '英語化學 報告'];
const DEADLINES = ['國文 期末成績確認／作業補交截止', '國文 成績最後確認截止', '教學意見調查 截止', '學測報名 11/10 截止', '期末報告繳交', '補考申請截止', 'HW3 due', '期末考成績複查申請截止'];
const NOTHING = [
  '微積分期末複習', '國文 期末活動（準備5–10分鐘）', '開始做計算機程式考古題', '練微積分第 7、8 章題目（小考6 準備）', '準備期末考', '讀期末考', '讀微積分期末考', '開始讀普物期中考', '期末考範圍', '期末考：範圍 5.1–5.6', '期末考週', '考試週', '期末考檢討會', '期末聚餐',
  '考完期末考慶祝', '期末考後聚餐', '期末考座位表公布', '期末考場勘查', '期末考場地勘查', '印期中考考古題', '問助教小考題目', '期末考說明', '停考公告', '取消小考', '思考人生', '備考', '參考書', '社團聚餐', '期末派對', '期末發表會', 'Midterm review', 'finals week', '考慮換手機', '考研究所說明會', '拿包裹', '買書', '寫作業（兩題），5/3 前交', '期末大掃除', '期中退選',
];

for (const [kind, list] of [['exam', EXAMS], ['review', REVIEWS], ['deadline', DEADLINES], [null, NOTHING]]) {
  test(`${kind || 'neither'}: ${list.length} titles`, () => {
    const wrong = list.map((t) => [t, classifyTitle(t).kind]).filter(([, k]) => k !== kind);
    assert.deepEqual(wrong, []);
  });
}
