// ───── v426 (14-9): 학교 시간표 · 교사 업무량 (기획-v426.md) ─────
// 사용자 (2026-12-24): "시간표 짤 때 어느 교실에서 해야 되는지도 정해야 돼서 (EX. 물리2-과학실, 음악-음악실 등) 표로 만들더라도 좀 많이 디테일하게" · "시간 수와 교실만 정하기" (요일과 교시는 저절로)
// 과목 표는 schrm.js SCH_SJT (한 주 서른두 시간 = 보통 과목 14 + 전공 18). 학과 · 학년마다 과목별 시간을 정하고, 선생님과 교실이 겹치지 않게 월~금 일곱 교시에 실제로 놓아 본다
//   난수를 쓰지 않는다 — 같은 학교는 늘 같은 시간표가 나온다 (화면과 셈이 같은 것을 본다. 저장하지 않는다)
// 학교 기록 (s.w.S[id])의 새 칸:
//   ep [교육 방침, 정한 교장 번호] · tt { 학과: [1학년 [과목마다 시간], 2학년, 3학년, 올린 학과장 번호] } 학과장이 올려 교장이 확정한 시간표 (없으면 교육 방침대로) · tn { 학과: 같은 꼴 } 2학기에 쓸 안
//   v427: tt[학과][3]이 'pr'이면 교장이 짠 시간표 (학과장이 바뀌어도 남고, 교장이 바뀌면 없어진다) · en 다음 학기의 교육 방침 · tw { 학과: 학과장이 올린 안 } (플레이어 교장이 아직 보지 않은 것)
//   ck { 입학한 해: [반마다 학과] } (teacher.js tcHomes) · po [좋은 교실을 먼저 쓰는 학년 차례] (교장 성향 — 없으면 3학년부터) · tq [학기, { '입학한 해.반': { 특기: 퍼센트 } }] 앞 학기의 수업 양 (반년 자라기가 석 달씩 나눠 쓴다. 100이면 적지 않는다)
// TT: d 요일 · p 교시 · n 선생님 한 사람의 기본 (시간) · cap 업무 한도 (수업 + 담임 hr + 학과장 dh) · mx 한 사람 수업의 끝
//   ov 업무 과중 [첫 시간, 그 뒤 한 시간마다, 바닥] — 그 선생님 수업의 효과 · fb 교실이 모자라 일반 교실에서 하는 수업의 효과 · mn 이 몫보다 작은 특기는 새로 배우지 않는다 · ct 대회 준비 한 시간의 점수 · bl 보통 과목의 바닥
const TT = { d: 5, p: 7, n: 21, cap: 24, mx: 22, hr: 2, dh: 3, ov: [0.05, 0.03, 0.5], fb: 0.8, mn: 0.12, ct: 0.75, bl: 12, on: true };
const TT_DN = ['월', '화', '수', '목', '금'], TT_LATE = [20, 33, 34]; // 비워 두기 좋은 칸 (수 7교시 · 금 6 · 7교시)
// 교육 방침 (교장이 정한다)
const TT_EP = { b: '균형', s: '학업 중심', p: '실기 중심', i: '업계 진출 중심' };
// 성향마다 고르는 무게 [균형, 학업, 실기, 업계]
const TT_TD = { tr: [1, 0.5, 2, 1.5], st: [1, 0.5, 1, 2.5], lo: [3, 1, 0.5, 0.5], ag: [0.5, 0.5, 1.5, 2.5], ql: [1, 1, 3, 0.5], td: [1, 0.5, 1, 2.5], sf: [3, 2, 0.5, 0.5], lg: [1.5, 2.5, 1, 0.5] };
// 학교 종류마다의 몫 (같은 차례 — 외고 · 상업고는 학업을, 예술고는 실기와 업계 진출을 더)
const TT_TY = { mus: [1, 0.5, 1.3, 1.3], act: [1, 0.5, 1.3, 1.3], brd: [1.1, 0.8, 1.1, 1.1], ani: [1.1, 0.8, 1.1, 1.1], com: [1.2, 1.6, 0.8, 0.8], fl: [1.1, 2.2, 0.8, 0.4] };
// 좋은 교실을 먼저 쓰는 학년 차례 (성향이 여기 없으면 3학년부터)
const TT_PO = { tr: [1, 2, 3], ql: [2, 3, 1] };
// 학과마다 대회 준비를 맡는 선생님의 특기와 교실
const TT_PK = { pm: ['vocal', 'ens'], pd: ['dance', 'dn'], th: ['acting', 'ac'], md: ['acting', 'wk'], bv: ['direct', 'cam'], be: ['variety', 'bs'], bm: ['compose', 'mid'], cm: ['art', 'art'], an: ['art', 'pc'], fn: ['biz', 'fin'], mk: ['biz', 'sal'], tb: ['biz', 'tur'], ef: ['en', 'lan'], jf: ['jp', 'lan'] };

// ── 과목과 시간 ──
// 학과의 과목 모두 (보통 과목 → 전공 → 대회 준비) — 시간 배열은 늘 이 차례
const TT_SB = {};
function ttSb(d) { return TT_SB[d.id] || (TT_SB[d.id] = schSbL(d).concat([['대회 준비', TT_PK[d.id][0], d.id === 'pm' ? { major: 0.7 } : { [TT_PK[d.id][0]]: 0.7 }, TT_PK[d.id][1], 0]])); }
const TT_NA = SCH_SJT.all.length; // 보통 과목 수
// 교육 방침대로의 시간: 학업은 전공 두 시간을 수학 · 영어로, 실기는 사회 · 과학 한 시간씩을 전공으로, 업계 진출은 2 · 3학년에 사회와 전공 한 시간씩을 대회 준비로
const TT_BS = {};
function ttBase(d, ep, g) {
  const k = d.id + ep + (ep === 'i' && g === 1 ? 'b' : ''); if (TT_BS[k]) return TT_BS[k];
  const L = ttSb(d), H = L.map(x => x[4]), i = n => L.findIndex(x => x[0] === n), M = L.map((x, j) => j).filter(j => j >= TT_NA && j < L.length - 1).sort((a, b) => H[b] - H[a] || a - b), A = M.filter(j => L[j][1] !== 'major'); // 늘리는 것은 전공별 실기를 빼고 (악기마다 선생님이 한 명이라 세 학년에 한 시간씩만 늘려도 넘친다)
  if (ep === 's') { H[i('수학')]++; H[i('영어')]++; H[M[0]]--; H[M[1]]--; }
  if (ep === 'p') { H[i('사회')]--; H[i('과학')]--; H[A[0]]++; H[A[1]]++; }
  if (ep === 'i' && g > 1) { H[i('사회')]--; H[M[0]]--; H[L.length - 1] += 2; }
  return (TT_BS[k] = H);
}
function ttEp(sc) { return sc.ep ? sc.ep[0] : 'b'; }
// 그 학교 · 학과 · 학년의 한 주 시간
function ttH(sc, d, g) { const t = TT.on && sc.tt && sc.tt[d.id]; return t && t[g - 1] || ttBase(d, TT.on ? ttEp(sc) : 'b', g); }
// 특기 k의 한 주 수업 양 (시간 × 몫) — 기본 편성. lec: 자기 전공 실기는 빼고 (전공이 아닌 특기가 느는 만큼)
const TT_W = {};
function ttW0(d, k, lec) { const q = d.id + k + (lec ? 1 : 0); if (TT_W[q] == null) TT_W[q] = schSbL(d).reduce((a, x) => a + x[4] * (lec ? x[2][k] || 0 : schSbM(x, d, k)), 0); return TT_W[q]; }
// 전공이 아닌 특기가 학과에서 가장 큰 전공의 몇 배만큼 느는가
function ttShare(d, k) { const m = Math.max(...d.k.filter(x => x !== 'study').map(x => ttW0(d, x))); return ttW0(d, k, true) / m; }
// 학과 수업에서 느는 특기 (학업 빼고 — 몫이 mn보다 작은 것은 이미 있는 학생만 는다)
const TT_KS = {};
function ttKs(d) { return TT_KS[d.id] || (TT_KS[d.id] = [...new Set(d.k.concat(schSbL(d).flatMap(x => Object.keys(x[2]))))].filter(k => k !== 'major' && k !== 'study' && (d.k.includes(k) || ttShare(d, k) > 0))); }

