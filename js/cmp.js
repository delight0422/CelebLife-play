'use strict';
// ═══════ v530 · v531 (12-4 음악 ②): 작곡가 — 쓴 곡이 세계의 실제 회사 · 실제 가수 · 실제 앨범으로 간다 (기획-v530.md) ═══════
// 사용자 2027-01-02: "어디의 누가 갖고 있고 발매가 됐는지 준비중인지만 간단하게 써" · 곡은 저절로 돌고, 플레이어는 회수하기 · 보내기만
//   s.tracks.composer.sg = [{ u 세계 곡 번호 (회사 창고의 곡과 이 번호로만 잇는다), title, c 컨셉, q 완성도, m 그때 숙련도, b 쓴 달,
//     st 'hold' 보류 · 'rev' 심사 중 · 'out' 발매 준비 중 · 'rel' 발매, co 회사 열쇠 (ag:…), cn 회사 이름, wt 회사가 아직 안 들음, nx 이달부터 들을 수 있다, at 그 회사로 간 달,
//     tr 보낸 회사 이름들, no 떨어진 횟수, cm 돌아다닌 달, cw 함께 쓴 사람, g 곡 후보로 잡은 가수,
//     k 분류 (0 타이틀 · 1 수록), al 앨범 번호 · o 가수 번호 · an 가수 이름 · f 가수 종류 · bi 앨범 속 차례, sc 곡 점수, rt 알린 달, r 최고 순위, pd 곡값을 받음, fee 받은 곡값, got 번 돈 }]
//   내 곡인지는 작곡가 번호 (cid)가 아니라 이 목록에 u가 있는지로 안다 — 가수 · 프로듀서로 쓴 내 곡도 cid가 같다
//   작곡가가 아니면 (목록이 비어 있으면) 난수도 세계 곡 번호도 쓰지 않는다
const CMP = { age: 24, no: 4, keep: 12, wait: 3, team: 0.7, half: 0.5, side: 0.3, roy: [0.9, 0.4], leak: 0.02, slow: 0.85, new: 3 };
function cmpL(s) { const t = s.tracks && s.tracks.composer; return (t && t.sg) || []; }
function cmpBy(s, u) { return u == null ? null : cmpL(s).find(z => z.u === u) || null; }
function cmpRm(s, z) { const t = s.tracks.composer; t.sg = t.sg.filter(x => x !== z); }
function cmpQ(z) { return `「${z.title}」`; }
function cmpNew(s) { const t = s.tracks.composer; return (t.songs || 0) < CMP.new && !t.team; } // 앨범에 세 곡이 실리기 전까지는 신인: 세계의 신인만큼만 들어 준다
function cmpCut(s, z) { return (s.tracks.composer.team ? CMP.team : 1) * (z.cw ? CMP.half : 1); } // 내 몫: 작곡팀 70% · 함께 쓴 곡은 절반
// 플레이어가 맡았거나 다니거나 소속된 회사에는 보내지 않는다
function cmpBar(s, k) { const T = s.tracks, a = T.anr, p = T.producer; return wcoMine(s, k) || !!(a && a.st === 'active' && 'ag:' + a.ag === k) || !!(p && p.st === 'active' && p.mode === 'in' && 'ag:' + p.ag === k) || waStkMe(s, k).length > 0; }

// ── ① 쓰기: 세계 작곡가의 곡과 같은 식 (walbum.js waSong). 곡은 회사를 고르기 전에 쓰는 것이라 회사 크기로 깎지 않는다
function cmpDraw(L, m) { return Math.round(U.clamp(L * 0.6 + (m - 30) / 6 + U.normal(0, 7) + 4, 5, 90)); }
// 컨셉은 저절로: 가장 잘 아는 컨셉이나 요즘 유행. 새 컨셉을 익히는 달은 가장 모르는 셋 가운데 하나
function cmpC(s, t) { const K = TRENDS.slice().sort((a, b) => cmGet(s, b) - cmGet(s, a)); if (idolWayHas(t, 'cpt')) return U.pick(K.slice(-3)); return U.chance(0.4) ? s.trend : cmGet(s, K[0]) > 0 ? K[0] : U.pick(TRENDS); }
// n 초안 수 · o { c 컨셉, cw 함께 쓴 사람 번호, L2 그 사람의 작곡, m2 그 사람의 숙련도 }
function cmpWrite(s, t, n, o) {
  o = o || {}; if (!wOn(s)) return null; const c = o.c || cmpC(s, t), m = Math.round(cmGet(s, c)), L = lv(me(s), 'compose'); let q = 0;
  for (let i = 0; i < n; i++) q = Math.max(q, cmpDraw(L, m)); if (o.L2 != null) q = Math.max(q, cmpDraw(o.L2, o.m2 || 0));
  const z = { u: sgNo(s), title: waTitle(s, c, cmpL(s).map(x => x.title)), c, q, m, b: s.t, st: 'hold', tr: [], no: 0, cm: 0, got: 0 }; if (o.cw) z.cw = o.cw;
  (t.sg = t.sg || []).push(z); t.best = q; if (!o.hold) cmpSend(s, z, s.t); return z;
}

// ── ② 보내기: 컨셉이 맞는 가수가 많은 회사부터. 신인은 들어 줄 만한 작은 회사로, 이름이 나면 큰 회사로 더 자주
function cmpNext(s, z) {
  if (!wOn(s) || !wcoOn(s)) return null;
  const nw = cmpNew(s), M = waStkActs(s), L = [];
  for (const k of waStkCos(s)) {
    const sl = wcoSlot(k); if (z.tr.includes(sl.n) || !(s.w.C[k].anr || []).some(Boolean) || cmpBar(s, k)) continue;
    const n = (M[sl.n] || []).filter(x => x.ph !== 'rest' && coStkScore(s, waStkG(s, x), z.c) != null).length;
    L.push([k, (0.2 + Math.min(3, n)) * (nw ? 0.75 - sl.t * 0.17 : sl.t)]);
  }
  return L.length ? npcSeeded(`${s.w.id}:cmp:${z.u}:${s.t}`, () => U.wpick(L, e => e[1]))[0] : null;
}
function cmpSend(s, z, nx) {
  const k = cmpNext(s, z); if (!k) return false;
  for (const x of ['k', 'al', 'o', 'an', 'f', 'bi', 'sc', 'g', 'mo', 'fx']) delete z[x];
  Object.assign(z, { st: 'rev', co: k, cn: wcoSlot(k).n, wt: 1, nx, at: s.t }); return true;
}
// 다음 회사로. 네 곳에서 떨어졌거나 두 해를 돌았거나 보낼 곳이 없으면 접는다. 작곡가를 그만둔 뒤에 돌아온 곡도 접는다
function cmpGo(s, z, nx) {
  if (z.cn && !z.tr.includes(z.cn)) z.tr.push(z.cn);
  if (s.tracks.composer.st === 'active' && z.no < CMP.no && z.cm < CMP.age && cmpSend(s, z, nx)) return true;
  cmpRm(s, z); addLog(s, `${josa(cmpQ(z), '은는')} 더 보낼 곳이 없어 접었다.`, 'career'); return false;
}

