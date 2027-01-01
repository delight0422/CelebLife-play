// ───── v437 (14-9): 학교가 생기고 없어진다 (기획-v437.md) ─────
// 세계 사람도 학교를 세우고, 오래 적자인 학교는 신입생을 그만 뽑은 뒤 문을 닫는다. 플레이어 이사장은 학교를 세 곳까지 운영하고, 닫거나 다른 사람에게 넘긴다
//   문 닫은 학교의 기록은 s.w.S에서 빠져 s.w.SX로 간다 (줄인 기록 — 졸업생의 모교 · 교직 경력 · 옛 담임). 지금 있는 학교를 도는 곳은 s.w.S 그대로, 지난 일을 번호로 읽는 곳은 schRec (school.js)
//   학교 기록에 더한 칸: cls [문을 닫는 해 (그해 2월), 까닭 br 바닥난 재정 · lo 모자란 학생 · ow 이사장의 결정] 신입생을 더 뽑지 않는다 (schpl.js schDpNew · schDpTk) · brY 바닥난 채 지난 햇수 · loY 학생이 모자란 적자가 이어진 햇수 · foN 설립자 이름
//   SX에만: cl 닫은 해 · clW 까닭 · owL 마지막 이사장. s.w.cly 그해 문 닫기를 마친 해 · s.w.clc 햇수를 센 해 · s.w.nwy 세우기를 본 해 · s.soH [[학교, 맡긴 부모의 이름] …] 어린 자녀가 이을 학교
//   교사 기록 r.xcl 학교가 문을 닫아 임기를 못 채운 해 (teacher.js tcPrLast) · r.px [마지막 교장 일이 끝난 해, 그 뒤 이사장으로 지낸 햇수]
// SNW: on [세계 사람이 세우기, 문 닫기 (시험에서 끈다)] · lim 종류마다 [아래, 위] 한도 (위 한도는 세계 사람이 세울 때만) · p 한 해 확률의 바탕 · pm 그 끝 · exp 경력 · cn 나설 사람이 이만큼 있으면 그대로 (모자란 만큼 덜 세운다) · a 나이 · td 성향마다 나서는 정도
//   br 바닥난 채 몇 해면 신입생을 못 뽑는가 · lo { f 정원의 이만큼도 안 차고, y 몇 해 이어지면, p 성향마다 그해 접을 확률 } · ov 한 반에 이만큼까지 더 받는다 · fo 설립자가 자기 학교 교장 후보일 때의 점수 · nm 닫은 학교의 이름을 다시 쓰기까지
const SNW = {
  on: [1, 1], lim: { mus: [4, 9], act: [4, 9], brd: [2, 5], ani: [2, 5], com: [2, 5], fl: [2, 5] }, p: 0.065, pm: 0.25, exp: 15, cn: 10, a: [45, 70],
  td: { tr: 1.2, st: 1.2, lo: 0.6, ag: 1.5, ql: 1, td: 1, sf: 0.6, lg: 1 }, br: 4, lo: { f: 0.5, y: 6, p: { lo: 0.5, sf: 0.4, ag: 0.15, tr: 0.12, lg: 0.12 }, p0: 0.25 }, ov: 6, fo: 3, nm: 30,
};
// SN_P 세계 설립자의 성향마다: t 규모의 무게 [60, 90, 120명] · d 학과 수 [처음, 끝] · ah 아트홀을 직접 지을 확률 · m 첫해 운영 자금 · f 처음 법인 돈 (SO.opm · SO.fd의 차례) · ch 싼 지역을 찾는다
const SN_P = {
  tr: { t: [2, 3, 1], d: [1, 2], ah: 0.2, m: 1, f: 1 }, st: { t: [1, 3, 2], d: [2, 3], ah: 0.6, m: 1, f: 1 }, lo: { t: [4, 1, 0], d: [1, 1], ah: 0, m: 0, f: 1, ch: 1 }, ag: { t: [1, 2, 3], d: [2, 3], ah: 0.5, m: 2, f: 1 },
  ql: { t: [2, 2, 1], d: [1, 2], ah: 0.5, m: 2, f: 2 }, td: { t: [2, 2, 1], d: [2, 3], ah: 0.3, m: 1, f: 1 }, sf: { t: [3, 2, 0], d: [1, 2], ah: 0.1, m: 2, f: 2, ch: 1 }, lg: { t: [2, 3, 1], d: [1, 3], ah: 0.3, m: 2, f: 2 },
};
const SN_W = { br: '재정이 바닥나서', lo: '학생이 모자라서', ow: '이사장의 결정으로' };

function snRel(s) { return soOn(s) || tcOn(s) || !!meSchNow(s) || age(s) >= 12 && age(s) <= 15; } // 학교 일에 닿아 있는 동안만 다른 학교의 소식이 온다
function snNews(s, x) { if (snRel(s)) addLog(s, `🏫 ${x}`, 'career'); }
function snCnt(s, ty) { return Object.values(s.w.S).filter(sc => sc.ty === ty && !sc.cls).length; }
function snFlush(s) { TC_AP = null; SO_AP.k = ''; DMQ_C.delete(s.w); SCH_LM.delete(s.w); ttMoved(s); }

