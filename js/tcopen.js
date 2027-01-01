// v507: 교사 채용 공고와 지원 (기획-v505.md의 v507 절)
//   사용자 (2027-01-01): "9월쯤 내년 신규 임용 과목/수 결정 후 공고->거기에 맞춰서 지원" · "공립을 한 학교로 보고 학교 2개까지만 지원 가능"
// 한 해: 9월 공고 (tcOpenM) → 9 · 10월 플레이어의 지원 (teacher.js tcApAdd) → 11월 1일 세계 사람의 지원 (tcApplyY) → 임용고시 (tcexam.js) → 2월에 정함 (tcpick.js — 지원한 사람 가운데서만) → 3월 부임
//   sc.hn [부임할 해, { 과목: 정교사 수 }, 1 기간제 (정원 밖 한 자리)도, { 과목: 줄인 수 }, 1 늦은 공고] — 공고한 수가 그해 정교사 자리의 전부다
//     늦은 공고: 9 · 10월에 공고하지 못한 학교 (그 뒤에 세운 학교)는 2월에 공고하고, 지원하지 않은 사람도 본다. 아무 학교도 공고하지 못한 해 (하던 저장의 첫해)는 2월에 공고와 지원을 함께
//   s.w.tap { y 부임할 해, A { 번호: [[과녁, 과목, 옮기려는 까닭 (정교사)] …] }, N { '과녁.과목': 지원자 수 } } — 한 사람의 지원은 모두 같은 교과 (필기가 하나다).
//     과녁은 사립 학교의 번호나 'pub' (공립은 통째로 한 곳). 한 사람이 두 곳까지, 한 곳에 과목 하나
// 공고 뒤에 빈 자리 (세상을 떠남 · 승진 · 옮김 · 지원자가 모자람): 정교사 자리에 기간제가 한 해 앉고 (r.tp) 다음 9월에 다시 공고한다. 그해 떨어진 지원자 → 자격증이 있는 사람 → 새 사람의 차례
//   r.tp 기간제가 되기 앞의 임용 준비 (lc — 계약이 끝나면 돌려준다) · 1 없었다. 플레이어는 tracks.teacher.gt 1도
// TCO: cr 붐비는 정도 (뽑는 한 사람에 지원자 한 명마다 깎는 점수) · nz 사람마다 다른 마음
const TCO = { cr: 1.2, nz: 9, gt: 12 }; // 한 사람이 지원하는 곳은 TCJ.ap (teacher.js)
function tcTg(sc) { return sc.pu ? 'pub' : sc.id; }
function tcTgN(s, t) { return t === 'pub' ? '공립 학교' : schRec(s, t).n; }
// 계약이 끝나는 대로 다른 자리에 갈 수 있는 기간제인지 (정원 밖 한 자리 sc.gt · 공고 뒤에 빈 자리 r.tp)
function tcGtOn(s, r) { const sc = r.sct && s.w.S[r.sct]; return !!sc && !!sc.gt && sc.gt[0] === r.id; }
function tcEndC(s, r) { return !!r.sct && r.st !== 2 && (!!r.tp || tcGtOn(s, r)) && tcPp(s, r.id) && !milOn(s, r.id, r); }
function tcLcR(r) { return r.lc || (Array.isArray(r.tp) ? r.tp : null); } // 임용 준비 (기간제로 일하는 동안에도)

