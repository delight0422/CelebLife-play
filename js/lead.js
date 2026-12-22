// ───── v391 (14-9): 팀장 자리 — 비어야 올라가고, 팀이 잘되면 팀장도 위로 간다 (기획-v391.md) ─────
// 사용자 (2026-12-22): "애초에 팀장 자리가 비었을 때만 플레이어가 올라갈 수 있게 하고 / 플레이어가 잘해서 팀 성과가 오르면 자연스럽게 팀장이 승진하든지 다른 좋은 회사에서 스카웃 제의를 받든지 등등 할 수 있도록 좀 해줘"
//   · "플레이어가 잘 해도 4년만에 팀장 다는 건 웃기긴 함 … 잘해도 5~8년 정도로 맞춰줘. 평균은 7~12년도 나쁘지 않을듯"
// 팀장 자리 (g): 합친 팀 — mk 마케팅 (c.mk) · hh 캐스팅 (c.hh) · al A&R (c.anr[0]) · tr 트레이닝 (c.trl — 회사에 한 명. 음악 · 버츄얼 기획사)
//   따로 만든 팀 (연기 트레이너 · 편집자 · 애니메이터 — work.js s.coTeam · mcn.js s.mcnCo의 lead)은 플레이어가 다니는 회사에만 있다
// 플레이어가 팀장이면 그 칸은 비어 있다. 저장하지 않고 직업 (s.tracks)에서 그때그때 읽는다 (ldHold — 그만두는 길이 많아 '자리 내놓기'를 부르는 식이면 하나만 놓쳐도 팀장이 둘이 된다)
// 자리가 비면 (ldFix): 자격을 갖춘 플레이어와 팀 동료를 실력 + 근속으로 견준다 → 플레이어가 앞서면 제안 창 (emp_lead), 아니면 동료가 앉는다.
//   동료가 회사가 바라는 실력에 gap 넘게 못 미치면 open달까지 밖에서도 찾는다 (c.vc[g] 찾기 시작한 달력 달 — 구직활동에 '팀장 공석')
// v393 본부: 한국 음악 · 버츄얼 기획사는 중형 2 · 대형 3본부 (소형은 대표가 직접). 그룹이 없는 중형 · 대형 (배우 소속사 · MCN · 영상 · 애니 · CP)은 본부장 한 자리 (worldco.js wcoDvN · wcoHdN)
//   사용자 (2026-12-22): "아이돌들은 각 '본부'에 배정하고, 팀들도 각각을 '본부'에 배정해서 해당 본부의 팀들이 그 본부 그룹들을 관리하는 식으로 하고 플레이어가 본부장까지 올라갈 수 있도록 해줘. 세계 회사들은 본부마다 3그룹 정도씩 관리한다 치고"
//   세계 회사의 본부는 자리와 소속만 나눈다 — 곡 고르기 · 마케팅 · 가르치기의 셈은 회사 단위 그대로 (A&R이 한 달에 남기는 곡 3 · 8 · 13)
//   칸 (g): 첫 칸 mk · al · tr은 예전 그대로 (c.mk · c.anr[0] · c.trl), 둘째 · 셋째 본부 팀장은 그 팀 명단 안의 사람을 가리키기만 한다 (c.mk2 · c.mk3 · c.al2 … c.tr3). 본부장은 진짜 자리 (c.hd · c.hd2 · c.hd3)
//     칸과 본부는 따로다 — 그 사람의 본부는 r.dv (1~3), 플레이어는 t.dv, 그룹은 c.dg { 그룹 번호: 본부 }. 첫 칸이 비면 다른 본부 팀장이 첫 칸으로 당겨진다 (회사 단위 셈의 팀장 = 첫 칸)
//     플레이어가 팀장이면 늘 첫 칸 (비워 둔다), 본부장이면 t.hd가 제 칸
// v392 직급: 사원 → 대리 → 팀장 → 본부장. 사용자 (2026-12-22): "직급을 사원->대리->팀장->본부장으로 세분화하고"
//   대리는 자리 제한이 없다 (경력 · 지금 회사 · 업무 평가). 저장하는 것은 대리 (t.jr) · 팀장 (t.lead) · 본부장 (t.hd 칸)뿐이고, 직급은 ldRkN 한 곳에서만 읽는다
//   마케터도 다른 다섯 직업처럼 팀장은 t.lead — 업계 등급 (t.tier, marketer.js MK_TIERS)과 따로다
// 숫자는 첫 어림 (14-11에서 맞춤). 팀장이 되기까지 (사용자 5~8년 · 7~12년)는 dev/bot/t_lead.js로 잰다
const LD = {
  rq: { trainer: 55, acttrainer: 55 }, yr: 5, up: 1.1, no: 12,          // 팀장 후보: 그 일 경력 (해) · 자격이 되는데 자리가 차 있을 때 월급 · 거절하면 다시 묻지 않는 달
  jr: { yr: 2, cur: 1, rep: 15, min: 40, sal: 1.1, a: 32 }, // 대리: 그 일 경력 (해) · 지금 회사 (해) · 업무 평가는 팀장 문턱보다 이만큼 아래 (적어도 min) · 월급 · 세계 직원은 이 나이면 대리 (ldRkW)
  mk: { tier: 3, pts: 50 },        // 마케팅 팀장 후보: 업계 등급 (시니어 마케터) · 쌓은 성과
  down: { marketer: 30 },          // 팀장에서 내려오는 업무 평가 (그 밖은 musicstaff.js LEAD_DOWN 40)
  //   본부장: 팀장을 한 해 (지금 회사에서) · 업무 평가는 팀장 문턱보다 이만큼 위 · 겨루기 (그 일 기준 실력보다 얼마나 나은가 + 근속 + 사업 실력 × biz) · 바로 올리는 문턱 min · 나이 끝 a · 월급 (팀장의 몇 배) · 세계 회사 고정비 (마케터 월급의 몇 배) wc
  //     더 큰 회사 팀장도 부른다 (무게 other · 갈 마음 yes) · 대표 제의 ceo배 · 반기 평가 rv [가운데, 폭] · 성과급 pay [[순위 비율, 월급 몇 배]]
  hd: { yr: 3, up: 5, biz: 0.15, min: -4, a: 60, sal: 1.3, wc: 1, other: 0.5, yes: 0.6, ceo: 2, rv: [0.45, 16], pay: [[0.9, 2], [0.7, 1]] },
  same: 6,                         // 같은 본부 사람이 그 본부 자리를 두고 겨룰 때
  gap: 6, open: 3,                 // 밖에서도 찾는 문턱 · 달
  ten: [1.2, 10], rep: 0.6,        // 겨루기: 근속 한 해마다 · 끝 · 플레이어의 업무 평가가 문턱을 넘은 만큼
  sc: { a: 58, yr: 2, gap: 8, rep: -10, p: [0.1, 5], other: 0.35 }, // 스카우트: 나이 · 옮긴 지 · 모자라도 되는 실력 · 같은 크기면 평판이 이만큼 낮은 곳까지 (비슷한 회사) · 눈에 띄는 무게 (앞 + 뒤 × 성과³) · 다른 업종 마케터 · 인사
  yes: { t: 0.5, r: 0.35, mem: -0.35, ten: -0.45, bad: 0.35, tr: 0.2, aff: -0.25, k: 3, b: 0.25 }, // 제의받은 팀장의 답
  ceo: { yr: 3, in: [0.8, 0.8], out: [0.5, 0.8], hd: 1.25 }, // 대표 승계: 근속 · 안 · 밖 팀장의 값 (사업 곡선 × (앞 + 뒤 × 성과²)) · 본부장이면 더
  co: [0.05, 0.42],                // 따로 만든 팀의 팀장이 한 해에 옮길 가능성 (앞 + 뒤 × 성과²)
  star: 7, spin: 2.5, try: 0.5,    // 아주 잘되는 팀의 팀장: 한 해에 더 큰 회사가 먼저 데려가려 할 가능성 (× 성과⁴) · 새 회사가 생길 때 직접 차릴 가능성 (× 성과⁴ — worldco.js wcoFoundPick) · 팀원을 뽑을 때 다른 회사 팀장도 찾아보는 가능성
  //   v395 본부장인 플레이어의 재계약 설득 (hd_renew): mo 계약이 끝나기 몇 달 앞 · 재계약할 가능성에 더하는 값 — cut 정산을 올려 준다 (회사 몫 pt%p 더 내림) · want 바라는 활동을 약속 · say 말로만 (설득 곡선 ×) · rep 결과에 따른 업무 평가
  rnw: { mo: 3, cut: 0.12, pt: 5, want: 0.08, say: 0.15, rep: 3 },
  hot: 0.6,                        // 플레이어가 있는 팀의 성과: 플레이어 업무 평가의 몫
};
const LD_G = { mk: 'marketer', al: 'anr', tr: 'trainer' }, LD_KG = { marketer: 'mk', anr: 'al', trainer: 'tr' }, LD_CO = ['acttrainer', 'editor', 'animator'], LD_ALL = ['marketer', 'anr', 'trainer'].concat(LD_CO);
const LD_N = { marketer: '마케팅 팀장', anr: 'A&R 팀장', trainer: '트레이닝 팀장', acttrainer: '연기 트레이너 팀장', editor: '편집팀장', animator: '작화팀장' };
const LD_MEM = { marketer: '마케터', anr: '담당자', trainer: '트레이너', acttrainer: '연기 트레이너', editor: '편집자', animator: '원화 애니메이터' };
const LD_GN = { mk: '마케팅 팀장', hh: '캐스팅 디렉터', al: 'A&R 팀장', tr: '트레이닝 팀장', hd: '본부장', ceo: '대표' }, LD_TN = { mk: '마케팅팀', hh: '캐스팅 디렉터', al: 'A&R팀', tr: '트레이너팀' };
// 옮기는 동안만 쓰는 값: 어디로 · 왜 (worldco.js wcoOut · npc.js tpTrEnd가 팀장이 나갔다고 알릴 때 — ldLeft)
let LD_TO = null, LD_HOW = null;

