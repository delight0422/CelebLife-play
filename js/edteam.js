'use strict';
// ───── v405: 편집자 (기획-v405.md B) ─────
// 사용자 설계 원본 (기획-직원개편.md): "편집자 — 실제 크리에이터 전담 · 두 명 넘으면 과중" · 2026-12-23 "편집자 과부하만 안 걸리는 선에서 회사가 알아서 조절" · "편집자의 성격/능력에도 맞는 방향이 따로 있도록"
// v501 (사용자 2026-12-31 "편집자 월급을 줄이든 맡는 크리에이터를 늘리든 … 현실에 맞는 방식으로"): 맡는 몫을 명 수가 아니라 한 달 편수로 센다. 월급은 현실과 비슷해 그대로
//   한 사람이 한 달 14편 (2023년 편집자 285명 조사 — 본업 한 달 평균 14.3편). 작은 채널은 주 한 번 (4편), 큰 채널일수록 자주 올린다 · '빠른 영상 업로드'는 그 채널 하나로 꽉 찬다
// 한국 MCN의 실제 편집자 (worldco.js WCO_XJ 칸 c.xe · 편집팀장 c.xel)와 내 회사 편집자가 크리에이터를 맡고, 크리에이터마다 편집 방향을 하나 잡는다
//   배정은 크리에이터의 기록에: ed [편집자 번호 | 'me', 방향, 맡은 달] — 업계 r.ed · 내 회사 x.co.ed · 플레이어 채널 s.tracks.youtube.ed
//   EDX.on 0 — 자리 · 채용 · 배정 · 방향이 모두 멈추고 v404와 같은 난수 차례로 돈다 (mcn.js s.mcnCo의 따로 만든 편집팀)
const EDX = {
  on: 1,
  cap: 14,                 // 한 사람이 한 달에 편집하는 편수 ('빠른 영상 업로드' 채널은 혼자서 이만큼 — 넘으면 과중 edOv)
  up: [4, 10],             // 채널이 한 달에 올리는 편수: 앞 + 뒤 × (구독자 1만 → 1,000만의 자릿수 자리)² — 1만 4 · 10만 5 · 30만 6 · 100만 8 · 300만 11 · 1,000만 14편. 해마다 1월에 정한다 (H.eu)
  std: 7,                  // 과중을 셀 때 채널 하나로 치는 편수 (14편을 넘으면 세 채널째처럼 30%, 21편을 넘으면 40%)
  fit: [0.85, 1.05, 1.2],  // 방향이 [둘 다 어긋남, 한쪽만 맞음, 둘 다 맞음] — 편집으로 얻는 몫에만
  bad: 0.35,               // 편집 0인 편집자가 둘 다 어긋난 방향을 잡을 가능성 (실력이 오르면 볼록하게 0으로)
  w: [1.5, 1, 0.6],        // 크리에이터에게 맞는 방향: 분야 · 성격 · 방송 방식
  side: 40,                // 이만큼 되는 곁 특기가 있으면 편집자의 방향은 그 특기에서 (없으면 성격)
  g: [0.042, 0.042],       // 플레이어가 맡은 채널: 달마다 남은 거리의 몫 (앞 + 뒤 × 운 — 열두 달이면 세계의 한 해 40~65%와 같다. market.js mktBStep)
  dn: 0.005,               // 목표보다 많은 채널이 달마다 빠지는 몫 (편집이 좋으면 덜)
  rep: [2.75, [0, 90, 420, 420], 12], // 석 달 실적: 보통 편집자만큼 · ln(실제 ÷ 그 크기 회사의 보통 편집자가 맡았다면) × 이만큼 (소형은 보통 편집자의 몫이 작아 차이가 크게 나온다 — 2026-12-23 잼) · 끝
  e3: [24, 0.35],          // 한도를 넘는 채널 제안: 적어도 이만큼 (달) 지난 뒤 · 달마다
  hit: [1.35, 1e4, 3, 0.6], // 잘 맞는 방향: 맡을 때의 몇 배 · 적어도 이만큼 · 밀어 주는 달 · 그동안 편집 몫에 더
  fix: [3, 12],            // 크리에이터에게 어긋난 방향으로 이만큼 (달) 지나면 바꿔 달라고 한다 · 한 번 지키면 이만큼은 묻지 않는다
};
const ED_D = { cut: '빠른 컷 · 자막', hl: '하이라이트 요약', mood: '감성 · 일상', info: '정보 정리' }, ED_DK = Object.keys(ED_D), ED_FN = ['안 맞음', '보통', '잘 맞음'];
const ED_CAT = { 먹방: 'cut', 챌린지: 'cut', '숏폼 밈': 'cut', '게임 방송': 'hl', '커버 영상': 'hl', ASMR: 'mood', 브이로그: 'mood', '단편 애니메이션': 'mood', 리뷰: 'info', 그림: 'info' };
const ED_TR = { prank: 'cut', chatty: 'cut', quirky: 'cut', ambition: 'hl', leader: 'hl', clumsy: 'hl', kind: 'mood', sensitive: 'mood', calm: 'mood', perfect: 'info', cool: 'info', blunt: 'info' };
const ED_SK = { variety: 'cut', rap: 'cut', dance: 'cut', game: 'cut', direct: 'hl', compose: 'mood', lyric: 'mood', vocal: 'mood', acting: 'mood', art: 'mood', guitar: 'mood', bass: 'mood', piano: 'mood', keyboard: 'mood', drum: 'mood', study: 'info', script: 'info', edu: 'info' };
function edOn(s) { return !!EDX.on && wcoOn(s); }
// 세계의 한국 MCN인가 (열려 있고 내가 맡은 회사가 아닌 곳) → 자리 (worldco.js wcoSlot) 또는 null
function edKd(s, k) { if (!edOn(s) || !k || k.slice(0, 3) !== 'ag:' || !s.w.C[k]) return null; const sl = wcoSlot(k); return sl && sl.kd === 'mcn' && (sl.mk || 'kr') === 'kr' && !sl.o.off && !wcoMine(s, k) ? sl : null; }
function edWIds(s, k) { const c = s.w.C[k]; return (c && c.xe || []).filter(id => { const r = id && s.w.P[id]; return r && r.ps && r.ps[4] === k && wcoAlive(s, id) && !milOn(s, id, r); /* v461 */ }); }
// 플레이어가 그 MCN의 편집자인가 (복무 중 · 본부장이면 아니다)
function edMe(s, k) { const t = s.tracks && s.tracks.editor; return t && t.st === 'active' && t.mode === 'emp' && t.mcn && !t.hd && !s.army && 'ag:' + t.mcn === k && !wcoMine(s, k) ? t : null; }

