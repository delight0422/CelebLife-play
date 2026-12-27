'use strict';
// ═══════ v463 자녀의 특기 · 꿈 · 고등학교 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): "플레이어의 직업에 따라 관련 특기를 배우고 그 특기를 활용할 수 있는 쪽으로 진로를 자녀 본인이 정함"
//   네~아홉 살: 플레이어의 일을 곁에서 보고 특기를 익힌다 (그 일의 대표 특기 하나 + 재능에 맞는 것 하나나 둘). 따로 사는 아이는 배우지 않는다
//   열 살: 가진 특기를 쓸 수 있는 꿈 가운데 하나를 스스로 고르고, 세계의 아이들과 같은 풀 (npc.js s.tp.L)에 들어간다. 입시 · 시험 · 대회 · 졸업은 풀에 있으면 세계의 아이와 똑같이 겪는다 (school.js)
//   이어 한 뒤의 어린 형제자매도 같다 (부모가 하던 일에서 배운다 — s.family.sk)
//   풀 기록의 kd: 1 자녀 (학원은 플레이어가 보낸 것만) · 2 형제자매 (세계의 아이처럼 형편대로), rg: 사는 곳
//   특기는 풀 기록과 사람 기록이 늘 같다 (kidSyn — 학원 · 교육비는 사람 기록에, 스스로 하는 연습과 학교 수업은 풀 기록에 붙어서 자라기 앞뒤로 높은 쪽에 맞춘다)
const KID = { la: [4, 9], a: 10, out: 19 };
const KID_NO = ['study', 'edu']; // 학업은 학교에서, 교육은 혼자 배우지 않는다 (v300)
// 꿈마다 스스로 연습하는 특기 (밴드는 자기 파트 · 보컬 · 작곡). 그 밖의 특기는 학원 · 수업으로만 는다 (특기 기록의 셋째 칸 — v426)
const KID_DK = { idol: TP.sk.idol, band: ['guitar', 'bass', 'drum', 'keyboard', 'vocal', 'compose'], vt: TP.sk.vt };
for (const k in SCH_CRK) KID_DK[k] = SCH_CRK[k].concat({ cmp: ['lyric'], brd: ['pers'] }[k] || []);
function kidDrN(k) { return k === 'etc' ? '아직 없음' : TP_OD[k] ? TP_OD[k].n : RC_KN[k] || ''; }
function kidOwn(x) { return x.rel === '자녀'; }
// 열아홉 살까지의 자녀 · 형제자매
function kidFolk(s) { return people(s, x => (x.rel === '자녀' || x.rel === '형제자매') && x.alive !== false && !x.hidden && pAge(s, x) <= KID.out); }
function kidRec(s, id) { return tpOn(s) ? s.tp.L.find(r => r.id === id && r.kd) || null : null; }

// ── 곁에서 배우기 ──
// 플레이어의 일에 쓰이는 특기 [대표 특기들, 나머지]: 지금 하는 일 모두, 없으면 가장 오래 한 일. 대표 · 이사장은 사업, 가르치는 사람은 자기 과목
function kidSrc(s) {
  let J = CAREER_IDS.filter(id => trackOn(s, id)); const M = [], O = [], ok = k => !!k && !!SKILLS[k] && !KID_NO.includes(k), f = g => { try { return g(); } catch (e) { return null; } };
  if (!J.length) J = CAREER_IDS.filter(id => jobMonths(s, id) > 0).sort((a, b) => jobMonths(s, b) - jobMonths(s, a)).slice(0, 1);
  for (const id of J) {
    const t = s.tracks[id] || {}, L = SK_JOB[id], ks = (f(() => typeof L === 'function' ? L(s, t) : L) || []).filter(ok), m = id === 'agency' || id === 'schown' ? 'biz' : f(() => CAREERS[id].mainSk(s, t)), k = ok(m) ? m : ks.find(q => q !== 'scout') || ks[0];
    if (k) M.push(k); O.push(...ks);
  }
  return [[...new Set(M)], [...new Set(O)].filter(k => !M.includes(k))];
}
// 그 특기를 배울 수 있는 나이 (학원에 보내는 나이와 같게 — family.js KID_TEACH, 거기 없으면 아홉 살)
function kidAge0(k) { const e = KID_TEACH.find(q => q[1] === k); return e ? Math.min(e[2], KID.la[1]) : KID.la[1]; }
// 1월마다 하나씩 (아홉 살에는 남은 것 모두). x.ws { m 대표 특기를 배웠다, n 나머지를 배운 수, o 배우고 싶은 나머지 (재능에 맞는 것 하나나 둘 — 배울 나이가 되면) }
function kidLearn(s, x, S) {
  const a = pAge(s, x), A = S[0].concat(S[1]).filter(k => !has(x, k)); if (a < KID.la[0] || a > KID.la[1] || !A.length) return;
  const W = x.ws || (x.ws = { n: 0, o: [] }), last = a === KID.la[1], G = [], get = k => { if (kidAge0(k) > a || !last && G.length) return false; if (learnSkill(s, x, k)) G.push(k); return true; };
  if (!W.m) { const m = S[0].some(k => has(x, k)) ? '' : fitPickFor(x, S[0], 1, q => q)[0]; if (!m || get(m)) W.m = 1; }
  const P = A.filter(k => !has(x, k) && !(S[0].length && !W.m && S[0].includes(k))); W.o = W.o.filter(k => P.includes(k)); const c = 1 + hashN('kw:' + x.id) % 2 - W.n - W.o.length;
  if (c > 0) W.o.push(...fitPickFor(x, P.filter(k => !W.o.includes(k)), c, q => q));
  for (const k of W.o.slice()) if (get(k)) { W.o.splice(W.o.indexOf(k), 1); W.n++; }
  if (G.length && kidOwn(x)) addLog(s, `${famCall(s, x)} ${josa(x.name, '이가')} 곁에서 보고 ${josa(G.map(k => SKILLS[k].n).join(' · '), '을를')} 익히기 시작했다.`, 'ev');
}

