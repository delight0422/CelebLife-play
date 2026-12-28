'use strict';
// ───── v407 (14-9): 헤드헌터 (기획-v407.md) — 서치펌에 다니는 직원 ─────
// 사용자 (2026-12-16 직원 개편 원본): 접근은 팀장부터 — 팀원은 후보를 추천만 하고, 팀장이 지시했을 때만 직접 접근한다
//   의뢰 · 후보 · 회사는 모두 실제 세계 (searchfirm.js s.w.shf.q). 플레이어가 맡은 의뢰는 q.h = 플레이어 번호 — 세계가 찾지 않고 (sfMonth), 달 끝에 (sfMeMonth → hfStep) 플레이어에게 온다
//     q.wd 추천 창을 한 번 냈다 · q.n 허탕 친 달 · q.bon 접촉에 더하는 값 · q.wf 실력을 보는 폭의 배 · q.nf 명단에서 한 명 덜 · q.fst 먼저 연락한 달 (v408 — 그달은 겨루지 않는다) · q.rv 다른 서치펌 사건을 봤다 · q.br 눈높이 사건을 봤다 · q.lv 올린 눈높이
//   기록 s.tracks.headhunter: 직원 공통 칸 (review.js rvNew · lead · jr · sal …) + md 'free' 쉬던 경력자 위주 | 'work' 현직자 위주 · nx 다음 의뢰를 받을 달 · wk 일한 달 · done 성사 수 · inc 인센티브 합 · iy [해, 올해 인센티브]
//     pl 옮겨 준 사람 [{ id, k, n 자리, at 달력 달 }] · hs 본부장의 반년 { d 성사, c 보증에 걸림, f 수수료 } · evc 다음 사건을 볼 달 · rvt 다음 검토를 볼 달
// HF: sal 기본급 (만원) · thr 합격 문턱 · xp 업계 경력 가산 [직원 · 경영 1년, 그 밖의 업계 일 1년, 끝] · gap 끝난 뒤 새 의뢰를 맡을 때까지 (달) · dir 탐색 방향 [고른 쪽, 다른 쪽] · kn 아는 사람 배수
//   eye 팀장이 보는 기준 [회사가 바라는 실력보다, 월급이 기준보다 비싼 만큼] · go "직접 만나 보라" · meet 접촉 [맞는 말 바탕, + 설득² · 어긋난 말 · 성격 · 아는 사이 바탕, + 호감] · stay 다니던 회사가 붙잡을 확률
//   nego 회사가 받아들일 가능성 [바탕, 비싼 만큼, 사업²] · cut 낮추자고 · add 더 부르기 · yr 올해 실적. 모두 첫 어림 — 14-11에서 맞춤
const HF = {
  sal: [0, 160, 185, 220], thr: [0, 14, 22, 30], xp: [1.5, 0.7, 12], gap: [1, 2], dir: [2.2, 0.45], kn: 2, eye: [3, 20],
  go: { b: 0.2, jr: 0.25, pers: 0.35, kn: 0.25, top: -0.15 },
  meet: { ok: [0.08, 0.12], no: -0.1, tr: 0.04, kn: [0.06, 0.14], kn0: 0.04 }, stay: 0.2,
  nego: [0.97, 0.5, 0.15], cut: 0.07, add: 0.08, out: 0.3,
  yr: { me: 3, boss: 2, rev: 1, back: -0.5, miss: -1, ok: 1, no: -3, up: 1, dn: -1, off: -0.5 },
  rival: 0.3, bar: 0.25, call: 0.15, meetp: 0.1, rev: 0.8, half: { d: 9, c: 0.12, pay: 0.03 }, keep: 12,
};
const HF_DIR = { exec: ['경영진', '대표 · 본부장 자리'], lead: ['팀장급', '팀장 자리'], mus: ['음악과 배우', '음악 기획사 · 버츄얼 기획사 · 배우 소속사'], con: ['콘텐츠와 영상', 'MCN · 제작사 · CP사'] };
// 성격마다 잘 듣는 말 · 싫어하는 말 (mon 월급 · up 자리와 성장 · bad 지금 회사의 답답한 점)
const HF_TR = { perfect: ['up', 'mon'], ambition: ['up', 'bad'], kind: ['up', 'bad'], calm: ['bad', 'up'], blunt: ['mon', 'bad'], cool: ['mon', 'up'], leader: ['up', 'mon'], prank: ['mon', 'up'], chatty: ['bad', 'mon'], quirky: ['up', 'mon'], sensitive: ['bad', 'mon'], clumsy: ['bad', 'up'] };

// ── 플레이어 ──
function hfMe(s) { return ldMe(s, 'headhunter'); }
// v408: 의뢰를 맡아 일하는 사람 — 헤드헌터 직업, 아니면 내 서치펌의 의뢰를 직접 맡는 대표 (sfco.js sfMyMe — 윗사람 · 올해 실적 · 인센티브가 없다)
function hfAct(s) { return hfMe(s) || sfMyMe(s); }
function hfK(t) { return t && t.my ? SFK : t && t.ag ? 'ag:' + t.ag : null; }
function hfOn(s, f) { return f === SFK ? sfDirOk(s) : ldAt(s, 'headhunter', f); }
function hfRk(t) { return !t ? 0 : t.hd ? 3 : t.lead ? 2 : 1; }
function hfQ(s) { return s.w && s.w.shf ? s.w.shf.q.find(q => q.h === s.me) || null : null; }
function hfQi(s, i) { const q = hfQ(s); return q && q.i === i && hfOn(s, q.f) ? q : null; }
function hfNm(s, id) { const r = s.w.P[id], x = s.people[id]; return r ? r.n : x ? x.name : ''; }
function hfP2(s, id) { const v = wcoLv(s, id, 'pers') / 100; return v * v; }
function hfCoN(k) { const sl = wcoSlot(k); return `「${sl.n}」`; }
function hfCoT(k) { const sl = wcoSlot(k); return `「${sl.n}」 (${TIER_N[sl.t]} ${CO_KIND_N[sl.kd] || ''})`; }
function hfQn(q) { return `${hfCoN(q.k)} ${sfSeatN(q)}`; }
function hfMon(s, q) { return Math.max(0, q.due - ldCal(s)); }
// 아는 사람 (인간관계에 있는 실제 업계 사람)
function hfKn(s, id) { const x = s.people[id]; return x && x.alive !== false && !x.bad && x.rel !== '업계' && x.aff >= 35 ? x : null; }
// 일을 쉬는 아는 사람 (진짜 사람은 세계의 빈 사람 명단 wcoFree에 없다) — 플레이어의 후보에만 (searchfirm.js sfFree)
function hfKnFree(s) { const L = []; for (const id in s.people) { const r = s.w.P[id], x = s.people[id]; if (r && x.ind && wJobRealOk(x, s) && !milOn(s, id, r) /* v461 */ && hfKn(s, id) && (r.st === 1 || r.st === 3) && r.sk && r.tl && !r.m && !r.sj && !r.tm && !r.ag && !r.sct && r.ij == null && !r.va && !r.yc && !r.ps && !r.vc) L.push(r); } return L; }
// 만난 사람은 지인이 된다
function hfKnow(s, id, d) {
  const had = s.people[id], x = wcoTmReal2(s, id); if (!x) return null; const old = x.rel;
  const r = s.w.P[id]; if (r.tk && r.ag && !x.coT) { r.ret = 1; if (!had) x.job = trFieldN(r.tk); } // 세계 트레이너는 만난 사람이 되어도 그 회사에 그대로 (npc.js tpTrOk)
  const t = hfAct(s); if (!had) x.aff = 30; meetAt(s, x, t ? t.my ? sfFirmN(SFK) : t.agN : '', t && t.my ? 'agency' : 'headhunter'); if (old === '업계') x.rel = '지인';
  x.aff = U.clamp((x.aff || 0) + (d || 0), 0, 100); return x;
}
// 받아들이는 윗사람: 팀원에게는 팀장 → 본부장 → 대표. 팀장 · 본부장은 스스로 정한다
function hfBoss(s, t) { if (hfRk(t) !== 1) return null; const c = s.w.C[hfK(t)]; return [c.hf, c.hd, c.ceo].find(id => id && wcoAlive(s, id)) || null; }
function hfBossN(s, t, id) { const c = s.w.C[hfK(t)]; return `${hfNm(s, id)} ${id === c.hf ? '팀장' : id === c.hd ? '본부장' : '대표'}`; }
// 일한 달인가 (자숙 · 출산 휴식이면 아니다)
function hfWork(s, t, a) { if (t.my) return sfDirOk(s); return t.wk >= s.t - (a || 0) && !s.hiatus && !matRest(s); }
// 인센티브 (searchfirm.js sfDealIn — 서치펌 돈에서 이미 나갔다)
function hfPaid(s, v) { const t = hfMe(s), y = calY(s); if (!t) return; t.inc = (t.inc || 0) + v; t.iy = t.iy && t.iy[0] === y ? [y, t.iy[1] + v] : [y, v]; earn(s, v, '헤드헌터 인센티브', 'headhunter'); }
//   내 서치펌이면 회사가 받는 수수료 (v408)
function hfInc(s, q, sal) { return q.fr ? 0 : Math.round(sal * 12 * SF.fee[sfFs(s, q.f).t] / 1e5) * 1e5 * (q.f === SFK ? 1 : SF.inc[hfRk(hfMe(s)) > 1 ? 1 : 0]); }
function hfIncN(q) { return q && q.f === SFK ? '수수료' : '인센티브'; }
// 본부장의 반년 셈
function hfHs(s, f, w, fee) { const t = hfMe(s); if (!t || !t.hd || !hfOn(s, f)) return; const h = t.hs = t.hs || { d: 0, c: 0, f: 0 }; h[w]++; if (fee) h.f += fee; }
// 방침 (본부장): 정한 쪽 의뢰가 더 온다
function hfDirM(D, b, top, kd) { return (D === 'exec' ? b === 'ceo' || b === 'hd' : D === 'lead' ? !!top && b !== 'ceo' && b !== 'hd' : D === 'mus' ? ['music', 'vtuber', 'actor'].includes(kd) : ['mcn', 'prod', 'ani', 'cp'].includes(kd)) ? 1.6 : 0.8; }
// 탐색 방향 · 아는 사람 (searchfirm.js sfCandL)
function hfW(s) { const t = hfMe(s), w = (t || {}).md === 'work'; if (!t) return z => hfKn(s, z.id) ? HF.kn : 1; return z => HF.dir[!!z.e === w ? 0 : 1] * (hfKn(s, z.id) ? HF.kn : 1); }

