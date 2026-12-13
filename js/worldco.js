'use strict';
// ───── v345 (14-7 회사 흥망 둘째): 세계의 회사 기록 — 평판 · 운영 성향 · 세운 해 · 대표 · 직원 ─────
// 사용자 (2026-12-13 승인): 세계의 회사 105곳 (기획사 78 · 영상 제작사 9 · 애니 제작사 9 · 학원 · 인강 9 — game.js coSlots의 bust 자리)마다 기록을 둔다
//   평판 (0~100 — 내 회사와 같은 눈금: 소형 24 · 중형 53 · 대형 80쯤, 승급 40 · 70), 운영 성향 (8가지 — v345는 적어 두기만, 행동 차이는 v347), 세운 해
//   대표 · 직원은 세계에 실제로 사는 사람 (s.w.P). 헤드헌터 · 마케터는 크기가 아니라 종류로 (사용자: "규모보다는 종류에 따라 헤드헌터/마케터를 두는 게 맞는 거 같은데 /
//     댄스팀에 헤드헌터/마케터는 뭔가 어색하지 않음? 학원도 소형은 좀 이상하긴 하고") — 댄스팀은 리더만 (사용자: "댄스팀은 이름을 '대표' 말고 '리더'로"), 소형 학원은 원장만
//   평판은 실제 성적으로 오르내린다 (음악 — 음원 차트 첫 1위 · 음악방송 1위 · 가요 시상식 · 히트, 배우 · 예능인 · 성우 — 시상식 · 흥행, 버츄얼 · MCN — 한 해 구독자, 모델 — 히트)
//     매달 그 회사의 기준 (크기 + 대표 · 마케터 실력)으로 조금씩 돌아간다 — 성적이 없으면 기준으로, 끝(0 · 100)에 붙지 않게 오르는 일은 (100 − 평판)만큼, 내리는 일은 평판만큼
//     작품 · 작가가 회사와 이어지지 않은 분야 (CP사 · 댄스팀 · 제작사 · 학원 · 인강 · 해외 기획사)는 아직 성적이 없어 기준대로 (v346에서 잇는다)
//   회사 돈은 v346 (이번에는 적지 않는다 — 읽는 곳이 없고, 세계에 없는 돈을 지어내지 않게)
// 사람:
//   처음 세계 · 예전 저장은 처음 볼 때 모든 자리를 채운다 (wcoEnsure — 일 없는 세계 사람 가운데 그 자리 실력에 가까운 사람, 없으면 새 사람: 업계 스태프 명단과 같게 — npc.js msNew)
//     처음 채움은 세계 번호로 정한 난수로 (npcSeeded — 다른 난수 차례를 밀지 않게)
//   해마다 (wcoYear — wYear 끝): 세상을 떠남 · 나이 (은퇴) → 빈자리는 일 없는 세계 사람 · 업계 명단 사람 (경영인 · 마케터 · 프로듀서 · 연출감독 · 안무가 — 하던 일을 그만둔다)
//     맞는 사람이 없으면 그 자리는 다음 해까지 비워 둔다 (그해 가운데에 사람을 지어내지 않는다 — 명단은 세계가 해마다 채운다: msFill)
//     해외 회사는 그 나라에 업계 명단이 없어 해마다 채울 때 그 나라 사람을 새로 (npc.js wPosOwner · tpTrNew와 같게 — 봇: 일본 · 미국 기획사 자리가 몇 해씩 비었다)
//   자리를 맡은 사람: r.ps = [맡은 해, 자리 이름, 특기, 'wceo' 대표 · 'wstf' 직원, 자리 열쇠] (npc.js wPos와 같은 꼴 — 다른 세계 일에 뽑히지 않고 보관함에도 가지 않는다)
//     그만두면 지난 일 (th)에 남기고 일 없는 사람 (st 1)
//   회사가 문을 닫으면 (game.js coBust → wcoGone) 대표 · 직원은 사라지지 않고 일자리만 잃는다. 새 회사의 대표 · 직원은 바로 세계에서 (없으면 다음 해)
//   한 회사의 대표는 한 사람 (필립 분석: 예전에는 소형 기획사 대표 s.agBoss · CEO 제의의 창업자 s.w.wo · 회장이 따로 뽑혀 서로 달랐다)
//     기획사 대표 (music.js agBoss) · 소형 회사 CEO 제의의 창업자 (company.js ceo_offer)는 이 기록의 대표 (wcoHead). 큰 회사의 회장 (주인 — s.w.wo)은 대표와 다른 사람으로 그대로
//   내가 맡은 회사 (company.js hireMake — 이름이 같은 내 회사): 그동안 기록은 움직이지 않고, 대표는 나. 대표는 물러나고 (pv), 헤드헌터 · 마케터는 내 회사 직원이 된다
//     내가 물러나면 (hireEnd → wcoGive) 평판은 내 회사의 평판 그대로, 물러났던 대표가 아직 일 없이 살아 있으면 돌아오고, 내 회사 헤드헌터 · 마케터는 그 회사에 남는다
// s.w.C[자리 열쇠] = { r 평판, td 운영 성향, y0 세운 해, ceo · hh · mk 자리 (세계 사람 번호, 비면 null), rw 최근 평판이 오른 일 [[해, 달, 글], …] (셋까지), pv 내가 맡을 때 물러난 대표, ys 지난해 구독자 합 (버츄얼 · MCN) }
const WCO_TD = { tr: '신인 육성형', st: '유명인 영입형', lo: '저비용형', ag: '공격 투자형', ql: '완성도형', td: '유행형', sf: '안정형', lg: '장기 성장형' };
//   처음 성향: 크기마다 무게 (작은 회사는 저비용 · 유행 · 신인 육성, 큰 회사는 장기 성장 · 완성도 · 공격 투자 · 유명인 영입 · 안정)
const WCO_TDW = [null, { tr: 2, st: 0.5, lo: 3, ag: 0.5, ql: 1, td: 3, sf: 1, lg: 0.5 }, { tr: 2, st: 1, lo: 1.5, ag: 1.5, ql: 1.5, td: 1.5, sf: 2, lg: 1 }, { tr: 1.5, st: 2, lo: 0.3, ag: 2, ql: 2, td: 0.7, sf: 2, lg: 2.5 }];
// r0 크기마다 처음 평판 · 돌아가는 기준 (내 회사 hireMake 24 · 52 · 78과 같은 눈금) · rj 처음 흔들림 · pl 기획력 (음악 기획사 plan)이 처음 평판에 주는 몫 · nw 새로 생긴 회사의 처음 평판 (기준에서)
// rv 매달 기준으로 돌아가는 몫 · mg 대표 · 마케터 실력 (곡선 (실력/100)² — company.js coHHc)이 기준을 옮기는 폭: (대표 + 마케터 − 0.5) × mg (마케터가 없는 회사는 0.25로 본다, 빈자리는 0)
// rn 오르는 일은 × (100 − 평판) / rn, 내리는 일은 × 평판 / rn · rw 이만큼 넘게 오른 일은 카드에 (rwN줄까지)
// ev 성적마다 평판 (음원 차트 첫 1위 · 음악방송 1위 한 번 · 히트 · 작품 흥행 · 대흥행) · maw 가요 시상식 (상마다) · aw 연기 · 연예 시상식 (인기 오름폭 MKW.pop × aw)
// sb 버츄얼 · MCN: 한 해 구독자 합이 두 배면 +sb[0] (log2) — sb[1] ~ sb[2] · far 자리 실력과 이만큼 넘게 다른 사람은 뽑지 않는다
const WCO = { r0: [0, 24, 53, 80], rj: 5, pl: 0.2, nw: -6, rv: 0.03, mg: 8, rn: 50, rw: 1, rwN: 3, ev: { c1: 1.5, s1: 0.1, hit: 0.5, vhit: 0.5, vbig: 1.5, w1: [0, 0.4, 0.8, 1.5], vaw: 2 }, maw: { dae: 5, bon: 2.5, new: 2, solo: 1.5, band: 1.5 }, aw: 0.6, sb: [4, -2, 3], far: 15 };
// 자리 (k 주 특기 · k2 둘째 특기 · sc 스카우트도 · L 크기마다 실력 · a 맡는 나이 · tl 재능 (새 사람) · ret [이 나이부터, 한 해에 이만큼, 이 나이면 꼭] 그만둠 · ms 데려오는 업계 명단 (npc.js MS_J))
const WCO_J = {
  ceo: { n: '대표', k: 'biz', sc: 1, L: [0, 45, 58, 70], a: [38, 64], tl: ['insight', 'intel'], ret: [65, 0.15, 75], ms: 'x' },
  lead: { n: '리더', k: 'dance', L: [0, 58, 66, 74], a: [27, 44], tl: ['rhythm', 'express'], ret: [45, 0.2, 52], ms: 'd' },
  dir: { n: '원장', k: 'edu', k2: 'biz', L: [0, 45, 55, 65], a: [38, 64], tl: ['intel', 'verbal'], ret: [65, 0.15, 75], ms: '' },
  hh: { n: '헤드헌터', k: 'scout', L: [0, 32, 44, 56], a: [28, 56], tl: ['insight', 'intel'], ret: [60, 0.3, 65], ms: 'pv' },
  mk: { n: '마케터', k: 'biz', k2: 'study', L: [0, 35, 47, 59], a: [26, 56], tl: ['insight', 'verbal'], ret: [60, 0.3, 65], ms: 'mx' },
};
const WCO_SEATS = ['ceo', 'hh', 'mk'];
function wcoOn(s) { return typeof wOn === 'function' && wOn(s) && !!s.w.C; }
// 자리 열쇠 → { o 회사, n 지금 이름, kd 종류, t 크기, mk 시장 }
function wcoSlot(k) {
  const [p, ix] = String(k || '').split(':');
  if (p === 'ag') { const a = AG[ix]; return a ? { o: a, n: a.n, kd: a.kind, t: a.tier, mk: a.mkt || 'kr' } : null; }
  const L = p === 'prod' ? PROD_COS : p === 'ani' ? ANIME_COS : p === 'tu' ? TU_COS : null, o = L && L[+ix];
  return o ? { o, n: o.n, kd: p === 'tu' ? (o.kind === 'ol' ? 'ol' : 'acad') : p, t: o.tier, mk: 'kr' } : null;
}
function wcoKeys() { return AGENCIES.map(a => 'ag:' + a.id).concat(PROD_COS.map((x, i) => 'prod:' + i), ANIME_COS.map((x, i) => 'ani:' + i), TU_COS.map((x, i) => 'tu:' + i)); }
// 회사 이름 → 자리 열쇠
function wcoKeyOf(n) {
  if (!n) return null;
  for (const a of AGENCIES) if (a.n === n) return 'ag:' + a.id;
  for (const [p, L] of [['prod', PROD_COS], ['ani', ANIME_COS], ['tu', TU_COS]]) { const i = L.findIndex(x => x.n === n); if (i >= 0) return p + ':' + i; }
  return null;
}
// 그 회사에 있는 자리 (댄스팀 · 소형 학원은 대표 자리만) · 대표 자리의 일 (댄스팀 리더 · 학원 원장 · 그 밖 대표)
function wcoSeatsOf(sl) { return !sl ? [] : sl.kd === 'dance' || (sl.kd === 'acad' && sl.t <= 1) ? ['ceo'] : WCO_SEATS; }
function wcoJob(sl, seat) { return seat !== 'ceo' ? seat : sl.kd === 'dance' ? 'lead' : sl.kd === 'acad' ? 'dir' : 'ceo'; }
function wcoTitle(sl, seat) { return `${sl.n} ${WCO_J[wcoJob(sl, seat)].n}`; }
function wcoHeadN(sl) { return WCO_J[wcoJob(sl, 'ceo')].n; }
// 내가 맡고 있는 회사 (이름이 같은 내 회사 — npc.js tpMine과 같게)
//   CEO로 맡은 회사만 (t.hire — Codex 검수: 내가 차린 회사가 같은 이름이면 그 세계 회사가 멈췄다)
function wcoMine(s, k) { const t = s && s.tracks && s.tracks.agency, sl = t && t.st === 'active' && t.hire ? wcoSlot(k) : null; return !!sl && trackOn(s, 'agency') && t.name === sl.n; }
function wcoMineT(s, k) { return wcoMine(s, k) ? s.tracks.agency : null; }
function wcoRepW(r) { return r >= 85 ? '업계 최고' : r >= 70 ? '명문' : r >= 55 ? '탄탄함' : r >= 40 ? '이름 있음' : r >= 25 ? '무난함' : '알려지는 중'; }
//   소수 셋째 자리까지 (Codex 검수: 첫째 자리로 반올림하면 기준과 1.7점 안에서 돌아가기가 멈추고, 평판 75 넘는 회사의 음악방송 1위가 사라졌다)
function wcoR1(v) { return Math.round(U.clamp(v, 0, 100) * 1000) / 1000; }
// 그 사람의 그 특기 (진짜 사람이면 진짜 사람의 값)
function wcoLv(s, id, k) { const x = s.people[id]; if (x) return typeof lv === 'function' ? lv(x, k) : 0; const r = s.w.P[id]; return r && r.sk && r.sk[k] ? r.sk[k][0] : 0; }
function wcoAlive(s, id) { const r = id && s.w.P[id], x = id && s.people[id]; return !!r && r.st !== 2 && !(x && x.alive === false); }

