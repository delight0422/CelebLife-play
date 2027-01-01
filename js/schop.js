// ───── v423 (14-9 학교 세우기 · 운영의 첫 버전): 학교 돈 · 학교법인 · 이사장 (기획-v423.md) ─────
// 사용자 (2026-12-24): "세계 학교도 나랑 똑같이" · "경영 시뮬레이션 시스템을 모티브로 학교 운영을 디테일하게 (교장 · 이사장 기준)". 계획서 14-9: 학교에 넣은 돈은 다시 꺼내지 못한다 · 교장은 이사장이 임명한다
// 학교 기록 (s.w.S[id])의 새 칸 — 돈은 만 원 (물가를 곱하지 않은 값. 보여 줄 때 fmtWon):
//   ow 이사장 [번호, 맡은 해] · fo 설립자 번호 (모르면 없음) · mo [학교 돈, 법인 돈, 지난 한 해 지출] · br 바닥났으면 1 · od 연 학과 (school.js schDpL — v436부터 적는다)
//   bk 최근 yr년 [해 (셈한 2월), 학비, 나라 지원금, 법인이 넣은 돈, 월급 · 수당, 장학금, 시설 유지, 운영비, 시설 보수, 학생 수, 일한 사람 수, 끝난 뒤 학교 돈, 끝난 뒤 법인 돈, 법인이 메운 적자, 그 밖의 예산, v433 기숙사비, v435 기부금 (있을 때만)]
//   세계 칸 s.w.my 돈을 셈한 해
// 이사장은 자리를 맡은 사람 (npc.js r.ps = [해, 자리 이름, 'biz', 'sch', 학교 id]) — 다른 세계 일에 뽑히지 않고 보관함에도 가지 않는다. 성향은 세계 회사 대표와 같은 여덟 가지 (worldco.js wcoTdOf)
// SCH_MO: fee 학비 (한 해 — 등급마다. 학생 · 부모 쪽에는 지금처럼 액수가 없다) · gv 나라 지원금 [기본, 월급의 몫 (학비가 있는 학교), (없는 학교), 학생 한 명 (없는 학교)] · op 운영비 [기본, 학생 한 명]
//   fd 처음 법인 돈 (처음 등급마다) · s0 처음 학교 돈 (한 해 지출의 몇 배) · r 법인 돈의 운용 수익 (물가를 뺀 값) · cap 법인 돈이 한 해 지출의 이만큼을 넘으면 수익을 모두 학교에 · ok 바닥에서 벗어나는 돈 (한 해 지출의 몇 배) · yr 남기는 해
//   w 재정 형편 문턱 (학교 돈 + 법인 돈이 한 해 지출의 몇 배) [이 아래 빠듯함, 이 위 넉넉함]
//   td 성향마다 [운용 수익에서 학교에 넣는 몫, 학교 돈을 쌓아 두는 배수 — 넘는 돈은 시설 보수에 (교실을 올리는 것은 v428부터)]
//   지원금을 월급의 몫으로 둔 까닭: 선생님이 나이 들수록 호봉이 올라 월급만 40%쯤 움직인다 — 학생 수로만 받으면 학생이 그대로여도 적자가 났다 (v422 세계 60년 × 3을 재어 성향 여덟 가지 × 200년에서 바닥나는 학교가 없게). 다시 맞추기는 v437 앞 · 14-11. v426: 시간표에 필요한 선생님이 353 → 560명쯤이 되어 학비 있는 학교의 몫을 0.65 → 0.78, 처음 법인 돈을 한 해 지출이 는 만큼 (20 · 40 · 80억 → 25.5 · 53 · 100억 — 그대로 두고 형편 문턱만 낮추면 법인 돈이 cap까지 쌓이는 동안 모두 '넉넉함'이 됐다)
const SCH_MO = {
  fee: [0, 500, 520, 560], gv: [15000, 0.78, 1, 260], op: [2000, 60] /* v431 ~ v433: 연구 · 방학 연수 · 급식 · 시설 관리 · 입학 홍보를 여기서 나눴다 (schpl.js SCH_BD — v430까지 10000 + 120명분) */,
  fd: [0, 255000, 530000, 1000000] /* v426: 선생님이 는 만큼 (한 해 지출 1.25~1.32배) */, s0: 0.6, r: 0.03, cap: 4, ok: 0.1, yr: 20, w: [3.4, 5.2], p1: 4600 /* v436: 선생님 한 사람의 한 해 월급 어림 (선생님이 아직 없는 새 학교의 예상에만) */,
  td: { tr: [0.8, 1], st: [0.9, 0.6], lo: [0.5, 1.6], ag: [1, 0.4], ql: [0.9, 0.6], td: [0.9, 0.5], sf: [0.6, 1.5], lg: [0.8, 1] }, td0: [0.8, 1],
};
// SCH_OW: a0 처음 나이 · c 뒤를 이을 사람의 나이 (cx 아무도 없을 때 경영인은 이 나이부터) — 물러날 수 있는 나이 (old)보다 어리게 두어 방금 물러난 이사장이 다시 뽑히지 않는다 · old [물러날 수 있는 나이, 해마다 느는 몫, 꼭 물러나는 나이] · k 갈래의 무게 [학교 교장을 지낸 사람, 업계에서 물러난 사람, 경영인] · pr 그 학교 전 교장이면 몇 배 · gr 그 학교 졸업생이면 몇 배 · same 교장 후보의 성향이 이사장과 같으면 더하는 점수 · f [설립자일 확률, 세운 지 몇 해 안쪽, 세울 때 나이]
// SCH_OWP: 이사장 성향이 교장 후보의 점수에 더하는 것 [그 학교 교감, 교장을 지낸 사람, 실력 (60에서 1마다), 평가 (50에서 1마다), 업계 경력 1년 (10년까지), 호봉 (20에서 1마다), 나이 (54에서 1마다), 연임 확률] — teacher.js tcPosts. 점수의 운 (TC.nz 4)과 견줄 만한 크기로
const SCH_OW = { a0: [55, 75], c: [55, 71], old: [72, 0.04, 82], cx: 45, k: [0.45, 0.35, 0.2], pr: 5, gr: 3, same: 4, f: [0.6, 40, [32, 48]] };
const SCH_OWP = {
  tr: [0, 0, 0.1, 0.2, 0, 0, 0, 0.05], st: [0, 5, 0, 0, 0.8, 0, 0, -0.05], lo: [0, 0, 0, 0, 0, -0.5, 0, 0], ag: [-4, 6, 0.1, 0, 0.2, 0, 0, -0.08],
  ql: [0, 0, 0.3, 0.1, 0, 0, 0, 0], td: [-2, 0, 0, 0, 0.4, 0, -0.6, -0.05], sf: [6, 0, 0, 0, 0, 0, 0, 0.1], lg: [4, 0, 0, 0.1, 0, 0, -0.2, 0.08],
};

