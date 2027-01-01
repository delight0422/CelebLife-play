// ───── v431 (14-9): 교육 연구 (기획-v431.md) ─────
// 사용자 (2026-12-24): "시간표 작성/연구/교직원 모집 등등 … 경영 시뮬레이션 시스템을 모티브로 학교 운영을 디테일하게" · "세계 학교도 나랑 똑같이"
// 학교 기록 sc.rs = { lv { 학과: 1 기초 · 2 심화 · 3 전문 } · pg [푼 프로그램] · on [켠 프로그램] · cur 지금 연구 (열쇠) · p { 열쇠: 쌓인 양 } · t [연구 담당 선생님] · pt { 프로그램: 담당 선생님 }
//   · mt { 학과: 새 수업 자료를 쓰는 마지막 학기 } · gl [이번 학기 연사, 수업 덤 %, 학기] · gy [최근 연사 넷] · by 연구를 정한 교장 · c 이번 학년도에 프로그램에 든 돈 (만 원) · c0 이번 학기 앞까지 · nx { t, on } 다음 학기부터 (플레이어 교장) }
// 열쇠: 'lv:학과:단계' · 'mt:학과' · 'pg:프로그램' / 학기 번호: 학년도 × 2 + (1학기 0 · 2학기 1) / 세계 칸 s.w.rst 마친 학기
// RS: cap 과정 단계마다 수업으로 오를 수 있는 한계 (선생님의 한계 schLm과 견줘 낮은 쪽) · lv 그 단계까지 드는 연구 · mt 새 수업 자료 [드는 연구, 쓰는 학기, 수업 덤] · q 선생님 한 명이 한 학기에 쌓는 양 [바탕, 실력 100이면 더] (제곱으로) · e 교육의 몫 (나머지는 전공) · fit 그 학과 과목을 가르치면
//   h 연구에 드는 한 주 시간 · mx 연구 담당이 맡을 수 있는 수업 · sp 예산 단계마다 빠르기 · ct 대회 점수 · ps 대회에 나갈 확률 · sh 공연 점수 · yp 공연마다 학교 실적 · cs 공연에서 캐스팅 · cp 캠프의 수업 덤 (반년 몫) · in 산학 실습 [2 · 3학년 수업, 제휴 회사 캐스팅, 업계 진출, 제휴에서 보는 눈] · gl 연사의 수업 덤 [바탕, 수준 100이면 더]
const RS = { cap: [0, 66, 75, 85], lv: [0, 0, 80, 160], mt: [60, 8, 0.04], q: [6, 18], e: 0.6, fit: 1.2, h: 11, mx: 11, sp: [0, 0.75, 1, 1.25, 1.5], ct: 2.5, ps: 0.1, sh: 3, yp: 1, cs: 1.25, cp: 0.05, in: [0.03, 1.15, 0.05, 1.1], gl: [2, 3] };
const RS_LN = ['', '기초', '심화', '전문'];
// 프로그램: nd 드는 연구 · w 한 해 값 (만 원 — [바탕, 학생 한 명]) · h 담당 선생님의 한 주 시간
const RS_PG = { ct: { n: '대회반', nd: 80, w: [1500, 0], h: 3 }, cp: { n: '방학 집중 캠프', nd: 110, w: [500, 8], h: 2 }, sh: { n: '정기 공연', nd: 100, w: [2500, 0], h: 2 }, gl: { n: '업계 특강', nd: 80, w: [1200, 0], h: 1 }, in: { n: '산학 실습', nd: 110, w: [1500, 0], h: 2 } };
// 세계 교장의 성향마다: n 연구 담당 수 · mx 함께 켜는 프로그램 · lv 과정 · mt 수업 자료 · pg [대회반, 캠프, 공연, 특강, 산학] 무게 · ov 다른 선생님에게 넘어가도 되는 시간
const RS_TD = {
  tr: { n: 2, mx: 3, lv: 2.2, mt: 1.5, pg: [1, 2, 1, 1, 1.6], ov: 0 }, st: { n: 1, mx: 3, lv: 0.8, mt: 0.6, pg: [1.6, 0.7, 1.8, 2.2, 1.4], ov: 0 }, lo: { n: 1, mx: 1, lv: 1, mt: 0.8, pg: [1.2, 0.4, 0.5, 1.4, 0.6], ov: 0 }, ag: { n: 3, mx: 5, lv: 1.3, mt: 1, pg: [2, 1.6, 1.5, 1.4, 2], ov: 4 },
  ql: { n: 2, mx: 3, lv: 2.5, mt: 2, pg: [1, 1.8, 1.8, 0.9, 1], ov: 0 }, td: { n: 2, mx: 3, lv: 0.9, mt: 1.4, pg: [1.6, 0.9, 1.4, 2.2, 1.8], ov: 2 }, sf: { n: 1, mx: 2, lv: 1.5, mt: 1, pg: [1.1, 1, 1, 1.2, 1], ov: 0 }, lg: { n: 2, mx: 4, lv: 2.4, mt: 1.5, pg: [1.2, 1.6, 1.3, 1.3, 1.6], ov: 2 },
};
const RS_PGO = Object.keys(RS_PG);

