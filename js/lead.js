// ───── v391 (14-9): 팀장 자리 — 비어야 올라가고, 팀이 잘되면 팀장도 위로 간다 (기획-v391.md) ─────
// 사용자 (2026-12-22): "애초에 팀장 자리가 비었을 때만 플레이어가 올라갈 수 있게 하고 / 플레이어가 잘해서 팀 성과가 오르면 자연스럽게 팀장이 승진하든지 다른 좋은 회사에서 스카웃 제의를 받든지 등등 할 수 있도록 좀 해줘"
//   · "플레이어가 잘 해도 4년만에 팀장 다는 건 웃기긴 함 … 잘해도 5~8년 정도로 맞춰줘. 평균은 7~12년도 나쁘지 않을듯"
// 팀장 자리 (g): 합친 팀 — mk 마케팅 (c.mk) · hh 캐스팅 (c.hh) · sg 섭외 (c.sg) · al A&R (c.anr[0]) · tr 트레이닝 (c.trl — 회사에 한 명. 음악 · 버츄얼 기획사)
//   따로 만든 팀 (연기 트레이너 · 편집자 · 애니메이터 — work.js s.coTeam · mcn.js s.mcnCo의 lead)은 플레이어가 다니는 회사에만 있다
// 플레이어가 팀장이면 그 칸은 비어 있다. 저장하지 않고 직업 (s.tracks)에서 그때그때 읽는다 (ldHold — 그만두는 길이 많아 '자리 내놓기'를 부르는 식이면 하나만 놓쳐도 팀장이 둘이 된다)
// 자리가 비면 (ldFix): 자격을 갖춘 플레이어와 팀 동료를 실력 + 근속으로 견준다 → 플레이어가 앞서면 제안 창 (emp_lead), 아니면 동료가 앉는다.
//   동료가 회사가 바라는 실력에 gap 넘게 못 미치면 open달까지 밖에서도 찾는다 (c.vc[g] 찾기 시작한 달력 달 — 구직활동에 '팀장 공석')
// v392 직급: 사원 → 대리 → 팀장 (본부장은 v393). 사용자 (2026-12-22): "직급을 사원->대리->팀장->본부장으로 세분화하고"
//   대리는 자리 제한이 없다 (경력 · 지금 회사 · 업무 평가). 저장하는 것은 대리 (t.jr) · 팀장 (t.lead)뿐이고, 직급은 ldRkN 한 곳에서만 읽는다
//   마케터도 다른 다섯 직업처럼 팀장은 t.lead — 업계 등급 (t.tier, marketer.js MK_TIERS)과 따로다
// 숫자는 첫 어림 (14-11에서 맞춤). 팀장이 되기까지 (사용자 5~8년 · 7~12년)는 dev/bot/t_lead.js로 잰다
const LD = {
  rq: { trainer: 55, acttrainer: 55 }, yr: 5, up: 1.1, no: 12,          // 팀장 후보: 그 일 경력 (해) · 자격이 되는데 자리가 차 있을 때 월급 · 거절하면 다시 묻지 않는 달
  jr: { yr: 2, cur: 1, rep: 15, min: 40, sal: 1.1, a: 32 }, // 대리: 그 일 경력 (해) · 지금 회사 (해) · 업무 평가는 팀장 문턱보다 이만큼 아래 (적어도 min) · 월급 · 세계 직원은 이 나이면 대리 (ldRkW)
  mk: { tier: 3, pts: 50 },        // 마케팅 팀장 후보: 업계 등급 (시니어 마케터) · 쌓은 성과
  down: { marketer: 30 },          // 팀장에서 내려오는 업무 평가 (그 밖은 musicstaff.js LEAD_DOWN 40)
  gap: 6, open: 3,                 // 밖에서도 찾는 문턱 · 달
  ten: [1.2, 10], rep: 0.6,        // 겨루기: 근속 한 해마다 · 끝 · 플레이어의 업무 평가가 문턱을 넘은 만큼
  sc: { a: 58, yr: 2, gap: 8, rep: -10, p: [0.1, 5], other: 0.35 }, // 스카우트: 나이 · 옮긴 지 · 모자라도 되는 실력 · 같은 크기면 평판이 이만큼 낮은 곳까지 (비슷한 회사) · 눈에 띄는 무게 (앞 + 뒤 × 성과³) · 다른 업종 마케터 · 인사
  yes: { t: 0.5, r: 0.35, mem: -0.35, ten: -0.45, bad: 0.35, tr: 0.2, aff: -0.25, k: 3, b: 0.25 }, // 제의받은 팀장의 답
  ceo: { yr: 3, in: [0.8, 0.8], out: [0.5, 0.8] }, // 대표 승계: 근속 · 안 · 밖 팀장의 값 (사업 곡선 × (앞 + 뒤 × 성과²))
  co: [0.05, 0.42],                // 따로 만든 팀의 팀장이 한 해에 옮길 가능성 (앞 + 뒤 × 성과²)
  star: 7, spin: 2.5, try: 0.5,    // 아주 잘되는 팀의 팀장: 한 해에 더 큰 회사가 먼저 데려가려 할 가능성 (× 성과⁴) · 새 회사가 생길 때 직접 차릴 가능성 (× 성과⁴ — worldco.js wcoFoundPick) · 팀원을 뽑을 때 다른 회사 팀장도 찾아보는 가능성
  hot: 0.6,                        // 플레이어가 있는 팀의 성과: 플레이어 업무 평가의 몫
};
const LD_G = { mk: 'marketer', al: 'anr', tr: 'trainer' }, LD_KG = { marketer: 'mk', anr: 'al', trainer: 'tr' }, LD_CO = ['acttrainer', 'editor', 'animator'], LD_ALL = ['marketer', 'anr', 'trainer'].concat(LD_CO);
const LD_N = { marketer: '마케팅 팀장', anr: 'A&R 팀장', trainer: '트레이닝 팀장', acttrainer: '연기 트레이너 팀장', editor: '편집팀장', animator: '작화팀장' };
const LD_MEM = { marketer: '마케터', anr: '담당자', trainer: '트레이너', acttrainer: '연기 트레이너', editor: '편집자', animator: '원화 애니메이터' };
const LD_GN = { mk: '마케팅 팀장', hh: '캐스팅 디렉터', sg: '섭외 매니저', al: 'A&R 팀장', tr: '트레이닝 팀장', ceo: '대표' }, LD_TN = { mk: '마케팅팀', hh: '캐스팅 디렉터', al: 'A&R팀', tr: '트레이너팀' };
// 옮기는 동안만 쓰는 값: 어디로 · 왜 (worldco.js wcoOut · npc.js tpTrEnd가 팀장이 나갔다고 알릴 때 — ldLeft)
let LD_TO = null, LD_HOW = null;

