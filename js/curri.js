// ═══════ v402 (14-9): 트레이닝 매니저 · 커리큘럼 네 칸 · 상성 (기획-v402.md) ═══════
// 사용자: 커리큘럼은 한 사람 네 칸 (같은 특기를 여러 칸에 넣을 수 있다) · 대상은 연습생 · 신인 배우만 · "인당 4칸(o), 과부하는 40칸부터(o), 4칸 다 쓰면 과부하 카운트 2배(x)"
//   "완전히 매니저한테 맡기거나 아니면 특정 스탯 위주로 맡길 수 있도록 (버튼 하나로 맡기는 스탯 일괄 변경도 가능하게)" · 상성은 "친해지면 한 단계 풀림"
// 연습생 한 명의 기록 (내 회사 x.co · 세계 연습생 s.tp.L의 r · 플레이어 연습생 s.tracks.idol의 t — 같은 이름):
//   cu 네 칸 ['vocal', 'vocal', 'dance', 'rap'] · ta 분야마다 담당 { 특기: 트레이너 번호 } · td 함께한 달 { 트레이너 번호: 달 } · cm 맡기는 방식 (내 회사만 — 없으면 완전히 맡김 · 특기 · 'me' 직접)
//   트레이닝 매니저가 없는 회사는 아무것도 적지 않고 읽지 않는다 (v401과 같은 길)
// 편성은 난수를 쓰지 않는다 — 매니저가 잘못 읽는 크기 · 상성을 아는지는 번호로 정해진다 (work.js hashN — 같은 매니저는 같은 사람을 늘 같게 본다)
//   f 상성 배수 (한 달 양 전체에) · m 매니저 한 사람 몫 · ov 과중 (첫 명 · 그 뒤 한 명마다) · w 스카우트 몫 (나머지는 회사의 핵심 특기) · er 한계를 잘못 읽는 폭 · td [상성이 드러나는 달, 나쁜 상성이 풀리는 달]
//   aff 플레이어가 낀 사이가 풀리는 호감 · keep 지금 담당에게 주는 덤 · dm 같은 특기에 한 칸 더 넣을 때마다 값에 곱함 · ld '특기 하나 위주'에서 세 칸을 줄 재능 (가장 높은 다른 특기의 몇 배)
//   ask 담당 교체 건의 사이의 달 · wr 나쁜 상성 하나가 '그만둘까' 고민할 가능성을 늘리는 몫 · st 플레이어의 스트레스 (칸마다 [어색, 안 맞음])
//   rq 변경 요청을 받아 줄 가능성 [바탕, 매니저와의 호감, 그 특기의 레벨, 지금 담당과 안 맞음, 새 담당이 업무 과중]
//   on 끄면 매니저도 커리큘럼도 없다 (v401과 같은 길 — 시험용) · no 그 분야 트레이너가 없을 때 · vr 아이돌 · 솔로의 예능 (한 달 양이 작다) · vo 보컬과 랩 가운데 덜 맞는 쪽 (데뷔할 때는 둘 가운데 잘하는 하나와 춤을 본다 — npc.js tpPowQ)
const CU = { on: true, n: 4, f: [1.25, 1.1, 1, 0.9, 0.75], fn: ['잘 맞음', '좋음', '보통', '어색', '안 맞음'], m: 10, ov: [0.2, 0.04], w: 0.6, er: 20, td: [2, 24], aff: 70, keep: 1.08, ld: 0.95, no: 0.7, vr: 0.3, vo: 0.15, dm: 0.7, ask: 6, wr: 0.05, st: [0.4, 1], rq: [0.25, 0.4, 0.3, 0.3, 0.3] };
// 성격 궁합 (사용자 승인 계획의 표). 적지 않은 짝은 보통
const CU_FP = ['perfect-ambition kind-sensitive leader-clumsy prank-chatty calm-quirky blunt-cool', 'kind-clumsy kind-chatty kind-kind perfect-leader ambition-leader calm-sensitive calm-clumsy prank-quirky cool-perfect chatty-leader blunt-ambition', '',
    'perfect-prank blunt-chatty cool-chatty ambition-calm quirky-leader sensitive-prank cool-clumsy sensitive-sensitive leader-leader', 'blunt-sensitive perfect-clumsy perfect-calm sensitive-cool quirky-perfect ambition-clumsy'];