// ── 월급 ──
// 세계 선생님의 호봉 · 월급 (플레이어와 같은 식 — tcHb · tcPay). 학교에서 물러난 사람은 마지막으로 가르치던 과목으로
function schTK(s, r) { if (r.sck) return r.sck; const e = (r.th || []).filter(x => x.length >= 5 && x[2] !== '' && schRec(s, x[4])).pop(); return e ? e[3] : null; }
function tcIndR(s, r, g) { return r.id === s.me ? tcMeInd(s, g) : tcInd(s, r, g); } // v427: 플레이어도 (업계 경력은 진짜 사람의 기록에서)
function tcHbR(s, r) { const k = schTK(s, r); return Math.min(TCJ.pay[2], 1 + tcYrs(s, r) + (k ? Math.floor(tcIndR(s, r, tcG(k, r)) / TCJ.ind) : 0)); }
function tcPayR(s, r) { return TCJ.pay[0] + (tcHbR(s, r) - 1) * TCJ.pay[1]; }
// 그 학교의 한 해 월급 (만 원) { b 월급, a 수당, n 사람 수 } — ys 학년도 (담임)
function schPayY(s, sc, ys) {
  const M = new Map(); for (const [i, r] of tcAT(s, sc)) M.set(i, r); for (const i of [sc.pr && sc.pr[0], sc.vp]) { const r = i && tcLive(s, sc, i); if (r) M.set(i, r); }
  let b = 0; for (const r of M.values()) b += r.id === s.me ? tcPay(s, r.sck) : tcPayR(s, r);
  let hr = 0; for (let g = 0; g < 3; g++) hr += ((sc.hr || {})[ys - g] || []).filter(Boolean).length;
  const a = (sc.pr ? TCA.pr : 0) + (sc.vp ? TCA.vp : 0) + Object.keys(sc.dh || {}).length * TCA.dh + hr * TCE.hr + SCH_AL.w[schAl(sc)] * 1e4 * M.size; // v429: 교원 수당 (schst.js)
  return { b: Math.round(b * 12 / 1e4), a: Math.round(a * 12 / 1e4), n: M.size };
}