// ── 플레이어 ──
// 그 직원 일을 하는 중인가 (복무 중에는 세계에서 자리를 지키지 않는다 — A&R 팀원 칸만 t.seat가 지킨다)
function ldMe(s, kind) { const t = s.tracks && s.tracks[kind]; return t && t.st === 'active' && !s.army && !((kind === 'editor' || kind === 'animator') && t.mode !== 'emp') ? t : null; }
function ldIsLead(s, kind) { const t = ldMe(s, kind); return !!t && !!t.lead; }
// 다니는 세계 회사의 열쇠 (합친 팀)
function ldKey(s, kind) { const t = s.tracks[kind]; if (kind !== 'marketer') return t.ag ? 'ag:' + t.ag : null; const c = typeof coByKey === 'function' ? coByKey(t.ag) : null; return c ? wcoKeyC(s, c.n) : null; }
function ldAt(s, kind, k) { return !!ldMe(s, kind) && wcoOn(s) && !wcoMine(s, k) && ldKey(s, kind) === k; }
// 그 일을 해 온 달 수 (지난 경력 + 지금)
function ldMon(s, kind, t) { return empExpMonths(s, kind) + (t.months || 0); }
// 팀장이 될 업무 평가: 70, 반기마다 천천히 오르는 트레이너 둘은 55 (봇: 트레이너의 평가가 70을 넘기까지 가운데 값 9.5년 — A&R은 5년), 마케터 40
function ldRq(kind) { return kind === 'marketer' ? 40 : LD.rq[kind] || LEAD_UP; }
function ldDown(kind) { return LD.down[kind] || LEAD_DOWN; }
// ── 직급 (v392) ──
function ldRkN(t) { return t.lead ? '팀장' : t.jr ? '대리' : '사원'; }
function ldJrRq(kind) { return Math.max(LD.jr.min, ldRq(kind) - LD.jr.rep); }
// 경력직은 처음부터 대리로 (그 일을 yr년 넘게 했거나 팀장을 해 봤다)
function ldJrHire(s, kind) { return LD_ALL.includes(kind) && (empExpMonths(s, kind) >= LD.jr.yr * 12 || !!(s.tracks[kind] || {}).everLead); }
// 채용 · 입사 글에 쓰는 직급: '팀장으로 ' · '대리로 ' · ''
function ldAs(n) { return n && n !== '사원' ? josa(n, '으로') + ' ' : ''; }
function ldHireN(s, kind, d) { return d.lead ? '팀장' : ldJrHire(s, kind) ? '대리' : '사원'; }
// 달마다: 사원 → 대리 (자리 제한이 없고 창도 없다 — 기록 한 줄)
function ldJr(s, kind, t) {
  if (t.jr) return;
  if (t.lead) { t.jr = 1; return; }
  if (ldMon(s, kind, t) < LD.jr.yr * 12 || (t.months || 0) < LD.jr.cur * 12 || t.rep < ldJrRq(kind)) return;
  t.jr = 1; t.sal = Math.round(t.sal * LD.jr.sal / 1e4) * 1e4; t.salBase = Math.round((t.salBase || t.sal) * LD.jr.sal / 1e4) * 1e4;
  addLog(s, `${t.agN}에서 대리로 승진했다. 월급이 ${fmtWon(t.sal)}으로 올랐다.`, 'good');
}
// 그 직장 팀의 직원 일 (work.js coTeamItems)
function ldTkKind(tk) { const [key, id] = coSplit(tk); return { mk: 'marketer', anr: 'anr', ed: 'editor', key: 'animator', tr: coKindOf(key) === 'actor' ? 'acttrainer' : 'trainer' }[id] || null; }
// 세계 직원의 직급 (저장하지 않는다): 그 일을 해 온 햇수 — 지난 일 (r.th)과 지금 자리. tr: 트레이너 (r.tk · r.ty). LD.jr.a살이 넘은 사람은 경력직이라 처음부터 대리
function ldRkW(s, r, tr) {
  if (!r) return '사원';
  const y = calY(s), k = tr ? r.tk : r.ps && r.ps[2], y0 = tr ? r.ty : r.ps && r.ps[0]; let n = y0 == null ? 0 : y - y0;
  for (const e of r.th || []) if (e[3] === k && (tr ? e.length === 4 : e.length === 5)) n += Math.max(0, e[1] - e[0]);
  return n >= LD.jr.yr || y - r.by >= LD.jr.a ? '대리' : '사원';
}
// 팀장이 될 자격: 경력 yr년 + 업무 평가 ldRq (마케터는 시니어 마케터 + 성과 LD.mk. 팀장을 해 본 사람은 성과를 다시 쌓지 않아도 된다)
function ldReady(s, kind) {
  const t = ldMe(s, kind); if (!t || ldIsLead(s, kind) || ldMon(s, kind, t) < LD.yr * 12) return false;
  return t.rep >= ldRq(kind) && (kind !== 'marketer' || !!t.everLead || t.tier >= LD.mk.tier && t.pts >= LD.mk.pts);
}
// 플레이어의 그 일 실력 (동료와 같은 눈금 — ldSk)
function ldMySk(s, kind) {
  const p = me(s), t = s.tracks[kind];
  return kind === 'marketer' ? lv(p, 'biz') : kind === 'anr' ? lv(p, 'scout') * EAR_W + lv(p, 'compose') * (1 - EAR_W) : kind === 'trainer' ? teachLv(p, t.k || 'vocal') : lv(p, { acttrainer: 'acting', editor: 'edit', animator: 'art' }[kind]);
}
function ldTen(y) { return Math.min(LD.ten[1], Math.max(0, y) * LD.ten[0]); }
function ldMyV(s, kind) { const t = s.tracks[kind]; return ldMySk(s, kind) + ldTen((t.months || 0) / 12) + Math.max(0, (t.rep - ldRq(kind)) * LD.rep); }
// 팀 성과에 들어가는 플레이어 몫 (0~1): 업무 평가
function ldMyP(t) { return U.clamp((t.rep - 40) / 60, 0, 1); }
// 이 자리를 세계가 채우지 않는다: 플레이어가 팀장이거나 제안 창에 답하기 전 (t.lo — 물은 달. 두 달 넘게 답이 없으면 푼다)
function ldHold(s, k, g) { const kind = LD_G[g]; if (!kind || !ldAt(s, kind, k)) return false; const t = s.tracks[kind]; return ldIsLead(s, kind) || (t.lo != null && s.t - t.lo <= 2); }