// ── 플레이어 ──
// 그 직원 일을 하는 중인가 (복무 중에는 세계에서 자리를 지키지 않는다 — A&R 팀원 칸만 t.seat가 지킨다)
function ldMe(s, kind) { const t = s.tracks && s.tracks[kind]; return t && t.st === 'active' && !s.army && !((kind === 'editor' || kind === 'animator') && t.mode !== 'emp') ? t : null; }
function ldIsLead(s, kind) { const t = ldMe(s, kind); return !!t && !!t.lead; }
// 다니는 세계 회사의 열쇠 (합친 팀)
function ldKey(s, kind) { const t = s.tracks[kind]; if (kind === 'marketer') { const c = typeof coByKey === 'function' ? coByKey(t.ag) : null; return c ? wcoKeyC(s, c.n) : null; } return t.ag ? 'ag:' + t.ag : t.agN && LD_CO.includes(kind) ? wcoKeyC(s, t.agN) : null; }
function ldAt(s, kind, k) { return !!ldMe(s, kind) && wcoOn(s) && !wcoMine(s, k) && ldKey(s, kind) === k; }
// 그 일을 해 온 달 수 (지난 경력 + 지금)
function ldMon(s, kind, t) { return empExpMonths(s, kind) + (t.months || 0); }
// 팀장이 될 업무 평가: 70, 반기마다 천천히 오르는 트레이너 둘은 55 (봇: 트레이너의 평가가 70을 넘기까지 가운데 값 9.5년 — A&R은 5년), 마케터 40
function ldRq(kind) { return kind === 'marketer' ? 40 : LD.rq[kind] || LEAD_UP; }
function ldDown(kind) { return LD.down[kind] || LEAD_DOWN; }
// ── 직급 (v392) ──
function ldRkN(t) { return t.hd ? '본부장' : t.lead ? '팀장' : t.jr ? '대리' : '사원'; }
function ldJrRq(kind) { return Math.max(LD.jr.min, ldRq(kind) - LD.jr.rep); }
// 경력직은 처음부터 대리로 (그 일을 yr년 넘게 했거나 팀장을 해 봤다)
function ldJrHire(s, kind) { return LD_ALL.includes(kind) && (empExpMonths(s, kind) >= LD.jr.yr * 12 || !!(s.tracks[kind] || {}).everLead); }
// 채용 · 입사 글에 쓰는 직급: '팀장으로 ' · '대리로 ' · ''
function ldAs(n) { return n && n !== '사원' ? josa(n, '으로') + ' ' : ''; }
function ldHireN(s, kind, d) { return d.lead ? '팀장' : ldJrHire(s, kind) ? '대리' : '사원'; }
// 달마다: 사원 → 대리 (자리 제한이 없고 창도 없다 — 기록 한 줄)
function ldJr(s, kind, t) {
  if (t.jr) return;
  if (t.lead || t.hd) { t.jr = 1; return; }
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
  const t = ldMe(s, kind); if (!t || t.hd || ldIsLead(s, kind) || ldMon(s, kind, t) < LD.yr * 12) return false;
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
function ldHold(s, k, g) {
  const b = ldB(g); if (ldMeSlot(s, k, b) === g) return true;
  return (b === 'hd' ? LD_ALL : [LD_G[b]]).some(kind => { const t = kind && ldAt(s, kind, k) ? s.tracks[kind] : null; return !!t && t.lo != null && s.t - t.lo <= 2 && (t.lg || LD_KG[kind]) === g; });
}

// ── v393 본부 · 칸 ──
function ldB(g) { return g.slice(0, 2); } // 칸 → 팀 (mk2 → mk · hd3 → hd)
function ldDvN(k) { return wcoDvN(wcoSlot(k)); }
const LD_DV = ['mk', 'al', 'tr'];
function ldSlots(k, b) { const n = b === 'hd' ? wcoHdN(wcoSlot(k)) : LD_DV.includes(b) ? Math.max(1, ldDvN(k)) : 1; return [b, b + '2', b + '3'].slice(0, n); }
function ldDvNm(k, dv) { return ldDvN(k) >= 2 && dv ? `제${dv}본부` : ''; }
// 플레이어가 그 회사에서 앉은 칸 (팀장이면 그 팀의 첫 칸 · 본부장이면 t.hd). 없으면 null
function ldMeHd(s, k) { return LD_ALL.find(kind => ldAt(s, kind, k) && s.tracks[kind].hd) || null; }
function ldMeSlot(s, k, b) { if (b === 'hd') { const kind = ldMeHd(s, k); return kind ? s.tracks[kind].hd : null; } const kind = LD_G[b]; return kind && ldAt(s, kind, k) && ldIsLead(s, kind) ? b : null; }
// 그 팀 사람 모두 (팀장까지)
function ldMem(s, k, b) { const c = s.w.C[k]; return (b === 'al' ? c.anr || [] : b === 'tr' ? ldTrs(s, k) : [c[b]].concat(c[WCO_TX[b]] || [])).filter(id => id && wcoAlive(s, id)); }
function ldTops(s, k, b) { return ldSlots(k, b).map(g => ldTop(s, k, g)).filter(Boolean); }
// 그 칸의 본부: 앉은 사람의 본부 · 비었으면 그 팀 팀장이 없는 본부 (칸 차례대로)
function ldDvOf(s, k, g) {
  const n = ldDvN(k); if (n < 2 || ldB(g) !== 'hd' && !LD_DV.includes(ldB(g))) return 0; // 인사팀은 회사 전체
  const b = ldB(g), P = s.w.P, id = ldTop(s, k, g); if (id) return P[id].dv || 0;
  const S = ldSlots(k, b), ms = ldMeSlot(s, k, b), mt = ms ? s.tracks[b === 'hd' ? ldMeHd(s, k) : LD_G[b]] : null;
  if (ms === g) return mt.dv || 0;
  const used = ldTops(s, k, b).map(i => P[i].dv).concat(mt ? mt.dv : []), free = [1, 2, 3].slice(0, n).filter(d => !used.includes(d));
  return free[S.filter(x => !ldTop(s, k, x) && x !== ms).indexOf(g)] || free[0] || 0;
}
// 가리키는 칸 (mk2 · al3 · tr …)이 아직 그 팀 사람인가 — 떠났거나 본부가 줄었으면 비운다
function ldPtr(s, k, b) {
  const c = s.w.C[k], M = ldMem(s, k, b), S = ldSlots(k, b);
  if (b === 'tr' && c.trl && !M.includes(c.trl)) c.trl = null;
  for (const g of [b + '2', b + '3']) if (c[g] != null && (!S.includes(g) || !M.includes(c[g]) || c[g] === ldTop(s, k, b))) { if (!S.includes(g) && M.includes(c[g])) ldTitle(s, k, b, c[g], false); delete c[g]; }
}
// A&R은 자리 이름이 다르다 (팀장 · 담당자)
function ldTitle(s, k, b, id, top) { if (b !== 'al') return; const r = s.w.P[id], x = s.people[id], n = WCO_J[top ? 'al' : 'am'].n; if (r && r.ps) r.ps[1] = `${wcoSlot(k).n} ${n}`; if (x && x.alive !== false) x.job = n; }
// 첫 칸이 비면 다른 본부 팀장이 첫 칸으로 (본부는 그대로 — 회사 단위 셈의 팀장이 비지 않게)
function ldShift(s, k, b) {
  const c = s.w.C[k]; if (ldTop(s, k, b) || ldMeSlot(s, k, b)) return;
  const g = [b + '3', b + '2'].find(x => c[x]); if (!g) return;
  const id = c[g], dv = s.w.P[id].dv; delete c[g]; ldPut(s, k, b, id); s.w.P[id].dv = dv;
  if (c.vc && c.vc[b] != null) { c.vc[g] = c.vc[b]; delete c.vc[b]; }
  const kind = LD_G[b], t = kind && ldAt(s, kind, k) ? s.tracks[kind] : null; if (t && t.lo != null && (t.lg || b) === b) t.lg = g;
}
// 첫 칸에 앉은 세계 사람을 다른 본부 칸으로 (플레이어가 팀장이 될 때). 칸이 없으면 팀원으로
function ldPtrPut(s, k, b, id) { const g = ldSlots(k, b).slice(1).find(x => !s.w.C[k][x]); if (g) { s.w.C[k][g] = id; ldTitle(s, k, b, id, true); } else ldTitle(s, k, b, id, false); return g || null; }
// 본부가 맡는 그룹 [{ id, n 이름, o 업계 기록 }] (버츄얼은 기수)
function ldGrps(s, k) {
  const sl = wcoSlot(k);
  if (sl.kd === 'music') return (wcoIdxC(s).n[sl.n] || []).filter(n => NPC_FANM[n.f] && n.ag === sl.n).map(n => ({ id: n.id, n: n.n, o: n })).concat(warOn(sl) ? waStkMe(s, k).map(g => ({ id: g.id, n: g.name, me: 1 })) : []); // v396: 그 회사 소속인 플레이어의 팀도 (o 없음)
  if (sl.kd === 'vtuber' && typeof vrL === 'function' && s.w.vr) { const m = s.tracks && s.tracks.vidol, mg = m && m.st === 'active' && 'ag:' + m.corp === k ? m.gen : null; return [...new Set(vrL(s, sl.o).filter(r => r.st !== 2).map(r => r.vg).concat(mg != null ? mg : []))].sort((a, b) => a - b).map(v => v === mg ? { id: 'v' + v, n: `${v}기`, me: 1 } : { id: 'v' + v, n: `${v}기` }); } // v398: 플레이어의 기수도 (본부에 들어간다)
  return [];
}
function ldDvGrps(s, k, dv) { const D = s.w.C[k].dg || {}; return ldGrps(s, k).filter(g => D[g.id] === dv); }
// 달마다 (worldco.js wcoMonth): 사람 · 그룹을 본부에 나눈다 (정해진 셈만 — 카드를 여는 화면에서도 불린다). 팀장 · 본부장은 본부마다 한 명, 팀원과 그룹은 적은 본부로
function ldDvFix(s, k) {
  const sl = wcoSlot(k), c = s.w.C[k], n = wcoDvN(sl);
  if (n < 2) { delete c.dg; c.d0 = 1; return; }
  const P = s.w.P, R = [1, 2, 3].slice(0, n), ok = v => R.includes(v), lo = N => N.indexOf(Math.min(...N)) + 1;
  for (const b of ['hd'].concat(LD_DV)) {
    if (b === 'al' && !warOn(sl)) continue;
    const kind = b === 'hd' ? ldMeHd(s, k) : LD_G[b], mt = kind && ldAt(s, kind, k) && (b === 'hd' || !s.tracks[kind].hd) ? s.tracks[kind] : null, top = !!mt && (b === 'hd' || !!mt.lead), T = ldTops(s, k, b), U = new Set();
    if (top) { if (!ok(mt.dv)) mt.dv = R.find(d => !T.some(i => P[i].dv === d)) || 1; U.add(mt.dv); }
    for (const id of T) { const r = P[id]; if (!ok(r.dv) || U.has(r.dv)) r.dv = R.find(d => !U.has(d) && !T.some(i => i !== id && P[i].dv === d)) || R.find(d => !U.has(d)) || 1; U.add(r.dv); }
    if (b === 'hd') continue;
    const N = R.map(() => 0), M = ldMem(s, k, b).filter(id => !T.includes(id)); U.forEach(d => N[d - 1]++);
    for (const id of M) if (ok(P[id].dv)) N[P[id].dv - 1]++;
    if (mt && !top && ok(mt.dv)) N[mt.dv - 1]++;
    for (const id of M) if (!ok(P[id].dv)) { P[id].dv = lo(N); N[P[id].dv - 1]++; }
    if (mt && !top && !ok(mt.dv)) { mt.dv = lo(N); N[mt.dv - 1]++; }
    for (let i = 0; i < 6 && Math.max(...N) - Math.min(...N) >= 2; i++) { const d = N.indexOf(Math.max(...N)) + 1, id = M.filter(x => P[x].dv === d).pop(); if (!id) break; N[d - 1]--; P[id].dv = lo(N); N[P[id].dv - 1]++; }
  }
  const G = ldGrps(s, k), D = c.dg = c.dg || {}, N = R.map(() => 0);
  for (const x in D) if (!ok(D[x]) || !G.some(g => g.id === x)) delete D[x]; else N[D[x] - 1]++;
  for (const g of G) if (!D[g.id]) { D[g.id] = lo(N); N[D[g.id] - 1]++; }
  for (let i = 0; i < 6; i++) { const a = Math.max(...N), z = Math.min(...N); if (a - z < (z ? 3 : 2)) break; const d = N.indexOf(a) + 1, x = Object.keys(D).filter(y => D[y] === d).pop(); N[d - 1]--; D[x] = lo(N); N[D[x] - 1]++; }
  c.d0 = 1; // 처음 나눔이 끝났다 (이 뒤로 빈 팀장 자리는 겨루기 · 밖에서 찾기)
}

// ── 세계 회사의 팀장 자리 ──
function ldSeats(k, sl) {
  const L = wcoSeatsOf(sl).filter(x => x !== 'ceo'); if (warOn(sl)) L.push('al'); if ((sl.kd === 'music' || sl.kd === 'vtuber') && k.startsWith('ag:')) L.push('tr');
  const O = []; for (const b of L) if (LD_DV.includes(b)) O.push(...ldSlots(k, b)); else O.push(b); return O;
}
function ldTop(s, k, g) { const c = s.w.C[k]; return !c ? null : g === 'al' ? (c.anr || [])[0] || null : g === 'tr' ? c.trl || null : c[g] || null; }
function ldTrs(s, k) { const id = k.slice(3), M = s.tp && s.tp.at && s.tp.at[id], o = []; if (M) for (const tk of Object.keys(M)) for (const i of tpTrIds(M, tk)) { const r = s.w.P[i]; if (r && r.ag === id && r.tk === tk && r.st !== 2 && tpTrOk(s, r)) o.push(i); } return o; }
function ldTeam(s, k, g) { const b = ldB(g), T = ldTops(s, k, b); return ldMem(s, k, b).filter(id => !T.includes(id)); }
function ldSk(s, id, g) { const r = s.w.P[id], b = ldB(g); return !r ? 0 : b === 'al' ? warLv(s, id) : b === 'tr' ? tpTeach(r, r.tk) : wcoLv(s, id, WCO_J[b].k); }
function ldYrs(s, id, g) { const r = s.w.P[id], y = r && (ldB(g) === 'tr' ? r.ty : r.ps && r.ps[0]); return y == null ? 0 : calY(s) - y; }
function ldV(s, id, g) { return ldSk(s, id, g) + ldTen(ldYrs(s, id, g)); }
// 그 회사가 팀장에게 바라는 실력
function ldStd(s, k, g) { const t = wcoSlot(k).t, b = ldB(g); return b === 'al' ? coRoleVals(t, 0).lv - 12 : b === 'tr' ? coStaffLE(t, 'trainer') : WCO_J[b].L[t]; }
function ldPut(s, k, g, id) {
  const c = s.w.C[k], r = s.w.P[id], b = ldB(g);
  if (g !== b) { c[g] = id; ldTitle(s, k, b, id, true); }
  else if (g === 'al') { const A = c.anr, i = A.indexOf(id); if (i > 0) A[i] = null; warSit(s, k, 0, r, r.ps[0]); }
  else if (g === 'tr') c.trl = id;
  else { const x = WCO_TX[g]; c[g] = id; c[x] = (c[x] || []).filter(i => i && i !== id); if (!c[x].length) delete c[x]; }
}
function ldSit(s, k, g, id) { const dv = ldDvOf(s, k, g); ldPut(s, k, g, id); if (dv) s.w.P[id].dv = dv; }
function ldVcOff(c, g) { if (c && c.vc) { delete c.vc[g]; if (!Object.keys(c.vc).length) delete c.vc; } }
// 비어 있는 팀장 자리를 본다 (정해진 셈만 — 카드를 여는 화면에서도 불린다). 여러 번 불러도 같다
function ldFix(s, k, g) {
  const c = s.w.C[k]; if (!c || wcoMine(s, k)) return;
  const b = ldB(g);
  if (LD_DV.includes(b)) { ldPtr(s, k, b); if (c.trl !== undefined || b !== 'tr') ldShift(s, k, b); }
  for (const x of ldSlots(k, b)) ldFix1(s, k, x, b);
}
function ldFix1(s, k, g, b) {
  const c = s.w.C[k];
  if (ldTop(s, k, g) || ldHold(s, k, g)) { ldVcOff(c, g); return; }
  if (b === 'hd') { ldFixHd(s, k, g); return; }
  const dv = ldDvOf(s, k, g), plus = d => dv && d === dv ? LD.same : 0; let q = null, qv = -1;
  if (!dv && ldDvN(k) >= 2) { ldVcOff(c, g); return; } // 본부마다 이미 팀장이 있다 (플레이어가 팀장이 된 달 — 첫 칸 사람이 아직 옮기기 전)
  for (const id of ldTeam(s, k, g)) { const v = ldV(s, id, g) + plus(s.w.P[id].dv); if (v > qv) { q = id; qv = v; } }
  //   처음 정하는 트레이닝 팀장 · 다른 본부 팀장 (세계를 만들 때 · 하던 저장): 찾지 않고 바로
  if (g === 'tr' && c.trl === undefined || g !== b && !c.d0) { if (q) { ldSit(s, k, g, q); return; } if (g === 'tr') c.trl = null; }
  const kind = LD_G[b], t = kind && ldAt(s, kind, k) ? s.tracks[kind] : null;
  if (t && ldReady(s, kind) && !(t.leadNo > s.t) && ldMyV(s, kind) + plus(t.dv) >= qv) { ldAsk(s, kind, t, q, g, dv); if (ldHold(s, k, g)) return; }
  const m = ldCal(s), t0 = c.vc && c.vc[g] != null ? c.vc[g] : m;
  //   A&R 팀은 정원이 있다 — 사람이 다 찼으면 (플레이어가 팀장에서 내려온 때 · 다른 본부 팀장이 본부장이 된 때) 밖에서 데려오지 않는다
  const full = b === 'al' && warIds(s, k).length + (warMe(s, k) ? 1 : 0) >= (WAR.n[wcoSlot(k).t] || 0);
  if (q && (full || ldSk(s, q, g) >= ldStd(s, k, g) - LD.gap || m - t0 >= LD.open)) { ldVcOff(c, g); ldSit(s, k, g, q); return; }
  (c.vc = c.vc || {})[g] = t0;
}
// 본부장 자리: 그 회사 팀장들과 플레이어 (팀장)를 견준다. 모자라면 밖에서도 (ldSeek), 기한이 지나면 가장 나은 팀장이
function ldHdV(s, k, sk, std, yrs, biz) { return sk - std + ldTen(yrs) + LD.hd.biz * Math.max(0, biz - WCO_J.hd.L[wcoSlot(k).t]); } // 사업을 배우지 않은 A&R · 트레이너 팀장도 제 일로 올라간다 (사업은 덤)
function ldHdReady(s, kind) { const t = ldMe(s, kind); return !!t && !!t.lead && t.la != null && s.t - t.la >= LD.hd.yr * 12 && t.rep >= ldRq(kind) + LD.hd.up && !(t.hdNo > s.t); }
function ldHdMyV(s, kind, k) { const t = s.tracks[kind], g = LD_KG[kind]; return ldHdV(s, k, ldMySk(s, kind), g ? ldStd(s, k, g) : coRoleVals(wcoSlot(k).t, 0).lv, (t.months || 0) / 12, lv(me(s), 'biz')) + Math.max(0, (t.rep - ldRq(kind)) * LD.rep); }
function ldFixHd(s, k, g) {
  const c = s.w.C[k], sl = wcoSlot(k), y = calY(s), dv = ldDvOf(s, k, g), plus = d => dv && d === dv ? LD.same : 0; let q = null, qv = -1e9;
  if (!dv && ldDvN(k) >= 2) { ldVcOff(c, g); return; }
  for (const x of ldSeats(k, sl)) {
    const id = ldB(x) === 'hd' ? null : ldTop(s, k, x), r = id && s.w.P[id], p = id && s.people[id];
    if (!r || !wcoAlive(s, id) || (p && p.co) || y - r.by > LD.hd.a || ldYrs(s, id, x) < LD.hd.yr) continue;
    const v = ldHdV(s, k, ldSk(s, id, x), ldStd(s, k, x), ldYrs(s, id, x), wcoLv(s, id, 'biz')) + plus(r.dv);
    if (v > qv) { q = [id, x]; qv = v; }
  }
  const kind = LD_ALL.find(kd => ldAt(s, kd, k) && ldHdReady(s, kd)), t = kind && s.tracks[kind];
  if (t && ldHdMyV(s, kind, k) + plus(t.dv) >= Math.max(qv, LD.hd.min)) { ldAsk(s, kind, t, q && q[0], g, dv); if (ldHold(s, k, g)) return; }
  const m = ldCal(s), t0 = c.vc && c.vc[g] != null ? c.vc[g] : m;
  if (q && (qv >= LD.hd.min || m - t0 >= LD.open)) { ldVcOff(c, g); ldGo(s, q[0], k, q[1], k, g, true, 'up'); return; }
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
    const M = {}, G = {}, y = calY(s), m0 = y * 12 + calM(s) - 24;
    for (const n of (s.npc && s.npc.L) || []) { if (!n.ag || !n.disc) continue; for (let i = n.disc.length - 1; i >= 0; i--) { const D = n.disc[i]; if (D.y * 12 + D.m - 1 < m0) break; const p = (D.s || []).reduce((a, g) => g[4] && (!a || g[4] < a) ? g[4] : a, 0); const v = !p ? 0 : p <= 1 ? 1 : p <= 10 ? 0.8 : p <= 30 ? 0.55 : p <= 100 ? 0.3 : 0; (M[n.ag] = M[n.ag] || []).push(v); (G[n.id] = G[n.id] || []).push(v); } }
    LD_AL = { t: s.t, w: s.w, M, G };
  }
  const L = LD_AL.M[nm]; return L && L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0;
}
// 본부의 두 해 앨범 성적 (맡은 그룹들이 낸 앨범마다 가장 높은 순위 — 앨범이 없으면 0)
function ldDvAlb(s, k, dv) { ldAlb(s, ''); const L = ldDvGrps(s, k, dv).flatMap(g => LD_AL.G[g.id] || []); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0; }
function ldPerf(s, k, g0) {
  const g = ldB(g0), dv = ldDvN(k) >= 2 ? ldDvOf(s, k, g0) : 0;
  const c = s.w.C[k], sl = wcoSlot(k), y = calY(s), r = U.clamp((c.r - WCO.r0[sl.t] + 12) / 36, 0, 1), ac = i => (c.ac || []).filter(e => y - e[0] <= 2).reduce((a, e) => a + (e[i] || 0), 0), kind = g === 'hd' ? ldMeHd(s, k) : LD_G[g];
  const b = g === 'al' ? (dv && sl.kd === 'music' ? ldDvAlb(s, k, dv) : ldAlb(s, sl.n)) : g === 'hd' ? (dv && sl.kd === 'music' ? r * 0.4 + ldDvAlb(s, k, dv) * 0.6 : r) : g === 'mk' ? r * 0.7 + Math.min(1, (c.rw || []).filter(e => y - e[0] <= 1).length / WCO.rwN) * 0.3 : g === 'tr' ? r * 0.7 + Math.min(1, ac(2) / 3) * 0.3 : g === 'hh' ? r * 0.7 + Math.min(1, ac(1) / 10) * 0.3 : r;
  return kind && ldAt(s, kind, k) && (!dv || s.tracks[kind].dv === dv) ? b * (1 - LD.hot) + ldMyP(s.tracks[kind]) * LD.hot : b; // 플레이어가 있는 본부의 팀만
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
function ldNeed(s, k, g, top) { const b = ldB(g); return ldStd(s, k, g) - (top || b === 'tr' ? 0 : b === 'al' ? 11 : 4) - LD.sc.gap; }
// 회사 k의 g 일에 올 만한 다른 회사 팀장: 더 큰 회사로, 같은 크기면 평판이 더 높거나 비슷한 회사의 팀장으로만. top 팀장 자리 · tk 트레이너 분야
function ldCands(s, k, g, top, tk) {
  //   v393: 본부장 자리는 다른 회사 본부장 (팀장과 같은 규칙) · 더 큰 회사의 팀장 (up)도
  const c = s.w.C[k], sl = wcoSlot(k), y = calY(s), O = [], std = ldNeed(s, k, g, top), b = ldB(g);
  for (const e of ldLeads(s)) {
    const eb = ldB(e.g), up = b === 'hd' && eb !== 'hd';
    if ((eb !== b && !up) || e.k === k || ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id)) continue;
    const l2 = wcoSlot(e.k), r = s.w.P[e.id], x = s.people[e.id];
    if ((l2.mk || 'kr') !== (sl.mk || 'kr') || (x && x.co) || (up ? l2.t <= sl.t || l2.kd !== sl.kd : sl.t < l2.t || sl.t === l2.t && !top)) continue;
    if (y - r.by > LD.sc.a || ldNo(s, r) || ldYrs(s, e.id, e.g) < (up ? LD.hd.yr : LD.sc.yr) || !wcoNrOk(c, r, y) || (b === 'tr' && tk && r.tk !== tk) || ldSk(s, e.id, e.g) < (up ? ldStd(s, e.k, e.g) - LD.sc.gap : std)) continue;
    const p = Math.pow(ldPerf(s, e.k, e.g), 3), v = ldSk(s, e.id, e.g) / 100;
    if (sl.t === l2.t && c.r < s.w.C[e.k].r + LD.sc.rep) continue;
    O.push([e, (LD.sc.p[0] + LD.sc.p[1] * p) * (0.35 + 1.65 * v * v) * (l2.kd === sl.kd ? 1 : LD.sc.other) * (up ? LD.hd.other : 1)]);
  }
  return O;
}
// 제의받은 팀장이 갈 가능성: 회사 크기 · 평판 차이, 지금 회사에 있은 햇수, 지금 회사가 빚 · 긴축 중인지, 성격, 플레이어와의 사이
function ldYesP(s, e, k, top, g) {
  const A = s.w.C[e.k], B = s.w.C[k], a = wcoSlot(e.k), b = wcoSlot(k), r = s.w.P[e.id], x = s.people[e.id], Y = LD.yes, kind = LD_G[ldB(e.g)];
  let u = (g && ldB(g) === 'hd' && ldB(e.g) !== 'hd' ? LD.hd.yes : 0) + (b.t - a.t) * Y.t + (B.r - A.r) / 25 * Y.r + (top ? 0 : Y.mem) + Math.min(1, ldYrs(s, e.id, e.g) / 12) * Y.ten;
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
  if (U.chance(ldYesP(s, e, k, top, g))) { ldGo(s, e.id, e.k, e.g, k, g, top, 'scout'); return true; }
  ldNope(s, e, k);
  return false;
}
// 팀이 이미 넘치지 않는가 (한 명 더 와도 필요보다 한 명 많은 것까지 — worldco.js wcoStLoose가 그대로 둔다). A&R은 정원이 있어 빈자리가 있거나, 그 사람보다 sc.gap 넘게 못 듣는 담당자가 자리를 내줄 때 (그 담당자 번호)
function ldRoom(s, k, g0, id) {
  const c = s.w.C[k], sl = wcoSlot(k), g = ldB(g0);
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
    const b = ldB(e.g), p = b === 'hd' ? 0 : Math.pow(ldPerf(s, e.k, e.g), 4), r = s.w.P[e.id], y = calY(s);
    if (b === 'hd' || !U.chance(LD.star * p / 12) || ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id) || ldNo(s, r) || y - r.by > LD.sc.a || ldYrs(s, e.id, e.g) < LD.sc.yr || (s.people[e.id] && s.people[e.id].co)) continue;
    const a = wcoSlot(e.k), B = Object.keys(s.w.C).filter(k => { const b = wcoSlot(k), c = s.w.C[k]; return b && !(b.o && b.o.off) && b.t > a.t && b.kd === a.kd && (b.mk || 'kr') === (a.mk || 'kr') && !wcoMine(s, k) && c.hm !== s.t && wcoStRoom(s, k) && wcoNrOk(c, r, y) && ldSk(s, e.id, e.g) >= ldNeed(s, k, e.g, false) && ldRoom(s, k, e.g, e.id); });
    if (!B.length) continue;
    const k = U.wpick(B, x => 10 + s.w.C[x].r);
    if (U.chance(ldYesP(s, e, k, false))) {
      const w = ldRoom(s, k, e.g, e.id), A = s.w.C[k].anr; if (typeof w === 'string') { wcoOut(s, k, A, A.indexOf(w), y, 'gone'); (s.w.C[k].nr = s.w.C[k].nr || {})[w] = y; } // 자리를 내준 A&R 담당자
      const g2 = ldSlots(k, b).find(x => !ldTop(s, k, x) && !ldHold(s, k, x)); s.w.C[k].hm = s.t; ldGo(s, e.id, e.k, e.g, k, g2 || b, !!g2, 'scout'); } else ldNope(s, e, k);
  }
}
function ldNo(s, r) { return r.sn != null && ldCal(s) - r.sn < LD.no; }
function ldNope(s, e, k) { const r = s.w.P[e.id], kind = LD_G[ldB(e.g)]; r.sn = ldCal(s); if (kind && ldAt(s, kind, e.k) && ldNow(s, kind) === e.id) addLog(s, `${r.n} ${josa(LD_N[kind].split(' ').pop(), '이가')} 「${wcoSlot(k).n}」의 스카우트 제의를 거절했다.`, 'career'); }
// 팀장이 다른 자리로 간다 — 지난 일이 남고, 만난 사람이면 그 사람 그대로. 뒤 버전의 경력 이직도 이 길을 쓴다
//   k1 · g1 떠나는 자리 (팀장 · 본부장), k2 · g2 갈 자리 (top이면 팀장 · 본부장 · 'ceo' 대표, 아니면 팀원), why 'scout' · 'ceo' · 'up' 본부장으로
function ldGo(s, id, k1, g1, k2, g2, top, why) {
  const r = s.w.P[id], y = calY(s), c1 = s.w.C[k1], c2 = s.w.C[k2], sl = wcoSlot(k2), tk = r.tk, b1 = ldB(g1), b2 = g2 === 'ceo' ? 'ceo' : ldB(g2), dv = top && b2 !== 'ceo' ? ldDvOf(s, k2, g2) : 0;
  LD_TO = { n: sl.n, j: b2 === 'ceo' ? '대표' : top ? LD_GN[b2] : LD_TN[b2] || LD_GN[b2], in: k1 === k2 ? 1 : 0, t: top || b2 === 'ceo' ? 1 : 0 }; LD_HOW = why;
  try {
    if (b1 === 'tr') { const a = k1.slice(3), M = s.tp.at[a]; tpTrEnd(s, r, y, wcoSlot(k1).n, true); if (M) tpTrSet(s, a, tk, tpTrIds(M, tk).filter(i => i !== id).map(i => s.w.P[i]).filter(Boolean)); }
    else if (b1 === 'al') wcoOut(s, k1, c1.anr, c1.anr.indexOf(id), y, why);
    else if (c1[g1] === id && (g1 === b1 || b1 === 'hd')) wcoOut(s, k1, c1, g1, y, why);
    else { const x = WCO_TX[b1], A = c1[x]; wcoOut(s, k1, A, A.indexOf(id), y, why); c1[x] = A.filter(Boolean); if (!c1[x].length) delete c1[x]; }
  } finally { LD_TO = null; LD_HOW = null; }
  const x = s.people[id], ptr = top && LD_DV.includes(b2) && g2 !== b2;
  //   사업을 배우지 않은 A&R · 트레이너 팀장이 본부장이 되면 새로 회사를 세운 사람처럼 낮게 시작해 일하며 는다 (worldco.js wcoFoundPick · wcoGrow)
  //   v395: 설득은 wcoSit이 (npc.js msPersUp)
  if (b2 === 'hd' && r.sk && !r.sk.biz) { const L = U.int(10, 22); r.sk.biz = [L, Math.max(L, rollPot({ tal: wTalR(s, r), by: r.by }, 'biz'))]; if (x && x.alive !== false && !has(x, 'biz')) learnSkill(s, x, 'biz', L); }
  if (b2 === 'ceo' || b2 === 'hd') wcoSit(s, k2, g2, r, y);
  else if (b2 === 'tr') { tpTrSeat(s, r, y); tpTrPut(s, k2.slice(3), tk, r, y); if (x && x.alive !== false) { r.ret = 1; x.job = trFieldN(tk); } if (top && !ptr) c2.trl = id; }
  else if (b2 === 'al') { const A = c2.anr = c2.anr || []; let i = 0; if (!top || ptr) { i = A.findIndex((z, j) => j && !z); if (i < 0) i = Math.max(1, A.length); } warSit(s, k2, i, r, y); if (x && !ldAt(s, 'anr', k2)) x.coT = null; }
  else if (top && !ptr) wcoSit(s, k2, g2, r, y);
  else wcoSitX(s, k2, b2, r, y);
  if (ptr) { c2[g2] = id; ldTitle(s, k2, b2, id, true); }
  if (dv) r.dv = dv; else delete r.dv;
  if (top && b2 !== 'ceo') ldVcOff(c2, g2);
  //   하나뿐이던 분야 트레이너가 갔으면 그 분야는 바로 새로 (분야마다 한 명은 회사가 돌아가는 바탕 — npc.js tpTrMonth. 봇이 찾음: 한 달 비었다)
  if (b1 === 'tr' && TP.trk.includes(tk) && AG[k1.slice(3)] && AG[k1.slice(3)].kind === 'music' && !tpTrIds((s.tp.at || {})[k1.slice(3)], tk).length) tpTrHire(s, AG[k1.slice(3)], tk);
  ldFix(s, k1, g1);
}
// 대표 자리가 비었을 때 (worldco.js wcoYear — 밖에서 찾기 전에): 그 회사 팀장과 더 큰 회사의 팀장을 회사가 바라는 대표 실력과 견준다. 앉혔으면 true
function ldCeo(s, k, no) {
  const sl = wcoSlot(k), c = s.w.C[k], y = calY(s), J = WCO_J[wcoJob(sl, 'ceo')], D = LD.ceo; let b = null, bv = coHHc(J.L[sl.t]);
  if (sl.kd === 'acad') return false; // 원장은 가르치는 사람 (교육)
  for (const e of ldLeads(s)) {
    const inn = e.k === k, l2 = wcoSlot(e.k), r = s.w.P[e.id], x = s.people[e.id];
    if (ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id) || (l2.mk || 'kr') !== (sl.mk || 'kr') || (!inn && (l2.kd !== sl.kd || l2.t <= sl.t)) || !r.sk || !r.sk[J.k]) continue;
    if (y - r.by < J.a[0] - 3 || y - r.by > J.a[1] || ldYrs(s, e.id, e.g) < D.yr || (x && x.co) || ldNo(s, r) || !wcoNrOk(c, r, y)) continue;
    const p = ldPerf(s, e.k, e.g), w = inn ? D.in : D.out, v = coHHc(wcoLv(s, e.id, J.k)) * (w[0] + w[1] * p * p) * (ldB(e.g) === 'hd' ? D.hd : 1);
    if (v > bv) { b = e; bv = v; }
  }
  if (!no && ldCeoMe(s, k, bv)) return true; // v393: 플레이어가 그 회사 본부장
  if (!b) return false;
  ldGo(s, b.id, b.k, b.g, k, 'ceo', true, 'ceo');
  return true;
}

