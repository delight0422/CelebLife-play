'use strict';
// ═══════ v515 실제 팀의 일감 (12-4 음악 ① — 기획-v515.md) ═══════
// 연주가의 녹음 세션과 댄서의 일감은 세계 팀의 실제 앨범 · 공연 · 페스티벌 · 시상식에서만 온다. 그달에 맞는 자리가 없으면 일감도 없다 (지어낸 가수를 만들지 않는다)
//   세계가 먼저 자리를 채운 뒤 (walbum.js waPut) 플레이어가 그 자리를 맡으면 사람을 바꾸고, 두 사람의 실력 차이만큼만 곡을 고친다 — 세계의 난수는 밀지 않는다
//   팀의 기억: 직업 칸 t.gm = { 팀 번호: [점수 −4~4, 해] } — 한 해마다 반 (곡 창고의 기억과 같은 틀 — album.js sgMem). 사이 (npcRel)는 건드리지 않는다
//   맡은 곡 따라가기: s.gigR = [{ al 앨범, o 팀, bi 몇 번째 곡, ck 작품 기록 열쇠, nt 처음 적은 글, t 맡은 달 }] → 나온 뒤 작품 기록에 실제 순위
const GIG = { mem: 4, no: -0.5, w: 8, keep: 12, wait: 18,
  kn: [0.04, 0.4, 1.3],               // 처음 보는 팀이 나를 떠올리는가: 바닥 + 평판 (0~1)^지수 × 폭
  need: [0, 53, 60, 67, 74],          // 팀 크기 (npc.js msK 1~4)마다 녹음 세션에 바라는 실력
  dk: [2, 2, 3, 3, 4, 4, 4] };        // 댄서 등급마다 맡을 수 있는 팀 크기
// 스태프를 밖에서 부르는 팀 (아이돌 그룹 · 기획사 솔로 가수 — 밴드와 싱어송라이터는 직접 연주하고 춤추지 않는다)
function gigTeams(s) { if (!wOn(s) || !npcOn(s)) return []; msEnsure(s); return msOn(s) ? s.npc.L.filter(n => n.ph !== 'rest' && msNeed(s, n)) : []; }
// 그 일의 자리들: [{ n 팀, K 크기, al 앨범, bi 곡 차례, ti 곡, c 컨셉, pl 공연 이름, w 그 자리를 맡은 업계 사람 }]
//   rec 녹음 세션 (i 악기 칸 — MS_SS 차례) · title 타이틀곡 안무 · side 수록곡 안무 · mv 뮤직비디오 · mb 음악방송 · live 공연 · 페스티벌 · award 시상식
function gigSlots(s, k, i) {
  const out = [], T = gigTeams(s), made = (n, A, bi, w) => out.push({ n, K: msK(n), al: A.id, bi, ti: A.sg[bi][0], c: A.c, w: w || null }), on = (al, x) => (s.gigR || []).some(r => r.al === al && r.k === x);
  if (k === 'live') {
    const mt = vnMt(s), by = {}; for (const n of T) { by[n.id] = n; if (n.vs && n.vs[0] === mt) out.push({ n, K: msK(n), pl: `${vnN(n.vs[1])} 단독 공연` }); }
    for (const x of festAll()) { const H = x.m === calM(s) && s.w.ft && s.w.ft[x.n], l = H && H[H.length - 1]; if (l && l[0] === calY(s)) for (const e of l[1]) if (by[e[0]]) out.push({ n: by[e[0]], K: msK(by[e[0]]), pl: x.n }); }
    return out;
  }
  if (k === 'award') { const aw = calM(s) === 11 && s.w.mk && s.w.mk.aw, S = new Set(); if (aw && aw.y === calY(s)) for (const c of aw.c) for (const z of c.n) if (!z[2]) S.add(z[0]); return T.filter(n => S.has(n.id)).map(n => ({ n, K: msK(n), pl: '연말 가요 시상식' })); }
  for (const n of T) {
    const A = n.alb;
    if (k === 'mb') { const D = n.rl && n.rl.t === s.t && n.disc && n.disc[n.disc.length - 1]; if (D && D.s && D.s[0]) out.push({ n, K: msK(n), al: D.id, bi: 0, ti: D.s[0][0], c: D.c }); continue; }
    if (!A || !A.sg || !A.sg.length || A.rel <= s.t) continue;
    if (k === 'mv') { if (A.rel === s.t + 1) made(n, A, 0); }
    else if (k === 'rec') { if (A.ss && A.ss[i] !== s.me) made(n, A, 0, A.ss[i]); }
    else if (n.f === 'idolg' && !on(A.id, k)) { if (k === 'title') made(n, A, 0, (A.by || [])[3]); else if (k === 'side' && A.sg.length > 1) made(n, A, 1 + (idSeed(A.id) + s.t) % (A.sg.length - 1)); }
  }
  return out;
}
// ── 팀의 기억 ──
function gigMem(s, t, o) { const e = t.gm && t.gm[o]; return e ? e[0] * Math.pow(0.5, Math.max(0, calY(s) - e[1])) : 0; }
function gigMemAdd(s, t, o, d) {
  const v = U.clamp(gigMem(s, t, o) + d, -GIG.mem, GIG.mem), M = {};
  for (const k in t.gm || {}) if (k !== o && Math.abs(gigMem(s, t, k)) >= 0.2 && npcBy(s, k)) M[k] = t.gm[k]; // 옅어진 것 · 활동을 끝낸 팀은 지운다
  if (Math.abs(v) >= 0.2) M[o] = [Math.round(v * 100) / 100, calY(s)]; t.gm = M;
}
// 업계 사람과 견주기: 실력 + 이름값 (히트 · 평판 10까지) + 그 팀의 기억. 빈자리는 50으로 본다
function gigRival(s, x, j) { const r = x.w && s.w.P[x.w]; return r ? msLv(r, j) + Math.min(10, r.sh || 0) : 50; }
function gigWinP(s, t, x, j, v) { return U.sig((v + gigMem(s, t, x.n.id) * 2 - gigRival(s, x, j)) / GIG.w); }
// 안무 실력 (곡의 힘에 들어가는 값): 댄스 · 창의력과 예술 감각 · 그 컨셉의 숙련도
function gigCho(s, c) { const p = me(s); return U.clamp(lv(p, 'dance') * 0.7 + (p.tal.creative + p.tal.aesth) * 0.15 + (c ? chBonus(s, c) * 0.6 : 0), 0, 100); }