// ── 세계 회사의 팀장 자리 ──
function ldSeats(k, sl) { const L = wcoSeatsOf(sl).filter(x => x !== 'ceo'); if (warOn(sl)) L.push('al'); if ((sl.kd === 'music' || sl.kd === 'vtuber') && k.startsWith('ag:')) L.push('tr'); return L; }
function ldTop(s, k, g) { const c = s.w.C[k]; return !c ? null : g === 'al' ? (c.anr || [])[0] || null : g === 'tr' ? c.trl || null : c[g] || null; }
function ldTrs(s, k) { const id = k.slice(3), M = s.tp && s.tp.at && s.tp.at[id], o = []; if (M) for (const tk of Object.keys(M)) for (const i of tpTrIds(M, tk)) { const r = s.w.P[i]; if (r && r.ag === id && r.tk === tk && r.st !== 2 && tpTrOk(s, r)) o.push(i); } return o; }
function ldTeam(s, k, g) { const c = s.w.C[k], h = ldTop(s, k, g); return (g === 'al' ? (c.anr || []).slice(1) : g === 'tr' ? ldTrs(s, k) : c[WCO_TX[g]] || []).filter(id => id && id !== h && wcoAlive(s, id)); }
function ldSk(s, id, g) { const r = s.w.P[id]; return !r ? 0 : g === 'al' ? warLv(s, id) : g === 'tr' ? tpTeach(r, r.tk) : wcoLv(s, id, WCO_J[g].k); }
function ldYrs(s, id, g) { const r = s.w.P[id], y = r && (g === 'tr' ? r.ty : r.ps && r.ps[0]); return y == null ? 0 : calY(s) - y; }
function ldV(s, id, g) { return ldSk(s, id, g) + ldTen(ldYrs(s, id, g)); }
// 그 회사가 팀장에게 바라는 실력
function ldStd(s, k, g) { const t = wcoSlot(k).t; return g === 'al' ? coRoleVals(t, 0).lv - 12 : g === 'tr' ? coStaffLE(t, 'trainer') : WCO_J[g].L[t]; }
function ldSit(s, k, g, id) {
  const c = s.w.C[k], r = s.w.P[id];
  if (g === 'al') { const A = c.anr, i = A.indexOf(id); if (i > 0) A[i] = null; warSit(s, k, 0, r, r.ps[0]); }
  else if (g === 'tr') c.trl = id;
  else { const x = WCO_TX[g]; c[g] = id; c[x] = (c[x] || []).filter(i => i && i !== id); if (!c[x].length) delete c[x]; }
}
function ldVcOff(c, g) { if (c && c.vc) { delete c.vc[g]; if (!Object.keys(c.vc).length) delete c.vc; } }
// 비어 있는 팀장 자리를 본다 (정해진 셈만 — 카드를 여는 화면에서도 불린다). 여러 번 불러도 같다
function ldFix(s, k, g) {
  const c = s.w.C[k]; if (!c || wcoMine(s, k)) return;
  if (g === 'tr' && c.trl && !ldTrs(s, k).includes(c.trl)) c.trl = null;
  if (ldTop(s, k, g)) { ldVcOff(c, g); return; }
  if (ldHold(s, k, g)) { ldVcOff(c, g); return; }
  let b = null, bv = -1;
  for (const id of ldTeam(s, k, g)) { const v = ldV(s, id, g); if (v > bv) { b = id; bv = v; } }
  //   처음 정하는 트레이닝 팀장 (세계를 만들 때 · 하던 저장): 찾지 않고 바로
  if (g === 'tr' && c.trl === undefined) { if (b) { ldSit(s, k, g, b); return; } c.trl = null; }
  const kind = LD_G[g], t = kind && ldAt(s, kind, k) ? s.tracks[kind] : null;
  if (t && ldReady(s, kind) && !(t.leadNo > s.t) && ldMyV(s, kind) >= bv) { ldAsk(s, kind, t, b); return; }
  const m = ldCal(s), t0 = c.vc && c.vc[g] != null ? c.vc[g] : m;
  //   A&R 팀은 정원이 있다 — 사람이 다 찼으면 (플레이어가 팀장에서 내려온 때) 밖에서 데려오지 않는다
  const full = g === 'al' && ldTeam(s, k, g).length + (warMe(s, k) === 1 ? 1 : 0) >= (WAR.n[wcoSlot(k).t] || 0);
  if (b && (full || ldSk(s, b, g) >= ldStd(s, k, g) - LD.gap || m - t0 >= LD.open)) { ldVcOff(c, g); ldSit(s, k, g, b); return; }
  (c.vc = c.vc || {})[g] = t0;
}
// 달력 달 (해 × 12 + 달) — 세계 기록에 남기는 달은 플레이어 나이 (s.t)가 아니라 이것으로 (자녀에게 넘기면 s.t가 줄어든다 — 조언자)
function ldCal(s) { return calY(s) * 12 + calM(s); }
// 밖에서 찾는 중인가 (그동안 worldco.js wcoYear · walbum.js waStkMonth가 명단에서 채우지 않는다)
function ldOpen(s, k, g) { const c = s.w.C[k]; return !!(c && c.vc && c.vc[g] != null && ldCal(s) - c.vc[g] < LD.open); }
// 달마다 (worldco.js wcoStMonth · A&R은 walbum.js waStkMonth): 빈 팀장 자리 → 다른 회사 팀장 스카우트. 안 되면 ldFix가 기한 뒤 동료를 앉히고, 동료도 없으면 예전 길 (wcoFill)로
function ldSeek(s, k, g) {
  ldFix(s, k, g);
  const c = s.w.C[k];
  if (!c || ldTop(s, k, g) || ldHold(s, k, g) || !(c.vc && c.vc[g] != null) || !wcoStRoom(s, k)) return false;
  return ldScout(s, k, g, true);
}

// ── 팀 성과 (0~1 — 저장하지 않는다. 이미 있는 기록만) ──
// A&R: 두 해 동안 소속 가수들이 낸 앨범의 가장 높은 순위 · 그 밖: 회사 평판이 그 크기의 기준보다 얼마나 높은가 70% + 최근 평판이 오른 일 (마케팅) · 3년 데뷔 (트레이닝) · 3년 영입 (캐스팅) 30%. 플레이어가 있는 팀이면 플레이어의 업무 평가가 hot만큼
let LD_AL = null;
function ldAlb(s, nm) {
  if (!LD_AL || LD_AL.t !== s.t || LD_AL.w !== s.w) {
    const M = {}, y = calY(s), m0 = y * 12 + calM(s) - 24;
    for (const n of (s.npc && s.npc.L) || []) { if (!n.ag || !n.disc) continue; for (let i = n.disc.length - 1; i >= 0; i--) { const D = n.disc[i]; if (D.y * 12 + D.m - 1 < m0) break; const p = (D.s || []).reduce((a, g) => g[4] && (!a || g[4] < a) ? g[4] : a, 0); (M[n.ag] = M[n.ag] || []).push(!p ? 0 : p <= 1 ? 1 : p <= 10 ? 0.8 : p <= 30 ? 0.55 : p <= 100 ? 0.3 : 0); } }
    LD_AL = { t: s.t, w: s.w, M };
  }
  const L = LD_AL.M[nm]; return L && L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0;
}
function ldPerf(s, k, g) {
  const c = s.w.C[k], sl = wcoSlot(k), y = calY(s), r = U.clamp((c.r - WCO.r0[sl.t] + 12) / 36, 0, 1), ac = i => (c.ac || []).filter(e => y - e[0] <= 2).reduce((a, e) => a + (e[i] || 0), 0), kind = LD_G[g];
  const b = g === 'al' ? ldAlb(s, sl.n) : g === 'mk' ? r * 0.7 + Math.min(1, (c.rw || []).filter(e => y - e[0] <= 1).length / WCO.rwN) * 0.3 : g === 'tr' ? r * 0.7 + Math.min(1, ac(2) / 3) * 0.3 : g === 'hh' ? r * 0.7 + Math.min(1, ac(1) / 10) * 0.3 : r;
  return kind && ldAt(s, kind, k) ? b * (1 - LD.hot) + ldMyP(s.tracks[kind]) * LD.hot : b;
}

