// ───── v429 (14-9): 교사 채용 (교장 추천 → 이사장 결정) · 교원 수당 · 교사 만족도 (기획-v429.md) ─────
// 사용자 (2026-12-24~25): 수당은 "동의 없이 바꾸는 건 법적으로 금지니까 높이는 것만 가능하도록 하고 높이려고 하면 경고 띄우자. 대신 교사 만족도가 100이면 20을 깎는 대신 낮출 수 있도록 하고 (100일 때만)" · "세계 학교도 나랑 똑같이"
// 학교 기록의 새 칸: al 교원 수당 0~2 (없으면 0) · ts 교사 만족도 0~100 (없으면 그때의 목표 값) · tl 교장의 학교 운영을 보는 마음 −10~10 (해마다 0 쪽으로, 교장이 바뀌면 지움)
//   hq [해, [[과목, 사람, 옮기려는 까닭], …]] 플레이어 교장의 학교에서 2월에 정해져 3월에 부임할 사람 / 사람 기록 pq [승진에서 밀린 횟수, 그 해] / 세계 칸 s.w.sty 만족도를 셈한 해
// SCH_AL 교원 수당: w 한 사람 한 달 (만 원) · at 학교의 매력에 · st 만족도에 · dn 내릴 때 깎이는 만족도
const SCH_AL = { n: ['없음', '보통', '높음'], w: [0, 20, 45], at: [0, 6, 12], st: [0, 10, 18], dn: 20, up: 4 };
// SCH_ST 만족도: b 바탕 · wk 업무 [과중이 없을 때 이 시간 아래면, 한 시간에, 끝, 과중인 사람의 몫에, 곡선, 넘친 시간 평균에, 끝] · rm 교실 [기준 수준, 한 수준에, 아래, 위] · fm 명성 [기준, 1점, 아래, 위]
//   pr 교장 [교육 기준, 1점, 아래, 위, 연임 중] · mv 한 해에 목표 쪽으로 움직이는 몫 · W 화면의 말 (낮은 쪽부터 [넘으면, 말])
const SCH_ST = { b: 50, wk: [21, 2.2, 8, 18, 1.4, 3, 24], rm: [2, 7, -6, 8], fm: [50, 0.2, -6, 8], pr: [50, 0.1, -4, 5, 2], mv: 0.35, W: [[0, '이직 고민'], [35, '불만'], [50, '보통'], [70, '안정']] };
// SCH_MV 옮기려는 마음: up [바탕, 만족할수록 줄어드는 몫, 곡선] 이름난 학교로 · out [끝, 기준, 곡선] 못 견뎌서 · ov 업무가 넘친 한 시간에 · ez 업무가 적으면 (20시간 아래) · pm 승진에서 밀린 한 번에
//   at 이름난 학교는 매력이 이만큼 위 · ot 못 견뎌 나갈 때는 매력이 이만큼 아래여도, 만족도는 이만큼 위 · n 한 해에 [이름난 학교로, 못 견뎌서, 한 학교에서]
const SCH_MV = { up: [0.8, 0.6, 1.8], out: [0.55, 75, 2.4], ov: 3.5, ez: 3, pm: 6, at: 8, ot: [5, 8], n: [6, 6, 2] };
// SCH_IV 이사장이 다른 학교 선생님에게 지원을 권할 확률 (성향마다 — 학교마다 한 해) · ok 받아들일 확률 [바탕, 매력 1점, 불만 1점, 아래, 위]
const SCH_IV = { tr: 0.08, st: 0.18, lo: 0.03, ag: 0.2, ql: 0.15, td: 0.14, sf: 0.05, lg: 0.08, ok: [0.15, 0.012, 0.008, 0.05, 0.7] };
// SCH_ALT 세계 교장이 바라는 수당 (성향마다) · 올릴 확률 p · 올린 뒤에도 남아야 하는 수지 (지출의 몫) m
const SCH_ALT = { tr: 1, st: 2, lo: 0, ag: 2, ql: 2, td: 1, sf: 1, lg: 1, p: 0.3, m: 0.015 };