// ── 자리를 맡는다 ── 돌려주는 값: 맡았으면 그 자리
function gigAlb(s, o, al) { const n = npcBy(s, o), A = n && n.alb; return A && A.id === al && A.sg && A.rel > s.t ? { n, A } : null; }
// 녹음 세션: 네 사람 평균이 달라진 만큼 앨범 모든 곡의 완성도 (npc.js msSesP와 같은 식). 타이틀의 힘에는 소수까지
function gigTakeRec(s, o, al, i, v) {
  const g = gigAlb(s, o, al); if (!g || !g.A.ss) return null; const { n, A } = g, avg = L => { const Q = L.filter(z => z != null); return Q.length ? Q.reduce((a, z) => a + z, 0) / Q.length : null; };
  const L0 = A.ss.map((id, q) => id ? id === s.me ? v : msLv(s.w.P[id], MS_SS[q]) : null), a0 = avg(L0); L0[i] = v; const d = (avg(L0) - (a0 == null ? v : a0)) * MS.ss;
  A.ss = A.ss.slice(); A.ss[i] = s.me; for (const z of A.sg) z[3] = U.clamp(Math.floor(z[3] + d + Math.random()), 1, 97); A.dq = Math.round(((A.dq || 0) + d * WAL.k) * 100) / 100;
  return { n, A, d };
}
// 타이틀곡 안무: 맡기로 했던 안무가와의 차이만큼 타이틀의 힘
function gigTakeCho(s, o, al, v) {
  const g = gigAlb(s, o, al); if (!g) return null; const { n, A } = g, b = (A.by || [])[3], r = b && s.w.P[b], d = (v - (r ? msLv(r, 'd') : v)) * MS.dn;
  A.by = (A.by || [A.sg[0][1], null, null, null]).slice(); A.by[3] = s.me; A.dq = Math.round(((A.dq || 0) + d) * 100) / 100;
  return { n, A, d };
}
// ── 맡은 곡 따라가기 (달마다 — game.js tick, anrMonth 옆) ──
function gigLog(s, k, x, w) { const ck = x.al ? `gig:${x.al}:${x.bi}:${k}:${s.t}` : ''; addWork(s, Object.assign(w, ck ? { ck } : {})); if (ck) (s.gigR = s.gigR || []).push({ al: x.al, o: x.n.id, bi: x.bi, k, ck, nt: w.note || '', t: s.t }); }
function gigMonth(s) {
  if (!s.gigR || !s.gigR.length || !wOn(s)) return; const N = {}; for (const n of s.npc.L) N[n.id] = n;
  s.gigR = s.gigR.filter(r => {
    const D = waRec(s, r.o, r.al, N), n = N[r.o], x = s.works.find(z => z.ck === r.ck), put = v => { if (x) x.note = [r.nt, v].filter(Boolean).join(' · '); };
    if (!D) { const on = n && n.alb && n.alb.id === r.al; if (on && s.t - r.t <= GIG.wait) return true; if (!on && (n || s.w.T[r.o])) put('발매되지 않음'); return false; }
    if (!r.rt) r.rt = s.t; const k = D.s[r.bi] && D.s[r.bi][4]; if (k || s.t > r.rt) put(chartText(k)); return s.t - r.rt < GIG.keep;
  });
}