// ── 스카우트 ──
// 다른 회사에서 지금 팀장인 사람들 (달마다 한 번 모은다 — 저장하지 않는다. 고를 때 아직 그 자리인지 다시 본다)
let LD_LC = null;
function ldLeads(s) {
  if (!LD_LC || LD_LC.t !== s.t || LD_LC.w !== s.w) {
    const L = [];
    for (const k in s.w.C) { const sl = wcoSlot(k); if (!sl || (sl.o && sl.o.off) || wcoMine(s, k)) continue; for (const g of ldSeats(k, sl)) { const id = ldTop(s, k, g); if (id) L.push({ k, g, id }); } }
    LD_LC = { t: s.t, w: s.w, L };
  }
  return LD_LC.L;
}
// 그 회사가 데려올 만한 가장 낮은 실력 (팀원 자리는 팀장보다 낮게 — worldco.js WCO_ST.mL · work.js coRoleVals)
function ldNeed(s, k, g, top) { return ldStd(s, k, g) - (top || g === 'tr' ? 0 : g === 'al' ? 11 : 4) - LD.sc.gap; }
// 회사 k의 g 일에 올 만한 다른 회사 팀장: 더 큰 회사로, 같은 크기면 평판이 더 높거나 비슷한 회사의 팀장으로만. top 팀장 자리 · tk 트레이너 분야
function ldCands(s, k, g, top, tk) {
  const c = s.w.C[k], sl = wcoSlot(k), y = calY(s), O = [], std = ldNeed(s, k, g, top);
  for (const e of ldLeads(s)) {
    if (e.g !== g || e.k === k || ldTop(s, e.k, g) !== e.id || !wcoAlive(s, e.id)) continue;
    const l2 = wcoSlot(e.k), r = s.w.P[e.id], x = s.people[e.id];
    if ((l2.mk || 'kr') !== (sl.mk || 'kr') || (x && x.co) || sl.t < l2.t || sl.t === l2.t && !top) continue;
    if (y - r.by > LD.sc.a || ldNo(s, r) || ldYrs(s, e.id, g) < LD.sc.yr || !wcoNrOk(c, r, y) || (g === 'tr' && tk && r.tk !== tk) || ldSk(s, e.id, g) < std) continue;
    const p = Math.pow(ldPerf(s, e.k, g), 3), v = ldSk(s, e.id, g) / 100;
    if (sl.t === l2.t && c.r < s.w.C[e.k].r + LD.sc.rep) continue;
    O.push([e, (LD.sc.p[0] + LD.sc.p[1] * p) * (0.35 + 1.65 * v * v) * (l2.kd === sl.kd ? 1 : LD.sc.other)]);
  }
  return O;
}
// 제의받은 팀장이 갈 가능성: 회사 크기 · 평판 차이, 지금 회사에 있은 햇수, 지금 회사가 빚 · 긴축 중인지, 성격, 플레이어와의 사이
function ldYesP(s, e, k, top) {
  const A = s.w.C[e.k], B = s.w.C[k], a = wcoSlot(e.k), b = wcoSlot(k), r = s.w.P[e.id], x = s.people[e.id], Y = LD.yes, kind = LD_G[e.g];
  let u = (b.t - a.t) * Y.t + (B.r - A.r) / 25 * Y.r + (top ? 0 : Y.mem) + Math.min(1, ldYrs(s, e.id, e.g) / 12) * Y.ten;
  if (wcoStFw(s, e.k, A, a) == null) u += Y.bad;
  u += r.tr === 'ambition' || r.tr === 'leader' ? Y.tr : r.tr === 'calm' || r.tr === 'kind' ? -Y.tr : 0;
  if (x && kind && ldAt(s, kind, e.k) && x.aff >= 70) u += Y.aff * (x.aff - 60) / 40;
  return U.sig((u - Y.b) * Y.k);
}
// 한 명에게 제의한다 → 옮겼으면 true. 거절한 사람은 열두 달 다시 묻지 않는다 (r.sn 거절한 달 — 해 × 12 + 달)
function ldScout(s, k, g, top, tk) {
  if (!top && !U.chance(LD.try)) return false;
  const L = ldCands(s, k, g, top, tk); if (!L.length) return false;
  const e = U.wpick(L, z => z[1])[0];
  if (U.chance(ldYesP(s, e, k, top))) { ldGo(s, e.id, e.k, g, k, g, top, 'scout'); return true; }
  ldNope(s, e, k);
  return false;
}
// 팀이 이미 넘치지 않는가 (한 명 더 와도 필요보다 한 명 많은 것까지 — worldco.js wcoStLoose가 그대로 둔다). A&R은 정원이 있어 빈자리가 있거나, 그 사람보다 sc.gap 넘게 못 듣는 담당자가 자리를 내줄 때 (그 담당자 번호)
function ldRoom(s, k, g, id) {
  const c = s.w.C[k], sl = wcoSlot(k);
  if (g === 'mk') return wcoMkN(s, k, wcoTeam(s, c, 'mk')) <= Math.max(1, Math.ceil(wcoMkItems(s, k) / CO_OV_THR.mkt));
  if (g === 'hh') return wcoTeam(s, c, 'hh').length <= Math.max(1, Math.ceil(wcoCsLoad(s, k) / CO_CAST.cap));
  if (g === 'tr') return wcoTrRoom(s, sl.o, s.w.P[id].tk);
  if (warIds(s, k).length + (warMe(s, k) ? 1 : 0) < (WAR.n[sl.t] || 0)) return true;
  const w = ldTeam(s, k, 'al').reduce((a, b) => !a || warLv(s, b) < warLv(s, a) ? b : a, null);
  return w && warLv(s, w) + LD.sc.gap < warLv(s, id) ? w : false;
}
// 달마다 (worldco.js wcoMonth 끝): 아주 잘되는 팀의 팀장은 빈자리가 나기 전에도 더 큰 회사가 데려간다 (그 팀에 한 명 더)
function ldStars(s) {
  for (const e of ldLeads(s).slice()) {
    const p = Math.pow(ldPerf(s, e.k, e.g), 4), r = s.w.P[e.id], y = calY(s);
    if (e.g === 'sg' || !U.chance(LD.star * p / 12) || ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id) || ldNo(s, r) || y - r.by > LD.sc.a || ldYrs(s, e.id, e.g) < LD.sc.yr || (s.people[e.id] && s.people[e.id].co)) continue;
    const a = wcoSlot(e.k), B = Object.keys(s.w.C).filter(k => { const b = wcoSlot(k), c = s.w.C[k]; return b && !(b.o && b.o.off) && b.t > a.t && b.kd === a.kd && (b.mk || 'kr') === (a.mk || 'kr') && !wcoMine(s, k) && c.hm !== s.t && wcoStRoom(s, k) && wcoNrOk(c, r, y) && ldSk(s, e.id, e.g) >= ldNeed(s, k, e.g, false) && ldRoom(s, k, e.g, e.id); });
    if (!B.length) continue;
    const k = U.wpick(B, x => 10 + s.w.C[x].r);
    if (U.chance(ldYesP(s, e, k, false))) {
      const w = ldRoom(s, k, e.g, e.id), A = s.w.C[k].anr; if (typeof w === 'string') { wcoOut(s, k, A, A.indexOf(w), y, 'gone'); (s.w.C[k].nr = s.w.C[k].nr || {})[w] = y; } // 자리를 내준 A&R 담당자
      s.w.C[k].hm = s.t; ldGo(s, e.id, e.k, e.g, k, e.g, !ldTop(s, k, e.g) && !ldHold(s, k, e.g), 'scout'); } else ldNope(s, e, k);
  }
}
function ldNo(s, r) { return r.sn != null && ldCal(s) - r.sn < LD.no; }
function ldNope(s, e, k) { const r = s.w.P[e.id], kind = LD_G[e.g]; r.sn = ldCal(s); if (kind && ldAt(s, kind, e.k)) addLog(s, `${r.n} ${josa(LD_N[kind].split(' ').pop(), '이가')} 「${wcoSlot(k).n}」의 스카우트 제의를 거절했다.`, 'career'); }
// 팀장이 다른 자리로 간다 — 지난 일이 남고, 만난 사람이면 그 사람 그대로. 뒤 버전의 경력 이직도 이 길을 쓴다
//   k1 · g1 떠나는 자리 (팀장), k2 · g2 갈 자리 (top이면 팀장 · 'ceo' 대표, 아니면 팀원), why 'scout' · 'ceo'
function ldGo(s, id, k1, g1, k2, g2, top, why) {
  const r = s.w.P[id], y = calY(s), c1 = s.w.C[k1], c2 = s.w.C[k2], sl = wcoSlot(k2), tk = r.tk;
  LD_TO = { n: sl.n, j: g2 === 'ceo' ? '대표' : top ? LD_GN[g2] : LD_TN[g2] || LD_GN[g2], in: k1 === k2 ? 1 : 0, t: top || g2 === 'ceo' ? 1 : 0 }; LD_HOW = why;
  try {
    if (g1 === 'tr') { const a = k1.slice(3), M = s.tp.at[a]; tpTrEnd(s, r, y, wcoSlot(k1).n, true); if (M) tpTrSet(s, a, tk, tpTrIds(M, tk).filter(i => i !== id).map(i => s.w.P[i]).filter(Boolean)); }
    else if (g1 === 'al') wcoOut(s, k1, c1.anr, 0, y, why);
    else wcoOut(s, k1, c1, g1, y, why);
  } finally { LD_TO = null; LD_HOW = null; }
  const x = s.people[id];
  if (g2 === 'ceo') wcoSit(s, k2, 'ceo', r, y);
  else if (g2 === 'tr') { tpTrSeat(s, r, y); tpTrPut(s, k2.slice(3), tk, r, y); if (x && x.alive !== false) { r.ret = 1; x.job = trFieldN(tk); } if (top) c2.trl = id; }
  else if (g2 === 'al') { const A = c2.anr = c2.anr || []; let i = 0; if (!top) { i = A.findIndex((z, j) => j && !z); if (i < 0) i = Math.max(1, A.length); } warSit(s, k2, i, r, y); if (x && !ldAt(s, 'anr', k2)) x.coT = null; }
  else if (top) wcoSit(s, k2, g2, r, y);
  else wcoSitX(s, k2, g2, r, y);
  if (top && g2 !== 'ceo') ldVcOff(c2, g2);
  //   하나뿐이던 분야 트레이너가 갔으면 그 분야는 바로 새로 (분야마다 한 명은 회사가 돌아가는 바탕 — npc.js tpTrMonth. 봇이 찾음: 한 달 비었다)
  if (g1 === 'tr' && TP.trk.includes(tk) && AG[k1.slice(3)] && AG[k1.slice(3)].kind === 'music' && !tpTrIds((s.tp.at || {})[k1.slice(3)], tk).length) tpTrHire(s, AG[k1.slice(3)], tk);
  ldFix(s, k1, g1);
}
// 대표 자리가 비었을 때 (worldco.js wcoYear — 밖에서 찾기 전에): 그 회사 팀장과 더 큰 회사의 팀장을 회사가 바라는 대표 실력과 견준다. 앉혔으면 true
function ldCeo(s, k) {
  const sl = wcoSlot(k), c = s.w.C[k], y = calY(s), J = WCO_J[wcoJob(sl, 'ceo')], D = LD.ceo; let b = null, bv = coHHc(J.L[sl.t]);
  if (sl.kd === 'acad') return false; // 원장은 가르치는 사람 (교육)
  for (const e of ldLeads(s)) {
    const inn = e.k === k, l2 = wcoSlot(e.k), r = s.w.P[e.id], x = s.people[e.id];
    if (ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id) || (l2.mk || 'kr') !== (sl.mk || 'kr') || (!inn && (l2.kd !== sl.kd || l2.t <= sl.t)) || !r.sk || !r.sk[J.k]) continue;
    if (y - r.by < J.a[0] - 3 || y - r.by > J.a[1] || ldYrs(s, e.id, e.g) < D.yr || (x && x.co) || ldNo(s, r) || !wcoNrOk(c, r, y)) continue;
    const p = ldPerf(s, e.k, e.g), w = inn ? D.in : D.out, v = coHHc(wcoLv(s, e.id, J.k)) * (w[0] + w[1] * p * p);
    if (v > bv) { b = e; bv = v; }
  }
  if (!b) return false;
  ldGo(s, b.id, b.k, b.g, k, 'ceo', true, 'ceo');
  return true;
}