// ── 기록 만들기 ──
function wcoRec(s, k, y, fresh) {
  const sl = wcoSlot(k), t = sl.t, pr = sl.o.plan != null && CO_PLAN[t];
  const r = fresh ? WCO.r0[t] + WCO.nw + U.fl(-WCO.rj, WCO.rj) : WCO.r0[t] + U.fl(-WCO.rj, WCO.rj) + (pr ? (sl.o.plan - (pr[0] + pr[1]) / 2) * WCO.pl : 0);
  return { r: wcoR1(r), td: U.wpick(Object.keys(WCO_TD), x => WCO_TDW[t][x]), y0: fresh ? y : y - (t === 3 ? U.int(15, 35) : t === 2 ? U.int(6, 22) : U.int(1, 12)), ceo: null, hh: null, mk: null, rw: [] };
}
// 처음 세계 · 예전 저장: 모든 회사의 기록과 자리 (큰 회사부터 — 실력 좋은 사람이 큰 회사로). 새로 생긴 회사 자리 (앞으로 회사가 늘면)도 여기서
function wcoEnsure(s) {
  if (typeof wOn !== 'function' || !wOn(s)) return null;
  const C = s.w.C = s.w.C || {}, y = calY(s), add = wcoKeys().filter(k => !C[k] && wcoSlot(k));
  if (!add.length) return C;
  npcSeeded(s.w.id + ':wco0:' + add.length, () => {
    for (const k of add) C[k] = wcoRec(s, k, y, false);
    const P = wcoPool(s, y);
    for (const k of add.sort((a, b) => wcoSlot(b).t - wcoSlot(a).t)) {
      const sl = wcoSlot(k);
      for (const seat of wcoSeatsOf(sl)) wcoFill(s, k, seat, y, P, true);
    }
  });
  return C;
}
// 일 없는 세계 사람 (나라마다): 꿈을 접은 사람 · 은퇴한 사람 (트레이너 · 선생님 · 강사 · 명단 스태프 · 활동 중인 사람 · 진짜 사람 · 자리를 맡은 사람은 빼고 — npc.js wPosC와 같게)
function wcoFree(s, r) { return !!r && (r.st === 1 || r.st === 3) && !s.people[r.id] && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.yc && !r.ps && !r.vc && !!r.sk && !!r.tl; }
function wcoPool(s, y) {
  const P = { kr: [], jp: [], us: [] };
  for (const id in s.w.P) { const r = s.w.P[id], a = y - r.by; if (a >= 26 && a <= 64 && wcoFree(s, r)) (P[r.m || 'kr'] || (P[r.m] = [])).push(r); }
  return P;
}
// 그 자리에 사람을 앉힌다 (start: 맡은 해 — 처음 세계는 그 전부터 일해 온 것으로)
function wcoSit(s, k, seat, r, start) {
  const C = s.w.C, c = C[k], sl = wcoSlot(k), J = WCO_J[wcoJob(sl, seat)], nm = wcoTitle(sl, seat), x = s.people[r.id];
  r.ps = [start != null ? start : calY(s), nm, J.k, seat === 'ceo' ? 'wceo' : 'wstf', k];
  delete r.st; delete r.ly;
  c[seat] = r.id;
  if (x && x.alive !== false) x.job = nm;
}
// 그 자리를 비운다 (why: 'die' 세상을 떠남 · 'old' 은퇴 · 'gone' 회사가 문을 닫음 · 'take' 내가 맡음 · 'move' 내 회사 직원이 됨). 지난 일에 남기고 일 없는 사람
function wcoOut(s, k, c, seat, y, why) {
  const id = c[seat]; c[seat] = null;
  const r = id && s.w.P[id], x = id && s.people[id];
  if (!r || !r.ps || r.ps[4] !== k) return;
  const nm = r.ps[1], dead = why === 'die' || r.st === 2 || (x && x.alive === false);
  (r.th = r.th || []).push([r.ps[0], y, '', r.ps[2] || 'biz', nm]);
  delete r.ps;
  if (dead) { r.st = 2; r.dy = r.dy || y; } else r.st = 1;
  if (x && x.alive !== false) x.job = why === 'old' ? '은퇴' : `전 ${nm}`;
}
// 다른 곳 (npc.js wPosEnd — 소형 회사 CEO 제의에서 창업자가 물러남 등)이 그 사람의 자리를 끝냈으면 기록에서도 뺀다
function wcoUnseat(s, r) { const c = wcoOn(s) && r && r.ps && s.w.C[r.ps[4]]; if (c) for (const seat of WCO_SEATS) if (c[seat] === r.id) c[seat] = null; }
function wcoSeatOk(s, r) { const c = wcoOn(s) && r.ps && s.w.C[r.ps[4]]; return !!c && WCO_SEATS.some(seat => c[seat] === r.id); }
// 빈자리를 채운다: 그 자리 실력 (크기마다 ± 6)에 가까운 사람 (± far 안). init: 처음 채움 — 일 없는 사람만 보고 없으면 새 사람 / 아니면 업계 명단 사람도 (없으면 빈 채로)
//   ms: 해마다 채울 때 (wcoYear)만 업계 명단까지 — 그해 가운데 (문 닫음 · 만남 · 돌려줌)에는 일 없는 사람만 (봇 v324: 명단이 다음 해까지 모자랐다)
//     해외 회사는 명단이 없어 그해 가운데도 그 나라 새 사람 (조언자: 비워 두면 기획사 대표를 예전 길로 이름만 있는 사람으로 지었다)
function wcoFill(s, k, seat, y, P, init, ms) {
  const sl = wcoSlot(k), J = WCO_J[wcoJob(sl, seat)], L = U.clamp(J.L[sl.t] + U.int(-6, 6), 5, 95), mk = sl.mk || 'kr';
  const v = r => r.sk && r.sk[J.k] ? r.sk[J.k][0] : 0, near = r => !!(r.sk && r.sk[J.k]) && Math.abs(v(r) - L) <= WCO.far, age = r => y - r.by >= J.a[0] && y - r.by <= J.a[1];
  let C = (P[mk] || []).filter(r => wcoFree(s, r) && age(r) && near(r));
  if (!init && ms && mk === 'kr' && typeof wPosMs === 'function') for (const j of J.ms) C = C.concat(wPosMs(s, j, J.a[0], J.a[1]).filter(r => !r.ps && near(r)));
  let r = typeof wPosNear === 'function' ? wPosNear(C, v, L) : null;
  //   해외 회사 (일본 · 미국)는 그 나라에 업계 명단이 없어 맞는 사람이 거의 없다 — 해마다 채울 때도 그 나라 이름의 새 사람 (npc.js wPosOwner · tpTrNew와 같게)
  if (!r && (init || mk !== 'kr')) r = wcoNew(s, J, L, mk);
  if (!r) return false;
  if (r.sj) msEnd(s, r, y);
  //   처음 세계: 대표는 일해 온 만큼 (소형은 세운 사람), 직원은 0~12년 전부터
  const c = s.w.C[k], first = Math.max(c.y0, r.by + 25), st = !init ? y : seat === 'ceo' && sl.t <= 1 && first === c.y0 ? c.y0 : Math.min(y, Math.max(first, y - U.int(0, seat === 'ceo' ? 15 : 12)));
  wcoSit(s, k, seat, r, st);
  return true;
}
// 새 사람 (세계의 사람 — 업계 스태프 명단 · 기획사 트레이너와 같은 꼴: npc.js msNew · tpTrNew). 해외 회사는 그 나라 사람
function wcoNew(s, J, L, mk) {
  const g = U.chance(0.5) ? '여' : '남', a = U.int(J.a[0], J.a[1]), by = calY(s) - a, tal = randTalents(), room = coStaffRoom(a), sk = {};
  for (const k of J.tl) tal[k] = Math.min(98, tal[k] + U.int(10, 25));
  const put = (k, l) => { sk[k] = [l, Math.min(100, Math.max(l, Math.round(l + room * U.fl(0.7, 1.3))))]; };
  put(J.k, L);
  if (J.k2) put(J.k2, Math.max(1, L - U.int(10, 25)));
  if (J.sc) put('scout', Math.max(1, Math.round(L * U.fl(0.3, 0.7))));
  const o = { n: mk === 'jp' ? genJpName(g) : mk === 'us' ? genUsName(g) : genName(g, by), g, by, lk: U.int(0, (g === '여' ? LOOKS_F : LOOKS_M).length - 1), tr: U.pick(TRAITS).id, tl: wTlW(s, tal), sk };
  if (mk && mk !== 'kr') o.m = mk;
  return wNew(s, o);
}

