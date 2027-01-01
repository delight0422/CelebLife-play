// ═══════ v461 군대 ① 세계의 남자 모두 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): 세계의 다른 남자도 군대에 "모두" · 데뷔하거나 취직한 아들도 간다 — 그동안 쉰다 / (2026-12-27): 활동 중인 남자는 "미루다가 25~27살에"
//   한국 남자는 스무 살 1월부터 스물일곱 살 12월 사이에 18개월 (플레이어의 규칙과 같다 — events.js army_q · startArmy). 외국인은 가지 않는다
//   언제: 사람마다 번호 난수로 정해져 있다 (milAt — 달마다 p의 확률로 가는 것과 같은 분포. 저장하지 않는다). 대부분 스물~스물둘
//   미루는 사람: 업계 활동 중이거나 회사 소속 연습생 (milActs). 1월마다 k[나이 − 20]%로 그해에 간다. 활동이나 연습생을 접으면 그다음 1월에 간다
//   적어 두는 것은 미룬 사람뿐: s.w.ml { 번호: 1 미룸 · [가는 달, 전역하는 달] · 0 다녀왔다 (처음 세계 · 하던 저장에서 이미 일하던 사람) }. 달은 서력 달 (연도 × 12 + 월)이라 자녀로 이어 가도 그대로다
//   복무하는 동안: 새로 뽑히지 않고 (rel.js wPick), 새 일을 받지 않고, 하던 자리는 그대로 두고 쉰다 (휴직). 팀장 · 보직은 내놓는다. 월급은 나가지 않는다
//   그룹 · 밴드는 팀마다 따로 가거나 함께 간다 (v462 — 맨 아래 '그룹 · 밴드'). 버츄얼 기수는 한 사람씩 (저마다 자기 채널이라 혼자 하는 활동과 같게)
const MIL = { a: [20, 27], p: 0.045, n: 18, j: '군 복무 중', k: [2, 3, 4, 6, 10, 18, 40, 100] };
if (typeof SP_PAY !== 'undefined') SP_PAY[MIL.j] = 100;
let MIL_C = null; // { w 세계, M 번호 → 스무 살 1월부터 몇 달 뒤 } — 저장하지 않는다
function milNow(s) { return calY(s) * 12 + calM(s); }
function milAt(s, id, by) {
  if (!MIL_C || MIL_C.w !== s.w || MIL_C.M.size > 3e4) MIL_C = { w: s.w, M: new Map() };
  let v = MIL_C.M.get(id);
  if (v == null) { const u = seedRnd(idSeed(`${s.w.id}:mil:${id}`))(); v = Math.min((MIL.a[1] - MIL.a[0] + 1) * 12 - 1, Math.floor(Math.log(1 - u) / Math.log(1 - MIL.p))); MIL_C.M.set(id, v); }
  return (by + MIL.a[0]) * 12 + v;
}
// 그 사람의 기록 (부르는 쪽이 갖고 있으면 r) · 외국인인가
function milZ(s, id, r) { return r || s.w.P[id] || (s.people && s.people[id]) || (tpOn(s) ? s.tp.L.find(q => q.id === id) : null) || null; }
function milFor(z) { return !!z.m && z.m !== 'kr' || !!z.mkt && z.mkt !== 'kr'; }
// 복무 기간 [가는 달, 전역하는 달] (미뤄 둔 사람 · 다녀온 사람 · 갈 나이가 아닌 사람은 null)
function milSp(s, id, r) {
  if (!wOn(s) || !s.w.ml || id === s.me) return null;
  const z = milZ(s, id, r); if (!z || z.g !== '남' || z.st === 2 || z.alive === false) return null;
  const a = calY(s) - z.by; if (a < MIL.a[0] || a > MIL.a[1] + 2 || milFor(z)) return null;
  const v = s.w.ml[id]; if (v != null) return Array.isArray(v) ? v : null;
  const t = milAt(s, id, z.by); return [t, t + MIL.n];
}
function milOn(s, id, r) { const p = milSp(s, id, r), m = p && milNow(s); return !!p && m >= p[0] && m < p[1]; }
function milSt(s, x) { // 0 아직 · 1 복무 중 · 2 마쳤다 (한국 남자)
  const a = calY(s) - x.by; if (a < MIL.a[0]) return 0; if (a > MIL.a[1] + 2 || !wOn(s) || !s.w.ml) return a > MIL.a[1] ? 2 : 0;
  const v = s.w.ml[x.id]; if (v === 0) return 2; if (v === 1) return 0;
  const p = v || [milAt(s, x.id, x.by)], e = v ? v[1] : p[0] + MIL.n, m = milNow(s); return m < p[0] ? 0 : m < e ? 1 : 2;
}
function milLeft(s, x) { const p = milOn(s, x.id, x) ? milSp(s, x.id, x) : null; return p ? p[1] - milNow(s) : 0; }
function milTxt(s, id, r) { const p = milOn(s, id, r) ? milSp(s, id, r) : null; return p ? `${MIL.j} (전역까지 ${p[1] - milNow(s)}달)` : ''; }
function milFam(x) { return x.g === '남' && (x.rel === '자녀' || x.rel === '형제자매'); }
// 복무한 해 (나이로 접는 때 · 대학 학년을 그만큼 늦춘다)
function milYrs(s, id, r) { const p = milSp(s, id, r); return p && milNow(s) >= p[0] ? Math.min(MIL.n, milNow(s) - p[0]) / 12 : 0; }
// y년 3월까지 복무로 지나간 3월의 수
function milMar(s, id, r, y) { const p = milSp(s, id, r); let n = 0; if (p) for (let q = Math.floor(p[0] / 12); q <= y; q++) if (q * 12 + 2 >= p[0] && q * 12 + 2 < p[1]) n++; return n; }