// ── 선생님 수 ──
// 과목 (선생님의 특기)마다 한 주에 필요한 시간 — 정원대로의 반
const TT_ND = new WeakMap();
// v428: 1 · 2 · 3학년의 [반마다 학과] — 아직 반을 나누지 않은 학년은 null (요강대로 센다). 3월에는 school.js schMonth가 새 학년의 칸을 0으로 만들어 둔다
function ttCkG(sc) { const C = sc.ck, E = C ? Object.keys(C).map(Number) : [], y = E.length ? Math.max(...E) : 0; return [0, 1, 2].map(i => { if (sc.op && y && y - i < sc.op) return []; /* v436: 아직 없는 학년 */ const K = y && C[y - i]; return K && K.some(Boolean) ? K : null; }); }
function ttNeed(sc) {
  const D = schDpL(sc), sg = [ttEp(sc), sc.sz, sc.cs, sc.fd, D.map(d => d.id).join(), sc.tt ? JSON.stringify(sc.tt) : '', sc.ds ? JSON.stringify(sc.ds) : '', sc.ck ? JSON.stringify(sc.ck) : '', sc.op || '', sc.oc ? JSON.stringify(sc.oc) : ''].join('|'), c = TT_ND.get(sc); if (c && c[0] === sg) return c[1];
  const N = {}, add = (k, h) => { N[k] = (N[k] || 0) + h; };
  const G = ttCkG(sc); // v428: 학년마다 실제 반 수
  for (const d of D) { const n0 = schNcD(sc, d), L = ttSb(d); for (let g = 1; g <= 3; g++) { const nc = G[g - 1] ? G[g - 1].filter(x => x === d.id).length : n0; ttH(sc, d, g).forEach((h, i) => { if (!h || !nc && sc.od) return; /* v436: 반이 없는 학년 */ if (L[i][1] === 'major') for (const k of d.k) add(k, h); else add(L[i][1], h * nc); }); } }
  TT_ND.set(sc, [sg, N]); return N;
}
// 시간표가 돌아가는 선생님 수: 한 사람에 스물한 시간. 특색 과목은 한 명 더 (school.js schTN)
function ttTN(sc, k) { if (sc.od && !ttNeed(sc)[k]) return 0; /* v436 */ return Math.max(1, Math.ceil((ttNeed(sc)[k] || 0) / TT.n)) + (k !== 'study' && sc.ft.includes(k) ? 1 : 0); }

// ── 교육 방침을 고른다 (3월 — 교장이 정해진 뒤, 선생님을 뽑기 전) ──
//   새 교장이 오면 다시 고른다. 학교와 교장의 번호로 정해진다 (난수의 차례를 밀지 않게)
function ttEpPick(s, sc) {
  const r = sc.pr && tcR(s, sc.pr[0]), M = TT_TY[sc.ty], gd = sc.pr && sc.mo ? (schGo(s, sc) || {}).d : '', W = (TT_TD[r ? wcoTdOf(s, r) : ''] || [1, 1, 1, 1]).map((v, i) => v * (M ? M[i] : 1) * (i === 3 && gd === 'ind' ? 2 : 1)); /* v435: 이사장이 업계 진출을 맡겼으면 */ let v = (hashN(`${s.w.id}:ep:${sc.id}:${sc.pr ? sc.pr[0] : ''}`) % 10007) / 10007 * W.reduce((a, b) => a + b, 0);
  const K = Object.keys(TT_EP); for (let i = 0; i < 4; i++) if ((v -= W[i]) < 0) return K[i]; return 'b';
}
//   방침이 바뀌면 학과장이 올렸던 시간표는 없어진다 (새 방침에 맞춰 다시 올린다). 그대로면 이어 간다 — 그 시간표에 필요한 선생님을 3월에 뽑게
function ttTnGo(sc) {
  if (!sc.tn && !sc.en) return false; if (sc.en) { if (sc.en !== ttEp(sc)) delete sc.tt; sc.ep = [sc.en, sc.ep ? sc.ep[1] : '']; delete sc.en; if (!sc.tn) return true; } // v427: 방침이 먼저
  const T = sc.tt = sc.tt || {}; for (const d in sc.tn) if (sc.tn[d]) T[d] = sc.tn[d]; else delete T[d]; if (!Object.keys(T).length) delete sc.tt; delete sc.tn; return true; // 예약한 안 (0이면 교육 방침대로 되돌린다)
}
function ttYear(s) {
  for (const sc of Object.values(s.w.S)) {
    ttTnGo(sc);
    const p = sc.pr ? sc.pr[0] : ''; if (sc.ep && (sc.ep[1] === p || !p)) continue; // v427: 교장 자리가 빈 동안 (플레이어의 답을 기다린다)은 그대로
    if (sc.tt) for (const d in sc.tt) if (sc.tt[d][3] === 'pr') delete sc.tt[d]; if (p === s.me) { sc.ep = [ttEp(sc), p]; continue; }
    const e = ttEpPick(s, sc), r = sc.pr && tcR(s, sc.pr[0]), o = TT_PO[r ? wcoTdOf(s, r) : '']; if (sc.ep && sc.ep[0] !== e) delete sc.tt; sc.ep = [e, p]; if (o) sc.po = o.slice(); else delete sc.po;
  }
}
// 모자란 선생님 자리를 처음 세계처럼 채운다 (새 세계는 교장이 정해진 뒤 · 하던 저장은 불러올 때 한 번)
function ttFill(s) { const y = schYr(s); for (const sc of Object.values(s.w.S)) for (const k of schTKs(sc)) { const n = schTN(sc, k), A = sc.T[k] = sc.T[k] || []; while (A.length < n) A.push(schTHire(s, sc, k, y, null, true).id); } SCH_LM.delete(s.w); }
// 학과장이 바뀌면 전 학과장의 시간표는 없어진다. 세계의 새 학과장은 셋에 하나쯤 대회 준비를, 넷에 하나쯤 가장 큰 전공 과목을 늘린다 (같은 선생님이 가르치는 과목끼리만 옮겨 업무량은 그대로)
//   v509: 플레이어가 정하는 학교는 지운 시간표를 창에 답할 때까지 둔다 (sc.to — 지난해 학과장을 다시 앉히면 되살린다)
function ttHeads(s) {
  for (const sc of Object.values(s.w.S)) {
    delete sc.to; const keep = schPrMine(s, sc) || schOwMe(s, sc) || !!s.w.tca && s.w.tca.pr === sc.id;
    const my = !!sc.pr && sc.pr[0] === s.me && !(sc.dlg && sc.dlg[0] && tcLive(s, sc, sc.vp)); delete sc.tw; // v427: 플레이어 교장이 교감에게 맡기지 않았으면 안은 쌓아 두고 (수업 탭)
    for (const d in sc.tt || {}) if (sc.tt[d][3] !== 'pr' && (!sc.dh || !sc.dh[d] || sc.tt[d][3] !== sc.dh[d][0])) { if (keep) (sc.to = sc.to || {})[d] = sc.tt[d]; delete sc.tt[d]; }
    for (const d in sc.dh || {}) { const id = sc.dh[d][0]; if (id === s.me || sc.tt && sc.tt[d]) continue; const H = ttWish(sc, SCH_D[d].d, hashN(`${s.w.id}:dh:${sc.id}:${d}:${id}`) % 100); if (H) { if (my) (sc.tw = sc.tw || {})[d] = H; else (sc.tt = sc.tt || {})[d] = H.concat(id); } }
    if (sc.tt && !Object.keys(sc.tt).length) delete sc.tt;
  }
  SCH_LM.delete(s.w);
}
// 3월의 창 (tc_pr_rec · so_up)에서 학과장이 바뀐 학과 (D0 창 앞의 학과장들): 임시로 앉았던 사람의 시간표를 거두고 새 학과장의 것으로
function ttHeadsSc(s, sc, D0) {
  const my = !!sc.pr && sc.pr[0] === s.me && !(sc.dlg && sc.dlg[0] && tcLive(s, sc, sc.vp));
  for (const d in D0) {
    const id = sc.dh && sc.dh[d] ? sc.dh[d][0] : null; if (id === D0[d]) continue; if (sc.tw) delete sc.tw[d]; if (sc.tt && sc.tt[d] && sc.tt[d][3] !== 'pr') delete sc.tt[d]; if (!id || id === s.me || sc.tt && sc.tt[d]) continue;
    const o = sc.to && sc.to[d], H = o && o[3] === id ? null : ttWish(sc, SCH_D[d].d, hashN(`${s.w.id}:dh:${sc.id}:${d}:${id}`) % 100); if (o && o[3] === id) (sc.tt = sc.tt || {})[d] = o; else if (H) { if (my) (sc.tw = sc.tw || {})[d] = H; else (sc.tt = sc.tt || {})[d] = H.concat(id); }
  }
  delete sc.to; if (sc.tt && !Object.keys(sc.tt).length) delete sc.tt; if (sc.tw && !Object.keys(sc.tw).length) delete sc.tw; SCH_LM.delete(s.w);
}
function ttWish(sc, d, v) {
  if (v < 42) return null; const L = ttSb(d), z = L.length - 1, ct = v < 75;
  return [1, 2, 3].map(g => {
    const H = ttBase(d, ttEp(sc), g).slice(), k = ct ? TT_PK[d.id][0] : null, C = H.map((h, i) => i).filter(i => i >= TT_NA && i < z), B = C.filter(i => ct ? L[i][1] === k : true).sort((a, b) => H[b] - H[a] || a - b), b = B[0]; if (b == null) return H;
    if (ct) { if (g > 1) for (let n = 0; n < 2 && H[z] < 3 && H[b] > 1; n++) { H[b]--; H[z]++; } }
    else { const a = C.filter(i => i !== b && L[i][1] === L[b][1] && H[i] > 1).sort((p, q) => H[p] - H[q] || q - p)[0]; if (a != null) { H[a]--; H[b]++; } }
    return H;
  });
}

// 반마다 학과 { 학교: { 입학한 해: [반마다 학과] } } — 지금 다니는 학생의 기록에서 (teacher.js tcHomes · 하던 저장)
function ttCk(s) {
  const y = schYr(s), N = {};
  schEach(s, r => { const h = r.hs, g = y - h[2] + 1; if (g < 1 || g > 3 || r.st === 2 || !h[4]) return; const o = N[h[0]] = N[h[0]] || {}; (o[h[2]] = o[h[2]] || [])[h[4] - 1] = h[1]; });
  for (const id in N) { for (const e in N[id]) N[id][e] = Array.from(N[id][e], x => x || 0); if (s.w.S[id]) s.w.S[id].ck = N[id]; } SCH_LM.delete(s.w); return N;
}