// ════════ 세계 사람이 세운다 (3월 — 선생님 자리를 정한 뒤) ════════
// 입시 경쟁 (지원 ÷ 모집) · 살림 (법인 돈을 뺀 한 해 수지 ÷ 지출) — 그 종류의 학교 모두에서
function snDem(s, ty, did) { let a = 0, n = 0; for (const sc of Object.values(s.w.S)) if (sc.ty === ty && sc.ad) for (const d of schDpNew(sc)) { const e = sc.ad[d.id]; if (e && (!did || d.id === did)) { a += e[3]; n += e[6] || schSeats(sc, d); } } return n ? a / n : 1; }
function snNet(e) { const x = e[4] + e[5] + e[6] + e[7] + (e[14] || 0); return (e[1] + e[2] + (e[15] || 0) - x) / Math.max(1, x); }
function snSur(s, ty) { const V = Object.values(s.w.S).filter(sc => sc.ty === ty && !sc.pu /* v506: 새로 세우는 사람은 사립의 살림을 본다 */ && sc.bk && sc.bk.length).map(sc => snNet(sc.bk[sc.bk.length - 1])); return V.length ? V.reduce((a, b) => a + b, 0) / V.length : 0; }
function snV(s, ty) { const [a, b] = SNW.lim[ty], n = snCnt(s, ty); return n >= b ? 0 : U.clamp((snDem(s, ty) - 1) / 1.5, 0, 1.5) * U.clamp(0.5 + 3 * snSur(s, ty), 0, 1.5) * Math.pow(Math.min(1, (b - n) / (b - a)), 1.5); }
// 일한 햇수 (겹친 해는 한 번)
function snExp(r, y) { const I = [].concat(r.h || [], r.th || [], r.vh || [], r.ych || []).map(e => [e[0], e[1] || y]).sort((a, b) => a[0] - b[0]); let n = 0, end = -Infinity; for (const [a, b] of I) if (b > end) { n += b - Math.max(a, end); end = b; } return n; }
// 나설 사람: 업계나 교직에서 오래 일하고 지금 하는 일이 없는 사람 [[기록, 무게] …]
function snCand(s, y, ty, wide) {
  const o = [], [a0, a1] = wide ? [SNW.a[0] - 5, SNW.a[1] + 4] : SNW.a, K = new Set(SCH_TY[ty].d.flatMap(d => d.k).filter(k => k !== 'study'));
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by; if (r.st !== 1 && r.st !== 3 || a < a0 || a > a1 || r.m || !wcoFree(s, r) || kidNoSeat(s, r, WCO_J.xt) /* v468: 자녀는 플레이어가 할 수 있는 일만 */ || y - r.pf < GO.pf) continue;
    const n = snExp(r, y); if (n < SNW.exp) continue; o.push([r, (SNW.td[wcoTdOf(s, r)] || 1) * (0.5 + Math.min(40, n) / 20) * ([...K].some(k => r.sk[k] && r.sk[k][0] >= 50) ? 2 : 1)]);
  }
  return o;
}
// 지역: 사는 아이가 많고 다닐 수 있는 같은 종류의 학교가 적은 곳 (아끼는 사람은 싼 곳)
function snRg(s, ty, g, P) { const n = Object.values(s.w.S).filter(x => x.ty === ty && !x.cls && coDistAB(g, x.rg) <= 1).length; return REGION_BY[g].w / (1 + 1.5 * n) / (P.ch ? CO_LOC[g].rent : 1); }
function snPlan(s, r, ty, y) {
  const P = SN_P[wcoTdOf(s, r)] || SN_P.td, q = U.clamp(snDem(s, ty), 0.2, 1.5), t = U.wpick([1, 2, 3], i => P.t[i - 1] * Math.pow(q, i - 1) + 0.01) /* 지원이 적은 종류는 작게 */, D0 = SCH_TY[ty].d, D = [], n = U.clamp(U.int(...P.d), 1, Math.min(D0.length, t + 1)), rg = U.wpick(CO_LOC_ORD, g => snRg(s, ty, g, P));
  while (D.length < n) D.push(U.wpick(D0.filter(d => !D.includes(d.id)), d => 0.2 + snDem(s, ty, d.id)).id);
  const d = { ty, t, rg, D, R: {}, ft: '', ah: U.chance(P.ah) ? 'own' : '', m: P.m, f: P.f, fm: Math.min(SO.fm[2], Math.round(snExp(r, y) / 10)), n: soName(s, ty) }, FT = [...new Set(soDpL(d).flatMap(x => x.k))].filter(k => k !== 'study');
  if (FT.length && U.chance(0.6)) d.ft = U.pick(FT); soAh(s, d); return d;
}
function snFound(s, ty, y) {
  let C = snCand(s, y, ty); if (!C.length) C = snCand(s, y, ty, 1); if (!C.length) return null; // 나설 사람이 없으면 다음 해에
  const r = U.wpick(C, e => e[1])[0], d = snPlan(s, r, ty, y), sc = soBuild(s, d, { fo: r.id, foN: srNm(r) }, sc => schOwSit(s, sc, r, y));
  snNews(s, `${josa(srNm(r), '이가')} ${REGION_BY[sc.rg].n}에 ${josa(sc.n, '을를')} 세운다. ${sc.op - 1}년 11월에 첫 입시를 하고 ${sc.op}년 3월에 문을 연다.`); return sc;
}
// 해마다 한 번: 아래 한도 밑인 종류는 꼭 한 곳씩, 아니면 모두 더해 한 해 한 곳까지
function schNewY(s, y) {
  if (!SNW.on[0] || !s.w.sf || !s.w.tcv || s.w.ay == null) return;
  npcSeeded(`${s.w.id}:snw:${y}`, () => {
    const T = Object.keys(SNW.lim), lack = T.filter(ty => snCnt(s, ty) < SNW.lim[ty][0]); for (const ty of lack) snFound(s, ty, y); if (lack.length) return;
    const V = T.map(ty => { const v = snV(s, ty); return v > 0 ? v * Math.min(1, snCand(s, y, ty).length / SNW.cn) : 0; }), v = V.reduce((a, b) => a + b, 0); if (v > 0 && U.chance(Math.min(SNW.pm, SNW.p * v))) snFound(s, U.wpick(T, ty => V[T.indexOf(ty)]), y);
  });
}

