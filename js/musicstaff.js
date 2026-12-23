'use strict';
// 음악 쪽 스태프: 작곡가, 작사가, 프로듀서, A&R 담당자, 트레이너(보컬·랩·악기·댄스. 댄스 트레이너는 안무도 짠다)
// 곡 채택·프로듀싱·세션·안무 같은 일감은 메시지함으로 온다

// ════════ 작곡가 · 작사가 ════════
const W_TIERS = ['지망생', '신인 작가', '현역 작가', '이름 있는 작가', '히트메이커', '스타 작가', '레전드'];
// 등급: 히트곡(차트 20위 안)이 쌓여 오른다. 1칸은 곡이 한 번이라도 채택되면. 레전드는 상위 4% 정도
// 레전드 재능 조건 (v99, 8-5): 작곡가 음감 52, 작사가 예술 감각 52 (s를 넘길 때만 본다)
const W_UP = { hits: [0, 0, 4, 10, 16, 24], top: { composer: 33, lyricist: 33 }, tal: { composer: 'music', lyricist: 'aesth' }, min: 52 };
const TEAMS = ['모노톤 사운드', '그루브노트 팩토리', '세시반 크루', '레몬트리 스튜디오', '스카이라인 뮤직랩'];
function wTier(t, kind, s) { const h = t.hits || 0; if (h >= (W_UP.top[kind] || 35) && (!s || !W_UP.tal[kind] || me(s).tal[W_UP.tal[kind]] >= W_UP.min)) return 6; for (let k = 5; k >= 2; k--) if (h >= W_UP.hits[k]) return k; return t.songs > 0 ? 1 : 0; }
function wKey(kind) { return kind === 'composer' ? 'compose' : 'lyric'; }
function wN(kind) { return kind === 'composer' ? '작곡가' : '작사가'; }
function wJob(kind) { return kind === 'composer' ? '작곡' : '작사'; }
// o (v155 작곡가 공모): 뽑힌 공모의 가수 · 회사 · 타이틀 여부 · 컨셉 · 낸 곡 완성도
function sendAdopt(s, kind, t, o) {
  o = o || {};
  const a = o.a || makeArtist(s, t.rep), p = me(s);
  const ag = (o.ag && AG[o.ag] && !AG[o.ag].off && AG[o.ag]) || U.pick(musicAgencies().filter(x => x.tier === a.tier && x.mkt === 'kr')) || U.pick(musicAgencies());
  const anr = (o.anr && s.people[o.anr]) || U.pick(coTeamPeople(s, ag.id + '#anr')) || pickIndustry(s, 'A&R 담당자');
  const mkt = o.a ? 'kr' : lv(p, 'jp') >= 20 && U.chance(0.2) ? 'jp' : lv(p, 'en') >= 20 && U.chance(0.15) ? 'us' : 'kr';
  const main = o.main != null ? o.main : t.best >= 45 && U.chance(0.4);
  const fee = Math.round((kind === 'composer' ? [150, 400, 800] : [80, 150, 300])[a.tier - 1] * 1e4 * (1 + t.rep / 50) * (main ? 1.5 : 1));
  const title = mkt === 'kr' ? songTitle() : songTitleEn();
  // 작곡가는 내가 정한 컨셉으로 쓴 곡이 팔리고, 작사가는 남이 쓴 곡(컨셉은 그때그때)에 가사를 붙인다
  const c = o.c || (kind === 'composer' && t.cc ? t.cc : U.chance(0.4) ? s.trend : U.pick(TRENDS));
  sendMsg(s, 'w_adopt', { from: `${ag.n} A&R ${anr.name}`, title: `${wJob(kind)} 곡 채택 제안`, months: 6, d: { kind, a, mkt, title, main, fee, anr: anr.id, q: o.q != null ? o.q : t.best, c, sub: o.a ? (o.name ? 'name' : 'open') : '' } });
}
// ───── 작곡가의 공모 · 지명 의뢰 (v155, 앨범 제작 틀 album.js) ─────
// 기획사 앨범 공모에 데모곡을 낸다. 내 곡도 다른 곡들과 똑같이 ③ A&R 심사(다섯 곡) → ④ 선정(세 곡 + 타이틀)을 거친다
// 결과는 한 달 뒤(심사) · 두 달 뒤(선정 → 채택 제안) 차례로 안다. 이름이 나면(이름 있는 작가부터) 지명 의뢰도 온다
const W_SUB = 2.4;
// 공모에 내는 곡의 완성도: 요즘 쓴 곡 가운데 가장 나은 곡(t.best)에서 이만큼 (예전 채택 수 · 곡 점수에 맞춘 값)
const W_ADJ = -6;
// 경쟁하는 다른 데모곡: 회사가 클수록 이름난 작곡가의 곡이 많고, 작은 회사에는 아껴 둔 곡을 주지 않는다
//   v326: 세계의 작곡가가 쓴 곡 (npc.js wGhostBy — 작곡 실력 · 그 컨셉 숙련도. 진짜 사람으로 만들지는 않는다). 세계에 맞는 사람이 없으면 예전 눈금대로
function wGhost(s, x, kind, used) {
  const nm = kind === 'name' || U.chance(kind === 'camp' ? 0.5 : 0.25 + x.tier * 0.17), w = typeof wGhostBy === 'function' ? wGhostBy(s, x, kind, used || [], nm) : null;
  const L = w ? w.L : kind === 'name' ? U.int(45, 85) : nm ? U.int(35, 80) : U.int(18, 44);
  const c = kind === 'open' && U.chance(0.5) ? U.pick(TRENDS) : U.pick(x.cs), m = w ? w.cm[c] || 0 : U.int(0, 90);
  const q0 = U.clamp(L * 0.6 + (m - 30) / 6 + U.normal(0, 7) + 4 + (kind === 'name' ? 2 : kind === 'camp' ? 1 : 0), 5, 90), qc = 40 + x.tier * 10 + x.rep / 8;
  return { q: Math.round(q0 > qc ? qc + (q0 - qc) * 0.3 : q0), c, price: 0, title: '', src: kind, wid: w ? w.id : null };
}
// 내 곡이 어디까지 가는가: main 타이틀 · side 수록곡 · five 다섯 곡엔 들었지만 빠짐 · cut 심사에서 떨어짐
function wCompete(s, x, my, anr, boss) {
  const demos = [my], used = [];
  for (const z of ALB_SRC) if (['open', 'name', 'camp'].includes(z.k) && x.src.includes(z.k)) { const n = Math.max(1, albSrcCnt(x, z, 1) + (z.k === 'open' ? U.int(-1, 1) : 0)); for (let i = 0; i < n; i++) demos.push(wGhost(s, x, z.k, used)); }
  const five = albScreen(s, x, demos, anr).five, sd = albEarOf(boss);
  const picks = five.map(y => ({ y, v: y.q + U.normal(0, sd) + (x.cs.includes(y.c) ? 10 : 0) })).sort((a, b) => b.v - a.v).slice(0, ALB_PICK).map(z => z.y);
  return picks[0] === my ? 'main' : picks.includes(my) ? 'side' : five.includes(my) ? 'five' : 'cut';
}
function wSubmit(s, t, o) {
  o = o || {};
  const a = o.a || projArtist(s, makeArtist(s, t.rep)), ag = (o.ag && AG[o.ag] && !AG[o.ag].off && AG[o.ag]) || U.pick(musicAgencies().filter(x => x.tier === a.tier && x.mkt === 'kr')) || U.pick(musicAgencies());
  const c = o.c || (U.chance(0.6) && t.cc ? t.cc : U.chance(0.5) ? s.trend : U.pick(TRENDS));
  const x = { tier: a.tier, rep: 20 + a.tier * 15, cs: [c], src: ['open'].concat(o.name || (a.tier >= 2 && U.chance(a.tier >= 3 ? 0.8 : 0.5)) ? ['name'] : [], a.tier >= 3 && U.chance(0.4) ? ['camp'] : []), budget: null };
  const anr = agAnr(s, ag.id), boss = agProd(s, ag.id, {}).p, q = o.q != null ? o.q : t.best + W_ADJ;
  const r = wCompete(s, x, { w: 1, q, c: o.c || t.cc || c, price: 0, title: '', src: o.name ? 'name' : 'open' }, anr || { sd: 8 }, boss);
  (t.subs = t.subs || []).push({ at: s.t, a, ag: ag.id, agN: ag.n, anr: anr ? anr.id : null, c, q, r, name: !!o.name });
  if (!o.name) addLog(s, `${ag.n} ${a.name} 앨범 공모('${c}' 컨셉)에 데모곡을 냈다.`, 'career');
}
// 낸 곡의 소식: 한 달 뒤 심사 결과, 두 달 뒤 선정 결과 (뽑혔으면 채택 제안이 온다)
function wSubTick(s, t) {
  for (const x of (t.subs || []).slice()) {
    if (AG[x.ag] && AG[x.ag].off) { t.subs.splice(t.subs.indexOf(x), 1); addLog(s, `${x.agN || '그 회사'} ${x.a.name} 앨범에 낸 곡은 회사가 문을 닫아 결과를 받지 못했다.`, 'career'); continue; } // v354 (Codex 검수: 다른 회사를 다시 뽑았다)
    const k = s.t - x.at, ag = (AG[x.ag] && !AG[x.ag].off && AG[x.ag]) || { n: x.agN || '' }, w = `${ag.n} ${x.a.name} 앨범${x.name ? ' 지명 의뢰' : ' 공모'}에 낸 곡`;
    if (k >= 1 && !x.l1) { x.l1 = 1; addLog(s, x.r === 'cut' ? `${josa(w, '이가')} A&R 심사에서 떨어졌다.` : `${josa(w, '이가')} A&R 심사를 통과해 다섯 곡에 들었다!`, 'career'); if (x.r === 'cut') t.subs.splice(t.subs.indexOf(x), 1); continue; }
    if (k >= 2 && x.l1) { t.subs.splice(t.subs.indexOf(x), 1); if (x.r === 'five') addLog(s, `${w}은 아쉽게도 실을 세 곡에 들지 못했다.`, 'career'); else sendAdopt(s, 'composer', t, { a: x.a, ag: x.ag, anr: x.anr, main: x.r === 'main', c: x.c, q: x.q, name: x.name }); }
  }
}
INBOX.w_name = {
  ic: '📝',
  text: (s, m) => `${AG[m.d.ag] ? AG[m.d.ag].n + ' ' : ''}${m.d.a.name}(${TIER_N[m.d.a.tier]} 기획사 ${m.d.a.kind}) 앨범에 '${m.d.c}' 컨셉 곡을 써 달라는 지명 의뢰다.${m.d.c === s.trend ? ' (유행 중)' : ''}\n\n이름난 작곡가 몇 명에게만 따로 부탁한 것이라 공모보다 유리하다. 그래도 곡은 다른 곡들과 같이 A&R 심사를 거친다.\n\n의뢰비 ${fmtWon(m.d.fee)} (실리지 않아도 받는다) · 내 '${m.d.c}' 숙련도 ${Math.floor(cmGet(s, m.d.c))}`,
  ch: (s, m) => [
    { t: '곡을 써 준다', ok: s => trackOn(s, 'composer'), h: '작곡이 조금 늘고 그 컨셉 숙련도가 오른다 · 스트레스 ↑', f: s => { const t = s.tracks.composer, p = me(s), d = m.d; earn(s, d.fee * (t.team ? 0.7 : 1), '지명 의뢰비'); const q = lv(p, 'compose') * 0.9 + cmBonus(s, d.c) + U.normal(0, 5) + (t.team ? 4 : 0); useSkill(s, p, 'compose', 2); cmGain(s, d.c, 4); wSubmit(s, t, { a: d.a, ag: d.ag, c: d.c, q, name: true }); return `${d.a.name} 앨범에 '${d.c}' 컨셉 곡을 써서 보냈다.` + fx(s, { stress: 3 }); } },
    { t: '거절한다', f: () => '지명 의뢰를 거절했다.' },
  ],
};
function wNameMsg(s, t) {
  const a = makeArtist(s, Math.max(t.rep, 40)), ag = U.pick(musicAgencies().filter(x => x.tier === a.tier && x.mkt === 'kr')) || U.pick(musicAgencies());
  const c = U.chance(0.5) ? t.cc || s.trend : U.chance(0.5) ? s.trend : U.pick(TRENDS);
  sendMsg(s, 'w_name', { from: `${ag.n} ${a.name} 앨범`, title: '곡 지명 의뢰', months: 2, d: { a, ag: ag.id, c, fee: Math.round([100, 250, 500][a.tier - 1] * (1 + t.rep / 60)) * 1e4 } });
}
// 작곡가가 앞으로 쓸 곡의 컨셉
SONG_CB.comp = (s, d, c) => { s.tracks.composer.cc = c; return `앞으로 '${c}' 컨셉으로 곡을 쓰기로 했다.`; };
for (const kind of ['composer', 'lyricist']) {
  const key = wKey(kind), nm = wN(kind);
  JOB_APPLY.push({
    id: kind + '_start', trk: kind, g: kind === 'composer' ? '🎼 작곡가' : '✍️ 작사가', n: `${nm}로 활동 시작`, show: s => !trackOn(s, kind),
    h: s => `곡을 써서 돌린다. 채택되면 계약금과 저작권료가 들어온다 · 채택되면 계약하자는 제안이 온다 · 지금 ${SKILLS[key].n} ${has(me(s), key) ? lvi(me(s), key) + '레벨' : '못 함'}`,
    ok: s => lv(me(s), key) >= 15 && age(s) >= 14 && !s.army,
    why: s => s.army ? '군 복무 중' : age(s) < 14 ? '14세부터 할 수 있다' : `${SKILLS[key].n}${josa(SKILLS[key].n, '이가').slice(SKILLS[key].n.length)} 15레벨 이상이어야 한다`,
    run: s => { const old = s.tracks[kind]; s.tracks[kind] = { st: 'active', months: 0, rep: old.rep || 0, songs: old.songs || 0, hits: old.hits || 0, best: 0, team: null, sn: old.sn, cc: old.cc || null }; if (!old.songs) milestone(s, `${age(s)}세에 ${nm}의 길을 걷기 시작했다.`); if (kind === 'composer') pickConcept(s, { cb: 'comp', what: '앞으로 쓸 곡들의', cur: old.cc || null }); return `${nm}로 활동을 시작했다. 일정에 '${CAREERS[kind].act.n}'를 넣어야 곡을 쓴다.`; },
  });
  CAREERS[kind] = {
    n: nm, ic: kind === 'composer' ? '🎼' : '✍️',
    desc: kind === 'composer' ? '내가 정한 컨셉으로 곡을 써서 기획사 앨범 공모에 낸다. 내 곡도 다른 곡들과 똑같이 A&R 심사와 선정을 거치고, 뽑히면 계약금과 저작권료가 들어온다. 이름이 나면 지명 의뢰도 온다. 앨범을 통째로 맡는 프로듀서와 달리 곡 한 곡만 쓴다.' : '앨범에 실을 곡이 정해지면 편곡 · 작사 단계에서 가사를 맡는다. 작곡보다 의뢰가 잦지만 수입은 적다.',
    act: { n: kind === 'composer' ? '곡 쓰기' : '가사 쓰기', ic: kind === 'composer' ? '🎼' : '✍️', g: '직업 활동', eff: [[SKILLS[key].n, '↑↑', 1], ['채택 기회', '↑', 1], ['스트레스', '↑', 0]] },
    status(s, t) { return t.st !== 'active' ? (t.songs ? `채택 ${t.songs}곡 · 활동 쉬는 중` : '') : `${W_TIERS[wTier(t, kind, s)]} · 채택 ${t.songs}곡 · 히트 ${t.hits}곡 · 업계 평판 ${Math.round(t.rep)}` + (t.team ? ` · ${t.team} 소속` : ''); },
    short(s, t) { return nm; },
    title(s, t) { return t.songs ? (t.hits ? `히트곡 ${t.hits}개의 ${nm}` : nm) : null; },
    mainSk() { return key; },
    info(s, t) {
      const p = me(s);
      const R = [['내 실력', [key, kind === 'composer' ? 'lyric' : 'compose'].concat(kind === 'composer' ? ['piano', 'keyboard', 'guitar'] : []).filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')], ['단계', W_TIERS[wTier(t, kind, s)]], ['채택된 곡', `${t.songs}곡 · 히트 ${t.hits}곡`], ['업계 평판', `${Math.round(t.rep)}`], ['작곡팀', t.team ? `${t.team} (수익의 30%를 나눈다)` : '없음 (혼자 작업)']];
      if (kind === 'composer') R.push(['쓰는 컨셉', t.cc ? `'${t.cc}'${t.cc === s.trend ? ' (유행 중)' : ''} · 요즘 유행 '${s.trend}'` : '아직 안 정함']);
      R.push({ h: '컨셉 숙련도', bars: cmBars(s) });
      return R;
    },
    actions(s, t) {
      if (t.st !== 'active') return [];
      const A = [];
      if (kind === 'composer') A.push({ t: '쓰는 컨셉 바꾸기', h: `지금 '${t.cc || '-'}' · 요즘 유행 '${s.trend}'`, ok: true, btn: '바꾸기', run: s => pickConcept(s, { cb: 'comp', what: '앞으로 쓸 곡들의', cur: t.cc }) });
      A.push({ t: `${nm} 그만두기`, ok: true, danger: true, run: s => { t.st = 'ended'; return `${nm} 일을 그만뒀다.`; } });
      return A;
    },
    monthly(s, t) {
      if (t.st !== 'active') return;
      t.months++;
      const n = slotsOn(s, 'c_' + kind), p = me(s);
      if (kind === 'composer') wSubTick(s, t);
      if (!n) { t.best *= 0.98; return; }
      // 곡을 계속 쓰면서 실력이 는다
      practice(s, p, key, 1.3 * n, 1);
      if (kind === 'composer') for (const k of ['piano', 'keyboard', 'guitar']) if (has(p, k)) useSkill(s, p, k, 0.2);
      addStress(s, 1);
      // 작곡가: 정한 컨셉으로 곡을 쓰며 그 컨셉 숙련도가 오른다. 유행하는 컨셉일수록 채택이 잦다
      if (kind === 'composer' && !t.cc) t.cc = s.trend;
      const cb = kind === 'composer' ? cmBonus(s, t.cc) : 0;
      if (kind === 'composer') cmGain(s, t.cc, 0.8 * n);
      const q = lv(p, key) * 0.9 + U.normal(0, 7) + (t.team ? 4 : 0) + cb;
      t.best = Math.max(t.best * 0.97, q);
      const pp = U.sig((t.best - (28 + U.normal(0, 5))) / 6) * (0.04 + t.rep / 900 + (t.team ? 0.025 : 0)) * (0.7 + access(s) * 0.3) * (kind === 'lyricist' ? 1.3 : 1) * (kind === 'composer' && t.cc === s.trend ? 1.3 : 1) * pm(s, 'network') * Math.min(1.5, n);
      // 작곡가는 공모에 곡을 내고 심사 · 선정을 거쳐 채택 제안이 온다 (v155). 작사가는 편곡 · 작사 단계의 가사 의뢰가 온다
      if (kind === 'composer') { if (U.chance(pp * W_SUB) && (t.subs || []).length < 2 && !s.inbox.some(m => m.kind === 'w_adopt' && m.d.kind === kind)) wSubmit(s, t); if (wTier(t, kind, s) >= 3 && U.chance(0.012 * (wTier(t, kind, s) - 2) * pm(s, 'network')) && !s.inbox.some(m => m.kind === 'w_name')) wNameMsg(s, t); }
      else if (U.chance(pp) && !s.inbox.some(m => m.kind === 'w_adopt' && m.d.kind === kind)) sendAdopt(s, kind, t);
      if (!t.team && t.months >= 6 && lv(p, key) >= 30 && U.chance(0.02) && !s.inbox.some(m => m.kind === 'w_team')) sendMsg(s, 'w_team', { from: U.pick(TEAMS), title: `${wJob(kind)}팀 합류 제안`, months: 6, d: { kind } });
    },
  };
}
INBOX.w_adopt = {
  ic: '🎼',
  text: (s, m) => { const d = m.d; return (d.sub ? `${d.sub === 'name' ? '지명 의뢰로' : '공모에'} 냈던 내 곡이 A&R 심사를 거쳐 ${d.a.name}(${TIER_N[d.a.tier]} 기획사 ${d.a.kind}) 새 앨범의 ${d.main ? '타이틀곡' : '수록곡'}으로 뽑혔다! 계약하자는 연락이다.` : d.kind === 'lyricist' ? `${d.a.name}(${TIER_N[d.a.tier]} 기획사 ${d.a.kind}) 새 앨범에 실을 곡이 정해져 편곡 · 작사 단계에 들어갔다. ${d.main ? '타이틀곡' : '수록곡'} 가사를 맡아 달라는 의뢰다.` : `${d.mkt === 'kr' ? '' : MK_N[d.mkt] + ' '}${d.a.name}(${TIER_N[d.a.tier]} 기획사 ${d.a.kind})의 새 앨범 ${d.main ? '타이틀곡' : '수록곡'}으로 내 곡을 쓰고 싶다는 연락이다.`) + `${d.c ? ` ('${d.c}' 컨셉${d.c === s.trend ? ' · 유행 중' : ''})` : ''}\n\n계약금 ${fmtWon(d.fee)}` + (s.tracks[d.kind].team ? ' (팀과 나눈다)' : ''); },
  ch: (s, m) => [
    // 계약하면 곡 제목을 직접 정한다 (TITLE_CB.wsong에서 발매를 잡는다)
    { t: '계약한다', ok: s => trackOn(s, m.d.kind), h: '발매 두 달 뒤 성적이 나온다', f: s => { const d = m.d, t = s.tracks[d.kind]; t.songs++; earn(s, d.fee * (t.team ? 0.7 : 1), `${wJob(d.kind)} 계약금`); if (!t.sn) askStageName(s, d.kind); askTitle(s, 'wsong', Object.assign({}, d, { what: `${d.a.name}에게 넘길 ${d.kind === 'composer' ? '곡' : '가사를 쓴 곡'}의` })); return `${d.a.name} ${d.main ? '타이틀곡' : '수록곡'} ${wJob(d.kind)} 계약을 했다.`; } },
    { t: '더 좋은 곳을 기다린다', f: () => '채택 제안을 거절했다. 더 좋은 자리에 주고 싶다.' },
  ],
};
TITLE_CB.wsong = (s, d) => {
  const anr = s.people[d.anr]; if (anr) { meetAt(s, anr, `「${d.title}」 ${wJob(d.kind)} 계약`, d.kind); bond(s, anr, 4); }
  delete d.cb; delete d.what;
  queueEv(s, 'w_res', 2, d, true);
  // ⑤ 편곡 · 작사 단계에서 가끔 수정 요청이 온다 (v155)
  if (U.chance(d.kind === 'composer' ? 0.3 : 0.2)) queueEv(s, 'w_fix', 1, { title: d.title, kind: d.kind, anr: d.anr, a: d.a.name, main: !!d.main }, true);
  return `곡 제목을 ${qro(d.title)} 정했다.`;
};
// 수정 요청 (v155): 편곡 · 작사 단계에서 A&R 담당자가 곡을 고쳐 달라고 한다. 고친 만큼 나갈 곡(w_res)이 달라진다
function wFixRes(s, d) { return s.queue.find(e => e.id === 'w_res' && e.d && e.d.title === d.title); }
E({
  id: 'w_fix', cat: '수정 요청', title: '수정 요청', tag: 'career',
  init(s, d) { if (!wFixRes(s, d)) d.skip = true; d.what = d.kind === 'composer' ? U.pick(['후렴을 더 세게', '도입부를 짧게', '브리지를 새로', '템포를 조금 빠르게']) : U.pick(['후렴 가사를 더 쉽게', '첫 소절을 더 강하게', '영어 가사를 줄이게', '제목이 들어간 줄을 더 또렷하게']); },
  text: (s, d) => { const a = s.people[d.anr]; return `${d.a} 앨범 ${d.main ? '타이틀곡' : '수록곡'} ${josa(`「${d.title}」`, '이가')} 편곡 · 작사 단계에 들어갔다. ${a ? `A&R ${josa(a.name, '이가')}` : 'A&R 담당자가'} 연락해 ${d.what} 고쳐 달라고 한다.`; },
  ch: (s, d) => {
    const p = me(s), k = wKey(d.kind), a = s.people[d.anr], R = wFixRes(s, d);
    const bump = v => { if (R) R.d.q += v; };
    return [
      { t: '요청대로 고친다', h: `곡이 조금 다듬어진다 · 스트레스 ↑`, f: s => { bump(U.fl(0, 3)); useSkill(s, p, k, 1.5); if (a) bond(s, a, 2); return `${josa(`「${d.title}」`, '을를')} 요청대로 고쳤다.` + fx(s, { stress: 4 }); } },
      { t: '내 생각을 설명하고 설득한다', h: `내 ${SKILLS[k].n} 실력만큼 설득될 가능성이 크다`, f: s => { const ok = U.chance(U.clamp(0.25 + lv(p, k) / 150, 0.2, 0.85)); bump(ok ? U.fl(1, 4) : U.fl(-2, 0)); if (a) bond(s, a, ok ? 3 : -2); return ok ? `${josa(`「${d.title}」`, '은는')} 내 생각대로 가기로 했다. A&R도 들어 보더니 좋다고 했다.` : `설득하지 못하고 반쯤 고쳤다. 곡이 조금 어정쩡해졌다.` + fx(s, { stress: 3 }); } },
      { t: '그대로 두자고 버틴다', h: '곡은 그대로 · 사이가 나빠지고, 수록곡으로 밀릴 수도 있다', f: s => { if (a) bond(s, a, -4); if (R && R.d.main && U.chance(0.3)) { R.d.main = false; return `${josa(`「${d.title}」`, '을를')} 그대로 두자고 버텼다. 결국 타이틀곡에서 수록곡으로 밀렸다.`; } return `${josa(`「${d.title}」`, '을를')} 그대로 두자고 버텼다. 회사도 결국 받아들였다.`; } },
    ];
  },
});
E({
  id: 'w_res', cat: '음원 성적', title: '참여곡 성적', tag: 'career',
  // 12-3 보는 쪽: 내가 참여한 곡의 무대를 본다. 방영 뒤 반응은 라이브온에서
  live: (s, d) => d.live, keepPop: (s, d) => typeof liveShow === 'function' && liveShow(d.live), plio: (s, d) => d.pl || null,
  init(s, d) {
    const t = s.tracks[d.kind], nm = wJob(d.kind);
    const fans = [5e3, 5e4, 5e5][d.a.tier - 1] * U.fl(0.5, 2);
    // 작사가는 그 곡 컨셉의 숙련도만큼 가사가 좋아지고, 숙련도가 오른다 (피드백 24. 작곡가는 곡을 쓸 때 이미 반영된다)
    const ly = d.kind === 'lyricist' && d.c;
    const sc = songScore(s, { perf: 20 + d.a.tier * 8 + U.normal(0, 4), q: d.q + (ly ? cmBonus(s, d.c) * 0.5 : 0), fans, tier: d.a.tier, trend: !!d.c && d.c === s.trend, bonus: d.main ? 3 : 0 });
    // v279: 주 단위 차트 — d.peak는 발매 첫 주 순위다 (wChartStart: 그 가수의 팬 수는 여기서 뽑은 값으로 8주 내내 고정). 20위 안(히트곡) · 10위 안(평판 +4 · 마일스톤)은 첫 주에 넘은 것만 지금 주고, 나머지는 그 순위에 처음 오른 주에 준다 (wChartUp)
    const wc = wChartStart(s, { wj: d.kind, title: d.title, a: d.a, sc, fans });
    d.peak = wc.peak; d.wk1 = wc.gk; d.hx = wc.hx; d.ww = wc.ww; d.wins = wc.wins;
    const mult = (d.kind === 'composer' ? (d.main ? 0.9 : 0.4) : (d.main ? 0.5 : 0.25)) * (t.team ? 0.7 : 1) * (d.mkt === 'us' ? 1.6 : d.mkt === 'jp' ? 1.2 : 1);
    d.roy = addCatalog(s, d.title, nm, sc, mult, d.kind);
    if (ly) cmGain(s, d.c, 3);
    const k0 = wTier(t, d.kind, s);
    wChartUp(s, wc.e, 0, d.peak, 1);
    // 단계가 오르면 결과 창에 알리고, 높은 단계는 인생 기록에 남긴다
    const k1 = wTier(t, d.kind, s); d.up = k1 > k0 ? k1 : 0;
    if (d.up && k1 >= 4) milestone(s, `${age(s)}세에 ${wN(d.kind)}로서 ${josa(W_TIERS[k1], '이가')} 되었다.`);
    t.rep = U.clamp(t.rep + (sc - 55) / 6, 0, 100);
    addWork(s, { type: `${nm} 참여곡`, title: d.title, by: d.a.name, sc, note: chartText(d.peak), pay: Math.round((d.fee || 0) * (t.team ? 0.7 : 1)), ck: wc.e.id });
    if (t.songs === 1) milestone(s, `${age(s)}세에 ${nm}한 곡이 처음으로 앨범에 실렸다 (${d.a.name} 「${d.title}」).`);
    const anr = s.people[d.anr]; if (anr) bond(s, anr, sc >= 60 ? 5 : 0);
    d.sc = sc;
    if (typeof liveWatch === 'function') d.live = liveWatch(s, { name: d.a.name, kind: d.a.kind, tier: d.a.tier, title: d.title, c: d.c, sc, peak: d.peak, trend: !!d.c && d.c === s.trend, key: t.songs === 1 || (d.peak && d.peak <= 10) || !!d.up });
    if (typeof plioSpec === 'function') d.pl = plioSpec({ k: 'stagew', t: `${d.a.name} 「${d.title}」 무대`, ch: `${PF.video.n} 뮤직`, me: `${actName(s, d.kind)} ${wN(d.kind)}`, sc, rv: sc >= 80 ? 2 : sc >= 65 ? 1 : 0, vw: Math.pow(10, 3.6 + sc / 22), one: d.a.kind === '솔로 가수' });
  },
  text: (s, d) => `${d.a.name}의 ${josa(`「${d.title}」`, '이가')} 나왔다. (내가 ${wJob(d.kind)})\n\n${d.wk1 ? chartText1(d.peak) : chartText(d.peak)}\n매달 들어올 저작권료 약 ${fmtWon(d.roy)} (조금씩 줄어든다)\n업계 평판 ${Math.round(s.tracks[d.kind].rep)}` + (d.up ? `\n\n🎉 ${wN(d.kind)} 단계가 ${qro(W_TIERS[d.up])} 올랐다!` : ''),
  // v174: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 그 가수의 곡 기사 속에 내 이름이 한 줄 나온다
  // v279: 기사 · 토스트의 순위는 발매 첫 주 성적이다 (wk1 평가 줄 · hx 첫 주 속 순위 · ww 첫 주 음악방송 — 첫 주가 100위 밖이면 기사 등급은 '무난'까지: gc). 예전 저장에서 이미 떠 있던 창은 예전 그대로
  html: (s, d) => d.sc != null && d.a && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.w_res.news(s, d)) : '',
  news(s, d) {
    const k = d.a.kind, A = `${k === '솔로 가수' ? '가수' : k} ${d.a.name}`, t = s.tracks[d.kind] || {};
    const ts = [['🎧', `매달 들어올 저작권료 약 ${fmtWon(d.roy)}`, 'g'], ['📈', `업계 평판 → ${Math.round(t.rep || 0)}`, newsTone(d.sc)]];
    if (d.up) ts.push(['🏅', `${wN(d.kind)} 단계 ↑ · ${W_TIERS[d.up]}`, 'g']);
    return { who: A, solo: k === '솔로 가수', what: d.main ? '새 타이틀곡' : '새 앨범 수록곡', t: d.title, c: d.c, peak: d.peak, wk1: d.wk1 || undefined, gc: d.wk1 ? 1 : 0, hx: d.hx, ww: d.wk1 ? d.ww : 0, wins: d.wk1 ? d.wins || 0 : 0, show: d.wk1 ? !!d.ww : k !== '밴드', sc: d.sc, tier: d.a.tier || 0,
      by: `${josa(wJob(d.kind), '은는')} ${actName(s, d.kind)} ${josa(wN(d.kind), '이가')} 맡았다.`, pl: d.pl || null, live: d.live, ts };
  },
  ch: (s, d) => [{ t: '확인', f: () => `${wJob(d.kind)} 참여곡 「${d.title}」 (${d.a.name}) ${d.wk1 ? chartText1(d.peak) : chartText(d.peak)}.` + (d.up ? ` ${wN(d.kind)} 단계가 ${qro(W_TIERS[d.up])} 올랐다.` : '') }],
});
INBOX.w_team = {
  ic: '👥',
  text: (s, m) => `${wJob(m.d.kind)}팀 「${m.from}」에서 같이 일하자고 연락이 왔다. 팀에 들어가면 곡이 채택될 가능성이 크게 오르지만, 수익의 30%는 팀과 나눈다.`,
  ch: (s, m) => [
    { t: '합류한다', ok: s => trackOn(s, m.d.kind), f: s => { s.tracks[m.d.kind].team = m.from; return `${wJob(m.d.kind)}팀 「${m.from}」에 합류했다.`; } },
    { t: '혼자 하겠다', f: () => '혼자 작업하기로 했다.' },
  ],
};

// ════════ 프로듀서 ════════
const P_TIERS = ['신인 프로듀서', '현역 프로듀서', '실력파 프로듀서', '유명 프로듀서', '스타 프로듀서', '톱 프로듀서', '업계 거물'];
// 등급: 프로듀싱한 앨범 수(위쪽은 히트도 함께)로 오른다. 업계 거물은 상위 4% 정도
// 업계 거물 재능 조건 (v99, 8-5): 통찰력 52 (s를 넘길 때만 본다)
const P_UP = { albums: [0, 1, 3, 6, 10, 14, 18], hits: [0, 0, 0, 0, 1, 4, 9], min: 52 };
function pTier(t, s) { for (let k = 6; k >= 1; k--) if ((t.albums || 0) >= P_UP.albums[k] && (t.hits || 0) >= P_UP.hits[k] && (k < 6 || !s || me(s).tal.insight >= P_UP.min)) return k; return 0; }
function producerReady(s) {
  const p = me(s), c = s.tracks.composer;
  return lv(p, 'compose') >= 40 && ((c.rep || 0) >= 30 || (c.hits || 0) >= 2 || (lv(p, 'compose') >= 50 && totalFans(s) >= 5e4));
}
JOB_APPLY.push({
  id: 'producer_start', trk: 'producer', g: '🎛️ 프로듀서', n: '프로듀서로 나서기', show: s => !trackOn(s, 'producer'),
  h: s => '앨범 전체를 맡아 만든다 · 작곡 40레벨 이상에, 작곡가로 평판 30을 쌓았거나 히트곡이 2곡 있어야 한다 (가수 출신이면 작곡 50레벨 + 팬 5만으로 대신할 수 있다)',
  ok: s => producerReady(s) && !s.army,
  why: s => s.army ? '군 복무 중' : `아직 조건이 안 된다 (작곡 ${lvi(me(s), 'compose')}레벨 · 작곡가 평판 ${Math.round(s.tracks.composer.rep || 0)} · 히트 ${s.tracks.composer.hits || 0}곡)`,
  run: s => { const old = s.tracks.producer; s.tracks.producer = { st: 'active', months: 0, rep: Math.max(10, (s.tracks.composer.rep || 0) * 0.6, old.rep || 0), albums: old.albums || 0, hits: old.hits || 0, sn: old.sn }; milestone(s, `${age(s)}세에 프로듀서로 나섰다.`); askStageName(s, 'producer'); return '프로듀서로 나섰다. 앨범 의뢰는 제안으로 들어온다.'; },
});
// 작곡가와 다른 점: 작곡가는 곡 한 곡을 써 두고 기획사가 골라 가기를 기다린다.
// 프로듀서는 남의 앨범 하나를 통째로 맡아 대표와 같은 일을 한다: ① 기획 · ② 데모곡 확보 → ④ 실을 곡 세 곡 + 타이틀곡 (v155, 앨범 제작 틀).
// 프리랜서(mode free): 의뢰를 받아 앨범마다 비용을 받는다. 앨범이 크게 잘되면 그 가수 쪽이 다음 앨범도 맡아 달라고 다시 찾아온다
// 사내 프로듀서(mode in): 기획사 직원으로 월급을 받고, 회사가 소속 그룹의 앨범을 차례로 맡긴다. 크게 잘되면 성과급. 회사를 나오면 프리랜서로 돌아간다
function pinOn(s) { const t = s.tracks.producer; return !!t && t.st === 'active' && t.mode === 'in'; }
CAREERS.producer = {
  n: '프로듀서', ic: '🎛️',
  desc: '남의 앨범 하나를 통째로 맡는다. 앨범 컨셉, 곡을 모을 곳, 실을 곡과 타이틀곡을 직접 정한다. 프리랜서는 의뢰마다 비용을 받고, 크게 잘되면 그 가수가 다음 앨범도 맡긴다. 기획사에 들어가면(사내 프로듀서) 월급을 받고 회사 그룹의 앨범을 맡는다. 앨범을 맡으면 석 달 동안 일정 한 칸이 묶인다.',
  act: { n: '곡 작업·프로듀싱 영업', ic: '🎛️', g: '직업 활동', eff: [['작곡', '↑↑', 1], ['의뢰 기회', '↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) { const w = s.projects.find(x => x.type === 'produce'); return t.st !== 'active' ? '' : `${t.mode === 'in' ? `${t.agN} 사내 프로듀서 · ` : ''}${P_TIERS[pTier(t, s)]} · 프로듀싱 앨범 ${t.albums}장 · 평판 ${Math.round(t.rep)}` + (t.mode === 'in' ? ` · 월급 ${fmtWon(t.sal)}` : '') + (w ? ` · ${w.a.name} 앨범 작업 중` : ''); },
  short(s, t) { return t && t.mode === 'in' ? `${t.agN} 프로듀서` : '프로듀서'; },
  title(s, t) { return t.albums ? P_TIERS[pTier(t, s)] : null; },
  contract(s, t) { return t.st === 'active' && t.mode === 'in' ? `${t.agN} (사내 프로듀서)` : ''; },
  emp: true,
  cLeft(s, t) { return t.st === 'active' && t.mode === 'in' && t.cEnd != null ? t.cEnd - t.months : null; },
  mainSk() { return 'compose'; },
  info(s, t) {
    const p = me(s), w = s.projects.find(x => x.type === 'produce'), inh = t.mode === 'in';
    return [inh ? ['회사', `${t.agN} (${TIER_N[t.tier]} 기획사) 사내 프로듀서`] : ['일하는 방식', '프리랜서 (의뢰는 제안으로 들어온다)'], inh ? ['월급', fmtWon(t.sal)] : null, ['내 실력', ['compose', 'lyric', 'scout', 'vocal', 'rap', 'piano', 'keyboard', 'guitar'].filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')], ['단계', P_TIERS[pTier(t, s)]], ['프로듀싱한 앨범', `${t.albums}장 · 히트 ${t.hits}곡`], [inh ? '업무 평가' : '평판', `${Math.round(t.rep)}`], inh ? null : ['단골 가수', (t.clients || []).length ? t.clients.map(a => a.name).join(', ') : '없음'], ['지금 작업', w ? `${w.a.name} 「${w.title}」${w.c ? ` · '${w.c}' 컨셉` : ''} · ${w.left}개월 남음` : inh ? `없음 (다음 앨범은 ${Math.max(1, t.next || 1)}개월쯤 뒤)` : '없음 (의뢰는 제안으로 들어온다)'], { h: '컨셉 숙련도', bars: cmBars(s) }, inh ? { h: '전담 그룹', items: (t.groups || []).slice(0, pinOwn(s, t)).map(g => `${g.name} (${g.kind}) · 팬 ${fmtFans(g.f)} · 대표 컨셉 '${g.sig}'`) } : null].filter(Boolean);
  },
  actions(s, t) {
    if (t.st !== 'active') return [];
    if (t.mode === 'in') return [{ t: '회사 그만두기', h: '직원 계약이라 위약금은 없다 · 나오면 프리랜서 프로듀서로 일한다', ok: !busyWith(s, 'produce'), why: '작업 중인 앨범이 있다', danger: true, confirm: '정말 회사를 그만둘까요?\n프리랜서 프로듀서로 돌아가요.', run: s => leaveEmp(s, 'producer', '퇴사') }];
    return [{ t: '프로듀서 그만두기', ok: !busyWith(s, 'produce'), why: '작업 중인 앨범이 있다', danger: true, run: s => { t.st = 'ended'; return '프로듀서 일을 그만뒀다.'; } }];
  },
  monthly(s, t) {
    if (t.st !== 'active') return;
    t.months++;
    const n = slotsOn(s, 'c_producer'), p = me(s);
    if (n) { practice(s, p, 'compose', 1.1 * n, 1); useSkill(s, p, 'lyric', 0.3 * n); addStress(s, 1.5); }
    if (t.mode === 'in') {
      empMonth(s, 'producer', t);
      earn(s, t.sal, '월급', 'producer');
      // 회사가 소속 그룹의 앨범을 차례로 맡긴다 (석 달 작업 + 너댓 달 쉬고)
      if (!busyWith(s, 'produce') && --t.next <= 0) { t.next = U.int(4, 7); pinAssign(s, t); }
      return;
    }
    if (!busyWith(s, 'produce') && !s.inbox.some(m => m.kind === 'p_offer') && U.chance((0.025 + t.rep / 800) * pm(s, 'network') * (n ? 1.4 : 0.5))) {
      // 단골 가수가 있으면 셋 중 한 번은 그쪽에서 다시 맡긴다 (비용을 더 쳐 준다)
      const re = (t.clients || []).length && U.chance(0.35);
      const a = re ? U.pick(t.clients) : projArtist(s, Object.assign(makeArtist(s, t.rep), { sig: U.pick(TRENDS) }));
      sendMsg(s, 'p_offer', { from: `${a.name} 소속사`, title: re ? '다음 앨범도 맡아 달라는 의뢰' : '앨범 프로듀싱 의뢰', months: 6, d: { a, re, fee: Math.round((a.tier * 1500 + t.rep * 40) * (re ? 1.2 : 1) * 1e4), title: songTitle() } });
    }
  },
};
// 사내 프로듀서: 회사가 전담 그룹의 새 앨범을 맡긴다 (v155: 처음엔 한 그룹, 실력파 프로듀서가 되면 두 그룹을 번갈아)
function pinOwn(s, t) { return pTier(t, s) >= 2 ? t.groups.length : 1; }
function pinAssign(s, t) {
  const own = pinOwn(s, t), gi = own > 1 && t.lastGi === 0 ? 1 : 0, g = t.groups[gi];
  t.lastGi = gi;
  const w = startWork(s, 'produce', { fee: 0, title: songTitle(), a: { name: g.name, kind: g.kind, tier: t.tier, sig: g.sig, gi }, months: 3, slot: true, inh: true });
  queueEv(s, 'prod_plan', 0, { wid: w.id }, true);
  addLog(s, `회사에서 ${g.name}의 새 앨범 「${w.title}」 프로듀싱을 맡겼다.`, 'career');
}
INBOX.p_offer = {
  ic: '🎛️',
  text: (s, m) => `${m.d.re ? `지난 앨범이 크게 잘된 ${m.d.a.name}(${TIER_N[m.d.a.tier]} 기획사 ${m.d.a.kind}) 쪽에서 다음 앨범도 맡아 달라고 한다.` : `${m.d.a.name}(${TIER_N[m.d.a.tier]} 기획사 ${m.d.a.kind})의 새 앨범을 통째로 맡아 달라는 의뢰다.`}\n\n프로듀싱 비용 ${fmtWon(m.d.fee)} · 앨범 예산 ${fmtWon(PROD_BUD[m.d.a.tier])}쯤 (곡 모으기 · 타이틀곡 값 · 편곡 맡기기) · 작업 기간 석 달 (그동안 일정 한 칸이 작업으로 묶인다) · 컨셉 · 곡을 모을 곳 · 실을 곡과 타이틀곡을 내가 정한다`,
  ch: (s, m) => [
    { t: '맡는다', ok: s => trackOn(s, 'producer') && !pinOn(s) && !busyWith(s, 'produce'), h: pinOn(s) ? '회사 소속이라 다른 곳 의뢰는 맡을 수 없다' : busyWith(s, 'produce') ? '이미 작업 중인 앨범이 있다' : '', f: s => {
      earn(s, m.d.fee, '프로듀싱 비용');
      const a = Object.assign({}, m.d.a); if (!a.sig) a.sig = U.pick(TRENDS);
      const w = startWork(s, 'produce', { fee: m.d.fee, title: m.d.title, a, months: 3, slot: true });
      if (s.pending) queueEv(s, 'prod_plan', 0, { wid: w.id }, true); else fireEvent(s, 'prod_plan', { wid: w.id });
      return `${m.d.a.name}의 앨범 「${m.d.title}」 프로듀싱을 맡았다.`;
    } },
    { t: '거절한다', f: () => '프로듀싱 의뢰를 거절했다.' },
  ],
};
// 회사가 허락한 프로듀싱 의뢰 (v104, 9단계 겸직): 전속 계약 중인 아티스트는 프로듀서 일을 따로 못 하지만,
// 프로듀서가 될 만한 실력(producerReady)이 있으면 가끔 회사를 거쳐 의뢰가 들어온다. 직업이 아니라 한 번씩 맡는 일이다
// 비용 중 회사 몫은 지금 전속 계약의 회사 몫. 앨범을 만드는 과정(기획 · 데모곡 확보 · 실을 곡 고르기)은 프로듀서와 같다
function sideProdAg(s) {
  for (const id of ['idol', 'solo', 'band', 'actor', 'model']) if (trackOn(s, id) && jobTags(s, id).has('artist')) { const t = s.tracks[id]; return { agN: t.agN || '회사', cut: t.cut != null ? t.cut : 0.3 }; }
  return null;
}
E({
  id: 'p_side', cd: 12, cat: '프로듀싱 의뢰', title: '회사가 허락한 프로듀싱 의뢰', tag: 'career',
  p: s => !s.army && !s.hiatus && !matRest(s) && !trackOn(s, 'producer') && !busyWith(s, 'produce') && sideProdAg(s) && producerReady(s) ? 0.03 : 0,
  init(s, d) {
    const t = s.tracks.producer, rep = t.rep != null ? t.rep : 10, g = sideProdAg(s) || { agN: '회사', cut: 0.3 };
    d.agN = g.agN; d.cut = g.cut; d.title = songTitle();
    d.a = Object.assign(makeArtist(s, rep), { sig: U.pick(TRENDS) });
    d.fee = Math.round((d.a.tier * 1500 + rep * 40) * 1e4 / 1e5) * 1e5;
    d.net = Math.round(d.fee * (1 - d.cut) / 1e5) * 1e5;
  },
  text: (s, d) => `${d.a.name}(${TIER_N[d.a.tier]} 기획사 ${d.a.kind}) 쪽에서 새 앨범을 통째로 맡아 달라는 의뢰가 ${josa(d.agN, '을를')} 거쳐 들어왔다. 회사가 이번 한 번은 허락했다.\n\n프로듀싱 비용 ${fmtWon(d.fee)} · 회사 몫(${pctN(d.cut)})을 빼면 ${fmtWon(d.net)} · 작업 기간 석 달 (그동안 일정 한 칸이 작업으로 묶인다) · 컨셉 · 곡을 모을 곳 · 실을 곡과 타이틀곡을 내가 정한다`,
  ch: (s, d) => [
    { t: '맡는다', ok: s => !busyWith(s, 'produce'), h: busyWith(s, 'produce') ? '이미 작업 중인 앨범이 있다' : '', f: s => {
      earn(s, d.net, '프로듀싱 비용');
      const w = startWork(s, 'produce', { fee: d.net, title: d.title, a: d.a, months: 3, slot: true, side: true });
      if (s.pending) queueEv(s, 'prod_plan', 0, { wid: w.id }, true); else fireEvent(s, 'prod_plan', { wid: w.id });
      return `${d.a.name}의 앨범 「${d.title}」 프로듀싱을 맡았다.`;
    } },
    { t: '거절한다', f: () => '프로듀싱 의뢰를 거절했다.' },
  ],
});
function prodW(s, d) { const w = s.projects.find(x => x.id === d.wid); if (w && !w.a.sig) w.a.sig = U.pick(TRENDS); return w; }
// ───── 프로듀서의 두 창 (v155, 앨범 제작 틀 album.js) ─────
// 맡은 앨범 한 장에 한해 대표와 같은 일을 한다: ① 기획 · ② 데모곡 확보 (한 창) → 한 달 뒤 ④ 실을 곡 세 곡 + 타이틀곡 (A&R 팀장이 추린 다섯 곡에서)
// 돈은 그 가수 쪽이 준 앨범 예산에서 나간다 (곡을 모으는 데 · 타이틀곡 값 · 편곡 · 작사 맡기기). 녹음 디렉팅 창은 없어졌다 (녹음은 고를 것 없는 한 달)
// 편곡 · 작사를 맡기지 않으면 내가 직접 다듬는다 (내 악기 · 작곡 실력만큼)
const PROD_BUD = [0, 1500e4, 5000e4, 12000e4];
// 타이틀곡 완성도를 예전 평균(곡 점수 70쯤)에 맞추는 값 (v155 기준선)
const PROD_ADJ = 9;
function prodBud(w) { if (!w.bud) w.bud = Math.round(PROD_BUD[w.a.tier] * U.fl(0.8, 1.3) / 1e6) * 1e6; return w.bud; }
function prodLeft(w) { return prodBud(w) - ((w.alb && w.alb.spent) || 0); }
function prodX(s, w) { const A = w.alb || {}; return { tier: w.a.tier, rep: 20 + w.a.tier * 15, sig: w.a.sig, mem: [], prod: 0, budget: Math.max(300e4, prodLeft(w)), cs: A.cs || [w.c || w.a.sig], src: A.src || ['open'] }; }
// 곡을 심사하는 A&R 팀장: 사내 프로듀서면 우리 회사 A&R팀장, 프리랜서면 그 가수 회사 사람 (처음 볼 때 정한다)
function prodAnr(s, w) {
  let p = w.anr && s.people[w.anr];
  if (!p || !p.alive) { const t = s.tracks.producer, L = w.inh && t.ag && typeof coTeamPeople === 'function' ? coTeamPeople(s, t.ag + '#anr') : []; p = L[0] || pickIndustry(s, 'A&R 담당자'); w.anr = p.id; }
  return p;
}
function prodFit(s, w, c) { return c === w.a.sig ? '잘 어울린다' : ''; }
// 모인 곡을 A&R 팀장이 다섯 곡으로 추린다 (내가 쓴 곡은 심사 없이 올라간다)
function prodCollect(s, w, cs, src, spent) {
  const x = prodX(s, w); x.cs = cs; x.src = src; x.budget = Math.max(300e4, prodBud(w) - spent);
  const demos = albDemos(s, x), j = prodAnr(s, w), sc = albScreen(s, x, demos, j);
  w.alb = { cs, src, n: demos.length, five: sc.five, by: j.id, spent };
  if (sc.lost) w.alb.lost = { title: sc.lost.title, by: albBy(s, sc.lost), q: sc.lost.q };
  w.c = cs[0];
  return demos;
}
E({
  id: 'prod_plan', cat: '프로듀싱', title: '앨범 기획 · 데모곡 확보', tag: 'career',
  init(s, d) { const w = prodW(s, d); if (!w || (w.alb && w.alb.five)) d.skip = true; },
  text: (s, d) => { const w = prodW(s, d), j = prodAnr(s, w); return `${w.inh ? '회사에서 맡긴 ' : ''}${w.a.name}의 새 앨범 「${w.title}」 기획 회의다. 컨셉과 곡을 모을 곳을 정하자. 여러 개를 같이 고를 수 있고, 돈은 앨범 예산에서 나간다.\n\n요즘 유행 '${s.trend}' · ${w.a.name}의 대표 컨셉 '${w.a.sig}'\n앨범 예산 ${fmtWon(prodBud(w))} (곡을 모으는 데 · 타이틀곡 값 · 편곡 · 작사 맡기기)\n\n모인 곡은 A&R 팀장 ${josa(j.name, '이가')} 다섯 곡으로 추리고, 다음 달에 실을 곡을 정한다.`; },
  card: 'plan-card', // v208
  form: (s, d) => { const w = prodW(s, d), x = prodX(s, w); x.def = w.a.sig; return albPlanForm(s, x, c => [prodFit(s, w, c), `내 숙련도 ${Math.floor(cmGet(s, c))}`].filter(Boolean).join(' · ')); },
  sum: (s, d, v) => { const w = prodW(s, d), x = prodX(s, w), r = albPlanRead(s, x, v), n = ALB_SRC.filter(z => r.src.includes(z.k)).reduce((a, z) => a + albSrcCnt(x, z, r.cs.length), 0); return `컨셉 ${r.cs.length}개 · 데모곡 ${n}곡쯤 · 드는 돈 ${fmtWon(albPlanCost(x, r.cs, r.src))} · 앨범 예산 ${fmtWon(prodBud(w))}`; },
  // 자동 플레이: 대표 컨셉에 외부 공모, 예산이 넉넉하면 지명 의뢰, 작곡을 잘하면 내 곡도
  sim: (s, d) => { const w = prodW(s, d), x = prodX(s, w), v = { s_open: true }; v['c_' + w.a.sig] = true; if (ALB_SRC.find(z => z.k === 'name').cost[x.tier] * 2.5 < prodBud(w)) v.s_name = true; if (lv(me(s), 'compose') >= 45) v.s_me = true; return v; },
  submit(s, d, v) {
    const w = prodW(s, d), x = prodX(s, w), r = albPlanRead(s, x, v), p = me(s);
    if (!r.cs.length) return { err: '컨셉을 하나 이상 골라 주세요' };
    if (!r.src.length) return { err: '곡을 모을 곳을 하나 이상 골라 주세요' };
    const cost = albPlanCost(x, r.cs, r.src);
    if (cost > prodBud(w)) return { err: `앨범 예산이 ${fmtWon(cost - prodBud(w))} 모자라요` };
    for (const c of r.cs) cmGain(s, c, 4 / r.cs.length);
    if (r.src.includes('me')) { useSkill(s, p, 'compose', 2); cmGain(s, r.cs[0], 3); }
    const demos = prodCollect(s, w, r.cs, r.src, cost), j = s.people[w.alb.by];
    return { log: `${w.a.name} 앨범 「${w.title}」 기획을 마쳤다. ${albDemoSay(r.cs, demos)}이 모였다. A&R 팀장 ${josa(j.name, '이가')} 심사한다.${cost ? ` (예산에서 ${fmtWon(cost)})` : ''}` };
  },
});
// ④ 실을 곡 · 타이틀곡: A&R 팀장이 추린 다섯 곡에서 세 곡을 체크하고 타이틀곡을 하나 찍는다. 곡 정보는 내 듣는 귀만큼 보인다
function prodPickRead(w, v) { const F = w.alb.five, idx = F.map((x, i) => i).filter(i => albOn(v, 'p' + i)), ti = v.ti ? +String(v.ti).slice(1) : -1; return { idx, ti: idx.includes(ti) ? ti : -1, pol: albPolRead(v) }; }
function prodPickCost(s, w, r) { const F = w.alb.five; return (r.ti >= 0 ? albSongCost(null, F[r.ti]) : 0) + albPolPay(s, prodX(s, w), r.pol); }
// 편곡자 · 작사가 후보 (v165): 앨범마다 한 번 정해 둔다. 지난번 맡긴 사람은 늘 후보에 (s.prodPol)
function prodPolC(s, w) { return w.alb.polC || (w.alb.polC = albPolCands(s, s.prodPol)); }
// 맡긴 쪽은 그 사람 실력, 안 맡긴 쪽은 내가 직접 (편곡은 악기 · 작곡, 작사는 작사 실력)
function prodPol(s, p, sel) {
  const a = sel.arr && s.people[sel.arr], l = sel.lyr && s.people[sel.lyr];
  const da = a ? U.clamp(0.25 + lv(a, 'compose') * 0.02 + U.normal(0, 0.35), 0.5, 2.5) : U.clamp(0.3 + prodArr(p) * 0.03 + U.normal(0, 0.4), 0, 2.8);
  const dl = l ? U.clamp(0.25 + lv(l, 'lyric') * 0.015 + U.normal(0, 0.35), 0.5, 2) : U.clamp(0.1 + (has(p, 'lyric') ? lv(p, 'lyric') * 0.006 : 0) + U.normal(0, 0.2), 0, 0.8);
  return { dq: da + dl, arr: a ? a.name : '나', lyr: l ? l.name : '나', aid: a ? a.id : null, lid: l ? l.id : null };
}
// 내가 직접 편곡 · 작사로 다듬을 때 (악기 · 작곡 실력)
function prodSelfDq(p) { return U.clamp(0.4 + prodArr(p) * 0.03 + (has(p, 'lyric') ? lv(p, 'lyric') * 0.006 : 0) + U.normal(0, 0.5), 0, 3.5); }
E({
  id: 'prod_song', cat: '프로듀싱', title: '실을 곡 · 타이틀곡', tag: 'career',
  init(s, d) {
    const w = prodW(s, d); if (!w) { d.skip = true; return; }
    if (w.alb && w.alb.sel) { d.skip = true; return; }
    // 예전 세이브 · 기획 창을 못 거친 앨범: 대표 컨셉 하나에 외부 공모로 모은다
    if (!w.alb || !w.alb.five) prodCollect(s, w, [w.c || w.a.sig], ['open'].concat(has(me(s), 'compose') ? ['me'] : []), 0);
  },
  text: (s, d) => { const w = prodW(s, d), a = w.alb, j = s.people[a.by], need = Math.min(ALB_PICK, a.five.length); return `${w.a.name} 앨범 「${w.title}」에 실을 곡을 정할 차례다.\n\n모인 데모곡 ${a.n}곡 가운데 ${j ? `A&R 팀장 ${josa(j.name, '이가')}` : 'A&R팀이'} ${a.five.length}곡을 추려 왔다. 실을 ${need}곡을 체크하고, 그중 타이틀곡을 하나 찍자. 내 곡을 타이틀로 하면 저작권료를 더 받는다.\n\n남은 앨범 예산 ${fmtWon(prodLeft(w))} · 타이틀곡 값과 편곡 · 작사를 맡길 때 드는 돈이 여기서 나간다. 맡기지 않으면 내가 직접 다듬는다 (내 편곡 실력 ${Math.round(prodArr(me(s)))}).`; },
  form: (s, d) => { const w = prodW(s, d), p = me(s); return w.alb.five.map((x, i) => ({ k: 'p' + i, type: 'check', label: x.title })).concat(albPolFields(s, prodX(s, w), prodPolC(s, w), s.prodPol, { arr: [{ v: '', label: '내가 직접 편곡한다', sub: '악기 · 작곡 실력만큼 다듬어진다' }], lyr: [{ v: '', label: '내가 직접 다듬는다', sub: has(p, 'lyric') ? `작사 ${lvi(p, 'lyric')}레벨` : '작사를 못 해서 조금만 다듬어진다' }] }, () => p)); },
  tbl: (s, d) => {
    const w = prodW(s, d), v = me(s);
    const rows = w.alb.five.map((x, i) => { const c = x.mine ? v : x.cid && s.people[x.cid], tag = cTag(s, x.c, w.a.sig); return { k: 'p' + i, tr: x.c === s.trend, sig: x.c === w.a.sig, cells: {
      t: [x.title, `「${x.title}」`], by: [albBy(s, x), albBy(s, x)], c: [x.c, `${x.c}${tag ? ` (${tag})` : ''}`], lv: c ? coCellLv(v, c, 'compose', !!x.mine) : [-1, '?'],
      q: coCellG(grade5(v, x.q, 'q', 'compose'), 'q'), m: x.m == null ? [-1, '-'] : coCellG(grade5(v, x.m, 'pot', 'compose')), p: [x.price, x.price ? fmtWon(x.price) : '-'] } }; });
    return { cols: [['t', '제목'], ['by', '작곡가'], ['c', '컨셉'], ['lv', '작곡 레벨'], ['q', '완성도'], ['m', '컨셉 숙련도'], ['p', '곡값']], rows, radio: { k: 'ti', n: '타이틀' }, sort: ['q', -1] };
  },
  sum: (s, d, v) => { const w = prodW(s, d), r = prodPickRead(w, v); return `체크 ${r.idx.length}곡${r.ti >= 0 ? ` · 타이틀 「${w.alb.five[r.ti].title}」` : ''} · 드는 돈 ${fmtWon(prodPickCost(s, w, r))} · 남은 예산 ${fmtWon(prodLeft(w))}`; },
  // 자동 플레이: 내 귀로 들은 완성도가 좋은 곡부터, 타이틀은 예산 안에서
  sim: (s, d) => {
    const w = prodW(s, d), F = w.alb.five, need = Math.min(ALB_PICK, F.length), g = i => GRADE_W.q.indexOf(grade5(me(s), F[i].q, 'q', 'compose')) + (F[i].c === w.a.sig ? 0.5 : 0) + U.fl(0, 0.8);
    const I = F.map((x, i) => i).sort((a, b) => g(b) - g(a)), ti = I.find(i => F[i].price <= prodLeft(w)) ?? I.slice().sort((a, b) => F[a].price - F[b].price)[0];
    const v = { ti: 'p' + ti }; [ti].concat(I.filter(i => i !== ti)).slice(0, need).forEach(i => v['p' + i] = true);
    if (prodLeft(w) - F[ti].price > albPolCost(prodX(s, w)) * 1.5 && prodArr(me(s)) < 45) v.arr = prodPolC(s, w).arr[0] || '';
    return v;
  },
  submit(s, d, v) {
    const w = prodW(s, d), a = w.alb, p = me(s), need = Math.min(ALB_PICK, a.five.length), r = prodPickRead(w, v);
    if (r.idx.length !== need) return { err: `실을 곡을 ${need}곡 체크해 주세요 (지금 ${r.idx.length}곡)` };
    if (r.ti < 0) return { err: '체크한 곡 가운데 타이틀곡을 하나 찍어 주세요' };
    const cost = prodPickCost(s, w, r);
    if (cost > prodLeft(w)) return { err: `앨범 예산이 ${fmtWon(cost - prodLeft(w))} 모자라요` };
    const picks = r.idx.map(i => a.five[i]), ti = a.five[r.ti], x = prodX(s, w);
    const pol = r.pol.arr || r.pol.lyr ? prodPol(s, p, r.pol) : { dq: prodSelfDq(p), arr: '나', lyr: '나' };
    if (!r.pol.arr) for (const k of ['piano', 'keyboard', 'guitar']) if (has(p, k)) useSkill(s, p, k, 1);
    if (!r.pol.lyr && has(p, 'lyric')) useSkill(s, p, 'lyric', 1);
    a.spent += cost; a.sel = { p: r.idx, ti: r.ti, pol: r.pol }; s.prodPol = Object.assign({}, r.pol);
    for (const y of picks) { const c = y.cid && s.people[y.cid]; if (c && c.ind) { meetAt(s, c, `${w.a.name} 「${y.title}」`, 'producer'); bond(s, c, y === ti ? 3 : 1); } }
    for (const id of [pol.aid, pol.lid]) { const c = id && s.people[id]; if (c) { meetAt(s, c, `${w.a.name} 「${ti.title}」`, 'producer'); bond(s, c, 2); } }
    if (ti.mine) { cmGain(s, ti.c, 6); useSkill(s, p, 'compose', 2); } else useSkill(s, p, 'scout', 2);
    const side = picks.filter(y => y !== ti);
    w.sq = ti.q + pol.dq; w.own = !!ti.mine; w.c = ti.c; w.tt = ti.title; w.side = side.length ? side.reduce((n, y) => n + y.q, 0) / side.length : null;
    w.sub = side.filter(y => y.mine).map(y => y.title);
    w.mk = albMk(s, a, picks, ti, pol, '나');
    if (a.lost && U.chance(0.5)) queueEv(s, 'prod_lost', U.int(3, 6), { title: a.lost.title, by: a.lost.by, q: a.lost.q, a: w.a.name }, true);
    return { log: `${w.a.name} 앨범 「${w.title}」에 실을 곡을 정했다. 타이틀곡은 ${ti.mine ? '내가 쓴' : `${albBy(s, ti)}의`} 「${ti.title}」 ('${ti.c}' 컨셉). ${r.pol.arr || r.pol.lyr ? `${pol.arr === '나' ? '편곡은 내가 직접 한다' : `편곡은 ${pol.arr}에게 맡겼다`}. ${pol.lyr === '나' ? '작사는 내가 다듬는다' : `작사는 ${pol.lyr}에게 맡겼다`}.` : '편곡 · 작사는 내가 직접 다듬는다.'}` };
  },
});
// 심사에서 떨어진 곡이 다른 가수 곡으로 나와 잘됐다 (내 탓은 아니지만 아쉽다)
E({
  id: 'prod_lost', cat: '업계 소식', title: '놓친 곡', tag: 'career',
  init(s, d) { d.peak = U.clamp(Math.round(34 - (d.q - 55) * 1.6 + U.normal(0, 5)), 1, 50); },
  text: (s, d) => `${d.a} 앨범 심사에서 A&R팀이 떨어뜨린 ${josa(`「${d.title}」`, '이가')} 다른 가수의 곡으로 나와 차트 ${d.peak}위에 올랐다. (작곡 ${d.by})`,
  ch: (s, d) => [{ t: '확인', f: () => `${d.a} 앨범 심사에서 떨어진 ${josa(`「${d.title}」`, '이가')} 다른 곳에서 나와 차트 ${d.peak}위에 올랐다.` }],
});
// 프로듀서의 편곡 실력: 악기 또는 작곡
function prodVoc(p) { return jobMix([[lv(p, 'scout'), JS_], [Math.max(lv(p, 'vocal'), lv(p, 'rap')), JM_]]); }
function prodArr(p) { return Math.max(lv(p, 'piano'), lv(p, 'keyboard'), lv(p, 'guitar'), lv(p, 'compose') * 0.6); }
// 예전 세이브에 남은 녹음 디렉팅 창은 건너뛴다 (v155: 녹음은 고를 것 없는 한 달)
E({ id: 'prod_rec', cat: '프로듀싱', title: '녹음', tag: 'career', init(s, d) { d.skip = true; }, text: () => '', ch: () => [{ t: '확인', f: () => '' }] });
WORK_TYPES.produce = {
  n: '앨범 프로듀싱', ic: '🎛️',
  status: (s, w) => `${w.a.name} 앨범 「${w.title}」${w.c ? ` · '${w.c}' 컨셉` : ''} · ${w.left}개월 남음`,
  monthly(s, w) {
    const p = me(s); useSkill(s, p, 'compose', 1.6); useSkill(s, p, 'lyric', 0.5); for (const k of ['piano', 'keyboard', 'guitar']) if (has(p, k)) useSkill(s, p, k, 0.3); addStress(s, 2.5);
    // 첫 달엔 실을 곡을 정한다 → 편곡 · 작사 한 달 → 녹음 한 달 → 앨범이 나온다 (v155: 녹음 디렉팅 창은 없어졌다)
    if (w.left === 3) queueEv(s, 'prod_song', 0, { wid: w.id }, true);
    // 다른 일에 밀려 아직 못 정한 게 있으면 발매를 한 달 미룬다 (최대 석 달)
    if (w.left === 1 && (w.ext || 0) < 3 && (hasQ(s, 'prod_song') || hasQ(s, 'prod_plan'))) { w.left++; w.ext = (w.ext || 0) + 1; }
  },
  finish(s, w) {
    const t = s.tracks.producer, p = me(s), c = w.c || w.a.sig;
    // 회사가 허락한 의뢰(w.side): 프로듀서 직업이 없어도 앨범 수 · 히트 · 평판은 남겨 둔다 (나중에 프로듀서가 되면 이어진다)
    if (t.rep == null) t.rep = 10;
    t.albums = t.albums || 0; t.hits = t.hits || 0;
    const k0 = pTier(t, s);
    // 사내 프로듀서가 맡은 회사 그룹이면 그 그룹의 팬 수로 셈하고, 앨범이 잘되면 그 그룹 팬이 는다
    const g = w.inh && t.groups ? t.groups[w.a.gi] : null;
    const fans = g ? g.f : [5e3, 5e4, 5e5][w.a.tier - 1] * U.fl(0.5, 2);
    // v155: 타이틀곡 완성도 + 편곡 · 작사 (w.mk가 있으면 새 틀. 예전 세이브는 예전 식에 녹음 디렉팅 값)
    const q = w.mk ? w.sq + PROD_ADJ + t.rep * 0.05 : (w.sq != null ? w.sq : lv(p, 'compose') * 0.85 + cmBonus(s, c)) + (w.rq || 0) * 0.7 + t.rep * 0.05;
    const sc = songScore(s, { perf: 20 + w.a.tier * 8 + U.normal(0, 4), q, fans, tier: w.a.tier, trend: c === s.trend, bonus: 2 + (c === w.a.sig ? 3 : 0) });
    // v279: 주 단위 차트 — peak는 발매 첫 주 순위다 (wChartStart). 사내 프로듀서가 맡은 회사 그룹이면 주마다 그 그룹의 지금 팬 수로, 의뢰로 만난 가수면 여기서 뽑은 팬 수로 8주 내내 셈한다
    //   10위 안(히트 · 단골 가수 · 성과급) · 5위 안(마일스톤) · 3위 안(성과급 두 배)은 첫 주에 넘은 것만 지금 주고, 나머지는 그 순위에 처음 오른 주에 준다 (wChartUp — 성과급은 차액만, 회사를 떠났으면 없다)
    const wc = wChartStart(s, { wj: 'producer', cal: g ? 'prodin' : 'producer', title: w.tt || w.title, a: w.a, sc, fans, g, ag: g ? t.ag : null }), peak = wc.peak;
    wc.e.inh = w.inh ? 1 : 0; wc.e.side = w.side ? 1 : 0; wc.e.art = { name: w.a.name, kind: w.a.kind, tier: w.a.tier, sig: w.a.sig }; wc.e.sal = w.inh && t.mode === 'in' ? t.sal : 0;
    // 사내 프로듀서는 판권을 회사가 가져서 저작권료가 적고, 대신 크게 잘되면 성과급이 나온다
    const roy = addCatalog(s, w.title, '프로듀싱', sc, (w.own ? 1.5 : 1) * (w.inh ? 0.5 : 1), 'producer') + (w.sub || []).reduce((m, tt) => m + addCatalog(s, tt, '작곡', sc, 0.25, 'producer'), 0);
    if (g) g.f = Math.max(0, g.f + fanGainRaw(sc, g.f, 0.6 + w.a.tier * 0.2, starCap(60, 'kr')));
    // 이 곡으로 는 팬까지 넣은 수 — 다음 달에 '갑자기 유명해졌나'를 볼 때의 출발점 (music.js chartRun)
    if (g) wc.e.f = wChartFans(wc.e, g);
    t.albums++;
    const wu = wChartUp(s, wc.e, 0, peak, 1), bonus = wu.bonus || 0;
    t.rep = U.clamp(t.rep + (sc - 55) / 6, 0, 100);
    // 크게 잘되면 그 가수가 단골이 된다 (wChartUp)
    const fresh = !!wu.cli;
    addWork(s, { type: '프로듀싱 앨범', title: w.title, by: w.a.name, sc, note: chartText(peak) + (c ? ` · '${c}'` : ''), pay: (w.fee || 0) + bonus, ck: wc.e.id });
    if (t.albums === 1) milestone(s, `${age(s)}세에 처음으로 앨범을 프로듀싱했다 (${w.a.name} 「${w.title}」).`);
    const k1 = pTier(t, s), up = !w.side && k1 > k0;
    if (up && k1 >= 4) milestone(s, `${age(s)}세에 ${josa(P_TIERS[k1], '이가')} 되었다.`);
    return { text: `${w.a.name}의 ${josa(`「${w.title}」`, '이가')} 나왔다. (내가 프로듀싱 · '${c}' 컨셉 · 타이틀곡 ${w.tt ? `「${w.tt}」 ${w.own ? '내 곡' : `작곡 ${w.mk.pk[0].by}`}` : w.own ? '내 곡' : w.sq != null ? '공모 곡' : '-'})${w.mk && w.mk.pk.length > 1 ? `\n실린 곡: ${w.mk.pk.map(x => `「${x.t}」 ${x.by}`).join(' · ')}` : ''}\n\n${chartText1(peak)}\n매달 들어올 저작권료 약 ${fmtWon(roy)}\n프로듀서 평판 ${Math.round(t.rep)}` + (bonus ? `\n회사에서 성과급 ${fmtWon(bonus)}을 받았다.` : '') + (fresh ? `\n\n${josa(w.a.name, '이가')} 다음 앨범도 맡기고 싶어 한다. (단골 가수)` : '') + (up ? `\n\n🎉 ${josa(P_TIERS[k1], '으로')} 올라섰다!` : ''), log: `프로듀싱한 ${w.a.name}의 「${w.title}」 ${chartText1(peak)}.` + (up ? ` ${josa(P_TIERS[k1], '으로')} 올라섰다.` : '') };
  },
};

// ════════ 회사 직원 계약 (A&R·트레이너 공통) ════════
// 2년 계약. 끝나면 회사가 그동안의 평가를 보고 재계약을 제안하거나(월급을 협상할 수 있다) 내보낸다
// 직원 계약은 다른 회사와 계약하는 것만 막고, 혼자 하는 활동(인디 밴드·인디 가수 등)은 막지 않는다
const EMP_N = { anr: 'A&R', trainer: '트레이너', producer: '사내 프로듀서' };
const EMP_KEEP = 15;
// 월급이 오를 수 있는 끝: 그 자리(직원·팀장)를 시작할 때 받은 월급의 2.2배. 팀장이 되면 팀장 첫 월급이 새 기준이 된다
function empSalCap(t) { return Math.round((t.salBase || t.sal) * 2.2 / 1e5) * 1e5; }
function empMonth(s, kind, t) { if (t.cEnd == null) t.cEnd = t.months + 12; if (t.months >= t.cEnd) queueEv(s, 'emp_renew', 0, { kind }); }
// 팀장: 평가 70 · 경력 5년이면 자격이 되고, 팀장 자리가 비면 동료와 겨뤄 팀장이 된다 (v391 lead.js). 40 밑으로 떨어지면 내려온다
// 팀장은 책임이 크다: 내 성과가 팀 평가에 1.8배로 반영된다 (오를 때도 떨어질 때도)
const LEAD_UP = 70, LEAD_DOWN = 40, LEAD_MULT = 1.8;
function leadRaise(kind) { return 1.3; }
function empRep(s, kind, t, v) { t.rep = U.clamp(t.rep + v * (t.lead ? LEAD_MULT : 1), 0, 100); return empLeadCheck(s, kind, t); }
function empLeadCheck(s, kind, t) {
  if (t.lead && t.rep < ldDown(kind)) {
    ldOff(s, kind);
    addLog(s, `평가가 떨어져 ${t.agN} ${LD_N[kind]} 자리에서 내려왔다. 월급도 ${fmtWon(t.sal)}으로 줄었다.`, 'career');
    return 'down';
  }
  return '';
}
// 경력: 예전에 같은 일을 한 기간(개월)과 성과. 채용될 때 더 좋게 봐 주고, 오래 했거나 팀장을 해 봤으면 팀장 자리가 빈 회사에 처음부터 팀장으로 들어갈 수 있다 (v391 lead.js ldHired)
function empExpMonths(s, kind) { return (s.careerLog || []).filter(c => c.id === kind && c.from != null && c.to != null).reduce((a, c) => a + Math.max(0, c.to - c.from), 0); }
function empExpBonus(s, kind) { const t = s.tracks[kind] || {}; return Math.min(10, empExpMonths(s, kind) / 12 * 1.5 + (kind === 'anr' ? (t.hits || 0) * 0.8 : (t.debuts || 0)) + (t.everLead ? 3 : 0)); }
function empStartLead(s, kind) { return !!(s.tracks[kind] || {}).everLead || empExpMonths(s, kind) >= 60; }
// 처음 월급: 경력 1년마다 5% 더 (최대 30%), 대리 · 팀장으로 들어가면 그만큼 더 (v392 lead.js ldJrHire)
function empStartSal(s, kind, base, lead) { return Math.round(base * (1 + Math.min(0.3, empExpMonths(s, kind) / 12 * 0.05)) * (ldJrHire(s, kind) ? LD.jr.sal : 1) * (lead ? leadRaise(kind) : 1) / 1e5) * 1e5; }
function empStartRep(s, kind, lead) { const r = 20 + Math.min(25, empExpMonths(s, kind) / 12 * 4); return lead ? Math.max(r, 50) : r; }
function leaveEmp(s, kind, why) {
  // 사내 프로듀서는 회사를 나와도 프로듀서 일은 이어 간다 (프리랜서로)
  if (kind === 'producer') return pinLeave(s, why);
  // 애니메이터는 회사를 나와도 프리랜서로 이어 간다
  if (kind === 'animator') return anLeave(s, why);
  // v250: 번역가도 회사를 나오면 프리랜서로 이어 간다 (translator.js)
  if (kind === 'translator') return tlLeave(s, why);
  // v391: 편집자도 (예전엔 재계약이 안 되면 편집자 일이 아예 끝났다)
  if (kind === 'editor') return edLeave(s, why);
  const t = s.tracks[kind];
  if (kind === 'anr') anrOff(s); // v383: 고르던 곡을 마치고 팀의 자리를 비운다
  t.st = 'ended'; t.endNote = `${t.agN} ${t.hd ? '본부장' : kind === 'marketer' ? (t.lead ? '마케팅 팀장' : MK_TIERS[t.tier]) : EMP_N[kind]} (${why})`;
  if (kind === 'marketer') (t.hist = t.hist || []).push(t.endNote); // v390: 마케터 경력 (예전엔 '회사 그만두기'만 적어 권고사직 · CEO로 그만둔 일이 빠졌다)
  if (t.students) for (const id of t.students) { const x = s.people[id]; if (x && x.rel === '제자') x.rel = '지인'; }
  return `${josa(t.agN, '을를')} 나왔다.`;
}
function renewEmp(s, kind, d) {
  const t = s.tracks[kind];
  t.sal = d.sal; t.cEnd = t.months + d.months;
  return `${josa(t.agN, '과와')} 재계약했다. (월급 ${fmtWon(d.sal)} · ${yrs(d.months)})`;
}
function empNego(kind, start) {
  return {
    what: d => d.renew ? `그동안의 평가(${Math.round(d.rep)})를 보고 월급을 정했다. (지금 월급 ${fmtWon(d.cur)})` : `${EMP_N[kind]} 직원 계약이다. 계약 기간이 끝나면 그동안의 평가를 보고 재계약한다.`,
    block: (s, d) => !d.renew && agencyContract(s) ? contractWhy(s) : '',
    sign: (s, d) => d.renew ? renewEmp(s, kind, d) : start(s, d),
    refuse: (s, d) => d.renew ? leaveEmp(s, kind, '재계약 안 함') : '입사 제안을 거절했다.',
    lost: (s, d) => d.renew ? `${josa(d.agN, '이가')} 재계약 제안을 거둬들였다. 계약 기간이 끝나 회사를 나오게 됐다.` + (leaveEmp(s, kind, '재계약 불발'), '') + fx(s, { stress: 5 }) : `${d.agN}에서 채용을 없던 일로 했다.` + fx(s, { stress: 5 }),
  };
}
E({
  id: 'emp_renew', cat: '계약', title: '직원 계약 만료', tag: 'career',
  init(s, d) {
    const t = s.tracks[d.kind];
    if (!trackOn(s, d.kind) || t.cEnd == null || t.months < t.cEnd) { d.skip = true; return; }
    d.rep = t.rep;
    if (t.rep >= EMP_KEEP) {
      // 평가가 좋을수록 월급을 많이 올려 준다. 조건은 협상할 수 있다
      const up = t.rep >= 70 ? 0.1 : t.rep >= 45 ? 0.06 : 0.03, cap = empSalCap(t);
      d.skip = true;
      startNego(s, { kind: d.kind, renew: true, ag: t.ag, agN: t.agN, rep: t.rep, cur: t.sal, salCap: cap, sal: Math.min(Math.max(t.sal, cap), Math.round(t.sal * (1 + up) / 1e5) * 1e5), months: 24, lev: U.clamp(t.rep / 100, 0.1, 0.9) });
    }
  },
  text: (s, d) => { const t = s.tracks[d.kind]; return `${josa(t.agN, '과와')}의 계약 기간이 끝났다. 회사는 재계약하지 않기로 했다. 그동안의 평가가 ${Math.round(d.rep)}에 그쳤다는 이유다.\n\n다른 회사에 다시 지원할 수 있다.`; },
  ch: (s, d) => [{ t: '짐을 정리한다', f: s => leaveEmp(s, d.kind, '재계약 안 됨') + fx(s, { stress: 6 }) }],
});

// ════════ 사내 프로듀서 (기획사 소속 프로듀서) ════════
// A&R처럼 2년 직원 계약. 월급을 받고, 회사가 소속 그룹 둘의 앨범을 차례로 맡긴다 (pinAssign)
// 앨범 하나하나는 프리랜서와 똑같이 컨셉·타이틀곡·녹음을 정한다. 저작권료는 절반, 차트 10위 안이면 월급 2배(3위 안이면 4배) 성과급
// 재계약은 프로듀서 평판으로 본다. 회사를 나오면 프리랜서 프로듀서로 돌아간다
const PIN_SAL = [0, 250, 350, 500];
const PIN_THR = [0, 28, 38, 48];
// v99 (8-5): 작곡(강함) · 스카우트(보통) + 평판 · 앨범 수 + 면접 통찰력(보통, 가산점). 작사 · 악기는 뺐다
function pinScore(s) { const p = me(s), t = s.tracks.producer || {}; return jobMix([[lv(p, 'compose'), JS_], [lv(p, 'scout'), JM_]]) + Math.max(t.rep || 0, (s.tracks.composer.rep || 0) * 0.6) * 0.25 + Math.min(10, (t.albums || 0) * 1.5) + talB(p.tal.insight, false); }
function pinReady(s) { return producerReady(s) || (s.tracks.producer.albums || 0) > 0; }
// v206: 회사마다 따로 (구직활동 회사별 보기에서 그 회사 아래에). 같은 회사는 반년 뒤 다시
// v354: all — 빈 자리 (game.js coIsOff)까지 (불러올 때 회사마다 지원 항목을 만드는 곳만 — 지원 항목은 gateApplies가 빈 자리면 숨긴다)
function staffAgs(kinds, all) { return AGENCIES.filter(a => kinds.includes(a.kind) && a.mkt === 'kr' && (all || !a.off)); }
for (const ag of staffAgs(['music'], true)) JOB_APPLY.push({
  id: 'pin_' + ag.id, co: ag, trk: 'producer', g: '🎛️ 프로듀서', get n() { return `${ag.n} 사내 프로듀서 채용`; }, get tag() { return `${TIER_N[ag.tier]} · 월급 ${fmtWon(PIN_SAL[ag.tier] * 1e4)}`; }, // v257: 물가가 곱해지게 볼 때마다 만든다
  show: s => !pinOn(s) && age(s) >= 20,
  h: s => `합격 가능성 ${fmtPct(empP(s, audP(coFocus(s, 'pin', ag.con, pinScore(s)) + empExpBonus(s, 'producer'), PIN_THR[ag.tier])))}${milH(s)} · 결과는 다음 달 · 회사 소속 그룹의 앨범을 맡는다 · 작곡 실력과 평판을 본다`,
  ok: s => pinReady(s) && !s.army && !agencyContract(s) && !busyWith(s, 'produce') && !hasQ(s, 'pin_res') && !(s.cd['pin_' + ag.id] > s.t),
  why: s => s.army ? '군 복무 중' : agencyContract(s) ? contractWhy(s) : busyWith(s, 'produce') ? '맡은 앨범 작업을 먼저 끝내야 한다' : !pinReady(s) ? `아직 조건이 안 된다 (작곡 ${lvi(me(s), 'compose')}레벨 · 작곡가 평판 ${Math.round(s.tracks.composer.rep || 0)} · 히트 ${s.tracks.composer.hits || 0}곡)` : hasQ(s, 'pin_res') ? '결과를 기다리는 중' : '얼마 전에 지원했다 (반년 뒤 다시)',
  cdk: 'pin_' + ag.id, run: s => { s.cd['pin_' + ag.id] = s.t + 6; queueEv(s, 'pin_res', 1, { ag: ag.id, p: empP(s, audP(coFocus(s, 'pin', ag.con, pinScore(s)) + empExpBonus(s, 'producer'), PIN_THR[ag.tier])) }); return `${ag.n} 사내 프로듀서 채용에 지원했다.`; },
});
E({
  id: 'pin_res', cat: '채용', title: '사내 프로듀서 채용 결과', tag: 'career',
  init(s, d) { d.pass = U.chance(d.p); d.sal = empStartSal(s, 'producer', PIN_SAL[AG[d.ag].tier] * 1e4, false); },
  text: (s, d) => d.pass ? `${AG[d.ag].n} 사내 프로듀서로 합격했다! 회사가 제시한 월급은 ${fmtWon(d.sal)}.\n\n회사가 소속 그룹의 앨범을 차례로 맡긴다. 앨범이 크게 잘되면 성과급이 나온다.` : `${AG[d.ag].n} 사내 프로듀서 채용에 떨어졌다.`,
  ch: (s, d) => d.pass ? [
    { t: '입사 조건을 들어 본다', ok: s => !agencyContract(s) && !busyWith(s, 'produce'), h: agencyContract(s) ? contractWhy(s) : busyWith(s, 'produce') ? '맡은 앨범 작업을 먼저 끝내야 한다' : '월급을 협상할 수 있다', f: s => startNego(s, { kind: 'producer', ag: d.ag, agN: AG[d.ag].n, sal: d.sal, months: 24, lev: U.clamp((d.p - 0.5) * 0.8 + 0.3, 0.05, 0.8) }) },
    { t: '거절한다', f: () => '입사 제안을 거절했다.' },
  ] : [{ t: '확인', f: () => `${AG[d.ag].n} 사내 프로듀서 채용에 떨어졌다.` }],
});
function startPin(s, d) {
  const ag = AG[d.ag], old = s.tracks.producer || { st: 'none' }, was = trackOn(s, 'producer');
  const groups = [0, 1].map(() => ({ name: newGroupName(s), kind: U.pick(['걸그룹', '보이그룹']), sig: U.pick(TRENDS), f: Math.round([3e3, 3e4, 3e5][ag.tier - 1] * U.fl(0.5, 2)) }));
  const t = s.tracks.producer = Object.assign({}, old, { st: 'active', mode: 'in', ag: d.ag, agN: ag.n, tier: ag.tier, months: was ? old.months || 0 : 0, rep: Math.max(10, old.rep || 0, (s.tracks.composer.rep || 0) * 0.6), albums: old.albums || 0, hits: old.hits || 0, sal: d.sal, salBase: d.sal, groups, next: 2 });
  t.cEnd = t.months + d.months;
  milestone(s, `${age(s)}세에 ${ag.n} 사내 프로듀서가 되었다.`);
  if (!t.sn) askStageName(s, 'producer');
  return `${ag.n}에 사내 프로듀서로 입사했다. 월급 ${fmtWon(d.sal)} · 계약 ${yrs(d.months)}. 맡은 그룹은 ${groups.map(g => g.name).join('·')}.`;
}
NEGO.producer = empNego('producer', startPin);
function pinLeave(s, why) {
  const t = s.tracks.producer, n = t.agN;
  t.mode = 'free'; t.pastAg = (t.pastAg || []).concat(`${n} 사내 프로듀서 (${why})`);
  for (const k of ['ag', 'agN', 'tier', 'cEnd', 'sal', 'salBase', 'groups', 'next']) delete t[k];
  return `${josa(n, '을를')} 나왔다. 이제 프리랜서 프로듀서로 일한다.`;
}

// ════════ A&R 담당자 ════════
// 기획사 직원. v383: 그 회사의 실제 A&R 팀 · 실제 곡 창고에서 일한다 (아래 '실제 A&R 팀에서 일하는 플레이어')
const ANR_SAL = [0, 170, 200, 240];
const ANR_THR = [0, 12, 20, 28];
// v99 (8-5): 스카우트(강함) · 학업(보통, 서류) + 음감(강함, 가산점: '귀') + 면접 통찰력(보통, 가산점). 음악 특기는 음감이 대신 본다
function anrScore(s) { const p = me(s); return jobMix([[lv(p, 'scout'), JS_], [lv(p, 'study'), JM_]]) + talB(p.tal.music, true) + talB(p.tal.insight, false); }
for (const ag of staffAgs(['music'], true)) JOB_APPLY.push({
  id: 'anr_' + ag.id, co: ag, trk: 'anr', g: '🎧 A&R 담당자', get n() { return `${ag.n} A&R 채용`; }, get tag() { return `${TIER_N[ag.tier]} · 월급 ${fmtWon(ANR_SAL[ag.tier] * 1e4)}${ldTag('anr', ag.id)}`; }, // v257
  show: s => !trackOn(s, 'anr') && age(s) >= 20,
  h: s => `합격 가능성 ${fmtPct(empP(s, audP(anrScore(s) + empExpBonus(s, 'anr'), ANR_THR[ag.tier])))}${milH(s)} · 결과는 다음 달 · 곡을 고르는 안목(스카우트)과 소리를 듣는 귀, 학업을 본다`,
  ok: s => !s.army && !agencyContract(s) && !hasQ(s, 'anr_res') && !(s.cd['anr_' + ag.id] > s.t),
  why: s => s.army ? '군 복무 중' : agencyContract(s) ? contractWhy(s) : hasQ(s, 'anr_res') ? '결과를 기다리는 중' : '얼마 전에 지원했다 (반년 뒤 다시)',
  cdk: 'anr_' + ag.id, run: s => { s.cd['anr_' + ag.id] = s.t + 6; queueEv(s, 'anr_res', 1, { ag: ag.id, p: empP(s, audP(anrScore(s) + empExpBonus(s, 'anr'), ANR_THR[ag.tier])) }); return `${ag.n} A&R 채용에 지원했다.`; },
});
E({
  id: 'anr_res', cat: '채용', title: 'A&R 채용 결과', tag: 'career',
  // 경력이 길거나 팀장을 해 봤고 그 회사 팀장 자리가 비었으면 처음부터 팀장으로 뽑는다 (v391)
  init(s, d) { d.pass = U.chance(d.p); d.lead = d.pass && ldHired(s, 'anr', d.ag); d.sal = empStartSal(s, 'anr', ANR_SAL[AG[d.ag].tier] * 1e4, d.lead); },
  text: (s, d) => d.pass ? `${AG[d.ag].n} A&R팀에 ${ldAs(ldHireN(s, 'anr', d))}합격했다! 회사가 제시한 월급은 ${fmtWon(d.sal)}.${d.lead ? '\n\n그동안의 경력을 보고 처음부터 팀장 자리를 맡긴다.' : ''}` : `${AG[d.ag].n} A&R 채용에 떨어졌다.`,
  ch: (s, d) => d.pass ? [
    { t: '입사 조건을 들어 본다', ok: s => !agencyContract(s), h: agencyContract(s) ? contractWhy(s) : '월급을 협상할 수 있다', f: s => startNego(s, { kind: 'anr', ag: d.ag, agN: AG[d.ag].n, sal: d.sal, lead: d.lead, months: 24, lev: U.clamp((d.p - 0.5) * 0.8 + 0.3, 0.05, 0.8) }) },
    { t: '거절한다', f: () => '입사 제안을 거절했다.' },
  ] : [{ t: '확인', f: () => `${AG[d.ag].n} A&R 채용에 떨어졌다.` }],
});
function startAnr(s, d) {
  anrPkFlush(s);
  const ag = AG[d.ag], tag = learnMe(s, 'scout'), old = s.tracks.anr, lead = ldJoin(s, 'anr', d, d.ag);
  const t = s.tracks.anr = { st: 'active', ag: d.ag, agN: ag.n, tier: ag.tier, no: s.anrNo = (s.anrNo || 0) + 1, months: 0, cEnd: d.months, rep: empStartRep(s, 'anr', lead), lead, jr: ldJrHire(s, 'anr') ? 1 : 0, everLead: !!old.everLead || lead, picks: old.picks || 0, hits: old.hits || 0, sal: d.sal, salBase: d.sal, salBase0: lead ? Math.round(d.sal / leadRaise('anr') / 1e5) * 1e5 : d.sal, idle: 0, hq: old.hits || 0, pm: !!old.pm };
  if (d.hd) t.hd = d.hd; // v399: 본부장으로 온다 (lead.js scTake)
  anrSit(s, t); ldMeFix(s, 'anr', t); // v393: 본부
  const boss = anrBoss(s, t);
  if (!d.hd) milestone(s, `${age(s)}세에 ${ag.n} A&R ${lead ? '팀장으로 들어갔다' : '담당자가 되었다'}.`);
  return `${ag.n} A&R팀에 ${ldAs(ldRkN(t))}입사했다. 월급 ${fmtWon(d.sal)} · 계약 ${yrs(d.months)}.${boss ? ` ${lead ? '대표는' : '팀장은'} ${boss.name}.` : ''}` + tag;
}
NEGO.anr = empNego('anr', startAnr);
CAREERS.anr = {
  n: 'A&R 담당자', ic: '🎧',
  desc: '음악 기획사 직원. 그 회사의 A&R 팀에서 달마다 곡을 듣고 골라 소속 가수들의 곡 창고를 채운다. 앨범은 그 창고의 곡으로 만든다. 스카우트와 작곡을 잘할수록 좋은 곡을 잘 가려낸다.',
  act: { n: 'A&R 업무 (데모 듣기·곡 찾기)', ic: '🎧', g: '직업 활동', eff: [['스카우트', '↑↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) { return t.st !== 'active' ? (t.endNote || '') : `${t.agN} A&R팀 ${ldRkN(t)} · 고른 곡 ${t.picks}곡 · 히트 ${t.hits}곡 · 업무 평가 ${Math.round(t.rep)} · 월급 ${fmtWon(t.sal)}`; },
  short(s, t) { return `${t.agN} A&R`; },
  title(s, t) { return t.picks ? (t.hits >= 3 ? '히트곡을 찾아낸 A&R' : 'A&R 담당자') : null; },
  contract(s, t) { return t.st === 'active' ? `${t.agN} (A&R 직원)` : ''; },
  emp: true,
  cLeft(s, t) { return t.st === 'active' && t.cEnd != null ? t.cEnd - t.months : null; },
  mainSk() { return 'scout'; },
  info(s, t) {
    const p = me(s), boss = s.people[t.boss];
    return [['회사', `${t.agN} (${TIER_N[t.tier]} 기획사) A&R팀`], ['직급', ldRkN(t)], ['월급', fmtWon(t.sal)], ['내 실력', ['scout', 'compose', 'lyric', 'study'].filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')], ['업무 평가', `${Math.round(t.rep)}`], ['고른 곡', `${t.picks}곡 · 히트 ${t.hits}곡`], boss ? Object.assign([(t.seat ? t.seat === 2 : t.lead) ? '대표' : '팀장', `${boss.name} · ${relWord(boss)}`], { tab: 'org' }) : null, { tab: 'org', h: '소속 가수', items: anrActs(s) }].filter(Boolean);
  },
  actions(s, t) { return t.st === 'active' ? [{ t: '회사 그만두기', h: '직원 계약이라 위약금은 없다', ok: true, danger: true, confirm: '정말 회사를 그만둘까요?', run: s => { anrOff(s); t.st = 'ended'; t.endNote = `${t.agN} A&R (퇴사)`; return `${josa(t.agN, '을를')} 그만뒀다.`; } }] : []; },
  //   곡 고르는 창이 뜨는 간격 (둘 가운데 하나는 늘 켜져 있다)
  picks(s, t) { return t.st === 'active' ? [['석 달마다 곡 고르기', false], ['매달 곡 고르기', true]].map(([n, m]) => ({ t: `🎧 ${n}`, sw: true, on: !!t.pm === m, tag: !!t.pm === m ? '켜 둠' : '', btn: !!t.pm === m ? '끄기' : '켜기', ok: true, run: () => { t.pm = !t.pm; return t.pm ? '달마다 곡을 고르기로 했다.' : '석 달마다 곡을 고르기로 했다.'; } })) : []; },
  monthly(s, t) {
    if (t.st !== 'active') return;
    t.months++;
    empMonth(s, 'anr', t);
    earn(s, t.sal, '월급', 'anr');
    const n = slotsOn(s, 'c_anr'), p = me(s);
    anrBoss(s, t);
    if (!n) { if (matRest(s)) return; t.idle++; if (t.idle >= 4) { t.idle = 0; queueEv(s, 'anr_warn', 0); } return; } // v214: 임신 중에는 쉬어도 경고가 없다
    t.idle = 0; t.wk = s.t; // 이달 곡을 듣는다 (walbum.js waStkWho)
    practice(s, p, 'scout', 1.2 * n, 1);
    for (const k of ['compose', 'lyric']) useSkill(s, p, k, 0.2 * n);
    addStress(s, 2);
  },
};
E({
  id: 'anr_warn', cat: 'A&R', title: s => s.tracks.anr.lead ? '대표의 잔소리' : '팀장의 잔소리', tag: 'career',
  cond: s => trackOn(s, 'anr'),
  text: s => s.tracks.anr.lead ? `대표가 불렀다. 팀장이 요즘 데모를 하나도 안 듣는 것 같다고 한다. 팀장이 손을 놓으면 팀 전체가 흔들린다. 일정에 'A&R 업무'를 넣어야 일을 한다.` : `팀장이 불렀다. 요즘 데모를 하나도 안 듣는 것 같다고 한다. 일정에 'A&R 업무'를 넣어야 일을 한다.`,
  ch: () => [{ t: '죄송합니다', f: s => { const t = s.tracks.anr; empRep(s, 'anr', t, -8); if (t.rep <= 0) { anrOff(s); t.st = 'ended'; t.endNote = `${t.agN} A&R (해고)`; return '결국 회사에서 나가 달라는 통보를 받았다.' + fx(s, { stress: 10 }); } return '다음부터 잘하겠다고 했다.' + fx(s, { stress: 4 }); } }],
});
// ════════ v383: 실제 A&R 팀에서 일하는 플레이어 (기획-v383-A&R직원.md) ════════
// 사용자 2026-12-17 ~ 12-20: "팀장을 제외하고 인당 10곡을 보고 5곡을 올리고 … 세계와 내 규칙을 이걸로 통일해줘" — 예전에는 이름만 지은 그룹 둘의 앨범을 몇 달에 한 번 심사하고 순위도 따로 셈했다
//   자리 t.seat (1 담당자 · 2 팀장 — worldco.js warMe): 그 회사의 실제 팀 (소형 2 · 중형 4 · 대형 6명, 팀장까지)에 한 자리. 직책 t.lead는 평가로 바로 바뀌고, 자리는 고르던 곡 (t.pk)이 없을 때 맞춘다 (anrSync)
//   달마다 (walbum.js waStkRun): 담당자는 10곡을 듣고 5곡을 올린다 · 팀장은 올라온 곡의 절반을 남기고 어느 가수 창고에 넣을지 정한다 · 혼자면 10곡을 듣고 1곡. 그달 A&R 업무를 했을 때만 (t.wk)
//     석 달에 한 번 (t.nx — t.pm이면 매달) 고르는 창이 뜬다 (anr_pick). 나머지 달은 플레이어의 귀로 저절로
//   고르던 곡 t.pk = { k 회사 자리, m 그달, lead 팀장으로 고르나, solo 혼자인가, by 거를 팀장, L 고를 곡, v 플레이어의 귀로 매긴 값, to 넣을 가수 (팀장 — 미리 나눠 본 자리), up 다른 담당자가 올린 곡, out 떨어진 곡 [곡, 까닭, 사람 번호], h 들은 곡 수 }
//   앨범 s.anrR = [{ al 앨범 번호, o 가수 번호, an 가수 이름, f 분야, z 규모, no 직장 번호, r 고른 곡 [[차례, 1 올림 · 2 팀장으로 남김], …], t 곡을 정한 달, rt 나온 것을 안 달, ev 평가에 넣었나, bp 받은 성과급, sal 그때 월급, ht 히트로 셌나 }]
const ANR = {
  q: 3,                                         // 성적 · 곡 고르는 창의 간격 (달)
  pay: [[10, 2], [40, 0.5]],                    // 앨범마다 성과급 (월급의 몇 배 — 고른 곡 가운데 가장 높은 순위)
  sd: 0.4,                                      // 담당자가 올린 곡이 수록곡으로만 실렸을 때의 몫
  mul: { m: [0, 0.3, 1, 1.5], l: [0, 0.3, 1.2, 0.55] }, // 회사 크기마다 (담당자 · 팀장): 앨범이 예전 (한 해 세 장쯤)보다 잦아서 한 해에 받는 돈이 예전과 비슷하게 (첫 값 — 나머지는 14-11에서)
  ev: [62, 66], evd: 3, evs: 0.6,               // 업무 평가: (앨범 평가 점수 − 기대점 [담당자, 팀장]) ÷ 3, 수록곡만이면 0.6배. 석 달 평균
  hit: 20, keep: 9, wait: 18,                   // 히트 순위 · 나온 뒤 순위를 따라가는 달 · 나오지 않은 앨범을 기다리는 달
  bk: 4, lost: -3,                              // 실린 곡의 작곡가와 친해지는 정도 · 플레이어가 떨어뜨린 곡이 떴을 때 업무 평가
};
// 백과사전 (직업 → A&R 담당자 — ui.js dxBox)
const ANR_SD = [
  ['한 달 일', '소속 가수의 앨범과 상관없이 매달 곡을 듣는다. 담당자는 데모곡 10곡을 듣고 5곡을 팀장에게 올리고, 팀장은 담당자들이 올린 곡의 절반 (반올림)을 남긴다. 혼자면 10곡을 듣고 1곡을 남긴다. 팀장을 뺀 한 사람마다 같은 일을 하므로 한 달에 소형 3 · 중형 8 · 대형 13곡이 남는다'],
  ['곡 고르는 창', '석 달마다 한 번 플레이어가 직접 고른다. 나머지 달은 플레이어의 스카우트 · 작곡 실력대로 저절로 고른다. 행동 탭에서 매달로 바꿀 수 있다'],
  ['곡 창고', '남은 곡은 어울리는 소속 가수의 창고에 나뉜다 (한 팀 12곡까지 · 12달). 팀장은 넣을 가수를 정할 수 있고, 창고가 꽉 찼으면 그 창고에서 가장 낮은 곡보다 좋을 때만 바꿔 넣는다. 갈 곳이 없는 곡은 미배정으로 5곡까지 6달 둔다. 팀장은 곡 창고 탭에서 곡을 옮기거나 작곡가에게 돌려보낼 수 있다'],
  ['앨범', '소속 가수의 앨범은 창고의 곡으로 만든다. 창고에 넣은 곡이 언제 어느 앨범에 실릴지는 그 가수와 회사가 정한다. 곡을 정하고 4~6달 뒤에 나오고, 실린 곡의 작곡가와 아는 사이가 된다'],
  ['업무 평가', '석 달마다 그동안 나온 앨범으로 매긴다. 담당자는 앨범 평가 점수 62, 팀장은 66이 기준이다. 올린 곡이 수록곡으로만 실렸으면 0.6배로 본다. 팀장은 오르고 내리는 폭이 1.8배다'],
  ['성과급', '앨범마다 고른 곡 가운데 가장 큰 금액 하나를 받는다 (석 달마다 · 나중에 더 오르면 차액). 10위 안이면 담당자는 월급의 0.6 · 2 · 3배, 팀장은 0.6 · 2.4 · 1.1배다 (대형은 나오는 앨범이 많다) (소형 · 중형 · 대형). 40위 안이면 그 4분의 1이다. 담당자가 올린 곡이 수록곡으로 실렸으면 그 순위에 걸린 금액의 0.4배다'],
  ['승진', '팀장 자리가 비어야 팀장이 될 수 있다 (아래 팀장 칸). 업무 평가가 바닥이면 해고된다'],
  ['놓친 곡', '떨어뜨린 곡은 작곡가에게 돌아가 다른 회사로 간다. 그 달 남긴 곡 가운데 하나보다 좋았던 곡이 다른 회사 앨범에 실려 차트에 들면 소식이 온다. 플레이어가 떨어뜨렸거나 돌려보낸 곡이면 업무 평가가 조금 내려간다'],
];
function anrWk(s) { const t = s.tracks.anr; return t.st === 'active' && t.wk === s.t; }
function anrWin(s) { const t = s.tracks.anr; return anrWk(s) && !t.fire && !s.army && (!!t.pm || t.months >= (t.nx || 1)); }
function anrNm(s, id) { const x = s.people[id], r = s.w && s.w.P && s.w.P[id]; return x ? x.name : r ? r.n : ''; }
function anrKey(t) { return 'ag:' + t.ag; }
// 그 회사의 소속 가수 (회사 탭)
function anrActs(s) {
  const t = s.tracks.anr; if (!anrOk(s, t)) return [];
  const K = { solo: '솔로 가수', band: '밴드' }, D = s.w.C[anrKey(t)].dg || {};
  return (waStkActs(s)[wcoSlot(anrKey(t)).n] || []).slice().sort((a, b) => npcFans(b) - npcFans(a)).map(n => `${n.n} (${K[n.f] || '그룹'}) · 팬 ${fmtFans(npcFans(n))} · 대표 컨셉 '${waSig(s, n)}'${D[n.id] && ldDvN(anrKey(t)) >= 2 ? ` · ${ldDvNm(anrKey(t), D[n.id])}` : ''}`);
}
function anrOk(s, t) { const k = anrKey(t), sl = typeof wcoSlot === 'function' && wOn(s) && wcoEnsure(s) ? wcoSlot(k) : null; return !!sl && warOn(sl) && !!s.w.C[k] && !wcoMine(s, k); }
// 자리에 앉는다 (입사): 담당자는 빈자리, 없으면 곡을 가장 못 듣는 담당자가 회사를 나간 자리. v391: 팀장은 그 자리가 비었을 때만
function anrSit(s, t) {
  if (t.hd || !anrOk(s, t)) { t.seat = 0; return; }
  const k = anrKey(t), c = s.w.C[k], y = calY(s); t.seat = 0; warFix(s, k);
  const A = c.anr = c.anr || [];
  if (t.lead && A[0] && ldSlots(k, 'al').some(g => !ldTop(s, k, g))) { t.dv = ldDvFree(s, k, 'al'); anrBack(s, k, A); } // v393: 다른 본부의 팀장 자리가 비었다 — 첫 칸 사람을 그 칸으로 (lead.js)
  if (t.lead && !A[0]) { if (!A.length) A.push(null); t.seat = 2; return; }
  t.lead = false; t.seat = 1;
  //   v389: 정원보다 사람이 많은 팀 (플레이어가 맡았다 돌려준 회사)에 들어가면 아무도 내보내지 않는다 — 빈자리만 정리 (넘친 동안은 새로 뽑지 않는다 — worldco.js warFix)
  if (A.filter(Boolean).length > (WAR.n[wcoSlot(k).t] || 0)) { for (let i = A.length - 1; i >= 1 && A.length > warCap(s, k); i--) if (!A[i]) A.splice(i, 1); return; }
  while (A.length > warCap(s, k)) {
    let i = A.findIndex((id, j) => j && !id); // 빈자리부터
    if (i < 0) { const M = A.map((id, j) => j).filter(j => j && A[j] !== c.al2 && A[j] !== c.al3); i = (M.length ? M : [A.length - 1]).reduce((a, j) => warLv(s, A[j]) < warLv(s, A[a]) ? j : a); wcoOut(s, k, A, i, y, 'gone'); } // v393: 다른 본부 팀장은 내보내지 않는다
    A.splice(i, 1);
  }
}
// 첫 칸 (팀장)에 앉은 세계 사람을 담당자 칸으로 옮긴다 — 다른 본부의 팀장 칸이 비어 있으면 그 본부 팀장으로 (v393 lead.js ldPtrPut)
function anrBack(s, k, A) { const id = A[0]; A[0] = null; if (!id) return; let i = A.findIndex((z, j) => j && !z); if (i < 0) i = Math.max(1, A.length); warSit(s, k, i, s.w.P[id], s.w.P[id].ps[0]); ldPtrPut(s, k, 'al', id); }
// 직책이 바뀌었으면 자리를 맞춘다: 승진은 빈 팀장 자리로 (v391 — 하던 저장처럼 누가 앉아 있으면 담당자로), 내려오면 담당자 한 자리로 가고 다음 팀장은 lead.js ldFix가 정한다
function anrSync(s) {
  const t = s.tracks && s.tracks.anr; if (!t || t.st !== 'active' || t.hd || t.pk || !anrOk(s, t)) return;
  if (!t.no) t.no = s.anrNo = (s.anrNo || 0) + 1;
  if (!t.seat) { anrSit(s, t); return; }
  const want = t.lead ? 2 : 1; if (t.seat === want) return;
  const k = anrKey(t), c = s.w.C[k], A = c.anr = c.anr || []; t.seat = want; if (want === 1) { warFix(s, k); anrBoss(s, t); return; }
  if (!A.length) A.push(null); anrBack(s, k, A);
  anrBoss(s, t); // 상사도 바로 (전 팀장 ↔ 대표)
}
// 회사를 나올 때 (퇴사 · 해고 · 계약 끝 · 폐업 · CEO로): 고르던 곡을 마치고 자리를 비운다
function anrOff(s) { anrPkFlush(s); const t = s.tracks.anr; t.seat = 0; delete t.fire; delete t.wk; }
// 상사: 담당자면 실제 팀장, 팀장이면 실제 대표 (바뀌면 따라간다)
function anrBoss(s, t) {
  const ld = t.seat ? t.seat === 2 : t.lead, W = !ld && AG[t.ag] && wOn(s) ? warTeam(s, t.ag) : null, bi = W && ldMe(s, 'anr') ? ldNow(s, 'anr') : W && W.lead, p = ld ? agBoss(s, t.ag) : (bi && s.people[bi]) || null; // v393: 플레이어네 본부 팀장
  if (p && p.id !== t.boss) { t.boss = p.id; meetAt(s, p, `${t.agN} A&R팀`, 'anr'); } else if (!p) t.boss = null;
  return p;
}
// ── 곡 고르기
// 창을 띄우는 달: 플레이어가 고를 곡에서 멈춘다 (walbum.js waStkRun). 팀장이면 넣을 가수를 미리 나눠 본다 (여느 달과 같은 차례로 — 창고는 건드리지 않는다)
function anrPkOpen(s, k, now, W, G, gs, B) {
  const t = s.tracks.anr, sd = W.pl.sd, lead = W.lead === W.pl && warMe(s, k) === 2 ? 1 : 0, v = G.L.map(d => Math.round((d.q + U.normal(0, sd)) * 10) / 10), to = G.L.map(() => '');
  if (lead) { const B1 = { songs: B.songs.map(z => Object.assign({}, z)) }, M = new Map(); G.L.map((d, i) => i).sort((a, b) => v[b] - v[a]).forEach(i => { const z = { id: -1 - i, c: G.L[i].c, v: v[i], g: '', at: now }; B1.songs.push(z); coStkPlace(s, B1, z, gs, new Set(), M, now, null); to[i] = z.g; }); }
  t.pk = { k, m: now, lead, solo: W.lead === W.pl && !W.mem.length ? 1 : 0, by: W.lead.id, L: G.L, v, to, up: G.up, out: G.out.map(e => [e[0], e[1], e[2].id]), h: G.heard };
  t.nx = t.months + ANR.q;
  if (!G.L.length) anrPkEnd(s); else queueEv(s, 'anr_pick', 0, {});
}
function anrNeed(K) { return Math.min(K.L.length, K.solo ? 1 : K.lead ? Math.max(1, Math.round(K.L.length / 2)) : STK_UP); }
function anrAuto(K) { return K.L.map((d, i) => i).sort((a, b) => K.v[b] - K.v[a]).slice(0, anrNeed(K)); }
// 고르기를 마친다 (창에 답함 · 자동 플레이 · 남은 것 정리 모두 여기로). sel: 고른 곡의 차례 (없으면 플레이어의 귀로 좋은 곡부터) · to: 넣을 가수 (팀장 — 곡 차례마다) → { my 고른 곡, kept 팀이 남긴 곡 }
function anrPkEnd(s, sel, to) {
  const t = s.tracks.anr, K = t && t.pk; if (!K) return null;
  if (!wcoOn(s) || !s.w.C[K.k] || !wcoSlot(K.k) || wcoMine(s, K.k)) { anrPkGone(s, K.k, t.agN); return null; }
  delete t.pk;
  const I = new Set(sel && sel.length === anrNeed(K) ? sel : anrAuto(K)), my = K.L.filter((d, i) => I.has(i)), no = K.L.filter((d, i) => !I.has(i)), out = K.out.map(e => [e[0], e[1], { id: e[2] }]);
  let kept = my, n = K.L.length;
  if (K.lead || K.solo) { K.L.forEach((d, i) => { d.v = K.v[i]; if (K.solo) d.up = s.me; }); for (const d of no) out.push([d, 'l', { id: s.me }]); }
  else {
    for (const d of my) d.up = s.me;
    for (const d of no) out.push([d, 'u', { id: s.me }]);
    const up = K.up.concat(my), [a, b] = stkCut(up, warEar(s, K.by), false); n = up.length; kept = a;
    for (const d of b) out.push([d, 'l', { id: K.by }]);
  }
  const at = new Map(K.L.map((d, i) => [d, i]));
  waStkRun(s, K.k, waStkActs(s)[wcoSlot(K.k).n] || [], K.m, false, { R: { kept, heard: K.h, up: n, out }, lead: K.lead, to: K.lead && to ? d => to[at.get(d)] : null });
  const B = waStkBox(s, K.k); anrSync(s);
  return { my, kept, gone: my.filter(d => kept.includes(d) && !B.songs.includes(d)) }; // gone: 남겼지만 넣을 창고가 없어 (미배정 다섯 곡까지) 작곡가에게 돌아간 곡
}
// 답하지 않은 채 남은 것: 재직 중인지와 상관없이 그 회사 몫을 마친다 (곡이 사라지지 않게). 부르는 곳: 다음 달 맨 앞 (walbum.js waStkMonth) · 회사를 나올 때 (anrOff) · 자녀로 이어 할 때 (npc.js npcCarry)
function anrPkFlush(s) { const t = s.tracks && s.tracks.anr; if (t && t.pk) anrPkEnd(s); }
// 회사가 문을 닫았으면 (worldco.js warGone): 고르던 곡도 작곡가에게
function anrPkGone(s, k, nm) { const t = s.tracks && s.tracks.anr, K = t && t.pk; if (!K || K.k !== k) return; delete t.pk; for (const d of K.L.concat(K.up, K.out.map(e => e[0]))) stkBack(s, d, nm, 'g', s.t); }
// ── 실제 앨범 따라가기
// 앨범에 실을 곡을 정했을 때 (walbum.js waPick): 플레이어가 고른 창고 곡이 있으면 그 앨범을 적어 둔다 (직장마다 한 줄)
function anrAlb(s, n, A, L) {
  const M = {}; L.forEach((d, i) => { const z = d.z; if (z && z.pa && z.pn) (M[z.pn] = M[z.pn] || []).push([i, z.pa]); });
  for (const no in M) (s.anrR = s.anrR || []).push({ al: A.id, o: n.id, an: n.n, f: n.f, z: A.sz, no: +no, r: M[no], t: s.t });
}
function anrRk(w, D) { return w.r.reduce((a, [i]) => { const r = D.s[i] && D.s[i][4]; return r && (!a || r < a) ? r : a; }, 0); } // 고른 곡 가운데 가장 높은 순위
function anrTi(w) { return w.r.some(e => !e[0]); }
function anrPaid(t, w, D) {
  const f = r => { const x = r && ANR.pay.find(z => r <= z[0]); return x ? x[1] : 0; }, L = w.r.map(([i, pa]) => f(D.s[i] && D.s[i][4]) * (pa === 2 || !i ? 1 : ANR.sd));
  return Math.round((w.sal || t.sal) * Math.max(0, ...L) * (ANR.mul[w.r[0][1] === 2 ? 'l' : 'm'][t.tier] || 0) / 1e4) * 1e4;
}
// 플레이어가 그 회사의 CEO가 되어 맡은 그룹 (walbum.js waJoin): 이어서 나온 앨범 D · 아직 만드는 중 q (company.js co_res의 wid)
function anrCo(s, w) {
  const g = coOn(s) ? (coT(s).groups || []).find(x => x.wo === w.o) : null; if (!g) return null;
  const a = (g.disc || []).find(x => x.wid === w.al || x.wa && x.wa.id === w.al), q = a ? null : s.queue.concat(s.pending ? [s.pending] : []).find(x => x.id === 'co_res' && x.d && x.d.gid === g.id && x.d.wid === w.al);
  return { D: a && waFromCo(s, a, ''), q };
}
function anrWork(s, w) { const ck = `anr:${w.al}:${w.no}`; for (let i = s.works.length - 1; i >= 0; i--) if (s.works[i].ck === ck) return s.works[i]; return null; }
// 달마다 (game.js tick — 지난달 순위를 적은 뒤. 그만둔 뒤에 나온 앨범도 기록에는 남긴다): 나온 앨범을 작품 기록에 적고 순위를 고친다 → 석 달마다 성적
function anrMonth(s) {
  const t = s.tracks && s.tracks.anr; if (!t) return;
  if (s.anrR && s.anrR.length && wOn(s)) {
    const N = {}; for (const n of s.npc.L) N[n.id] = n;
    s.anrR = s.anrR.filter(w => {
      const n = N[w.o], C = n ? null : anrCo(s, w), D = waRec(s, w.o, w.al, N) || C && C.D;
      if (!D) return !w.rt && s.t - w.t <= ANR.wait && (n ? !!n.alb && n.alb.id === w.al : !!(C && C.q)); // 만드는 중 (접었으면 지운다)
      const r = anrRk(w, D), x = w.rt ? anrWork(s, w) : null;
      if (!w.rt) {
        w.rt = s.t; const g = D.s[w.r[0][0]], on = t.st === 'active' && t.no === w.no, L = w.r.filter(e => D.s[e[0]]);
        if (!L.length) return false;
        addWork(s, { type: 'A&R 참여곡', title: g[0], by: w.an, sc: D.e, note: chartText(r), kn: anrTi(w) ? '타이틀곡' : '수록곡', cp: g[2] || '', n: L.length, z: D.z, ck: `anr:${w.al}:${w.no}` });
        if (t.no === w.no) t.picks = (t.picks || 0) + L.length;
        if (on) for (const [i, pa] of L) if (pa === 1 || !i) anrMeet(s, D.s[i]);
      } else if (x && r) x.note = chartText(r);
      for (const e of w.r) { const q = D.s[e[0]] && D.s[e[0]][4]; if (q && q <= ANR.hit && !e[2]) { e[2] = 1; if (t.no === w.no) t.hits = (t.hits || 0) + 1; } } // 히트는 곡마다
      return s.t - w.rt < ANR.keep + (t.st === 'active' && t.no === w.no ? ANR.q : 0); // 다니는 회사의 앨범은 마지막 성적 달까지 (더 오른 차액을 받게)
    });
  }
  if (t.st !== 'active' || s.army || t.months - (t.qs || 1) < ANR.q) return;
  t.qs = t.months; anrQuarter(s, t);
}
// 실린 곡의 작곡가와 아는 사이가 된다
function anrMeet(s, g) { if (!g || !g[1] || g[1] === s.me) return; coStkMeet(s, { cid: g[1] }); const c = s.people[g[1]]; if (c && c.ind && c.alive !== false) { meetAt(s, c, `「${g[0]}」`, 'anr'); bond(s, c, ANR.bk); } }
// 석 달 성적: 처음 나온 앨범은 평가 · 성과급, 전에 나온 앨범은 더 오른 만큼의 성과급만
function anrQuarter(s, t) {
  const R = [], P = [], rep0 = t.rep, h0 = t.hq != null ? t.hq : t.hits || 0, lead = t.lead, m = calM(s), ym = k => (m + 12 - k) % 12 + 1; let pay = 0, top = null;
  for (const w of s.anrR || []) {
    const D = w.no === t.no && w.rt ? waRec(s, w.o, w.al) : null; if (!D) continue;
    if (!w.sal) w.sal = t.sal;
    const v = anrPaid(t, w, D), up = Math.max(0, v - (w.bp || 0)), ti = anrTi(w), ld = w.r[0][1] === 2, r = anrRk(w, D), nw = !w.ev;
    if (up) { w.bp = v; pay += up; const x = anrWork(s, w); if (x) x.pay = (x.pay || 0) + up; }
    if (nw) { w.ev = 1; P.push((D.e - ANR.ev[ld ? 1 : 0]) / ANR.evd * (ld || ti ? 1 : ANR.evs)); const r0 = D.s[0][4] || 0; if (ti && (!top || (r0 || 999) < (top.r || 999))) top = { w, D, r: r0 }; } // 무대는 타이틀곡의 순위로
    if (nw || up) R.push({ an: w.an, z: D.z, s: w.r.map(([i]) => D.s[i][0]), ti: ti ? 1 : 0, r, j: D.j, up, nw: nw ? 1 : 0 });
  }
  t.hq = t.hits || 0;
  if (pay) earn(s, pay, 'A&R 성과급', 'anr');
  if (!R.length) { addLog(s, `${anrOutT({ a: ym(3), b: ym(1) })} A&R 성적: 고른 곡이 실린 앨범이 나오지 않았다.`, 'career'); return; }
  const lc = P.length ? empRep(s, 'anr', t, P.reduce((a, v) => a + v, 0) / P.length) : '', d = { a: ym(3), b: ym(1), ag: t.agN, lead: lead ? 1 : 0, R: R.sort((a, b) => b.nw - a.nw || (a.r || 999) - (b.r || 999)), rep0, rep: t.rep, h0, h: t.hits || 0, pay, lc, fired: t.rep <= 3 ? 1 : 0 };
  if (d.fired) t.fire = 1;
  if (top) {
    const { w, D, r } = top, kind = w.f === 'solo' ? '솔로 가수' : w.f === 'band' ? '밴드' : '그룹';
    if (typeof liveWatch === 'function') d.live = liveWatch(s, { name: w.an, kind, tier: U.clamp(t.tier, 1, 3), title: D.s[0][0], c: D.c, sc: D.e, peak: r, trend: D.c === s.trend, key: !!r && r <= 10 });
    if (typeof plioSpec === 'function') d.pl = plioSpec({ k: 'stagew', t: `${w.an} 「${D.s[0][0]}」 무대`, ch: `${PF.video.n} 뮤직`, me: '', sc: D.e, vw: Math.pow(10, 3.6 + D.e / 22) });
  }
  queueEv(s, 'anr_out', 0, d, true);
}
// 곡 고르기 창. 담당자: 들은 곡에서 올릴 곡 · 팀장: 올라온 곡에서 남길 곡과 넣을 가수
function anrTop(gs, B, s, c) { let g = null, v = -1, n = 99; for (const x of gs) { const a = coStkScore(s, x, c), b = B.songs.filter(z => z.g === x.id).length; if (a != null && (a > v || a === v && b < n)) { g = x; v = a; n = b; } } return g; }
E({
  id: 'anr_pick', cat: 'A&R', tag: 'career',
  cond: s => trackOn(s, 'anr') && !!s.tracks.anr.pk,
  title: s => { const K = s.tracks.anr.pk, m = K ? (calM(s) + 1200 - (s.t - K.m)) % 12 + 1 : calM(s) + 1; return `${m}월에 ${K && K.lead && !K.solo ? '올라온' : '들은'} 곡`; },
  text: s => { const t = s.tracks.anr, K = t.pk; return `${t.agN} · ${!K || K.by === s.me ? `A&R ${t.lead ? '팀장' : '담당자'} ${me(s).name}` : `팀장 ${anrNm(s, K.by)}`}`; },
  form: s => { const K = s.tracks.anr.pk; return K ? K.L.map((y, i) => ({ k: 'p' + i, type: 'check', label: y.title })) : []; },
  tbl: s => {
    const t = s.tracks.anr, K = t.pk, v = me(s); if (!K) return null;
    const B = waStkBox(s, K.k), gs = waStkGs(s, K.k, waStkActs(s)[wcoSlot(K.k).n] || []), cm = new Map(), L = K.lead && !K.solo, lm = new Map(), low = g => { if (!lm.has(g.id)) { const V = B.songs.filter(z => z.g === g.id).map(z => z.v); lm.set(g.id, V.length < STK_CAP ? -999 : Math.min(...V)); } return lm.get(g.id); }; // low: 창고가 꽉 찼으면 가장 낮은 곡보다 좋은 곡만 바꿔 넣는다 (company.js coStkPlace)
    const rows = K.L.map((y, i) => {
      const c = y.cid && (s.people[y.cid] || s.w.P[y.cid]), x = c && (c.name ? c : { id: c.id, sk: { compose: { lv: (c.sk && c.sk.compose || [0])[0] } } }), by = y.by || (c ? c.name || c.n : '');
      if (!cm.has(y.c)) cm.set(y.c, K.lead ? gs.filter(g => coStkScore(s, g, y.c) != null) : anrTop(gs, B, s, y.c));
      const G = K.lead ? cm.get(y.c).filter(g => K.v[i] > low(g)) : cm.get(y.c), g0 = K.lead ? (G.find(g => g.id === K.to[i]) || { id: '', name: '미배정' }) : G;
      return { k: 'p' + i, tr: y.c === s.trend, cells: Object.assign({
        t: [y.title, `「${y.title}」`], by: [by, by], c: [y.c, y.c], lv: x ? coCellLv(v, x, 'compose', false) : [-1, '?'],
        q: coCellG(grade5(v, y.q, 'q', 'compose'), 'q'), m: y.m == null ? [-1, '-'] : coCellG(grade5(v, y.m, 'pot', 'compose')), p: [y.price, y.price ? fmtWon(y.price) : '-'],
        g: K.lead ? [g0.name, g0.name, { k: 'g' + i, v: g0.id, L: G.map(g => [g.id, g.name]).concat([['', '미배정']]) }] : [g0 ? g0.name : '', g0 ? g0.name : '-'] }, L ? { up: [anrNm(s, y.up), anrNm(s, y.up) || '-'] } : {}) };
    });
    return { cols: [['t', '제목'], ['by', '작곡가'], ['c', '컨셉'], ['lv', '작곡 레벨'], ['q', '완성도'], ['m', '컨셉 숙련도'], ['p', '곡값']].concat(L ? [['up', '올린 사람']] : [], [['g', K.lead ? '넣을 가수' : '어울리는 가수']]), rows, sort: ['q', -1], ckN: K.lead ? '남길 곡' : '올릴 곡' };
  },
  sum: (s, d, v) => { const K = s.tracks.anr.pk; return K ? `체크 ${anrRead(K, v).length}곡 / ${anrNeed(K)}곡` : ''; },
  // 자동 플레이: 플레이어의 귀로 들은 완성도가 좋은 곡부터
  sim: s => { const K = s.tracks.anr.pk, v = {}; if (K) anrAuto(K).forEach(i => v['p' + i] = true); return v; },
  submit(s, d, v) {
    const t = s.tracks.anr, K = t.pk, p = me(s); if (!K) return { log: '' };
    const need = anrNeed(K), I = anrRead(K, v), lead = K.lead; if (I.length !== need) return { err: `${need}곡을 체크해 주세요 (지금 ${I.length}곡)` };
    useSkill(s, p, 'scout', 2);
    const R = anrPkEnd(s, I, lead ? K.L.map((y, i) => v['g' + i] != null ? v['g' + i] : K.to[i]) : null), n = R ? R.kept.filter(y => R.my.includes(y)).length : 0, w = L => L.map(y => `「${y.title}」`).join(' · '), x = R && R.gone.length ? ` ${josa(w(R.gone), '은는')} 창고에 자리가 없어 작곡가에게 돌아갔다.` : '';
    if (!R) return { log: '' };
    return { log: lead ? `${K.solo ? '들은' : '담당자들이 올린'} ${K.L.length}곡에서 ${josa(w(R.my), '을를')} 남겼다.${x}` : K.solo ? `${K.L.length}곡을 듣고 ${josa(w(R.my), '을를')} 남겼다.${x}` : `${K.L.length}곡을 듣고 ${josa(w(R.my), '을를')} 올렸다. ${n ? `팀장 ${josa(anrNm(s, K.by), '이가')} ${n}곡을 남겼다.` : `팀장 ${josa(anrNm(s, K.by), '은는')} 한 곡도 남기지 않았다.`}` };
  },
});
function anrRead(K, v) { return K.L.map((y, i) => i).filter(i => albOn(v, 'p' + i)); }
// 놓친 곡 (walbum.js waLost — 실제 가수 · 실제 순위): 지금 다니는 회사의 A&R 팀이 떨어뜨린 곡이 다른 회사에서 나와 차트에 올랐다. 플레이어가 떨어뜨렸으면 업무 평가가 조금 내려간다
//   d: { title, by, n 가수, an 회사, z, ti, r 순위, w 떨어뜨린 사람, y 까닭, t 그달, me 플레이어가 떨어뜨렸나 }
function anrLostW(s, d) { return d.y === 'x' ? '곡 창고에 두었다가 돌려보낸' : d.me ? `플레이어가 ${d.y === 'r' ? '돌려보낸' : '떨어뜨린'}` : `${d.w ? `${d.y === 'u' ? '담당자' : '팀장'} ${josa(d.w, '이가')}` : 'A&R 팀이'} 떨어뜨린`; }
E({
  id: 'anr_lost', cat: 'A&R', title: '놓친 곡', tag: 'career',
  cond: s => trackOn(s, 'anr'),
  init(s, d) { if (!d.n) { d.skip = true; return; } const t = s.tracks.anr; (s.anrL = s.anrL || []).push({ y: calY(s), t: d.title, by: d.by, n: d.n, z: d.z, r: d.r }); if (s.anrL.length > 60) s.anrL.shift(); if (d.me) empRep(s, 'anr', t, ANR.lost); },
  text: (s, d) => { const a = ymOfT(s, d.t), y = calY(s) - a.y; return `${y <= 0 ? '올해' : y === 1 ? '지난해' : `${a.y}년`} ${a.m}월에 ${anrLostW(s, d)} ${josa(`「${d.title}」`, '이가')} ${d.n}${d.an ? ` (${d.an})` : ''}의 ${albSzName(d.z)} ${d.ti ? '타이틀곡' : '수록곡'}으로 나와 차트 ${d.r}위에 올랐다. (작곡 ${d.by})${d.me ? `\n\n업무 평가 ${Math.round(s.tracks.anr.rep)}` : ''}`; },
  ch: (s, d) => [{ t: '확인', f: s => `${anrLostW(s, d)} ${josa(`「${d.title}」`, '이가')} ${d.n}의 곡으로 나와 차트 ${d.r}위에 올랐다.` }],
});
// 석 달 성적 (anrQuarter가 만든 d: { a ~ b 월, ag, lead, R 앨범들, rep0 → rep, pay, lc 승진 · 강등, fired, live, pl })
function anrOutT(d) { return d.a === d.b ? `${d.a}월` : `${d.a}~${d.b}월`; }
E({
  id: 'anr_out', cat: 'A&R', title: (s, d) => d && d.R ? `${anrOutT(d)} A&R 성적` : 'A&R 성적', tag: 'career',
  live: (s, d) => d.live || null, plio: (s, d) => d.pl || null, keepPop: true,
  cond: s => trackOn(s, 'anr'),
  init(s, d) { if (!d.R) d.skip = true; }, // 예전 저장의 예약은 건너뛴다
  text: (s, d) => `${d.ag} · A&R ${d.lead ? '팀장' : '담당자'} ${me(s).name}`,
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.anr_out.text(s, d))}</div><table class="list anr-o"><tr><th>가수</th><th>앨범</th><th>${d.lead ? '남긴 곡' : '올린 곡'}</th><th>종류</th><th>최고 순위</th><th>앨범 평가</th><th>성과급</th></tr>${d.R.map(w => `<tr><td><b>${U.esc(w.an)}</b></td><td>${albSzName(w.z)}</td><td>${U.esc(w.s.slice(0, 2).map(x => `「${x}」`).join(' · '))}${w.s.length > 2 ? ` 외 ${w.s.length - 2}곡` : ''}</td><td>${w.ti ? '타이틀곡' : '수록곡'}</td><td>${w.r ? `${w.r}위` : '100위 밖'}</td><td>${['실패', '무난', '성공'][w.j] || '-'}</td><td>${w.up ? fmtWon(w.up) : '-'}</td></tr>`).join('')}</table>`
    + infoTable([['업무 평가', `${Math.round(d.rep0)} → ${Math.round(d.rep)}`], ['히트', `${d.h0}곡 → ${d.h}곡`], ['성과급', d.pay ? fmtWon(d.pay) : '-']].concat(d.lc === 'down' ? [['강등', 'A&R 담당자']] : [], d.fired ? [['해고', d.ag]] : [])),
  ch: (s, d) => [{ t: '확인', f: s => {
    const n = d.R.filter(w => w.nw).length, b = d.R.reduce((a, w) => w.r && (!a || w.r < a) ? w.r : a, 0), x = `${anrOutT(d)} A&R 성적: 앨범 ${n || d.R.length}장 · ${b ? `최고 ${b}위` : '100위 밖'}${d.pay ? ` · 성과급 ${fmtWon(d.pay)}` : ''} · 업무 평가 ${Math.round(d.rep0)} → ${Math.round(d.rep)}`;
    if (d.fired && trackOn(s, 'anr')) { const t = s.tracks.anr; anrOff(s); t.st = 'ended'; t.endNote = `${t.agN} A&R (해고)`; return `${x}. ${t.agN}에서 해고됐다.` + fx(s, { stress: 10 }); }
    return x + '.';
  } }],
});
// ── 직업 창 '곡 창고' 탭 (ui.js jobStkTab) — 그 회사의 실제 창고. 팀장이면 옮기기 · 반환
function anrBox(s) { const t = s.tracks.anr; if (!t || t.st !== 'active' || !anrOk(s, t)) return null; const k = anrKey(t), N = waStkActs(s)[wcoSlot(k).n] || []; return { k, B: waStkBox(s, k), N, gs: waStkGs(s, k, N), A: N.map(n => ({ id: n.id, name: n.n })).concat(waStkMe(s, k).map(g => ({ id: g.id, name: g.name }))) }; } // A: 창고를 가진 가수 모두 (쉬는 가수까지) · gs: 지금 곡을 받는 가수
function anrMvWhy(s, X, z, g) {
  if (!g) return s.t - z.at >= STK_UN_AGE ? `미배정은 ${STK_UN_AGE}달까지` : X.B.songs.filter(y => !y.g).length >= STK_UN ? '미배정 칸이 꽉 찼다' : '';
  const w = coFitWord(s, g, z.c); if (w === '안 어울린다' || w === '나이에 안 맞는다') return w;
  if (coStaleC(g, z.c)) return '같은 분위기를 이어 냈다';
  return X.B.songs.filter(y => y.g === g.id).length >= STK_CAP ? '창고가 꽉 찼다' : '';
}
function anrStkMove(s, id, gid) {
  const X = anrBox(s), z = X && s.tracks.anr.seat === 2 && X.B.songs.find(y => y.id === id), g = gid && X ? X.gs.find(y => y.id === gid) : null; if (!z || gid && !g) return '';
  const w = anrMvWhy(s, X, z, g); if (w) return { err: w };
  z.g = g ? g.id : ''; delete z.bump;
  return `${josa(`「${z.title}」`, '을를')} ${g ? `「${g.name}」 창고로` : '미배정 칸으로'} 옮겼다.`;
}
function anrStkRet(s, id) {
  const X = anrBox(s), t = s.tracks.anr, i = X && t.seat === 2 ? X.B.songs.findIndex(y => y.id === id) : -1; if (i < 0) return '';
  const z = X.B.songs.splice(i, 1)[0], nm = wcoSlot(X.k).n, n = z.by || anrNm(s, z.cid);
  stkBack(s, z, nm, 'r', s.t, { n: nm, t: s.t, y: 'r', w: '', a: t.no, me: 1 }); // 뜨면 놓친 곡
  return `${josa(`「${z.title}」`, '을를')} ${n ? `작곡가 ${n}에게` : '작곡가에게'} 돌려보냈다.`;
}
// 경력 탭 줄 (ui.js jobCarTab): 만드는 중인 앨범 → 나온 앨범 · 놓친 곡 (최근 것부터)
function anrCar(s) {
  const R = [], N = {}; if (s.npc && s.npc.L) for (const n of s.npc.L) N[n.id] = n;
  for (const w of (s.anrR || []).filter(w => !w.rt)) { const n = N[w.o], C = n ? null : anrCo(s, w), A = n ? n.alb : C && C.q && C.q.d.mk ? { id: w.al, sz: C.q.d.sz, rel: C.q.at != null ? C.q.at : s.t, sg: C.q.d.mk.pk.map(p => [p.t, p.cid || '', p.by]) } : null; if (!A || A.id !== w.al || !A.sg) continue; const g = A.sg[w.r[0][0]]; R.push({ y: '공개 예정', kn: anrTi(w) ? '타이틀곡' : '수록곡', t: g[0], by: g[2], n: w.r.length, who: `${w.an} · ${albSz(A.sz).name}`, note: ymLater(s, Math.max(1, A.rel - s.t)) + ' 발매', at: A.rel, now: 1 }); }
  R.sort((a, b) => a.at - b.at);
  const W = []; s.works.forEach((w, i) => { if (w.type === 'A&R 참여곡') W.push({ y: w.y, kn: w.kn || 'A&R', t: w.title, by: w.cp || '', n: w.n || 1, who: `${w.by}${w.z ? ` · ${albSz(w.z).name}` : ''}`, note: String(w.note || '').replace('음원 차트 ', ''), pay: w.pay || 0, o: i }); });
  for (const w of s.anrL || []) W.push({ y: w.y, kn: '놓친 곡', t: w.t, by: w.by, n: 1, who: `${w.n}${w.z ? ` · ${albSz(w.z).name}` : ''}`, note: `최고 ${w.r}위`, pay: 0, o: -1 });
  return R.concat(W.sort((a, b) => b.y - a.y || b.o - a.o));
}

// ════════ 트레이너 ════════
// 기획사에서 연습생을 가르친다. 내 교육 특기가 높을수록 연습생이 빨리 는다
// 댄스 트레이너는 안무가 일도 같이 한다 (안무 의뢰가 메시지함으로 온다)
// 큰 회사일수록 들어가기 어렵다: 특기만 높고 가르쳐 본 적이 없으면 대형은 거의 안 된다 (작은 곳에서 교육을 쌓고 옮긴다)
const TR_FIELDS = ['vocal', 'rap', 'dance', 'guitar', 'bass', 'piano', 'keyboard', 'drum'];
const TR_SAL = [0, 200, 240, 290];
const TR_THR = [0, 28, 40, 52];
// v99 (8-5): 트레이너 계열은 특기로만 면접을 본다 (재능 안 봄)
function trScore(s, k) { const p = me(s); return lv(p, k) * 0.6 + eduLv(p) * 0.5; }
function trFieldN(k) { return k === 'dance' ? '댄스 트레이너 (안무가)' : `${SKILLS[k].n} 트레이너`; }
// v206: 버츄얼 아이돌 기획사 트레이너는 보컬 · 댄스만 가르친다. v207: 버츄얼은 예능이 중요해서 예능 트레이너도 뽑는다
function trFieldsOf(ag) { return ag && ag.kind === 'vtuber' ? ['vocal', 'dance', 'variety'] : TR_FIELDS; }
function trFields(s, ag) { return trFieldsOf(ag).filter(k => lv(me(s), k) >= 30); }
// v207: 그 회사가 특화한 분야 트레이너는 붙기 쉽다 (coTrFocusB)
function trApplyP(s, ag, k) { return empP(s, audP(trScore(s, k) + empExpBonus(s, 'trainer') + coTrFocusB(ag, k), TR_THR[ag.tier])); }
for (const ag of staffAgs(['music', 'vtuber'], true)) JOB_APPLY.push({
  id: 'tr_' + ag.id, co: ag, trk: 'trainer', g: '🏋️ 트레이너', get n() { return `${ag.n} 트레이너 채용`; }, get tag() { return `${TIER_N[ag.tier]} · 월급 ${fmtWon(TR_SAL[ag.tier] * 1e4)}${ldTag('trainer', ag.id)}`; }, // v257
  show: s => !trackOn(s, 'trainer') && age(s) >= 20,
  h: s => { const f = trFields(s, ag); return f.length ? f.map(k => `${SKILLS[k].n} ${fmtPct(trApplyP(s, ag, k))}`).join(' · ') + milH(s) + ' · 결과는 다음 달' : (ag.kind === 'vtuber' ? '보컬·댄스·예능' : '보컬·랩·댄스·악기') + ' 중 하나가 30레벨 이상이어야 지원할 수 있다'; },
  ok: s => !s.army && !agencyContract(s) && trFields(s, ag).length && !hasQ(s, 'tr_res') && !(s.cd['tr_' + ag.id] > s.t),
  why: s => s.army ? '군 복무 중' : agencyContract(s) ? contractWhy(s) : !trFields(s, ag).length ? '가르칠 만한 특기가 아직 없다' : hasQ(s, 'tr_res') ? '결과를 기다리는 중' : '얼마 전에 지원했다 (반년 뒤 다시)',
  cdk: 'tr_' + ag.id, run: s => { fireEvent(s, 'tr_pick', { ag: ag.id, tier: ag.tier }); return ''; },
});
E({
  id: 'tr_pick', cat: '채용', title: '무엇을 가르칠까?', tag: 'career',
  // v206: 회사를 정하고 지원한다 (d.ag). 예전 세이브의 창(d.tier만)은 그 크기의 기획사 아무 곳
  init(s, d) { if (!d.ag) { const L = staffAgs(['music']).filter(a => a.tier === d.tier); d.ag = (U.pick(L) || staffAgs(['music'])[0]).id; } d.tier = AG[d.ag].tier; },
  text: (s, d) => `${AG[d.ag].n} 트레이너 자리에 지원한다. 어떤 분야를 가르칠까?\n\n그 분야 실력과 교육 특기를 함께 본다.`,
  ch: (s, d) => trFields(s, AG[d.ag]).map(k => { const p = trApplyP(s, AG[d.ag], k); return { t: trFieldN(k), h: `${SKILLS[k].n} ${lvi(me(s), k)}레벨 · 교육 ${has(me(s), 'edu') ? lvi(me(s), 'edu') + '레벨' : '없음'} · 합격 가능성 ${fmtPct(p)}`, f: s => { s.cd['tr_' + d.ag] = s.t + 6; queueEv(s, 'tr_res', 1, { ag: d.ag, k, p }); return `${AG[d.ag].n} ${trFieldN(k)} 채용에 지원했다.`; } }; }).concat([{ t: '그만둔다', f: () => '지원하지 않았다.' }]),
});
function makeStudent(s, t) {
  const k = t.k, tb = Math.max(0, (t.tier || 1) - 1);
  const sk = { [k]: U.int(8, 22) + tb * 4 };
  if (k !== 'dance') sk.dance = U.int(5, 15);
  if (k !== 'vocal') sk.vocal = U.int(5, 18);
  const st = makeMusicMate(s, { age: U.int(13, 19), rel: '제자', job: '연습생', met: `${t.agN} 연습생 (내 제자)`, aff: 45, tal: k === 'dance' ? ['rhythm', 'athletic'] : k === 'variety' ? ['humor', 'verbal'] : ['music', 'rhythm'], sk });
  // 큰 회사일수록 가능성 있는 연습생을 뽑는다 (한계는 숨어 있다)
  const x = st.sk[k];
  x.pot = Math.min(100, Math.max(Math.ceil(x.lv) + 3, Math.round(x.lv + U.int(6, 40) * (0.7 + talFactor(st, k) / 150) + tb * 6)));
  st.trSince = s.t; st.trPrev = lv(st, k);
  return st.id;
}
// 맡을 수 있는 연습생 수: 평가가 오를수록 회사가 더 맡긴다 (3명에서 5명까지)
function trCap(t) { return Math.min(5, 3 + (t.rep >= 45) + (t.rep >= 65)); }
// 가진 재능을 다 끌어냈는지: 숨은 한계의 90%까지 왔거나 한계까지 2.5레벨 안쪽
function trMaxed(x, k) { const sk = x.sk[k]; return !!sk && (sk.lv >= sk.pot * 0.9 || sk.pot - sk.lv < 2.5); }
function gN(x) { return x.g === '여' ? '여' : '남'; }
E({
  id: 'tr_res', cat: '채용', title: '트레이너 채용 결과', tag: 'career',
  // 경력이 길거나 팀장을 해 봤고 그 회사 트레이닝 팀장 자리가 비었으면 처음부터 팀장으로 뽑는다 (v391)
  init(s, d) { d.pass = U.chance(d.p); d.lead = d.pass && ldHired(s, 'trainer', d.ag); d.sal = empStartSal(s, 'trainer', TR_SAL[AG[d.ag].tier] * 1e4, d.lead); },
  text: (s, d) => d.pass ? `${AG[d.ag].n} ${josa(trFieldN(d.k) + (ldHireN(s, 'trainer', d) === '사원' ? '' : ' ' + ldHireN(s, 'trainer', d)), '으로')} 합격했다! 회사가 제시한 월급은 ${fmtWon(d.sal)}.${d.lead ? '\n\n그동안의 경력을 보고 처음부터 트레이닝팀 팀장 자리를 맡긴다.' : ''}\n\n일정에 '레슨'을 넣으면 연습생들을 가르친다.` : `${AG[d.ag].n} 트레이너 채용에 떨어졌다.`,
  ch: (s, d) => d.pass ? [
    { t: '입사 조건을 들어 본다', ok: s => !agencyContract(s), h: agencyContract(s) ? contractWhy(s) : '월급을 협상할 수 있다', f: s => startNego(s, { kind: 'trainer', ag: d.ag, agN: AG[d.ag].n, k: d.k, sal: d.sal, lead: d.lead, months: 24, lev: U.clamp((d.p - 0.5) * 0.8 + 0.3, 0.05, 0.8) }) },
    { t: '거절한다', f: () => '트레이너 제안을 거절했다.' },
  ] : [{ t: '확인', f: () => `${AG[d.ag].n} 트레이너 채용에 떨어졌다.` }],
});
function startTrainer(s, d) {
  const ag = AG[d.ag];
  const tag = learnMe(s, 'edu', null, true);
  const old = s.tracks.trainer, lead = ldJoin(s, 'trainer', d, d.ag);
  const t = s.tracks.trainer = { st: 'active', ag: d.ag, agN: ag.n, tier: ag.tier, k: d.k, months: 0, cEnd: d.months, rep: empStartRep(s, 'trainer', lead), lead, jr: ldJrHire(s, 'trainer') ? 1 : 0, everLead: !!old.everLead || lead, debuts: old.debuts || 0, cuts: old.cuts || 0, sal: d.sal, salBase: d.sal, salBase0: lead ? Math.round(d.sal / leadRaise('trainer') / 1e5) * 1e5 : d.sal, next: 6, students: [] };
  if (d.hd) t.hd = d.hd; else for (let i = 0; i < 3; i++) t.students.push(makeStudent(s, t)); // v399
  ldMeFix(s, 'trainer', t); // v393: 본부
  coMeetJob(s, 'trainer'); // v390: 들어가자마자 트레이너 팀 동료를 만난다 (마케터 · 강사처럼 — 예전엔 다음 달)
  if (!d.hd) milestone(s, `${age(s)}세에 ${ag.n} ${josa(trFieldN(d.k) + (lead ? ' 팀장' : ''), '이가')} 되었다.`);
  return `${ag.n} ${trFieldN(d.k)}${lead ? ' 팀장' : ''} 일을 시작했다. 월급 ${fmtWon(d.sal)} · 계약 ${yrs(d.months)}. 맡은 연습생은 ${t.students.map(id => `${s.people[id].name}(${gN(s.people[id])})`).join(', ')}.` + tag;
}
NEGO.trainer = empNego('trainer', startTrainer);
CAREERS.trainer = {
  n: '트레이너', ic: '🏋️',
  desc: '기획사 연습생에게 보컬·랩·악기·댄스를 가르친다. 교육이 중요하다. 댄스 트레이너는 안무도 짠다.',
  act: { n: '레슨 (연습생 가르치기)', ic: '🏋️', g: '직업 활동', eff: [['교육', '↑↑', 1], ['내 특기', '↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) { return t.st !== 'active' ? (t.endNote || '') : `${t.agN} ${trFieldN(t.k)} ${ldRkN(t)} · 가르친 연습생 데뷔 ${t.debuts}명 · 업무 평가 ${Math.round(t.rep)} · 월급 ${fmtWon(t.sal)}`; },
  short(s, t) { return trFieldN(t.k); },
  seg(s, t) { return `${t.agN} ${trFieldN(t.k)}`; },
  title(s, t) { return t.debuts ? `스타를 길러 낸 ${trFieldN(t.k)}` : trFieldN(t.k); },
  contract(s, t) { return t.st === 'active' ? `${t.agN} (트레이너)` : ''; },
  emp: true,
  cLeft(s, t) { return t.st === 'active' && t.cEnd != null ? t.cEnd - t.months : null; },
  mainSk(s, t) { return 'edu'; },
  info(s, t) {
    const p = me(s), sts = t.students.map(id => s.people[id]).filter(Boolean);
    return [['회사', `${t.agN} (${TIER_N[t.tier]} ${CO_KIND_N[(AG[t.ag] || {}).kind] || '기획사'}) · ${trFieldN(t.k)}`], ['직급', ldRkN(t)], ['월급', fmtWon(t.sal)], ['내 실력', `${SKILLS[t.k].n} ${lvi(p, t.k)} · 교육 ${lvi(p, 'edu')}`], ['업무 평가', `${Math.round(t.rep)}`], ['길러 낸 연습생', `데뷔 ${t.debuts}명${t.cuts ? ` · 방출 ${t.cuts}명` : ''}`],
      { h: `맡은 연습생 (${sts.length}명)`, items: sts.map(x => ({ who: x.id, t: x.name, sub: `${gN(x)} · ${pAge(s, x)}세 · ${SKILLS[t.k].n} ${lvi(x, t.k)}레벨${potTok(p, x, t.k, true, !canScout(p, t.k))} · 맡은 지 ${Math.max(0, s.t - (x.trSince != null ? x.trSince : s.t))}개월 · ${relWord(x)}` })) }].filter(Boolean);
  },
  actions(s, t) { return t.st === 'active' ? [{ t: '회사 그만두기', h: '직원 계약이라 위약금은 없다', ok: true, danger: true, confirm: '정말 회사를 그만둘까요?', run: s => { const n = t.agN; leaveEmp(s, 'trainer', '퇴사'); return `${josa(n, '을를')} 그만뒀다.`; } }] : []; },
  monthly(s, t) {
    if (t.st !== 'active') return;
    t.months++;
    empMonth(s, 'trainer', t);
    earn(s, t.sal, '월급', 'trainer');
    const n = slotsOn(s, 'c_trainer'), p = me(s);
    const sts = t.students.map(id => s.people[id]).filter(Boolean);
    // 가르치는 만큼 교육 특기가 늘고, 시범을 보이며 내 실력도 유지된다
    if (n) { teach(s, p, 1.3 * n); useSkill(s, p, t.k, 0.6 * n); addStress(s, 1.5); }
    for (const x of sts) {
      // 레슨: 가르치는 실력(교육 60%·그 특기 40%)이 높고 레슨 칸이 많을수록 빨리 는다 (학원 수업 정도). 레슨을 안 하면 혼자 조금씩만 는다
      practice(s, x, t.k, n ? (1 + teachLv(p, t.k) / 50) * Math.min(2, n) : 0.3, n ? 1.4 : 1);
      if (n) { bond(s, x, 1); x.contactT = s.t; }
      // 가르치는 실력이 높으면 한계에 부딪힌 연습생도 아주 조금씩 더 끌어올린다
      const sk = x.sk[t.k];
      if (n && sk && sk.pot - sk.lv < 3 && sk.pot < 100 && U.chance(0.03 + teachLv(p, t.k) / 1000)) sk.pot += 1;
    }
    if (!n && !matRest(s)) empRep(s, 'trainer', t, -0.5);
    t.next--;
    if (t.next <= 0 && !hasQ(s, 'tr_eval')) { t.next = 6; queueEv(s, 'tr_eval', 0); }
    if (t.k === 'dance' && U.chance(0.03 + t.rep / 800) && !s.inbox.some(m => m.kind === 'choreo')) { const a = makeArtist(s, t.rep); sendMsg(s, 'choreo', { from: `${a.name} 소속사`, title: '안무 의뢰', months: 6, d: { a, fee: Math.round((150 + a.tier * 200 + t.rep * 5) * 1e4) } }); }
  },
};
// 반년마다 연습생 평가: 한 명을 데뷔조에 추천할 수 있다
E({
  id: 'tr_eval', cat: '트레이너', title: '연습생 평가', tag: 'career',
  // 12-3 보는 쪽: 평가단 앞에 선 제자들을 먼저 보고, 그다음 누구를 추천할지 고른다
  live: (s, d) => d.live,
  cond: s => trackOn(s, 'trainer'),
  init(s, d) {
    const t = s.tracks.trainer;
    d.thr = AG[t.ag].thr; d.cut = []; d.good = 0;
    // 회사의 방출: 1년 넘게 맡았는데 반년 동안 거의 늘지 않았거나, 데뷔하기엔 나이가 찬 연습생은 내보낸다.
    // 가진 재능을 다 끌어냈다면 트레이너 탓이 아니라서 평가는 그대로, 덜 키웠으면 평가가 깎인다
    for (const id of t.students.slice()) {
      const x = s.people[id];
      if (!x) continue;
      if (x.trSince == null) x.trSince = s.t;
      const cur = lv(x, t.k), prev = x.trPrev != null ? x.trPrev : cur;
      x.trPrev = cur; (d.gr = d.gr || {})[id] = cur - prev;
      if (cur - prev >= 3) d.good++;
      const stuck = s.t - x.trSince >= 12 && cur - prev < 1.5, old = pAge(s, x) >= 23;
      if (d.cut.length || !(old || (stuck && U.chance(0.7)))) continue; // 한 번 평가에 한 명까지만 내보낸다
      const maxed = trMaxed(x, t.k);
      t.students = t.students.filter(y => y !== id).concat(makeStudent(s, t));
      const pen = Math.round(5 * (t.lead ? LEAD_MULT : 1));
      if (!maxed) { d.lc = empRep(s, 'trainer', t, -5) || d.lc; t.cuts = (t.cuts || 0) + 1; }
      x.job = '전 연습생'; bond(s, x, -6);
      d.cut.push({ id, maxed, pen, why: old ? '데뷔하기엔 나이가 찼다' : '반년 동안 실력이 거의 늘지 않았다', nw: t.students[t.students.length - 1] });
    }
    // 반년 사이 실력이 부쩍 는 연습생이 있으면 평가가 오른다
    if (d.good) { const g = Math.min(2, d.good); d.gain = Math.round(g * (t.lead ? LEAD_MULT : 1) * 10) / 10; d.lc = empRep(s, 'trainer', t, g) || d.lc; }
    // 팀장은 기대치가 높다: 반년 동안 실력이 부쩍 는 연습생이 한 명도 없으면 평가가 깎인다
    else if (t.lead) { d.leadPen = Math.round(3 * LEAD_MULT); d.lc = empRep(s, 'trainer', t, -3) || d.lc; }
    d.lead = !!t.lead;
    // 잘 가르치면 회사가 연습생을 더 맡긴다
    if (t.students.length < trCap(t)) { d.added = makeStudent(s, t); t.students.push(d.added); }
    d.ids = t.students.filter(id => s.people[id]);
    if (typeof liveEvalSpec === 'function') { d.live = liveEvalSpec(s, d, { t: t.agN || '', g: SKILLS[t.k].n, key: !t.evN || d.cut.length > 0 || !!d.lc }); t.evN = (t.evN || 0) + 1; }
  },
  text(s, d) {
    const t = s.tracks.trainer, p = me(s);
    const who = x => `${x.name}(${gN(x)} · ${pAge(s, x)}세)`;
    const cutTxt = d.cut.map(c => { const x = s.people[c.id], n = s.people[c.nw]; return `회사가 ${josa(who(x), '을를')} 방출했다. ${c.why}는 이유다. ` + (c.maxed ? '가진 재능은 다 끌어냈다는 평이라 내 평가는 그대로다.' : `제대로 키우지 못했다는 평을 받았다. (평가 -${c.pen || 5})`) + `\n→ 새 연습생 ${josa(who(n), '이가')} 들어왔다.`; }).join('\n\n');
    const goodTxt = d.good ? `\n\n반년 사이 실력이 부쩍 는 연습생이 ${d.good}명이다. (평가 +${d.gain})` : d.leadPen ? `\n\n팀장인데 반년 동안 실력이 부쩍 는 연습생이 한 명도 없다는 말을 들었다. (평가 -${d.leadPen})` : '';
    const addTxt = d.added && s.people[d.added] ? `\n\n회사가 연습생을 한 명 더 맡겼다. ${josa(who(s.people[d.added]), '이가')} 들어왔다. (지금 ${d.ids.length}명)` : '';
    const lines = d.ids.map(id => { const x = s.people[id]; return `· ${who(x)} ${SKILLS[t.k].n} ${lvi(x, t.k)}레벨${potTok(p, x, t.k, true, !canScout(p, t.k))} · ${relWord(x)}`; }).join('\n');
    const leadTxt = d.lc === 'down' ? '\n\n평가가 떨어져 팀장 자리에서 내려왔다. 월급도 줄었다.' : '';
    return `${t.agN} 반기 평가 날이다.${cutTxt ? '\n\n' + cutTxt : ''}${goodTxt}${addTxt}${leadTxt}\n\n지금 맡은 연습생들:\n${lines}\n\n한 명을 데뷔조에 추천할 수 있다. 실력이 모자라면 회사가 받아 주지 않는다. 지금 내 평가 ${Math.round(t.rep)}.`;
  },
  ch(s, d) {
    const t = s.tracks.trainer;
    return d.ids.map(id => { const x = s.people[id]; const pp = U.clamp(U.sig((lv(x, t.k) - d.thr - 4) / 5) * 0.75 + t.rep / 500, 0.03, 0.85); return { t: `${josa(`${x.name}(${gN(x)})`, '을를')} 추천한다`, h: `${SKILLS[t.k].n} ${lvi(x, t.k)}레벨 · 받아들여질 가능성 ${fmtPct(pp)}`, f: s => {
      if (!U.chance(pp)) { const lc = empRep(s, 'trainer', t, -2); bond(s, x, -3); return `${josa(x.name, '을를')} 추천했지만 회사는 아직 이르다고 했다.${lc === 'down' ? ' 평가가 떨어져 팀장 자리에서 내려왔다.' : ''}`; }
      t.debuts++; const lc = empRep(s, 'trainer', t, 8); earn(s, t.sal, '데뷔 성과급');
      x.job = '아이돌'; bond(s, x, 12); x.fame = U.int(2000, 30000);
      const nw = s.people[makeStudent(s, t)];
      t.students = t.students.filter(y => y !== id).concat(nw.id);
      if (t.debuts === 1) milestone(s, `${age(s)}세에 가르친 연습생 ${josa(x.name, '이가')} 처음으로 데뷔했다.`);
      return `내가 가르친 ${josa(x.name, '이가')} 데뷔조에 들어갔다! 새 연습생 ${josa(`${nw.name}(${gN(nw)})`, '이가')} 들어왔다.` + fx(s, { stress: -6 });
    } }; }).concat([{ t: '이번엔 아무도 추천하지 않는다', f: () => '이번 평가에서는 추천하지 않았다.' }]);
  },
});
INBOX.choreo = {
  ic: '🩰',
  text: (s, m) => `${m.d.a.name}(${TIER_N[m.d.a.tier]} 기획사 ${m.d.a.kind})의 다음 활동곡 안무를 짜 달라는 의뢰다. 안무비 ${fmtWon(m.d.fee)}.`,
  ch: (s, m) => [
    { t: '맡는다', ok: s => trackOn(s, 'trainer'), f: s => { const t = s.tracks.trainer, p = me(s); const q = lv(p, 'dance') * 0.6 + p.tal.creative * 0.3 + U.normal(0, 8); earn(s, m.d.fee, '안무비'); useSkill(s, p, 'dance', 2.5); empRep(s, 'trainer', t, (q - 40) / 5); addWork(s, { type: '안무', pay: m.d.fee, title: songTitle(), by: m.d.a.name, sc: Math.round(q + 15), note: q >= 50 ? '안무가 화제가 됐다' : '무난한 안무' }); if (q >= 50 && !t.choreoMs) { t.choreoMs = true; milestone(s, `${age(s)}세에 짠 ${m.d.a.name}의 안무가 화제가 됐다.`); } return `${m.d.a.name}의 안무를 짰다.${q >= 50 ? ' 챌린지 영상이 쏟아졌다.' : ''}` + fx(s, { stress: 3 }); } },
    { t: '거절한다', f: () => '안무 의뢰를 거절했다.' },
  ],
};

// ════════ v279: 참여곡 음원 차트 — 남이 부르는 곡에 내가 참여한 곡도 주 단위로 (음원 차트 5단계 전반) ════════
// 사용자: "5단계 시작" (5단계 = 스태프 직업 곡. 처음 바람: "곡을 발매함->발매한 곡의 첫 성적이 나옴->이후 곡이 아주 좋아서 입소문을 타거나 곡을 낸 사람이 어떤 이유로든 급격하게 유명해지거나 하면 크게 변동, 그렇지 않으면 작은 폭으로 왔다갔다 하는 정도로만 묘사->2달쯤 후 최종 성적을 보여주고 그 이후로는 안 보여줌" · "곡이 좋아도 팬이 적으면 10위 안에는 들기 힘든데 보통")
// 작곡 · 작사(w_res) · 프로듀싱(WORK_TYPES.produce.finish) · A&R(anr_out) · 음악 회사 마케터(marketer.js mk_cb_res · mk_launch_res)의 곡. 예전에는 발매 때 곡 점수만으로 최고 순위를 한 번에 정했다 (music.js chartFromScore — 팬 수 · 업계 인물 곡 · 주별 변화 없음)
// 발매 때는 첫 주 성적만 정하고 곡을 참여곡 목록(s.wchart)에 올린다. 그 뒤 일곱 주는 달마다 wChartMonth가 돌린다 — 주 셈은 내 곡 · 내 회사 곡과 같은 함수다 (music.js chartRun · chartBig: 둘째 주가 고점 · 입소문 · 업계 인물 곡과 주별 경쟁 · 음악방송 1위 · 큰일)
//   내 곡과 다른 것: 화제 사건 · 역주행이 없다. 흥행 등급(8주 뒤)은 보여 주기만 한다. 밀어낸 업계 인물을 '아는 사람'에 넣지 않는다. 음악방송 1위 마일스톤이 없다. 돈은 순위와 상관없다 (계약금 · 저작권료는 예전 그대로 — 순위로 받는 것은 직장의 성과급뿐)
// s.wchart 한 줄 = music.js s.chart 한 줄과 같은 모양 + wj 내 직업('composer' · 'lyricist' · 'producer' · 'marketer') · rl 내가 한 일('작곡' …) · wl 기사에 쓸 이름('걸그룹 ○○')
//   가수: fx 발매 때 정한 그 가수의 팬 수 (의뢰로 만난 가수 · 프로젝트 그룹 — 8주 내내 그대로) / gn · ag 내가 다니는 회사의 그룹 이름과 그 회사 (주마다 그 그룹의 지금 팬 수를 읽는다. 내가 그 회사를 떠났거나 그룹이 없어졌으면 마지막 팬 수로 순위만 계속 셈한다)
//   순위로 받는 것에 쓰는 값: sal 발매 때 월급 · bl 받은 성과급 단계(사내 프로듀서) · bp 받은 성과급(A&R) · as · ah 내 몫(A&R) · inh · side · art 프로듀싱 의뢰의 가수 · mq · mbar · mth · mcb 마케터 평가
// 곡의 갈래(job — 입소문 까닭 · 음악방송 셈): 걸그룹 · 보이그룹 · 프로젝트 그룹 · 버츄얼 그룹은 'idol', 밴드는 'band', 솔로 가수는 'solo'. 음악방송 1위는 걸그룹 · 보이그룹 · 프로젝트 그룹만 (솔로 가수 · 밴드 · 버츄얼 그룹은 없다)
// 평가 줄(gk — music.js CHART_CUT_WK · CHART_HIT_WK): 내 회사 곡의 줄을 같이 쓴다 (아이돌 그룹 'coidol' · 밴드 'coband' · 솔로 가수 'lb'). 규모는 그 가수 회사의 크기, 신인 런칭 곡은 데뷔곡 줄. 차트 밖이면 '무난'까지
const W_ROLE = { composer: '작곡', lyricist: '작사', producer: '프로듀싱', marketer: '홍보' };
// 보정값 (직업 갈래 · 가수 규모 [소형, 중형, 대형]마다) — 문턱(3 · 5 · 10 · 20 · 40위 안)에 닿는 곡의 비율을 예전 식(chartFromScore)과 맞춘다. 예전 식은 곡 점수만 봤고, 주 단위 식은 팬 수를 훨씬 크게 본다:
//   보정 없이 그대로 돌리면 작은 가수의 곡은 차트에 거의 못 들고(작곡가 봇: 소형 가수 곡 20위 안 10.4% → 0.2%, 중형 47.9% → 11.3%), 큰 가수의 곡은 팬 화력만으로 늘 20위 안이다(대형 90.9% → 99.6%) — 낮은 단계의 승급이 막히고 큰 회사의 성과급 · 평가가 는다
//   pb: 대중 청취에 더하는 곡 점수(6점마다 2배 — music.js chartStart o.w.pm). 곡의 질(q) · 입소문 확률은 건드리지 않는다. fm: 순위에 치는 팬의 비율 (큰 가수 · 큰 회사 그룹은 팬 화력만으로 순위가 정해지지 않게 줄인다 — 곡 기록의 팬 수 fx · f가 이 값을 곱한 수다)
//   잰 값(직업 봇 600명 · 45세까지, 문턱 3 · 5 · 10 · 20 · 40위 안에 8주 안에 닿은 곡 %, 예전 식 → 보정 뒤): 작곡 13.3 20.5 26.9 39.5 55.0 → 14.9 19.4 26.9 40.0 54.1 · 작사 11.5 18.4 24.9 37.0 51.4 → 12.8 16.8 24.3 38.1 52.7 · 프로듀싱(의뢰) 13.3 20.6 27.9 41.5 60.2 → 16.0 20.2 27.5 41.6 56.7
//     A&R 소형 0.6 2.1 5.2 16.1 36.6 → 1.0 1.9 4.1 12.8 34.6 · 중형 19.4 33.8 49.3 71.9 91.1 → 21.7 32.6 48.4 70.8 86.4 · 대형 69.3 85.1 91.1 97.8 99.9 → 73.3 82.2 91.4 97.8 99.8 · 마케터(컴백) 중형 0.1 0.5 1.1 6.5 16.6 → 0.4 0.6 1.6 5.9 19.8 · 대형 6.9 14.6 26.3 50.9 77.3 → 9.9 14.9 27.1 51.0 80.0
//     단계(45세 평균): 작곡가 4.60 → 4.62 · 작사가 4.82 → 4.80 · 프로듀서 3.89 → 3.94 · 사내 프로듀서 4.82 → 4.82 · 마케터 1.82 → 1.76. 곡당 성과급(월급 몇 달치, 소 · 중 · 대형): A&R 0.209 1.066 1.705 → 0.203 1.124 1.715 · 사내 프로듀서 0.375 1.046 2.835 → 0.391 1.020 2.983
//   신인 런칭 곡(launch)은 팬이 막 생긴 그룹이라 fm 없이 pb만
const W_CHART = {
  pb: { composer: [18, 12, 6], lyricist: [18, 12, 6], producer: [16, 12, 6], marketer: [13, 13, 11], launch: [16, 16, 16] },
  fm: { composer: [1, 1, 0.3], lyricist: [1, 1, 0.3], producer: [1, 1, 0.3], marketer: [1, 1, 0.15], launch: [1, 1, 1] },
  // 사내 프로듀서(prodin)는 회사 규모가 아니라 맡은 그룹의 발매 전 팬 수(log10)로 읽는다 — 프로듀서 단계가 회사 규모와 따로 올라서, 규모로 맞추면 낮은 단계(팬이 아직 적은 그룹)의 히트가 줄어 승급이 늦어졌다 (35세 단계 3.51 → 3.15)
  //   pb = p0 − k × (log10 팬 − lg0)을 lo~hi로, fm = 2^(−mk × (log10 팬 − m0))을 mlo~1로 (팬 1만 8천에서 14.5점, 열 배마다 7.5점씩 줄고, 18만부터 팬의 비율이 줄어 180만에서 1/4)
  fn: { prodin: { p0: 14.5, lg0: 4.25, k: 7.5, lo: -3, hi: 17, m0: 5.25, mk: 2, mlo: 0.25 } },
};
function wChartFn(F, fans) { const lg = Math.log10(Math.max(1, fans || 0)); return { pb: U.clamp(F.p0 - F.k * (lg - F.lg0), F.lo, F.hi), fm: Math.round(U.clamp(Math.pow(2, -F.mk * (lg - F.m0)), F.mlo, 1) * 100) / 100 }; }
function wChartK(A, tier, d) { return A && A.length ? A[U.clamp((tier || 1) - 1, 0, A.length - 1)] : d; }
function wChartPm(cal, tier) { return Math.pow(2, wChartK(W_CHART.pb[cal], tier, 0) / 6); }
// 순위에 치는 팬 수: 그 그룹의 지금 팬 수에 곡 기록의 비율(fm)을 곱한다
function wChartFans(e, g) { return Math.max(0, Math.round((g.f || 0) * (e.fm || 1))); }
function wChartList(s) { if (!Array.isArray(s.wchart)) s.wchart = []; return s.wchart; }
// 내가 아직 그 곡을 낸 직장에 있는가 (성과급 · 업무 평가는 있을 때만. 프리랜서로 한 일은 늘 false)
function wChartEmp(s, e) { const t = s.tracks[e.wj]; return !!e.ag && !!t && trackOn(s, e.wj) && t.ag === e.ag && (e.wj !== 'producer' || t.mode === 'in'); }
// 그 곡을 부른 가수의 지금 팬 수 (music.js chartNow가 참여곡이면 여기로 보낸다). on: 음악방송에 나가는가 — 의뢰로 만난 가수는 늘, 직장 그룹은 내가 그 회사에 있고 그룹이 그대로일 때
function wChartNow(s, e) {
  if (e.fx != null) return { on: true, t: null, g: null, fans: e.fx, tier: e.tier };
  const g = wChartEmp(s, e) ? (s.tracks[e.wj].groups || []).find(x => x && x.name === e.gn) : null;
  return g ? { on: true, t: null, g, fans: wChartFans(e, g), tier: e.tier } : { on: false, t: null, g: null, fans: e.f, tier: e.tier };
}
// 기사에서 한마디를 할 회사: 내가 다니는 회사 그룹의 곡일 때만 [이름, 부르는 말] (music.js chartNewsAg)
function wChartAg(s, e, st) { const t = s.tracks[e.wj]; return st.on && st.g && t && t.agN ? [t.agN, ''] : ['', '']; }
// 발매: 첫 주 순위 · 첫 주 음악방송 1위를 정하고 참여곡 목록에 올린다. o: { wj, title, a { name, kind, tier }, sc, fans, g 직장 그룹(없으면 팬 수를 곡에 고정), ag 그 직장, debut 신인 런칭 곡인가, cal 보정값을 고를 열쇠(없으면 wj) }
//   돌려주는 값: { e 곡 기록, peak 첫 주 순위, wins 첫 주 음악방송 1위, hx 첫 주 속 순위, gk 평가 줄, ww 음악방송을 하는 곡인가 }
function wChartStart(s, o) {
  const k = o.a.kind || '그룹', job = k === '밴드' ? 'band' : k === '솔로 가수' ? 'solo' : 'idol', tier = o.a.tier || 0, cal = o.cal || o.wj, F = W_CHART.fn[cal] ? wChartFn(W_CHART.fn[cal], o.fans) : null;
  const fm = F ? F.fm : wChartK(W_CHART.fm[cal], tier, 1), fans = Math.max(0, Math.round((o.fans || 0) * fm));
  const ck = chartStart(s, { job, title: o.title, who: o.a.name, sc: o.sc, fans, w: { tier, pm: F ? Math.pow(2, F.pb / 6) : wChartPm(cal, tier) } }), e = ck.e;
  e.wj = o.wj; e.rl = W_ROLE[o.wj]; e.wl = `${k === '솔로 가수' ? '가수' : k} ${o.a.name}`;
  e.gk = job === 'band' ? 'coband' : job === 'solo' ? 'lb' : 'coidol';
  if (o.g) { e.gn = o.g.name; e.ag = o.ag || null; if (fm !== 1) e.fm = fm; } else e.fx = fans;
  const ww = job === 'idol' && !/버츄얼/.test(k), sw = ww ? showStart(s, ck, fans, null, 1) : { w: 0 };
  chartJudge(e, tier, !!o.debut, sw.w, 0);
  return { e, peak: ck.peak, wins: sw.w, hx: e.x1, gk: e.gk, ww: ww ? 1 : 0 };
}
// 작품 기록의 순위 메모를 고친다 (작품 기록의 ck가 곡 기록의 id)
function wChartNote(s, e, r) { const w = s.works.find(x => x && x.ck === e.id); if (w && typeof w.note === 'string') w.note = w.note.replace(/^(음원 차트 최고 \d+위|음원 차트 100위 밖)/, chartText(r)); }
// 순위로 정하던 일 — 그 곡의 최고 순위가 r이 됐다 (b0: 그 전 최고 순위, 없었으면 0). 이번에 처음 넘은 문턱마다 한 번씩 준다: 실적(히트곡) · 평판 · 단골 가수 · 마일스톤 · 성과급 · 마케터 평가
//   예전에는 발매 때 최고 순위로 한 번에 줬다. 이제 발매 창에서는 첫 주 순위로 넘은 것만(rel), 나머지는 그 문턱을 처음 넘은 주의 달 처리 때 준다. 성과급은 더 높은 문턱을 나중에 넘으면 차액만
//   그 직장을 떠났으면 성과급 · 업무 평가는 없고, 실적 · 마일스톤은 남긴다. rel이면 단계가 오른 것은 부른 쪽이 알린다 (앨범 수처럼 순위와 상관없는 것도 같이 봐야 해서)
//   돌려주는 값: 생긴 일 { hit 히트곡이 늘었다, rep 오른 평판, bonus 받은 성과급, bn 성과급 이름, up 오른 단계(토스트 글) · upl (기록 글), cli 단골이 된 가수, k 늘어난 홍보 성과 }
function wChartUp(s, e, b0, r, rel) {
  const X = th => !!r && r <= th && !(b0 && b0 <= th), t = s.tracks[e.wj], o = { bonus: 0 };
  if (!t || !r) return o;
  const emp = wChartEmp(s, e);
  if (e.wj === 'composer' || e.wj === 'lyricist') {
    if (X(20)) { const k0 = wTier(t, e.wj, s); t.hits = (t.hits || 0) + 1; o.hit = 1; const k1 = wTier(t, e.wj, s); if (!rel && k1 > k0) { o.up = `${wN(e.wj)} 단계 ↑ · ${W_TIERS[k1]}`; o.upl = `${wN(e.wj)} 단계가 ${qro(W_TIERS[k1])} 올랐다.`; if (k1 >= 4) milestone(s, `${age(s)}세에 ${wN(e.wj)}로서 ${josa(W_TIERS[k1], '이가')} 되었다.`); } }
    if (X(10)) { t.rep = U.clamp((t.rep || 0) + 4, 0, 100); o.rep = 4; if (!t.hitMs) { t.hitMs = true; milestone(s, `${age(s)}세에 ${wJob(e.wj)}한 ${josa(`「${e.title}」`, '이가')} 차트 ${r}위에 올랐다.`); } }
  } else if (e.wj === 'producer') {
    if (X(10)) {
      const k0 = pTier(t, s); t.hits = (t.hits || 0) + 1; o.hit = 1;
      const k1 = pTier(t, s); if (!rel && !e.side && k1 > k0) { o.up = `프로듀서 단계 ↑ · ${P_TIERS[k1]}`; o.upl = `${josa(P_TIERS[k1], '으로')} 올라섰다.`; if (k1 >= 4) milestone(s, `${age(s)}세에 ${josa(P_TIERS[k1], '이가')} 되었다.`); }
      if (!e.inh && !e.side && e.art && !(t.clients || []).some(a => a.name === e.art.name)) { t.clients = (t.clients || []).concat([e.art]).slice(-4); o.cli = e.art.name; }
    }
    if (X(5) && !t.hitMs) { t.hitMs = true; milestone(s, `${age(s)}세에 프로듀싱한 ${josa(`「${e.title}」`, '이가')} 차트 ${r}위에 올랐다.`); }
    const lv = r <= 3 ? 4 : r <= 10 ? 2 : 0;
    if (e.sal && lv > (e.bl || 0)) { if (emp) { o.bonus = Math.round(e.sal * (lv - (e.bl || 0))); o.bn = '성과급'; earn(s, o.bonus, '성과급'); } e.bl = lv; }
  } else if (e.wj === 'marketer' && !rel) {
    // 마케터: 발매 창에서는 첫 주 순위로 평가를 매긴다 (marketer.js). 그 뒤에 문턱을 넘으면 그때 받았을 평가와의 차이만큼 — 성과(pts)는 늘 남고, 업무 평가(rep)는 그 회사에 있을 때만
    if (X(e.mth || 20)) { const G = v => v >= e.mbar + 10 ? 2 : v >= e.mbar ? 1 : 0, dk = G(e.mq + 5) - G(e.mq); if (dk > 0) { t.pts = (t.pts || 0) + dk; o.k = dk; } if (emp) { t.rep = U.clamp(t.rep + 5 / 3, 0, 100); o.rep = 5 / 3; const up = mkTierUp(s, t); if (up) { o.up = up; o.upl = up; } } }
    if (e.mcb && X(10) && emp) { o.bonus = e.sal; o.bn = '마케팅 성과급'; earn(s, o.bonus, '마케팅 성과급', 'marketer'); }
  }
  return o;
}
// 한 곡의 성적 한 줄 (묶음 창의 글)
function wChartRes(e) {
  const W = e.wk || [], best = W.reduce((a, r) => r && (!a || r < a) ? r : a, 0);
  return `${best ? `최고 ${best}위 · 10위 안 ${W.filter(r => r && r <= 10).length}주 · 100위 안 ${W.filter(r => r).length}주` : '음원 차트 100위 밖'}${chartShowN(e) ? ` · 음악방송 1위 ${e.wn}회` : ''}${e.hit != null ? ` · 흥행 ${CHART_HIT_N[e.hit]}` : ''}`;
}
// 달마다 (game.js tick — 내 곡 · 회사 곡 다음): 진행 중인 참여곡마다 그달 몫의 주를 셈하고, 처음 넘은 문턱의 몫을 주고, 기록 한 줄을 남긴다
//   알릴 것(큰일이 있던 곡 · 차트에 든 적이 있는 곡이 8주를 마침)은 창 하나로 묶는다 (w_chart — 내 회사 곡의 co_chart와 같은 규칙). 차트에 한 번도 못 들고 별일 없이 끝난 곡은 창 없이 그달 기록 줄에 8주 성적만
//   이달에 순위 문턱을 처음 넘어 받은 것(히트곡 · 단계 · 단골 가수 · 성과급 · 홍보 성과)이 있는 곡도 창에 싣는다 — 그 토스트가 창을 넘긴 뒤에 뜬다 (성과급은 토스트와 기록 줄에만 적는다)
function wChartMonth(s) {
  if (!Array.isArray(s.wchart) || !s.wchart.length) return;
  // 8주가 찬 곡은 보통 묶음 창을 넘길 때 목록에서 빠진다. 창이 없었어도 다음 달에는 뺀다
  s.wchart = s.wchart.filter(e => e && !e.fin && Array.isArray(e.wk));
  const mo = (calM(s) + 11) % 12 + 1, W = [];
  for (const e of s.wchart) {
    const N = chartN(e), to = Math.min(N, (s.t - e.t0) * 4), i0 = e.wk.length;
    e.nw = 0;
    if (to <= i0) continue;
    const st = wChartNow(s, e), up = { bonus: 0, hit: 0, k: 0, ups: [], cli: '', bn: '' };
    // 최고 순위가 오른 주마다: 작품 기록의 메모를 고치고, 처음 넘은 문턱의 몫을 준다
    const R = chartRun(s, e, st, to, { quiet: 1, rev: () => 0, ms1: () => false, wins: n => { e.wn = (e.wn || 0) + n; },
      best: r => { const b0 = e.best; e.best = r; wChartNote(s, e, r); const o = wChartUp(s, e, b0, r); up.bonus += o.bonus || 0; up.hit += o.hit || 0; up.k += o.k || 0; if (o.bn) up.bn = o.bn; if (o.up) up.ups.push({ t: o.up, l: o.upl }); if (o.cli) up.cli = o.cli; } });
    chartBig(s, e, R, to);
    const fin = e.wk.length >= N;
    if (fin) { e.fin = s.t; chartHit(s, e); }
    W.push({ e, R, fin, up });
  }
  if (!W.length) return;
  // v282: 창 없이 끝난 곡(music.js chartWinOk가 아님 — 최고 51위 밖 · 차트 밖)은 기록 줄 끝에 8주 성적을 꼭 적는다
  const last = e => e.wk[e.wk.length - 1] || 999, quiet = x => x.fin && !chartWinOk(x);
  // 기록 한 줄: 지금 순위가 높은 세 곡까지 적고 나머지는 '외 N곡'. 조용히 끝난 곡은 줄 끝에 8주 성적을 꼭 적는다 (창이 없으니 여기가 그 곡의 최종 성적이다)
  const A = W.slice().sort((x, y) => last(x.e) - last(y.e)), Q = A.filter(quiet), M3 = A.filter(x => !Q.includes(x)), bonus = W.reduce((n, x) => n + x.up.bonus, 0);
  const one = x => {
    const e = x.e, R = x.R, M = e.wk.slice(Math.floor((e.wk.length - 1) / 4) * 4), mv = chartMoveTxt(M);
    const bg = `${R.run ? ` · ${R.run}주 연속 1위` : R.c1 ? ' · 처음으로 1위' : ''}${R.wm ? ` · 음악방송 1위 ${R.wm}회${R.cr ? ` (${e.wn}관왕)` : ''}` : ''}`;
    if (Q.includes(x)) return `${e.who} 「${e.title}」 ${chartFinLine(e)}${bg}`;
    return `${e.who} 「${e.title}」 ${R.bz ? `${chartBzTag(R.bz)} — ${chartBzMove(R.bz)}` : mv}${bg}`;
  };
  addLog(s, `🎼 참여곡 음원 차트 ${mo}월: ${[M3.slice(0, 3).map(one).join(' / ') + (M3.length > 3 ? ` 외 ${M3.length - 3}곡` : '')].concat(Q.map(one)).filter(Boolean).join(' / ')}${bonus > 0 ? ` · 성과급 +${fmtWon(bonus)}` : ''}`, 'career');
  const lg = s.log[s.log.length - 1], pl = A.map(x => x.R.bz && x.R.bz.pl || x.R.nw && x.R.nw.pl).find(Boolean);
  lg.e = 'w_chart_wk'; lg.c = '음원 성적'; if (pl) lg.pl = pl;
  // 단계가 올랐으면 따로 한 줄 (창이 없는 달에도 남게)
  for (const x of W) for (const u of x.up.ups) addLog(s, `${x.e.who} 「${x.e.title}」의 순위가 오르면서 ${u.l}`, 'good');
  // 묶음 창: 큰일이 있던 곡이 앞에 (5관왕 이상 · 차트 1위 · N관왕 · 뒤늦은 첫 1위 · 연속 1위 · 큰 변동 순), 그다음 8주가 찬 곡을 최고 순위가 좋은 차례로
  const big = x => { const nw = x.R.nw || {}; return nw.cr >= 5 ? 6 : nw.c1 ? 5 : nw.cr ? 4 : nw.fw != null ? 3 : nw.run ? 2 : x.R.bz ? 1 : 0; };
  const got = x => !!(x.up.bonus || x.up.hit || x.up.k || x.up.ups.length || x.up.cli);
  // v282: 8주가 찬 곡은 최고 50위 안일 때만, 큰일은 차트 1위에 처음 오름만 (N관왕 · 연속 1위 · 뒤늦은 음악방송 1위는 기록 줄에만 — music.js chartWinOk). 순위 문턱을 넘어 생긴 일(got)은 그대로 창에
  const L = W.filter(x => chartWinOk(x) || got(x)).sort((x, y) => big(y) - big(x) || (x.e.best || 999) - (y.e.best || 999));
  if (L.length) queueEv(s, 'w_chart', 0, { mo, L: L.map(x => Object.assign({ e: JSON.parse(JSON.stringify(x.e)), fin: x.fin ? 1 : 0 }, x.R.bz ? { bz: x.R.bz } : null, chartNwWin(x.R.nw) ? { nw: x.R.nw } : null)), up: W.filter(got).map(x => ({ who: x.e.who, title: x.e.title, rl: x.e.rl, bonus: x.up.bonus, bn: x.up.bn, hit: x.up.hit, k: x.up.k, ups: x.up.ups.map(u => u.t), cli: x.up.cli })) }, true);
}
// 묶음 창의 토스트: 곡마다 큰일 · 큰 변동 · 8주 성적, 그리고 이달에 순위 문턱을 넘어 생긴 일(히트곡 · 단계 · 단골 가수 · 성과급)
function wChartToasts(s, d) {
  const T = [];
  for (const x of d.L) {
    const e = x.e, h = `${e.who} 「${e.title}」 `;
    for (const y of chartNwToasts(e, x.nw, 1)) T.push([y[0], h + y[1].replace('처음 해 본 음악방송 1위', '첫 음악방송 1위'), y[2]]);
    if (x.bz) { const K = CHART_MK[x.bz.k] || CHART_MK.w; T.push([K[0], `${h}${K[1]} · 음원 차트 ${chartBzMove(x.bz)}`, 'g']); }
    if (x.fin) T.push(['🎵', `${h}${chartN(e)}주 성적 · ${e.best ? `최고 ${e.best}위` : '100위 밖'}${e.hit != null ? ` · 흥행 ${CHART_HIT_N[e.hit]}` : ''}`, e.hit >= 2 ? 'g' : e.hit === 0 ? 'b' : '']);
  }
  for (const u of d.up || []) {
    if (u.hit) T.push(['🎯', `${u.rl} 히트곡 +${u.hit} (「${u.title}」)`, 'g']);
    if (u.k) T.push(['📈', `홍보 성과 +${u.k} (「${u.title}」)`, 'g']);
    for (const x of u.ups || []) T.push(['🏅', x, 'g']);
    if (u.cli) T.push(['🤝', `${u.cli} — 단골 가수`, 'g']);
    if (u.bonus) T.push(['💰', `${u.bn || '성과급'} +${fmtWon(u.bonus)}`, 'g']);
  }
  return T;
}
// 묶음 창에서 기사로 세울 곡: 큰일 · 큰 변동이 있던 첫 곡 (없으면 null). 이달에 8주가 찬 곡의 큰일은 그 곡의 성적 줄에 한 줄로 적는다 (company.js coChartMain과 같다)
function wChartMain(d) { return (d.L || []).find(x => (x.bz || x.nw) && !x.fin) || null; }
E({
  // 한 달에 참여곡 창은 이것 하나: 위에 그래프(세 곡까지), 큰일이 있던 곡의 기사(주차별 기사와 같은 틀), 그 아래 곡마다 성적 한 줄 — 내가 한 일(작곡 · 작사 · 프로듀싱 · A&R · 홍보)이 꼬리표로 붙는다 (ui.js coChartWinHTML). 정산서는 없다
  // 기사 본문은 사실만 (순위 · 1위 횟수). 사람들 반응은 기사 댓글과 커뮤니티 글에만. 토스트는 창을 넘긴 뒤 차례로
  id: 'w_chart', cat: '음원 성적', tag: 'career', keepPop: true,
  title: (s, d) => d.L.length === 1 ? `${d.L[0].e.who} 「${d.L[0].e.title}」 ${d.L[0].fin ? '최종 성적' : '소식'}` : `참여곡 음원 차트 ${d.mo}월`,
  init(s, d) { if (!Array.isArray(d.L) || !d.L.length) { d.skip = true; return; } d.nseed = U.int(1, 2e9); },
  html: (s, d) => typeof coChartWinHTML === 'function' ? coChartWinHTML(s, d, EVENTS.w_chart.news(s, d), 'w_chart') : '',
  news(s, d) {
    const m = wChartMain(d);
    if (!m || typeof chartNewsHead !== 'function') return null;
    const N = chartNewsN(s, { e: m.e, bz: m.bz, nw: m.nw, nseed: d.nseed, pl: null });
    N.heads = chartNewsHead(N); N.body = pick => chartNewsBody(N, pick);
    N.th = d.L.length === 1 ? `「${m.e.title}」 소식` : '참여곡 음원 차트 소식'; N.ts = wChartToasts(s, d);
    return N;
  },
  text: (s, d) => d.L.map(x => `${x.e.who} 「${x.e.title}」 (내가 ${x.e.rl}): ${[x.fin ? `${chartN(x.e)}주 성적 — ${wChartRes(x.e)}` : ''].concat(chartNwToasts(x.e, x.nw, 1).map(y => y[1]), x.bz ? [chartBzText(x.e, x.bz)] : []).filter(Boolean).join(' · ') || `발매 ${x.e.wk.length}주 차 — ${x.e.best ? `최고 ${x.e.best}위` : '100위 밖'}`}`).join('\n'),
  plio: (s, d) => d.L.map(x => x.bz && x.bz.pl || x.nw && x.nw.pl).find(Boolean) || null,
  toasts: (s, d) => [['🎼', d.L.length === 1 ? `「${d.L[0].e.title}」 ${d.L[0].fin ? '최종 성적' : '소식'}` : '참여곡 음원 차트', 'h']].concat(wChartToasts(s, d)),
  // 8주가 찬 곡은 이 창을 넘길 때 목록에서 뺀다 (달을 넘기는 화면이 마지막 네 주를 그린 뒤에)
  ch: (s, d) => [{ t: '확인', f: s => { const ids = d.L.filter(x => x.fin).map(x => x.e.id); s.wchart = wChartList(s).filter(x => !ids.includes(x.id)); return ''; } }],
});
