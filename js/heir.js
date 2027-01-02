'use strict';
// ═══════ v463 자녀로 이어 하기 — 하던 것 그대로 (17 자녀의 직업) ═══════
// 사용자 (2026-12-26): "자녀가 이미 직업이 있으면 그 직업으로 시작하도록 ㄱㄱ"
//   family.js continueAs가 세계를 넘긴 뒤 (npcCarry) 부른다. s: 새 인생, kid: 이어 하는 자녀
//   v464: 대학생 (x.un)과 혼자 하는 일 (rel.js PJ_OWN)은 그 학교 · 그 일로, 햇수 그대로. 기록에 없는 값 (등급 · 실적)은 처음부터
//   v463: 학생 — 풀 기록을 떼고 (떼지 않으면 같은 사람이 둘이 된다), 다니던 고등학교 · 학과 · 반 그대로. 남은 형제자매는 이제 세계의 아이처럼 형편대로 배운다
function heirGo(s, kid) {
  let pj = (s.w && s.w.P[kid.id] || {}).pj, tr = null;
  if (tpOn(s)) {
    const r = s.tp.L.find(q => q.id === kid.id); if (r && r.pj) pj = r.pj; if (r) { if (r.kd) kidSyn(s, [r]); if (r.ag || r.pw || r.hb) tr = Object.assign({}, r); tpTake(s, [kid.id]); }
    for (const q of s.tp.L) { if (q.kd === 1) q.kd = 2; delete q.hb; }
  }
  delete kid.ws; delete kid.jk; delete kid.ind; delete kid.wjb; /* v474 (시험이 찾음): 업계 사람이라는 표시가 남아 플레이어 자신이 세계의 스태프 명단에 다시 뽑혔다 */ for (const x of people(s)) { delete x.kq; delete x.kno; delete x.kok; delete x.kin; } /* v469 */ heirSch(s, kid); heirUni(s, kid, pj); if (!(tr && heirTr(s, kid, tr)) && !heirAct(s, kid) && !heirTeam(s, kid) && !heirCr(s, kid) && !heirWork(s, kid)) heirJob(s, kid, pj); // v468 · v469
}
// 그해 3월이 인생의 몇째 달인가 (s.t)
function heirAt(s, y) { return U.clamp((y - s.birthYear) * 12 + 2 - s.birthMonth, 0, 1e4); }
// 대학 (rel.js unPick)
const HEIR_UB = { 경영학과: ['study', 'scout', 'pers'], 방송연예과: ['variety', 'acting', 'pers'] };
//   heirMil: 군대 기록을 옮긴 뒤 (family.js continueAs — mil.js milCarry) 복무한 만큼 졸업을 늦춘다. 남은 복무는 달마다 (game.js)
function heirMil(s) { const u = s.edu.uni; if (u && !u.done && me(s).g === '남') u.end = Math.max(s.t + 1, u.st + 48 + (s.army ? MIL.n - s.army.left : s.armyDone && !s.armyArt ? MIL.n : 0)); }
function heirUni(s, kid, pj) {
  const u = kid.un; if (!u) return; const st = heirAt(s, u[2]), on = pj && pj[0] === '대학생', end = st + 48;
  s.edu.uni = { n: u[1], bonus: HEIR_UB[u[1]] || UN_D.find(d => d[0] === u[1])[1], st, end: on ? Math.max(end, s.t + 1) : Math.min(end, s.t) }; if (!on) s.edu.uni.done = true;
}
// 하던 일: 칸만 세운다 (시작 함수를 부르면 새로 들어간 꼴이 된다). m 일한 달 수
const HEIR = {
  댄서: (s, x, m) => ['dancer', { st: 'active', crew: null, crewN: '', cut: 0, contract: 0, months: m, tier: 0, pts: 0, jobs: 0, back: 0, cho: 0, hist: [] }],
  연주가: (s, x, m) => ['player', { st: 'active', inst: INSTS.slice().sort((a, b) => lv(x, b) - lv(x, a))[0], months: m, rel: 0, nextRel: U.int(6, 9), rep: 5, sessions: 0, tier: 0, pts: 0, ctw: plCtWon(s, x.id) ? 1 : 0, bestPeak: null, yearBest: 0, hist: [] }],
  일러스트레이터: (s, x, m) => ['illust', { st: 'active', months: m, tier: 0, pts: 0, jobs: 0, fol: 0, hist: [] }],
  번역가: (s, x, m) => ['translator', { st: 'active', mode: 'free', months: m, tm: 0, tier: 0, pts: 0, rep: 0, job: null, jobs: 0, done: 0, hist: [] }],
  편집자: (s, x, m) => ['editor', { st: 'active', mode: 'free', months: m, rep: 0, jobs: 0, hist: [] }],
  강사: (s, x, m) => { if (!has(x, 'edu')) learnSkill(s, x, 'edu'); const L = TU_ACADS.filter(c => c.tier === 1); return ['tutor', { st: 'active', mode: 'acad', co: L[Math.floor(seedRnd(idSeed(x.id + ':tu'))() * L.length)].n, coT: 1, subj: lv(x, 'en') > lv(x, 'study') ? '영어' : '수학', months: m, tier: 0, pts: 0, stu: 5, rep: 50, cEnd: 0, books: [], book: null, tv: null, cd: {}, hist: [] }]; },
};
function heirJob(s, kid, pj) {
  const f = pj && calY(s) >= pj[1] && !(s.w.P[kid.id] || {}).sct /* v465: 학교에서 일한다 (tckn.js tcKnHeirGo) */ && HEIR[pj[0]]; if (!f) return ''; const ml = milSpan(s, kid), ms = ml ? Math.max(0, Math.min(milNow(s), ml[1]) - Math.max(pj[1] * 12 + 2, ml[0])) : 0 /* 일하다 복무한 달은 뺀다 */, m = Math.max(1, s.t - heirAt(s, pj[1]) - ms), [id, t] = f(s, kid, m);
  s.tracks[id] = t; s.carM = Object.assign({}, s.carM, { [id]: m }); s.everSuccess = true; // 하는 일이 있으니 '현실의 벽' (events.js)에 걸리지 않는다
  coMeetJob(s, id); addLog(s, `지금 ${josa(pj[0], '으로')} 일하고 있다.${m >= 12 ? ` (${Math.floor(m / 12) + 1}년째)` : ''}`, 'career'); return id;
}
// 이어 하기 카드의 '지금 하는 일' (ui.js heirCard)
function heirNow(s, x) { const q = tpOn(s) && s.tp.L.find(z => z.id === x.id); if (q && q.ag && AG[q.ag]) return `${AG[q.ag].n} 연습생`; const r = s.w && s.w.P[x.id], v = r && heirVtN(s, r); if (v) return `버튜버 「${v.n}」${heirAg(v) ? ` · ${v.ag}` : ''}`; /* v475 */ const n = r && heirActN(s, r); if (n) return `${NPC_F[n.f].n}${heirAg(n) ? ` · ${n.ag}` : ''}`; const m = r && heirTmN(s, r); if (m) return `${m.f === 'solo' ? NPC_F.solo.n : `${m.f === 'band' ? '밴드' : '그룹'} 「${m.n}」 멤버`}${heirAg(m) ? ` · ${m.ag}` : ''}`; if (r && r.yc) return `${r.yc[0] === 1 ? '버튜버' : '스트리머'} 「${r.yc[2]}」`; if (r && r.va && AG[r.va]) return `${AG[r.va].n} ${r.vg}기 버츄얼 아이돌`; const e = r && heirSeatOf(s, r); return e ? e.n : r && r.sj && HEIR_MS[r.sj] ? MS_J[r.sj].n : HEIR[x.job] || HEIR[x.mj] ? x.mj || x.job : ''; }
function heirSch(s, kid) {
  const sy = schoolYear(s), e = s.edu, h = kid.hs; e.midIn = sy >= 7; e.hsIn = sy >= 10; if (!h || !schOn(s)) return;
  const sc = schRec(s, h[0]), D = SCH_D[h[1]]; if (!sc || !D) return;
  if (sy <= 12 && h[9] == null) { e.hs = `${sc.n} ${D.d.n}`; e.hsBonus = D.d.k.filter(k => k !== 'study'); s.done.hs_choice = 1; if (sy < 10) e.app = { ye: h[2], P: [[h[0], h[1]]], r: [h[0], h[1], h[3] || 0, 0] }; }
}

