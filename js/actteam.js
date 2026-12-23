// ───── v401: 배우 소속사의 연습생 · 연기 트레이너 (기획-v401.md) ─────
// 사용자 (2026-12-21): "연기랑 버츄얼 트레이너는 딱히 아이돌/밴드 등등 트레이너랑 다른 거 없음. 똑같은 일 하는데 대상만 다른 거임"
//   2026-12-23: 배우 소속사에도 연습생을 둔다 · "아이돌 기획사 쪽에도 적게나마 있는 걸로 하자. 아이돌들 연차 좀 차면 연기 쪽으로 전향하는 경우 많은데 그 경우에 가르치는 걸로" · "배우 지망 아이돌은 연습생으로 따로 치지는 않기"
// 연기 트레이너: 음악 · 버츄얼 기획사의 트레이너와 같은 기록 (s.tp.at · r.ag · r.tk 'acting') · 같은 규칙 (한 사람 20명 · 과중 · 널널하면 정리 — npc.js 트레이너 절 · worldco.js wcoStNeed · wcoStLoose)
// 배우 연습생: 지망생 풀 (s.tp.L)의 배우 지망 아이 (k 'act')에 소속 (r.ag) · 들어온 달 (r.am). 25살까지 (TP.tage.act)
// 소속 배우 · 연기를 배우는 가수 (r.act 배우기 시작한 해)는 연습생이 아니라 배우는 사람으로만 센다 (npc.js tpLearnN)
// 숫자는 첫 어림이다 (14-11에서 맞춘다)
const AC = {
  //   seat 연습생 자리 (소형 · 중형 · 대형) · aud 빈자리가 있을 때 한 달에 오디션을 열 가능성 · tr 연습생의 한 달 연습량 (음악은 특기마다 3.5를 셋 넘게 — 연기는 하나라 한 달 몫을 다 쏟지 않는다)
  seat: [0, 2, 4, 6], aud: 0.2, tr: 2.4,
  //   deb 데뷔할 만한 연습생: 나이 · 들어온 지 (달) · 연기 · 배우 빈자리가 날 때 연습생에서 먼저 볼 몫 · w 고르는 무게 ((연기 − w0) ÷ w1)²
  deb: { a: 18, m: 6, lv: 30, p: 0.7, w: [25, 75] },
  //   act 소속 배우의 한 달: film 찍는 달 · les 평소 소속사 레슨 · solo 소속 없이 혼자. 트레이너가 있으면 × (1 + 지도력 ÷ q) × 과중 (찍는 달은 그 덤의 fm만)
  act: { film: 0.45, les: 0.4, solo: 0.18, q: 60, fm: 0.25 },
  //   st 연기에 뜻을 두는 가수 (해마다 한 번): 데뷔 y년 차부터 · 나이 a까지. 가능성 = p0 + yr × 연차² + star × 스타성² + tal × 연기 재능² (저마다 0~1), 성격 tr 배 · 쉬는 반기에 개인활동을 하는 팀은 연차를 안 보고 so배
  st: { y: 5, a: 40, p0: 0.02, yr: [0.14, 4, 6], star: [0.16, 35, 65], tal: [0.10, 35, 65], max: 0.55, so: 1.5, tr: { ambition: 1.4, perfect: 1.4, sensitive: 1.4, leader: 1.15, cool: 1.15, quirky: 1.15, chatty: 1.15, calm: 0.7, blunt: 0.7 } },
  //   sg 배우는 가수의 한 달: 연기 트레이너가 있으면 tr × (1 + 지도력 ÷ q) × 과중, 없으면 no
  sg: { tr: 1.6, q: 35, no: 0.7 },
  //   go 활동이 끝난 가수가 배우가 될 가능성 = b + lv × 연기² + pop × 인기² (연기 min부터 · 나이 a까지)
  go: { a: 45, min: 28, b: 0.05, lv: [0.4, 25, 45], pop: [0.2, 0, 100], max: 0.65 },
  cost: 0.4, // 연습생 한 명의 한 달 비용 (음악 기획사 연습생의 몇 배 — 숙소 · 여러 과목 없이 연기 하나)
  sc: 8, // 데뷔시킨 트레이너의 사람 보는 눈 (스카우트)이 한 번 더 자라는 만큼 (두 달 몫)
};
function acU(x, a, b) { const u = U.clamp((x - a) / b, 0, 1); return u * u; }
// 배우 소속사 (한국 · 문을 연 곳 — 큰 회사부터)
function acAgs(s) { return AGENCIES.filter(a => a.kind === 'actor' && a.mkt === 'kr' && !a.off && !(typeof wcoMine === 'function' && wcoMine(s, 'ag:' + a.id))).sort((a, b) => b.tier - a.tier); }
function acSeats(s, a) { return AC.seat[a.tier] || 0; }
// 연기 트레이너가 일할 수 있는 회사인가 (한국 배우 소속사 · 연기를 배우는 가수가 있는 음악 기획사. 플레이어가 그곳의 다른 분야 트레이너면 빼고)
function acHost(s, a) { const m = s.tracks.trainer; return !!a && a.mkt === 'kr' && !a.off && (a.kind === 'actor' || a.kind === 'music' && wOn(s) && tpOn(s) && tpLearnN(s, a).acting > 0 && !(m && m.st === 'active' && m.ag === a.id)); }
function acTrs(s, a) { return s.tp.L.filter(r => r.ag === a.id && r.k === 'act'); }
// 처음 한 번 (새 세계 · 하던 저장): 소속사마다 연기 트레이너를 데려오고 연습생 자리를 채운다. 들어온 달은 지난 2년 반 사이로 흩고 그만큼 배운 것으로 (npc.js tpTrEnsure · tpAgTake와 같게)
function acEnsure(s, cur) {
  if (s.tp.ac) return;
  s.tp.ac = 1;
  try {
    const T = {};
    for (const a of acAgs(s)) {
      s.tp.at[a.id] = s.tp.at[a.id] || {};
      T[a.id] = { acting: tpTrHire(s, a, 'acting', null, true) };
      for (const r of tpPick(s, 'act', null, acSeats(s, a), a.tier, tpEyeOf(s, a))) { r.ag = a.id; r.am = s.t - U.int(0, 30); }
    }
    tpAgCatch(s, T, cur != null ? cur : s.tp.mt !== s.t);
  } catch (e) { console.warn('[배우 연습생] 처음 채우다 멈췄다 — 빈자리는 다음 달부터 채운다', e); }
}
// 달마다 (npc.js tpAgMonth): 빈자리가 있는 소속사가 가끔 오디션을 연다. 트레이너가 모자라면 뽑지 않는다. 대형은 빈자리가 셋 넘으면 둘까지
function acAud(s) {
  for (const a of acAgs(s)) {
    const n = acSeats(s, a) - acTrs(s, a).length;
    if (n <= 0 || tpTrOver(s, a) || !U.chance(AC.aud)) continue;
    for (const r of tpPick(s, 'act', null, a.tier >= 3 && n >= 3 ? 2 : 1, a.tier, tpEyeOf(s, a))) { r.ag = a.id; r.am = s.t; if (typeof schAgIn === 'function') schAgIn(s, r, a); }
  }
}
// 배우 빈자리가 났을 때 (npc.js npcWDebut): 데뷔할 만한 연습생 가운데 하나가 그 소속사의 신인 배우로. 없으면 null
function acDebut(s) {
  const y = calY(s), D = AC.deb, nm = new Set(s.npc.L.map(n => n.n).concat([me(s).name]));
  const C = s.tp.L.filter(r => r.k === 'act' && r.ag && AG[r.ag] && tpRetOk(s, r) && y - r.by >= D.a && s.t - r.am >= D.m && r.sk.acting && r.sk.acting[0] >= D.lv && !nm.has(r.n));
  return C.length ? acDeb1(s, U.wpick(C, r => Math.pow((r.sk.acting[0] - D.w[0]) / D.w[1], 2))) : null;
}
// 연습생 r이 그 소속사의 신인 배우로 데뷔한다 (이름 · 재능 · 특기 그대로)
function acDeb1(s, r) {
  const a = AG[r.ag];
  tpGone(s, r); const w = tpToW(s, r); if (r.cu) Object.assign(w, { cu: r.cu, ta: r.ta, td: r.td }); /* v402: 신인 배우도 커리큘럼 대상 — 담당과 함께한 달이 이어진다 */ tpDebP(s, r, 'actor'); if (typeof schDebut === 'function') schDebut(s, r);
  s.tp.L = s.tp.L.filter(x => x !== r); delete w.st; delete w.ly;
  wcoAc(s, a.n, 1); acScUp(s, a.id);
  return npcMake(s, 'actor', true, { n: r.n, g: r.g, by: r.by, sk: Math.round(U.clamp(npcWdLv(w, npcWdKs('actor'), 'actor', s), 1, 100)), ag: a.n, pi: [r.id] });
}
// 가르친 연습생이 데뷔했다 — 그 회사 트레이너들의 스카우트가 한 번 더 자란다 (사용자 2026-12-23: 트레이닝 팀장은 스카우트로 겨루니 "대신 트레이너도 스카우트 스탯이 오르도록")
function acScUp(s, id) { const M = s.tp && s.tp.at && s.tp.at[id]; if (M) for (const k in M) for (const i of tpTrIds(M, k)) { const r = s.w.P[i]; if (r && r.sk && r.sk.scout) wGrow(s, r.sk.scout, 'scout', AC.sc, 1, { tal: wTalR(s, r), by: r.by }); } }
// 소속사 연기 트레이너가 소속 배우의 레슨에 주는 배수 (트레이너가 없으면 1)
function acMul(s, a) { const r = a && s.tp && s.tp.at && s.tp.at[a.id] ? tpTrAt(s, a.id, 'acting') : null; return r ? (1 + tpTeach(r, 'acting') / AC.act.q) * tpTrOvM(s, a, 'acting') : 1; }
// 소속 배우의 한 달 (policy.js pvMonth): 찍는 달 · 평소 레슨 · 쉬며 연기 공부. 쉬는 중 (ph 'rest')인 배우는 그대로
//   특기 기록이 없는 처음 세계의 배우는 업계 실력 (n.sk)과 한계 (n.ap)로 자란다 (v397)
function acMonth(s) {
  const L = npcList(s, 'actor'), F = pvFilm(s), A = {}, M = {}, G = AC.act, ks = npcWdKs('actor');
  for (const a of acAgs(s)) A[a.n] = a;
  for (const n of L) {
    if (n.ph === 'rest') continue;
    const r = n.pi && s.w.P[n.pi[0]]; if (!r || r.st === 2) continue;
    const a = A[n.ag], x = s.people[r.id], P = mktBP(s, r), m = a ? (r.cu ? cuActM(s, a, r) : M[a.id] = M[a.id] || acMul(s, a)) : 1, film = !!F[n.id]; P.by = r.by;
    const b = film ? G.film * (1 + (m - 1) * G.fm) : pvV(n, 'm') === 'st' ? CO_ST_GROW * PV.act.gr * m : a ? G.les * m : G.solo;
    if (r.sk && r.sk.acting) { wGrow(s, r.sk.acting, 'acting', b, 1, P); if (x) wRealSk(s, x, r); n.sk = Math.round(U.clamp(npcWdLv(r, ks, 'actor', s), 1, 100)); continue; }
    if (n.ap == null) n.ap = Math.max(n.sk || 35, rollPot(P, 'acting'));
    const v = [n.sk || 35, n.ap], d = v[0]; wGrow(s, v, 'acting', b, 1, P);
    if (U.chance(v[0] - d)) { n.sk = Math.min(100, Math.round(d) + 1); if (x && has(x, 'acting') && x.sk.acting.lv < n.sk) x.sk.acting.lv = n.sk; }
  }
}
// 해마다 (npc.js wSingY): 연차가 찬 소속 가수가 연기에 뜻을 두고 (r.act 그해), 그 뒤로 배운다. T 그 회사 트레이너 { 분야: 기록 }
function acIdolY(s, r, n, a, T) {
  const y = calY(s), Q = AC.st, tal = wTalR(s, r), p = { tal, by: r.by };
  if (!r.act) {
    const yr = (s.t - npcD0(s, n)) / 12, so = !!n.cp && Object.values(n.cp.off || {}).includes('so'), q = (e, v) => e[0] * acU(v, e[1], e[2]);
    if (yr < Q.y - 1 && !so || y - r.by > Q.a || y - r.by < 17) return;
    if (!U.chance(U.clamp((Q.p0 + q(Q.yr, yr) + q(Q.star, tal.star) + q(Q.tal, talFactor({ tal }, 'acting'))) * (Q.tr[r.tr] || 1) * (so ? Q.so : 1), 0.01, Q.max))) return;
    r.act = y; if (!r.sk.acting) r.sk.acting = [1, Math.max(1, rollPot(p, 'acting'))];
  }
  const G = AC.sg, t = T && T.acting, b = t ? G.tr * (1 + tpTeach(t, 'acting') / G.q) * tpTrOvM(s, a, 'acting') : G.no;
  for (let m = 0; m < 12; m++) wGrow(s, r.sk.acting, 'acting', b, 1, p);
}
// 활동이 끝난 가수가 배우로 가나 (npc.js wJobs — 연기를 배워 온 사람만)
function acGo(s, r, n, nm) {
  const Q = AC.go, v = r.act && r.sk.acting ? r.sk.acting[0] : 0, q = (e, x) => e[0] * acU(x, e[1], e[2]);
  return v >= Q.min && calY(s) - r.by <= Q.a && !nm.has(r.n) && U.chance(U.clamp(Q.b + q(Q.lv, v) + q(Q.pop, n.pop || 0), 0, Q.max));
}
// 플레이어가 소속사에서 연기를 배우는 곳 (그 회사 연기 트레이너의 일손에 센다): 배우 소속사와 계약한 배우 · 연기를 켜 둔 아이돌 · 솔로 가수. 없으면 null
function acMeAg(s) {
  const T = s.tracks || {}, t = T.actor; if (s.army) return null;
  if (t && t.st === 'active' && t.via === 'agency' && AG[t.ag]) return AG[t.ag];
  const k = musicAgOf(s), q = k && AG[k] && (T.idol.st === 'active' ? T.idol : T.solo);
  return q && AG[k].kind === 'music' && idolWayHas(q, 'act') && has(me(s), 'acting') ? AG[k] : null;
}