// 미루는 사람: 번호 → 's' 혼자 하는 활동 · 연습생 · 기수, 또는 그 사람의 팀 (milTeams)
function milActs(s, Z, TS) { // Z: 풀에만 있는 사람의 기록도 모은다 (번호로 풀을 뒤지지 않게)
  const A = new Map(), w = s.w, put = (id, k) => { if (id && id !== s.me && !(A.has(id) && A.get(id) !== 's')) A.set(id, k); };
  for (const T of TS || milTeams(s)) for (const id of T.ids) put(id, T);
  if (npcOn(s)) for (const n of s.npc.L) if (!NPC_F[n.f].team) for (const id of n.pi || []) put(id, 's');
  const AI = auSet(s); if (tpOn(s)) for (const r of s.tp.L) if (r.ag || AI.has(r.id)) { put(r.id, 's'); if (Z) Z.set(r.id, r); }
  for (const id of w.yc || []) put(id, 's');
  if (w.vr) for (const a of vtAgencies()) for (const r of vrL(s, a)) put(r.id, 's');
  for (const id in s.people) {
    const x = s.people[id]; if (x.alive === false) continue;
    if (x.rel === '멤버' || myMate(s, id) || x.co && x.co.role !== 'staff' && x.co.role !== 'cand' || x.rel === '동기' && x.trainee || x.yt && !x.yt.gone || x.vi && !x.vi.gone) put(id, 's');
  }
  return A;
}
// 지금 일자리가 있는 사람인가 (처음 세계 · 하던 저장에서 다녀온 것으로 칠 사람)
function milBusy(s, id, A) { const r = s.w.P[id], x = s.people[id]; return A.has(id) || !!r && !!(r.ps || r.sj || r.sct || r.tk || r.ij != null) || !!x && !!(x.co && x.co.role !== 'cand' || x.coT); }
// 처음 세계 · 하던 저장 (한 번): 가족의 예전 칸 (v441 x.mil)을 옮기고, 지금 일하는 사람 가운데 복무 중일 달인 사람은 다녀온 것으로 (첫 달에 한꺼번에 사라지지 않게)
function milInit(s) {
  const w = s.w, M = w.ml = {}, y = calY(s), A = milActs(s), old = z => y - z.by > MIL.a[1] + 2;
  for (const id in s.people) { const x = s.people[id]; if (x.mil == null) continue; if (x.mil && x.job === MIL.j) x.mj = x.mil[2] || ''; if (!old(x)) M[id] = x.mil ? x.mil.slice(0, 2) : 0; delete x.mil; }
  const one = (id, r) => { if (M[id] == null && milOn(s, id, r) && milBusy(s, id, A)) M[id] = 0; };
  for (const id in w.P) one(id, w.P[id]); for (const id in s.people) one(id); if (tpOn(s)) for (const r of s.tp.L) if (r.ag) one(r.id, r);
}
// 새로 만든 사람 (npc.js wNew): 만들 때 이미 일하는 사람이라 복무 중일 달이면 다녀온 것으로
function milNew(s, r) { if (s.w.ml && milOn(s, r.id, r)) s.w.ml[r.id] = 0; }

