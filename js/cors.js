// ───── v477 (16): 회사 연구 개발 (기획-v477~485-계획서.md) ─────
// 사용자 (2026-12-25): "연구 개념은 다른 회사들에도 도입하면 좋을 거 같음. 원본 특기+지능+성실성 정도에 영향을 받도록" · "한번에 하는 과제는 연구실 수만큼 … 연구하는 사람 수+질에 따라 속도는 당연히 연구마다 차등을"
// 사용자 (2026-12-28): "예산에 따라 담당자를 더 많이 쓸 수 있고 연구 속도는 담당자 수치 합에 영향을 크게 받도록" · "기술적인 연구 위주로"
//   방: R = { k: 'lab', tf 쓰는 회사, lv 설비 1~3 (연구할 수 있는 단계), rs { cur 지금 과제, t [담당 번호 — 플레이어는 s.me], bd 예산 단계 0~4, nx [다음 과제 — 둘까지] } }
//   회사: t.f[f].rs = { lv { 과제: 끝낸 단계 }, p { 과제 + 단계 (gd2): 쌓은 양 } } — 방을 허물거나 과제를 바꿔도 남는다
//   담당은 늘 coRsT로 읽는다 (떠난 사람 · 본부장 · 휴직한 사람을 읽을 때 거른다 — 나가는 길이 많아 나갈 때마다 빼지 않는다)
// CORS: seat 크기마다 자리 · n 예산 단계마다 쓸 수 있는 담당 · w 한 달 예산 (만 원 — 연구실마다) · nd 단계마다 드는 양 · sp 한 사람이 한 달에 쌓는 양 [바탕, 더, 곡선] · sk 특기의 몫 (나머지는 지능 · 성실성 반씩) · fit [안 맞는 직무, 맞는 직무, 플레이어 · 누구나] · tal 재능을 모를 때 · nx 예약 수 · st 플레이어가 받는 스트레스
const CORS = { seat: [0, 2, 4, 6], n: [0, 1, 2, 4, 6], w: [0, 150, 400, 1000, 1800], nd: [0, 45, 90, 180], sp: [1, 5, 1.6], sk: 0.5, fit: [0.8, 1.2, 1], tal: 45, nx: 2, st: 0.8 };
const CORS_BN = ['없음', '최소', '보통', '넉넉', '집중'], CORS_R0 = Object.freeze({ cur: null, t: Object.freeze([]), bd: 0, nx: Object.freeze([]) });
// 과제: n 이름 · e 무엇이 좋아지나 · fs 회사 · cm 같은 사옥이면 함께 쓴다 · j 맞는 직무 · k 플레이어가 쓰는 특기 (가장 잘하는 것) · m 단계마다 배수
const CORS_K = {
  gd: { n: '굿즈 개발', e: '굿즈 수입 ↑', fs: ['music', 'vidol', 'mcn', 'anime'], cm: 1, j: ['mkt'], k: ['biz'], m: [1, 1.04, 1.09, 1.16] },
};

// ── 어느 회사의 연구실인가 · 끝낸 연구 ──
function coRsKs(f) { return Object.keys(CORS_K).filter(k => CORS_K[k].fs.includes(f)); }
function coRsFs(t, b) { return coBldFs(t, b).filter(f => coRsKs(f).length); }
function coRsF(t, b, R) { const L = coRsFs(t, b); return L.includes(R.tf) ? R.tf : L[0] || null; }
function coLabs(t, f) { const b = coBld(t, f), B = coBldB(t, b); return B ? B.rooms.filter(R => R.k === 'lab' && coRsF(t, b, R) === f) : []; }
function coRsR(R) { return R.rs || CORS_R0; }
function coRsRW(R) { return R.rs = R.rs || { cur: null, t: [], bd: 2, nx: [] }; }
function coRsMx(k) { return CORS_K[k].m.length - 1; }
// 끝낸 단계 (공통 과제는 같은 사옥 회사들 가운데 가장 높은 것) · 그 단계의 배수
function coRs(s, f, k) { const t = coOn(s) ? coT(s) : null, K = CORS_K[k]; if (!t || !K || !t.f[f] || !K.fs.includes(f)) return 0; const v = g => ((t.f[g].rs || {}).lv || {})[k] || 0; return K.cm ? Math.max(...coBldFs(t, coBld(t, f)).filter(g => K.fs.includes(g)).map(v)) : v(f); }
function coRsM(s, f, k) { return CORS_K[k].m[coRs(s, f, k)]; }
function coRsN(k, lv) { return `${CORS_K[k].n} ${lv}단계`; }