// ── 방향 ──
// 크리에이터에게 맞는 방향: 분야 (가장 크게) · 성격 · 방송 방식 (스트리머 빠른 컷 · 버튜버 하이라이트)
function edCrDir(cat, vt, tr) { const W = { cut: 0, hl: 0, mood: 0, info: 0 }, add = (d, w) => { if (d) W[d] += w; }; add(ED_CAT[cat], EDX.w[0]); add(ED_TR[tr], EDX.w[1]); add(vt ? 'hl' : 'cut', EDX.w[2]); return ED_DK.reduce((a, b) => W[b] > W[a] ? b : a); }
// 편집자에게 맞는 방향: 가장 높은 곁 특기 (40부터) · 없으면 성격
function edOwn(s, id) {
  const me_ = id === 'me', v = k => me_ ? lv(me(s), k) : wcoLv(s, id, k); let b = null, bv = EDX.side - 0.01;
  for (const k in ED_SK) { const q = v(k); if (q > bv) { b = k; bv = q; } }
  return b ? ED_SK[b] : ED_TR[me_ ? me(s).trait : rvTrait(s, id)] || ED_DK[hashN(String(id)) % 4];
}
function edFit(dir, own, d) { return (d === dir ? 1 : 0) + (d === own ? 1 : 0); }
// 편집 몫 (0~3.6 — 채널의 목표 구독자가 10^(몫 ÷ 24)배). sk 편집 · ov 과중 · rm 편집실
function edPart(sk, fit, ov, rm) { return U.clamp((sk - 30) / 8, 0, 3) * (fit == null ? 1 : EDX.fit[fit]) * ov * (rm || 1); }

// ── 한 달 편수 (v501) ──
function edUp(sb) { return Math.round(EDX.up[0] + EDX.up[1] * Math.pow(U.clamp((Math.log10(Math.max(1, sb)) - 4) / 3, 0, 1), 2)); }
//   그해에 정한 편수 (구독자가 오르내린다고 달마다 바뀌어 편집자를 잃지 않게). 1월과 처음 볼 때 다시 (edPlan이 적는다)
function edUpX(s, H, sb, gr) { return gr ? EDX.cap : H.eu && calM(s) ? H.eu : edUp(sb); }
//   과중 배수: 맡은 편수를 채널 수로 (7편에 하나 · 올림) 바꿔 두 채널을 넘으면 (company.js coOverload)
function edOv(n, w) { return coOverload(coLoad(n / EDX.std, n / EDX.std / (w || 1)), EDX.cap / EDX.std); }
//   그 채널들을 나눠 맡을 편집자 수 (편수가 많은 채널부터 들어갈 자리에)
function edBins(U_, cap) { const B = []; for (const u of U_.slice().sort((a, b) => b - a)) { const i = B.findIndex(v => v + u <= cap + 1e-9); if (i < 0) B.push(u); else B[i] += u; } return B.length; }