// 달마다 맨 앞 (game.js tick): 미룬다 → 1월이면 올해 갈 사람 → 이달 가고 돌아오는 사람
function milTick(s) {
  if (!wOn(s)) return; if (!s.w.ml) milInit(s);
  const w = s.w, M = w.ml, m = milNow(s), y = calY(s), Z = new Map(), TS = milTeams(s), A = milActs(s, Z, TS), lo = y - MIL.a[1] - 2, hi = y - MIL.a[0];
  for (const id of A.keys()) { if (M[id] != null) continue; const z = w.P[id] || s.people[id] || Z.get(id); if (z && z.g === '남' && !milFor(z) && z.by <= hi && y - z.by < MIL.a[1] /* 스물일곱에 시작한 사람은 그해에 간다 */ && milAt(s, id, z.by) >= m) M[id] = 1; }
  if (calM(s) === 0) for (const id in M) {
    const z = milZ(s, id, Z.get(id)), a = z ? y - z.by : 99, k = A.get(id); if (a > MIL.a[1] + 2) { delete M[id]; continue; } if (!k && Array.isArray(M[id]) && M[id][0] > m + 11) M[id] = 1; /* 함께 가기로 한 팀을 떠났다 */ if (M[id] !== 1) continue;
    if (k && k.ids && k.ids.length > 1) continue; /* 팀은 아래 milTeamY */ if (a > MIL.a[1]) { M[id] = 0; continue; }
    const R = seedRnd(idSeed(`${w.id}:ml:${id}:${y}`)); if (!k) M[id] = [m, m + MIL.n]; else if (R() * 100 < MIL.k[a - MIL.a[0]]) { const t = m + Math.floor(R() * 12); M[id] = [t, t + MIL.n]; }
  }
  if (calM(s) === 0) for (const T of TS) if (T.ids.length > 1) milTeamY(s, T, m, y, Z);
  const AI = auSet(s), one = (id, z) => { if (z.g !== '남' || z.by < lo || z.by > hi || z.st === 2 || z.alive === false) return; const p = milSp(s, id, z); if (!p) return; if (p[0] === m) milGo(s, id, A.get(id)); else if (p[1] === m) milBack(s, id, A.get(id)); };
  for (const id of AI) { const p = id !== 'me' && milSp(s, id, milZ(s, id, Z.get(id))); if (p && p[0] === m) M[id] = [m + 6, m + 6 + MIL.n]; } // 오디션 프로그램에 나가는 중이면 끝난 뒤에 (v466: 연습생 풀에만 있는 사람도)
  for (const id in w.P) { const r = w.P[id]; if (r.ls && r.st !== 2 && !milOn(s, id, r)) milSubEnd(s, r); /* 돌아왔으면 (여러 달을 건너뛰었어도) 대신 맡은 사람의 계약은 끝 */ if (r.by >= lo && r.by <= hi && (s.people[id] || r.ps || r.tk || r.sct || r.sj || r.tm || r.yc)) one(id, r); }
  for (const id in s.people) if (!w.P[id]) one(id, s.people[id]);
  if (npcOn(s)) for (const n of s.npc.L) milAct(s, n);
  for (const T of TS) milTeamM(s, T, m, s.army ? s.army.left - 1 : 0);
  if (coOn(s)) for (const g of coT(s).groups || []) if (g.proj) { const on = g.members.filter(id => milOn(s, id)); if (on.length) { g.ml = {}; for (const id of on) g.ml[id] = milSp(s, id)[1]; } else delete g.ml; } // 프로젝트 그룹은 쉬지 않고 남은 멤버로 (둘보다 적으면 끝난다 — company.js coGroupMonth)
  milPpl(s);
}
// 혼자 하는 업계 활동: 복무하는 동안 쉰다 (n.ml 전역하는 달 — 쉬는 중 ph 'rest'라 작품 · 앨범 · 광고 · 무대에 들지 않는다). 소속사 계약은 전역한 뒤에 정한다
function milAct(s, n) {
  if (NPC_F[n.f].team || !n.pi || !n.pi[0]) return; const p = milOn(s, n.pi[0]) ? milSp(s, n.pi[0]) : null;
  if (p && n.ml !== p[1]) { n.ml = p[1]; if (n.ph !== 'rest') { n.ph0 = n.ph; npcPhase(s, n, 'rest'); } const e = s.t + p[1] - milNow(s) + 1; if (n.ce != null && n.ce < e) n.ce = e; }
  else if (!p && n.ml) { delete n.ml; n.mr = s.t; if (n.ph === 'rest') npcPhase(s, n, npcBackPh(s, n)); }
}
// 해마다 활동 시기를 정할 때 (market.js mktPhases · mktPh2Run): 복무한 해와 전역한 뒤 열두 달이 안 된 해는 건너뛴다 (반쪽 성적으로 내리막이 되지 않게). n.mr 전역한 달
function milHold(s, n) { if (n.ml || n.mr != null && s.t - n.mr < 12) return true; delete n.mr; return false; }
// npc.js npcMonth 맨 앞: 복무 중이면 그달은 팬 · 인기만 식는다
function milNpc(s, n) {
  if (!n.ml) return false; if ('cb' in n) delete n.cb; const mus = npcMus(n);
  if (mus) { n.am = Math.max(0, s.t - npcD0(s, n)); npcSetFans(n, npcFans(n) * MILF); waHold(s, n, 1); } else if (npcPhF(s, n)) mktPopMonth(s, n);
  return true;
}

