// v508: 임용고시 — 11월 필기 → 12월 1차 → 1월 수업 실연 · 면접 → 2월 최종 (기획-v505.md의 v508 절)
//   사용자 (2027-01-01): "임용시험 자체가 없어지면 그거대로 이상한데 공립용 임용고시/사립용 임용시험 따로 해야 되지 않을까" — 현실대로 필기는 공립 · 사립이 같은 시험, 2차부터 공립은 교육청 · 사립은 학교마다
// 지원한 사람 (세계 s.w.tap · 플레이어 s.edu.tc.jb — tcopen.js)은 저절로 필기를 본다. 다른 사립으로 옮기려는 정교사만 시험 대신 학년 말 평가로
//   s.w.tcx { y 필기를 본 해, V { 번호: 필기 점수 }, R { '과녁.과목': [뽑는 수, 지원자, 1차에 붙는 등수, 합격선] } } — 다음 3월까지 쓴다. 붙은 것이 다음 해로 남지 않는다
//   1차: 과락 (TCL.cut)을 넘고, 뽑는 수의 TCL.p1배 안 (공립은 통째로 · 사립은 학교마다. 같은 점수면 모두). 기간제 한 자리는 1차에 떨어져도 과락만 넘으면 겨룬다
//   공립 최종: 필기 × a + 가르치는 실력 × b + 면접 운 (iv)의 차례로 붙고, 그 차례대로 희망 학교 세 곳 가운데 자리가 남은 곳에 교육청이 배정한다. 없으면 남은 자리로
//   s.w.hr.pb { 과목: [[번호, 점수, 옮기려는 까닭] …] } 공립의 차례 (tcpick.js의 고리 안에서만) · 플레이어의 희망 학교 s.edu.tc.hp { y 부임할 해, L [학교 …] } · 지난 필기 s.edu.tc.xs [해, 교과, 점수]
// TCX: 공립 최종 점수 — a 필기의 몫 · b 수업 실연의 몫 · iv 면접의 운. 모두 첫 어림 (v511에서 맞춤)
const TCX = { a: 0.5, b: 0.5, iv: 4 };
function tcP1(q, n) { return Math.ceil(n * TCL.p1[q.startsWith('pub.') ? 0 : 1] - 1e-9); } // 1차에 붙는 등수
function tcXOn(s, y) { const X = s.w.tcx; return X && X.V && X.y === y - 1 ? X : null; } // 부임할 해 y의 필기
function tcXk(r) { const c = tcLcR(r), t = (r.th || []).filter(e => e.length >= 5 && e[2] !== '').slice(-1)[0]; return c ? c[1] : r.sck || (t ? t[3] : 'study'); }
function tcXTx(s, id) { const X = tcXOn(s, calY(s)), v = X && X.V[id]; return v != null ? `${Math.round(v)}점` : ''; } // 채용 창의 필기 칸
function tcXV(s) { const X = s.w.tcx, y = calY(s); return X && X.V && (X.y === y || X.y === y - 1 && calM(s) < 8) ? X.V : null; } // 12월에 본 필기 (다음 8월까지)
function tcXv(s, r) { const V = tcXV(s), v = V && V[r.id]; return v != null ? v : tcExR(s, r, tcXk(r)); } // 지난 필기 점수 (안 봤으면 지금 실력으로)
// 필기를 보는 지원 (다른 사립으로 옮기려는 정교사의 지원은 빼고)
function tcXE(L) { return L.filter(e => !e[2] || e[0] === 'pub'); }
// 지원할 수 있는 전공: 하던 임용 준비 · 정교사로 가르친 과목 · 지금 기간제로 가르치는 과목
function tcApK(s, r) { const c = tcLcR(r), K = new Set(tcThK(s, r)); if (c) for (const k of tcRKs(r, c[1])) K.add(k); if (r.sct) for (const k of tcRKs(r, r.sck)) K.add(k); return [...K]; }
function tcExB(s, r, L) { const g = tcG(L[0][1], r), K = new Set(L.map(e => e[1]).concat(tcApK(s, r).filter(k => tcG(k, r) === g))); return Math.max(...[...K].map(k => tcExR(s, r, k))); } // 그 교과에서 가장 잘하는 전공의 점수 (지원 L은 한 교과)
// 플레이어가 그해 볼 필기의 교과 (없으면 '')
function tcXMe(s, y) { const t = s.edu && s.edu.tc, b = t && t.jb; if (!b || b.y !== y || !b.L.length || s.army || soOn(s)) return ''; const L = tcOn(s) && !s.tracks.teacher.gt ? b.L.filter(q => q.startsWith('pub.')) : b.L; return L.length ? tcMeKG(s, L[0].split('.')[1]) : ''; }