function schTm(s) { const m = calM(s); return schYr(s) * 2 + (m >= 2 && m < 8 ? 0 : 1); }
function schPgL(sc) { return SCH_SH.ty.includes(sc.ty) ? RS_PGO : ['ct', 'cp', 'gl']; }
function schPgN(sc, k) { return k === 'sh' && sc.ty === 'ani' ? '정기 작품전' : RS_PG[k].n; }
// 열 수 있는가 (바닥난 학교는 모두 쉬고, 산학 실습은 제휴 회사가 있어야) · 이번 학기에 돌아가는가 (담당 선생님까지 있어야 — 학기 도중에 제휴가 생기거나 끊긴 산학 실습도 · 켄고 검수)
function schPgOk(sc, k) { return !sc.br && (k !== 'in' || (sc.pa || []).length > 0); }
function schPgOn(sc, k) { const R = sc.rs; return !!R && R.on.includes(k) && !!(R.pt && R.pt[k]) && schPgOk(sc, k); }
function schPgPt(sc) { const o = {}; if (sc.rs) for (const k in sc.rs.pt || {}) if (schPgOn(sc, k)) o[k] = sc.rs.pt[k]; return o; }
function schPgWon(k, n) { const w = RS_PG[k].w; return w[0] + w[1] * n; }
function schPgCost(sc, n, on) { return sc.rs ? Math.round((on ? on.filter(k => schPgOk(sc, k)) : sc.rs.on.filter(k => schPgOn(sc, k))).reduce((a, k) => a + schPgWon(k, n), 0)) : 0; }
// 연구 담당 (아직 그 학교에서 가르치는 사람만 — 교감 · 교장이 되면 빠진다)
function schRsT(s, sc, L) { return sc.rs || L ? (L || sc.rs.t).filter(i => i !== s.me && tcLive(s, sc, i) && Object.values(sc.T).some(A => A.includes(i))) : []; }

// ── 수업에 닿는 것 (schtt.js ttLm) ──
// 과정 단계의 한계 (학업이 학과 특기가 아니면 과정과 상관없다)
function schRsCap(sc, d, k) { return sc.rs && (k !== 'study' || d.k.includes('study')) ? RS.cap[sc.rs.lv[d.id] || 1] : 100; }
// 수업 배율: 새 수업 자료 · 업계 특강 · 산학 실습 (2 · 3학년) · 방학 집중 캠프 (세계 학생은 반년마다 자라서 나눠서, 플레이어는 1월 · 8월에 몰아서)
function schRsM(s, sc, d, e, me) {
  const R = sc.rs; if (!R) return 1; let m = 1; if (sc.lw && sc.lw[0] === schTm(s)) m += sc.lw[1] / 100; /* v435: 교장의 수업 참관 */ if (R.mt && R.mt[d.id] >= schTm(s)) m += RS.mt[2]; if (R.gl && R.gl[2] === schTm(s) && schPgOn(sc, 'gl')) m += R.gl[1] / 100;
  if (e != null && schYr(s) > e && schPgOn(sc, 'in')) m += RS.in[0]; if (schPgOn(sc, 'cp')) m += me ? (calM(s) === 0 || calM(s) === 7 ? RS.cp * 6 : 0) : RS.cp; return m;
}
// 그 학과 과목마다 선생님이 가르칠 수 있는 한계 [가장 낮은, 가장 높은]
function schRsRaw(s, sc, d) { const L = ttKs(d).concat(d.k.includes('study') ? ['study'] : []).map(k => schLm(s, sc, k)[1]).filter(Boolean); return L.length ? [Math.min(...L), Math.max(...L)] : [0, 0]; }

