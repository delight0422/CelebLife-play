'use strict';
// ───── v398: 버츄얼 기수 단체곡 (기획-v398.md) — 업계 버츄얼 기획사 · 내 회사 · 플레이어의 기수가 같은 계획표를 쓴다 ─────
// 사용자 (2026-12-22): 가수의 반기 회의 (cbplan.js)를 "레이블의 음악가와 버츄얼 기수도 같은 틀"로 (승인한 계획의 v396). 기수마다 단체곡은 디지털 싱글 (한 곡 · 석 달)만, 반기에 한 번 · 한 해 두 번까지. 없는 반기에는 연습 · 유튜브 · 개인활동
// 예전 (v397까지): 업계 기수와 내 회사 기수에는 단체곡이 없었고, 플레이어만 한두 해에 한 번 저절로 나왔다 (project.js viUnitMonth — 회사 전체 단체곡도. 세계가 없는 저장에서만 남는다)
// 기록 (기수마다): 업계 s.w.C[회사].vg[기수] · 내 회사 g.vu · 플레이어 s.tracks.vidol.vu
//   { cp 계획표 (cbplan.js와 같은 칸), alb 만드는 곡 { at, rel, c 컨셉, ti 제목, q 완성도, cid 작곡가, by 이름, pr 곡값 }, cRun 이어 낸 컨셉, disc [{ y, m, t 제목, c, sc 성적, by, pk 최고 순위, id 차트 곡 }] 여섯 곡까지, om 올해 쉬는 활동을 한 달 수 { pr, yt, so } }
// 곡은 실제 세계 작곡가에게서 받는다 (walbum.js waCmp · waSong). 쓸 곡이 없으면 한 달 미룬다
const VU = {
  lim: [1, 2],                              // 반기 · 한 해 (1~12월)
  rec: [0.1, 0.2, 0.45], lack: 0.5, big: [4, 1.1], top: 0.65, // 추천할 가능성: 데뷔 1년 안 · 최근 1년 안에 냈거나 곧 나올 곡이 있음 · 그보다 오래됨 / 빚이면 · 네 명부터 · 끝 (예전 플레이어 단체곡 — 한두 해에 한 곡 — 이 출발점. 첫 어림)
  n: 2, demo: 3, sd: [0, 10, 8, 6],         // 함께 부를 사람 수 · 들어 보는 곡 · 회사 크기마다 듣는 귀의 어긋남
  sc: [0.5, 0.35, 3.2, 4, 6],               // 성적: 평균 보컬 · 완성도 · log10 (합산 구독자) · 바닥 · 운 (예전 단체곡과 같은 눈금)
  gain: [0.35, 0.002, 0.006, 0.05, 2000],   // 느는 구독자: 팬이 느는 식의 몫 · 동기의 구독자에서 넘어오는 몫 · 한 사람 끝 [비율, 더하기]
  rep: [[80, 1.5], [65, 0.5]], keep: 6,     // 내 회사 평판 (성적) · 남기는 곡 수
};

