'use strict';
// 사람: 주인공과 가족·친구·업계 사람이 모두 같은 모양을 쓴다 (재능, 특기, 숨은 포텐)

function me(s) { return s.people[s.me]; }
function person(s, id) { return s.people[id]; }
function pAge(s, p) { return (p.alive === false && p.dy ? p.dy : calY(s)) - p.by; } // v443: 세상을 떠난 사람은 그때 나이
function people(s, f) { return Object.values(s.people).filter(p => p.id !== s.me && p.alive && (!f || f(p))); }

// ───── 재능 ─────
function randTalents() {
  const t = {};
  for (const k of TALENT_IDS) t[k] = Math.round(U.clamp(U.normal(45, 16), 3, 97));
  return t;
}
// 아이의 재능: 엄마·아빠를 닮지만 평균을 그대로 물려받지는 않는다 (운과 평균으로 돌아가려는 힘이 섞인다)
// 재능마다 엄마·아빠 평균보다 높을 확률 55%, 낮거나 같을 확률 45%. 차이는 0~25쯤 (평균 9)
// momAge: 낳을 때 엄마 나이. 35세 이상(고령 출산)이면 평균보다 좋을 확률과 나쁠 확률이 뒤바뀐다 (55:45 → 45:55)
function inheritTalents(mom, dad, momAge) {
  const t = {}, up = momAge >= 35 ? 0.45 : 0.55;
  for (const k of TALENT_IDS) {
    const a = mom ? mom.tal[k] : 45, b = dad ? dad.tal[k] : 45, avg = Math.round((a + b) / 2);
    const dv = Math.round(Math.abs(U.normal(0, 11)));
    const v = U.chance(up) ? avg + Math.max(1, dv) : avg - dv;
    t[k] = Math.round(U.clamp(v, 3, 98));
  }
  return t;
}
// 주인공은 적어도 하나는 뛰어난 재능을 갖고 태어난다
function ensureGift(t) {
  // 외모·스타성과, 이어진 특기가 적은 운동신경·표현력은 이 보장에서 뺀다 (이것만 높으면 다른 재능 하나를 더 준다)
  const main = TALENT_IDS.filter(k => !['looks', 'star', 'athletic', 'express'].includes(k));
  if (main.some(k => t[k] >= 70)) return t;
  const k = main.slice().sort((a, b) => t[b] - t[a])[0];
  t[k] = U.int(72, 88);
  return t;
}
function gifts(p) { return TALENT_IDS.filter(k => p.tal[k] >= 70); }

// ───── 특기 ─────
function talFactor(p, k) {
  const w = SKILLS[k].tal;
  let sum = 0, tot = 0;
  for (const t in w) { sum += w[t] * (p.tal[t] || 40); tot += w[t]; }
  return sum / tot;
}
// 사업은 집안 형편이 좋을수록 빨리 는다 (형편 1단계 0.82배 ~ 10단계 1.45배). 결혼했으면 지금 집 형편
function bizRichF(s) { const w = typeof married === 'function' && married(s) ? homeWealth(s) : (s.wealth || 5); return 0.75 + w * 0.07; }
function skillSpeed(p, k) { return 0.35 + talFactor(p, k) / 70; }
function rollPot(p, k) { return Math.round(U.clamp(U.normal(talFactor(p, k) * 0.85 + 18, 10), 12, 100)); }
function has(p, k) { return !!(p && p.sk && p.sk[k]); }
function lv(p, k) { return has(p, k) ? p.sk[k].lv : 0; }
function lvi(p, k) { return Math.floor(lv(p, k)); }
function eduLv(p) { return lv(p, 'edu'); }
// 실제로 가르칠 때의 실력 (v94): 교육과 가르치는 그 특기 반반 (교육을 배우는 속도는 skills.js 재능 표대로)
// v186: 연기는 연출로 가르친다 → v194: 다시 연기로 (트레이너의 연기 트레이닝은 교육 + 연기. 감독의 연기 지도는 연출로 따로 본다: film.js · video.js 작품 점수)
const TEACH_SK = {};
function teachSk(k) { return TEACH_SK[k] || k; }
function teachLv(p, k) { return eduLv(p) * 0.5 + lv(p, teachSk(k)) * 0.5; }
// 직업 기본 활동 점수 (v94, 8단계 직업 표): 특기 · 재능을 [값, 무게]로 받아 강함 1 · 보통 0.5로 가중평균한다 (0~100 크기 그대로)
const JS_ = 1, JM_ = 0.5;
function jobMix(L) { let a = 0, w = 0; for (const [v, k] of L) { a += v * k; w += k; } return w ? a / w : 0; }
// 외모처럼 원래 가산점으로 들어가던 재능: 50에서 벗어난 만큼 강함 0.4 · 보통 0.2 (예전 visB는 0.2)
function talB(v, strong) { return (v - 50) * (strong ? 0.4 : 0.2); }
// 장르 · 분야 · 일 종류마다 더 보는 것 (v96, 8-4 사용자 표). 둘이 적혀 있으면 둘을 각각 작게 본다
// 재능: 50에서 벗어난 만큼 가산점 (하나면 1점에 0.2, 둘이면 0.1씩). 앞에 '-'를 붙이면 낮을수록 좋다 (백댄서의 스타성)
// 특기: 레벨만큼 가산점 (하나면 레벨 1에 0.1, 둘이면 0.05씩). 없으면 0이라 손해는 없다
function fitB(p, L) {
  if (!L || !L.length) return 0;
  let b = 0;
  for (const x of L) { const neg = x[0] === '-', k = neg ? x.slice(1) : x; b += TALENT_BY[k] ? (neg ? 50 - p.tal[k] : p.tal[k] - 50) * 0.2 : lv(p, k) * 0.1; }
  return b / L.length;
}
// 일 종류마다 더 보는 특기(fit)를 이미 갖고 있으면 그 일을 하며 조금 쓴다 (v97)
function fitUse(s, p, L) { for (const k of L || []) if (!TALENT_BY[k] && has(p, k)) useSkill(s, p, k, 0.6); }
// 특기 · 재능 id 하나의 값 (재능은 재능 값, 특기는 레벨)
function skOrTal(p, k) { return TALENT_BY[k] ? p.tal[k] : lv(p, k); }
function learnedSkills(p) { return SKILL_IDS.filter(k => has(p, k)); }
// ───── 안 쓰는 특기는 사라진다 (v395) ─────
// 사용자 (2026-12-22): "특기 10개 제한을 걸 게 아니라 한 3년 성장 안 한 특기는 그냥 없애버리는 게 더 나은듯" → '안 쓴 지 3년' (연습도 안 하고 일에서 쓰지도 않은 것)
//   플레이어만. 학업 · 외국어 (SK_FREE)는 사라지지 않는다. 피아노 · 키보드 (SKILL_TWIN)는 둘 다 안 썼을 때 같이
//   쓴 달: 연습 · 일에서 쓰기 (sk.last — practice · useSkill)와 지금 하는 직업이 쓰는 특기 (sk.keep — SK_JOB. 직업 공식이 레벨을 읽기만 하는 특기 · 직업 창 '내 실력'에 보이는 특기도). sk.last는 6달 뒤 떨어지기 (decayMonth)가 보는 값이라 따로 적는다
//   warn 달부터 특기 창에 남은 달을 보여 주고, gone 달이 되면 소식과 함께 사라진다
const SK_FREE = ['study', 'en', 'jp'], SK_LOSE = { warn: 24, gone: 36 };
// v475: 소속 없이 바로 시작할 수 있는 일의 특기 조건 — 플레이어의 '지원' 탭과 자녀 (kid.js KID_SELF)가 함께 읽는다. 모델은 모델 점수 (video.js modelScore)
const SELF_LV = { actor: { acting: 15 }, voice: { acting: 30 }, webtoon: { art: 15, script: 10 }, webnovel: { script: 15 },
  composer: { compose: 15 }, lyricist: { lyric: 15 }, writer: { script: 15 }, director: { direct: 15 }, animator: { art: 20 }, adir: { direct: 20, art: 20 } }, SELF_MODEL = 32, SELF_SOLO = 12 /* 보컬이나 랩 */, SELF_BAND = 8 /* 파트 하나 */; // v476