// ── 연구 ──
function schRsNeed(key) { const [a, b, c] = key.split(':'); return a === 'lv' ? RS.lv[+c] : a === 'mt' ? RS.mt[0] : RS_PG[b].nd; }
function schRsN(sc, key) { const [a, b, c] = key.split(':'); return a === 'pg' ? schPgN(sc, b) : `${SCH_D[b].d.n} ${a === 'lv' ? `${RS_LN[+c]} 과정` : '새 수업 자료'}`; }
// 고를 수 있는 연구 (수업 자료는 쓰던 것이 한 해 안에 낡을 때부터)
function schRsTp(s, sc) {
  const R = sc.rs, o = []; for (const d of schDpL(sc)) { const l = R.lv[d.id] || 1; if (l < 3) o.push(`lv:${d.id}:${l + 1}`); if (!(R.mt && R.mt[d.id] > schTm(s) + 1)) o.push('mt:' + d.id); }
  for (const k of schPgL(sc)) if (!R.pg.includes(k)) o.push('pg:' + k); return o;
}
function schRsQ(s, sc, r, key) { const k = r.sck, b = key && key.split(':'), fit = b && b[0] !== 'pg' && SCH_D[b[1]] && (ttKs(SCH_D[b[1]].d).includes(k) || SCH_D[b[1]].d.k.includes(k)), sk = x => r.sk && r.sk[x] ? r.sk[x][0] : 0, v = Math.min(100, (sk('edu') * RS.e + sk(teachSk(k)) * (1 - RS.e)) * (fit ? RS.fit : 1)) / 100; return RS.q[0] + RS.q[1] * v * v; }
// 한 학기에 쌓이는 양 (T 담당 · ld 업무 — 과중이면 덜)
function schRsRate(s, sc, key, T, ld) { const L = ld || ttR(s, sc).ld, sp = sc.br ? 0 : RS.sp[schBd(sc).rs]; return Math.round((T || schRsT(s, sc)).reduce((a, i) => { const e = L[i]; return a + schRsQ(s, sc, tcR(s, i), key) * (e ? ttOv(e[0] + e[1]) : 1); }, 0) * sp * 10) / 10; }
// 남은 학기 수 (쌓이지 않으면 null)
function schRsLeft(sc, key, rate) { return rate > 0 ? Math.max(1, Math.ceil((schRsNeed(key) - (sc.rs.p[key] || 0)) / rate - 1e-6)) : null; }
function schRsDone(s, sc, key) {
  const R = sc.rs, [a, b, c] = key.split(':'); delete R.p[key]; if (R.cur === key) R.cur = null;
  if (a === 'lv') R.lv[b] = +c; else if (a === 'mt') (R.mt = R.mt || {})[b] = schTm(s) + RS.mt[1]; else if (!R.pg.includes(b)) R.pg.push(b);
  schOpNews(s, sc, `교육 연구가 끝났다. ${a === 'lv' ? `${SCH_D[b].d.n} 과정이 '${RS_LN[+c]}' 단계가 됐다` : a === 'mt' ? `${SCH_D[b].d.n}에 새 수업 자료가 생겼다` : `이제 ${josa(schPgN(sc, b), '을를')} 열 수 있다`}.`);
}
// 학기 끝 (2월 · 8월 — 예산을 새로 정하기 앞)
function schRsEnd(s) { for (const sc of Object.values(s.w.S)) { const R = sc.rs; if (!R || !R.cur) continue; const g = schRsRate(s, sc, R.cur); if (!g) continue; R.p[R.cur] = Math.round(((R.p[R.cur] || 0) + g) * 10) / 10; if (R.p[R.cur] >= schRsNeed(R.cur)) schRsDone(s, sc, R.cur); } }