// ── 평판 ──
// 그 회사의 기준: 크기 + (대표 + 마케터 실력 곡선 − 0.5) × mg
function wcoAnchor(s, k, c, sl) {
  const J = WCO_J[wcoJob(sl, 'ceo')], cv = (id, kk) => id && wcoAlive(s, id) ? coHHc(wcoLv(s, id, kk)) : 0;
  const mk = wcoSeatsOf(sl).includes('mk') ? cv(c.mk, 'biz') : 0.25;
  return WCO.r0[sl.t] + (cv(c.ceo, J.k === 'biz' ? 'biz' : J.k2 || J.k) + mk - 0.5) * WCO.mg;
}
// 성적 하나 (key: 자리 열쇠나 회사 이름 — 업계 인물의 소속 n.ag). d: 평판 (끝에 가까울수록 덜), txt: 카드에 남길 글 (d가 rw 넘을 때)
function wcoEv(s, key, d, txt) {
  if (!d || !wcoOn(s)) return;
  const C = s.w.C, k = C[key] ? key : wcoKeyOf(key), c = k && C[k];
  if (!c || wcoMine(s, k)) return;
  c.r = wcoR1(c.r + (d > 0 ? d * (100 - c.r) : d * c.r) / WCO.rn);
  if (txt && d >= WCO.rw) { (c.rw = c.rw || []).unshift([calY(s), calM(s) + 1, txt]); if (c.rw.length > WCO.rwN) c.rw.length = WCO.rwN; }
}
// 달마다 (game.js tick — 업계 · 풀 · 학교의 한 달 뒤, 회사 문 닫기 앞): 기준으로 조금씩. 내가 맡은 회사는 그대로
function wcoMonth(s) {
  const C = wcoEnsure(s);
  if (!C) return;
  for (const k in C) {
    const sl = wcoSlot(k);
    if (!sl || wcoMine(s, k)) continue;
    const c = C[k];
    c.r = wcoR1(c.r + (wcoAnchor(s, k, c, sl) - c.r) * WCO.rv);
  }
}
// 해마다 (npc.js wYear 끝 — 그해 세상을 떠난 사람 · 명단 빈자리를 채운 뒤): 그만둠 → 버츄얼 · MCN 구독자 → 빈자리. 세계 번호 · 그해로 정한 난수
function wcoYear(s, y) {
  const C = wcoEnsure(s);
  if (!C) return;
  npcSeeded(s.w.id + ':wco:' + y, () => {
    for (const k in C) {
      const c = C[k], sl = wcoSlot(k);
      if (!sl) continue;
      for (const seat of WCO_SEATS) {
        const id = c[seat];
        if (!id) continue;
        const r = s.w.P[id];
        if (!r || !r.ps || r.ps[4] !== k) { c[seat] = null; continue; }
        const J = WCO_J[wcoJob(sl, seat)], a = y - r.by;
        if (!wcoAlive(s, id)) wcoOut(s, k, c, seat, y, 'die');
        else if (a >= J.ret[2] || (a >= J.ret[0] && Math.random() < J.ret[1])) wcoOut(s, k, c, seat, y, 'old');
      }
    }
    wcoSubsYear(s, C);
    const P = wcoPool(s, y);
    for (const k of Object.keys(C).sort((a, b) => ((wcoSlot(b) || {}).t || 0) - ((wcoSlot(a) || {}).t || 0))) {
      const sl = wcoSlot(k);
      if (!sl || wcoMine(s, k)) continue;
      wcoBack(s, k, y);
      for (const seat of wcoSeatsOf(sl)) if (!C[k][seat]) wcoFill(s, k, seat, y, P, false, true);
    }
  });
}
// 버츄얼 아이돌 기획사 (기수 명단 — npc.js vrL) · MCN (소속 개인 크리에이터 — r.yc[4])의 한 해 구독자 합이 지난해보다 얼마나 늘었나
function wcoSubsYear(s, C) {
  if (typeof mktBSubs !== 'function') return;
  const mc = {};
  for (const id in s.w.P) { const r = s.w.P[id]; if (r.yc && r.yc[4] && r.st !== 2) mc[r.yc[4]] = (mc[r.yc[4]] || 0) + (mktBSubs(s, id) || 0); }
  for (const k in C) {
    const sl = wcoSlot(k);
    if (!sl || (sl.kd !== 'vtuber' && sl.kd !== 'mcn') || wcoMine(s, k)) continue;
    const c = C[k], id = k.slice(3), now = sl.kd === 'vtuber' ? (typeof vrL === 'function' ? vrL(s, sl.o).reduce((p, r) => p + (r.st === 2 ? 0 : mktBSubs(s, r.id) || 0), 0) : 0) : mc[id] || 0;
    if (c.ys > 0 && now > 0) {
      const d = U.clamp(WCO.sb[0] * Math.log2(now / c.ys), WCO.sb[1], WCO.sb[2]);
      wcoEv(s, k, d, `${sl.kd === 'vtuber' ? '소속 버츄얼 아이돌' : '소속 크리에이터'} 구독자 한 해 +${Math.round((now / c.ys - 1) * 100)}%`);
    }
    c.ys = now;
  }
}
// 내가 맡을 때 물러난 대표 (pv)가 아직 일 없이 살아 있으면 돌아온다
function wcoBack(s, k, y) {
  const c = s.w.C[k], id = c && c.pv;
  if (!id) return;
  delete c.pv;
  const r = s.w.P[id], x = s.people[id], sl = wcoSlot(k), J = WCO_J[wcoJob(sl, 'ceo')];
  if (c.ceo || !r || !wcoAlive(s, id) || r.ps || r.sj || r.tm || r.ag || r.sct || r.ij != null || r.va || r.yc || y - r.by >= J.ret[2]) return;
  if (x && (x.co || x.coT)) return;
  wcoSit(s, k, 'ceo', r, y);
}

