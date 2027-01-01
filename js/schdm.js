// ───── v433 (14-9): 아이의 사는 곳 · 기숙사 · 입학 홍보 (기획-v433.md) ─────
// 사용자 (2026-12-24): 세계 아이마다 사는 곳을 주고, 먼 학교는 기숙사가 있어야 지원 · 홍보도 지역 집중 · 전국으로 · "세계 학교도 나랑 똑같이"
// v439 (사용자 2026-12-25): "기숙사는 처음부터 있는 게 아니라 지어야 생기도록" — 처음 학교에도 없고, 이사장이 법인 돈으로 지어야 생긴다 (세계 이사장은 schDmAutoY, 플레이어는 schow.js '학과 · 건물')
// 학교 기록의 새 칸: dm [크기 단계 1~5, 수준 1~3] 기숙사 (없으면 없음) · pb 홍보 방향 0 지역 집중 · 1 전국 · 2 재능 있는 중학생 찾기 (다음 요강은 nx.pb)
//   ad[학과][7] 지난 입시의 기숙사 합격선 (방이 남았으면 null) · [8] 멀리서 지원한 사람 · [9] 기숙사에 들어간 사람 (기숙사가 있는 학교만) / 예산 bd의 새 항목 dm 기숙사 운영 · pb 입학 홍보 (schpl.js SCH_BD)
//   세계 칸 dmv 사는 곳을 보기 시작했다 · dme 이 해까지 들어온 학년은 모두 통학 (하던 저장 — 그 전에는 사는 곳이 없었다)
// 아이의 사는 곳은 적어 두지 않는다: 사람 번호로 정해진다 (REGIONS의 인구 몫 w). 기숙사에 사는지도 적지 않는다 — 다닐 수 없는 거리의 학교에 다니면 기숙사다
// DM: z 크기마다 방 (한 사람에 한 자리) · c 그 크기로 짓고 늘리는 값 · u 수준을 올리는 값 (한 자리) [고급으로, 최고급으로] · k 한 해 유지비 (한 자리 — 수준마다 SCH_RMC.k배)
//   op 운영비 [기본 (사감까지), 한 명] × 예산 단계 (SCH_BD.dm.w) · fee 한 명의 한 해 기숙사비 (학비가 없는 학교는 나라가 gv만큼) · nt 밤 연습 — 수준마다 · no 운영 예산마다 · st 학생 만족도 [수준마다, 운영 예산마다] (사는 학생의 몫만큼)
const DM = {
  z: [0, 60, 90, 120, 180, 240], n: ['없음', '소형', '중형', '준대형', '대형', '특대형'], c: [0, 30000, 15000, 15000, 28000, 28000], u: [0, 0, 120, 200], k: 8, op: [2400, 60], fee: 90, gv: 85,
  nt: [0, 0.04, 0.07, 0.11], no: [-0.02, -0.01, 0, 0.02, 0.04], st: [[0, 0, 3, 7], [-14, -6, 0, 6, 11]],
};
// DM_OW 세계 이사장의 성향마다: nw 새로 짓는 확률 (한 해) · ex 늘리는 확률 · l 바라는 수준 (등급에 더함) · k 짓고도 법인 돈이 한 해 지출의 이만큼은 남아야 · up 멀리서 온 지원자가 방의 이만큼을 넘으면 늘린다
const DM_OW = {
  tr: { nw: 0.4, ex: 0.45, l: 0, k: 2.4 }, st: { nw: 0.25, ex: 0.35, l: 1, k: 2.4 }, lo: { nw: 0.05, ex: 0.05, l: -1, k: 3.8 }, ag: { nw: 0.55, ex: 0.6, l: 1, k: 2 },
  ql: { nw: 0.3, ex: 0.35, l: 1, k: 2.6 }, td: { nw: 0.35, ex: 0.4, l: 0, k: 2.4 }, sf: { nw: 0.1, ex: 0.15, l: 0, k: 3.4 }, lg: { nw: 0.3, ex: 0.35, l: 0, k: 2.8 }, up: 2,
  pu: { nw: 0.3, ex: 0.35, l: 0, k: 0 }, // v506: 공립 — 조건은 같고 돈은 교육청이 댄다
};
// PB 입학 홍보: n 방향 · e 예산 단계마다 힘 (갈수록 크게) · po 교장실 수준의 배수 · a 방향마다 가고 싶은 마음 [다닐 수 있는 아이, 먼 아이] · tl 재능 있는 중학생 [그 학과 재능이 이 위, 더하는 값, 나머지]
const PB = { n: ['지역 집중', '전국', '재능 있는 중학생 찾기'], s: ['지역', '전국', '재능'], e: [0, 0.2, 0.55, 1], po: [1, 1, 1.08, 1.18], a: [[6, 1], [1.5, 7]], tl: [66, 9, 0.5] };