// ── 수당 · 매력 ──
function schAl(sc) { return sc.al || 0; }
function schAlN(sc) { return SCH_AL.n[schAl(sc)]; }
// 교사들이 보는 학교: 명성 + 수당 + 만족도
function schAttr(s, sc) { return sc.fm + SCH_AL.at[schAl(sc)] + (schTs(s, sc) - 60) * 0.15 - (sc.br ? 20 : 0); }
function schAttrS(s) { const V = {}; for (const sc of Object.values(s.w.S)) V[sc.id] = schAttr(s, sc); return Object.values(s.w.S).sort((a, b) => V[b.id] - V[a.id] || (a.id < b.id ? -1 : 1)); }

// ── 만족도 ──
// 지금 형편이 가리키는 값의 몫 [[이름, 값] …] (합이 목표)
function schStP(s, sc) {
  const T = SCH_ST, r = ttR(s, sc), L = Object.values(r.ld).map(e => e[0] + e[1]), n = Math.max(1, L.length), ov = L.filter(v => v > TT.cap), av = L.reduce((a, b) => a + b, 0) / n;
  const wk = !L.length ? 0 : ov.length ? -Math.min(T.wk[6], T.wk[3] * Math.pow(ov.length / n, T.wk[4]) + T.wk[5] * ov.reduce((a, v) => a + v - TT.cap, 0) / n) : U.clamp((T.wk[0] - av) * T.wk[1], 0, T.wk[2]);
  let a = 0, w = 0; for (const e of sc.rm || []) { const z = e[0] === 'of' ? 2 : 1; a += e[1] * z; w += z; } const p = sc.pr && tcLive(s, sc, sc.pr[0]), pe = p ? (p.id === s.me ? lv(me(s), 'edu') : p.sk && p.sk.edu ? p.sk.edu[0] : 0) : 0;
  return [['업무', wk], ['교원 수당', SCH_AL.st[schAl(sc)]], ['교실', w ? U.clamp((a / w - T.rm[0]) * T.rm[1], T.rm[2], T.rm[3]) : 0], ['명성', U.clamp((sc.fm - T.fm[0]) * T.fm[1], T.fm[2], T.fm[3])], ['교장', p ? U.clamp((pe - T.pr[0]) * T.pr[1], T.pr[2], T.pr[3]) + (sc.pr[3] ? T.pr[4] : 0) + (sc.tl || 0) : 0]].concat(sc.np ? [['낙하산 소문', sc.np]] : []); // v430 (nepo.js)
}
function schStG(s, sc) { return SCH_ST.b + schStP(s, sc).reduce((a, e) => a + e[1], 0); }
function schTs(s, sc) { return sc.ts != null ? sc.ts : Math.round(U.clamp(schStG(s, sc), 0, 100)); }
function schTsUp(s, sc, d) { sc.ts = Math.round(U.clamp(schTs(s, sc) + d, 0, 100)); }
function schStW(v) { let w = ''; for (const [n, t] of SCH_ST.W) if (v >= n) w = t; return w; }
// 선생님 한 사람의 마음: 학교의 만족도 + 자기 업무 + 승진에서 밀린 일
function tcPmN(s, r) { return r.pq ? Math.max(0, r.pq[0] - Math.floor((schYr(s) - r.pq[1]) / 2)) : 0; }
function tcMood(s, sc, r) { const v = ttLd(s, sc, r.id).v, M = SCH_MV; return U.clamp(schTs(s, sc) + (v > TT.cap ? -(v - TT.cap) * M.ov : v && v <= 20 ? M.ez : 0) - tcPmN(s, r) * M.pm, 0, 100); }
// 처음 (새 세계 · 하던 저장): 상위 학교는 수당 '보통'에서, 만족도는 그때의 목표 값에서
function schStEnsure(s) { for (const sc of Object.values(s.w.S)) if (sc.ts == null) { if (sc.al == null && schTier(sc) === 3 && !sc.br) sc.al = 1; sc.ts = schTs(s, sc); } }
// 2월 (예산 다음 — 못 했으면 다음 달): 만족도가 목표 쪽으로 움직이고, 세계 교장이 수당을 정하고, 플레이어 교장에게 채용 창
function schStY(s, y) {
  const N = schMoStu(s, y - 1);
  npcSeeded(`${s.w.id}:sst:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      if (!schGrN(sc, y - 1)) continue; // v436: 아직 문을 열지 않은 학교
      const g = U.clamp(schStG(s, sc), 0, 105), t = schTs(s, sc), d = (g - t) * SCH_ST.mv; sc.ts = Math.round(U.clamp(t + (Math.abs(d) < 1 ? Math.sign(Math.round(g - t)) : d), 0, 100));
      if (sc.np) { sc.np = Math.ceil(sc.np * NP.dk); if (sc.np > -2) delete sc.np; } // v430
      if (sc.tl) { sc.tl = Math.round(sc.tl * 7.5) / 10; if (Math.abs(sc.tl) < 0.5) delete sc.tl; } if (!schPrMine(s, sc)) schAlAuto(s, sc, N[sc.id] || [0, 0, 0], y);
    }
  });
  tcHireQ(s, y);
}
// 수당 한 단계를 올리면 더 드는 한 해 돈 (만 원)
function schAlWon(s, sc, to) { return Math.round((SCH_AL.w[to] - SCH_AL.w[schAl(sc)]) * 12 * schPayY(s, sc, schYr(s)).n); }
function schAlAuto(s, sc, q, y) {
  const td = schTdP(s, sc), a = schAl(sc), w = SCH_ALT[td]; if (w == null || !sc.mo) return; const f = schPj(s, sc, q, { qy: y - 1 }), W = schMoW(sc);
  if (sc.ts >= 100 && a && (W === 0 || f.net < 0 || w < a)) { schAlSet(s, sc, a - 1); return; }
  if (a < 2 && !sc.br && (w > a || sc.ts < 45) && W >= (td === 'lo' || td === 'sf' ? 2 : 1) && f.net - schAlWon(s, sc, a + 1) >= (f.ex + schAlWon(s, sc, a + 1)) * SCH_ALT.m && U.chance(SCH_ALT.p)) schAlSet(s, sc, a + 1);
}
function schAlSet(s, sc, v) { const a = schAl(sc); if (v === a) return; if (v) sc.al = v; else delete sc.al; if (v > a) schTsUp(s, sc, SCH_AL.up); else { schTsUp(s, sc, -SCH_AL.dn); sc.tl = Math.max(-10, (sc.tl || 0) - 4); } schOpNews(s, sc, `교원 수당이 ${josa(SCH_AL.n[v], '으로')} ${v > a ? '올랐다' : '내렸다'}.`); }

// ── 옮기려는 선생님 ──
// 그해 옮기려는 까닭: 1 더 이름난 학교로 · 2 못 견뎌서 · 0 없음 (세계 번호 · 해 · 사람으로 정해져 몇 번을 물어도 같다)
function tcMvK(s, sc, r, y) {
  if (y - r.scy < TCA.mv[1] || y - r.by > SCH.th) return 0; const M = SCH_MV, h = hashN(`${s.w.id}:mvk:${y}:${r.id}`), a = (h % 1009) / 1009, b = (Math.floor(h / 1009) % 1009) / 1009, m = tcMood(s, sc, r);
  if (b < M.out[0] * Math.pow(U.clamp((M.out[1] - m) / M.out[1], 0, 1), M.out[2])) return 2; return tcMvC(s, r, y) && a < M.up[0] * (1 - M.up[1] * Math.pow(m / 100, M.up[2])) ? 1 : 0;
}
// 그 학교로 옮길 만한가 (g 까닭)
function tcMvFit(s, f, sc, g) { return !!f && f !== sc && (g === 2 ? schAttr(s, sc) >= schAttr(s, f) - SCH_MV.ot[0] && schTs(s, sc) >= schTs(s, f) + SCH_MV.ot[1] : schAttr(s, sc) >= schAttr(s, f) + SCH_MV.at); }

// ── 채용의 결정 ──
// 한 자리: L 지원자 [기록, 점수, 과목, 옮기려는 까닭] · me 플레이어의 점수 (지원했으면) · mid 3월이 아닌 때 (권유 없음) → { e 뽑힌 지원자, me 플레이어가 뽑혔나, rk 플레이어의 등수, n 지원자 수 }. 교장이 추천하고 이사장이 정한다 (teacher.js tcRec)
const TC_IVY = new Set(); // 이번 3월에 권유를 이미 한 학교
function tcHireP(s, sc, k, L, me, y, mid) {
  const A = L.map(e => [e[0], e[1] + U.normal(0, TCL.pk[2]), k, e]); let m = null; if (me != null) { m = [tcMePx(s, k), me + U.normal(0, TCL.pk[2]), k, null]; A.push(m); }
  const iv = mid ? null : tcInvite(s, sc, k, y, new Set(A.map(e => e[0].id))); if (iv) A.push(iv);
  if (!A.length) return { e: null, me: false, rk: 1, n: 0 }; const w = tcRec(s, sc, A, { h: 1 })[0];
  return { e: w === m ? null : w[3], me: !!m && w === m, rk: m ? 1 + A.filter(e => e[1] > m[1]).length : 1, n: A.length };
}
// 플레이어의 교사 기록 (아직 교사가 아니었으면 지금 특기로)
function tcMePx(s, k) { const r = tcMeR(s); if (r) return r; const x = me(s), o = {}; for (const q in x.sk) o[q] = [lv(x, q), 100]; return { id: s.me, by: x.by, g: x.g, th: [], sk: o }; }
// 붙을 가능성을 어림할 때 (teacher.js tcApO — 60번): 지원자마다 교장 · 이사장이 보는 덤을 미리 붙여 두고 겨룬다 [기록, 점수, 과목, 까닭, 교장의 덤, 이사장의 덤]
function tcSimL(s, sc, k, L) { const a = tcRecTd(s, sc), b = schOwTd(s, sc); return L.map(e => [e[0], e[1], k, e[3], a ? schTdPt(s, a, e[0], 0, 0, k) : 0, b ? schTdPt(s, b, e[0], 0, 0, k) : 0]); }
function tcSimD(s, sc, L, m) {
  let a = null, b = null, p = -Infinity, v = -Infinity, w = 0; for (const e of m ? L.concat([m]) : L) { const n = e[1] + U.normal(0, TCL.pk[2]); if (n + e[4] > p) { p = n + e[4]; a = e; w = n + e[5]; } if (n + e[5] > v) { v = n + e[5]; b = e; } }
  const x = a && b !== a && v > w && U.chance(tcRecP(s, sc, v - w)) ? b : a; return { e: x === m ? null : x, me: !!m && x === m };
}
// 이사장의 권유: 옮길 생각이 없던 다른 학교 선생님 하나 (학교마다 한 해 한 번까지)
let TC_IVF = {}; // 그해 학교마다 떠난 사람 수 (한 학교에서 두 명까지)
function tcInvite(s, sc, k, y, no) {
  if (schOwMe(s, sc)) return soInvite(s, sc, k, y, no); // v436: 플레이어 이사장이 권한 선생님 (schow.js)
  if (schPrMine(s, sc) && sc.owI && sc.owI[k]) { const b = soInvite(s, sc, k, y, no); if (b) return b; } // v439: 플레이어 교장이 권한 아는 사람 (tckn.js)
  const td = schOwTd(s, sc); if (!td || sc.br || !TCA.mv[4] || TC_IVY.has(sc.id) || !U.chance(SCH_IV[td] || 0)) return null; TC_IVY.add(sc.id); const P = SCH_IV.ok, my = tcOn(s) ? tcMySc(s) : null; let b = null;
  for (const f of Object.values(s.w.S)) { if (f === sc || f === my && schPrMine(s, f) || (TC_IVF[f.id] || 0) >= SCH_MV.n[2]) continue; const H = new Set(Object.values(f.dh || {}).map(e => e[0])); for (const i of f.T[k] || []) { const r = i && i !== s.me && tcLive(s, f, i); if (!r || no.has(i) || H.has(i) || y - r.scy < TCA.mv[1] || y - r.by > SCH.th) continue; const v = tcHSc(s, r, k) + schOwPt(s, sc, r, 0, 0, k); if (!b || v > b[4]) b = [r, tcHSc(s, r, k), k, null, v, f]; } }
  if (!b || !U.chance(U.clamp(P[0] + P[1] * (schAttr(s, sc) - schAttr(s, b[5])) + P[2] * (60 - tcMood(s, b[5], b[0])), P[3], P[4]))) return null; b[3] = [b[0], b[1], k]; b[1] += U.normal(0, TCL.pk[2]); b.iv = 1; return b;
}

// ── 플레이어 교장의 2월 채용 ──
// 다음 3월에 빌 정교사 자리 { 과목: 수 } (정년 · 정원이 바뀐 자리. 그 과목 기간제가 먼저 정교사가 된다)
function tcVac(s, sc, y) {
  const ck = Object.assign({}, sc.ck); for (const e in ck) if (+e < y - 2) delete ck[e]; ck[y] = 0; const c = Object.assign({}, sc, { ck }), stay = i => { const r = i && tcLive(s, sc, i); return !!r && y - r.by < SCH.ta[1]; }, gt = sc.gt && stay(sc.gt[0]), o = {}; let all = 0; for (const k in sc.T) all += sc.T[k].filter(stay).length;
  let left = schOfCap(sc) - all - (gt ? 1 : 0); for (const k of schTKs(sc)) { let n = schHireN(c, k) - (sc.T[k] || []).filter(stay).length; if (n > 0 && gt && sc.gt[1] === k) n--; n = Math.min(n, left); if (n > 0) { o[k] = n; left -= n; } } return o;
}
// 그 과목의 지원자 (n 빈자리): 우리보다 좋은 학교의 빈자리만큼 앞사람은 대개 그리로 간다. [사람, 갈래] — p 임용 합격 · m 옮김 · v 이사장의 권유
function tcHireL(s, sc, k, n, y, C, M) {
  const A = (C[k] || []).filter(e => !e[0].sct).map(e => [e[0], e[1], 'p']).concat((M[k] || []).filter(e => e[0].sct !== sc.id && tcMvOk(s, e[0], sc, e[3])).map(e => [e[0], e[1], 'm', e[3]])), b = k === 'study' ? tcSgB(s, sc) : null, at = schAttr(s, sc);
  for (const e of A) e[1] += (b ? b(tcCG(e[0], k)) : 0) + U.normal(0, TCL.pk[2]); A.sort((p, q) => q[1] - p[1] || (p[0].id < q[0].id ? -1 : 1));
  let V = 0; for (const z of Object.values(s.w.S)) if (z !== sc && !z.br && z.T[k] && schAttr(s, z) > at) V += Math.max(0, schHireN(z, k) - z.T[k].filter(i => { const r = i && tcLive(s, z, i); return r && y - r.by < SCH.ta[1]; }).length);
  const L = []; for (const e of A) { if (V > 0 && U.chance(0.75)) { V--; continue; } L.push(e); if (L.length >= Math.min(8, n + 3)) break; }
  const no = new Set(A.map(e => e[0].id)); if (sc.owI && s.people[sc.owI[k]] && !L.some(e => e[0].id === sc.owI[k])) no.delete(sc.owI[k]); /* v439: 다른 학교로 갈 뻔한 아는 사람도 권유하면 */ const iv = tcInvite(s, sc, k, y, no); if (iv) L.push([iv[0], iv[1], iv.kn ? 'k' : 'v']); return L.map(e => e[3] ? [e[0].id, e[2], e[3]] : [e[0].id, e[2]]);
}
// 플레이어의 눈: 보이는 [아래, 위] (스카우트 — 교직만 한 사람은 교육의 60%)
function tcEyeE(s) { const v = Math.max(lv(me(s), 'scout'), lv(me(s), 'edu') * 0.6); return 14 * (1 - coHHc(v)); }
function tcEyeR(s, r, k) { const v = tpTeach(r, k), e = tcEyeE(s), m = v + e * 0.5 * ldMis(s.me, r.id); return [Math.max(1, Math.round(m - e * 0.7)), Math.min(100, Math.round(m + e * 0.7))]; }
function tcHireQ(s, y) { const sc = tcPrMe(s) && !s.army ? tcMySc(s) : null; if (!sc || hasQ(s, 'tc_pr_hire') || sc.dlg && sc.dlg[1] && tcLive(s, sc, sc.vp) || !Object.keys(tcVac(s, sc, y)).length) return; queueEv(s, 'tc_pr_hire', 0, { y }, true); }
const TC_HWY = { tr: '더 오래 가르칠 사람이라고 했다', st: '업계 경력을 높이 샀다', lo: '월급이 덜 드는 사람을 골랐다', ag: '업계에서 일한 경험을 높이 샀다', ql: '가르치는 실력이 더 낫다고 보았다', td: '업계 경험이 있는 젊은 사람을 원했다', sf: '더 믿을 만한 사람이라고 했다', lg: '오래 함께할 사람을 골랐다' }, TC_HKN = { p: '임용 합격', m: '옮기려는 선생님', v: '이사장이 권유', k: '권유한 아는 사람' };
function tcHireHTML(s, d) {
  const sc = tcMySc(s), ow = schOwR(s, sc), y = calY(s), N = {}; let on = 0; for (const k in sc.T) on += sc.T[k].filter(Boolean).length;
  return `<div class="cbp-who"><span>${U.esc(tcOwN(s, sc))}</span>${ow ? `<span>경영 성향 <b>${U.esc(WCO_TD[wcoTdOf(s, ow)])}</b></span>` : ''}<span>교원 수당 <b>${schAlN(sc)}</b></span><span>교사 만족도 <b>${schTs(s, sc)}</b></span></div>` + d.X.map((x, i) => {
    N[x.k] = (N[x.k] || 0) + 1; const t = d.X.filter(z => z.k === x.k).length;
    return `<div class="sec-h">${U.esc(srSkN(x.k))} 선생님${t > 1 ? ` ${N[x.k]}번째 자리` : ''}</div><table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>교과</th><th>가르치는 실력</th><th>업계</th><th>교직</th><th>평가</th><th>임용 시험</th><th>월급</th><th>지금</th><th></th></tr>${x.L.map(([id, w]) => { const r = s.w.P[id]; if (!r) return ''; const ot = d.X.some((z, j) => j !== i && z.v === id), e = tcEyeR(s, r, x.k), f = r.sct && s.w.S[r.sct], hb = tcHbL(s, r, x.k); return `<tr class="${x.v === id ? 'on' : ot ? 'off' : ''}"${ot ? '' : ` data-tchire="${i}" data-id="${U.esc(id)}"`}><td><b>${U.esc(srNm(r))}</b>${tcKnT(s, id)}</td><td>${y - r.by}</td><td>${U.esc(x.k === 'study' ? tcSM(x.k, r) : srSkN(x.k))}</td><td>${e[0] === e[1] ? e[0] : `${e[0]}~${e[1]}`}</td><td>${tcInd(s, r, tcCG(r, x.k)) ? `${Math.round(tcInd(s, r, tcCG(r, x.k)))}년` : '-'}</td><td>${tcYrs(s, r) ? `${tcYrs(s, r)}년` : '-'}</td><td>${r.te && r.te[4] != null ? r.te[4] : '-'}</td><td>${r.lc && r.lc[4] ? `${Math.round(r.lc[4])}점` : '-'}</td><td>${hb}호봉 ${fmtWon(TCJ.pay[0] + (hb - 1) * TCJ.pay[1])}</td><td>${U.esc(f ? `${f.n} 선생님` : tcKnJb(s, id))}</td><td>${TC_HKN[w]}</td></tr>`; }).join('')}<tr class="${x.v ? '' : 'on'}" data-tchire="${i}" data-id=""><td colspan="11">이사장에게 맡긴다</td></tr></table>`;
  }).join('');
}
function tcHbL(s, r, k) { return Math.min(TCJ.pay[2], 1 + tcYrs(s, r) + Math.floor(tcIndR(s, r, tcCG(r, k)) / TCJ.ind)); }
E({
  id: 'tc_pr_hire', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: '교사 채용', cond: (s, d) => tcPrMe(s) && !s.army && calY(s) === d.y && calM(s) === 1,
  init(s, d) {
    const sc = tcMySc(s), V = tcVac(s, sc, d.y); d.X = []; npcSeeded(`${s.w.id}:thl:${sc.id}:${d.y}`, () => { const C = tcCand(s, d.y), M = tcMvL(s, d.y), u = new Set(); TC_IVY.clear(); TC_IVF = {}; for (const k in V) { const L = tcHireL(s, sc, k, V[k], d.y, C, M); if (!L.length) continue; const S = L.slice().sort((a, b) => { const p = tcEyeR(s, s.w.P[a[0]], k), q = tcEyeR(s, s.w.P[b[0]], k); return q[0] + q[1] - p[0] - p[1]; }); for (let i = 0; i < Math.min(V[k], L.length); i++) { const v = S.find(e => !u.has(e[0])); if (v) u.add(v[0]); d.X.push({ k, L: S, v: v ? v[0] : null }); } } }); // 두 과목에 지원한 사람은 두 명단에 다 나온다 (켄고 검수)
    if (!d.X.length) d.skip = true;
  },
  text: () => '', html: (s, d) => tcHireHTML(s, d), form: () => [], submitT: () => '이사장에게 올린다', sim: () => ({}),
  submit(s, d) {
    const sc = tcMySc(s), o = [], Q = []; if (!sc) return { log: '' }; const O = tcOwN(s, sc), td = schOwTd(s, sc), got = new Set(); TC_IVF = {}; // 한 학교에서 두 명까지
    npcSeeded(`${s.w.id}:thd:${sc.id}:${d.y}`, () => {
      for (const x of d.X) {
        const b = x.k === 'study' ? tcSgB(s, sc) : null, L = x.L.map(e => s.w.P[e[0]]).filter(r => r && !got.has(r.id) && !(r.sct && (TC_IVF[r.sct] || 0) >= SCH_MV.n[2])).map(r => [r, tcHSc(s, r, x.k) + (b ? b(tcCG(r, x.k)) : 0) + U.normal(0, TCL.pk[2]), x.k]); if (!L.length) continue;
        const rec = x.v && L.some(e => e[0].id === x.v) ? x.v : null, w = tcRec(s, sc, L, rec ? { rec, h: 1 } : { own: 1, h: 1 })[0][0], nm = `${srSkN(x.k)} 선생님`; got.add(w.id); if (w.sct) TC_IVF[w.sct] = (TC_IVF[w.sct] || 0) + 1; Q.push([x.k, w.id].concat((x.L.find(e => e[0] === w.id) || [])[2] || []));
        o.push(!rec ? `${josa(O, '이가')} ${josa(nm, '으로')} ${josa(srNm(w), '을를')} 뽑았다.` : w.id === rec ? `${josa(O, '이가')} 추천을 받아들여 ${josa(nm, '으로')} ${josa(srNm(w), '을를')} 뽑았다.` : `${josa(O, '이가')} 추천한 ${srNm(s.w.P[rec])} 대신 ${josa(srNm(w), '을를')} ${josa(nm, '으로')} 뽑았다. ${TC_HWY[td] || ''}.`);
      }
    });
    if (Q.length) sc.hq = [d.y, Q]; return { log: o.concat(Q.length ? '3월에 부임한다.' : []).join(' ') };
  },
});
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-tchire]') : null, ev = t && S && S.pending; if (!ev || ev.id !== 'tc_pr_hire') return; ev.d.X[+t.dataset.tchire].v = t.dataset.id || null; const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop; el.innerHTML = tcHireHTML(S, ev.d); deIc(el); el.scrollTop = y; } });
// 3월 (자리를 채우기 앞): 2월에 정해진 사람이 부임한다. 그사이 다른 일이 생긴 사람의 자리는 여느 자리처럼 채운다
function tcHqIn(s, y, mv, lv) {
  for (const sc of Object.values(s.w.S)) {
    const Q = sc.hq; if (!Q) continue; delete sc.hq; if (Q[0] !== y) continue; TC_IVY.add(sc.id); // 권유는 한 해 한 번 (2월에 이미 했다)
    for (const [k, id, g] of Q[1]) { const r = s.w.P[id], n = schTN(sc, k), A = sc.T[k] = sc.T[k] || [], f = r && r.sct && s.w.S[r.sct]; let i = A.findIndex(x => !x); if (i < 0) i = A.length; if (!r || A.filter(Boolean).length >= n || tcOfFull(sc) || r.st === 2 || !tcPp(s, id) || milOn(s, id, r) /* v461 */ || y - r.by > SCH.th || (f ? f === sc || !(f.T[r.sck] || []).includes(id) : !tcFree(s, r))) continue; if (f) { if (g) mv[g - 1]++; lv[f.id] = (lv[f.id] || 0) + 1; tcMvOut(s, r, y); } A[i] = schTHire(s, sc, k, y, { [k]: [r] }, false, r).id; }
  }
}