// ── 팀장이 나갔다 (worldco.js wcoOut · npc.js tpTrEnd) — 플레이어가 그 팀이면 적어 둔다 (t.lv — 창 emp_lead가 읽는다) ──
function ldLeft(s, k, g, id, how) {
  const kind = LD_G[g]; if (!kind || !ldAt(s, kind, k)) return;
  s.tracks[kind].lv = Object.assign({ id, how: LD_HOW || how, m: s.t }, LD_TO ? { to: LD_TO } : {}, (LD_HOW || how) === 'ceo' && LD_PC[k] && LD_PC[k].t === s.t ? { pc: [LD_PC[k].n, LD_PC[k].w] } : {});
}
const LD_PC = {}; // 회사마다 방금 물러난 대표 (이름 · 까닭 — 저장하지 않는다): '○○ 대표가 은퇴하고 △△ 팀장이 …'
function ldOut(s, k, c, seat, id, why) {
  const C = s.w.C[k], r = s.w.P[id];
  if (!C || !r) return;
  if (seat === 'ceo') LD_PC[k] = { n: r.n, w: why, t: s.t };
  else if (c === C.anr) { if (seat === 0) ldLeft(s, k, 'al', id, why); }
  else if (c === C && LD_G[seat]) ldLeft(s, k, seat, id, why);
}
function ldTrOut(s, r) { const k = 'ag:' + r.ag, c = wcoOn(s) && s.w.C[k]; if (!c || c.trl !== r.id) return; c.trl = null; ldLeft(s, k, 'tr', r.id, r.st === 2 ? 'die' : calY(s) - r.by >= TP.trr[0] ? 'old' : 'gone'); }