// ═══════ 플레이어가 연기 트레이너 · 배우 · 아이돌일 때 ═══════
// 제자는 그 회사에 실제로 있는 사람만 (지어내지 않는다): 배우 소속사는 연습생과 데뷔 AS.y년 안의 소속 배우, 음악 기획사는 연기를 배우는 소속 가수 (r.act)
//   연습생은 풀에 그대로 두고 진짜 사람으로 만든다 (r.ret — npc.js tpRetOk). 소속 배우 · 가수는 세계 기록을 그대로 두고 진짜 사람으로 (x.stu — 세계 사람으로서 자라고 일하는 것은 그대로: acW)
//   gr 플레이어의 레슨 (회사 레슨에 더한다): × (1 + 지도력 ÷ 50) × 레슨 칸 (둘까지) · sc 실적 (추천한 연습생이 데뷔 · 회사가 데뷔시킴 · 소속 배우가 오디션에 붙음) · rd 대본 리딩을 부탁받을 가능성 · 쉬는 달
//   v402: 음악 트레이너도 같은 틀로 — 보컬 · 댄스 · 랩은 그 회사 연습생, 악기는 그 회사 밴드의 멤버, 버츄얼 기획사는 소속 버츄얼 아이돌. 트레이닝 매니저가 있는 회사면 매니저가 맡긴 사람 (curri.js cuMine)
//   sm 음악 트레이너의 실적 (추천이 받아들여짐 · 제자가 데뷔함 · 이미 데뷔한 제자가 뽑힘) · pk 추천이 이어지는 달 (데뷔조 1순위 — npc.js tpDebut)
const AS = { y: 5, gr: 0.6, sc: [8, 5, 5], sm: [4, 5, 4], pk: 12, pop: [3, 6], rd: 0.12, rdc: 5, late: 6 };
const TR_INST = ['guitar', 'bass', 'drum', 'keyboard'];
function stK(t) { return t.k === 'piano' ? 'keyboard' : t.k || 'acting'; } // 업계 연습생 · 밴드는 피아노가 아니라 키보드를 배운다
function stJ(t) { return stK(t) === 'acting' ? 'acttrainer' : 'trainer'; }
function trInstOk(s, ag, k) { return !npcOn(s) || !wOn(s) || s.npc.L.some(n => n.f === 'band' && n.ag === ag.n && (n.pi || []).some(id => { const r = s.w.P[id]; return r && stPart(r, k); })); } // 그 회사에 그 악기를 치는 밴드 멤버가 있나
function stPart(r, k) { return r.pt === k || !!(r.sk && r.sk[k]); }
function acW(s, id) { const x = s.people[id]; return !x || !!x.stu && x.alive !== false && !x.co && !x.coT; }
// 그 사람이 지금 그 회사에서 어떤 사람인가 → { r 기록 (자라는 값의 주인), tr 연습생, n 업계 기록 (배우 · 가수) } 또는 null
function acStu(s, t, id) {
  const x = s.people[id]; return !x || x.alive === false || x.co || x.coT ? null : acStu0(s, t, id);
}
function acStu0(s, t, id) { // 아직 만나지 않은 사람도 (v402 매니저의 배정)
  const a = AG[t.ag]; if (!a || !tpOn(s)) return null;
  const k = stK(t), act = k === 'acting', q = s.tp.L.find(r => r.id === id && r.ag === t.ag && (act ? r.k === 'act' : r.k !== 'act' && r.sk[k])); if (q) return { r: q, tr: 1, k };
  if (a.kind === 'vtuber') { const v = s.w.P[id]; return v && v.va === a.id && v.st !== 2 && v.sk && v.sk[k] ? { r: v, vt: 1, k } : null; } // v402
  const r = s.w.P[id], n = r && r.st !== 2 && r.tm && npcOn(s) ? s.npc.L.find(z => z.id === r.tm) : null;
  if (!n || n.ag !== a.n || !r.sk || !r.sk[k]) return null;
  if (!act) return TR_INST.includes(k) && n.f === 'band' ? { r, n, k } : null; // v402: 악기는 소속 밴드의 멤버
  return a.kind === 'actor' ? n.f === 'actor' && s.t - npcD0(s, n) < AS.y * 12 ? { r, n, k } : null : r.act ? { r, n, k } : null;
}
function acStuN(o) { return o.vt ? `버츄얼 아이돌 「${o.r.vn}」` : o.tr ? o.r.k === 'act' ? '배우 연습생' : '연습생' : o.n.f === 'actor' ? '신인 배우' : `${NPC_F[o.n.f].n} 「${o.n.n}」`; }
// 맡길 만한 사람 하나 (연습생부터). 없으면 null
function acStuPick(s, t) {
  const a = AG[t.ag]; if (!a || !tpOn(s) || !wOn(s)) return null;
  const no = id => { const x = s.people[id]; return t.students.includes(id) || !!x && (x.alive === false || x.co || x.coT || !['업계', '지인', '동료', '제자'].includes(x.rel)); };
  const k = stK(t), act = k === 'acting', inst = TR_INST.includes(k);
  if (a.kind === 'vtuber') { const V = vrL(s, a).filter(r => r.st !== 2 && r.sk && !no(r.id)); if (!V.length) return null; const r = U.pick(V); if (!r.sk[k]) r.sk[k] = [1, Math.max(1, rollPot({ tal: wTalR(s, r), by: r.by }, k))]; return { r, vt: 1, k }; } // v402: 처음 배우는 특기 (댄스)는 1레벨부터
  const T = (act ? a.kind === 'actor' ? acTrs(s, a) : [] : inst ? [] : s.tp.L.filter(r => r.ag === a.id && r.sk && r.sk[k])).filter(r => !no(r.id) && tpRetOk(s, r));
  if (T.length) return { r: U.pick(T), tr: 1, k };
  if (!act && !inst) return null;
  const W = []; if (npcOn(s)) for (const n of s.npc.L) if (n.ag === a.n && (!act ? n.f === 'band' : a.kind === 'actor' ? n.f === 'actor' && n.ph !== 'rest' && s.t - npcD0(s, n) < AS.y * 12 : TP_DEB[n.f])) for (const id of n.pi || []) { const r = s.w.P[id]; if (r && r.st !== 2 && (!act ? stPart(r, k) : r.sk && r.sk.acting && (a.kind === 'actor' || r.act)) && !no(id)) W.push({ r, n, k }); }
  if (!W.length) return null; const o = U.pick(W), v = o.n.sk || 35;
  //   v402: 특기 기록이 없는 처음 세계의 밴드 멤버는 업계 실력 (n.sk)으로 시작한다
  if (!act && !(o.r.sk && o.r.sk[k])) { o.r.sk = o.r.sk || {}; o.r.sk[k] = [v, Math.max(v, rollPot(Object.assign(mktBP(s, o.r), { by: o.r.by }), k))]; }
  return o;
}
function acStuAdd(s, t) {
  const o = acStuPick(s, t); return o ? acStuTake(s, t, o) : null;
}
function acStuTake(s, t, o) {
  const r = o.r, a = AG[t.ag], k = o.k, jn = o.vt ? '버츄얼 아이돌' : o.tr ? k === 'acting' ? '배우 연습생' : '연습생' : NPC_F[o.n.f].n, OK = ['업계', '지인', '동료', '제자', '동기', '선배', '후배'], b = { rel: '제자', met: `${a.n} ${o.tr ? '연습생' : o.vt || k !== 'acting' ? '레슨' : o.n.f === 'actor' ? '신인' : '연기 레슨'} (내 제자)`, aff: 45 }; let x = s.people[r.id];
  if (o.tr) { if (!x) x = tpMakeP(s, r, Object.assign({ job: jn }, b)); r.ret = 1; tpReal(s, x, r); x.job = jn; }
  else { if (!x) { x = wPosMake(s, r, jn, b, null, false); x.ind = true; } else wRealSk(s, x, r); x.stu = 1; }
  if (OK.includes(x.rel)) x.rel = '제자'; if (!x.metJob) x.metJob = stJ(t); x.stu = 1; x.trSince = s.t; x.trPrev = lv(x, k); x.contactT = s.t; x.acT = o.tr ? 1 : 0;
  t.students.push(x.id); return x.id;
}
// v402: 매니저가 있는 회사면 매니저의 배정대로 (curri.js cuMine), 없으면 n명까지
function acStuFill(s, t, n) { cuJoin(s, t); const M = cuMine(s, t); if (M) acStuRoll(s, t, M); else while (t.students.length < n && acStuAdd(s, t)); return t.students; }
function acStuMore(s, t) { return cuMine(s, t) ? null : acStuAdd(s, t); }
function acStuRoll(s, t, M) {
  //   떠났거나 데뷔한 사람 (acStu 없음)과 막 데뷔해 아직 다시 짜지 않은 사람은 아래 acStuMonth가 본다
  const N = [], T = t.students, go = id => { const o = acStu(s, t, id); return !!o && !!o.r.cu && !M.includes(id); }; t.students = T.filter(id => !go(id));
  for (const id of T) if (!t.students.includes(id)) { const x = s.people[id]; if (x && x.rel === '제자') x.rel = '지인'; }
  for (const id of M) if (!T.includes(id)) { const o = acStu(s, t, id) || !s.people[id] && acStu0(s, t, id); if (o) N.push(acStuTake(s, t, o)); }
  return N;
}
function acStuSync(s, x, o) { if (o.tr) tpReal(s, x, o.r); else { wRealSk(s, x, o.r); if (o.n && o.n.f === 'actor') o.n.sk = Math.round(U.clamp(npcWdLv(o.r, npcWdKs('actor'), 'actor', s), 1, 100)); } }
function acStuUp(s, x, o, b) { const P = mktBP(s, o.r); P.by = o.r.by; wGrow(s, o.r.sk[o.k], o.k, b, 1, P); acStuSync(s, x, o); }
// 가르친 연습생이 데뷔했다 (rec: 플레이어가 추천). 돌려주는 값: 올해 실적
function acStuDeb(s, t, x, rec) {
  const act = stK(t) === 'acting', more = !act && t.dbT === s.t; x.acT = 0; t.debuts++; t.dbT = s.t; // v402: 한 그룹으로 함께 데뷔한 제자는 첫 사람만 온전히 (나머지는 실적 1 · 성과급은 한 번)
  const g = empRep(s, stJ(t), t, act ? AS.sc[rec ? 0 : 1] : more ? 1 : AS.sm[1]); if (!more) earn(s, t.sal, act ? '캐스팅 성과급' : '데뷔 성과급');
  if (has(me(s), 'scout')) practice(s, me(s), 'scout', 3);
  if (t.debuts === 1) milestone(s, act ? `${age(s)}세에 가르친 ${josa(x.name, '이가')} 배우로 데뷔했다.` : `${age(s)}세에 가르친 연습생 ${josa(x.name, '이가')} 처음으로 데뷔했다.`);
  return g;
}
// 연습생이던 제자가 그 회사에서 데뷔했으면 그 업계 기록 (v402)
function acStuOut(s, t, x) { const r = s.w.P[x.id], n = r && r.st !== 2 && r.tm && npcOn(s) ? s.npc.L.find(z => z.id === r.tm) : null; return n && AG[t.ag] && n.ag === AG[t.ag].n ? n : null; }
// 음악 · 버츄얼 제자 가운데 데뷔한 사람: 올해 실적 · 성과급을 받고 명단에서 뺀다 (달마다 · 반기 평가를 열 때 — 평가가 먼저 명단에서 빼지 않게)
function acStuSee(s, t) {
  if (stK(t) === 'acting') return;
  for (const id of t.students.slice()) {
    const x = s.people[id], n1 = x && x.acT && x.alive !== false && !acStu(s, t, id) ? acStuOut(s, t, x) : null; if (!n1) continue;
    const g = acStuDeb(s, t, x); bond(s, x, 8); addLog(s, `가르친 ${josa(x.name, '이가')} ${(n1.pi || []).length > 1 ? `「${n1.n}」의 멤버로` : '솔로 가수로'} 데뷔했다. (올해 실적 ${rvG(g)})`, 'good');
    t.students = t.students.filter(y => y !== id); if (x.rel === '제자') x.rel = '지인';
  }
}
// 달마다 (video.js CAREERS.acttrainer · musicstaff.js CAREERS.trainer): 떠난 사람은 명단에서 빼고, 레슨을 준다
function acStuMonth(s, t, n) {
  const p = me(s), F = pvFilm(s), k = stK(t), act = k === 'acting', M = cuMine(s, t); let f1 = null;
  acStuSee(s, t);
  for (const id of t.students.slice()) {
    const x = s.people[id], o = acStu(s, t, id);
    if (!o) { t.students = t.students.filter(y => y !== id); if (x && x.rel === '제자') x.rel = '지인'; if (x && x.stu && x.acT) addLog(s, `가르치던 ${josa(x.name, '이가')} 데뷔하지 못하고 ${josa(t.agN, '을를')} 떠났다.`, 'career'); continue; }
    if (act && x.acT && !o.tr) { const g = acStuDeb(s, t, x); bond(s, x, 6); addLog(s, `가르친 ${josa(x.name, '이가')} ${t.agN}의 신인 배우로 데뷔했다. (올해 실적 ${rvG(g)})`, 'good'); }
    //   v402: 매니저가 플레이어에게 맡긴 사람은 회사 레슨이 곧 플레이어의 레슨이다 (npc.js tpAgGrow · acMonth가 플레이어의 지도력 · 상성으로)
    acStuUp(s, x, o, n && !(o.r.ta && o.r.ta[k] === 'me') ? AS.gr * (1 + teachLv(p, k) / 50) * Math.min(2, n) : 0);
    if (n) { bond(s, x, 1); x.contactT = s.t; }
    if (!f1 && o.n && o.n.f === 'actor' && F[o.n.id]) f1 = [id, F[o.n.id].n];
  }
  //   v402: 매니저의 배정이 바뀌었으면 명단을 맞추고 알린다 (석 달에 한 번까지)
  if (M) { t.asN = (t.asN || []).concat(acStuRoll(s, t, M)).filter(id => t.students.includes(id)); if (t.asN.length && !(t.asT > s.t) && !hasQ(s, 'tr_asg')) { t.asT = s.t + 3; queueEv(s, 'tr_asg', 0, { j: stJ(t), N: t.asN }); t.asN = []; } }
  else if (t.students.length < 3) acStuAdd(s, t);
  if (!act) return;
  if (f1 && !t.fst) { t.fst = 1; queueEv(s, 'atr_first', 0, { id: f1[0], w: f1[1] }); }
  else if (n && !(t.rd > s.t) && !hasQ(s, 'atr_read') && U.chance(AS.rd)) { const e = acRead(s, t, F); if (e) { t.rd = s.t + AS.rdc; queueEv(s, 'atr_read', 0, e); } }
}
// 회사가 연습생을 내보낸다 (음악 트레이너의 반기 평가): 기획사를 나와 지망생으로 돌아간다 (나이가 찼으면 다음 달에 꿈을 접는다 — npc.js tpMonth)
function acStuCut(s, t, x, o) { const r = o.r; delete r.ag; delete r.am; delete r.pk; cuDel(r); TP_LN = null; x.acT = 0; x.job = '전 연습생'; if (x.rel === '제자') x.rel = '지인'; t.students = t.students.filter(y => y !== x.id); }
// 촬영을 앞둔 사람 (제자 가운데): 배우는 지금 찍는 작품이 있는 사람, 가수는 연기를 배우는 사람
function acRead(s, t, F) { const L = t.students.map(id => [id, acStu(s, t, id)]).filter(([, o]) => o && o.n && (o.n.f !== 'actor' || F[o.n.id])); if (!L.length) return null; const [id, o] = U.pick(L); return { id, w: o.n.f === 'actor' ? F[o.n.id].n : '', g: o.n.f === 'actor' ? '' : o.n.n }; }
// 소속사 연기 트레이너가 플레이어의 레슨에 주는 배수. 그 크기 회사의 보통 트레이너면 1, 트레이너가 없으면 지금 값 그대로
function acMeMul(s, a) { const ct = s.tracks.actor; if (ct && ct.cu && ct.ta && ct.ta.acting && cuMeT(s, a) === ct) return cuMeF(s, ct, 'acting'); /* v402: 신인 배우 — 담당 트레이너와 상성 */ const r = a && s.tp && s.tp.at && s.tp.at[a.id] ? tpTrAt(s, a.id, 'acting') : null; return r ? (1 + tpTeach(r, 'acting') / AC.act.q) / (1 + coStaffLE(a.tier, 'trainer') / AC.act.q) * tpTrOvM(s, a, 'acting') : 1; }
// 연기를 켜 둔 아이돌 · 솔로: 소속사에 연기 트레이너가 있으면 더 빨리 는다
function acIdMul(s) { const k = musicAgOf(s); return k ? Math.max(1, acMul(s, AG[k])) : 1; }
// 소속사와 계약한 배우의 달 (video.js CAREERS.actor): 처음 만난 트레이너 · 바뀐 트레이너의 첫 레슨, 과중으로 레슨이 밀리는 달
function acActorMonth(s, t, n) {
  const a = AG[t.ag]; if (!a || t.via !== 'agency' || !n || t.proj || !(s.tp && s.tp.at && s.tp.at[a.id])) return;
  if (t.cu && cuMeT(s, a) === t) cuMeMonth(s, t); // v402
  const r = t.ta && s.w.P[t.ta.acting] || tpTrAt(s, a.id, 'acting'); if (!r) return;
  if (t.atr !== r.id) { const first = t.atr == null || t.atrA !== a.id; t.atr = r.id; t.atrA = a.id; if ((first || !(t.atrT > s.t)) && !hasQ(s, 'actor_lesson')) { t.atrT = s.t + 12; queueEv(s, 'actor_lesson', 0, { id: r.id, ag: a.id }); } return; }
  if ((t.cu && t.ta && t.ta.acting ? cuWOv(s, a, t.ta.acting, 'acting') : tpTrOvM(s, a, 'acting')) < 1 && !(t.lateT > s.t) && !hasQ(s, 'actor_late')) { t.lateT = s.t + AS.late; queueEv(s, 'actor_late', 0, { id: r.id, ag: a.id }); }
}
// 트레이닝 팀장은 스카우트로 겨룬다 (lead.js ldMyTop) — 트레이너인 플레이어도 가르치는 달마다 세계 트레이너 (npc.js wScout)와 같은 빠르기로 는다 (레슨 두 칸이 온전한 한 달). 하던 저장처럼 아직 없으면 이때 배운다
function trScout(s, n) { if (!n) return; const p = me(s); if (!has(p, 'scout')) learnMe(s, 'scout', null, true); practice(s, p, 'scout', CO_ST_GROW * WS_SC * Math.min(2, n) / 2); }
// 트레이너를 진짜 사람으로 (그 회사 트레이닝 팀 동료 — worldco.js wcoTeamRec)
function acTrP(s, d) { const c = coTeamRec(s, d.ag + '#tr'); return c && s.people[d.id] && [c.lead].concat(c.staff).includes(d.id) ? s.people[d.id] : null; }
const AC_SAY = {
  perfect: '숨 쉬는 자리부터 다시 잡죠. 어중간하게 넘어가면 카메라 앞에서 다 들통납니다.', ambition: '조연으로 끝낼 생각 아니죠? 오늘부터 주연 오디션 붙을 톤으로 끌어올립시다.',
  kind: '긴장 풀고 편하게 읽어 봐요. 잘하는 부분을 먼저 찾고 거기서부터 같이 키워 가요.', calm: '일단 물 한 모금 마시고 천천히 읽어요. 급하게 잡은 연기는 금방 굳어 버리거든요.',
  blunt: '첫 장면부터 읽어 보세요. 고칠 데만 짧게 짚겠습니다.', cool: '대사는 괜찮은데 힘부터 빼죠. 과하게 꾸미는 연기는 요즘 안 먹혀요.',
  leader: '지금부터 제 호흡에 맞춰 따라오세요. 석 달 안에 오디션장 분위기를 바꿀 수준까지 만들 겁니다.', prank: '어이구, 어깨에 돌덩이 얹고 왔네? 일단 소리 크게 한 번 질러 보고 웃으면서 시작하자고요!',
  chatty: '어머, 대본 벌써 다 봤어요? 이 작품 대사가 참 찰진데… 아, 얘기 길어지기 전에 첫 줄부터 들어 볼게요!', quirky: '방금 걸어 들어온 발소리 좋았어요. 오늘은 대사를 읽지 말고, 그 인물이 어제 먹은 저녁을 떠올리며 말해 볼까요?',
  sensitive: '잠깐, 방금 말끝 떨린 거 느꼈죠? 발성이 조금만 흐트러져도 감정선이 다 깨지니까 한 줄씩 꼼꼼히 봅시다.', clumsy: '자, 12쪽부터… 어라, 이게 대본이 아니라 식단표네? 죄송해요, 진짜 대본 찾았으니까 지금부터 진지하게 가죠!',
};
E({
  id: 'atr_join', cat: '연기 트레이너', title: '첫 출근', tag: 'career',
  init(s, d) { const t = s.tracks.acttrainer, c = t.st === 'active' ? coTeamRec(s, t.ag + '#tr') : null, b = !t.lead && c && c.lead ? s.people[c.lead] : null; d.b = b ? b.id : null; if (!b) { const h = ldBoss(s, 'acttrainer'); d.h = h ? h.id : null; } d.f = t.students && t.students[0]; d.mu = (AG[t.ag] || {}).kind === 'music' ? 1 : 0; d.skip = !d.b && !d.h; d.M = c ? [c.lead].concat(c.staff).filter(Boolean) : []; },
  text(s, d) {
    const t = s.tracks.acttrainer, x = s.people[d.b || d.h], f = s.people[d.f], fw = f ? ` ${f.name}부터 ${d.b ? '함께 봐 주세요.' : '챙겨 주시면 됩니다.'}` : ' 천천히 둘러보세요.';
    if (!x) return `${t.agN}에 첫 출근을 했다.`;
    return d.b ? `${t.agN} 트레이닝 팀장 ${josa(x.name, '이가')} ${d.mu ? '연기 연습실로 안내했다.' : '연습실 앞에서 악수를 청했다.'} "${d.mu ? '연기를 배우려는 가수들이 늘어서요.' : '합류 환영해요.'}${fw}"`
      : `${t.agN} 대표 ${josa(x.name, '이가')} 연습실 문을 열어 주었다. "오늘부터 우리 연기 팀을 맡아 주세요.${fw}"`;
  },
  ch: (s, d) => [
    { t: '잘 부탁드린다고 인사한다', f: s => { for (const id of new Set(d.M.concat(d.b || []))) if (s.people[id]) bond(s, s.people[id], 4); return '팀원들과 인사를 나눴다.'; } },
    { t: '바로 연습실부터 둘러본다', f: s => { for (const id of d.M) if (s.people[id]) bond(s, s.people[id], 1); teach(s, me(s), 1.5); return '연습실을 둘러보고 첫 수업을 준비했다.'; } },
  ],
});
E({
  id: 'atr_first', cat: '연기 트레이너', title: '제자의 첫 작품', tag: 'career',
  cond: (s, d) => trackOn(s, 'acttrainer') && !!s.people[d.id],
  text: (s, d) => `연습실로 달려온 ${josa(s.people[d.id].name, '이가')} 대본을 들어 보였다. "선생님, 저 「${d.w}」 붙었어요! 지난번에 짚어 주신 장면이 오디션에서 그대로 통했어요."`,
  ch(s, d) {
    const x = s.people[d.id], t = s.tracks.acttrainer, up = b => { const o = acStu(s, t, d.id); if (o) acStuUp(s, x, o, b); };
    return [
      { t: '진심으로 축하해 준다', f: s => { bond(s, x, 10); const g = empRep(s, 'acttrainer', t, 1); return `${josa(x.name, '과와')} 함께 기뻐했다. (올해 실적 ${rvG(g)})`; } },
      { t: '촬영 전까지 더 다듬자고 한다', f: s => { up(4); return `촬영 전까지 ${x.name}의 장면을 다듬었다.` + fx(s, { stress: 2 }); } },
      { t: '스스로 해낸 거라며 격려한다', f: s => { bond(s, x, 6); return `${josa(x.name, '이가')} 한결 가벼운 얼굴로 돌아갔다.` + fx(s, { stress: -3 }); } },
    ];
  },
});
E({
  id: 'atr_read', cat: '연기 트레이너', title: '대본 리딩 부탁', tag: 'career',
  cond: (s, d) => trackOn(s, 'acttrainer') && !!s.people[d.id] && !!acStu(s, s.tracks.acttrainer, d.id),
  text: (s, d) => d.w ? `${josa(s.people[d.id].name, '이가')} 밑줄을 빼곡히 그은 대본을 들고 찾아왔다. "선생님, 「${d.w}」 촬영에서 감정선이 자꾸 막혀서요. 며칠만 따로 리딩 봐 주실 수 있을까요?"` : `「${d.g}」의 ${josa(s.people[d.id].name, '이가')} 무대 일정이 끝나자마자 대본을 품에 안고 연습실에 들렀다. "선생님, 활동 틈틈이 대본을 보려니 대사 톤이 자꾸 흔들려요. 몇 번만 맞춰 주실래요?"`,
  ch(s, d) {
    const x = s.people[d.id], t = s.tracks.acttrainer, up = b => { const o = acStu(s, t, d.id); if (o) acStuUp(s, x, o, b); };
    return [
      { t: '감정선 위주로 봐 준다', f: s => { up(3); bond(s, x, 7); return `${josa(x.name, '과와')} 감정선을 하나씩 짚어 나갔다.` + fx(s, { stress: 3 }); } },
      { t: '발성과 대사 호흡부터 잡는다', f: s => { up(3); bond(s, x, 2); const g = empRep(s, 'acttrainer', t, 1); return `${x.name}의 발성과 호흡을 잡아 주었다. (올해 실적 ${rvG(g)})` + fx(s, { stress: 3 }); } },
      { t: '일정이 빠듯해 다음으로 미룬다', f: () => `${josa(x.name, '은는')} 아쉬운 얼굴로 돌아갔다.` },
    ];
  },
});
E({
  id: 'actor_lesson', cat: '레슨', title: '소속사 연기 레슨', tag: 'career',
  cond: (s, d) => trackOn(s, 'actor') && s.tracks.actor.ag === d.ag,
  init(s, d) { d.skip = !acTrP(s, d); },
  text: (s, d) => { const x = s.people[d.id]; return `${AG[d.ag].n} 연기 트레이너 ${josa(x.name, '이가')} 대본을 건네며 앞에 앉았다. "${AC_SAY[x.trait] || AC_SAY.kind}"`; },
  ch(s, d) {
    const x = s.people[d.id], hi = k => { meetAt(s, x, AG[d.ag].n, 'actor', AG[d.ag].n); bond(s, x, k); };
    return [
      { t: '집중해서 첫 장면을 읽는다', f: s => { hi(3); practice(s, me(s), 'acting', 2); return `${josa(x.name, '과와')} 첫 레슨을 마쳤다.`; } },
      { t: '평소 고민하던 연기를 먼저 묻는다', f: s => { hi(8); return `${josa(x.name, '과와')} 연기 얘기를 오래 나눴다.`; } },
    ];
  },
});
E({
  id: 'actor_late', cat: '레슨', title: '밀린 레슨', tag: 'career',
  cond: (s, d) => trackOn(s, 'actor') && s.tracks.actor.ag === d.ag,
  init(s, d) { d.skip = !acTrP(s, d); const L = npcList(s, 'actor').filter(n => n.ag === AG[d.ag].n && n.ph !== 'rest'); d.o = L.length ? U.pick(L).n : ''; },
  text: (s, d) => `${josa(s.people[d.id].name, '이가')} 일정표를 넘기며 미안한 얼굴로 시계를 봤다. "요즘 ${d.o ? `${josa(d.o, '을를')} 비롯해 ` : ''}맡은 사람이 한꺼번에 몰려서요. 오늘은 핵심만 짧게 짚고 넘어가야겠어요."`,
  ch: (s, d) => [
    { t: '짧게라도 핵심을 짚어 달라고 한다', f: s => { bond(s, s.people[d.id], 2); practice(s, me(s), 'acting', 1.2); return '짧지만 알찬 레슨이었다.' + fx(s, { stress: 2 }); } },
    { t: '혼자 대본을 더 파겠다고 한다', f: s => { practice(s, me(s), 'acting', 0.8); return '혼자 남아 대본을 끝까지 읽었다.' + fx(s, { stress: 1 }); } },
    { t: '다음 레슨으로 미룬다', f: () => '레슨을 다음으로 미뤘다.' },
  ],
});
// 백과사전 (ui.js dxBox — 배우 · 연기 트레이너)
const AC_SD = [
  ['연기 트레이너', '배우 소속사마다 연기 트레이너가 있다. 한 사람이 20명까지 가르치고, 그보다 많으면 배우는 속도가 느려진다. 모자라면 한 달에 한 명씩 더 뽑는다. 음악 기획사에는 연기를 배우는 소속 가수가 있을 때만 있다'],
  ['배우 연습생', '배우 지망생이 15살부터 배우 소속사 오디션을 보고 연습생이 된다. 소형 2명 · 중형 4명 · 대형 6명까지 둔다. 18살부터, 여섯 달 넘게 배우고 연기가 30레벨을 넘으면 그 소속사의 신인 배우로 데뷔할 수 있다. 중간에 그만두기도 하고, 25살까지 데뷔하지 못하면 나온다. 소속 없이 데뷔하는 배우도 있다'],
  ['소속 배우의 성장', '작품을 찍는 달과 소속사 레슨으로 조금씩 늘고, 쉬며 연기를 공부하는 달에 크게 는다. 트레이너가 잘 가르칠수록 빠르다. 소속이 없으면 작품과 혼자 하는 연습으로만 는다'],
  ['가수의 연기 공부', '데뷔 5년 차가 넘은 가수 가운데 연기에 뜻을 둔 사람은 연기를 배운다. 연차가 찰수록, 스타성과 연기 재능이 높을수록 많다. 활동이 끝나면 배우가 되기도 하고, 그동안 익힌 연기와 이름값을 그대로 가져간다'],
  ['플레이어의 레슨', '배우는 소속사 연기 트레이너가 잘 가르칠수록 레슨 효과가 크고, 트레이너가 맡은 사람이 너무 많으면 줄어든다. 아이돌과 솔로 가수는 소속사에 연기 트레이너가 있으면 연기가 더 빨리 는다'],
  ['플레이어의 제자', '연기 트레이너는 그 회사의 연습생과 데뷔 5년 안의 소속 배우를 맡는다. 음악 기획사에서는 연기를 배우는 가수를 맡는다. 추천한 연습생이 붙으면 그 소속사의 신인 배우로 데뷔한다'],
];
