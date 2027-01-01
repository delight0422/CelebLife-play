'use strict';
// ═══════ v514 세계의 페스티벌 (12-4 음악 ① — 기획-v514.md) ═══════
// 사용자 (2027-01-01): "코첼라/락 페스티벌 같은 건 지금 없음? 지역 공연이랑 딱히 다를 건 없어서 명성만 높여서 만들어도 큰 문제 없을 거 같은데"
//   국내 넷 (music.js BAND_FESTS)과 해외 둘 (FEST_AB)이 해마다 그 달에 열리고, 세계의 실제 밴드 · 솔로 가수 · 그룹이 선다. 세계 팀은 선 기록만 남는다 (팬은 그대로 — 단독 공연과 같게, venue.js vnWMonth)
//   크기는 모두 '밴드 팬' 눈금으로 견준다 (festEq — 분야마다 팬 눈금이 다르다: npc.js NPC_FANM)
//   기록: s.w.ft = { 이름: [[해, [[번호, 이름, 분야] …]] …] } (무대 차례 — 맨 끝이 마지막 순서) · 팀 n.fsv = [달 (venue.js vnMt), 이름, 마지막 순서면 1]
//   플레이어: 밴드는 국내 섭외 (INBOX.band_fest)를 그대로 쓰고, 솔로 가수의 국내 섭외와 밴드 · 솔로의 해외 초청은 INBOX.fest_inv → fest_play
const FEST_AB = [
  { n: '선셋 데저트 페스티벌', ab: 'us', m: 3, mult: 2.6, minF: 1.2e5, topF: 2e6, p: 0.6, ramp: 1, big: 1 },
  { n: '그린 밸리 록 페스티벌', ab: 'jp', m: 7, mult: 2.2, minF: 8e4, topF: 1.5e6, p: 0.6, ramp: 1, big: 1 },
];
// 분야마다 설 수 있는 자리 수 (해외는 한국 팀에게 돌아오는 자리)
const FEST_Q = { '숲속 뮤직 캠프': { band: 5, solo: 3 }, '바다 음악축제': { band: 5, solo: 3, idolg: 1 }, '한여름 록 페스티벌': { band: 8, solo: 2, idolg: 1 }, '도시의 밤 페스티벌': { band: 5, solo: 4, idolg: 2 }, '선셋 데저트 페스티벌': { band: 1, solo: 1, idolg: 2 }, '그린 밸리 록 페스티벌': { band: 2, solo: 1, idolg: 1 } };
//   keep 남기는 해 · ab 그 나라 팬이 이만큼이면 국내 팬이 모자라도 초청 · solo 솔로가 얻는 팬의 배수 (밴드에서 내 팬이 느는 몫과 같게) · fee 솔로 출연료의 배수 (밴드 전체 몫이 아니라 한 사람과 연주 팀)
const FEST = { keep: 5, ab: 5e4, solo: 0.35, fee: 0.4 };
function festAll() { return BAND_FESTS.concat(FEST_AB); }
function festBy(n) { return festAll().find(x => x.n === n) || null; }
function festWh(x) { return x.ab === 'us' ? '미국' : x.ab === 'jp' ? '일본' : '국내'; }
// 밴드 팬 눈금으로 본 팬 수 (f 분야)
function festEq(f, fans) { return fans / (NPC_FANM[f] || 1) * NPC_FANM.band; }
// 그 페스티벌에 맞는 크기인가 (0~1): 문턱을 갓 넘으면 낮고, 너무 크면 작은 페스티벌이 부르기 어렵다 (music.js bandFestP도 쓴다)
function festFit(x, f) {
  if (f < x.minF) return 0;
  return (x.ramp ? 0.4 + 0.6 * Math.min(1, Math.log10(f / x.minF) / x.ramp) : 1) * (x.big || f <= x.topF * BAND_FEST_BIG ? 1 : Math.pow(x.topF * BAND_FEST_BIG / f, BAND_FEST_BIGP));
}
// 그해의 무대 차례를 정한다 (한 해에 한 번 — 세계 번호 · 해로 정한 자기 난수). 국내는 한 팀이 한 해에 한 곳
function festRun(s, x) {
  const y = calY(s), W = s.w.ft || (s.w.ft = {}), H = W[x.n] || (W[x.n] = []), l = H[H.length - 1]; if (l && l[0] === y) return l;
  const no = new Set(); for (const z of festAll()) if (z !== x && (z.m === x.m || !z.ab && !x.ab)) { const h = W[z.n], e = h && h[h.length - 1]; if (e && e[0] === y) for (const q of e[1]) no.add(q[0]); } // 국내는 한 해에 한 곳 · 한 달에 한 무대
  const L = npcSeeded(`${s.w.id}:fest:${x.n}:${y}`, () => {
    const out = [];
    for (const f in FEST_Q[x.n]) {
      const C = s.npc.L.filter(n => n.f === f && n.ph !== 'rest' && n.disc && n.disc.length && !no.has(n.id) && U.chance(U.clamp(x.p * (0.6 + (n.pop || 0) / 100 * 0.8) * festFit(x, festEq(f, npcFans(n))), 0, 0.95)));
      for (let i = FEST_Q[x.n][f]; i > 0 && C.length; i--) out.push(C.splice(U.int(0, C.length - 1), 1)[0]);
    }
    return out.sort((p, q) => festEq(p.f, npcFans(p)) - festEq(q.f, npcFans(q)));
  });
  const r = [y, L.map(n => [n.id, n.n, n.f])]; L.forEach((n, i) => { n.fsv = [vnMt(s), x.n, i === L.length - 1 ? 1 : 0]; });
  H.push(r); while (H.length > FEST.keep) H.shift();
  return r;
}
function festWMonth(s) { if (!wOn(s) || !npcOn(s)) return; for (const x of FEST_AB.concat(BAND_FESTS)) if (x.m === calM(s)) festRun(s, x); } // 달마다 (game.js tick)
// 플레이어의 팀이 그 차례에 들어간다 (크기 차례로): d.ln 그날 선 팀 이름들 · d.li 플레이어의 차례
function festJoin(s, d, nm, f, eq) {
  const x = festBy(d.from); if (!x || !wOn(s) || !npcOn(s)) return;
  const L = festRun(s, x)[1]; if (L.some(e => e[0] === s.me)) return;
  const v = e => { const n = npcBy(s, e[0]); return n ? festEq(n.f, npcFans(n)) : 0; }; let i = 0; while (i < L.length && v(L[i]) <= eq) i++;
  L.splice(i, 0, [s.me, nm, f]); d.ln = L.map(e => e[1]); d.li = i;
  if (i === L.length - 1 && i > 0) { const n = npcBy(s, L[i - 1][0]); if (n && n.fsv && n.fsv[1] === x.n) n.fsv[2] = 0; }
}
function festLineW(d) { return d.ln && d.ln.length > 1 ? `무대 차례: ${d.ln.map((n, i) => i === d.li ? `「${n}」` : n).join(' · ')}${d.li === d.ln.length - 1 ? '. 마지막 순서를 맡았다.' : ''}` : ''; }