const CU_FT = (() => {
  const M = {};
  CU_FP.forEach((l, i) => l.split(' ').filter(Boolean).forEach(p => { const [a, b] = p.split('-'); M[a + '-' + b] = M[b + '-' + a] = i; }));
  return M;
})();
function CU_TXT(i) { return CU_FP[i].split(' ').map(p => p.split('-').map(k => (TRAITS.find(t => t.id === k) || {}).n).join('–')).join(' · '); } // 백과사전
function cuFt(a, b) { const v = CU_FT[a + '-' + b]; return v == null ? 2 : v; } // 0 잘 맞음 … 4 안 맞음
// 지금의 상성: 두 사람의 성격 · 함께한 달 m (플레이어가 낀 사이는 af 호감으로 한 단계 풀린다 — 아니면 af null)
function cuFit(a, b, m, af) { const v = cuFt(a, b); return v > 2 && (af != null ? af >= CU.aff : (m || 0) >= CU.td[1]) ? v - 1 : v; }
// 연습생 o { id, tr 성격 }와 트레이너 t { id, tr }의 상성 ('me' 플레이어)
function cuPair(s, o, t, m) { const x = o.id === 'me' ? s.people[t.id] : t.id === 'me' ? s.people[o.id] : null; return cuFit(o.tr, t.tr, m, o.id === 'me' || t.id === 'me' ? (x && x.aff || 0) : null); }
function cuU(...a) { return (hashN(a.join('|')) % 10007) / 10007; } // 0~1 (번호로 정해진다)
// 매니저가 두 사람의 상성을 아는가 (두 달 함께했거나 눈으로)
function cuKnow(M, a, b, m) { return (m || 0) >= CU.td[0] || !!M && cuU(M.id, a, b) < M.q * M.q; }
// 매니저들 [{ id, v 실력 0~100 }] → 한 사람 몫 n명으로 과중까지 넣은 q (0~1)
function cuOv(c) { return c <= CU.m ? 1 : Math.max(0, 1 - CU.ov[0] - CU.ov[1] * (c - CU.m - 1)); }
function cuMgr(L, n, e) { const l = Math.max(1, L.length), o = cuOv(coLoad(n / l, n / (e || l))); return L.map(e => ({ id: e.id, q: U.clamp(e.v, 0, 100) / 100 * o })); }
function cuMgrOf(M, id) { return M.length ? M[hashN(id) % M.length] : null; }
// 매니저가 본 재능의 값 (특기마다): 한 달에 자라는 만큼 (wGrow — 한계까지 남은 몫) × 재능. 2026-12-23 봇 16씨앗: 예전 식 (한계 6.5 : 여지 3.5 · 차이로 칸을 정함 · er 35)은 매니저가 없는 회사보다 데뷔에 쓰는 실력이 덜 늘었다. 고친 뒤 24씨앗 2년: 데뷔에 쓰는 실력 없음 59.0 · 보통 매니저 58.8 · 아주 좋은 매니저 59.2, 네 특기 평균 47.0 · 48.6 · 49.3
function cuVal(M, o, k, tr) {
  const e = z => U.clamp(o.pot(z) + (cuU(M.id, o.id, z) * 2 - 1) * CU.er * (1 - M.q * M.q), o.lv(z), 100), p = e(k), z = k === 'vocal' ? 'rap' : k === 'rap' ? 'vocal' : '';
  const w = o.vt ? 1 : k === 'variety' ? CU.vr : z && o.ks.includes(z) && (e(z) > p || e(z) === p && k === 'rap') ? CU.vo : 1;
  return 100 * w * Math.max(0.02, 1 - o.lv(k) / Math.max(1, p)) * Math.sqrt(p / 60) * (tr ? 1 : CU.no);
}
// 네 칸 (ks 배우는 특기 · V 특기마다 값 · cm 특기 하나 위주)
function cuSlots(ks, V, cm) {
  if (!ks.length) return [];
  const Q = ks.slice().sort((a, b) => V[b] - V[a] || ks.indexOf(a) - ks.indexOf(b)); let o;
  if (Q.length === 1) o = [Q[0], Q[0], Q[0], Q[0]];
  else if (cm && ks.includes(cm)) { const R = Q.filter(k => k !== cm); o = V[cm] >= CU.ld * V[R[0]] ? [cm, cm, cm, R[0]] : [cm, cm, R[0], R[1] || R[0]]; }
  else {
    o = []; for (let i = 0; i < CU.n; i++) { const v = k => V[k] * Math.pow(CU.dm, cuN(o, k)); o.push(Q.reduce((b, k) => v(k) > v(b) ? k : b, Q[0])); }
  }
  return o.sort((a, b) => ks.indexOf(a) - ks.indexOf(b));
}
function cuN(cu, k) { let n = 0; for (const z of cu || []) if (z === k) n++; return n; }
// 담당 고르기: 지도력 × 상성 (아는 만큼) × 업무 과중 × 지금 담당 덤. T [{ id, tl, tr }] · D 맡은 몫 (사람 수 — 한 칸 0.5명)
function cuPick(s, M, o, k, T, D, H) {
  let b = null, bv = -1; const n = cuN(o.cu, k) / 2, w = o.ta && o.ta[k];
  for (const t of T) { if (t.mx && T.length > 1 && (H[t.id] || 0) >= t.mx) continue; const m = o.tdm && o.tdm[t.id] || 0, f = cuKnow(M, o.id, t.id, m) ? CU.f[cuPair(s, o, t, m)] : 1, v = Math.max(1, t.tl) * f * coTrOv(coLoad((D[t.id] || 0) + n, ((D[t.id] || 0) + n) / (t.w || 1))) * (w === t.id ? CU.keep : 1); if (v > bv) { bv = v; b = t.id; } }
  return b;
}
// 플레이어가 트레이너면 (t.mn · t.mx): 매니저는 그 분야를 배우는 사람을 트레이너 수로 나눈 만큼 (mn명까지) 꼭 맡긴다 — 이미 맡았던 사람 · 잘 맞는 사람부터
function cuMin(s, J, T, k, t) {
  const L = J.filter(j => cuN(j.o.cu, k)), n = Math.min(t.mn, Math.ceil(L.length / T.length)); let c = L.filter(j => j.o.ta[k] === t.id).length; if (c >= n) return;
  const v = j => { const m = j.o.tdm && j.o.tdm[t.id] || 0; return ((j.ta0 || {})[k] === t.id ? 1 : 0) + (cuKnow(j.M, j.o.id, t.id, m) ? CU.f[cuPair(s, j.o, t, m)] : 1); };
  for (const j of L.filter(j => j.o.ta[k] !== t.id && !j.me && j.o.id !== 'me').sort((a, b) => v(b) - v(a) || (a.o.id < b.o.id ? -1 : 1))) { if (c >= n) break; j.o.ta[k] = t.id; c++; }
}
// 회사 하나를 짠다. C { M 매니저들 (cuMgr) · T { 특기: [{ id, tl 지도력, tr 성격 }] } · S { 특기: 커리큘럼 밖 사람 수 } · L [{ id, tr, ks, lv, pot, vt, cm, cu, ta, td }] · all 네 칸까지 다시 (아니면 빈 것 · 떠난 담당만) }
//   돌려주는 값: 바뀐 사람 [{ o, cu0, ta0 }] — o.cu · o.ta에 새 값
function cuPlan(s, C) {
  const D = {}, H = {}, R = [];
  for (const k in C.T) for (const t of C.T[k]) D[t.id] = (D[t.id] || 0) + (C.S[k] || 0) / C.T[k].length;
  const ok = (o, k) => { const w = o.ta && o.ta[k]; return !!w && (C.T[k] || []).some(t => t.id === w); };
  const add = (o, g) => { for (const k in o.ta) if (g(k)) { D[o.ta[k]] = (D[o.ta[k]] || 0) + cuN(o.cu, k) / 2; H[o.ta[k]] = (H[o.ta[k]] || 0) + 1; } };
  const J = C.L.map(o => ({ o, cu0: o.cu, ta0: o.ta, M: cuMgrOf(C.M, o.id), me: o.cm === 'me' }));
  for (const j of J) { // 네 칸
    const o = j.o, bad = !o.cu || o.cu.length !== CU.n || o.cu.some(k => !o.ks.includes(k));
    if (bad || C.all && !j.me) { const V = {}; for (const k of o.ks) V[k] = cuVal(j.M, o, k, (C.T[k] || []).length); o.cu = cuSlots(o.ks, V, j.me ? null : o.cm); }
    o.ta = Object.assign({}, o.ta); for (const k in o.ta) if (!cuN(o.cu, k) || !ok(o, k)) delete o.ta[k];
    j.keep = j.me || !C.all; if (j.keep) add(o, () => true);
  }
  for (const j of J) for (const k of new Set(j.o.cu)) { // 담당
    if (j.keep && j.o.ta[k] || !(C.T[k] || []).length) continue;
    const id = cuPick(s, j.M, j.o, k, C.T[k], D, H); j.o.ta[k] = id; D[id] = (D[id] || 0) + cuN(j.o.cu, k) / 2; H[id] = (H[id] || 0) + 1;
  }
  for (const k in C.T) for (const t of C.T[k]) if (t.mn) cuMin(s, J, C.T[k], k, t);
  for (const j of J) if (JSON.stringify([j.cu0 || 0, cuKey(j.ta0)]) !== JSON.stringify([j.o.cu, cuKey(j.o.ta)])) R.push(j);
  return R;
}
function cuKey(ta) { return ta ? Object.keys(ta).sort().map(k => k + ':' + ta[k]).join() : 0; }
// 한 달 양에 곱하는 값: 특기 수 ÷ 4 × 그 특기의 칸 수 (고르게 넣으면 1)
function cuAmt(cu, n, k) { return n / CU.n * cuN(cu, k); }

// 배우는 특기의 레벨 합 (매니저의 올해 실적 — review.js)
function cuSum(x) { return coSkillsOf(x).reduce((a, k) => a + lv(x, k), 0); }