// ── ③ 회사가 듣는다 (walbum.js waStkRun): 그 회사에 간 곡 가운데 이달 들을 하나. 담당자가 듣는 열 곡 가운데 한 자리이고, 고르고 떨어뜨리는 귀는 세계의 곡과 같다
function cmpHear(s, k, now) {
  const L = cmpL(s); if (!L.length) return null;
  const z = L.find(x => x.st === 'rev' && x.wt && x.co === k && x.nx <= now); if (!z || cmpBar(s, k)) return null;
  return !cmpNew(s) || npcSeeded(`${s.w.id}:cmh:${z.u}:${now}`, () => U.chance(0.75 - wcoSlot(k).t * 0.17)) ? z : null;
}
// 세계의 곡 한 줄로 (곡값은 그 회사의 크기로 — walbum.js waPrice)
function cmpSong(s, z, t, kind) {
  const c = s.tracks.composer, L = Math.round(lv(me(s), 'compose')), fm = msFame({ sk: { compose: [L] }, sh: c.hits || 0 }, 'c') * (cmpNew(s) ? 0.2 : 1);
  z.wt = 0; z.at = s.t; return { u: z.u, cid: s.me, by: actName(s, 'composer'), q: z.q, c: z.c, m: z.m, price: waPrice(L, z.m, fm, kind || 'open', t), src: 'open', b: s.t, title: z.title };
}
function cmpIn(s, z) { if (z.mo) { const n = npcBy(s, z.mo), L = n && n.alb && n.alb.mq; return L && L.find(x => x.u === z.u) || null; } const B = z.co && s.w.C && s.w.C[z.co] && s.w.C[z.co].stk; return B ? B.songs.find(x => x.u === z.u) || null : null; } // 그 회사 창고에 있는 내 곡
function cmpPull(s, z) { if (z.mo) { const n = npcBy(s, z.mo); if (n && n.alb) delete n.alb.mq; return; } const B = s.w.C[z.co].stk; B.songs = B.songs.filter(x => x.u !== z.u); }
// 돌아왔다 (album.js stkBack). why: 까닭 글자 — 'g' 회사가 문을 닫음은 떨어진 것으로 세지 않는다
function cmpBack(s, z, nm, why) { if (z.st !== 'rev' && z.st !== 'out') return; if (!z.tr.includes(nm)) z.tr.push(nm); if (why !== 'g') z.no++; cmpGo(s, z, s.t + 1); }
// 그달 회사들이 곡을 나눈 뒤 (walbum.js waStkMonth 끝): 가수의 곡 후보로 잡힌 곡을 알린다
function cmpSee(s) {
  for (const z of cmpL(s)) { if (z.st !== 'rev' || z.wt || z.mo) continue; const x = cmpIn(s, z), g = x && x.g || ''; if (g === (z.g || '')) continue; const nw = g && !z.g; if (g) z.g = g; else delete z.g; const n = nw && npcBy(s, g); if (n) addLog(s, `${josa(cmpQ(z), '이가')} ${z.cn} ${n.n}의 곡 후보로 잡혔다.`, 'career'); }
}
// 플레이어가 그 회사를 맡는다 (worldco.js wcoTake): 창고의 내 곡은 먼저 빼서 다른 회사로
function cmpLeave(s, k) { for (const z of cmpL(s).slice()) if (z.st === 'rev' && z.co === k) { if (cmpIn(s, z)) cmpPull(s, z); if (!z.tr.includes(z.cn)) z.tr.push(z.cn); cmpGo(s, z, s.t + 1); } }

// ── ④ 앨범에 실린다 (walbum.js waPut). L: 고른 곡 (첫 곡이 타이틀). 곡값은 한 곡에 한 번만
function cmpAlb(s, n, A, L) {
  if (!cmpL(s).length) return;
  L.forEach((d, i) => {
    const z = cmpBy(s, d.u); if (!z) return;
    delete z.mo; cmpMemAdd(s, z.cn, 1); Object.assign(z, { st: 'out', wt: 0, k: i ? 1 : 0, al: A.id, o: n.id, an: n.n, f: n.f, bi: i, g: n.id });
    if (!z.pd) { z.pd = 1; const e0 = (s.jobEarn || {}).composer || 0; earn(s, Math.round((d.price || 0) * (i ? CMP.side : 1) * cmpCut(s, z) / 1e4) * 1e4, '곡값', 'composer'); z.fee = ((s.jobEarn || {}).composer || 0) - e0; z.got += z.fee; }
    addLog(s, `${josa(cmpQ(z), '이가')} ${n.n}의 새 앨범 ${i ? '수록곡' : '타이틀곡'}으로 정해졌다.${z.fee ? ` 곡값 ${fmtWon(z.fee)}을 받았다.` : ''}`, 'career');
  });
}
// 앨범이 나왔다 (walbum.js waRelease): 그 곡의 점수를 적어 둔다 (수록곡은 완성도 차이만큼 — 차트 줄과 같은 식)
function cmpRel(s, n, A, sc) { for (const z of cmpL(s)) if (z.st === 'out' && z.al === A.id && A.sg[z.bi]) z.sc = Math.round(U.clamp(z.bi ? sc + CHART_BS.k * (A.sg[z.bi][3] - A.sg[0][3]) : sc, 0, 100) * 10) / 10; }
// 그 곡이 실린 앨범을 찾는다 → { D 나온 앨범 } · { q 1 } 만드는 중 · null 접혔다. 플레이어가 맡은 회사로 팀이 옮겨 갔으면 회사 쪽에서, 번호가 바뀌었으면 제목으로 다시 찾는다
function cmpFind(s, z) {
  let D = waRec(s, z.o, z.al); if (D) return { D };
  const n = npcBy(s, z.o); if (n && n.alb && n.alb.id === z.al) return { q: 1 };
  const C = anrCo(s, z); if (C && C.D) return { D: C.D }; if (C && C.q) return { q: 1 };
  const ix = L => (L || []).findIndex(g => g[1] === s.me && g[0] === z.title); if (!n) return null;
  let i = n.alb ? ix(n.alb.sg) : -1; if (i >= 0) { z.al = n.alb.id; z.bi = i; return { q: 1 }; }
  D = (n.disc || []).slice(-3).reverse().find(x => ix(x.s) >= 0); if (D) { z.al = D.id; z.bi = ix(D.s); return { D }; }
  return null;
}