// ── 의뢰를 넘긴다 ──
//   넘길 사람이 없으면 (1인 서치펌) 의뢰를 내려놓는다 → false
function hfGive(s, q) { if (q.g === 'ceo') { sfDrop(s, q); const ok = q.f !== SFK || !!sfMyH(s, 'ceo'); sfCeoNo(s, { sfk: q.k, sf: q.f, dp: q.dp || 0 }); return ok; } const h = sfH(s, q.f, sfG(q.g)); if (q.f === SFK && (!h || h === s.me)) { sfDrop(s, q); return false; } q.h = h; return true; }
// 하던 의뢰는 팀에 (본부장이 될 때 · 그만둘 때)
function hfHand(s) { const B = s.w && s.w.shf; s.queue = s.queue.filter(e => !/^hf_/.test(e.id)); if (B) for (const q of B.q.slice()) if (q.h === s.me) hfGive(s, q); }
function hfOff(s) { const t = s.tracks.headhunter, c = t && wcoOn(s) && s.w.C[hfK(t)], B = s.w && s.w.shf; hfHand(s); if (B) for (const g of B.g) if (g.h === s.me) g.h = null; if (c && t.hd) delete c.sfd; }
// 자녀로 이어 할 때: 세계에 남은 기록에서 플레이어를 뗀다 (family.js)
function hfCarry(s) { const B = s.w && s.w.shf, t = s.tracks.headhunter; if (B) for (const e of B.q.concat(B.g)) if (e.h === s.me) e.h = null; if (sfMyF(s)) delete sfMyF(s).me; if (t && t.hd && t.ag && s.w && s.w.C && s.w.C[hfK(t)]) delete s.w.C[hfK(t)].sfd; }
// 다니던 회사가 올려 준 월급을 실제로 받는다 (hf_stay — 켄고 검수)
function hfRaise(s, z, v) { const r = s.w.P[z.id]; if (!r || !z.e || sfG(z.e.g) === 'ceo' || !sfZOk(s, z)) return; const o = r.rv || {}, c = Math.round(z.cur / 1e4); r.rv = Object.assign({}, o, { s: Math.max(o.s || c, Math.round(v / 1e4)), s0: o.s0 || c }); }
function hfRest(s) { const t = hfMe(s); if (t) t.nx = s.t + U.int(HF.gap[0], HF.gap[1]); }
function hfRep(s, k) { const t = hfMe(s); return t ? empRep(s, 'headhunter', t, HF.yr[k]) : null; }
function hfRepT(g) { return g == null ? '' : ` (올해 실적 ${rvG(g)})`; }
// 그 자리가 안에서 채워졌거나 없어졌다 (searchfirm.js sfMonth)
function hfGone(s, q) { hfRest(s); addLog(s, `${s.w.C[q.k] && wcoSlot(q.k) ? hfQn(q) : '맡은'} 의뢰가 끝났다. 회사가 그 자리를 거두었거나 안에서 채웠다.`, 'career'); }
// 마감까지 못 찾았다
function hfMiss(s, q) { const n = q.n || 0, qn = hfQn(q); sfDrop(s, q); hfRest(s); const g = n ? hfRep(s, 'miss') : 0; return `${qn} 의뢰는 마감까지 사람을 찾지 못했다.${g ? hfRepT(g) : ''}`; }
// 이달은 안 됐다 → 다음 달에 다시 · 마감이면 끝. 대표 의뢰는 바로 다음 후보에게 (서치펌이 이어서)
function hfNext(s, q) {
  q.n = (q.n || 0) + 1; delete q.bon;
  if (q.g === 'ceo') { const ok = hfGive(s, q); hfRest(s); return ok ? '대표 자리라 서치펌이 바로 다른 후보를 찾아 나섰다.' : '대표 자리라 회사가 직접 찾기로 했다.'; }
  return ldCal(s) >= q.due ? hfMiss(s, q) : '다음 달에 다시 찾기로 했다.';
}

// ── 후보 ──
function hfNeed(s, q) { const b = sfG(q.g); return Math.round((b === 'ceo' ? WCO_J.ceo.L[wcoSlot(q.k).t] - LD.sc.gap : ldNeed(s, q.k, q.g, !!q.top, null) - (b === 'tr' && !q.top ? TP.trx - TP.trt : 0)) + (q.lv || 0) + HF.eye[0]); }
// 이달 살펴본 사람 [{ …searchfirm.js 후보, r [가운데 값, 글] 보이는 실력, kn 아는 사이 }] — 나은 사람부터
function hfList(s, q) {
  const L = sfCandL(s, q, null).filter(z => sfZOk(s, z)); if (q.nf && L.length > 1) L.pop(); const T = q.tg && sfOne(s, q, null, q.tg); if (T && sfZOk(s, T)) { const i = L.findIndex(z => z.id === q.tg); if (i >= 0) L.splice(i, 1); T.tg = 1; L.push(T); } // v453: 플레이어가 조사해 추천한 사람 (scout.js)
  const w = Math.round(2 * SF.err * (1 - sfS(s, q, null)) * (q.wf || 1) * coRsSf(s, q.f, 'tt') /* v481 */); for (const z of L) { z.r = sfSeen(z, 'sk', z.sk, w); if (hfKn(s, z.id)) z.kn = 1; }
  return L.sort((a, b) => (b.tg || 0) - (a.tg || 0) || hfVal(b) - hfVal(a));
}
function hfVal(z) { return z.r[0] - Math.max(0, z.want / z.base - 1) * HF.eye[1]; }
// 윗사람의 눈: 자기 스카우트만큼의 폭으로 보고 기준에 닿으면 받아들인다
function hfJudge(s, q, L, h) { const S = sfS(s, Object.assign({}, q, { h }), null), need = hfNeed(s, q); return L.map(z => [z, z.sk + U.normal(0, SF.err * (1 - S) * coRsSf(s, q.f, 'tt')) - Math.max(0, z.want / z.base - 1) * HF.eye[1]]).filter(e => e[1] >= need).sort((a, b) => b[1] - a[1]).map(e => e[0]); }
// 창 없이 만난다 (윗사람 · 팀원 · 플레이어) → 받아들이면 true
function hfTry(s, q, z, h) { const p = U.clamp(sfYesP(s, q, null, z, hfP2(s, h)) + (q.bon || 0) + (h === s.me && hfKn(s, z.id) ? HF.meet.kn[0] : 0), 0.03, 0.97); if (U.chance(p)) return true; sfNope(s, q, null, z); return false; }

// ── 성사 ──
function hfDeal(s, q, z, how) {
  const t = hfAct(s), fe = q.f === SFK ? hfInc(s, q, z.want) : 0, nm = hfNm(s, z.id), qn = hfQn(q), m = ldCal(s), i0 = t.inc || 0; if (!sfZOk(s, z) || !sfStill(s, q) || q.f === SFK && q.fst !== m && sfClash(s, q, z) || !sfTake(s, q, z)) return `${josa(nm, '은는')} 그 사이 다른 자리를 정했다. ${hfNext(s, q)}`;
  sfDrop(s, q); hfRest(s); t.done = (t.done || 0) + 1; (t.pl = t.pl || []).push({ id: z.id, k: q.k, n: sfSeatN(q), at: m }); if (t.pl.length > HF.keep) t.pl.shift();
  hfKnow(s, z.id, how === 'me' ? 10 : 4); const g = hfRep(s, how), inc = (t.inc || 0) - i0;
  if (t.done === 1 && !t.my) milestone(s, `${age(s)}세에 헤드헌터로 처음 사람을 옮겼다.`);
  return `${josa(nm, '이가')} ${josa(qn, '으로')} 옮긴다. 월급 ${fmtWon(z.want)}.${inc ? ` 인센티브 ${fmtWon(inc)}.` : fe ? ` 회사가 받는 수수료 ${fmtWon(fe)}.` : ''}${hfRepT(g)}`;
}