// ───── 세계 회사 (한국 음악 기획사 · 배우 소속사 — 연습생이 있는 곳) ─────
// 매니저: 자리 없는 직원 틀 (worldco.js WCO_XJ — 칸 c.xt). 실력 = 스카우트 0.6 + 그 회사의 핵심 특기 0.4 (가장 높은 것)
const CU_K = { music: ['vocal', 'dance', 'rap', 'variety'], label: ['vocal', 'guitar', 'bass', 'drum', 'keyboard'], vtuber: ['variety', 'vocal'], actor: ['acting'] };
function cuMgV(kd, L) { return CU.w * L('scout') + (1 - CU.w) * Math.max(...(CU_K[kd] || CU_K.music).map(L)); }
function cuWMgV(s, id, kd) { return cuMgV(kd, k => wcoLv(s, id, k)); }
function cuIsM(r) { return !!(r && r.ps && /트레이닝 매니저$/.test(r.ps[1])); }
function trTkN(tk) { return tk === 'mgr' ? WCO_J.xt.n : trFieldN(tk); } // 트레이닝 팀 자리 이름 (lead.js hd_hire)
function cuWIds(s, k) { const c = wcoOn(s) && s.w.C[k]; return (c && c.xt || []).filter(id => { const r = id && s.w.P[id]; return r && r.ps && r.ps[4] === k && wcoAlive(s, id) && !milOn(s, id, r); /* v461 */ }); }
function cuDel(o) { delete o.cu; delete o.ta; delete o.tdm; delete o.cm; delete o.cmT; }
// 신인 배우: 그 배우 소속사에서 데뷔한 지 AS.y년 안 (쉬는 중이면 빼고)
function cuRook(s, n) { return n.f === 'actor' && n.ph !== 'rest' && s.t - npcD0(s, n) < AS.y * 12; }
// 플레이어가 이 회사의 연습생이거나 (idol — 솔로 · 밴드도) 신인 배우인가 → 기록 t
function cuMeT(s, a) {
  const T = s.tracks || {}, i = T.idol, c = T.actor; if (!a || s.army) return null;
  if (i && i.st === 'trainee' && i.ag === a.id) return i;
  return c && c.st === 'active' && c.via === 'agency' && c.ag === a.id && a.kind === 'actor' && (c.months || 0) < AS.y * 12 ? c : null;
}
function cuMeKs(s, t) { const L = t === s.tracks.actor ? ['acting'] : t.kind === 'band' ? [t.part, 'vocal'] : ['vocal', 'dance', 'rap']; return L.filter((k, i) => k && has(me(s), k) && L.indexOf(k) === i); }
// 그 회사의 커리큘럼 대상 [{ id, tr, ks, …, q 기록 }]
function cuWList(s, a, L) {
  const O = L.filter(r => tpRetOk(s, r) && !milOn(s, r.id, r)).map(r => ({ q: r, id: r.id, tr: r.tr, r }));
  if (a.kind === 'actor' && npcOn(s)) for (const n of s.npc.L) if (n.ag === a.n && cuRook(s, n) && n.pi) { const r = s.w.P[n.pi[0]]; if (r && r.st !== 2 && r.sk && r.sk.acting && acW(s, r.id)) O.push({ q: r, id: r.id, tr: r.tr, r, ks: ['acting'] }); }
  for (const o of O) { const S = o.r.sk; o.ks = o.ks || tpAgKs(o.r).filter(k => k && S[k]); o.lv = k => S[k][0]; o.pot = k => S[k][1]; o.vt = o.r.k === 'vt'; }
  const t = cuMeT(s, a), p = me(s); if (t) { if (t.cmT && s.t >= t.cmT) { delete t.cm; delete t.cmT; } O.push({ q: t, id: 'me', cm: t.cm, tr: p.trait, ks: cuMeKs(s, t), lv: k => lv(p, k), pot: k => p.sk[k].pot }); }
  return O.filter(o => o.ks.length).map(o => Object.assign(o, { cu: o.q.cu, ta: o.q.ta, tdm: o.q.tdm }));
}
// 그 회사 트레이너 { 특기: [{ id, tl, tr }] } (플레이어도 'me')
function cuWTr(s, a, ks) {
  const T = {};
  for (const k of ks) { const L = tpTrL(s, a.id, k, a.n).map(r => ({ id: r.id, tl: tpTeach(r, k), tr: r.tr })), m = wcoMeTr(s, a.id, k); if (m) L.push({ id: 'me', tl: teachLv(me(s), k), tr: me(s).trait, mn: 3, mx: trCap(m.t) + 3 }); if (L.length) T[k] = L; }
  return T;
}
// v499: 회사마다의 연습생 — 달마다 도는 회사 고리 (worldco.js wcoMonth) 동안만 한 번 갈라 둔 것을 쓴다 (그 고리에서는 새로 들어오는 연습생이 없다 · 나간 사람은 r.ag로 거른다)
let CU_AGL = null;
function cuAgIdx(s) { if (!tpOn(s)) return null; const M = {}; for (const r of s.tp.L) if (r.ag) (M[r.ag] = M[r.ag] || []).push(r); return M; }
function cuAgL(s, id) { return CU_AGL ? (CU_AGL[id] || []).filter(r => r.ag === id) : s.tp.L.filter(r => r.ag === id); }
function cuWNeed(s, k, n, raw) { const sl = CU.on && wcoOn(s) && k.startsWith('ag:') && !wcoMine(s, k) ? wcoSlot(k) : null; if (!sl || sl.o.off || (sl.mk || 'kr') !== 'kr' || sl.kd !== 'music' && sl.kd !== 'actor') return 0; if (n == null) n = cuWList(s, sl.o, cuAgL(s, sl.o.id)).length; n /= CU.m * wcoRsWk(s, k); return raw ? n : Math.ceil(n - 1e-9); /* v483 */ }
// 달마다 (npc.js tpMonth — 배우기 전에): 매니저가 없는 회사는 기록을 지우고, 있으면 짠다 (새 연습생 · 트레이너나 매니저가 바뀐 달 · 1월과 7월에는 네 칸까지)
function cuWMonth(s) {
  if (!CU.on || !wcoOn(s)) return;
  const G = {}, on = new Set(), rk = [], t0 = s.tracks || {}; let ch = false;
  for (const r of s.tp.L) if (r.ag) (G[r.ag] = G[r.ag] || []).push(r); else if (r.cu) cuDel(r);
  for (const a of tpAgs(s).concat(acAgs(s))) {
    const q = cuWOne(s, a, G[a.id] || []); if (!q) continue;
    if (q.n) ch = true; for (const o of q.O) on.add(o.q);
  }
  for (const id in G) for (const r of G[id]) if (r.cu && !on.has(r)) { cuDel(r); ch = true; }
  if (npcOn(s)) for (const n of s.npc.L) if (n.f === 'actor' && n.pi) { const r = s.w.P[n.pi[0]]; if (r && r.cu && !on.has(r)) { cuDel(r); ch = true; } }
  for (const t of [t0.idol, t0.actor]) if (t && t.cu && !on.has(t)) cuDel(t);
  if (ch) TP_LN = null;
  //   트레이너인 플레이어의 명단도 바로 맞춘다 (알림은 다음 달 acStuMonth — tr_asg)
  for (const j of ['trainer', 'acttrainer']) { const t = t0[j]; if (!t || t.st !== 'active' || t.hd || s.army || !t.students) continue; const M = cuMine(s, t); if (M) t.asN = (t.asN || []).concat(acStuRoll(s, t, M)); }
}
function cuWM(s, a, n) { const L = cuWIds(s, 'ag:' + a.id); return cuMgr(L.map(id => ({ id, v: cuWMgV(s, id, a.kind) })), n, L.length ? wcoRsE(s, 'ag:' + a.id, L.length, L) : 0); /* v483 */ }
// 회사 하나 (L 그 회사 연습생 기록). jn: 플레이어가 막 들어온 때 — 함께한 달은 세지 않는다. 돌려주는 값 { O 대상, M 매니저들, T 트레이너, n 바뀐 사람 수 } 또는 null (매니저나 대상이 없다)
function cuWOne(s, a, L, jn) {
    const k = 'ag:' + a.id, c = s.w.C[k], O = c ? cuWList(s, a, L) : [], I = c ? cuWIds(s, k) : [];
    if (!I.length || !O.length) return null;
    const M = cuWM(s, a, O.length), T = cuWTr(s, a, new Set([].concat(...O.map(o => o.ks)))), sg = hashN(I.concat(...Object.keys(T).sort().map(k => T[k].map(x => x.id).sort())).join()) % 1e6;
    const S = {}, N = tpLearnN(s, a), A = TP_LN.A[a.id] || {}; for (const k in T) S[k] = Math.max(0, (N[k] || 0) - (A[k] || 0) - cuOld(O, k));
    const all = c.cg !== sg || calM(s) % 6 === 0 || O.some(o => !o.cu); c.cg = sg;
    const n = cuPlan(s, { M, T, S, L: O, all }).length;
    const ids = new Set([].concat(...Object.values(T).map(L => L.map(x => x.id))));
    for (const o of O) { o.q.cu = o.cu; o.q.ta = o.ta; const D = o.q.tdm = o.q.tdm || {}; for (const id in D) if (!ids.has(id)) delete D[id]; if (!jn) for (const id of new Set(Object.values(o.ta))) D[id] = (D[id] || 0) + 1; }
    return { O, M, T, n };
}
// 아직 커리큘럼이 없던 달: 그 특기를 배우던 연습생 수 (한 사람 한 명으로 셌다 — npc.js tpLearnN)
function cuOld(O, k) { return O.filter(o => o.id !== 'me' && !o.q.cu && o.ks.includes(k)).length; }
// 담당의 실제 지도력 (개인 업무 과중까지). 담당이 없으면 0 · 플레이어가 담당이면 그달 레슨 칸만큼
function cuWTl(s, a, id, k) { return !id ? 0 : (id === 'me' ? cuMeTl(s, k) : tpTeach(s.w.P[id] || {}, k)) * cuWOv(s, a, id, k); }
function cuMeTl(s, k) { const j = k === 'acting' && trackOn(s, 'acttrainer') ? 'acttrainer' : 'trainer'; return teachLv(me(s), k) * [0, 0.7, 1][Math.min(2, slotsOn(s, 'c_' + j))]; }
// 그 담당의 몫 (사람 수): 맡은 칸 ÷ 2 + 커리큘럼 밖 사람을 그 분야 트레이너끼리 나눈 몫
function cuWOvN(s, a, id, k) { const N = tpLearnN(s, a)[k] || 0, A = (TP_LN.A[a.id] || {})[k] || 0; const K9 = 'ag:' + a.id, n = tpTrN(s, a.id, k); return Math.ceil((TP_LN.P[a.id + ':' + id] || 0) / wcoRsE(s, K9, 1, [id]) + Math.max(0, N - A) / (n ? wcoRsE(s, K9, n, wcoRsTr(s, a.id, k)) : 1) - 1e-9); /* v483 */ }
function cuWOv(s, a, id, k) { return coTrOv(cuWOvN(s, a, id, k)); }
// 그 연습생 (기록 q · 성격 tr)과 담당의 상성 배수
function cuWF(s, o, k) { const id = o.q.ta && o.q.ta[k]; if (!id) return 1; const t = { id, tr: id === 'me' ? me(s).trait : (s.w.P[id] || {}).tr }; return CU.f[cuPair(s, o, t, (o.q.tdm || {})[id])]; }
// 신인 배우의 레슨 배수 (actteam.js acMul과 같은 식 — 담당 한 사람으로 · 상성)
function cuActM(s, a, r) { return (1 + cuWTl(s, a, r.ta && r.ta.acting, 'acting') / AC.act.q) * cuWF(s, { q: r, id: r.id, tr: r.tr }, 'acting'); }
// 매니저를 데려온다 (worldco.js wcoStMonth · 처음 한 번): 일 없는 사람 · 캐스팅 디렉터 명단에서 그 크기의 회사가 바라는 실력에 가까운 사람
function cuWHire(s, k, y, P, ms, n, ini) {
  if (!n && !ini && ldScout(s, k, 'tr', false, 'mgr')) return true; // 다른 회사 매니저 (lead.js — 팀원의 이직과 같게)
  const sl = wcoSlot(k), c = s.w.C[k], J = WCO_J.xt, L = U.clamp(J.L[sl.t] + WCO_ST.mL + U.int(-6, 6) + (WCO_TDB.sl[c.td] || 0) + ldHdL(s, k), 5, 95), v = r => cuMgV(sl.kd, z => r.sk && r.sk[z] ? r.sk[z][0] : 0);
  const okA = r => !!(r.sk && r.sk.scout) && v(r) - L <= WCO.far && y - r.by >= WN.a0 && y - r.by <= J.a[1] && wcoNrOk(c, r, y);
  let A = (P.kr || []).filter(r => wcoFree(s, r) && okA(r) && !kidNoSeat(s, r, WCO_J.xt) /* v468 */); for (const j of J.ms) if (ms || wcoMsOk(s, j)) A = A.concat(wPosMs(s, j, WN.a0, J.a[1]).filter(r => !r.ps && okA(r)));
  if (n) { const C = A.filter(r => L - v(r) <= WCO.far); return C.length >= n ? C : A.sort((a, b) => v(b) - v(a)).slice(0, n); } // 플레이어가 본부장일 때의 지원자 (lead.js hd_hire)
  const r = wPosNear(A.filter(r => L - v(r) <= WCO.far), v, L) || A.reduce((b, q) => !b || v(q) > v(b) ? q : b, null); if (!r) return false;
  if (r.sj) msEnd(s, r, y); wcoSitXJ(s, k, 'xt', r, y); return true;
}
// 처음 한 번 (새 세계 · 하던 저장): 연습생이 있는 회사마다 매니저를. 본 난수를 쓰지 않는다
function cuWInit(s) {
  if (!CU.on || s.w.tm402 || !wcoOn(s) || !(s.tp && s.tp.at)) return; s.w.tm402 = 1;
  npcSeeded(s.w.id + ':tm402', () => { const y = calY(s), P = wcoPool(s, y); for (const k of Object.keys(s.w.C).filter(k => wcoSlot(k)).sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) for (let n = cuWNeed(s, k); n > cuWIds(s, k).length && wcoStRoom(s, k) && cuWHire(s, k, y, P, true, 0, 1);); });
}