function selfOk(id, p) { const L = SELF_LV[id]; return Object.keys(L).every(k => lv(p, k) >= L[k]); }
const SK_JOB = {
  idol: (s, t) => ['vocal', 'rap', 'dance', 'variety', t.part], band: (s, t) => ['vocal', 'compose', 'lyric', t.b && t.b.my], solo: ['vocal', 'rap', 'dance', 'compose', 'lyric', 'variety', 'pers'], player: (s, t) => [t.inst, 'compose'], dancer: ['dance'],
  actor: ['acting', 'variety', 'pers'], model: ['acting'], voice: ['acting'], variety: ['variety', 'pers', 'acting'], youtube: (s, t) => ['edit', 'variety', 'pers'].concat(YT_SK[t.cat] || []), vidol: (s, t) => ['variety', 'pers', 'vocal', 'rap', 'dance'].concat(YT_SK[t.cat] || []),
  composer: ['compose', 'lyric', 'piano', 'keyboard', 'guitar'], lyricist: ['lyric', 'compose'], producer: (s, t) => ['compose', 'lyric', 'scout', 'vocal', 'rap', 'piano', 'keyboard', 'guitar'].concat(t.mode === 'in' ? ['pers'] : []), anr: ['scout', 'compose', 'lyric'],
  trainer: (s, t) => ['edu', 'scout', teachSk(t.k || 'vocal')], acttrainer: ['edu', 'scout', 'acting'], marketer: ['biz', 'script', 'scout'], headhunter: ['scout', 'pers', 'biz'], prof: (s, t) => ['edu'].concat((PF_DEPTS[t.dept] || { sk: [] }).sk), tutor: ['edu', 'script', 'variety', 'pers'], schown: ['biz', 'edu', 'pers'], teacher: (s, t) => ['edu'].concat(t.r && t.r.sck ? [teachSk(t.r.sck)] : []),
  editor: ['edit', 'direct'], director: ['direct', 'script', 'edit', 'edu'], writer: ['script', 'direct'], translator: SK_FREE, adir: ['direct', 'art'], animator: ['art', 'direct'], illust: ['art', 'direct', 'biz'], webtoon: ['art', 'script', 'direct'], webnovel: ['script', 'direct'], agency: (s, t) => ['biz', 'pers', 'scout'].concat(...coFields(t).map(f => SK_CO[f] ? SK_CO[f]() : [])),
};
// 대표가 지원자 · 곡 · 대본을 직접 볼 때 (company.js coViewer — 스카우트와 그 분야 특기) · 연습생을 직접 가르칠 때 쓰는 특기 (회사 분야마다)
const SK_CO = {
  music: () => CO_TR_FIELDS.concat('piano', 'compose', 'lyric', 'direct', 'edu'), label: () => LB_TR_FIELDS.concat('piano', 'compose', 'lyric', 'direct', 'edu'), vidol: () => CO_TR_FIELDS.concat('piano', 'direct', 'edu'),
  sf: () => ['scout', 'pers', 'biz'], mcn: () => ['edit', 'variety', 'game', 'direct'], video: () => CO_PD_KS, anime: () => CO_PD_KS,
};
// 지금 하는 직업들이 쓰는 특기 (대표 특기 mainSk도 · 본부장이면 사업 · 설득)
function skJobKs(s) {
  const o = new Set();
  for (const id of CAREER_IDS) {
    const c = CAREERS[id], t = s.tracks[id]; if (!c || !t || !trackOn(s, id)) continue;
    const L = SK_JOB[id]; for (const k of (typeof L === 'function' ? L(s, t) : L || []).concat(c.mainSk ? c.mainSk(s, t) : [], t.hd ? ['biz', 'pers'] : [])) if (k) o.add(k);
  }
  return o;
}
// 안 쓴 달 수 (피아노 · 키보드는 둘 가운데 나중에 쓴 쪽)
function skIdle(s, p, k) { const u = q => { const x = p.sk[q]; return Math.min(s.t, Math.max(x.last || 0, x.keep || 0)); }, tw = SKILL_TWIN[k]; return s.t - Math.max(u(k), tw && has(p, tw) ? u(tw) : 0); }
// 특기 창 꼬리표: 앞으로 몇 달 뒤 사라지나 (warn 달 전이면 빈 글)
function skLoseTag(s, p, k) { const n = SK_FREE.includes(k) ? 0 : skIdle(s, p, k); return n >= SK_LOSE.warn ? `${Math.max(1, SK_LOSE.gone - n)}달 뒤 사라짐` : ''; }
// 달마다 (decayMonth — 플레이어만)
function skLoseMonth(s, p) {
  const J = skJobKs(s), G = [];
  for (const k in p.sk) { const x = p.sk[k]; if (x.last > s.t) x.last = s.t; /* 자녀로 이어 가면 달이 줄어든다 */ if (x.keep == null || x.keep > s.t || J.has(k)) x.keep = s.t; else if (s.army) x.keep = Math.min(s.t, Math.max(x.last || 0, x.keep) + 1); } // 복무 중에는 연습할 수 없어 세지 않는다
  for (const k in p.sk) if (!SK_FREE.includes(k) && skIdle(s, p, k) >= SK_LOSE.gone) G.push(k);
  if (!G.length) return;
  for (const k of G) skRemove(s, p, k);
  addLog(s, `오래 쓰지 않은 ${G.map(k => SKILLS[k].n).join(' · ')} 특기가 사라졌다.`, 'ev');
}
function skRemove(s, p, k) { delete p.sk[k]; for (const sl of s.slots || []) if (sl.act === 'p_' + k) { sl.act = 'rest'; delete sl.lesson; delete sl.lesLv; } }
// v102: 특기 칸에서 특기를 그만둘 수 있다
// v102: 특기 하나만 권하는 사건(받기 · 안 받기 둘 중 하나)에서 거절하면 그 사건은 평생 다시 안 나온다.
//       그 특기는 서너 개 중에 고르는 사건이나 '새 특기 배우기'로만 배울 수 있다
// 예전 세이브의 s.skNo[k]는 숫자(3년 뒤 달)였다. 이제는 값이 있기만 하면 거절한 것으로 본다
function skDecline(s, k) { if (!has(me(s), k)) (s.skNo = s.skNo || {})[k] = 1; }
function skRefused(s, k) { return !!(s.skNo && s.skNo[k]); }
// 특기 하나만 권하는 사건: 이미 있으면 늘 된다 (그때는 레벨이 오른다). 없으면 거절한 적이 없어야 한다 (서너 개 중에 고르는 사건에는 거절한 특기도 나온다)
function skAsk(s, k) { return has(me(s), k) || !skRefused(s, k); }
// 그만둘 수 없는 특기: 지금 하는 직업의 대표 특기
// v248: 함께 배우는 특기(피아노 · 키보드)는 한쪽이 대표 특기면 다른 쪽도 그만둘 수 없다 (그만둘 때 둘이 같이 사라지니까)
function skKeepWhy(s, k) { const tw = SKILL_TWIN[k]; for (const id of CAREER_IDS) { const c = CAREERS[id]; if (!c || !c.mainSk || !trackOn(s, id)) continue; const m = c.mainSk(s, s.tracks[id]); if (m === k) return `지금 하는 ${CAREER_SHORT[id] || c.n || '직업'}의 대표 특기라 그만둘 수 없다`; if (tw && m === tw && has(me(s), tw)) return `지금 하는 ${CAREER_SHORT[id] || c.n || '직업'}의 대표 특기(${SKILLS[tw].n})와 함께 배우는 특기라 그만둘 수 없다`; } return ''; }
function dropSkill(s, k) {
  const p = me(s);
  if (!has(p, k) || SK_FREE.includes(k) || skKeepWhy(s, k)) return;
  // v248: 함께 배우는 특기(피아노 · 키보드)는 같이 그만둔다
  const ks = [k].concat(SKILL_TWIN[k] && has(p, SKILL_TWIN[k]) ? [SKILL_TWIN[k]] : []);
  for (const x of ks) skRemove(s, p, x);
  if (k === 'pers') skDecline(s, k); // v458: 방송 일을 하는 동안 다시 생기지 않게
  addLog(s, `${ks.map(x => SKILLS[x].n).join(' · ')} 특기를 그만뒀다.`);
}