// ── ① 기수를 가수와 같은 모양으로 (cbplan.js X) ──
//   X { kd 'v', me 플레이어의 기수, key, id 본부 열쇠 (v기수 · 그룹 번호), n, H 기록, o, k, f, t, M, fans 합산 구독자, mon, now, end, lim, zs, P 사람들, g0, own }
function vuSubs(s, X) { return X.L.reduce((a, z) => a + z.b, 0); }
function vuPerson(s, r) { const x = s.people[r.id]; if (x && x.alive !== false && x.sk) return x; const P = mktBP(s, r); return { id: r.id, name: r.n, by: r.by, g: r.g, sk: P.sk, tal: P.tal }; }
function vuMk(s, o) {
  const M = ldCal(s), H = o.H, A = H.alb, X = Object.assign({ kd: 'v', M, lim: VU.lim, zs: ['ds'], own: [], now: A ? { r: M + A.rel - s.t, z: 'ds', c: A.c } : null, rs: null, end: null }, o);
  X.fans = vuSubs(s, X); X.o = X.o || H; X.few = X.L.length < VU.n; let P = null; Object.defineProperty(X, 'P', { get: () => P || (P = X.L.map(z => z.x || vuPerson(s, z.r))) });
  X.g0 = { id: X.key, sig: null, cRun: H.cRun, cp: H.cp, fit: c => albFit(s, X.P, c) }; return X;
}
function vuRec(s, k, gen) { const c = s.w.C[k]; c.vg = c.vg || {}; return c.vg[gen] = c.vg[gen] || {}; }
function vuW(s, k, gen) { const ag = wcoSlot(k).o, R = vrL(s, ag).filter(r => r.st !== 2 && r.vg === gen); if (!R.length) return null; return vuMk(s, { key: `vu:${k}:${gen}`, id: 'v' + gen, n: `${gen}기`, H: vuRec(s, k, gen), k, ag: ag.n, L: R.map(r => ({ r, b: mktBSubs(s, r.id) || 0 })), mon: Math.max(0, (calY(s) - Math.min(...R.map(r => r.vy))) * 12 + calM(s)) }); }
function vuMe(s) { // 플레이어의 기수
  const t = viOn(s) ? viT(s) : null, k = t && t.st === 'active' && t.corp && wcoOn(s) ? 'ag:' + t.corp : null; if (!k || !s.w.C[k] || wcoMine(s, k)) return null;
  return vuMk(s, { me: 1, key: 'me:vidol', id: 'v' + t.gen, n: `${t.gen}기`, H: t.vu = t.vu || {}, o: t, k, ag: t.corpN, L: [{ x: me(s), b: t.subs || 0, me: 1 }].concat(viMates(s, t).filter(x => !x.vi.gone).map(x => ({ x, b: x.vi.subs || 0 }))), mon: t.debutT != null ? s.t - t.debutT : t.months || 0 }); // 재계약하면 months가 처음부터라 데뷔한 달로 센다
}
function vuCo(s, t, g) { return vuMk(s, { key: `vu:co:${g.id}`, id: g.id, n: g.name, H: g.vu = g.vu || {}, k: '', f: 'vidol', t, g, ag: 'co', L: coP(s, g.members).map(x => ({ x, b: x.co.subs || 0 })), mon: g.debutT != null ? s.t - g.debutT : g.months, end: g.cEnd < 9000 ? ldCal(s) + g.cEnd - g.months : null }); }
function vuX(s, key) { if (key === 'me:vidol') return vuMe(s); const a = key.slice(3), i = a.lastIndexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); if (k === 'co') { const g = coOn(s) && coGroup(s, v); return g && g.kind === 'vt' && g.debuted ? vuCo(s, coT(s), g) : null; } return wcoOn(s) && s.w.C[k] ? vuW(s, k, +v) : null; }
function vuList(s, k) { const m = vuMe(s), G = [...new Set(vrL(s, wcoSlot(k).o).filter(r => r.st !== 2).map(r => r.vg))].sort((a, b) => a - b); return G.map(v => vuW(s, k, v)).concat(m && m.k === k ? m : []).filter(Boolean); }
function vuCoL(s, t) { return t.groups.filter(g => g.kind === 'vt' && g.debuted).map(g => vuCo(s, t, g)); }
function coVName2(x) { return (x.co && x.co.given) || (x.vi && x.vi.given) || x.name; }
function vuDv(s, X) { return X.f ? dvOfK(X.t, X.f, X.id) : ldDvN(X.k) >= 2 ? (s.w.C[X.k].dg || {})[X.id] || 0 : 0; }
function vuAll(s, X) { return X.f ? vuCoL(s, X.t) : vuList(s, X.k); }