// ── 이달 간다 · 돌아온다 ──
function milGo(s, id, T) { // T: 그 사람의 팀 (milTeams)
  const r = s.w.P[id], x = s.people[id];
  if (r && (r.ps || r.tk)) milDown(s, r); if (r && r.sct) milSch(s, r); if (x && x.co && x.co.hdv && typeof dvHdOff === 'function') dvHdOff(s, coT(s), x);
  milNews(s, id, '입대했다', T);
}
function milBack(s, id, T) { const r = s.w.P[id]; if (r && r.ls) milSubEnd(s, r); milNews(s, id, '전역했다', T); }
// 세계 회사의 팀장 자리는 내놓고, 돌아오면 팀원이다 (플레이어와 같게 — lead.js ldArmy)
function milDown(s, r) {
  const k = r.tk ? 'ag:' + r.ag : r.ps[4], c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k), id = r.id; if (!c || !sl || wcoMine(s, k)) return;
  for (const b of new Set(ldSeats(k, sl).map(ldB))) { if (b === 'hd') continue; const g = ldSlots(k, b).find(z => ldTop(s, k, z) === id); if (!g) continue; ldLeft(s, k, g, id, 'mil'); ldStep(s, k, b, g, id); if (b === 'al') warFix(s, k); ldFix(s, k, b); }
  if (c.xel === id) { ldLeft(s, k, 'xe', id, 'mil'); c.xel = null; edLead(s, k); }
}
// 학교: 기간제는 계약이 끝나고, 정교사는 휴직한다. 보직은 내놓고, 교원자격증이 있는 사람이 기간제로 대신 맡는다 (r.ls [번호, 0, 하던 임용 준비] — 플레이어의 휴직과 같은 틀 teacher.js tcSubGo)
function milSch(s, r) {
  const sc = s.w.S && s.w.S[r.sct], y = schYr(s), k = r.sck; if (!sc) return;
  const o = Object.values(s.w.P).find(z => z.ls && z.ls[0] === r.id); if (o) { milSubEnd(s, o); if (milOn(s, o.id, o)) milSubGo(s, o, sc, y); if (!r.sct) return; } // 다른 선생님을 대신 맡고 있었으면 그 계약이 끝나고, 남은 달은 다른 사람이
  if (sc.gt && sc.gt[0] === r.id) { const g = sc.gt; delete sc.gt; tcGtOut(s, r, g[1], g[3], y); SCH_LM.delete(s.w); return; }
  if (r.tp) { const A = sc.T[k] || [], i = A.indexOf(r.id); tcTpEnd(s, r, y); if (i >= 0) A[i] = null; if (calM(s) !== 2) /* v511: 3월이면 이달 학교 정리가 채운다 */ npcSeeded(`${s.w.id}:mltp:${r.id}:${milNow(s)}`, () => tcSeatFill(s, sc, k)); SCH_LM.delete(s.w); return; } // v507: 공고 뒤에 빈 자리를 맡던 기간제
  if (sc.pr && sc.pr[0] === r.id || sc.vp === r.id) return; /* 교장 · 교감은 돌아올 과목 자리가 없어서 자리를 지킨다 */ tcDhOff(s, sc, r.id);
  milSubGo(s, r, sc, y);
}
function milSubGo(s, r, sc, y) {
  const k = r.sck; npcSeeded(`${s.w.id}:mls:${r.id}:${milNow(s)}`, () => { const x = tcDraw(tcTpL(s, y)[k] || [], null).e, c = x ? x[0] : null, lc = c ? c.lc : null, q = schTHire(s, sc, k, y, null, false, c); r.ls = lc ? [q.id, 0, lc] : [q.id, 0]; });
  SCH_LM.delete(s.w);
}
function milSubEnd(s, r) { const b = r.ls, q = s.w.P[b[0]]; delete r.ls; if (q && q.sct && q.sct === r.sct && !(s.w.S[q.sct].T[q.sck] || []).includes(q.id)) { tcGtOut(s, q, q.sck, b[1], schYr(s)); if (b[2] && q.lc) q.lc = b[2]; } SCH_LM.delete(s.w); }