// ── 배정 (세계 · 내 회사가 같은 식) ──
//   크리에이터 X { id ('me' 플레이어 채널), H 배정을 적는 기록, sb 구독자, gr 빠른 영상 업로드인가, u 한 달 편수, dir 맞는 방향, n 채널 } · 편집자 E { id, sk, own, cap 편수 }
function edXU(s, X) { X.u = edUpX(s, X.H, X.sb, X.gr); return X; }
function edXW(s, r) { return edXU(s, { id: r.id, H: r, sb: mktBSubs(s, r.id) || 0, gr: pvV(r, 'm') === 'gr' ? 1 : 0, dir: edCrDir(r.yc[1], r.yc[0] === 1, rvTrait(s, r.id)), n: r.yc[2] }); }
function edXMe(s) { const t = s.tracks.youtube; return edXU(s, { id: 'me', me: 1, H: t, sb: t.subs || 0, gr: pvV(t, 'm') === 'gr' ? 1 : 0, dir: edCrDir(t.cat, t.mode === 'vt', me(s).trait), n: t.ch }); }
function edXCo(s, x) { return edXU(s, { id: x.id, H: x.co, sb: x.yt.subs || 0, gr: pvV(x.co, 'm') === 'gr' ? 1 : 0, dir: edCrDir(x.yt.cat, x.yt.mode === 'vt', x.trait), n: x.yt.ch }); }
//   군 복무 중인 채널은 쉬니 편집자를 두지 않는다 (맡던 기록도 비운다 — 전역하면 다시 정한다)
function edRest(s, id, x, H) { const on = id === 'me' ? !!s.army : milOn(s, id, x); if (on && H.ed) delete H.ed; return on; }
function edCRs(s, k) { const id = k.slice(3), L = pvList(s, k).filter(X => X.kd === 'cr' && X.o.yc && X.o.yc[4] === id && !edRest(s, X.o.id, X.o, X.o)).map(X => edXW(s, X.o)), Y = pvMeX(s, 'youtube'); if (Y && Y.k === k && !edRest(s, 'me', null, s.tracks.youtube)) L.push(edXMe(s)); return L; }
function edEDs(s, k) { const t = edMe(s, k), L = edWIds(s, k).map(id => ({ id, sk: wcoLv(s, id, 'edit'), own: edOwn(s, id), cap: EDX.cap })), E = wcoRsE(s, k, L.length, L.map(e => e.id), 'et'); if (Math.abs(E - L.length) > 1e-9) { const c = s.w.C[k], m = EDX.cap * wcoRsWk(s, k, 'et'), w = e => m * (wcoRsOn(c, e.id) ? CORS.wk : 1); for (const e of L) { e.w = w(e) / EDX.cap; e.cap = Math.max(1, Math.floor(w(e) + 1e-9)); } const Q = L.filter(e => !wcoRsOn(c, e.id)).sort((a, b) => b.sk - a.sk); let n = Math.floor(Q.reduce((a, e) => a + w(e) - e.cap, 0) + 1e-9); for (const e of Q) if (n-- > 0) e.cap++; } /* v483: 업무 시스템 · 편집 도구 */ if (t) L.push({ id: 'me', sk: lv(me(s), 'edit') + emBonus(s, 'yt') /* 라이브온 편집 숙련도 (video.js — 많아야 +5) */, own: edOwn(s, 'me'), cap: EDX.cap + (t.e3 || 0) }); return L; }
// 누가 누구를 맡나 (한 사람의 편수 안에서): 빠른 영상 업로드부터 (편집자 수까지) → 구독자가 많은 순. 하던 짝은 그대로 두고, 새 짝은 둘에게 다 맞는 방향이 있는 사람 → 적게 맡은 사람 → 잘하는 사람. 돌려주는 값: 새로 생긴 짝 [X, 편집자 번호]
//   1월에는 구독자 순으로 다시 고르고 (다른 달에는 맡고 있던 크리에이터가 먼저 — 달마다 순위가 바뀐다고 편집자를 뺏지 않게), 둘 다 어긋난 방향을 다시 잡는다
function edPlan(s, CR, ED, seed) {
  const jan = calM(s) === 0, by = {}, K = {}, H = {}, N = {}, C = {}, G = {}, NEW = []; for (const e of ED) { by[e.id] = e; N[e.id] = C[e.id] = 0; }
  const can = (e, x) => !(x.me && e.id === 'me'); for (const x of CR) { if (x.gr) delete x.H.eu; else x.H.eu = x.u; const o = x.H.ed; K[x.id] = o && by[o[0]] && can(by[o[0]], x) ? o[0] : null; }
  const own = ED.some(e => e.w), L = CR.slice().sort((a, b) => b.gr - a.gr || (jan ? 0 : (K[b.id] ? 1 : 0) - (K[a.id] ? 1 : 0)) || b.sb - a.sb); let T = [], g = 0, room = ED.reduce((a, e) => a + e.cap, 0);
  for (const x of L) if (x.gr ? g < ED.length : room >= x.u) { T.push(x); if (x.gr) g++; room -= x.u; }
  const free = (e, x) => N[e.id] + x.u <= e.cap && !G[e.id]; // 빠른 영상 업로드를 맡은 편집자는 한도가 늘어도 그 채널만
  const put = (x, e, w) => { H[x.id] = e.id; N[e.id] += w; C[e.id]++; }, fit = (e, x) => e.own === x.dir ? 1 : 0;
  //   빠른 영상 업로드: 편집자 한 명에 한 채널. 새로 맡길 때는 다른 채널을 적게 맡은 사람에게 (맡던 채널은 아래에서 다른 사람이 받는다)
  const n1 = {}; for (const x of T) if (!x.gr && K[x.id]) n1[K[x.id]] = (n1[K[x.id]] || 0) + 1;
  const gr = T.filter(x => x.gr); for (const x of gr) { const e = by[K[x.id]]; if (e && !G[e.id]) { G[e.id] = 1; put(x, e, x.u); } }
  for (const x of gr) if (!H[x.id]) { const e = ED.filter(e => !G[e.id] && can(e, x)).sort((a, b) => (n1[a.id] || 0) - (n1[b.id] || 0) || fit(b, x) - fit(a, x) || b.sk - a.sk)[0]; if (e) { G[e.id] = 1; put(x, e, x.u); } }
  if (own) { let n = ED.reduce((a, e) => a + (G[e.id] ? 0 : e.cap), 0); T = gr.concat(L.filter(x => !x.gr && n >= x.u && ((n -= x.u), true))); } // v478: 내 회사는 남은 편집자의 자리만큼 (켄고 검수)
  for (const x of T) if (!x.gr) { const e = by[K[x.id]]; if (e && free(e, x)) put(x, e, x.u); }
  for (const Q of [T, L]) for (const x of Q) if (!x.gr && !H[x.id]) { const e = ED.filter(e => free(e, x) && can(e, x)).sort((a, b) => fit(b, x) - fit(a, x) || N[a.id] - N[b.id] || b.sk - a.sk)[0]; if (e) put(x, e, x.u); } // 큰 채널이 못 들어간 자투리에는 작은 채널을
  //   플레이어는 자기 채널 말고 크리에이터가 있으면 적어도 한 명 (가장 많이 맡은 사람의 가장 작은 채널을 넘겨받는다)
  if (by.me && !C.me) { const D = T.filter(x => !x.me && H[x.id]), p = D.map(x => H[x.id]).sort((a, b) => C[b] - C[a] || by[a].sk - by[b].sk)[0], q = D.filter(x => H[x.id] === p).sort((a, b) => a.gr - b.gr || a.sb - b.sb)[0]; if (q) H[q.id] = 'me'; }
  for (const x of CR) {
    const e = by[H[x.id]], o = x.H.ed; if (!e) { if (o) delete x.H.ed; continue; }
    const sm = o && o[0] === e.id; if (sm && !(jan && e.id !== 'me' && !edFit(x.dir, e.own, o[1]))) continue;
    x.H.ed = [e.id, e.id === 'me' ? e.own : npcSeeded(`${s.w && s.w.id || ''}:ed:${seed}:${x.id}:${e.id}:${ldCal(s)}`, () => edPick(x, e)), s.t]; if (!sm) NEW.push([x, e.id]);
  }
  return NEW;
}
// 편집자가 잡는 방향: 크리에이터에게 맞는 방향. 편집이 서툴면 가끔 둘 다 어긋난 방향
function edPick(x, e) { const p = 1 - U.clamp(e.sk, 0, 100) / 100, L = ED_DK.filter(d => d !== x.dir && d !== e.own); return U.chance(EDX.bad * p * p) ? U.pick(L) : x.dir; }
// 크리에이터마다 { x, e 편집자 (없으면 없음), d 방향, fit, n 그 편집자가 맡은 편수, ov 과중 배수, part 편집 몫 }
function edRows(CR, ED, rm) {
  const by = {}, N = {}, G = {}; for (const e of ED) by[e.id] = e; for (const x of CR) { const o = x.H.ed; if (o && by[o[0]]) { N[o[0]] = (N[o[0]] || 0) + x.u; if (x.gr) G[o[0]] = 1; } }
  return CR.map(x => { const o = x.H.ed, e = o && by[o[0]]; if (!e) return { x, part: 0 }; const fit = edFit(x.dir, e.own, o[1]), ov = e.w && !G[e.id] && N[e.id] <= e.cap ? 1 /* v478: 내 회사 편집자는 한도 안이면 과중이 아니다 */ : edOv(N[e.id], e.w); return { x, e, d: o[1], fit, n: N[e.id], ov, part: edPart(e.sk, fit, ov, rm) }; });
}
function edWRows(s, k) { return edRows(edCRs(s, k), edEDs(s, k)); }
// 필요한 편집자 수: 빠른 영상 업로드 한 명씩 + 나머지는 한 사람의 편수 (× m 연구)에 들어가는 만큼. L: 크리에이터 X
function edNeedN(L, m) { const R = L.filter(x => !x.gr); return L.length - R.length + edBins(R.map(x => x.u), Math.floor(EDX.cap * (m || 1) + 1e-9)); }
// 회사가 방침을 정할 때 '빠른 영상 업로드'를 몇 명까지 (편집자가 한 명뿐이면 크리에이터도 한 명일 때만 · 2~3명이면 한 명 · 그 위로는 절반) — 그 크리에이터 말고 이미 고른 사람을 뺀 남은 몫. 제한이 없으면 null (policy.js pvCtx)
function edGq(s, X) {
  if (!EDX.on || X.kd !== 'cr') return null; const co = !!X.f; if (!co && !edKd(s, X.k)) return null;
  const E = co ? coStaff(s, 'edit', 'mcn').length : edWIds(s, X.k).length + (edMe(s, X.k) ? 1 : 0), L = co ? coCrs(s).map(x => [x.id, x.co]) : edCRs(s, X.k).map(x => [x.me ? 'me:youtube' : x.id, x.H]);
  return (E < 2 ? (E && L.length < 2 ? 1 : 0) : E <= 3 ? 1 : E >> 1) - L.filter(e => e[0] !== X.key && pvV(e[1], 'm') === 'gr').length;
}

