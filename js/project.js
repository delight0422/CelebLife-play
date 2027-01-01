'use strict';
// ───── 프로젝트 그룹 (v156, 12-4) ─────
// 같은 회사의 여러 그룹(과 솔로 가수)에서 멤버를 뽑아 새 이름으로 한 번만 활동한다: 앨범 한 장(앨범 제작 틀 그대로) → 활동 두 달 → 흩어진다
// 여기 있는 것: 내가 아이돌 멤버 · 회사 소속 솔로일 때(회사가 정하는 일이라 알림으로 온다), 버츄얼 아이돌의 회사 단체곡, 다른 직업이 만나는 프로젝트 그룹 앨범
// 내 회사가 만드는 프로젝트 그룹은 company.js (g.proj)

// ── 내가 뽑힐 때 ──
// 내 인기 · 실력이 좋을수록 잘 뽑힌다. 큰 회사일수록 자주 꾸린다. 한 번 하면 2년은 쉰다
// 아이돌은 활동기가 아니고 다음 앨범 준비 전일 때, 솔로는 다음 신곡까지 석 달 넘게 남았을 때만
const PROJ_P = 0.012;
function projTrack(s) {
  const I = s.tracks.idol, S = s.tracks.solo;
  if (I && I.st === 'active' && I.g) return 'idol';
  if (S && S.st === 'signed' && !S.withGroup) return 'solo';
  return '';
}
function projPickW(s) { const p = me(s); return U.clamp(0.4 + Math.log10(1 + totalFans(s)) / 8 + (Math.max(lv(p, 'vocal'), lv(p, 'rap'), lv(p, 'dance')) - 40) / 60 + (p.tal.star - 50) / 100, 0.3, 2); }
function projMonth(s, k, t) {
  const P = t.proj;
  // 활동 두 달 동안은 원래 일과 겹쳐 조금 더 지친다 (v379: 활동은 규모대로 1 · 2 · 2 · 3달)
  if (P) { const pm = P.promo || 2; if (P.rel && s.t <= P.rel + pm) addStress(s, 2); if (P.rel && s.t > P.rel + pm) { t.proj = null; addLog(s, `프로젝트 그룹 「${P.name}」 활동이 끝났다. 멤버들이 원래 자리로 돌아갔다.`, 'career'); } return; }
  const ag = AG[t.ag];
  if (!ag || s.army || s.hiatus || matRest(s) || hasQ(s, 'proj_call') || hasQ(s, 'proj_res')) return;
  if ((t.projT != null ? t.projT : -99) > s.t - 24 || t.months < 12) return;
  // v232: 솔로는 다음 신곡 준비가 이미 시작됐으면(신곡 회의가 잡힌 달부터 발매까지 nextRel이 99) 뽑히지 않는다. 예전에는 회의와 같은 달에 뽑혀서, 밀린다던 신곡이 그대로 나왔다
  const nx = cpCtr(s, 'me:' + k, k === 'idol' ? t.nextCb : t.nextRel); // v396: 회사 소속이면 활동 계획표의 다음 컴백까지
  if (k === 'idol' ? t.promo > 0 || t.alb || nx < 2 : t.alb || nx < 3 || nx >= 90) return;
  // 솔로는 그룹 멤버보다 덜 뽑힌다
  if (U.chance(PROJ_P * (0.5 + ag.tier * 0.5) * projPickW(s) * (k === 'idol' ? 1 : 0.4))) queueEv(s, 'proj_call', 0, { k });
}
// 같은 회사 다른 그룹의 멤버 · 솔로 가수 (v516: 세계에 실제로 있는 사람 — gig.js gigCoMates). 나보다 나이가 많으면 선배, 적으면 후배
function projMates(s, ag, name, k) {
  return gigCoMates(s, ag.n, k).map(([n, id]) => { const x = gigMember(s, n, { ok: r => r.id === id, rel: s.w.P[id].by < me(s).by ? '선배' : '후배', met: `${ag.n} 프로젝트 그룹 「${name}」`, aff: 35 }); if (x) { npcKnow(n); x.pg = { g: n.n, f: npcFans(n) }; } return x; }).filter(Boolean);
}
function projPpl(s, P) { return [me(s)].concat(P.mates.map(id => s.people[id]).filter(Boolean)); }
E({
  id: 'proj_call', cat: '회사 결정', title: '프로젝트 그룹', tag: 'career',
  init(s, d) {
    const t = s.tracks[d.k], ag = t && AG[t.ag];
    if (!ag || projTrack(s) !== d.k || t.proj || (d.k !== 'idol' && (t.alb || t.nextRel >= 90))) { d.skip = true; return; }
    d.name = newGroupName(s, 0); // v232: 프로젝트 그룹 이름에는 숫자를 붙이지 않는다 (숫자는 인원수라는 뜻인데 인원이 그때그때 다르다)
    d.mates = projMates(s, ag, d.name, U.int(2, 4)).map(x => x.id); if (d.mates.length < 2) { d.skip = true; return; } // v516: 회사에 같이할 사람이 모자라면 만들지 않는다
    const P = [me(s)].concat(d.mates.map(id => s.people[id])), L = TRENDS.filter(c => cAgeOK(s, P, c, 1));
    d.c = U.chance(0.5) && L.includes(s.trend) ? s.trend : U.pick(L.length ? L : TRENDS);
    //   v379: 회사가 규모를 정한다 (네 규모 다 — 기획-v372 18절). 원래 활동의 계약 안에 활동까지 끝나는 규모만 (일찍 재계약 · 그룹과 함께하는 솔로는 한도 없음)
    const rem = d.k === 'idol' ? (t.rn === 'early' ? null : (t.contract || 0) - (t.months || 0)) : t.withGroup ? null : (t.contract || 0) - (t.months || 0);
    d.sz = agSizeAuto(s, { ag: t.ag, tier: ag.tier, fans: projFans(s, d.k, t, d.mates), proj: true, rem, pm: true }); // 활동 달까지 계약 안에 (규모마다 — 켄고 검수)
    if (!d.sz) { for (const id of d.mates) if (!pBack(s.people[id])) delete s.people[id]; d.skip = true; }
  },
  text: (s, d) => {
    const t = s.tracks[d.k], M = d.mates.map(id => s.people[id]).filter(Boolean);
    return `${t.agN}에서 여러 그룹 멤버를 모아 프로젝트 그룹 ${josa(`「${d.name}」`, '을를')} 꾸린다. 회사가 나를 넣었다!\n\n멤버: 나${M.map(x => ` · ${x.name} (「${x.pg.g}」 ${x.rel})`).join('')}\n'${d.c}' 컨셉 ${d.sz ? albSzName(d.sz) : '앨범'} · ${d.sz ? `${albMonW(albLen(d.sz))} 뒤 발매 · 활동 ${albMonW(ALB_SIZE[d.sz].promo)}` : '활동 두 달'}\n\n그동안 ${d.k === 'idol' ? `「${t.g.name}」 컴백은` : '내 신곡은'} 프로젝트 활동이 끝난 뒤로 밀린다.`;
  },
  ch: (s, d) => [
    { t: '함께 해 본다', h: '다른 그룹 선후배와 가까워진다 · 내 팬과 원래 팬이 늘 수 있다', f: s => projJoin(s, d) },
    { t: '빠지고 싶다고 말해 본다', h: '회사가 들어줄지는 모른다', f: s => { if (U.chance(0.45)) { for (const id of d.mates) { const x = s.people[id]; if (x && !pBack(x)) delete s.people[id]; } return `회사가 이번엔 빼 주기로 했다. ${josa(`「${d.name}」`, '은는')} 다른 멤버로 꾸린다.`; } return '회사는 이미 정해진 일이라고 했다. ' + projJoin(s, d) + fx(s, { stress: 5 }); } },
  ],
});
// 참여: 회사가 앨범을 만든다 (소형은 대표, 중 · 대형은 전담 프로듀서). '자작곡 쓰기 · 가사 쓰기'도 그대로 통한다. 규모만큼 (5 · 5 · 6 · 7달) 뒤 발매
function projJoin(s, d) {
  const t = s.tracks[d.k], ag = AG[t.ag] || { tier: t.tier || 1 }, M = d.mates.map(id => s.people[id]).filter(Boolean), PP = [me(s)].concat(M);
  const P = { name: d.name, mates: M.map(x => x.id), c: d.c, at: s.t, k: d.k };
  const who = agProd(s, t.ag, P);
  const r = albNpc(s, { stg: 'idolg', fans: projFans(s, d.k, t, d.mates) /* v513 */, tier: ag.tier, rep: agPlan(t), sig: d.c, mem: M, cs: [d.c], ok: x => cAgeOK(s, PP, x, 1), boss: who.p, bossN: who.n, anr: agAnr(s, t.ag), my: !!t.subSong && has(me(s), 'compose'), lyr: !!t.subLyr && has(me(s), 'lyric'), size: d.sz || undefined });
  P.a = albKeep(s, r, true);
  //   v379: 규모 (P.sz) · 활동 달 (P.promo) — 원래 팀의 다음 앨범은 프로젝트 활동이 끝난 뒤로
  const Z = P.a.sz ? albSz(P.a.sz) : null, rel = P.a.sz ? albRelAt(P.a) - s.t : 3, pm = Z ? Z.promo : 2;
  P.sz = P.a.sz; P.promo = pm; P.ag = t.ag; // 만든 회사 (발매 때 그 회사 소속이 아니면 나오지 않는다)
  t.proj = P; t.projT = s.t;
  if (cpMe(s, 'me:' + d.k)) cpLate(s, cpMeH(s, 'me:' + d.k), rel + pm + 1); // v396: 원래 팀의 계획은 프로젝트가 끝난 뒤로
  if (d.k === 'idol') t.nextCb = Math.max(t.nextCb, rel) + pm + 1; else t.nextRel = Math.max(t.nextRel, rel) + pm + 1;
  for (const x of M) { meetAt(s, x, `프로젝트 그룹 「${d.name}」`, d.k, t.agN); bond(s, x, 3); }
  if (who.p && who.p.ind) meetAt(s, who.p, `프로젝트 그룹 「${d.name}」`, d.k);
  queueEv(s, 'proj_res', rel, { k: d.k }, true);
  return `프로젝트 그룹 「${d.name}」 활동을 시작했다. 연습실에서 처음 보는 선후배들과 합을 맞춘다.`;
}
// v278: 프로젝트 그룹의 팬 — 내 그룹(솔로면 내) 팬과 같이 한 멤버들의 원래 그룹 팬이 모인 만큼. 발매 때와, 그 뒤 주마다 음원 차트를 셈할 때 쓴다 (music.js chartNow)
function projFans(s, k, t, mates) { return Math.round((k === 'idol' ? groupFans(t.g) : totalFans(s)) * 0.35 + mates.map(id => s.people[id]).filter(Boolean).reduce((n, x) => n + (x.pg ? x.pg.f : 0), 0) * 0.35); }
// v278: 프로젝트 앨범 정산 — 발매 때(앨범 매출 + 첫 주 음원 매출)와 그 뒤 달마다(주별 음원 매출 — music.js chartPay) 같은 방식으로. 아이돌은 그룹 정산을 사람 수대로, 솔로는 회사 몫을 떼고 사람 수대로. 돌려주는 값: { pay 내가 받은 돈, bill 정산서(아이돌만) }
function projPay(s, k, t, rev, M, n) {
  if (k === 'idol') return { pay: memberIncome(s, t, rev, '프로젝트 앨범 정산', n, M), bill: rev > 0 ? t.lastBill : null };
  const pay = Math.round(rev * (1 - (t.cut || 0.5)) / n);
  // v259: 같이 한 사람들도 같은 몫
  if (pay > 0) { earn(s, pay, '프로젝트 앨범 정산', k); for (const x of M) ernAdd(s, x, pay); }
  return { pay, bill: null };
}
// 한 장 성적: 멤버들의 실력 · 각자 원래 팬이 모인 만큼 · 곡. 잘되면 내 팬과 원래 그룹 팬이 늘고, 멤버들과 가까워진다
// v278: 음원 차트는 주 단위로 — 여기서는 첫 주 순위 · 첫 주 음악방송 1위 · 앨범 매출과 첫 주 음원 몫만 정한다. 나머지 일곱 주는 달마다 내 곡처럼 돈다 (music.js chartMonth — 곡 기록의 pj)
function projRelease(s, t, P) {
  const p = me(s), M = P.mates.map(id => s.people[id]).filter(Boolean), PP = [p].concat(M), ag = AG[t.ag] || { tier: t.tier || 1 }, a = P.a, k = P.k;
  const g = { name: P.name, members: M.map(x => x.id), pos: assignIdolPos(s, PP.map(x => x.id)), tw: 30, star: Math.round(PP.reduce((n, x) => n + x.tal.star, 0) / PP.length) };
  const fans = projFans(s, k, t, P.mates);
  const cf = cFit(s, P.c, PP, 2);
  const sc = songScore(s, { perf: cPerf(groupPower(s, g), cf), q: a.q, fans, tier: 0, trend: P.c === s.trend, bonus: SC_B.idol + 2 + (g.star - 50) * 0.12 /* v375: 회사 크기와 상관없이 */ + cScoreB(cf) });
  // v223: 순위는 화력으로 · v278: 주 단위 — peak는 첫 주 순위, wins는 첫 주 음악방송 1위 (유행을 바꾸는지는 예전처럼 굴리지 않는다)
  const ck = chartStart(s, { job: 'idol', title: a.title, who: P.name, sc, fans, pj: { k, pm: P.mates, tier: t.tier || 0 }, side: chartSide(a) }), peak = ck.peak; // v380: 수록곡도
  const sw = showStart(s, ck, fans, null), wins = sw.w;
  chartJudge(ck.e, t.tier || 0, false, wins, 0);
  //   v379: 규모 (P.sz): 판정 · 수록곡 배수 (디지털 싱글은 실물 없음) · 한 장 값 · 성공 팬 배수 (줄어드는 배수는 바로 · 더 느는 몫은 판매를 센 뒤에 — 내 팬 · 원래 그룹 팬도 그 몫만큼). 단발이라 실패 이탈 · 정규 간격 · 명반은 없다
  const R = a.sz ? albRes(a.sz, sc, a.q0 != null ? a.q0 : a.q, a.side != null ? a.side : null, false, null, s.t) : null;
  if (R) R.gp = null;
  let G = Math.max(0, tierGain(fanGainRaw(sc, fans, 1.1, starCap(g.star, 'kr')), ag.tier)); // v375: 회사 크기는 팬 느는 속도로
  const AGn = R ? myAlbGain(R, G) : null; if (AGn) G = AGn.g; // 켄고 검수: 디지털 싱글 0.75배 · 수록곡이 부실하면 줄어드는 몫
  // 내 팬: 그룹 안에서 나를 좋아하는 몫 (아이돌 앨범과 같은 식). 원래 그룹에는 프로젝트 팬의 일부가 넘어온다
  const share = U.clamp(0.3 + ((p.tal.looks * 0.4 + p.tal.star * 0.3 + Math.max(lv(p, 'vocal'), lv(p, 'rap')) * 0.15 + lv(p, 'dance') * 0.15) - 45) / 80, 0.12, 0.85) * 3 / PP.length;
  let my = Math.round(G * share * myRoom(s, 'kr')), spill = k === 'idol' ? Math.round(G * 0.3) : 0;
  s.fans.kr += my;
  if (spill) t.g.f.kr = U.clamp(t.g.f.kr + spill, 0, FANCAP.kr);
  const albums = Math.round(fans * U.fl(0.2, 0.35) * 1.5 * (R ? myAlbSaleM(R) : 1)), pr = R ? myAlbPrice(R) : 14000;
  // v254: 순위 몫은 아이돌 컴백 · 밴드와 같은 곡선 (music.js chartRev) · v278: 발매 때는 첫 주 몫만 (chartWkRev) — 나머지 주는 달마다
  //   v380: 수록곡 첫 주 몫 (b1)도 같은 정산에
  const w1 = chartWkRev(peak), b1 = ck.bs1, rev = albums * pr + w1 + b1;
  const pay = projPay(s, k, t, rev, M, PP.length).pay;
  //   v379: 성공 팬 배수는 판매를 센 뒤에 (내 팬 · 원래 그룹 팬도 그 몫만큼)
  if (AGn) { const gx = AGn.gx; if (gx > 0) { const y = Math.round(gx * share * myRoom(s, 'kr')), sp = k === 'idol' ? Math.round(gx * 0.3) : 0; G += gx; my += y; s.fans.kr += y; if (sp) { spill += sp; t.g.f.kr = U.clamp(t.g.f.kr + sp, 0, FANCAP.kr); } } }
  if (k === 'idol') chartRel1(ck.e, rev > 0 ? t.lastBill : null, pay, albums * pr, w1, '앨범', b1);
  else { ck.e.pay = 1; ck.e.rev = w1 + b1; ck.e.mine = ck.e.my = rev > 0 ? Math.round(pay * (w1 + b1) / rev) : 0; }
  const wrote = albRoyalty(s, a, sc, k).txt;
  for (const x of M) { bond(s, x, sc >= 65 ? 6 : 3); x.pg.f = Math.round(x.pg.f + G * 0.15); }
  // v278: 이 곡으로 는 팬(내 그룹 · 멤버들의 원래 그룹)까지 넣은 수 — 다음 달에 '갑자기 유명해졌나'를 볼 때 이 곡이 모은 팬을 빼고 본다 (내 아이돌 곡과 같다)
  ck.e.f = projFans(s, k, t, P.mates);
  cmGain(s, P.c, 3);
  const F = [{ z: (groupPower(s, g) - 45) / 18, g: ['처음 모인 멤버들인데 합이 좋다', '각 그룹 에이스가 모인 무대답다'], b: ['급하게 모인 티가 난다', '멤버끼리 아직 어색하다'] }, RX.q(a.q), RX.fans(fans, G), RX.trend(P.c === s.trend), RX.cf(cScoreB(cf)), { z: (g.star - 50) / 25, g: ['멤버들 얼굴이 화면을 꽉 채운다'], b: ['눈에 확 띄는 멤버가 없다'] }];
  const card = songCardMake({ alb: true, fq: fans, t: a.title, by: P.name, peak, wins, fans: [['프로젝트 팬', G], ['내 팬', my]].concat(spill ? [[`「${t.g.name}」 팬`, spill]] : []), pay }, F, sc, P);
  if (a.mk) card.mk = a.mk;
  // v278: 주별 차트 기록(s.chart)과 이 카드를 잇는 열쇠. 1위 발표 장면은 첫 주 음악방송 그대로 (1위를 했거나 후보였을 때 — 내 아이돌 곡과 같다)
  card.cid = ck.e.id;
  chartBsRec(card, ck.e); // v380: 곡마다 첫 주 순위 · 음원 몫
  if (typeof liveStage === 'function') card.live = liveStage({ k: 'idol', place: '음악방송', t: a.title, g: P.name, fd: '', c: P.c, cos: 'project', sx: liveSx(PP), mem: PP.map(x => [x.id === s.me ? actCall(s, k) : callName(x.name), (g.pos[x.id] || '').split(' · ')[0]]), mi: 0,
    z: { perf: F[0].z, q: F[1].z, fans: F[2].z, trend: F[3].z, tw: -0.4, cf: F[4].z, star: F[5].z, me: (Math.max(lv(p, 'vocal'), lv(p, 'rap'), lv(p, 'dance')) * 0.6 + p.tal.star * 0.4 - 45) / 18 }, sc, wins, cand: wins > 0 || !!sw.near, debut: false, key: true, rv: !wins && sw.near ? showRival(s, sw, P.name) : '' });
  addWork(s, { type: '프로젝트 앨범', title: a.title, by: P.name, sc, pay, note: chartText(peak) + (wins ? ` · 음악방송 1위 ${wins}회` : ''), card, sz: R ? R.sk : undefined, ev: R ? Math.round(R.aev) : undefined, jd: R ? R.jd : undefined, al: R ? albums : undefined });
  (t.projs = t.projs || []).push({ name: P.name, y: calY(s), sc: Math.round(sc), peak, cid: ck.e.id, sz: R ? R.sk : undefined });
  P.rel = s.t;
  return { sc, peak, wins, G, my, spill, pay, wrote, card, albums, wk1: 1, hx: ck.e.x1, cn: ck.cn, sz: R ? R.sk : undefined, jd: R ? R.jd : undefined, promo: P.promo || 2, bs: chartBsWk1(ck.e) };
}
E({
  id: 'proj_res', cat: '앨범 성적', title: '프로젝트 그룹 성적표', tag: 'career', keepPop: true,
  plio: (s, d) => typeof plioSong === 'function' ? plioSong(s, d, d.k) : null,
  live: (s, d) => d.card && d.card.live,
  init(s, d) {
    const t = s.tracks[d.k], P = t && t.proj; if (!P || !P.a || P.rel) { d.skip = true; return; }
    if (P.ag && (t.ag !== P.ag || t.st !== (d.k === 'idol' ? 'active' : 'signed'))) { t.proj = null; addLog(s, `회사를 나와 프로젝트 그룹 「${P.name}」 앨범은 나오지 않게 됐다.`, 'career'); d.skip = true; return; } // v379: 만든 회사를 나왔으면 (켄고 검수)
    d.r = projRelease(s, t, P); d.card = d.r.card; d.name = P.name; d.title = P.a.title; d.c = P.c; d.mates = P.mates.slice(); },
  // v172 시안: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 숫자는 토스트로
  html: (s, d) => d.card && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.proj_res.news(s, d)) : '',
  news(s, d) {
    const r = d.r, M = d.mates.map(id => s.people[id]).filter(Boolean), A = `프로젝트 그룹 ${d.name}`, ts = [];
    if (r.my) ts.push(['⭐', `내 팬 ${sgnFans(r.my)}`, r.my >= 0 ? 'g' : 'b']);
    if (r.spill && s.tracks.idol && s.tracks.idol.g) ts.push(['💜', `${s.tracks.idol.g.name} 팬 ${sgnFans(r.spill)}`, 'g']);
    if (r.wrote) ts.push(['✍️', r.wrote, 'g']);
    const BN = chartBsNews(r.peak, r.bs); ts.push(...myAlbTs(r), ...BN.ts); // v379: 규모 · 앨범 평가 · v380: 수록곡 차트
    if (r.pay > 0) ts.push(['💰', `정산금 +${fmtWon(r.pay)}`, 'g']);
    if (M.length) ts.push(['🤝', `${josa(M.map(x => x.name).join(' · '), '과와')} 많이 가까워졌다`, 'g']);
    // v278: 주 단위 차트 — 기사는 첫 주 성적으로 (r.wk1. 예전 저장에서 이미 떠 있던 창은 예전 그대로)
    return { who: A, what: r.sz ? (r.sz === 'ds' ? albSzName(r.sz) : `${albSzName(r.sz)} 타이틀곡`) : '앨범 타이틀곡', t: d.title, c: d.c, peak: r.peak, wk1: r.wk1 ? 'idol' : undefined, gc: r.wk1 ? 1 : 0, hx: r.hx, ww: r.wk1 ? 1 : 0, cn: r.cn, wins: r.wins, show: true, albums: r.albums, bs: BN.t, bsc: BN.c, sc: r.sc, tier: (s.tracks[d.k] || {}).tier || 0,
      end: `${josa(A, '은는')} ${albMonW(r.promo || 2)} 동안 활동한 뒤 흩어진다.`, pl: typeof plioSong === 'function' ? plioSong(s, d, d.k) : null, ts };
  },
  text: (s, d) => { const M = d.mates.map(id => s.people[id]).filter(Boolean); return `프로젝트 그룹 「${d.name}」 「${d.title}」 ('${d.c}' 컨셉)\n\n앨범 ${d.r.albums.toLocaleString()}장 · 내 팬 ${sgnFans(d.r.my)}${d.r.spill ? ` · 「${s.tracks.idol.g.name}」 팬 ${sgnFans(d.r.spill)}` : ''}${d.r.wrote ? `\n\n${d.r.wrote}` : ''}\n\n두 달 활동한 뒤 흩어진다. ${M.length ? `${josa(M.map(x => x.name).join(' · '), '과와')} 많이 가까워졌다.` : ''}`; },
  ch: (s, d) => [{ t: '확인', f: () => `프로젝트 그룹 「${d.name}」 「${d.title}」 ${d.r.wk1 ? chartText1(d.r.peak) : chartText(d.r.peak)}.` }],
});
// 직업 창 한 줄: 지금 하는 프로젝트 그룹, 또는 지난 프로젝트 그룹들
function projInfoRow(s, t) {
  const P = t.proj;
  if (P) return ['프로젝트 그룹', `「${P.name}」 · ${P.sz ? `${albSzName(P.sz)} · ` : ''}${P.rel ? '활동 중' : P.a && P.sz ? albStageW(s, P.a) : '앨범 준비 중'} · ${projPpl(s, P).slice(1).map(x => x.name).join(' · ')}`]; // v379: 규모 · 단계
  return (t.projs || []).length ? ['프로젝트 그룹', t.projs.map(x => `「${x.name}」 ${x.y}`).join(' · ')] : null;
}