// ── 한 해의 돈 ──
// 학교마다 그 학년도에 다닌 학생 { 학교 id: [학생, 반액, 전액, v433 기숙사에 산 학생] }
function schMoStu(s, ys) {
  const N = {};
  schEach(s, r => { const h = r.hs, g = ys - h[2] + 1; if (g < 1 || g > 3 || r.st === 2) return; const q = N[h[0]] = N[h[0]] || [0, 0, 0, 0]; q[0]++; if (h[3]) q[h[3]]++; if (schDmIn(s, r, s.w.S[h[0]])) q[3]++; });
  return N;
}
// 법인 수익 가운데 학교에 넣는 몫 · 남겨 두는 돈 (이사장의 성향. v436: 플레이어 이사장은 정한 대로 — sc.owR)
function schOwK(s, sc) { return schOwMe(s, sc) ? [sc.owR != null ? sc.owR : SCH_MO.td0[0], SCH_MO.td0[1]] : SCH_MO.td[schOwTd(s, sc)] || SCH_MO.td0; }
function schOwMe(s, sc) { return !!sc && !!sc.ow && sc.ow[0] === s.me; }
// 법인 돈을 빼고 센 한 해 { fee 학비, gv 지원금, pay, sj 장학금, up 시설 유지, op 운영비, inc 수입, ex 지출, n 학생, tn 일한 사람 }
function schMoFlow(s, sc, ys, q) {
  const T = SCH_MO, f = schFee(sc), p = schPayY(s, sc, ys), one = f ? T.fee[schTier(sc)] : 0, o = { n: q[0], tn: p.n, pay: p.b + p.a };
  o.fee = q[0] * one; o.gv = Math.round(T.gv[0] + p.b * T.gv[f ? 1 : 2] + (f ? 0 : q[0] * T.gv[3]));
  o.sj = Math.round(f ? q[2] * one + q[1] * one / 2 : (q[1] + q[2]) * SCH_SJ.won); o.up = schUp(s, sc); /* v425: 건물 · 교실 · 대관 (schrm.js) */ o.op = Math.round((T.op[0] + q[0] * T.op[1]) * SCH_BD.op.w[schBd(sc).op]); // v428: 운영 예산
  o.et = schEt(sc, schBd(sc), q[0], q[3] || 0); // v431: 연구 · 프로그램 (schrs.js) · v433: 기숙사 운영 · 홍보
  o.dm = schDmFee(sc, q[3] || 0); /* v433: 기숙사비 (schdm.js) */ o.inc = o.fee + o.gv + o.dm; o.ex = o.pay + o.sj + o.up + o.op + o.et; return o;
}
// 처음 돈 (새 세계 · 하던 저장)
function schMoStart(s, sc, N) { const y = schYr(s), o = schMoFlow(s, sc, y, N[sc.id] || [0, 0, 0]); sc.mo = [Math.round(o.ex * SCH_MO.s0), sc.pu ? 0 : SCH_MO.fd[sc.t] || 0, o.ex]; } // v506: 공립은 법인 돈이 없다
// 2월 (졸업 · 명성 뒤 — 못 했으면 3월): 지난 학년도의 돈. 학교가 생긴 지 열두 달이 안 된 해는 세지 않는다 (명성과 같게)
function schMoY(s) {
  const y = calY(s); if (s.w.fs != null && y * 12 + calM(s) - s.w.fs < 12) return;
  const N = schMoStu(s, y - 1); for (const sc of Object.values(s.w.S)) if (sc.mo && !(sc.op && y - 1 < sc.op) /* v436: 아직 문을 열지 않은 학교 */ && !(sc.bk || []).some(e => e[0] === y)) schMoSc(s, sc, y, N[sc.id] || [0, 0, 0]);
}
function schMoSc(s, sc, y, q) {
  const T = SCH_MO, o = schMoFlow(s, sc, y - 1, q), K = schOwK(s, sc), m = sc.mo, R = Math.round; if (sc.rs && sc.rs.c != null) { const v = sc.rs.c - schPgCost(sc, q[0]); o.et += v; o.ex += v; } // v431: 프로그램은 학기마다 실제로 켠 만큼
  //   법인: 운용 수익 가운데 성향만큼 학교에 (넉넉하면 모두), 나머지는 법인에 쌓인다
  const X = sc.xm || [0, 0, 0]; delete sc.xm; // v435: 큰일로 그때 들고 난 돈 (schev.js — 학교 돈은 이미 움직였다. 여기서는 장부에만)
  const ret = R(m[1] * T.r), tr = m[1] >= o.ex * T.cap ? ret : R(ret * K[0]); let put = tr;
  m[1] += ret - tr; m[0] += o.inc + tr - o.ex; m[2] = o.ex;
  //   남는 돈은 시설 보수에 · 모자라면 법인 돈으로 메운다
  //   v427: 플레이어가 교장이면 저절로 고치지 않는다 (탭에서 직접 — schrm.js schRmPay). 한 해 동안 쓴 돈 (rc)은 장부의 시설 보수 칸에
  const my = !!sc.pr && sc.pr[0] === s.me, rp = my ? 0 : Math.max(0, R(m[0] - o.ex * K[1])), rc = sc.rc || 0; m[0] -= rp; delete sc.rc; if (rp && sc.rm) schRmCare(sc, rp); /* v432 */
  let ow = 0; if (m[0] < 0 && sc.pu) { ow = -m[0]; m[0] = 0; put += ow; } /* v506: 공립의 적자는 교육청이 메운다 (장부에는 법인이 메운 돈과 같은 칸) */ else if (m[0] < 0 && m[1] > 0) { const d = ow = Math.min(m[1], -m[0]); m[1] -= d; m[0] += d; put += d; }
  if (m[0] < 0) { if (!sc.br) schOpNews(s, sc, '재정이 바닥났다. 새 학년부터 선생님을 다 뽑지 못하고 장학금이 준다.'); sc.br = 1; } else if (sc.br && m[0] + m[1] >= o.ex * T.ok) { delete sc.br; schOpNews(s, sc, '재정이 나아졌다. 장학금과 선생님 채용이 제자리로 돌아온다.'); }
  (sc.bk = (sc.bk || []).filter(e => e[0] > y - T.yr)).push([y, o.fee, o.gv, put + X[1], o.pay, o.sj, o.up, o.op, rp + rc, o.n, o.tn, m[0], m[1], ow, o.et + X[0], o.dm].concat(X[2] ? [X[2]] : [])); // v428: ow 적자를 메운 법인 돈 · v431: et 연구 · 프로그램
}
// 재정 형편 0 빠듯함 · 1 보통 · 2 넉넉함 (남의 학교 돈은 숫자로 보이지 않는다)
const SCH_MOW = ['빠듯함', '보통', '넉넉함'];
function schMoW(sc) { const m = sc.mo; if (!m || !m[2] || sc.pu /* v506: 교육청이 댄다 */) return 1; const v = (m[0] + m[1]) / m[2]; return sc.br || v < SCH_MO.w[0] ? 0 : v >= SCH_MO.w[1] ? 2 : 1; }
// 바닥난 학교는 떠난 선생님의 자리를 다 채우지 못한다: 실기 과목은 정원의 절반까지, 학업은 한 학년의 반 수까지 (teacher.js tcFillY · tcApO). 이미 있는 선생님은 그대로
function schHireN(sc, k) { const n = schTN(sc, k); return !sc.br ? n : k === 'study' ? Math.min(n, Math.max(1, Math.ceil(tcClsN(sc) / 3))) : Math.ceil(n / 2); }