// ───── 내 회사 (연습생이 있는 분야 — 음악 · 버츄얼) ─────
//   매니저 x.co.job 'tmgr'는 트레이닝 팀 사람이다: 방 · 팀장 · 팀 이름은 트레이너와 같이 (coTeamOf). coStaff(s, 'trainer')는 '가르치는 사람' 그대로
function coTeamOf(job) { return job === 'tmgr' ? 'trainer' : job; }
function cuKd(f) { return f === 'vidol' ? 'vtuber' : 'music'; }
function cuPV(x, f) { return cuMgV(cuKd(f || x.co && x.co.f), k => lv(x, k)); } // 내 회사 매니저의 실력
function cuCore(x) { return CU_K[cuKd(x.co && x.co.f)].filter(k => has(x, k)).sort((a, b) => lv(x, b) - lv(x, a))[0] || null; }
function cuCMgrs(s, f) { return coStaff(s, 'tmgr', f); }
function cuCOn(s, t, f) { return coTrFields(t).includes(f) && cuCMgrs(s, f).length > 0; }
// v404: '함께한 달' 칸의 이름이 경영 성향 (r.td — worldco.js)과 같아서, 신인 배우였던 사람이 대표가 되면 회사의 운영 성향이 깨졌다. 이미 깨진 저장도 여기서 바로잡는다
function cuMig(s) {
  const f = r => { if (r && r.td && typeof r.td === 'object') { r.tdm = r.td; delete r.td; } }, T = s.tracks || {};
  for (const id in s.people || {}) f(s.people[id].co); f(T.idol); f(T.actor); if (s.tp && s.tp.L) s.tp.L.forEach(f);
  if (s.w && s.w.P) { for (const id in s.w.P) f(s.w.P[id]); for (const k in s.w.C || {}) { const c = s.w.C[k]; if (c.td && !WCO_TD[c.td]) c.td = wcoTdOf(s, c.ceo && s.w.P[c.ceo]) || 'sf'; } }
}
function cuCut(c) { delete c.cu; delete c.ta; delete c.tdm; } // 맡기는 방식 (cm)은 남는다 — 새 매니저가 이어서
function cuCList(s, f) { return coTrainees(s, null, f).filter(x => !milOn(s, x.id) /* v461 */).map(x => ({ q: x.co, x, id: x.id, tr: x.trait, ks: coSkillsOf(x), lv: k => lv(x, k), pot: k => x.sk[k].pot, vt: x.co.kind === 'vt', cm: x.co.cm, cu: x.co.cu, ta: x.co.ta, tdm: x.co.tdm })).filter(o => o.ks.length); }
function cuCTr(s, f) { const T = {}; for (const x of coStaff(s, 'trainer', f)) (T[x.co.k] = T[x.co.k] || []).push({ id: x.id, tl: teachLv(x, x.co.k), tr: x.trait, w: coRsE(s, f, [x]) /* v478 */ }); return T; }
function cuCMg(s, f, n) { return cuMgr(cuCMgrs(s, f).map(x => ({ id: x.id, v: cuPV(x) })), n, coRsE(s, f, cuCMgrs(s, f))); }
function cuCPer(s, t, f) { const M = cuCMgrs(s, f), n = cuCList(s, f).length; return M.length ? coLoad(n / M.length, n / coRsE(s, f, M)) : 0; } // v478: 매니저 한 사람 몫
// 짤 것 (cuPlan에 넘기는 꼴). 커리큘럼 밖 사람은 데뷔한 그룹 · 기수 (coTrLearnMap의 G)
function cuCSet(s, t, f, O, all) { const T = cuCTr(s, f), G = coTrLearnMap(s, t).G, S = {}; for (const k in T) S[k] = G[f + ':' + k] || 0; return { M: cuCMg(s, f, O.length), T, S, L: O, all }; }
function cuCPut(O) { for (const o of O) { o.q.cu = o.cu; o.q.ta = o.ta; } }
// 달마다 (company.js coMonth — 연습 앞): 매니저가 없으면 기록을 지우고, 있으면 짜고 (새 연습생 · 트레이너나 매니저가 바뀜 · 1월과 7월) 함께한 달을 센다
function cuCMonth(s, t) {
  for (const g of t.groups || []) for (const x of coP(s, g.members)) if (x.co && x.co.cu) { cuCut(x.co); delete x.co.cm; }
  for (const f of coFields(t)) {
    const F = t.f[f]; if (!cuCOn(s, t, f)) { delete F.cg; for (const x of coTrainees(s, null, f)) if (x.co.cu) cuCut(x.co); continue; }
    const O = cuCList(s, f); if (!O.length) continue;
    const sg = hashN(cuCMgrs(s, f).map(x => x.id).sort().join() + '|' + coStaff(s, 'trainer', f).map(x => x.id).sort().join()) % 1e6, fst = F.cg == null, ch = F.cg !== sg, nw = O.filter(o => !o.cu).length;
    const C = cuCSet(s, t, f, O, ch || nw > 0 || calM(s) % 6 === 0), R = cuPlan(s, C); F.cg = sg; cuCPut(O);
    const ids = new Set(coStaff(s, 'trainer', f).map(x => x.id));
    for (const o of O) { const D = o.q.tdm = o.q.tdm || {}; for (const id in D) if (!ids.has(id)) delete D[id]; for (const id of new Set(Object.values(o.ta))) D[id] = (D[id] || 0) + 1; o.tdm = D; }
    if (coCeo(t, f)) continue;
    const m = s.people[C.M[0].id];
    if (R.length && m) { if (!s.army && (fst || (ch || nw) && R.length > 3) && !hasQ(s, 'cu_rep')) queueEv(s, 'cu_rep', 0, { f, m: m.id, n: R.length, x: R[0].o.id }); else if (R.length > nw || nw) addLog(s, `트레이닝 매니저 ${josa(m.name, '이가')} 연습생 ${R.length}명의 커리큘럼을 다시 짰다.`, 'career', f); }
    if (!s.army && !(F.cuw > s.t) && !hasQ(s, 'cu_swap') && !hasQ(s, 'cu_rep')) { const w = cuCSwap(s, C); if (w) { F.cuw = s.t + CU.ask; queueEv(s, 'cu_swap', 0, Object.assign({ f }, w)); } }
  }
}
// 안 맞는 담당이고 더 잘 맞는 다른 트레이너가 있는 연습생 하나 (매니저가 아는 상성으로)
function cuCSwap(s, C) {
  const D = cuLoad(C), O = [];
  for (const o of C.L) for (const k in o.ta) {
    const w = o.ta[k], t0 = (C.T[k] || []).find(t => t.id === w), M = cuMgrOf(C.M, o.id); if (!t0 || !M) continue; const m0 = o.tdm && o.tdm[w] || 0; if (!cuKnow(M, o.id, w, m0) || cuPair(s, o, t0, m0) !== 4) continue;
    const v = (t, m) => { const l = (D[t.id] || 0) + (t.id === w ? 0 : cuN(o.cu, k) / 2); return Math.max(1, t.tl) * CU.f[cuPair(s, o, t, m)] * coTrOv(coLoad(l, l / (t.w || 1))); };
    const b = C.T[k].filter(t => t.id !== w && cuKnow(M, o.id, t.id, o.tdm && o.tdm[t.id]) && cuPair(s, o, t, o.tdm && o.tdm[t.id]) <= 2).sort((p, q) => v(q, 0) - v(p, 0))[0];
    if (b && v(b, 0) > v(t0, m0)) O.push({ x: o.id, k, a: w, b: b.id, m: M.id, v: v(b, 0) / v(t0, m0) });
  }
  return O.sort((a, b) => b.v - a.v)[0] || null;
}
// 담당마다 맡은 몫 (사람 수): 커리큘럼 칸 ÷ 2 + 커리큘럼 밖 사람을 나눈 몫
function cuLoad(C) { const D = {}; for (const k in C.T) for (const t of C.T[k]) D[t.id] = (D[t.id] || 0) + (C.S[k] || 0) / C.T[k].length; for (const o of C.L) for (const k in o.ta) D[o.ta[k]] = (D[o.ta[k]] || 0) + cuN(o.cu, k) / 2; return D; }
// 연습생 x가 k를 배우는 담당의 실제 지도력 (company.js coTeachLv와 같은 셈 — 담당 한 사람으로) · 상성 배수
function cuCT(s, t, f, x, k) { const T = x.co.ta && s.people[x.co.ta[k]]; return T && T.alive !== false && T.co && T.co.job === 'trainer' && !T.co.hdv && T.co.k === k && (t.staff || []).includes(T.id) ? T : null; }
function cuCTl(s, t, f, x, k) { const T = cuCT(s, t, f, x, k), rm = T && coSeatOf(x); return T ? teachLv(T, k) * (rm && T.co.rm === rm ? CO_TR_NEAR : 1) * coTrOv(coTrTeamN(s, t, f, k, T)) : 0; }
function cuCF(s, t, f, x, k) { const T = cuCT(s, t, f, x, k); return T ? CU.f[cuFit(x.trait, T.trait, (x.co.tdm || {})[T.id], null)] : 1; }
// 나쁜 상성 (칸마다 어색 1 · 안 맞음 2.5 — 0~10): 그만둘까 고민할 가능성이 조금 는다 (company.js coTrainMonth)
function cuBad(s, t, f, x) { let n = 0; for (const k of x.co.cu || []) { const v = cuCF(s, t, f, x, k); n += v <= CU.f[4] ? 2.5 : v < 1 ? 1 : 0; } return n; }
// 직원 탭 · 방 창의 트레이너 줄: 매니저가 있으면 담당 연습생 · 칸
function cuTrTx(s, t, f, x) {
  if (!cuCOn(s, t, f)) return `배우는 사람 ${coTrLearnX(s, t, f, x)}명`;
  let n = 0, c = 0; for (const o of coTrainees(s, null, f)) for (const k in o.co.ta || {}) if (o.co.ta[k] === x.id) { n++; c += cuN(o.co.cu, k); }
  const g = coTrLearnMap(s, t).G[f + ':' + x.co.k] || 0; return `담당 연습생 ${n}명 (${c}칸)${g ? ` · 소속 가수 ${g}명` : ''}`;
}
// 커리큘럼 창을 여는 줄 (연습생 탭 · 연습실 · 트레이닝 팀)
function cuCRow(s, t, f) { if (!coTrFields(t).includes(f) || !coTrainees(s, null, f).length) return null; const w = !cuCOn(s, t, f) ? '트레이닝 매니저가 없다' : coCeo(t, f) ? 'CEO가 정한다' : s.army ? '군 복무 중' : hasQ(s, 'cu_tab') ? '열려 있다' : ''; return { emo: '🗒️', t: '커리큘럼', h: '', ok: !w, why: w, btn: '열기', run: s => { fireEvent(s, 'cu_tab', { f }); return ''; } }; }