// ── 한 주를 놓는다 ──
// 반 [{ g 학년, e 입학한 해, c 반, d 학과, i }] — 실제 반 (sc.ck), 아직 없으면 정원대로
function ttCls(s, sc) {
  const y = schYr(s), O = [];
  for (let g = 1; g <= 3; g++) {
    const e = y - g + 1, K = sc.ck && sc.ck[e]; if (sc.op && e < sc.op) continue; let L = K && K.some(Boolean) ? K : null;
    if (!L) { L = []; for (const d of schDpL(sc)) for (let n = schNcD(sc, d); n > 0; n--) L.push(d.id); }
    L.forEach((id, j) => { if (id && SCH_D[id]) O.push({ g, e, c: j + 1, d: SCH_D[id].d, i: O.length }); });
  }
  return O;
}
// 업무 과중: 한도를 넘은 만큼 그 선생님의 수업 효과가 떨어진다
function ttOv(v) { return v <= TT.cap ? 1 : Math.max(TT.ov[2], 1 - TT.ov[0] - TT.ov[1] * (v - TT.cap - 1)); }
// 학업 선생님의 교과 → 먼저 맡는 보통 과목
const TT_SG = { 국어: 'kor', 수학: 'mth', 사회: 'soc', 과학: 'sci' };
// 결과 { C 반, L 수업 [{ C, T 선생님들, x 과목, h, k }], J 놓은 덩이, cg 반마다 서른다섯 칸, ld { 선생님: [수업, 담임 · 보직] }, ms 못 넣은 수업 [{ c 반, x, n }], fb 일반 교실로 간 시간, q { '입학한 해.반': { 특기: 배율 } } }
const TT_R = new WeakMap();
function ttSig(s, sc) {
  const y = schYr(s), E = [y, y - 1, y - 2];
  return JSON.stringify([y, ttEp(sc), sc.tt, sc.T, sc.gt, E.map(e => (sc.hr || {})[e]), E.map(e => (sc.ck || {})[e]), Object.values(sc.dh || {}).map(e => e[0]), sc.rm, sc.po, schHlOn(s, sc) ? sc.hl : 0, sc.od, sc.fd, sc.sz, sc.ds, sc.cs, sc.rs ? [sc.rs.t, schPgPt(sc)] : 0, Object.keys(sc.T).map(k => sc.T[k].map(i => i && tcLive(s, sc, i) ? 1 : 0).join(''))]);
}
function ttR(s, sc) {
  let c = SCH_LM.get(s.w); if (!c) SCH_LM.set(s.w, c = { y: schYr(s), cy: calY(s), M: {} }); // school.js schLm과 같은 때에 지워진다 (선생님 · 교실이 바뀔 때, 해가 바뀔 때)
  const Q = c.T = c.T || {}; if (Q[sc.id] && c.ty === schYr(s)) return Q[sc.id]; if (c.ty !== schYr(s)) { c.T = {}; c.ty = schYr(s); }
  const sg = ttSig(s, sc), o = TT_R.get(sc); if (o && o[0] === sg) return (c.T[sc.id] = o[1]);
  const r = ttRun(s, sc); TT_R.set(sc, [sg, r]); return (c.T[sc.id] = r);
}
// hf: 그 학과 · 학년의 시간을 바꿔 본다 (d, g) → 시간 배열 (학과장의 안을 미리 볼 때)
function ttRun(s, sc, hf) {
  const y = schYr(s), S = TT.d * TT.p, C = ttCls(s, sc), HR = (d, g) => hf && hf(d, g) || ttH(sc, d, g), L = [], ld = {}, TL = {}, RN = {}, duty = {}, RT = new Set(schRsT(s, sc)), PT = schPgPt(sc); // v431: 연구 담당 · 프로그램 담당 (schrs.js)
  // 선생님마다 담임 · 학과장 몫
  for (let e = y - 2; e <= y; e++) for (const i of (sc.hr || {})[e] || []) if (i) duty[i] = (duty[i] || 0) + TT.hr;
  for (const d in sc.dh || {}) { const i = sc.dh[d][0]; duty[i] = (duty[i] || 0) + TT.dh; }
  for (const i of RT) duty[i] = (duty[i] || 0) + RS.h; for (const k in PT) duty[PT[k]] = (duty[PT[k]] || 0) + RS_PG[k].h;
  for (const k in sc.T) TL[k] = sc.T[k].filter(i => i && tcLive(s, sc, i));
  if (sc.gt && tcLive(s, sc, sc.gt[0])) (TL[sc.gt[1]] = TL[sc.gt[1]] || []).push(sc.gt[0]);
  for (const k in TL) for (const i of TL[k]) ld[i] = [0, duty[i] || 0];
  for (const e of sc.rm) RN[e[0]] = (RN[e[0]] || 0) + 1; if (!RN.ah && schHlOn(s, sc)) RN.ah = 1;
  const room = i => Math.min(RT.has(i) ? RS.mx : TT.mx, TT.cap - ld[i][1]) - ld[i][0], nr = A => { const B = RT.size ? A.filter(i => !RT.has(i)) : A; return B.length ? B : A; }, low = A => A.reduce((a, b) => room(b) > room(a) ? b : a), own = (c, k) => { const i = tcOf(sc, k, [sc.id, c.d.id, c.e, 0, c.c]); return i && ld[i] && TL[k] && TL[k].includes(i) ? i : null; }, add = o => { for (const i of o.T) ld[i][0] += o.h; L.push(o); };
  // ① 전공 실기: 그 학년 그 학과의 반이 모두 함께 — 전공마다 선생님이 자기 전공 학생을 (강의도 맡는 전공은 한 명, 아니면 그 반들을 맡은 사람 모두)
  for (let g = 1; g <= 3; g++) for (const d of schDpL(sc)) {
    const G = C.filter(c => c.g === g && c.d === d), H = HR(d, g); if (!G.length) continue;
    ttSb(d).forEach((x, xi) => {
      if (x[1] !== 'major' || !H[xi]) return; const T = [], K = {};
      for (const k of d.k) { const A = nr(TL[k] || []); if (!A.length) { K[k] = null; continue; } const M = K[k] = {}, one = ttSb(d).some(z => z[1] === k) ? A[G[0].e % A.length] : null; for (const c of G) { const w = own(c, k), i = M[c.i] = one || w && A.includes(w) && w || A[0]; if (!T.includes(i)) T.push(i); } } // K { 전공: { 반: 선생님 } }
      if (T.length) add({ C: G, T, x, xi, h: H[xi], bk: 1, K }); else for (const c of G) L.push({ C: [c], T: [], x, xi, h: H[xi], no: 1 });
    });
  }
  // ② 나머지 과목: 그 반을 맡은 선생님 (teacher.js tcOf)이 먼저, 몫이 넘치면 가장 여유 있는 사람이. 학업은 교과에 맞는 선생님이 먼저
  const U1 = []; for (const c of C) HR(c.d, c.g).forEach((h, xi) => { const x = ttSb(c.d)[xi]; if (h && x[1] !== 'major') U1.push({ C: [c], x, xi, h, k: x[1] }); });
  U1.sort((a, b) => b.h - a.h || a.C[0].i - b.C[0].i || a.xi - b.xi);
  //   맡은 반이라도 그 과목 선생님들의 고른 몫보다 두 시간 넘게는 몰지 않는다
  const TG = {}; for (const k in TL) TG[k] = TL[k].length ? Math.ceil((TL[k].reduce((a, i) => a + ld[i][0], 0) + U1.reduce((a, o) => a + (o.k === k ? o.h : 0), 0)) / TL[k].length) + 2 : 0;
  for (const o of U1) {
    let A = TL[o.k] || []; if (!A.length) { o.no = 1; o.T = []; L.push(o); continue; }
    const w = own(o.C[0], o.k); let t = w && room(w) >= o.h && ld[w][0] + o.h <= TG[o.k] ? w : null;
    if (o.k === 'study' && o.xi < TT_NA) { const sg = TT_SG[o.x[0]], B = sg ? A.filter(i => tcSg(tcR(s, i)) === sg) : [], F = B.filter(i => room(i) >= o.h); if (!sg || !t || tcSg(tcR(s, t)) !== sg) t = F.length ? low(F) : null; }
    o.T = [t || low(A)]; add(o);
  }
  // ③ 덩이로 나눠 (실습실 과목은 두 시간씩) 어려운 것부터 놓는다. 막히면 자리를 바꾼다
  const J = []; for (const o of L) if (!o.no) for (let h = o.h; h > 0;) { const n = o.x[3] !== 'cr' && h >= 2 ? 2 : 1; J.push({ o, n, id: J.length, w: Math.max(...o.T.map(i => ld[i][0])) }); h -= n; }
  J.sort((a, b) => (b.o.bk || 0) - (a.o.bk || 0) || b.n - a.n || b.w - a.w || a.id - b.id);
  const cg = C.map(() => new Array(S).fill(null)), tg = {}, rg = {}; for (const i in ld) tg[i] = new Array(S).fill(null); for (const k of SCH_RMO) rg[k] = new Uint8Array(S);
  const fit = (t, n) => t + n <= S && (n === 1 || t % TT.p !== 3 && t % TT.p !== TT.p - 1); // 두 시간은 점심 (4 · 5교시 사이)과 하루를 넘지 않는다
  const each = (j, t, f) => { for (let q = t; q < t + j.n; q++) f(q); };
  const free = (j, t) => { for (let q = t; q < t + j.n; q++) { for (const c of j.o.C) if (cg[c.i][q]) return false; for (const i of j.o.T) if (tg[i][q]) return false; } return true; };
  const hall = (j, t) => { const k = j.o.x[3]; if (k === 'cr') return true; for (let q = t; q < t + j.n; q++) if (rg[k][q] + j.o.C.length > (RN[k] || 0)) return false; return true; };
  const put = (j, t, fb) => { j.t = t; j.fb = fb; each(j, t, q => { for (const c of j.o.C) cg[c.i][q] = j; for (const i of j.o.T) tg[i][q] = j; if (!fb && j.o.x[3] !== 'cr') rg[j.o.x[3]][q] += j.o.C.length; }); };
  const out = j => { each(j, j.t, q => { for (const c of j.o.C) cg[c.i][q] = null; for (const i of j.o.T) tg[i][q] = null; if (!j.fb && j.o.x[3] !== 'cr') rg[j.o.x[3]][q] -= j.o.C.length; }); j.t = null; };
  const best = (j, hr) => {
    let b = -1, bv = -1e9;
    for (let t = 0; t < S; t++) {
      if (!fit(t, j.n) || !free(j, t)) continue; const rm = hall(j, t); if (hr && !rm) continue;
      let v = (rm ? 0 : -200) + (t * 13 + j.id * 7) % 11 / 11; const z = t - t % TT.p, R = cg[j.o.C[0].i]; each(j, t, q => { if (TT_LATE.includes(q)) v -= 30; });
      for (let q = z; q < z + TT.p; q++) { if (R[q] && R[q].o === j.o) v -= 40; for (const i of j.o.T) if (tg[i][q]) v -= 1; }
      if (v > bv) { bv = v; b = t; }
    }
    return b;
  };
  const move = (j, dep, hr) => {
    for (let a = 0; a < S; a++) {
      const t = (a * 11 + j.id * 5) % S; if (!fit(t, j.n)) continue; const X = []; each(j, t, q => { for (const z of j.o.C.map(c => cg[c.i][q]).concat(j.o.T.map(i => tg[i][q]))) if (z && !X.includes(z)) X.push(z); });
      if (!X.length || X.length > 2 || X.some(z => z.o.bk)) continue;
      const was = X.map(z => [z, z.t, z.fb]), back = () => { for (const [z, u, f] of was) put(z, u, f); }; X.forEach(out);
      if (hr && !hall(j, t)) { back(); continue; }
      put(j, t, !hall(j, t)); const done = []; let ok = true;
      for (const z of X) { const b = best(z, hr); if (b >= 0) { put(z, b, !hall(z, b)); done.push(z); } else { ok = false; break; } }
      if (ok) return true; done.forEach(out); out(j); back();
    }
    return false;
  };
  const Q = J.slice(), ms = L.filter(o => o.no).flatMap(o => o.C.map(c => ({ c, x: o.x, n: o.h })));
  while (Q.length) {
    const j = Q.shift(); let b = best(j, true); if (b >= 0) { put(j, b, false); continue; } if (move(j, 1, true)) continue;
    if (j.n > 1) { const X = [1, 2].map(z => ({ o: j.o, n: 1, id: j.id * 2 + 9000 + z })); J.push(...X); Q.unshift(...X); continue; }
    b = best(j, false); if (b >= 0) { put(j, b, !hall(j, b)); continue; } if (move(j, 1, false)) continue;
    for (const c of j.o.C) { const m = ms.find(e => e.c === c && e.x === j.o.x); if (m) m.n += j.n; else ms.push({ c, x: j.o.x, n: j.n }); }
  }
  //   빈칸은 하루의 끝으로: 그날 뒤에 수업이 있는 빈칸에 늦은 교시의 한 시간짜리 수업을 옮긴다
  for (const c of C) for (let t = 0; t < S; t++) {
    const p = t % TT.p, z = t - p; if (cg[c.i][t] || p === TT.p - 1 || !cg[c.i].slice(t + 1, z + TT.p).some(Boolean)) continue; let m = null;
    for (let q = TT.p - 1; q > 3 && !m; q--) for (let d = 0; d < TT.d; d++) { const u = d * TT.p + q, j = cg[c.i][u]; if (!j || j.n > 1 || j.o.bk || q <= p || q + 1 < TT.p && cg[c.i][u + 1]) continue; const f = j.fb; out(j); if (free(j, t) && (hall(j, t) || f)) { put(j, t, !hall(j, t)); m = j; break; } put(j, u, f); }
  }
  //   못 넣은 시간은 선생님의 수업에서도 뺀다 (ph 실제로 들어간 시간)
  for (const o of L) o.ph = 0; for (const j of J) if (j.t != null) j.o.ph += j.n; for (const o of L) for (const i of o.T) ld[i][0] -= o.h - o.ph;
  // ④ 교실: 좋은 교실은 교장이 정한 학년부터
  const RO = {}; sc.rm.forEach((e, i) => { (RO[e[0]] = RO[e[0]] || []).push([e[1], RO[e[0]] ? RO[e[0]].length + 1 : 1, i]); }); for (const k in RO) RO[k].sort((a, b) => b[0] - a[0] || a[1] - b[1]); if (!RO.ah && RN.ah) RO.ah = [[SCH_HL[vnK(sc.hl)][1], 0]];
  const rv = C.map(() => new Array(S).fill(null)), F = SCH_LS.f, PO = sc.po || [3, 2, 1], CO = C.slice().sort((a, b) => PO.indexOf(a.g) - PO.indexOf(b.g) || a.c - b.c), CR = {}; let fb = 0; CO.forEach((c, n) => { CR[c.i] = RO.cr && RO.cr[n] ? RO.cr[n][0] : 1; }); // v427: 일반 교실은 반마다 하나
  for (let q = 0; q < S; q++) { const M = {}; for (const c of CO) { const j = cg[c.i][q]; if (!j) continue; const k = j.o.x[3]; if (k === 'cr') { rv[c.i][q] = ['cr', 0, CR[c.i]]; continue; } if (j.fb) { rv[c.i][q] = ['cr', 0, 1, 1]; fb++; continue; } const e = RO[k][M[k] = (M[k] == null ? -1 : M[k]) + 1]; rv[c.i][q] = [k, e[1], e[0]]; } }
  // ⑤ 특기마다 수업 양: 실제로 들어간 시간 × 몫 × 교실 × 업무 과중 ÷ 기본 편성
  const lv = k => schRmLvS(s, sc, k), ov = {}; for (const i in ld) ov[i] = ttOv(ld[i][0] + ld[i][1]); const q = {};
  for (const c of C) {
    const A = {}, P = {}; cg[c.i].forEach((j, t) => { if (!j) return; const x = j.o.x, r = rv[c.i][t], f = (r[3] ? TT.fb : 1) * F[r[2]] / F[lv(x[3])], T = j.o.K ? null : ov[j.o.T[0]]; for (const k in x[2]) if (k === 'major') for (const z of c.d.k) P[z] = (P[z] || 0) + x[2].major * f * (j.o.K ? j.o.K[z] ? ov[j.o.K[z][c.i]] : 0 : T); else A[k] = (A[k] || 0) + x[2][k] * f * T; });
    const o = q[c.e + '.' + c.c] = {}; for (const k of ttKs(c.d).concat('study')) { const w = ttW0(c.d, k); if (w) o[k] = ((A[k] || 0) + (P[k] || 0)) / w; if (w && c.d.k.includes(k)) { const l = ttW0(c.d, k, true); o['_' + k] = l ? (A[k] || 0) / l : 0; } }
  }
  return { C, L, J, cg, rv, ld, ov, ms, fb, q };
}