// ── 세계 MCN: 채용 (worldco.js wcoStMonth) ──
//   v498: 형편만큼 — 지난해 순이익으로 둘 수 있는 수 (c.en — 1월 결산에서). 적자면 그만큼 적게, 적어도 한 명. 아직 결산이 없는 새 회사는 필요한 만큼
function edWBud(s, k, ly) { const w = coStaffSal('edit', 'mcn', WCO_J.xe.L[wcoSlot(k).t]) * 12, n = ly / w; return Math.max(1, edWN(s, k) + (n < 0 ? -Math.ceil(-n) : Math.floor(n))); }
function edWNeed(s, k) { if (!edKd(s, k)) return 0; const n = edNeedN(edCRs(s, k), wcoRsWk(s, k, 'et')), e = s.w.C[k].en; return e ? Math.min(n, e) : n; }
function edWN(s, k) { return edWIds(s, k).length + (edMe(s, k) ? 1 : 0); }
function edWHire(s, k, y, P, ms) {
  const sl = wcoSlot(k), c = s.w.C[k], J = WCO_J.xe, L = U.clamp(J.L[sl.t] + WCO_ST.mL + U.int(-6, 6) + (WCO_TDB.sl[c.td] || 0) + ldHdL(s, k), 5, 95), v = r => r.sk && r.sk.edit ? r.sk.edit[0] : 0;
  const okA = r => !!(r.sk && r.sk.edit) && v(r) - L <= WCO.far && y - r.by >= WN.a0 && y - r.by <= J.a[1] && wcoNrOk(c, r, y);
  let A = (P.kr || []).filter(r => wcoFree(s, r) && okA(r)); for (const j of J.ms) if (ms || wcoMsOk(s, j)) A = A.concat(wPosMs(s, j, WN.a0, J.a[1], 'co').filter(r => !r.ps && okA(r)));
  const r = wPosNear(A.filter(r => L - v(r) <= WCO.far), v, L) || A.reduce((b, q) => !b || v(q) > v(b) ? q : b, null); if (!r) return false;
  if (r.sj) msEnd(s, r, y); wcoSitXJ(s, k, 'xe', r, y); return true;
}
// 처음 한 번 (새 세계 · 하던 저장): 본 난수를 쓰지 않는다. 큰 MCN부터, 첫 한 명은 형편과 상관없이
function edWInit(s) {
  if (!edOn(s) || s.w.ed405 || !(s.w.yc || []).some(id => { const r = s.w.P[id]; return r && r.yc && r.yc[4]; })) return; /* 새 세계는 첫 1월에 크리에이터가 생긴다 */ s.w.ed405 = 1; msEnsure(s);
  npcSeeded(s.w.id + ':ed405', () => { const y = calY(s), P = wcoPool(s, y); for (const k of Object.keys(s.w.C).filter(k => edKd(s, k)).sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) { for (let n = edWNeed(s, k); n > edWN(s, k) && (!edWN(s, k) || wcoStRoom(s, k)) && edWHire(s, k, y, P, true);); edLead(s, k); } });
}
// 편집팀장 (c.xel): 팀에서 가장 잘하는 사람. 플레이어가 팀장이면 비워 두고, 자격이 되면 먼저 묻는다 (lead.js ldAsk)
function edLead(s, k) {
  const c = s.w.C[k], t = edMe(s, k), L = edWIds(s, k); if (c.xel && !L.includes(c.xel)) c.xel = null;
  if (t && t.lead) { c.xel = null; return; }
  if (c.xel || t && t.lo != null && s.t - t.lo <= 2) return;
  const v = id => wcoLv(s, id, 'edit'), A = L.filter(id => !rvWNo(s, s.w.P[id])), b = (A.length ? A : L).reduce((p, q) => !p || v(q) > v(p) ? q : p, null);
  if (t && ldReady(s, 'editor') && !(t.leadNo > s.t) && ldMyV(s, 'editor') >= (b ? v(b) : -1)) { ldAsk(s, 'editor', t, b); return; }
  if (b) { c.xel = b; if (t) coMeetJob(s, 'editor'); } else delete c.xel;
}
// 팀이 잘될수록 편집팀장을 더 크거나 평판이 높은 MCN이 데려간다 (lead.js ldCoMonth) — 편집자가 모자라고, 거기 편집자들보다 잘할 때만
function edPoach(s, k) {
  const c = s.w.C[k], t = edMe(s, k), id = c.xel, q = t ? ldMyP(t) : 0; if (!t || !id || !wcoAlive(s, id) || !U.chance((LD.co[0] + LD.co[1] * q * q) / 12)) return;
  const a = wcoSlot(k), v = wcoLv(s, id, 'edit'), A = Object.keys(s.w.C).filter(x => { const sl = x !== k && edKd(s, x); return sl && (sl.t > a.t || sl.t === a.t && s.w.C[x].r >= c.r + LD.sc.rep) && wcoStRoom(s, x) && edWN(s, x) < edWNeed(s, x) && !edWIds(s, x).some(i => wcoLv(s, i, 'edit') >= v); }); if (!A.length) return;
  const k2 = U.pick(A), y = calY(s), i = c.xe.indexOf(id), r = s.w.P[id]; LD_TO = { n: wcoSlot(k2).n, j: LD_N.editor, in: 0, t: 1 }; LD_HOW = 'scout';
  try { wcoOut(s, k, c.xe, i, y, 'scout'); } finally { LD_TO = null; LD_HOW = null; } c.xe = c.xe.filter(Boolean); if (!c.xe.length) delete c.xe;
  wcoSitXJ(s, k2, 'xe', r, y); s.w.C[k2].xel = id; const x = s.people[id]; if (x) { x.coT = k2.slice(3) + '#ed'; x.coSk = 'edit'; }
}

