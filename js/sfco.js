'use strict';
// ───── v408 (14-9): 내 서치펌 (기획-v408.md) — 내 회사의 한 분야 'sf' ─────
// 승인된 계획 (2026-12-23): 업계 회사들의 실제 의뢰가 들어온다 (평판 · 헤드헌터 실력이 좋을수록 큰 회사 · 높은 자리) · 의뢰는 팀에 저절로 · 큰 건은 대표가 직접 · 수수료 · 착수금이 수입, 보증에 걸리면 돌려준다 · 반기마다 주로 맡을 일
//   의뢰 · 후보 · 성사 · 보증은 업계 서치펌과 같은 함수 (searchfirm.js — 의뢰의 서치펌 열쇠 q.f = SFK). 직접 맡기는 헤드헌터의 창 그대로 (headhunter.js hfAct)
//   내 다른 회사의 의뢰 · 내 회사 직원 접촉은 내 서치펌이 맡지 않는다
//   기록 t.f.sf { sfd 방침 · dn { 해: 성사 수 } · dl2 수수료 장부 [해, 달, 자리, 회사, 이름, 수수료] · hs 반년 셈 { q 들어옴, d 성사, c 보증, f 수수료 } · me 직접 맡기 { done 성사, pl 옮겨 준 사람, evc 다음 연락 } }
// SFY: keep 장부 줄 · tv 팀 실력 배수 [바닥, 끝] · hi 높은 자리 배수 [바닥, 끝] · kn 의뢰하는 회사에 아는 사람 · pp 헤드헌터 한 사람이 더 데려오는 거래처 (v498) · sales 영업 뛰기 · solo 혼자 일하는 대표의 몫 (팀장 혼자와 같게)
//   cl 겨루기 [다른 서치펌이 그 사람을 알아볼 확률 바탕, + × 힘, 회사 크기 하나, 더 높은 자리] · xp 창업 때 평판 [성사 한 건, 끝, 팀장, 본부장]. 모두 첫 어림 — 14-11에서 맞춤
const SFY = { keep: 12, tv: [0.7, 1.3], hi: [0.7, 1.3], kn: 1.5, sales: 1.3, solo: 0.8, pp: 0.85, cl: [0.25, 0.5, 0.08, 1.1], xp: [0.6, 12, 4, 4], fix: 4 };

// ── 플레이어가 직접 맡기 ──
function sfMyMe(s) { if (!sfDirOk(s)) return null; const F = sfMyF(s); return F.me = F.me || { my: 1, lead: 1, done: 0, pl: [] }; }
// 팀에서 맡을 사람 (플레이어는 빼고)
function sfMyH(s, b) { const h = sfH(s, SFK, b); return h && h !== s.me ? h : null; }
function sfMyLead(s, id) { const t = coT(s), x = id && s.people[id]; return !!x && !!x.co && (!!x.co.hdv || coTms(s, t, 'sf', 'hf').some(y => y.H === x)); }
function sfMyTakeWhy(s, q) { const h = hfQ(s); return !sfDirOk(s) ? '지금은 직접 맡을 수 없다' : h && h !== q ? '한 번에 한 건만 직접 맡는다' : !sfStill(s, q) ? '그 자리가 찼다' : ''; }
function sfMyTake(s, q) { const w = sfMyTakeWhy(s, q); if (w) return w; q.h = s.me; delete q.wd; q.n = 0; return `${hfCoT(q.k)} ${sfSeatN(q)} 의뢰를 직접 맡았다. 마감까지 ${hfMon(s, q)}개월.`; }
// 새해의 대표 의뢰 (searchfirm.js sfCeo): 맡고 있는 것이 없으면 플레이어에게
function sfMyCeoTake(s, q) { const h = hfQ(s); if (!sfDirOk(s) || h && h !== q) return false; q.h = s.me; q.n = 0; addLog(s, `${hfCoT(q.k)} 대표 의뢰를 직접 맡았다.`, 'career'); return true; }
// 달 끝 (headhunter.js hfStep)
function sfMyStep(s) {
  const t = sfMyMe(s), m = ldCal(s); if (!t || s.queue.some(e => /^hf_/.test(e.id)) || s.pending && /^hf_/.test(s.pending.id)) return;
  const q = hfQ(s); if (q) { if (m > q.at || q.g === 'ceo') hfTurn(s, t, q, m); return; }
  if (s.t >= (t.evc || 0) && U.chance(HF.call) && hfCallGo(s, t)) return;
  if (U.chance(HF.meetp)) hfMeetUp(s, t);
}