// ═══════ v468 회사 일 · 만드는 일로 이어 하기 (17 자녀의 직업) ═══════
// 세계의 그 자리를 비우고 같은 자리에 플레이어가 앉는다. 앉는 길은 스카우트로 옮길 때와 같다 (lead.js scTake — 직원 협상의 sign). 들어온 달 · 월급 · 업무 평가 · 본부 · 맡던 가수와 크리에이터 · 지난 경력은 그 사람의 기록 그대로
// 회사에서 앉은 자리 { k 회사, g 칸, b 일, top 팀장, hd 본부장, rk 높이 (0 팀원 · 1 팀장 · 2 본부장 · 3 대표), n 회사와 자리 이름 }
function heirSeatOf(s, r) {
  const k = r.ps ? r.ps[4] : r.ag && r.tk ? 'ag:' + r.ag : null, c = k && wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k), id = r.id; if (!sl) return null;
  const O = (g, b, rk, n) => ({ k, g, b, top: rk === 1 ? 1 : 0, hd: rk === 2 ? 1 : 0, rk, n: `${sl.n} ${n}` });
  if (c.ceo === id) return O('ceo', 'ceo', 3, wcoHeadN(sl));
  for (const g of WCO_HD) if (c[g] === id) return O(g, 'hd', 2, '본부장');
  if (r.ag && r.tk) { const g = ['trl', 'tr2', 'tr3'].find(x => c[x] === id); return O(g ? g.replace('trl', 'tr') : 'tr', 'tr', g ? 1 : 0, trFieldN(r.tk) + (g ? ' 팀장' : '')); }
  if ((c.anr || []).includes(id)) { const g = c.anr[0] === id ? 'al' : ['al2', 'al3'].find(x => c[x] === id); return O(g || 'al', 'al', g ? 1 : 0, g ? 'A&R 팀장' : 'A&R 담당자'); }
  for (const b of ['mk', 'hf']) { const g = [b, b + '2', b + '3'].find(x => c[x] === id); if (g || (c[WCO_TX[b]] || []).includes(id)) return O(g || b, b, g ? 1 : 0, g ? LD_GN[b] : WCO_J[b].n); }
  for (const b of ['xe', 'xp']) if ((c[b] || []).includes(id)) return O(b, b, b === 'xe' && c.xel === id ? 1 : 0, b === 'xe' && c.xel === id ? LD_GN.xe : WCO_J[b].n);
  return null;
}
const HEIR_KD = { mk: 'marketer', al: 'anr', hf: 'headhunter', xe: 'editor', xp: 'producer' };
// 본부장의 직업: 가장 나중에 하던 일 (그 회사에 있는 팀의 일만) — 기록이 없으면 마케터
function heirHdKind(r, sl) { if (sl.kd === 'sf') return 'headhunter'; const L = (r.th || []).slice().reverse().map(e => e.length === 4 && e[2] !== '학원 강사' ? e[3] === 'acting' ? 'acttrainer' : 'trainer' : /마케/.test(e[4] || '') ? 'marketer' : /A&R/.test(e[4] || '') ? 'anr' : /편집/.test(e[4] || '') ? 'editor' : '').filter(j => j && (j !== 'anr' || sl.kd === 'music') && (j !== 'editor' || sl.kd === 'mcn') && (!/trainer/.test(j) || sl.o.kind)); return L[0] || 'marketer'; }
// 지난 일 → 경력 (직업 창 · 경력으로 치는 달)
const HEIR_LG = [[/작곡가$/, 'composer'], [/작사가$/, 'lyricist'], [/프로듀서$/, 'producer'], [/^(연출감독|연출가)$/, 'director'], [/시나리오 작가$/, 'writer'], [/애니메이션 감독$/, 'adir'], [/(애니메이터|작화가)$/, 'animator'], [/(편집자|편집팀장)$/, 'editor'], [/(마케터|마케팅 팀장)$/, 'marketer'], [/A&R/, 'anr'], [/(헤드헌터|헤드헌터 팀장)$/, 'headhunter']];
function heirPast(s, r) {
  const L = []; for (const e of r.h || []) { const T = s.w.T[e[2]], w = T && WM.o.find(q => q[1] === T.f), a = heirAt(s, e[0]), b = Math.min(s.t, heirAt(s, e[1])); if (w && b > a) L.push({ id: w[0], ic: CAREERS[w[0]].ic, n: `${CAREERS[w[0]].n} ${T.n}`, from: a, to: b, end: '' }); } /* v469 */ for (const e of r.th || []) { const tr = e.length === 4 && e[2] !== '학원 강사', id = tr ? e[3] === 'acting' ? 'acttrainer' : 'trainer' : (HEIR_LG.find(q => q[0].test(e[4] || '')) || [])[1]; if (!id || !CAREERS[id]) continue; const a = heirAt(s, e[0]), b = Math.min(s.t, heirAt(s, e[1])); if (b > a) L.push({ id, ic: CAREERS[id].ic, n: tr ? `${e[2]} ${trFieldN(e[3])}`.trim() : e[4], from: a, to: b, end: '' }); }
  if (L.length) s.careerLog = (s.careerLog || []).concat(L).sort((a, b) => a.from - b.from); return L;
}
// 시작 함수가 남기는 '새로 들어간 사람' 몫 (특기가 오름 · 인생 기록 · 들어간 달의 창)은 되돌린다
function heirRun(s, f) {
  const p = me(s), K = {}; for (const k in p.sk) K[k] = Object.assign({}, p.sk[k]); const ms = s.ms.slice(), q = (s.queue || []).slice(), pd = s.pending;
  f(); Object.assign(p.sk, K); s.ms = ms; s.queue = q; s.pending = pd;
}
// 일하던 달 수 (복무한 달은 뺀다)
function heirMon(s, kid, y) { const ml = milSpan(s, kid), ms = ml ? Math.max(0, Math.min(milNow(s), ml[1]) - Math.max(y * 12 + 2, ml[0])) : 0; return Math.max(1, s.t - heirAt(s, y) - ms); }
function heirWork(s, kid) {
  const r = s.w && s.w.P[kid.id]; if (!r || r.sct || r.tm || r.st === 2) return ''; const e = heirSeatOf(s, r), y0 = e ? r.ps ? r.ps[0] : r.ty : r.sj ? r.sy : r.ij != null ? r.ij : null; if (y0 == null) { heirPast(s, r); return ''; }
  heirPast(s, r); const m = heirMon(s, kid, y0); let id = '';
  if (e) id = heirCo(s, kid, r, e, m); else if (r.sj && HEIR_MS[r.sj]) { const j = r.sj, [q, t] = HEIR_MS[j](s, r, m); msEnd(s, r, y0); (r.th || []).pop(); if (r.th && !r.th.length) delete r.th; s.tracks[q] = t; id = q; }
  else if (r.ij != null) { wInstEnd(r, y0); const [q, t] = HEIR.강사(s, kid, m); s.tracks[q] = t; id = q; }
  if (id === 'composer') cmpHeir(s); // v530: 회사 창고 · 앨범에 있던 그 사람의 곡 (cmp.js)
  if (!id) return ''; const P = (s.careerLog || []).filter(c => c.id === id).reduce((a, c) => a + c.to - c.from, 0);
  s.carM = Object.assign({}, s.carM, { [id]: m + P }); s.everSuccess = true; r.st = 1; delete r.sj; delete r.pj; const n = careerSeg(s, id); (s.carOn = s.carOn || {})[id] = { n, from: s.t - m };
  coMeetJob(s, id); addLog(s, `지금 ${josa(e ? e.n : n, '으로')} 일하고 있다.${m >= 12 ? ` (${Math.floor(m / 12) + 1}년째)` : ''}`, 'career'); return id;
}
// 만드는 일: 참여한 작품 수 (r.sc) · 히트 (r.sh)로. 등급은 곡 · 앨범이면 게임의 셈 그대로 (musicstaff.js wTier · pTier), 작품은 히트 수로 [첫 작품부터, 히트 1 · 2 · 5편]
function heirRep(r) { return U.clamp(Math.round(10 + (r.sc || 0) * 0.5 + (r.sh || 0) * 3), 0, 80); }
function heirTier(r, T) { const h = r.sh || 0; return !r.sc ? 0 : h >= 5 ? T[3] : h >= 2 ? T[2] : h ? T[1] : T[0]; }
function heirAniT(r, U0) { let k = 0; const p = (r.sc || 0) + (r.sh || 0); while (k < 5 && p >= U0.pts[k + 1]) k++; return [k, p]; }
const heirSong = q => (s, r, m) => [q, { st: 'active', months: m, rep: heirRep(r), songs: r.sc || 0, hits: r.sh || 0, best: 0, team: null, cc: null }];
const heirDir = (s, r, m) => ['director', { st: 'active', mode: 'indie', months: m, tier: heirTier(r, [3, 3, 4, 5]), works: r.sc || 0, rep: heirRep(r), hist: [], proj: null, adM: 0, pro: r.sc ? 1 : 0 }];
const heirAnm = (s, r, m) => { const [k, p] = heirAniT(r, ANIM_UP); return ['animator', { st: 'active', mode: 'free', months: m, tier: k, pts: p, jobs: r.sc || 0, everLead: false, hist: [] }]; };
const heirEd = (s, r, m) => ['editor', { st: 'active', mode: 'free', months: m, rep: r.sc ? heirRep(r) : 0, jobs: r.sc || 0, hist: [] }];
const HEIR_MS = {
  c: heirSong('composer'), l: heirSong('lyricist'),
  p: (s, r, m) => ['producer', { st: 'active', months: m, rep: heirRep(r), albums: r.sc || 0, hits: r.sh || 0 }],
  v: heirDir, q: heirDir, a: heirAnm, r: heirAnm, e: heirEd, k: heirEd,
  w: (s, r, m) => ['writer', { st: 'active', months: m, tier: heirTier(r, [2, 3, 4, 5]), rep: heirRep(r), sold: r.sc || 0, made: r.sc || 0, hist: [] }],
  g: (s, r, m) => { const k = heirTier(r, [2, 3, 4, 5]); return ['adir', { st: 'active', mode: r.sc ? 'dir' : 'indie', months: m, tier: k, pts: ADIR_UP.pts[k], works: r.sc || 0, shorts: 0, pj: null, hist: [] }]; },
};
// 회사 자리에서 뗀다 (나갔다고 알리지 않는다 — 플레이어가 그대로 앉는다)
function heirOff(s, r, e) {
  const c = s.w.C[e.k], M = e.b === 'tr' && s.tp && s.tp.at && s.tp.at[r.ag];
  if (M) for (const q of Object.keys(M)) { const L = tpTrIds(M, q).filter(i => i !== r.id); if (L.length) M[q] = L; else delete M[q]; }
  if (r.ps) wcoUnseat(s, r); if (c.trl === r.id) c.trl = null; for (const g of ['mk2', 'mk3', 'al2', 'al3', 'tr2', 'tr3', 'xel']) if (c[g] === r.id) delete c[g];
  for (const q of ['ps', 'ag', 'tk', 'ty', 'rv', 'lv', 'dv']) delete r[q];
}
function heirCo(s, kid, r, e, m) {
  const sl = wcoSlot(e.k), c = s.w.C[e.k], tk = r.tk, dv = r.dv, ev = r.ev, sal = e.b === 'ceo' ? 0 : sfCur(s, { k: e.k, g: e.g, id: r.id, mem: e.rk ? 0 : 1 });
  if (e.b === 'ceo') {
    if (shKF(sl.kd) && (sl.mk || 'kr') === 'kr' && c.sh && shTopS(s, c.sh, r.id) === s.me) { heirOff(s, r, e); heirRun(s, () => { shTake(s, e.k); }); s.tracks.agency.months = m; return 'agency'; } // v492: 가장 많은 주주면 고용 CEO가 아니라 주인
    const f = WCO_MF[sl.kd]; if (!KID_CEO.includes(sl.kd)) return ''; const d = { job: sl.kd === 'sf' ? 'headhunter' : 'marketer', n: sl.n, tier: sl.t, f, keep: false }, mc = sl.kd === 'mcn' ? e.k.slice(3) : null;
    heirOff(s, r, e); ceoOfferFill(s, d, { ag: sl.o.kind ? e.k.slice(3) : null, agN: sl.n, mcn: mc }); d.mcn = mc; heirRun(s, () => { hireMake(s, d); }); const t = s.tracks.agency; t.months = m; return 'agency';
  }
  const kind = e.b === 'hd' ? heirHdKind(r, sl) : e.b === 'tr' ? tk === 'acting' ? 'acttrainer' : 'trainer' : HEIR_KD[e.b], PG = e.b === 'xp' ? Object.keys(c.pg || {}).filter(g => c.pg[g] === r.id) : [], CR = e.b === 'xe' ? (s.w.yc || []).filter(i => { const q = s.w.P[i]; return q && q.ed && q.ed[0] === r.id; }).map(i => [i, s.w.P[i].ed.slice()]) : [], lead = !!e.top, past = (r.th || []).some(z => /(팀장|본부장)$/.test(z[4] || ''));
  heirOff(s, r, e); if (PG.length) for (const g of PG) c.pg[g] = 'me';
  heirRun(s, () => {
    NEGO[kind].sign(s, { kind, ag: scAg(kind, e.k), agN: sl.n, mcn: sl.kd === 'mcn' ? e.k.slice(3) : null, tier: sl.t, k: tk && kind !== 'acttrainer' ? tk : e.hd && kind === 'trainer' ? TR_FIELDS.slice().sort((a, b) => lv(kid, teachSk(b)) - lv(kid, teachSk(a)))[0] : null, sal, lead, hd: e.hd ? e.g : 0, sco: 1 });
    const t = s.tracks[kind]; if (dv && ldDvN(e.k) >= 2) { t.dv = dv; ldMeFix(s, kind, t); } if (e.hd) ldHdOn(s, kind, e.g);
    if (CR.length && kind === 'editor') { edCarry(s); for (const [i, ed] of CR) { ed[0] = 'me'; s.w.P[i].ed = ed; } edFix(s, e.k); }
  });
  const t = s.tracks[kind]; if (r.sc && kind === 'producer') Object.assign(t, { rep: Math.max(t.rep || 0, heirRep(r)), albums: r.sc, hits: r.sh || 0 }); if (r.sc && kind === 'editor') Object.assign(t, { rep: Math.max(t.rep || 0, heirRep(r)), jobs: r.sc }); // 만드는 일의 실적
  t.months = m; t.sal = t.salBase = sal; if (t.salBase0 != null) t.salBase0 = lead ? Math.round(sal / leadRaise(kind) / 1e5) * 1e5 : sal; if (ev != null) t.ev = ev; t.everLead = !!(t.lead || t.hd || past); if (!t.lead && !t.hd && LD_ALL.includes(kind) && (empExpMonths(s, kind) + m >= LD.jr.yr * 12 || past)) t.jr = 1;
  return kind;
}