// ── 처음 ──
// 등급만큼 이미 돼 있다. 지금 선생님의 한계가 그보다 높으면 그 한계가 나오는 단계로 (v430까지의 한계가 그대로)
function schRsStart(s, sc) {
  const t = schTier(sc), R = sc.rs = { lv: {}, pg: [], on: [], cur: null, p: {}, t: [] }; for (const d of schDpL(sc)) { const c = schRsRaw(s, sc, d)[1]; R.lv[d.id] = Math.max(t, c > RS.cap[2] ? 3 : c > RS.cap[1] ? 2 : 1); }
  const T = RS_TD[schTdP(s, sc)] || RS_TD.sf; for (let i = 0; i < t - 1 + (t === 3 ? 1 : 0); i++) { const K = schPgL(sc).filter(k => !R.pg.includes(k)); if (K.length) R.pg.push(schHPick(`${s.w.id}:rs0:${sc.id}:${i}`, K, K.map(k => T.pg[RS_PGO.indexOf(k)]))); } return R;
}
function schRsEnsure(s) {
  if (!schOn(s) || !s.w.tcv || !s.w.sf) return; const L = Object.values(s.w.S).filter(sc => !sc.rs); if (!L.length) return; if (s.w.rst == null) s.w.rst = schTm(s);
  const N = schMoStu(s, schYr(s)), G = { N }; npcSeeded(`${s.w.id}:rs0:${s.t}`, () => { for (const sc of L) { schRsStart(s, sc); schRsAuto(s, sc, N[sc.id] || [0, 0, 0]); schRsFix(s, sc, G); } }); ttMoved(s);
}

// ── 새 학기 (3월 · 9월) ──
function schRsTerm(s) {
  const tm = schTm(s); if (s.w.rst === tm) return; s.w.rst = tm; const N = schMoStu(s, schYr(s)), G = { N };
  npcSeeded(`${s.w.id}:rs:${tm}`, () => {
    for (const sc of Object.values(s.w.S)) {
      const R = sc.rs; if (!R || !schGrN(sc, schYr(s))) continue; R.c0 = tm % 2 ? R.c || 0 : 0; if (R.nx) { if (R.nx.t) R.t = R.nx.t; if (R.nx.on) R.on = R.nx.on; delete R.nx; }
      schRsAuto(s, sc, N[sc.id] || [0, 0, 0]); schRsFix(s, sc, G);
    }
  }); ttMoved(s);
}
// 담당을 정리하고 프로그램의 담당 · 연사 · 이번 학기 값을 맞춘다. G: 연사 후보를 한 번만 모으려고 함께 쓰는 자리
function schRsFix(s, sc, G) {
  const R = sc.rs, tm = schTm(s), on = R.on.filter(k => schPgOk(sc, k)); R.t = schRsT(s, sc); const pt = on.length ? schPgT(s, sc, on, R.t, schRsTry(s, sc, R.t, {}).ld, R.pt) : {}; if (Object.keys(pt).length) R.pt = pt; else delete R.pt;
  if (!on.includes('gl')) delete R.gl; else if (!R.gl || R.gl[2] !== tm) schGlPick(s, sc, G || {}, tm); if (!R.gl && R.pt) { delete R.pt.gl; if (!Object.keys(R.pt).length) delete R.pt; } /* 올 사람이 없는 학기에는 특강을 쉰다 */ const n = G && G.N ? (G.N[sc.id] || [0])[0] : schMoStuN(s, sc); R.c = (R.c0 || 0) + Math.round(schPgCost(sc, n) / 2);
}
function schMoStuN(s, sc) { let n = 0; const y = schYr(s); schEach(s, r => { const h = r.hs; if (h[0] === sc.id && y - h[2] >= 0 && y - h[2] < 3 && r.st !== 2) n++; }); return n; }
// 그 담당과 프로그램이면 어떤 시간표가 되는가 (저장하지 않는다)
function schRsTry(s, sc, t, pt) { return ttRun(s, Object.assign({}, sc, { rs: Object.assign({}, sc.rs, { t, pt, on: Object.keys(pt) }) })); }
// 프로그램마다 담당 선생님: 업무가 가장 적은 사람 (특강 말고는 전공 선생님). 하던 사람은 그대로
function schPgT(s, sc, on, T, ld, old) {
  const o = {}, u = new Set(T), D = new Set(schDpL(sc).flatMap(d => d.k)), L = []; for (const k in sc.T) for (const i of sc.T[k]) if (i && i !== s.me && ld[i] && !u.has(i) && !(tcR(s, i) || {}).tp /* v507: 기간제 */) L.push([i, k]);
  for (const k of on) { const a = old && old[k]; if (a && !u.has(a) && L.some(e => e[0] === a)) { o[k] = a; u.add(a); } }
  for (const k of on) { if (o[k]) continue; const v = e => ld[e[0]][0] + ld[e[0]][1], C = L.filter(e => !u.has(e[0]) && (k === 'gl' || e[1] !== 'study' && D.has(e[1]))), P = C.length ? C : L.filter(e => !u.has(e[0])); if (!P.length) continue; const b = P.reduce((p, q) => v(q) < v(p) || v(q) === v(p) && q[0] < p[0] ? q : p); o[k] = b[0]; u.add(b[0]); }
  return o;
}