// ── 의뢰가 들어온다 ──
// 더 받을 수 있나: 헤드헌터 한 사람 네 건 · 헤드헌터가 없으면 (1인 서치펌) 대표나 CEO가 한 건. 플레이어가 직접 맡은 것은 팀의 몫이 아니다
function sfCapX(s, id) { const x = s.people[id]; return x && x.co && x.co.job === 'hf' && x.co.role === 'staff' ? Math.max(1, Math.round(SF.cap * coRsE(s, 'sf', [x]))) : SF.cap; } // v478: 내 헤드헌터 한 사람이 맡는 의뢰 (연구 담당은 세 건)
function sfMyCap(s) { const L = sfFt(s, SFK), n = L.length; return n ? L.reduce((a, id) => a + sfCapX(s, id), 0) : coCeo(coT(s), 'sf') || sfDirOk(s) ? 1 : 0; }
function sfMyRoom(s) { const n = sfFt(s, SFK).length; return sfQs(s, SFK).filter(q => !n || q.h !== s.me).length < sfMyCap(s); }
// 팀 실력 (0~1): 헤드헌터 팀들의 평균 (팀장 80% + 팀원 10%씩 — 업계 sfTeamCv와 같은 식). 1인 서치펌은 플레이어
function sfMyCv(s) { const t = coT(s), n = sfFt(s, SFK).length, C = coCeo(t, 'sf'); return n ? coTmC(s, t, 'sf', 'hf', 'scout') : C || sfDirOk(s) ? coHHc(SFY.solo * wcoLv(s, C ? C.id : s.me, 'scout')) : 0; }
function sfMyKnCo(s, k) { const c = s.w.C[k]; return !!c && [c.ceo].concat(WCO_HD.map(g => c[g]), ldSeats(k, wcoSlot(k)).map(g => ldTop(s, k, g))).some(id => id && id !== s.me && hfKn(s, id)); }
// 고를 무게: 업계 서치펌과 같은 식 (평판 · 크기 · 특색 · 방침) × 헤드헌터 수 (v498: 예전에는 사람을 더 뽑아도 의뢰가 늘지 않아 둘째부터 월급만 나갔다) × 팀 실력 × 높은 자리일수록 평판 × 아는 사람 × 영업
function sfMyW(s, sl, b, top, k) {
  const F = sfMyF(s), t = coT(s), T = F.tier, r = F.rep / 100, L = WCO_J.hf.L[T], v0 = coHHc(Math.min(100, (0.8 + 0.1 * (SF.min[T] - 1)) * L)), C = (x, a) => U.clamp(x, a[0], a[1]);
  return (0.5 + 1.2 * r * r) * (1 + SFY.pp * Math.max(0, sfFt(s, SFK).length - SF.min[T])) * SF.size[T][sl.t] * sfConM(sfFs(s, SFK).o.con, b, top, sl) * (F.sfd ? hfDirM(F.sfd, b, top, sl.kd) : 1) * C(0.4 + 0.6 * sfMyCv(s) / Math.max(0.01, v0), SFY.tv) * (top ? C(1 + (F.rep - WCO.r0[T]) / 40, SFY.hi) : 1) * (sfMyKnCo(s, k) ? SFY.kn : 1) * (coSalesOn(s, t, 'sf') ? SFY.sales : 1) * (b === 'ceo' || b === 'hd' ? coRsM(s, 'sf', 'ex') : 1); // v481: 임원 인재 풀
}
function sfMyHs(s) { const F = sfMyF(s); return F.hs = F.hs || { q: 0, d: 0, c: 0, f: 0 }; }
function sfMyNew(s, q) { // 들어왔다 (searchfirm.js sfPut)
  if (q.fr) return; sfMyHs(s).q++;
  if (q.g !== 'ceo' && (q.top || q.h === s.me)) addLog(s, `${hfCoT(q.k)}에서 「${sfFirmN(SFK)}」에 ${sfSeatN(q)} 의뢰를 맡겼다.`, 'career');
}
// 성사 (searchfirm.js sfDealIn)
function sfMyDid(s, q, id, fee) {
  const X = q.h && s.people[q.h], y = calY(s); if (X && X.co && X.co.role === 'staff') X.co.sd = X.co.sd && X.co.sd[0] === y ? [y, X.co.sd[1] + 1] : [y, 1]; // 그 헤드헌터가 올해 성사한 수
  const F = sfMyF(s), h = sfMyHs(s), nm = id === s.me ? me(s).name : (s.w.P[id] || {}).n || ''; h.d++; h.f += fee; const one = !F.d1; F.d1 = 1;
  if (one) milestone(s, `${age(s)}세에 ${josa(`「${sfFirmN(SFK)}」`, '이가')} 처음 사람을 옮겼다.`);
  if (q.h !== s.me && (q.top || one)) addLog(s, `「${sfFirmN(SFK)}」 ${josa(hfNm(s, q.h) || '팀', '이가')} ${josa(nm, '을를')} ${josa(hfQn(q), '으로')} 옮겼다.${fee ? ` 수수료 ${fmtWon(fee)}.` : ''}`, 'career');
}