// ═══════ v469 이름을 알리는 활동으로 이어 하기 (17 자녀의 직업) ═══════
// 업계 기록 (npc.js s.npc.L — 플레이어를 업계로 내보내는 wMeOut을 거꾸로)을 그 직업의 칸으로: 인기 · 소속 · 남은 계약 · 회사 몫 · 데뷔한 달 · 지난 작품과 상 · 고정 프로그램은 기록 그대로
//   팬: 그 인기에 맞는 수 (npc.js NPC_FAN — 업계 가수의 인기와 팬의 짝). 등급: 배우는 기록에 남은 출연작을 게임의 승급 규칙 (video.js ACT_UP)대로 차례로 셈하고, 다른 일은 인기와 팬의 문턱으로
//   찍고 있던 작품은 세계에서 그대로 완성되고, 공개되면 출연작에 더한다 (heirOpen — market.js mktVOpen)
const HEIR_PT = [0, 20, 30, 40, 50, 63, 73]; // 등급마다 인기 문턱
function heirActN(s, r) { const n = r && r.tm ? npcBy(s, r.tm) : null; return n && HEIR_AC[n.f] && n.pi && n.pi[0] === r.id ? n : null; }
function heirAg(n) { return n.ag && n.ag !== '소속 없음' ? npcAgs(n.f).find(a => a.n === n.ag) || null : null; }
function heirPopT(s, o, U0, star) { let k = 0; while (k < 6 && o.pop >= HEIR_PT[k + 1] && (!U0.fans || o.fans >= U0.fans[k + 1]) && (k < 5 || me(s).tal[U0.tal || 'star'] >= (U0.min || U0.star))) k++; return k; }
function heirActT(s, n, o) { let k = 0; const A = ACT_UP; for (const w of n.fw || []) if (k < 6 && (w[3] ? 2 : 1) >= A.ri[k] && w[4] >= A.b[k] && o.fans >= A.fans[k] && (k < 5 || me(s).tal.star >= A.star)) k++; return k; }
const HEIR_AC = {
  actor: (s, n, o) => ['actor', { st: 'active', via: o.ag ? 'agency' : 'indie', ag: o.ag ? o.ag.id : null, agN: o.ag ? o.ag.n : '', tier: heirActT(s, n, o), works: o.w, adultWorks: o.w1, wait: [], cut: o.cut, months: o.m, contract: o.ag ? o.m + o.left : 0, proj: null, yearBest: 0, rookie: o.old, hist: [] }],
  model: (s, n, o) => { const k = heirPopT(s, o, MODEL_UP); return ['model', { st: 'active', ag: o.ag ? o.ag.id : null, agN: o.ag ? o.ag.n : '', cut: o.cut, contract: o.ag ? o.m + o.left : 0, months: o.m, tier: k, pts: MODEL_UP.pts[k], jobs: o.w, hist: [] }]; },
  variety: (s, n, o) => { const k = heirPopT(s, o, VAR_UP), t = { st: 'active', months: o.m, pastM: 0, tier: k, pts: VAR_UP.pts[k], shows: [], gong: null, gongM: 0, yearBest: 0, rookie: o.old, hist: [] }; heirShows(s, n, t); return ['variety', t]; },
  webtoon: (s, n, o) => heirWb(s, n, o, 'webtoon'), webnovel: (s, n, o) => heirWb(s, n, o, 'webnovel'),
  voice: (s, n, o) => { const k = heirPopT(s, o, VO_UP); return ['voice', { st: 'active', mode: 'free', months: o.m, tier: k, pts: VO_UP.pts[k], jobs: o.w, hist: [] }]; },
};
// v470 연재 작가: 연재 중인 작품 (n.ws — 장르 · 플랫폼 · 독자 · 남은 달)과 완결작 (n.wd) 그대로
function heirWb(s, n, o, id) {
  const W = WB[id], D = n.wd || [], ws = n.ws, dn = Math.max(n.wn || 0, D.length), b = D.slice().sort((p, q) => q[2] - p[2])[0], pn = p => (wbPlatOf(id, p) || {}).n || '';
  const k = heirPopT(s, o, W.UP), w = ws ? { id: 'w' + U.uid(), title: ws.n, g: ws.g, pro: true, plat: pn(ws.p), start: s.t - ws.m, len: ws.len, done: Math.round(ws.m / Math.max(1, ws.len) * 100) / 100, ep: ws.m * W.ep, readers: ws.rd, peak: ws.pk, luck: ws.lk, miss: 0, ips: [], rs: 0, top: !!ws.top } : null; if (w) w.done = ws.m;
  return [id, { st: 'active', months: o.m, tier: Math.max(k, dn || ws ? 2 : 0), pts: W.UP.pts[Math.max(k, dn || ws ? 2 : 0)], done: dn, proN: dn + (ws ? 1 : 0), best: b ? { title: b[1], peak: b[2] } : null, list: D.map(e => ({ id: 'w' + U.uid(), title: e[1], g: e[5], pro: true, plat: pn(e[3]), peak: e[2], ep: 0, q: 0, end: 'done', y: e[0], ips: [], anime: false, video: false })), cp: o.ag ? o.ag.id : null, cpN: o.ag ? o.ag.n : '', cut: o.cut, cpEnd: o.ag ? o.m + o.left : 0, w, hist: [] }];
}
// v471 연습생: 그 회사 그대로, 연습한 달 수 그대로 (music.js startTrainee의 칸 — 동기는 그 회사 연습생). 계약은 처음 약속 (열일곱 살까지, 적어도 1년) 뒤로 1년씩 이어 온 것으로
//   배우 연습생은 그 소속사의 배우로 (남은 계약은 연습한 만큼 짧게). 버츄얼 · 밴드로 약속한 회사가 있으면 그 회사의 계약 창이 다음 달에 (prodigy.js s.flags.prdW)
function heirTrM(s, m) { const t = s.tracks.idol; t.months = m; t.cEnd = Math.max(12, 17 * 12 - (s.t - m)); while (t.cEnd <= m) t.cEnd += 12; t.debutT = null; } // 연습한 달과 계약 (music.js trFirstMonths — 열일곱까지, 그 뒤로는 한 해씩)
function heirTr(s, kid, r) {
  const hb = r.hb && AG[r.hb[0]]; // 플레이어 회사의 밴드 · 버츄얼 연습생이었다: 계약도 연습한 달도 그대로
  if (hb && !hb.off) {
    const vt = r.k === 'vt', m = Math.max(1, s.t - r.hb[1]); if (vt) { heirRun(s, () => viStart(s, hb.id, hb.cut, 48 + coLongC(hb), 0)); s.tracks.vidol.prepM = m; } else { heirRun(s, () => startTrainee(s, hb.id, { kind: 'band', part: r.pt || 'vocal', months: 84 + coLongC(hb), cut: hb.cut })); heirTrM(s, m); }
    s.carM = Object.assign({}, s.carM, { [vt ? 'vidol' : 'idol']: m }); addLog(s, `지금 ${hb.n} ${vt ? '버츄얼 아이돌 연습생' : '밴드 연습생'}이다. (연습 ${m}개월)`, 'career'); return vt ? 'vidol' : 'idol';
  }
  const a = r.ag && AG[r.ag], w = !a && r.pw && r.pw[0] !== 'me' && AG[r.pw[0].slice(3)];
  if (w && !w.off && PDG_MA[r.pw[3]]) { s.flags.prdW = { ag: w.id, n: w.n, k: r.pw[3], t: Math.max(s.t + 1, PDG_MA[r.pw[3]] * 12) }; return ''; }
  if (!a || a.off) return ''; const m = Math.max(1, s.t - (r.am != null ? r.am : s.t)), id = r.k === 'act' ? 'actor' : 'idol';
  if (id === 'actor') { heirRun(s, () => startActor(s, { ag: a.id, cut: a.cut, months: Math.max(12, 48 + coLongC(a) - m) })); heirDone(s, 'actor', 0); return id; }
  heirRun(s, () => startTrainee(s, a.id, { kind: 'idol', months: 84 + coLongC(a), cut: a.cut })); heirTrM(s, m);
  s.carM = Object.assign({}, s.carM, { idol: m }); addLog(s, `지금 ${a.n} 연습생이다. (연습 ${m}개월)`, 'career'); return id;
}
// v475 업계 버튜버 (npc.js npcWDebut)로 활동하던 자녀: 소속이 없으면 개인 채널로, 있으면 그 회사의 버츄얼 아이돌로 (회사의 기수에는 없던 사람이라 다음 기수로 — vidol.js viMigrate와 같게). 업계 목록에서는 빠진다
function heirVtN(s, r) { const n = r.st !== 2 && r.tm ? npcBy(s, r.tm) : null; return n && n.f === 'vtuber' && n.pi && n.pi[0] === r.id ? n : null; }
function heirVt(s, r) {
  const n = heirVtN(s, r); if (!n) return null; const ag = heirAg(n), m = Math.max(1, s.t - npcD0(s, n)), y = calY(s) - Math.floor(m / 12);
  s.npc.L.splice(s.npc.L.indexOf(n), 1); delete r.tm; delete r.ys; if (!ag) { r.yc = [1, mktBNpcCr(s, r).yc[1], n.n, y, 0]; return { m }; }
  vrEnsure(s); r.va = ag.id; r.vn = n.n; r.vy = y; r.vg = Math.max(viCoGen(s, ag), ((s.flags || {}).viGen || {})[ag.id] || 0) + 1; return { m, left: n.ce != null ? Math.max(1, n.ce - s.t) : 24, cut: n.cc != null ? n.cc / 100 : ag.cut };
}
// v470 채널을 여는 사람 (r.yc [0 스트리머 · 1 버튜버, 분야, 채널, 시작한 해, MCN] · r.sb 구독자) · 버츄얼 아이돌 (r.va 소속사 · vg 기수 · vy 데뷔한 해 · vn 활동 이름)
function heirCr(s, kid) {
  const r = s.w && s.w.P[kid.id], v = r && heirVt(s, r); if (!r || r.st === 2 || !(r.yc || r.va)) return ''; heirPast(s, r); const y = calY(s), vt = !!r.va, sb = Math.round(mktBSubs(s, r.id) || r.sb || 0), m = v ? v.m : heirMon(s, kid, vt ? r.vy : r.yc[3]), fans = Math.round(sb * 0.3); let id, t;
  if (vt) {
    const ag = AG[r.va], g = r.vg, L = s.w.vr[r.va] || []; id = 'vidol'; if (!ag) return '';
    t = { st: 'active', corp: ag.id, corpN: ag.n, cut: v ? v.cut : ag.cut, contract: m + (v ? v.left : 24), months: m, prepM: 0, need: 0, left: 0, gen: g, av: VI_AV[ag.tier], d3: !!r.v3d, tier: 0, lives: 0, songs: 0, ch: r.vn, cat: '커버 영상', subs: sb, peak: sb, mates: [], seniors: [], seniorN: 0, jp: ag.mkt === 'jp', sn: { sur: '', given: r.vn, nick: '' }, hist: [], debutT: s.t - m };
    const i = L.indexOf(r.id); if (i >= 0) L.splice(i, 1); const M = s.w.vmy = s.w.vmy || {}; if (!(M[ag.id] = M[ag.id] || []).includes(g)) M[ag.id].push(g); (s.flags.viGen = s.flags.viGen || {})[ag.id] = g; for (const q of ['va', 'vg', 'vy', 'vn', 'sb', 'v3d']) delete r[q]; s.tracks.vidol = t;
    for (const z of L.slice()) { const q = s.w.P[z]; if (q && q.vg === g) { const x = vrPeer(s, q); if (!x) continue; t.mates.push(x.id); L.splice(L.indexOf(z), 1); for (const p of ['va', 'vg', 'vy', 'vn', 'sb', 'v3d']) delete q[p]; q.st = 1; } } { const c = s.w.C && s.w.C['ag:' + ag.id]; if (c && c.vg && c.vg[g]) { t.vu = c.vg[g]; delete c.vg[g]; } } /* 동기와 단체곡 기록 · 계획도 플레이어의 기수로 (vtunit.js vuMe) */ t.seniorN = viSenN0(s, ag, g); while (t.tier < 6 && sb >= VI_UP.subs[t.tier + 1] && (t.tier + 1 < VI_UP.live) && (t.tier < 5 || kid.tal.star >= VI_UP.star)) t.tier++;
  } else {
    const [mode, cat, ch, , mc] = r.yc, ag = mc && AG[mc]; id = 'youtube';
    t = { st: 'active', mode: mode === 1 ? 'vt' : 'yt', ch, cat, tgt: 'kr', jp: false, subs: sb, months: m, peak: sb, corp: null, corpN: '', cut: 0, sn: null, hist: [] }; if (mode === 1) { t.av = 2; /* 세계의 개인세 버튜버는 Live2D (market.js mktBCrAp) */ t.sn = { sur: '', given: ch, nick: '', self: true }; }
    if (ag) { t.mcn = { id: ag.id, n: ag.n, cut: ag.cut, left: 24, months: 24, since: s.t, subs0: sb }; }
    const L = s.w.yc || [], i = L.indexOf(r.id); if (i >= 0) L.splice(i, 1); for (const q of ['yc', 'kx', 'sb', 'ed', 'edm', 'ad', 'pac']) delete r[q]; s.tracks.youtube = t; if (ag && edKd(s, 'ag:' + ag.id)) { edFix(s, 'ag:' + ag.id); const who = mcnMyEd(s, t); if (who) t.mcn.ed = who.id; }
  }
  delete kid.yt; delete kid.vi; r.st = 1; s.fans.kr = Math.max(s.fans.kr, fans); s.jf = Object.assign({}, s.jf, { [id]: fans }); s.fame = Math.round(Math.max(0, npcPopOf(sb, 'vtuber'))); heirDone(s, id, m); return id;
}
// 고정으로 나가던 프로그램 (market.js mk.E): 그 자리에 플레이어가 앉는다
function heirShows(s, n, t) {
  const v0 = s.tracks.variety; s.tracks.variety = t;
  for (const e of (s.w.mk && s.w.mk.E) || []) { const i = e.c.indexOf(n.id); if (i < 0 || e.my) continue; const sh = genShow(s, t.tier, true, null, e); e.c.splice(i, 1); e.my = 1; t.shows.push({ title: sh.title, bc: sh.bc, genre: sh.genre, fee: sh.fee, reach: Math.round(Math.pow(10, 3 + VAR_POW[t.tier] * 0.4) * popSpeed(s) / 10), life: U.int(12, 48), m: 0, eid: e.id }); }
  s.tracks.variety = v0;
}
// 지난 작품 · 상을 작품 기록 · 수상 기록으로
function heirHist(s, r, n) {
  const a = y => y - me(s).by, W = (n.fw || []).map(w => ({ y: w[0], a: a(w[0]), type: MKV.K[w[1]] ? MKV.K[w[1]].n : '', title: w[2], by: w[3] ? '주연' : '조연', sc: Math.round(w[4]) })), A = (n.aw || []).map(e => ({ n: mktAwFull(e[1]), y: e[0], a: a(e[0]) }));
  for (const e of r.aw2 || []) if (!A.some(z => z.y === e[0] && z.n === mktAwFull(e[1]))) A.push({ n: mktAwFull(e[1]), y: e[0], a: a(e[0]) });
  const A1 = A.filter(e => !(s.awards || []).some(z => z.y === e.y && z.n === e.n)); // 두 번 적지 않는다
  s.works = W.concat(s.works || []).sort((p, q) => p.y - q.y); s.awards = A1.concat(s.awards || []).sort((p, q) => p.y - q.y);
}
// 올해 낸 작품 가운데 가장 좋은 것 (연말 시상식의 후보 — market.js mktVAwards와 같은 값으로)
function heirYb(s, t, k, sc, title, lead) { if (['drama', 'ott', 'film'].includes(k)) mktVYb(t, k, sc + U.clamp((lv(me(s), 'acting') - 55) * MKW.pf, MKW.pfLo, MKW.pfHi), title, lead ? 2 : 1); }
// 지금은 활동하지 않는 사람: 받은 상은 남고 (heirHist), 인지도는 마지막 활동이 끝날 때의 인기에서 복귀하는 사람과 같게 (npc.js WBK.pop)
function heirOld(s, r) { const h = (r.h || []).slice(-1)[0], T = h && (s.w.T[h[2]] || npcBy(s, h[2])); if (T) s.fame = Math.round((T.fans != null ? npcPopOf(T.fans, T.f) : T.pop || 0) * WBK.pop); }
function heirAct(s, kid) {
  const r = s.w && s.w.P[kid.id], n = r && r.st !== 2 ? heirActN(s, r) : null; if (!n) { if (r) { heirHist(s, r, {}); heirOld(s, r); } return ''; } heirPast(s, r);
  const y = calY(s), ag = heirAg(n), ml = milSpan(s, kid), d0 = Math.min(s.t - 1, npcD0(s, n)), m = Math.max(1, s.t - d0), fw = n.fw || [], w = Math.max(n.fn || 0, fw.length);
  const o = { ag, m, pop: n.pop, fans: Math.round(Math.pow(10, NPC_FAN.a0 + n.pop * 0.03)), cut: ag ? n.cc != null ? n.cc / 100 : ag.cut : 0, left: ag && n.ce != null ? Math.max(1, n.ce - s.t) : 12, w, w1: Math.max(0, w - fw.filter(e => e[0] - r.by < 19).length), old: m > 24 || (n.aw || []).concat(r.aw2 || []).some(e => MKW.newA.includes(e[1]) || e[1] === 63) }; // old: 신인상을 받았거나 신인이 아니다
  s.fans.kr = Math.max(s.fans.kr, o.fans); const [id, t] = HEIR_AC[n.f](s, n, o); if (n.n !== kid.name) t.sn = { sur: '', given: n.n, nick: '' };
  if (id === 'actor') for (const q of fw) if (q[0] === y) heirYb(s, t, q[1], q[4], q[2], q[3]); if (id === 'variety' && n.vy && n.vy[0] === y) t.vb = [n.vy[1], n.vy[2]];
  s.tracks[id] = t; s.jpop = Object.assign({}, s.jpop, { [id]: n.pop }); s.jf = Object.assign({}, s.jf, { [id]: o.fans }); s.fame = Math.round(n.pop); heirHist(s, r, n);
  s.npc.L.splice(s.npc.L.indexOf(n), 1); delete r.tm; delete r.ys; r.st = 1;
  heirDone(s, id, m); return id;
}
function heirDone(s, id, m) {
  s.carM = Object.assign({}, s.carM, { [id]: m }); s.everSuccess = true; const nm = careerSeg(s, id); (s.carOn = s.carOn || {})[id] = { n: nm, from: s.t - m };
  coMeetJob(s, id); addLog(s, `지금 ${josa(nm, '으로')} 활동하고 있다.${m >= 12 ? ` (${Math.floor(m / 12) + 1}년째)` : ''}`, 'career');
}