// ── 꿈 ──
// 가진 특기를 쓸 수 있는 꿈 가운데 하나: 많이 자란 특기 · 그 꿈에 맞는 재능 · 세계의 아이가 많이 꾸는 꿈일수록. 접은 꿈 (x.dr)은 다시 고르지 않는다. 맞는 꿈이 없으면 null
function kidFit(x, k) { const B = TP_OD[k] ? TP_OD[k].b : TP.boost[k]; return B.length ? B.reduce((a, q) => a + (x.tal[q] != null ? x.tal[q] : 45), 0) / B.length / 50 : 1; }
function kidPick(s, x) {
  const no = (x.dr || []).map(e => e[1]), C = [];
  for (const k in KID_DK) { const L = no.includes(k) ? [] : KID_DK[k].filter(q => has(x, q)); if (L.length) C.push([k, Math.sqrt(tpKidN(k)) * (Math.max(...L.map(q => lv(x, q))) + 3) * Math.pow(kidFit(x, k), 2)]); }
  return C.length ? U.wpick(C, e => e[1])[0] : null;
}
// 특기가 하나도 없는 형제자매는 세계의 아이처럼 (꿈은 해마다 들어오는 아이의 몫 × 재능, 처음 배우는 특기까지)
function kidPickW(s, x) {
  const k = U.wpick(Object.keys(TP_OD).concat('idol', 'band', 'vt'), q => tpKidN(q) * Math.pow(kidFit(x, q), 2));
  const L = TP_OD[k] ? Object.keys(tpOdSk(k)) : k === 'idol' ? ['vocal', 'dance'] : k === 'band' ? [U.pick(['guitar', 'bass', 'drum', 'keyboard', 'vocal'])] : ['variety', 'vocal'];
  for (const q of L) learnSkill(s, x, q, U.int(1, 3)); return k;
}
// 밴드의 파트: 가장 잘하는 악기 (없으면 보컬)
function kidPt(x) { return ['guitar', 'bass', 'drum', 'keyboard'].filter(k => has(x, k)).sort((a, b) => lv(x, b) - lv(x, a))[0] || 'vocal'; }
// 꿈의 특기만 스스로 연습한다
function kidFlag(r) {
  const D = r.k === 'band' ? [r.pt, 'vocal', 'compose'] : KID_DK[r.k]; if (!D) return;
  for (const k in r.sk) { if (KID_NO.includes(k)) continue; if (!D.includes(k)) r.sk[k][2] = 1; else if (r.sk[k][2]) r.sk[k].length = 2; }
}
// 꿈이 생기거나 바뀌거나 (k) 접었다 (k 'etc'). x.dr [[해, 꿈] …]
function kidTold(s, x, k, k0) {
  (x.dr = x.dr || []).push([calY(s), k]); if (!kidOwn(x)) return; const w = famCall(s, x);
  relNews(s, 'kid', k === 'etc' ? `${w} ${josa(x.name, '이가')} 꿈을 접었다. (${kidDrN(k0)})` : k0 && k0 !== 'etc' ? `${w} ${josa(x.name, '이가')} 꿈을 바꿨다. (${kidDrN(k0)} → ${kidDrN(k)})` : `${w} ${x.name}에게 꿈이 생겼다. (${kidDrN(k)})`, { t: 0, who: [x.id] });
}
// 풀에 있는 아이의 꿈을 k로 (stuev.js tcDream — 소속 · 밀린 반년 · 첫 특기까지)
function kidSet(s, x, r, k) { const k0 = r.k; if (k === 'band') r.pt = kidPt(x); tcDream(s, r, k); if (k !== 'band') delete r.pt; kidFlag(r); kidTold(s, x, k, k0); }
// npc.js tpOdTurn: 지쳐서 꿈을 접는다 → 가진 특기를 쓸 수 있는 다른 꿈으로. 없으면 false (그 밖)
function kidTurn(s, r) { const x = s.people[r.id], k = x && x.alive !== false && pAge(s, x) < KID.out ? kidPick(s, x) : null; if (!k) return false; kidSet(s, x, r, k); return true; }