// ── 겨루기: 같은 달 같은 일의 자리를 찾는 다른 서치펌이 그 사람을 알아보면, 조건이 좋은 쪽으로 간다 (내 서치펌이 낀 때만) ──
//   조건 = 월급 × 회사 크기 × 더 높은 자리 → 상대에게 갔으면 true
function sfClV(s, z, q, want) { const c = SFY.cl; return want * (1 + c[2] * wcoSlot(q.k).t) * (q.top && (!z.e || z.e.mem) ? c[3] : 1); }
function sfClash(s, q, z) {
  if (q.g === 'ceo' || q.k === 'me' || !z) return false;
  const B = sfB(s), m = ldCal(s), y = calY(s), b = sfG(q.g), tk = q.tk || '', r = s.w.P[z.id];
  for (const e of B.q.slice()) {
    if (e === q || (e.f === SFK) === (q.f === SFK) || e.k === 'me' || e.k === q.k || e.g === 'ceo' || sfG(e.g) !== b || (e.tk || '') !== tk || !e.top !== !q.top || m <= e.at || !e.h || e.h === s.me || z.e && z.e.k === e.k) continue;
    const c = s.w.C[e.k]; if (!c || c.hm === s.t || !sfIs(s, e.f) || !sfHOk(s, e) || !sfStill(s, e) || !wcoStRoom(s, e.k) || !wcoNrOk(c, r, y)) continue;
    const sl = wcoSlot(e.k), need = ldNeed(s, e.k, e.g, !!e.top, null) - (b === 'tr' && !e.top ? TP.trx - TP.trt : 0) + (e.lv || 0); if (z.sk < need || z.e && !e.top && sl.t < wcoSlot(z.e.k).t) continue;
    if (!(z.e ? ldCands(s, e.k, e.g, !!e.top, e.tk, null).concat(ldCandsM(s, e.k, e.g, !!e.top, e.tk, null)).some(o => o[0].id === z.id) : sfFree(s, e, null, need).some(o => o[0].id === z.id))) continue; // 그 의뢰의 후보로 오를 수 있는 사람만 (켄고 검수)
    if (!U.chance(SFY.cl[0] + SFY.cl[1] * sfS(s, e, null))) continue;
    const base = Math.round(z.base * sfPay(b, e.tk || (b === 'tr' ? r.tk || 'mgr' : null), sfF(e, null), z.sk, sl.t) / Math.max(1, sfPay(b, q.tk || (b === 'tr' ? r.tk || 'mgr' : null), sfF(q, null), z.sk, wcoSlot(q.k).t)) / 1e4) * 1e4, want = Math.round(Math.max(base, z.cur ? z.want * Math.min(1, base / z.base) : base, z.cur * SF.want[0]) / 1e4) * 1e4;
    if (want > base * SF.max || sfClV(s, z, e, want) <= sfClV(s, z, q, z.want)) continue;
    const nm = r.n, my = e.f === SFK; if (!sfTake(s, e, Object.assign({}, z, { want, base }))) continue; sfDrop(s, e);
    addLog(s, my ? `${josa(nm, '이가')} 「${sfFirmN(q.f)}」의 제안 대신 ${josa(`「${sfFirmN(SFK)}」`, '을를')} 거쳐 ${josa(hfQn(e), '으로')} 갔다.` : `${josa(`「${sfFirmN(SFK)}」`, '이가')} 찾은 ${hfQn(q)} 후보 ${josa(nm, '이가')} 조건이 더 좋은 「${sfFirmN(e.f)}」의 제안을 받고 ${josa(hfQn(e), '으로')} 갔다.`, 'career'); return true;
  }
  return false;
}