// ── 달 끝 (searchfirm.js sfMeMonth) ──
function hfStep(s) {
  const t = hfMe(s), f = hfK(t); if (!t) { sfMyStep(s); return; } if (!hfOn(s, f) || !sfIs(s, f)) return; // v408
  const m = ldCal(s), on = hfWork(s, t); let q = hfQ(s);
  if (q && !on) { hfGive(s, q); hfRest(s); addLog(s, `일을 쉬는 사이 ${hfQn(q)} 의뢰를 다른 헤드헌터가 이어받았다.`, 'career'); return; }
  if (!on || s.queue.some(e => /^hf_/.test(e.id)) || s.pending && /^hf_/.test(s.pending.id)) return;
  if (!q && s.t >= (t.nx || 0)) q = hfTake(s, t, f, m);
  if (q) { if (m > q.at || q.g === 'ceo') hfTurn(s, t, q, m); return; }
  if (hfRk(t) === 2 && s.t >= (t.rvt || 0) && hfRevGo(s, t, f, m)) return;
  if (s.t >= (t.evc || 0) && U.chance(HF.call) && hfCallGo(s, t)) return;
  if (U.chance(HF.meetp)) hfMeetUp(s, t);
}
// 팀에 들어온 의뢰 하나를 맡는다 (내 회사가 맡긴 것은 빼고). 팀원은 팀장 자리까지 · 본부장은 팀장급부터
function hfTake(s, t, f, m) {
  const rk = hfRk(t), L = sfQs(s, f).filter(q => q.k !== 'me' && q.h !== s.me && q.g !== 'ceo' && m < q.due && (rk === 1 ? sfG(q.g) !== 'hd' : rk === 3 ? !!q.top : true) && sfStill(s, q)); if (!L.length) return null;
  const q = U.wpick(L, q => (q.top ? rk > 1 ? 2.5 : t.jr ? 1.3 : 0.8 : 1) * (t.md === 'work' && q.top ? 1.2 : 1)); q.h = s.me; delete q.wd; q.n = 0;
  addLog(s, `${hfCoT(q.k)} ${sfSeatN(q)} 의뢰를 맡았다. 마감까지 ${hfMon(s, q)}개월.`, 'career'); return q;
}
// 대표 의뢰 (searchfirm.js sfCeo): 팀장 · 본부장인 플레이어가 맡는다
function hfCeoTake(s, q) {
  if (q.f === SFK) return sfMyCeoTake(s, q); // v408
  const t = hfMe(s); if (!t || hfRk(t) < 2 || !hfOn(s, q.f) || hfQ(s) || !hfWork(s, t, 1)) return false; // 새해의 대표 뽑기는 그달 업무보다 먼저 돈다 — 지난달에 일했으면 (켄고 검수)
  q.h = s.me; q.n = 0; addLog(s, `${hfCoT(q.k)} 대표 의뢰를 맡았다.`, 'career'); return true;
}
function hfTurn(s, t, q, m) {
  if (!sfStill(s, q)) { sfDrop(s, q); hfGone(s, q); return; }
  if (m > q.due) { addLog(s, hfMiss(s, q), 'career'); return; }
  if (!wcoStRoom(s, q.k) && q.g !== 'ceo') return; // 의뢰한 회사가 사람을 들일 형편이 아니다
  if (!q.wd && !q.rv && hfRivalF(s, q)) { q.rv = 1; if (U.chance(HF.rival)) { queueEv(s, 'hf_rival', 0, { i: q.i, f: hfRivalF(s, q) }, true); return; } }
  if (q.n > 0 && !q.br && !q.lv && q.g !== 'ceo' && wcoStFw(s, q.k, s.w.C[q.k], wcoSlot(q.k)) >= 1.25) { q.br = 1; if (U.chance(HF.bar)) { queueEv(s, 'hf_bar', 0, { i: q.i, up: U.int(5, 8) }, true); return; } }
  const L = hfList(s, q);
  if (!L.length) { const w = q.g === 'ceo' || m >= q.due; if (w) addLog(s, `${hfQn(q)} 자리에 맞는 사람이 없었다. ${hfNext(s, q)}`, 'career'); else addLog(s, `${hfQn(q)} 자리에 맞는 사람을 아직 찾지 못했다.`, 'career'); return; }
  if (!q.wd) { queueEv(s, 'hf_pick', 0, { i: q.i, L }, true); return; }
  //   다시 찾는 달: 켜 둔 방향대로 저절로 추천한다. 윗사람이 "직접 만나 보라"고 할 때만 창으로
  if (hfBoss(s, t)) { queueEv(s, 'hf_ans', 0, { i: q.i, L: L.slice(0, 1) }, true); return; }
  const z = L[0]; q.n0 = 1; addLog(s, hfTry(s, q, z, s.me) ? `${hfQn(q)} 후보 ${josa(hfNm(s, z.id), '을를')} 만났다. ${hfDeal(s, q, z, 'me')}` : `${hfQn(q)} 후보 ${josa(hfNm(s, z.id), '이가')} 거절했다. ${hfNext(s, q)}`, 'career');
}
// 의뢰가 없는 달: 가끔 업계 사람과 인사한다
function hfMeetUp(s, t) { const L = ldLeads(s).filter(e => wcoAlive(s, e.id) && !s.people[e.id] && (wcoSlot(e.k).mk || 'kr') === 'kr' && wcoSlot(e.k).kd !== 'sf'); if (!L.length) return; const e = U.pick(L), x = hfKnow(s, e.id, 8); if (x) addLog(s, `업계 모임에서 ${hfCoN(e.k)} ${josa(x.name, '과와')} 인사를 나눴다.`, 'career'); }