// ── 커리큘럼 표 창 ── d { f, E: { 연습생: { cm, cu, ta } 고친 것 }, all 다시 짠 표 }
//   고친 것이 없으면 지금 그대로 보인다. 방식을 바꾼 연습생만 다시 짜고, 확정하면 보이는 대로 적힌다 (편성에 난수가 없다)
function cuView(s, d) {
  const t = coT(s), O = cuCList(s, d.f);
  for (const o of O) { const e = d.E[o.id]; if (!e) continue; o.cm = e.cm || undefined; if (e.cm === 'me') { o.cu = e.cu.slice(); o.ta = Object.assign({}, e.ta); } else { o.cu = null; } }
  const C = cuCSet(s, t, d.f, O, false); cuPlan(s, C); return C;
}
function cuPick1(what, id, v) {
  const s = S, ev = s && s.pending; if (!ev || ev.id !== 'cu_tab') return; const d = ev.d, C = cuView(s, d), a = String(id || '').split('|'), o = C.L.find(z => z.id === a[0]);
  const me = o => d.E[o.id] && d.E[o.id].cm === 'me' ? d.E[o.id] : (d.E[o.id] = { cm: 'me', cu: o.cu.slice(), ta: Object.assign({}, o.ta) });
  if (what === 'all') for (const z of C.L) { if (id && !z.ks.includes(id)) continue; d.E[z.id] = { cm: id || '' }; }
  else if (!o) return;
  else if (what === 'cm') { if (v === 'me') me(o); else if (!v || o.ks.includes(v)) d.E[o.id] = { cm: v }; }
  else if (what === 'cu') { const i = +a[1]; if (!o.ks.includes(v) || !(i >= 0 && i < CU.n)) return; const e = me(o); e.cu[i] = v; for (const k in e.ta) if (!e.cu.includes(k)) delete e.ta[k]; }
  else if (what === 'ta') { if (!(C.T[a[1]] || []).some(z => z.id === v)) return; me(o).ta[a[1]] = v; }
  const el = $('#mcard .m-html'), y = el && el.querySelector('.cbp-w'), top = y ? y.scrollTop : 0; if (el) { el.innerHTML = EVENTS.cu_tab.html(s, d); deIc(el); const z = el.querySelector('.cbp-w'); if (z) z.scrollTop = top; }
}
function cuFitTx(s, M, o, t, m) { if (!cuKnow(M, o.id, t.id, m)) return '<i class="cu-f q">?</i>'; const v = cuPair(s, o, t, m); return `<i class="cu-f f${v}">${CU.fn[v]}</i>`; }
function cuHTML(s, d) {
  const t = coT(s), C = cuView(s, d), D = cuLoad(C), L = C.L, ks = [...new Set([].concat(...L.map(o => o.ks)))], me0 = L.filter(o => o.cm === 'me').length, sel = (w, id, opts, cur) => `<select data-cus="${w}" data-id="${U.esc(id)}">${opts.map(([v, n]) => `<option value="${U.esc(v)}"${v === (cur || '') ? ' selected' : ''}>${U.esc(n)}</option>`).join('')}</select>`;
  const per = coLoad(L.length / C.M.length, L.length / coRsE(s, d.f, cuCMgrs(s, d.f))), bad = L.reduce((a, o) => a + Object.keys(o.ta).filter(k => { const z = (C.T[k] || []).find(q => q.id === o.ta[k]), m = (o.tdm || {})[o.ta[k]]; return z && cuKnow(cuMgrOf(C.M, o.id), o.id, z.id, m) && cuPair(s, o, z, m) === 4; }).length, 0);
  const ov = [...new Set([].concat(...Object.values(C.T).map(T => T.filter(z => D[z.id] / (z.w || 1) > CO_TR_OV.n).map(z => (s.people[z.id] || {}).name || ''))))].filter(Boolean);
  let h = `<div class="cbp-who">${C.M.map(m => { const x = s.people[m.id]; return `<span>트레이닝 매니저 <b>${U.esc(x.name)}</b> ${Math.round(cuPV(x))}</span>`; }).join('')}<span>연습생 <b>${L.length}</b>명${per > CU.m ? ` <span class="cbp-tg w">${CO_OV_W}</span>` : ''}</span>${bad ? `<span>안 맞는 담당 <b class="b">${bad}</b></span>` : ''}${ov.length ? `<span><span class="cbp-tg w">${CO_OV_W}</span> <b>${ov.map(U.esc).join(' · ')}</b></span>` : ''}</div>`;
  h += `<div class="cu-all"><b>모두</b><button type="button" data-cu="all" data-id="">완전히 맡김</button>${ks.map(k => `<button type="button" data-cu="all" data-id="${k}">${SKILLS[k].n} 위주</button>`).join('')}${me0 ? `<small>직접 ${me0}명 포함</small>` : ''}</div>`;
  h += `<div class="cbp-w"><table class="cbp-t cu-t"><thead><tr><th class="nm">연습생</th><th class="cu-m">맡기는 방식</th><th class="cu-s">커리큘럼</th><th>담당</th></tr></thead><tbody>`;
  for (const o of L) {
    const x = o.x, me = o.cm === 'me', M = cuMgrOf(C.M, o.id);
    h += `<tr><td class="nm"><b>${U.esc(x.name)}</b><small>${o.ks.map(k => `${SKILLS[k].n} ${lvi(x, k)}`).join(' · ')}</small></td><td>${sel('cm', o.id, [['', '완전히 맡김']].concat(o.ks.length > 1 ? o.ks.map(k => [k, `${SKILLS[k].n} 위주`]) : [], [['me', '직접']]), o.cm)}</td>`;
    h += `<td class="cu-c">${o.cu.map((k, i) => me ? sel('cu', `${o.id}|${i}`, o.ks.map(z => [z, SKILLS[z].n]), k) : `<span class="cu-b k-${k}">${SKILLS[k].n}</span>`).join('')}</td>`;
    h += `<td class="cu-d">${[...new Set(o.cu)].map(k => { const T = C.T[k] || [], z = T.find(q => q.id === o.ta[k]), nm = q => (s.people[q.id] || {}).name || ''; return `<span class="cu-w"><small>${SKILLS[k].n}</small>${!z ? '<span class="muted">트레이너 없음</span>' : me && T.length > 1 ? sel('ta', `${o.id}|${k}`, T.map(q => [q.id, nm(q)]), z.id) : `<b>${U.esc(nm(z))}</b>`}${z ? cuFitTx(s, M, o, z, (o.tdm || {})[z.id]) : ''}</span>`; }).join('')}</td></tr>`;
  }
  return h + '</tbody></table></div>';
}
function cuTabOn(s, d) { return coOn(s) && !!coT(s).f[d.f] && cuCOn(s, coT(s), d.f) && coTrainees(s, null, d.f).length > 0; }
E({
  id: 'cu_tab', cat: '트레이닝 팀', tag: 'career', bg: 'practice', card: 'cbp-card', keepPop: true, title: '커리큘럼', cond: s => coOn(s),
  init(s, d) { if (!cuTabOn(s, d)) { d.skip = true; return; } d.E = {}; const C = cuView(s, d); cuCPut(C.L); }, text: () => '', html: (s, d) => cuTabOn(s, d) ? cuHTML(s, d) : '', form: () => [], submitT: () => '커리큘럼 확정', cancel: () => '', cancelT: () => '그만두기', sim: () => ({}),
  submit(s, d) {
    if (!cuTabOn(s, d)) return { log: '' }; const C = cuView(s, d), n = Object.keys(d.E).length; for (const o of C.L) { if (d.E[o.id]) { if (o.cm) o.q.cm = o.cm; else delete o.q.cm; } } cuCPut(C.L);
    return { log: n ? `연습생 ${n}명의 커리큘럼을 정했다.` : '커리큘럼을 그대로 두었다.' };
  },
});
// 편성 보고 (매니저를 처음 뽑은 달 · 트레이너나 매니저가 바뀌거나 새 연습생이 와서 셋 넘게 바뀐 달. 1월 · 7월에 다시 짠 것과 그 밖은 기록에 한 줄)
E({
  id: 'cu_rep', cat: '트레이닝 팀', tag: 'career', title: '커리큘럼 보고', cond: s => coOn(s),
  init(s, d) { const m = s.people[d.m]; if (!cuTabOn(s, d) || !m || !m.co || m.co.job !== 'tmgr') d.skip = true; },
  text(s, d) { const m = s.people[d.m], x = s.people[d.x] || {}, C = cuView(s, { f: d.f, E: {} }), n4 = C.L.reduce((a, o) => a + Object.keys(o.ta).filter(k => { const z = (C.T[k] || []).find(q => q.id === o.ta[k]), q = (o.tdm || {})[o.ta[k]]; return z && cuKnow(cuMgrOf(C.M, o.id), o.id, z.id, q) && cuPair(s, o, z, q) === 4; }).length, 0); return `${josa(m.name, '이가')} 새로 짠 커리큘럼을 가져왔다.\n\n"${d.n > 1 ? `${x.name || '연습생'} 외 ${d.n - 1}명` : x.name}의 커리큘럼과 담당 선생님을 다시 맞췄습니다."\n\n연습생 ${C.L.length}명 · 안 맞는 담당 ${n4}건`; },
  ch: (s, d) => [{ t: '그대로 진행한다', f: () => '' }, { t: '커리큘럼을 연다', f: s => { fireEvent(s, 'cu_tab', { f: d.f }); return ''; } }],
});
// 담당 교체 건의 (여섯 달에 한 번까지)
E({
  id: 'cu_swap', cat: '트레이닝 팀', tag: 'career', title: '담당 교체 건의', cond: s => coOn(s),
  init(s, d) { const t = coT(s), P = i => s.people[i], x = P(d.x), ok = i => P(i) && P(i).co && (t.staff || []).includes(i); if (!cuTabOn(s, d) || !x || !x.co || !x.co.ta || x.co.ta[d.k] !== d.a || !ok(d.a) || !ok(d.b) || !ok(d.m)) d.skip = true; },
  text(s, d) { const P = i => s.people[i], x = P(d.x), a = P(d.a), b = P(d.b), m = P(d.m), v = cuFit(x.trait, b.trait, (x.co.tdm || {})[d.b], null); return `${josa(m.name, '이가')} ${x.name}의 연습 일지를 들고 왔다.\n\n"${josa(x.name, '이가')} ${a.name} 선생님과 안 맞아 진도가 더딥니다. ${b.name} 선생님으로 옮겨 볼까요?"\n\n${SKILLS[d.k].n} 담당: ${a.name} (안 맞음) → ${b.name} (${CU.fn[v]})`; },
  ch: (s, d) => [{ t: '바꾼다', f: s => { const x = s.people[d.x]; if (x && x.co && x.co.ta) x.co.ta[d.k] = d.b; return `${x.name}의 ${SKILLS[d.k].n} 담당이 ${josa(s.people[d.b].name, '으로')} 바뀌었다.`; } }, { t: '그대로 둔다', no: 1, f: () => '' }],
});