// ── 버츄얼 아이돌: 회사 단체곡 ──
// 개인 오리지널 곡과 따로 1~2년에 한 번쯤: 동기 전원(가끔 선배까지)이 같이 부른다. 동기 · 선배와 가까워지고 구독자가 조금 는다
function viUnitMonth(s, t) {
  if (vuMe(s)) return; // v398: 회사의 반기 계획대로 나온다 (vtunit.js). 세계가 없는 저장에서만 예전처럼
  if (t.months < 12 || t.alb || hasQ(s, 'vi_song') || hasQ(s, 'vi_unit') || t.unit) return;
  if (t.unitT == null) { t.unitT = s.t + U.int(6, 18); return; }
  if (t.unitT > s.t) return;
  const ag = viAgOf(t), all = U.chance(0.35) && viSeniors(s, t).length, P = [me(s)].concat(viMates(s, t), all ? viSeniors(s, t).slice(0, 4) : []);
  const L = TRENDS.filter(x => cAgeOK(s, P, x, 1)), c = U.chance(0.5) && L.includes(s.trend) ? s.trend : U.pick(L.length ? L : TRENDS);
  const r = albNpc(s, { tier: ag.tier || 1, rep: ag.plan != null ? ag.plan : 50, sig: null, mem: [], cs: [c], ok: x => cAgeOK(s, P, x, 1), boss: { sd: 8 }, bossN: t.corpN || '회사', anr: { sd: 8 }, anrN: 'A&R팀', out: 0.3, size: 'ds', len: 3 }); // v379: 단체곡은 한 곡 (디지털 싱글 · 만드는 기간은 석 달 그대로)
  t.unit = { a: albKeep(s, r, true), all: !!all, ids: P.slice(1).map(x => x.id), c };
  queueEv(s, 'vi_unit', 3, {}, true);
  addLog(s, `${t.corpN}에서 ${all ? '회사 전체' : `${t.gen}기 동기`} 단체곡 제작에 들어갔다. ('${c}' 컨셉)`, 'career');
}
E({
  id: 'vi_unit', cat: '회사 결정', title: '단체곡 발매', tag: 'career',
  cond: s => viOn(s) && viT(s).st === 'active',
  init(s, d) {
    if (d.vu) { const v = d.vu; Object.assign(d, { title: v.ti, all: false, c: v.c, ids: v.ids, sc: v.sc, gain: v.gain, peak: v.pk, wk1: 1, ck: v.ck }); return; } // v398: 발매한 달에 이미 셈했다 (vtunit.js vuRel — 구독자도 그때)
    const t = viT(s), U0 = t.unit; if (!U0) { d.skip = true; return; }
    const p = me(s), X = U0.ids.map(id => s.people[id]).filter(x => x && x.vi), subs = t.subs + X.reduce((n, x) => n + x.vi.subs, 0);
    d.title = U0.a.title; d.all = U0.all; d.c = U0.c; d.ids = X.map(x => x.id); d.mk = U0.a.mk;
    d.sc = U.clamp(songTop(lv(p, 'vocal') * 0.3 + X.reduce((n, x) => n + lv(x, 'vocal'), 0) / Math.max(1, X.length) * 0.2 + U0.a.q * 0.35 + Math.log10(1 + subs) * 3.2 + U.normal(0, 6) + 4), 0, 100); // v282: 85점 넘는 몫은 절반 (music.js songTop)
    // 곡이 묻혀도 같이 부른 사람들의 구독자가 조금은 넘어온다
    d.gain = Math.round(Math.max(0, fanGainRaw(d.sc, t.subs, 0.5)) * 0.35 + X.reduce((n, x) => n + x.vi.subs, 0) * U.fl(0.002, 0.006));
    // v280: 주 단위 차트 — d.peak는 발매 첫 주 순위다 (music.js sChartStart: 함께 부른 사람들의 구독자를 합한 수로 8주 내내). 순위는 여기서 한 번만 정한다 (vidol.js viSongRank)
    const ck = sChartStart(s, { k: 'vunit', title: d.title, who: '단체곡', wl: `${t.corpN} 버츄얼 아이돌`, nm: t.corpN, sc: d.sc, fans: subs, tier: viAgOf(t).tier || 0 });
    d.peak = ck.peak; d.wk1 = 1; d.ck = ck.e.id;
    t.unit = null; t.unitT = s.t + U.int(12, 24);
  },
  html: (s, d) => d.mk ? `<div class="m-text">${rich(EVENTS.vi_unit.text(s, d))}</div>` + albBannerHTML(d.mk) : '',
  text: (s, d) => { const t = viT(s), X = d.ids.map(id => s.people[id]).filter(Boolean); return `${t.corpN} ${d.all ? '소속 버츄얼 아이돌' : `${t.gen}기 동기`} 단체곡 ${josa(`「${d.title}」`, '이가')} 나왔다. 함께 부른 사람: 나 · ${X.map(viName).join(' · ')}\n\n${viSongRank(d)}${viSubTxt(d.gain)}`; },
  ch: (s, d) => [{ t: '확인', f: s => { const t = viT(s); if (!d.vu) t.subs += d.gain; for (const id of d.ids) { const x = s.people[id]; if (x && x.vi) { bond(s, x, 3); if (!d.vu) x.vi.subs = Math.round(x.vi.subs * 1.03); } } jpopWork(s, 'vidol', d.sc); addCatalog(s, d.title, '가창', d.sc, 0.12, 'vidol'); const rk = viSongRank(d); addWork(s, Object.assign({ type: '단체곡', title: d.title, by: t.corpN, sc: d.sc, note: chartText(d.peak) }, d.ck ? { ck: d.ck } : null)); useSkill(s, me(s), 'vocal', 1); return `단체곡 「${d.title}」 발매. ${rk}.`; } }],
});

// ── 다른 직업이 만나는 프로젝트 그룹 앨범 ──
// 프로듀서 의뢰 · A&R 심사 · 작곡가 공모의 가수가 가끔 프로젝트 그룹이다 (여러 그룹에서 모인 멤버들)
const PROJ_ART_P = 0.08;
function projArtist(s, a, p) { if (!U.chance(p != null ? p : PROJ_ART_P)) return a; return Object.assign(a, { name: newGroupName(s, 0), kind: '프로젝트 그룹' }); }