// 처음 배우기. 사건(선택지)에서만 부른다. 돌려주는 값: 새로 배웠으면 true
// v248: 피아노 · 키보드(SKILL_TWIN)는 하나를 배우면 다른 쪽도 같이 배운다 (시작 레벨의 절반, 1레벨부터).
//       늘 같이 있으니 예전의 '나중에 배우는 쪽은 먼저 배운 쪽의 절반에서 시작' 규칙은 없앴다. 예전 저장은 twinFix가 채운다
function learnSkill(s, p, k, start) {
  if (has(p, k)) return false;
  const l = start != null ? start : 1;
  p.sk[k] = { lv: l, best: l, last: s.t, pot: Math.max(l, rollPot(p, k)) };
  twinAdd(s, p, k);
  return true;
}
function twinAdd(s, p, k) {
  const tw = SKILL_TWIN[k];
  if (!tw || !has(p, k) || has(p, tw)) return false;
  const l = Math.max(1, Math.floor(p.sk[k].lv / 2));
  p.sk[tw] = { lv: l, best: l, last: s.t, pot: Math.max(l, rollPot(p, tw)) };
  return true;
}
// 예전 저장: 피아노 · 키보드 중 하나만 가진 사람에게 다른 쪽을 절반 레벨로 채운다 (한 번만, game.js migrate)
function twinFix(s) {
  if (s.twinFix) return;
  s.twinFix = 1;
  for (const p of Object.values(s.people || {})) if (p && p.sk) for (const k of Object.keys(SKILL_TWIN)) twinAdd(s, p, k);
}
// 처음 배운 걸 기록과 함께 알려 준다 (주인공용)
// 사건 선택지로 이미 가진 특기를 또 얻으면 그 특기가 2레벨 오른다. noBump: 회사에 들어가며 자동으로 갖게 되는 특기처럼 오르지 않는 경우
function learnMe(s, k, start, noBump) {
  const p = me(s);
  if (has(p, k)) {
    if (noBump) return '';
    const sk = p.sk[k], b = lvi(p, k), tw = SKILL_TWIN[k], tb = tw && has(p, tw) ? lvi(p, tw) : 0;
    sk.lv = Math.min(100, sk.lv + 2); sk.best = Math.max(sk.best, sk.lv); sk.pot = Math.max(sk.pot, sk.lv); sk.last = s.t;
    if (tb) { const o = p.sk[tw]; o.lv = Math.min(100, o.lv + 1); o.best = Math.max(o.best, o.lv); o.pot = Math.max(o.pot, o.lv); o.last = s.t; }
    const d = lvi(p, k) - b, td = tb ? lvi(p, tw) - tb : 0;
    return d ? ` [${SKILLS[k].n} +${d}${td ? ` · ${SKILLS[tw].n} +${td}` : ''}]` : '';
  }
  const tw0 = SKILL_TWIN[k], twNew = !!tw0 && !has(p, tw0);
  learnSkill(s, p, k, start);
  const l = lvi(p, k);
  return ` [새 특기: ${SKILLS[k].n}${l > 1 ? ` ${l}레벨부터` : ''}${twNew && has(p, tw0) ? ` · ${SKILLS[tw0].n}${lvi(p, tw0) > 1 ? ` ${lvi(p, tw0)}레벨부터` : ''}` : ''}]`;
}
// 피아노·키보드처럼 서로 가까운 특기(SKILL_TWIN)는 한쪽이 늘 때 다른 쪽도 절반만큼 는다 (그쪽 포텐까지). v248부터 둘은 늘 같이 배운다 (learnSkill)
function twinGrow(s, p, k, g) {
  const tw = SKILL_TWIN[k];
  if (!tw || !(g > 0) || !has(p, tw)) return;
  const o = p.sk[tw];
  o.lv = Math.min(Math.max(o.pot, o.lv), o.lv + g);
  o.best = Math.max(o.best, o.lv);
  o.last = s.t;
}
function ageMult(s, p, k) {
  const a = p.id === s.me ? age(s) : pAge(s, p);
  const sk = SKILLS[k];
  if (sk.young) return a < 10 ? 0.8 : a < 23 ? 1.1 : a < 30 ? 1 : a < 40 ? 0.75 : 0.55;
  if (sk.lang) return a < 13 ? 1.2 : a < 25 ? 1.05 : a < 40 ? 0.9 : 0.7;
  return a < 10 ? 0.8 : a < 50 ? 1 : 0.8;
}
// v228: 숨은 한계(포텐)의 90%를 넘으면 연습해도 아주 느리게 는다 (평소의 8% 아래). 일정 칸에 '더 이상 잘 오르지 않는다'로 알려 준다 (ui.js)
function skCapNear(p, k) { const sk = p && p.sk && p.sk[k]; return !!sk && sk.lv >= 8 && sk.lv >= sk.pot * 0.9; }
// v252: 주인공의 겹친 배율 누르기. 학원(mult) × 장비 × 학과 · 동아리(school)를 곱한 값이 1.5배(ME_STACK.at)를 넘으면, 넘는 만큼을 0.65제곱(ME_STACK.pow)으로 누른다 (클수록 더 많이 눌린다)
//   1.5배까지는 그대로라, 일반 학원 하나만 다니는 보통 성장(음악 재능 80인 아이가 7세부터 학원을 다니면 20세에 40레벨 안팎)과 학창 시절 성공률은 거의 그대로다
//   곱한 값(예전 → 지금): 1.5 → 1.5 · 1.8(강남 일반 학원) → 1.69 · 2.34(강남 명문 학원) → 2.0 · 3.0 → 2.35 · 3.9 → 2.79 · 4.68(명문 학원 × 장비 3단계) → 3.14 · 5.85(거기에 대학 학과) → 3.63 · 7.0 → 4.08
//   어른이 된 뒤 흔히 겹치는 3~6배가 예전의 78~62%가 된다. 동료 · 자녀 · 회사 연습생은 건드리지 않는다 (isMe만)
const ME_STACK = { at: 1.5, pow: 0.65 };
function meStack(m) { return m > ME_STACK.at ? ME_STACK.at * Math.pow(m / ME_STACK.at, ME_STACK.pow) : m; }
// 연습. base: 기본 양(혼자 연습 1), mult: 학원이면 1.7 등. 돌려주는 값: 오른 양
function practice(s, p, k, base = 1, mult = 1) {
  if (!has(p, k)) return 0;
  const sk = p.sk[k];
  sk.last = s.t;
  const isMe = p.id === s.me;
  let mood = 1;
  if (isMe) {
    mood = s.stress > 75 ? 0.7 : s.stress > 55 ? 0.88 : 1;
    if (s.ill) mood *= 0.6;
  }
  const dim = Math.pow(Math.max(0, 1 - sk.lv / Math.max(1, sk.pot)), 1.1);
  const per = isMe ? pm(s, 'growth') * (SKILLS[k].create ? pm(s, 'create') : 1) * (k === 'variety' ? pm(s, 'variety') : 1) : 1;
  const school = isMe ? schoolBonus(s, k) * equipBonus(s, k) : homeKid(s, p) ? equipBonus(s, k, true) : 1;
  const rich = k === 'biz' && (isMe || homeKid(s, p)) ? bizRichF(s) : 1;
  const raw = 0.18 * base * (isMe ? meStack(mult * school) : mult * school) * skillSpeed(p, k) * ageMult(s, p, k) * mood * per * rich, g = raw * dim;
  const before = sk.lv;
  sk.lv = Math.min(sk.pot, sk.lv + g);
  sk.best = Math.max(sk.best, sk.lv);
  twinGrow(s, p, k, (sk.lv - before) / 2);
  // 포텐에 가까워지면 한 번 창으로 알려 준다 (숫자는 보여 주지 않는다). 이미 기다리는 창이 있으면 거기에 더한다
  if (isMe && !sk.capTold && sk.pot - sk.lv < 1.5 && sk.lv >= 8) {
    sk.capTold = true;
    const q = s.queue.find(x => x.id === 'cap_hit');
    if (q) { if (!q.d.ks.includes(k)) q.d.ks.push(k); } else queueEv(s, 'cap_hit', 0, { ks: [k] }, true);
  }
  return sk.lv - before;
}
// 일하면서 특기를 쓴 것 (연습만큼은 아니지만 실력이 떨어지지 않게 된다)
function useSkill(s, p, k, amt = 0.3) { if (has(p, k)) { p.sk[k].last = s.t; if (amt) practice(s, p, k, amt); } }
// v459: 화술이 드는 곳 — 방송에서 말하는 실력: 예능 0.8 + 화술 0.2 (스트리머 · 버츄얼 아이돌의 방송 실력에서 예능의 자리). 예능 출연 점수는 예능 0.8 + 화술 0.05 (video.js varScore)
//   사용자 (2026-12-26): 예능 출연 "예능 0.8+화술 0.05" · 스트리머 "예능을 일정 부분만 화술로 대체 (8:2)" · 솔로 오디션 · 경연 "전부 화술로" · 강사 "화술 반/예능 반" · 인터뷰 "화술 70%+유머감각 30%" · 버츄얼 아이돌 전부. 아이돌은 그대로
const TALK_W = { v: 0.8, p: 0.2, sh: 0.05 };
function talkMix(v, p) { return v * TALK_W.v + p * TALK_W.p; }
function talkLv(p) { return talkMix(lv(p, 'variety'), lv(p, 'pers')); }
function talkK(p, k) { return k === 'variety' ? talkLv(p) : lv(p, k); }
// 「예능 30레벨 · 화술 12레벨」 (못 하면 '못 함')
function talkT(p) { return ['variety', 'pers'].map(k => `${SKILLS[k].n} ${has(p, k) ? lvi(p, k) + '레벨' : '못 함'}`).join(' · '); }
// v458: 화술 — 예능을 배우거나 방송 일 (예능인 · 스트리머 · 버츄얼 아이돌 · 강사)을 하면 작게 함께 오른다: 예능 (강사는 교육)의 연습량 × PERS_W. 없던 사람은 1레벨로 생긴다
//   사용자 (2026-12-26): "예능 트레이너가 트레이닝시킬 때 화술도 작게 같이 오르도록" · 방송 일을 하면서 · 방송 쪽 학교 · 대학 · 어린 시절 사건
const PERS_W = 0.25;
function persLearn(s, why) { if (!has(me(s), 'pers') && skAsk(s, 'pers')) addLog(s, `${why} 화술을 익히기 시작했다.${learnMe(s, 'pers')}`, 'career'); }
function persWith(s, p, base, mult = 1, why) {
  if (!p || !(base > 0)) return; if (!has(p, 'pers')) { if (p.id === s.me) persLearn(s, why || '사람들 앞에서 말하는 일을 하면서'); else learnSkill(s, p, 'pers'); }
  practice(s, p, 'pers', base * PERS_W, mult);
}
// 세계 기록 (풀 · 세계 인물): n달. cls: 수업으로만 — 셋째 칸 1은 스스로 연습하지 않는다 (v426), 방송 일을 하면 지운다. n이 0이면 만들기만. 한계는 자기 번호의 난수로 (언제 배워도 같은 값)
function persW(s, r, base, mult, p, n = 1, cls) {
  if (!r.sk || !(base > 0)) return; let v = r.sk.pers; if (!v) { v = r.sk.pers = [1, npcSeeded(`${s.w && s.w.id}:ps:${r.id}`, () => Math.max(1, rollPot(p, 'pers')))]; if (cls) v.push(1); } else if (!cls && v[2]) v.length = 2;
  for (let i = 0; i < n; i++) wGrow(s, v, 'pers', base * PERS_W, mult, p);
}
// 가르치기: 교육 특기가 는다
function teach(s, p, base = 1) { return has(p, 'edu') ? practice(s, p, 'edu', base) : 0; }
// 한 달마다: 오래 안 한 특기는 천천히 떨어진다 (가장 높았던 레벨의 절반 밑으로는 안 내려간다)
function decayMonth(s, p) {
  const a = p.id === s.me ? age(s) : pAge(s, p);
  const m = a >= 40 ? 1.6 : a >= 30 ? 1.2 : 1;
  for (const k in p.sk) {
    const sk = p.sk[k];
    if (s.t - sk.last > 6) sk.lv = Math.max(1, sk.best * 0.5, sk.lv - 0.1 * m);
  }
  if (p.id === s.me) skLoseMonth(s, p); // v395
}
// 사건 효과용: 배운 특기만 조금 올린다
function bumpSkill(s, k, v) { const p = me(s); if (!has(p, k) || !v) return ''; const b = lvi(p, k); if (v > 0) practice(s, p, k, v * 4.5); else p.sk[k].lv = Math.max(1, p.sk[k].lv + v); const d = lvi(p, k) - b; return d ? `${SKILLS[k].n} ${sgn(d)}` : ''; }