// ── 누가 누구를 가르치나 (teacher.js · tcadm.js · stuev.js — 평가 · 대회 상 · 제자 · 내 학생) ──
//   시간표에서 그 반에 들어가는 선생님 { 특기: { m 그 전공의 실기 선생님, l [강의하는 선생님들 — 시간이 많은 사람부터] } }
//   R: 그 시간표로 (없으면 지금 것 — ttMoved)
function ttTb(s, sc, h, R) {
  if (!h[4]) return null; const r = R || ttR(s, sc);
  if (!r.tb) { r.tb = {}; for (const o of r.L) if (o.ph) for (const c of o.C) { const B = r.tb[c.e + '.' + c.c] = r.tb[c.e + '.' + c.c] || {}, at = k => B[k] = B[k] || { m: null, N: {} }; if (o.K) for (const k in o.K) { if (o.K[k]) at(k).m = o.K[k][c.i]; } else for (const i of o.T) { const N = at(o.x[1]).N; N[i] = (N[i] || 0) + o.ph; } } for (const c in r.tb) for (const k in r.tb[c]) { const e = r.tb[c][k]; e.l = Object.keys(e.N).sort((a, b) => e.N[b] - e.N[a] || (a < b ? -1 : 1)); } }
  return r.tb[h[2] + '.' + h[4]] || null;
}
// 그 학생에게 특기 k를 가르치는 선생님들 (전공 실기는 수업으로만 배운 특기가 아닐 때 — 부전공도). 첫째가 가장 가까운 선생님
function ttTeOf(s, sc, r, k, R) { if (!TT.on) { const i = tcOf(sc, k, r.hs); return i ? [i] : []; } const B = ttTb(s, sc, r.hs, R), e = B && B[k]; if (!e || !schSkV(r, k)) return []; const v = r.sk && r.sk[k], m = e.m && !(v && v[2]) ? [e.m] : []; return m.concat(e.l.filter(i => i !== m[0])); }
// 그 반의 과목 선생님 모두
function ttTeAll(s, sc, h) { const B = TT.on ? ttTb(s, sc, h) : null; return B ? [...new Set(Object.values(B).flatMap(e => (e.m ? [e.m] : []).concat(e.l)))] : []; }