// ── 보증 (searchfirm.js sfClaim) ── true면 대표가 창에서 고른다. 자리가 이미 찼거나 CEO · 군 복무 중이면 업계 규칙대로 저절로
//   다시 찾을 의뢰를 먼저 잡아 두고 (그사이 그 회사가 다른 서치펌에 맡기지 않게) 창에서 고른다. 그 회사가 같은 자리를 이미 내 서치펌에 맡겼으면 그 의뢰로 (d.had)
function sfMyFixOk(s, g) { const q = s.w.C[g.k] && sfQOf(s, g.k, g.g, g.tk, g.top); return g.g !== 'ceo' && !!s.w.C[g.k] && sfCan(s, g.k) && sfStill(s, g) && (!q || q.f === SFK && !q.fr); }
function sfMyClaim(s, g) { if (coCeo(coT(s), 'sf') || s.army || !sfMyFixOk(s, g)) return false; const q0 = sfQOf(s, g.k, g.g, g.tk, g.top), q = q0 || sfMyFix(s, g); if (q0) q0.at = ldCal(s); /* 고를 때까지 그달은 찾지 않는다 (켄고 검수: 창이 뜨기 전에 성사됐다) */ queueEv(s, 'co_sfback', 0, Object.assign({ g, n: hfNm(s, g.id), i: q.i }, q0 ? { had: 1 } : {}), true); return true; }
function sfMyQi(s, i) { return i != null && sfB(s).q.find(q => q.i === i) || null; }
function sfMyFixQ(s, d) { const q = sfMyQi(s, d.i); return q && q.f === SFK && sfStill(s, q) ? q : null; }
// 다시 찾을 사람이 있나: 헤드헌터, 없으면 맡은 의뢰가 없는 대표 (켄고 검수)
function sfMyFixH(s, q) { return !q || sfHOk(s, q) || sfH(s, SFK, sfG(q.g)) ? '' : sfDirOk(s) ? '맡고 있는 의뢰가 있다' : sfFt(s, SFK).length ? '헤드헌터마다 맡은 의뢰가 꽉 찼다' : '지금은 직접 맡을 수 없다'; } // 막힌 까닭 ('' = 된다)
// 다시 찾아 준다: 수수료를 받지 않는다. 그 회사가 새로 맡기며 낸 착수금도 돌려준다 (켄고 검수)
function sfMyFixGo(s, q) {
  if (!sfHOk(s, q)) q.h = sfH(s, SFK, sfG(q.g)); q.fr = 1; q.due = Math.max(q.due, ldCal(s) + SF.due[q.top ? 1 : 0]);
  if (q.dp) { const K = s.w.C[q.k]; sfOut(s, SFK, q.dp, '보증 환불'); K.m += q.dp; K.be = (K.be || 0) - q.dp; delete q.dp; }
}
function sfMyFix(s, g) { return sfPut(s, Object.assign({ k: g.k, g: g.g, f: SFK, fr: 1 }, g.top ? { top: 1 } : {}, g.tk ? { tk: g.tk } : {})); }
function sfMyGrt(s, g, w) { // headhunter.js hfGrt: ok 보증을 넘김 · no 기간 안에 떠남 · up · dn 첫 12월 평가
  if (w === 'no') sfMyHs(s).c++; if (w !== 'no' && g.h !== s.me) return; const n = `${josa(hfCoN(g.k), '으로')} 옮겨 준 ${josa(hfNm(s, g.id), '이가')}`;
  addLog(s, `${n} ${w === 'ok' ? '보증 기간을 넘겼다.' : w === 'no' ? '보증 기간 안에 회사를 떠났다.' : w === 'up' ? '첫 평가에서 좋은 점수를 받았다.' : '첫 평가에서 낮은 점수를 받았다.'}`, 'career');
}
E({
  id: 'co_sfback', cat: '서치펌', title: '보증 기간의 퇴사', tag: 'career', bg: 'meeting',
  cond: s => !!sfMyF(s),
  init(s, d) { if (!sfMyFixQ(s, d)) { d.skip = true; const q = sfMyQi(s, d.i); if (q && !d.had) sfDrop(s, q); const v = s.w.C[d.g.k] ? sfBackPay(s, d.g) : 0; if (v) addLog(s, `${hfCoN(d.g.k)}에 수수료 ${fmtWon(v)}을 돌려줬다.`, 'career'); } },
  text: (s, d) => `${josa(hfCoN(d.g.k), '으로')} 옮겨 준 ${sfSeatN(d.g)} ${josa(d.n, '이가')} 보증 기간 안에 회사를 떠났다.\n받은 수수료 ${fmtWon(d.g.fee)}`,
  ch: (s, d) => [{ t: '사람을 다시 찾아 준다', ok: s => !sfMyFixH(s, sfMyQi(s, d.i)), h: sfMyFixH(s, sfMyQi(s, d.i)), f: s => { const q = sfMyQi(s, d.i); if (!q) return ''; sfMyFixGo(s, q); return `${hfQn(q)} 후보를 다시 찾기로 했다. 마감까지 ${hfMon(s, q)}개월.`; } },
    { t: `수수료 ${josa(fmtWon(Math.round(d.g.fee * SF.back)), '을를')} 돌려준다`, f: s => { const q = sfMyQi(s, d.i); if (q && !d.had) sfDrop(s, q); const v = sfBackPay(s, d.g); return `${hfCoN(d.g.k)}에 수수료 ${fmtWon(v)}을 돌려줬다.`; } }],
});