// ── 만난 사람 ──
// 하던 일 (x.mj)을 적어 두고 직업 칸은 '군 복무 중' — 전역하면 하던 일로
function milPpl(s) {
  for (const id in s.people) {
    const x = s.people[id]; if (x.alive === false || id === s.me) continue;
    if (milOn(s, id)) { if (x.job !== MIL.j) { x.mj = x.job || ''; x.job = MIL.j; } }
    else if (x.mj != null) { if (x.job === MIL.j) x.job = x.mj; delete x.mj; }
  }
}
// 소식 한 줄: 가족 · 연인 · 가까운 사람 · 같은 팀 · 플레이어의 회사 사람은 늘, 나머지는 rel.js relTier (관심 인물 · 업계 거물)
function milNews(s, id, w, T) {
  const x = s.people[id], r = s.w.P[id], z = x || r, n = r && r.tm && npcOn(s) ? npcBy(s, r.tm) : null; if (!z) return;
  if (T && T.ids && T.ids.length > 1) { if (!milJn(T, milNow(s))) relNews(s, 'mil', `🪖 ${milTmN(T)} ${josa(srNm(z), '이가')} ${w}.`, Object.assign({ who: [id] }, T.k === 'n' ? { n: T.o } : {}, T.k !== 'n' || x && (milFam(x) || x === partner(s)) ? { t: 0 } : {})); return; } // 함께 갈 때는 팀 소식 한 줄 (milTeamM)
  const nm = srNm(z), own = x && !x.hidden && (milFam(x) || x === partner(s)), mine = x && x.co && x.co.role !== 'cand', c = own && milFam(x) ? famCall(s, x) + ' ' : x && x === partner(s) ? x.rel + ' ' : mine && x.co.role === 'staff' ? `「${coFName(coT(s), coStaffF(coT(s), x))}」 ${coStJobN(x)} ` : mine ? `「${coT(s).name}」 ` : n ? `${NPC_F[n.f].n} ` : '';
  relNews(s, 'mil', `🪖 ${c}${josa(n && !own && !mine ? n.n : nm, '이가')} ${w}.`, Object.assign({ who: [id] }, n ? { n } : {}, own || mine ? { t: 0 } : {}));
}
// 그 사람의 복무 기간 (나이와 상관없이 — 자녀로 이어 갈 때. 없으면 null)
function milSpan(s, k) { const v = s.w && s.w.ml ? s.w.ml[k.id] : 0; return k.g !== '남' ? null : Array.isArray(v) ? v : v == null && calY(s) - k.by >= MIL.a[0] ? [milAt(s, k.id, k.by), milAt(s, k.id, k.by) + MIL.n] : null; }
// 자녀로 이어 갈 때: 다녀왔으면 다시 가지 않고, 복무 중이면 남은 달만 (family.js continueAs)
function milCarry(s, k) {
  delete s.artsv; delete s.armyArt; // v522: 부모의 예술요원 기록
  if (k.mj != null) { if (k.job === MIL.j) k.job = k.mj; delete k.mj; } if (k.g !== '남' || s.armyDone || !s.w || !s.w.ml) return;
  if (s.w.ml[k.id] === 0 && ((s.w.P || {})[k.id] || {}).kqm) { delete s.w.ml[k.id]; s.armyDone = true; s.armyArt = true; addLog(s, '🪖 국제 콩쿠르 입상으로 병역을 마쳤다.'); return; } // v522: 예술요원
  const p = milSpan(s, k), st = milSt(s, k), m = milNow(s); delete s.w.ml[k.id]; if (!st) return;
  if (st === 2) { s.armyDone = true; if (p) addLog(s, `🪖 군 복무는 ${Math.floor(p[1] / 12)}년에 마쳤다.`); return; }
  const n = p[1] - m, sk = {}; for (const q of learnedSkills(k)) sk[q] = lvi(k, q); s.army = { left: n, pay: 0, from: { sk, money: s.money, fans: totalFans(s), stress: Math.round(s.stress) } }; addLog(s, `🪖 지금 군 복무 중이다. 전역까지 ${n}개월 남았다.`);
}
// 이어 하기 카드의 한 줄 (ui.js heirCard)
function milTx(s, k) { if (wOn(s) && !s.w.ml) milInit(s); const st = k.g !== '남' || calY(s) - k.by < MIL.a[0] ? -1 : milSt(s, k); return st < 0 ? '' : st === 1 ? `복무 중 (전역까지 ${milLeft(s, k)}달)` : st ? '마침' : '아직'; }