// ════════ 신입생을 그만 뽑고 문을 닫는다 (2월 — 졸업 · 명성 · 돈 셈 뒤, 평가 · 예산 앞) ════════
// 닫는 해: 이미 붙은 학생이 한 해를 다닌 뒤 (마지막 입시 s.w.ay로 들어온 학년이 2학년이 되기 앞)
function snClsY(s) { return (s.w.ay != null ? s.w.ay : calY(s) - 1) + 2; }
function snLeft(s, sc) { return Object.values(s.w.S).some(x => x !== sc && x.ty === sc.ty && !x.cls && schGrN(x, schYr(s)) > 0); } // 학생을 받아 줄 같은 종류의 학교
function snStop(s, sc, why) {
  sc.cls = [snClsY(s), why]; delete sc.nx; delete sc.owI; snAppOff(s, sc.id); snFlush(s);
  schOpNews(s, sc, `${SN_W[why]} 신입생을 더 뽑지 않는다. ${sc.cls[0]}년 2월에 3학년이 졸업하면 문을 닫는다.`);
}
function snBackOk(s, sc) { return !!sc.cls && !sc.br && !(s.w.ay != null && s.w.ay >= sc.cls[0] - 1); } // 뽑지 않는 입시가 지나기 앞까지
function snBack(s, sc) { delete sc.cls; delete sc.brY; delete sc.loY; snFlush(s); }
function schShutY(s, y) {
  if (!SNW.on[1]) return;
  const S = () => Object.values(s.w.S);
  for (const sc of S()) if (sc.cls && sc.cls[0] <= y) npcSeeded(`${s.w.id}:snx:${sc.id}`, () => snShut(s, sc, y));
  if (s.w.clc !== y) {
    s.w.clc = y;
    npcSeeded(`${s.w.id}:snc:${y}`, () => {
      for (const sc of S()) {
        const e = (sc.bk || []).slice(-1)[0], u = U.fl(0, 1), my = schOwMe(s, sc); if (sc.cls || sc.pu /* v506: 공립은 문을 닫지 않는다 */ || !sc.mo || !e || e[0] !== y) continue;
        if (sc.br) sc.brY = (sc.brY || 0) + 1; else delete sc.brY; if (!my && schGrN(sc, y - 1) > 2 && snNet(e) < 0 && e[9] < schSz3(sc, y - 1) * SNW.lo.f) sc.loY = (sc.loY || 0) + 1; else delete sc.loY;
        const why = sc.brY >= SNW.br ? 'br' : sc.loY >= SNW.lo.y && snCnt(s, sc.ty) > SNW.lim[sc.ty][0] && u < (SNW.lo.p[schOwTd(s, sc)] || SNW.lo.p0) ? 'lo' : ''; if (!why || !snLeft(s, sc)) continue;
        snStop(s, sc, why); if (my && !soAway(s)) queueEv(s, 'so_cls', 0, { sc: sc.id }, true);
      }
    });
  }
}
// 1 · 2학년 (입학한 해로 고른다)을 같은 종류의 다른 학교로 { n 옮긴 학생, g 일반고로 간 학생, me 플레이어 }
//   받을 반: 그 학년에 같은 학과의 반 (없으면 특기가 겹치는 학과). 다닐 수 있는 거리거나 기숙사에 빈 방. 자리가 넉넉하고 이름이 비슷한 학교로
function snMove(s, sc, y) {
  const C = {}, Q = {}, L = [], T = {}, S = Object.values(s.w.S).filter(x => x !== sc && x.ty === sc.ty && !x.cls), o = { n: 0, g: 0, me: null }; if (tpOn(s)) for (const r of s.tp.L) if (r.hs) T[r.id] = r;
  schEach(s, (r, id) => {
    const h = r.hs; if (h[2] <= y - 3 || r.st === 2) return; if (h[0] === sc.id) { L.push([r, id]); return; }
    if (h[4]) { const k = `${h[0]}.${h[1]}.${h[2]}`, c = C[k] = C[k] || {}; c[h[4]] = (c[h[4]] || 0) + 1; } if (schDmIn(s, r, s.w.S[h[0]])) Q[h[0]] = (Q[h[0]] || 0) + 1;
  });
  const v = r => r.hs[7] || 0; L.sort((a, b) => v(b[0]) - v(a[0]) || (a[1] < b[1] ? -1 : 1)); // 성적이 좋은 학생부터
  for (const [r, id] of L) {
    const h = r.hs, d0 = SCH_D[h[1]], rg = schRgOf(s, r), find = same => { const O = []; for (const x of S) { const far = schFar(rg, x); if (far && !(x.dm && schDmZ(x) > (Q[x.id] || 0))) continue; for (const d of schDpL(x)) {
      if (same ? d.id !== h[1] : d.id === h[1] || !d0 || !d.k.some(k => k !== 'study' && d0.d.k.includes(k))) continue; const c = C[`${x.id}.${d.id}.${h[2]}`]; if (!c) continue;
      const g = Object.keys(c).sort((a, b) => c[a] - c[b] || a - b)[0], room = x.cs + SNW.ov - c[g]; if (room > 0) O.push({ x, d, far, c, g, w: room * Math.exp(-Math.abs(x.fm - sc.fm) / 20) }); } } return O; };
    let O = h[4] ? find(true) : []; if (!O.length && h[4]) O = find(false); const e = O.length ? U.wpick(O, z => z.w) : null, me1 = id === s.me;
    if (e) { const nh = h.slice(); nh[0] = e.x.id; nh[1] = e.d.id; nh[4] = +e.g; e.c[e.g]++; if (e.far) Q[e.x.id] = (Q[e.x.id] || 0) + 1; schHsAll(s, id, nh, T[id]); o.n++; }
    else { for (const x of [r, T[id], s.people[id], s.w.P[id]]) if (x) delete x.hs; o.g++; }
    if (me1) { s.edu.hs = e ? `${e.x.n} ${e.d.n}` : '일반고'; s.edu.hsBonus = e ? e.d.k.filter(k => k !== 'study') : null; o.me = { n: sc.n, d0: h[1], to: e ? e.x.id : '', d: e ? e.d.id : '', g: y - h[2] + 1, c: e ? +e.g : 0, dm: e && e.far ? 1 : 0 }; }
  }
  return o;
}
// 플레이어가 가르치던 재학생: 옮기기 앞에 옛 제자로 적고, 가르친 학교를 남긴다 (옮긴 뒤에는 hs가 새 학교 · 일반고로 가면 없다)
function snMeAl(s, sc) {
  if (!tcOn(s) || s.army || tcMeR(s).sct !== sc.id) return; tcAlKeep(s); const M = s.tracks.teacher.am || {};
  for (const id in M) { const r = tcAlP(s, id); if (r && r.hs && r.hs[0] === sc.id && !tcAlGrad(s, r)) M[id].s = sc.id; }
}
// 선생님 · 교감 · 교장의 일이 끝난다 (곧바로 그해 채용의 후보가 된다 — tcopen.js tcApPool · teacher.js tcPrF)
function snStaff(s, sc, y, vd) { // vd 설립 취소 (폐교가 아니다)
  let n = 0; const m = tcOn(s) && tcMeR(s).sct === sc.id ? tcMeR(s) : null;
  if (m) { const pr = schPrMine(s, sc), yr = y - m.scy, p = tcPosN(s); if (pr) m.xcl = y; const H = JSON.stringify(sc.hr || null); tcMeEnd(s, '학교가 문을 닫음'); if (sc.hr) sc.hr = JSON.parse(H); /* 반을 맡은 기록은 그대로 */ m.th[m.th.length - 1][1] = y; /* 2월까지 다 가르친 해 (세계 선생님과 같게) */ if (!s.army) queueEv(s, 'tc_shut', 0, { n: sc.n, p, yr }, true); else addLog(s, `🏫 ${josa(sc.n, '이가')} 문을 닫아 ${p} 일이 끝났다.`, 'career'); }
  const g = sc.gt && sc.gt[0], pr = sc.pr && sc.pr[0], I = new Set([pr, sc.vp, g].concat(Object.values(sc.T || {}).flat()).filter(i => i && i !== s.me));
  for (const id of I) {
    const r = s.w.P[id]; if (!r || r.sct !== sc.id) continue; n++; const role = id === pr ? 5 : id === sc.vp ? 4 : id === g ? 1 : 0, off = r.st === 2 || !tcPp(s, id); /* v439 */
    if (role === 1 && !off) { tcGtOut(s, r, sc.gt[1], sc.gt[3], y); continue; } if (r.tp && !off) { tcTpEnd(s, r, y); continue; } /* v507 */ schTEnd(s, r, r.st === 2 && r.dy ? r.dy : y, !off, role); if (role === 5 && !vd) r.xcl = y;
  }
  return n;
}
const SN_K = ['id', 'n', 'ty', 't', 'rg', 'y0', 'fm', 'op', 'fo', 'foN', 'gn', 'gd', 'pc', 'pl', 'au', 'ph', 'hr', 'prH', 'od']; // 문 닫은 뒤에도 남는 칸
function snShut(s, sc, y) {
  const my = schOwMe(s, sc), r = schOwR(s, sc), nm = my ? me(s).name : r ? srNm(r) : '', sit = snRel(s); snMeAl(s, sc); const K = snMove(s, sc, y), tn = snStaff(s, sc, y);
  for (const k of (sc.pa || []).slice()) schPaEnd(s, sc, k, 5, y);
  if (my) { const w = Math.max(0, Math.round(sc.mo[0] + sc.mo[1])), to = snLOff(s, sc, y, w); milestone(s, `${age(s)}세에 ${josa(sc.n, '이가')} 문을 닫았다.`); if (!soAway(s)) queueEv(s, 'so_shut', 0, { n: sc.n, gn: sc.gn || 0, k: K.n, g: K.g, tn, w, to, y0: sc.y0, y, why: sc.cls ? sc.cls[1] : 'ow' }, true); }
  else if (r && r.ps && r.ps[4] === sc.id) wPosEndR(s, r, y, false);
  const X = {}; for (const k of SN_K) if (sc[k] != null) X[k] = sc[k]; X.fm = Math.round(sc.fm); X.cl = y; X.clW = sc.cls ? sc.cls[1] : 'ow'; X.owL = nm; (s.w.SX = s.w.SX || {})[sc.id] = X; delete s.w.S[sc.id]; snPurge(s, sc.id);
  if (K.me) queueEv(s, 'hs_move', 0, K.me, true); if (sit) addLog(s, `🏫 ${josa(sc.n, '이가')} ${SN_W[X.clW]} 문을 닫았다. 학생 ${K.n}명은 다른 학교로 옮겼다${K.g ? `, ${K.g}명은 일반고로 갔다` : ''}.`, 'career');
}
// 남은 돈을 받을 다른 내 학교 (문을 닫지 않는 곳부터)
function snTo(s, sc) { return soMine(s).filter(x => x !== sc).sort((a, b) => (a.cls ? 1 : 0) - (b.cls ? 1 : 0) || (a.cls ? b.cls[0] - a.cls[0] : 0))[0]; }
// 플레이어의 이사장 목록에서 뺀다. 남은 돈 (w)은 다른 내 학교의 법인으로 → 그 학교 이름
function snLOff(s, sc, y, w) {
  const t = s.tracks.schown; if (!t) return ''; t.L = t.L.filter(i => i !== sc.id); const o = snTo(s, sc); if (o && w > 0) { o.mo[1] += w; if (o.go) o.go.m += w; /* 교장의 성과가 아니다 */ }
  if (!t.L.length && t.st === 'active') { snPx(s, y); t.st = 'ended'; t.endNote = `${sc.n} 이사장`; } return o ? o.n : '';
}
// 이사장으로 지낸 햇수는 '교장을 지낸 지 몇 해'에서 뺀다 (teacher.js tcPrLast)
function snPx(s, y) { const r = tcMeR(s), e = r && (r.th || []).filter(x => x[5] === 5).pop(), t = s.tracks.schown; if (!e || !t) return; r.px = [e[1], (r.px && r.px[0] === e[1] ? r.px[1] : 0) + Math.max(0, y - Math.max(t.y0, e[1]))]; }
// 신입생을 뽑지 않는 학교 · 없어진 학교를 플레이어의 고등학교 지원서에서 뺀다
function snAppOff(s, id) { const a = s.edu && s.edu.app; if (a && a.r == null && a.P) a.P = a.P.filter(x => x && x[0] !== id); /* 1지망을 비워 두면 빈 칸이 있다 */ }
// 없어진 학교의 번호를 남기지 않는다: 지원서 · 학교 지원과 예약 · 기다리는 자리와 결과 · 제휴 신청 · 줄 선 창
function snPurge(s, id) {
  snAppOff(s, id); const b = s.edu && s.edu.tc, w = s.w, at = q => String(q).split('.')[0] === id;
  if (b) { if (b.jb && b.jb.L) b.jb.L = b.jb.L.filter(q => !at(q)); if (b.of && at(b.of.q)) delete b.of; } if (s.apBook) s.apBook = s.apBook.filter(x => !String(x.id).startsWith(`tc_ap_${id}_`));
  if (w.tca) { for (const k of ['pr', 'vp']) if (w.tca[k] === id) delete w.tca[k]; } tcHrPurge(s, id); // v505 (tcpick.js)
  if (w.paPick && w.paPick.k) for (const k in w.paPick.k) w.paPick.k[k] = (w.paPick.k[k] || []).filter(x => x !== id); if (w.paPr && w.paPr.id === id) delete w.paPr;
  if (w.ca && w.ca.f && tpOn(s)) for (const r of s.tp.L) if (r.hs) for (const k in w.ca.f) { const e = w.ca.f[k][r.id]; if (e && e[0] === id) e[0] = r.hs[0]; }
  for (const q of s.queue) if (q.id === 'tc_hire' && q.d && q.d.R) q.d.R = q.d.R.filter(e => e[0] !== id);
  const KEEP = ['tc_pr_end', 'tc_gt_end', 'tc_ret', 'tc_shut', 'so_shut', 'hs_move']; s.queue = s.queue.filter(q => KEEP.includes(q.id) || !(q.d && (q.d.sc === id || q.id === 'sc_pa_pr' && q.d.id === id))); snFlush(s);
}
// 문을 열기 앞 (첫 입시 앞)이면 곧바로 없던 일로
function snVoidOk(s, sc) { return !sc.cls && !!sc.op && s.w.ay != null && s.w.ay < sc.op - 1; }
function snVoid(s, sc) { const y = schYr(s), w = Math.max(0, Math.round(sc.mo[0] + sc.mo[1])); snStaff(s, sc, y, 1); const to = snLOff(s, sc, calY(s), w); for (const k of (sc.pa || []).slice()) schPaEnd(s, sc, k, 5, calY(s), null, true); delete s.w.S[sc.id]; snPurge(s, sc.id);
  for (const L of [s.w.P, s.people]) for (const k in L) { const r = L[k]; if (r.th && r.th.some(e => e[4] === sc.id)) { r.th = r.th.filter(e => e[4] !== sc.id); if (!r.th.length) delete r.th; } } // 문을 열지 않은 학교의 경력은 남기지 않는다
  return to; }