// ── 공고 ──
function tcHnOk(sc, y) { return !(sc.cls && sc.cls[0] <= y) && !(sc.op > y); }
// 다음 3월에 빌 자리를 지금 센 것 { 과목: 수 } (정년 · 기간제가 앉은 자리 · 정원이 바뀐 자리)
function tcCntV(s, sc, y) { const o = {}; if (!tcHnOk(sc, y)) return o; const N = tcNxt(s, sc, y); let left = N.left; for (const k in N.n) { const n = Math.min(N.n[k], left); if (n > 0) { o[k] = n; left -= n; } } return o; }
function tcCntG(s, sc, y, V) { if (!TCJ.gt || sc.br || !tcHnOk(sc, y)) return 0; const N = tcNxt(s, sc, y), g = N.gt, out = !!g && y - g[2] + tcGtYrs(tcLive(s, sc, g[0]), sc.id) >= TCJ.gt; if (g && !out) return 0; return N.left + (out ? 1 : 0) - Object.values(V).reduce((a, n) => a + n, 0) > 0 ? 1 : 0; }
function tcOpenSc(s, sc, y, late) { const V = tcCntV(s, sc, y); sc.hn = [y, V, tcCntG(s, sc, y, V)]; if (late) sc.hn[3] = {}, sc.hn[4] = 1; else if (sc.br) { const W = tcCntV(s, Object.assign({}, sc, { br: 0 }), y), x = {}; for (const k in W) if (W[k] > (V[k] || 0)) x[k] = W[k] - (V[k] || 0); if (Object.keys(x).length) sc.hn[3] = x; } } // v511: 돈이 바닥나서 줄인 자리도 적는다
function tcHnV(s, sc, y) { const h = sc.hn; return h && h[0] === y ? h[1] : tcCntV(s, sc, y); } // 공고한 수 (공고 앞이면 지금 센 것)
function tcHnG(s, sc, y) { const h = sc.hn; return h && h[0] === y ? h[2] : tcCntG(s, sc, y, tcCntV(s, sc, y)); }
function tcCutN(sc, k, y) { const h = sc.hn; return h && h[0] === y && h[3] && h[3][k] || 0; } // 이사장이 줄인 자리에는 그해에 기간제도 두지 않는다
// 9월 (입학 요강 뒤 — 못 했으면 10월): 모든 학교가 공고한다. 플레이어가 정하는 학교는 창에서
function tcOpenM(s) {
  const y = calY(s) + 1; for (const sc of schAttrS(s)) {
    if (!sc.mo || !tcHnOk(sc, y) || sc.hn && sc.hn[0] === y) continue; tcOpenSc(s, sc, y); const ask = !!Object.keys(sc.hn[1]).length && !sc.pu; /* 공립의 수는 교육청이 빈자리대로 */
    if (ask && (schOwMe(s, sc) ? sc.owA && !soAway(s) : schPrMine(s, sc) && tcPrMe(s) && !soAway(s) && !(sc.dlg && sc.dlg[1] && tcLive(s, sc, sc.vp)))) queueEv(s, 'tc_open', 0, { sc: sc.id, y }, true); else schOpNews(s, sc, `${y}학년도 채용 공고: ${tcHnTx(sc)}.`);
  }
}
function tcHnTx(sc) { const h = sc.hn; return Object.keys(h[1]).filter(k => h[1][k]).map(k => `${srSkN(k)} ${h[1][k]}명`).concat(h[2] ? ['기간제 1명'] : []).join(' · ') || '뽑지 않음'; }
// v511: 다음 2월에 정년인 사람 (교직원 탭의 '맡은 일')
function tcRetT(s, r) { const y = schYr(s) + 1; return !r.tp && y - r.by >= SCH.ta[1] ? `${y}년 2월 정년` : ''; }
// v511: 학년 도중에 세상을 떠난 선생님 (rel.js personDie — 만난 사람): 기록을 끝내고, 맡던 과목 자리는 기간제가 맡는다. 3월의 정리 앞이면 그달에 (tcFillY)
function tcDieAt(s, r) { const sc = r.sct && s.w.S[r.sct], k = r.sck, i = sc && sc.T[k] ? sc.T[k].indexOf(r.id) : -1, ls = sc && Object.values(s.w.P).find(z => z.ls && z.ls[0] === r.id), gt = sc && sc.gt && sc.gt[0] === r.id ? sc.gt : null, me = !!sc && tcOn(s) && !!s.tracks.teacher.sub && s.tracks.teacher.sub[0] === r.id; return i < 0 && !ls && !gt && !me ? null : { sc, k, i, ls, gt, me, go: tcTaken(s, r.id) }; } // ls 휴직해서 이 사람이 대신 맡던 선생님 (me 플레이어) · gt 정원 밖 기간제
function tcDie(s, r, a) {
  const { sc, k, i, ls, gt, me } = a, y = schYr(s); if (r.sct !== sc.id) return; SCH_LM.delete(s.w); ttMoved(s);
  if (ls) { milSubEnd(s, ls); if (milOn(s, ls.id, ls)) milSubGo(s, ls, sc, y); } if (me) { tcSubEnd(s); tcSubGo(s); } if (gt) { delete sc.gt; tcGtOut(s, r, gt[1], gt[3], y); } if (i < 0 || !r.sct) return; // mil.js milSch와 같게
  if (r.tp) tcTpEnd(s, r, y); else schTEnd(s, r, r.dy || y, false); sc.T[k][i] = null; tcHrOff(s, sc, r.id); tcDhOff(s, sc, r.id); tcHqOff(s, r.id);
  if (!a.go && !(calM(s) === 2 && s.w.sm !== s.t)) npcSeeded(`${s.w.id}:tcdie:${sc.id}:${s.t}`, () => tcSeatFill(s, sc, k)); SCH_LM.delete(s.w); ttMoved(s);
}
// 학교 화면의 한 줄 (이사장 · 교장): 공고한 과목과 지원자 (11월부터)
function tcHnLine(s, sc) { const h = sc.hn, A = s.w.tap, y = calM(s) < 2 ? calY(s) : calY(s) + 1; if (!h || h[0] !== y) return ''; const K = Object.keys(h[1]).filter(k => h[1][k]), ap = A && A.y === y; return `<div class="cbp-who"><span>${y}학년도 채용 공고 ${K.length || h[2] ? '' : '<b>없음</b>'}</span>${K.map(k => `<span>${U.esc(srSkN(k))} <b>${h[1][k]}명</b>${ap && !h[4] ? ` · ${sc.pu ? '공립 전체 ' : ''}지원 ${A.N[tcTg(sc) + '.' + k] || 0}명` : ''}</span>`).join('')}${h[2] ? '<span>기간제 <b>1명</b></span>' : ''}</div>`; }