// ── 달마다 (company.js coMonth) ──
// 평판에 드는 팀 실력 (다른 분야의 마케팅 팀 자리)
function coSfMc(s) { return sfMyCv(s); }
function coSfAuto(s, t) { return !!coCeo(t, 'sf') || !!s.army || (dvF(t, 'sf') ? t.f.sf.dvs.some(d => d.au && dvHd(s, t, 'sf', d.id)) : false); }
function coSfMonth(s, t) {
  const F = t.f.sf; for (const x of coStaff(s, 'hf', 'sf')) if (x.alive !== false && !s.w.P[x.id]) wReg(s, x); // 후보 · 담당은 세계 기록으로 본다
  for (const x of coStaff(s, 'hf', 'sf')) if (s.w.P[x.id]) sfPersUp(s, s.w.P[x.id]);
  if (calM(s) % 6 || s.t - (F.since == null ? s.t : F.since) < 2) return;
  if (!coSfAuto(s, t)) { queueEv(s, 'co_sfhalf', 0, {}, true); return; }
  const d = sfMyDirP(s), h = sfMyHs(s); F.hs = null; if (d !== (F.sfd || '')) { if (d) F.sfd = d; else delete F.sfd; }
  if (h.q || h.d) addLog(s, `「${coFName(t, 'sf')}」 지난 반년: 들어온 의뢰 ${h.q}건 · 성사 ${h.d}건 · 받은 수수료 ${fmtWon(h.f)}.${d ? ` 다음 반년은 '${HF_DIR[d][0]}' 일을 주로 맡는다.` : ''}`, 'career');
}
// CEO · 본부장이 정하는 방침: 지금 업계 의뢰가 많은 쪽 (절반이 안 되면 가리지 않는다)
function sfMyDirP(s) {
  const L = sfB(s).q.filter(q => q.k !== 'me'); if (L.length < 4) return ''; const n = d => L.filter(q => hfDirM(d, sfG(q.g), q.top, wcoSlot(q.k).kd) > 1).length;
  const b = Object.keys(HF_DIR).sort((a, z) => n(z) - n(a))[0]; return n(b) >= L.length / 2 ? b : '';
}
E({
  id: 'co_sfhalf', cat: '회사', tag: 'career', bg: 'meeting', title: s => coOn(s) && coT(s).f.sf ? `「${coFName(coT(s), 'sf')}」 운영 회의` : '운영 회의',
  cond: s => !!sfMyF(s),
  init(s, d) { const F = sfMyF(s); if (!F || coSfAuto(s, coT(s))) { d.skip = true; return; } if (!d.hs) { d.hs = Object.assign({}, sfMyHs(s)); F.hs = null; } d.cur = F.sfd || ''; },
  text: (s, d) => `지난 반년: 들어온 의뢰 ${d.hs.q}건 · 성사 ${d.hs.d}건 · 보증 기간에 떠난 사람 ${d.hs.c}명\n받은 수수료 ${fmtWon(d.hs.f)}\n\n다음 반년에 주로 맡을 일`,
  ch: (s, d) => [''].concat(Object.keys(HF_DIR)).map(x => ({ t: x ? HF_DIR[x][0] : '가리지 않는다', h: [x ? HF_DIR[x][1] : '', d.cur === x ? '지금 방침' : ''].filter(Boolean).join(' · '), f: s => { const F = sfMyF(s); if (!F) return ''; if (x) F.sfd = x; else delete F.sfd; const n = josa(`「${sfFirmN(SFK)}」`, '은는'); return x ? `${n} 다음 반년에 '${HF_DIR[x][0]}' 일을 주로 맡는다.` : `${n} 다음 반년에 일을 가리지 않고 맡는다.`; } })),
});
// 문을 닫는다 (company.js coClose · coCloseSub): 하던 의뢰는 의뢰한 회사가 직접, 보증도 끝
function sfMyShut(s) { const B = s.w && s.w.shf; if (B) { B.q = B.q.filter(q => q.f !== SFK); B.g = B.g.filter(g => g.f !== SFK); } s.queue = s.queue.filter(e => !['co_sfhalf', 'co_sfback'].includes(e.id) && !(/^hf_/.test(e.id) && !hfMe(s))); }