// ── 업계 특강의 연사 ── 활동하는 졸업생 → 제휴 회사의 대표 · 트레이닝 팀장 → 그 분야의 스태프. 모두 세계에 실제로 있는 사람
function schGlMap(s) {
  const A = {}, K = {}; for (const id in s.w.P) {
    const r = s.w.P[id]; if (r.st === 2 || id === s.me || milOn(s, id, r) /* v461 */) continue; const al = r.hs && s.w.S[r.hs[0]] && tcAlGrad(s, r) && !r.sct; if (!al && !r.sj) continue; const q = r.tm ? npcBy(s, r.tm) : null; if (al && !(q || r.va || r.yc || r.sj || r.tk || r.ps || r.ij != null)) continue;
    let v = 0; if (q) v = Math.min(100, q.pop || 0); else for (const k in r.sk || {}) v = Math.max(v, r.sk[k][0]); if (al) (A[r.hs[0]] = A[r.hs[0]] || []).push([id, v]); if (r.sj && MS_J[r.sj]) { const k = MS_J[r.sj].k; (K[k] = K[k] || []).push([id, v]); }
  } return { A, K };
}
function schGlPick(s, sc, G, tm) {
  const M = G.m = G.m || schGlMap(s), R = sc.rs, old = R.gy || [], ok = L => (L || []).filter(e => !old.includes(e[0]));
  let L = ok(M.A[sc.id]); if (!L.length) L = ok((sc.pa || []).flatMap(k => { const c = s.w.C && s.w.C[k]; return c ? [c.ceo, c.trl] : []; }).filter(i => i && i !== s.me && wcoAlive(s, i)).map(i => [i, Math.max(0, ...Object.values(s.w.P[i].sk || {}).map(v => v[0]))])); if (!L.length) L = ok(schDpL(sc).flatMap(d => ttKs(d).flatMap(k => M.K[k] || [])));
  if (!L.length) { delete R.gl; return; } const e = U.wpick(L, x => 5 + x[1]); R.gl = [e[0], Math.round((RS.gl[0] + RS.gl[1] * e[1] * e[1] / 1e4) * 10) / 10, tm]; R.gy = old.concat(e[0]).slice(-4);
  schOpNews(s, sc, `이번 학기 업계 특강에 ${josa(schGlN(s, e[0]), '이가')} 온다.`);
}
function schGlN(s, id) { const r = s.w.P[id]; if (!r) return ''; const t = tcAlDo(s, r) || tcAlJob(r); return `${t ? t + ' ' : ''}${srNm(r)}`; }