// ── ② 계획: 맞추고 · 비어 있는 반기를 채운다 (추천 — 컨셉과 달은 마케팅 팀장) ──
function vuRecP(s, X) { const p = X.H.cp, last = X.H.disc && X.H.disc[X.H.disc.length - 1], ago = last ? X.M - (last.y * 12 + last.m - 1) : 99, c = X.f ? coM(X.t, X.f) : s.w.C[X.k].m; return X.L.length < VU.n ? 0 : Math.min(VU.top, (X.mon < 12 ? VU.rec[0] : ago < 12 || p.L.length ? VU.rec[1] : VU.rec[2]) * (c < 0 ? VU.lack : 1) * (X.L.length >= VU.big[0] ? VU.big[1] : 1)); }
function vuOffPick(s, X, q) { if (q >= 0 && !U.chance(CBP.rec[q])) return U.pick(['pr', 'yt', 'so']); const v = X.P.reduce((a, x) => a + lv(x, 'vocal'), 0) / X.P.length; return X.mon < 24 || v < 35 ? 'pr' : X.L.some(z => (calY(s) - (z.r ? z.r.by : z.x.by)) > 33) ? 'yt' : 'so'; }
function vuFill(s, X, H, O, q) {
  const p = X.H.cp, prev = p.L.length ? p.L[p.L.length - 1].c : (X.H.cRun || {}).c, R = [0, 1, 2, 3, 4, 5].map(i => H + i).filter(r => !cpWhy(X, p, p.L, 'ds', r)); if (!R.length || !U.chance(vuRecP(s, X))) return false;
  const F = R.filter(r => !O[r]), r = U.pick(F.length && U.chance(CBP.rec[Math.max(0, q)]) ? F : R); p.L.push({ r, z: 'ds', c: cpCon(s, X, Math.max(0, q), prev) }); p.L.sort((a, b) => a.r - b.r); O[r] = (O[r] || 0) + 1; delete p.off[H]; return true;
}
// 비게 된 다음 반기의 활동 · 멤버가 모자라 이번 반기 곡이 없어졌으면 이번 반기도
function vuEmpty(s, X) { const p = X.H.cp, h0 = cpHf(X.M); for (const H of X.few ? [h0, h0 + 6] : [h0 + 6]) if (!cpCnt(p, p.L, H, 6) && !p.off[H]) p.off[H] = vuOffPick(s, X, 1); }
function vuUnit(s, XS, ag, half, who) {
  const M = ldCal(s), h0 = cpHf(M); let W = null, on = half ? 2 : 0; const O = cpOvC(XS.map(X => (X.H.cp || { L: [] }).L));
  for (const X of XS) {
    const nw = cpInit(s, X, ag), p = X.H.cp; if (!nw) cpSync(s, X); else if (X.now && !p.L.length) p.L.push(Object.assign({ lk: 1 }, X.now)); delete p.pd;
    if (!half && !nw) { vuEmpty(s, X); continue; }
    W = W || who(); on = on || 1; const q = W.mk ? cpQ(W.mk[1], W.mk[2]) : -1; for (const H of [h0, h0 + 6]) { if (cpCnt(p, p.L, H, 6) || p.off[H]) continue; if (!vuFill(s, X, H, O, q)) p.off[H] = vuOffPick(s, X, q); }
    p.h = h0; if (half && p.tr) p.tr = Math.trunc(p.tr * 0.8) || undefined; if (X.me) p.nt = M + 1;
  }
  return on;
}