// ── 필기와 1차 ──
// 과녁 · 과목마다 [뽑는 수, 지원자, 1차에 붙는 등수, 합격선] (V 점수 · J 플레이어가 지원한 곳)
function tcXR(s, y, AP, V, J) {
  const N = {}, L = {}, R = {};
  for (const sc of Object.values(s.w.S)) { if (!tcHnOk(sc, y) || sc.hn && sc.hn[0] === y && sc.hn[4]) continue; const t = tcTg(sc), H = tcHnV(s, sc, y); for (const k in H) if (H[k]) N[t + '.' + k] = (N[t + '.' + k] || 0) + H[k]; if (tcHnG(s, sc, y)) for (const k of schTKs(sc)) N[t + '.' + k] = N[t + '.' + k] || 0; }
  for (const id in AP.A) if (V[id] != null) for (const e of tcXE(AP.A[id])) (L[e[0] + '.' + e[1]] = L[e[0] + '.' + e[1]] || []).push(V[id]);
  if (V[s.me] != null) for (const q of J || []) (L[q] = L[q] || []).push(V[s.me]);
  for (const q in N) { const A = (L[q] || []).sort((a, b) => b - a), m = tcP1(q, N[q]); R[q] = [N[q], A.length, m, m ? Math.max(TCL.cut, A.length > m ? A[m - 1] : TCL.cut) : null]; }
  return R;
}
function tcXPass(X, id, q) { const v = X.V[id], R = X.R[q]; return v != null && !!R && R[3] != null && v >= R[3]; } // 1차에 붙었나
// 12월 (그해 한 번 — 공고를 2월에 한 해에는 2월에): 11월에 본 필기의 채점
function tcExamY(s, y) {
  if (!wOn(s) || !schOn(s) || !s.w.tcq || s.w.tcx && s.w.tcx.V && s.w.tcx.y >= y) return; const w = s.w, AP = w.tap; if (!AP || AP.y !== y + 1) return;
  const jb = s.edu && s.edu.tc && s.edu.tc.jb; if (jb && jb.y === y + 1 && tcOn(s) && !s.tracks.teacher.gt) jb.r = 1; // 사립 지원은 평가로
  const V = {}, g = tcXMe(s, y + 1), rd = v => Math.round(U.clamp(v, 1, 110) * 10) / 10;
  npcSeeded(`${w.id}:tce:${y}`, () => {
    for (const id in w.P) { const r = w.P[id]; if (r.lc && tcFree(s, r)) tcLicGrow(s, r, 8); } // 봄부터의 준비
    for (const id in AP.A) { const r = w.P[id], L = tcXE(AP.A[id]); if (!L.length || !r || r.st === 2 || !tcPp(s, id) || milOn(s, id, r) || !r.sct && !tcFree(s, r)) continue; V[id] = rd(tcExB(s, r, L) + U.normal(0, TCL.nz)); }
    if (g) V[s.me] = rd(tcMeSc(s, tcMeX(s, g)) + U.normal(0, TCL.nz));
  });
  const X = w.tcx = { y, V, R: {} }; X.R = tcXR(s, y + 1, AP, V, g ? tcApJ(s, y + 1) : []); TC_AP = null;
  for (const id in V) { const r = w.P[id], L = id !== s.me && r ? tcXE(AP.A[id]).filter(e => tcXPass(X, id, e[0] + '.' + e[1])) : []; if (L.length) kidSchNews(s, id, `임용고시 1차에 합격했다. (${tcSN(L[0][1], r)})`); }
  if (g) { s.edu.tc.xs = [y, g, V[s.me]]; if (calM(s) === 11) queueEv(s, 'tc_ex_res', 0, { y }, true); }
}
// 플레이어가 정교사로 지원했나 (사립은 평가로 · 기간제 자리는 보지 않는다): 지금 정교사이거나 12월 1일에 정교사였다
function tcReg(s, y) { const b = s.edu && s.edu.tc && s.edu.tc.jb; return !!(b && b.y === y && b.r) || tcOn(s) && !s.tracks.teacher.gt; }
// 플레이어가 필기로 지원한 곳 ['과녁.과목' …]
function tcApJ(s, y) { const b = s.edu && s.edu.tc && s.edu.tc.jb; return b && b.y === y ? b.L.filter(q => q.startsWith('pub.') || !tcReg(s, y)) : []; }
// 그 과녁에 플레이어가 겨룰 기간제 한 자리가 있나 (한 학교에서 TCJ.gt년까지)
function tcXGt(s, q, y) { const [t, k] = q.split('.'); return Object.values(s.w.S).some(sc => tcTg(sc) === t && schTKs(sc).includes(k) && tcHnOk(sc, y) /* v511 */ && !!tcHnG(s, sc, y) && tcGtYN(tcMeR(s), sc.id, y) < TCJ.gt); }
// 1월: 1차에 붙은 곳의 수업 실연 · 면접 (점수는 2월의 고리에서)
function tcXJan(s) {
  const y = calY(s), X = tcXOn(s, y), t = s.edu && s.edu.tc; if (!X || X.V[s.me] == null || !t || t.xj === y || s.army) return; const L = tcApJ(s, y).filter(q => tcXPass(X, s.me, q)); if (!L.length) return; t.xj = y;
  addLog(s, `🏫 ${L.map(q => tcTgN(s, q.split('.')[0])).join(' · ')}의 수업 실연 · 면접을 봤다.${fx(s, { stress: 2 })}`, 'career');
}