// ── 따로 만든 팀 (연기 트레이너 · 편집자 · 애니메이터) ──
function ldTk(s, kind) { const x = jobTeams(s, kind).find(e => e.me); return x ? x.tk : null; }
// 플레이어가 그 팀에서 일하면 그 직업 (work.js coRefill · mcn.js mcnGrow)
function ldTkMe(s, tk) { return LD_CO.find(kind => ldMe(s, kind) && ldTk(s, kind) === tk) || null; }
function ldCoFix(s, kind) {
  const t = ldMe(s, kind), tk = t && ldTk(s, kind), c = tk && coTeamRec(s, tk); if (!c) return;
  const d = coTeamDef(tk), b0 = coBase(tk), sk = d.roles[0][1], tier = b0.tier;
  if (ldIsLead(s, kind)) { if (c.lead) { const o = s.people[c.lead]; if (o) { o.job = d.roles[1][0]; c.staff.push(c.lead); } c.lead = null; } return; } // 하던 저장: 원래 팀장은 팀원으로
  if (c.lead || (t.lo != null && s.t - t.lo <= 2)) return;
  const L = c.staff.map(id => s.people[id]).filter(x => x && x.alive !== false), v = x => lv(x, sk), b = L.reduce((p, q) => !p || v(q) > v(p) ? q : p, null);
  if (ldReady(s, kind) && !(t.leadNo > s.t) && ldMyV(s, kind) >= (b ? v(b) : -1)) { ldAsk(s, kind, t, b ? b.id : null); return; }
  ldCoNext(s, tk, c, tier); coMeetJob(s, kind);
}
// 그 팀 사람 가운데 가장 잘하는 사람이 팀장이 되고 그 자리에 새 사람이 온다. 너무 모자라면 밖에서 (work.js coHire)
function ldCoNext(s, tk, c, tier) {
  const d = coTeamDef(tk), sk = d.roles[0][1], v = x => lv(x, sk), b = c.staff.map(id => s.people[id]).filter(x => x && x.alive !== false).reduce((p, q) => !p || v(q) > v(p) ? q : p, null);
  if (!b || v(b) < coRoleVals(tier, 0).lv - 2 * LD.gap) { c.lead = coHire(s, tk, tier, 0).id; return; }
  const i = c.staff.indexOf(b.id), r = wOn(s) && s.w.P[b.id];
  b.job = d.roles[0][0]; if (r && r.ps) r.ps[1] = `${coTeamName(tk)} ${d.roles[0][0]}`.trim();
  c.lead = b.id; c.staff[i] = coHire(s, tk, tier, Math.min(i + 1, 3)).id;
}
// 플레이어가 팀장이던 따로 만든 팀을 떠났거나 (퇴사 · 입대 · 자녀에게) 팀장이 비어 있으면 그 팀 사람이 맡는다
function ldCoFill(s) {
  for (const [C, sf] of [[s.coTeam, ''], [s.mcnCo, '#ed']]) for (const x in C || {}) { const tk = x + sf, c = C[x]; if (c.lead || !Array.isArray(c.staff) || !coTeamDef(tk) || ldTkMe(s, tk)) continue; const b = coBase(tk); if (b) ldCoNext(s, tk, c, c.tier || b.tier); }
}
// 달마다: 팀이 잘될수록 그 팀장을 다른 회사가 데려간다 — 같은 종류의 실제 회사 (더 큰 곳 먼저, 없으면 같은 크기). 아직 만나지 않은 회사만 (그 회사 팀을 이 사람이 팀장인 채로 만든다)
function ldCoMonth(s, kind) {
  const t = ldMe(s, kind), tk = t && ldTk(s, kind), c = tk && coTeamRec(s, tk); if (!c) return;
  const p = c.lead && !ldIsLead(s, kind) ? s.people[c.lead] : null, q = ldMyP(t);
  if (p && p.alive !== false && U.chance((LD.co[0] + LD.co[1] * q * q) / 12)) {
    const [key, id] = coSplit(tk), b = coBase(tk), mcn = coKindOf(key) === 'mcn' && id === 'ed', rep = n => { const c1 = wcoOn(s) && s.w.C[wcoKeyC(s, n)]; return c1 ? c1.r : 50; }, met = x => mcn ? !!(s.mcnCo || {})[x.key] : !!(s.coTeam || {})[x.key + '#' + id];
    const A = coList(coKindOf(key)).filter(x => x.key !== key && x.mkt === b.mkt && x.tier >= b.tier && !met(x) && !(typeof wcoKeyC === 'function' && wcoOn(s) && wcoMine(s, wcoKeyC(s, x.n))) && (x.tier > b.tier || rep(x.n) >= rep(b.n) + LD.sc.rep)), B = A.filter(x => x.tier > b.tier), x = U.pick(B.length ? B : A);
    if (x) {
      const k2 = x.key + '#' + id, d = coTeamDef(k2), r = wOn(s) && s.w.P[p.id];
      coLeaveTeam(p, tk, s); c.lead = null;
      const rec = { lead: p.id, staff: d.roles.slice(1).map((z, i) => coHire(s, k2, x.tier, i + 1).id) };
      if (mcn) s.mcnCo[x.key] = Object.assign({ tier: x.tier, rep: MCN_REP0[x.tier] }, rec); else s.coTeam[k2] = rec;
      p.coT = k2; p.job = d.roles[0][0]; if (r) { r.ps = [calY(s), `${coTeamName(k2)} ${d.roles[0][0]}`.trim(), d.roles[0][1], 'team', k2]; delete r.st; delete r.ly; }
      t.lv = { id: p.id, how: 'scout', m: s.t, to: { n: x.n, j: d.roles[0][0], in: 0, t: 1 } };
    }
  }
  ldCoFix(s, kind);
}