// ── ⑤ 달마다 (game.js tick — 지난달 순위를 적은 뒤. 군 복무 중에도, 작곡가를 그만둔 뒤에도 돈다): 곡마다 지금 어디 있는지 맞춰 보고, 나온 곡의 성적을 따라간다
function cmpMonth(s) {
  const t = s.tracks && s.tracks.composer; if (!t || !t.sg || !t.sg.length || !wOn(s) || !wcoOn(s)) return;
  const R = [], k0 = wTier(t, 'composer', s), r0 = t.rep || 0; let roy = 0;
  for (const z of t.sg.slice()) {
    if (z.st === 'hold') continue;
    if (z.st === 'rev') {
      z.cm++; const x = z.wt ? null : cmpIn(s, z);
      if (!s.w.C[z.co] || !warOn(wcoSlot(z.co)) || cmpBar(s, z.co)) { if (x) cmpPull(s, z); cmpGo(s, z, s.t); } // 그 회사가 없어졌거나 플레이어가 그 회사 사람이 됐다
      else if (z.wt ? s.t - z.at >= CMP.wait : !x) cmpGo(s, z, s.t); // 석 달 동안 들어 주지 않았거나, 어디에도 없다
      continue;
    }
    const F = cmpFind(s, z), D = F && F.D, g = D && D.s[z.bi], r = g && g[4] || 0;
    if (z.st === 'out') {
      if (!F) { z.no++; cmpGo(s, z, s.t); continue; } if (!D) continue; // 접힌 앨범의 곡은 다음 회사로 · 만드는 중
      z.st = 'rel'; z.rt = s.t; if (z.sc == null) z.sc = D.e || 50; t.songs = (t.songs || 0) + 1; t.rep = U.clamp((t.rep || 0) + (z.sc - 55) / 6, 0, 100);
      const m = addCatalog(s, z.title, '작곡', z.sc, CMP.roy[z.k] * cmpCut(s, z), 'composer'), c = m && s.catalog.find(y => y.title === z.title && s.t - y.t <= 3); if (c) { c.cu = z.u; c.cf = m / c.m0; } roy += m;
      cmpRk(s, t, z, r); addWork(s, { type: '작곡 참여곡', title: z.title, by: z.an, sc: z.sc, note: chartText(r), pay: z.fee || 0, kn: z.k ? '수록곡' : '타이틀곡', ck: `cmp:${z.u}` });
      if (t.songs === 1) milestone(s, `${age(s)}세에 작곡한 곡이 처음으로 앨범에 실렸다 (${z.an} 「${z.title}」).`);
      R.push({ an: z.an, ti: z.title, k: z.k, r, sc: z.sc, c: z.c, f: z.f, co: z.cn, t: wcoSlot(z.co) ? wcoSlot(z.co).t : 1, fee: z.fee || 0 }); continue;
    }
    if (r && (!z.r || r < z.r)) { cmpRk(s, t, z, r); const w = s.works.find(y => y.ck === `cmp:${z.u}`); if (w) w.note = chartText(r); }
    if (s.t - z.rt >= CMP.keep) cmpRm(s, z);
  }
  const k1 = wTier(t, 'composer', s), up = k1 > k0 ? W_TIERS[k1] : ''; if (up && k1 >= 4) milestone(s, `${age(s)}세에 작곡가로서 ${josa(up, '이가')} 되었다.`);
  if (!R.length) { if (up) addLog(s, `작곡가 단계가 ${qro(up)} 올랐다.`, 'career'); return; }
  R.sort((a, b) => b.sc - a.sc); const w = R[0], kind = w.f === 'solo' ? '솔로 가수' : w.f === 'band' ? '밴드' : '그룹', d = { R, roy, rep: [Math.round(r0), Math.round(t.rep)], up, kind };
  if (typeof liveWatch === 'function') d.live = liveWatch(s, { name: w.an, kind, tier: U.clamp(w.t, 1, 3), title: w.ti, c: w.c, sc: w.sc, peak: w.r, trend: w.c === s.trend, key: t.songs === R.length || (!!w.r && w.r <= 10) || !!up });
  if (typeof plioSpec === 'function') d.pl = plioSpec({ k: 'stagew', t: `${w.an} 「${w.ti}」 무대`, ch: `${PF.video.n} 뮤직`, me: `${actName(s, 'composer')} 작곡가`, sc: w.sc, rv: w.sc >= 80 ? 2 : w.sc >= 65 ? 1 : 0, vw: Math.pow(10, 3.6 + w.sc / 22), one: w.f === 'solo' });
  queueEv(s, 'cmp_out', 0, d, true);
}
// 최고 순위가 r이 됐다: 20위 안에 처음 들면 히트 하나, 10위 안에 처음 들면 평판 +4 (예전 규칙 그대로 — musicstaff.js wChartUp)
function cmpRk(s, t, z, r) {
  if (!r) return; const X = h => r <= h && !(z.r && z.r <= h);
  if (X(20)) t.hits = (t.hits || 0) + 1;
  if (X(10)) { cmpMemAdd(s, z.cn, 1); t.rep = U.clamp((t.rep || 0) + 4, 0, 100); if (!t.hitMs) { t.hitMs = true; milestone(s, `${age(s)}세에 작곡한 ${josa(cmpQ(z), '이가')} 차트 ${r}위에 올랐다.`); } }
  z.r = r;
}
// 달마다 들어온 저작권료 (game.js royalties): 그 곡의 번 돈에 더한다
function cmpRoy(s, c) { const z = cmpBy(s, c.cu); if (z) z.got += Math.round(c.m * c.cf); }
E({
  id: 'cmp_out', cat: '음원 성적', title: '작곡한 곡의 성적', tag: 'career', keepPop: true,
  live: (s, d) => d.live || null, plio: (s, d) => d.pl || null,
  text: (s, d) => d.R.map(e => `${e.an} 「${e.ti}」`).join(' · '),
  html: (s, d) => newsEvHTML(s, d, EVENTS.cmp_out.news(s, d)) + (d.R.length > 1 ? `<table class="list"><tr><th>곡</th><th>분류</th><th>가수</th><th>최고 순위</th></tr>${d.R.map(e => `<tr><td>「${U.esc(e.ti)}」</td><td>${e.k ? '수록' : '타이틀'}</td><td>${U.esc(e.an)}</td><td>${e.r ? `${e.r}위` : '100위 밖'}</td></tr>`).join('')}</table>` : ''),
  news(s, d) {
    const w = d.R[0], ts = [['🎧', `매달 들어올 저작권료 약 ${fmtWon(d.roy)}`, 'g'], ['📈', `업계 평판 ${d.rep[0]} → ${d.rep[1]}`, newsTone(w.sc)]]; if (d.up) ts.push(['🏅', `작곡가 단계 ↑ · ${d.up}`, 'g']);
    return { who: `${d.kind === '솔로 가수' ? '가수' : d.kind} ${w.an}`, solo: d.kind === '솔로 가수', what: w.k ? '새 앨범 수록곡' : '새 타이틀곡', t: w.ti, c: w.c, peak: w.r, gc: 0, ww: 0, wins: 0, mo: 1, show: d.kind !== '밴드', sc: w.sc, tier: w.t, by: `작곡은 ${actName(s, 'composer')} 작곡가가 맡았다.`, pl: d.pl || null, live: d.live, ts };
  },
  ch: (s, d) => [{ t: '확인', f: () => d.R.map(e => `작곡한 ${e.an}의 「${e.ti}」 ${chartText(e.r)}.`).join(' ') + (d.up ? ` 작곡가 단계가 ${qro(d.up)} 올랐다.` : '') }],
});