// ── 사는 곳 ──
const RG_C = new Map();
function schRgH(id) {
  let g = RG_C.get(id); if (g) return g; const W = REGIONS.reduce((a, r) => a + r.w, 0); let v = (hashN('rg:' + id) % 9973) / 9973 * W; g = REGIONS[REGIONS.length - 1].id;
  for (const r of REGIONS) if ((v -= r.w) < 0) { g = r.id; break; } if (RG_C.size > 60000) RG_C.clear(); RG_C.set(id, g); return g;
}
function schRgOf(s, r) { const h = r.hs, sc = h && s.w && s.w.dme != null && h[2] <= s.w.dme && schRec(s, h[0]); return sc ? sc.rg : r.id === s.me ? s.region : r.rg || schRgH(r.id); } // v463: r.rg 자녀 · 형제자매는 부모님과 사는 곳
// 다닐 수 없는 거리 (서울과 경기 · 인천은 서로 다닌다 — company.js coDistAB)
function schFar(a, sc) { return coDistAB(a, sc.rg) >= 2; }

// ── 기숙사 ──
function schDmZ(sc) { return sc.dm ? DM.z[sc.dm[0]] : 0; }
function schDmN(sc) { return sc.dm ? `${schDmZ(sc)}실 · ${SCH_RML[sc.dm[1]]}` : '없음'; }
function schDmIn(s, r, sc) { return !!sc && !!sc.dm && schFar(schRgOf(s, r), sc); }
// 처음 한 번: 그때까지 들어온 학년은 모두 통학
function schDmEnsure(s) { const w = s.w; if (w.dmv) return; let e = -1; schEach(s, r => { e = Math.max(e, r.hs[2]); }); if (e >= 0) w.dme = e; w.dmv = 1; SCH_LM.delete(w); const a = s.edu && s.edu.app; if (a && a.r == null) a.P = meSchL(a).filter(x => !meSchNoGo(s, w.S[x[0]])); }
// 그해 (ye) 새로 들어올 수 있는 방: 남는 방 가운데 세 학년이 고르게. 학과마다는 모집 인원의 몫대로 { '학교.학과': 방, '학교': 모두 }
function schDmSp(q, W) {
  const T = W.reduce((a, b) => a + b, 0) || 1, V = W.map(w => q * w / T), F = V.map(Math.floor); let k = q - F.reduce((a, b) => a + b, 0);
  V.map((v, i) => [v - F[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (k > 0) { F[i]++; k--; } }); return F.map((n, i) => Math.min(W[i], n));
}
function schDmQ(s, ye) {
  const N = {}, o = {}; schEach(s, r => { const h = r.hs; if (h[2] < ye && h[2] > ye - 3 && r.st !== 2 && schDmIn(s, r, s.w.S[h[0]])) N[h[0]] = (N[h[0]] || 0) + 1; });
  for (const sc of Object.values(s.w.S)) {
    if (!sc.dm) continue; const z = schDmZ(sc), q = Math.max(0, Math.min(Math.ceil(z / 3), z - (N[sc.id] || 0))), D = schDpNew(sc), F = schDmSp(q, D.map(d => schSeats(sc, d)));
    D.forEach((d, i) => { o[sc.id + '.' + d.id] = F[i]; }); o[sc.id] = q;
  } return o;
}
const DMQ_C = new WeakMap(); function schDmQc(s) { const ye = schDmYe(s), e = DMQ_C.get(s.w); if (e && e[0] === s.t && e[1] === ye) return e[2]; const q = schDmQ(s, ye); DMQ_C.set(s.w, [s.t, ye, q]); return q; } // 화면 (같은 달에는 한 번만)
function schDmYe(s) { return calY(s) + (calM(s) >= 2 ? 1 : 0); } // 다음에 들어올 학년
// 돈 (만 원): 짓기 · 늘리기 · 올리기 / 한 해 유지 · 운영 · 기숙사비 (학비가 없는 학교는 나라 지원)
function schDmWon(sc, op) { const [z, l] = sc.dm || [0, 1]; return op === 'up' ? (l < 3 && z ? DM.u[l + 1] * DM.z[z] : 0) : z < 5 ? DM.c[z + 1] + (l > 1 ? DM.u[2] * (DM.z[z + 1] - DM.z[z]) : 0) + (l > 2 ? DM.u[3] * (DM.z[z + 1] - DM.z[z]) : 0) : 0; } // 늘릴 때는 새 방도 지금 수준으로
function schDmUp(sc, dm) { const d = dm || sc.dm; return d ? DM.z[d[0]] * DM.k * SCH_RMC.k[d[1]] : 0; }
function schDmOp(sc, i, n) { return sc.dm ? Math.round((DM.op[0] + n * DM.op[1]) * SCH_BD.dm.w[i]) : 0; }
function schDmFee(sc, n) { return sc.dm ? n * (schFee(sc) ? DM.fee : DM.gv) : 0; }
// 밤 연습: 기숙사에 사는 학생의 학교 수업에 더하는 몫 (school.js schLesM · schLesson · meSchLes1)
function schDmB(sc) { return sc.dm ? DM.nt[sc.dm[1]] + DM.no[schLfB(sc).dm] : 0; }
function schDmM(s, r, sc) { return sc.dm && schDmIn(s, r, sc) ? 1 + schDmB(sc) : 1; }
// 세계 이사장 (3월 — 교장이 교실을 고친 뒤): 한 해에 하나 — 새로 짓기 · 늘리기 · 수준 올리기 (법인 돈으로)
//   v439: 처음 기숙사가 없어져서, 미달인 학교 (lk 지난 입시의 빈자리)는 먼 학생으로 빈자리를 채운 뒤의 수지가 지금보다 나으면 올해가 적자여도 짓는다. 짓는 마음도 두 배 (예전에는 돈을 쌓아 두고도 적자라고 짓지 않다가 문을 닫았다)
function schDmDo(sc, op, w) { if (op === 'up') sc.dm[1]++; else sc.dm = sc.dm ? [sc.dm[0] + 1, sc.dm[1]] : [1, 1]; if (!sc.pu) sc.mo[1] -= w; }
function schDmAutoY(s, y) {
  if (!s.w.dmv) return; const N = schMoStu(s, y - 1);
  npcSeeded(`${s.w.id}:sdm:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      const T = DM_OW[sc.pu ? 'pu' : schOwTd(s, sc)], x = U.fl(0, 1); if (!sc.mo || !sc.mo[2] || sc.br || sc.cls || !T || sc.ow && sc.ow[0] === s.me) continue; const ex = sc.mo[2], q = N[sc.id] || [0, 0, 0, 0], D = schDpL(sc), A = D.map(d => sc.ad && sc.ad[d.id]).filter(Boolean), t = schTier(sc), lk = !sc.dm && A.some(a => a[0] == null) ? Math.min(DM.z[1] / 3, D.reduce((a, d) => a + (sc.ad[d.id] ? Math.max(0, schSeats(sc, d) - sc.ad[d.id][4]) : 0), 0)) : 0; let op = '';
      if (!sc.dm) { if ((t >= 2 || lk) && x < T.nw * (lk ? 2 : 1)) op = 'add'; }
      else { const f = A.reduce((a, e) => a + (e[8] || 0), 0), full = A.length && A.every(e => e[7] != null); if (sc.dm[1] < U.clamp(t + T.l, 1, 3) && x < T.ex) op = 'up'; else if (sc.dm[0] < 5 && full && f >= DM_OW.up * DM.z[sc.dm[0]] / 3 && x < T.ex) op = 'add'; }
      if (!op) continue; const w = schDmWon(sc, op), w0 = sc.pu ? 0 : w /* v506 */, nd = sc.dm ? [sc.dm[0] + (op === 'add' ? 1 : 0), sc.dm[1] + (op === 'up' ? 1 : 0)] : [1, 1], more = schDmUp(sc, nd) - schDmUp(sc) + (sc.dm ? 0 : DM.op[0]);
      if (!sc.pu && sc.mo[1] - w < ex * T.k) continue; sc.mo[1] -= w0; const net = schPj(s, sc, q, { qy: y - 1 }).net; let ok = net - more >= 0; if (!ok && lk) { sc.dm = nd; const m = q[0] ? 1 + lk * 3 / q[0] : 1; ok = schPj(s, sc, [q[0] + lk * 3, q[1] * m, q[2] * m, lk * 3] /* 세 학년이 모두 차고, 장학생은 지금 비율대로 */, { qy: y - 1 }).net > net; delete sc.dm; } sc.mo[1] += w0; if (!ok) continue; /* 짓고 난 뒤의 법인 돈으로 전입금을 센다 */ const o0 = sc.dm; schDmDo(sc, op, w); schOpNews(s, sc, op === 'up' ? `${sc.pu ? '교육청' : '이사장'}이 기숙사를 ${josa(SCH_RML[sc.dm[1]], '으로')} 고쳤다.` : o0 ? `${sc.pu ? '교육청' : '이사장'}이 기숙사를 ${schDmZ(sc)}실로 늘렸다.` : `${sc.pu ? '교육청' : '이사장'}이 기숙사를 지었다 (${schDmZ(sc)}실).`);
    }
  }); SCH_LM.delete(s.w);
}

// ── 입학 홍보 ──
function schPbN(sc) { return PB.n[sc.pb || 0]; }
function schPbP(sc) { const p = PB.e[schLfB(sc).pb]; return p ? p * PB.po[schRmLv(sc, 'po') || 1] : 0; }
// 가고 싶은 마음에 더하는 값 (school.js schOpts): far 먼 아이 · tl 그 학과 재능 (그때만 센다)
function schPbA(sc, far, tl) { const p = schPbP(sc), d = sc.pb || 0; if (!p) return 0; if (d === 2) return p * (tl() >= PB.tl[0] ? PB.tl[1] : PB.tl[2]); return d === 1 && !sc.dm ? 0 : p * PB.a[d][far ? 1 : 0]; }
function schPbTl(r, d) { let v = 0; for (const k of d.k) if (k !== 'study' || d.k.length === 1) v = Math.max(v, talFactor(r, k)); return v; }
// 세계 교장의 방향 (9월 요강): 성향의 무게 — 기숙사가 없으면 전국은 빼고, 지난 입시에 미달한 학과가 있으면 지역에 더
function schPbAuto(s, sc, T) { const W = T.pb.slice(); if (!sc.dm) W[1] = 0; if (schDpL(sc).some(d => { const a = sc.ad && sc.ad[d.id]; return a && a[0] == null; })) W[0] *= 2; return schHPick(`${s.w.id}:pb:${sc.id}:${sc.pr ? sc.pr[0] : ''}`, [0, 1, 2], W); }

// ── 플레이어 ──
// 다니는 고등학교의 기숙사에 산다 (game.js isDorm — 기획사 숙소는 agDorm)
function meSchDorm(s) { if (s.army || !schOn(s)) return null; const x = meSchNow(s); return x && schDmIn(s, me(s), x.sc) ? x.sc : null; }
// 지원서 창: 먼 학교 · 기숙사가 없어 다닐 수 없는 학교
function meSchFar(s, sc) { return schFar(s.region, sc); }
function meSchNoGo(s, sc) { return meSchFar(s, sc) && !sc.dm; }