// v393: 그 회사 대표가 비었을 때 본부장인 플레이어 — 팀장 · 다른 본부장보다 나으면 대표 제의 (company.js ceo_offer). 맡을 수 있는 회사 종류만 (hireJobF). 사양하면 ldCeoNo가 바로 다음 사람을
function ldCeoMe(s, k, bv) {
  const kind = ldMeHd(s, k); if (!kind || typeof hireOK !== 'function' || trackOn(s, 'agency') || hasQ(s, 'ceo_offer') || !hireOK(s, kind)) return false;
  const c = s.w.C[k], L = lv(me(s), 'biz'), p = ldPerf(s, k, s.tracks[kind].hd), w = LD.ceo.in; if (L < 30 || coHHc(L) * (w[0] + w[1] * p * p) * LD.ceo.hd < bv) return false;
  s.cd.ceoOffer = s.t + HIRE_CD; queueEv(s, 'ceo_offer', 0, { job: kind, hd: LD_PC[k] && LD_PC[k].t === s.t ? LD_PC[k].n : 1 }, true);
  return true;
}
function ldCeoNo(s, n) { const k = wcoOn(s) && wcoKeyC(s, n), c = k && s.w.C[k]; if (c && !c.ceo && !wcoMine(s, k) && !ldCeo(s, k, true)) wcoFill(s, k, 'ceo', calY(s), wcoPool(s, calY(s)), false, true); }