// ── ③ 달마다 (game.js tick — policy.js pvOpen 옆: 새해의 명단이 바뀐 뒤) ──
function vuOpen(s) {
  if (!npcOn(s) || !s.npc || !wcoOn(s) || typeof vrL !== 'function') return; const M = ldCal(s), half = M % 6 === 0;
  npcSeeded(`${s.w.id}:vu:${M}`, () => {
    for (const k in s.w.C) {
      const sl = wcoSlot(k); if (!sl || sl.kd !== 'vtuber' || sl.o.off || wcoMine(s, k)) continue; const A = vuList(s, k), c = s.w.C[k]; if (c.vg) for (const v in c.vg) if (!A.some(X => !X.me && X.id === 'v' + v)) delete c.vg[v]; if (!A.length) continue;
      const D = {}; for (const X of A) (D[vuDv(s, X)] = D[vuDv(s, X)] || []).push(X);
      for (const d in D) {
        const dv = +d, j = cpMyHd(s, k, dv) ? ldMeHd(s, k) : null, my = j && s.tracks[j].hr <= s.t, on = vuUnit(s, D[d], k, half, () => { const w = cpWhoW(s, k, dv); return j ? Object.assign(w, { hd: null }) : w; });
        for (const X of D[d]) { const p = X.H.cp; if (my && on === 2) p.hold = M; if (X.me) { if (p.nt && p.nt <= M) { delete p.nt; queueEv(s, 'cb_note', 0, { key: X.key }, true); } if (j) delete p.nt; } }
        if (M % 6 === 1) { const c = cpAskOne(s, D[d], A); if (c) { if (j) queueEv(s, 'cb_ask', 0, { key: c.X.key, q: c.q, j }, true); else cpAskAuto(s, c.X, c.q, A, cpPersLv(s, k, dv)); } }
      }
      const rel = A.filter(X => X.H.alb && X.H.alb.rel <= s.t); for (const X of A) if (rel.includes(X)) vuRel(s, X, rel.filter(Y => vuDv(s, Y) === vuDv(s, X)).length); for (const X of A) if (!X.H.alb && cpDue(s, X.H)) vuGo(s, X); // 나온 달부터 다음 곡을 만들 수 있다 (가수와 같다)
      for (const X of A) { const o = cpOff(s, X.H); if (o && !X.me) { const m = X.H.om = X.H.om || {}; m[o] = (m[o] || 0) + 1; } }
    }
  });
  if (coOn(s) && coT(s).f.vidol) vuOpenCo(s, coT(s), half);
}
function vuOpenCo(s, t, half) {
  const M = ldCal(s), A = vuCoL(s, t), D = {}; if (!A.length) return; for (const X of A) (D[vuDv(s, X)] = D[vuDv(s, X)] || []).push(X); let ask = 0;
  npcSeeded(`${s.w.id}:vu:co:${M}`, () => {
    for (const d in D) {
      const on = vuUnit(s, D[d], 'co', half, () => cpWhoG(s, t, 'vidol', d)); if (!on) continue; if (!cpAuto(s, t, 'vidol', d)) { ask = 1; for (const X of D[d]) X.H.cp.hold = M; continue; } if (on < 2) continue;
      const n = D[d].reduce((a, X) => a + cpCnt(X.H.cp, X.H.cp.L, cpHf(M) + 6, 6), 0), C = coCeo(t, 'vidol'), x = dvHd(s, t, 'vidol', d); addLog(s, `${josa(C || !x ? 'CEO' : `${dvBy(t, 'vidol', d).n} ${x.name} 본부장`, '이가')} ${cpHn(cpHf(M) + 6)} 활동 계획을 정했다 (기수 ${D[d].length} · 단체곡 ${n}곡).`, 'career', 'vidol');
    }
    const rel = A.filter(X => X.H.alb && X.H.alb.rel <= s.t); for (const X of A) if (rel.includes(X)) vuRel(s, X, rel.filter(Y => vuDv(s, Y) === vuDv(s, X)).length); for (const X of A) if (!X.H.alb && cpDue(s, X.H)) vuGo(s, X);
  });
  if (ask && !hasQd(s, 'cb_half', d => d.f === 'vidol')) queueEv(s, 'cb_half', 0, { f: 'vidol' }, true);
}
// 회의를 마친 뒤 이달부터 시작하는 단체곡 (cbplan.js cpFlush)
function vuFlush(s) { const L = s.vuq || []; delete s.vuq; for (const key of L) { const X = vuX(s, key); if (X && X.H.cp && !X.H.alb && cpDue(s, X.H)) npcSeeded(`${s.w.id}:vuf:${key}:${X.M}`, () => vuGo(s, X)); } }