// ── 세계 교장 (플레이어 교장이 교감에게 맡겼을 때도): 성향대로 연구 · 담당 · 프로그램 ──
function schRsTd(s, sc) { if (!schPrMine(s, sc)) return schTdP(s, sc); const v = sc.dlg && sc.dlg[2] ? tcLive(s, sc, sc.vp) : null; return v ? wcoTdOf(s, v) : null; }
function schRsAuto(s, sc, q) {
  const R = sc.rs, td = schRsTd(s, sc), T = RS_TD[td]; if (!T) return; const id = sc.pr[0], tm = schTm(s);
  //   연구: 새 교장이 오거나 하던 것이 끝났으면 다시 고른다. 선생님의 한계가 과정에 막힌 학과를 먼저
  const X = schRsTp(s, sc); if (R.by !== id || !R.cur || !X.includes(R.cur)) {
    R.by = id; const W = X.map(x => { const [a, b] = x.split(':'); let w = a === 'pg' ? T.pg[RS_PGO.indexOf(b)] : T[a]; if (a === 'lv') { const c = schRsRaw(s, sc, SCH_D[b].d)[1], m = RS.cap[R.lv[b] || 1]; w *= c > m ? 2.5 : c + 3 > m ? 1 : 0.4; } return w * (R.p[x] ? 1.5 : 1); }); R.cur = X.length ? schHPick(`${s.w.id}:rsc:${sc.id}:${tm}`, X, W) : null;
  }
  //   프로그램: 켜도 수지가 맞는 만큼 (무게가 큰 것부터)
  R.on = []; if (!sc.br) { let net = schPj(s, sc, q).net - (sc.mo ? sc.mo[2] * 0.005 : 0); for (const k of R.pg.slice().sort((a, b) => T.pg[RS_PGO.indexOf(b)] - T.pg[RS_PGO.indexOf(a)])) { if (R.on.length >= T.mx || !schPgOk(sc, k)) continue; const w = schPgWon(k, q[0]); if (net >= w) { R.on.push(k); net -= w; } } }
  //   담당: 넘기는 수업을 같은 과목 선생님들이 받아 줄 수 있는 사람 가운데 연구를 잘하는 사람부터
  const n = !R.cur || sc.br || !schBd(sc).rs ? 0 : Math.max(0, T.n - (schMoW(sc) ? 0 : 1)); R.t = n ? schRsBest(s, sc, n, T.ov, R.cur) : [];
}
function schRsBest(s, sc, n, ov, key) {
  const ld = schRsTry(s, sc, [], {}).ld, RM = {}, C = [], o = [], room = i => Math.max(0, Math.min(TT.mx, TT.cap - ld[i][1]) - ld[i][0]);
  for (const k in sc.T) { const L = sc.T[k].filter(i => i && ld[i]); RM[k] = L.reduce((a, i) => a + room(i), 0); for (const i of L) if (i !== s.me && !(tcR(s, i) || {}).tp && L.length > 1) C.push([i, k, schRsQ(s, sc, tcR(s, i), key), Math.max(0, ld[i][0] - Math.max(0, Math.min(RS.mx, TT.cap - ld[i][1] - RS.h)))]); }
  C.sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1)); for (const [i, k, , h] of C) { if (o.length >= n) break; if (h <= RM[k] - room(i) + ov) { o.push(i); RM[k] -= room(i) + h; } } return o;
}

// ── 플레이어 교장이 고친다 (학기 초면 바로, 아니면 다음 학기부터) ──
function schRsNx(sc) { const R = sc.rs, n = R.nx || {}; return { t: n.t || R.t, on: n.on || R.on }; }
function schRsSet(s, sc, o) {
  const R = sc.rs, now = spNow(s); if (now) { Object.assign(R, o); schRsFix(s, sc); ttMoved(s); return; }
  const n = Object.assign({}, R.nx, o), eq = (a, b) => a.length === b.length && a.every(x => b.includes(x)); if (n.t && eq(n.t, R.t)) delete n.t; if (n.on && eq(n.on, R.on)) delete n.on; if (n.t || n.on) R.nx = n; else delete R.nx;
}
// 교장의 할 일 점: 고를 연구가 있는데 정하지 않았다
function schRsDot(s, sc) { const R = sc.rs; return !!R && !R.cur && !sc.br && !(sc.dlg && sc.dlg[2] && tcLive(s, sc, sc.vp)) && schRsTp(s, sc).length > 0; }
// 다니는 학교 창 · 검색 창
function schPgTxt(sc) { return sc.rs ? sc.rs.on.filter(k => schPgOn(sc, k)).map(k => schPgN(sc, k)).join(' · ') : ''; }
function schLvN(sc, did) { return sc.rs ? RS_LN[sc.rs.lv[did] || 1] : ''; }