// ── 달마다 (policy.js pvOpen — 방침이 정해진 뒤, 한 달 몫을 쌓기 앞) ──
let ED_M = {}; // 이달의 편집 몫 { 크리에이터 번호: 몫 } — 바로 뒤 pvMonth가 r.pac에 쌓는다 (저장하지 않는다)
function edOpen(s) {
  ED_M = {}; if (!edOn(s)) return;
  { const t = s.tracks.editor; if (t && (t.cl || t.sh || t.sl) && !edKey(s)) edOff(s); } // 복무 중 · 회사가 문을 닫음: 맡던 기록을 비운다
  for (const id of s.w.yc || []) { const r = s.w.P[id]; if (r && (r.ed || r.eu) && !(r.yc && r.yc[4])) { delete r.ed; delete r.eu; } }
  { const y = s.tracks.youtube; if (y && (y.ed || y.eu) && !(X => X && edKd(s, X.k))(pvMeX(s, 'youtube'))) { delete y.ed; delete y.eu; } }
  for (const k in s.w.C) { if (!edKd(s, k)) continue; edLead(s, k); edFix(s, k); const R = edWRows(s, k); for (const q of R) if (q.e && !q.x.me && q.e.id !== 'me') ED_M[q.x.id] = q.part; if (edMe(s, k)) edGrow(s, k, R.filter(q => q.e && q.e.id === 'me')); }
}
function edFix(s, k) {
  const t = edMe(s, k), CR = edCRs(s, k); if (t && t.e3) t.e3 = Math.max(0, edLoad(CR.filter(x => x.H.ed && x.H.ed[0] === 'me')) - EDX.cap); // 맡던 채널이 줄었으면 늘려 둔 몫도 준다 (빈자리에 다른 채널이 들어오지 않게 배정보다 먼저)
  edPlan(s, CR, edEDs(s, k), k); if (!t) return;
  const ag = wcoSlot(k).n, M = CR.filter(x => x.H.ed && x.H.ed[0] === 'me').map(x => x.id), old = t.cl || [], go = old.filter(id => !M.includes(id)), nw = M.filter(id => !old.includes(id)), nm = L => L.map(id => `「${edChN(s, id)}」`).join(' · '); t.cl = M; t.tier = wcoSlot(k).t;
  for (const id of go) edShut(s, t, id);
  const end = go.filter(id => !edLive(s, id)), out = go.filter(id => edLive(s, id)); if (end.length) addLog(s, `${nm(end)} 채널이 문을 닫아 편집도 끝났다.`, 'career'); if (out.length) addLog(s, `${nm(out)} 편집은 이제 맡지 않는다.`, 'career');
  if (nw.length) {
    for (const id of nw) { const x = wCrPeer(s, s.w.P[id]); if (x) meetAt(s, x, `${ag} 편집팀`, 'editor', ag); }
    if (t.months) addLog(s, `회사에서 ${nm(nw)} 편집을 맡겼다.`, 'career'); s.queue = s.queue.filter(q => q.id !== 'ed_dir'); queueEv(s, 'ed_dir', 0, { L: nw }, true);
  }
}
function edLoad(L) { return L.reduce((a, x) => a + x.u, 0); }
function edLive(s, id) { const r = s.w.P[id]; return !!(r && r.yc) || !!(s.people[id] && s.people[id].co); } // 채널을 아직 하는가
function edChN(s, id) { const r = s.w.P[id], x = s.people[id]; return r && r.yc ? r.yc[2] : x && x.yt ? x.yt.ch : r && r.ych && r.ych.length ? r.ych[r.ych.length - 1][3] : ''; }
// 목표 구독자 × 편집 몫 (상한은 market.js mktBCrTg와 같게)
function edTg(r, tg, part) { return part > 0 ? Math.min((r.yc[0] === 1 ? MKB.vcap[mktBMk(r)] : MKB.ycap) * MKB.mul[mktBMk(r)], tg * Math.pow(10, part / 24)) : tg; }
// 플레이어가 맡은 채널은 달마다 자란다 (세계의 한 해 셈에서는 그 달 수만큼 뺀다 — r.edm). 같은 운으로 그 크기 회사의 보통 편집자가 맡았다면 어땠을지도 함께 (t.sh [석 달 앞, 보통 편집자라면])
function edStd(t) { return edPart(WCO_J.xe.L[t], 1, 1); }
function edGrow(s, k, R) {
  const t = edMe(s, k), std = edStd(wcoSlot(k).t), rest = s.hiatus || matRest(s), S = t.sh = t.sh || {};
  for (const q of R) {
    const r = q.x.H, id = r.id, u = mktBRnd(s, id, 'e' + ldCal(s))(), base = mktBCrTg(s, r), gm = pvM(r, 'gr') * (r.yc[4] ? wcoRsM(s, 'ag:' + r.yc[4], 'br') : 1) /* v483 */, a = calY(s) - r.by, vt = r.yc[0] === 1, b = mktBSubs(s, id) || 0, ht = t.ht && t.ht[0] === id && s.t < t.ht[1] ? EDX.hit[3] : 0;
    const go = (sb, part) => { const tg = edTg(r, base, part); let v = sb < tg ? sb + Math.min(tg - sb, (tg - sb) * (EDX.g[0] + EDX.g[1] * u) * gm) + 2 + 16 * u : sb * (1 - EDX.dn * u * (1 - part / 6)); if (vt && a > 36) v *= vtAgeFade(a); return Math.max(0, v); };
    if (!S[id]) S[id] = [b, b]; r.sb = Math.round(go(b, rest ? std : q.part + ht)); S[id][1] = go(S[id][1], std); r.edm = (r.edm || 0) + 1;
    const x = s.people[id]; if (x && x.yt && !x.yt.gone) { x.yt.subs = r.sb; x.yt.peak = Math.max(x.yt.peak || 0, r.sb); }
  }
}
function edLn(s, id, h) { return Math.log(Math.max(1, mktBSubs(s, id) || 0) / Math.max(1, h[1])); }
// 맡지 않게 된 채널: 그때까지의 몫을 남겨 다음 평가에
function edShut(s, t, id) { const h = t.sh && t.sh[id]; if (!h) return; if (!edLive(s, id)) { delete t.sh[id]; return; } (t.sl = t.sl || []).push([edChN(s, id), edLn(s, id, h), h[0], mktBSubs(s, id) || 0]); delete t.sh[id]; }
// 1월에 한 해 몫만큼 더 자란 채널 (market.js mktBYear — 플레이어가 맡기 전 달들의 몫): 견주는 값도 그만큼
function edJump(s, id, b0, b1) { const t = s.tracks.editor, h = t && t.sh && t.sh[id]; if (h && b0 > 0) h[1] *= b1 / b0; }
// 석 달 평가 (video.js CAREERS.editor.monthly): 맡은 채널이 보통 편집자가 맡았을 때보다 얼마나 컸나. 맡은 채널이 없으면 null (예전 식)
function edScore(s, t) {
  const L = (t.sl || []).concat(Object.keys(t.sh || {}).filter(id => edLive(s, id)).map(id => { const h = t.sh[id], b = mktBSubs(s, id) || 0, e = [edChN(s, id), edLn(s, id, h), h[0], b]; t.sh[id] = [b, b]; return e; })); delete t.sl; if (!L.length) return null;
  const m = L.reduce((a, e) => a + e[1], 0) / L.length, d = U.clamp(m * EDX.rep[1][t.tier || 2] * (0.6 + 0.2 * Math.min(3, L.length)), -EDX.rep[2], EDX.rep[2]); return { v: EDX.rep[0] + d, d, L };
}