// ── ④ 곡을 고르고 만든다 ──
function vuTier(s, X) { return X.f ? coTier(X.t, X.f) : wcoSlot(X.k).t; }
function vuProd(s, X) { return coAlbDue({ prod: Math.round(CO_PROD[vuTier(s, X)] * (0.4 + 0.6 * Math.min(1, X.fans / 3e5)) / 1e5) * 1e5 }, 'ds'); } // 가수의 디지털 싱글과 같은 식 (company.js coProdCost × 규모)
function vuDemos(s, X, c) { const a = { t: vuTier(s, X), r: X.f ? X.t.f.vidol.rep : s.w.C[X.k].r }, used = new Set(), D = []; for (let i = 0; i < VU.demo; i++) { const r = waCmp(s, used, false); if (!r) break; used.add(r.id); D.push(Object.assign(waSong(s, r, c, 'open', a), { ti: mktTitle(s, mktEnsure(s)) })); } return D; }
function vuGo(s, X) {
  const p = X.H.cp, e = cpDue(s, X.H); if (!e) return; if (X.few) { p.L.shift(); vuEmpty(s, X); return; } if (X.me && (X.o.alb || X.o.unit)) { cpLate(s, X.H, 1); return; } // 부를 사람이 모자라면 접는다 · 플레이어가 오리지널 곡을 만드는 중이면 한 달 뒤에
  const D = vuDemos(s, X, e.c); if (!D.length) { cpLate(s, X.H, 1); return; } const co = vuProd(s, X), man = X.f && !cpAuto(s, X.t, X.f, vuDv(s, X)); if (man) { p.hold = X.M; queueEv(s, 'vu_pick', 0, { key: X.key, r: e.r, D, co }, true); return; }
  const cash = X.f ? coM(X.t, X.f) : Infinity, ok = D.filter(d => d.price + co <= cash); if (!ok.length) { cpLate(s, X.H, 1); return; } const sd = VU.sd[vuTier(s, X)], v = new Map(ok.map(d => [d, d.q + U.normal(0, sd)])); vuTake(s, X, ok.sort((a, b) => v.get(b) - v.get(a))[0], co, e.r);
}
// r: 준비를 시작한 그 계획의 발매 달 — 그 사이 (수정 요청으로) 계획에서 빠졌거나 옮겨졌으면 만들지 않는다
function vuPlan(H, r) { return H && H.cp && !H.alb ? H.cp.L.find(z => !z.lk && z.r === r) || null : null; }
function vuTake(s, X, d, co, r) {
  const H = X.H, e = vuPlan(H, r); if (!e) return false; cpGo(s, H, e); delete H.cp.hold; H.alb = { at: s.t, rel: s.t + albLen('ds'), c: d.c, ti: d.ti, q: d.q, cid: d.cid, by: d.by, pr: d.price }; e.r = X.M + albLen('ds'); const v = d.price + co;
  if (X.f) { coOut(X.t, v, '단체곡 제작비', 'vidol'); X.g.debt = (X.g.debt || 0) + v; } else { const c = s.w.C[X.k]; wcoPay(c, v, true); if (!X.me && c.m != null) { const D = c.vd = c.vd || {}, g = X.id.slice(1); D[g] = (D[g] || 0) + v; } } // 제작비는 3D 모델처럼 멤버 몫에서 먼저 돌려받는다
  return true;
}
E({
  id: 'vu_pick', cat: '단체곡', tag: 'career', bg: 'meeting', title: (s, d) => `${d.n} 단체곡`, cond: s => coOn(s),
  init(s, d) { const X = vuX(s, d.key); const e = X && X.f ? vuPlan(X.H, d.r) : null; if (!e) { d.skip = true; return; } d.n = `「${X.n}」`; d.c = d.D[0].c; d.L = X.L.length; d.b = X.fans; },
  text: (s, d) => `'${d.c}' 컨셉의 곡을 받았다. 한 곡을 고르면 석 달 뒤에 나온다.\n\n함께 부를 멤버 ${d.L}명 · 구독자 ${fmtFans(d.b)}\n제작비 ${fmtWon(d.co)} · 자본금 ${fmtWon(coM(coT(s), 'vidol'))}`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['ti', '제목'], ['by', '작곡'], ['lv', '작곡 실력'], ['q', '완성도'], ['pr', '곡값']], '이 곡으로 한다'); },
  ch: (s, d) => d.D.map(z => { const r = s.w.P[z.cid], L = s.people[z.cid] ? lv(s.people[z.cid], 'compose') : r && r.sk && r.sk.compose ? r.sk.compose[0] : 0, g = grade5(coViewer(s, 'anr', 'compose', 'vidol'), z.q, 'q', 'compose'); return { row: { ti: [z.ti, z.ti], by: [z.by, z.by], lv: [L, Math.floor(L)], q: [GRADE_W.q.indexOf(g), g], pr: [z.price, fmtWon(z.price)] }, t: `「${z.ti}」 · ${z.by}`, h: `${g} · ${fmtWon(z.price)}`, ok: s => coM(coT(s), 'vidol') >= z.price + d.co, f: s => { const X = vuX(s, d.key); return X && vuTake(s, X, z, d.co, d.r) ? `${d.n} 단체곡으로 ${z.by}의 「${z.ti}」${josa(z.ti, '을를').slice(z.ti.length)} 골랐다. 석 달 뒤에 나온다. (곡값과 제작비 ${fmtWon(z.price + d.co)})` : ''; } }; })
    .concat([{ t: '한 달 미룬다', no: 1, f: s => { const X = vuX(s, d.key); if (X) cpLate(s, X.H, 1); return `${d.n} 단체곡 준비를 한 달 미뤘다.`; } }]),
});