// ── 담당 ──
function coRsCap(R) { return Math.min(CORS.seat[R.w] || 0, CORS.n[coRsR(R).bd] || 0); }
function coRsMeOn(s, t) { return !coAway(s) && coWayHas(t, 'rsch') && slotsOn(s, 'c_agency') > 0; }
function coRsOk(s, t, f, id) {
  if (id === s.me) return !coCeo(t, f) && coRsMeOn(s, t) ? me(s) : null;
  const x = s.people[id], C = coCeo(t, f); return x && x.alive !== false && x.co && x.co.role === 'staff' && x.co.job && !x.co.hdv && t.staff.includes(id) && coStaffF(t, x) === f && !(C && C.id === id) && !milOn(s, id, x) ? x : null;
}
// 담당 (앉은 차례대로). all이 아니면 예산과 자리가 허락하는 사람까지만 — 넘치면 뒤에 앉은 사람부터 쉰다
function coRsT(s, t, f, R, all) { const L = coRsR(R).t.map(id => coRsOk(s, t, f, id)).filter(Boolean); return all ? L : L.slice(0, coRsCap(R)); }
function coRsSk(s, x, k) { if (x.id === s.me) return Math.max(...CORS_K[k].k.map(z => lv(x, z))); const c = x.co, j = c.job; return j === 'trainer' ? teachLv(x, c.k) : j === 'tmgr' ? cuPV(x) : j === 'edit' ? lv(x, 'edit') : j === 'prod' ? lv(x, 'compose') : coHeadLv(x); }
// 한 사람이 한 달에 쌓는 양 (과제를 안 주면 직무와 상관없이)
function coRsQ(s, x, k) {
  const T = x.tal || {}, g = v => v == null ? CORS.tal : v, K = k && CORS_K[k], a = K ? coRsSk(s, x, k) : x.id === s.me ? lv(x, 'biz') : coRsSk(s, x, k), u = U.clamp((a * CORS.sk + (g(T.intel) + g(T.grit)) / 2 * (1 - CORS.sk)) / 100, 0, 1);
  return (CORS.sp[0] + CORS.sp[1] * Math.pow(u, CORS.sp[2])) * (!K || x.id === s.me || !K.j.length ? CORS.fit[2] : K.j.includes(x.co.job) ? CORS.fit[1] : CORS.fit[0]);
}
function coRsRate(s, t, f, R, k) { return Math.round(coRsT(s, t, f, R).reduce((a, x) => a + coRsQ(s, x, k), 0) * 100) / 100; } // 쌓은 양과 같은 자리까지 (남은 달이 어긋나지 않게 — 켄고 검수)
function coRsLeft(v, rate) { return rate > 0 ? Math.max(1, Math.ceil(v / rate - 1e-6)) : null; }
function coRsLeftN(n) { return n == null ? '-' : `${n}개월`; }