// ───── 플레이어가 MCN 편집자 (video.js CAREERS.editor · mode 'emp' · t.mcn) ─────
//   기록 t: cl 맡은 크리에이터 번호 · e3 한도를 넘겨 받아들인 채널의 편수 · e3t 마지막 제안 · sh · sl 석 달 셈 · ht [밀어 주는 채널, 끝나는 달] · hd0 { 번호: 잘 컸다고 알린 달 } · fx { 번호: 방향을 지킨 달 }
function edKey(s) { const t = s.tracks.editor, k = t && t.mcn ? 'ag:' + t.mcn : null; return k && edKd(s, k) && edMe(s, k) ? k : null; }
function edMine(s) { const k = edKey(s); return k ? edWRows(s, k).filter(q => q.e && q.e.id === 'me') : []; }
function edCat(s, q) { return `${q.x.H.yc[0] === 1 ? '버튜버' : '스트리머'} · ${q.x.H.yc[1]} · 구독자 ${fmtFans(q.x.sb)} · 한 달 ${q.x.u}편`; }
function edLine(s, q) { return `「${q.x.n}」 · ${edCat(s, q)}${q.x.gr ? ' · 빠른 영상 업로드' : ''} · 편집 방향 '${ED_D[q.d]}' (${ED_FN[q.fit]})`; }
// 입사한 달 바로: 팀장을 보고 크리에이터를 맡는다 (video.js NEGO.editor)
function edJoin(s) { edOff(s); const k = edKey(s); if (!k) return []; edLead(s, k); edFix(s, k); return edMine(s).map(q => `「${q.x.n}」`); }
function edOff(s) { edCarry(s); s.queue = s.queue.filter(q => !/^ed_(dir|third|hit|fix)$/.test(q.id)); const t = s.tracks.editor; if (t) for (const f of ['cl', 'e3', 'e3t', 'sh', 'sl', 'ht', 'hd0', 'fx']) delete t[f]; }
// 자녀에게 넘길 때 (npc.js npcCarry): 예전 플레이어가 맡던 크리에이터를 비운다
function edCarry(s) { if (!wOn(s)) return; for (const id of s.w.yc || []) { const r = s.w.P[id]; if (r && r.ed && r.ed[0] === 'me') delete r.ed; } }
function edMeMonth(s, t) {
  const k = edKey(s); if (!k) return; const M = edMine(s), load = edLoad(M.map(q => q.x)); if (M.length && M[0].ov < 1) addStress(s, 2);
  if (!t.e3 && !M.some(q => q.x.gr) && load + EDX.up[0] > EDX.cap && s.t - (t.e3t || 0) >= EDX.e3[0] && !hasQ(s, 'ed_third') && U.chance(EDX.e3[1])) { const x = edWRows(s, k).filter(q => !q.e && !q.x.me && !q.x.gr /* 빠른 영상 업로드는 전담이라 함께 맡을 수 없다 */).sort((a, b) => b.x.sb - a.x.sb)[0]; if (x) queueEv(s, 'ed_third', 0, { c: x.x.id }); }
  if (hasQ(s, 'ed_dir')) return;
  const h = M.find(q => q.fit === 2 && !(t.hd0 && t.hd0[q.x.id] != null) && q.x.H.ed[3] > 0 && q.x.sb >= EDX.hit[1] && q.x.sb >= q.x.H.ed[3] * EDX.hit[0]); if (h && !hasQ(s, 'ed_hit')) queueEv(s, 'ed_hit', 0, { c: h.x.id });
  const f = M.find(q => q.d !== q.x.dir && s.t - q.x.H.ed[2] >= EDX.fix[0] && !(t.fx && s.t - t.fx[q.x.id] < EDX.fix[1])); if (f && !h && !hasQ(s, 'ed_fix')) queueEv(s, 'ed_fix', 0, { c: f.x.id });
}
function edSet(s, q, d) { const o = q.x.H.ed; if (o[1] !== d || o[3] == null) q.x.H.ed = ['me', d, s.t, q.x.sb]; } // 넷째 칸: 그 방향을 잡을 때의 구독자