// ── ⑤ 발매: 성적 · 멤버마다 느는 구독자 · 차트. n 이달 같은 본부에서 나온 단체곡 수 ──
function vuScore(s, X, q, sum) { const V = VU.sc, P = X.P; return U.clamp(songTop(V[0] * P.reduce((a, x) => a + lv(x, 'vocal'), 0) / P.length + V[1] * q + V[2] * Math.log10(1 + sum) + V[3] + U.normal(0, V[4])), 0, 100); }
function vuRel(s, X, n) {
  const H = X.H, A = H.alb, p = H.cp; if (X.few) { delete H.alb; if (p.L[0] && p.L[0].lk) p.L.shift(); vuEmpty(s, X); if (X.f) addLog(s, `「${X.n}」 단체곡 「${A.ti}」는 함께 부를 멤버가 모자라 나오지 못했다.`, 'career', 'vidol'); return; } // 들인 돈은 돌려받지 못한다
  const sum = X.fans, sc = vuScore(s, X, A.q, sum), G = VU.gain, m = 1 - cpLoss(Math.max(1, n)) / (X.f ? 1 : wcoRsM(s, X.k, 'cb')) /* v483: 합동 방송 시스템 (세계 기수) */, B = X.L.map(z => z.b), g = B.map(b => Math.max(0, Math.min(Math.round(b * G[3] + G[4]), Math.round((Math.max(0, fanGainRaw(sc, b, 0.5)) * G[0] + (sum - b) * U.fl(G[1], G[2])) * m))));
  { const cap = vuCap(X.f ? null : wcoSlot(X.k).o); g.forEach((x, i) => { g[i] = Math.max(0, Math.min(x, cap - B[i])); }); } const tot = g.reduce((a, b) => a + b, 0); // 회사 소속 버튜버의 구독자 상한 (vidol.js VI_CAP)
  X.L.forEach((z, i) => { const v = Math.round(B[i] + g[i]); if (z.me) { X.o.subs = v; X.o.peak = Math.max(X.o.peak || 0, v); } else if (X.f) { z.x.co.subs = v; z.x.co.peak = Math.max(z.x.co.peak || 0, v); } else if (X.me) z.x.vi.subs = v; else { z.r.sb = v; const x = s.people[z.r.id]; if (x && x.vi && !x.vi.gone) x.vi.subs = v; } });
  const D = { y: calY(s), m: calM(s) + 1, t: A.ti, c: A.c, sc: Math.round(sc), by: A.by }; let ck = null; cRunAdd(H, A.c); delete H.alb;
  if (X.f || X.me) { ck = sChartStart(s, { k: 'vunit', title: A.ti, who: X.f ? X.n : '단체곡', wl: X.f ? `${coFName(X.t, X.f)} 버츄얼 아이돌` : `${X.ag} 버츄얼 아이돌`, nm: X.f ? X.n : X.ag, sc, fans: sum, tier: vuTier(s, X), x: X.f ? { vg: X.id } : null }); D.pk = ck.peak || 0; D.id = ck.e.id; } else D.id = vuChart(s, X, A, sc, sum);
  (H.disc = H.disc || []).push(D); if (H.disc.length > VU.keep) H.disc.shift(); cpDone(s, H, 'ds', albSz('ds').rest[0]); sgMem(s, A.cid, X.f ? coFName(X.t, X.f) : X.ag, 1);
  if (X.f) { const t = X.t; X.g.f.kr = coVSubs(s, X.g); X.g.peakF = Math.max(X.g.peakF || 0, X.g.f.kr); const rp = VU.rep.find(e => sc >= e[0]); if (rp) coVRep(s, t, rp[1]); vuPay(s, X.id, coWkRev(ck.peak)); if (cpAuto(s, t, X.f, vuDv(s, X))) addLog(s, `「${X.n}」 단체곡 「${A.ti}」${josa(A.ti, '을를').slice(A.ti.length)} 냈다. ${chartText1(ck.peak)}${viSubTxt(tot)}.`, 'career', 'vidol'); else queueEv(s, 'vu_res', 0, { n: X.n, ti: A.ti, by: A.by, c: A.c, pk: ck.peak, tot, W: X.L.map((z, i) => [coVName(z.x), B[i], g[i]]) }, true); }
  else if (X.me) queueEv(s, 'vi_unit', 0, { vu: { ti: A.ti, c: A.c, sc, pk: ck.peak, ck: ck.e.id, gain: g[0], ids: X.L.slice(1).map(z => z.x.id) } }, true);
}
// 업계 기수의 곡: 음원 차트 한 줄 (market.js mktPw가 읽는 모양 — 플레이어의 단체곡 (music.js sChartStart · chartWkPw)과 같은 셈)
function vuChart(s, X, A, sc, sum) {
  const mk = mktEnsure(s), F = wChartFn(S_CHART.vunit, sum), f = Math.round(sum * F.fm), pu = songPure(sc, f), q = Math.round(U.clamp((pu - 70) / 20, 0, 1) * 100) / 100, r = chartReach(f, vuTier(s, X)), e = { id: mktNewId(mk), o: X.key, a: `${X.ag} ${X.n}`, f: 'vtuber', w0: mktW(s.t, U.int(0, 3)), sp: Math.round(chartPub(pu) * Math.pow(2, F.pb / 6) * (r + (1 - r) * CHART_WK.wq * q)), sd: Math.round(chartFandom(f, pu)), q, n: A.ti, vu: 1 };
  mk.S.push(e); return e.id;
}
// 그 곡이 차트에 든 한 주 (market.js mktMonth): 최고 순위 · 8주까지 음원 몫을 회사와 기수에
function vuWk(s, e, r, W) {
  const a = e.o.slice(3), i = a.lastIndexOf(':'), k = a.slice(0, i), v = a.slice(i + 1), c = s.w.C[k], H = c && c.vg && c.vg[v], D = H && (H.disc || []).find(d => d.id === e.id); if (!D) return; if (!D.pk || r < D.pk) D.pk = r;
  if (r === 1 && !D.n1) { D.n1 = 1; wcoEv(s, k, WCO.ev.c1, `음원 차트 1위 — 「${D.t}」 (${v}기)`); } if (W - e.w0 < 8 && c.m != null) wcoVtGet(c, v, coWkRev(r), wcoSlot(k).o.cut || 0.5, 'vs');
}
// 내 회사 · 플레이어 기수의 곡: 주별 차트가 돈 뒤 최고 순위를 기수 기록에 (music.js sChartMonth)
function vuBest(s, e) { const g = e.vg && coOn(s) ? coGroup(s, e.vg) : null, t = !e.vg && viOn(s) ? viT(s) : null, H = g ? g.vu : t ? t.vu : null, D = H && (H.disc || []).find(d => d.id === e.id); if (D && e.best) D.pk = e.best; }
// 내 회사 기수의 음원 몫 (첫 주 · 그 뒤 달마다 — music.js sChartMonth)
function vuPay(s, gid, v) { const t = coOn(s) && coT(s), g = t && t.f.vidol && coGroup(s, gid); if (!g || !(v > 0)) return; coIn(t, v, '단체곡 음원', 'vidol'); coSettle(s, t, g, v); }
E({
  id: 'vu_res', cat: '단체곡', tag: 'career', bg: 'studio', keepPop: true, title: (s, d) => `「${d.n}」 단체곡 발매`, cond: s => coOn(s),
  text: (s, d) => `「${d.ti}」 · ${d.c} · 작곡 ${d.by}\n${chartText1(d.pk)}\n\n${d.W.map(w => `${w[0]}  구독자 ${fmtFans(w[1])}${w[2] > 0 ? ` (${sgnFans(w[2])})` : ''}`).join('\n')}`,
  ch: (s, d) => [{ t: '확인', f: () => `「${d.n}」 단체곡 「${d.ti}」${josa(d.ti, '을를').slice(d.ti.length)} 냈다. ${chartText1(d.pk)}${viSubTxt(d.tot)}.` }],
});