// ═══════ v472 그룹 · 밴드 · 솔로 가수로 이어 하기 (17 자녀의 직업) ═══════
// 어제까지 세계의 팀이던 그 팀이 플레이어의 팀이 된다. 플레이어의 팀을 업계로 내보내는 길 (npc.js wMeOut · walbum.js waFromMe)을 거꾸로: 멤버는 세계의 그 사람 그대로, 팬 · 계약 · 낸 앨범 · 만들던 앨범 · 차트에 남은 곡 · 상은 기록 그대로
//   기록에 없는 것: 팬덤 이름은 팀 번호로 정해진 이름 (언제 봐도 같다), 팀워크는 함께한 햇수로. 업계 목록에서는 빠지고, 끝난 활동으로 남기지 않는다 (지금도 하고 있으므로)
const HEIR_TM = { idolg: 'idol', band: 'band', solo: 'solo' }, HEIR_WT = { idol: '앨범', band: '밴드 싱글', solo: '싱글' };
function heirTmN(s, r) { const n = r && r.st !== 2 && r.tm ? npcBy(s, r.tm) : null; return n && HEIR_TM[n.f] && (n.pi || []).includes(r.id) ? n : null; }
// 같은 팀의 멤버
function heirMate(s, n, id, job) {
  const r = s.w.P[id], met = `${n.f === 'band' ? '밴드' : '그룹'} 「${n.n}」`; let x = s.people[id]; if (!r || r.st === 2 || x && x.alive === false) return null;
  if (!x) { x = makeIndustry(s, job, { id, name: r.n, g: r.g, by: r.by, aff: 50, rel: '멤버', met }); wApply(s, x, r); wRealSk(s, x, r); } else { tcSyn(s, r); relTo(x, '멤버'); x.aff = Math.max(x.aff || 0, 50); x.met = x.met || met; }
  x.job = job; x.ind = true; x.hidden = false; x.contactT = s.t; delete x.wjb; for (const q of ['tm', 'ys']) delete r[q]; r.st = 1; return x;
}
// 자녀가 쓴 곡은 플레이어의 자작곡으로 (walbum.js waOwn을 거꾸로)
function heirPkMe(s, a) { for (const p of a.mk.pk) if (p.cid === s.me) { p.by = '나'; delete p.cid; } return a; }
// 이어 하기 전에 낸 곡 (e.hr — 차트): 순위를 새로 쓰면 곡 카드 · 작품 기록 · 최고 순위도 (walbum.js waLong) · 역주행을 굴릴 때의 팬 (waVz)
function heirPk(s, e, a, r) { a.peak = r; const w = (s.works || []).find(w => w.card === a), t = s.tracks[e.j]; if (w) w.note = chartText(r) + (a.wins ? ` · 음악방송 1위 ${a.wins}회` : ''); if (t && e.j !== 'idol' && (!t.bestPeak || r < t.bestPeak)) t.bestPeak = r; }
function heirHr(s, e) { const t = e.hr && e.m === 1 && trackOn(s, e.j) ? s.tracks[e.j] : null; return !t ? null : { f: e.j === 'idol' ? t.g ? groupFans(t.g) : 0 : e.j === 'band' ? t.b.f : (s.jf || {}).solo || 0, tr: t.ag ? 2 : 0 }; }
// 만들던 앨범 → 플레이어의 '이번 앨범' (album.js albKeep의 모양)
function heirAlb(s, A) {
  const o = heirPkMe(s, waToCo(s, { c: A.c, z: A.sz, s: A.sg, y: calY(s) })), T = A.sg[0], S = A.sg.slice(1), mi = T[1] === s.me;
  return { at: Math.min(s.t, A.at), q: T[3], q0: T[3], side: S.length ? S.reduce((a, g) => a + g[3], 0) / S.length : null, c: A.c, title: T[0], cid: mi ? null : T[1] || null, w: mi ? '나' : T[2], mine: mi, sub: S.filter(g => g[1] === s.me).map(g => g[0]), lyrT: false, lyrS: [], mk: o.mk, npc: 1, sz: A.sz };
}
// 앨범 · 차트 · 곡 창고 · 활동 계획을 플레이어의 팀 H로. 가장 높은 순위를 돌려준다
function heirAlbs(s, n, id, H, by) {
  const key = 'me:' + id, y0 = me(s).by, CID = {}, mk = mktOn(s) ? s.w.mk : null; let best = 0;
  if (mk) { for (const e of mk.S) if (e.o === n.id && !e.m) { if (!e.pa && e.al) CID[e.al] = e.id; Object.assign(e, { m: 1, g: key, j: id, hr: 1 }); } waYr(mk, n.id, key); } // hr: 이어 하기 전에 낸 곡 (market.js mktMonth)
  const W = (n.disc || []).map(D => { const a = heirPkMe(s, waToCo(s, D)), card = Object.assign({}, waCard(a), { by, wins: D.s1 || 0 }); if (CID[D.id]) card.cid = CID[D.id]; if (a.peak && (!best || a.peak < best)) best = a.peak; return { y: D.y, a: D.y - y0, type: id === 'idol' && D.db ? '데뷔 앨범' : HEIR_WT[id], title: a.title, by: id === 'band' ? `「${by}」` : by, sc: D.e || Math.round(D.s[0][3]), note: chartText(a.peak) + (D.s1 ? ` · 음악방송 1위 ${D.s1}회` : ''), card, sz: D.z, ev: D.e, jd: D.j, al: D.al || undefined, cl: D.cl || undefined, ff: D.ff }; });
  s.works = W.concat(s.works || []).sort((p, q) => p.y - q.y);
  for (const k in s.w.C || {}) { const c = s.w.C[k]; if (c.stk) for (const z of c.stk.songs) if (z.g === n.id) z.g = key; if (c.pg && c.pg[n.id]) { c.pg[key] = c.pg[n.id]; delete c.pg[n.id]; } if (c.dg) delete c.dg[n.id]; }
  milMv(n, H); for (const k of ['lastFull', 'lastSize', 'relT', 'cRun', 'cp']) if (n[k] != null) H[k] = n[k]; H.sig = waSig(s, n); H.aFlops = n.aFlops || 0; return best;
}
// 만들던 앨범이 나올 달을 예약한다. 다음 앨범까지 남은 달을 돌려준다 (99 만드는 중)
function heirRel(s, n, id, t) {
  const A = n.alb; if (!(A && A.sg)) return Math.max(1, A ? 1 : (n.anx != null ? n.anx : s.t) - s.t);
  const a = heirAlb(s, A), dl = Math.max(1, A.rel - s.t); t.alb = a;
  if (id === 'idol') queueEv(s, 'idol_cbres', dl, { c: a.c, debut: !!A.db, a }); else queueEv(s, id === 'band' ? 'band_relres' : 'solo_relres', dl, { q: a.q, self: a.mine, lyr: false, title: a.title, c: a.c, w: a.w, mk: a.mk, a, alb: 1, ag: t.ag || undefined }, true); return 99;
}
function heirTeam(s, kid) {
  const r = s.w && s.w.P[kid.id], n = heirTmN(s, r); if (!n) return ''; heirPast(s, r); const id = HEIR_TM[n.f], y = calY(s);
  if (n.f === 'band') npcBandPt(s, n); let ag = heirAg(n); if (!ag && id === 'idol') { n.ag = npcAgPick(s, 'idolg', '소속 없음', n); npcCtMove(s, n); ag = heirAg(n); if (!ag) return ''; } // 아이돌 그룹은 회사가 있어야 활동한다
  const d0 = Math.min(s.t - 1, npcD0(s, n)), m0 = Math.max(1, s.t - d0), Y0 = Math.floor((s.birthYear * 12 + s.birthMonth + s.t - m0) / 12), m = r.ys != null && r.ys > Y0 ? Math.max(1, Math.min(m0, s.t - heirAt(s, r.ys))) : m0 /* 나중에 들어온 멤버 */, fans = npcFans(n), M = id === 'solo' ? [] : n.pi.filter(i => i !== r.id).map(i => heirMate(s, n, i, id === 'band' ? '밴드 멤버' : '아이돌')).filter(Boolean), ids = M.map(x => x.id), N = ids.length + 1;
  const left = ag && n.ce != null ? Math.max(1, n.ce - s.t) : ag ? 12 : 0, cut = ag ? n.cc != null ? n.cc / 100 : ag.cut : 0, db = wcoNpcDebt(s, n) || 0, sn = id === 'solo' && n.n !== kid.name ? { sur: '', given: n.n, nick: '' } : undefined, C = ag ? { ag: ag.id, agN: ag.n, tier: ag.tier, mkt: ag.mkt } : { ag: null, agN: '', tier: 0, mkt: 'kr' }, dn = (n.disc || []).length;
  for (const q of ['tm', 'ys']) delete r[q]; r.st = 1; s.npc.L.splice(s.npc.L.indexOf(n), 1); if (Object.values(s.w.P).some(q => (q.h || []).some(h => h[2] === n.id))) s.w.T[n.id] = { f: n.f, n: n.n, by: n.by, ag: n.ag, pi: [], y1: y, why: 'co', fans }; /* 먼저 나간 멤버의 지난 활동이 가리키는 팀 */ let t, H, mine = fans;
  if (id === 'idol') {
    H = { tw: Math.round(Math.min(60, 20 + m0 * 0.5)), name: n.n, fandom: FANDOM_NAMES[hashN(n.id) % FANDOM_NAMES.length], members: ids, pos: assignIdolPos(s, [s.me].concat(ids)), mo: null, star: n.st || 50, f: { kr: fans, jp: 0, us: 0 }, base: 0 };
    t = Object.assign({ st: 'active', kind: 'idol', part: null, stype: null, cut, gMonths: m0 + left, months: m0, contract: m0 + left, cEnd: 0, fails: 0, rank: 0, pool: 0, team: false, prep: 0, promo: 0, cbCount: n.a0 ? Math.max(dn, Math.min(6, Math.floor(m0 / 8))) : dn, flops: n.aFlops || 0, yearBest: 0, jpDebut: false, usDebut: false, debt: Math.round(db / N), firstPay: !db, hist: [], g: H }, C); t.pos = H.pos[s.me];
    mine = fans * U.clamp(0.3 + ((kid.tal.looks * 0.4 + kid.tal.star * 0.3 + Math.max(lv(kid, 'vocal'), lv(kid, 'rap')) * 0.15 + lv(kid, 'dance') * 0.15) - 45) / 80, 0.12, 0.85) * 3 / N; // 플레이어 그룹의 앨범이 내 팬으로 이어지는 몫과 같은 식 (music.js idolRelease)
  } else if (id === 'band') {
    H = { name: n.n, members: ids, part: Object.fromEntries(ids.map(i => [i, (s.w.P[i] || {}).pt || 'vocal'])), my: r.pt || 'vocal', f: fans, tw: Math.round(Math.min(60, 20 + m0 * 0.5)) }; for (const i of ids) s.people[i].part = H.part[i];
    t = Object.assign({ st: ag ? 'signed' : 'indie', b: H, months: m, rel: dn, idle: 0, cut, cm: m, contract: ag ? m + left : 0, debt: Math.round(db / N), firstPay: !db, fromTr: false, bestPeak: null, yearBest: 0, hist: [] }, C); if (ag) t.c0 = bandC0(t); mine = fans * 0.35;
  } else {
    t = H = Object.assign({ st: ag ? 'signed' : 'indie', type: r.rap ? 'rap' : bestSoloType(s), cut, months: m, contract: ag ? m + left : 0, rel: dn, bestPeak: null, yearBest: 0, withGroup: false, fromTr: !!n.io && !!ag, debt: Math.round(db), firstPay: !db, hist: [] }, C); if (sn) t.sn = sn;
  }
  if ((n.aw || []).concat(r.aw2 || []).some(e => e[1] === MKA.C.findIndex(c => c[0] === 'new'))) t.rookie = true; // 신인상은 한 번
  s.tracks[id] = t; if (n.hz && id === 'idol') for (const [i, e] of n.hz) if (ids.includes(i) && e > s.t) (H.hz = H.hz || {})[i] = e - s.t; // 쉬고 있던 멤버
  const best = heirAlbs(s, n, id, H, id === 'solo' ? actName(s, 'solo') : n.n), nx = heirRel(s, n, id, t); if (id === 'idol') t.nextCb = nx; else { t.nextRel = nx; t.bestPeak = best || null; }
  (s.npc.deb = s.npc.deb || {})[n.f] = Y0; s.flags.musicDebutT = s.t - m0; s.flags.musicDebutY = Y0; mine = Math.round(mine);
  s.fans.kr = Math.max(s.fans.kr, mine); s.jf = Object.assign({}, s.jf, { [id]: mine }); s.jpop = Object.assign({}, s.jpop, { [id]: n.pop }); s.fame = Math.round(npcPopOf(mine, n.f)); heirDone(s, id, m); return id;
}