// ── 2월: 후보와 공립의 최종 ──
// 필기를 본 사람 { 과목: [[기록, 채용 점수, 과목] …] } (과락을 넘은 사람 — 1차에 붙었는지 · 지원했는지는 tcpick.js tcPickF가)
function tcCand(s, y) {
  const o = {}, X = tcXOn(s, y); if (!X) return o;
  for (const id in X.V) { const r = id !== s.me && X.V[id] >= TCL.cut && s.w.P[id]; if (!r || y - r.by > SCH.th || y - r.pf < GO.pf /* v435: 해임된 교장 · 큰 사고로 떠난 선생님 */ || !(r.sct ? tcEndC(s, r) : tcFree(s, r))) continue; for (const k of tcApK(s, r)) (o[k] = o[k] || []).push([r, tcHSc(s, r, k), k]); }
  return o;
}
function tcPubV(v, teach) { return v * TCX.a + teach * TCX.b + U.normal(0, TCX.iv); } // 공립의 최종 점수
function tcMeTeach(s, k) { return (lv(me(s), 'edu') + tcMeV(s, k)) / 2; }
// 공립 1차에 붙은 사람의 차례 { 과목: [[번호, 점수, 옮기려는 까닭] …] }
function tcPubL(s, y, AP, J) {
  const o = {}, X = tcXOn(s, y); if (!X) return o;
  npcSeeded(`${s.w.id}:tcpb:${y}`, () => {
    for (const id in AP && AP.A || {}) for (const [t, k, g] of AP.A[id]) { const r = s.w.P[id]; if (t !== 'pub' || !r || !tcXPass(X, id, 'pub.' + k) || y - r.by > SCH.th || y - r.pf < GO.pf || !(r.sct ? g ? r.sck === k && !!tcLive(s, s.w.S[r.sct], id) && (s.w.S[r.sct].T[k] || []).includes(id) : tcEndC(s, r) : tcFree(s, r))) continue; (o[k] = o[k] || []).push([id, tcPubV(X.V[id], tpTeach(r, k)), g || 0]); }
    for (const q of J) { const [t, k] = q.split('.'); if (t === 'pub' && tcXPass(X, s.me, q)) (o[k] = o[k] || []).push([s.me, tcPubV(X.V[s.me], tcMeTeach(s, k)), 0]); }
  });
  for (const k in o) o[k].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); return o;
}
function tcPubOk(s, H, e, k) { return e[0] === s.me ? !H.me && H.J.includes('pub.' + k) && !(H.R['pub.' + k] || [])[3] : (!tcTaken(s, e[0]) || tcTkG(s, e[0])) && tcHqCan(s, e[0], H.y); } // v511: 점수순으로만 — 사립에서 오는 정교사에게 옮기는 수의 한도 (tcMvCap)를 쓰지 않는다
function tcPubSit(s, H, e, k, sc) { if (e[0] !== s.me) { tcHqPut(s, sc, k, e[0], e[2]); return; } H.W.push([sc.id, k, 0]); H.R['pub.' + k] = [sc.id, k, 0, 1, H.pb[k].indexOf(e) + 1, H.pb[k].length]; }
// 희망 학교: 플레이어는 12월 창에서 적은 곳, 세계 사람은 자리가 난 공립 가운데 끌리는 세 곳
function tcPubHp(s, id, y, L, at) { const h = id === s.me && s.edu.tc && s.edu.tc.hp; if (h && h.y === y && h.L.length) return h.L; return L.map(sc => [sc.id, at[sc.id] + U.normal(0, TCO.nz)]).sort((a, b) => b[1] - a[1]).slice(0, TCL.hp).map(e => e[0]); }
// 2월의 고리의 맨 앞 (사립보다 먼저): 점수순으로 뽑는 수만큼 붙고, 그 차례대로 배정
function tcPubGo(s, H) {
  const y = H.y, AP = s.w.tap && s.w.tap.y === y ? s.w.tap : null, S0 = Object.values(s.w.S).filter(sc => sc.pu && tcHnOk(sc, y)), V = {}, at = {}; H.pb = tcPubL(s, y, AP, H.J); for (const sc of S0) { V[sc.id] = tcVac(s, sc, y); at[sc.id] = schAttr(s, sc); }
  npcSeeded(`${s.w.id}:tcpa:${y}`, () => {
    for (const k in H.pb) {
      const L = S0.filter(sc => V[sc.id][k] > 0);
      for (const e of H.pb[k]) { const O = L.filter(sc => V[sc.id][k] > 0); if (!O.length) break; if (!tcPubOk(s, H, e, k)) continue; const h = tcPubHp(s, e[0], y, L, at).find(i => O.some(sc => sc.id === i)), sc = h ? s.w.S[h] : U.pick(O); V[sc.id][k]--; tcPubSit(s, H, e, k, sc); }
    }
  });
  for (const k in H.pb) { const i = H.pb[k].findIndex(e => e[0] === s.me), q = 'pub.' + k; if (i >= 0 && !H.R[q]) H.R[q] = ['pub', k, 0, 0, i + 1, H.pb[k].length]; }
}
// 공립의 자리가 다시 비었다 (사립으로 갔거나 사양했다): 다음 차례가
function tcPubNext(s, H, sc) { const V = tcVac(s, sc, H.y); for (const k in V) for (let c = V[k]; c > 0; c--) { const e = ((H.pb || {})[k] || []).find(e => tcPubOk(s, H, e, k)); if (!e) break; tcPubSit(s, H, e, k, sc); } }
// 그해 기간제 자리로 정해진 사람인지 (정교사 자리가 다시 나면 그리로 간다)
function tcTkG(s, id) { const H = s.w.hr, to = H && s.w.S[H.X[id]]; return !!to && !!to.hq && to.hq[1].some(e => e[1] === id && e[3] === 1); }
// 공립에 붙었지만 더 끌리는 사립이 뽑으면 그리로 간다
function tcPuUp(s, id, sc) { const H = s.w.hr, to = H && s.w.S[H.X[id]], r = s.w.P[id]; return !!to && !!to.pu && !sc.pu && !!r && schAttr(s, sc) > schAttr(s, to); } // v510: 전보 발령을 받은 사람 · v511: 공립 시험에 붙은 사립 정교사도
function tcGone(s, id, sc) { return tcTaken(s, id) && !tcTkG(s, id) && !tcPuUp(s, id, sc); }