// 전문 CEO (company.js ceoManage): 그 크기의 최소 인원까지, 그 뒤로는 의뢰가 꽉 찼을 때 한 명 더
function sfCeoManage(s, t, ok) {
  const n = coStaff(s, 'hf', 'sf').length; if (!ok || n >= SF.min[t.f.sf.tier] && sfQs(s, SFK).length < sfMyCap(s)) return;
  if (coStaffSeat(s, t, 'sf', 'hf') > 0 && !coHireOK(s, 'hf', 'sf') && coStaffHas(s, 'hf')) ceoOpen(s, 'co_hire', { job: 'hf', f: 'sf' });
}
// 12월 업무 평가의 실적 (review.js rvCoPf): 올해 성사 수 (팀장 · 본부장은 회사의 한 사람 몫)
function sfMySd(s, x) { const e = x.co && x.co.sd; return e && e[0] === calY(s) ? e[1] : 0; }
function sfMyPf(s, t, x) {
  const top = !!x.co.hdv || sfMyLead(s, x.id), n = top ? (t.f.sf.dn || {})[calY(s)] || 0 : sfMySd(s, x); if (!n && s.t - x.co.since < 6) return [null, ''];
  return [U.clamp(0.25 + 0.125 * n / (top ? Math.max(1, coStaff(s, null, 'sf').length) : 1), 0, 1), `${top ? '회사 ' : ''}성사 ${n}건`];
}