// ── 추천 창 ──
E({
  id: 'hf_pick', cat: '헤드헌터', tag: 'career', bg: 'meeting', wide: true,
  title: (s, d) => { const q = hfQi(s, d.i); return q ? `${sfSeatN(q)} 후보` : '후보'; },
  cond: s => !!hfAct(s),
  init(s, d) { const q = hfQi(s, d.i); if (q && d.L) d.L = d.L.filter(z => sfZOk(s, z)); if (!q || !d.L || !d.L.length) d.skip = true; },
  text(s, d) { const q = hfQi(s, d.i); return q ? `${hfCoT(q.k)}에서 ${josa(sfSeatN(q), '을를')} 찾는다. 바라는 실력은 ${hfNeed(s, q)} 이상 · ${q.g === 'ceo' ? '이달 안에 정한다' : hfMon(s, q) ? `마감까지 ${hfMon(s, q)}개월` : '이달이 마감이다'}.` : ''; },
  form: (s, d) => d.L.map(z => ({ k: z.id, type: 'check', label: hfNm(s, z.id) })),
  tbl(s, d) {
    const q = hfQi(s, d.i), y = calY(s); if (!q) return null;
    const rows = d.L.map(z => { const r = s.w.P[z.id], a = y - r.by, x = hfKn(s, z.id), w = sfNow(s, z), v = hfInc(s, q, z.want); return { k: z.id, rec: z.tg ? '추천' : undefined, cells: { n: [r.n, r.n], g: [r.g, r.g], a: [a, `${a}세`], now: [w, w], sk: z.r, sal: [z.want, fmtWon(z.want)], kn: x ? [x.aff, relWord(x)] : [-1, '-'], inc: [v, v ? fmtWon(v) : '-'] } }; }), tg = rows.some(r => r.rec); if (tg) rows.sort((a, b) => !!b.rec - !!a.rec || b.cells.sk[0] - a.cells.sk[0]); // v453: 추천한 사람이 맨 위
    return { cols: PPL_COLS.concat([['now', '지금 자리'], ['sk', '실력'], ['sal', '바라는 월급'], ['kn', '아는 사이'], ['inc', hfIncN(q)]]).filter(([k]) => k === 'n' || rows.some(r => r.cells[k][1] !== '-')), rows, sort: tg ? null : ['sk', -1], ckN: hfBoss(s, hfAct(s)) ? '추천' : '접촉' };
  },
  sum: (s, d, v) => `${d.L.filter(z => albOn(v, z.id)).length} / 2명까지`,
  submitT: s => hfBoss(s, hfAct(s)) ? '추천한다' : '만나러 간다',
  sim: (s, d) => ({ [d.L[0].id]: true }),
  submit(s, d, v) {
    const q = hfQi(s, d.i), t = hfAct(s), I = d.L.filter(z => albOn(v, z.id)); if (!q) return { log: '' }; if (!I.length) return { err: '한 명은 골라 주세요' }; if (I.length > 2) return { err: `두 명까지 고를 수 있어요 (지금 ${I.length}명)` };
    q.wd = 1; const b = hfBoss(s, t), N = I.map(z => hfNm(s, z.id)).join(' · '); fireEvent(s, b ? 'hf_ans' : 'hf_meet', { i: q.i, L: I });
    return { log: b ? `${hfBossN(s, t, b)}에게 ${hfQn(q)} 후보로 ${josa(N, '을를')} 추천했다.` : '' };
  },
  cancelT: () => '마음에 드는 사람이 없다',
  cancel(s, d) { const q = hfQi(s, d.i); return q ? `${hfQn(q)} 후보 가운데 마음에 드는 사람이 없었다. ${hfNext(s, q)}` : ''; },
});
// ── 윗사람의 답 ── (직접 만나 보라는 말이 아니면 창 없이 기록으로)
E({
  id: 'hf_ans', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '팀장의 답',
  cond: s => !!hfMe(s),
  init(s, d) {
    const q = hfQi(s, d.i), t = hfMe(s), b = q && hfBoss(s, t); d.L = (d.L || []).filter(z => sfZOk(s, z)); if (!q || !b || !d.L.length) { d.skip = true; return; }
    d.b = b; d.bn = hfBossN(s, t, b); d.N = d.L.map(z => hfNm(s, z.id)).join(' · '); d.L = hfJudge(s, q, d.L, b); const G = HF.go, z = d.L[0];
    d.r = !z ? 'back' : U.chance(U.clamp(G.b + (t.jr ? G.jr : 0) + G.pers * hfP2(s, s.me) + (hfKn(s, z.id) ? G.kn : 0) + (q.top ? G.top : 0), 0.05, 0.9)) ? 'go' : 'boss';
  },
  text(s, d) { const q = hfQi(s, d.i); return !q ? '' : d.r === 'back' ? `${josa(d.bn, '이가')} ${hfQn(q)} 후보 ${josa(d.N, '을를')} 돌려보냈다. "이 자리에는 아직 부족해 보입니다."` : d.r === 'go' ? `${josa(d.bn, '이가')} 명단을 보고 고개를 끄덕였다. "${josa(hfNm(s, d.L[0].id), '은는')} 직접 만나 보세요."` : `${josa(d.bn, '이가')} 추천을 받아들였다.`; },
  ch(s, d) {
    const boss = s => { // 윗사람이 만난다
      const q = hfQi(s, d.i); if (!q) return ''; for (const z of d.L) { if (!sfZOk(s, z)) continue; if (hfTry(s, q, z, d.b)) return `${josa(d.bn, '이가')} ${josa(hfNm(s, z.id), '을를')} 만났다. ${hfDeal(s, q, z, 'boss')}`; }
      return `${josa(d.bn, '이가')} ${josa(d.L.map(z => hfNm(s, z.id)).join(' · '), '을를')} 만났지만 거절당했다. ${hfNext(s, q)}`;
    };
    if (d.r === 'back') return [{ t: '확인', f: s => { const q = hfQi(s, d.i); if (!q) return ''; const g = hfRep(s, 'back'); return `${josa(d.bn, '이가')} ${hfQn(q)} 후보 ${josa(d.N, '을를')} 돌려보냈다.${hfRepT(g)} ${hfNext(s, q)}`; } }];
    if (d.r === 'boss') return [{ t: '확인', f: boss }];
    return [{ t: '만나러 간다', f: s => { fireEvent(s, 'hf_meet', { i: d.i, L: d.L }); return ''; } }, { t: `${d.bn}에게 맡긴다`, f: boss }];
  },
});
// ── 접촉 ──
//   그 사람의 형편: 월급이 많이 오르나 (mon) · 더 높은 자리 · 더 큰 회사 · 같은 자리에 오래 있었나 (up) · 불만 · 회사 형편 · 지난 평가 (bad)
function hfFacts(s, q, z) {
  const r = s.w.P[z.id], e = z.e, v = r.rv || {}, y = e ? ldYrs(s, z.id, e.g === 'ceo' ? 'hd' : e.g) : 0, up = !!q.top && (!e || !!e.mem) || q.g === 'ceo', big = !!e && wcoSlot(q.k).t > wcoSlot(e.k).t, lg = v.g ? v.g[1] : null, gr = e ? rvGr(r) : 0, weak = !!e && ldWeak(s, e.k);
  return { y, lg, gr, weak, mon: !!e && z.want / z.cur - 1 >= 0.15, up: up || big || y >= 6, bad: !!e && (gr >= 0.35 || weak || lg != null && lg <= 1) };
}
function hfSay(F, z) { return !z.e ? '다시 일하고 싶어 한다' : F.gr >= 0.35 ? '지금 회사에 서운한 것이 많다' : F.weak ? '회사 형편이 어려워 걱정이 많다' : F.lg != null && F.lg <= 1 ? '지난 평가를 받아들이지 못한다' : F.y >= 6 ? '같은 자리에 오래 있었다고 느낀다' : F.mon ? '월급이 적다고 생각한다' : '지금 자리에 큰 불만은 없다'; }
E({
  id: 'hf_meet', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '비밀 접촉',
  cond: s => !!hfAct(s),
  init(s, d) { const q = hfQi(s, d.i), n = (d.L || []).length; d.L = (d.L || []).filter(z => sfZOk(s, z)); if (!q || !d.L.length) { d.skip = true; if (q && n) addLog(s, `${hfQn(q)} 후보가 그 사이 다른 자리를 정했다. ${hfNext(s, q)}`, 'career'); return; } d.F = hfFacts(s, q, d.L[0]); },
  text(s, d) {
    const q = hfQi(s, d.i), z = d.L[0], r = s.w.P[z.id], v = d.F; if (!q) return '';
    return `${hfQn(q)} 후보 ${r.n} (${calY(s) - r.by}세 · ${(TRAIT_BY[r.tr] || {}).n || ''}) · ${hfSay(v, z)}.\n\n${z.e ? `지금 자리: ${sfNow(s, z)}${v.y ? ` · ${v.y}년째` : ''}\n월급: ${fmtWon(z.cur)} · 바라는 월급 ${fmtWon(z.want)}${v.lg != null ? `\n지난 평가: ${RV.g[v.lg]}` : ''}` : `지금 자리: ${sfNow(s, z)}\n바라는 월급: ${fmtWon(z.want)}`}`;
  },
  ch(s, d) {
    const q = hfQi(s, d.i), z = d.L[0]; if (!q) return [{ t: '확인', f: () => '' }]; const nm = hfNm(s, z.id);
    const say = k => s => {
      const q = hfQi(s, d.i); if (!q || !sfZOk(s, z)) return q ? `${josa(nm, '은는')} 그 사이 다른 자리를 정했다. ${hfNext(s, q)}` : '';
      const M = HF.meet, p2 = hfP2(s, s.me), T = HF_TR[s.w.P[z.id].tr] || [], x = hfKn(s, z.id), ok = k === 'kn' || !!d.F[k];
      const v = (k === 'kn' ? M.kn[0] + M.kn[1] * U.clamp(((x || {}).aff || 0) / 100, 0, 1) : (ok ? M.ok[0] + M.ok[1] * p2 : M.no) + (T[0] === k ? M.tr : T[1] === k ? -M.tr : 0) + (x ? M.kn0 : 0));
      if (U.chance(U.clamp(sfYesP(s, q, null, z, p2) + v + (q.bon || 0), 0.03, 0.97))) {
        const y = hfKnow(s, z.id, 4), c = z.e && s.w.C[z.e.k]; if (y) y.contactT = s.t;
        fireEvent(s, c && z.e.g !== 'ceo' && wcoStFw(s, z.e.k, c, wcoSlot(z.e.k)) != null && U.chance(HF.stay) ? 'hf_stay' : 'hf_nego', { i: d.i, L: d.L }); return `${josa(nm, '이가')} ${hfQn(q)} 자리에 마음을 열었다.`;
      }
      sfNope(s, q, null, z); return hfFail(s, q, d.L, `${josa(nm, '이가')} ${hfQn(q)} 자리를 거절했다.`);
    };
    return [z.e ? { t: '월급을 앞세운다', h: `${fmtWon(z.cur)} → ${fmtWon(z.want)}`, f: say('mon') } : null, { t: '자리와 성장을 말한다', h: hfCoT(q.k) + ' ' + sfSeatN(q), f: say('up') }, z.e ? { t: '지금 회사의 답답한 점을 짚는다', f: say('bad') } : { t: '바로 일할 수 있다고 말한다', f: say('mon') }, hfKn(s, z.id) ? { t: '아는 사이로 솔직히 권한다', h: relWord(hfKn(s, z.id)), f: say('kn') } : null,
      { t: '물러선다', f: s => { const q = hfQi(s, d.i); return q ? hfFail(s, q, d.L, `${josa(nm, '을를')} 더 설득하지 않기로 했다.`) : ''; } }].filter(Boolean);
  },
});
// 이 사람은 안 됐다: 함께 추천한 다음 사람이 있으면 이어서 만난다
function hfFail(s, q, L, txt) { const R = L.slice(1).filter(z => sfZOk(s, z)); if (R.length) { fireEvent(s, 'hf_meet', { i: q.i, L: R }); return txt; } return `${txt} ${hfNext(s, q)}`; }
// ── 다니던 회사가 붙잡는다 ──
E({
  id: 'hf_stay', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '다니던 회사의 제안',
  cond: s => !!hfAct(s),
  init(s, d) { const q = hfQi(s, d.i), z = d.L && d.L[0]; if (!q || !z || !z.e || !sfZOk(s, z)) { d.skip = true; return; } d.v = Math.round(Math.max(z.cur * U.fl(1.06, 1.14), z.want * U.fl(0.95, 1.05)) / 1e4) * 1e4; },
  text: (s, d) => { const z = d.L[0]; return `${hfCoN(z.e.k)}에서 눈치를 채고 ${josa(hfNm(s, z.id), '을를')} 붙잡았다. 월급을 ${fmtWon(d.v)}까지 올려 주겠다고 한다.`; },
  ch(s, d) {
    const z = d.L[0], nm = hfNm(s, z.id), up = Math.round(d.v * 1.05 / 1e4) * 1e4, p = U.clamp(0.35 + 0.4 * hfP2(s, s.me) + (hfKn(s, z.id) ? 0.1 : 0) + (d.v > z.want ? -0.1 : 0.05), 0.05, 0.95), lost = (s, w) => { const q = hfQi(s, d.i); if (!q) return ''; hfRaise(s, z, d.v); sfNope(s, q, null, z); return hfFail(s, q, d.L, `${josa(nm, '은는')} ${w}`); };
    return [{ t: `의뢰한 회사에 ${josa(fmtWon(up), '을를')} 부른다`, ok: () => up <= z.base * SF.max, h: up <= z.base * SF.max ? '' : '회사가 줄 수 있는 월급을 넘는다', f: s => { z.want = Math.max(z.want, up); fireEvent(s, 'hf_nego', { i: d.i, L: d.L }); return ''; } },
      { t: '옮긴 뒤의 일을 다시 이야기한다', h: `마음을 지킬 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { fireEvent(s, 'hf_nego', { i: d.i, L: d.L }); return `${josa(nm, '이가')} 마음을 바꾸지 않았다.`; } return lost(s, '다니던 회사에 남기로 했다.'); } },
      { t: '보내 준다', f: s => lost(s, '다니던 회사에 남았다.') }];
  },
});
// ── 월급 조율 ── 의뢰한 회사가 받아들일 가능성: 실력의 기준 월급보다 비쌀수록 낮다
function hfCoP(s, z, v) { const N = HF.nego, b = lv(me(s), 'biz') / 100, x = Math.max(0, v / z.base - 1) / (SF.max - 1); return U.clamp(N[0] - N[1] * x * x + N[2] * b * b, 0.3, 0.98); }
E({
  id: 'hf_nego', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '월급 조율',
  cond: s => !!hfAct(s),
  init(s, d) { const q = hfQi(s, d.i), z = d.L && d.L[0]; d.skip = !q || !z || !sfZOk(s, z); },
  text: (s, d) => { const q = hfQi(s, d.i), z = d.L[0]; return q ? `${josa(hfNm(s, z.id), '이가')} ${josa(hfQn(q), '으로')} 옮기는 조건.\n\n바라는 월급: ${fmtWon(z.want)}${z.cur ? ` · 지금 ${fmtWon(z.cur)}` : ''}\n이 실력의 기준 월급: ${fmtWon(z.base)}` : ''; },
  ch(s, d) {
    const q = hfQi(s, d.i), z = d.L[0]; if (!q) return [{ t: '확인', f: () => '' }]; const nm = hfNm(s, z.id), R = v => Math.round(v / 1e4) * 1e4, lo = R(z.want * (1 - HF.cut)), hi = R(z.want * (1 + HF.add)), pc = U.clamp(0.4 + 0.4 * hfP2(s, s.me) + (hfKn(s, z.id) ? 0.12 : 0), 0.05, 0.95);
    const H = v => `회사가 받아들일 가능성 ${fmtPct(hfCoP(s, z, v))}${hfInc(s, q, v) ? ` · ${hfIncN(q)} ${fmtWon(hfInc(s, q, v))}` : ''}`;
    const go = (s, v) => { const q = hfQi(s, d.i); if (!q) return ''; const p = hfCoP(s, z, v); z.want = v; if (U.chance(p)) return hfDeal(s, q, z, 'me'); sfNope(s, q, null, z); return hfFail(s, q, d.L, `${josa(hfCoN(q.k), '이가')} ${josa(fmtWon(v), '은는')} 어렵다고 했다.`); };
    return [{ t: `바라는 대로 ${josa(fmtWon(z.want), '을를')} 올린다`, h: H(z.want), f: s => go(s, z.want) },
      { t: `${josa(fmtWon(lo), '으로')} 낮추자고 설득한다`, ok: () => lo > z.cur, h: lo > z.cur ? `${josa(nm, '이가')} 받아들일 가능성 ${fmtPct(pc)} · ${H(lo)}` : '지금 월급보다 낮아진다', f: s => { if (U.chance(pc)) return go(s, lo); if (U.chance(HF.out)) { const q = hfQi(s, d.i); if (!q) return ''; sfNope(s, q, null, z); return hfFail(s, q, d.L, `${josa(nm, '이가')} 월급 이야기에 마음을 돌렸다.`); } return go(s, z.want); } },
      { t: `${josa(fmtWon(hi), '을를')} 불러 본다`, ok: () => hi <= z.base * SF.max, h: hi <= z.base * SF.max ? H(hi) : '회사가 줄 수 있는 월급을 넘는다', f: s => go(s, hi) },
      { t: '접는다', f: s => { const q = hfQi(s, d.i); return q ? hfFail(s, q, d.L, `${nm} 건을 접었다.`) : ''; } }];
  },
});

// ── 사건: 다른 서치펌도 같은 일을 하는 사람을 찾는다 (실제로 그런 의뢰가 있을 때만) ──
function hfRivalF(s, q) { const B = s.w.shf, x = B.q.find(e => e !== q && e.f !== q.f && e.k !== 'me' && e.g !== 'ceo' && sfG(e.g) === sfG(q.g) && (e.tk || '') === (q.tk || '') && !e.top === !q.top); return x ? x.f : null; }
function hfOpen(s, q) { const L = hfList(s, q); if (!L.length) return `맞는 사람을 찾지 못했다. ${hfNext(s, q)}`; fireEvent(s, 'hf_pick', { i: q.i, L }); return ''; }
E({
  id: 'hf_rival', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '다른 서치펌',
  cond: s => !!hfAct(s),
  init(s, d) { const q = hfQi(s, d.i); d.skip = !q || !sfIs(s, d.f); },
  text: (s, d) => { const q = hfQi(s, d.i); return q ? `「${sfFirmN(d.f)}」에서도 ${josa(sfSeatN(q), '을를')} 찾고 있다. 같은 사람을 두고 겨룰 수 있다.` : ''; },
  ch: (s, d) => [
    { t: '서둘러 연락한다', h: '살펴보는 사람 −1명 · 접촉이 더 잘 통한다', f: s => { const q = hfQi(s, d.i); if (!q) return ''; q.nf = 1; q.fst = ldCal(s); q.bon = 0.08; const r = hfOpen(s, q); return `「${sfFirmN(d.f)}」보다 먼저 연락하기로 했다.${r ? ' ' + r : ''}`; } },
    { t: '꼼꼼히 살펴본다', h: '실력이 더 정확히 보인다 · 접촉이 덜 통한다', f: s => { const q = hfQi(s, d.i); if (!q) return ''; q.wf = 0.7; q.bon = -0.04; const r = hfOpen(s, q); return `서두르지 않고 후보를 꼼꼼히 살펴보기로 했다.${r ? ' ' + r : ''}`; } }],
});
// ── 사건: 의뢰한 회사가 눈높이를 올린다 (형편이 좋은 회사) ──
E({
  id: 'hf_bar', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '높아진 눈높이',
  cond: s => !!hfAct(s),
  init(s, d) { d.skip = !hfQi(s, d.i); },
  text: (s, d) => { const q = hfQi(s, d.i); return q ? `${hfCoN(q.k)}에서 ${sfSeatN(q)} 자리에 더 나은 사람을 원한다고 했다. 바라는 실력이 ${hfNeed(s, q)}에서 ${josa(String(hfNeed(s, q) + d.up), '으로')} 올랐다.` : ''; },
  ch(s, d) {
    const p = U.clamp(0.4 + 0.45 * Math.pow(lv(me(s), 'biz') / 100, 2) + 0.1 * hfP2(s, s.me), 0.05, 0.95), up = (s, w) => { const q = hfQi(s, d.i); if (!q) return ''; q.lv = d.up; q.due++; return `${w} 바라는 실력이 ${josa(String(hfNeed(s, q)), '으로')} 오르고 마감은 한 달 늦어졌다.`; };
    return [{ t: '받아들인다', h: '마감이 한 달 늦어진다', f: s => up(s, '더 나은 사람을 찾기로 했다.') },
      { t: '지금 조건이 맞다고 설득한다', h: `통할 가능성 ${fmtPct(p)}`, f: s => { const q = hfQi(s, d.i); if (!q) return ''; if (U.chance(p)) return `${hfCoN(q.k)}에서 처음 조건 그대로 찾아 달라고 했다.`; return up(s, '설득이 통하지 않았다.'); } },
      { t: '의뢰를 내려놓는다', f: s => { const q = hfQi(s, d.i); if (!q) return ''; const qn = hfQn(q), ok = hfGive(s, q); hfRest(s); return ok ? `${qn} 의뢰를 다른 헤드헌터에게 넘겼다.${hfRepT(hfRep(s, 'off'))}` : `${qn} 의뢰를 내려놓았다.`; } }];
  },
});
// ── 사건: 전에 옮겨 준 사람의 연락 ──
function hfVac(s, k) { // 그 회사의 실제 빈자리 (아직 아무 서치펌도 맡지 않은)
  const sl = wcoSlot(k), c = s.w.C[k]; if (!c || !sfCan(s, k)) return null;
  for (const g of ldSeats(k, sl)) { const o = { k, g, top: 1 }; if (!sfQOf(s, k, g, null, 1) && sfStill(s, o)) return o; }
  for (const w of wcoStNeed(s, k, c, sl)) { const o = w[0] === 'xt' ? { k, g: 'tr', tk: 'mgr' } : Object.assign({ k, g: w[0] }, w[2] ? { tk: w[2] } : {}); if (!sfQOf(s, k, o.g, o.tk, 0) && sfStill(s, o)) return o; }
  return null;
}
function hfMates(s, k, id) { return rvWList(s, k).filter(e => e.id !== id && !hfKn(s, e.id) && wcoAlive(s, e.id) && (rvGr(s.w.P[e.id]) >= 0.35 || !e.top && ldYrs(s, e.id, e.x ? 'hd' : e.b) >= LM.stuck)); }
function hfCallGo(s, t) { const m = ldCal(s), L = (t.pl || []).filter(p => m - p.at >= 6 && s.w.C[p.k] && !wcoMine(s, p.k) && wcoAlive(s, p.id) && sfHere(s, { id: p.id, k: p.k })); if (!L.length) return false; const p = U.pick(L); t.evc = s.t + 8; return queueEv(s, 'hf_call', 0, { id: p.id, k: p.k, n: p.n }, true); }
E({
  id: 'hf_call', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '옮겨 준 사람의 연락',
  cond: s => !!hfAct(s),
  init(s, d) { if (!s.w.C[d.k] || !wcoAlive(s, d.id) || !sfHere(s, { id: d.id, k: d.k })) { d.skip = true; return; } const v = hfVac(s, d.k), M = hfMates(s, d.k, d.id), f = hfK(hfAct(s)); d.v = v && sfRoom(s, f) ? v : null; d.m = M.length ? U.pick(M).id : null; },
  text: (s, d) => { const r = s.w.P[d.id], v = r.rv && r.rv.g ? r.rv.g[1] : null; return `${josa(hfCoN(d.k), '으로')} 옮겨 준 ${d.n} ${hfNm(s, d.id)}에게서 연락이 왔다. "${v >= 3 ? '덕분에 잘 지내고 있어요. 회사에서도 좋게 봐 주네요.' : v != null && v <= 1 ? '생각보다 쉽지 않네요. 그래도 버텨 보려고요.' : '잘 지내시죠? 저는 이제 좀 적응했어요.'}"`; },
  ch(s, d) {
    const p = U.clamp(0.45 + 0.4 * Math.pow(lv(me(s), 'biz') / 100, 2) + 0.15 * hfP2(s, s.me), 0.05, 0.95), nm = hfNm(s, d.id), f = hfK(hfAct(s));
    return [{ t: d.v ? `빈 ${sfSeatN(d.v)} 자리를 맡겨 달라고 한다` : '빈자리가 있으면 맡겨 달라고 한다', ok: () => !!d.v, h: d.v ? `통할 가능성 ${fmtPct(p)}` : '지금은 빈자리가 없다', f: s => {
      if (!sfStill(s, d.v) || sfQOf(s, d.k, d.v.g, d.v.tk, d.v.top) || !sfRoom(s, f)) return '그 사이 자리가 찼다.'; if (!U.chance(p)) return `${hfCoN(d.k)}에서 아직은 직접 찾아보겠다고 했다.`;
      const q = sfPut(s, Object.assign({}, d.v, { f })); if (q.dp) { wcoPay(s.w.C[d.k], q.dp, true); sfGet(s, f, q.dp, '의뢰 착수금'); }
      if (!hfQ(s) && (hfRk(hfAct(s)) > 1 || sfG(q.g) !== 'hd')) { q.h = s.me; q.n = 0; } return `${hfQn(q)} 의뢰를 따냈다. 마감까지 ${hfMon(s, q)}개월.${hfRepT(hfRep(s, 'rev'))}`; } },
    { t: d.m ? '옮기고 싶어 하는 동료를 소개받는다' : '소개받을 동료가 있는지 묻는다', ok: () => !!d.m, h: d.m ? hfNm(s, d.m) : '지금은 마땅한 사람이 없다', f: s => { const x = hfKnow(s, d.m, 12); return x ? `${josa(nm, '이가')} ${hfCoN(d.k)} ${josa(x.name, '을를')} 소개해 줬다.` : ''; } },
    { t: '안부를 나눈다', f: s => { const x = hfKnow(s, d.id, 6); return `${josa(nm, '과와')} 안부를 나눴다.${x ? ` (${relWord(x)})` : ''}`; } }];
  },
});

// ── 팀장: 팀원이 올린 후보 ──
function hfRevGo(s, t, f, m) {
  const L = sfQs(s, f).filter(q => q.k !== 'me' && q.g !== 'ceo' && q.h && q.h !== s.me && m <= q.due && wcoTeam(s, s.w.C[f], 'hf').includes(q.h) && sfStill(s, q) && wcoStRoom(s, q.k)); if (!L.length || !U.chance(HF.rev)) return false;
  const q = U.pick(L), C = hfList(s, q).slice(0, 2); if (!C.length) return false; t.rvt = s.t + 2; return queueEv(s, 'hf_rev', 0, { i: q.i, h: q.h, L: C }, true);
}
E({
  id: 'hf_rev', cat: '헤드헌터', tag: 'career', bg: 'meeting', title: '팀원의 추천', wide: true,
  cond: s => hfRk(hfMe(s)) === 2,
  init(s, d) { const q = sfB(s).q.find(q => q.i === d.i); d.L = d.L.filter(z => sfZOk(s, z)); d.skip = !q || q.h !== d.h || !d.L.length || !sfStill(s, q) || !!hfQ(s); },
  text(s, d) { const q = sfB(s).q.find(q => q.i === d.i); return q ? `${josa(hfNm(s, d.h), '이가')} ${hfQn(q)} 후보를 올렸다. 회사가 바라는 실력은 ${hfNeed(s, q)} 이상이다.` : ''; },
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat([['now', '지금 자리'], ['sk', '실력'], ['sal', '바라는 월급'], ['kn', '아는 사이']]), '직접 만난다'); },
  ch(s, d) {
    const Q = s => sfB(s).q.find(q => q.i === d.i), q = Q(s), y = calY(s); if (!q) return [{ t: '확인', f: () => '' }]; const hn = hfNm(s, d.h);
    return d.L.map(z => { const r = s.w.P[z.id], a = y - r.by, x = hfKn(s, z.id), w = sfNow(s, z); return { wid: z.id, row: { n: [r.n, r.n], g: [r.g, r.g], a: [a, `${a}세`], now: [w, w], sk: z.r, sal: [z.want, fmtWon(z.want)], kn: x ? [x.aff, relWord(x)] : [-1, '-'] }, t: `${josa(r.n, '을를')} 직접 만난다`, h: `${w} · 실력 ${z.r[1]} · 월급 ${fmtWon(z.want)}`, f: s => { const q = Q(s); if (!q) return ''; q.h = s.me; q.wd = 1; q.n = 0; fireEvent(s, 'hf_meet', { i: q.i, L: [z] }); return `${hn}의 ${hfQn(q)} 의뢰를 직접 맡았다.`; } }; })
      .concat([{ t: `${hn}에게 맡긴다`, f: s => { const q = Q(s); if (!q) return ''; for (const z of d.L) if (sfZOk(s, z) && hfTry(s, q, z, d.h) && sfTake(s, q, z)) { sfDrop(s, q); return `${josa(hn, '이가')} ${josa(hfNm(s, z.id), '을를')} ${josa(hfQn(q), '으로')} 옮겼다.${hfRepT(hfRep(s, 'rev'))}`; } return `${josa(hn, '이가')} 후보를 만났지만 거절당했다.`; } },
        { t: '돌려보낸다', no: 1, f: s => { const q = Q(s); return q ? `${hn}에게 ${hfQn(q)} 후보를 다시 찾게 했다.` : ''; } }]);
  },
});

// ── 본부장: 반년마다 (1월 · 7월 — lead.js ldHdMonth) ──
E({
  id: 'hf_half', cat: '회사', tag: 'career', bg: 'meeting', title: (s, d) => `${d.agN || ''} 본부 회의`,
  cond: s => hfRk(hfMe(s)) === 3,
  init(s, d) {
    const t = hfMe(s), k = hfK(t), c = s.w.C[k]; if (!c || hfRk(t) !== 3) { d.skip = true; return; } const h = d.hs = t.hs || { d: 0, c: 0, f: 0 }, H = HF.half; d.agN = t.agN; d.cur = c.sfd || '';
    d.gv = empRep(s, 'headhunter', t, (U.clamp(h.d / H.d, 0, 1) - H.c * h.c - LD.hd.rv[0]) * LD.hd.rv[1]); d.pay = Math.round(h.f * H.pay / 1e5) * 1e5; if (d.pay) { wcoPay(c, d.pay, true); earn(s, d.pay, '헤드헌터 인센티브', 'headhunter'); } t.hs = { d: 0, c: 0, f: 0 };
  },
  text: (s, d) => `지난 반년 성사 ${d.hs.d}건 · 보증 기간에 떠난 사람 ${d.hs.c}명\n받은 수수료 ${fmtWon(d.hs.f)}\n올해 실적 ${rvG(d.gv)}${d.pay ? ` · 성과급 ${fmtWon(d.pay)}` : ''}\n\n다음 반년에 본부가 주로 맡을 일`,
  ch: (s, d) => Object.keys(HF_DIR).map(x => ({ t: HF_DIR[x][0], h: `${HF_DIR[x][1]}${d.cur === x ? ' · 지금 방침' : ''}`, f: s => { const c = s.w.C[hfK(hfMe(s))]; if (c) c.sfd = x; return `${d.agN} 본부는 다음 반년에 '${HF_DIR[x][0]}' 일을 주로 맡는다. 지난 반년 성사 ${d.hs.d}건 (올해 실적 ${rvG(d.gv)})${d.pay ? ` · 성과급 ${fmtWon(d.pay)}` : ''}.`; } })),
});

// ── 보증 (searchfirm.js sfGrt · sfClaim): ok 넘김 · no 기간 안에 떠남 · up · dn 첫 12월 평가 ──
function hfGrt(s, g, w) {
  if (g.f === SFK) { sfMyGrt(s, g, w); return; } // v408
  if (w === 'no') hfHs(s, g.f, 'c'); if (!g.h || g.h !== s.me || !hfOn(s, g.f)) return; const e = hfRep(s, w), n = `${josa(g.k === 'me' ? `「${coOn(s) ? coT(s).name : ''}」` : hfCoN(g.k), '으로')} 옮겨 준 ${josa(hfNm(s, g.id), '이가')}`;
  addLog(s, `${n} ${w === 'ok' ? '보증 기간을 넘겼다.' : w === 'no' ? '보증 기간 안에 회사를 떠났다.' : w === 'up' ? '첫 평가에서 좋은 점수를 받았다.' : '첫 평가에서 낮은 점수를 받았다.'}${hfRepT(e)}`, 'career');
}

// ════════ 직업 ════════
// 업계 경력: 회사 직원 · 경영은 크게, 그 밖의 업계 일은 조금
function hfXp(s) { let a = 0; for (const c of s.careerLog || []) if (c.from != null && c.to != null && c.to > c.from) a += (c.to - c.from) / 12 * (EMP_N[c.id] || c.id === 'agency' ? HF.xp[0] : c.id === 'tutor' || c.id === 'prof' ? 0 : HF.xp[1]); for (const id of CAREER_IDS) if (id !== 'headhunter' && trackOn(s, id) && s.tracks[id].months > 0) a += s.tracks[id].months / 12 * (EMP_N[id] || id === 'agency' ? HF.xp[0] : HF.xp[1]); return Math.min(HF.xp[2], a) + ((s.tracks.headhunter || {}).everLead ? 3 : 0); }
function hfScore(s) { const p = me(s); return jobMix([[lv(p, 'scout'), JS_], [lv(p, 'pers'), JM_]]) + talB(p.tal.insight, false) + talB(p.tal.verbal, false) + hfXp(s); }
function hfApP(s, ag) { return empP(s, audP(hfScore(s), HF.thr[ag.tier])); }
for (const ag of staffAgs(['sf'], true)) JOB_APPLY.push({
  id: 'headhunter_' + ag.id, co: ag, trk: 'headhunter', g: '🤝 헤드헌터', get n() { return `${ag.n} 헤드헌터 채용`; }, get tag() { return `${TIER_N[ag.tier]} · 월급 ${fmtWon(HF.sal[ag.tier] * 1e4)} + 인센티브${ldTag('headhunter', ag.id)}`; },
  show: s => !trackOn(s, 'headhunter') && age(s) >= 20,
  h: s => `합격 가능성 ${fmtPct(hfApP(s, ag))}${milH(s)} · 결과는 다음 달 · 스카우트와 화술, 업계 경력을 본다`,
  ok: s => !s.army && !agencyContract(s) && !hasQ(s, 'hf_res') && !(s.cd['headhunter_' + ag.id] > s.t),
  why: s => s.army ? '군 복무 중' : agencyContract(s) ? contractWhy(s) : hasQ(s, 'hf_res') ? '결과를 기다리는 중' : '얼마 전에 지원했다 (반년 뒤 다시)',
  cdk: 'headhunter_' + ag.id, run: s => { s.cd['headhunter_' + ag.id] = s.t + 6; queueEv(s, 'hf_res', 1, { ag: ag.id, p: hfApP(s, ag) }); return `${ag.n} 헤드헌터 채용에 지원했다.`; },
});
E({
  id: 'hf_res', cat: '채용', title: '헤드헌터 채용 결과', tag: 'career',
  init(s, d) { d.pass = !AG[d.ag].off && U.chance(d.p); d.lead = d.pass && ldHired(s, 'headhunter', d.ag); d.sal = empStartSal(s, 'headhunter', HF.sal[AG[d.ag].tier] * 1e4, d.lead); },
  text: (s, d) => d.pass ? `${AG[d.ag].n}에 ${ldAs(ldHireN(s, 'headhunter', d))}합격했다! 회사가 제시한 월급은 ${fmtWon(d.sal)}. 사람을 옮기면 수수료의 ${pctN(SF.inc[d.lead ? 1 : 0])}를 인센티브로 받는다.${d.lead ? '\n\n그동안의 경력을 보고 처음부터 팀장 자리를 맡긴다.' : ''}` : `${AG[d.ag].n} 헤드헌터 채용에 떨어졌다.`,
  ch: (s, d) => d.pass ? [
    { t: '입사 조건을 들어 본다', ok: s => !agencyContract(s), h: agencyContract(s) ? contractWhy(s) : '월급을 협상할 수 있다', f: s => startNego(s, { kind: 'headhunter', ag: d.ag, agN: AG[d.ag].n, sal: d.sal, lead: d.lead, lev: U.clamp((d.p - 0.5) * 0.8 + 0.3, 0.05, 0.8) }) },
    { t: '거절한다', no: 1, f: () => '입사 제안을 거절했다.' },
  ] : [{ t: '확인', f: () => `${AG[d.ag].n} 헤드헌터 채용에 떨어졌다.` }],
});
function startHf(s, d) {
  const ag = AG[d.ag], tag = learnMe(s, 'scout') + learnMe(s, 'pers', null, true), old = s.tracks.headhunter || {}, lead = ldJoin(s, 'headhunter', d, d.ag);
  const t = s.tracks.headhunter = { st: 'active', ag: d.ag, agN: ag.n, tier: ag.tier, months: 0, ...rvNew(s, 'headhunter', lead), lead, jr: ldJrHire(s, 'headhunter') ? 1 : 0, everLead: !!old.everLead || lead, everHd: !!old.everHd || !!old.hd || !!d.hd, sal: d.sal, salBase: d.sal, salBase0: lead ? Math.round(d.sal / leadRaise('headhunter') / 1e5) * 1e5 : d.sal, md: old.md || 'free', nx: s.t + 1, done: old.done || 0, inc: old.inc || 0, iy: old.iy || null, pl: old.pl || [] };
  if (d.hd) t.hd = d.hd; // 본부장으로 온다 (lead.js scTake)
  ldMeFix(s, 'headhunter', t); const b = hfBoss(s, t);
  if (!d.hd) milestone(s, `${age(s)}세에 ${ag.n} ${lead ? '헤드헌터 팀장으로 들어갔다' : '헤드헌터가 되었다'}.`);
  return `${ag.n}에 ${ldAs(ldRkN(t))}입사했다. 월급 ${fmtWon(d.sal)}.${b ? ` ${hfBossN(s, t, b)} 밑에서 일한다.` : ''}` + tag;
}
NEGO.headhunter = empNego('headhunter', startHf);
// 지켜보는 사람 (보증 기간)
function hfWatch(s) { const m = ldCal(s), B = s.w && s.w.shf; return B ? B.g.filter(g => g.h === s.me && !g.ok && g.end >= m) : []; }
function hfNow(s) { const q = hfQ(s); return [q ? { k: '맡은 의뢰', big: hfQn(q), sub: hfMon(s, q) ? `마감까지 ${hfMon(s, q)}개월` : '이달이 마감' } : null]; }
CAREERS.headhunter = {
  n: '헤드헌터', ic: '🤝',
  desc: '서치펌 스태프. 회사의 의뢰를 받아 업계에서 맞는 경력자를 찾고, 비밀리에 만나 설득해 옮긴다. 기본급은 낮고, 사람을 옮길 때마다 수수료의 일부를 인센티브로 받는다.',
  act: { n: '헤드헌터 업무 (후보 찾기 · 만나기)', ic: '🤝', g: '직업 활동', eff: [['스카우트 · 화술', '↑↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) { return t.st !== 'active' ? (t.endNote || '') : `${t.agN} ${ldRkN(t)} · 성사 ${t.done || 0}건 · 업무 평가 ${Math.round(rvEv(t))} · 월급 ${fmtWon(t.sal)}`; },
  short(s, t) { return `${t.agN} 헤드헌터`; },
  title(s, t) { return t.done ? (t.done >= 30 ? '업계가 먼저 찾는 헤드헌터' : '헤드헌터') : null; },
  contract(s, t) { return t.st === 'active' ? `${t.agN} (헤드헌터)` : ''; },
  emp: true,
  cLeft: () => null,
  mainSk() { return 'scout'; },
  info(s, t) {
    const p = me(s), b = hfBoss(s, t), c = s.w && s.w.C && s.w.C[hfK(t)], q = hfQ(s), W = hfWatch(s), m = ldCal(s), up = b || (c && c.ceo && wcoAlive(s, c.ceo) ? c.ceo : null), y = calY(s);
    return [['회사', `${t.agN} (${TIER_N[t.tier]} 서치펌)`], ['직급', ldRkN(t)], ['월급', fmtWon(t.sal)], ['인센티브', `수수료의 ${pctN(SF.inc[hfRk(t) > 1 ? 1 : 0])} · 올해 ${fmtWon(t.iy && t.iy[0] === y ? t.iy[1] : 0)}`], ['내 실력', ['scout', 'pers', 'biz'].filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')], ...rvRows('headhunter', t),
      ['성사', `${t.done || 0}건`], ['맡은 의뢰', q ? `${hfQn(q)} · ${hfMon(s, q) ? `마감까지 ${hfMon(s, q)}개월` : '이달이 마감'}` : '없음'], up ? Object.assign([up === (c || {}).ceo ? '대표' : hfBossN(s, t, up).split(' ').pop(), hfNm(s, up)], { tab: 'org' }) : null,
      W.length ? { h: '보증 기간', items: W.map(g => `${hfNm(s, g.id)} · ${g.k === 'me' ? '' : hfCoN(g.k) + ' '}${sfSeatN(g)} · ${g.end - m + 1}개월 남음`) } : null].filter(Boolean);
  },
  actions(s, t) { return t.st === 'active' ? [{ t: '회사 그만두기', h: '스태프 계약이라 위약금은 없다', ok: true, danger: true, confirm: '정말 회사를 그만둘까요?', run: s => leaveEmp(s, 'headhunter', '퇴사') }] : []; },
  //   켜 두는 일: 탐색 방향 (둘 가운데 하나는 늘 켜져 있다)
  picks(s, t) { return t.st === 'active' ? [['쉬던 경력자 위주로 찾기', 'free'], ['현직자 위주로 찾기', 'work']].map(([n, m]) => { const on = (t.md || 'free') === m; return { t: `🔎 ${n}`, sw: true, on, tag: on ? '켜 둠' : '', btn: on ? '끄기' : '켜기', ok: true, run: () => { t.md = (t.md || 'free') === 'free' ? 'work' : 'free'; return t.md === 'work' ? '현직자를 위주로 찾기로 했다.' : '쉬던 경력자를 위주로 찾기로 했다.'; } }; }) : []; },
  monthly(s, t) {
    if (t.st !== 'active') return;
    t.months++; empMonth(s, 'headhunter', t); earn(s, t.sal, '월급', 'headhunter');
    const n = slotsOn(s, 'c_headhunter'), p = me(s);
    if (!n) return; // 자숙 · 출산으로 쉬는 달 (맡은 의뢰는 hfStep이 팀에 넘긴다)
    t.wk = s.t; practice(s, p, 'scout', 0.8 * n, 1); practice(s, p, 'pers', 0.7 * n, 1); useSkill(s, p, 'biz', 0.2 * n); addStress(s, 2);
  },
};
{ // 본부장인 동안 (lead.js ldHdWrap) — 서치펌 본부장은 큰 의뢰도 맡으니 탐색 방향 · 의뢰 줄은 그대로
  const C = CAREERS.headhunter, P = C.picks, I0 = C.info; ldHdWrap('headhunter'); const M = C.monthly, I = C.info;
  C.monthly = (s, t) => { M(s, t); if (t.hd && t.st === 'active' && slotsOn(s, 'c_headhunter')) t.wk = s.t; }; C.picks = P;
  C.info = (s, t) => { const L = I(s, t); if (!t.hd || t.st !== 'active') return L; const c = s.w.C[hfK(t)], D = c && HF_DIR[c.sfd]; return L.concat(D ? [['주로 맡는 일', D[0]]] : [], I0.call(C, s, t).filter(e => ['인센티브', '성사', '맡은 의뢰'].includes(e[0]) || e.h === '보증 기간')); };
}
// 백과사전 (직업 → 헤드헌터 — ui.js dxBox)
const HF_SD = [
  ['의뢰와 탐색 방향', `서치펌에 들어온 실제 의뢰를 한 번에 하나씩 맡는다. 팀원은 스태프 · 팀장 자리를, 팀장과 본부장은 본부장 · 대표 자리까지 맡는다. 행동 탭에서 '쉬던 경력자 위주'와 '현직자 위주' 가운데 하나를 켜 둔다. 쉬던 경력자는 옮기기 쉽고, 현직자는 거절이 잦은 대신 월급이 높아 인센티브가 크다. 아는 사람은 후보에 더 자주 오른다. 자숙이나 출산으로 일을 쉬면 맡은 의뢰는 다른 헤드헌터가 이어받는다`],
  ['추천', `후보 표에서 한두 명을 골라 팀장에게 추천한다. 실력은 폭으로 보이고, 스카우트와 서치펌 평판이 높을수록 폭이 좁다. 팀장도 자기 눈으로 다시 보고, 회사가 바라는 실력에 못 미치면 돌려보낸다. 바라는 월급이 실력에 비해 비싸면 더 깐깐하게 본다. 추천 창은 의뢰마다 한 번 뜨고, 다시 찾는 달에는 켜 둔 방향대로 저절로 추천한다. 마음에 드는 사람이 없다고 하면 다음 달에 새로 찾은 후보로 다시 뜬다`],
  ['접촉과 월급 조율', `팀장이 직접 만나거나, 플레이어에게 직접 만나 보라고 한다 (대리 · 화술이 높을 때 · 아는 사람일 때 잦다). 말은 그 사람의 형편에 맞아야 통한다: 월급이 크게 오르면 월급 · 더 높은 자리나 더 큰 회사이거나 같은 자리에 오래 있었으면 성장 · 불만이 있거나 회사 형편이 나쁘면 답답한 점. 성격에 따라 잘 듣는 말이 다르다. 월급은 의뢰한 회사가 받아들여야 하고, 사업 실력이 높을수록 잘 통한다`],
  ['인센티브와 보증', `기본급은 소형 ${HF.sal[1]} · 중형 ${HF.sal[2]} · 대형 ${HF.sal[3]}만 원. 사람을 옮기면 수수료의 ${pctN(SF.inc[0])}, 팀장 · 본부장은 ${pctN(SF.inc[1])}를 받는다. 옮겨 준 사람이 보증 기간 (소형 ${SF.grt[1]} · 중형 ${SF.grt[2]} · 대형 ${SF.grt[3]}개월)을 넘기거나 첫 평가가 좋으면 올해 실적이 오르고, 그 안에 떠나면 크게 내린다`],
  ['팀장과 본부장', '팀장은 고른 사람을 바로 만나고, 맡은 의뢰가 없을 때 팀원이 올린 후보를 보고 직접 만날지 맡길지 정한다. 본부장은 대형 서치펌에만 있다. 반년마다 성사한 수와 보증 기간에 떠난 사람 수로 실적과 성과급을 받고, 본부가 주로 맡을 일을 정한다. 정한 쪽 의뢰가 더 많이 들어온다'],
];