// ── 팀장이 나갔다 (worldco.js wcoOut · npc.js tpTrEnd) — 플레이어가 그 팀이면 적어 둔다 (t.lv — 창 emp_lead가 읽는다) ──
function ldLeft(s, k, g, id, how) {
  const b = ldB(g), dv = ldDvN(k) >= 2 ? (s.w.P[id] || {}).dv : 0;
  for (const kind of b === 'hd' ? LD_ALL : [LD_G[b]]) {
    if (!kind || !ldAt(s, kind, k)) continue;
    const t = s.tracks[kind]; if (t.hd || dv && t.dv && t.dv !== dv || b === 'hd' && !t.lead) continue; // 다른 본부 사람 · 본부장이 떠난 일은 팀장에게만
    t.lv = Object.assign({ id, how: LD_HOW || how, m: s.t }, b === 'hd' ? { hd: 1 } : {}, LD_TO ? { to: LD_TO } : {}, (LD_HOW || how) === 'ceo' && LD_PC[k] && LD_PC[k].t === s.t ? { pc: [LD_PC[k].n, LD_PC[k].w] } : {});
  }
}
const LD_PC = {}; // 회사마다 방금 물러난 대표 (이름 · 까닭 — 저장하지 않는다): '○○ 대표가 은퇴하고 △△ 팀장이 …'
function ldOut(s, k, c, seat, id, why) {
  const C = s.w.C[k], r = s.w.P[id];
  if (!C || !r) return;
  if (seat === 'ceo') LD_PC[k] = { n: r.n, w: why, t: s.t };
  else {
    const g = c === C.anr && seat === 0 ? 'al' : c === C && (LD_G[seat] || ldB(seat) === 'hd') ? seat : ['mk2', 'mk3', 'al2', 'al3'].find(x => C[x] === id);
    if (g) { ldLeft(s, k, g, id, why); if (g !== seat && g.length > 2 && ldB(g) !== 'hd') delete C[g]; }
  }
  delete r.dv;
}
function ldTrOut(s, r) {
  const k = 'ag:' + r.ag, c = wcoOn(s) && s.w.C[k], how = r.st === 2 ? 'die' : calY(s) - r.by >= TP.trr[0] ? 'old' : 'gone'; if (!c) return;
  const g = c.trl === r.id ? 'tr' : ['tr2', 'tr3'].find(x => c[x] === r.id);
  if (g) { ldLeft(s, k, g, r.id, how); if (g === 'tr') c.trl = null; else delete c[g]; }
  delete r.dv;
}

// ── 따로 만든 팀 (연기 트레이너 · 편집자 · 애니메이터) ──
function ldTk(s, kind) { const x = jobTeams(s, kind).find(e => e.me || s.tracks[kind].hd); return x ? x.tk : null; }
// 플레이어가 그 팀에서 일하면 그 직업 (work.js coRefill · mcn.js mcnGrow)
function ldTkMe(s, tk) { return LD_CO.find(kind => ldMe(s, kind) && !s.tracks[kind].hd && ldTk(s, kind) === tk) || null; }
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
//   g 칸 · dv 본부 (없으면 0). 본부장이면 d.hd
function ldAsk(s, kind, t, alt, g, dv) { if (hasQd(s, 'emp_lead', d => d.kind === kind)) return; t.lo = s.t; if (g) t.lg = g; else delete t.lg; queueEv(s, 'emp_lead', 0, Object.assign({ kind, alt: alt || null }, dv ? { dv } : {}, g && ldB(g) === 'hd' ? { hd: 1 } : {}), true); }
function ldName(s, id) { const x = s.people[id], r = wOn(s) && s.w.P[id]; return x ? x.name : r ? r.n : ''; }
// 지금 앉은 팀장 번호 (플레이어가 다니는 회사)
function ldNow(s, kind) {
  const g = LD_KG[kind];
  if (g) { const k = ldKey(s, kind), t = s.tracks[kind]; if (!k || !wcoOn(s) || !s.w.C[k]) return null; return ldDvN(k) >= 2 && t.dv ? ldTops(s, k, g).find(id => s.w.P[id].dv === t.dv) || null : ldTop(s, k, g); } // v393: 그 본부의 팀장
  const tk = ldTk(s, kind), c = tk && coTeamRec(s, tk); return c ? c.lead : null;
}
// 그 본부의 본부장 (세계 사람 — 플레이어가 본부장이면 null)
function ldHdNow(s, k, dv) { return ldTops(s, k, 'hd').find(id => !dv || s.w.P[id].dv === dv) || null; }
// 플레이어가 다니는 회사에서 플레이어의 자리를 맞춘다: 팀장이면 첫 칸을 비우고 (앉아 있던 사람은 다른 본부 칸 · 없으면 팀원으로), 본부를 정한다
function ldMeFix(s, kind, t) {
  const b = LD_KG[kind], k = ldKey(s, kind), c = k && wcoOn(s) && s.w.C[k]; if (!c || wcoMine(s, k)) { delete t.dv; return; }
  if (b && t.lead) {
    if (b !== 'al' && ldDvN(k) >= 2 && !t.dv) { const g = ldSlots(k, b).find(x => !ldTop(s, k, x)); if (g) t.dv = ldDvFree(s, k, b); }
    const o = b === 'mk' ? c.mk : b === 'tr' ? c.trl : null;
    if (b === 'mk' && o) { (c.mx = c.mx || []).push(o); c.mk = null; ldPtrPut(s, k, b, o); }
    if (b === 'tr' && o) { c.trl = null; ldPtrPut(s, k, b, o); }
    if (b === 'al') anrSync(s);
  }
  if (ldDvN(k) < 2) { delete t.dv; return; }
  ldDvFix(s, k);
  //   팀원이면 플레이어네 본부 팀장이 첫 칸으로 (A&R이 올린 곡을 거르는 팀장 = 플레이어네 팀장)
  if (b && !t.lead) { const L = ldNow(s, kind), o = ldTop(s, k, b), g = L && o && L !== o ? ldSlots(k, b).find(x => x !== b && ldTop(s, k, x) === L) : null; if (g) { c[g] = o; if (b === 'tr') c.trl = L; else if (b === 'mk') { c.mx[c.mx.indexOf(L)] = o; c.mk = L; } else { const A = c.anr; A[A.indexOf(L)] = o; A[0] = L; } } }
}
// 팀장이 없는 본부 (세계 사람만 보고)
function ldDvFree(s, k, b) { const U = ldTops(s, k, b).map(i => s.w.P[i].dv); return [1, 2, 3].slice(0, ldDvN(k)).find(d => !U.includes(d)) || 1; }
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
    if (t.lo != null && s.t - t.lo > 2) { delete t.lo; delete t.lg; }
    if (t.hd) { ldHdKeep(s, kind, t); continue; }
    if (t.lead) { if (t.la == null) t.la = s.t; } else delete t.la; // 이 회사에서 팀장이 된 달 (본부장 자격)
    ldMeFix(s, kind, t);
    if (LD_CO.includes(kind)) ldCoMonth(s, kind); else ldLook(s, kind);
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
function ldTake(s, kind, dv) {
  const t = ldMe(s, kind); if (!t) return '';
  const o = t.sal, n = ldSal(s, kind);
  t.lead = true; t.jr = 1; if (t.lsal) delete t.lsal; else t.salBase0 = t.salBase || o; t.salBase = n;
  t.sal = n; t.everLead = true; t.la = s.t; delete t.lo; delete t.lg; delete t.lv;
  if (dv) t.dv = dv;
  ldMeFix(s, kind, t);
  const k = LD_KG[kind] && ldKey(s, kind); if (k && s.w.C[k]) ldFix(s, k, LD_KG[kind]);
  const nm = `${ldDvPre(s, kind, t)}${LD_N[kind]}`;
  milestone(s, `${age(s)}세에 ${t.agN} ${josa(nm, '이가')} 되었다.`);
  return `${t.agN} ${josa(nm, '이가')} 되었다! 월급이 ${fmtWon(n)}으로 올랐다.`;
}
// '제2본부 ' (본부가 있는 회사에서만)
function ldDvPre(s, kind, t) { const k = wcoOn(s) ? ldKey(s, kind) : null, n = k && s.w.C[k] ? ldDvNm(k, t.dv) : ''; return n ? n + ' ' : ''; }
// ── v393 플레이어 본부장 ──
//   하던 일 (맡은 그룹 · 연습생 · 고르던 곡)은 팀에 넘기고, 달마다 본부를 운영한다. 반기마다 (1월 · 7월) 본부 회의 (hd_meet): 그 본부 그룹들의 실제 성적으로 업무 평가 · 성과급을 받고, 활동 계획표 (cbplan.js cb_half — v396)를 정한다
function ldHdSal(t) { return Math.round(t.sal * LD.hd.sal / 1e4) * 1e4; }
function ldHdTake(s, kind, dv) {
  const t = ldMe(s, kind), k = t && ldKey(s, kind); if (!t || !k || !s.w.C[k]) return '';
  const g = ldSlots(k, 'hd').find(x => !ldTop(s, k, x) && (!dv || ldDvOf(s, k, x) === dv)) || ldSlots(k, 'hd').find(x => !ldTop(s, k, x)); if (!g) return '자리가 이미 찼다.';
  const b = LD_KG[kind], d1 = ldDvOf(s, k, g);
  s.queue = s.queue.filter(q => !/^(mk_(promo|launch|ad|cb|issue)|tr_eval|atr_eval|anr_(pick|warn))/.test(q.id)); // 하던 일의 창은 팀이 이어받는다
  t.sal = ldHdSal(t); t.salBase = t.sal; delete t.lo; delete t.lg; delete t.lv; delete t.la;
  if (kind === 'anr') anrOff(s);
  t.lead = false; t.hd = g; t.jr = 1; if (d1) t.dv = d1; else delete t.dv; t.hr = ldHdNext(s);
  if (kind === 'marketer') Object.assign(t, { groups: [], cb: null, launch: null, ad: null });
  if (t.students) { for (const id of t.students) { const x = s.people[id]; if (x && x.rel === '제자') x.rel = '지인'; } t.students = []; }
  const tag = learnMe(s, 'biz') + learnMe(s, 'pers', null, true); // v395: 설득도
  if (b) ldFix(s, k, b);
  ldFix(s, k, 'hd'); ldDvFix(s, k);
  const nm = `${ldDvPre(s, kind, t)}본부장`;
  milestone(s, `${age(s)}세에 ${t.agN} ${josa(nm, '이가')} 되었다.`);
  return `${t.agN} ${josa(nm, '이가')} 되었다! 월급이 ${fmtWon(t.sal)}으로 올랐다.` + tag;
}
// 본부장에서 내려온다: 팀장으로 (그 팀에 이미 팀장이 있으면 그 사람이 팀원 · 다른 본부로 — ldMeFix). 입대면 자리만 내놓는다 (월급은 그대로)
function ldHdOff(s, kind, army) {
  const t = s.tracks[kind], k = ldKey(s, kind), dv = t.dv; delete t.hd; delete t.hr; delete t.lo; delete t.lg; t.hdNo = s.t + LD.no;
  if (army) { t.lead = false; t.lsal = 1; } else { t.lead = true; t.la = s.t; t.sal = Math.round(t.sal / LD.hd.sal / 1e4) * 1e4; t.salBase = t.sal; t.salBase0 = Math.round(t.sal / leadRaise(kind) / 1e4) * 1e4; t.dv = dv; }
  if (kind === 'marketer') while (t.groups.length < MK_MAX) t.groups.push(mkNewGroup(s, t));
  if (kind === 'trainer') for (let i = 0; i < 3; i++) t.students.push(makeStudent(s, t));
  if (kind === 'acttrainer') for (let i = 0; i < 3; i++) t.students.push(makeActStudent(s, t));
  if (kind === 'anr' && !army) { t.lead = false; anrSit(s, t); t.lead = true; } // 담당자 자리부터 잡고 (정원이 찼으면 곡을 가장 못 듣는 담당자가 나간다 — 입사할 때와 같게) 아래 anrSync가 팀장 칸으로
  if (k && s.w.C[k] && !wcoMine(s, k)) { if (!army) ldMeFix(s, kind, t); if (LD_KG[kind]) ldFix(s, k, LD_KG[kind]); else if (!army) ldCoFix(s, kind); ldFix(s, k, 'hd'); }
}
// 다음 본부 회의: 1월 · 7월 가운데 석 달 넘게 남은 쪽 (v396)
function ldHdNext(s) { const d = 6 - calM(s) % 6; return s.t + (d < 3 ? d + 6 : d); }
// 달마다 (ldMonth): 회사가 작아져 제 칸이 없어졌으면 다른 빈 칸으로, 없으면 팀장으로
function ldHdKeep(s, kind, t) {
  const k = ldKey(s, kind), c = k && wcoOn(s) && s.w.C[k]; if (!c || wcoMine(s, k)) return;
  const S = ldSlots(k, 'hd');
  if (!S.includes(t.hd) || c[t.hd]) {
    const g = S.find(x => !c[x]); if (g) t.hd = g;
    else { ldHdOff(s, kind); addLog(s, `${t.agN}의 본부가 합쳐지면서 본부장 자리에서 내려왔다. 월급도 ${fmtWon(t.sal)}으로 줄었다.`, 'career'); return; }
  }
  if (ldDvN(k) < 2) delete t.dv; else ldDvFix(s, k);
}
// 직업마다 달 처리에서 (월급을 받은 뒤): 본부장이면 하던 일 대신 이것만
function ldHdMonth(s, kind, t) {
  const n = slotsOn(s, 'c_' + kind), p = me(s);
  if (n) { practice(s, p, 'biz', 0.8 * n); practice(s, p, 'pers', 0.8 * n); useSkill(s, p, CAREERS[kind].mainSk(s, t), 0.3 * n); addStress(s, 2); }
  else if (!matRest(s)) t.rep = Math.max(0, t.rep - 1);
  if (t.hr == null) t.hr = ldHdNext(s);
  if (s.t >= t.hr && calM(s) % 6 === 0 && !hasQ(s, 'hd_meet')) { t.hr = s.t + 6; queueEv(s, 'hd_meet', 0, { kind }); }
  if (n && !s.hiatus) ldRnwMonth(s, kind, t); // 일을 쉬는 달에는 묻지 않는다 (다시 일하면 그때 — 아니면 회사가 알아서)
}
// ── v395 재계약 설득 (본부장인 플레이어 — 사용자 2026-12-22 "섭외 매니저의 일을 전부 본부장이 하는 걸로"): 본부 가수의 계약이 끝나기 석 달 앞에 묻는다
//   답은 가수 기록에 (n.rq { v 재계약할 가능성에 더할 값, cut 정산을 올려 줬나, kind · k 플레이어의 직업 · 회사 }) — 계약이 끝나는 달에 쓰고 지운다 (npc.js npcCtEnd). 약속한 활동은 n.pm [무엇, 달력 달] (반기 계획이 읽는다 — v396)
function ldRnwMonth(s, kind, t) {
  const k = ldKey(s, kind); if (!k || !t.dv || !s.w.C[k]) return;
  for (const g of ldDvGrps(s, k, t.dv)) { const n = g.o; if (n && n.ce != null && n.ce > s.t && n.ce - s.t <= LD.rnw.mo && n.ra !== n.ce) { n.ra = n.ce; queueEv(s, 'hd_renew', 0, { kind, id: n.id }, true); } }
}
const LD_WANT = { full: '정규 앨범', con: '새 컨셉', rest: '쉬는 기간', solo: '개인 활동' };
// 그 가수가 바라는 활동 (실제 기록으로): 앨범을 셋 넘게 냈는데 세 해 동안 정규가 없었다 → 한 해에 두 번 이상 냈다 → 같은 컨셉을 세 번 이어서 → 그 밖은 개인 활동
function ldWant(s, n) {
  const L = n.disc || [], m = calY(s) * 12 + calM(s), ago = D => m - (D.y * 12 + D.m - 1);
  return L.length >= 3 && !L.some(D => D.z === 'full' && ago(D) < 36) ? 'full' : L.filter(D => ago(D) < 12).length >= 2 ? 'rest' : L.length && cRunN(n, L[L.length - 1].c) >= 3 ? 'con' : 'solo';
}
// 지금 재계약할 가능성 (아이돌 그룹 npc.js npcIdolPc · 밴드 · 솔로는 성적 순위의 재계약 몫)
function ldRnwP(s, n) {
  return n.f === 'idolg' ? npcIdolPc(s, n).pc : npcCtP(s, n);
}
function ldRnwN(s, d) { const t = ldMe(s, d.kind), n = npcBy(s, d.id), k = t && t.hd ? ldKey(s, d.kind) : null; return n && k && s.w.C[k] && !wcoMine(s, k) && n.ag === wcoSlot(k).n && n.ce != null && n.ce > s.t ? n : null; }
E({
  id: 'hd_renew', cat: '회사', tag: 'career', bg: 'meeting',
  title: (s, d) => `「${d.n}」 재계약`,
  init(s, d) { const n = ldRnwN(s, d); if (!n) { d.skip = true; return; } d.n = n.n; d.w = ldWant(s, n); },
  text(s, d) {
    const n = ldRnwN(s, d); if (!n) return '';
    return `「${n.n}」의 전속 계약이 ${albMonW(n.ce - s.t)} 뒤 끝난다.\n\n팬 ${fmtFans(npcFans(n))} · 데뷔 ${Math.floor((s.t - npcD0(s, n)) / 12) + 1}년 차${n.cn ? ` · 재계약 ${n.cn}번` : ''}\n회사 몫 ${n.cc}% → ${npcCtCut(n)}%\n바라는 활동 · ${LD_WANT[d.w]}\n\n${NPC_F[n.f].team ? '멤버들은' : josa(n.n, '은는')} ${coStayW(ldRnwP(s, n))}.`;
  },
  ch(s, d) {
    const n = ldRnwN(s, d); if (!n) return [{ t: '확인', f: () => '' }];
    const R = LD.rnw, go = (v, o) => s => {
      const n = ldRnwN(s, d); if (!n) return '';
      n.rq = Object.assign({ v, kind: d.kind, k: ldKey(s, d.kind) }, o || {}); if (o && o.pm) { n.pm = [o.pm, ldCal(s)]; delete n.rq.pm; }
      useSkill(s, me(s), 'pers', 0.5);
      return `${NPC_F[n.f].team ? `「${n.n}」 멤버들은` : josa(n.n, '은는')} ${coStayW(ldRnwP(s, n))}.`;
    };
    return [
      { t: '정산을 올려 준다', h: `회사 몫 ${npcCtCut(n)}% → ${Math.max(10, npcCtCut(n) - R.pt)}%`, f: go(R.cut, { cut: 1 }) },
      { t: `${josa(LD_WANT[d.w], '을를')} 약속한다`, f: go(R.want, { pm: d.w }) },
      { t: '말로 설득한다', h: `설득 ${lvi(me(s), 'pers')}`, f: go(R.say * coHHc(lv(me(s), 'pers'))) },
    ];
  },
});
// 계약이 끝난 달의 결과 (npc.js npcCtEnd): 올려 준 정산을 적고, 아직 그 본부장이면 플레이어에게 알린다
function ldRenewed(s, n, q, ok) {
  if (ok && q.cut) n.cc = Math.max(10, n.cc - LD.rnw.pt);
  if (!ok) delete n.pm; else if (n.pm) n.pm = [n.pm[0], ldCal(s), n.cRun && n.cRun.c || '', q.kind, q.k]; // v396: 재계약한 달부터 두 반기 안에 지킨다 (cbplan.js cpProm)
  const t = ldMe(s, q.kind); if (!t || !t.hd || ldKey(s, q.kind) !== q.k) return;
  t.rep = U.clamp(t.rep + (ok ? 1 : -1) * LD.rnw.rep, 0, 100);
  addLog(s, ok ? `「${n.n}」${josa(n.n, '이가').slice(n.n.length)} ${josa(t.agN, '과와')} 재계약했다. 업무 평가 +${LD.rnw.rep}.` : `「${n.n}」${josa(n.n, '은는').slice(n.n.length)} ${josa(t.agN, '과와')} 재계약하지 않았다. 업무 평가 −${LD.rnw.rep}.`, 'career');
}
// 같은 종류 · 같은 크기 회사의 본부 가운데 몇째인가 (1년 앨범 성적 — 음악 기획사, 그 밖은 회사 평판) → [순위, 본부 수]
function ldHdLast(s, k, dv, mo) {
  const m0 = calY(s) * 12 + calM(s) - mo, L = [];
  for (const g of ldDvGrps(s, k, dv)) for (const D of (g.o && g.o.disc || []).slice(-6)) if (D.y * 12 + D.m - 1 >= m0 && D.y * 12 + D.m - 1 < m0 + mo) L.push({ g, D, p: (D.s || []).reduce((a, x) => x[4] && (!a || x[4] < a) ? x[4] : a, 0) });
  return L;
}
function ldHdSc(s, k, dv) { const c = s.w.C[k], L = dv && wcoSlot(k).kd === 'music' ? ldHdLast(s, k, dv, 12) : null; return L ? L.reduce((a, e) => a + (!e.p ? 0 : e.p <= 1 ? 1 : e.p <= 10 ? 0.7 : e.p <= 30 ? 0.4 : e.p <= 100 ? 0.15 : 0), 0) / Math.max(1, ldDvGrps(s, k, dv).length) + c.r / 1e4 : c.r; }
function ldHdRank(s, k, dv) {
  const a = wcoSlot(k), v = ldHdSc(s, k, dv); let n = 0, hi = 0;
  for (const x in s.w.C) { const b = wcoSlot(x); if (!b || b.o.off || b.kd !== a.kd || b.t !== a.t || (b.mk || 'kr') !== (a.mk || 'kr') || wcoMine(s, x)) continue; for (let d = 1; d <= wcoHdN(b); d++) { n++; if (!(x === k && (d === dv || !dv)) && ldHdSc(s, x, dv ? d : 0) > v) hi++; } }
  return [hi + 1, n];
}
// 팀장에서 내려온다 (평가가 떨어짐 — 1년은 다시 후보가 되지 않는다 · 입대 army). 자리는 동료가 (다음 ldFix)
function ldOff(s, kind, army) {
  const t = s.tracks[kind], f = t.wup ? LD.up : 1;
  t.lead = false;
  if (army) t.lsal = 1; // 잘못해서 내려온 것이 아니라 월급은 그대로 (다시 팀장이 될 때 더 오르지 않는다 — ldSal)
  else if (kind === 'marketer') { t.sal = mkSalOf(t); t.salBase = t.sal; }
  else { t.sal = Math.round(t.sal / leadRaise(kind) * f / 1e4) * 1e4; t.salBase = t.salBase0 || t.sal; }
  t.everLead = true; delete t.lo; delete t.lg; delete t.lv; delete t.la; if (!army) t.leadNo = s.t + LD.no;
  if (kind === 'anr') anrSync(s);
}
// 입대 (events.js startArmy — s.army를 적은 뒤): 팀장 자리는 내놓고, 돌아오면 팀원이다
function ldArmy(s) { for (const kind of LD_ALL) { const t = s.tracks[kind]; if (t && t.st === 'active' && (t.lead || t.hd)) { const n = t.hd ? '본부장' : LD_N[kind]; if (t.hd) ldHdOff(s, kind, true); else ldOff(s, kind, true); addLog(s, `입대하면서 ${t.agN} ${n} 자리를 내놓았다.`, 'career'); } if (t) { delete t.lo; delete t.lg; } } }