// ── 과제 고르기 ──
// 이 연구실에서 할 때의 단계: 끝낸 단계 + 앞에 있는 같은 과제 (지금 과제 · 앞선 예약) + 1
function coRsTo(s, f, R, k, i) { const Z = coRsR(R); return coRs(s, f, k) + 1 + (i > 0 ? [Z.cur].concat(Z.nx).slice(0, i).filter(x => x === k).length : 0); }
function coRsNeed(t, f, k, lv, first) { return CORS.nd[lv] - (first ? ((t.f[f].rs || {}).p || {})[k + lv] || 0 : 0); } // 단계마다 따로 쌓는다 (함께 쓰던 회사가 떠나 단계가 내려가도 3단계 몫이 1단계로 바뀌지 않게 — 켄고 검수)
// 그 과제를 이미 하고 있는 다른 연구실 (공통 과제는 같은 사옥의 다른 회사 연구실까지)
function coRsAt(t, f, R, k) { return (CORS_K[k].cm ? coRsFs(t, coBld(t, f)) : [f]).flatMap(g => coLabs(t, g)).find(Q => Q !== R && [coRsR(Q).cur].concat(coRsR(Q).nx).includes(k)) || null; }
function coRsList(s, t, f, R, q) {
  const Z = coRsR(R), n = q ? 1 + Z.nx.length : 0, rate = {};
  return coRsKs(f).map(k => {
    const to = coRsTo(s, f, R, k, n), Q = coRsAt(t, f, R, k); if (to > coRsMx(k)) return null;
    const why = Q ? `${coRoomName(t, coBld(t, f), Q)}에서 연구하는 중` : !q && Z.cur === k ? '지금 연구하는 중' : to > R.lv ? `${CO_RLV_N[to]} 설비가 있어야 한다` : q && Z.nx.length >= CORS.nx ? `${CORS.nx}개까지 예약한다` : '';
    const first = to === coRs(s, f, k) + 1, need = coRsNeed(t, f, k, to, first); rate[k] = coRsRate(s, t, f, R, k);
    return { k, to, nd: CORS.nd[to], p: CORS.nd[to] - need, left: coRsLeft(need, rate[k]), ok: !why, why };
  }).filter(Boolean);
}
function coRsPickable(s, t, f, R) { return coRsList(s, t, f, R).some(o => o.ok); }
// 예약한 것 가운데 이제 할 수 없는 것 (끝난 과제 · 설비가 모자란 단계)을 뺀다
function coRsCl(s, t, f, R) { const Z = R.rs; if (!Z) return; const L = Z.nx.slice(); Z.nx = []; for (const k of L) if (CORS_K[k] && CORS_K[k].fs.includes(f) && Z.nx.length < CORS.nx && coRsTo(s, f, R, k, 1 + Z.nx.length) <= Math.min(coRsMx(k), R.lv)) Z.nx.push(k); }
function coRsSet(s, t, f, R, k) { const o = coRsList(s, t, f, R).find(x => x.k === k); if (!o || !o.ok) return ''; const Z = coRsRW(R); Z.cur = k; const i = Z.nx.indexOf(k); if (i >= 0) Z.nx.splice(i, 1); coRsCl(s, t, f, R); return `${coRoomName(t, coBld(t, f), R)}에서 '${coRsN(k, o.to)}' 연구를 시작했다.`; }
function coRsAdd(s, t, f, R, k) { const o = coRsList(s, t, f, R, 1).find(x => x.k === k); if (!o || !o.ok) return ''; coRsRW(R).nx.push(k); return ''; }
function coRsBd(s, t, f, R, n) { coRsRW(R).bd = U.clamp(n, 0, Math.max(...CORS.n.map((v, i) => v <= CORS.seat[R.w] ? i : 0))); return ''; }
// 하던 과제 · 예약이 아직 맞나 (켄고 검수): 사옥을 합치거나 나눠 함께 쓰는 단계가 바뀌면 끝난 과제 · 설비가 모자란 단계 · 다른 연구실이 하는 과제는 내려놓고 다음 예약으로 (달마다 · 이사 · 자회사 정리 뒤)
function coRsSync(s, t) {
  for (const b of coBlds(t)) {
    const D = [], dup = (f, k) => D.some(([g, z]) => z === k && (g === f || CORS_K[k].cm));
    for (const f of coRsFs(t, b)) for (const R of coLabs(t, f)) {
      const Z = R.rs; if (!Z) continue; Z.nx = Z.nx.filter(k => !dup(f, k));
      if (Z.cur && (dup(f, Z.cur) || coRsTo(s, f, R, Z.cur, 0) > Math.min(coRsMx(Z.cur), R.lv))) Z.cur = null;
      coRsCl(s, t, f, R); if (!Z.cur && Z.nx.length) { Z.cur = Z.nx.shift(); coRsCl(s, t, f, R); }
      for (const k of new Set([Z.cur].concat(Z.nx))) if (k) D.push([f, k]);
    }
  }
}
// 그 회사가 사옥을 떠날 때 (이사 · 자회사 정리): 두고 가는 연구실에는 과제 · 담당을 남기지 않는다
function coRsLeave(s, t, f) { for (const R of coLabs(t, f)) { coRsDrop(s, t, R); delete R.tf; delete R.rs; } }
// 담당 앉히기: 다른 연구실에 있던 사람은 거기서 빠진다. 앉은 차례대로 셈한다 (예산을 줄이면 나중에 앉은 사람부터 쉰다 — 플레이어도 같다). 플레이어를 앉히면 선택 활동 '연구 참여'도 함께 켜지고, 빼면 꺼진다
function coRsPut(s, t, f, R, ids) {
  const Z = coRsRW(R), had = Z.t.includes(s.me), on = ids.includes(s.me); Z.t = [];
  for (const g of coFields(t)) for (const Q of coLabs(t, g)) if (Q.rs) Q.rs.t = Q.rs.t.filter(id => !ids.includes(id));
  Z.t = ids.slice();
  if (on !== coWayHas(t, 'rsch') && (on || had)) { t.ways = (t.ways || []).filter(x => x !== 'rsch'); if (on) t.ways.push('rsch'); }
}
function coRsMeR(s, t) { for (const f of coOwnFs(t)) for (const R of coLabs(t, f)) if (coRsR(R).t.includes(s.me)) return { f, R }; return null; }
function coRsMeFree(s, t) { return coOwnFs(t).flatMap(f => coLabs(t, f).filter(R => coRsR(R).cur && coRsT(s, t, f, R).length < coRsCap(R)).map(R => ({ f, R }))); }
function coRsMeBusy(s, t) { const o = coRsMeR(s, t); return !!o && coRsRun(s, t, o.f, o.R) && coRsT(s, t, o.f, o.R).some(x => x.id === s.me); } // 이번 달 플레이어가 정말 연구하나 (예산이 없거나 돈이 모자라 쉬는 달에는 스트레스도 없다)
// 선택 활동 (company.js CO_WAYS 'rsch')
function coRsWayVis(s, t) { return coOwnFs(t).some(f => coLabs(t, f).length > 0); }
function coRsWayCan(s, t) { return coWayHas(t, 'rsch') ? coRsMeBusy(s, t) : coRsMeFree(s, t).length > 0; }
function coRsWaySet(s, t, v) { const o = v ? coRsMeFree(s, t)[0] : null; for (const g of coFields(t)) for (const R of coLabs(t, g)) if (R.rs) R.rs.t = R.rs.t.filter(id => id !== s.me); if (o) coRsRW(o.R).t = coRsT(s, t, o.f, o.R).map(x => x.id).concat(s.me); }
// 방을 허물 때: 쌓은 양은 회사에 남고, 거기 앉아 있던 플레이어는 쉰다
function coRsDrop(s, t, R) { if (R.k === 'lab' && coRsR(R).t.includes(s.me)) t.ways = (t.ways || []).filter(x => x !== 'rsch'); }