// 학년 도중에 시간표가 달라져 맡은 학생이 바뀐 선생님: 3월에 적어 둔 특기 (te [5] · [6])를 새 학생들의 것으로 옮긴다 — 그동안 가르쳐서 는 만큼은 그대로 (평가가 다른 학생들의 평균끼리 견주지 않게)
//   달마다 맨 앞 (school.js schMonth — 선생님이 세상을 떠났거나 담임 · 학과장이 바뀐 것도) · 9월 · 학기 초의 안 (ttSet) · 선생님이 새로 왔을 때 (teacher.js tcRebase)
const TT_OB = new WeakMap(); // 학교 → [학년도, 그때의 시간표]
function ttMark(s) { if (TT.on && schOn(s)) for (const sc of Object.values(s.w.S)) TT_OB.set(sc, [schYr(s), ttR(s, sc)]); }
function ttMoved(s) {
  SCH_LM.delete(s.w); if (!TT.on || !schOn(s) || !s.w.tcv || s.w.tch !== schYr(s)) return; const y = schYr(s), X = {}, A = {};
  for (const sc of Object.values(s.w.S)) { const b = TT_OB.get(sc), r = ttR(s, sc); if (b && b[0] === y && b[1] !== r) X[sc.id] = [b[1], r]; TT_OB.set(sc, [y, r]); }
  if (!Object.keys(X).length) return;
  schEach(s, r => { const h = r.hs, x = X[h[0]], g = y - h[2] + 1, D = SCH_D[h[1]]; if (!x || g < 1 || g > 3 || r.st === 2 || !D || !h[4]) return; for (const k of tcTkL(D.d)) { const v = schSkV(r, k); if (v) for (const z of [0, 1]) for (const t of ttTeOf(s, s.w.S[h[0]], r, k, x[z])) { const a = A[t] = A[t] || [0, 0, 0, 0, h[0]]; a[z * 2] += v; a[z * 2 + 1]++; } } });
  for (const i in A) {
    const a = A[i], r = tcLive(s, s.w.S[a[4]], i); if (!r || !a[3] || a[1] === a[3] && Math.abs(a[0] - a[2]) < 1e-6) continue;
    const e = tcTe(r), up = e[6] && a[1] ? a[0] / a[1] - e[5] / 10 / e[6] : 0; e[6] = a[3]; e[5] = Math.round((a[2] / a[3] - up) * 10 * a[3]);
  }
  const m = tcOn(s) && !s.army ? tcMySc(s) : null; if (m && X[m.id]) { const t = s.tracks.teacher, b = t.b || {}; tcMeB(s); for (const id in t.b) if (b[id] != null) t.b[id] = b[id]; }
}

// ── 수업 양 (school.js · npc.js가 읽는다) ──
// 앞 학기를 적어 둔다 (2월 · 8월 끝)
function ttSnap(s) { if (!schOn(s) || !TT.on || !s.w.tcv) return; for (const sc of Object.values(s.w.S)) { const o = {}, q = ttR(s, sc).q; for (const c in q) { const e = {}; for (const k in q[c]) { const v = Math.round(q[c][k] * 100); if (v !== 100) e[k] = v; } o[c] = e; } sc.tq = [calY(s) * 2 + (calM(s) >= 6 ? 1 : 0), o]; } }
let TT_HF = false; // 반년 자라기 (npc.js tpKidsH)를 하는 동안: 앞 학기와 이번 학기를 반씩
// 그 학생 (h 학교 기록)의 특기 k 수업이 기본 편성의 몇 배인가. lec: 전공이 아닌 특기로 배울 때
function ttQ(s, sc, h, k, lec) {
  if (!TT.on || !h[4]) return 1; const c = h[2] + '.' + h[4], z = lec && SCH_D[h[1]].d.k.includes(k) ? '_' + k : k, a = ttR(s, sc).q[c], v = a && a[z] != null ? a[z] : 1;
  if (!TT_HF || !sc.tq || calM(s) < 6 && h[2] >= schYr(s)) return v; // 5월의 1학년은 이번 학기뿐이다
  const b = sc.tq[1][c]; return b ? (v + (b[z] != null ? b[z] / 100 : 1)) / 2 : v;
}
// 대회 준비 시간의 점수 덤: 대회 (그 학생의 학년) · 교내 공연 (kind 2 졸업 공연이면 3학년, 아니면 학년 평균)
function ttCtH(sc, did, g) { const H = ttH(sc, SCH_D[did].d, g); return H[H.length - 1]; }
//   v431: 대회반 · 정기 공연을 켠 학교는 더
function ttCt(s, sc, h) { const g = schYr(s) - h[2] + 1; return TT.on && g >= 1 && g <= 3 && SCH_D[h[1]] ? ttCtH(sc, h[1], g) * TT.ct + (schPgOn(sc, 'ct') ? RS.ct : 0) : 0; }
function ttCtD(sc, did, kind) { return !TT.on ? 0 : (kind === 2 ? ttCtH(sc, did, 3) : (ttCtH(sc, did, 1) + ttCtH(sc, did, 2) + ttCtH(sc, did, 3)) / 3) * TT.ct + (schPgOn(sc, 'sh') ? RS.sh : 0); }
// 그 학과에서 배우는 특기 k의 [배율, 상한] (school.js schLm). 학과 특기가 아닌데 그 학교에 그 특기 선생님이 없으면 (무용과 매체의 편집 등 — 다른 과목 선생님이 가르친다) 배율 1 · 가장 낮은 상한
//   v428: e 입학한 해 — 그 학년의 반 크기 (schpl.js schMcE)
//   v431: 과정 단계의 한계와 프로그램 · 새 수업 자료의 배율 (schrs.js). me 플레이어 학생 (방학 집중 캠프를 1월 · 8월에)
function ttLm(s, sc, d, k, e, me) { const o = schLm(s, sc, k); if (!(o[1] || d.k.includes(k))) return [1, SCH_LS.xr[0]]; const w = (e != null && o[1] ? schMcE(s, sc, e) : 1) * schRsM(s, sc, d, e, me) * schStuM(sc) /* v432: 학생 만족도 */, c = schRsCap(sc, d, k); return w === 1 && o[1] <= c ? o : [o[0] * w, Math.min(o[1], c)]; }
// 스스로 연습하는 특기가 학교 수업을 받는 몫: 학과 특기 1 · 과목에 들어 있는 다른 특기는 그 시간만큼 · 없으면 0
function ttOwnW(d, k) { return d.k.includes(k) ? 1 : ttKs(d).includes(k) ? ttShare(d, k) : 0; }
// 수업으로 새로 배우지 않는 특기: 가수 · 버츄얼 · 배우 지망생의 연습 목록에 드는 것 (밴드의 작곡은 있기만 해도 곡을 쓰는 밴드가 된다 — npc.js tpBandK)
function ttNo(r) { return r.k === 'band' ? ['vocal', 'compose', r.pt] : TP.sk[r.k] || []; }
// 수업으로만 배운 특기 (기록의 셋째 칸이 1)는 스스로 연습하지 않는다 (npc.js tpMonth · tpGrowY). 아직 낮으면 그 특기를 하는 사람으로도 보지 않는다 (채널 · 버츄얼 · 인디 밴드 후보)
function skOwn(r, k) { const v = r.sk && r.sk[k]; return !!v && !(v[2] && v[0] < 15); }
// 학교에서 배우는 학업의 양 (npc.js tpStudyY · game.js — 일반고와 학교에 다니지 않는 나이는 1)
function ttStQ(s, h) { if (!TT.on || !h || !schOn(s)) return 1; const g = schYr(s) - h[2] + 1, sc = s.w.S[h[0]]; return g >= 1 && g <= 3 && sc && SCH_D[h[1]] ? ttQ(s, sc, h, 'study') : 1; }
// 선생님의 한 주 { h 수업, v 업무 (수업 + 담임 + 보직), o 효과 }
function ttLd(s, sc, id) { const e = ttR(s, sc).ld[id]; return e ? { h: e[0], v: e[0] + e[1], o: ttOv(e[0] + e[1]) } : { h: 0, v: 0, o: 1 }; }