// ── ⑥ 단체곡이 없는 반기의 활동 (값은 가수와 같다 — cbplan.js CBP.off) ──
function vuRecOf(s, r) { const c = wcoOn(s) && r.va && s.w.C['ag:' + r.va]; return c && c.vg ? c.vg[r.vg] || null : null; }
function vuOm(s, r, k) { const H = vuRecOf(s, r); return H && H.om ? Math.min(12, H.om[k] || 0) : 0; } // 지난 열두 달 가운데 그 활동을 한 달 수 (한 해 셈 — npc.js vrYear · market.js mktBVrYear)
function vuYearEnd(s, ag) { const c = wcoOn(s) && s.w.C['ag:' + ag.id]; if (c && c.vg) for (const v in c.vg) delete c.vg[v].om; }
function vuCap(ag) { return VI_CAP[ag && ag.mkt === 'jp' ? 'jp' : 'kr']; }
function vuYtY(b, v, m, ag) { return !m ? v : Math.min(Math.max(v, vuCap(ag)), Math.round((v < b ? b - (b - v) * (1 - (1 - CBP.off.yt) * m / 12) : v) + cpYtF(b, m))); }
function vuOff(s, H) { return H ? cpOff(s, H) : ''; }

// ── ⑦ 화면 ──
function vuLast(s, k, dv, mo) { const M = ldCal(s); return [].concat(...vuList(s, k).filter(X => !dv || vuDv(s, X) === dv).map(X => (X.H.disc || []).filter(D => D.y * 12 + D.m - 1 >= M - mo && D.y * 12 + D.m - 1 < M).map(D => `${X.n} 「${D.t}」 ${D.pk ? `최고 ${D.pk}위` : '차트 밖'}`))); }
function vuRows(s, g) { const H = g.vu; if (!H || !H.cp) return []; const e = H.cp.L[0], o = cpOff(s, H), A = H.alb; return [['단체곡', `${o ? `쉬는 반기 (${CB_OFF[o]}) · ` : ''}${A ? `「${A.ti}」 만드는 중 · ${cpYm(ldCal(s) + A.rel - s.t)} 발매` : e ? `다음 ${cpYm(e.r)} · ${e.c}` : '잡힌 곡 없음'}`]].concat((H.disc || []).length ? [{ h: '낸 단체곡', items: H.disc.slice().reverse().map(D => `${D.y}년 ${D.m}월 「${D.t}」 · ${D.c} · ${D.by} · ${D.pk ? `최고 ${D.pk}위` : '차트 밖'}`) }] : []); }
const VU_SAY = {
  cb: ['다음 반기에 저희 단체곡이 없던데요? 시청자분들이 기수 노래는 언제 나오냐고 계속 물어보세요. 한 곡만 넣어 주세요.', '다 같이 부르는 노래가 있으면 합방도 라이브도 훨씬 살 것 같아요. 무리하지 않는 선에서 한 곡 내 보면 안 될까요?'],
  rest: ['방송 일정에 녹음까지 겹치니까 다들 목이 많이 상했어요. 이번 반기는 쉬어 가면 안 될까요?', '지금은 각자 채널에 집중할 때인 것 같아요. 단체곡은 다음으로 미뤄 주세요.'],
  c: ['저번이랑 분위기가 너무 비슷한 것 같아요. 이번에는 다른 느낌으로 불러 보고 싶어요!', '저희 목소리를 다 모아 보면 이쪽 분위기가 더 잘 어울릴 것 같아요. 컨셉을 다시 봐 주실 수 있을까요?'],
  r: ['그 달은 다른 기수 노래랑 겹쳐서 묻힐까 봐 걱정이에요. 조금 옮겨 주시면 안 될까요?', '그때는 기념 방송이 몰려 있어서 연습할 시간이 빠듯해요. 달을 바꿔 주시면 더 잘 준비할 수 있어요.'],
};
const VU_SD = [
  ['단체곡', '버츄얼 기수마다 함께 부르는 디지털 싱글 한 곡. 1월과 7월 회의에서 반기에 한 번, 한 해 (1~12월)에 두 번까지 정한다. 만드는 데 석 달이 걸리고, 활동하는 멤버가 두 명은 있어야 한다'],
  ['곡', '작곡가에게 정한 컨셉의 곡을 받아 고른다. 내 회사는 대표가, 맡긴 본부와 업계 회사는 회사가 고른다. 곡값과 제작비는 회사가 먼저 내고 멤버 몫에서 돌려받는다 (플레이어가 소속 버츄얼 아이돌이면 회사가 모두 낸다)'],
  ['성적', '멤버들의 보컬 평균과 곡의 완성도, 구독자 합으로 정해진다. 멤버마다 구독자가 는다. 구독자가 적은 멤버일수록 동기 덕을 크게 본다. 차트에 든 주마다 음원 수입이 들어온다. 같은 달에 같은 본부 (없으면 회사)의 다른 기수가 단체곡을 내면 느는 구독자가 준다'],
  ['단체곡이 없는 반기', '연습은 특기가 더 빨리 늘고, 유튜브는 구독자가 덜 떠나고 조금 늘고, 개인활동은 방송 수입이 는다'],
];