// ── ⑥ 회수하기 · 보내기 (직업 창의 '써 둔 곡' 탭)
function cmpBusy(s, u) { return (s.pending ? [s.pending] : []).concat(s.queue || []).some(q => q && /^cmp_/.test(q.id) && q.d && q.d.u === u); } // 그 곡의 일을 정하는 창이 떠 있다 (내려 둔 창도)
function cmpOff(s, u) { return !!(s.army || s.hiatus || s.ended) || cmpBusy(s, u); }
function cmpCan(s, z) { return z.st === 'rev' && !z.mo && !cmpBar(s, z.co) && (!!z.wt || !!cmpIn(s, z)); }
function cmpHold(s, u, f) {
  const z = cmpBy(s, u); if (!z || !cmpCan(s, z) || !f && cmpOff(s, u)) return { err: '지금은 회수할 수 없다.' };
  if (!z.wt) cmpPull(s, z); if (!z.tr.includes(z.cn)) z.tr.push(z.cn); const cn = z.cn; for (const x of ['co', 'cn', 'nx', 'at', 'g']) delete z[x]; z.wt = 0; z.st = 'hold';
  return `${cn}에서 ${josa(cmpQ(z), '을를')} 회수했다.`;
}
function cmpPut(s, u) {
  const z = cmpBy(s, u); if (!z || z.st !== 'hold' || cmpOff(s, u)) return { err: '지금은 보낼 수 없다.' };
  return cmpSend(s, z, s.t + 1) ? `${josa(cmpQ(z), '을를')} ${z.cn}에 보냈다.` : { err: '보낼 회사가 없다.' };
}
// 갖고 있는 곳: 회사 · 사람 (A&R이 듣는 중이면 그 A&R, 가수의 곡 후보로 잡혔으면 그 가수)
function cmpAt(s, z) {
  if (z.st === 'hold') return '-'; if (z.st !== 'rev') return `${z.cn} · ${z.an}`;
  const x = z.wt ? null : cmpIn(s, z), n = z.mo ? npcBy(s, z.mo) : x && x.g && npcBy(s, x.g), A = (s.w.C[z.co] || {}).anr || [], id = x && x.up || A.slice(1).find(Boolean) || A[0], w = n ? n.n : id ? anrNm(s, id) : ''; return z.cn + (w ? ` · ${w}` : '');
}
const CMP_ST = { hold: '보류', rev: '심사 중', out: '발매 준비 중', rel: '발매' };
function cmpStN(z) { return z.st === 'rel' ? `발매 · ${z.r ? `${z.r}위` : '100위 밖'}` : CMP_ST[z.st]; }
function cmpRows(s) { const O = ['hold', 'rev', 'out', 'rel']; return cmpL(s).slice().sort((a, b) => O.indexOf(a.st) - O.indexOf(b.st) || (b.rt || b.b) - (a.rt || a.b) || b.u - a.u); }