// ── 회사가 문을 닫으면 (game.js coBust — 이름을 바꾼 뒤): 대표 · 직원은 일자리를 잃고, 새 회사의 기록 · 사람 ──
function wcoGone(s, k, old) {
  const C = wcoOn(s) && s.w.C, c = C && C[k];
  if (!c) return;
  const y = calY(s);
  for (const seat of WCO_SEATS) if (c[seat]) wcoOut(s, k, c, seat, y, 'gone');
  C[k] = wcoRec(s, k, y, true);
  const P = wcoPool(s, y);
  for (const seat of wcoSeatsOf(wcoSlot(k))) wcoFill(s, k, seat, y, P, false);
}

// ── 대표를 만난다 (진짜 사람으로 — music.js agBoss · company.js ceo_offer). 빈자리면 세계에서 바로 (없으면 null — 부른 쪽이 예전처럼) ──
function wcoHead(s, k) {
  const C = wcoEnsure(s), c = C && C[k], sl = c && wcoSlot(k);
  if (!c || !sl || wcoMine(s, k)) return null;
  if (c.ceo && !wcoAlive(s, c.ceo)) wcoOut(s, k, c, 'ceo', calY(s), 'die');
  if (!c.ceo) wcoFill(s, k, 'ceo', calY(s), wcoPool(s, calY(s)), false);
  const r = c.ceo && s.w.P[c.ceo];
  if (!r) return null;
  let x = s.people[r.id];
  if (!x) {
    const J = WCO_J[wcoJob(sl, 'ceo')], top = Math.max(wcoLv(s, r.id, J.k), wcoLv(s, r.id, 'scout'));
    x = wPosMake(s, r, r.ps[1], { fame: Math.round(Math.pow(10, 1.5 + top / 30) * U.fl(0.3, 1.5)), aff: 50, mkt: sl.mk }, null);
  }
  x.job = r.ps[1];
  return x;
}
// 대표가 그 회사를 세운 사람인가 (맡은 해가 세운 해)
function wcoFounder(s, k) { const c = wcoOn(s) && s.w.C[k], r = c && c.ceo && s.w.P[c.ceo]; return !!r && !!r.ps && r.ps[0] <= c.y0; }