// ── 이달의 무대 일 (v528 — game.js tick에서 npcMonth · vnWMonth · festWMonth 뒤) ── 음악방송 · 공연 · 페스티벌 · 시상식 자리는 그달 세계의 일이 정해져야 생긴다. 직업의 한 달 (monthly)은 그보다 먼저 돈다
function gigLate(s) {
  dcInjMonth(s); // 부상은 군 복무 중이거나 댄서를 그만뒀어도 낫는다
  if (s.army) { if (trackOn(s, 'dancer')) jobRun(s, 'dancer', dcChMonth); return; } // 맡아 둔 안무는 복무 중에도 발매된다 (창 없이 기록만)
  if (trackOn(s, 'dancer')) jobRun(s, 'dancer', dcLate);
  if (trackOn(s, 'player')) jobRun(s, 'player', plSubMonth);
  if (trackOn(s, 'composer')) jobRun(s, 'composer', cmpLate); // v532 (cmp.js)
}

// ── 연주가: 녹음 세션 의뢰 (music.js CAREERS.player.monthly) ──
//   나를 아는 팀 (같이 일해 잘한 팀은 늘 · 아쉬웠던 팀은 부르지 않음 · 처음 보는 팀은 평판만큼) 가운데, 지금 그 자리를 맡은 세션 연주자보다 낫다고 본 곳에서 온다. 고르는 난수는 세계 번호 · 달로 정한 자기 것
function gigInst(k) { return MS_SS.split('').findIndex(j => MS_J[j].k === k || MS_J[j].k2 === k); }
// 처음 보는 팀이 나를 떠올리는가 (평판 · 세션 일 찾기)
function gigKn(t) { return Math.min(0.85, (GIG.kn[0] + GIG.kn[1] * Math.pow(U.clamp(t.rep / 100, 0, 1), GIG.kn[2])) * (idolWayHas(t, 'ses') ? 2.2 : 1) * (t.ct && idolWayHas(t, 'ct') ? 0.6 : 1)); } // v518: 세션 일 찾기를 켜 두면 더 알려진다
function gigRecFind(s, t) {
  const i = gigInst(t.inst); if (i < 0) return null; const v = plLvNow(s, t) + Math.min(10, t.rep / 10), kn = gigKn(t) * stigmaMul(s); // v523: 나이 · 꼬리표
  return npcSeeded(`${s.w.id}:gig:${s.me}:${s.t}`, () => {
    const L = gigSlots(s, 'rec', i).filter(x => { const m = gigMem(s, t, x.n.id), bm = !!plBm(t, x.n.id), a = U.chance(bm ? 1 : m <= GIG.no ? 0 : m >= 0.5 ? 1 : kn), b = U.chance(Math.max(bm ? 0.85 : 0, gigWinP(s, t, x, MS_SS[i], v))); return a && b; }); // v519: 밴드 마스터로 있는 가수는 먼저 부른다
    return L.sort((a, b) => gigMem(s, t, b.n.id) - gigMem(s, t, a.n.id) || b.K - a.K)[0] || null;
  });
}
function gigRecAsk(s, t) {
  if (t.liveM >= s.t || stageOff(s) || s.ill) return; /* v519: 공연 합주 중 · v523: 쉬는 달 */ const x = gigRecFind(s, t); if (!x) return; const p = lv(me(s), t.inst), old = gigMem(s, t, x.n.id) >= 0.5;
  sendMsg(s, 'session', { from: `${x.n.n} 앨범 제작팀`, title: `${SKILLS[t.inst].n} 세션 의뢰`, months: 1, d: { o: x.n.id, al: x.al, nn: x.n.n, f: x.n.f, ti: x.ti, K: x.K, old: old ? 1 : 0, inst: t.inst, fee: Math.round((30 + x.K * 30 + t.rep * 2) * (t.reg && t.reg.o === x.n.id && t.reg.cut > s.t ? 0.7 /* v521: 보수를 낮춘 단골 */ : old ? 1.2 : 1) * awMul(s, 'player') * coldPayM(s, 'player')) * 1e4 } });
}
INBOX.session = {
  ic: '🎚️',
  text: (s, m) => { const d = m.d; if (!d.o || !gigAlb(s, d.o, d.al)) return '녹음이 다른 연주자로 이미 끝났다.'; return `${NPC_F[d.f] ? NPC_F[d.f].n : '가수'} ${josa(d.nn, '이가')} 「${d.ti}」 등이 실리는 새 앨범을 녹음한다. ${SKILLS[d.inst].n} 세션으로 참여해 달라는 의뢰다${d.old ? ' (지난번에 같이 일한 팀)' : ''}. 보수 ${fmtWon(d.fee)}.`; },
  ch: (s, m) => {
    const d = m.d; if (!d.o || !gigAlb(s, d.o, d.al)) return [{ t: '확인', no: 1, f: () => '세션 의뢰는 없던 일이 됐다.' }];
    return [
      { t: '참여한다', ok: s => trackOn(s, 'player') && s.tracks.player.inst === d.inst && !stageOff(s) && !s.ill, f: s => gigRecDo(s, d) },
      { t: '거절한다', no: 1, f: s => `${d.nn}의 세션 의뢰를 거절했다.${plRegNo(s, d.o)}` },
    ];
  },
};
function gigRecDo(s, d) {
  const t = s.tracks.player, v = plLvNow(s, t) /* v523 */, q = v + U.normal(0, 6), nd = GIG.need[d.K] || GIG.need[1], g = q >= nd + 5 ? 1 : q < nd - 15 ? -1 : 0;
  gigTakeRec(s, d.o, d.al, gigInst(t.inst), v); earn(s, d.fee, '세션 연주비', 'player'); t.sessions++; plRep(t, g > 0 ? 1 + d.K * 0.4 : g < 0 ? -1 : 0.5); gigMemAdd(s, t, d.o, g > 0 ? 1.5 : g < 0 ? -1.5 : 0.4); useSkill(s, me(s), t.inst, 2);
  const w = g > 0 ? '호평' : g < 0 ? '아쉬움' : '무난', up = g < 0 ? '' : plAdd(s, t, g > 0 ? 1.5 + d.K * 0.5 : 0.8); // v518: 등급
  gigLog(s, 'rec', { n: { id: d.o }, al: d.al, bi: 0 }, { type: '세션 참여', pay: d.fee, title: d.ti, by: d.nn, sc: g > 0 ? 75 : g < 0 ? 35 : 55, note: `${SKILLS[t.inst].n} 세션 · ${w}` });
  return `${d.nn}의 새 앨범에 ${SKILLS[t.inst].n} 세션으로 참여했다. ${g > 0 ? '녹음실에서 한 번에 끝났다. 다음에도 부르겠다고 했다.' : g < 0 ? '몇 번이나 다시 녹음했다. 제작진의 표정이 굳었다.' : '무난하게 녹음을 마쳤다.'}` + fx(s, { stress: 2 }) + (up ? `\n\n${up}` : '');
}