// ── 플레이어의 자리 ──
function ldAsk(s, kind, t, alt) { if (hasQd(s, 'emp_lead', d => d.kind === kind)) return; t.lo = s.t; queueEv(s, 'emp_lead', 0, { kind, alt: alt || null }, true); }
function ldName(s, id) { const x = s.people[id], r = wOn(s) && s.w.P[id]; return x ? x.name : r ? r.n : ''; }
// 지금 앉은 팀장 번호 (플레이어가 다니는 회사)
function ldNow(s, kind) { const g = LD_KG[kind]; if (g) { const k = ldKey(s, kind); return k && wcoOn(s) && s.w.C[k] ? ldTop(s, k, g) : null; } const tk = ldTk(s, kind), c = tk && coTeamRec(s, tk); return c ? c.lead : null; }
function ldLook(s, kind) { const g = LD_KG[kind]; if (!g) { ldCoFix(s, kind); return; } const k = ldKey(s, kind); if (k && wcoOn(s) && s.w.C[k]) { if (kind === 'anr') warFix(s, k); else ldFix(s, k, g); } }
// 달마다 (worldco.js wcoMonth 끝): 빈자리를 보고, 새 팀장을 알리고, 자격이 되는데 자리가 차 있으면 월급을 한 번 올린다
function ldMonth(s) {
  ldStars(s);
  s.w.trl = 1; // 트레이닝 팀장을 정한 뒤부터 트레이너 스카우트 (npc.js tpTrHire — 세계를 처음 만드는 동안은 빼고)
  ldCoFill(s);
  if (s.army) return;
  for (const kind of LD_ALL) {
    const t = ldMe(s, kind); if (!t) continue;
    ldJr(s, kind, t);
    //   하던 저장: 플레이어가 이미 마케팅 팀장이면 그 자리의 세계 사람은 팀원으로 (팀장은 한 명)
    const k0 = kind === 'marketer' && ldIsLead(s, kind) ? ldKey(s, kind) : null, c0 = k0 && wcoOn(s) && s.w.C[k0];
    if (c0 && c0.mk && !wcoMine(s, k0)) { (c0.mx = c0.mx || []).push(c0.mk); c0.mk = null; }
    if (LD_CO.includes(kind)) ldCoMonth(s, kind); else ldLook(s, kind);
    if (t.lo != null && s.t - t.lo > 2) delete t.lo;
    const h = ldIsLead(s, kind) ? null : ldNow(s, kind);
    if (t.lv && t.lo == null) { if (h && h !== t.lv.id) queueEv(s, 'emp_lead', 0, { kind, nw: h }, true); else if (ldIsLead(s, kind) || h || s.t - t.lv.m > 12) delete t.lv; }
    if (h && !t.wup && !t.lsal && ldReady(s, kind)) {
      t.wup = 1; t.sal = Math.round(t.sal * LD.up / 1e4) * 1e4; t.salBase = Math.round((t.salBase || t.sal) * LD.up / 1e4) * 1e4;
      addLog(s, `${t.agN}에서 팀장감이라는 평가를 받았다. 월급이 ${fmtWon(t.sal)}으로 올랐다.`, 'good');
    }
  }
}
// 팀장이 됐을 때의 월급: 처음 월급의 1.3배까지 (이미 오른 10%는 빼고)
function ldSal(s, kind) { const t = s.tracks[kind], f = t.wup ? 1 / LD.up : 1; return kind === 'marketer' ? Math.max(t.sal, mkSalAt(t.tier, t.agT, true, true)) : t.lsal ? t.sal : Math.round(t.sal * leadRaise(kind) * f / 1e4) * 1e4; }
function ldTake(s, kind) {
  const t = ldMe(s, kind); if (!t) return '';
  const o = t.sal, n = ldSal(s, kind);
  t.lead = true; t.jr = 1; if (t.lsal) delete t.lsal; else t.salBase0 = t.salBase || o; t.salBase = n;
  t.sal = n; t.everLead = true; delete t.lo; delete t.lv;
  if (kind === 'anr') anrSync(s);
  const k = LD_KG[kind] && ldKey(s, kind); if (k && s.w.C[k]) ldVcOff(s.w.C[k], LD_KG[kind]);
  milestone(s, `${age(s)}세에 ${t.agN} ${josa(LD_N[kind], '이가')} 되었다.`);
  return `${t.agN} ${josa(LD_N[kind], '이가')} 되었다! 월급이 ${fmtWon(n)}으로 올랐다.`;
}
// 팀장에서 내려온다 (평가가 떨어짐 — 1년은 다시 후보가 되지 않는다 · 입대 army). 자리는 동료가 (다음 ldFix)
function ldOff(s, kind, army) {
  const t = s.tracks[kind], f = t.wup ? LD.up : 1;
  t.lead = false;
  if (army) t.lsal = 1; // 잘못해서 내려온 것이 아니라 월급은 그대로 (다시 팀장이 될 때 더 오르지 않는다 — ldSal)
  else if (kind === 'marketer') { t.sal = mkSalOf(t); t.salBase = t.sal; }
  else { t.sal = Math.round(t.sal / leadRaise(kind) * f / 1e4) * 1e4; t.salBase = t.salBase0 || t.sal; }
  t.everLead = true; delete t.lo; delete t.lv; if (!army) t.leadNo = s.t + LD.no;
  if (kind === 'anr') anrSync(s);
}
// 입대 (events.js startArmy — s.army를 적은 뒤): 팀장 자리는 내놓고, 돌아오면 팀원이다
function ldArmy(s) { for (const kind of LD_ALL) { const t = s.tracks[kind]; if (t && t.st === 'active' && t.lead) { ldOff(s, kind, true); addLog(s, `입대하면서 ${t.agN} ${LD_N[kind]} 자리를 내놓았다.`, 'career'); } if (t) delete t.lo; } }

// ── 입사 ── (다니려는 회사의 팀장 자리가 비어 있나. 마케터 · A&R · 트레이너만 — 따로 만든 팀은 만나기 전에는 늘 팀장이 있다)
//   co: 기획사 id (마케터는 회사 열쇠 — game.js coByKey)
function ldFree(s, kind, co) {
  const g = LD_KG[kind]; if (!g || !wcoOn(s)) return false;
  const b = kind === 'marketer' ? coByKey(co) : null, k = kind === 'marketer' ? b && wcoKeyC(s, b.n) : 'ag:' + co, c = k && s.w.C[k];
  return !!c && !wcoMine(s, k) && ldSeats(k, wcoSlot(k)).includes(g) && !ldTop(s, k, g) && !(g === 'tr' && c.trl === undefined);
}
function ldCan(s, kind) { const t = s.tracks[kind] || {}; return kind !== 'marketer' ? empStartLead(s, kind) : !!t.everLead || t.tier >= LD.mk.tier && t.pts >= LD.mk.pts && empExpMonths(s, kind) >= LD.yr * 12; }
// 팀장으로 뽑는가 (채용 결과 창)
function ldHired(s, kind, co) { return ldCan(s, kind) && ldFree(s, kind, co); }
// 계약하는 때 다시 본다 — 그 사이 자리가 찼으면 팀원으로 (월급도)
function ldJoin(s, kind, d, co) { if (!d.lead) return false; if (ldFree(s, kind, co)) return true; d.sal = Math.round(d.sal / leadRaise(kind) / 1e4) * 1e4; return false; }
function ldTag(kind, co) { return typeof S !== 'undefined' && S && S.tracks && ldHired(S, kind, co) ? ' · 팀장 공석' : ''; }