// ── 내가 회사를 맡을 때 (company.js hireMake): 대표는 물러나고 (pv), 헤드헌터 · 마케터는 내 회사 직원으로 (진짜 사람이면 그 사람 그대로 — company.js coStaffFromW)
//   돌려주는 값 { k, r 평판, y0 세운 해, cast: [기록, 맡은 해, 자리], mkt: [...] }. 직원은 뽑을 차례에 자리에서 내린다 (wcoMoveOut — 그때까지 다른 일에 뽑히지 않게) ──
function wcoTake(s, n) {
  const C = wcoEnsure(s), k = C && wcoKeyOf(n), c = k && C[k];
  if (!c) return null;
  const y = calY(s), o = { k, r: c.r, y0: c.y0 };
  if (c.ceo) { c.pv = c.ceo; wcoOut(s, k, c, 'ceo', y, 'take'); }
  for (const [seat, job] of [['hh', 'cast'], ['mk', 'mkt']]) {
    const r = c[seat] && s.w.P[c[seat]], x = r && s.people[r.id];
    if (!r) continue;
    if (!wcoAlive(s, r.id) || (x && (x.co || x.coT))) { wcoOut(s, k, c, seat, y, 'take'); continue; }
    o[job] = [r, r.ps ? r.ps[0] : y, seat];
  }
  return o;
}
function wcoMoveOut(s, ws, job) {
  const w = ws && ws[job];
  if (!w) return null;
  delete ws[job];
  const c = s.w.C[ws.k];
  if (c && c[w[2]] === w[0].id) wcoOut(s, ws.k, c, w[2], calY(s), 'move');
  return wcoAlive(s, w[0].id) ? w : null;
}
// 내가 물러날 때 (company.js hireEnd — 직원과의 연결을 끊기 전에): 평판은 내 회사 그대로, 헤드헌터 · 마케터는 그 회사에 남고, 대표는 물러났던 사람이 (없으면 세계에서)
function wcoGive(s, t) {
  const C = wcoOn(s) && s.w.C, k = C && t && wcoKeyOf(t.name), c = k && C[k];
  if (!c) return;
  const y = calY(s), sl = wcoSlot(k), F = t.f && t.f[t.main];
  if (F && F.rep != null) c.r = wcoR1(F.rep);
  for (const [seat, job] of [['hh', 'cast'], ['mk', 'mkt']]) {
    if (c[seat] || !wcoSeatsOf(sl).includes(seat)) continue;
    const x = (typeof coStaff === 'function' ? coStaff(s, job) : []).find(q => q.alive !== false && s.w.P[q.id] && !s.w.P[q.id].ps);
    if (x) wcoSit(s, k, seat, s.w.P[x.id], y);
  }
  wcoBack(s, k, y);
  const P = wcoPool(s, y);
  for (const seat of wcoSeatsOf(sl)) if (!c[seat]) wcoFill(s, k, seat, y, P, false);
}