// ── 댄서: 이달의 일감 (dancer.js dc_job) ──
//   백댄서는 등급에 맞는 크기의 팀에서, 타이틀곡 안무는 그 곡을 맡기로 한 업계 안무가보다 낫다고 본 팀에서만. 잘한 팀이 먼저 부르고 못한 팀은 한동안 부르지 않는다
const GIG_DC = { mb: 'mb', mv: 'mv', tour: 'live', award: 'award', side: 'side', title: 'title' };
//   v525: 댄스팀이 맡는 가수의 일은 팀이 잡아 준다 (한 단계 큰 팀까지). all이 아니면 그 가수들의 일만
function gigDancer(s, t, can, all) {
  const mine = x => !!t.crew && dcCrewOf(x.n, x.K) === t.crew;
  const out = [], used = new Set(), big = { live: 1, award: 1 };
  for (const j of U.shuffle(can)) {
    const k = GIG_DC[j.id], L = gigSlots(s, k).filter(x => !used.has(x.n.id) && gigMem(s, t, x.n.id) > GIG.no && (all || !t.crew || mine(x)) && (big[k] || x.K <= GIG.dk[t.tier] + (mine(x) ? 1 : 0)) && (k !== 'title' || U.chance(gigWinP(s, t, x, 'd', gigCho(s, x.c) + Math.min(10, t.cho / 5)))));
    if (!L.length) continue; const x = U.wpick(L, z => 1 + 3 * Math.max(0, gigMem(s, t, z.n.id)) + (mine(z) ? 2 : 0)); used.add(x.n.id); out.push({ j, x }); if (out.length >= 3) break;
  }
  return out;
}
function gigDcN(j) { return j.ti ? `${j.who} 「${j.ti}」 ${j.n}` : j.pl ? `${j.who} ${j.pl} ${/공연$/.test(j.pl) ? j.n.replace(/^공연 /, '') : j.n}` : `${j.who} ${j.n}`; }

