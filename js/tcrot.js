// v510: 공립 학교의 전보와 승진 (기획-v505.md의 v510 절)
//   사용자 (2027-01-01): 전보 '넣기' — "원래 골라서 감?" 현실: 희망 학교를 적어 내면 교육청이 순위대로 배정한다 (경기도 중등 인사관리 세부기준)
// 전보: 공립 정교사는 한 학교에서 TCR.y년을 채우면 3월에 다른 공립으로 옮긴다 (교감 · 교장 · 휴직한 사람은 빼고). 2월의 고리의 맨 앞 (tcpick.js tcPickGo — 새로 뽑는 것보다 먼저)
//   과목마다 (학업은 교과마다) 대상자들의 자리와 공고한 빈자리를 모으고, 순위 (그 학교에 있은 햇수 → 평가 → 나이)대로 희망 세 곳 가운데 자리가 남은 곳에. 없으면 남은 자리 가운데 하나, 자기 학교 자리만 남으면 그대로 있는다
//   대상자가 떠난 자리도 새 자리가 되어서, 그해 공립이 새로 뽑는 수는 공고한 그대로다 (학교만 달라진다)
//   s.w.hr: rt [전보 발령을 받은 번호 …] · ro { 학교: { 과목: 전보로 비는 수 } } (tcVac이 공고한 수에 더한다) · ra 플레이어에게 물었다 · rhp 플레이어의 희망 학교 · rr 플레이어의 결과 [학교, 희망 순서 (0 아님), 순위, 대상자 수]
//   sc.hq의 다섯째 칸 1 전보 · s.w.rt0 전보를 시작한 해: 그때 이미 TCR.y년이 넘은 사람은 다섯 해에 나눠 옮긴다 (한 해에 몰리지 않게)
// 승진: 공립 교감은 모든 공립의 정교사, 공립 교장은 모든 공립의 교감과 임기를 마친 공립 교장 가운데 점수순으로 교육청이 발령한다 (teacher.js tcPosts · tcPrL, tcadm.js tcVpRk). 사립과 공립 사이는 오가지 않는다
const TCR = { y: 5 };
function tcPuL(s) { return Object.values(s.w.S).filter(sc => sc.pu); }
function tcRot0(s) { return s.w.rt0 = s.w.rt0 || calY(s) + (calM(s) > 1 ? 1 : 0); }
// 그 사람이 전보 대상이 되는 해 (3월)
function tcRotY(s, r) { const b = r.scy + TCR.y, w = tcRot0(s); return b >= w ? b : w + hashN(`${s.w.id}:rt0:${r.id}`) % TCR.y; }
function tcRotK(r) { return r.sck === 'study' ? `study.${tcSg(r)}` : r.sck; }
TC_SD.splice(TC_SD.findIndex(e => e[0] === '학교 옮기기') + 1, 0, ['전보', `공립 정교사는 다른 공립 학교에 지원하지 않고 전보로 옮긴다. 한 학교에서 ${TCR.y}년을 채우면 3월에 옮긴다. 2월에 희망 학교를 ${TCL.hp}곳까지 적어 내면 교육청이 순위대로 배정한다. 사립 학교에는 똑같이 지원할 수 있다.`]); // v511: 백과사전 '교사의 일'
function tcRotOn(s, id) { const H = s.w.hr; return !!H && !!H.rt && H.rt.includes(id) && !!(s.w.S[H.X[id]] || {}).pu; } // 전보 발령을 받고 3월을 기다린다 (사립에 뽑혀 그리로 가기로 했으면 아니다)
// 전보 발령을 받고 아직 f 학교에 있는 세계 선생님 (3월의 교감 후보에는 든다 — tcadm.js tcVpRk)
function tcRotIn(s, f) { const H = s.w.hr; return H && H.rt ? H.rt.filter(i => i !== s.me && tcRotOn(s, i) && !milOn(s, i)).map(i => tcLive(s, f, i)).filter(Boolean) : []; }
// 그 과목을 가르치는 다른 공립이 있나 (없으면 전보도 없다)
function tcRotCan(s, sc, k) { return tcPuL(s).some(f => f !== sc && schTKs(f).includes(k)); }
function tcRotMe(s) { return tcRotOn(s, s.me) ? s.w.S[s.w.hr.X[s.me]] : null; }
// 올해의 대상 { 과목: [[번호, 지금 학교, 햇수, 평가, 태어난 해] …] } (순위대로)
function tcRotL(s, H) {
  const o = {}, y = H.y;
  for (const sc of tcPuL(s)) {
    if (!tcHnOk(sc, y)) continue;
    for (const k of schTKs(sc)) if (tcRotCan(s, sc, k)) for (const i of sc.T[k] || []) {
      if (!i || H.X[i]) continue; const me = i === s.me, r = me ? tcOn(s) && !s.tracks.teacher.gt && !s.army ? tcMeR(s) : null : tcLive(s, sc, i);
      if (!r || r.tp || !me && (r.st === 2 || !tcPp(s, i) || milOn(s, i, r)) || y - r.by >= SCH.ta[1] || y < tcRotY(s, r)) continue;
      const q = tcRotK(r); (o[q] = o[q] || []).push([i, sc.id, y - r.scy, r.te && r.te[4] != null ? r.te[4] : TC.ev[0], r.by]);
    }
  }
  for (const q in o) o[q].sort((a, b) => b[2] - a[2] || b[3] - a[3] || a[4] - b[4] || (a[0] < b[0] ? -1 : 1)); return o;
}
// 과목마다 자리 { 과목: { 학교: 수 } }: 대상자들의 자리 + 공고한 빈자리 (학업은 그 학교에 모자란 교과부터)
function tcRotS(s, H, L) {
  const P = {}, add = (q, id) => { const o = P[q] = P[q] || {}; o[id] = (o[id] || 0) + 1; }; for (const q in L) for (const e of L[q]) add(q, e[1]);
  for (const sc of tcPuL(s)) { const V = tcVac(s, sc, H.y); for (const k in V) { const b = k === 'study' ? tcSgB(s, sc) : null, G = b && TCG_ST.slice().sort((p, q) => b(q) - b(p)); for (let i = 0; i < V[k]; i++) add(G ? `study.${G[i % G.length]}` : k, sc.id); } }
  return P;
}
function tcRotGo(s, H) {
  H.rt = []; H.ro = {}; const L = tcRotL(s, H), P = tcRotS(s, H, L), at = {}, M = []; for (const sc of tcPuL(s)) at[sc.id] = schAttr(s, sc);
  npcSeeded(`${s.w.id}:tcrt:${H.y}`, () => {
    for (const q of Object.keys(L).sort()) {
      const Z = Object.assign({}, P[q]), A = Object.keys(Z).sort();
      for (const e of L[q]) {
        const [id, f] = e, me = id === s.me, B = A.filter(i => i !== f), O = B.filter(i => Z[i] > 0), h = me && H.rhp && H.rhp.length ? H.rhp : B.map(i => [i, at[i] + U.normal(0, TCO.nz)]).sort((a, b) => b[1] - a[1]).slice(0, TCL.hp).map(e => e[0]);
        const w = h.findIndex(i => O.includes(i)), to = w >= 0 ? h[w] : O.length ? U.pick(O) : f; Z[to]--; if (me) H.rr = [to, w + 1, L[q].indexOf(e) + 1, L[q].length]; if (to !== f) M.push([id, f, to, q.split('.')[0]]);
      }
    }
  });
  for (const [id, f, to, k] of M) { const o = H.ro[f] = H.ro[f] || {}, b = s.w.S[to]; o[k] = (o[k] || 0) + 1; if (!b.hq || b.hq[0] !== H.y) b.hq = [H.y, []]; b.hq[1].push([k, id, 0, 0, 1]); H.X[id] = to; H.rt.push(id); }
  if (H.rr && !H.rw) addLog(s, `🏫 ${tcRotTx(s, H)}`, 'career'); // 창 없이 정해졌다
}
function tcRotTx(s, H) { const [to, w] = H.rr, sc = s.w.S[to], m = tcMySc(s); return to === m.id ? `전보 대상이지만 다른 공립 학교에 자리가 없어 ${m.n}에 남는다.` : `${josa(sc.n, '으로')} 전보 발령을 받았다. (${w && H.rhp && H.rhp.length ? `${w}희망` : '교육청 배정'}) 3월에 부임한다.`; }
// 플레이어가 대상이면 희망 학교를 묻고 멈춘다 (1). 다른 학교에 자리가 없으면 묻지 않는다
function tcRotAsk(s, H) {
  if (H.ra) return 0; H.ra = 1; if (soAway(s)) return 0; const sc = tcOn(s) ? tcMySc(s) : null; if (!sc || !sc.pu) return 0;
  const L = tcRotL(s, H), q = Object.keys(L).find(q => L[q].some(e => e[0] === s.me)); if (!q) return 0; const P = tcRotS(s, H, L)[q], O = Object.keys(P).filter(i => i !== sc.id).sort((a, b) => s.w.S[b].fm - s.w.S[a].fm || (a < b ? -1 : 1)), i = L[q].findIndex(e => e[0] === s.me); if (!O.length) return 0;
  H.wt = 'tc_rot'; queueEv(s, 'tc_rot', 0, { y: H.y, f: sc.id, n: L[q][i][2], O: O.map(i => [i, P[i]]), rk: [i + 1, L[q].length], hp: [null, null, null] }, true); return 1;
}
E({
  id: 'tc_rot', cat: '학교', title: '전보 희망 학교', tag: 'career', card: 'cbp-card', keepPop: true,
  cond: (s, d) => { const H = tcHr(s); return !!H && H.y === d.y && H.wt === 'tc_rot' && calM(s) === 1 && tcOn(s) && !s.army && tcMySc(s).id === d.f; },
  text: () => '', form: () => [], submitT: () => '희망 학교를 낸다', sim: () => ({}),
  html: (s, d) => spK([['지금 학교', U.esc(s.w.S[d.f].n)], ['근무', `${d.n}년`], ['과목', U.esc(tcTM(tcMeR(s)))], ['전보 순위', `${d.rk[1]}명 중 ${d.rk[0]}번째`]], ' four') + tcHpTable(s, d.O.filter(e => s.w.S[e[0]]).map(([i, n]) => [s.w.S[i], n]), d.hp, ['교사 만족도', sc => schTs(s, sc)]),
  submit(s, d) { const H = tcHr(s); H.rhp = d.hp.filter(Boolean); H.rw = 1; tcPickOn(s, 'tc_rot'); return { log: H.rr ? tcRotTx(s, H) : '' }; },
});