function tcOpenHTML(s, d) {
  const sc = s.w.S[d.sc], y = d.y, V = d.V, K = schTKs(sc), c = Object.assign({}, sc, { ck: Object.assign({}, sc.ck) }); for (const e in c.ck) if (+e < y - 2) delete c.ck[e]; c.ck[y] = 0;
  const L = k => (sc.T[k] || []).map(i => tcLive(s, sc, i)).filter(Boolean), R = k => L(k).filter(r => y - r.by >= SCH.ta[1]), all = f => K.reduce((a, k) => a + f(k), 0), nm = k => R(k).map(r => `${U.esc(srNm(r))} ${y - 1 - r.by}세`).join(' · ') || '-';
  return spK([['지금 선생님', `${all(k => L(k).length)}명`], [`${y}년 2월 정년`, `${all(k => R(k).length)}명`], ['공고할 정교사', `${all(k => d.N[k] || 0)}명`], ['교무실 자리', `${schTCnt(sc)} / ${schOfCap(sc)}`]])
    + `<table class="hsa-t tt-t"><tr><th>과목</th><th>지금</th><th>${y}년 2월 정년</th><th>${y}학년도에 필요한 수</th><th>빈자리</th><th>공고할 수</th></tr>${K.map(k => { const v = V[k] || 0, n = d.N[k] || 0, t = L(k).filter(r => r.tp).length; return `<tr><td><b>${U.esc(srSkN(k))}</b></td><td>${L(k).length}명${t ? ` (기간제 ${t}명)` : ''}</td><td>${nm(k)}</td><td>${schHireN(c, k)}명</td><td>${v ? `${v}명` : '-'}</td><td>${v ? `<span class="tt-st"><button type="button" data-tcopen="${k}" data-v="-1"${n ? '' : ' disabled'}>−</button><b class="${n !== v ? 'ch' : ''}">${n}명</b><button type="button" data-tcopen="${k}" data-v="1"${n < v ? '' : ' disabled'}>+</button></span>` : '-'}</td></tr>`; }).join('')}${sc.hn[2] ? '<tr><td><b>기간제</b></td><td colspan="4"></td><td>1명</td></tr>' : ''}</table>`;
}
E({
  id: 'tc_open', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: (s, d) => `${s.w.S[d.sc].n} ${d.y}학년도 교사 채용 공고`,
  cond: (s, d) => { const sc = s.w.S[d.sc]; return !!sc && !!sc.hn && sc.hn[0] === d.y && calY(s) === d.y - 1 && calM(s) >= 8 && calM(s) < 10 && (schOwMe(s, sc) ? !soAway(s) : schPrMine(s, sc) && tcPrMe(s) && !soAway(s)); },
  init(s, d) { const sc = s.w.S[d.sc]; tcOpenSc(s, sc, d.y); /* 앞 창에서 정한 입학 요강대로 */ d.V = Object.assign({}, sc.hn[1]); d.N = Object.assign({}, sc.hn[1]); if (!Object.keys(d.V).length) d.skip = true; },
  text: () => '', html: (s, d) => tcOpenHTML(s, d), form: () => [], submitT: (s, d) => schOwMe(s, s.w.S[d.sc]) ? '공고한다' : '이사장에게 올린다', sim: () => ({}),
  submit(s, d) { const sc = s.w.S[d.sc], x = Object.assign({}, sc.hn[3]); for (const k in d.V) if (d.N[k] < d.V[k]) x[k] = (x[k] || 0) + d.V[k] - d.N[k]; sc.hn[1] = {}; for (const k in d.N) if (d.N[k]) sc.hn[1][k] = d.N[k]; if (Object.keys(x).length) sc.hn[3] = x; TC_AP = null; return { log: `${sc.n} — ${d.y}학년도 채용 공고: ${tcHnTx(sc)}.` }; },
});
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-tcopen]') : null, ev = t && S && S.pending; if (!ev || ev.id !== 'tc_open' || t.disabled) return; const k = t.dataset.tcopen; ev.d.N[k] = U.clamp((ev.d.N[k] || 0) + +t.dataset.v, 0, ev.d.V[k] || 0); const el = $('#mcard .m-html'); if (el) { const y = el.scrollTop; el.innerHTML = tcOpenHTML(S, ev.d); deIc(el); el.scrollTop = y; } });