// ── 편집 방향 고르기 — 새로 맡았을 때 (d.L) · 직업 창에서 다시 (d.re) · 전담 (d.ded) · 의뢰받은 채널 (d.job) ──
//   줄 { id, n 채널, sub, dir 크리에이터에게 맞는 방향, cur 지금 방향, set }
function edDirL(s, d) {
  const t = s.tracks.editor; if (!t || t.st !== 'active' || !EDX.on) return [];
  if (d.ded) { const c = t.mode === 'ded' && t.cr; return c ? [{ id: 'ded', n: c.ch, sub: `${c.vt ? '버튜버' : '스트리머'} · ${c.cat} · 구독자 ${fmtFans(c.subs)}`, dir: edDedDir(s, c), cur: c.dir, set: v => { c.dir = v; } }] : []; }
  if (d.job) { const j = t.mode === 'free' && t.job; return j && j.wid && j.mk === 'yt' ? [{ id: 'job', n: j.ch, sub: j.cat, dir: edDedDir(s, { cat: j.cat, id: j.wid }), cur: j.dir, set: v => { j.dir = v; } }] : []; }
  return edMine(s).filter(q => d.re || (d.L || []).includes(q.x.id)).map(q => ({ id: q.x.id, n: q.x.n, sub: edCat(s, q), dir: q.x.dir, cur: d.re || q.x.H.ed[3] != null ? q.d : null, set: v => edSet(s, q, v) }));
}
function edDedDir(s, c) { return edCrDir(c.cat, !!c.vt, rvTrait(s, c.id)); }
// 전담 · 의뢰: 방향이 편집 품질에 곱해지는 배수 (방향을 고르기 전 · 예전 저장은 1)
function edDirM(s, c) { return EDX.on && c && c.dir ? EDX.fit[edFit(edDedDir(s, c), edOwn(s, 'me'), c.dir)] : 1; }
E({
  id: 'ed_dir', cat: '편집', title: '편집 방향', tag: 'career',
  cond: (s, d) => edDirL(s, d).length > 0,
  text: (s, d) => { const L = edDirL(s, d); return L.length === 1 ? `「${L[0].n}」 · ${L[0].sub}` : ''; },
  form: (s, d) => { const L = edDirL(s, d), own = edOwn(s, 'me'); return L.flatMap(e => [{ type: 'head', label: L.length > 1 ? `「${e.n}」 · ${e.sub}` : '방향', grid: 'g4' }].concat(ED_DK.map(k => ({ k: 'd_' + e.id, type: 'radio', v: k, on: k === (e.cur || own), label: ED_D[k], tags: [k === e.dir ? ['크리에이터에게 맞음', 'g'] : null, k === own ? ['플레이어에게 맞음', 'y'] : null].filter(Boolean) })))); },
  sim: (s, d) => { const v = {}; for (const e of edDirL(s, d)) v['d_' + e.id] = U.chance(0.6) ? e.dir : U.pick(ED_DK); return v; },
  submit(s, d, v) {
    const L = edDirL(s, d), O = []; for (const e of L) { const k = v['d_' + e.id]; if (!ED_D[k]) return { err: `「${e.n}」의 편집 방향을 골라 주세요` }; O.push([e, k]); }
    for (const [e, k] of O) e.set(k); return { log: O.length ? `${O.map(([e, k]) => `「${e.n}」 ${ED_D[k]}`).join(', ')} — 편집 방향을 정했다.` : '' };
  },
});
function edOne(s, id) { return edMine(s).find(q => q.x.id === id) || null; }
E({
  id: 'ed_third', cat: '편집', title: '한 채널 더', tag: 'career', bg: 'meeting',
  cond: (s, d) => { const k = edKey(s), t = s.tracks.editor; return !!k && !t.e3 && !edMine(s).some(q => q.x.gr) && edWRows(s, k).some(q => q.x.id === d.c && !q.e && !q.x.gr); },
  init(s) { s.tracks.editor.e3t = s.t; },
  text: (s, d) => { const q = edWRows(s, edKey(s)).find(q => q.x.id === d.c); return q ? `회사가 맡을 편집자가 없는 「${q.x.n}」${jo(q.x.n, '을를')} 맡아 달라고 한다.\n\n${edCat(s, q)}\n지금 맡은 채널 ${edMine(s).map(q => `「${q.x.n}」`).join(' · ')} (한 달 ${edLoad(edMine(s).map(q => q.x))}편)` : ''; },
  ch: (s, d) => { const n = edChN(s, d.c), X = s => { const k = edKey(s), q = k && edWRows(s, k).find(q => q.x.id === d.c); return q ? q.x.u : 0; }, a = edLoad(edMine(s).map(q => q.x)) + X(s); return [
    { t: '맡는다', h: `한 달 ${a}편${a > EDX.cap ? ' · 과중' : ''}`, f: s => { const t = s.tracks.editor, k = edKey(s), r = s.w.P[d.c]; if (!k || !r || !r.yc) return ''; t.e3 = Math.max(0, edLoad(edMine(s).map(q => q.x)) + X(s) - EDX.cap); r.ed = ['me', edOwn(s, 'me'), s.t]; edFix(s, k); return `「${n}」 편집도 맡았다.`; } },
    { t: '거절한다', no: 1, f: () => `「${n}」${jo(n, '을를')} 맡아 달라는 말을 거절했다.` },
  ]; },
});
E({
  id: 'ed_hit', cat: '편집', title: '딱 맞는 편집', tag: 'career', bg: 'studio',
  cond: (s, d) => (q => !!q && q.fit === 2)(edOne(s, d.c)),
  init(s, d) { const t = s.tracks.editor, q = edOne(s, d.c); (t.hd0 = t.hd0 || {})[d.c] = s.t; if (q) { d.a = q.x.H.ed[3]; d.b = q.x.sb; } },
  text: (s, d) => { const q = edOne(s, d.c), x = s.people[d.c]; return q ? `「${q.x.n}」${jo(q.x.n, '이가')} 눈에 띄게 컸다. 구독자 ${fmtFans(d.a)} → ${fmtFans(d.b)}.\n\n${x ? `${x.name}: "요즘 댓글이 다 편집 얘기예요. 이 스타일 그대로 가고 싶어요."` : ''}` : ''; },
  ch: (s, d) => [
    { t: '이 흐름을 이어 간다', h: `${EDX.hit[2]}개월 동안 채널 성장 ↑ · 스트레스 ↑`, f: s => { const q = edOne(s, d.c); if (!q) return ''; s.tracks.editor.ht = [d.c, s.t + EDX.hit[2] + 1]; practice(s, me(s), 'edit', 1); return `「${q.x.n}」 새 시리즈를 같은 편집으로 이어 가기로 했다.` + fx(s, { stress: 6 }); } },
    { t: '함께 밥을 먹으며 축하한다', h: '사이 ↑ · 스트레스 ↓', f: s => { const x = s.people[d.c]; if (!x) return ''; bond(s, x, 6); return `${josa(x.name, '과와')} 밥을 먹으며 축하했다.` + fx(s, { stress: -4 }); } },
  ],
});
E({
  id: 'ed_fix', cat: '편집', title: '안 맞는 편집', tag: 'career', bg: 'studio',
  cond: (s, d) => (q => !!q && q.d !== q.x.dir)(edOne(s, d.c)),
  text: (s, d) => { const q = edOne(s, d.c), x = s.people[d.c]; return q ? `「${q.x.n}」 조회수가 예전만 못하다. 지금 편집 방향은 '${ED_D[q.d]}'.\n\n${x ? `${x.name}: "제 채널엔 '${ED_D[q.x.dir]}' 쪽이 더 맞는 것 같은데, 바꿔 보면 안 될까요?"` : ''}` : ''; },
  ch: (s, d) => { const q = edOne(s, d.c); if (!q) return [{ t: '확인', f: () => '' }]; const own = edOwn(s, 'me'); return [
    { t: `'${ED_D[q.x.dir]}'${jo(ED_D[q.x.dir], '으로')} 바꾼다`, h: `사이 ↑${own !== q.x.dir ? ` · 플레이어에게 맞는 방향은 '${ED_D[own]}'` : ''}`, f: s => { const q = edOne(s, d.c), x = s.people[d.c]; if (!q) return ''; edSet(s, q, q.x.dir); if (x) bond(s, x, 3); return `「${q.x.n}」 편집 방향을 '${ED_D[q.x.dir]}'${jo(ED_D[q.x.dir], '으로')} 바꿨다.`; } },
    { t: '지금 방향을 지킨다', h: '사이 ↓', f: s => { const q = edOne(s, d.c), x = s.people[d.c], t = s.tracks.editor; if (!q) return ''; (t.fx = t.fx || {})[d.c] = s.t; if (x) bond(s, x, -3); return `「${q.x.n}」${jo(q.x.n, '은는')} '${ED_D[q.d]}'${jo(ED_D[q.d], '으로')} 계속 가기로 했다.`; } },
  ]; },
});
// 직업 창 (ui.js jobActTab 옆 회사 탭 · cbplan.js cbHdRow)
function edRow(s) { const t = s.tracks.editor, d = edKey(s) && edMine(s).length ? { re: 1 } : t && t.st === 'active' && t.mode === 'ded' && EDX.on ? { ded: 1, re: 1 } : null; return d ? actRow({ emo: '🎞️', t: '편집 방향', h: '', ok: !hasQ(s, 'ed_dir'), btn: '열기', run: s => { fireEvent(s, 'ed_dir', d); return ''; } }) : ''; }

// ───── 플레이어의 채널이 MCN 소속일 때 (mcn.js · video.js ytEditQ) ─────
function edMyCh(s) { const X = edOn(s) ? pvMeX(s, 'youtube') : null; return X && edKd(s, X.k) ? edWRows(s, X.k).find(q => q.x.me && q.e) || null : null; }
function edMyP(s, t) { const q = t && t.mcn ? edMyCh(s) : null; return q ? wcoTmReal(s, q.e.id, t.mcn.id + '#ed', 'edit') : null; }
function edMyQ(s) { const q = edMyCh(s); return q ? Math.min(100, q.e.sk * EDX.fit[q.fit] * q.ov) : 0; }