// 이어 하기 전에 찍은 작품이 공개됐다 (market.js mktVOpen)
function heirOpen(s, v, c) {
  const an = v.k === 'anime', id = an ? 'voice' : 'actor', t = trackOn(s, id) && s.tracks[id], sc = Math.round(v.sc); if (!t) return;
  if (an) t.jobs++; else { t.works++; if (age(s) >= 19) t.adultWorks = (t.adultWorks || 0) + 1; heirYb(s, t, v.k, sc, v.n, c[1]); }
  addWork(s, { type: MKV.K[v.k].n, title: v.n, by: c[1] ? '주연' : '조연', sc }); jpopWork(s, id, sc); addLog(s, `${MKV.K[v.k].n} ${josa(`「${v.n}」`, '이가')} 공개됐다. (${c[1] ? '주연' : '조연'})`, 'career');
}

// ═══════ v466 부모가 세운 회사가 세계에 남는다 (17 자녀의 직업) ═══════
// 사용자 (2026-12-27): "회사도 세계에 남기기". 예전에는 자녀로 이어 하면 세운 회사가 사라지고 거기 있던 사람들이 멈췄다 (내 회사와의 연결 x.co가 남아 세계의 어느 자리에도 뽑히지 않았다)
//   분야마다 (모회사 · 자회사) 세계의 빈 회사 자리 (game.js coSlots — 예비 자리 · 문 닫은 자리)를 하나 잡아 이름 · 크기 · 세운 해 그대로 열고, 맡은 회사를 돌려주는 길 (company.js hireReturn)로 사람 · 그룹 · 돈 · 평판을 넘긴다
//     그 길은 회사 하나 (분야 하나)를 보므로, 그 분야 것만 담은 회사 (T)를 잠깐 s.tracks.agency에 놓는다
//   대표: 맡겨 둔 전문 CEO → 본부장 (사업이 가장 높은 사람) → 세계의 경영인 (worldco.js wcoFill). 부모가 살아 있고 하는 일이 없으면 회장 (npc.js wPosOk own)
//   빈자리가 없으면 문을 닫는다: 그룹은 다른 회사로, 연습생은 회사 밖 지망생으로, 직원 · 크리에이터는 소속 없이
const CO_HK = { music: 'music', vidol: 'vtuber', mcn: 'mcn', video: 'prod', anime: 'ani', sf: 'sf' }; // v467: vidol
function coHandSlot(s, f) {
  const kd = CO_HK[f], q = new Set((s.w.oq || []).map(e => e[0])); if (!kd) return null;
  const L = coSlots().filter(x => { const o = x.bust && x.o && x.o.off ? wcoSlot(x.k) : null; return o && o.kd === kd && o.mk === 'kr'; });
  return L.find(x => !q.has(x.k)) || L[0] || null; // 새 회사가 들어오기로 한 자리는 나중에
}
// 자리를 연다 (game.js coOpen1과 같게 — 이름 · 크기 · 세운 해는 그대로). 돌려주는 값: 세계에서 쓰는 이름
function coHandOpen(s, t, f, x) {
  const F = t.f[f], y = calY(s), nt = U.clamp(F.tier || 1, 1, 3), y0 = f === coMainF(t) && t.founded ? t.founded : s.birthYear + Math.floor((s.birthMonth + (F.since != null ? F.since : s.t)) / 12);
  const on = coSlots().filter(z => z !== x && z.o && !z.o.off), K = on.filter(z => coBustKind(z) === coBustKind(x) && (!x.o.mkt || z.o.mkt === x.o.mkt)), conOf = M => [...new Set(M.map(z => z.o.con).filter(Boolean))];
  let nm = coFName(t, f); if (on.some(z => z.get() === nm)) nm += ` ${y0}`; // 세계에 같은 이름의 회사가 있으면
  let cons = conOf(K.filter(z => z.o.tier === nt)); if (!cons.length) cons = conOf(K);
  const con = x.o.kind === 'sf' ? sfConPick(on) : cons.length ? U.pick(cons) : x.o.con, pr = x.o.plan != null && CO_PLAN[nt], md = { con, tier: nt }; if (pr) md.plan = U.int(pr[0], pr[1]);
  delete coOffMap(s)[x.k]; x.o.off = 0; (s.coNames = s.coNames || {})[x.k] = nm; (s.coMod = s.coMod || {})[x.k] = md; x.set(nm); x.o.con = con; if (pr) x.o.plan = md.plan; coTierApply(x.k, x.o, nt); coProdCo();
  if (s.coGone) s.coGone = s.coGone.filter(n => n !== nm); if (s.w.oq) s.w.oq = s.w.oq.filter(e => e[0] !== x.k);
  const c = s.w.C[x.k] = wcoRec(s, x.k, y, true); delete c.nw; c.y0 = y0; c.td = coFieldTd(s, t, f) || c.td; WCO_TDC = null; return nm;
}
// 그 분야 것만 담은 회사
function coHandT(t, s, f, nm) {
  const kf = x => coXF(x) === f, M = ids => (ids || []).filter(id => { const x = s.people[id]; return x && x.co && kf(x); });
  return Object.assign({}, t, { name: nm, main: f, f: { [f]: t.f[f] }, tr: M(t.tr), groups: t.groups.filter(g => coGF(g) === f), staff: (t.staff || []).filter(id => { const x = s.people[id]; return x && x.co && coStaffF(t, x) === f; }),
    crs: f === 'mcn' ? (t.crs || []).slice() : [], vw: f === 'video' ? t.vw || [] : [], aw: f === 'anime' ? t.aw || [] : [], squads: (t.squads || []).filter(q => M(q.ids).length), rooms: f === coMainF(t) ? t.rooms : t.f[f].rooms || {}, bld: f === coMainF(t) ? t.bld : t.f[f].own ? t.f[f].bld : null });
}
// 대표를 먼저 앉힌다: 전문 CEO → 본부장 가운데 사업이 가장 높은 사람. 앉은 사람
function coHandCeo(s, T, f, k) {
  const y = calY(s), C = coCeo(T, f), yr = m => y - Math.max(0, Math.floor((s.t - (m != null ? m : s.t)) / 12)), ok = x => { const r = x && x.alive !== false ? wReg(s, x) : null; return r && !r.ps && !r.sj && !r.tm && !r.sct ? r : null; };
  let x = ceoP(s, C), r = ok(x), y0 = C ? yr(C.since) : y, hd = 0; if (C) coCeoGone(s, T, true, f);
  if (!r) { const L = coP(s, T.staff).filter(q => q.co.hdv && ok(q)).sort((a, b) => lv(b, 'biz') - lv(a, 'biz')); x = L[0]; r = ok(x); y0 = y; if (r) { hd = 1; dvHdOff(s, T, x); for (const e of T.f[f].dvs || []) if (e.hd === x.id) e.hd = null; T.staff = T.staff.filter(id => id !== x.id); x.co = null; } }
  if (!r) return null; if (r.ij != null) wInstEnd(r, y); if (r.ag && !r.tk) return null; delete r.st; wcoSit(s, k, 'ceo', r, y0); if (hd) s.w.C[k].cf = r.id; /* v491: 취임하면 본부장으로 돌아간다 */ return x;
}
// ── v467 버츄얼 기획사: 데뷔한 기수는 그 회사의 기수 명단 (npc.js s.w.vr) 그대로 — 기수 · 데뷔한 해 · 활동명 · 구독자. 연습생과 데뷔 전 기수는 그 회사가 약속한 지망생 (r.pw — 다음 기수 npc.js vrNew의 앞줄) ──
//   회사가 문을 닫으면 (k 없음) 데뷔한 사람은 활동을 접고, 연습생은 회사 밖 지망생으로
//   v502: '0기' (g.v0 — 취임할 때 받은 업계 버튜버)는 그 회사 소속의 업계 버튜버로 돌아간다 (문을 닫으면 소속 없이)
//   P: 떠나는 멤버만 (company.js coDisband · coRenewEach — 졸업하거나 재계약하지 않으면 소속 없는 업계 버튜버로)
function coHandV0(s, g, ag, P) {
  const y = calY(s); if (!npcOn(s)) return false;
  for (const x of P || coP(s, g.members)) {
    const r = x.alive === false ? null : wReg(s, x); if (!r || r.tm || r.st === 2) { x.co = null; continue; } if (r.ij != null) wInstEnd(r, y); delete r.st; delete r.ly;
    const C = x.co, dy = C.vy != null ? C.vy : g.debutY || y, n = npcMake(s, 'vtuber', y - dy < WM.rk, { n: coVName(x), g: x.g, by: x.by, mb: null, pi: [x.id], sk: Math.round(U.clamp(tpLv(r, TP.sk.vt), 1, 100)), st: Math.round(x.tal.star || 45), ag, ys: dy, dy });
    npcCtMove(s, n); mktBNpcMe(s, n, { subs: C.subs, peak: C.peak }); x.co = null; x.job = '버튜버'; x.ind = true;
  }
  return true;
}
function coHandVt(s, T, k) {
  const w = s.w, y = calY(s), id = k ? k.slice(3) : null, ids = [], tr = new Set(T.tr), DG = []; let G = 0; vrEnsure(s);
  for (const g of T.groups) {
    if (g.kind !== 'vt') continue; if (g.v0 && coHandV0(s, g, k ? wcoSlot(k).n : '소속 없음')) continue; if (!g.debuted) { for (const i of g.members) tr.add(i); continue; }
    const n = g.gen || 1; G = Math.max(G, n); DG.push([n, g.debt || 0]);
    for (const x of coP(s, g.members)) {
      const r = x.alive === false ? null : wReg(s, x), ok = r && k && !r.va && !r.tm && !r.ps && !r.sj && !r.sct && !r.ag; if (!r) continue; if (r.ij != null) wInstEnd(r, y);
      if (ok) { delete r.st; delete r.ly; Object.assign(r, { va: id, vg: n, vy: g.debutY || y, vn: coVName(x), sb: Math.round(x.co.subs || 0) }); if (x.co.d3) r.v3d = 1; else delete r.v3d; ids.push(r.id); }
      x.job = ok ? '버츄얼 아이돌' : '전 버츄얼 아이돌'; x.ind = true; x.co = null;
    }
  }
  for (const x of coP(s, [...tr])) { if (x.alive === false || !tpOn(s)) continue; const r = tpFromP(s, x, 'vt', null, null, null); cuDel(r); if (k) { pdgPw(s, r, k, 'vt'); if (kidOwn(x)) r.hb = [id, x.co.since != null ? x.co.since : s.t]; /* v471 */ } x.co = null; x.job = '버츄얼 지망생'; }
  T.tr = []; T.groups = T.groups.filter(g => g.kind !== 'vt'); if (!k) return;
  G = Math.max(G, (T.gen || {}).vidol || 0); const v = vrRate(wcoSlot(k).t), VD = {}; for (const g of DG) if (g[1] > 0) VD[g[0]] = Math.round((VD[g[0]] || 0) + g[1]); w.vr[id] = ids; w.vgn[id] = G; (w.vc = w.vc || {})[id] = G ? { g0: G, r: v, y0: y, h: 1 } : { g0: 0, r: v, y0: y + 1 - (1 + 1e-6) / v, h: 1 }; // h: 넘겨받은 회사 — 명단이 비어도 처음 채우지 않고 새 기수를 뽑는다 (npc.js vrYear)
  if (w.vrPol) delete w.vrPol[id]; if (w.vrRel) for (const q of Object.keys(w.vrRel)) if (q.split('|').includes(id)) delete w.vrRel[q];
  return Object.keys(VD).length ? VD : null; // 기수마다 다 돌려받지 못한 제작비 (worldco.js c.vd)
}
// ── v467 만들던 작품 (company.js hireReturn — 맡은 제작사를 돌려줄 때도. 예전에는 사라졌다): 세계 제작사의 작품 (market.js mk.V)으로 옮겨 그 회사가 이어서 낸다 ──
//   앞: 넘기기 전에 목록을 뗀다 (결과를 기다리는 작품도). 웹드라마 · 웹 애니는 세계 회사가 내지 않아 지금 끝까지 셈한다 (남은 제작비 · 플랫폼 수입)
function coHandPj(s, t) {
  const out = []; if (!t.f.video && !t.f.anime) return out;
  for (const [f, L, ev] of [['video', t.vw, 'co_vres'], ['anime', t.aw, 'co_ares']]) {
    if (!t.f[f]) continue; const Q = (s.queue || []).filter(q => q.id === ev && q.d && q.d.pj && q.d.sc == null); if (Q.length) s.queue = s.queue.filter(q => !Q.includes(q));
    for (const pj of (L || []).concat(Q.map(q => Object.assign({}, q.d.pj, { stage: 'post', left: 0, waitN: 0 })))) {
      if (pj.kind !== 'web') { out.push([f, pj]); continue; }
      const D = DISTRIBUTORS.filter(d => d.ch === 'web').sort((a, b) => a.tier - b.tier)[0], P = pj.dist ? pj : Object.assign({}, pj, { dist: D && D.id }); if (!P.dist) continue;
      const sc = U.clamp((f === 'anime' ? coAScore : coVScore)(s, t, P, true), 0, 100), rest = Math.max(0, coPjC(pj) - (pj.paidB || 0)); if (rest) coOut(t, rest, '제작비', f); coIn(t, (f === 'anime' ? coARev : coVRev)(s, t, P, sc).total, '플랫폼 수입', f);
    }
  }
  return out;
}
//   뒤: 사람들이 세계로 돌아간 다음 그 회사 (cn)의 작품으로. 완성할 때 남은 제작비 v.rm만 낸다 (worldco.js wcoWorkCost). 계약금 · 출연료 v.pu는 이미 냈다
function coHandWork(s, cn, L) {
  if (!L.length || !mktVOn(s) || !wcoKeyOf(cn)) return; const mk = mktEnsure(s); if (!mk.V) mk.V = [];
  const rec = id => { const x = s.people[id === 'me' ? s.me : id]; return x ? wReg(s, x) : null; }, rid = id => (rec(id) || {}).id || null;
  for (const [f, pj] of L) {
    const an = f === 'anime', k = an ? 'anime' : pj.kind; if (!MKV.K[k]) continue;
    const v = { id: 'w' + (mk.vc = (mk.vc || 0) + 1).toString(36), k, n: pj.title, g: pj.genre, q: Math.round(U.clamp(pj.q || 45, 20, 98)), lv: pj.lvl || 0, d: rid(pj.dir), t0: pj.t0 != null ? pj.t0 : s.t, cn };
    if (an) { v.ak = pj.kind; const A = [pj.key].concat(pj.team || []).map(rid).filter(Boolean); if (A.length) v.a = A; } else if (!pj.lic && !pj.wbId && rid(pj.writer)) v.wr = rid(pj.writer);
    if (!an && k === 'film' && pj.dist && DIST[pj.dist].ch === 'ott') v.ot = 1; if (pj.dump) v.dump = 1; if (pj.pq) v.pq = pj.pq;
    v.rm = Math.max(0, Math.round(coPjC(pj) - (pj.paidB || 0))); v.pu = Math.round(pj.up || 0); if (pj.prL != null) v.prW = [Math.max(0, pj.prL), pj.prW || 0]; /* 고른 홍보와 이미 쓴 홍보비 */ if (pj.sm) v.sm = pj.sm;
    const sf = pj.stage === 'shelf', K = (an ? A_KIND : V_KIND)[pj.kind]; v.sh = s.t + (pj.stage === 'prep' ? pj.left + pj.shootN : pj.stage === 'shoot' ? pj.left : 0);
    if (sf) { v.sk = pj.sk != null ? pj.sk : s.t; v.at = s.t + 1 + MKSL.ld[mktVSk(v)]; } else { v.at = s.t + Math.max(1, coPjLeft(pj, K)); if (pj.dist) v.di = pj.dist; }
    v.c = coVCast(pj).map(c => { const r = rec(c.id), n = r && s.npc.L.find(n => n.f === MKV.K[k].f && n.pi && n.pi[0] === r.id); if (r && !n) r.vc = 1; return r ? n ? [r.id, c.role === 'lead' ? 1 : 0, n.id] : [r.id, c.role === 'lead' ? 1 : 0, 0, r.n] : null; }).filter(Boolean);
    mk.V.push(v);
  }
}
// 낸 작품 (최근 셋 해)은 그 회사의 최근 작품으로 (worldco.js c.wk — 1월 평가의 빈 회사도 이것을 센다. 맡은 회사는 낼 때마다 적혔다)
function coHandDone(s, t, f, k) {
  const c = s.w.C[k], an = f === 'anime', y = calY(s); if (!c || !(an || f === 'video')) return;
  for (const e of ((an ? t.adone : t.vdone) || []).filter(e => e.kind !== 'web' && y - e.y <= 2)) { const w = [e.y, an ? 'a' + e.kind : e.kind, e.title, null, e.sc >= MKV.big ? 2 : e.sc >= MKV.hit ? 1 : 0, '']; if (e.ot) w.push(0, 2); wcoWkPush(c, w); }
}
// 학교 제휴: 내 회사 열쇠 (school.js 'me:번호')를 새 자리로 — 기간 · 실적 그대로
function schPaRekey(s, a, b) {
  if (!schOn(s)) return; const A = schPaAuId(a), B = schPaAuId(b);
  for (const id in s.w.S) { const sc = s.w.S[id]; if (sc.pa) sc.pa = sc.pa.map(k => k === a ? b : k); if (sc.pm && sc.pm[a]) { sc.pm[b] = sc.pm[a]; delete sc.pm[a]; } for (const e of sc.ph || []) if (e[2] === a) e[2] = b; for (const e of sc.au || []) if (e[2] === A) e[2] = B; }
}
// 이어 하기 (family.js continueAs — npcCarry 앞). own: 부모가 살아 있어 회장으로 남을 수 있다. 돌려주는 값: [{ f, n 이름, k 자리 (문을 닫았으면 null), ceo 이름, own }]
function coHandover(s, own, tp) { // tp: 새 최대 주주 (v491 — 대표에서 물러날 때. shtop.js shLose)
  const t = coOn(s) ? coT(s) : null, out = [], why = tp ? '최대 주주가 바뀜' : '자녀에게 넘김'; if (!t || t.hire || t.st !== 'active' || !wcoEnsure(s)) return out;
  const main = coMainF(t), y = calY(s), fs = coFields(t).sort((a, b) => (b === main) - (a === main)), X = {};
  for (const f of fs) { const x = coHandSlot(s, f); if (x) X[f] = [x.k, coHandOpen(s, t, f, x)]; }
  //   문을 닫는 분야의 보증금과 남은 돈은 남는 회사로, 다 닫으면 주주에게 (shares.js shLiq). 닫는 회사의 빚은 사라진다 (company.js coClose와 같게)
  const to = X[main] ? main : fs.find(f => X[f]), into = to || main;
  for (const b of coBlds(t)) { const B = coBldB(t, b); if (!X[b] && B && B.dep > 0) { coIn(t, B.dep, '사옥 보증금 돌려받음', b); B.dep = 0; } }
  for (const f of fs) if (!X[f] && f !== into) { const F = t.f[f], v = Math.max(0, F.money || 0); F.money = 0; t.f[into].money = (t.f[into].money || 0) + v; }
  coSync(t); if (!to) { if (t.money > 0) out.tx = shLiq(s, t); t.f[into].money = 0; coSync(t); }
  for (const f of fs) {
    const nm0 = coFName(t, f), mk = t.f[f].meId ? 'me:' + t.f[f].meId : null, e = { f, n: X[f] ? X[f][1] : nm0, k: X[f] ? X[f][0] : null }; out.push(e);
    if (!e.k) { coChMine(s, t, f, why); if (mk) schPaGone(s, mk, nm0); }
    if (f === 'label') for (const g of t.groups.slice()) if (coGF(g) === f) lbRelease(s, t, g, why, true);
    const RP = e.k ? coRsPack(s, t, f) : null, T = coHandT(t, s, f, e.k ? e.n : `${nm0} ∅`); T.rsP = RP; /* v482: 함께 쓰던 사옥의 연구실까지 */ const P = coP(s, T.tr.concat(T.staff, ...T.groups.map(g => g.members))), st = new Set(T.staff), cx = e.k ? null : ceoP(s, coCeo(T, f)); if (cx) P.push(cx); s.tracks.agency = T;
    if (f === 'vidol') for (const x of P) if (x.co && !st.has(x.id)) x.job = x.co.gid ? '전 버츄얼 아이돌' : '전 연습생';
    try {
      if (e.k) { const x = tp && f === to && shHandTop(s, T, f, e.k, tp) || coHandCeo(s, T, f, e.k); if (x) e.ceo = x.name; } else coCeoGone(s, T, true, f);
      if (CO_ANR_FS.includes(f) && !e.k) coStkGone(s, T, f);
      const VD = f === 'vidol' ? coHandVt(s, T, e.k) : null; if (e.k) coHandDone(s, t, f, e.k); // v467
      hireReturn(s, T, e.k && f === 'mcn' ? e.k.slice(3) : null); if (VD && e.k) s.w.C[e.k].vd = VD;
    } finally { s.tracks.agency = t; }
    if (e.k && mk) schPaRekey(s, mk, e.k);
    for (const x of P) { // 새 자리를 얻지 못한 사람: 연결을 끊고 일 없는 세계 사람으로
      if (x.co) { if (st.has(x.id)) x.job = `전 ${coStaffN(x)}`; else x.job = x.co.kind === 'vt' ? '전 버츄얼 아이돌' : '전 연습생'; x.co = null; }
      const r = x.alive !== false && (st.has(x.id) || x === cx) ? wReg(s, x) : s.w.P[x.id]; if (r && r.st == null && !r.ps && !r.sj && !r.tm && !r.ag && !r.sct && !r.va && !r.yc && !(tpOn(s) && s.tp.L.some(q => q.id === x.id))) { r.st = 1; r.ly = y; if (st.has(x.id) && !/^전 /.test(x.job || '') && !milOn(s, x.id, x)) x.job = `전 ${x.job}`; }
    }
    if (e.k) { const c = s.w.C[e.k]; if (warOn(wcoSlot(e.k)) && !c.stk) c.stk = { last: s.t, seq: 0, songs: [], rec: null }; if (!e.ceo && c.ceo && s.w.P[c.ceo]) e.ceo = srNm(s.w.P[c.ceo]); }
  }
  const m = out.find(e => e.f === to), p = me(s), r = m && own ? wReg(s, p) : null;
  if (r && r.st !== 2 && !r.tm && !r.ps && !r.sct && !r.sj && !r.va && !r.yc && y - r.by < WP.oe) { m.own = wcoSlot(m.k).t > 1 ? '회장' : '창업자'; (s.w.wo = s.w.wo || {})[m.n] = r.id; r.ps = [y, m.own, 'biz', 'own', m.n]; delete r.st; delete r.ly; }
  shHandSh(s, t, out, to); // v491 · v492: 자녀에게 넘길 때도 주주 그대로 (상속은 family.js continueAs에서)
  t.tr = []; t.groups = []; t.staff = []; t.crs = []; t.vw = []; t.aw = []; t.squads = []; t.st = 'ended'; t.closed = y; return out;
}
// 새 인생의 기록 (family.js continueAs 끝)
function coHandLog(ns, L, old) {
  const w = old.g === '여' ? '엄마' : '아빠', o = L.find(e => e.own && ((ns.w && ns.w.wo) || {})[e.n] === old.id); /* v499: 자녀가 이어 하면서 바로 취임했으면 회장 자리는 끝났다 */ if (o) old.job = o.own;
  //   v499: 이어 하면서 바로 취임한 회사는 취임 기록이 대신한다 (물러난 대표가 운영한다고 적혔다)
  const T = coOn(ns) && !coT(ns).hire ? coT(ns) : null, my = n => !!T && coFields(T).some(f => coFName(T, f) === n);
  for (const e of L) if (e.k && !my(e.n)) addLog(ns, `🏢 ${w}${jo(w, '이가')} 세운 「${e.n}」${jo(e.n, '은는')} ${e.ceo ? `${e.ceo}${jo(e.ceo, '이가')} 대표를 맡아` : '새 대표가'} 운영한다.${e === o ? ` ${w}${jo(w, '은는')} ${e.own}${jo(e.own, '으로')} 남았다.` : ''}`, 'career');
  const G = L.filter(e => !e.k && e.f !== 'label'); if (G.length) addLog(ns, `🏢 ${w}${jo(w, '이가')} 세운 ${G.map(e => `「${e.n}」`).join(' · ')}${jo(G[G.length - 1].n, '은는')} 문을 닫았다.`, 'career');
}