// ── 학과장의 시간표 안 ──
// 교장이 본다: 선생님이 모자라 업무 과중이 되거나 넣지 못하는 과목은 기본 쪽으로 한 시간씩 되돌린다 → { H 확정한 시간, cut 고친 과목 이름 }
function ttReview(s, sc, d, H) {
  const B = [1, 2, 3].map(g => ttBase(d, ttEp(sc), g)), O = H.map(a => a.slice()), cut = new Set(), L = ttSb(d), bad0 = ttBad(s, sc, d, B);
  for (let n = 0; n < 24; n++) {
    const bad = ttBad(s, sc, d, O); if (bad.n <= bad0.n) break; let mv = null, mx = 0;
    for (let g = 0; g < 3; g++) { const up = O[g].map((h, i) => i).filter(i => O[g][i] > B[g][i] && bad.K.has(L[i][1])).sort((a, b) => O[g][b] - B[g][b] - (O[g][a] - B[g][a]) || b - a)[0], dn = O[g].map((h, i) => i).filter(i => O[g][i] < B[g][i]).sort((a, b) => B[g][b] - O[g][b] - (B[g][a] - O[g][a]) || a - b)[0]; if (up != null && dn != null && O[g][up] - B[g][up] > mx) { mx = O[g][up] - B[g][up]; mv = [g, up, dn]; } }
    if (!mv) break; O[mv[0]][mv[1]]--; O[mv[0]][mv[2]]++; cut.add(L[mv[1]][0]);
  }
  return { H: O, cut: [...cut] };
}
// 그 시간대로 놓았을 때 넘치는 만큼 { n 넘친 업무 + 못 넣은 시간, K 넘친 선생님의 특기 }
function ttBad(s, sc, d, H) { const r = ttRun(s, sc, (x, g) => x === d ? H[g - 1] : null), K = new Set(); let n = 0; for (const i in r.ld) { const v = r.ld[i][0] + r.ld[i][1] - TT.cap; if (v > 0) { n += v; const t = tcR(s, i); if (t) { K.add(t.sck); if (d.k.includes(t.sck)) K.add('major'); } } } for (const m of r.ms) { n += m.n; K.add(m.x[1]); } return { n, K }; }
// 확정한다. nx: 다음 학기부터 · by 'pr'이면 교장이 짠 것 (v427)
function ttSet(s, sc, d, H, nx, by) { const k = nx ? 'tn' : 'tt', same = H.slice(0, 3).every((a, g) => a.every((h, i) => h === ttBase(d, nx && sc.en || ttEp(sc), g + 1)[i])); if (same) { if (nx && sc.tt && sc.tt[d.id]) (sc.tn = sc.tn || {})[d.id] = 0; else if (sc[k]) delete sc[k][d.id]; } else (sc[k] = sc[k] || {})[d.id] = H.slice(0, 3).map(a => a.slice()).concat(by || (sc.dh && sc.dh[d.id] ? sc.dh[d.id][0] : null)); if (sc.tw) { delete sc.tw[d.id]; if (!Object.keys(sc.tw).length) delete sc.tw; } if (!nx) ttMoved(s); }
// 9월의 맨 앞 (game.js tick — 그달 수업보다 먼저): 2학기에 쓸 안을 넣는다
function ttSem2(s) { if (!schOn(s) || !TT.on) return; let ch = 0; for (const sc of Object.values(s.w.S)) if (ttTnGo(sc)) ch = 1; if (ch) ttMoved(s); schRsTerm(s); /* v431 */ }

