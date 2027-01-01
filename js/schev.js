// ───── v435 (14-9): 이사장이 준 방향과 목표 · 임기 끝 평가 · 교장에게 오는 큰일 (기획-v435.md) ─────
// 사용자 (2026-12-25): "연임 결정 직전에 한 번만 평가하되 중간중간에 확인만 할 수 있도록 … 3년차에 목표 탭에서 얼마나 달성됐는지 확인" · "대신 뭔가 대형 사고를 내면 (이벤트 논란) 잘릴 가능성은 있도록" · 사건은 반년에 한 번쯤, 큰일만 · "세계 학교도 나랑 똑같이"
// 학교 기록의 새 칸: go { d 방향 fm 명성 · fi 재정 · ind 업계 진출, p 교장 번호, y 그 임기의 첫 해, s 재기 시작한 해, f 그때 명성, m 그때 학교 돈 + 법인 돈 (만 원), t 목표 [명성 오름, 돈 늘림 (만 원), 업계로 간 졸업생], x 큰 사고로 깎인 달성도, L [[달 (해 × 12 + 달), 일, 한 일] …], H [[해 (2월), 명성, 그해 수지, 업계로 간 졸업생] …], re 2월에 정해진 연임 1 · 0, nd 다음 임기의 방향 }
//   evt 마지막 큰일이 있던 달 · lw [학기, 전공 수업에 더하는 %] · ab [입시 해, 가고 싶은 마음에] · fg 이 해 2월의 예산에서 시설은 깎이지 않는다 · xm [사건으로 쓴 돈, 법인에서 받은 돈, 기부금] (만 원 — 2월 장부에)
//   gd의 넷째 칸: 그해 졸업생 가운데 업계로 간 사람 (연습생 포함) / 사람 기록 pf 교장에서 해임된 해 / 세계 칸 s.w.goy 임기 평가를 한 해
// GO: w 달성도의 무게 [맡긴 방향, 나머지 둘] · fm 명성 목표 [곱, 이 명성까지, 가장 작게] · fi 돈 목표 (한 해 지출의 몫) · ind 업계로 가는 졸업생의 몫 (학교 종류 · 등급마다) · iu 그보다 이만큼 더 · mx 달성도의 끝 [아래, 위]
//   (v433 세계 여섯 × 40년을 재어: 4년 동안 명성은 가운데가 0 · 열에 하나가 +1.9, 돈은 한 해 지출의 6% · 열에 셋이 +16%)
//   re 연임 [바탕, 달성도, 곡선, 아래로 떨어지면, 사이, 바닥, 끝] · pf 해임된 교장을 다시 부르지 않는 해
const GO = {
  w: [0.7, 0.15], fm: [0.05, 95, 1.5], fi: 0.25, ind: { mus: [0.21, 0.3, 0.37], act: [0.35, 0.47, 0.55], brd: [0.26, 0.33, 0.42], ani: [0.27, 0.41, 0.55], com: [0.13, 0.35, 0.48], fl: [0.24, 0.33, 0.42] }, iu: 1.25, mx: [-0.5, 1.2],
  re: [0.3, 0.62, 1.3, 0.4, 0.12, 0.05, 0.96], pf: 8,
};
const GO_K = ['fm', 'fi', 'ind'], GO_N = { fm: '명성 키우기', fi: '재정 안정', ind: '업계 진출' }, GO_L = { fm: '학교 명성', fi: '학교 돈과 법인 돈', ind: '업계로 간 졸업생' };
// 이사장 성향마다 [방향 셋의 무게, 큰 사고에 얼마나 엄한지, 돈을 부탁받았을 때]
const GO_TD = { tr: [[1, 0.7, 2.2], 0.9, 0.05], st: [[2.2, 0.8, 1.4], 1.25, 0.05], lo: [[0.5, 2.6, 0.6], 1.05, -0.15], ag: [[2, 0.5, 1.8], 1.15, 0.12], ql: [[2, 0.9, 1.2], 1.3, 0.08], td: [[1.5, 0.7, 2], 1.1, 0], sf: [[0.6, 2.4, 0.7], 1.2, -0.08], lg: [[1.4, 1.2, 1.6], 0.8, 0.08] };
// 세계 교장이 큰일에서 고르는 무게 (성향마다) [돈과 힘을 들여 제대로, 가운데, 덮거나 하지 않음]
const EV_TD = { tr: [2, 1.4, 0.5], st: [1.8, 1, 1], lo: [0.6, 1.6, 1.8], ag: [2.2, 0.9, 0.9], ql: [2.6, 1, 0.3], td: [1.6, 1.3, 1], sf: [1.2, 2, 0.8], lg: [1.8, 1.6, 0.4] };
// EVP: gap 큰일 사이에 적어도 (달) · p 그 뒤 달마다 (플레이어) · wm 세계 학교가 보는 달 [4월, 10월] · wp 그때의 확률 · M 큰 사고의 크기 · f 해임될 확률 [바탕, 곱, 곡선, 끝]
const EVP = { gap: 6, p: 0.3, wm: [3, 9], wp: 0.7, M: { grd: 0.55, abu: 0.45 }, f: [0.02, 0.85, 2, 0.9] };