// ═══════ v462 군대 ② 그룹 · 밴드 ═══════
// 사용자 (2026-12-26): 남자 그룹은 팀마다 따로 가거나 함께 간다 · 플레이어 회사의 그룹은 그룹마다 '따로 · 함께'만 정한다
//   따로: 저마다 미루다가 간다. 팀은 남은 멤버로 활동하고, 남은 사람이 둘보다 적으면 그동안 쉰다
//   함께: 맏이의 나이로 한 때를 골라 아직 안 간 멤버가 모두 간다 (막내가 스무 살이 된 뒤 · 맏이가 스물일곱 살인 해까지). 팀은 18개월 쉰다. 나이 차가 커서 한 때에 갈 수 없으면 따로 간다
//   플레이어의 팀: 같은 규칙. 함께면 플레이어가 입대하는 달에 모두, 늦어도 맏이가 스물일곱 살인 해 12월 (mil_team)
//   복무하는 멤버가 있는 동안 그 멤버의 탈퇴 · 논란, 팀의 해체 · 재계약은 없다 (계약 끝은 전역한 뒤로)
//   팀 기록 (업계 n · 플레이어의 팀 t.g · t.b · 회사 그룹 g): mw 1 따로 · 2 함께, mt 함께 가는 달 (서력) · 업계 n.mo 복무 중인 멤버들, n.ml 팀이 쉬는 끝 달 · 플레이어 쪽 ml { 번호: 전역하는 달 }, mz 팀이 쉬는 끝 달
//   p: 함께 갈 가능성 (회사 성향마다 %, x 그 밖의 성향, no 소속 없음)
const MILT = { p: { sf: 60, ql: 50, lg: 45 }, x: 25, no: 30, gap: MIL.a[1] - MIL.a[0] };
function milMyT(s) {
  const L = [], i = s.tracks.idol, b = s.tracks.band;
  if (i && i.st === 'active' && i.g && i.g.members.length) L.push({ k: 'me', j: 'idol', t: i, o: i.g, key: 'me:' + i.g.name, ids: i.g.members, ag: i.ag ? 'ag:' + i.ag : null, nm: i.g.name });
  if (b && b.b && ['indie', 'signed'].includes(b.st) && b.b.members.length) L.push({ k: 'me', j: 'band', t: b, o: b.b, key: 'me:' + b.b.name, ids: b.b.members, ag: b.st === 'signed' && b.ag ? 'ag:' + b.ag : null, nm: b.b.name });
  return L;
}
function milTeams(s) {
  const L = milMyT(s), t = coOn(s) ? coT(s) : null;
  if (t) for (const g of t.groups || []) if (g.kind !== 'vt' && !g.proj && g.members.length) L.push({ k: 'co', o: g, key: 'co:' + g.id, ids: g.members, nm: g.name });
  if (npcOn(s)) for (const n of s.npc.L) if (NPC_F[n.f].team && n.pi && n.pi.length) L.push({ k: 'n', o: n, key: n.id, ids: n.pi, ag: n.ag, nm: n.n });
  return L;
}
// 회사 그룹의 복무를 지금 바로 맞춘다 (shtop.js shTake — 취임한 달에는 달마다 하는 일이 이미 지났다)
function milCo(s) { if (!wOn(s) || !s.w.ml) return; for (const T of milTeams(s)) if (T.k === 'co') milTeamM(s, T, milNow(s), 0, 1); milPpl(s); }
function milTmN(T) { return T.k === 'n' ? `${NPC_F[T.o.f].n} 「${T.nm}」` : `「${T.nm}」`; }
function milJn(T, m) { const q = T.o.mt; return q != null && (m === q || m === q + MIL.n); } // 이달 함께 가거나 돌아온다
// 플레이어가 아직 안 갔나
function milMe(s) { return myGender(s) === '남' && !s.armyDone && !s.army && !s.artsv /* v522: 예술요원 */ && !armyExemptOK(s); }
// 아직 안 간 멤버 [번호, 나이]
function milPend(s, T, Z) {
  const M = s.w.ml || {}, y = calY(s), P = [];
  for (const id of T.ids) { const z = milZ(s, id, Z && Z.get(id)); if (!z || z.g !== '남' || z.st === 2 || z.alive === false || milFor(z)) continue; const a = y - z.by, v = M[id]; if (a <= MIL.a[1] + 1 && (v === 1 || v == null && a < MIL.a[0])) P.push([id, a]); }
  return P;
}
function milMw(s, T) {
  const o = T.o; if (o.mw || T.k === 'co') return o.mw || 1;
  const k = T.ag && T.ag !== '소속 없음' ? wcoKeyC(s, T.ag) : null, c = k && s.w.C[k], p = c ? MILT.p[c.td] || MILT.x : MILT.no;
  return seedRnd(idSeed(`${s.w.id}:mlw:${T.key}`))() * 100 < p ? 2 : 1;
}
// 함께 갈 수 있나: 둘 넘게 남아 있고 나이 차가 한 때에 갈 만하고, 아직 함께 간 적이 없다. 업계 팀은 안 간 사람이 절반은 돼야 (한둘 때문에 팀이 쉬지 않게)
function milFit(s, T, P, me) {
  const A = P.map(p => p[1]).concat(me ? [calY(s) - s.people[s.me].by] : []); if (T.o.mt != null || A.length < 2) return null;
  const hi = Math.max(...A), lo = Math.min(...A); return hi - lo > MILT.gap || T.k === 'n' && A.length * 2 < T.ids.length ? null : [hi, lo];
}
// 1월: 올해 갈 멤버를 정한다
function milTeamY(s, T, m, y, Z) {
  const o = T.o, M = s.w.ml, P = milPend(s, T, Z); if (!P.length || !P.some(p => p[1] >= MIL.a[0])) return;
  const me = T.k === 'me' && milMe(s), w = milMw(s, T), F = w === 2 ? milFit(s, T, P, me) : null; if (!o.mw && T.k !== 'co' && P.length + (me ? 1 : 0) > 1) o.mw = w;
  const go = (id, t) => { M[id] = [t, t + MIL.n]; };
  if (F && F[0] <= MIL.a[1]) {
    if (me || F[1] < MIL.a[0]) return; // 플레이어가 갈 때 · 막내가 스무 살이 되면
    const R = seedRnd(idSeed(`${s.w.id}:mlt:${T.key}:${y}`)); if (R() * 100 < MIL.k[F[0] - MIL.a[0]]) { const t = o.mt = m + Math.floor(R() * 12); for (const p of P) go(p[0], t); } return;
  }
  for (const [id, a] of P) { if (a < MIL.a[0]) continue; const R = seedRnd(idSeed(`${s.w.id}:ml:${id}:${y}`)); if (a > MIL.a[1]) go(id, m); else if (R() * 100 < MIL.k[a - MIL.a[0]]) go(id, m + Math.floor(R() * 12)); }
}
// 달마다: 복무 중인 멤버와 팀이 쉬는지. left: 플레이어가 전역할 때까지 남은 달
function milTeamM(s, T, m, left, q) { // q: 소식 없이 (milCo)
  const o = T.o, on = T.ids.filter(id => milOn(s, id)), me = T.k === 'me' && left > 0, n = T.ids.length + (T.k === 'me' ? 1 : 0), ends = on.map(id => milSp(s, id)[1]).concat(me ? [m + left] : []).sort((a, b) => a - b), act = n - ends.length;
  const jn = o.mt != null && m >= o.mt && m < o.mt + MIL.n && ends.length > 0; let z = null;
  if (ends.length && (n < 2 || jn || act < 2)) { z = n < 2 ? ends[0] : jn ? o.mt + MIL.n : ends[Math.min(ends.length, 2 - act) - 1]; if (me && T.j === 'band' && T.t.st === 'indie') z = Math.max(z, m + left); }
  else if (me && T.j === 'band' && T.t.st === 'indie') z = m + left; // 인디 밴드는 플레이어가 없으면 쉰다 (임신했을 때와 같게)
  if (q) { } else if (T.k !== 'co' && milJn(T, m) && T.ids.some(id => { const p = milSp(s, id); return p && p[0] === o.mt; })) relNews(s, 'mil', `🪖 ${milTmN(T)} 멤버들이 함께 ${m === o.mt ? '입대했다' : '전역했다'}.`, Object.assign({ who: T.ids.slice() }, T.k === 'n' ? { n: o } : { t: 0 }));
  else if (T.k === 'co' && milJn(T, m)) relNews(s, 'mil', `🪖 ${milTmN(T)} 멤버들이 함께 ${m === o.mt ? '입대했다' : '전역했다'}.`, { who: T.ids.slice(), t: 0 });
  if (T.k !== 'n') {
    if (on.length) { o.ml = {}; for (const id of on) o.ml[id] = milSp(s, id)[1]; } else delete o.ml;
    if (z != null) { o.mz = z; if (o.cp) o.cp.w = Math.max(o.cp.w || 0, z); milShift(s, T); } else delete o.mz;
    return;
  }
  const was = (o.mo || []).join(); if (on.length) o.mo = on; else delete o.mo;
  if (z != null && o.ml !== z) { if (!o.ml && o.ph !== 'rest') { o.ph0 = o.ph; npcPhase(s, o, 'rest'); } o.ml = z; } else if (z == null && o.ml) { delete o.ml; o.mr = s.t; if (o.ph === 'rest') npcPhase(s, o, npcBackPh(s, o)); }
  if (ends.length && o.ce != null) o.ce = Math.max(o.ce, s.t + ends[ends.length - 1] - m + 1);
  if (was !== (o.mo || []).join()) wTeamSk(s, { [o.id]: o });
}
// 팀이 쉬는 동안: 만들던 앨범과 그 팀의 창은 한 달씩 뒤로
const MIL_Q = { idol: ['idol_cbres', 'idol_cb'], band: ['band_relres', 'band_arr', 'band_meet', 'band_cb', 'band_concertres', 'band_tour_res', 'band_senior_openres'] };
function milShift(s, T) {
  const o = T.o, t = T.t, f = T.k === 'co' ? q => q.d && q.d.gid === o.id : q => MIL_Q[T.j].includes(q.id);
  for (const q of s.queue) if (f(q)) q.at = Math.max(q.at, s.t) + 1;
  if (T.k === 'co') { if (o.rel >= s.t) o.rel++; if (o.alb && typeof o.alb.at === 'number') o.alb.at++; if (o.alb && o.alb.auto) o.alb.auto = Math.max(o.alb.auto, s.t) + 1; o.promo = 0; }
  else { if (t.alb && typeof t.alb.at === 'number') t.alb.at++; t.promo = 0; }
}
// 플레이어 쪽 팀의 한 달 맨 앞 (music.js idolActiveMonth · 밴드 monthly · company.js coGroupMonth): 쉬는 달이면 true — 팬은 플레이어가 입대했을 때와 같은 속도로 준다 (game.js armyMonth). 계약 끝은 복무한 만큼 뒤로
//   c: 계약을 세는 칸 [기록, 지난 달 수, 끝나는 달 수]
function milTeamMon(s, o, c) {
  const [t, a, b] = c || [], rest = o.mz != null; if (t && t[b] != null && (rest || s.army && !t.members || o.ml && t[b] - t[a] <= 6)) t[b]++;
  if (rest) { if (typeof o.f === 'number') o.f = Math.round(o.f * MILF); else for (const k in o.f) o.f[k] = Math.round(o.f[k] * MILF); }
  return rest;
}
const MILF = 0.993;
// 플레이어가 복무하는 동안 남은 멤버들의 활동 (game.js tick)
function milMyMonth(s) {
  for (const T of milMyT(s)) { const c = CAREERS[T.j], t = T.t; if (!trackOn(s, T.j) || !c.monthly) continue; EARN_JOB = T.j; const L0 = s.log[s.log.length - 1], e0 = evalSnap(s), jf0 = totalFans(s); try { c.monthly(s, t); } finally { EARN_JOB = null; } jfAdd(s, T.j, totalFans(s) - jf0); resDv(s, L0, e0); }
}
// 입대 창의 글: 팀이 함께 가나 (events.js army_q · army_force)
function milMeTx(s) {
  return milMyT(s).map(T => { const F = milMeF(s, T); if (F) return `\n\n「${T.nm}」 멤버 ${F.map(p => s.people[p[0]].name).join(' · ')}도 함께 입대한다.`; const act = T.ids.filter(id => !milOn(s, id)).length; return act < 2 || T.j === 'band' && T.t.st === 'indie' ? `\n\n「${T.nm}」 활동은 전역할 때까지 쉰다.` : `\n\n「${T.nm}」${josa(T.nm, '은는').slice(T.nm.length)} 남은 멤버들이 활동을 이어 간다.`; }).join('');
}
// 지금 플레이어와 함께 갈 멤버들 (함께 갈 수 없으면 null)
function milMeF(s, T) { if (!wOn(s) || milMw(s, T) !== 2) return null; const P = milPend(s, T), F = milFit(s, T, P, true); return F && F[1] >= MIL.a[0] ? P : null; }
// 플레이어가 입대한다 (events.js startArmy — s.army를 만든 뒤)
function milMeGo(s) {
  if (!wOn(s)) return ''; if (!s.w.ml) milInit(s); const m = milNow(s); let tx = '';
  for (const T of milMyT(s)) {
    const P = (a => { s.army = null; try { return milMeF(s, T); } finally { s.army = a; } })(s.army);
    if (P) { T.o.mw = 2; T.o.mt = m; for (const [id] of P) s.w.ml[id] = [m, m + MIL.n]; for (const [id] of P) milGo(s, id, T); tx += ` 「${T.nm}」 멤버들도 함께 입대했다.`; } else T.o.mw = 1;
    milTeamM(s, T, m, MIL.n);
  }
  milPpl(s); return tx;
}
// 맏이가 스물일곱 살인 해 12월: 더 미룰 수 없다 (events.js mil_team)
function milLast(s) { if (!wOn(s) || !s.w.ml || calM(s) !== 11 || !milMe(s)) return null; for (const T of milMyT(s)) { const P = milMeF(s, T); if (P && Math.max(calY(s) - me(s).by, ...P.map(p => p[1])) >= MIL.a[1]) return { T, P }; } return null; }
// 회사 그룹 화면의 '멤버 입대' 줄 (company.js coTabGrp)
function milCoAct(s, g) {
  if (!wOn(s) || g.proj || g.kind === 'vt' || g.members.length < 2) return null;
  const T = { k: 'co', o: g, ids: g.members, key: 'co:' + g.id }, P = milPend(s, T), on = g.members.filter(id => milOn(s, id)), m = milNow(s); if (!P.length && !on.length && !(g.mt > m)) return null;
  const A = P.map(p => p[1]).sort((a, b) => b - a), w = milMw(s, T), h = [];
  if (g.mt > m) h.push(`${Math.floor(g.mt / 12)}년 ${g.mt % 12 + 1}월에 함께 입대`); else if (on.length) h.push(`${on.map(id => s.people[id].name).join(' · ')} ${MIL.j}`);
  if (A.length > 1) h.push(`맏이 ${A[0]}세 · 막내 ${A[A.length - 1]}세`); else if (A.length) h.push(`${s.people[P[0][0]].name} ${A[0]}세`);
  if (w === 2 && P.length && !(g.mt > m) && !milFit(s, T, P)) h.push('따로 간다');
  const set = v => s => { if (v === 1 && g.mt > milNow(s)) { for (const id of g.members) { const q = s.w.ml[id]; if (Array.isArray(q) && q[0] === g.mt && calY(s) - s.people[id].by < MIL.a[1]) s.w.ml[id] = 1; /* 스물일곱 살은 더 미룰 수 없어 정한 달 그대로 */ } delete g.mt; } g.mw = v; return ''; };
  return { t: '멤버 입대', h: h.join(' · '), opts: !P.length && !(g.mt > m) ? [] /* 모두 다녀왔거나 복무 중 */ : [{ btn: '따로', on: w === 1, ok: true, run: set(1) }, { btn: '함께', on: w === 2, ok: true, run: set(2) }] };
}
// 업계 팀 ↔ 플레이어 쪽 팀으로 옮길 때 (walbum.js waJoin · waLeave · waFromMe)
function milMv(a, b) { for (const k of ['mw', 'mt']) if (a[k] != null) b[k] = a[k]; }
// 팀이 쉬는 까닭 한 줄
function milRestW(s, o) { return o && o.mz != null ? `멤버 군 복무로 쉬는 중 · ${Math.max(1, o.mz - milNow(s))}달 남음` : ''; }
// 멤버 목록의 꼬리 글
function milSub(s, x) { const w = milTxt(s, x.id, x); return w ? ' · ' + w : ''; }