// ── ⑦ 직업 창: 켜 두는 일 (두 가지까지). 글은 '값 ↑ · 값 ↓'만 (사용자 2027-01-02)
const CMP_WAYS = [
  { id: 'pol', ic: '🎚️', n: '곡 다듬기', h: '완성도 ↑ · 스트레스 ↑' },
  { id: 'cpt', ic: '🎨', n: '새 컨셉 익히기', h: '곡 완성도 ↓' },
  { id: 'meet', ic: '☕', n: 'A&R 만나기', h: '지명 의뢰 ↑ · 작곡 성장 ↓' },
  { id: 'co', ic: '🤝', n: '다른 작곡가와 협업', h: '' },
  { id: 'vid', ic: '🎬', n: '작업 영상 올리기', h: '팬 ↑ · 작곡 성장 ↓ · 데모 유출 위험' },
];
function wayPicks(s, t, W) {
  if (s.army || t.st !== 'active') return [];
  const n = W.filter(w => idolWayOn(t, w)).length;
  return W.map((w, i) => { const on = idolWayOn(t, w); return { sw: true, on, sec: i === 0 ? `${IDOL_WAY_MAX}가지까지 (지금 ${n}가지)` : '', t: `${w.ic} ${w.n}`, tag: on ? '켜 둠' : '', h: w.h, btn: on ? '끄기' : '켜기', ok: on || n < IDOL_WAY_MAX, why: w.h || ' ' /* 둘을 켜 둔 동안에도 하는 일의 글은 그대로 보인다 */, run: s => idolWaySet(s, t, w, !on) }; });
}
// 함께 쓸 작곡가: 아는 작곡가 가운데 한 사람. 아무도 모르면 내 실력에 가까운 세계의 작곡가를 새로 알게 된다 (없으면 혼자 쓴다)
function cmpMates(s) { if (!wOn(s)) return []; return people(s, p => p.alive !== false && p.ind && s.w.P[p.id] && s.w.P[p.id].sj === 'c' && wcoAlive(s, p.id) && !milOn(s, p.id)); }
function cmpMate(s) {
  let L = cmpMates(s); const v = lv(me(s), 'compose');
  if (L.length < 2 || L.length < 8 && U.chance(0.15)) { msEnsure(s); const C = (msOn(s) ? s.w.ms.c : []).filter(id => { const r = s.w.P[id]; return r && !s.people[id] && wcoAlive(s, id) && !milOn(s, id, r) && r.sk && r.sk.compose && Math.abs(r.sk.compose[0] - v) <= 20; }); if (C.length) { const x = msMake(s, 'c', s.w.P[U.pick(C)]); meetAt(s, x, '곡 협업', 'composer'); addLog(s, `곡을 함께 쓰며 ${x.job} ${josa(x.name, '을를')} 알게 됐다.`, 'career'); L = L.concat([x]); } }
  return L.length ? U.wpick(L, x => 10 + Math.max(0, x.aff || 0)) : null;
}
Object.assign(CAREERS.composer, {
  desc: '달마다 곡을 써서 기획사에 보낸다. 기획사 A&R이 듣고 남긴 곡이 그 회사 가수의 앨범에 실리면 곡값을 받고, 발매된 뒤에는 성적만큼 저작권료가 들어온다.',
  act: { n: '곡 쓰기', ic: '🎼', g: '직업 활동', eff: [['작곡', '↑↑', 1], ['스트레스', '↑', 0]] },
  autoList: (s, t) => t.st === 'active' ? [{ ic: '🎼', n: '곡 쓰기', eff: '작곡 ↑↑ · 스트레스 ↑', on: true }] : [],
  picks: (s, t) => wayPicks(s, t, CMP_WAYS),
  monthly(s, t) {
    if (t.st !== 'active') return; t.months++;
    const n = slotsOn(s, 'c_composer'), p = me(s); if (!n) return;
    const W = id => idolWayHas(t, id), slow = (W('meet') ? CMP.slow : 1) * (W('vid') ? CMP.slow : 1);
    practice(s, p, 'compose', 1.3 * n * slow, 1); for (const k of ['piano', 'keyboard', 'guitar']) if (has(p, k)) useSkill(s, p, k, 0.2);
    addStress(s, 1 + (W('pol') ? 2 : 0)); const c = cmpC(s, t), o = { c };
    if (W('co')) { const x = cmpMate(s); if (x) { o.cw = x.id; o.L2 = s.w.P[x.id].sk.compose[0]; o.m2 = coCm(x)[c]; bond(s, x, 2); } }
    cmpWrite(s, t, W('pol') ? 3 : 1, o); cmGain(s, c, W('cpt') ? 2.4 : 0.8 * n);
    if (W('vid')) cmpVid(s, t); if (W('meet')) cmpMeet(s, t);
    if (!t.team && t.months >= 6 && lv(p, 'compose') >= 30 && U.chance(0.02) && !s.inbox.some(m => m.kind === 'w_team')) sendMsg(s, 'w_team', { from: U.pick(TEAMS), title: '작곡팀 합류 제안', months: 6, d: { kind: 'composer' } });
  },
});
// 작업 영상: 팬이 는다 (연주가의 영상과 같은 식 — playerev.js). 가끔 영상에 데모가 새어 나가 그 곡은 쓸 수 없게 된다
function cmpVid(s, t) {
  s.fans.kr += Math.round((10 + Math.sqrt(totalFans(s)) * 0.35) * U.fl(0.6, 1.4) * popSpeed(s) * myRoom(s, 'kr'));
  if (!U.chance(CMP.leak)) return; const L = cmpL(s).filter(z => z.st === 'hold' || cmpCan(s, z)); if (!L.length) return;
  const z = U.pick(L); if (z.st === 'rev' && !z.wt) cmpPull(s, z); cmpRm(s, z); addLog(s, `작업 영상에 데모가 그대로 들려 ${josa(cmpQ(z), '이가')} 퍼졌다.${z.cn ? ` ${josa(z.cn, '은는')} 이 곡을 쓰지 않기로 했다.` : ' 이 곡은 더 쓸 수 없게 됐다.'}`, 'career');
}