// ── 창: 팀장이 나갔다 · 다음 팀장 ──
// 대표가 부르는 말 (사용자 2026-12-22 "대표 성격에 따라 둘 중에 어울리는 쪽으로"): 플레이어보다 나이가 많고 말을 편하게 하는 성격이면 앞의 말
const LD_EASY = ['kind', 'prank', 'ambition', 'calm', 'leader', 'clumsy', 'chatty'];
function ldBossSay(s, b) { return LD_EASY.includes(b.trait) && pAge(s, b) > age(s) ? '팀장 자리가 비었으니 자네가 맡아줬으면 하는데.' : '당신이 팀장을 맡아줬으면 합니다.'; }
function ldBoss(s, kind) { const t = s.tracks[kind], k = LD_KG[kind] ? ldKey(s, kind) : wcoOn(s) ? wcoKeyC(s, t.agN) : null; return k && s.w.C[k] && !wcoMine(s, k) ? wcoHead(s, k) : null; }
//   대사는 사용자가 정한 그대로 (2026-12-22): 플레이어가 나이가 더 많으면 '이제 팀장으로 뵙겠네요' — 다음 팀장이 플레이어일 때만 (ask). 동료가 이어받으면 말없이 떠난다
function ldLvTxt(s, kind, L, ask) {
  if (!L) return '';
  const n = ldName(s, L.id), w = `${n} 팀장`, x = s.people[L.id] || s.w.P[L.id], q = !x || calY(s) - x.by >= age(s) ? '네 덕이 크다. 자리 잡으면 연락할게.' : ask ? '이제 팀장으로 뵙겠네요.' : '', say = q ? ` "${q}"` : '', to = L.to;
  if (L.how === 'ceo' && to) return (to.in && L.pc ? `${L.pc[0]} 대표가 ${L.pc[1] === 'die' ? '세상을 떠나고' : '은퇴하고'} ` : '') + `${josa(w, '이가')} 「${to.n}」 대표로 ${to.in ? '승진했다' : '자리를 옮겼다'}.`;
  if (L.how === 'scout' && to) return `${josa(w, '이가')} 「${to.n}」 ${josa(to.j, '으로')} 자리를 옮긴다.${say}`;
  if (L.how === 'spin') return `${josa(w, '이가')} 회사를 나가 ${to ? `「${to.n}」${jo(to.n, '을를')}` : '새 회사를'} 세웠다.${say}`;
  return L.how === 'die' ? `${josa(w, '이가')} 세상을 떠났다.` : L.how === 'old' ? `${josa(w, '이가')} 은퇴했다.` : `${josa(w, '이가')} 회사를 나갔다.`;
}
E({
  id: 'emp_lead', cat: '회사', tag: 'career', bg: 'meeting', keepPop: true, // 선택지가 하나인 알림 창도 띄운다 (시안 dev/_mock391-2.png)
  title: (s, d) => `${d.agN} ${LD_N[d.kind]}`,
  init(s, d) {
    const t = ldMe(s, d.kind); if (!t) { d.skip = true; return; }
    d.agN = t.agN; d.lv = t.lv || null; delete t.lv;
    if (d.nw) { d.nw = ldNow(s, d.kind); if (!d.nw || ldIsLead(s, d.kind) || !d.lv) d.skip = true; return; }
    //   그 사이 자리가 찼거나 자격이 없어졌으면 묻지 않는다
    if (ldNow(s, d.kind) || !ldReady(s, d.kind)) { delete t.lo; d.skip = true; return; }
    t.lo = s.t; d.sal = ldSal(s, d.kind); d.cur = t.sal;
    const b = ldBoss(s, d.kind); if (b) { d.x = b.id; d.say = ldBossSay(s, b); }
  },
  text(s, d) {
    const a = ldLvTxt(s, d.kind, d.lv, !d.nw), b = s.people[d.x];
    return (a ? a + '\n\n' : '') + (d.nw ? `새 ${josa(LD_N[d.kind], '은는')} ${ldName(s, d.nw)}.` : b ? `${b.name} 대표가 따로 불렀다. "${d.say}"` : `회사에서 ${josa(LD_N[d.kind], '을를')} 맡아 달라고 한다.`);
  },
  ch(s, d) {
    if (d.nw) return [{ t: d.lv && d.lv.how === 'ceo' ? '축하한다' : '확인', f: () => `${d.agN} ${josa(LD_N[d.kind], '이가')} ${josa(ldName(s, d.nw), '으로')} 바뀌었다.` }];
    const live = s => { const t = ldMe(s, d.kind); return !!t && t.agN === d.agN && !ldNow(s, d.kind); };
    return [
      { t: '팀장을 맡는다', ok: live, h: `월급 ${fmtWon(d.cur)} → ${fmtWon(d.sal)}`, f: s => live(s) ? ldTake(s, d.kind) : '자리가 이미 찼다.' },
      { t: `${josa(LD_MEM[d.kind], '으로')} 남는다`, h: d.alt ? `새 팀장은 ${ldName(s, d.alt)}` : '', f: s => {
        const t = ldMe(s, d.kind); if (!t) return '';
        t.leadNo = s.t + LD.no; delete t.lo; ldLook(s, d.kind);
        const h = ldNow(s, d.kind); return `팀장 자리를 사양했다.${h ? ` 새 ${josa(LD_N[d.kind], '은는')} ${ldName(s, h)}.` : ''}`;
      } },
    ];
  },
});

// 백과사전 (직원 직업마다 — ui.js dxBox)
const LD_SD = [
  ['직급', '사원 · 대리 · 팀장. 그 일을 2년 넘게 하고 지금 회사에서 1년이 지나면, 업무 평가 55 이상 (트레이너 · 연기 트레이너 · 마케터는 40)일 때 대리가 된다. 월급이 10% 오른다. 경력 2년이 넘으면 새 회사에도 대리로 들어간다'],
  ['팀장이 되는 법', '팀장 자리가 비었을 때만 될 수 있다. 그 일을 한 지 5년이 넘고 업무 평가가 70 이상이어야 한다 (트레이너 · 연기 트레이너는 55, 마케터는 시니어 마케터 · 성과 50). 같은 팀 동료와 실력 · 그 팀에서 일한 햇수 · 플레이어의 업무 평가로 겨룬다'],
  ['자리가 차 있을 때', '자격을 갖추면 월급이 한 번 10% 오른다. 사양하면 1년 동안 다시 묻지 않는다'],
  ['팀장 공석', '마케터 · A&R · 트레이너는 경력 5년이 넘거나 팀장을 해 봤으면 팀장 자리가 빈 회사에 처음부터 팀장으로 들어갈 수 있다'],
  ['팀장이 떠나는 때', '더 큰 회사나 크기 · 평판이 비슷한 회사가 스카우트하거나, 회사 대표가 되거나, 직접 회사를 차리거나, 은퇴한다. 팀이 잘될수록 자주 떠난다. 플레이어의 업무 평가도 팀 성과에 들어간다'],
  ['팀장에서 내려오는 때', '업무 평가가 40 아래 (마케터는 30 아래)로 떨어지거나 입대할 때'],
  ['병역', '병역을 마치지 않은 남자는 회사 직원 채용에 붙을 가능성이 0.7배다 (면제면 그대로)'],
];

// ───── v391: 병역을 마치지 않은 남자는 일반 회사에 취업하기가 조금 어렵다 ─────
// 사용자 (2026-12-22): "남성의 경우 미필은 취업이 조금 어렵도록 해줘. 연예인 같은 거 말고 일반 회사에 구직해서 취업하는 것만 말하는 거고 면제는 당연히 무관"
//   회사 직원 채용만 (마케터 · A&R · 트레이너 · 연기 트레이너 · 사내 프로듀서 · 편집자 · 애니메이터 · 번역가 · 학원 강사 · 제작사 연출부). 오디션 · 프리랜서 · 대학 · 공채 성우 · 먼저 온 제의는 그대로
const MIL_P = 0.7;
function milYet(s) { return myGender(s) === '남' && !s.armyDone && !s.army && !armyExemptOK(s); }
function empP(s, p) { return milYet(s) ? p * MIL_P : p; }
function milH(s) { return milYet(s) ? ' · 병역 미필' : ''; }
// 마케터만 (ui.js — 직급 상자 뒤)
const LD_MKD = [['마케터의 업계 등급', '수습 · 주니어 · 마케터 · 시니어 · 수석 · 마스터 · 전설. 쌓은 성과와 그 등급에서 보낸 햇수로 오르고, 회사를 옮겨도 그대로다. 직급과는 따로 오른다']];