// ───── 내 회사 (company.js 분야 mcn): 회사가 배정한다 ─────
// v478: 내 회사 편집자가 맡는 한 달 편수 (연구 담당은 3분의 2). 업무 시스템 · 편집 도구로 는 몫의 소수는 연구 담당이 아닌 사람끼리 모아, 잘하는 사람부터 한 편씩 더 맡는다
function edCap(s, x) {
  const w = y => EDX.cap * coRsW(s, y), f = y => Math.max(1, Math.floor(w(y) + 1e-9)), m = EDX.cap * edCoMul(s), Q = coStaff(s, 'edit', 'mcn').filter(y => w(y) >= m - 1e-9) /* 연구하지 않는 사람 */, n = Math.floor(Q.reduce((a, y) => a + w(y) - f(y), 0) + 1e-9);
  return f(x) + (n > 0 && Q.slice().sort((a, b) => lv(b, 'edit') - lv(a, 'edit')).slice(0, n).includes(x) ? 1 : 0);
}
function edCoCap(s) { return coStaff(s, 'edit', 'mcn').reduce((a, x) => a + edCap(s, x), 0); }
function edCoRows(s) {
  if (!EDX.on || !coOn(s)) return []; const t = coT(s); if (!t.f.mcn) return [];
  const CR = coCrs(s).filter(x => x && x.co && x.yt && !edRest(s, x.id, x, x.co)).map(x => edXCo(s, x)), ED = coStaff(s, 'edit', 'mcn').map(x => ({ id: x.id, sk: lv(x, 'edit'), own: edOwn(s, x.id), cap: edCap(s, x), w: coRsW(s, x) }));
  edPlan(s, CR, ED, 'co'); return edRows(CR, ED, coEditRm(t));
}
function edCoOf(s, id) { return edCoRows(s).filter(q => q.e && q.e.id === id); }
function edCoGr(s) { return coCrs(s).filter(x => x && x.co && pvV(x.co, 'm') === 'gr').length; }
// 편집자가 더 맡을 수 있는 작은 채널 수 (맡은 사람이 없는 채널이 있으면 0 아래 — company.js coMcnP) · 모자란 편집자 수 (coEdNeed)
function edCoRoom(s) {
  const R = edCoRows(s), no = R.filter(q => !q.e).length; if (no) return -no; const N = {}, G = new Set();
  for (const q of R) { N[q.e.id] = (N[q.e.id] || 0) + q.x.u; if (q.x.gr) G.add(q.e.id); }
  return coStaff(s, 'edit', 'mcn').reduce((a, e) => a + (G.has(e.id) /* v478: 빠른 영상 업로드를 맡은 편집자는 그 채널만 */ ? 0 : Math.max(0, Math.floor((edCap(s, e) - (N[e.id] || 0)) / EDX.up[0]))), 0);
}
function edCoMul(s) { return coRsM(s, 'mcn', 'wk') * coRsM(s, 'mcn', 'et'); } // 새 편집자의 몫 (업무 시스템 · 편집 도구)
function edCoNeed(s) { return edNeedN(edCoRows(s).filter(q => !q.e).map(q => q.x), edCoMul(s)); }
// 직원 탭의 편집자 줄: 맡은 채널 · 방향
function edCoTx(R) { return `한 달 ${edLoad(R.map(q => q.x))}편 · ` + R.map(q => `「${q.x.n}」 '${ED_D[q.d]}' (${ED_FN[q.fit]})`).join(' · '); }

// 백과사전
const ED_SD = [
  ['전담', `MCN의 편집자는 한 달에 ${EDX.cap}편까지 편집한다. 넘으면 과중이라 편집 몫이 줄어든다 (${EDX.cap}편을 넘으면 30% · ${EDX.cap + EDX.std}편을 넘으면 40%). 누가 누구를 맡을지는 회사가 정한다. 맡은 편집자가 없는 크리에이터는 스스로 편집한다`],
  ['한 달 편수', `채널이 클수록 자주 올린다. 구독자 ${[1e4, 1e5, 1e6, 1e7].map(v => `${fmtFans(v)} ${edUp(v)}편`).join(' · ')}. 해마다 1월에 정한다. 그래서 편집자 한 명이 작은 채널은 세 곳, 큰 채널은 한두 곳을 맡는다`],
  ['빠른 영상 업로드', `이 방침의 크리에이터에게는 편집자를 가장 먼저 붙인다. 한 달에 ${EDX.cap}편을 올려서 편집자 한 명이 이 채널 하나만 맡는다`],
  ['편집 방향', `${ED_DK.map(k => ED_D[k]).join(' / ')} 가운데 하나를 크리에이터마다 잡는다. 크리에이터와 편집자에게 모두 맞으면 편집 몫이 ${Math.round((EDX.fit[2] - 1) * 100)}% 늘고, 한쪽만 맞으면 ${Math.round((EDX.fit[1] - 1) * 100)}% 늘고, 둘 다 안 맞으면 ${Math.round((1 - EDX.fit[0]) * 100)}% 준다. 회사는 둘에게 다 맞는 방향이 있는 짝을 먼저 찾는다. 편집이 서툰 편집자는 가끔 안 맞는 방향을 잡고, 회사가 1월에 바로잡는다`],
  ['크리에이터에게 맞는 방향', `분야가 가장 크다. ${ED_DK.map(k => `${ED_D[k]}: ${Object.keys(ED_CAT).filter(c => ED_CAT[c] === k).join(' · ')}`).join(' / ')}. 성격과 방송 방식 (스트리머는 ${ED_D.cut}, 버튜버는 ${ED_D.hl})도 본다`],
  ['편집자에게 맞는 방향', `편집 말고 가장 높은 특기에서 나온다 (${EDX.side}레벨부터). ${ED_D.cut}: 예능 · 랩 · 댄스 · 게임 / ${ED_D.hl}: 연출 / ${ED_D.mood}: 보컬 · 작곡 · 작사 · 악기 · 연기 · 그림 / ${ED_D.info}: 학업 · 작문 · 교육. 그런 특기가 없으면 성격을 따른다`],
  ['성격과 방향', ED_DK.map(k => `${ED_D[k]}: ${Object.keys(ED_TR).filter(t => ED_TR[t] === k).map(t => (TRAITS.find(z => z.id === t) || { n: t }).n).join(' · ')}`).join(' / ')],
  ['플레이어가 편집자일 때', 'MCN 편집팀에 들어가면 실제 크리에이터를 맡고 편집 방향을 직접 고른다. 맡은 채널은 플레이어의 편집만큼 달마다 자란다. 올해 실적은 석 달마다, 그 채널들이 보통 편집자가 맡았을 때보다 얼마나 더 컸는지로 쌓인다. 전담 편집과 스트리머 채널 의뢰도 방향을 고른다'],
];