// ── 플레이어의 섭외 ──
// 잡아 둔 해외 · 솔로 페스티벌 (j 직업) · 그달에 잡힌 무대가 있나
function festQ(s, j) { return s.queue.filter(q => q.id === 'fest_play' && q.d && q.d.j === j); }
function festBusy(s, j, m) { return festQ(s, j).some(q => q.d.m === m) || j === 'band' && s.queue.some(q => q.id === 'band_fest_play' && q.d && q.d.festM === m); }
function festMyF(s, j) { return j === 'band' ? s.tracks.band.b.f : festEq('solo', totalFans(s)); }
// 1월: 해외 초청 · 3월부터: 솔로 가수의 국내 섭외 (밴드의 국내 섭외는 music.js bandFestPlan). 한 해에 한 번씩 정한다
function festAskM(s, t, j) {
  const y = calY(s), m = calM(s); if (s.army || s.hiatus || s.ill || matRest(s) || !wOn(s) || !npcOn(s) || (j === 'band' ? !t.b || t.b.mz != null : !t.rel || t.withGroup)) return;
  if (t.fabY !== y && m < 2) {
    t.fabY = y; const F = festMyF(s, j);
    for (const x of FEST_AB) { const lf = s.fans[x.ab] || 0, k = Math.max(festFit(x, F), lf >= FEST.ab ? 0.4 + 0.6 * Math.min(1, Math.log10(lf / FEST.ab)) : 0); if (k && U.chance(U.clamp(x.p * U.clamp(offerPopM(s, j), 0.2, 1.3) * k, 0, 0.95))) festSend(s, j, [festOf(s, j, x)]); }
  }
  if (j === 'solo' && t.festSY !== y && m >= BAND_FEST_ASK_M) {
    t.festSY = y; const F = festMyF(s, j), L = BAND_FESTS.filter(x => x.m - m >= 2 && !festBusy(s, j, x.m) && U.chance(U.clamp(x.p * U.clamp(offerPopM(s, j), 0.2, 1.3) * festFit(x, F), 0, 0.95))).map(x => festOf(s, j, x));
    if (L.length) festSend(s, j, L);
  }
}
function festOf(s, j, x) { const F = festMyF(s, j), up = !x.ab && F >= x.topF ? 1 : 0, fee = j === 'band' ? bandFestFee(s.tracks.band, x, up) : Math.round(bandFestFee({ b: { f: F } }, x, up) * FEST.fee / 1e4) * 1e4; return { n: x.n, m: x.m, mult: x.mult * (up ? 1.3 : 1), up, fee, ab: x.ab }; }
function festSend(s, j, L) { const o = L[0]; sendMsg(s, 'fest_inv', { from: L.length > 1 ? `페스티벌 ${L.length}곳` : o.n, title: o.ab ? `${festWh(o)} 페스티벌 초청` : L.length > 1 ? `여름 페스티벌 섭외 ${L.length}곳` : `${o.m + 1}월 페스티벌 섭외`, months: Math.max(1, Math.max(...L.map(z => z.m)) - calM(s) - 1), d: { j, L } }); }
function festPayW(s, j, fee) { if (j === 'band') return bandFestMyW(s, s.tracks.band, fee); const f = Math.round(fee * coldPayM(s, 'solo')), my = soloShare(s.tracks.solo, f); return my === f ? `출연료 ${fmtWon(f)}` : `출연료 ${fmtWon(f)} 가운데 내 몫 ${fmtWon(my)}`; }
function festOnJ(s, j) { const t = s.tracks[j]; return j === 'band' ? trackOn(s, 'band') && !!t.b : soloOn(s); }
INBOX.fest_inv = {
  ic: '🎪',
  text: (s, m) => {
    const L = m.d.L, o = L[0], j = m.d.j; if (!festOnJ(s, j)) return '지금은 그 활동을 하고 있지 않다.'; const w = j === 'band' ? `밴드 「${s.tracks.band.b.name}」` : `가수 ${actName(s, 'solo')}`;
    if (o.ab) return `${festWh(o)}의 대형 페스티벌 「${o.n}」에서 ${josa(w, '을를')} 초청하고 싶다고 한다. ${o.m + 1}월 무대 · ${festPayW(s, j, o.fee)}.\n\n관객 대부분이 처음 보는 사람들이다.`;
    return `${L.length > 1 ? `올여름 페스티벌 ${L.length}곳에서` : `「${o.n}」에서`} ${josa(w, '을를')} 섭외하고 싶다고 한다.${L.length > 1 ? ' 올해는 이 가운데 한 곳에만 설 수 있다.' : ''}\n\n` + bandFestSort(L).map(z => `· 「${z.n}」 — ${z.m + 1}월 첫 주말 · ${z.up ? '해가 진 뒤 메인 무대' : '낮 무대'} · ${festPayW(s, j, z.fee)} · ${bandFestSizeW(z.n)}`).join('\n');
  },
  ch: (s, m) => {
    const j = m.d.j, L = bandFestSort(m.d.L), many = L.length > 1;
    return L.map(o => ({ t: many ? `「${o.n}」 ${o.m + 1}월 ${o.up ? '메인 ' : ''}무대에 선다` : '나간다', h: many ? `${festPayW(s, j, o.fee)} · ${bandFestSizeW(o.n)}` : '', ok: s => festOnJ(s, j) && !s.army && !s.hiatus && !matRest(s) && calM(s) <= o.m && !festBusy(s, j, o.m),
      f: s => { queueEv(s, 'fest_play', o.m - calM(s), { j, from: o.n, m: o.m, fee: o.fee, mult: o.mult, up: o.up, ab: o.ab }, true); return `「${o.n}」 ${o.m + 1}월 ${o.up ? '메인 ' : ''}무대에 서기로 했다.${many ? ' 다른 곳의 섭외는 정중히 거절했다.' : ''}`; } })).concat([{ t: many ? '모두 거절한다' : '거절한다', no: 1, f: () => many ? `페스티벌 ${L.length}곳의 섭외를 모두 거절했다.` : `「${L[0].n}」 ${L[0].ab ? '초청을' : '섭외를'} 거절했다.` }]);
  },
};
// 무대: 점수는 밴드 페스티벌과 같은 식 (music.js bandFestPlay). 해외는 그 나라 팬이 늘고, 잘하면 대중 호감도가 크게 오르고 반응이 나쁘면 (50점 아래) 떨어진다
function festPlay(s, d) {
  const j = d.j, t = s.tracks[j], p = me(s), mk = d.ab || 'kr';
  if (j === 'band') {
    bandFestPlay(s, d); if (d.ab) { const v = Math.round(d.g * FEST.solo * myRoom(s, mk)); if (mk !== 'kr') { s.fans.kr -= d.my; d.my = v; s.fans[mk] += v; } }
  } else {
    const pw = soloScore(s, t.type), raw = pw + 20 - coldSc(s, 'solo'), mu = U.clamp(raw, 0, 100), sc = U.clamp(raw + U.normal(0, 8), 0, 100), F = totalFans(s);
    d.sc = sc; d.my = d.gain = Math.max(50, Math.round(bandFestBase(sc, mu) * (d.mult || 1) * bandFanK(festEq('solo', F)) * FEST.solo * myRoom(s, mk))); s.fans[mk] += d.gain;
    d.pay = soloShare(t, Math.round(d.fee * coldPayM(s, 'solo'))); earn(s, d.pay, '페스티벌 출연료', 'solo'); practice(s, p, soloMain(t), 1, 1); addStress(s, 4);
    d.say = sc >= 80 ? '객석이 떠나갈 듯했다.' : sc >= 60 ? '반응이 좋았다.' : '반응이 미지근했다.';
    festJoin(s, d, actName(s, 'solo'), 'solo', festEq('solo', F));
    d.live = liveStage({ k: 'solo', c: s.trend, mic: 1, key: true, place: d.up ? `${d.from} 메인 무대` : d.from, ph: 'festival', t: '', g: actName(s, 'solo'), cn: actCall(s, 'solo'), mem: [[actCall(s, 'solo'), '']], mi: 0, nw: d.ab || F < 1e5, z: { perf: (pw - 45) / 18, me: (pw - 45) / 18, q: (sc - 60) / 15, fans: d.up ? 1 : 0.5, star: (p.tal.star - 50) / 25 }, sc, wins: 0, cand: 0, debut: false });
    addWork(s, { type: '페스티벌', title: d.from, by: actName(s, 'solo'), sc: Math.floor(sc), pay: d.pay, note: `${d.ab ? `${festWh(d)} · ` : d.up ? '메인 무대 · ' : ''}${d.say.replace(/\.$/, '')}` });
  }
  d.mk = mk; d.pop = jpopAdd(s, j, d.ab ? (d.sc >= 80 ? 8 : d.sc >= 60 ? 4 : d.sc < 50 ? -4 : 0) : j === 'solo' ? (d.sc >= 80 ? 2 : d.sc < 50 ? -1 : 0.5) : 0);
  if (d.ab && !t['fab' + d.ab]) { t['fab' + d.ab] = calY(s); milestone(s, `${age(s)}세에 ${festWh(d)}의 「${d.from}」 무대에 섰다.`); }
}
E({
  id: 'fest_play', plio: (s, d) => d.skip || d.cancel ? null : stageComm(s, d, d.j, `「${d.from}」`), toasts: (s, d) => d.skip || d.cancel ? [] : liveTs(`「${d.from}」 무대`, d), cat: '페스티벌', title: (s, d) => `「${d.from}」 무대`, tag: 'career', keepPop: () => true,
  live: (s, d) => d.cancel ? null : d.live,
  init(s, d) { if (!festOnJ(s, d.j)) { d.skip = true; return; } if (s.army || s.hiatus || s.ill || matRest(s) || d.j === 'band' && s.tracks.band.b.mz != null) { d.cancel = true; return; } festPlay(s, d); },
  html: (s, d) => d.bill && typeof billBtnHTML === 'function' ? cardText(s, d) + billBtnHTML(d.bill) + (d.live && typeof liveBtnHTML === 'function' ? ' ' + liveBtnHTML(d.live) : '') : '',
  text: (s, d) => {
    if (d.cancel) return `사정이 생겨 「${d.from}」 무대에 서지 못했다. 주최 측에 출연 취소를 알렸다.`;
    const T = d.sc >= 80 ? evG : d.sc < 60 ? evB : x => x, ln = festLineW(d);
    return `${d.ab ? `${festWh(d)}의 ` : ''}「${d.from}」 ${d.up ? '메인 ' : ''}무대에 섰다. ${T(d.say || '')}${d.ab && d.sc < 50 ? ' 현지 매체에 혹평이 실렸다.' : d.ab && d.sc >= 80 ? ' 현지 매체가 올해의 발견으로 꼽았다.' : ''}${ln ? `\n\n${ln}` : ''}\n\n${d.j === 'band' ? `밴드 팬 ${sgnFans(d.g)} · ` : ''}${MK_N[d.mk]} 팬 +${fmtFans(d.my || 0)}${d.pop > 0.3 ? ' · 대중 호감도 ↑' : d.pop < -0.3 ? ' · 대중 호감도 ↓' : ''}${d.pay != null ? ` · 정산 ${fmtWon(d.pay)}` : ''}${d.bill && d.bill.note ? `\n\n${d.bill.note}` : ''}`;
  },
  ch: (s, d) => [{ t: '확인', f: () => d.cancel ? `「${d.from}」 출연을 취소했다.` : `「${d.from}」 무대에 섰다. ${d.say} (${MK_N[d.mk]} 팬 +${fmtFans(d.my || 0)})` }],
});