// ── 세계 사람의 지원 ──
// 지원할 수 있는 사람 [[기록, 과목들, 점수, 옮기려는 까닭] …]: 임용을 준비하는 사람 · 2월까지 마칠 사람 · 가르친 적이 있는 사람 · 계약이 끝나는 기간제 · 옮기려는 정교사
function tcApPool(s, y) {
  const L = [];
  for (const id in s.w.P) {
    const r = s.w.P[id], en = tcEndC(s, r), c = tcLcR(r); if (!c && !r.th && !en || y - r.by > SCH.th || y - r.pf < GO.pf || !en && !tcFree(s, r)) continue;
    const K = c && c[0] < 3 && c[2] > y ? [] : tcApK(s, r); if (K.length) L.push([r, K, Math.max(...K.map(k => tcHSc(s, r, k))), 0]);
  }
  const M = tcMvL(s, y); for (const k in M) for (const e of M[k]) L.push([e[0], e[3] === 3 /* 문 닫는 학교 */ ? tcApK(s, e[0]) : [k], e[1], e[3]]);
  return L.sort((a, b) => b[2] - a[2] || (a[0].id < b[0].id ? -1 : 1));
}
function tcThK(s, r) { return (r.th || []).filter(e => e.length >= 5 && e[5] !== 1 && e[2] !== '' && schRec(s, e[4])).flatMap(e => tcRKs(r, e[3])); } // 정교사로 가르친 과목
// 실력이 좋은 사람부터 차례로, 가고 싶은 정도 (학교의 매력 + 그 사람의 마음)에서 붐비는 정도를 뺀 값이 큰 두 곳
function tcApplyMk(s, y) {
  const T = {}, A = {}, N = {}, B = {};
  for (const sc of Object.values(s.w.S)) { if (!tcHnOk(sc, y) /* v511: 공고한 뒤에 닫기로 한 학교 */ || sc.hn && sc.hn[0] === y && sc.hn[4]) continue; const V = tcHnV(s, sc, y), a = schAttr(s, sc); for (const k in V) { if (!V[k]) continue; if (sc.pu) { let e = B[k]; if (!e) (T[k] = T[k] || []).push(e = B[k] = ['pub', 0, 0, null, []]); e[4].push(sc); e[2] = (e[2] * e[1] + a * V[k]) / (e[1] + V[k]); e[1] += V[k]; } else (T[k] = T[k] || []).push([sc.id, V[k], a, sc]); } }
  //   기간제만 뽑는 과목 (정교사 자리보다 TCO.gt만큼 덜 끌린다 · 한 학교에 한 자리라 과목마다 1 / 과목 수)
  const GB = {}; for (const sc of Object.values(s.w.S)) { if (!tcHnOk(sc, y) || sc.hn && sc.hn[0] === y && sc.hn[4] || !tcHnG(s, sc, y)) continue; const V = tcHnV(s, sc, y), a = schAttr(s, sc) - TCO.gt, K = schTKs(sc), c = 1 / K.length; for (const k of K) { if (V[k] || sc.pu && B[k]) continue; if (sc.pu) { let e = GB[k]; if (!e) (T[k] = T[k] || []).push(e = GB[k] = ['pub', 0, 0, null, [], 1]); e[4].push(sc); e[2] = (e[2] * e[1] + a * c) / (e[1] + c); e[1] += c; } else (T[k] = T[k] || []).push([sc.id, c, a, sc, null, 1]); } }
  npcSeeded(`${s.w.id}:tap:${y}`, () => {
    for (const [r, K, , g] of tcApPool(s, y)) {
      const O = [], z = {}; for (const k of K) for (const t of T[k] || []) { if (t[5] && (g || t[3] && tcGtYN(r, t[0], y) >= TCJ.gt)) continue; if (g && g !== 3 /* 문 닫는 학교 */ && !(t[3] ? tcMvOk(s, r, t[3], g) : !(s.w.S[r.sct] || {}).pu && t[4].some(x => tcMvOk(s, r, x, g)))) continue; /* 정교사: 더 나은 사립 (평가로) · 사립에서 공립 (시험으로). 공립끼리는 전보로 */ if (z[t[0]] == null) z[t[0]] = U.normal(0, TCO.nz); const v = t[2] + z[t[0]] - TCO.cr * (N[t[0] + '.' + k] || 0) / t[1]; O.push([v, t[0], k]); }
      const X = []; for (const e of O.sort((p, q) => q[0] - p[0] || (p[1] + p[2] < q[1] + q[2] ? -1 : 1))) if (X.length < TCJ.ap && !X.some(x => x[1] === e[1]) && (!X.length || tcG(e[2], r) === tcG(X[0][2], r))) X.push(e); if (!X.length) continue;
      A[r.id] = X.map(e => g ? [e[1], e[2], g] : [e[1], e[2]]); for (const e of X) { const q = e[1] + '.' + e[2]; N[q] = (N[q] || 0) + 1; }
    }
  });
  return { y, A, N };
}
function tcApplyY(s, y) { s.w.tap = tcApplyMk(s, y); }
function tcApIn(s, AP, id, sc, k) { if (sc.hn && sc.hn[4]) return true; const e = AP && AP.A[id]; return !!e && e.some(x => x[0] === tcTg(sc) && x[1] === k); }
// 이번 2월에 학교가 문을 닫아 자리를 잃은 정교사
function tcShutR(s, r) { const e = (r.th || []).filter(e => e.length >= 5 && e[2] !== '').slice(-1)[0], sc = e && !e[5] && e[1] === calY(s) && schRec(s, e[4]); return !!sc && !s.w.S[e[4]]; }
// 지원한 정교사 { 과목: [[기록, 점수, 과목, 까닭] …] } (2월 — 그사이 교장 · 교감이 됐거나 떠난 사람은 빠진다)
function tcApM(s, AP) { const o = {}; for (const id in AP && AP.A || {}) for (const [t, k, g] of AP.A[id]) { const r = s.w.P[id], f = r && r.sct && s.w.S[r.sct], sh = g && t !== 'pub' && r && !r.sct && tcFree(s, r) && calY(s) - r.by <= SCH.th && tcShutR(s, r); if (!sh && (!g || !f || r.sck !== k && g !== 3 || !tcLive(s, f, id) || milOn(s, id, r) || !(f.T[r.sck] || []).includes(id)) || (o[k] || []).some(e => e[0] === r)) continue; (o[k] = o[k] || []).push([r, tcHSc(s, r, k), k, sh ? 0 : g]); } return o; }