// ════════ 이사장 자리 넘기기 ════════
function snPast(s, r) { const e = (r.th || []).slice(-1)[0], h = (r.h || []).slice(-1)[0], T = h && s.w.T && s.w.T[h[2]]; return e ? ldPast(s, r) : T ? `${T.n} 활동` : (r.vh || []).length ? '버츄얼 아이돌 활동' : (r.ych || []).length ? '크리에이터 활동' : ldPast(s, r); }
function snHandL(s, sc) { // 교장을 지낸 사람 · 업계에서 물러난 사람 · 경영인 (school 이사장의 뒤를 잇는 사람과 같은 갈래 — schop.js schOwCand)
  const C = schOwCand(s, sc, calY(s)).map(L => L.slice().sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1))), o = [], q = [3, 3, 2]; C.forEach((L, i) => L.splice(0, q[i]).forEach(e => o.push(e[0].id))); for (const L of C) while (L.length && o.length < SO.n) o.push(L.shift()[0].id); return [...new Set(o)].slice(0, SO.n);
}
function snHand(s, sc, r) {
  const y = calY(s); for (const k of ['owA', 'owI', 'owG', 'owR', 'owN', 'owCo', 'prW']) delete sc[k]; snLOff(s, sc, y, 0); schOwSit(s, sc, r, y);
  s.queue = s.queue.filter(q => !(q.d && q.d.sc === sc.id && /^so_/.test(q.id))); snFlush(s); milestone(s, `${age(s)}세에 ${sc.n} 이사장 자리를 ${srNm(r)}에게 넘겼다.`);
}
E({
  id: 'so_hand', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${(schRec(s, d.sc) || {}).n || ''} 이사장 자리 넘기기`, cond: (s, d) => schOwMe(s, s.w.S[d.sc]) && !s.w.S[d.sc].cls,
  init(s, d) { d.C = snHandL(s, s.w.S[d.sc]); if (!d.C.length) { d.skip = true; toast('지금 맡을 사람이 없어요'); return; } d.v = d.C[0]; },
  text: () => '', html: (s, d) => { const y = calY(s); return `<table class="hsa-t tt-t tt-te"><tr><th>이름</th><th>나이</th><th>지난 일</th><th>일한 햇수</th><th>사업</th><th>교육</th><th>경영 성향</th></tr>${d.C.map(id => { const r = s.w.P[id], q = k => r.sk && r.sk[k] ? Math.floor(r.sk[k][0]) : '-'; return r ? `<tr class="${d.v === id ? 'on' : ''}" data-so="pr:${U.esc(id)}"><td><b>${U.esc(srNm(r))}</b></td><td>${y - r.by}</td><td>${U.esc(snPast(s, r))}</td><td>${snExp(r, y) || '-'}</td><td>${q('biz')}</td><td>${q('edu')}</td><td>${U.esc(WCO_TD[wcoTdOf(s, r)])}</td></tr>` : ''; }).join('')}</table>`; },
  form: () => [], submitT: () => '넘긴다', cancel: () => '이사장 자리를 넘기지 않기로 했다.', sim: () => ({}),
  submit(s, d) { const sc = s.w.S[d.sc], r = s.w.P[d.v]; if (!schOwMe(s, sc) || sc.cls) return { err: '넘길 수 없는 학교예요' }; if (!r || r.st === 2 || r.ps || r.sct || s.people[r.id]) return { err: '그사이 다른 자리로 갔어요' }; snHand(s, sc, r); return { log: `${sc.n} 이사장 자리를 ${srNm(r)}에게 넘겼다.` }; },
});
E({
  id: 'so_cls', cat: '학교', tag: 'career', keepPop: true, title: (s, d) => `${(schRec(s, d.sc) || {}).n || ''} 신입생 모집 중단`, cond: (s, d) => { const sc = s.w.S[d.sc]; return schOwMe(s, sc) && !!sc.cls; },
  text: (s, d) => { const sc = s.w.S[d.sc]; return `${josa(sc.n, '은는')} 재정이 바닥난 채 ${SNW.br}년이 지나 신입생을 더 뽑지 못한다. ${sc.cls[0]}년 2월에 3학년이 졸업하면 문을 닫는다.\n\n학교 돈 ${spWon(sc.mo[0])} · 법인 돈 ${spWon(sc.mo[1])} · 한 해 지출 ${spWon(sc.mo[2])}\n${sc.cls[0] - 1}년 10월까지 재정이 나아지면 거둘 수 있다.`; },
  ch: () => [{ t: '확인', f: () => '' }],
});
E({
  id: 'so_shut', cat: '학교', tag: 'career', keepPop: true, title: (s, d) => `${josa(d.n, '이가')} 문을 닫았다`, cond: () => true,
  text: (s, d) => `${d.y0}년에 세운 ${josa(d.n, '이가')} ${d.y}년 2월에 문을 닫았다.\n\n졸업생 ${d.gn}명\n다른 학교로 옮긴 학생 ${d.k}명${d.g ? ` · 일반고로 간 학생 ${d.g}명` : ''}\n떠난 선생님 ${d.tn}명${d.to && d.w ? `\n남은 돈 ${josa(spWon(d.w), '은는')} ${d.to} 법인으로 옮겼다` : ''}`,
  ch: (s, d) => [{ t: '교문을 닫는다', f: () => `${josa(d.n, '이가')} 문을 닫았다.` }],
});
E({
  id: 'tc_shut', cat: '학교', tag: 'career', keepPop: true, title: '학교가 문을 닫았다', cond: () => true,
  text: (s, d) => `${josa(d.n, '이가')} 문을 닫았다. ${d.p}${d.yr > 0 ? `으로 지낸 ${d.yr}년이` : ' 일이'} 끝났다.`, ch: (s, d) => [{ t: '학교를 떠난다', f: () => `${josa(d.n, '을를')} 떠났다.` }],
});
E({
  id: 'hs_move', cat: '학교', keepPop: true, title: '전학', cond: () => true,
  text: (s, d) => { const x = d.to && s.w.S[d.to], D = SCH_D[d.d]; return x && D ? `${josa(d.n, '이가')} 문을 닫아 ${josa(x.n, '으로')} 옮긴다.\n\n${D.d.n} ${d.g}학년 ${d.c}반${d.d !== d.d0 ? ' (다니던 학과가 없다)' : ''}\n${SR_TIER[schTier(x)]} 학교 · 명성 ${Math.round(x.fm)} · ${srRg(x.rg)}${d.dm ? '\n기숙사에서 산다' : ''}` : `${josa(d.n, '이가')} 문을 닫았다. 옮길 수 있는 학교가 없어 일반고에 다닌다.`; },
  ch: (s, d) => [{ t: '새 학교로 간다', f: s => { const x = d.to && s.w.S[d.to]; return `${josa(x ? x.n : '일반고', '으로')} 전학했다.`; } }],
});

// ════════ 어린 자녀의 예약 ════════
function snHeirL(s) { return (s.soH || []).map(e => [s.w.S[e[0]], e[1]]).filter(e => e[0] && !e[0].cls && !schOwMe(s, e[0])).slice(0, Math.max(0, SO.max - soMine(s).length)); }
function snHeirNo(s) { return tcOn(s) ? !!s.soHt : !!jobBlock(s, 'schown'); } // v440: 교사로 남기로 했거나 (학교를 떠나면 다시 묻는다), 같이 할 수 없는 일을 하는 동안은 묻지 않는다
function snMonth(s) { if (!s.soH || soAway(s) || age(s) < 19 || snHeirNo(s)) return; if (!snHeirL(s).length) { delete s.soH; return; } if (!hasQ(s, 'so_heir')) queueEv(s, 'so_heir', 0, {}, true); }
E({
  id: 'so_heir', cat: '학교', tag: 'career', keepPop: true, title: '이사장 자리', cond: s => !soAway(s) && !snHeirNo(s) && snHeirL(s).length > 0,
  text: s => { const L = snHeirL(s); return `${L[0][1]}의 뒤를 이을 수 있다.${tcOn(s) ? ' 이사장이 되려면 학교 일을 그만둬야 한다.' : ''}\n\n${L.map(([sc]) => `${sc.n} — ${SCH_TY[sc.ty].n} · 명성 ${Math.round(sc.fm)} · 지금 이사장 ${schOwR(s, sc) ? srNm(schOwR(s, sc)) : '없음'}`).join('\n')}`; },
  ch: s => [
    { t: tcOn(s) ? `${josa(tcUp(s) || '교사', '을를')} 그만두고 이사장 자리를 잇는다` : '이사장 자리를 잇는다', f: s => { if (tcOn(s)) tcMeEnd(s, '이사장 취임'); delete s.soHt; s.everSuccess = true; /* v440: 보수가 없는 이사장도 '현실의 벽'에 걸리지 않게 */ const L = snHeirL(s), y = calY(s), t = soTrk(s); soTcOff(s); delete s.soH; for (const [sc] of L) { const r = schOwR(s, sc); if (r && r.ps && r.ps[4] === sc.id) wPosEndR(s, r, y, false); sc.ow = [s.me, y]; delete sc.rl; sc.owR = SO.tr[1]; t.L.push(sc.id); if (sc.pr && npFam(s, sc.pr[0])) soOut(s, sc); /* v439: 이사장의 가족은 교장이 되지 못한다 */ } snFlush(s); const n = L.map(e => e[0].n).join(' · '); milestone(s, `${age(s)}세에 ${n} 이사장이 되었다.`); return `${n} 이사장이 됐다.`; } },
    tcOn(s) ? { t: `${josa(tcUp(s) || '교사', '으로')} 계속 일한다`, h: '학교를 떠나면 다시 정할 수 있다', no: 1, f: s => { s.soHt = 1; return `${josa(tcUp(s) || '교사', '으로')} 계속 일하기로 했다.`; } } : { t: '지금 이사장에게 계속 맡긴다', no: 1, f: s => { delete s.soH; delete s.soHt; return '이사장 자리를 잇지 않기로 했다.'; } },
  ],
});

// ════════ 화면 ════════
// 이사장의 개요 탭 아래: 새 학교 · 넘기기 · 닫기
function snBar(s, sc) {
  const v = snVoidOk(s, sc), pw = s.pending ? '떠 있는 창을 먼저 정해야 한다' : '', no = pw || (snLeft(s, sc) ? '' : `학생을 받아 줄 ${josa(SCH_TY[sc.ty].n, '이가')} 없다`);
  return `<div class="tt-bar">${sc.cls ? soBtn('ok:back:0', '문 닫기 거두기', snBackOk(s, sc) ? pw : sc.br ? '재정이 바닥난 채로는 거둘 수 없다' : '이미 입시가 지났다') : v ? soBtn('ok:void:0', '설립 취소', pw) : soBtn('ok:shut:0', '학교 닫기', no)}${soBtn('hand', '이사장 자리 넘기기', sc.cls ? '문을 닫는 학교다' : '')}</div>`;
}
Object.assign(SO_OK, {
  shut: { n: () => '학교 닫기', x: (s, sc) => { const y = snClsY(s), o = snTo(s, sc); return `${josa(sc.n, '은는')} ${y - 1}년 11월 입시부터 신입생을 뽑지 않는다. ${y}년 2월에 3학년이 졸업하면 문을 닫고, 남은 학생은 다른 ${josa(SCH_TY[sc.ty].n, '으로')} 옮긴다.\n\n남은 돈은 ${o ? `${o.n} 법인으로 간다` : '돌려받지 못한다'}. ${y - 1}년 10월까지 거둘 수 있다.`; }, ok: (s, sc) => !sc.cls && !snVoidOk(s, sc) && snLeft(s, sc) && !s.pending, f: (s, sc) => { snStop(s, sc, 'ow'); schTsUp(s, sc, -6); return `${josa(sc.n, '을를')} 닫기로 했다. ${sc.cls[0]}년 2월에 문을 닫는다.`; } },
  back: { n: () => '문 닫기 거두기', x: (s, sc) => `${josa(sc.n, '은는')} 다시 신입생을 뽑는다.`, ok: (s, sc) => snBackOk(s, sc) && !s.pending, f: (s, sc) => { snBack(s, sc); return `${sc.n} 문을 닫지 않기로 했다. 11월에 신입생을 뽑는다.`; } },
  void: { n: () => '설립 취소', x: (s, sc) => { const o = snTo(s, sc); return `${sc.n} 설립을 취소한다. 지은 건물은 정리하고, 남은 돈은 ${o ? `${o.n} 법인으로 간다` : '돌려받지 못한다'}.`; }, ok: (s, sc) => snVoidOk(s, sc) && !s.pending, f: (s, sc) => { const n = sc.n; snVoid(s, sc); return `${n} 설립을 취소했다.`; } },
});
// 검색 창: 문 닫은 학교 (학교 목록 맨 아래 접힌 칸 · 카드)
function snTag(s, sc) { return sc.cls ? `신입생을 뽑지 않음 · ${sc.cls[0]}년에 문 닫음` : sc.op > schYr(s) ? `${sc.op}년 3월 개교` : ''; }
function snXRow(x) { return srSRow(x, `${SCH_TY[x.ty].n} · ${srRg(x.rg)} · ${x.y0}~${x.cl}년`); }
function snListHTML(s) { const L = Object.values(s.w.SX || {}).sort((a, b) => b.cl - a.cl); return L.length ? `<details class="sr-ch"><summary class="sec-h">문 닫은 학교 <span class="n">${L.length}</span></summary><div class="pbn-list">${L.map(snXRow).join('')}</div></details>` : ''; }
function snXHTML(s, x) {
  const ty = SCH_TY[x.ty], pc = x.pc || [], gd = srLast(s, (x.gd || []).filter(e => e[2]), e => e[2]), W = { br: '재정이 바닥남', lo: '학생이 모자람', ow: '이사장의 결정' };
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏫</span><div><div class="pi-name">${U.esc(x.n)}</div><div class="pi-sub">${U.esc(`${ty.n} · 문 닫은 학교`)}</div></div></div>`
    + infoTable([['지역', srRg(x.rg) || '-'], ['문을 연 때', `${x.y0}~${x.cl}년`], ['문 닫은 까닭', W[x.clW] || '-']].concat(x.foN ? [['설립자', x.foN]] : [], x.owL ? [['마지막 이사장', x.owL]] : []).concat([['마지막 명성', `${x.fm} (${SR_TIER[schTier(x)]} 학교)`], ['학과', schDpL(x).map(d => d.n).join(' · ')], ['졸업생', `${x.gn || 0}명`]]));
  if (pc.some(Boolean)) h += srSec('대회 상') + `<p class="sr-p">${SR_PZ.map((n, i) => pc[i] ? `${n} ${pc[i]}` : '').filter(Boolean).join(' · ')}</p>`;
  if (gd.length) h += srSec('졸업 수석') + `<div class="pbn-list">${gd.map(e => srPRow(s, e[2], `${e[0]}년 졸업 (졸업생 ${e[1]}명)`)).join('')}</div>`; return h + '</div>';
}