// ═══════ v516 실제 사람으로 (솔로 · 밴드 · 아이돌 사건의 선배 · 후배 · 합동 무대 · 프로젝트 그룹 — 기획-v516.md) ═══════
// 그 팀에 실제로 있는 멤버 한 사람을 만난 사람으로 (o: { ok 세계 기록을 거르는 함수, like 되도록 이런 사람, rel, met, aff }). 가족 · 연인 · 내 회사 사람 · 복무 중인 사람은 빼고, 맞는 사람이 없으면 null (부른 사건은 일어나지 않는다)
function gigMemL(s, n, o) {
  if (!wOn(s) || !n || n.me0) return [];
  return (n.pi || []).filter(id => id !== s.me && id !== s.partner && wcoAlive(s, id) && !milOn(s, id, s.w.P[id])).map(id => s.w.P[id]).filter(r => { const x = s.people[r.id]; return !(x && (x.co || P_KIN.includes(x.rel))) && (!o || !o.ok || o.ok(r)); });
}
function gigMember(s, n, o) {
  o = o || {}; const L = gigMemL(s, n, o); if (!L.length) return null; const G = o.like ? L.filter(o.like) : [], r = U.pick(G.length ? G : L), old = s.people[r.id];
  const x = makeIndustry(s, wTmNm(n.f), { id: r.id, name: r.n, g: r.g, by: r.by, rel: o.rel || '업계', met: o.met, aff: o.aff != null ? o.aff : 35 });
  if (!old) wApply(s, x, r); if (r.sk) wRealSk(s, x, r); return x;
}
function gigYr(s, n) { return Math.max(1, Math.floor((s.t - npcD0(s, n)) / 12) + 1); } // 데뷔 몇 년 차
// 음악방송 대기실의 선배 그룹: 나보다 한 해 넘게 먼저 데뷔했고 이번 달 · 지난달에 곡을 낸 팀 · 회사의 새 후배 그룹 (이달 · 지난달 데뷔) · 연말 무대의 다른 회사 그룹 (우리와 인기가 비슷한 열 팀)
function gigSenL(s) { const t = idT(s), d0 = s.t - (t.months || 0); return npcList(s, 'idolg').filter(n => n.ph !== 'rest' && npcD0(s, n) <= d0 - 12 && n.rl && n.rl.t >= s.t - 1 && gigMemL(s, n).length); }
function gigJunL(s) { const t = idT(s); return npcList(s, 'idolg').filter(n => n.ag && n.ag === t.agN && s.t - npcD0(s, n) <= 1 && gigMemL(s, n).length); }
function gigYearL(s) { const t = idT(s), v = npcPopOf(groupFans(t.g), 'idolg'); return npcList(s, 'idolg').filter(n => n.ph !== 'rest' && n.ag !== t.agN && n.disc && n.disc.length && gigMemL(s, n).length).sort((a, b) => Math.abs(a.pop - v) - Math.abs(b.pop - v)).slice(0, 10); }
// 같은 회사의 다른 그룹 · 솔로 가수 (프로젝트 그룹 동료)
function gigCoMates(s, agN, k) { const C = []; for (const n of npcList(s)) if ((n.f === 'idolg' || n.f === 'solo' && msNeed(s, n)) && n.ag === agN && n.ph !== 'rest') for (const r of gigMemL(s, n, { ok: r => calY(s) - r.by >= 15 && calY(s) - r.by <= 36 })) C.push([n, r.id]); return U.shuffle(C).slice(0, k); }
// 솔로 OST: 세계의 제작사가 만들고 있는 드라마 · OTT 시리즈 (한 달 ~ 여섯 달 뒤 공개)
function gigDramas(s) { const V = s.w && s.w.mk && s.w.mk.V; return wOn(s) && V ? V.filter(v => !v.o && !v.me && (v.k === 'drama' || v.k === 'ott') && v.at > s.t && v.at <= s.t + 6) : []; }
function gigVid(s, id) { const V = s.w && s.w.mk && s.w.mk.V; return V ? V.find(v => v.id === id) : null; }