// ── 공고 뒤에 빈 자리의 기간제 ──
// 맡을 수 있는 사람 (교원자격증이 있는 사람) { 과목: [[기록, 점수, 과목] …] }
function tcTpL(s, y) {
  const o = {};
  for (const id in s.w.P) { const r = s.w.P[id], c = r.lc; if (!c && !r.th || y - r.by > SCH.th || y - r.pf < GO.pf || !tcFree(s, r) || tcTaken(s, id)) continue; const K = new Set(tcThK(s, r)); if (c && c[0] >= 3) for (const k of tcRKs(r, c[1])) K.add(k); for (const k of K) (o[k] = o[k] || []).push([r, tcHSc(s, r, k), k]); }
  return o;
}
function tcTpPick(s, sc, k, T) { // → [뽑힌 사람, 점수, 1 그해 지원한 사람, 그해 지원한 사람 수] (없으면 null)
  const A = s.w.tap && s.w.tap.A || {}; let b = null, n = 0; for (const e of tcSeatL(s, sc, k, (T[k] || []).filter(e => !e[0].sct && tcGtYrs(e[0], sc.id) < TCJ.gt /* 한 학교에서 4년까지 */))) { const a = A[e[0].id] ? 1 : 0; n += a; if (!b || a > b[2] || a === b[2] && (e[1] > b[1] || e[1] === b[1] && e[0].id < b[0].id)) b = [e[0], e[1], a]; }
  if (b) b[3] = n; return b;
}
function tcTpPut(s, sc, k, i, y, r0) { const c = r0 && r0.lc ? r0.lc.slice() : 1, r = schTHire(s, sc, k, y, null, false, r0 || null); r.tp = c; sc.T[k][i] = r.id; return r; }
// 3월 (또는 입대 · 폐교): 계약이 끝나고 하던 임용 준비로 돌아간다. 처음 온 사람은 이제 임용을 준비한다
function tcTpEnd(s, r, y) {
  const c = r.tp, k = r.sck; schTEnd(s, r, r.st === 2 && r.dy ? r.dy : y, r.st !== 2, 1); if (r.st === 2 || y - r.by > SCH.th || !tcPp(s, r.id)) return;
  if (Array.isArray(c)) r.lc = c; else if (!tcThK(s, r).length) r.lc = [3, k, y, 0];
}
// 그해 지원했지만 갈 곳이 정해지지 않은 플레이어의 점수 (맡을 수 없으면 null) — 세계 사람과 같은 차례로 겨룬다 (teacher.js tcFillY)
function tcTpMe(s, sc, k) { const H = tcHr(s); return H && H.A && H.A.length && !H.no && !H.tp && !H.W.length && !tcOn(s) && !s.hiatus && !soOn(s) && tcApLv(s, k) && !tcMeNo(s, k) && tcGtYrs(tcMeR(s), sc.id) < TCJ.gt ? tcMeHSc(s, k, sc) : null; }