// ── 입사 ── (다니려는 회사의 팀장 자리가 비어 있나. 마케터 · A&R · 트레이너만 — 따로 만든 팀은 만나기 전에는 늘 팀장이 있다)
//   co: 기획사 id (마케터는 회사 열쇠 — game.js coByKey)
function ldFree(s, kind, co) {
  const g = LD_KG[kind]; if (!g || !wcoOn(s)) return false;
  const b = kind === 'marketer' ? coByKey(co) : null, k = kind === 'marketer' ? b && wcoKeyC(s, b.n) : 'ag:' + co, c = k && s.w.C[k];
  return !!c && !wcoMine(s, k) && ldSeats(k, wcoSlot(k)).includes(g) && ldSlots(k, g).some(x => !ldTop(s, k, x) && !ldHold(s, k, x)) && !(g === 'tr' && c.trl === undefined); // v393: 본부 가운데 한 곳이라도 비었으면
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
function ldBossSay(s, b, hd) { const n = hd ? '본부장' : '팀장'; return LD_EASY.includes(b.trait) && pAge(s, b) > age(s) ? `${n} 자리가 비었으니 자네가 맡아줬으면 하는데.` : `당신이 ${n}을 맡아줬으면 합니다.`; }
function ldBoss(s, kind) { const t = s.tracks[kind], k = LD_KG[kind] ? ldKey(s, kind) : wcoOn(s) ? wcoKeyC(s, t.agN) : null; return k && s.w.C[k] && !wcoMine(s, k) ? wcoHead(s, k) : null; }
//   대사는 사용자가 정한 그대로 (2026-12-22): 플레이어가 나이가 더 많으면 '이제 팀장으로 뵙겠네요' — 다음 팀장이 플레이어일 때만 (ask). 동료가 이어받으면 말없이 떠난다
function ldLvTxt(s, kind, L, ask) {
  if (!L) return '';
  const n = ldName(s, L.id), w = `${n} ${L.hd ? '본부장' : '팀장'}`, x = s.people[L.id] || s.w.P[L.id], q = !x || calY(s) - x.by >= age(s) ? '네 덕이 크다. 자리 잡으면 연락할게.' : ask ? '이제 팀장으로 뵙겠네요.' : '', say = q ? ` "${q}"` : '', to = L.to;
  if (L.how === 'ceo' && to) return (to.in && L.pc ? `${L.pc[0]} 대표가 ${L.pc[1] === 'die' ? '세상을 떠나고' : '은퇴하고'} ` : '') + `${josa(w, '이가')} 「${to.n}」 대표로 ${to.in ? '승진했다' : '자리를 옮겼다'}.`;
  if (L.how === 'up') return `${josa(w, '이가')} 본부장으로 승진했다.`;
  if (L.how === 'scout' && to) return `${josa(w, '이가')} 「${to.n}」 ${josa(to.j, '으로')} 자리를 옮긴다.${say}`;
  if (L.how === 'spin') return `${josa(w, '이가')} 회사를 나가 ${to ? `「${to.n}」${jo(to.n, '을를')}` : '새 회사를'} 세웠다.${say}`;
  return L.how === 'die' ? `${josa(w, '이가')} 세상을 떠났다.` : L.how === 'old' ? `${josa(w, '이가')} 은퇴했다.` : `${josa(w, '이가')} 회사를 나갔다.`;
}
E({
  id: 'emp_lead', cat: '회사', tag: 'career', bg: 'meeting', keepPop: true, // 선택지가 하나인 알림 창도 띄운다 (시안 dev/_mock391-2.png)
  title: (s, d) => `${d.agN} ${d.pre || ''}${d.hd ? '본부장' : LD_N[d.kind]}`,
  init(s, d) {
    const t = ldMe(s, d.kind); if (!t) { d.skip = true; return; }
    d.agN = t.agN; d.lv = t.lv || null; delete t.lv;
    if (d.nw) { d.nw = ldNow(s, d.kind); d.pre = ldDvPre(s, d.kind, t); if (!d.nw || t.hd || ldIsLead(s, d.kind) || !d.lv || d.lv.hd) d.skip = true; return; }
    //   그 사이 자리가 찼거나 자격이 없어졌으면 묻지 않는다
    if (!ldOpenMe(s, d) || !(d.hd ? ldHdReady(s, d.kind) : ldReady(s, d.kind))) { delete t.lo; delete t.lg; d.skip = true; return; }
    const k = ldKey(s, d.kind); d.pre = d.dv ? ldDvNm(k, d.dv) + ' ' : ''; d.mv = d.dv && t.dv && t.dv !== d.dv ? `${ldDvNm(k, t.dv)} → ${ldDvNm(k, d.dv)}` : '';
    if (d.lv && (!!d.lv.hd !== !!d.hd || d.mv)) d.lv = null; // 다른 본부 · 다른 자리에서 떠난 사람 이야기는 하지 않는다
    t.lo = s.t; d.sal = d.hd ? ldHdSal(t) : ldSal(s, d.kind); d.cur = t.sal;
    const b = ldBoss(s, d.kind); if (b) { d.x = b.id; d.say = ldBossSay(s, b, d.hd); }
  },
  text(s, d) {
    const a = ldLvTxt(s, d.kind, d.lv, !d.nw), b = s.people[d.x], n = `${d.pre || ''}${d.hd ? '본부장' : LD_N[d.kind]}`;
    return (a ? a + '\n\n' : '') + (d.nw ? `새 ${josa(LD_N[d.kind], '은는')} ${ldName(s, d.nw)}.` : b ? `${b.name} 대표가 따로 불렀다. "${d.say}"` : `회사에서 ${josa(n, '을를')} 맡아 달라고 한다.`);
  },
  ch(s, d) {
    if (d.nw) return [{ t: d.lv && (d.lv.how === 'ceo' || d.lv.how === 'up') ? '축하한다' : '확인', f: () => `${d.agN} ${josa(LD_N[d.kind], '이가')} ${josa(ldName(s, d.nw), '으로')} 바뀌었다.` }];
    const live = s => { const t = ldMe(s, d.kind); return !!t && t.agN === d.agN && ldOpenMe(s, d); };
    return [
      { t: d.hd ? '본부장을 맡는다' : '팀장을 맡는다', ok: live, h: `${d.mv ? d.mv + ' · ' : ''}월급 ${fmtWon(d.cur)} → ${fmtWon(d.sal)}`, f: s => live(s) ? (d.hd ? ldHdTake(s, d.kind, d.dv) : ldTake(s, d.kind, d.dv)) : '자리가 이미 찼다.' },
      { t: `${josa(d.hd ? '팀장' : LD_MEM[d.kind], '으로')} 남는다`, h: d.alt ? `새 ${josa(d.hd ? '본부장' : '팀장', '은는')} ${ldName(s, d.alt)}` : '', f: s => {
        const t = ldMe(s, d.kind); if (!t) return '';
        if (d.hd) { t.hdNo = s.t + LD.no; delete t.lo; delete t.lg; const k = ldKey(s, d.kind); if (k && s.w.C[k]) ldFix(s, k, 'hd'); const h = k && s.w.C[k] ? ldHdNow(s, k, d.dv) : null; return `본부장 자리를 사양했다.${h ? ` 새 본부장은 ${ldName(s, h)}.` : ''}`; }
        t.leadNo = s.t + LD.no; delete t.lo; delete t.lg; ldLook(s, d.kind);
        const h = d.mv ? null : ldNow(s, d.kind); return `팀장 자리를 사양했다.${h ? ` 새 ${josa(LD_N[d.kind], '은는')} ${ldName(s, h)}.` : ''}`;
      } },
    ];
  },
});
// 그 제안의 자리가 아직 비어 있나 (그 본부의 팀장 · 본부장)
function ldOpenMe(s, d) {
  const b = d.hd ? 'hd' : LD_KG[d.kind], k = ldKey(s, d.kind);
  if (!b) return !ldNow(s, d.kind);
  return !!k && !!s.w.C[k] && !wcoMine(s, k) && ldSlots(k, b).some(g => !ldTop(s, k, g) && (!d.dv || ldDvOf(s, k, g) === d.dv));
}
// 본부 회의 (반기마다): 지난 반년에 나온 앨범 · 본부 순위 → 업무 평가 · 성과급 → 활동 계획표 (v396 — 예전에는 힘을 실을 가수 하나를 골랐다)
E({
  id: 'hd_meet', cat: '회사', tag: 'career', bg: 'meeting', keepPop: (s, d) => !!d.g || !!d.off, // v396: 선택지가 '계획표 열기' 하나라도 성적은 창으로
  title: (s, d) => `${d.agN} ${d.pre}회의`,
  init(s, d) {
    const t = ldMe(s, d.kind), k = t && t.hd ? ldKey(s, d.kind) : null; if (!k || !s.w.C[k] || wcoMine(s, k)) { d.skip = true; return; }
    d.agN = t.agN; d.k = k; d.dv = t.dv || 0; d.pre = ldDvN(k) >= 2 ? ldDvNm(k, t.dv) + ' ' : '본부 ';
    const [i, n] = d.rk = ldHdRank(s, k, d.dv), q = n > 1 ? 1 - (i - 1) / (n - 1) : 0.5; d.r0 = t.rep;
    t.rep = U.clamp(t.rep + (q - LD.hd.rv[0]) * LD.hd.rv[1], 0, 100); d.r1 = t.rep;
    const P = n > 2 && LD.hd.pay.find(e => q >= e[0]); d.pay = P ? Math.round(t.sal * P[1]) : 0; if (d.pay) earn(s, d.pay, '본부 성과급', d.kind);
    d.L = ldHdLast(s, k, d.dv, 6).map(e => `${e.g.n} 「${e.D.s[0][0]}」 ${e.p ? `최고 ${e.p}위` : '차트 밖'}`);
    if (wcoSlot(k).kd === 'vtuber') { d.L = vuLast(s, k, d.dv, 6); d.vt = 1; } // v398: 지난 반년의 단체곡
    d.g = cbUnits(s, { j: d.kind }).length ? 1 : (u => u && pvDue(pvKdOf(u), ldCal(s)) ? 2 : 0)(pvUnits(s, { j: d.kind })[0]); // v397: 가수가 없는 회사는 활동 방침 (제작사는 1월에만)
    if (t.rep < LEAD_DOWN) { d.off = 1; t.rep = d.r1 = LEAD_DOWN + 5; ldHdOff(s, d.kind); d.sal = t.sal; cpUnhold(s, k); /* v398 */ } // 팀장으로 다시 시작 (바로 또 내려오지 않게)
  },
  text(s, d) {
    const sl = wcoSlot(d.k), n = d.dv ? '본부 ' : CO_KIND_N[sl.kd] ? '' : '회사 ';
    return `${d.L.length ? `지난 반년 ${d.vt ? '단체곡' : '앨범'}\n${d.L.map(x => '· ' + x).join('\n')}\n\n` : ''}${TIER_N[sl.t]} ${CO_KIND_N[sl.kd] || ''} ${n}${d.rk[1]}곳 가운데 ${d.rk[0]}위 · 업무 평가 ${Math.round(d.r0)} → ${Math.round(d.r1)}${d.pay ? ` · 성과급 ${fmtWon(d.pay)}` : ''}${d.off ? `\n\n본부장 자리에서 내려왔다. 월급은 ${fmtWon(d.sal)}.` : ''}`;
  },
  ch(s, d) {
    const log = `${d.agN} ${d.pre}성적 ${d.rk[1]}곳 가운데 ${d.rk[0]}위 (업무 평가 ${Math.round(d.r0)} → ${Math.round(d.r1)})${d.pay ? ` · 성과급 ${fmtWon(d.pay)}` : ''}.${d.off ? ` 본부장 자리에서 내려왔다. 월급은 ${fmtWon(d.sal)}.` : ''}`;
    if (d.off || !d.g) return [{ t: '확인', f: () => log }];
    const ev = d.g === 2 ? 'pv_half' : 'cb_half'; return [{ t: d.g === 2 ? '방침 정하기' : '계획표 열기', f: s => { queueEv(s, ev, 0, { j: d.kind }, true); qFront(s, [ev]); return log; } }]; // v396 · v397
  },
});
// 직업 창 회사 탭 (ui.js panelJob): 본부 · 본부장 · 본부 그룹. 본부장이면 밑의 팀장들도
function ldDvRows(s, kind) {
  const t = LD_ALL.includes(kind) && ldMe(s, kind), k = t && wcoOn(s) ? ldKey(s, kind) : null, c = k && s.w.C[k]; if (!c || wcoMine(s, k) || !wcoHdN(wcoSlot(k))) return [];
  const n = ldDvN(k), o = []; if (n >= 2 && !t.dv) ldDvFix(s, k);
  const h = t.hd ? null : ldHdNow(s, k, t.dv), R = (a, b) => Object.assign([a, b], { tab: 'org' });
  if (n >= 2) o.push(R('본부', ldDvNm(k, t.dv)));
  o.push(R('본부장', t.hd ? me(s).name : h ? ldName(s, h) : '비어 있음'));
  if (n >= 2 && (t.hd || kind !== 'anr')) { const G = ldDvGrps(s, k, t.dv); if (G.length) o.push({ tab: 'org', h: `${ldDvNm(k, t.dv)} ${wcoSlot(k).kd === 'vtuber' ? '기수' : '가수'}`, items: G.map(g => g.o ? `${g.n} · 팬 ${fmtFans(npcFans(g.o))}` : g.n) }); }
  if (t.hd) { const T = ldSeats(k, wcoSlot(k)).filter(g => ldB(g) !== 'hd').map(g => [g, ldTop(s, k, g)]).filter(([g, id]) => id && (n < 2 || !LD_DV.includes(ldB(g)) || s.w.P[id].dv === t.dv)); if (T.length) o.push({ tab: 'org', h: '팀장', items: T.map(([g, id]) => `${LD_GN[ldB(g)]} ${ldName(s, id)} · ${calY(s) - s.w.P[id].by}세`) }); }
  return o;
}
// 직장 팀 창 (work.js coTeamItems): 본부가 있는 회사면 플레이어네 본부 사람만
function ldDvTeam(s, tk, c) {
  const kind = ldTkKind(tk), t = LD_KG[kind] && ldMe(s, kind), k = t && ldKey(s, kind); if (!t || !k || !wcoOn(s) || !s.w.C[k] || wcoMine(s, k) || ldDvN(k) < 2 || !t.dv || coSplit(tk)[0] !== t.ag) return null;
  const P = s.w.P, L = [c.lead].concat(c.staff).filter(id => id && P[id] && P[id].dv === t.dv), h = ldTops(s, k, LD_KG[kind]).find(id => L.includes(id)) || null;
  return { lead: h, staff: L.filter(id => id !== h), dv: t.dv, n: ldDvNm(k, t.dv) };
}

// 백과사전 (직원 직업마다 — ui.js dxBox)
const LD_SD = [
  ['직급', '사원 · 대리 · 팀장 · 본부장. 그 일을 2년 넘게 하고 지금 회사에서 1년이 지나면, 업무 평가 55 이상 (트레이너 · 연기 트레이너 · 마케터는 40)일 때 대리가 된다. 월급이 10% 오른다. 경력 2년이 넘으면 새 회사에도 대리로 들어간다'],
  ['팀장이 되는 법', '팀장 자리가 비었을 때만 될 수 있다. 그 일을 한 지 5년이 넘고 업무 평가가 70 이상이어야 한다 (트레이너 · 연기 트레이너는 55, 마케터는 시니어 마케터 · 성과 50). 같은 팀 동료와 실력 · 그 팀에서 일한 햇수 · 플레이어의 업무 평가로 겨룬다'],
  ['자리가 차 있을 때', '자격을 갖추면 월급이 한 번 10% 오른다. 사양하면 1년 동안 다시 묻지 않는다'],
  ['팀장 공석', '마케터 · A&R · 트레이너는 경력 5년이 넘거나 팀장을 해 봤으면 팀장 자리가 빈 회사에 처음부터 팀장으로 들어갈 수 있다'],
  ['팀장이 떠나는 때', '더 큰 회사나 크기 · 평판이 비슷한 회사가 스카우트하거나, 회사 대표가 되거나, 직접 회사를 차리거나, 은퇴한다. 팀이 잘될수록 자주 떠난다. 플레이어의 업무 평가도 팀 성과에 들어간다'],
  ['팀장에서 내려오는 때', '업무 평가가 40 아래 (마케터는 30 아래)로 떨어지거나 입대할 때'],
  ['본부', '한국의 음악 기획사와 버츄얼 기획사는 중형이면 두 본부, 대형이면 세 본부로 나뉜다 (소형은 대표가 직접 맡는다). 본부마다 본부장과 마케팅 · A&R · 트레이닝 팀장이 한 명씩 있고, 소속 그룹도 본부에 나뉜다. 다른 본부의 팀장 자리가 비어도 후보가 된다 (같은 본부 사람이 조금 유리하다). 배우 소속사 · MCN · 영상 제작사 · 애니 제작사 · CP사는 중형부터 본부장이 한 명 있다'],
  ['본부장이 되는 법', '지금 회사에서 팀장으로 3년이 넘고 업무 평가가 75 이상 (트레이너 · 연기 트레이너는 60, 마케터는 45)이면 본부장 자리가 비었을 때 다른 팀장들과 겨룬다. 실력 · 다닌 햇수 · 사업 실력 · 업무 평가를 본다. 월급은 팀장의 1.3배다'],
  ['본부장이 하는 일', '하던 일은 팀에 넘기고 본부를 운영한다 (일정의 직업 활동 칸 — 사업 · 설득 실력이 는다). 회사의 설득도 본부장이 맡는다. 본부 가수의 전속 계약이 끝나기 석 달 앞에 재계약을 설득하고, 결과에 따라 업무 평가가 3 오르내린다. 가수가 바라는 활동은 정규 앨범 · 새 컨셉 · 쉬는 기간 · 개인 활동 가운데 하나다. 1월과 7월 본부 회의에서 같은 크기 회사의 본부들과 견준 성적으로 업무 평가와 성과급을 받고, 본부 가수의 활동 계획표를 정한다. 그 가수는 다음 앨범에서 팬이 더 는다. 회사 대표가 물러나면 대표 제의를 받을 수 있다. 업무 평가가 40 아래로 떨어지면 팀장으로 내려온다'],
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
// ───── v393: 본부장인 동안 그 직업의 달 처리 · 직업 창 (직업 파일은 그대로 두고 여기서 한 번에) ─────
for (const kind of LD_ALL) {
  const C = CAREERS[kind], O = Object.assign({}, C), on = t => t.hd && t.st === 'active' && (kind !== 'editor' && kind !== 'animator' || t.mode === 'emp');
  //   일정 칸 이름 (game.js actOf — 'A&R 업무' → '본부 운영')
  const A = Object.assign({}, C.act), hd = () => { const t = typeof S !== 'undefined' && S && S.tracks && S.tracks[kind]; return !!t && on(t); }, H = { n: '본부 운영', ic: '🏛️', eff: [['사업 · 설득', '↑', 1], ['스트레스', '↑', 0]] };
  for (const f of ['n', 'ic', 'eff']) Object.defineProperty(C.act, f, { get: () => hd() ? H[f] : A[f], enumerable: true, configurable: true });
  C.monthly = (s, t) => { if (!on(t)) return O.monthly.call(C, s, t); t.months++; empMonth(s, kind, t); earn(s, t.sal, '월급', kind); ldHdMonth(s, kind, t); };
  C.status = (s, t) => on(t) ? `${t.agN} ${ldDvPre(s, kind, t)}본부장 · 업무 평가 ${Math.round(t.rep)} · 월급 ${fmtWon(t.sal)}` : O.status.call(C, s, t);
  C.short = (s, t) => on(t) ? `${t.agN} 본부장` : O.short.call(C, s, t);
  C.title = (s, t) => on(t) ? '본부장' : O.title.call(C, s, t);
  C.info = (s, t) => on(t) ? [['회사', t.agN], ['직급', '본부장'], ['월급', fmtWon(t.sal)], ['내 실력', [...new Set(['biz', 'pers', O.mainSk.call(C, s, t)])].filter(k => has(me(s), k)).map(k => `${SKILLS[k].n} ${lvi(me(s), k)}`).join(' · ')], ['업무 평가', `${Math.round(t.rep)}`], ['다음 본부 회의', `${Math.max(0, (t.hr || s.t) - s.t)}개월 뒤`]] : O.info.call(C, s, t);
  if (O.picks) C.picks = (s, t) => on(t) ? [] : O.picks.call(C, s, t);
  if (O.autoList) C.autoList = (s, t) => on(t) ? [{ ic: '🏛️', n: '본부 운영', eff: `다음 본부 회의 ${Math.max(0, (t.hr || s.t) - s.t)}개월 뒤` }] : O.autoList.call(C, s, t);
}
// ───── v394: 내 회사 본부 (기획-v392.md ② "v394 설계") ─────
// 사용자 (2026-12-22): "아이돌들은 각 '본부'에 배정하고, 팀들도 각각을 '본부'에 배정해서 해당 본부의 팀들이 그 본부 그룹들을 관리하는 식으로 … 내 회사는 알아서 하되 본부 이름은 내 마음대로 지을 수 있도록"
//   t.f[f].dvs [{ id, n 이름, hd 본부장 (직원 번호 · 없으면 null) }] · t.f[f].dvg { 그룹 번호 · 'me:band': 본부 } · 사무실 R.dv · 본부장 x.co.hdv (하던 팀에서 빠진다 — company.js coStaff), 앉기 전 월급 x.co.sal0
//   본부가 하나도 없으면 아래 함수들이 모두 '없음' (1배 · 모든 팀)을 돌려줘 v393과 똑같다
//   그 본부의 일 (마케팅 · 공연 기획)은 그 본부 사무실이, 없으면 본부 없는 사무실이, 그것도 없으면 아무 사무실이 / A&R이 남긴 곡은 그 본부 가수부터 / 그 분야 트레이너가 본부 사무실에 있으면 그 본부 그룹은 그 사람들이
//   v395: 본부 탭은 중형 사옥 (fl층)부터 (사용자 2026-12-22 "소형 회사로 시작하면 처음부터 본부가 있기 힘들지 않나? 회사 전체가 하나의 본부 같은 느낌이라"). 이미 본부가 있는 회사는 그대로
const DV = { max: 6, nm: 12, sal: 1.3, a: 0.12, biz: 0.6, fl: 4, cd: 3, n: [0, 3, 4, 5], ag: [32, 60], in: 36, gap: 10 }; // 본부 수 · 이름 길이 · 본부장 월급 · 효과 (1 + a × (사업 60% + 하던 일 40%)²) · 본부장 뽑기 (다시 뽑기까지 달 · 크기마다 지원자 수 · 나이) · CEO가 우리 직원을 앉히는 기준 (일한 달 · 그 크기 본부장 실력보다 모자라도 되는 사업)
const DV_TM = ['mkt', 'anr', 'live', 'pd', 'trainer']; // 본부에 넣는 팀 (인사팀은 회사 전체)
function dvF(t, f) { const F = t && t.f && t.f[f]; return F && F.dvs && F.dvs.length ? F : null; }
function dvBy(t, f, id) { const F = id ? dvF(t, f) : null; return F ? F.dvs.find(d => d.id === id) || null : null; }
function dvOfK(t, f, key) { const F = dvF(t, f), v = F && F.dvg && F.dvg[key]; return v && dvBy(t, f, v) ? v : ''; }
function dvOfR(t, f, R) { return R && R.dv && dvBy(t, f, R.dv) ? R.dv : ''; }
function dvOfX(t, f, x) { const R = dvF(t, f) && x.co && x.co.rm ? coTmRooms(t, f, x.co.job).find(z => z.id === x.co.rm) : null; return dvOfR(t, f, R); }
// 그 일을 맡을 수 있는 팀 (on: 사람이 있는 팀들)
function dvTeams(t, f, on, key) {
  if (!dvF(t, f)) return on;
  const d = dvOfK(t, f, key), A = d ? on.filter(y => dvOfR(t, f, y.R) === d) : []; if (A.length) return A;
  const B = on.filter(y => !dvOfR(t, f, y.R)); return B.length ? B : on;
}
// 그 본부 그룹을 가르치는 트레이너들 { L 사람들, n 배우는 사람 수, dv }. 그 본부 사무실에 그 분야가 없으면 본부 없는 트레이너 (그것도 없으면 모두)
function dvTrPool(s, t, f, k, dv) {
  const L = coStaff(s, 'trainer', f).filter(x => x.co.k === k), own = d => L.filter(x => dvOfX(t, f, x) === d), a = dv ? own(dv) : [], M = (CO_TRN && CO_TRN.t === t && CO_TRN.m === s.t ? CO_TRN : coTrLearnMap(s, t)).M, q = f + ':' + k;
  //   켄고 검수: 본부 없는 트레이너가 없으면 나머지 (연습생 · 트레이너 없는 본부)는 본부 트레이너들이 사람 수대로 나눠 가르친다 — 그만큼 바쁘다
  const b = own(''), rest = (M[q] || 0) - dvF(t, f).dvs.reduce((p, d) => p + (own(d.id).length ? M[q + ':' + d.id] || 0 : 0), 0);
  if (a.length) return { L: a, n: (M[q + ':' + dv] || 0) + (b.length ? 0 : Math.ceil(rest * a.length / L.length)), dv };
  return { L: b.length ? b : L, n: b.length ? rest : M[q] || 0, dv: '' };
}
// 본부장
function dvHd(s, t, f, id) { const d = dvBy(t, f, id), x = d && d.hd && s.people[d.hd]; return x && x.alive !== false && x.co && x.co.hdv === d.id && (t.staff || []).includes(x.id) ? x : null; }
function dvBig(t, f) { const B = coBldB(t, coBld(t, f)); return !!B && B.fl >= DV.fl; } // 본부를 새로 만들 수 있는 사옥인가
function dvOpen(t, f) { return !!dvF(t, f) || dvBig(t, f); }
// 설득에 나설 본부장 (company.js coPersWho): 그 가수 (key)의 본부장, 없으면 설득을 가장 잘하는 본부장
function dvPers(s, t, f, key) {
  const F = dvF(t, f); if (!F) return null;
  return (key && dvHd(s, t, f, dvOfK(t, f, key))) || F.dvs.map(d => dvHd(s, t, f, d.id)).filter(Boolean).sort((a, b) => lv(b, 'pers') - lv(a, 'pers'))[0] || null;
}
function dvHdV(x) { return DV.biz * lv(x, 'biz') + (1 - DV.biz) * coHeadLv(x); }
function dvM(s, t, f, id) { const x = id ? dvHd(s, t, f, id) : null; if (!x) return 1; const v = dvHdV(x) / 100; return 1 + DV.a * v * v; }
function dvHdLine(s, x) { const k = { mkt: 'biz', trainer: x.co.k, anr: 'compose', live: 'direct', pd: 'script', cast: 'scout' }[x.co.job]; return [...new Set(['biz', 'pers', k])].filter(z => z && SKILLS[z] && has(x, z)).map(z => `${SKILLS[z].n} ${lvi(x, z)}`).concat(`월급 ${fmtWon(x.co.sal)}`).join(' · '); }
function dvJobN(x) { return x.co.job === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[x.co.job]; }
function dvHdOff(s, t, x) { if (!x || !x.co || !x.co.hdv) return; delete x.co.hdv; x.co.sal = x.co.sal0 != null ? Math.max(x.co.sal0, Math.round(x.co.sal / DV.sal / 1e4) * 1e4) : x.co.sal; delete x.co.sal0; x.job = dvJobN(x); if (coBldB(t, coUnitB(t, x))) coSeatAuto(s, t, x); coTmHeads(s, t, coStaffF(t, x), x.co.job); }
function dvHdSet(s, t, f, d, x) {
  const o = d.hd && s.people[d.hd]; if (o && o !== x) dvHdOff(s, t, o); d.hd = null; if (!x) return;
  for (const e of t.f[f].dvs) if (e.hd === x.id) e.hd = null; // 다른 본부에서 옮겨 온다
  if (!x.co.hdv) { x.co.sal0 = x.co.sal; x.co.sal = Math.round(x.co.sal * DV.sal / 1e4) * 1e4; }
  x.co.hdv = d.id; d.hd = x.id; x.job = '본부장'; if (coSeatOf(x)) coSeatSet(x, null); coTmHeads(s, t, f, x.co.job);
  //   v395: 본부장이 되면 사업 · 설득을 배운다 (업계 본부장과 같게 — ldGo · npc.js msPersUp)
  if (!has(x, 'biz')) learnSkill(s, x, 'biz', U.int(10, 22));
  if (!has(x, 'pers')) learnSkill(s, x, 'pers', Math.max(1, Math.round(lv(x, 'biz')) - U.int(0, 16)));
}
// ── v395 본부장 뽑기 (사용자: "승진 + 경력자 채용") ──
//   지원하는 사람: 일이 없는 세계 사람 (이미 만난 사람도 — 내보낸 예전 직원 · 하던 저장의 섭외 매니저) 가운데 본부장 · 대표 · 팀장 · 섭외 매니저를 해 본 사람 (지난 일 r.th), 업계 경영인 명단 (npc.js MS_J x). 다른 회사에서 일하는 본부장은 오지 않는다 (v398)
//   그 회사 크기의 본부장 실력 (worldco.js WCO_J.hd.L)에 사업 · 설득 가운데 나은 쪽이 가까운 사람 (± CO_SW.d, 없으면 가까운 차례로)
function dvPast(r) { for (let i = (r.th || []).length - 1; i >= 0; i--) { const e = r.th[i]; if (/(본부장|대표|팀장|섭외 매니저)$/.test(e[4] || '')) return `${e[4]} ${e[0]}~${e[1]}`; } return ''; }
function dvHdCands(s, t, f) {
  if (!wOn(s)) return [];
  const y = calY(s), k = coGrpTier(t, f), L = WCO_J.hd.L[k], N = DV.n[k], C = [], v = (r, q) => r.sk[q] ? r.sk[q][0] : 0;
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by, x = s.people[id];
    if (x && (x.alive === false || x.co || x.coT || x.rel !== '업계' && !dvPast(r)) || r.st === 2 || r.m || !r.sk || !r.tl || a < DV.ag[0] || a > DV.ag[1] || r.tm || r.ag || r.sct || r.ij != null || r.va || r.yc || r.ps || r.sj && r.sj !== 'x' || !(r.sk.biz || r.sk.pers) || r.sj !== 'x' && !dvPast(r)) continue;
    C.push([r, Math.abs(Math.max(v(r, 'biz'), v(r, 'pers')) - L)]);
  }
  const near = C.filter(c => c[1] <= CO_SW.d); return (near.length >= N ? U.shuffle(near) : C.sort((a, b) => a[1] - b[1])).slice(0, N).map(c => c[0]);
}
function dvHireWhy(s, t, f) { const cd = (t.hireCd || {})[`hd:${f}`] || 0; return hasQ(s, 'co_dv_hire') ? '지원서를 보는 중' : cd > s.t ? `${cd - s.t}개월 뒤에 다시 뽑을 수 있다` : ''; }
E({
  id: 'co_dv_hire', cat: '직원 뽑기', tag: 'career',
  title: (s, d) => `${d.n} 본부장 지원자`,
  cond: s => coOn(s),
  init(s, d) {
    const t = coT(s), D = dvBy(t, d.f, d.id); if (!D) { d.skip = true; return; } d.n = D.n; d.past = {};
    d.ids = dvHdCands(s, t, d.f).map(r => { const yr = calY(s) - r.sy, p = dvPast(r) || (yr > 0 ? `경영인 ${yr}년` : '경영인'), x0 = s.people[r.id], j0 = x0 && x0.job, nb = !(x0 ? has(x0, 'biz') : r.sk.biz), x = coStaffFromW(s, t, r, 'mkt', null, d.f); if (nb) delete x.sk.biz; if (x0) { x.co.old = 1; (d.j0 = d.j0 || {})[x.id] = j0; } d.past[x.id] = p; return x; }).sort((a, b) => dvHdV(b) - dvHdV(a)).map(x => x.id);
    if (!d.ids.length) { d.skip = true; addLog(s, `「${coFName(t, d.f)}」 ${d.n} 본부장 자리에 지원한 사람이 없었다.`, 'career'); return; }
    (t.hireCd = t.hireCd || {})[`hd:${d.f}`] = s.t + DV.cd;
  },
  text: (s, d) => { const x = dvHd(s, coT(s), d.f, d.id); return `「${coFName(coT(s), d.f)}」 ${d.n} 본부장 자리에 ${d.ids.length}명이 지원했다.${x ? `\n\n지금 본부장: ${x.name} (${dvHdLine(s, x)}). 새로 뽑으면 하던 팀으로 돌아간다.` : ''}`; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat([['past', '지난 일'], ['biz', '사업'], ['pers', '설득'], ['sal', '월급']]), '이 사람을 뽑는다'); },
  ch: (s, d) => d.ids.map(id => s.people[id]).filter(x => x && x.co).map(x => {
    const sal = Math.round(x.co.sal * DV.sal / 1e4) * 1e4, c = pplCells(s, x, null, ['biz', 'pers'], true); for (const k of ['biz', 'pers']) if (has(x, k)) c[k][1] += coStPot(x, k);
    return { pid: x.id, row: Object.assign(c, { past: [d.past[x.id], d.past[x.id]], sal: [sal, fmtWon(sal)] }), t: `${x.name} (${gNn(x)} · ${pAge(s, x)}세)`, h: `${d.past[x.id]} · 사업 ${has(x, 'biz') ? lvi(x, 'biz') : '-'} · 설득 ${has(x, 'pers') ? lvi(x, 'pers') : '-'} · 월급 ${fmtWon(sal)}`, f: s => {
      const t = coT(s), D = dvBy(t, d.f, d.id); dvHireOff(s, d, D ? x.id : null); if (!D) return '';
      coWHired(s, x); delete x.co.old; Object.assign(x.co, { role: 'staff', since: s.t, f: d.f }); t.staff.push(x.id); dvHdSet(s, t, d.f, D, x); coTmSync(s, t, d.f);
      return `${D.n} 본부장으로 ${josa(x.name, '을를')} 뽑았다. 월급 ${fmtWon(x.co.sal)}.`;
    } };
  }).concat([{ t: '뽑지 않는다', f: s => { dvHireOff(s, d, null); return ''; } }]),
});
// 안 뽑은 지원자: 이미 만난 사람은 하던 직업 이름으로 돌려놓는다
function dvHireOff(s, d, id) { coClean(s, d.ids, id ? [id] : []); for (const k in d.j0 || {}) if (k !== id && s.people[k]) s.people[k].job = d.j0[k]; }
// 전문 CEO가 빈 본부장 자리를 본다 (company.js ceoManage): 우리 직원 가운데 오래 일하고 사업 실력이 되는 사람 (그 팀에 다른 사람이 있을 때만), 없으면 뽑는다. 창을 열었으면 true
function dvCeo(s, t, f, can) {
  const F = dvF(t, f), d = F && F.dvs.find(z => !dvHd(s, t, f, z.id)); if (!d) return false;
  const L = WCO_J.hd.L[coGrpTier(t, f)] - DV.gap, x = coStaff(s, null, f).filter(z => !z.co.hdv && CO_TEAM_ORD.includes(z.co.job) && s.t - z.co.since >= DV.in && lv(z, 'biz') >= L && coStaff(s, z.co.job, f).filter(q => z.co.job !== 'trainer' || q.co.k === z.co.k).length > 1).sort((a, b) => dvHdV(b) - dvHdV(a))[0];
  if (x) { dvHdSet(s, t, f, d, x); addLog(s, `「${coFName(t, f)}」 CEO가 ${josa(x.name, '을를')} ${d.n} 본부장으로 올렸다.`, 'career'); return false; }
  return can && !dvHireWhy(s, t, f) && ceoOpen(s, 'co_dv_hire', { f, id: d.id });
}
// 달마다 · 화면을 열 때: 떠난 본부장 · 없어진 그룹 · 다른 용도가 된 사무실을 정리한다
function dvFix(s, t, f) {
  const F = t.f[f]; if (!F) return;
  for (const x of coP(s, t.staff)) if (x.co.hdv && coStaffF(t, x) === f) { const d = dvBy(t, f, x.co.hdv); if (!d || d.hd !== x.id) dvHdOff(s, t, x); }
  if (!F.dvs) return;
  for (const d of F.dvs) if (d.hd && !dvHd(s, t, f, d.id)) d.hd = null;
  let W0 = null; const WI = () => W0 || (W0 = f === 'video' || f === 'anime' ? coTmItems(s, t, f, 'mkt') : []); // 제작사는 만드는 작품
  for (const k in F.dvg || {}) if (!dvBy(t, f, F.dvg[k]) || k !== 'me:band' && !t.groups.some(g => g.id === k) && !(k.slice(0, 3) === 'cr:' && f === 'mcn' && (t.crs || []).includes(k.slice(3))) && !WI().some(it => it.k === k)) delete F.dvg[k]; // v397: 크리에이터 (cr:번호)도
  const B = coBldB(t, coBld(t, f)); if (B) for (const R of B.rooms) if (R.dv && (!R.tf || R.tf === f) && (!DV_TM.includes(R.team) || !coFields(t).some(x => dvBy(t, x, R.dv)))) delete R.dv;
  if (!F.dvs.length) { delete F.dvs; delete F.dvg; }
}
//   번호는 그룹 전체에서 하나씩 (같은 사옥을 쓰는 자회사와 겹치지 않게)
function dvNew(t, f, n) { const F = t.f[f]; F.dvs = F.dvs || []; const id = 'd' + (t.dvN = (t.dvN || 0) + 1), d = { id, n: n || `제${F.dvs.length + 1}본부`, hd: null }; F.dvs.push(d); return d; }
function dvDel(s, t, f, id) {
  const F = t.f[f], d = dvBy(t, f, id); if (!d) return ''; dvHdSet(s, t, f, d, null);
  F.dvs = F.dvs.filter(x => x !== d); dvFix(s, t, f); return `${josa(d.n, '을를')} 없앴다.`;
}
// 고르는 칸 (ui.js change): g 그룹 · r 사무실 · h 본부장. id 'f|열쇠'
function dvPick(what, id, v) {
  if (!S || S.ended || !coOn(S)) return; const t = coT(S), i = id.indexOf('|'), f = id.slice(0, i), k = id.slice(i + 1), F = dvF(t, f); if (!F || coCeo(t, f) || S.army) { renderPanel(); return; }
  if (what === 'g') { if (v) (F.dvg = F.dvg || {})[k] = v; else if (F.dvg) delete F.dvg[k]; }
  else if (what === 'r') { const R = DV_TM.flatMap(j => coTmRooms(t, f, j)).find(z => z.id === k); if (R) { if (v) R.dv = v; else delete R.dv; } }
  else { const d = dvBy(t, f, k), x = v ? S.people[v] : null; if (d && (!v || x && x.co && (t.staff || []).includes(x.id) && coStaffF(t, x) === f)) { dvHdSet(S, t, f, d, x); if (x) toast(`${josa(x.name, '이가')} ${d.n} 본부장이 되었다.`); } }
  dvFix(S, t, f); coTmSync(S, t, f); save(S); renderPanel(); render();
}
E({
  id: 'co_dv_nm', cat: '회사', tag: 'career',
  title: (s, d) => d.id ? '본부 이름 바꾸기' : '본부 만들기',
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (!t.f[d.f] || d.id && !dvBy(t, d.f, d.id)) d.skip = true; },
  text: () => '',
  form: (s, d) => { const t = coT(s), F = t.f[d.f]; return [{ k: 'name', label: '본부 이름', value: d.id ? dvBy(t, d.f, d.id).n : `제${((F.dvs || []).length) + 1}본부`, max: DV.nm }]; },
  submitT: (s, d) => d && d.id ? '바꾸기' : '만들기', cancel: () => '', cancelT: () => '그만두기',
  submit(s, d, v) {
    const t = coT(s), F = t.f[d.f], n = String(v.name || '').trim().slice(0, DV.nm); if (!n) return { err: '본부 이름을 적어 주세요' };
    if ((F.dvs || []).some(x => x.id !== d.id && x.n === n)) return { err: '같은 이름의 본부가 있어요' };
    if (d.id) { const o = dvBy(t, d.f, d.id), a = o.n; o.n = n; return { log: a === n ? '' : `${a}의 이름을 ${josa(n, '으로')} 바꿨다.` }; }
    if (!dvBig(t, d.f)) return { err: '중형 사옥부터 만들 수 있어요' };
    if ((F.dvs || []).length >= DV.max) return { err: `본부는 ${DV.max}개까지 만들 수 있어요` };
    dvNew(t, d.f, n); return { log: `「${coFName(t, d.f)}」에 ${josa(n, '을를')} 만들었다.` };
  },
});
// 회사 창 '🏛️ 본부' 탭: 본부마다 상자 (본부장 · 그룹 · 사무실마다 고르는 칸), 넣지 않은 것은 '본부 없음'
function dvTab(s, t, f) {
  dvFix(s, t, f);
  const F = dvF(t, f), ro = !!coCeo(t, f) || !!s.army, D = F ? F.dvs : [], L0 = [['', '본부 없음']].concat(D.map(d => [d.id, d.n]));
  const G = coGroupsF(t, f).filter(g => !g.proj).map(g => ({ k: g.id, n: g.name, h: g.debuted ? `${g.kind === 'vt' ? '구독자' : '팬'} ${fmtFans(g.kind === 'vt' ? coVSubs(s, g) : coGFans(g))}` : '데뷔 준비 중' })).concat(f === 'label' && typeof bandLb === 'function' && bandLb(s) && s.tracks.band.b ? [{ k: 'me:band', n: s.tracks.band.b.name, h: `팬 ${fmtFans(s.tracks.band.b.f || 0)}` }] : [], f === 'mcn' ? coCrs(s).slice().sort((a, b) => b.yt.subs - a.yt.subs).map(x => ({ k: 'cr:' + x.id, n: x.yt.ch, h: `${x.yt.cat} · 구독자 ${fmtFans(x.yt.subs)}`, emo: '📺' })) : []); // v397: 크리에이터도 본부에 넣는다
  const R = DV_TM.flatMap(j => coTmRooms(t, f, j).map(x => ({ x, j, y: coTmPlan(s, t, f, j).T.find(z => z.rid === x.id) })));
  const C = coStaff(s, null, f).filter(x => CO_TEAM_ORD.includes(x.co.job)).sort((a, b) => dvHdV(b) - dvHdV(a)), mk = a => { const r = { ok: !ro, btn: a.btn, run: a.run }; if (a.confirm) r.confirm = a.confirm; return r; };
  const gr = (g, d) => actRow({ emo: g.emo || '🎤', t: g.n, h: g.h, opts: F ? [{ sel: 'codvg', id: `${f}|${g.k}`, L: L0, cur: d, ok: !ro }] : [] });
  const rr = (r, d) => { const y = r.y || { L: [] }; return actRow({ emo: CO_JOB_IC[r.j] || '🏋️', t: coTmN(t, f, r.j, r.x.id), h: `${y.H ? `팀장 ${y.H.name} · ` : ''}${y.L.length}명${coTmOver(r.j, y) ? ` · ${CO_OV_W}` : ''}`, opts: F ? [{ sel: 'codvr', id: `${f}|${r.x.id}`, L: L0, cur: d, ok: !ro }] : [] }); };
  const box = (k, n, sub, body) => { const o = UI.openGroups[k] !== false; return `<div class="sr-tm${o ? '' : ' shut'}"><div class="sr-tm-h tog" data-grp="${k}">${o ? '▾' : '▸'} ${U.esc(n)} <span class="n">${sub}</span></div>${o ? body : ''}</div>`; };
  const two = (d, A, B) => `<div class="dv-col"><div>${A.length ? A.map(g => gr(g, d)).join('') : `<p class="sr-p muted">${f === 'video' || f === 'anime' ? '' : f === 'mcn' ? '크리에이터 없음' : '그룹 없음'}</p>`}</div><div>${B.length ? B.map(r => rr(r, d)).join('') : '<p class="sr-p muted">사무실 없음</p>'}</div></div>`;
  let h = `<div class="sec-h">본부 <span class="n">${D.length}개</span></div>`; { const r = cbCoRow(s, t, f) || pvCoRow(s, t, f); if (r) h += actRow(r); }
  for (const d of D) {
    const x = dvHd(s, t, f, d.id), A = G.filter(g => dvOfK(t, f, g.k) === d.id), B = R.filter(r => dvOfR(t, f, r.x) === d.id), LL = [['', '없음']].concat((x && !C.includes(x) ? [x] : []).concat(C).map(z => [z.id, `${z.name} · ${z.co.hdv && z !== x ? `${(dvBy(t, f, z.co.hdv) || {}).n} 본부장` : dvJobN(z)} · 사업 ${has(z, 'biz') ? lvi(z, 'biz') : 0}`]));
    const hd = Object.assign(x ? { who: x.id } : { emo: '🏛️' }, { t: x ? `본부장 ${x.name}` : '본부장', h: x ? dvHdLine(s, x) : '비어 있음', opts: [{ sel: 'codvh', id: `${f}|${d.id}`, L: LL, cur: x ? x.id : '', ok: !ro }, mk({ btn: '이름 바꾸기', run: s => { fireEvent(s, 'co_dv_nm', { f, id: d.id }); return ''; } }), mk({ btn: '없애기', confirm: `${josa(d.n, '을를')} 없앨까요?`, run: s => dvDel(s, coT(s), f, d.id) })] });
    const w = dvHireWhy(s, t, f), go = { btn: x ? '바꿔 뽑기' : '뽑기', ok: !ro && !w, why: w, run: s => { fireEvent(s, 'co_dv_hire', { f, id: d.id }); return ''; } }, hire = x ? '' : coHireBox(Object.assign({ t: '본부장 뽑기' }, go)); if (x) hd.opts.splice(1, 0, go); // v395: 비었으면 뽑기 상자, 있으면 버튼
    h += box(`dv:${f}:${d.id}`, `🏛️ ${d.n}`, `${f === 'music' || f === 'vidol' || f === 'label' ? `${coGrpWord(t)} ${A.length} · ` : f === 'mcn' ? `크리에이터 ${A.length} · ` : ''}팀 ${B.length}`, actRow(hd) + hire + two(d.id, A, B));
  }
  if (F) { const A = G.filter(g => !dvOfK(t, f, g.k)), B = R.filter(r => !dvOfR(t, f, r.x)); if (A.length || B.length) h += box(`dv:${f}:0`, '본부 없음', `${A.length + B.length}`, two('', A, B)); }
  if (D.length < DV.max) h += actRow({ emo: '＋', t: '본부 만들기', ok: !ro && dvBig(t, f), why: ro ? '' : '중형 사옥부터 만들 수 있다', btn: '만들기', run: s => { fireEvent(s, 'co_dv_nm', { f }); return ''; } });
  return h;
}
// 업계 회사를 CEO로 맡을 때 (company.js hireMake): 그 회사 본부장이 직원으로 (pt 0 — 사옥을 짓기 전), 본부 · 그룹 · (본부가 하나면) 사무실도 (pt 1)
function dvTake(s, t, f, ws, pt) {
  if (!ws || !ws.hds) return;
  if (!pt) { for (const e of ws.hds) { if (!wcoAlive(s, e[0].id)) continue; const x = coStaffFromW(s, t, e[0], 'mkt', null, f); coWHired(s, x); Object.assign(x.co, { role: 'staff', since: s.t - Math.max(1, (calY(s) - e[1]) * 12), f }); x.job = CO_JOBS.mkt; t.staff.push(x.id); e[3] = x.id; } return; }
  const n = Math.max(ws.dn || 0, ws.hds.length ? 1 : 0), D = []; for (let i = 1; i <= n; i++) D.push(dvNew(t, f, `제${i}본부`));
  for (const e of ws.hds) { const x = s.people[e[3]]; let d = D[(e[2] || 0) - 1]; if (!d || d.hd) d = D.find(z => !z.hd); if (x && d) dvHdSet(s, t, f, d, x); }
  if (n >= 2) { const F = t.f[f]; F.dvg = F.dvg || {}; for (const g of t.groups) { const v = g.wo && ws.dg && ws.dg[g.wo]; if (v && D[v - 1]) F.dvg[g.id] = D[v - 1].id; } }
  else if (n === 1) for (const j of DV_TM) for (const R of coTmRooms(t, f, j)) R.dv = D[0].id;
}
// 물러날 때 (worldco.js wcoGive): 본부장은 그 회사 본부장으로 남고 (자리 수까지 — 앞 본부부터), 넘는 사람은 하던 팀으로. 그룹의 본부도 그대로
function dvGive(s, k, t, y) {
  const f = t.main, F = t.f && t.f[f], c = s.w.C[k], S = ldSlots(k, 'hd'), n = wcoDvN(wcoSlot(k)), D = F && F.dvs || []; if (!F) return;
  const G = t.gw || {}; if (n >= 2) { c.dg = {}; for (const g in F.dvg || {}) { const i = D.findIndex(d => d.id === F.dvg[g]); if (G[g] && i >= 0 && i < n) c.dg[G[g]] = i + 1; } }
  const hn = wcoHdN(wcoSlot(k));
  //   켄고 검수: 본부 차례가 아니라 앉은 본부장부터 자리 수까지 (앞 본부가 비었어도 뒤 본부장이 남는다)
  const U = new Set(); D.forEach((d, i) => { const x = dvHd(s, t, f, d.id), g = x ? S.slice(0, hn).find(z => !c[z]) : null, r = g ? wReg(s, x) : null; if (!r || r.ps || r.sj) return; wcoSit(s, k, g, r, y); if (n >= 2) { const v = i < n && !U.has(i + 1) ? i + 1 : [1, 2, 3].find(z => z <= n && !U.has(z)); r.dv = v; U.add(v); } });
  for (const x of coP(s, t.staff)) if (x.co.hdv) { const r = s.w.P[x.id]; if (!(r && r.ps && r.ps[4] === k)) dvHdOff(s, t, x); }
}
// 백과사전 (회사 대표 — ui.js)
const DV_SD = [
  ['본부', '중형 사옥부터 회사 창 본부 탭에서 만든다 (회사마다 여섯까지, 이름은 마음대로). 본부가 없으면 대표가 본부장 일을 한다. 그룹과 팀 사무실을 본부에 넣으면 그 본부의 팀이 그 본부 그룹을 맡는다. 본부에 그 팀이 없으면 본부 없는 팀이 맡는다. 인사팀은 회사 전체를 맡는다'],
  ['본부마다 하는 일', '마케팅 팀과 공연 기획 팀은 본부 그룹만 맡아 업무 과중도 따로 본다. A&R 팀이 남긴 곡은 본부 가수의 창고에 먼저 들어간다. 본부 사무실에 그 분야 트레이너가 있으면 본부 그룹은 그 트레이너에게 배운다. 연습생은 본부 없는 트레이너에게 배운다'],
  ['본부장', '직원 가운데 한 명을 고르거나 업계에서 뽑는다 (대표 · 본부장 · 팀장 · 섭외 매니저를 해 본 사람과 경영인이 지원한다. 석 달에 한 번). 하던 팀에서 빠지고 (방 자리도 쓰지 않는다) 월급이 1.3배가 된다. 사업 실력과 하던 일의 실력이 높을수록 그 본부 팀들의 실력이 갈수록 크게 오른다 (100이면 12%)'],
  ['설득', '본부장이 맡는다. 가수 재계약은 그 본부의 본부장이, 크리에이터 · 음악가 영입과 재계약, 감독 · 배우 · 작화감독 섭외, 학교 제휴는 설득을 가장 잘하는 본부장이 나선다. 대표 (맡긴 회사는 CEO)의 설득이 더 높거나 본부장이 없으면 대표가 나선다. 본부장은 일하면서 사업 · 설득이 는다'],
];
