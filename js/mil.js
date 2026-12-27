// ═══════ v461 군대 ① 세계의 남자 모두 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): 세계의 다른 남자도 군대에 "모두" · 데뷔하거나 취직한 아들도 간다 — 그동안 쉰다 / (2026-12-27): 활동 중인 남자는 "미루다가 25~27살에"
//   한국 남자는 스무 살 1월부터 스물일곱 살 12월 사이에 18개월 (플레이어의 규칙과 같다 — events.js army_q · startArmy). 외국인은 가지 않는다
//   언제: 사람마다 번호 난수로 정해져 있다 (milAt — 달마다 p의 확률로 가는 것과 같은 분포. 저장하지 않는다). 대부분 스물~스물둘
//   미루는 사람: 업계 활동 중이거나 회사 소속 연습생 (milActs). 1월마다 k[나이 − 20]%로 그해에 간다. 활동이나 연습생을 접으면 그다음 1월에 간다
//   적어 두는 것은 미룬 사람뿐: s.w.ml { 번호: 1 미룸 · [가는 달, 전역하는 달] · 0 다녀왔다 (처음 세계 · 하던 저장에서 이미 일하던 사람) }. 달은 서력 달 (연도 × 12 + 월)이라 자녀로 이어 가도 그대로다
//   복무하는 동안: 새로 뽑히지 않고 (rel.js wPick), 새 일을 받지 않고, 하던 자리는 그대로 두고 쉰다 (휴직). 팀장 · 보직은 내놓는다. 월급은 나가지 않는다
//   그룹 · 밴드 · 버츄얼 기수의 멤버는 v462에서 (그때까지 미뤄 둔다)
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