// ── 달마다 (company.js coMonth0) ──
function coRsCost(R) { return CORS.w[coRsR(R).bd] * 1e4; }
function coRsRun(s, t, f, R) { const Z = coRsR(R); return !!Z.cur && coRsRate(s, t, f, R, Z.cur) > 0 && coM(t, f) >= coRsCost(R); } // 이번 달 연구가 도는가 (담당이 없거나 돈이 모자라면 쉰다 — 돈도 나가지 않는다)
function coRsMonth(s, t) {
  coRsSync(s, t);
  for (const f of coFields(t)) for (const R of coLabs(t, f)) {
    if (!coRsRun(s, t, f, R)) continue;
    const Z = R.rs, k = Z.cur, F = t.f[f], v = coRsRate(s, t, f, R, k), A = F.rs = F.rs || { lv: {}, p: {} }; coOut(t, coRsCost(R), '연구비', f);
    const to = coRs(s, f, k) + 1, q = k + to; A.p[q] = Math.round(((A.p[q] || 0) + v) * 100) / 100; if (A.p[q] >= CORS.nd[to]) coRsDone(s, t, f, R);
  }
}
function coRsDone(s, t, f, R) {
  const Z = R.rs, k = Z.cur, A = t.f[f].rs, to = coRs(s, f, k) + 1, nm = coRoomName(t, coBld(t, f), R); delete A.p[k + to]; A.lv[k] = to; Z.cur = null;
  coRsCl(s, t, f, R); const nk = Z.nx.shift(); if (nk) Z.cur = nk;
  addLog(s, `🔬 「${coFName(t, f)}」 ${nm}에서 '${coRsN(k, to)}' 연구를 마쳤다.${nk ? ` 이어서 '${coRsN(nk, coRsTo(s, f, R, nk, 0))}' 연구를 시작한다.` : ''}`, 'good', f);
}
// 빨간 점: 과제가 없는 연구실이 있고 고를 과제가 있을 때
function coRsDot(s, t, f) { return !coCeo(t, f) && coLabs(t, f).some(R => !coRsR(R).cur && coRsPickable(s, t, f, R)); }