// ── 12월의 결과 창 ──
function tcExRow(s, q, X, y) {
  const R = X.R[q] || [0, 0, 0, null], [t, k] = q.split('.'), v = X.V[s.me]; let n = 1; const AP = s.w.tap && s.w.tap.y === y ? s.w.tap.A : {}; for (const id in AP) if (X.V[id] > v && tcXE(AP[id]).some(e => e[0] === t && e[1] === k)) n++;
  return { q, t, k, n: R[0], ap: R[1], m: R[2], rk: n, ok: tcXPass(X, s.me, q), gt: v >= TCL.cut && !tcReg(s, y) && tcXGt(s, q, y) };
}
function tcExPS(s, y, k) { return Object.values(s.w.S).filter(sc => sc.pu && tcHnOk(sc, y) && schTKs(sc).includes(k)) /* v510: 2월에 전보가 먼저라 어느 학교에 자리가 날지 아직 모른다 */.sort((a, b) => b.fm - a.fm || (a.id < b.id ? -1 : 1)); }
function tcHpTable(s, L, hp, at) { // 희망 학교 표 L [[학교, 자리 (모르면 비움)] …] (at 끼울 칸 [이름, 값])
  const nq = L.some(e => e[1] != null);
  return `<table class="hsa-t tt-t"><tr><th>학교</th><th>종류</th><th>수준</th><th>지역</th><th>명성</th>${at ? `<th>${at[0]}</th>` : ''}${nq ? '<th>자리</th>' : ''}<th>희망</th></tr>${L.map(([sc, n]) => `<tr><td><b>${U.esc(sc.n)}</b></td><td>${U.esc(SCH_TY[sc.ty].n)}</td><td>${SR_TIER[schTier(sc)]}</td><td>${U.esc(srRg(sc.rg))}</td><td>${Math.round(sc.fm)}</td>${at ? `<td>${at[1](sc)}</td>` : ''}${nq ? `<td>${n}명</td>` : ''}<td><span class="tt-sg">${Array.from({ length: Math.min(TCL.hp, L.length) }, (_, i) => `<button type="button" class="btn sm${hp[i] === sc.id ? ' on' : ''}" data-tchp="${i}" data-id="${U.esc(sc.id)}">${i + 1}희망</button>`).join('')}</span></td></tr>`).join('')}</table>`;
}
function tcHpSet(hp, i, id) { const on = hp[i] === id; for (let j = 0; j < TCL.hp; j++) if (hp[j] === id) hp[j] = null; hp[i] = on ? null : id; }
function tcExResHTML(s, d) {
  const y = d.y + 1, p = d.R.find(e => e.t === 'pub' && e.ok);
  return spK([['교과', U.esc(tcGN(d.g))], ['필기 점수', `${d.v}점`]])
    + `<table class="hsa-t tt-t"><tr><th>지원한 곳</th><th>과목</th><th>뽑는 수</th><th>지원자</th><th>1차 합격 등수</th><th>등수</th><th>1차</th></tr>${d.R.map(e => `<tr><td><b>${U.esc(tcTgN(s, e.t))}</b></td><td>${U.esc(srSkN(e.k))}</td><td>${[e.n ? `${e.n}명` : '', e.gt ? '기간제' : ''].filter(Boolean).join(' · ') || '-'}</td><td>${e.ap}명</td><td>${e.m ? `${e.m}등까지` : '-'}</td><td>${e.rk}등</td><td><b>${e.ok ? '합격' : e.gt ? `${e.n ? '불합격 · ' : ''}기간제 심사` : d.v < TCL.cut ? '과락' : '불합격'}</b></td></tr>`).join('')}</table>`
    + (p ? `<div class="sec-h">공립 희망 학교</div>${tcHpTable(s, tcExPS(s, y, p.k).map(sc => [sc]), d.hp)}` : '');
}
E({
  id: 'tc_ex_res', cat: '임용', title: '임용고시 1차 결과', tag: 'career', card: 'cbp-card', keepPop: true,
  cond: (s, d) => { const X = s.w && s.w.tcx; return !s.army && !!X && !!X.V && X.y === d.y && X.V[s.me] != null && tcApY(s) === d.y + 1 && !(s.w.hr && s.w.hr.y === d.y + 1); },
  init(s, d) { const X = s.w.tcx, b = s.edu.tc; d.g = b.xs ? b.xs[1] : tcXMe(s, d.y + 1); d.v = X.V[s.me]; d.R = tcApJ(s, d.y + 1).map(q => tcExRow(s, q, X, d.y + 1)); d.hp = d.hp || [null, null, null]; if (!d.R.length) d.skip = true; },
  text: () => '', html: (s, d) => tcExResHTML(s, d), form: () => [], submitT: (s, d) => d.R.some(e => e.t === 'pub' && e.ok) ? '희망 학교를 낸다' : '확인한다', sim: () => ({}),
  submit(s, d) {
    const P = d.R.filter(e => e.ok), G = d.R.filter(e => e.gt), nm = L => L.map(e => `${tcTgN(s, e.t)} ${srSkN(e.k)}`).join(' · '); if (P.some(e => e.t === 'pub')) s.edu.tc.hp = { y: d.y + 1, L: d.hp.filter(Boolean) };
    return { log: P.length ? `임용고시 1차에 합격했다. (${nm(P)}) 1월에 수업 실연과 면접을 본다.${fx(s, { stress: -4 })}` : G.length && !d.R.some(e => e.n) ? `임용고시 필기는 ${d.v}점이다. 기간제 자리의 심사를 받는다. (${nm(G)})` : G.length ? `임용고시 1차에 떨어졌다. (필기 ${d.v}점) 기간제 자리의 심사를 받는다. (${nm(G)})${fx(s, { stress: 2 })}` : `임용고시 1차에 떨어졌다. (필기 ${d.v}점)${fx(s, { stress: 4 })}` };
  },
});
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-tchp]') : null, ev = t && S && S.pending; if (!ev || !ev.d || !ev.d.hp || t.disabled) return; tcHpSet(ev.d.hp, +t.dataset.tchp, t.dataset.id); const el = $('#mcard .m-html'), E1 = EVENTS[ev.id]; if (el && E1 && E1.html) { const y = el.scrollTop; el.innerHTML = E1.html(S, ev.d); deIc(el); el.scrollTop = y; } });

// ── 하던 저장 (한 번): 예전의 '임용 합격'은 임용 준비로 — 자격증은 남는다 ──
function tcXOld(s) {
  if (s.w.txv) return; s.w.txv = 1; const y = schYr(s), fix = c => c[0] === 4 ? [3, c[1], y, 0] : c.slice(0, 4);
  for (const id in s.w.P) { const r = s.w.P[id]; if (r.lc) r.lc = fix(r.lc); if (Array.isArray(r.tp)) r.tp = fix(r.tp); }
  const t = s.edu && s.edu.tc; if (t) { for (const k of ['p', 'ap', 'ay']) delete t[k]; } if (s.w.tcx && !s.w.tcx.V) delete s.w.tcx; s.queue = (s.queue || []).filter(q => q.id !== 'tc_ex_res'); if (s.pending && s.pending.id === 'tc_ex_res') s.pending = null;
}