// ── 검색 창 (공연장 칸 — venue.js vnListHTML · vnHTML). 번호는 'fest:이름' ──
function festRowHTML(s, x) { const H = (s.w.ft || {})[x.n] || [], l = H[H.length - 1], L = l && l[1]; return `<button type="button" class="pbn" data-srh="${U.esc('fest:' + x.n)}"><span class="pav sr-ic">🎡</span><span class="pbn-b"><b>${U.esc(x.n)}</b><span class="pbn-s">${U.esc(`${festWh(x)} · ${x.m + 1}월${L && L.length ? ` · ${l[0]}년 마지막 순서 ${L[L.length - 1][1]}` : ''}`)}</span></span><span class="pbn-go">보기 ›</span></button>`; }
function festListHTML(s) { const L = festAll(); return wOn(s) && npcOn(s) ? srSec('페스티벌', L.length) + `<div class="pbn-list">${L.map(x => festRowHTML(s, x)).join('')}</div>` : ''; }
function festHTML(s, id) {
  const x = festBy(id.slice(5)); if (!x) return `<p class="empty">기록 없음</p>`; const H = ((s.w.ft || {})[x.n] || []).slice().reverse();
  let h = `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🎡</span><div><div class="pi-name">${U.esc(x.n)}</div><div class="pi-sub">${festWh(x)} 페스티벌</div></div></div>` + infoTable([['열리는 달', `${x.m + 1}월`], ['규모', x.ab ? '해외 대형' : bandFestSizeW(x.n)]]);
  for (const [y, L] of H) h += srSec(`${y}년`, L.length) + `<div class="pbn-list">${L.slice().reverse().map((e, i) => { const n = npcBy(s, e[0]); return `<${n ? `button type="button" data-srn="${U.esc(n.id)}"` : 'div'} class="pbn"><span class="pav sr-ic">🎤</span><span class="pbn-b"><b>${U.esc(e[1])}</b><span class="pbn-s">${U.esc(`${NPC_F[e[2]] ? NPC_F[e[2]].n : ''}${i ? '' : ' · 마지막 순서'}`)}</span></span>${n ? '<span class="pbn-go">보기 ›</span>' : ''}</${n ? 'button' : 'div'}>`; }).join('')}</div>`;
  return h + (H.length ? '' : `<p class="empty">아직 열린 적 없음</p>`) + `</div>`;
}