// 미루는 사람: 번호 → 's' 혼자 하는 활동 · 연습생 · 'g' 그룹 · 밴드 · 기수 (v462)
function milActs(s, Z) { // Z: 풀에만 있는 사람의 기록도 모은다 (번호로 풀을 뒤지지 않게)
  const A = new Map(), w = s.w, put = (id, k) => { if (id && id !== s.me && A.get(id) !== 'g') A.set(id, k); };
  if (npcOn(s)) for (const n of s.npc.L) for (const id of n.pi || []) put(id, NPC_F[n.f].team ? 'g' : 's');
  const AI = auSet(s); if (tpOn(s)) for (const r of s.tp.L) if (r.ag || AI.has(r.id)) { put(r.id, 's'); if (Z) Z.set(r.id, r); }
  for (const id of w.yc || []) put(id, 's');
  if (w.vr) for (const a of vtAgencies()) for (const r of vrL(s, a)) put(r.id, 'g');
  for (const id in s.people) {
    const x = s.people[id]; if (x.alive === false) continue;
    if (x.rel === '멤버') put(id, 'g');
    else if (x.co && x.co.role !== 'staff' && x.co.role !== 'cand') put(id, x.co.role === 'tr' || x.co.kind === 'cr' ? 's' : 'g');
    else if (x.rel === '동기' && x.trainee || x.yt && !x.yt.gone) put(id, 's');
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
  const w = s.w, M = w.ml, m = milNow(s), y = calY(s), Z = new Map(), A = milActs(s, Z), lo = y - MIL.a[1] - 2, hi = y - MIL.a[0];
  for (const id of A.keys()) { if (M[id] != null) continue; const z = w.P[id] || s.people[id] || Z.get(id); if (z && z.g === '남' && !milFor(z) && z.by <= hi && y - z.by < MIL.a[1] /* 스물일곱에 시작한 사람은 그해에 간다 */ && milAt(s, id, z.by) >= m) M[id] = 1; }
  if (calM(s) === 0) for (const id in M) {
    const z = milZ(s, id, Z.get(id)), a = z ? y - z.by : 99, k = A.get(id); if (a > MIL.a[1] + 2) { delete M[id]; continue; } if (M[id] !== 1) continue;
    if (a > MIL.a[1]) { M[id] = 0; continue; } if (k === 'g') continue; // 그룹은 v462
    const R = seedRnd(idSeed(`${w.id}:ml:${id}:${y}`)); if (!k) M[id] = [m, m + MIL.n]; else if (R() * 100 < MIL.k[a - MIL.a[0]]) { const t = m + Math.floor(R() * 12); M[id] = [t, t + MIL.n]; }
  }
  const AI = auSet(s), one = (id, z) => { if (z.g !== '남' || z.by < lo || z.by > hi || z.st === 2 || z.alive === false) return; const p = milSp(s, id, z); if (!p) return; if (p[0] === m && AI.has(id)) M[id] = [m + 6, m + 6 + MIL.n]; /* 오디션 프로그램에 나가는 중이면 끝난 뒤에 */ else if (p[0] === m) milGo(s, id, p); else if (p[1] === m) milBack(s, id); };
  for (const id in w.P) { const r = w.P[id]; if (r.by >= lo && r.by <= hi && (s.people[id] || r.ps || r.tk || r.sct || r.sj || r.tm || r.yc)) one(id, r); }
  for (const id in s.people) if (!w.P[id]) one(id, s.people[id]);
  if (npcOn(s)) for (const n of s.npc.L) milAct(s, n);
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
  if (mus) { n.am = Math.max(0, s.t - npcD0(s, n)); npcSetFans(n, npcFans(n) * (1 - NPC_FAN.ch.rest)); waHold(s, n, 1); } else if (npcPhF(s, n)) mktPopMonth(s, n);
  return true;
}

// ── 이달 간다 · 돌아온다 ──
function milGo(s, id, p) {
  const r = s.w.P[id], x = s.people[id];
  if (r && (r.ps || r.tk)) milDown(s, r); if (r && r.sct) milSch(s, r); if (x && x.co && x.co.hdv && typeof dvHdOff === 'function') dvHdOff(s, coT(s), x);
  milNews(s, id, '입대했다');
}
function milBack(s, id) { const r = s.w.P[id]; if (r && r.ls) milSubEnd(s, r); milNews(s, id, '전역했다'); }
// 세계 회사의 팀장 자리는 내놓고, 돌아오면 팀원이다 (플레이어와 같게 — lead.js ldArmy)
function milDown(s, r) {
  const k = r.tk ? 'ag:' + r.ag : r.ps[4], c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k), id = r.id; if (!c || !sl || wcoMine(s, k)) return;
  for (const b of new Set(ldSeats(k, sl).map(ldB))) { if (b === 'hd') continue; const g = ldSlots(k, b).find(z => ldTop(s, k, z) === id); if (!g) continue; ldLeft(s, k, g, id, 'mil'); ldStep(s, k, b, g, id); if (b === 'al') warFix(s, k); ldFix(s, k, b); }
  if (c.xel === id) { ldLeft(s, k, 'xe', id, 'mil'); c.xel = null; edLead(s, k); }
}
// 학교: 기간제는 계약이 끝나고, 정교사는 휴직한다. 보직은 내놓고, 기다리던 합격자가 기간제로 대신 맡는다 (r.ls [번호, 임용 점수, 하던 교직 준비] — 플레이어의 휴직과 같은 틀 teacher.js tcSubGo)
function milSch(s, r) {
  const sc = s.w.S && s.w.S[r.sct], y = schYr(s), k = r.sck; if (!sc) return;
  const o = Object.values(s.w.P).find(z => z.ls && z.ls[0] === r.id); if (o) { milSubEnd(s, o); if (milOn(s, o.id, o)) milSubGo(s, o, sc, y); if (!r.sct) return; } // 다른 선생님을 대신 맡고 있었으면 그 계약이 끝나고, 남은 달은 다른 사람이
  if (sc.gt && sc.gt[0] === r.id) { const g = sc.gt; delete sc.gt; tcGtOut(s, r, g[1], g[3], y); SCH_LM.delete(s.w); return; }
  if (sc.pr && sc.pr[0] === r.id) return; if (sc.vp === r.id) delete sc.vp; tcDhOff(s, sc, r.id);
  milSubGo(s, r, sc, y);
}
function milSubGo(s, r, sc, y) {
  const k = r.sck; npcSeeded(`${s.w.id}:mls:${r.id}:${milNow(s)}`, () => { const x = tcDraw((tcCand(s, y)[k] || []).filter(q => !q[0].sct && q[0].lc), null).e, z = x ? null : tcDraw(Object.values(s.w.P).filter(q => q.lc && q.lc[0] === 3 && q.lc[1] === k && tcFree(s, q) && y - q.by <= SCH.th).map(q => [q, tcHSc(s, q, k)]), null).e;
    const c = x ? x[0] : z ? z[0] : null, v = c && c.lc[4] || 40, lc = z ? c.lc : null, q = schTHire(s, sc, k, y, null, false, c); r.ls = lc ? [q.id, v, lc] : [q.id, v]; });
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
function milNews(s, id, w) {
  const x = s.people[id], r = s.w.P[id], z = x || r, n = r && r.tm && npcOn(s) ? npcBy(s, r.tm) : null; if (!z) return;
  const nm = srNm(z), own = x && !x.hidden && (milFam(x) || x === partner(s)), mine = x && x.co && x.co.role !== 'cand', c = own && milFam(x) ? famCall(s, x) + ' ' : x && x === partner(s) ? x.rel + ' ' : mine && x.co.role === 'staff' ? `「${coFName(coT(s), coStaffF(coT(s), x))}」 ${coStJobN(x)} ` : mine ? `「${coT(s).name}」 ` : n ? `${NPC_F[n.f].n} ` : '';
  relNews(s, 'mil', `🪖 ${c}${josa(n && !own && !mine ? n.n : nm, '이가')} ${w}.`, Object.assign({ who: [id] }, n ? { n } : {}, own || mine ? { t: 0 } : {}));
}
// 자녀로 이어 갈 때: 다녀왔으면 다시 가지 않고, 복무 중이면 남은 달만 (family.js continueAs)
function milCarry(s, k) {
  if (k.mj != null) { if (k.job === MIL.j) k.job = k.mj; delete k.mj; } if (k.g !== '남' || s.armyDone || !s.w || !s.w.ml) return;
  const v = s.w.ml[k.id], p = Array.isArray(v) ? v : v == null && calY(s) - k.by >= MIL.a[0] ? [milAt(s, k.id, k.by), milAt(s, k.id, k.by) + MIL.n] : null, st = milSt(s, k), m = milNow(s); delete s.w.ml[k.id]; if (!st) return;
  if (st === 2) { s.armyDone = true; if (p) addLog(s, `🪖 군 복무는 ${Math.floor(p[1] / 12)}년에 마쳤다.`); return; }
  const n = p[1] - m, sk = {}; for (const q of learnedSkills(k)) sk[q] = lvi(k, q); s.army = { left: n, pay: 0, from: { sk, money: s.money, fans: totalFans(s), stress: Math.round(s.stress) } }; addLog(s, `🪖 지금 군 복무 중이다. 전역까지 ${n}개월 남았다.`);
}
// 이어 하기 카드의 한 줄 (ui.js heirCard)
function milTx(s, k) { if (wOn(s) && !s.w.ml) milInit(s); const st = k.g !== '남' || calY(s) - k.by < MIL.a[0] ? -1 : milSt(s, k); return st < 0 ? '' : st === 1 ? `복무 중 (전역까지 ${milLeft(s, k)}달)` : st ? '마침' : '아직'; }