// ── 고용 CEO: 업계 서치펌을 맡을 때 (company.js hireMake) · 돌려줄 때 (hireReturn) ── 하던 의뢰 · 보증 · 방침 · 성사 기록은 그대로 이어진다
function sfMyMv(s, a, b) { const B = s.w && s.w.shf; if (B) for (const e of B.q.concat(B.g)) if (e.f === a) { e.f = b; if (b !== SFK && e.h === s.me) e.h = null; } }
function sfMyIn(s, t, k) { const c = k && s.w.C[k], F = t.f.sf; if (!c) return; for (const x of ['sfd', 'dn', 'dl2']) if (c[x] != null) { F[x] = c[x]; delete c[x]; } F.d1 = 1; sfMyMv(s, k, SFK); }
function sfMyOut(s, t) {
  const k = wcoKeyOf(t.name), c = k && wcoOn(s) && s.w.C[k], F = t.f.sf; if (!c) { sfMyShut(s); return; }
  for (const x of ['sfd', 'dn']) if (F[x] != null) c[x] = F[x]; else delete c[x]; if (F.dl2 && F.dl2.length) c.dl2 = F.dl2.slice(0, SF.keep).map(e => e.slice(0, 5)); else delete c.dl2;
  sfMyMv(s, SFK, k); for (const e of s.queue) if (e.id === 'co_sfback' && (e.d.had || !sfMyQi(s, e.d.i))) { e.d.g.f = k; sfBackPay(s, e.d.g); } // 고르지 않은 보증: 잡아 둔 다시 찾기는 그 회사가 잇고, 없으면 절반을 돌려준다
  s.queue = s.queue.filter(e => !['co_sfhalf', 'co_sfback'].includes(e.id) && !(/^hf_/.test(e.id) && !hfMe(s)));
}

// ── 창업 ── 헤드헌터로 일한 만큼 처음 평판이 높고, 옮겨 준 사람들이 연락해 온다
function sfFoundRep(s) { const o = s.tracks.headhunter || {}, X = SFY.xp; return Math.round(Math.min(X[1], (o.done || 0) * X[0]) + (o.everLead ? X[2] : 0) + (o.hd || o.everHd ? X[3] : 0)); }
function sfFounded(s, t) { const F = t.f.sf, o = s.tracks.headhunter || {}, a = sfFoundRep(s); if (a) F.rep = Math.min(100, F.rep + a); F.me = { my: 1, lead: 1, done: 0, pl: (o.pl || []).slice() }; }

// ───── 화면: 회사 창 '🔎 의뢰' 탭 ─────
function sfMyQRow(s, q) {
  const m = ldCal(s), mine = q.h === s.me, full = mine && sfFt(s, SFK).length > 0 && !sfFt(s, SFK).some(id => sfQs(s, SFK).filter(e => e.h === id).length < sfCapX(s, id)), fee = q.fr ? 0 : Math.round(sfEst(s, q, null) / 1e5) * 1e5, n = sfFt(s, SFK).length, w = mine ? full ? '헤드헌터마다 맡은 의뢰가 꽉 찼다' : '' : sfMyTakeWhy(s, q);
  return actRow({ emo: '🔎', t: `${hfCoT(q.k)} ${sfSeatN(q)}`, ntag: mine ? '직접 맡음' : '', h: [q.h ? `담당 ${mine ? me(s).name : hfNm(s, q.h)}` : '담당 없음', m <= q.at ? '새로 들어옴' : q.h ? '찾는 중' : '', hfMon(s, q) ? `마감까지 ${hfMon(s, q)}개월` : '이달이 마감', q.fr ? '다시 찾아 주기' : `예상 수수료 ${fmtWon(fee)}`].filter(Boolean).join(' · '),
    ok: !w, why: w, btn: mine ? n ? '팀에 넘긴다' : '내려놓는다' : '직접 맡는다', run: s => { if (!mine) return sfMyTake(s, q); const qn = hfQn(q); return hfGive(s, q) ? `${qn} 의뢰를 ${hfNm(s, q.h)}에게 넘겼다.` : `${qn} 의뢰를 내려놓았다.`; } });
}
function coTabSf(s, t) {
  const F = t.f.sf, y = calY(s), m = ldCal(s), Q = sfQs(s, SFK).slice().sort((a, b) => (b.h === s.me) - (a.h === s.me) || a.due - b.due), G = ((s.w.shf || {}).g || []).filter(g => g.f === SFK && !g.ok && g.fee && g.end >= m), L = coStaff(s, 'hf', 'sf'), HD = coStaff(s, null, 'sf').filter(x => x.co.hdv), D = F.dl2 || [], yf = ['의뢰 수수료', '의뢰 착수금'].reduce((a, k) => a + ((F.Y || {})[k] || 0), 0);
  const row = (x, w) => [`${x.name}${w ? ` (${w})` : ''}`, `스카우트 ${lvi(x, 'scout')} · 화술 ${has(x, 'pers') ? lvi(x, 'pers') : 0} · 맡은 의뢰 ${Q.filter(q => q.h === x.id).length}/${sfCapX(s, x.id)} · 올해 성사 ${sfMySd(s, x)}건`];
  return infoTable([['주로 맡는 일', F.sfd ? HF_DIR[F.sfd][0] : '가리지 않음'], ['올해 성사', `${(F.dn || {})[y] || 0}건`], ['올해 수수료', fmtWon(yf)], ['수수료와 보증', `첫 해 연봉의 ${pctN(SF.fee[F.tier])} · ${SF.grt[F.tier]}개월`]])
    + srSec('들어온 의뢰', `${Q.length} / ${sfMyCap(s)}건`) + (Q.length ? Q.map(q => sfMyQRow(s, q)).join('') : '<p class="empty">들어온 의뢰가 없다.</p>')
    + srSec('헤드헌터', `${L.length + HD.length}명`) + (L.length || HD.length ? infoTable(HD.map(x => row(x, '본부장')).concat(L.slice().sort((a, b) => sfMyLead(s, b.id) - sfMyLead(s, a.id) || lv(b, 'scout') - lv(a, 'scout')).map(x => row(x, sfMyLead(s, x.id) ? '팀장' : '')))) : '<p class="empty">헤드헌터가 없다.</p>')
    + (G.length ? srSec('보증 기간', `${G.length}명`) + infoTable(G.map(g => [hfNm(s, g.id), `${hfCoN(g.k)} ${sfSeatN(g)} · ${g.end - m + 1}개월 남음${g.h ? ` · 담당 ${g.h === s.me ? me(s).name : hfNm(s, g.h)}` : ''}`])) : '')
    + (D.length ? srSec('수수료 장부') + infoTable(D.map(e => [`${e[0]}년 ${e[1]}월`, `${e[3]} ${e[2]} · ${e[4]}${e[5] ? ` · ${fmtWon(e[5])}` : ''}`])) : '');
}