// ── '연구' 탭 ──
function coRsJobN(s, x) { return x.id === s.me ? '플레이어' : coStaffN(x); }
function coRsBtn(o, ro, c) { return `<button type="button" class="${c || 'btn sm'}" data-act="${UI.acts.push(o) - 1}"${o.ok && !ro ? '' : ' disabled'}>${U.esc(o.n)}</button>`; }
function coRsBuildOpts(s, t, f) { const b = coBld(t, f); return [1, 2, 3].map(w => ({ btn: `${w}칸`, on: true, ok: !!coBldSpot(coBldB(t, b), w), run: s => { fireEvent(s, 'co_build_lv', { b, k: 'lab', w, f }); return ''; } })); }
function coTabRs(s, t, f) {
  const b = coBld(t, f), L = coLabs(t, f), ro = coAway(s) || !!coCeo(t, f), bc = !!coCeo(t, b), A = t.f[f].rs || { lv: {} }, D = coRsKs(f).map(k => [k, coRs(s, f, k)]).filter(x => x[1] > 0), cost = L.filter(R => coRsRun(s, t, f, R)).reduce((a, R) => a + coRsCost(R), 0);
  let h = `<div class="sp-k four">${[['연구실', `${L.length}곳`], ['연구 중', `${L.filter(R => coRsRun(s, t, f, R)).length}건`], ['끝낸 연구', `${D.length}개`], ['한 달 연구비', fmtWon(cost)]].map(([a, v]) => `<div><i>${a}</i><b>${v}</b></div>`).join('')}</div>`;
  for (const R of L) {
    const Z = coRsR(R), T = coRsT(s, t, f, R, true), n = coRsCap(R), k = Z.cur, to = k ? coRsTo(s, f, R, k, 0) : 0, nd = k ? CORS.nd[to] : 0, p = k ? nd - coRsNeed(t, f, k, to, 1) : 0, rate = k ? coRsRate(s, t, f, R, k) : 0, left = k ? coRsLeft(nd - p, rate) : null, poor = k && rate > 0 && coM(t, f) < coRsCost(R), pick = coRsPickable(s, t, f, R), q = coRsList(s, t, f, R, 1).some(o => o.ok), go = (ev, d) => s => { fireEvent(s, ev, Object.assign({ f, rid: R.id }, d)); return ''; };
    h += `<div class="rs-lab"><div class="rs-h"><b>${U.esc(coRoomName(t, b, R))}</b><span>${R.w}칸 · ${CO_RLV_N[R.lv]} 설비</span></div>`
      + `<div class="rs-now"><b>${k ? U.esc(coRsN(k, to)) : '과제 없음'}</b>${k ? `<span>${Math.floor(p)} / ${nd} · ${poor ? '자본금이 모자라 멈춤' : left == null ? '담당이 없어 멈춤' : `${left}개월 남음`}</span>` : ''}${coRsBtn({ n: k ? '과제 바꾸기' : '과제 고르기', t: '과제 고르기', ok: pick, run: go('co_rs_pick') }, ro, k ? 'btn sm' : 'btn sm primary')}</div>${k ? `<div class="bar"><i style="width:${U.clamp(Math.round(p / nd * 100), 0, 100)}%"></i></div>` : ''}`
      + `<div class="tt-bar rs-bd"><b>예산</b><span class="tt-sg">${CORS_BN.map((w, i) => coRsBtn({ n: w, t: '연구 예산', ok: CORS.n[i] <= CORS.seat[R.w], run: s => coRsBd(s, coT(s), f, R, i) }, ro, `ap-tab${Z.bd === i ? ' on' : ''}`)).join('')}</span><span>한 달 ${fmtWon(coRsCost(R))}</span></div>`
      + `<table class="hsa-t rs-t"><tr><th>담당 ${Math.min(T.length, n)} / ${n}명</th><th>직무</th><th>한 달에 쌓는 양</th><th class="hsa-bt">${coRsBtn({ n: '담당 고르기', t: '담당 고르기', ok: n > 0, run: go('co_rs_team') }, ro)}</th></tr>${T.map((x, i) => `<tr${i >= n ? ' class="rs-off"' : ''}><td><button type="button" class="tt-tn" data-pinfo="${x.id}">${U.esc(x.name)}</button></td><td>${U.esc(coRsJobN(s, x))}</td><td>${i >= n ? '쉬는 중' : coRsQ(s, x, k).toFixed(1)}</td><td></td></tr>`).join('') || '<tr><td colspan="4">아직 없음</td></tr>'}</table>`
      + `<div class="tt-bar rs-nx"><b>다음 과제</b>${Z.nx.map((z, i) => `<span class="rs-c">${U.esc(coRsN(z, coRsTo(s, f, R, z, i + 1)))}${coRsBtn({ n: '빼기', t: '예약 빼기', ok: true, run: s => { const Q = coRsRW(R); Q.nx.splice(i, 1); coRsCl(s, coT(s), f, R); return ''; } }, ro, 'rs-x')}</span>`).join('') || '<span>없음</span>'}${k ? coRsBtn({ n: '예약하기', t: '다음 과제 예약', ok: q, run: go('co_rs_pick', { q: 1 }) }, ro) : ''}</div></div>`;
  }
  if (!L.length) h += '<div class="empty">연구실이 없다.</div>';
  if (!bc && !ro) h += actRow({ emo: '🔬', t: '연구실 짓기', h: '', ok: true, opts: coRsBuildOpts(s, t, f) });
  if (D.length) h += `<div class="sec-h">끝낸 연구</div><table class="hsa-t"><tr><th>과제</th><th>단계</th><th>효과</th></tr>${D.map(([k, v]) => `<tr><td><b>${U.esc(CORS_K[k].n)}</b>${A.lv[k] === v ? '' : ' · 같은 사옥 회사의 연구'}</td><td>${v} / ${coRsMx(k)}</td><td>${U.esc(CORS_K[k].e)}</td></tr>`).join('')}</table>`;
  return h;
}
// 연구실 방에서 할 일 (company.js coRoomActs)
function coRsActs(s, t, b, R) {
  const f = coRsF(t, b, R); if (!f || coCeo(t, f)) return []; const Z = coRsR(R), k = Z.cur, pick = coRsPickable(s, t, f, R), n = coRsCap(R);
  return [{ now: !k && pick, emo: '🔬', t: k ? '과제 바꾸기' : '과제 고르기', h: '', sub: k ? coRsN(k, coRsTo(s, f, R, k, 0)) : '', ok: pick, why: pick ? '' : '지금 고를 과제가 없다', btn: '고르기', run: s => { fireEvent(s, 'co_rs_pick', { f, rid: R.id }); return ''; } },
    { emo: '👥', t: '담당 고르기', h: '', sub: `${coRsT(s, t, f, R).length} / ${n}명`, ok: n > 0, why: n > 0 ? '' : '예산이 없다', btn: '고르기', run: s => { fireEvent(s, 'co_rs_team', { f, rid: R.id }); return ''; } },
    { emo: '📋', t: '연구 탭 열기', h: '', sub: '', ok: true, btn: '열기', ui: () => { UI.coF = f; UI.coTab = 'res'; UI.coGrp = null; openPanel('company'); } }];
}
function coRsD(s, d) { const t = coT(s), R = t.f[d.f] && coRoomById(t, coBld(t, d.f), d.rid); return R && R.k === 'lab' && coRsF(t, coBld(t, d.f), R) === d.f && !coCeo(t, d.f) ? { t, R } : null; }
E({
  id: 'co_rs_pick', cat: '연구', tag: 'career',
  title: (s, d) => { const o = coRsD(s, d); return `${d.q ? '다음 과제' : '연구할 과제'}${o ? ` · ${coRoomName(o.t, coBld(o.t, d.f), o.R)}` : ''}`; },
  cond: s => coOn(s),
  init(s, d) { const o = coRsD(s, d); if (!o || !coRsList(s, o.t, d.f, o.R, d.q).length) d.skip = true; },
  text: () => '',
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['n', '과제'], ['to', '단계'], ['e', '효과'], ['nd', '드는 양'], ['left', '지금 담당으로'], ['why', '']], d.q ? '예약하기' : '연구하기'); },
  ch: (s, d) => { const o = coRsD(s, d); return (o ? coRsList(s, o.t, d.f, o.R, d.q) : []).map(z => ({ t: coRsN(z.k, z.to), ok: () => z.ok, row: { n: [CORS_K[z.k].n, CORS_K[z.k].n], to: [z.to, `${z.to}단계`], e: [CORS_K[z.k].e, CORS_K[z.k].e], nd: [z.nd, z.p > 0 ? `${Math.floor(z.p)} / ${z.nd}` : String(z.nd)], left: [z.left == null ? 999 : z.left, coRsLeftN(z.left)], why: [z.why, z.why] }, f: s => { const q = coRsD(s, d); return q ? (d.q ? coRsAdd : coRsSet)(s, q.t, d.f, q.R, z.k) : ''; } })).concat([{ t: '닫기', no: 1, f: () => '' }]); },
});
// 선택 활동 '연구 참여'를 켤 때 앉을 연구실이 여럿이면 고른다
E({
  id: 'co_rs_me', cat: '연구', tag: 'career', title: () => '연구 참여',
  cond: s => coOn(s),
  init(s, d) { if (!coRsMeFree(s, coT(s)).length) d.skip = true; },
  text: () => '',
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), [['n', '연구실'], ['k', '과제'], ['m', '담당']], '이 연구실에 앉기'); },
  ch: s => { const t = coT(s), many = coOwnFs(t).length > 1; return coRsMeFree(s, t).map(({ f, R }) => { const n = `${many ? `「${coFName(t, f)}」 ` : ''}${coRoomName(t, coBld(t, f), R)}`, k = coRsN(R.rs.cur, coRsTo(s, f, R, R.rs.cur, 0)), m = coRsT(s, t, f, R).length; return { t: n, row: { n: [n, n], k: [k, k], m: [m, `${m} / ${coRsCap(R)}명`] }, f: s => { coRsPut(s, t, f, R, coRsT(s, t, f, R).map(x => x.id).concat(s.me)); return ''; } }; }).concat([{ t: '닫기', no: 1, f: () => '' }]); },
});
// 담당이 될 수 있는 사람 (플레이어는 선택 활동 '연구 참여' 자리가 있을 때)
function coRsPool(s, t, f) { const L = coStaff(s, null, f).filter(x => coRsOk(s, t, f, x.id)); return coAway(s) || coCeo(t, f) ? L : [me(s)].concat(L); }
function coRsWhere(t, f, id) { const b = coBld(t, f), R = coLabs(t, f).find(R => coRsR(R).t.includes(id)); return R ? coRoomName(t, b, R) : ''; }
E({
  id: 'co_rs_team', cat: '연구', tag: 'career',
  title: (s, d) => { const o = coRsD(s, d); return `연구 담당${o ? ` · ${coRoomName(o.t, coBld(o.t, d.f), o.R)}` : ''}`; },
  cond: s => coOn(s),
  init(s, d) { const o = coRsD(s, d); if (!o || !coRsCap(o.R)) d.skip = true; },
  text: () => '',
  form: (s, d) => { const o = coRsD(s, d), on = coRsT(s, o.t, d.f, o.R).map(x => x.id); return coRsPool(s, o.t, d.f).map(x => ({ k: x.id, type: 'check', on: on.includes(x.id), label: x.name })); },
  tbl(s, d) {
    const o = coRsD(s, d), t = o.t, on = coRsT(s, t, d.f, o.R).map(x => x.id), k = coRsR(o.R).cur, wn = coPicks(s, t).filter(a => a.on).length, wy = coWayHas(t, 'rsch');
    return { cols: [['n', '이름'], ['j', '직무'], ['q', '한 달에 쌓는 양'], ['at', '맡은 연구실']], rows: coRsPool(s, t, d.f).map(x => { const q = coRsQ(s, x, k), at = coRsWhere(t, d.f, x.id), no = x.id === s.me && (!slotsOn(s, 'c_agency') || !wy && wn >= CO_WAY_MAX); return { k: x.id, on: on.includes(x.id), ok: no ? false : undefined, cells: { n: [x.name, x.name], j: [coRsJobN(s, x), coRsJobN(s, x)], q: [q, q.toFixed(1)], at: [at, no ? (slotsOn(s, 'c_agency') ? `선택 활동 ${CO_WAY_MAX}가지를 이미 하는 중` : '회사 경영을 쉬는 중') : at || '-'] } }; }), sort: ['q', -1], cnt: { n: '고른 담당', u: '명', min: 0, max: coRsCap(o.R) }, hw: { tag: CO_FIELDS[d.f].n, t: `${coRoomName(t, coBld(t, d.f), o.R)}${k ? ` · ${coRsN(k, coRsTo(s, d.f, o.R, k, 0))}` : ''}`, cos: 'mature' } };
  },
  submitT: () => '이 사람들로 정하기', cancelT: () => '닫기', cancel: () => '',
  submit(s, d, v) {
    const o = coRsD(s, d); if (!o) return {}; const t = o.t, n = coRsCap(o.R), old = coRsR(o.R).t, ids = coRsPool(s, t, d.f).map(x => x.id).filter(id => v[id] && v[id] !== 'false');
    if (ids.length > n) return { err: `지금 예산과 자리로는 ${n}명까지예요` };
    if (ids.includes(s.me) && !coWayHas(t, 'rsch') && (!slotsOn(s, 'c_agency') || coPicks(s, t).filter(a => a.on).length >= CO_WAY_MAX)) return { err: `선택 활동은 ${CO_WAY_MAX}가지까지예요` };
    coRsPut(s, t, d.f, o.R, ids.sort((a, b) => (old.includes(a) ? old.indexOf(a) : 99) - (old.includes(b) ? old.indexOf(b) : 99))); return {};
  },
});
// 백과사전 (ui.js — 회사 대표 글)
const CORS_SD = [
  ['연구실', '사옥에 짓는 방. 빈 칸이 있으면 여러 개 지을 수 있다. 한 칸 2명 · 두 칸 4명 · 세 칸 6명까지 담당을 앉힌다. 설비가 기본이면 1단계, 좋은이면 2단계, 최고급이면 3단계까지 연구한다'],
  ['과제', '연구실마다 하나씩 연구한다. 같은 과제를 두 연구실에서 함께 하지는 못한다. 끝낸 단계의 효과는 계속 남고, 단계가 오를수록 효과가 더 크게 는다. 과제를 바꾸거나 연구실을 허물어도 쌓은 양은 회사에 남는다. 다음 과제는 둘까지 예약해 둘 수 있다'],
  ['연구 예산', () => `연구실마다 달마다 쓰는 돈이다. 장비와 프로그램 · 재료와 시험 제작 · 바깥에 맡기는 일에 쓴다. 예산이 클수록 함께 연구할 수 있는 담당이 는다 (${CORS_BN.map((n, i) => i ? `${n} ${CORS.n[i]}명 · ${fmtWon(CORS.w[i] * 1e4)}` : '').filter(Boolean).join(' / ')}). 과제가 없거나 담당이 없거나 자본금이 모자라면 그달은 쉬고 돈도 나가지 않는다`],
  ['연구 속도', '담당이 한 달에 쌓는 양을 모두 더한 만큼 나아간다. 한 사람이 쌓는 양은 원래 하는 일의 특기가 절반, 지능과 성실성이 나머지 절반이고, 높을수록 가파르게 는다. 과제에 맞는 직무면 더 빠르고 아니면 느리다'],
  ['연구 담당', '그 회사의 스태프가 맡는다. 본부장 · CEO · 군 복무로 쉬는 사람은 맡을 수 없다. 한 사람은 한 연구실에만 앉는다. 예산을 줄여 담당이 넘치면 나중에 앉은 사람부터 쉰다. 대표는 선택 활동 \'연구 참여\'로 직접 앉는다'],
  ['공통 과제', '같은 사옥을 쓰는 회사들은 굿즈 개발을 함께 쓴다. 사옥을 나가면 자기 회사가 끝낸 것만 남는다'],
  ['굿즈 개발', '응원봉 같은 상품의 설계와 제작 기술. 굿즈로 버는 돈이 는다. 맞는 직무는 마케터다'],
];
function coRsSD() { return CORS_SD.map(([n, x]) => [n, typeof x === 'function' ? x() : x]); }