// ═══════ 플레이어가 트레이너 · 연습생 · 신인 배우일 때 ═══════
// 그 회사의 매니저 가운데 id를 맡은 사람 (진짜 사람으로 — 트레이닝 팀 동료: actteam.js acTrP)
function cuMeMgr(s, a, id) { const I = cuWIds(s, 'ag:' + a.id); return I.length ? acTrP(s, { ag: a.id, id: I[hashN(id) % I.length] }) : null; }
function cuWMc(s, a) { return cuWM(s, a, cuWList(s, a, s.tp.L.filter(r => r.ag === a.id)).length); }
function cuSlotTx(cu) { return [...new Set(cu)].map(k => `${SKILLS[k].n} ${cuN(cu, k)}칸`).join(' · '); }

// ── 트레이너 ── 매니저가 있는 회사면 제자는 매니저가 플레이어에게 맡긴 사람 (r.ta[특기] === 'me')
//   매니저가 없거나 커리큘럼 밖 사람을 가르치면 (밴드 · 버츄얼 아이돌 · 연기를 배우는 가수) null — actteam.js가 그 회사 사람 가운데서 맡긴다
function cuMine(s, t) {
  const a = AG[t.ag], k = stK(t); if (!CU.on || !a || !wcoOn(s) || !tpOn(s) || !cuWIds(s, 'ag:' + a.id).length) return null;
  const O = cuWList(s, a, s.tp.L.filter(r => r.ag === a.id)).filter(o => o.id !== 'me' && o.ks.includes(k)); if (!O.some(o => o.cu)) return null;
  return O.filter(o => o.ta && o.ta[k] === 'me').map(o => o.id);
}
function cuJoin(s, t) { const a = AG[t.ag]; if (!CU.on || !a || !wcoOn(s) || !tpOn(s) || a.kind !== 'music' && a.kind !== 'actor' || wcoMine(s, 'ag:' + a.id)) return; if (cuWOne(s, a, s.tp.L.filter(r => r.ag === a.id), true)) TP_LN = null; }
// 제자와의 상성: 번호 (0 잘 맞음 … 4) · 아직 모르면 -1 · 매니저가 짜지 않은 사이면 null
function cuStuFit(s, t, id, M) {
  const o = acStu(s, t, id), k = stK(t); if (!o || !o.r.ta || o.r.ta[k] !== 'me') return null;
  const m = (o.r.tdm || {}).me || 0; return cuKnow(cuMgrOf(M || cuWMc(s, AG[t.ag]), id), id, 'me', m) ? cuPair(s, { id, tr: o.r.tr }, { id: 'me', tr: me(s).trait }, m) : -1;
}
function cuStuTx(s, t, id, M) { const v = cuStuFit(s, t, id, M); return v == null ? '' : ` · 상성 ${v < 0 ? '?' : CU.fn[v]}`; }
E({
  id: 'tr_asg', cat: '트레이닝 팀', title: '담당 배정', tag: 'career',
  cond: (s, d) => trackOn(s, d.j) && !s.tracks[d.j].hd,
  init(s, d) { const t = s.tracks[d.j], m = cuMeMgr(s, AG[t.ag], d.N[0]); d.N = d.N.filter(id => t.students.includes(id) && s.people[id]); if (!m || !d.N.length) { d.skip = true; return; } d.m = m.id; },
  text(s, d) {
    const t = s.tracks[d.j], k = stK(t), m = s.people[d.m], P = d.N.map(id => s.people[id].name), M = cuWMc(s, AG[t.ag]), V = t.students.map(id => cuStuFit(s, t, id, M)), c = t.students.reduce((a, id) => { const o = acStu(s, t, id); return a + (o ? cuN(o.r.cu, k) : 0); }, 0);
    return `트레이닝 매니저 ${josa(m.name, '이가')} 새 담당 명단을 건넸다.\n\n"${P.length > 1 ? `${P[0]} 외 ${P.length - 1}명을` : josa(P[0], '을를')} 새로 부탁드릴게요."\n\n담당 ${t.students.length}명 (${c}칸) · 잘 맞음 ${V.filter(v => v === 0).length}명 · 안 맞음 ${V.filter(v => v === 4).length}명\n새로 맡은 사람: ${P.join(', ')}`;
  },
  ch: (s, d) => [
    { t: '새로 맡은 사람부터 만나 본다', f: s => { for (const id of d.N) if (s.people[id]) bond(s, s.people[id], 4); return `${d.N.map(id => s.people[id].name).join(', ')}의 첫 레슨을 했다.`; } },
    { t: '왜 이렇게 나눴는지 묻는다', f: s => { bond(s, s.people[d.m], 4); return `${josa(s.people[d.m].name, '과와')} 커리큘럼 이야기를 나눴다.`; } },
  ],
});