// ── 화면: 시간표 창 (다니는 학교 창 · 검색 창의 학교 카드 · 교사 직업 창에서) ──
//   UI.tt { sid 학교, d 학과, g 학년, c 반, v 'c' 반별 · 't' 선생님별, t 선생님 번호, from 돌아갈 창 }
function ttOpen(s, sid, o) {
  const sc = schOn(s) && s.w.S[sid]; if (!sc) return; const D = schDpL(sc);
  UI.tt = Object.assign({ sid, d: D[0].id, g: 1, c: 0, v: 'c', t: null, from: UI.overlay && UI.overlay !== 'schtt' ? UI.overlay : null }, o || {}); if (UI.overlay) { UI.overlay = 'schtt'; renderPanel(); $('#pcard').scrollTop = 0; } else openPanel('schtt');
}
function ttMeAt(s, sc) { const x = typeof meSchNow === 'function' ? meSchNow(s) : null; return x && x.sc === sc ? { d: x.h[1], g: x.g, c: x.h[4] || 0 } : null; }
function ttTermN(s) { const m = calM(s); return `${schYr(s)}학년도 ${m >= 2 && m < 8 ? 1 : 2}학기`; }
function ttRmN(sc, k, n) { return k === 'cr' ? '일반 교실' : `${SCH_RM[k].n}${n && sc.rm.filter(e => e[0] === k).length > 1 ? ` ${n}` : ''}`; }
// 그 반에서 과목마다 한 학기에 느는 만큼 (반 평균 어림): { 특기: 그 특기를 한 주 한 시간 배울 때 한 학기에 느는 만큼, major 자기 전공 }
function ttEst(s, sc, r, c) {
  const L = (schStudents(s, sc)[c.g] || []).filter(z => z.hs[1] === c.d.id && (z.hs[4] || 1) === c.c), K = [...new Set(ttSb(c.d).flatMap(x => Object.keys(x[2])))], o = {}, y = calY(s); if (!L.length) return o;
  const P = L.map(z => ({ z, tal: z.tal || (s.w.P[z.id] === z ? wTalR(s, z) : tpTalR(s, z)), by: z.by })), one = (p, k) => { const v = p.z.sk && p.z.sk[k], l = v ? schSkV(p.z, k) : 1, m = v ? (v.pot != null ? v.pot : v[1]) : 50, q = ttLm(s, sc, c.d, k, schYr(s) - c.g + 1), cl = SCH_LS.cl * (l < q[1] ? q[0] : 1) * tcDpM(s, sc, c.d.id), b = tpBase(p.tal) * cl; return 0.18 * 6 * (k === 'study' ? TP_ST[2] + (c.d.k.includes('study') ? b : 0) : b) * skillSpeed(p, k) * ageMult(s, p, k) * Math.pow(Math.max(0, 1 - l / Math.max(1, m)), 1.1); };
  const mx = Math.max(...c.d.k.filter(k => k !== 'study').map(k => ttW0(c.d, k))), bo = r.L.find(z => z.bk && z.C.includes(c)), has1 = (p, k) => !!(p.z.sk && p.z.sk[k]) && !p.z.sk[k][2];
  for (const p of P) p.mj = c.d.k.filter(x => x !== 'study' && has1(p, x)).sort((a, b) => schSkV(p.z, b) - schSkV(p.z, a))[0] || c.d.k[0];
  //   전공 (스스로 연습하는 학과 특기 · 가장 잘하는 학과 특기)은 그 전공의 기본 시간에, 나머지는 학과에서 가장 큰 전공의 시간에 견준다 (school.js schLesM · schLesson과 같게)
  const at = (p, k) => k === 'major' ? one(p, p.mj) / ttW0(c.d, p.mj) * (bo && bo.K && bo.K[p.mj] ? r.ov[bo.K[p.mj][c.i]] : 0) : k === 'study' ? one(p, k) / ttW0(c.d, k) : !c.d.k.includes(k) && !(p.z.sk && p.z.sk[k]) && (ttShare(c.d, k) < TT.mn || ttNo(p.z).includes(k)) ? 0 : one(p, k) / (k === p.mj || c.d.k.includes(k) && has1(p, k) && !p.z.ag && p.z.k !== 'etc' ? ttW0(c.d, k) : mx);
  for (const k of K) o[k] = P.reduce((a, p) => a + at(p, k), 0) / P.length;
  return o;
}
// 과목 줄 [{ x 과목, h 시간, T 선생님, rm 교실 글, fb 일반 교실로 간 시간, ms 못 넣은 시간, up [[특기, 어림]] }]
function ttRows(s, sc, r, c) {
  const B = ttSb(c.d), H = ttH(sc, c.d, c.g), E = ttEst(s, sc, r, c), F = SCH_LS.f;
  return B.map((x, i) => {
    const o = r.L.find(z => z.xi === i && z.C.includes(c)), R = {}, G = {}; let n = 0, fb = 0; if (!H[i]) return null;
    r.cg[c.i].forEach((j, t) => { if (!j || j.o !== o) return; const v = r.rv[c.i][t]; n++; if (v[3]) fb++; else R[ttRmN(sc, v[0], v[1]) + (v[0] === 'cr' ? '' : ` · ${SCH_RML[v[2]]}`)] = 1; const q = (v[3] ? TT.fb : 1) * F[v[2]] / F[schRmLvS(s, sc, x[3])]; for (const k in x[2]) G[k] = (G[k] || 0) + x[2][k] * q * (k === 'major' ? 1 : r.ov[o.T[0]]); });
    const up = Object.keys(G).map(k => [k, E[k] == null ? 0 : E[k] * G[k]]).sort((a, b) => b[1] - a[1]);
    return { x, i, h: H[i], T: o ? o.T : [], rm: Object.keys(R).join(', '), fb, ms: Math.max(0, H[i] - n), up };
  }).filter(Boolean);
}
function ttNm(s, i) { const r = tcR(s, i); return i === s.me ? '플레이어' : r ? srNm(r) : ''; }
// 한 주 표: cell(t) → 칸 { a 과목, b 둘째 줄, c 셋째 줄, k 색, j 덩이 } (이어지는 두 시간은 한 칸으로)
function ttWeek(cell) {
  let h = `<table class="tt-w"><thead><tr><th></th>${TT_DN.map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>`; const skip = {};
  for (let p = 0; p < TT.p; p++) {
    h += `<tr${p === 4 ? ' class="pm"' : ''}><th>${p + 1}</th>`;
    for (let d = 0; d < TT.d; d++) { const t = d * TT.p + p; if (skip[t]) continue; const e = cell(t); if (!e) { h += '<td class="no"></td>'; continue; } const n = p + 1 < TT.p && (cell(t + 1) || {}).j === e.j ? 2 : 1; if (n > 1) skip[t + 1] = 1; h += `<td class="${e.k}"${n > 1 ? ' rowspan="2"' : ''}><b>${U.esc(e.a)}</b><small>${U.esc(e.b)}</small>${e.c ? `<small>${U.esc(e.c)}</small>` : ''}</td>`; }
    h += '</tr>';
  }
  return h + '</tbody></table>';
}
function ttKind(j) { const B = ttSb(j.o.C[0].d); return j.o.xi < TT_NA ? 'g' : j.o.xi === B.length - 1 ? 'c' : 'm'; }
function ttOvTag(v) { return v > TT.cap ? `<span class="cbp-tg w">${CO_OV_W}</span>` : ''; }
function panel_schtt() {
  const s = S, u = UI.tt, sc = u && schOn(s) ? s.w.S[u.sid] : null; if (!sc) return `<h2>🗓️ 시간표</h2><p class="empty">기록이 없어요.</p>`;
  const r = ttR(s, sc), D = schDpL(sc), tb = (on, k, v, n) => `<button type="button" class="ap-tab ${on ? 'on' : ''}" data-ttk="${k}" data-v="${v}">${U.esc(n)}</button>`, ov = Object.keys(r.ld).filter(i => r.ld[i][0] + r.ld[i][1] > TT.cap).length;
  let h = `<h2>🗓️ ${U.esc(sc.n)} 시간표</h2><div class="hsa-sub">${U.esc([ttTermN(s), `교육 방침 ${TT_EP[ttEp(sc)]}`, `선생님 ${Object.keys(r.ld).length}명`, ov ? `${CO_OV_W} ${ov}명` : ''].filter(Boolean).join(' · '))}${u.from ? ' <button type="button" class="btn sm ghost" data-ttback>돌아가기</button>' : ''}</div>`;
  const vw = `<span class="tt-sg">${tb(u.v === 'c', 'v', 'c', '반별')}${tb(u.v === 't', 'v', 't', '선생님별')}</span>`;
  if (u.v === 't') {
    const L = Object.keys(r.ld).map(i => [i, r.ld[i]]).sort((a, b) => (b[0] === s.me) - (a[0] === s.me) || b[1][0] + b[1][1] - a[1][0] - a[1][1] || (a[0] < b[0] ? -1 : 1)); if (!r.ld[u.t]) u.t = L.length ? L[0][0] : null;
    const row = ([i, e]) => { const z = tcR(s, i); return `<tr class="${i === u.t ? 'on' : ''}" data-ttt="${U.esc(i)}"><td class="nm"><b>${U.esc(ttNm(s, i))}</b></td><td>${U.esc(z ? tcTM(z) : '')}</td><td>${e[0]}</td><td>${e[1] || '-'}</td><td><b>${e[0] + e[1]}</b> / ${TT.cap} ${ttOvTag(e[0] + e[1])}</td></tr>`; };
    const M = {}; r.J.forEach(j => { if (j.t != null && j.o.T.includes(u.t)) for (let q = j.t; q < j.t + j.n; q++) M[q] = j; });
    h += `<div class="tt-bar">${vw}</div><div class="tt-g"><div class="tt-l"><table class="hsa-t tt-t tt-te"><tr><th>선생님</th><th>교과</th><th>수업</th><th>담임 · 보직</th><th>업무</th></tr>${L.map(row).join('')}</table></div><div>${ttWeek(t => { const j = M[t]; if (!j) return null; const c = j.o.C[0], v = r.rv[c.i][t]; return { j, k: ttKind(j) + (v[3] ? ' fb' : ''), a: `${c.g}학년 ${j.o.C.length > 1 ? c.d.n : `${c.c}반`}`, b: j.o.x[0], c: ttRmN(sc, v[0], v[1]) }; })}</div></div>`;
    return h;
  }
  if (!D.some(d => d.id === u.d)) u.d = D[0].id; const C = r.C.filter(c => c.d.id === u.d && c.g === u.g), c = C.find(x => x.c === u.c) || C[0];
  h += `<div class="tt-bar">${vw}<span class="tt-sg">${D.map(d => tb(d.id === u.d, 'd', d.id, d.n)).join('')}</span><span class="tt-sg">${[1, 2, 3].map(g => tb(g === u.g, 'g', g, `${g}학년`)).join('')}</span><span class="tt-sg">${C.map(x => tb(x === c, 'c', x.c, `${x.c}반`)).join('')}</span></div>`;
  if (!c) return h + `<div class="empty">${u.g}학년 학생이 없다.</div>`;
  const R = ttRows(s, sc, r, c), up = e => e.up.map(([k, v]) => `<span class="tt-up">${U.esc(k === 'major' ? '전공' : SKILLS[k].n)} <b>${v >= 0.005 ? '+' + v.toFixed(2) : '-'}</b></span>`).join('');
  const te = e => !e.T.length ? '<span class="b">선생님 없음</span>' : e.x[1] === 'major' ? `전공마다 ${e.T.length}명` : `<button type="button" class="tt-tn" data-ttt="${U.esc(e.T[0])}">${U.esc(ttNm(s, e.T[0]))}</button> ${ttOvTag(r.ld[e.T[0]][0] + r.ld[e.T[0]][1])}`;
  const SM = {}; for (const e of R) for (const [k, v] of e.up) SM[k] = (SM[k] || 0) + v;
  h += `<div class="tt-g"><div class="tt-l"><table class="hsa-t tt-t"><tr><th>과목</th><th>시간</th><th>교실</th><th>선생님</th><th>한 학기 (반 평균)</th></tr>${R.map(e => `<tr class="${e.i < TT_NA ? 'g' : e.i === ttSb(c.d).length - 1 ? 'c' : 'm'}"><td><b>${U.esc(e.x[0])}</b></td><td>${e.h}</td><td>${U.esc(e.rm)}${e.fb ? `${e.rm ? '<br>' : ''}<span class="b">일반 교실 ${e.fb}시간</span>` : ''}${e.ms ? ` <span class="b">못 넣음 ${e.ms}시간</span>` : ''}</td><td>${te(e)}</td><td>${up(e)}</td></tr>`).join('')}<tr class="sum"><td><b>모두</b></td><td>${R.reduce((a, e) => a + e.h, 0)}</td><td colspan="3">${up({ up: Object.entries(SM).sort((a, b) => b[1] - a[1]) })}</td></tr></table></div>`;
  return h + `<div>${ttWeek(t => { const j = r.cg[c.i][t], v = r.rv[c.i][t]; return j ? { j, k: ttKind(j) + (v[3] ? ' fb' : ''), a: j.o.x[0], b: ttRmN(sc, v[0], v[1]), c: j.o.T.length > 1 ? '' : ttNm(s, j.o.T[0]) } : null; })}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-ttopen],[data-ttk],[data-ttt],[data-ttback],[data-ttdh],[data-tte]') : null; if (!t || !S) return; const d = t.dataset, s = S;
  if (d.ttopen) { const sc = schOn(s) && s.w.S[d.ttopen]; if (sc) ttOpen(s, sc.id, d.ttme && tcOn(s) && tcMySc(s) === sc && ttR(s, sc).ld[s.me] ? { v: 't', t: s.me } : ttMeAt(s, sc)); return; }
  if (d.ttdh != null) { if (!tcDhMe(s)) return; closePanel(); if (!s.pending) fireEvent(s, 'tc_dh_y', { y: schYr(s), nx: ![2, 8].includes(calM(s)) }); UI.minimized = false; showEvent(); return; }
  if (d.tte) { if (t.closest('.sp-ed')) spEd(s, d.tte, +d.g, +d.i); else ttEd(s, d.tte, +d.g, +d.i); return; } // v427: 교장의 수업 탭 (schui.js)
  if (UI.overlay !== 'schtt' || !UI.tt) return;
  if (d.ttback != null) { UI.overlay = UI.tt.from; renderPanel(); return; }
  if (d.ttt) { UI.tt.v = 't'; UI.tt.t = d.ttt; } else if (d.ttk === 'g') UI.tt.g = +d.v; else if (d.ttk === 'c') UI.tt.c = +d.v; else if (d.ttk) UI.tt[d.ttk] = d.v;
  const el = $('#pcard .tt-l'), y = el ? el.scrollTop : 0; renderPanel(); const z = $('#pcard .tt-l'); if (z && d.ttt) z.scrollTop = y;
});

// ── 학과장: 우리 학과 시간표 안 ──
function ttDhH(sc, d) { const n = sc.tn && sc.tn[d.id]; return [1, 2, 3].map(g => (n ? n[g - 1] : n === 0 || sc.en ? ttBase(d, sc.en || ttEp(sc), g) : ttH(sc, d, g)).slice()); }
function ttLeft(H) { return 32 - H.reduce((a, b) => a + b, 0); }
// 한 번 고친다: o { sc, D 학과, H 시간, all 보통 과목까지 (교장), ep 방침 } → 새 시간
function ttGen(a) { return a.slice(0, TT_NA).reduce((x, y) => x + y, 0); }
function ttCan(o, w, g, i) { const a = o.H[g], z = ttSb(o.D).length - 1; return w === '+' ? ttLeft(a) > 0 && (i !== z || a[i] < 3) : a[i] > (i === z ? 0 : 1) && (i >= TT_NA || ttGen(a) > TT.bl); }
function ttEdDo(o, w, g, i) {
  const H = o.H, n0 = o.all ? 0 : TT_NA;
  if (w === 'base') return [1, 2, 3].map(x => ttBase(o.D, o.ep, x).slice());
  if (w === 'same') return H.map(h => { const k = h.slice(0, n0).concat(H[g].slice(n0)); return ttLeft(k) === ttLeft(H[g]) ? k : h; });
  if (ttCan(o, w, g, i)) H[g][i] += w === '+' ? 1 : -1; return H;
}
function ttEd(s, w, g, i) {
  const ev = s.pending; if (!ev || ev.id !== 'tc_dh_y') return; const m = tcDhMe(s), d = ev.d; if (!m || !d.H) return;
  d.H = ttEdDo({ sc: m.sc, D: SCH_D[m.d].d, H: d.H, ep: ttEp(m.sc) }, w, g, i);
  const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop; el.innerHTML = EVENTS.tc_dh_y.html(s, d); deIc(el); el.scrollTop = y; }
}
function ttEdHTML(s, d) {
  const m = tcDhMe(s); if (!m || !d.H) return ''; return ttEdBody(s, { sc: m.sc, D: SCH_D[m.d].d, H: d.H, ep: ttEp(m.sc), nx: d.nx });
}
function ttEdBody(s, o) {
  const sc = o.sc, D = o.D, B = ttSb(D), z = B.length - 1, H = o.H, r0 = ttR(s, sc), r = ttRun(s, sc, (x, g) => x === D ? H[g - 1] : null), K = new Set(B.slice(TT_NA).flatMap(x => x[1] === 'major' ? D.k : [x[1]]));
  const T = Object.keys(r.ld).filter(i => { const t = tcR(s, i); return t && (K.has(t.sck) && t.sck !== 'study' || o.all && r0.ld[i] && r0.ld[i][0] !== r.ld[i][0]); }).sort((a, b) => r.ld[b][0] + r.ld[b][1] - r.ld[a][0] - r.ld[a][1] || (a < b ? -1 : 1)), ms = r.ms.reduce((a, e) => a + e.n, 0);
  const st = (g, i) => `<span class="tt-st"><button type="button" data-tte="-" data-g="${g}" data-i="${i}"${ttCan(o, '-', g, i) ? '' : ' disabled'}>−</button><b class="${H[g][i] !== ttBase(D, o.ep, g + 1)[i] ? 'ch' : ''}">${H[g][i]}</b><button type="button" data-tte="+" data-g="${g}" data-i="${i}"${ttCan(o, '+', g, i) ? '' : ' disabled'}>+</button></span>`;
  const W = (o.all ? '' : `<span>${U.esc(tcPrN(s, sc))}</span><span>교육 방침 <b>${TT_EP[o.ep]}</b></span>${o.nx ? '<span><b>다음 학기부터</b></span>' : ''}`) + (ms ? `<span>못 넣은 수업 <b class="b">${ms}시간</b></span>` : ''); // 교장은 위 줄 (schui.js spCl)에
  let h = `${W ? `<div class="cbp-who">${W}</div>` : ''}<div class="cu-all"><button type="button" data-tte="base" data-g="0" data-i="0">교육 방침대로</button>${[0, 1, 2].map(g => `<button type="button" data-tte="same" data-g="${g}" data-i="0">모두 ${g + 1}학년처럼</button>`).join('')}</div>`;
  h += `<div class="tt-g ed"><div><table class="hsa-t tt-t"><tr><th>과목</th><th>교실</th><th>느는 특기</th>${[1, 2, 3].map(g => `<th class="n">${g}학년</th>`).join('')}</tr>${o.all ? B.slice(0, TT_NA).map((x, i) => `<tr class="g"><td><b>${U.esc(x[0])}</b></td><td>${U.esc(ttRmN(sc, x[3], 0))}</td><td>${U.esc(Object.keys(x[2]).map(k => SKILLS[k].n).join(' · '))}</td>${[0, 1, 2].map(g => `<td class="n">${st(g, i)}</td>`).join('')}</tr>`).join('') : ''}<tr class="g${o.all ? ' sm' : ''}"><td><b>보통 과목${o.all ? ' 합' : ''}</b></td><td></td><td>학업</td>${H.map(a => `<td class="n">${a.slice(0, TT_NA).reduce((x, y) => x + y, 0)}</td>`).join('')}</tr>${B.map((x, i) => i < TT_NA ? '' : `<tr class="${i === z ? 'c' : 'm'}"><td><b>${U.esc(x[0])}</b></td><td>${U.esc(ttRmN(sc, x[3], 0))}</td><td>${U.esc(Object.keys(x[2]).map(k => k === 'major' ? '전공' : SKILLS[k].n).join(' · '))}</td>${[0, 1, 2].map(g => `<td class="n">${st(g, i)}</td>`).join('')}</tr>`).join('')}<tr class="sum"><td><b>남은 시간</b></td><td></td><td></td>${H.map(a => { const v = ttLeft(a); return `<td class="n"><b class="${v ? 'b' : ''}">${v}</b></td>`; }).join('')}</tr></table></div>`;
  h += `<div class="tt-l"><table class="hsa-t tt-t"><tr><th>선생님</th><th>교과</th><th>수업</th><th>업무</th></tr>${T.map(i => { const a = r0.ld[i], b = r.ld[i], v = b[0] + b[1]; return `<tr><td><b>${U.esc(ttNm(s, i))}</b></td><td>${U.esc(tcTM(tcR(s, i)))}</td><td>${a && a[0] !== b[0] ? `${a[0]} → <b>${b[0]}</b>` : b[0]}</td><td><b>${v}</b> / ${TT.cap} ${ttOvTag(v)}</td></tr>`; }).join('')}</table></div></div>`;
  return h;
}
E({
  id: 'tc_dh_y', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => { const m = tcDhMe(s); return m ? `${m.n} 시간표 안` : '시간표 안'; }, cond: (s, d) => !!tcDhMe(s) && d.y === schYr(s),
  init(s, d) { const m = tcDhMe(s); if (!m) { d.skip = true; return; } d.H = ttDhH(m.sc, SCH_D[m.d].d); }, text: () => '', html: (s, d) => ttEdHTML(s, d), form: () => [], submitT: () => '교장에게 올린다', cancel: () => '', cancelT: () => '그대로 둔다', sim: () => ({}),
  submit(s, d) {
    const m = tcDhMe(s); if (!m || !d.H) return { log: '' }; const sc = m.sc, D = SCH_D[m.d].d, bad = d.H.findIndex(a => ttLeft(a)); if (bad >= 0) return { err: `${bad + 1}학년에 남은 시간이 ${ttLeft(d.H[bad])}시간 있어요` };
    const o = ttReview(s, sc, D, d.H), P = tcPrN(s, sc); ttSet(s, sc, D, o.H, d.nx); const t = s.tracks.teacher; if (t.tpl !== tcHalf(s)) { t.tpl = tcHalf(s); teach(s, me(s), 0.5); }
    return { log: `${josa(P, '이가')} ${m.n} 시간표 안을 ${o.cut.length ? `고쳐서 확정했다. 선생님이 모자라 ${josa(o.cut.join(' · '), '은는')} 덜 늘렸다.` : '그대로 확정했다.'}${d.nx ? ' 다음 학기부터 쓴다.' : ''}` };
  },
});
// ── 교사 직업 창 ──
function ttMeRow(s) { const sc = tcOn(s) && !s.army ? tcMySc(s) : null, v = sc && !tcUpMe(s) ? ttLd(s, sc, s.me) : null; if (!v) return []; const hr = tcHrMy(s) ? `담임 ${TT.hr}시간` : '', dh = tcDhMe(s) ? `학과장 ${TT.dh}시간` : ''; return [['한 주 수업', `${v.h}시간`], ['업무', `${v.v} / ${TT.cap}시간${hr || dh ? ` (${[hr, dh].filter(Boolean).join(' · ')} 포함)` : ''}${v.v > TT.cap ? ` · ${CO_OV_W}` : ''}`]]; }
// 업무 과중이면 달마다 쌓이는 스트레스
function ttMeSt(s) { const sc = tcOn(s) && !s.army ? tcMySc(s) : null; return sc && !tcUpMe(s) ? Math.min(5, Math.max(0, ttLd(s, sc, s.me).v - TT.cap) * 0.5) : 0; }
function ttBarHTML(s, sc) { const r = ttR(s, sc), n = Object.values(r.ld).filter(e => e[0] + e[1] > TT.cap).length; return `<div class="tt-bar tt-org"><span>교육 방침 <b>${TT_EP[ttEp(sc)]}</b></span>${n ? `<span><span class="cbp-tg w">${CO_OV_W}</span> ${n}명</span>` : ''}<button type="button" class="btn sm" data-ttopen="${sc.id}" data-ttme="1">🗓️ 시간표</button>${tcDhMe(s) ? '<button type="button" class="btn sm" data-ttdh>학과 시간표 안</button>' : ''}</div>`; }