// ── 목표 ──
function schGoPick(s, sc) {
  if (schOwMe(s, sc)) return GO_K.includes(sc.owG) ? sc.owG : 'fm'; // v436: 플레이어 이사장이 맡긴 방향
  const W = (GO_TD[schOwTd(s, sc)] || [[1, 1, 1]])[0].slice(), t = schTier(sc); W[1] *= sc.br ? 4 : schMoW(sc) === 0 ? 2 : 1; W[0] *= [1, 1.3, 1, 0.7][t]; if (sc.pu) W[1] = 0; // v506: 공립 교장에게는 재정 목표를 주지 않는다
  return schHPick(`${s.w.id}:go:${sc.id}:${sc.pr[0]}:${schYr(s)}`, GO_K, W);
}
function schGoY0(sc) { return sc.pr[1] + (sc.pr[3] ? TC.tm : 0); }
// 그 교장의 목표 (없으면 만든다 — 임명 · 연임 · 하던 저장). 임기 도중에 만들면 남은 해만큼만
function schGo(s, sc) {
  if (!sc || !sc.pr || !sc.mo) return null; const y0 = schGoY0(sc), o = sc.go; if (o && o.p === sc.pr[0] && o.y === y0) return o;
  const y = Math.max(y0, schYr(s)), k = U.clamp((y0 + TC.tm - y) / TC.tm, 0.25, 1), G = (sc.gd || []).slice(-4), g3 = G.filter(e => e[3] != null), n = sc.op ? schPl(sc).sz : schSz3(sc, y) / 3, r = (GO.ind[sc.ty] || [0.2, 0.3, 0.4])[schTier(sc) - 1], was = g3.length ? g3.reduce((a, e) => a + e[3], 0) / Math.max(1, g3.reduce((a, e) => a + e[1], 0)) : r;
  const f = sc.pr[3] || y !== sc.pr[1] || sc.pr[2] == null ? sc.fm : sc.pr[2], r1 = n => Math.round(n * 10) / 10;
  return sc.go = { d: o && o.p === sc.pr[0] && o.nd || schGoPick(s, sc), p: sc.pr[0], y: y0, s: y, f: r1(f), m: Math.round(sc.mo[0] + sc.mo[1]), t: [r1(Math.max(GO.fm[2], (GO.fm[1] - f) * GO.fm[0]) * k), Math.round((sc.mo[2] || 0) * GO.fi * k / 100) * 100, schGoG(sc, y, y0 + TC.tm) ? Math.max(1, Math.round(sc.op ? (was + r) / 2 * GO.iu * n * schGoG(sc, y, y0 + TC.tm) : (was + r) / 2 * GO.iu * n * TC.tm * k)) : 0], x: 0, L: [], H: [] };
}
// v436: a 뒤 b까지의 2월에 졸업하는 학년 수 (학년이 덜 찬 학교는 첫 졸업까지 세 해)
function schGoG(sc, a, b) { let n = 0; for (let y = a + 1; y <= b; y++) if (!sc.op || y - 3 >= sc.op) n++; return n; }
// 지금까지 { v 지금 값 셋, r 달성 셋, x 달성도, n 지난 2월의 수, N 임기의 해 }. 지난 햇수만큼에 견준다 — 명성 · 돈은 맡을 때 그대로면 절반, 졸업생은 그때까지 바라는 수의 몫. 첫 2월이 지나기 전에는 r · x가 null
function schGoV(s, sc, g) {
  const N = g.y + TC.tm - g.s, n = U.clamp(Math.floor((calY(s) * 12 + calM(s) - g.s * 12 - 1) / 12), 0, N), v = [Math.round((sc.fm - g.f) * 10) / 10, Math.round(sc.mo[0] + sc.mo[1] - g.m), (sc.gd || []).reduce((a, e) => a + (e[0] > g.s ? e[3] || 0 : 0), 0)]; if (!n) return { v, r: [null, null, null], x: null, n, N };
  const q = n / N, h = Math.max(0.5, q), j = GO_K.indexOf(g.d), gN = sc.op ? schGoG(sc, g.s, g.s + N) : N, gn = sc.op ? schGoG(sc, g.s, g.s + n) : n, q3 = sc.op ? gn / Math.max(1, gN) : q /* v436 */, r = v.map((x, i) => i === 1 && sc.br ? GO.mx[0] : i === 2 && !gn ? 0.65 : U.clamp(i === 2 ? x / Math.max(1, g.t[2] * q3) : 0.5 + 0.5 * x / Math.max(0.1, g.t[i] * h), ...GO.mx));
  return { v, r, x: U.clamp(r.reduce((a, z, i) => a + z * (sc.pu ? (i === j ? GO.w[0] : i === 1 ? 0 : GO.w[1] * 2) /* v506 */ : GO.w[i === j ? 0 : 1]), 0) - (g.x || 0), ...GO.mx), n, N };
}
// 지금까지 잘하고 있는가 −1 ~ 1 (첫 2월이 지나기 전에는 0 — 예산 · 돈 부탁 · 해임에)
function schGoPc(s, sc) { const g = sc.go; if (!g || !sc.pr || g.p !== sc.pr[0] || !sc.mo) return 0; const x = schGoV(s, sc, g).x; return x == null ? 0 : U.clamp((x - 0.65) * 1.5, -1, 1); }
function schGoRe(s, sc) { const g = schGo(s, sc), R = GO.re; if (!g) return 0.75; const o = schGoV(s, sc, g), x = o.x == null ? 0.65 : o.x; return U.clamp(R[0] + (x < 0 ? x * R[3] : R[1] * Math.pow(Math.min(1, x), R[2])) + (schRl(s, sc) - 50) / 50 * R[4] + schOwRe(s, sc), R[5], R[6]); }
const SCH_GOW = x => x == null ? '' : x >= 1 ? '달성' : x >= 0.75 ? '순조로움' : x >= 0.5 ? '보통' : x >= 0.25 ? '더딤' : '많이 모자람', goPct = x => x == null ? '-' : `${x < -0.004 ? '−' : ''}${Math.round(Math.abs(x) * 100)}%`;
// 2월 (학교 돈을 셈한 뒤 · 예산 앞): 한 해의 기록을 남기고, 임기가 끝나는 교장을 평가해 연임을 정한다 (자리는 3월에 바뀐다 — teacher.js tcPosts)
function schGoY(s, y) {
  npcSeeded(`${s.w.id}:goy:${y}`, () => {
    for (const sc of Object.values(s.w.S)) {
      const g = schGo(s, sc); if (!g || !schGrN(sc, y - 1)) continue; const b = (sc.bk || []).slice(-1)[0], d = (sc.gd || []).slice(-1)[0], u = U.fl(0, 1);
      if (y > g.s && !g.H.some(e => e[0] === y)) g.H.push([y, sc.fm, b && b[0] === y ? schBkNet(b) : null, d && d[0] === y ? d[3] || 0 : 0]);
      const n = y - sc.pr[1]; if (n < TC.tm || n < TC.tm * 2 && sc.pr[3]) continue; const pr = s.w.P[sc.pr[0]]; if (pr && y - pr.by >= SCH.ta[1]) continue; /* 다음 달이 정년이다 (켄고 검수) */ const o = schGoV(s, sc, g), end = n >= TC.tm * 2; const own = schOwMe(s, sc), rl = schRl(s, sc); if (own && !end && rl < 35 && u < (35 - rl) / 50) g.dec = 1; /* v436: 사이가 나쁘면 교장이 사양한다. 연임은 이사장의 창에서 (so_feb) */ g.re = !end && (own ? !g.dec : u < schGoRe(s, sc)) ? 1 : 0; if (g.re) g.nd = schGoPick(s, sc);
      if (schPrMine(s, sc) && !s.army) queueEv(s, 'sc_go', 0, { y, sc: sc.id, n, re: g.re, end: end ? 1 : 0, nd: g.nd, G: JSON.parse(JSON.stringify(g)), o }, true);
    }
  });
}
function schBkNet(e) { return e[1] + e[2] + e[3] + (e[15] || 0) + (e[16] || 0) - (e[4] + e[5] + e[6] + e[7] + (e[14] || 0) + e[8]); }
// 그해 졸업생 가운데 업계로 간 사람인가 (h 졸업 기록 — school.js schGrad): 대학 · 다른 취업 · 아직 지망생은 아니다
function schGoInd(h) { const c = schCrOf(h); return !!c && c !== 'uni' && c !== 'work' && c !== 'asp'; }
// 목표 표 (목표 탭 · 임기 평가 창)
function schGoTab(g, o, pu) { // pu: 공립 (재정 줄이 없다)
  const f = (i, v) => i === 1 ? spWon(v) : i === 2 ? `${v}명` : String(Math.round(v * 10) / 10), A = [[g.f, g.f + o.v[0], g.f + g.t[0]], [g.m, g.m + o.v[1], g.m + g.t[1]], [null, o.v[2], g.t[2]]], ord = GO_K.map((k, i) => [k, i]).filter(e => !pu || e[0] !== 'fi').sort((a, b) => (b[0] === g.d) - (a[0] === g.d));
  return `<table class="hsa-t tt-te"><tr><th></th><th>맡을 때</th><th>지금</th><th>임기 끝까지</th><th>달성도</th></tr>${ord.map(([k, i]) => `<tr class="${k === g.d ? 'on' : ''}"><td><b>${GO_L[k]}</b></td><td>${A[i][0] == null ? '-' : f(i, A[i][0])}</td><td>${f(i, A[i][1])}</td><td>${f(i, A[i][2])}</td><td><b class="${o.r[i] != null && o.r[i] < 0.25 ? 'b' : ''}">${goPct(o.r[i])}</b></td></tr>`).join('')}</table>`;
}
function schGoHis(g) { return g.H.length ? `<table class="hsa-t tt-te"><tr><th>학년도</th><th>명성</th><th>수지</th><th>업계로 간 졸업생</th></tr>${g.H.map((e, i) => { const p = i ? g.H[i - 1][1] : g.f, d = Math.round((e[1] - p) * 10) / 10; return `<tr><td>${e[0] - 1}년</td><td>${Math.round(e[1] * 10) / 10}${d ? ` (${d > 0 ? '+' : ''}${d})` : ''}</td><td>${e[2] == null ? '-' : spSg(e[2], 1)}</td><td>${e[3]}명</td></tr>`; }).join('')}</table>` : '<div class="empty">첫 기록은 2월에 나온다.</div>'; }
E({
  id: 'sc_go', cat: '학교', tag: 'career', card: 'cbp-card', keepPop: true, title: '교장 임기 평가', cond: (s, d) => tcPrMe(s) && !s.army && tcMySc(s).id === d.sc && d.y === calY(s),
  text: (s, d) => { const sc = s.w.S[d.sc], o = tcOwN(s, sc); return `${sc.n} 교장 임기 ${d.n}년이 이달로 끝난다. ` + (d.re ? `${josa(o, '이가')} ${TC.tm}년 더 맡아 달라고 했다. 다음 임기의 방향은 '${GO_N[d.nd]}'.` : d.end ? '한 학교의 교장은 여덟 해까지 맡는다.' : `${josa(o, '은는')} 새 교장을 임명하기로 했다.`); },
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.sc_go.text(s, d))}</div><div class="cbp-who"><span>운영 방향 <b>${GO_N[d.G.d]}</b></span><span>달성도 <b>${goPct(d.o.x)}</b> · ${SCH_GOW(d.o.x)}</span>${d.G.x ? `<span>큰 사고 <b class="b">−${Math.round(d.G.x * 100)}%</b></span>` : ''}</div>${schGoTab(d.G, d.o, !!s.w.S[d.sc].pu)}<div class="sec-h">해마다</div>${schGoHis(d.G)}`,
  ch: (s, d) => d.re ? [
    { t: '연임한다', h: `${TC.tm}년 더`, f: s => { const sc = s.w.S[d.sc]; milestone(s, `${age(s)}세에 ${sc.n} 교장을 연임했다.`); return `${sc.n} 교장을 ${TC.tm}년 더 맡기로 했다.`; } },
    { t: '이번 임기까지만 한다', no: 1, f: s => { const sc = s.w.S[d.sc]; if (sc.go) sc.go.re = 0; return `${sc.n} 교장은 이달까지만 하기로 했다.`; } },
  ] : [{ t: '확인', f: s => `${s.w.S[d.sc].n} 교장 임기가 이달로 끝난다.` }],
});

// ── 큰일에 쓰는 셈 ──
const evR1 = v => Math.round(v * 10) / 10, evK = sc => (sc.sz || 90) / 90;
function evFm(sc, v) { sc.fm = evR1(U.clamp(sc.fm + v, 0, 100)); }
function evSt(s, sc, v) { sc.st = Math.round(U.clamp(schStu(s, sc) + v, 0, 100)); }
function evXm(sc) { return sc.xm = sc.xm || [0, 0, 0]; }
function evPay(sc, w) { sc.mo[0] -= w; evXm(sc)[0] += w; }
function evPut(sc, w) { if (!sc.pu) { w = Math.min(w, sc.mo[1]); sc.mo[1] -= w; } /* v506: 공립은 교육청이 댄다 */ sc.mo[0] += w; evXm(sc)[1] += w; return w; }
function evGift(sc, w) { sc.mo[0] += w; evXm(sc)[2] += w; }
function evR10(w) { return Math.max(10, Math.round(w / 10) * 10); }
function evSk(s, sc, k) { const r = sc.pr && tcLive(s, sc, sc.pr[0]); return !r ? 0 : r.id === s.me ? lv(me(s), k) : r.sk && r.sk[k] ? r.sk[k][0] : 0; }
// 이사장이 돈을 줄 가능성: 사이 · 지금까지의 달성 · 성향 · 법인 돈의 여유 · 교장의 사업 실력
function evAsk(s, sc, w) { if (schOwMe(s, sc)) return 0; /* v436 */ if (sc.pu) return U.clamp(0.4 + schGoPc(s, sc) * 0.15 + evSk(s, sc, 'biz') / 500, 0.05, 0.92); /* v506: 교육청 — 사이 · 성향 · 법인 돈은 없다 */ const m = sc.mo, q = m[1] / Math.max(1, m[2]); return m[1] < w ? 0 : U.clamp(0.35 + (schRl(s, sc) - 50) / 50 * 0.25 + schGoPc(s, sc) * 0.15 + (GO_TD[schOwTd(s, sc)] || [0, 0, 0])[2] + (q >= 2 ? 0.12 : q < 0.5 ? -0.2 : 0) + evSk(s, sc, 'biz') / 500, 0.05, 0.92); }
// 큰 사고로 해임될 확률: 크기 M × 대응 C × 사이 × 지금까지의 달성 × 이사장의 성향 (볼록하게)
function evFire(s, sc, e, C) { const F = EVP.f, a = schGoPc(s, sc), u = U.clamp((EVP.M[e] || 0) * C * (1 + (50 - schRl(s, sc)) / 100 * 0.6) * (1 - a * 0.2) * (GO_TD[schOwTd(s, sc)] || [0, 1])[1], 0, 1.2); return !schOwR(s, sc) && !sc.pu ? 0 : U.clamp(F[0] + F[1] * Math.pow(Math.min(1, u), F[2]), 0, F[3]); }
// 학년 도중에 학교를 떠나는 선생님 (큰 사고): 자격을 잃어 다른 학교도 뽑지 않는다. 자리는 곧바로 다른 사람이
function evLeave(s, sc, id) {
  const r = tcLive(s, sc, id); if (!r || id === s.me || !r.sck) return ''; const y = schYr(s), k = r.sck, n = srNm(r), go = tcHr(s) && tcHr(s).X[id]; /* v505: 2월에 다른 학교로 가기로 한 사람 */ tcOut(sc, r); schTEnd(s, r, y, true); delete r.lc; r.pf = 9999; /* 다시는 (tcexam.js tcCand) */
  tcHrOff(s, sc, id); tcDhOff(s, sc, id); tcHqOff(s, id); if (!go || go === sc.id) npcSeeded(`${s.w.id}:evl:${sc.id}:${s.t}`, () => tcSeatFill(s, sc, k)); /* 그 자리는 2월에 이미 정했다 */ SCH_LM.delete(s.w); ttMoved(s); return n;
}
function evT(s, sc, d) { const r = tcLive(s, sc, d.id); return r ? `${srNm(r)} 선생님` : '그 선생님'; }
// 활동하는 졸업생이나 제휴 회사의 사람 (업계 특강과 같은 사람들 — schrs.js)
let EV_GM = null; function evGuest(s, sc, al) { if (!EV_GM || EV_GM.w !== s.w || EV_GM.t !== s.t) EV_GM = { w: s.w, t: s.t, m: schGlMap(s) }; let L = (EV_GM.m.A[sc.id] || []).slice(); if (!L.length && !al) L = (sc.pa || []).flatMap(k => { const c = s.w.C && s.w.C[k]; return c ? [c.ceo, c.trl] : []; }).filter(i => i && i !== s.me && wcoAlive(s, i)).map(i => [i, 50]); L = L.filter(e => e[0] !== s.me); return L.length ? U.wpick(L, x => 5 + x[1])[0] : null; }

// ── 큰일 열 가지 ──
// n 이름 · w 나오는 무게 · big 큰 사고 (해임될 수 있다) · c(s, sc) 지금 형편에 맞으면 자료, 아니면 null · ok(s, sc, d) 창이 뜰 때 아직 맞는지 · x 글
//   o 고를 것 { t, k 0 제대로 · 1 가운데 · 2 덮거나 하지 않음, h 오른쪽 글, ok 고를 수 있는지, p 잘될 가능성 (없으면 늘 y), y · n 결과 (글을 돌려준다), C [잘됐을 때, 아닐 때] 해임 확률에 곱하는 대응 }
const SCEV = {
  grd: {
    n: '실기 채점 의혹', w: 0.4, big: 1,
    c: (s, sc) => { const L = tcTL(s, sc).filter(r => r.sck !== 'study'); if (L.length < 3) return null; const r = U.wpick(L, r => 110 - (r.te && r.te[4] != null ? r.te[4] : 50)); return { id: r.id, g: U.chance(0.45) ? 1 : 0 }; }, ok: (s, sc, d) => !!tcLive(s, sc, d.id),
    x: (s, sc, d) => `${josa(evT(s, sc, d), '이가')} 실기 시험에서 아는 학생에게 점수를 더 줬다는 글이 인터넷에 퍼졌다. 기사에 ${sc.n}의 이름이 나왔고, 학부모들이 해명을 요구하고 있다.`,
    o: [
      { t: '바깥에 조사를 맡기고 결과를 공개한다', k: 0, w: sc => evR10(1500 * evK(sc)), p: () => 0.55, hid: 1, C: [0.2, 0.35], y: (s, sc) => { evFm(sc, -0.5); schTsUp(s, sc, 4); return '조사 결과 사실이 아니었다. 결과를 모두 공개하자 논란이 가라앉았다.'; }, n: (s, sc, d) => { const n = evLeave(s, sc, d.id); evFm(sc, -2); evSt(s, sc, 2); schTsUp(s, sc, -2); return `조사 결과 사실이었다. ${n} 선생님은 학교를 떠났다. 숨기지 않고 공개한 덕분에 논란은 오래가지 않았다.`; } },
      { t: '학교 안에서 조용히 조사한다', k: 1, p: (s, sc) => U.clamp(0.4 + evSk(s, sc, 'biz') / 300, 0.3, 0.75), C: [0.5, 1.35], y: (s, sc) => { evFm(sc, -0.5); schTsUp(s, sc, -1); return '큰 말 없이 넘어갔다.'; }, n: (s, sc, d) => { const n = d.g ? evLeave(s, sc, d.id) : ''; evFm(sc, -4); evSt(s, sc, -8); schRlUp(s, sc, -5); return `학교가 조용히 덮으려 했다는 기사가 나왔다.${n ? ` 의혹도 사실로 드러나 ${n} 선생님은 학교를 떠났다.` : ''}`; } },
      { t: '사실이 아니라고 밝힌다', k: 2, p: () => 0.55, hid: 1, C: [0.3, 1.65], y: (s, sc) => { evFm(sc, -1); schTsUp(s, sc, 5); return '얼마 뒤 사실이 아닌 것으로 밝혀졌다. 선생님들은 교장이 지켜 줬다고 여긴다.'; }, n: (s, sc, d) => { const n = evLeave(s, sc, d.id); evFm(sc, -5); evSt(s, sc, -10); schRlUp(s, sc, -6); return `점수를 고친 증거가 나왔다. ${n} 선생님은 학교를 떠났고, 거짓 해명을 했다는 비난이 쏟아졌다.`; } },
    ],
  },
  abu: {
    n: '지나친 지도 논란', w: 0.4, big: 1,
    c: (s, sc) => { const L = tcTL(s, sc); return L.length < 3 ? null : { id: U.wpick(L, r => ['blunt', 'perfect', 'ambition'].includes(r.tr) ? 3 : 1).id }; }, ok: (s, sc, d) => !!tcLive(s, sc, d.id),
    x: (s, sc, d) => `${josa(evT(s, sc, d), '이가')} 수업에서 학생들에게 심한 말을 한 녹음이 인터넷에 퍼졌다. 학부모들이 ${sc.n}에 사과를 요구하고 있다.`,
    o: [
      { t: '사과하고 그 선생님을 학교에서 내보낸다', k: 0, C: [0.35], y: (s, sc, d) => { const n = evLeave(s, sc, d.id); evFm(sc, -1.5); evSt(s, sc, 3); schTsUp(s, sc, -3); return `학교 이름으로 사과하고 ${n} 선생님을 내보냈다.`; } },
      { t: '학생들에게 사과하게 하고 경고한다', k: 1, C: [0.8], y: (s, sc, d) => { evFm(sc, -2.5); evSt(s, sc, -3); return `${josa(evT(s, sc, d), '이가')} 학생들에게 사과했다. 가볍게 끝냈다는 말도 나왔다.`; } },
      { t: '엄하게 가르친 것이라고 감싼다', k: 2, p: () => 0.35, C: [0.6, 1.65], y: (s, sc) => { evFm(sc, -1.5); evSt(s, sc, -5); schTsUp(s, sc, 3); return '시간이 지나면서 잠잠해졌다. 학생들은 서운해했다.'; }, n: (s, sc) => { evFm(sc, -5); evSt(s, sc, -12); schRlUp(s, sc, -6); return '감싸는 말이 알려지면서 비난이 학교 전체로 번졌다.'; } },
    ],
  },
  fac: {
    n: '위험한 교실', w: 2,
    c: (s, sc) => { let i = -1, m = 44; (sc.rm || []).forEach((e, j) => { if ((e[2] || 0) > m) { m = e[2]; i = j; } }); return i < 0 ? null : { i, k: sc.rm[i][0], w: evR10(schRmVal(sc.rm[i]) * WR.em) }; }, ok: (s, sc, d) => !!sc.rm[d.i] && sc.rm[d.i][0] === d.k && (sc.rm[d.i][2] || 0) > 30,
    x: (s, sc, d) => `안전 점검에서 낡은 ${josa(SCH_RM[d.k].n, '이가')} 위험하다는 지적을 받았다. 고치는 데 ${josa(spWon(d.w), '이가')} 든다.`,
    o: [
      { t: '학교 돈으로 바로 고친다', k: 0, w: (sc, d) => d.w, y: (s, sc, d) => { sc.rm[d.i].length = 2; schRmNew(s); evSt(s, sc, 2); return `${josa(SCH_RM[d.k].n, '을를')} 새로 고쳤다.`; } },
      { t: (s, sc) => sc.pu ? '교육청에 고칠 돈을 요청한다' : '이사장에게 고칠 돈을 부탁한다', k: 1, p: (s, sc, d) => evAsk(s, sc, d.w), y: (s, sc, d) => { evPut(sc, d.w); evPay(sc, d.w); sc.rm[d.i].length = 2; schRmNew(s); schRlUp(s, sc, -1); return `${josa(tcOwN(s, sc), '이가')} 돈을 보내 ${josa(SCH_RM[d.k].n, '을를')} 새로 고쳤다.`; }, n: (s, sc, d) => { sc.rm[d.i][2] = Math.min(99, (sc.rm[d.i][2] || 0) + 10); schRmNew(s); evSt(s, sc, -3); schRlUp(s, sc, -2); return `${josa(tcOwN(s, sc), '이가')} 거절했다. ${josa(SCH_RM[d.k].n, '은는')} 임시로 손봐서 쓴다.`; } },
      { t: '임시로 손보고 계속 쓴다', k: 2, y: (s, sc, d) => { sc.rm[d.i][2] = Math.min(99, (sc.rm[d.i][2] || 0) + 10); schRmNew(s); evSt(s, sc, -4); schTsUp(s, sc, -2); return `${josa(SCH_RM[d.k].n, '은는')} 임시로 손봐서 쓴다. 학생들이 불안해한다.`; } },
    ],
  },
  fin: {
    n: '빠듯한 학교 살림', w: 3,
    c: (s, sc) => { const b = (sc.bk || []).slice(-1)[0]; if (!(sc.br || schMoW(sc) === 0 || b && schBkNet(b) - b[3] < 0 && sc.mo[0] < sc.mo[2] * 0.6)) return null; return { id: evGuest(s, sc, 1), w: [0.02, 0.03, 0.05].map(p => evR10(sc.mo[2] * p)) }; }, ok: () => true,
    x: (s, sc) => `학교 돈이 ${spWon(sc.mo[0])}까지 줄었다. 새 학년 살림이 빠듯해 대책을 세워야 한다.`,
    o: [
      { t: '운영비를 아껴 쓴다', k: 0, h: (s, sc, d) => `${spWon(d.w[0])} 아낌`, y: (s, sc, d) => { evPay(sc, -d.w[0]); evSt(s, sc, -3); schTsUp(s, sc, -3); return `아낄 수 있는 것을 모두 아껴 ${josa(spWon(d.w[0]), '을를')} 줄였다.`; } },
      { t: (s, sc, d) => `졸업생 ${srNm(s.w.P[d.id])}에게 기부를 부탁한다`, k: 1, ok: (s, sc, d) => { const r = d.id && s.w.P[d.id]; return !!r && r.st !== 2; }, p: (s, sc) => U.clamp(0.25 + evSk(s, sc, 'biz') / 300 + sc.fm / 500, 0.2, 0.8), y: (s, sc, d) => { evGift(sc, d.w[1]); return `${josa(schGlN(s, d.id), '이가')} 모교에 ${josa(spWon(d.w[1]), '을를')} 기부했다.`; }, n: (s, sc, d) => `${josa(schGlN(s, d.id), '은는')} 이번에는 어렵다고 했다.` },
      { t: (s, sc) => sc.pu ? '교육청에 예산을 더 요청한다' : '이사장에게 도움을 부탁한다', k: 1, p: (s, sc, d) => evAsk(s, sc, d.w[2]), y: (s, sc, d) => { const w = evPut(sc, d.w[2]); schRlUp(s, sc, -1); return `${josa(tcOwN(s, sc), '이가')} ${sc.pu ? '' : '법인 돈 '}${josa(spWon(w), '을를')} 학교에 보냈다.`; }, n: (s, sc) => { schRlUp(s, sc, -3); return `${josa(tcOwN(s, sc), '은는')} 학교 살림부터 줄이라고 했다.`; } },
    ],
  },
  dir: {
    n: '이사장의 요구', w: 2,
    c: (s, sc) => { const g = sc.go; return g && schOwR(s, sc) && schGoPc(s, sc) < -0.25 ? { d: g.d } : null; }, ok: (s, sc, d) => !!schOwR(s, sc) && !!sc.go && sc.go.d === d.d,
    x: (s, sc, d) => `${josa(tcOwN(s, sc), '이가')} 맡긴 일이 더디다며 '${GO_N[d.d]}'에 맞게 학교를 바꾸라고 했다.\n\n${d.d === 'fm' ? `명성: 맡을 때 ${sc.go.f} → 지금 ${sc.fm}` : d.d === 'fi' ? `학교 돈과 법인 돈: 맡을 때 ${spWon(sc.go.m)} → 지금 ${spWon(Math.round(sc.mo[0] + sc.mo[1]))}` : `업계로 간 졸업생: 지금까지 ${schGoV(s, sc, sc.go).v[2]}명 · 목표 ${sc.go.t[2]}명`}`,
    o: [
      { t: '이사장의 말대로 바꾼다', k: 1, y: (s, sc) => { schRlUp(s, sc, 6); schTsUp(s, sc, -4); return `${josa(tcOwN(s, sc), '은는')} 만족했지만 선생님들은 지쳐 했다.`; } },
      { t: '지금까지 한 일을 보여 주며 설득한다', k: 0, p: (s, sc) => U.clamp(0.35 + evSk(s, sc, 'biz') / 250 + (schRl(s, sc) - 50) / 200, 0.1, 0.9), y: (s, sc) => { schRlUp(s, sc, 3); schTsUp(s, sc, 2); return `${josa(tcOwN(s, sc), '이가')} 조금 더 지켜보기로 했다.`; }, n: (s, sc) => { schRlUp(s, sc, -4); return `${josa(tcOwN(s, sc), '은는')} 변명으로 들었다.`; } },
      { t: '학교 일은 교장에게 맡겨 달라고 한다', k: 2, y: (s, sc) => { schRlUp(s, sc, -7); schTsUp(s, sc, 5); evSt(s, sc, 1); return `선생님들은 반겼지만 ${tcOwN(s, sc)}과는 서먹해졌다.`; } },
    ],
  },
  pos: {
    n: '학과장 자리를 둔 의견', w: 2,
    c: (s, sc) => { if (!schOwR(s, sc)) return null; const O = []; for (const k in sc.dh || {}) { if (!schDpOn(sc, k)) continue; const h = tcLive(s, sc, sc.dh[k][0]); if (!h || h.id === s.me) continue; const on = new Set(Object.values(sc.dh).map(e => e[0])), V = r => tcScore(s, r) + schOwPt(s, sc, r, 0, 0), L = tcDpT(s, sc, k).filter(r => !on.has(r.id) && r.id !== sc.vp && tcYrs(s, r) >= TC.y[0]).sort((a, b) => V(b) - V(a) || (a.id < b.id ? -1 : 1)); if (L.length && V(L[0]) > V(h) - 6) O.push({ k, h: h.id, id: L[0].id }); } return O.length ? U.pick(O) : null; },
    ok: (s, sc, d) => !!schOwR(s, sc) && !!sc.dh && !!sc.dh[d.k] && sc.dh[d.k][0] === d.h && !!tcLive(s, sc, d.h) && !!tcLive(s, sc, d.id) && !Object.values(sc.dh).some(e => e[0] === d.id),
    x: (s, sc, d) => `${josa(tcOwN(s, sc), '이가')} ${SCH_D[d.k].d.n} 학과장을 ${srNm(tcLive(s, sc, d.h))} 선생님에서 ${srNm(tcLive(s, sc, d.id))} 선생님으로 바꾸자고 했다.`,
    o: [
      { t: '이사장의 뜻대로 바꾼다', k: 1, y: (s, sc, d) => { const a = tcLive(s, sc, d.h), b = tcLive(s, sc, d.id); sc.dh[d.k] = [d.id, schYr(s)]; if (sc.tw) delete sc.tw[d.k]; schRlUp(s, sc, 5); schTsUp(s, sc, -3); npSch(s, sc, [[a, 0, a.sck], [b, 0, b.sck]], [b, 0, b.sck], null, 0); SCH_LM.delete(s.w); ttMoved(s); return `${SCH_D[d.k].d.n} 학과장은 ${srNm(b)} 선생님이 맡는다. 학년 도중에 바뀌어 선생님들이 술렁였다.`; } },
      { t: '학과 선생님들의 의견을 모아 전한다', k: 0, p: (s, sc) => U.clamp(0.35 + evSk(s, sc, 'edu') / 250 + (schRl(s, sc) - 50) / 200, 0.1, 0.9), y: (s, sc, d) => { schTsUp(s, sc, 3); return `${josa(tcOwN(s, sc), '이가')} 의견을 받아들여 ${srNm(tcLive(s, sc, d.h))} 선생님이 그대로 맡는다.`; }, n: (s, sc, d) => { schRlUp(s, sc, -3); schTsUp(s, sc, 1); return `${josa(tcOwN(s, sc), '은는')} 못마땅해했다. 학과장은 ${srNm(tcLive(s, sc, d.h))} 선생님이 그대로 맡는다.`; } },
      { t: '학년 도중에는 바꿀 수 없다고 한다', k: 2, y: (s, sc, d) => { schRlUp(s, sc, -4); schTsUp(s, sc, 3); return `${srNm(tcLive(s, sc, d.h))} 선생님이 그대로 맡는다. ${josa(tcOwN(s, sc), '은는')} 서운해했다.`; } },
    ],
  },
  vis: {
    n: '수업 참관', w: 3,
    c: s => [3, 4, 9, 10].includes(calM(s)) ? {} : null, ok: () => true, x: (s, sc) => `새 학기 수업이 자리를 잡아, ${sc.n}의 수업을 직접 돌아보는 주간을 연다.`,
    o: [
      { t: '실기 수업을 집중해서 본다', k: 0, h: (s, sc) => `교육 ${Math.floor(evSk(s, sc, 'edu'))}`, y: (s, sc) => { const v = evR1(2 + evSk(s, sc, 'edu') * 0.04); sc.lw = [schTm(s), v]; SCH_LM.delete(s.w); return `실기 수업마다 고칠 점을 함께 찾았다. 이번 학기 전공 수업이 ${v}% 더 는다.`; } },
      { t: '교실과 학생들을 두루 살핀다', k: 0, y: (s, sc) => { evSt(s, sc, 4); schTsUp(s, sc, 3); return '학생들과 선생님들이 겪는 불편을 듣고 고쳤다.'; } },
      { t: '교감에게 맡긴다', k: 2, ok: (s, sc) => !!tcLive(s, sc, sc.vp), y: (s, sc) => { evSt(s, sc, 1); schTsUp(s, sc, 1); return `${srNm(tcLive(s, sc, sc.vp))} 교감이 수업을 돌아봤다.`; } },
    ],
  },
  exp: {
    n: '입학 설명회', w: 5,
    c: s => [8, 9].includes(calM(s)) ? {} : null, ok: s => calM(s) >= 8 && calM(s) <= 10, x: (s, sc) => `중학생과 학부모들이 ${sc.n} 입학 설명회에 모였다. 교장이 직접 학교를 소개한다.`,
    o: [
      { t: '졸업생들이 해낸 일을 앞세운다', k: 0, h: (s, sc) => `명성 ${Math.round(sc.fm)} · 사업 ${Math.floor(evSk(s, sc, 'biz'))}`, y: (s, sc) => evExp(s, sc, sc.fm * 0.025 + evSk(s, sc, 'biz') * 0.02) },
      { t: '수업과 학교생활을 앞세운다', k: 0, h: (s, sc) => `학생 만족도 ${schStu(s, sc)} · 교육 ${Math.floor(evSk(s, sc, 'edu'))}`, y: (s, sc) => evExp(s, sc, schStu(s, sc) * 0.025 + evSk(s, sc, 'edu') * 0.02) },
      { t: '학과장들에게 맡긴다', k: 2, ok: (s, sc) => Object.keys(sc.dh || {}).length > 0, y: (s, sc) => evExp(s, sc, 1) },
    ],
  },
  gst: {
    n: '학교를 찾아온 손님', w: 2,
    c: (s, sc) => { const id = evGuest(s, sc); return id ? { id } : null; }, ok: (s, sc, d) => !!s.w.P[d.id] && s.w.P[d.id].st !== 2, x: (s, sc, d) => `${josa(schGlN(s, d.id), '이가')} ${sc.n} 학생들을 만나고 싶다고 했다.`,
    o: [
      { t: '전교생 앞에서 이야기를 듣는다', k: 0, w: sc => evR10(1200 * evK(sc)), y: (s, sc, d) => { tcYp(sc, 4); evSt(s, sc, 4); return `${josa(srNm(s.w.P[d.id]), '이가')} 전교생 앞에서 업계 이야기를 들려줬다. 기사에도 학교 이름이 실렸다.`; } },
      { t: '그 분야 학생들만 따로 만나게 한다', k: 1, w: sc => evR10(300 * evK(sc)), y: (s, sc, d) => { const n = evLes(s, sc, d.id); return `${josa(srNm(s.w.P[d.id]), '이가')} 학생 ${n}명의 연습을 하나하나 봐 줬다.`; } },
      { t: '다음에 와 달라고 한다', k: 2, y: (s, sc, d) => `${josa(srNm(s.w.P[d.id]), '과와')}의 만남은 다음으로 미뤘다.` },
    ],
  },
  brd: {
    n: '이사회 보고', w: 2,
    c: (s, sc) => schOwR(s, sc) && sc.go && schGoV(s, sc, sc.go).n ? { w: evR10(sc.mo[2] * 0.06) } : null, ok: (s, sc) => !!schOwR(s, sc), x: (s, sc) => `이사회에서 ${tcOwN(s, sc)}에게 학교 운영을 직접 보고한다.`,
    o: [
      { t: '학교에 돈을 더 넣어 달라고 한다', k: 0, p: (s, sc, d) => evAsk(s, sc, d.w), h: (s, sc, d) => spWon(d.w), y: (s, sc, d) => `${josa(tcOwN(s, sc), '이가')} 법인 돈 ${josa(spWon(evPut(sc, d.w)), '을를')} 학교에 보내기로 했다.`, n: (s, sc) => { schRlUp(s, sc, -2); return `${josa(tcOwN(s, sc), '은는')} 지금은 어렵다고 했다.`; } },
      { t: '내년 시설 예산은 깎지 말아 달라고 한다', k: 0, ok: (s, sc) => !sc.br, p: (s, sc) => Math.min(0.95, evAsk(s, sc, 0) + 0.2), y: (s, sc) => { sc.fg = calY(s) + (calM(s) >= 2 ? 1 : 0); return `${josa(tcOwN(s, sc), '이가')} 약속했다.`; }, n: (s, sc) => { schRlUp(s, sc, -1); return `${josa(tcOwN(s, sc), '은는')} 2월에 다시 보자고 했다.`; } },
      { t: '학교가 해낸 일만 보고한다', k: 1, y: (s, sc) => { const v = schGoPc(s, sc) >= 0 ? 4 : 1; schRlUp(s, sc, v); return v > 1 ? `${josa(tcOwN(s, sc), '이가')} 믿음직해했다.` : `${josa(tcOwN(s, sc), '은는')} 말없이 들었다.`; } },
    ],
  },
};
function evExp(s, sc, v) { sc.ab = [calY(s), evR1(v)]; return v >= 3 ? '설명을 들은 학생들이 줄을 서서 물어봤다. 올가을 지원자가 많이 늘 것 같다.' : v >= 1.5 ? '설명회장이 가득 찼다. 올가을 지원자가 늘 것 같다.' : '설명회가 차분하게 끝났다.'; }
// 손님이 봐 준 학생들: 손님이 가장 잘하는 특기를 배우는 재학생 가운데 (실제 수업처럼 석 달 동안 더 는다 — stuev.js tcWin)
function evLes(s, sc, id) { const y = schYr(s), K = Object.entries(s.w.P[id].sk || {}).sort((a, b) => b[1][0] - a[1][0]).map(e => e[0]), A = []; for (const r of tpOn(s) ? s.tp.L : []) { const h = r.hs; if (h && h[0] === sc.id && y - h[2] + 1 >= 1 && y - h[2] + 1 <= 3 && r.st !== 2 && r.sk && !r.m) A.push(r); } let L = []; for (const k of K) { L = A.filter(r => r.sk[k]); if (L.length >= 5) break; } if (!L.length) L = A; L = U.shuffle(L).slice(0, 12); for (const r of L) tcWin(r, 110, tcCal(s) + 1, 3); return L.length; }

// ── 고르고 정하기 ──
function evTx(o, k, s, sc, d) { return typeof o[k] === 'function' ? o[k](s, sc, d) : o[k]; }
function evOk(s, sc, o, d) { if (o.ok && !o.ok(s, sc, d)) return false; const w = o.w ? o.w(sc, d) : 0; return !w || sc.mo[0] >= w; }
function evOp(s, sc, o, d) { return o.p ? o.p(s, sc, d) : 1; }
// 그 선택이 해임으로 이어질 가능성 (고르기 전 — 결과를 모르는 채로)
function evFp(s, sc, e, o, d) { if (!SCEV[e].big) return 0; const p = evOp(s, sc, o, d); return p * evFire(s, sc, e, o.C[0]) + (1 - p) * evFire(s, sc, e, o.C[1] != null ? o.C[1] : o.C[0]); }
// 한 가지를 고른다 → { t 결과 글, f 해임되었나 }
function evDo(s, sc, e, o, d) {
  const X = SCEV[e], w = o.w ? o.w(sc, d) : 0, p = evOp(s, sc, o, d), yes = e === 'grd' && o.hid ? !d.g : !o.p || U.chance(p); const pf = X.big ? evFire(s, sc, e, yes || o.C[1] == null ? o.C[0] : o.C[1]) : 0 /* 돈을 내기 앞의 형편으로 — 선택지에 보인 것과 같게 (켄고 검수) */, C = X.big ? yes || o.C[1] == null ? o.C[0] : o.C[1] : 0, tn = evTx(o, 't', s, sc, d); if (w) evPay(sc, w);
  const t = (yes || !o.n ? o.y : o.n)(s, sc, d), g = schGo(s, sc); if (g) { g.L.push([calY(s) * 12 + calM(s), X.n, tn, X.big ? 1 : 0]); if (X.big) g.x = Math.min(0.4, Math.round(((g.x || 0) + (C > 1 ? 0.15 : C > 0.5 ? 0.08 : 0.03)) * 100) / 100); }
  return { t, f: X.big && U.chance(pf) };
}
// 임기 중 해임: 남은 월급은 없다. 이사장이 다음 교장을 고른다 (그 학교 교감인 플레이어면 묻는다)
function evOutPr(s, sc) { const r = s.w.P[sc.pr[0]], y = schYr(s); if (r) { schTEnd(s, r, y, true, 5); r.pf = y; } for (const k of ['pr', 'go', 'dlg', 'tw', 'en', 'tn', 'nx', 'bn']) delete sc[k]; SCH_LM.delete(s.w); evNextPr(s, sc); return r; }
function evNextPr(s, sc) {
  const L = npcSeeded(`${s.w.id}:evp:${sc.id}:${s.t}`, () => tcPrL(s, sc, schYr(s), tcPrF(s, schYr(s)))); if (L.length && L[0][0].id === s.me && (sc.vp === s.me || sc.pu /* v510 */)) { tcaW(s).pr = sc.id; queueEv(s, sc.vp === s.me ? 'tc_pr_ask' : 'tc_pr_offer', 0, { sc: sc.id }, true); return null; } return tcPrFill(s, sc);
}
function evPick(s, sc, no) { const K = Object.keys(SCEV).filter(k => k !== no); while (K.length) { const k = U.wpick(K, x => SCEV[x].w); K.splice(K.indexOf(k), 1); const d = SCEV[k].c(s, sc); if (d) return Object.assign(d, { e: k }); } return null; }
// 달마다: 플레이어 교장은 여섯 달이 지난 뒤 달마다, 세계 학교는 4월 · 10월에
function schEvTick(s) {
  if (!s.w.tcv || !s.w.my) return; const m = calM(s), me1 = tcPrMe(s) && !s.army && !s.hiatus ? tcMySc(s) : null; for (const sc of Object.values(s.w.S)) schGo(s, sc);
  npcSeeded(`${s.w.id}:sev:${s.t}`, () => {
    if (me1 && me1.mo && schGrN(me1, schYr(s))) { const sc = me1; if (sc.evt == null || sc.evt > s.t /* v440: 자녀로 이어 가면 달 번호가 작아진다 */) sc.evt = s.t - U.int(0, 3); if (s.t - sc.evt >= EVP.gap && U.chance(EVP.p) && !hasQ(s, 'sc_ev')) { const d = evPick(s, sc, sc.evl); if (d) { sc.evt = s.t; sc.evl = d.e; queueEv(s, 'sc_ev', 0, Object.assign(d, { sc: sc.id, at: s.t }), true); } } }
    if (!EVP.wm.includes(m)) return;
    for (const sc of Object.values(s.w.S)) {
      if (!sc.pr || !sc.mo || !schGrN(sc, schYr(s)) || schPrMine(s, sc) || !tcLive(s, sc, sc.pr[0]) || !U.chance(EVP.wp)) continue; const d = evPick(s, sc, sc.evl), W = EV_TD[schTdP(s, sc)] || [1, 1, 1]; if (!d) continue; sc.evl = d.e; sc.evt = s.t;
      const X = SCEV[d.e], O = X.o.filter(o => evOk(s, sc, o, d)); if (!O.length) continue; const o = U.wpick(O, o => W[o.k] * (0.3 + evOp(s, sc, o, d))), tx = X.x(s, sc, d), pr = tcPrN(s, sc), z = evDo(s, sc, d.e, o, d); if (X.big) schOpNews(s, sc, `${tx} ${z.t}`); if (z.f) { evOutPr(s, sc); schOpNews(s, sc, `${josa(pr, '이가')} 논란의 책임을 지고 물러났다.${sc.pr ? ` 새 교장은 ${srNm(s.w.P[sc.pr[0]])}.` : ''}`); }
      if (X.big && schOwMe(s, sc) && sc.pr && !soAway(s)) queueEv(s, 'so_big', 0, { sc: sc.id, p: sc.pr[0], tx: `${tx} ${z.t}` }, true); // v436 (schow.js)
    }
  });
}
function evX(s, d) { if (!d || !SCEV[d.e] || !tcPrMe(s) || s.army || s.t > d.at + 2) return null; const sc = tcMySc(s); return sc.id === d.sc && sc.mo && SCEV[d.e].ok(s, sc, d) ? sc : null; }
E({
  id: 'sc_ev', cat: '학교', tag: 'career', keepPop: true, title: (s, d) => SCEV[d.e].n, cond: (s, d) => !!evX(s, d), text: (s, d) => { const sc = evX(s, d); return sc ? SCEV[d.e].x(s, sc, d) : ''; },
  ch: (s, d) => {
    const sc = evX(s, d), X = SCEV[d.e]; if (!sc) return [{ t: '확인', f: () => '' }];
    return X.o.filter(o => !o.ok || o.ok(s, sc, d)).map(o => {
      const w = o.w ? o.w(sc, d) : 0, no = w && sc.mo[0] < w, h = [w ? `학교 돈 ${spWon(w)}` : '', o.h ? o.h(s, sc, d) : '', o.p && !o.hid ? `잘 풀릴 가능성 ${fmtPct(evOp(s, sc, o, d))}` : '', X.big ? `해임될 가능성 ${fmtPct(evFp(s, sc, d.e, o, d))}` : ''].filter(Boolean).join(' · ');
      return { t: evTx(o, 't', s, sc, d), h: no ? '학교 돈이 모자란다' : h, ok: () => !no, f: s => {
        const sc = evX(s, d); if (!sc) return ''; const z = evDo(s, sc, d.e, o, d), n = sc.n, own = tcOwN(s, sc); teach(s, me(s), 0.5); if (!z.f) return z.t + fx(s, { stress: X.big ? 6 : 2 });
        const r = tcMeR(s); tcMeEnd(s, '해임'); r.pf = schYr(s); s.rep = U.clamp(s.rep - 4, 0, 100); queueEv(s, 'sc_fire', 0, { n, own, e: d.e, to: sc.pr ? srNm(s.w.P[sc.pr[0]]) : '' }, true); return z.t;
      } };
    });
  },
});
E({ id: 'sc_fire', cat: '학교', tag: 'career', keepPop: true, title: '교장 해임', cond: () => true, text: (s, d) => `'${SCEV[d.e].n}'으로 학교 이름이 크게 오르내리자, ${josa(d.own, '이가')} 책임을 물어 해임했다. 남은 임기의 월급은 받지 못한다.${d.to ? `\n\n${d.n}의 새 교장은 ${josa(d.to, '이가')} 맡는다.` : ''}`, ch: () => [{ t: '학교를 떠난다', f: (s, d) => '교장에서 물러났다.' }] });

// ── 학교 탭의 '목표' ──
function spGo(s, sc) {
  const g = schGo(s, sc); if (!g) return '<div class="empty">아직 목표가 없다.</div>'; const o = schGoV(s, sc, g), v = schRl(s, sc), L = g.L.slice().reverse();
  return spK([['운영 방향', GO_N[g.d]], ['달성도', goPct(o.x), o.x == null ? '첫 2월부터' : SCH_GOW(o.x)], ['임기', tcPrTm(s).replace('임기 ', ''), `${g.y + TC.tm}년 2월까지`]].concat(sc.pu ? [] : [['이사장과의 사이', Math.round(v), schRlN(v)]], g.x ? [['큰 사고', `−${Math.round(g.x * 100)}%`]] : []))
    + `<div class="sp-g r"><div><div class="sec-h">목표</div>${schGoTab(g, o, !!sc.pu)}<div class="sec-h">해마다</div>${schGoHis(g)}</div><div><div class="sec-h">임기 중의 큰일</div>${L.length ? `<table class="hsa-t tt-te"><tr><th>때</th><th>일</th><th>한 일</th></tr>${L.map(e => `<tr><td>${Math.floor(e[0] / 12)}년 ${e[0] % 12 + 1}월</td><td>${e[3] ? `<span class="cbp-tg w">큰 사고</span> ` : ''}<b>${U.esc(e[1])}</b></td><td>${U.esc(e[2])}</td></tr>`).join('')}</table>` : '<div class="empty">아직 없다.</div>'}</div></div>`;
}