// ── 세계의 아이들과 함께 ──
// 형편 백분위: 자녀는 지금 플레이어의 재산 (이어 할 때의 집 형편과 같게 — family.js continueAs), 형제자매는 집 형편
function kidWp(s, x) { return kidOwn(x) ? U.clamp(Math.round((wealthFromMoney(netWorth(s)) - 0.5) * 10), 0, 99) : meWp(s); }
function kidPut(s, x) {
  const w = s.w.P[x.id]; if (x.co || x.coT || x.yt || w && (w.tm || w.ps || w.sj || w.yc || w.va || w.ag || w.sct)) return null;
  let k = kidPick(s, x); if (!k) k = kidOwn(x) || learnedSkills(x).some(q => !KID_NO.includes(q)) ? 'etc' : kidPickW(s, x);
  if (!has(x, 'study')) learnSkill(s, x, 'study'); // 하던 저장 (예전에는 형제자매가 학업을 배우지 않았다)
  const r = tpFromP(s, x, k, null, null, k === 'band' ? kidPt(x) : null); r.kd = kidOwn(x) ? 1 : 2; r.rg = s.region; r.wp = kidWp(s, x); delete x.ws;
  if (k !== 'etc') { for (const q of [tcDrSk(s, r, k)].concat(k === 'idol' ? 'dance' : [])) if (!r.sk[q]) { learnSkill(s, x, q); r.sk[q] = [x.sk[q].lv, x.sk[q].pot]; } kidFlag(r); kidTold(s, x, k, null); }
  return r;
}
// 풀 기록 ↔ 사람 기록 (npc.js tpMonth — 자라기 앞뒤로)
function kidSyn(s, L) {
  for (const r of L) {
    const x = s.people[r.id]; if (!x || x.alive === false) continue; let nw = false;
    for (const k in x.sk) { const a = x.sk[k], b = r.sk[k]; if (!b) { r.sk[k] = [a.lv, Math.max(a.lv, a.pot || 0)]; nw = true; } else { b[0] = Math.max(b[0], a.lv); b[1] = Math.max(b[1], a.pot || 0); } }
    for (const k in r.sk) { const b = r.sk[k], a = x.sk[k]; if (!a) x.sk[k] = { lv: b[0], best: b[0], last: s.t, pot: b[1], potUp: 1 }; else { if (b[0] > a.lv) { a.lv = b[0]; a.last = s.t; } a.best = Math.max(a.best || 0, a.lv); a.pot = Math.max(a.pot || 0, b[1]); } }
    if (nw) kidFlag(r);
  }
}
// 1월마다 (family.js familyYear) · 하던 저장은 처음 한 번 (familyMonth): 배우기 · 풀에 넣기 · 형편과 사는 곳
function kidYear(s, up) {
  if (!tpOn(s) || !wOn(s) || !(s.tp.v >= 8)) return; s.kdv = 1; const F = kidFolk(s); if (!F.length) return;
  const I = new Set(F.map(x => x.id)), T = new Map(s.tp.L.filter(r => I.has(r.id)).map(r => [r.id, r])), S = kidSrc(s), N = [[], []];
  for (const x of F) {
    const a = pAge(s, x), own = kidOwn(x), r = T.get(x.id);
    if (!up) {
      if (!own && a >= 7 && a < KID.a && x.sk) { if (/^아[기이]$/.test(x.job || '')) x.job = '학생'; if (!has(x, 'study')) learnSkill(s, x, 'study'); for (const k of learnedSkills(x)) practice(s, x, k, 6); } // 자녀는 familyYear에서
      kidLearn(s, x, x.withEx ? N : own ? S : s.family && s.family.sk || N);
    }
    if (r && r.kd) { if (!r.hs) { r.rg = s.region; r.wp = kidWp(s, x); } if (r.k === 'etc' && a <= 15) { const k = kidPick(s, x); if (k) kidSet(s, x, r, k); } }
    else if (!r && a >= KID.a && a < KID.out && x.tal && x.sk) kidPut(s, x);
  }
}
// 11월 입시가 끝나면 (school.js schAdmitY): 합격한 자녀의 소식
function kidAdm(s, ye) {
  for (const r of s.tp.L) { const h = r.kd === 1 && r.hs, x = h && h[2] === ye && s.people[r.id], sc = x && s.w.S[h[0]], D = x && SCH_D[h[1]]; if (sc && D) relNews(s, 'kidsch', `${famCall(s, x)} ${josa(x.name, '이가')} ${sc.n} ${D.d.n}에 합격했다.${h[3] ? ` ${h[3] === 2 ? '전액' : '반액'} 장학생이다.` : ''}`, { t: 0, who: [x.id] }); }
}
// v465: 자녀의 학교 소식 (임용 합격 · 채용 — teacher.js tcExamY · school.js schTHire)
function kidSchNews(s, id, t) { const x = s.people[id]; if (x && kidOwn(x)) relNews(s, 'kidsch', `${famCall(s, x)} ${josa(x.name, '이가')} ${t}`, { t: 0, who: [id] }); }
// v464: 어른 자녀의 한 달 (family.js familyMonth): 번 돈의 5분의 1을 모은다 (x.sv — 이어 할 때 받는다)
const KID_SV = 0.2;
function kidSvAdd(x, m) { if (m > 0) x.sv = (x.sv || 0) + m * KID_SV; }
function kidSave(s, x) { if (!ernReal(s, x)) kidSvAdd(x, payForm(s, x)); } // 실제 정산 · 월급은 받을 때마다 (person.js ernAdd)
// v468: 자녀의 취직 · 승진 · 이직 (달마다 — game.js tick, rel.js wKnM 뒤). x.jk 지난달의 자리 '회사|높이|이름' (heir.js heirSeatOf). 학교 일은 kidSchNews, 플레이어의 회사에서 하는 일은 알리지 않는다. 그만둔 것은 카드에만
function kidJobM(s) {
  if (!wOn(s)) return;
  for (const x of people(s, q => kidOwn(q) && q.alive !== false && !q.hidden)) {
    const r = s.w.P[x.id], e = r && !x.co ? heirSeatOf(s, r) : null, k = e ? [e.k, e.rk, e.n].join('|') : r && !x.co && r.sj && MS_J[r.sj] ? '|0|' + MS_J[r.sj].n : '', o = x.jk || ''; if (k === o) continue; if (k) x.jk = k; else delete x.jk; if (!k) continue;
    const O = o.split('|'), same = e && O[0] === e.k, w = `${famCall(s, x)} ${josa(x.name, '이가')} `; if (same && e.rk <= +O[1]) continue;
    const sl = e && wcoSlot(e.k), j = e ? e.n.slice(sl.n.length + 1) : '';
    relNews(s, 'kidjob', w + (!e ? `${MS_J[r.sj].n} 일을 시작했다.` : same ? `「${sl.n}」 ${josa(j, '으로')} 승진했다.` : O[0] ? `「${sl.n}」 ${josa(j, '으로')} 옮겼다.` : `「${sl.n}」에 ${josa(j, '으로')} 들어갔다.`), { t: 0, who: [x.id] });
  }
}
// 업계 · 학교에서 일하는 자녀는 그 일로만 자란다 (family.js familyMonth의 달마다 연습을 하지 않는다)
function kidWk(s, x) { const r = s.w && s.w.P[x.id]; return !!x.co || !!r && r.st !== 2 && !!(r.sct || r.tm || r.ps || r.sj || r.yc || r.va || r.ag); }
// 카드: 꿈 줄 (search.js srPRows · ui.js pinfoHTML) · 지난 일 (search.js srPastLines)
function kidRow(r) { return r && r.kd ? [['꿈', kidDrN(r.k)]] : []; }
function unRow(s, x) { return x && x.un ? [['대학', `${unNm(x.un)}${x.mj === '대학생' ? ' 휴학 (군 복무)' : x.job === '대학생' ? ` ${U.clamp(calY(s) - x.un[2] + (calM(s) >= 2 ? 1 : 0) - milMar(s, x.id, x, calY(s) - (calM(s) >= 2 ? 0 : 1)), 1, 4)}학년` : ' 졸업'}`]] : []; } // v464
function kidPast(x) { return (x && x.dr || []).map(([y, k], i, L) => { const b = i ? L[i - 1][1] : null; return [y, k === 'etc' ? `${y}년 꿈을 접음 (${kidDrN(b)})` : b && b !== 'etc' ? `${y}년 꿈을 바꿈 (${kidDrN(b)} → ${kidDrN(k)})` : `${y}년 꿈이 생김 (${kidDrN(k)})`]; }); }