// ── 연습생 · 신인 배우 ── t s.tracks.idol · s.tracks.actor (cu · ta · td는 세계 연습생과 같게 cuWMonth가 적는다)
//   담당의 지도력 ÷ 그 크기 회사의 보통 트레이너 × 상성 (담당이 없는 분야는 1)
function cuMeF(s, t, k) {
  const a = AG[t.ag], id = t.ta && t.ta[k], q = k === 'acting' ? AC.act.q : 30; if (!a || !id || !s.w.P[id]) return 1;
  return (1 + cuWTl(s, a, id, k) / q) / (1 + coStaffLE(a.tier, 'trainer') / q) * cuWF(s, { q: t, id: 'me', tr: me(s).trait }, k);
}
// 연습 한 칸에서 특기 k의 몫 (커리큘럼이 없으면 1 — music.js idolTraineeMonth)
function cuMeA(s, t, k) { return t.cu ? cuAmt(t.cu, cuMeKs(s, t).length, k) * cuMeF(s, t, k) : 1; }
// 달마다: 나쁜 상성의 스트레스 (칸마다) · 잘 맞는 담당과 석 달
function cuMeMonth(s, t) {
  const a = AG[t.ag], p = me(s); if (!a || !t.cu || !t.ta) return; let n = 0;
  for (const k of t.cu) { const f = cuWF(s, { q: t, id: 'me', tr: p.trait }, k); n += f <= CU.f[4] ? CU.st[1] : f < 1 ? CU.st[0] : 0; }
  if (n) addStress(s, n);
  if (hasQ(s, 'cu_fit')) return;
  for (const k in t.ta) { const id = t.ta[k], r = s.w.P[id]; if (r && (t.tdm || {})[id] > CU.td[0] && cuFt(p.trait, r.tr) === 0 && !(t.fe || []).includes(id)) { (t.fe = t.fe || []).push(id); queueEv(s, 'cu_fit', 0, { id, k, ag: a.id }); break; } }
}
const CU_SAY = {
  perfect: '짚어 준 데를 바로 고쳐 오네요. 기준대로 따라오는 사람은 오랜만이에요.', ambition: '욕심이 눈에 보여서 좋아요. 이 속도면 맨 앞자리도 노려 볼 만해요.', kind: '오늘 정말 잘 따라와 줬어요. 호흡이 잘 맞아서 가르치는 저도 즐거워요.',
  calm: '억지로 힘을 안 줘도 자연스럽게 되네요. 우리 둘이 템포가 딱 맞는 것 같아요.', blunt: '군말 없이 딱 해 오네요. 됐어요, 다음 진도 나갑시다.', cool: '센스 있네요. 두 번 말하게 안 해서 편해요.',
  leader: '받아들이는 태도가 아주 좋아요. 이대로만 밀고 나가면 됩니다.', prank: '오, 방금 완전 감 잡았는데요? 저랑 쿵짝이 좀 맞나 봐요!', chatty: '방금 느낌 딱 왔죠? 이렇게 말이 잘 통하니까 가르칠 맛이 난다니까요!',
  quirky: '제가 말한 보라색 소리를 진짜로 알아들었네요? 신기하게 결이 통해요.', sensitive: '작은 것까지 놓치지 않고 잡아 주네요. 제 뜻을 정확히 알아줘서 다행이에요.', clumsy: '어, 방금 제가 설명을 좀 꼬았는데 어떻게 딱 알아들었죠? 역시 우리 잘 맞나 봐요!',
};
E({
  id: 'cu_fit', cat: '레슨', title: '잘 맞는 선생님', tag: 'career', bg: 'practice',
  init(s, d) { const x = acTrP(s, d), t = cuMeT(s, AG[d.ag]); if (!x || !t || !t.ta || t.ta[d.k] !== d.id) d.skip = true; },
  text: (s, d) => { const x = s.people[d.id]; return `레슨이 끝나자 ${SKILLS[d.k].n} 담당 ${josa(x.name, '이가')} 말했다.\n\n"${CU_SAY[x.trait] || CU_SAY.kind}"\n\n상성: ${CU.fn[0]}`; },
  ch(s, d) {
    const x = s.people[d.id];
    return [
      { t: '조금만 더 봐 달라고 부탁한다', f: s => { bond(s, x, 5); practice(s, me(s), d.k, 3); return `${josa(x.name, '과와')} 연습실에 늦게까지 남았다.` + fx(s, { stress: 2 }); } },
      { t: '덕분이라고 인사한다', f: s => { bond(s, x, 10); return `${josa(x.name, '과와')} 한결 가까워졌다.`; } },
    ];
  },
});
// 변경 요청 (석 달에 한 번 — 회사 탭). 받아 줄 가능성: 매니저와의 호감 · (칸) 그 특기의 레벨 · (담당) 지금 상성과 새 담당의 여유. 받아들이면 한 해 동안 그대로 둔다 (t.cm 'me' — 매니저가 다시 짜지 않는다)
function cuRqP(s, t, m, k, id) {
  const q = U.clamp(((m.aff || 0) - 40) / 60, 0, 1), b = CU.rq[0] + CU.rq[1] * Math.pow(q, 1.5);
  if (!id) return U.clamp(b + CU.rq[2] * Math.pow(U.clamp(lv(me(s), k) / 70, 0, 1), 1.5), 0.05, 0.9);
  const f = cuWF(s, { q: t, id: 'me', tr: me(s).trait }, k); return U.clamp(b + (f <= CU.f[4] ? CU.rq[3] : f < 1 ? CU.rq[3] / 2 : 0) - (cuWOv(s, AG[t.ag], id, k) < 1 ? CU.rq[4] : 0), 0.05, 0.9);
}
function cuRqAdd(s, t, k) {
  const p = me(s), ks = cuMeKs(s, t), c = t.cu.slice(), o = [...new Set(c)].filter(z => z !== k).sort((a, b) => cuN(c, b) - cuN(c, a) || lv(p, a) - lv(p, b))[0]; if (!o) return;
  c[c.indexOf(o)] = k; t.cu = c.sort((a, b) => ks.indexOf(a) - ks.indexOf(b)); cuRqKeep(s, t);
}
function cuRqKeep(s, t) { t.cm = 'me'; t.cmT = s.t + 12; const a = AG[t.ag]; cuWOne(s, a, s.tp.L.filter(r => r.ag === a.id), true); TP_LN = null; }
function cuRqFit(s, a, t, x) { const M = cuMgrOf(cuWMc(s, a), 'me'), m = (t.tdm || {})[x.id]; return cuKnow(M, 'me', x.id, m) ? `상성 ${CU.fn[cuPair(s, { id: 'me', tr: me(s).trait }, x, m)]} · ` : ''; }
function cuRqT(s, t, k) { const a = AG[t.ag], T = cuWTr(s, a, [k])[k] || []; return T.filter(x => x.id !== t.ta[k] && s.w.P[x.id]).sort((x, y) => y.tl - x.tl); }
E({
  id: 'cu_req', cat: '레슨', title: '커리큘럼 면담', tag: 'career', bg: 'meeting',
  init(s, d) { const t = cuMeT(s, AG[d.ag]), m = t && t.cu && t.ta ? cuMeMgr(s, AG[d.ag], 'me') : null; if (!m) { d.skip = true; return; } d.m = m.id; meetAt(s, m, AG[d.ag].n, t === s.tracks.actor ? 'actor' : 'idol', AG[d.ag].n); },
  text(s, d) {
    const t = cuMeT(s, AG[d.ag]), m = s.people[d.m], ks = [...new Set(t.cu)], T = ks.map(k => { const r = s.w.P[t.ta[k]]; return `${SKILLS[k].n} ${r ? r.n : '담당 없음'}`; }).join(' · ');
    return `${josa(m.name, '과와')} 마주 앉았다.\n\n"${ks.length > 1 || t.kind ? `지금은 ${josa(cuSlotTx(t.cu), '으로')} 짜 뒀어요. ` : ''}어디를 바꾸고 싶어요?"\n\n담당: ${T}`;
  },
  ch(s, d) {
    const a = AG[d.ag], t = cuMeT(s, a), ks = cuMeKs(s, t), m = s.people[d.m], O = [];
    const no = (x, tx) => { bond(s, m, -1); return `${josa(m.name, '은는')} ${tx}`; };
    if (d.w === 'ta') for (const k of [...new Set(t.cu)]) for (const x of cuRqT(s, t, k).slice(0, 3)) {
      const pp = cuRqP(s, t, m, k, x.id), n = s.w.P[x.id].n;
      O.push({ t: `${SKILLS[k].n} 담당을 ${josa(n, '으로')} 바꿔 달라고 한다`, h: `${cuRqFit(s, a, t, x)}받아들여질 가능성 ${fmtPct(pp)}`, f: s => { t.rq = s.t + 3; if (!U.chance(pp)) return no(m, `다른 선생님 일정이 빠듯해서 지금은 옮기기 어렵다고 했다.`); t.ta[k] = x.id; cuRqKeep(s, t); return `${josa(m.name, '이가')} 배정표를 고쳤다. ${SKILLS[k].n} 담당이 ${josa(n, '으로')} 바뀌었다.`; } });
    }
    else if (ks.length > 1) for (const k of ks) if (cuN(t.cu, k) < CU.n) {
      const pp = cuRqP(s, t, m, k);
      O.push({ t: `${josa(SKILLS[k].n, '을를')} 한 칸 늘려 달라고 한다`, h: `지금 ${cuN(t.cu, k)}칸 · 받아들여질 가능성 ${fmtPct(pp)}`, f: s => { t.rq = s.t + 3; if (!U.chance(pp)) return no(m, '지금은 다른 기본기를 먼저 잡아야 한다고 했다.'); cuRqAdd(s, t, k); return `${josa(m.name, '이가')} 고개를 끄덕이며 표를 고쳤다. (${cuSlotTx(t.cu)})`; } });
    }
    if (d.w !== 'ta' && [...new Set(t.cu)].some(k => cuRqT(s, t, k).length)) O.push({ t: '담당 선생님을 바꾸고 싶다고 한다', f: s => { fireEvent(s, 'cu_req', { ag: d.ag, w: 'ta' }); return ''; } });
    return O.concat([{ t: d.w === 'ta' ? '지금 담당으로 계속하겠다고 한다' : '지금 그대로 하겠다고 한다', f: () => '' }]);
  },
});
// 직업 창 회사 탭: 플레이어의 커리큘럼 (ui.js panelJob)
function cuMeRow(s, id) {
  const t = id === 'idol' || id === 'actor' ? s.tracks[id] : null, a = t && AG[t.ag]; if (!a || !t.cu || !t.ta || !wcoOn(s) || cuMeT(s, a) !== t) return '';
  const M = cuWMc(s, a), m = cuMeMgr(s, a, 'me'), p = me(s), left = (t.rq || 0) - s.t, nm = i => s.people[i] ? `<button type="button" class="lk" data-pinfo="${U.esc(i)}">${U.esc(s.people[i].name)}</button>` : U.esc((s.w.P[i] || {}).n || '');
  const R = [...new Set(t.cu)].map(k => { const i = t.ta[k], r = i && s.w.P[i]; return `<tr><td>${SKILLS[k].n}</td><td>${cuN(t.cu, k)}칸</td><td>${r ? nm(i) : '<span class="muted">트레이너 없음</span>'}</td><td>${r ? cuFitTx(s, cuMgrOf(M, 'me'), { id: 'me', tr: p.trait }, { id: i, tr: r.tr }, (t.tdm || {})[i]) : ''}</td></tr>`; }).join('');
  return `<div class="sec-h">🗒️ 커리큘럼${m ? ` <span class="n">트레이닝 매니저 ${U.esc(m.name)}</span>` : ''}</div><div class="cu-me">${t.cu.map(k => `<span class="cu-b">${SKILLS[k].n}</span>`).join('')}</div><table class="list cu-ml"><tr><th>배우는 것</th><th>칸</th><th>담당</th><th>상성</th></tr>${R}</table>`
    + actRow({ emo: '🙋', t: '커리큘럼 변경 요청', h: '', ok: !!m && left <= 0 && !s.army && !hasQ(s, 'cu_req'), why: left > 0 ? `${left}달 뒤에 다시 할 수 있다` : '지금은 할 수 없다', btn: '면담', run: s => { fireEvent(s, 'cu_req', { ag: a.id }); return ''; } });
}
// 백과사전 (ui.js dxBox — 회사 · 아이돌 · 트레이너 · 배우 · 연기 트레이너)
const CU_SD = [
  ['트레이닝 매니저', '연습생마다 커리큘럼 네 칸과 담당 트레이너를 정해 주는 스태프다. 가르치지는 않는다. 사람 보는 눈(스카우트)과 그 회사에서 가르치는 특기가 높을수록 연습생의 재능과 상성을 정확히 읽는다. 한 사람이 연습생 10명까지 맡고, 11명부터는 업무 과중으로 편성이 부정확해진다. 여럿이면 나눠 맡는다. 매니저가 없는 회사는 커리큘럼 없이 가진 특기를 고르게 연습하고, 분야마다 가장 잘 가르치는 트레이너에게 배운다'],
  ['커리큘럼 네 칸', '연습생과 데뷔 5년 안의 신인 배우에게 짠다. 같은 특기를 여러 칸에 넣을 수 있다. 고르게 넣으면 매니저가 없을 때와 같은 만큼 늘고, 한 특기에 몰면 그 특기가 그만큼 빨리 는다. 매니저는 앞으로 더 자랄 특기에 칸을 더 넣고, 아이돌 연습생의 보컬과 랩은 더 맞는 쪽을 고른다. 새 연습생이 오거나 트레이너가 바뀐 달, 그리고 1월과 7월에 다시 짠다'],
  ['맡기는 방식', '플레이어의 회사에서는 연습생마다 셋 가운데 고른다. 완전히 맡김은 매니저가 재능을 보고 네 칸을 다 짠다. 특기 하나 위주는 그 특기에 두 칸이나 세 칸을 넣고 나머지를 매니저가 짠다. 직접은 플레이어가 칸과 담당을 정하고, 매니저가 다시 짤 때도 그대로 둔다. 표 위의 버튼으로 모든 연습생의 방식을 한꺼번에 바꿀 수 있다'],
  ['담당 트레이너', '배우는 분야마다 한 명이 맡고, 그 사람의 가르치는 실력과 상성, 업무 과중에 따라 는다. 트레이너의 업무 과중은 맡은 칸을 그대로 세어 41칸부터다. 데뷔한 가수와 기성 배우는 한 사람을 두 칸으로 세고 그 분야 트레이너끼리 나눈다'],
  ['상성', '연습생과 담당 트레이너의 성격 궁합이다. 잘 맞음 +25% · 좋음 +10% · 보통 · 어색 −10% · 안 맞음 −25%. 매니저의 실력이 높으면 처음부터 알고, 아니면 두 달 함께한 뒤에 드러난다. 같은 담당과 두 해를 지내면 나쁜 상성이 한 단계 풀린다. 플레이어와의 상성은 호감이 70이 되면 풀린다. 상성이 나쁘면 플레이어는 스트레스가 쌓이고, 플레이어 회사의 연습생은 그만둘 고민을 더 자주 한다'],
  ['성격 궁합', `잘 맞음: ${CU_TXT(0)}. 좋음: ${CU_TXT(1)}. 어색: ${CU_TXT(3)}. 안 맞음: ${CU_TXT(4)}`],
  ['변경 요청', '연습생이나 신인 배우인 플레이어는 직업 창 회사 탭에서 커리큘럼과 담당, 상성을 본다. 석 달에 한 번 트레이닝 매니저와 면담해 칸이나 담당을 바꿔 달라고 할 수 있다. 매니저와 사이가 좋을수록, 늘리려는 특기의 레벨이 높을수록, 지금 담당과 안 맞을수록 잘 받아 준다. 받아들여지면 한 해 동안 그대로 간다'],
  ['플레이어가 트레이너일 때', '트레이닝 매니저가 있는 회사에서는 매니저가 맡긴 연습생을 가르친다. 매니저가 없으면 그 회사 연습생 가운데 몇 명을 맡는다. 악기 트레이너는 소속 밴드의 멤버를, 버츄얼 기획사의 트레이너는 소속 버츄얼 아이돌을 맡는다'],
];