// ── 검색 창 회사 카드 (search.js srCHTML) ──
function wcoCardRows(s, k) {
  const c = wcoOn(s) && s.w.C[k], t = wcoMineT(s, k);
  if (!c) return [];
  const F = t && t.f && t.f[t.main], r = F && F.rep != null ? F.rep : c.r;
  return [['평판', `${wcoRepW(r)} · ${Math.round(r)}`], ['운영 성향', WCO_TD[c.td] || '-'], ['세운 해', `${c.y0}년`]];
}
function wcoCardHTML(s, k) {
  const c = wcoOn(s) && s.w.C[k], sl = c && wcoSlot(k);
  if (!c || !sl) return '';
  const y = calY(s), hn = wcoHeadN(sl), row = (id, t) => typeof srPRow === 'function' ? srPRow(s, id, t) : '';
  let h = srSec(hn, wcoMine(s, k) || (c.ceo && wcoAlive(s, c.ceo)) ? 1 : 0);
  if (wcoMine(s, k)) h += `<p class="sr-p">내가 ${hn}를 맡고 있어요.</p>`;
  else if (c.ceo && wcoAlive(s, c.ceo)) { const r = s.w.P[c.ceo]; h += `<div class="pbn-list">${row(c.ceo, `${y - r.by}세 · ${r.ps ? r.ps[1] : `${sl.n} ${hn}`}`)}</div>`; }
  else h += `<p class="sr-p">지금은 비어 있어요.</p>`;
  const seats = wcoSeatsOf(sl).filter(x => x !== 'ceo');
  if (seats.length) {
    let L = [];
    if (wcoMine(s, k) && typeof coStaff === 'function') L = coStaff(s).filter(x => x.co && (x.co.job === 'cast' || x.co.job === 'mkt')).map(x => [x.id, `${pAge(s, x)}세 · ${CO_JOBS[x.co.job]}`]);
    else for (const seat of seats) if (c[seat] && wcoAlive(s, c[seat])) L.push([c[seat], `${y - s.w.P[c[seat]].by}세 · ${WCO_J[seat].n}`]);
    h += srSec('직원', L.length) + (L.length ? `<div class="pbn-list">${L.map(e => row(e[0], e[1])).join('')}</div>` : `<p class="sr-p">지금은 비어 있어요.</p>`);
  }
  //   v346: 제작사 — 최근 작품 (공개한 것 셋) · 만드는 중 (업계 작품 가운데 이 회사가 맡은 것)
  if (sl.kd === 'prod' || sl.kd === 'ani') {
    const M = ((s.w.mk && s.w.mk.V) || []).filter(v => !v.o && v.cn === sl.n).sort((a, b) => a.at - b.at).slice(0, WCO_WK.mk);
    const R = (c.wk || []).slice().reverse().map(e => [`${e[0]}년`, wcoWkLine(e)]).concat(M.map(v => ['만드는 중', `${MKV.K[v.k] ? MKV.K[v.k].n : ''} 「${v.n}」 · ${wcoAtY(s, v.at)}년 공개 예정`]));
    if (R.length) h += srSec('최근 작품') + infoTable(R);
  }
  if ((c.rw || []).length) h += srSec('최근 평판이 오른 일') + infoTable(c.rw.map(e => [`${e[0]}년 ${e[1]}월`, e[2]]));
  return h;
}