// 백과사전 (회사 대표 — ui.js)
const SFY_SD = [
  ['서치펌 차리기', `회사 분야 가운데 하나. 다른 분야 회사에 더하거나 서치펌만 차린다. 업계에서 일한 경력이 없어도 차릴 수 있다. 헤드헌터로 일했으면 성사시킨 수와 직급만큼 처음 평판이 높고 (${SFY.xp[1] + SFY.xp[2] + SFY.xp[3]}까지), 옮겨 준 사람들이 연락해 온다`],
  ['들어오는 의뢰', `업계 회사들의 실제 빈자리다. 평판과 헤드헌터의 스카우트가 높을수록 자주 들어오고 큰 회사와 높은 자리가 늘어난다. 의뢰하는 회사에 아는 사람이 있거나 대표가 영업을 뛰면 더 들어온다. 헤드헌터 한 사람이 ${SF.cap}건까지 맡고, 헤드헌터가 없으면 대표가 한 건씩 맡는다. 플레이어의 다른 회사 자리는 맡지 않는다`],
  ['직접 맡기', '의뢰는 헤드헌터에게 저절로 나뉜다. 의뢰 탭에서 하나를 골라 대표가 직접 맡을 수 있다. 헤드헌터가 하듯이 후보를 고르고, 만나고, 월급을 조율한다. 새해의 대표 자리 의뢰는 플레이어에게 먼저 온다'],
  ['반년마다 정하는 방침', `주로 맡을 일을 고른다: ${Object.keys(HF_DIR).map(k => `${HF_DIR[k][0]} (${HF_DIR[k][1]})`).join(' · ')}. 고른 쪽 의뢰가 더 많이 들어온다. CEO나 맡긴 본부장이 있으면 그 사람이 정한다`],
  ['다른 서치펌과 겨루기', '같은 달에 같은 일의 자리를 찾는 서치펌이 둘이면 한 사람을 두고 겨룰 때가 있다. 월급이 많고 회사가 크고 더 높은 자리인 쪽으로 간다'],
  ['보증', `옮겨 준 사람이 보증 기간 안에 떠나면 사람을 다시 찾아 주거나 수수료의 ${pctN(SF.back)}를 돌려준다. 그 자리가 이미 찼으면 돌려준다. 보증 기간을 넘기거나 옮겨 준 사람이 좋은 평가를 받으면 평판이 오른다`],
];