// ═══════ v532: 회사의 기억 · 지명 의뢰 · 송캠프 · 수정 요청 · 아는 가수에게 곡 건네기 (기획-v532.md) ═══════
//   t.cm = { 회사 이름: [점수 −4~4, 해] } — 곡이 실리면 +1 · 10위 안에 들면 +1 · A&R을 만나면 조금 · 고쳐 달라는 곡을 빼면 −1. 해마다 반으로 옅어지고, 지명 · 송캠프가 오는 확률에만 쓴다 (곡을 듣는 귀는 모르는 일이다)
//   맡긴 곡은 그 팀의 만드는 앨범에 놓인다 (n.alb.mq) → 다음 달 곡을 정할 때 세계의 지명 · 송캠프 곡과 함께 팀장 심사와 선곡을 거친다 (walbum.js waCands)
const CMPN = { mem: 4, p: 0.06, camp: 0.05, wait: 9, fix: 0.06, meet: 0.7 }; // p · camp: 앨범 하나를 기획할 때 평판 100인 작곡가를 떠올리는 확률 (지명 · 송캠프)
function cmpMem(s, nm) { const e = (s.tracks.composer.cm || {})[nm]; return e ? e[0] * Math.pow(0.5, Math.max(0, calY(s) - e[1])) : 0; }
function cmpMemAdd(s, nm, d) {
  const t = s.tracks.composer, v = U.clamp(cmpMem(s, nm) + d, -CMPN.mem, CMPN.mem), M = {}; for (const k in t.cm || {}) if (k !== nm && Math.abs(cmpMem(s, k)) >= 0.2) M[k] = t.cm[k];
  if (Math.abs(v) >= 0.1) M[nm] = [Math.round(v * 100) / 100, calY(s)]; t.cm = M;
}
function cmpAnr(s, k) { return k ? agAnr(s, k.slice(3)) : null; } // 그 회사의 A&R (아는 사람으로)
// A&R 만나기: 내 곡을 갖고 있거나 실은 적이 있는 회사부터 한 곳
function cmpMeet(s, t) {
  const L = waStkCos(s).filter(k => !cmpBar(s, k)).map(k => { const nm = wcoSlot(k).n; return [k, 1 + (cmpMem(s, nm) > 0 ? 3 : 0) + (cmpL(s).some(z => z.co === k) ? 3 : 0)]; }); if (!L.length) return;
  const k = U.wpick(L, e => e[1])[0], a = cmpAnr(s, k); cmpMemAdd(s, wcoSlot(k).n, CMPN.meet); if (a) { meetAt(s, a, `${wcoSlot(k).n} A&R팀`, 'composer'); bond(s, a, 3); }
}
// 이달 새 앨범을 기획한 팀들 (곡은 다음 달에 정한다 — walbum.js waPlan). 이름난 작곡가에게 따로 맡기는 것은 중형 · 대형, 송캠프는 대형뿐 (세계와 같다)
function cmpPlans(s) {
  const R = []; for (const n of s.npc.L) { const A = n.alb; if (!A || A.sg || A.at !== s.t || !A.ag || n.ph === 'rest' || A.mq) continue; const sl = wcoSlot(A.ag); if (!sl || sl.t < 2 || !warOn(sl) || !s.w.C[A.ag] || wcoMine(s, A.ag) || cmpBar(s, A.ag)) continue; const x = { n, A, k: A.ag, sl }; if (cmpAskK(s, x).length) R.push(x); } return R;
}
// 그 팀이 나를 떠올리는가: 평판이 오를수록 가파르게, 기억이 1 쌓일 때마다 1.7배
function cmpAskP(s, nm) { const t = s.tracks.composer; return Math.pow((t.rep || 0) / 100, 2) * Math.pow(1.7, cmpMem(s, nm)); }
// 어떤 곡을 맡기나: 그 팀에 어울리는 컨셉 가운데 내가 잘하는 것 (숙련도 30은 돼야 떠올린다). 이번 앨범의 컨셉이 정해져 있으면 그것
function cmpAskK(s, x) { const g = waStkG(s, x.n); return (x.A.pc ? [x.A.pc] : TRENDS.filter(c => coStkScore(s, g, c) != null)).filter(c => cmGet(s, c) >= 30); }
function cmpAskC(s, x) { const g = waStkG(s, x.n), K = cmpAskK(s, x); return K.length ? U.wpick(K, c => Math.pow(cmGet(s, c) / 10, 2) * (c === s.trend ? 1.5 : 1) * (c === g.sig ? 1.5 : 1)) : null; }
// 달마다 (gig.js gigLate — 세계의 한 달이 끝난 뒤): 지명 의뢰나 송캠프 하나, 수정 요청 하나
function cmpLate(s) {
  const t = s.tracks.composer; if (!t || t.st !== 'active' || s.army || !wOn(s) || !wcoOn(s)) return;
  const ok = !cmpNew(s) && !stageOff(s) && !hasQ(s, 'cmp_ask'), x = ok && npcSeeded(`${s.w.id}:cma:${s.t}`, () => {
    const P = cmpPlans(s); for (const e of U.shuffle(P)) {
      const q = cmpAskP(s, e.sl.n), cp = e.sl.t >= 3 && !(s.cd.cmpCamp > s.t) && U.chance(CMPN.camp * q); if (!cp && !U.chance(CMPN.p * q)) continue;
      const c = cmpAskC(s, e); if (c) return { o: e.n.id, al: e.A.id, k: e.k, c, camp: cp ? 1 : 0 };
    } return null;
  });
  if (x) { npcBy(s, x.o).alb.pc = x.c; queueEv(s, 'cmp_ask', 0, x, true); return; }
  if (stageOff(s) || hasQ(s, 'cmp_fix')) return; const F = cmpL(s).filter(z => z.st === 'rev' && !z.wt && !z.fx && z.g && !z.mo && s.t - z.at >= 1 && s.t - z.at <= 6 && !!cmpIn(s, z) && npcBy(s, z.g));
  if (F.length && U.chance(CMPN.fix * Math.min(3, F.length))) { const z = U.pick(F); z.fx = 1; queueEv(s, 'cmp_fix', 0, { u: z.u }, true); }
}
function cmpAskX(s, d) { const n = npcBy(s, d.o), A = n && n.alb; return A && A.id === d.al && !A.sg && !A.mq && A.ag === d.k && s.w.C[d.k] && wcoSlot(d.k) && warOn(wcoSlot(d.k)) && !cmpBar(s, d.k) ? { n, A, cn: wcoSlot(d.k).n } : null; }
// 맡긴 곡을 그 팀의 앨범에 놓는다. kind 'name' 지명 (완성도 +2 · 곡값 1.2배) · 'camp' 송캠프 (+1) — 세계 작곡가의 지명 · 송캠프 곡과 같은 값
function cmpTake(s, d, x, n, o) {
  const t = s.tracks.composer, kind = d.camp ? 'camp' : 'name', z = cmpWrite(s, t, n, Object.assign({ c: d.c, hold: 1 }, o)); z.q = Math.min(90, z.q + (d.camp ? 1 : 2)); cmGain(s, d.c, 2);
  Object.assign(z, { st: 'rev', co: d.k, cn: x.cn, wt: 0, at: s.t, mo: d.o, g: d.o }); const y = cmpSong(s, z, wcoSlot(d.k).t, kind); y.src = kind; x.A.mq = [y]; return z;
}
// 맡긴 곡을 꺼낸다 (walbum.js waCands — 그 앨범의 곡을 정하는 달)
function cmpAsked(s, n) { const A = n.alb, L = A && A.mq || []; if (A) delete A.mq; return L; }
E({
  id: 'cmp_ask', cat: '지명 의뢰', title: '지명 의뢰', tag: 'career', bg: 'sc/studio',
  cond: s => trackOn(s, 'composer') && !stageOff(s),
  init(s, d) { const x = cmpAskX(s, d); if (!x) { d.skip = true; return; } if (d.camp) { const w = cmpMate(s); if (!w) d.camp = 0; else d.w = w.id; } const a = cmpAnr(s, d.k); d.a = a ? a.id : null; if (a) meetAt(s, a, `${x.cn} A&R팀`, 'composer'); },
  text: (s, d) => { const x = cmpAskX(s, d), a = s.people[d.a], w = s.people[d.w]; if (!x) return ''; return d.camp && w ? `${x.cn}${a ? ` A&R ${josa(a.name, '이가')}` : '에서'} ${x.n.n}의 새 앨범을 위한 송캠프에 불렀다. 같은 방을 쓸 사람은 작곡가 ${w.name}.` : `${x.cn}${a ? ` A&R ${josa(a.name, '이가')}` : '에서'} ${x.n.n}의 새 앨범에 실을 곡을 따로 맡기고 싶어 한다.`; },
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.cmp_ask.text(s, d))}</div>` + infoTable([['컨셉', `'${d.c}'${d.c === s.trend ? ' · 유행 중' : ''}`], ['숙련도', `${Math.floor(cmGet(s, d.c))}`]]),
  ch: (s, d) => {
    const x = cmpAskX(s, d), t = s.tracks.composer, w = s.people[d.w]; if (!x) return [{ t: '확인', f: () => '' }];
    return [{ t: d.camp ? '송캠프에 간다' : '곡을 쓴다', h: `'${d.c}' 숙련도 ↑ · 스트레스 ↑`, f: s => {
      const r = w && s.w.P[w.id], z = cmpTake(s, d, x, idolWayHas(t, 'pol') ? 3 : 1, d.camp && r ? { cw: w.id, L2: r.sk.compose[0], m2: coCm(w)[d.c] } : {}); if (d.camp) { s.cd.cmpCamp = s.t + CMPN.wait; if (w) bond(s, w, 5); } const a = s.people[d.a]; if (a) bond(s, a, 3); practice(s, me(s), 'compose', 1);
      return `${d.camp && w ? `작곡가 ${josa(w.name, '과와')} 함께 ` : ''}${x.n.n}에게 줄 ${josa(cmpQ(z), '을를')} 썼다.` + fx(s, { stress: d.camp ? 5 : 3 });
    } }, { t: '거절한다', no: 1, f: s => { cmpMemAdd(s, x.cn, -0.5); return `${x.cn}의 ${d.camp ? '송캠프 초대' : '의뢰'}를 거절했다.`; } }];
  },
});
// 수정 요청: 가수의 곡 후보로 잡힌 곡을 고쳐 달라고 한다 (그 팀의 전담 프로듀서, 없으면 A&R)
const CMP_FIX = ['후렴을 더 세게', '도입부를 짧게', '브리지를 새로', '템포를 조금 빠르게', '후렴 앞을 비우게', '마지막 후렴에 전조를 넣게'];
E({
  id: 'cmp_fix', cat: '수정 요청', title: '수정 요청', tag: 'career', bg: 'sc/studio',
  cond: s => trackOn(s, 'composer') && !stageOff(s),
  init(s, d) { const z = cmpBy(s, d.u), y = z && z.st === 'rev' && !z.wt && cmpIn(s, z), n = y && y.g && npcBy(s, y.g); if (!n || cmpBar(s, z.co)) { d.skip = true; return; } const w = pdW(s, z.co, n.id), p = w && w.id !== 'me' && s.w.P[w.id] && wcoAlive(s, w.id) ? w.id : null, a = p ? null : cmpAnr(s, z.co); d.o = n.id; d.by = p ? `프로듀서 ${anrNm(s, p)}` : a ? `A&R ${a.name}` : 'A&R 담당자'; d.a = a ? a.id : null; d.w = U.pick(CMP_FIX); },
  text: (s, d) => { const z = cmpBy(s, d.u), n = npcBy(s, d.o); return z && n ? `${z.cn} ${josa(d.by, '이가')} ${n.n}에게 맞춰 ${josa(cmpQ(z), '을를')} ${d.w} 고쳐 달라고 한다.` : ''; },
  ch: (s, d) => {
    const z = cmpBy(s, d.u), y = z && cmpIn(s, z), a = s.people[d.a]; if (!y) return [{ t: '확인', f: () => '' }];
    return [
      { t: '고친다', h: '완성도 ↑ · 스트레스 ↑', f: s => { const q = Math.max(z.q, cmpDraw(lv(me(s), 'compose'), cmGet(s, z.c))); y.v = (y.v || 0) + q - z.q; const up = q > z.q; z.q = y.q = q; if (a) bond(s, a, 2); return `${josa(cmpQ(z), '을를')} ${d.w} 고쳤다. ${up ? '처음보다 나아졌다.' : '크게 달라지지는 않았다.'}` + fx(s, { stress: 4 }); } },
      { t: '그대로 두자고 한다', f: s => { cmpMemAdd(s, z.cn, -0.3); if (a) bond(s, a, -2); return `${josa(cmpQ(z), '은는')} 그대로 두기로 했다.`; } },
      { t: '곡을 뺀다', h: '곡은 보류가 됨', f: s => { const cn = z.cn; cmpHold(s, d.u, 1); cmpMemAdd(s, cn, -1); if (a) bond(s, a, -4); return `${cn}에서 ${josa(cmpQ(z), '을를')} 뺐다.`; } },
    ];
  },
});
// 아는 가수에게 곡 건네기 ('지원' 탭): 보류한 곡을 그 가수의 회사 팀장이 듣고, 통과하면 그 가수의 곡 후보로
function cmpPals(s, c) {
  const R = []; for (const n of s.npc.L) {
    if (!NPC_FANM[n.f] || !n.ag || n.ph === 'rest') continue; const x = (n.pi || []).map(id => s.people[id]).find(p => p && p.alive !== false && !p.hidden && ((p.aff || 0) >= 30 || ['딸', '아들'].includes(p.rel))); if (!x) continue;
    const k = waAg(s, n).k; if (!k || !wcoSlot(k) || !warOn(wcoSlot(k)) || !s.w.C[k] || cmpBar(s, k) || c && coStkScore(s, waStkG(s, n), c) == null) continue; R.push({ n, x, k });
  } return R.sort((a, b) => (b.x.aff || 0) - (a.x.aff || 0));
}
ACT_APPLY.push({
  id: 'cmp_give', cat: 'music', n: '아는 가수에게 곡 건네기', ic: '🎁', noAuto: true,
  show: s => trackOn(s, 'composer') && wOn(s) && cmpPals(s).length > 0, h: s => `보류한 곡 ${cmpL(s).filter(z => z.st === 'hold').length}곡`,
  ok: s => !s.army && !(s.cd.cmpGive > s.t) && cmpL(s).some(z => z.st === 'hold'), why: s => s.army ? '군 복무 중' : s.cd.cmpGive > s.t ? `${s.cd.cmpGive - s.t}개월 뒤` : '보류한 곡 없음',
  run: s => { fireEvent(s, 'cmp_give', {}); return ''; },
});
E({
  id: 'cmp_give', cat: '지원', title: '아는 가수에게 곡 건네기', tag: 'career', bg: 'sc/studio',
  cond: s => trackOn(s, 'composer'),
  text: (s, d) => { const z = d.u && cmpBy(s, d.u); return z ? `${josa(cmpQ(z), '을를')} 누구에게 건넬까?` : '어느 곡을 건넬까?'; },
  ch: (s, d) => {
    const z = d.u && cmpBy(s, d.u), no = { t: '그만둔다', no: 1, f: () => '' };
    if (!z) return cmpL(s).filter(y => y.st === 'hold').slice(-6).map(y => ({ t: cmpQ(y), h: `'${y.c}'`, f: s => { queueEv(s, 'cmp_give', 0, { u: y.u }, true); return ''; } })).concat([no]);
    return cmpPals(s, z.c).filter(e => !z.tr.includes(wcoSlot(e.k).n)).slice(0, 6).map(e => ({ t: e.n.n, h: `${wcoSlot(e.k).n} · ${e.x.name}`, f: s => cmpGive(s, z, e) })).concat([no]);
  },
});
function cmpGive(s, z, e) {
  const nm = wcoSlot(e.k).n, B = waStkBox(s, e.k), own = B.songs.filter(y => y.g === e.n.id), J = waBar(s, e.k, own, wcoSlot(e.k).t); if (z.st !== 'hold') return ''; s.cd.cmpGive = s.t + 3; bond(s, e.x, 2); z.tr.push(nm);
  if (z.q + U.normal(0, J.sd) < J.bar) return `${e.n.n}에게 ${josa(cmpQ(z), '을를')} 건넸지만 ${nm} A&R 팀장이 돌려보냈다.`;
  delete z.fx; Object.assign(z, { st: 'rev', co: e.k, cn: nm, at: s.t }); const y = cmpSong(s, z, wcoSlot(e.k).t); z.at = s.t; z.g = e.n.id;
  if (own.length >= STK_CAP) { const low = own.slice().sort((a, b) => a.v - b.v)[0]; low.g = ''; low.bump = s.t; } // 창고가 꽉 찼으면 값이 가장 낮은 곡이 미배정으로 (company.js coStkPlace와 같게)
  B.songs.push(Object.assign(y, { id: ++B.seq, at: s.t, g: e.n.id, v: z.q, up: (s.w.C[e.k].anr || []).find(Boolean) })); return `${josa(cmpQ(z), '이가')} ${nm} ${e.n.n}의 곡 후보가 됐다.`;
}

// 백과사전 (ui.js dxBox — 작곡가)
const CMP_SD = [
  ['곡이 가는 곳', '쓴 곡은 컨셉이 맞는 가수가 있는 기획사로 저절로 간다. 그 회사 A&R이 듣고 남기면 가수의 곡 후보가 되고, 앨범에 실리기로 정해지면 곡값을 받는다. 나온 뒤에는 그 곡의 실제 순위가 성적이 된다'],
  ['돌아온 곡', `떨어진 곡은 다음 회사로 간다. ${CMP.no}곳에서 떨어지거나 ${CMP.age / 12}년을 돌면 접는다. 플레이어가 맡았거나 다니거나 소속된 회사에는 보내지 않는다`],
  ['신인', `앨범에 ${CMP.new}곡이 실리기 전까지는 큰 회사일수록 곡을 잘 들어 주지 않는다`],
  ['심사 중 · 보류', '심사 중인 곡은 회수할 수 있다. 회수한 곡은 보류가 되어 다시 보낼 때까지 돌지 않고, 회수한 회사에는 다시 가지 않는다'],
  ['번 돈', `그 곡의 곡값과 저작권료를 더한 값이다. 수록곡의 곡값은 타이틀곡의 ${CMP.side * 100}%다. 다른 작곡가와 함께 쓴 곡은 절반, 작곡팀에 있으면 ${CMP.team * 100}%를 받는다`],
  ['지명 의뢰 · 송캠프', `중형 · 대형 기획사가 새 앨범을 준비하며 부른다. 평판이 높을수록, 그 회사 앨범에 곡이 실렸거나 A&R을 만나 둔 회사일수록 자주 온다. 송캠프는 대형 기획사만 연다. 맡은 곡도 A&R 팀장의 심사와 선곡을 거친다`],
  ['수정 요청', '고치면 한 번 더 써 보고 나은 쪽이 남는다. 곡을 빼면 그 회사의 의뢰가 줄어든다'],
  ['A&R 만나기', '한 달에 한 곳씩, 내 곡을 갖고 있거나 실은 적이 있는 회사부터 만난다'],
  ['곡 다듬기', '초안을 세 번 써 보고 가장 나은 것을 고른다'],
  ['새 컨셉 익히기', '숙련도가 가장 낮은 세 컨셉으로 쓴다. 숙련도가 세 배 빨리 오른다'],
  ['다른 작곡가와 협업', '아는 작곡가와 한 번씩 써 보고 나은 쪽을 고른다. 아는 작곡가가 없으면 새로 알게 된다'],
  ['작업 영상 올리기', `가끔 영상에 데모가 새어 나간다. 퍼진 곡은 쓸 수 없다`],
];

// ── ⑧ 자녀로 이어 할 때
// 부모의 곡 (family.js — 부모가 세계 사람이 된 뒤): 창고 · 앨범에 있는 곡은 세계 작곡가의 곡으로 그대로 남고, 보류 · 대기 중이던 곡은 좋은 두 곡까지 부모의 '다시 낼 곡'으로
function cmpCarry(s) {
  const t = s.tracks && s.tracks.composer; if (!t || !t.sg) return; const L = t.sg.filter(z => z.st === 'hold' || z.st === 'rev' && z.wt).sort((a, b) => b.q - a.q).slice(0, SG.max), by = actName(s, 'composer'); delete t.sg;
  if (wOn(s) && s.w.P[s.me] && L.length) (s.w.sgp = s.w.sgp || {})[s.me] = L.map(z => ({ u: z.u, cid: s.me, by, q: z.q, c: z.c, m: z.m, price: waPrice(Math.round(lv(me(s), 'compose')), z.m, 1, 'open', 2), src: 'open', b: Math.max(z.b, s.t - SG.age / 2), nx: s.t + 1, tr: [], title: z.title }));
}
// 세계에서 작곡가로 일하던 자녀가 플레이어가 됐다 (heir.js heirWork): 창고 · 만드는 앨범에 있던 그 사람의 곡을 목록으로
function cmpHeir(s) {
  const t = s.tracks.composer, L = [], add = o => L.push(Object.assign({ m: 0, b: s.t, tr: [], no: 0, cm: 0, got: 0 }, o)); if (!t || t.st !== 'active' || !wOn(s) || !wcoOn(s)) return;
  for (const k of waStkCos(s)) { const B = s.w.C[k].stk; if (B) for (const x of B.songs) if (x.cid === s.me) { if (x.u == null) x.u = sgNo(s); add({ u: x.u, title: x.title, c: x.c, q: x.q, m: x.m || 0, b: x.b != null ? x.b : s.t, st: 'rev', co: k, cn: wcoSlot(k).n, wt: 0, at: s.t, g: x.g || undefined }); } }
  for (const x of (s.w.sgp || {})[s.me] || []) add({ u: x.u != null ? x.u : sgNo(s), title: x.title || waTitle(s, x.c, []), c: x.c, q: x.q, m: x.m || 0, b: x.b, st: 'hold', tr: (x.tr || []).map(e => e[0]), no: (x.tr || []).length }); if (s.w.sgp) delete s.w.sgp[s.me];
  for (const n of s.npc.L) if (n.alb && n.alb.sg) n.alb.sg.forEach((g, i) => { if (g[1] === s.me) { const k = waAg(s, n).k; add({ u: sgNo(s), title: g[0], c: n.alb.c, q: g[3], st: 'out', co: k, cn: k && wcoSlot(k) ? wcoSlot(k).n : n.n, k: i ? 1 : 0, al: n.alb.id, o: n.id, an: n.n, f: n.f, bi: i, pd: 1 }); } });
  t.sg = L; for (const z of L.slice()) if (z.st === 'hold') cmpSend(s, z, s.t + 1);
}