// ───── v346 (14-7 셋째): 업계 작품을 맡는 제작사 ─────
// 사용자 (2026-12-13): 나오는 작품 수는 지금처럼 정해져 있고 (v335 경쟁 그대로), 기획할 때 그 작품을 맡을 제작사를 고른다 (현실의 '방송사 편성 자리는 정해져 있고 제작사가 따낸다'와 비슷 —
//   회사가 성향대로 고르는 것은 v349, 편성 자리 · 못 딴 작품 (창고)은 v348 방송사 · OTT · 배급사에서)
//   작품 한 칸 v.cn = 맡은 제작사의 그때 이름 (업계 인물의 소속 n.ag처럼 이름 — 회사가 문을 닫아 그 자리에 새 회사가 생겨도 예전 작품이 새 회사 것이 되지 않는다)
//   고르기: 규모 (v.lv 0~3)와 회사 크기의 궁합 (WCO_LV) × 평판 곡선 (0.5 + (평판/100)²) ÷ (1 + 지금 만드는 작품 수 × WCO_WK.bz — 애니는 회사당 한 해 한 편꼴이라 더 세게)
//   내가 CEO로 맡은 제작사에는 맡기지 않는다. 난수는 세계 번호 · 작품 번호로 정한다 (npcSeeded — 게임 난수의 차례를 밀지 않게)
const WCO_LV = [[0, 1, 0.5, 0.2], [0, 0.8, 1, 0.4], [0, 0.3, 1, 0.8], [0, 0.05, 0.4, 1]];
const WCO_WK = { bz: { prod: 0.8, ani: 2.5 }, keep: 3, mk: 2 };
function wcoProdPick(s, k, lv, id) {
  if (typeof wOn !== 'function' || !wOn(s)) return null;
  const pf = k === 'anime' ? 'ani' : 'prod', C = s.w.C || {}, V = (s.w.mk && s.w.mk.V) || [], busy = {};
  const L = wcoKeys().filter(x => x.split(':')[0] === pf && !wcoMine(s, x));
  if (!L.length) return null;
  for (const v of V) if (!v.o && v.cn) busy[v.cn] = (busy[v.cn] || 0) + 1;
  const W = WCO_LV[lv] || WCO_LV[1];
  return npcSeeded(s.w.id + ':wcov:' + id, () => {
    const x = U.wpick(L, q => { const sl = wcoSlot(q), r = C[q] ? C[q].r : WCO.r0[sl.t]; return W[sl.t] * (0.5 + Math.pow(r / 100, 2)) / (1 + (busy[sl.n] || 0) * WCO_WK.bz[pf]); });
    return wcoSlot(x).n;
  });
}
// 작품이 공개되면: 맡은 제작사의 평판 (흥행 · 대흥행 — 출연한 사람의 소속 회사와 같은 값) · 최근 작품 (셋까지). 그 회사가 문을 닫았으면 (이름이 없으면) 아무 회사에도 가지 않는다
function wcoWork(s, v, hit, big) {
  const k = v.cn && wcoOn(s) && wcoKeyOf(v.cn), c = k && s.w.C[k];
  if (!c) return;
  const K = MKV.K[v.k];
  if (hit) wcoEv(s, k, big ? WCO.ev.vbig : WCO.ev.vhit, big ? `${K ? K.n : ''} 「${v.n}」 대흥행` : null);
  (c.wk = c.wk || []).push([calY(s), v.k, v.n, v.r != null ? v.r : null, big ? 2 : hit ? 1 : 0]);
  if (c.wk.length > WCO_WK.keep) c.wk.splice(0, c.wk.length - WCO_WK.keep);
}
// 작품 한 줄 ([해, 종류, 제목, 성적, 흥행 0 · 1 · 2])
function wcoWkLine(e) {
  const K = MKV.K[e[1]], r = e[3], res = r == null ? '' : e[1] === 'drama' ? `시청률 ${(+r).toFixed(1)}%` : e[1] === 'film' ? `관객 ${fmtFans(r)}` : e[1] === 'ott' ? `OTT ${r > MKC.ott.out ? MKC.ott.out + '위 밖' : r + '위'}` : '';
  return [`${K ? K.n : ''} 「${e[2]}」`, res, e[4] === 2 ? '대흥행' : e[4] === 1 ? '흥행' : ''].filter(Boolean).join(' · ');
}
function wcoAtY(s, at) { return calY(s) + Math.floor((calM(s) + at - s.t) / 12); }
