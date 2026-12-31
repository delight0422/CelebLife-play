'use strict';
// ───── v491: 대표 자리 (주식회사 ⑤) ─────
// 사용자 (2026-12-28): 지분이 더 적으면 대표 자리를 뺏기는 정도로 — 지분이 가장 많은 주주가 대표를 정한다. 나라 몫은 세지 않고, 같으면 지금 대표 쪽
//   물러남 (shLose): 회사는 세계의 회사가 된다 (heir.js coHandover — 자녀에게 넘길 때와 같은 길). 나는 주주로 남아 배당을 받는다
//     본사 (받아 줄 자리가 있는 첫 분야)의 주주는 내 회사의 주주 그대로, 함께 넘어간 자회사는 그 본사가 모두 가진다 ('c:' + 본사 열쇠)
//     새 대표: 최대 주주가 사람이면 본인 (다른 자리가 없을 때), 회사면 그 회사의 본부장. 앉을 사람이 없으면 지금 전문 CEO → 본부장 → 세계의 경영인
//   취임 (shTake): 내가 가장 많은 주주인 세계 회사를 내 회사로 (company.js hireMake를 주인으로 — d.own). 세계의 그 자리는 빈다. 그 회사가 모두 가진 자회사도 함께
//   세계 기록: c.shC = { 주주: 낸 돈 } (나까지) · c.ho = { loc 사옥 입지, g 그룹 이름 } · c.cf 대표가 된 본부장 (취임하면 본부장으로 돌아간다)
function shTop(L, cur) { let b = null; for (const e of L || []) if (e[0] !== 'gov' && e[1] > 0 && (!b || e[1] > b[1] || e[1] === b[1] && e[0] === cur)) b = e; return b ? b[0] : null; }
//   내 쪽: 나와 내 자녀의 주식은 합쳐서 센다 (실제 법에서도 최대 주주는 가족까지 합쳐 가린다 — 특수관계인)
function shKid(s, h) { return h !== s.me && (kidOwnId(s, h) || !!KID_FAM && KID_FAM.has(h)); }
function shTopS(s, L, cur) { const B = []; for (const [h, n] of L || []) shGiveTo(B, shKid(s, h) ? s.me : h, n); return shTop(B, cur); }
//   지금 대표를 정한 쪽 (주식 수가 같으면 이쪽이 이긴다): 마지막으로 가장 많았던 주주 c.tp, 없으면 대표 본인
function shCur(s, c) { const p = c.tp; return p && (c.sh || []).some(e => e[0] === p || p === s.me && shKid(s, e[0])) ? p : c.ceo; }
// 거래 뒤 가장 많은 주주
function shAfter(s, t, mode, n, h) { const L = t.sh.map(e => e.slice()); if (mode === 'sell') L.find(e => e[0] === s.me)[1] -= n; shGiveTo(L, h, n); return shTopS(s, L, s.me); }
//   받아 줄 세계 자리가 없어 문을 닫는 분야
function shShutFs(s, t) { return coFields(t).filter(f => !coHandSlot(s, f)); }
function shLoseTx(s, t, h) {
  const X = shShutFs(s, t).map(f => `「${coFName(t, f)}」`);
  if (X.length === coFields(t).length) return `${josa(shWN(s, h), '이가')} 가장 많은 주주가 되어 대표 자리를 잃는다. 맡길 곳이 없어 ${josa(X.join(' · '), '은는')} 문을 닫고, 남은 돈은 주주가 지분율대로 나눈다.`;
  return `${josa(shWN(s, h), '이가')} 가장 많은 주주가 되어 대표 자리를 잃는다. 주식은 그대로 남아 배당을 받는다.${X.length ? `\n\n맡길 곳이 없어 ${josa(X.join(' · '), '은는')} 문을 닫는다.` : ''}`;
}
// ── 물러남 ──
function shLose(s) {
  const t = coT(s), h = shTopS(s, t.sh, s.me), who = shWN(s, h), nm = t.name;
  const L = coHandover(s, false, h), M = L.find(e => e.k), X = L.filter(e => !e.k).map(e => `「${e.n}」`);
  t.endNote = `${nm} 대표 (최대 주주가 바뀜)`; WSH_H = null;
  milestone(s, `${age(s)}세에 ${josa(who, '이가')} 가장 많은 주주가 되어 「${nm}」 대표 자리에서 물러났다.`);
  return `「${nm}」 대표 자리에서 물러났다.${M && M.ceo ? ` 새 대표는 ${M.ceo}${jo(M.ceo, '이')}다.` : ''}${X.length ? ` ${josa(X.join(' · '), '은는')} 문을 닫았다.` : ''}${L.tx ? ` ${L.tx}` : ''}`;
}
//   사람이 지금 다른 일 없이 대표를 맡을 수 있나 (own: 자기 자리에서 옮겨 앉을 때)
function shFree(s, r, ps) {
  const x = r && s.people[r.id], a = r ? calY(s) - r.by : 0;
  return !!r && wcoAlive(s, r.id) && a >= 25 && a < WP.be && (ps || !r.ps) && !r.sj && !r.tm && !r.sct && !r.va && !r.yc && !r.ag && r.ij == null && !milOn(s, r.id, r) && !(x && (x.co || SH_FAM.includes(x.rel)));
}
//   새 최대 주주가 정한 대표를 앉힌다 (없으면 null — 부른 쪽이 예전처럼). cl: 지금 대표를 물러나게 하는 일
function shSeat(s, k, h, cl) {
  const y = calY(s); let r = null;
  if (String(h).startsWith('c:')) {
    const q = h.slice(2), c = s.w.C[q], H = c ? WCO_HD.filter(g => c[g] && shFree(s, s.w.P[c[g]], 1)).sort((a, b) => wcoLv(s, c[b], 'biz') - wcoLv(s, c[a], 'biz'))[0] : null;
    if (H) { r = s.w.P[c[H]]; wcoOut(s, q, c, H, y, 'ceo'); delete r.dv; }
  } else if (shFree(s, s.w.P[h])) r = s.w.P[h];
  if (!r) return null;
  cl(); wcoSit(s, k, 'ceo', r, y); return { name: srNm(r) };
}
//   넘어가는 내 회사에 (heir.js coHandover)
function shHandTop(s, T, f, k, h) {
  return shSeat(s, k, h, () => { const x = ceoP(s, coCeo(T, f)); coCeoGone(s, T, true, f); const r = x && x.alive !== false ? wReg(s, x) : null; if (r && !r.ps && !r.sj && !r.ag && !r.tm) { r.st = 1; r.ly = calY(s); } });
}
//   주식을 세계 기록으로 (heir.js coHandover 끝). to: 본사가 된 분야
function shHandSh(s, t, L, to) {
  const M = L.find(e => e.f === to); if (!M || !M.k) return;
  const c = s.w.C[M.k]; c.sh = t.sh.filter(e => e[1] > 0).map(e => e.slice()); c.shC = Object.assign({}, t.shC, { [s.me]: Math.round(t.inv || 0) }); c.ho = { loc: t.loc }; if (t.gname) c.ho.g = t.gname; if (t.ni && t.ni.length) c.nh = t.ni.slice(); if (t.ag) c.ni = Math.max(0, Math.round(t.ag.net - t.ag.tax)); // v499: 3월 결산 전이면 아직 나누지 않은 지난해 몫도 (worldco.js wcoFinMar)
  for (const e of L) if (e.k && e !== M) { const c1 = s.w.C[e.k]; c1.sh = [['c:' + M.k, WSH.min]]; c1.px = wcoPx0(s, e.k, c1); }
  c.px = t.px; c.tp = shTopS(s, c.sh, s.me);
}
// ── 세계 회사: 가장 많은 주주가 바뀌면 (주주가 세상을 떠남 · 주주 회사가 문을 닫음) 새 최대 주주가 대표를 정한다. a: 바뀌기 전 최대 주주 ──
function wcoTopChk(s, k, a) {
  const c = s.w.C[k], b = c && c.sh ? shTopS(s, c.sh, a) : null; if (b) c.tp = b; if (!b || b === a) return;
  if (b === s.me) { addLog(s, `「${wcoSlot(k).n}」의 가장 많은 주주가 됐다.`, 'career'); return; }
  if (c.ceo !== b && !wcoMine(s, k)) shSeat(s, k, b, () => { if (c.ceo) wcoOut(s, k, c, 'ceo', calY(s), 'move'); });
}
// 달마다 (shFundMonth): 상속 · 주주 회사의 폐업으로 다른 주주가 더 많아졌으면
function shTopMonth(s, t) { if (t.sh && shTopS(s, t.sh, s.me) !== s.me && !hasQ(s, 'co_lose')) queueEv(s, 'co_lose', 0, {}); }
E({
  id: 'co_lose', cat: '주주', tag: 'career', title: '대표 자리',
  cond: s => shLive(s) && shTopS(s, coT(s).sh, s.me) !== s.me,
  text: s => { const t = coT(s); return shLoseTx(s, t, shTopS(s, t.sh, s.me)); },
  ch: () => [{ t: '물러난다', f: s => shLive(s) && shTopS(s, coT(s).sh, s.me) !== s.me ? shLose(s) : '' }],
});
// 대표 자리를 잃는 거래 (co_fund_pick에서 고른 뒤)
E({
  id: 'co_fund_ok', cat: '주주', tag: 'career', title: '대표 자리를 잃는 거래',
  cond: s => shLive(s) && !!coT(s).fnd,
  text: (s, d) => `이 거래를 하면 ${shLoseTx(s, coT(s), shAfter(s, coT(s), d.mode, d.n, d.o.h))}`,
  ch: (s, d) => [
    { t: '거래한다', f: s => { const t = coT(s); if (!shOfferOk(s, d)) { delete t.fnd; return '그사이 사정이 바뀌어 거래가 되지 않았다.'; } delete t.fnd; const a = shTrade(s, t, d.mode, d.n, d.o); return `${a}\n\n${shTopS(s, t.sh, s.me) !== s.me ? shLose(s) : ''}`; } },
    { t: '그만둔다', f: s => { delete coT(s).fnd; return ''; } },
  ],
});
//   고른 제안이 아직 되나 (shares.js co_fund_pick · co_fund_ok)
function shOfferOk(s, d) { const o = d.o, k = String(o.h).startsWith('c:') ? o.h.slice(2) : null; return shLive(s) && !!coT(s).fnd && !shRisk(coT(s)) && (d.mode !== 'sell' || o.px <= shSellPx(s, coT(s)) * SHI.hi + 1 /* v501: 그사이 회사 사정이 나빠졌으면 예전 값에는 팔리지 않는다 */) && (k ? !!s.w.C[k] && s.w.C[k].y0 === o.y0 && shCoRoom(s, k) >= o.v : shPsRoom(s, o.h) >= o.v) && (d.mode === 'new' || shN(coT(s), s.me) > d.n && shSellPx(s, coT(s)) > 0); }