// ───── 다른 사람 만들기 ─────
// 이름 목록: 태어난 해(by)에 맞는 시대 목록, 다섯 번에 한 번은 바로 앞뒤 시대 (by를 모르면 요즘 이름)
function givenList(g, by) {
  const L = NAMES_ERA.concat([{ y: Infinity, f: NAMES_F, m: NAMES_M }]);
  let i = by == null ? L.length - 1 : L.findIndex(e => by <= e.y);
  if (U.chance(0.2)) i = U.clamp(i + (U.chance(0.5) ? -1 : 1), 0, L.length - 1);
  return g === '여' ? L[i].f : L[i].m;
}
// v253: 동명이인 줄이기 — 살아 있는 아는 사람 · 업계 인물과 이름이 같으면 다시 짓는다 (이름 목록은 한 달에 한 번 만든다)
const PNAME = { s: null, t: -1, set: null, tp: null };
function pnameSet() {
  const s = typeof NAME_S !== 'undefined' ? NAME_S : null;
  if (!s || !s.people) return null;
  if (PNAME.s !== s || PNAME.t !== s.t) {
    const set = new Set();
    for (const id in s.people) { const x = s.people[id]; if (x && x.alive !== false && x.name) set.add(x.name); }
    if (s.npc && s.npc.L) for (const n of s.npc.L) if (n && n.n) set.add(n.n);
    // v285: 업계 아이돌 그룹 · 밴드의 멤버 이름도 (npc.js n.mb)
    if (s.npc && s.npc.L) for (const n of s.npc.L) if (n && n.mb) for (const m of n.mb) set.add(m);
    // v284: 연습생 풀의 지망생 이름도 (npc.js s.tp)
    // v294: 지망생 이름은 따로 둔다 (PNAME.tp) — 해마다 600명이 들어와 이름 목록이 거의 다 차서, 함께 두면 새로 만나는 사람이 보이는 사람과 같은 이름이 되기 쉬웠다
    //   봇 (새로 만난 사람 300명이 살아 있는 아는 사람 · 업계 기록 · 멤버와 이름이 같은 비율): v293 0~0.3% → 함께 두면 1.7~8.7%
    const tp = new Set();
    if (s.tp && s.tp.L) for (const r of s.tp.L) if (r && r.n) tp.add(r.n);
    PNAME.s = s; PNAME.t = s.t; PNAME.set = set; PNAME.tp = tp;
  }
  return PNAME.set;
}
// v294: 보이는 사람(살아 있는 아는 사람 · 업계 인물 · 멤버)과 같은 이름은 예전처럼 피하고, 지망생 이름(아직 보이지 않는다)은 처음 여섯 번만 피한다
//   pool: 지망생 이름을 지을 때 (npc.js tpKid) — 지은 이름은 지망생 목록에 넣는다 (그달에 새로 만나는 사람이 피할 이름이 지망생 이름으로 차지 않게)
function genName(g, by, pool) {
  const set = pnameSet(), tp = PNAME.tp;
  let n = '';
  for (let i = 0; i < 18; i++) { n = U.wpick(SURNAMES, x => x[1])[0] + U.pick(givenList(g, by)); if (!set || !set.has(n) && (i >= 6 || !tp.has(n))) break; }
  if (set) (pool ? tp : set).add(n);
  return n;
}
// v260: 예전 세이브 한 번만 — 가까운 사람(나 · 가족 · 배우자 · 연인 · 밴드 멤버)과 이름이 같은 다른 사람(업계 · 선후배 · 지인 등)은 새 이름을 짓는다 (v253 전에 만든 사람은 동명이인을 안 피했다)
//   가까운 사람 이름은 그대로 두고, 다른 쪽만 바꾼다. 지난 기록 글은 그때 이름 그대로 남는다
const NAME_NEAR = ['나', '엄마', '아빠', '형제자매', '자녀', '친척', '배우자', '연인', '멤버'];
function nameClashFix(s) {
  if (!s || !s.people) return 0;
  const near = new Set(), P = Object.values(s.people).filter(x => x && x.alive !== false && x.name);
  for (const x of P) if (NAME_NEAR.includes(x.rel) || x.id === s.me) near.add(x.name);
  let n = 0;
  for (const x of P) {
    if (NAME_NEAR.includes(x.rel) || x.id === s.me || !near.has(x.name) || x.name.includes(' ')) continue;
    for (let i = 0; i < 30 && near.has(x.name); i++) x.name = genName(x.g, x.by);
    n++;
  }
  if (n) PNAME.t = -1;
  return n;
}
function genJpName(g) { return U.pick(JP_SUR) + ' ' + U.pick(g === '여' ? JP_F : JP_M); }
// 한 그룹 안 동명이인 없애기 (AI가 만든 그룹, v163): 앞사람과 이름이 같으면 새 이름을 짓는다 (일본 · 미국식 이름은 그 꼴로). 맨 앞(나)은 그대로
function uniqNames(s, ids) {
  const seen = new Set();
  for (const id of ids) {
    const x = s.people[id]; if (!x) continue;
    for (let i = 0; i < 30 && seen.has(x.name); i++) { const f = x.name.split(' ')[0]; x.name = typeof JP_SUR !== 'undefined' && JP_SUR.includes(f) ? genJpName(x.g) : x.name.includes(' ') ? genUsName(x.g) : genName(x.g, x.by); }
    seen.add(x.name);
  }
}
function genUsName(g) { return U.pick(g === '여' ? US_F : US_M) + ' ' + U.pick(US_SUR); }
// o: { g, name, age, rel, aff, job, tal, skills:{k:lv}, met, trait, look, orient, fame }
// v445: 만난 사람을 세계에서 다시 데려오면 새로 만들지 않고 그 사람 그대로 (호감 · 관계 · 만난 곳이 사라졌다). 하는 일 · 이름값만 새것으로
const P_KIN = ['배우자', '연인', '자녀', '형제자매', '엄마', '아빠'];
function pKeep(s, x, o) {
  const r = s.w && s.w.P && s.w.P[x.id]; if (r && r.sk && x.id !== s.me) tcSyn(s, r);
  if (x.rel !== '업계' || !x.ind) x.kw = 1; /* 만나지 않은 채 후보로만 있던 사람은 그대로 후보 */ delete x.kj; delete x.ki; if (o.job && o.job !== x.job) { x.kj = x.job; x.ki = x.ind ? 1 : 0; x.job = o.job; delete x.wjb; } if (o.fame) x.fame = Math.max(x.fame || 0, o.fame);
  if (!P_KIN.includes(x.rel) && (o.rel === '멤버' || o.rel === '동기' || x.rel === '업계' && o.rel)) x.rel = o.rel; if (!x.met && o.met) x.met = o.met;
  return x;
}
// 후보로만 불렀다가 돌려보낼 때: 전부터 알던 사람 (x.kw)은 지우지 않고 하던 일로 되돌린다 (x.kj). 참이면 남긴다
function pBack(x) { if (!x || !x.kw) return false; if (x.kj) { x.job = x.kj; x.ind = !!x.ki; } delete x.kj; delete x.ki; return true; }
function makePerson(s, o = {}) {
  { const h = o.id && s.people[o.id]; if (h && h.alive !== false) return pKeep(s, h, o); } // v445
  const g = o.g || (U.chance(0.5) ? '여' : '남');
  const id = o.id || 'p' + U.uid();
  const by = o.by != null ? o.by : calY(s) - (o.age != null ? o.age : age(s));
  const p = {
    id, g, name: o.name || (o.mkt === 'jp' ? genJpName(g) : o.mkt === 'us' ? genUsName(g) : genName(g, by)), by,
    rel: o.rel || '친구', aff: o.aff != null ? o.aff : 35, trait: o.trait || U.pick(TRAITS).id,
    look: o.look || U.pick(g === '여' ? LOOKS_F : LOOKS_M), job: o.job || '학생', fame: o.fame || 0,
    met: o.met || '', alive: true, since: s.t, contactT: s.t,
    // 성적 지향은 모두 이성애 (피드백 17: 자녀로 이어 하기가 막히지 않게)
    orient: 's',
    tal: o.tal || randTalents(), sk: {},
  };
  s.people[id] = p;
  if (PNAME.s === s && PNAME.set) PNAME.set.add(p.name); // v260: 정해 준 이름(새로 낳은 아이 등)도 이번 달 이름 목록에 넣어, 같은 달에 만드는 사람이 그 이름을 피하게
  if (o.skills) for (const k in o.skills) { learnSkill(s, p, k, o.skills[k]); p.sk[k].best = p.sk[k].lv; }
  soulMaybe(s, p, o);
  drvOf(p); // v259: 숨은 마음 (포부 · 충성)
  return p;
}
// 환생 (v91): 새로 만드는 사람이 지난 인생 주인공의 영혼 카드와 성별이 같고, 그 영혼이 다시 태어나는 해(R)에 태어났으면(1년 차이면 R로 맞춘다) 절반 확률로 그 사람의 환생이 된다
// 가족 · 이름이 정해진 사람(첫사랑 · 단짝 등) · 외국 이름은 빼고, 한 세이브에서 한 영혼은 한 사람으로만. 외모 · 성격이 같고 강했던 재능이 비슷하게 높다. 힌트는 '어딘가 낯익은 얼굴'뿐
const SOUL_SKIP = ['나', '엄마', '아빠', '형제자매', '자녀', '친척', '배우자'];
function soulMaybe(s, p, o) {
  if (typeof soulList !== 'function' || SOUL_SKIP.includes(p.rel) || o.name || o.mkt || !s.people[s.me]) return;
  const c = soulList().filter(e => e.id !== s.id && e.soul.g === p.g && Math.abs(p.by - e.soul.R) <= 1);
  if (!c.length || !U.chance(0.5)) return;
  const used = new Set(Object.values(s.people).filter(x => x.soul).map(x => x.soul));
  // v284: 연습생 풀의 지망생에게 이미 정해진 영혼도 (npc.js tpPerson)
  if (s.tp && s.tp.L) for (const r of s.tp.L) if (r.so) used.add(r.so);
  if (s.tp && s.tp.su) for (const so of s.tp.su) used.add(so);
  const L = c.filter(e => !used.has(e.id));
  if (!L.length) return;
  const e = U.pick(L), so = e.soul;
  p.soul = e.id; p.by = so.R;
  if (so.look) p.look = so.look;
  if (so.trait && TRAIT_BY[so.trait]) p.trait = so.trait;
  for (const k in so.tal || {}) for (const x of (k === 'sense' ? ['humor', 'insight'] : TALENT_BY[k] ? [k] : [])) p.tal[x] = Math.max(p.tal[x] || 0, U.clamp(so.tal[k] - U.int(0, 8), 0, 100));
  // 가장 잘하던 특기는 어릴 때부터 조금 해 봤다 (나이에 맞게, 예전 레벨을 넘지 않게)
  const a = calY(s) - p.by;
  if (so.sk && SKILLS[so.sk] && !p.sk[so.sk] && a >= 8) learnSkill(s, p, so.sk, U.clamp(Math.round((a - 6) * 1.5), 1, Math.max(1, so.lv || 1)));
}
// 환생한 사람에게만 붙는 힌트
function soulTag(p) { return p && p.soul ? ' · 어딘가 낯익은 얼굴' : ''; }
// 그 사람이 상대 성별에게 끌리는지 (동성애자가 아니면 동성 고백은 받아 주지 않는다)
function likes(p, g) { const o = p.orient || 's'; return o === 'b' || (o === 'g' ? p.g === g : p.g !== g); }
function aff(p, d) { p.aff = U.clamp(p.aff + d, 0, 100); }
function partner(s) { const p = s.partner ? s.people[s.partner] : null; return p && p.alive !== false ? p : null; }
// ═════ v259: 사람마다 실제로 번 돈 (p.ern) ═════
// 사용자: "사람마다 '실제로 받는 돈'을 제대로 계산할 수 없음?" — 게임 속 사람이 실제로 받은 돈을 그 사람에게 적고, 그 사람의 형편 · 판단(배우자의 집 보탬 · 결혼 때 저축 · 재계약 때 멤버 바람)이 그 돈을 따른다
//   p.ern = { t: 마지막으로 적은 달(s.t) · t0: 처음 적은 달 · m: 최근 12달에 달마다 번 돈(만 원, 자리 = 달 % 12) · r: 실제 정산 · 월급을 마지막으로 받은 달 (공식 값만 적었으면 없다) · wg: 그 돈이 월급이면 1 (v504 — tax.js 배우자의 세금) }
//   금액은 다른 돈처럼 기준 해의 실질 금액이다 (v257) — 화면에서 fmtWon이 물가를 곱한다
//   적는 곳: 밴드 · 그룹 정산(music.js billPay — 나와 같은 몫) · 인디 밴드 공연 수입 · 정기 공연 · 계약금 · 내 회사 소속 그룹 정산(company.js coSettle) · 소속 크리에이터 몫 · 직원 월급 · CEO 월급과 보너스
//   실제 정산이 없는 사람은 공식 값(payForm)으로 본다. 그 값은 배우자에게만 달마다 적는다 (game.js — 모든 사람에게 적으면 저장만 커지고, 값은 payForm으로 언제든 같게 나온다)
function ernRoll(s, p) {
  const e = p && p.ern; if (!e || !Array.isArray(e.m)) return null;
  const gap = s.t - e.t;
  if (gap > 0) { for (let i = 1; i <= Math.min(gap, 12); i++) e.m[(e.t + i) % 12] = 0; e.t = s.t; }
  return e;
}
// form: 공식 값을 적는 것 (실제 정산이 아님)
function ernAdd(s, p, v, form) {
  if (!p || p.id === s.me || !(v >= 0) || (form && !(v > 0)) || p.alive === false) return; // 실제 정산은 0원이어도 적는다 (갚을 비용에 다 들어간 정산 — '정산을 받는 사람인데 받은 돈이 없다')
  let e = ernRoll(s, p);
  if (!e) e = p.ern = { t: s.t, t0: s.t, m: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
  e.m[((s.t % 12) + 12) % 12] += Math.round(v / 1e4); if (!form && p.rel === '자녀') kidSvAdd(p, v); // v464 (kid.js)
  if (!form) { e.r = s.t; e.wg = txWage(s, p) ? 1 : 0; } // v504: 월급인지 (tax.js txSpouse)
}
// 최근 12달에 번 돈 (원)
function ern12(s, p) { const e = ernRoll(s, p); return e ? e.m.reduce((a, x) => a + (x || 0), 0) * 1e4 : 0; }
// 지금 실제 정산 · 월급을 받는 사람인가 (마지막으로 받은 지 1년이 안 됨)
function ernReal(s, p) { const e = p && p.ern; return !!e && e.r != null && s.t - e.r < 12 && s.t >= e.r; }
// 정산이 없는 사람의 한 달 벌이 (원): 직업별 월급(events.js SP_PAY) · 업계 사람은 이름값 — 여기까지는 예전 식 그대로 — 에 그 사람 몫(payK)을 곱한다. 매달 굴리지 않고 사람마다 정해져 있으며, 나이를 먹으면서 해마다 조금씩 바뀐다
//   payK = 일솜씨(성실성 · 지능 평균 q — 0.88 + 0.6 × (q ÷ 100)², 갈수록 가파르게: q 20이면 0.90배 · 45면 1.00배 · 70이면 1.17배 · 90이면 1.37배)
//        × 경력(24세까지 0.84배 → 32세 1.00배 → 40세부터 1.16배, 한 살에 0.02씩)
function payK(s, p) { const T = p.tal || {}, q = ((T.grit != null ? T.grit : 45) + (T.intel != null ? T.intel : 45)) / 200; return (0.88 + 0.6 * q * q) * U.clamp(0.84 + (pAge(s, p) - 24) * 0.02, 0.84, 1.16); }
function payForm(s, p) { let v = p.ind ? typeof SP_PAY !== 'undefined' ? SP_PAY[p.job] : null : pjPay(p.job); /* v464: 특기대로 하는 일 (rel.js PJ_PAY) — 업계 사람의 같은 이름 일은 이름값대로 */ if (v == null) v = p.ind ? 250 + Math.log10(1 + (p.fame || 0)) * 60 : 300; return Math.round(v * payK(s, p)) * 1e4; }
// 그 사람의 한 달 벌이 (원): 실제 정산 · 월급을 받는 사람은 최근 12달 평균 (적기 시작한 지 1년이 안 됐으면 모자란 달은 공식 값으로 채운다), 아니면 공식 값
//   밴드 · 그룹 멤버처럼 정산이 들쭉날쭉한 사람은 정산이 공식 값보다 적으면 공식 값으로 본다 (정산이 없는 달에는 레슨 · 아르바이트로 메운다 — 예전에도 밴드 멤버 배우자는 이 값이었다). 내 회사 사람(p.co)은 받은 그대로
function pIncM(s, p) {
  const base = payForm(s, p);
  if (!ernReal(s, p)) return base;
  const e = p.ern, n = U.clamp(s.t - e.t0 + 1, 1, 12), avg = (ern12(s, p) + base * (12 - n)) / 12;
  return Math.round((p.co ? avg : Math.max(avg, base)) / 1e4) * 1e4;
}
// 예전 세이브 (v259 전): 지난 12달 내 수입 기록(s.monHist)에서 밴드 · 그룹 정산을 찾아 지금 멤버들에게 같은 몫으로 적어 준다 (나와 같은 몫을 받았으니까)
const ERN_MIG_L = { band: ['공연 정산', '공연 수입', '앨범·음원 정산', '페스티벌 출연료', '단독 공연', '지방 투어', '오프닝 출연료', '합동 공연 출연료', '재계약 계약금', '전속 계약금'], idol: ['행사·광고·콘서트', '앨범·음원 정산', '팬미팅 정산', '역주행 음원 정산'] };
function ernMig(s) {
  const bt = s.tracks && s.tracks.band, it = s.tracks && s.tracks.idol;
  const band = bt && bt.b && ['indie', 'signed'].includes(bt.st), k = band ? 'band' : it && it.st === 'active' && it.g ? 'idol' : '';
  if (!k) return;
  const M = (k === 'band' ? bt.b.members : it.g.members || []).map(id => s.people[id]).filter(x => x && x.alive !== false && !x.ern), t1 = s.t;
  if (!M.length) return;
  for (const h of (s.monHist || []).slice().sort((a, b) => a.t - b.t)) {
    if (!(h.t <= t1) || t1 - h.t >= 12) continue;
    const v = ERN_MIG_L[k].reduce((a, l) => a + Math.max(0, (h.items || {})[l] || 0), 0);
    if (v > 0) { s.t = h.t; for (const m of M) ernAdd(s, m, v); }
  }
  s.t = t1;
  for (const m of M) ernRoll(s, m);
}
// ═════ v259: 숨은 마음 — 포부(p.amb) · 충성(p.loy), 1~20 ═════
// 사용자: "사람 마음은 바뀔 수 있는 거니까 … 완전 무작위는 아니었으면 좋겠음 … 아예 히든을 하나 추가하든지(fm의 포부 같은 거)"
//   포부: 더 큰 무대 · 돈 · 이름을 바라는 마음. 충성: 지금 자리 · 사람을 지키는 마음. 화면에는 숫자로 보이지 않는다 (가까운 사이면 인물 카드에 '욕심이 많은 편' 같은 한마디만 — ui.js drvHint)
//   만들 때 한 번 정하고 그대로 간다: 10 + 성격(DRV_TR) + 재능(포부는 스타성 — 45에서 15마다 1 · 충성은 성실성 — 12마다 1) + 사람마다 다른 흔들림(포부 ±3.5 · 충성 ±5, 가운데로 몰린다)
//   흔들림은 그 사람 id에서 나온다 — 예전 세이브 사람도 처음 물을 때(drvOf) 늘 같은 값으로 채워진다
//   재 본 것(SIMC 밴드 인생 240번에 나온 사람 2만 6천 명): 포부 평균 10.5 (5 이하 3% · 15 이상 9%) · 충성 평균 10.2 (5 이하 6% · 15 이상 8%)
//     성격별 평균 (포부 · 충성): 야심가 15 · 7 / 완벽주의 13 · 10 / 리더형 13 · 11 / 시크함 11 · 8 / 다정함 9 · 13 / 허당 8 · 12 / 느긋함 7 · 13 / 4차원 10 · 8 / 그 밖 10 · 9~11
const DRV_TR = {
  amb: { ambition: 5, perfect: 3, leader: 3, cool: 1, kind: -1, clumsy: -2, calm: -3 },
  loy: { kind: 3, calm: 3, clumsy: 2, leader: 1, chatty: 1, sensitive: -1, quirky: -2, cool: -2, ambition: -3 },
};
function idSeed(id) { let h = 2166136261; for (const c of String(id)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function seedRnd(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function drvOf(p) {
  if (p && (p.amb == null || p.loy == null)) {
    const r = seedRnd(idSeed(p.id)), tri = () => r() + r() - 1, T = p.tal || {};
    p.amb = U.clamp(Math.round(10 + (DRV_TR.amb[p.trait] || 0) + ((T.star != null ? T.star : 45) - 45) / 15 + tri() * 3.5), 1, 20);
    p.loy = U.clamp(Math.round(10 + (DRV_TR.loy[p.trait] || 0) + ((T.grit != null ? T.grit : 45) - 45) / 12 + tri() * 5), 1, 20);
  }
  return p;
}
// 결혼했는가 · 아이가 있는가 (아이는 내 배우자일 때만 안다)
function pWed(s, p) { return !!p && (!!p.married || p.rel === '배우자'); }
function pKid(s, p) { return !!p && p.rel === '배우자' && typeof kids === 'function' && kids(s).some(k => k.alive !== false); }
// 지금의 포부 · 충성: 타고난 값에서 나이 · 가족으로 조금만 움직인다 (36세부터 포부 -1 · 44세부터 -2 · 아이가 있으면 -1 / 34세부터 충성 +1 · 42세부터 +2 · 결혼했으면 +1)
function pAmb(s, p) { const a = pAge(s, p); return U.clamp(drvOf(p).amb - (a >= 44 ? 2 : a >= 36 ? 1 : 0) - (pKid(s, p) ? 1 : 0), 1, 20); }
function pLoy(s, p) { const a = pAge(s, p); return U.clamp(drvOf(p).loy + (a >= 42 ? 2 : a >= 34 ? 1 : 0) + (pWed(s, p) ? 1 : 0), 1, 20); }
function desc(s, p) { return `${p.name} (${p.g === '여' ? '여성' : '남성'} · ${pAge(s, p)}세 · ${p.look} · ${TRAIT_BY[p.trait].n}${soulTag(p)})`; }
function skillLine(p, max = 3, s) {
  const ks = learnedSkills(p).sort((a, b) => lv(p, b) - lv(p, a)).slice(0, max);
  return ks.length ? ks.map(k => `${SKILLS[k].n} ${s ? lvSee(s, p, k) : lvi(p, k)}`).join(' · ') : '특기 없음';
}
// 부모님: 재능이 높은 쪽 취미 특기를 한두 개 가진다 (아이에게 가르쳐 줄 수 있다)
function giveHobbies(s, p) {
  const pool = ['guitar', 'piano', 'drum', 'vocal', 'dance', 'art', 'game', 'en', 'study', 'lyric', 'acting'].filter(k => talFactor(p, k) >= 52);
  const n = U.wpick([0, 1, 2], x => [35, 45, 20][x]);
  for (const k of U.shuffle(pool).slice(0, n)) { learnSkill(s, p, k, Math.round(U.clamp(U.normal(talFactor(p, k) * 0.6, 10), 8, 70))); p.sk[k].best = p.sk[k].lv; }
  for (const k of (JOB_SKILL[p.job] || [])) if (!has(p, k)) { learnSkill(s, p, k, U.int(40, 70)); p.sk[k].best = p.sk[k].lv; }
}
// 재능에 잘 맞는 특기일수록 자주 뽑는다 (선택지에 보여 줄 특기 고르기)
function fitWeight(p, k, pow = 3) { return Math.pow(Math.max(5, talFactor(p, k)) / 45, pow); }
// ───── v251: 어릴 적 체험이 남긴 끌림 ─────
// 직업 체험에서 들어가 본 체험실과 이어진 특기(s.flags.expSk — 특기 이름 목록. 예전 세이브에는 없다)는 나중에 배울 기회가 더 자주 온다.
//   주인공의 후보를 재능에 맞춰 뽑는 곳은 모두 fitW를 거친다 — fitPick(방과후 교실 · 생일 선물 · 학예회 · 첫 스마트폰 · 동아리 · 학교 축제)
//   · 부모님이 권하는 특기(events.js parentOffer) · 어른이 된 뒤의 '새로 배워 볼까?'(adult_class)
// 돌잡이(s.flags.dol)는 예전처럼 부모님이 권하는 특기에만 든다 — parentOffer만 dolK(돌잡이 물건과 이어진 특기)를 넘긴다. 다른 곳까지 넓히면 돌잡이 효과가 커진다
// LEAN_M 2.5: 돌잡이의 크기 그대로. 후보를 뽑는 무게가 재능의 세제곱이라 재능 45 → 61쯤의 차이다 (재능이 크게 다른 후보를 뒤집지는 못하고, 비슷한 후보 사이에서 먼저 뽑힌다)
// LEAN_MAX 4: 돌잡이와 체험이 같은 특기에 겹쳐도 곱(6.25배)이 되지 않게 막는다 (부모님이 늘 그 특기만 권하지 않게)
const LEAN_M = 2.5, LEAN_MAX = 4;
function skLean(s, k, dolK) { const e = ((s.flags || {}).expSk || []).includes(k), d = !!dolK && dolK === k; return e && d ? LEAN_MAX : e || d ? LEAN_M : 1; }
function fitW(s, k, pow, dolK) { return fitWeight(me(s), k, pow) * skLean(s, k, dolK); }
// keyOf가 특기 여럿(배열)을 돌려주면(직업 체험의 체험실) 그 가운데 가장 잘 맞는 특기로 본다
function fitPick(s, list, n, keyOf = x => x[1]) {
  const pool = list.slice(), out = [];
  while (out.length < n && pool.length) { const x = U.wpick(pool, y => Math.max(...[].concat(keyOf(y)).map(k => fitW(s, k)))); out.push(x); pool.splice(pool.indexOf(x), 1); }
  return list.filter(x => out.includes(x));
}