// 플레이어가 다니거나 일하는 학교의 소식만 기록에 남긴다
function schOpNews(s, sc, x) { const M = meSchNow(s); if (schOwMe(s, sc) || tcOn(s) && tcMeR(s).sct === sc.id || M && M.sc === sc) addLog(s, `🏫 ${sc.n} — ${x}`, 'career'); }

// ── 이사장 ──
function schOwR(s, sc) { const r = sc.ow && sc.ow[0] !== s.me /* 플레이어 이사장은 schOwMe — 학교에서 일하던 자녀로 이으면 세계 기록이 남아 있다 (v439) */ && s.w.P[sc.ow[0]]; return r && r.st !== 2 ? r : null; }
function schOwTd(s, sc) { const r = schOwR(s, sc); return r ? wcoTdOf(s, r) : null; }
// 그 자리에 앉힌다 (y 맡은 해): 하던 일 (경영인 명단 · 학원 강사)과 준비하던 것은 끝난다
function schOwSit(s, sc, r, y) {
  if (r.sj) msEnd(s, r, calY(s)); wInstEnd(r, calY(s)); for (const k of ['st', 'ly', 'lc', 'wj', 'wjy', 'wjf', 'wjr']) delete r[k];
  r.ps = [y, `${sc.n} 이사장`, 'biz', 'sch', sc.id]; r.td = wcoTdOf(s, r); sc.ow = [r.id, y]; delete sc.rl; // v428: 사이는 처음부터
}
// npc.js wPosOk · wPosEndR이 부른다: 학교 기록의 이사장이 아직 그 사람인가 · 학교 기록에서도 뺀다
function schOwOk(s, r) { const sc = schOn(s) && s.w.S[r.ps[4]]; return !!sc && !!sc.ow && sc.ow[0] === r.id; }
function schOwOut(s, r) { if (schOwOk(s, r)) delete s.w.S[r.ps[4]].ow; }
// 새 사람 (처음 세계 · 이을 사람이 아무도 없을 때): 사업과 교육을 아는 사람. past: 지난 일
function schOwMk(s, by, k, L) {
  const g = U.chance(0.5) ? '여' : '남', tal = randTalents(), room = coStaffRoom(calY(s) - by), sk = {}, put = (kk, l) => { sk[kk] = [l, Math.min(100, Math.max(l, Math.round(l + room * U.fl(0.7, 1.3))))]; };
  put('biz', k ? Math.max(1, L - U.int(10, 25)) : L); if (k) { put(teachSk(k), L); put('edu', Math.max(1, L - U.int(0, 8))); }
  return wNew(s, { n: genName(g, by), g, by, lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: wTlW(s, tal), sk });
}
//   처음 이사장: 세운 지 f[1]년이 안 된 학교는 설립자일 수 있다 (세울 때 나이가 맞으면). 아니면 그 학교 교장을 지낸 사람이거나 회사를 운영하던 사람
function schOwFirst(s, sc) {
  const y = calY(s), O = SCH_OW, ya = y - sc.y0, a = ya + U.int(...O.f[2]);
  if (ya <= O.f[1] && a >= O.a0[0] && a <= O.a0[1] && U.chance(O.f[0])) {
    const by = y - a, r = schOwMk(s, by, null, U.int(45, 80)), y1 = by + U.int(25, 29); if (y1 < sc.y0) r.th = [[y1, sc.y0, '', 'biz', MS_J.x.n]];
    sc.fo = r.id; schOwSit(s, sc, r, sc.y0); return;
  }
  const b = U.int(...O.a0), by = y - b, tc = U.chance(0.5) && b >= 62 && sc.y0 <= by + 48, k = tc ? U.pick(schTKs(sc).filter(q => q !== 'study')) : null, r = schOwMk(s, by, k, U.int(45, 80));
  let e; // 앞의 일이 끝난 해
  if (tc) { const p1 = by + U.int(57, 61), p0 = Math.max(sc.y0, p1 - U.pick([TC.tm, TC.tm * 2])), t0 = Math.max(sc.y0, by + U.int(25, 31)); r.th = (t0 < p0 ? [[t0, p0, sc.n, k, sc.id]] : []).concat([[p0, p1, sc.n, k, sc.id, 5]]); e = p1; }
  else { const t0 = by + U.int(28, 36); e = by + U.int(50, 54); r.th = [[t0, e, '', 'biz', MS_J.x.n]]; }
  schOwSit(s, sc, r, Math.min(y, Math.max(sc.y0, e + U.int(0, Math.max(0, Math.min(12, y - e))))));
}
//   (새 세계의 처음 몇 해는 물러난 사람이 드물다 — 아무도 없으면 나이를 넓힌 경영인)
//   뒤를 이을 사람: 학교 교장을 지낸 사람 (그 학교 전 교장이면 pr배) · 업계에서 물러난 사람 (그 학교 졸업생이면 gr배) · 경영인. 갈래를 먼저 고르고 (사람이 있는 갈래 가운데), 그 안에서 오래 일한 사람일수록
function schOwCand(s, sc, y) {
  const A = [], B = [], [a0, a1] = SCH_OW.c;
  for (const id in s.w.P) {
    const r = s.w.P[id], a = y - r.by; if (r.st !== 1 || a < a0 || a > a1 || r.m || !wcoFree(s, r) || kidNoSeat(s, r, WCO_J.xt) /* v468 */ || !wEntOk(s, r, y)) continue;
    const p = tcPrYrs(r), q = p && tcPrYrs(r, sc.id); if (p) { A.push([r, p + q * (SCH_OW.pr - 1)]); continue; }
    let n = 0; for (const e of (r.h || []).concat((r.th || []).filter(e => e.length === 4 || e[2] === ''), r.vh || [], r.ych || [])) n += Math.max(0, (e[1] || y) - e[0]);
    if (n >= 5) B.push([r, Math.min(30, n) * (r.hs && r.hs[0] === sc.id ? SCH_OW.gr : 1)]);
  }
  const X = (p, q) => wPosMs(s, 'x', p, q).filter(r => !r.ps && !r.sct && !r.ag && !r.tm).map(r => [r, wPosLv(r, 'biz') + 1]), C = X(a0, a1);
  return [A, B, A.length || B.length || C.length ? C : X(SCH_OW.cx, a1)];
}
function schOwNext(s, sc, y, was) {
  const C = schOwCand(s, sc, y), I = [0, 1, 2].filter(i => C[i].length); let r;
  if (I.length) r = U.wpick(C[U.wpick(I, i => SCH_OW.k[i])], e => e[1])[0];
  else { const by = y - U.int(...SCH_OW.c); r = schOwMk(s, by, null, U.int(45, 80)); r.th = [[by + U.int(28, 36), Math.min(y, by + U.int(50, 54)), '', 'biz', MS_J.x.n]]; }
  schOwSit(s, sc, r, y);
  schOpNews(s, sc, `새 이사장으로 ${srNm(r)}${was ? `, 전 이사장 ${was}` : ''}.`);
}
// 이사장이 자리에서 물러난다 (뒤를 잇게 하거나, 학교가 공립이 될 때)
function schOwEnd(s, r, y, dead) { const x = s.people[r.id], nm = r.ps[1]; wPosEndR(s, r, y, dead); if (x && x.alive !== false && x.job === nm) x.job = `전 ${nm}`; }
// 해마다 1월 (npc.js wYear — 그해 세상을 떠난 사람 · 세계 회사 뒤, 업계 명단을 채우기 앞): 세상을 떠났거나 나이가 들어 물러난 이사장의 뒤를 잇는다
function schOwY(s, y) {
  if (!schOn(s)) return;
  npcSeeded(`${s.w.id}:sow:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      if (!sc.mo || sc.pu || sc.ow && sc.ow[0] === s.me) continue; // 아직 처음 채우기 전 (schOpEnsure) · 공립 (v506) · 플레이어 (v436)
      const id = sc.ow && sc.ow[0], r = id && s.w.P[id], x = id && s.people[id], O = SCH_OW.old, a = r ? y - r.by : 0, dead = !!r && (r.st === 2 || !!x && x.alive === false);
      if (r && !dead && r.ps && r.ps[3] === 'sch' && r.ps[4] === sc.id && a < O[2] && !(a >= O[0] && U.chance((a - O[0] + 1) * O[1]))) continue;
      if (r && r.ps && r.ps[3] === 'sch') schOwEnd(s, r, y, dead);
      delete sc.ow; schOwNext(s, sc, y, r ? srNm(r) : '');
    }
  });
}
// 이사장 성향이 교장 후보 r의 점수에 더하는 것 (vp: 그 학교 교감 · ex: 교장을 지낸 사람)
function schOwPt(s, sc, r, vp, ex, k) { return schTdPt(s, schOwTd(s, sc), r, vp, ex, k); }
// 그 성향 (td)이 사람 r에게서 보는 것 — v427: 교장의 승진 추천도 같은 표로 (teacher.js tcRec)
//   k0: 새로 뽑는 자리의 과목 (v429 — 아직 가르친 적이 없는 사람도 그 과목으로 본다)
function schTdPt(s, td, r, vp, ex, k0) {
  const W = SCH_OWP[td]; if (!W) return 0; const k = k0 || schTK(s, r);
  return (r.id !== s.me && wcoTdOf(s, r) === td ? SCH_OW.same : 0) + (vp ? W[0] : 0) + (ex ? W[1] : 0) + (k ? tpTeach(r, k) - 60 : 0) * W[2] + ((r.te && r.te[4] != null ? r.te[4] : TC.ev[0]) - 50) * W[3] + (k ? Math.min(10, tcIndR(s, r, tcG(k, r))) : 0) * W[4] + ((k0 ? tcHbL(s, r, k0) : tcHbR(s, r)) - 20) * W[5] + (calY(s) - r.by - 54) * W[6];
}
function schOwRe(s, sc) { const W = SCH_OWP[schOwTd(s, sc)]; return W ? W[7] : 0; }

// v506: 처음 학교 가운데 열 곳 (school.js SCH_PU)이 공립이 된다 — 새 세계는 학교를 세우자마자, 하던 저장은 불러올 때 한 번. 이사장은 물러나고 선생님 · 학생 · 학교 돈은 그대로
//   문을 닫는 중인 학교와 플레이어의 학교는 사립으로 남는다
function schPubEnsure(s) {
  if (s.w.puv) return; s.w.puv = 1;
  for (const id of SCH_PU) {
    const sc = s.w.S[id]; if (!sc || sc.cls || schOwMe(s, sc)) continue; const r = schOwR(s, sc); if (r && r.ps && r.ps[3] === 'sch') schOwEnd(s, r, calY(s), false);
    sc.pu = 1; for (const k of ['ow', 'fo', 'foN', 'al', 'br', 'brY', 'loY', 'rl', 'owI', 'fg']) delete sc[k]; if (sc.mo) { sc.mo[0] = Math.max(0, sc.mo[0]); sc.mo[1] = 0; }
    if (sc.go) { if (sc.go.d === 'fi') sc.go.d = 'fm'; if (sc.go.nd === 'fi') sc.go.nd = 'fm'; } // 공립 교장의 목표에는 재정이 없다
  }
}
// 처음 이사장과 돈 (새 세계 — schEnsure의 끝 · 하던 저장 — 불러올 때와 달마다, 칸이 없는 학교만). 자기 난수로 (다른 일의 난수 차례를 밀지 않게)
function schOpEnsure(s) {
  if (!schOn(s)) return; schPubEnsure(s); // v506
  tcXOld(s); // v508 (tcexam.js)
  //   v425: 하던 저장의 교실 · 대관 (schrm.js — 화면과 수업이 늘 읽으므로 아래 기다림보다 먼저)
  const Q = Object.values(s.w.S).filter(sc => !sc.rm); for (const sc of Q) { sc.rm = schRmStart(sc); delete sc.fc; } if (Q.length) schHlY(s);
  //   v426: 하던 저장의 교육 방침 · 시간표에 필요한 선생님 · 반마다 학과 (schtt.js)
  if (s.w.tcv && Object.values(s.w.S).some(sc => !sc.ep)) npcSeeded(`${s.w.id}:stt0`, () => { for (const sc of Object.values(s.w.S)) delete sc.df; ttYear(s); ttFill(s); ttHeads(s); ttCk(s); });
  if (!s.w.sf || !s.w.tcv) return; schDmEnsure(s); /* v433 */ schStEnsure(s); /* v429 */ schLfEnsure(s); /* v432 */ const L = Object.values(s.w.S).filter(sc => !sc.mo || !sc.ow && !sc.pu); if (!L.length) return;
  npcSeeded(`${s.w.id}:sow0:${s.t}`, () => { const N = schMoStu(s, schYr(s)); for (const sc of L) { if (!sc.ow && !sc.pu) { if (sc.mo) schOwNext(s, sc, calY(s)); else schOwFirst(s, sc); } if (!sc.mo) schMoStart(s, sc, N); } });
}