// ── 취임 ──
function shKF(kd) { return Object.keys(CO_HK).find(f => CO_HK[f] === kd) || null; }
// 내가 주식을 가진 세계 회사 [열쇠, 주식 수] · 그 가운데 내가 가장 많은 주주인 곳
function shMyW(s) { const C = wcoOn(s) && s.w.C, L = []; for (const k in C || {}) if (C[k].sh) { const n = shN(C[k], s.me); if (n) L.push([k, n]); } return L; }
function shTakeL(s) { return shMyW(s).filter(([k]) => shTopS(s, s.w.C[k].sh, shCur(s, s.w.C[k])) === s.me && !wcoMine(s, k)).map(x => x[0]); }
//   v499: 내가 가장 많은 주주인 세계 회사인가 — 그 회사에서는 고용 CEO 제의가 오지 않는다 (취임하면 된다. company.js ceoOfferMonth · lead.js ldCeoMe · searchfirm.js sfCeoMe)
function shMineTop(s, k) { const c = wcoOn(s) && s.w.C[k]; return !!c && shN(c, s.me) > 0 && shTopS(s, c.sh, shCur(s, c)) === s.me; }
//   재산의 주식 줄: 내 회사 · 세계 회사 [이름, 주식 수, 값]
function shMineL(s) {
  const t = coOn(s) ? coT(s) : null, L = []; if (t && !t.hire && t.sh) L.push([t.name, shN(t, s.me), Math.round((t.px || 0) * shN(t, s.me)), shPct(t, s.me)]);
  for (const [k, n] of shMyW(s)) L.push([wcoSlot(k).n, n, Math.round((s.w.C[k].px || 0) * n), shPct(s.w.C[k], s.me)]); return L;
}
//   그 회사 사람으로 일하는 내 직업
function shJobsAt(s, k) { const x = coSlots().find(z => z.k === k); if (!x) return []; const [pf, ix] = k.split(':'), id = pf === 'ag' ? ix : null, c = { id, key: id || `${pf}.${ix}`, n: x.o.n, p: pf }; return CAREER_IDS.filter(j => CO_AFF[j] && trackOn(s, j) && CO_AFF[j](s.tracks[j], c)); }
const SH_EMP = ['marketer', 'headhunter', 'trainer', 'anr', 'acttrainer', 'editor', 'animator']; // 대표가 되며 그만두는 직원 일 (company.js hireLeaveJob)
function shTakeWhy(s, k) {
  const sl = wcoSlot(k); if (!sl || !s.w.C[k]) return '문을 닫았다';
  if (coOn(s)) return `지금 「${coT(s).name}」의 대표다`;
  if (!shKF(sl.kd) || (sl.mk || 'kr') !== 'kr') return '직접 운영할 수 없는 분야';
  if (s.army) return '군 복무 중';
  if (age(s) < G2_CO_AGE) return `${G2_CO_AGE}세부터`;
  //   v499: 함께 받는 자회사의 직원 일도 그만둔다. 그 밖의 계약 · 겸직 규칙은 그대로 본다
  const K = [k].concat(shSubsOf(s, k)), B = K.find(q => shJobsAt(s, q).some(j => !SH_EMP.includes(j))); if (B) return `지금 ${josa(wcoSlot(B).n, '과와')} 계약 중`;
  const J = [...new Set(K.flatMap(q => shJobsAt(s, q)))], a = agencyContract(s, J); if (a) return `지금 ${josa(a, '과와')} 계약 중`;
  return jobBlock(s, 'agency', null, J);
}
//   함께 받는 자회사: 그 회사가 모두 가진 세계 회사 (분야마다 하나)
function shSubsOf(s, k) {
  const H = 'c:' + k, C = s.w.C, F = new Set([shKF(wcoSlot(k).kd)]), L = [];
  for (const q in C) { const f = q !== k && C[q].sh && shN(C[q], H) === shTot(C[q]) && shTot(C[q]) > 0 && (wcoSlot(q).mk || 'kr') === 'kr' ? shKF(wcoSlot(q).kd) : null; if (f && !F.has(f)) { F.add(f); L.push(q); } }
  return L;
}
// 세계의 그 자리를 비운다 (문을 닫은 것이 아니다 — 문 닫은 회사 목록에 남기지 않는다. game.js coCloseOnly와 같게 자리만)
function shSlotOff(s, k, nm) {
  const x = coSlots().find(z => z.k === k), id = k.startsWith('ag:') ? k.slice(3) : null, y = calY(s), o = s.w.wo && s.w.wo[nm], r = o && s.w.P[o]; if (!x) return;
  if (r && r.ps && r.ps[3] === 'own') { wPosEndR(s, r, y, false); const p = s.people[o]; if (p && p.alive !== false) p.job = `전 ${nm} 회장`; } else if (o) delete s.w.wo[nm];
  coOffMap(s)[k] = 1; x.o.off = 1; if (!(s.coGone = s.coGone || []).includes(nm)) s.coGone.push(nm);
  if (id) tpAgGone(s, id, nm);
  if (id && x.o.kind === 'mcn') wcoMcnFree(s, id);
  delete s.w.C[k].sh; wcoClose(s, k); if (id && s.w.vc) delete s.w.vc[id]; if (id && s.mcnCo) delete s.mcnCo[id]; if (id && s.cutAg) delete s.cutAg[id];
  if (s.coNames) delete s.coNames[k]; if (s.coMod) delete s.coMod[k]; x.set(CO_OFF_N(k)); coProdCo();
}
// 버츄얼 기획사: 그 회사의 기수 명단 (npc.js s.w.vr)과 약속한 연습생을 내 회사로 (heir.js coHandVt의 반대)
//   v502: 기수 명단에 없는 소속 버튜버 (업계 목록 s.npc.L — 혼자 데뷔해 이 회사와 계약했다)도 '0기'로 묶어 이어받는다 (g.v0 — 실제 버츄얼 기획사도 따로 데뷔한 사람들을 0기로 묶는다). 기수 한도에는 들지 않는다. 구독자 · 활동 이름 · 데뷔한 해 · 계약이 끝나는 달 그대로
function shTakeVt(s, t, k) {
  const id = k.slice(3), w = s.w, y = calY(s), c = w.C[k], G = {}, F = t.f.vidol; vrEnsure(s); for (const r of vrL(s, { id })) (G[r.vg || 1] = G[r.vg || 1] || []).push(r);
  t.vfirst = true; t.gen = t.gen || {};
  for (const n of Object.keys(G).map(Number).sort((a, b) => a - b)) {
    const ids = [], vy = Math.min(...G[n].map(r => r.vy || y)), m = Math.max(1, (y - vy) * 12);
    for (const r of G[n]) {
      let x = s.people[r.id]; if (!wcoAlive(s, r.id) || x && x.co) continue; const V = { given: r.vn || r.n, subs: r.sb || 0, d3: r.v3d ? 1 : 0 };
      if (!x) { x = coCand(s, t, 'vt', r.g, { id: r.id, name: r.n, a: U.clamp(y - r.by, 14, 60) }); wApply(s, x, r); } wRealSk(s, x, r);
      const L = w.vr[id], i = L.indexOf(r.id); if (i >= 0) L.splice(i, 1); for (const q of ['va', 'vg', 'vy', 'vn', 'sb', 'v3d']) delete r[q]; if (x.vi) x.vi.gone = y;
      x.co = { f: 'vidol', role: 'tr', kind: 'vt', part: null, since: s.t - m - 12, cost: 0, given: V.given, av: Math.min(3, F.tier + 1), d3: !!V.d3, subs: V.subs, peak: V.subs, luck: U.normal(0, 2) };
      t.tr.push(x.id); ids.push(x.id);
    }
    if (!ids.length) continue;
    const g = coMakeGroup(s, t, 'vt', `${n}기`, ids); g.gen = n; g.debuted = true; g.debutY = vy; g.debutT = s.t - m; g.months = m + 4; g.t0 = s.t - g.months; while (g.cEnd <= g.months) g.cEnd += 60;
    g.f.kr = coVSubs(s, g); g.peakF = coGFans(g); g.debt = Math.round((c.vd || {})[n] || 0); g.paidOnce = g.debt <= 0;
  }
  const V0 = npcOn(s) ? s.npc.L.filter(n => n.f === 'vtuber' && n.ag === wcoSlot(k).n && !n.me0) : [], M = [];
  for (const n of V0) {
    const r = mktBNpcR(s, n); let x = r && s.people[r.id]; const met = !!x; /* 이미 만난 사람은 보이던 특기 그대로 */ if (!r || !wcoAlive(s, r.id) || x && x.co) continue; if (!n.bs || r.sb == null) mktBNpcSeed(s, n, r); /* 이달에 갓 데뷔한 사람 */ const sb = Math.round(r.sb || 0), m = Math.max(1, s.t - npcD0(s, n)), vy = Math.floor((y * 12 + calM(s) - m) / 12);
    if (!x) { x = coCand(s, t, 'vt', r.g, { id: r.id, name: r.n, a: U.clamp(y - r.by, 14, 60) }); wApply(s, x, r); } if (!wRealSk(s, x, r) && !met && n.sk != null) coVtFit(s, x, n.sk);
    s.npc.L.splice(s.npc.L.indexOf(n), 1); wEnd(s, n, 'co'); if (x.vi) x.vi.gone = y;
    x.co = { f: 'vidol', role: 'tr', kind: 'vt', part: null, since: s.t - m - 12, cost: 0, given: n.n, av: Math.min(3, F.tier + 1), d3: sb >= VI_3D[wcoSlot(k).t || 1], subs: sb, peak: Math.max(sb, Math.round(n.yb || 0)), luck: U.normal(0, 2), vy };
    t.tr.push(x.id); M.push({ id: x.id, m, vy, left: n.ce != null ? Math.max(1, n.ce - s.t) : 24, db: wcoNpcDebt(s, n) || 0 });
  }
  if (M.length) {
    const g = coMakeGroup(s, t, 'vt', '0기', M.map(q => q.id)), m = Math.max(...M.map(q => q.m)); Object.assign(g, { gen: 0, v0: 1, debuted: true, debutY: Math.min(...M.map(q => q.vy)), debutT: s.t - m, months: m + 4, t0: s.t - m - 4, cEnd: m + 4 + Math.min(...M.map(q => q.left)) });
    g.f.kr = coVSubs(s, g); g.peakF = coGFans(g); g.debt = Math.round(M.reduce((a, q) => a + q.db, 0)); g.paidOnce = g.debt <= 0;
  }
  t.gen.vidol = Math.max(0, w.vgn[id] || 0, ...t.groups.map(g => g.gen || 0));
  if (tpOn(s)) for (const r of s.tp.L.filter(r => r.k === 'vt' && r.pw && r.pw[0] === k)) { const m0 = r.hb && r.hb[0] === id ? r.hb[1] : r.pw[1]; delete r.pw; const x = tpPerson(s, r, t, `${t.name} 연습생`); tpTake(s, [x.id]); x.job = '연습생'; x.co.role = 'tr'; x.co.since = m0 != null ? m0 : s.t; delete x.co.re; delete x.co.rv; t.tr.push(x.id); }
}
//   특기를 모르는 업계 버튜버 (처음 세계의 기록 — 실력 n.sk 하나): 방송 실력 (company.js coVAppeal의 식)이 그 실력이 나오게 (company.js coSkFit과 같은 뜻)
function coVtFit(s, x, sk) {
  for (const k of ['variety', 'vocal']) if (!has(x, k)) learnSkill(s, x, k, 20); const L = learnedSkills(x).map(k => [x.sk[k], x.sk[k].lv]), v = () => talkLv(x) * 0.6 + Math.max(lv(x, 'vocal'), lv(x, 'game'), lv(x, 'acting')) * 0.4, set = m => { for (const [q, l] of L) q.lv = U.clamp(Math.round(l * m), 1, 98); }; let b = null;
  for (let m = 0.3; m <= 5; m += 0.05) { set(m); const d = Math.abs(v() - sk); if (!b || d < b[1]) b = [m, d]; }
  set(b[0]); for (const [q] of L) { q.best = q.lv; q.pot = Math.max(q.pot || 0, q.lv); }
}
// 자회사 하나를 본사에 묶는다 (heir.js coHandT의 반대 — 자기 사옥을 가진 자회사로)
function shMerge(t, t2) {
  const f = t2.main, F = t.f[f] = t2.f[f]; F.name = t2.name; F.own = 1; F.bld = t2.bld; if (t2.rsP) delete t2.rsP;
  for (const q of ['tr', 'groups', 'staff', 'crs', 'vw', 'aw', 'vdone', 'adone']) t[q] = (t[q] || []).concat(t2[q] || []);
  t.gen = Object.assign({}, t2.gen, t.gen); t.dvN = Math.max(t.dvN || 0, t2.dvN || 0); if (t2.vfirst) t.vfirst = true; t.peakF = Math.max(t.peakF || 0, t2.peakF || 0);
}
// v499: 취임하는 해의 장부 (wcoTake · wcoClose가 지우기 전에) — 올해 번 돈 · 쓴 돈 · 이자 · 받은 배당, 3월 결산 전이면 지난해 순이익 (nz)과 법인세 (tx), 최근 작품
function shBooks(c) { return { bi: c.bi || 0, be: c.be || 0, ii: c.ii || 0, ie: c.ie || 0, dt: c.dt || 0, dq: c.dq || 0, nz: c.nz, tx: c.nz != null && c.tx || 0, pt: c.pt || 0, dv: c.dv || 0, ni: c.ni || 0, wk: (c.wk || []).slice() }; }
function shBooksIn(s, t, B, k0) { // B: { 분야: shBooks }
  const y = calY(s); let net = 0, tax = 0, on = 0, ni = 0;
  for (const f in B) {
    const F = t.f[f], b = B[f], P = (l, v) => { v = Math.round(v); if (v) { F.Y[l] = (F.Y[l] || 0) + v; t.Y[l] = (t.Y[l] || 0) + v; } };
    P('취임 전 수입', b.bi); P('취임 전 지출', -b.be); P(ECON_LABELS[0], b.ii); P(CO_DEBT_INT, -b.ie); P('투자 배당', b.dt); P('배당 받음', b.dq); if (b.pt) F.taxMid = (F.taxMid || 0) + b.pt;
    if (b.nz != null) { on = 1; net += b.nz + b.tx - (f === k0 ? 0 : b.dv) /* 자회사가 본사에 준 배당은 본사 순이익에 들어 있다 */; tax += b.tx; }
    else if (f === k0) ni = b.ni; // 1~2월에 넘겨진 회사 (shHandSh): 세금을 뗀 지난해 몫만 남아 있다. 순이익 기록 (nh)에는 이미 들어 있다
    for (const e of b.wk) if (e[4] !== -1 && y - e[0] <= 2) shWkIn(t, f, e);
  }
  if (on) { t.ag = { y: y - 1, net, tax }; t.ni = [net - tax].concat(t.ni || []).slice(0, SH.wt.length); }
  else if (ni > 0) t.ag = { y: y - 1, net: ni, tax: 0 };
}
//   세계 회사의 작품 한 줄 (worldco.js wcoWkE)을 내 회사의 작품 기록으로. old: 취임하기 전에 만든 작품 (후속작은 만들지 않는다 · 남은 돈은 적지 않는다)
function shWkIn(t, f, e) { const an = f === 'anime', id = 'o' + e[0] + e[2]; (an ? t.adone : t.vdone).push({ id, ip: id, n: 1, title: e[2], base: e[2], kind: an ? e[1].slice(1) : e[1], sc: e[4] === 2 ? MKV.big : e[4] === 1 ? MKV.hit : 45, y: e[0], res: wcoWkRes(e) || '공개', old: 1 }); }
//   세계 회사일 때 만들던 작품이 취임한 뒤 공개되면 (worldco.js wcoWork): 평판은 세계 회사와 같은 값 · 작품 기록 한 줄
function shWorkMine(s, P, v, big, hit, e) {
  const F = P.t.f[P.f], up = v => { F.rep = U.clamp(F.rep + v * (100 - F.rep) / WCO.rn, 0, 100); }; if (hit) up(big ? WCO.ev.vbig : WCO.ev.vhit);
  if (v.k === 'anime' && mktVRk(v) === 'ott' && v.r === 1) up(WCO.ev.aott1); // OTT 애니 주간 1위 (market.js와 같게)
  shWkIn(P.t, P.f, e); addLog(s, `취임 전부터 만들던 ${wcoWkLine(e)}`, 'career');
}
function shTake(s, k0) {
  const C = s.w.C, c0 = C[k0], y = calY(s), S = { sh: c0.sh.map(e => e.slice()), px: c0.px, nh: c0.nh, C: Object.assign({}, c0.shC), ho: c0.ho || {}, n: wcoSlot(k0).n }, K = [k0].concat(shSubsOf(s, k0)), H = 'c:' + k0;
  for (const q of K) for (const j of shJobsAt(s, q)) hireLeaveJob(s, j);
  //   그 회사가 가진 다른 회사의 주식 (자회사가 아닌 곳)은 주주에게 (내 회사가 다른 회사의 주식을 갖는 것은 18에서)
  for (const q of K.slice(1)) delete C[q].sh; for (const q of K) wcoShShut(s, q, S.sh); // v499: 자회사가 가진 것도 본사의 주주에게
  const old = s.tracks.agency, BK = {}; let t = null;
  for (const q of K) {
    const sl = wcoSlot(q), f = shKF(sl.kd), nm = sl.n, c = C[q], hd = c.cf && c.cf === c.ceo && wcoAlive(s, c.cf) ? [c.cf, (s.w.P[c.cf].ps || [y])[0]] : null;
    if (t) s.tracks.agency = {}; BK[f] = shBooks(c);
    const u = hireMake(s, { f, n: nm, tier: sl.t, cond: 'flat', sal: 0, dir: 'grow', own: 1, mcn: sl.kd === 'mcn' ? q.slice(3) : null }), F = u.f[f];
    F.money -= u.hire.seed || 0; F.cap = Math.max(0, F.money); if (f === 'vidol') { shTakeVt(s, u, q); coSeatFix(s, u); }
    if (hd) { const r = s.w.P[hd[0]]; if (r && !r.ps && wcoAlive(s, r.id)) { const x = coStaffFromW(s, u, r, 'mkt', null, f); coWHired(s, x); Object.assign(x.co, { role: 'staff', since: s.t - Math.max(1, (y - hd[1]) * 12), f }); x.job = CO_JOBS.mkt; u.staff.push(x.id); rvC(s, x); dvHdSet(s, u, f, (F.dvs || []).find(d => !d.hd) || dvNew(u, f), x); } }
    delete u.hire; const mk = 'me:' + coMeId(s, u, f); schPaRekey(s, q, mk); shSlotOff(s, q, nm); (s.usedNames = s.usedNames || []).push(nm);
    if (t) shMerge(t, u); else t = u;
  }
  s.tracks.agency = t; t.hist = ((old && old.hist) || []).concat(old && old.name ? [coHistLine(old)] : []);
  const mine = (S.sh.find(e => e[0] === s.me) || [0, 0])[1]; Object.assign(t, { sh: S.sh, px: S.px, inv: S.C[s.me] != null ? S.C[s.me] : Math.round(mine * (S.px || 0)), out: 0, payR: 0, keepR: 1, loc: S.ho.loc || (CO_LOC[s.region] ? s.region : 'metro') }); if (S.nh) t.ni = S.nh.slice(); if (S.ho.g) t.gname = S.ho.g;
  shBooksIn(s, t, BK, shKF(wcoSlot(k0).kd));
  delete S.C[s.me]; if (Object.keys(S.C).length) t.shC = S.C;
  milCo(s); coSync(t); coSeatFix(s, t); t.rankMax = coRank(t); shFix(s, t); WSH_H = null; wcoIdxC(s, true);
  milestone(s, `${age(s)}세에 「${t.name}」 대표로 취임했다.`); learnMe(s, 'biz', null, true);
  return `「${t.name}」의 대표로 취임했다. 내 지분율은 ${shPcT(shPct(t, s.me))}다.${K.length > 1 ? ` 자회사 ${coFields(t).filter(f => f !== t.main).map(f => `「${coFName(t, f)}」`).join(' · ')}도 함께 운영한다.` : ''}`;
}
E({
  id: 'co_take_own', cat: '주주', tag: 'career', title: '대표 취임',
  cond: s => shTakeL(s).length > 0,
  text: s => { const L = shTakeL(s); return L.length === 1 ? `「${wcoSlot(L[0]).n}」의 가장 많은 주주다. 대표로 취임하면 회사를 직접 운영한다.` : '가장 많은 주주인 회사 가운데 어디의 대표로 취임할까?'; },
  ch: s => shTakeL(s).map(k => { const c = s.w.C[k], w = shTakeWhy(s, k), r = c.ceo && s.w.P[c.ceo]; return { t: `「${wcoSlot(k).n}」 대표로 취임한다`, h: `지분율 ${shPcT(shPct(c, s.me))} · 시가총액 ${fmtWon(shCap(c))}${r ? ` · 지금 대표 ${srNm(r)}` : ''}${w ? ` · ${w}` : ''}`, ok: () => !shTakeWhy(s, k), f: s => shTakeWhy(s, k) ? '' : shTake(s, k) }; }).concat([{ t: '다음에 한다', no: 1, f: () => '' }]),
});
// 메인 화면 왼쪽의 단추 (main.js nxTabs)
function shTakeTab(s) {
  if (s.ended || coOn(s) || !wcoOn(s)) return ''; const L = shTakeL(s); if (!L.length) return ''; const w = L.every(k => shTakeWhy(s, k)) ? shTakeWhy(s, L[0]) : '';
  return `<button type="button" class="nx-tab nx-add" aria-label="대표 취임" ${w ? `data-g2why="${U.esc(w)}"` : 'data-cotake="1"'}>${nxSvg(NX_CI[shKF(wcoSlot(L[0]).kd)] || NX_I.co)}<span class="nx-tx">대표 취임</span></button>`;
}
//   회사 이름을 바꾸면 만들고 있던 작품의 제작사 이름도 (작품은 제작사를 이름으로 찾는다)
function shWorkNm(s, old, nm) { for (const v of (s.w && s.w.mk && s.w.mk.V) || []) if (!v.o && v.cn === old) v.cn = nm; }
// 세계 회사가 만들던 작품은 취임한 뒤 내 회사 장부로 (worldco.js wcoWorkCost · wcoWorkMoney)
function shVidAt(s, v) { const P = wcoMoneyAt(s, v.cn); if (P) return P; const t = coOn(s) ? coT(s) : null, f = v.k === 'anime' ? 'anime' : 'video'; return t && !t.hire && t.f && t.f[f] && coFName(t, f) === v.cn ? { k: null, t, f } : null; }
