// ───── v406 (14-9): 서치펌 (기획-v406.md) ─────
// 사용자 (2026-12-16 직원 개편 원본): 의뢰 → 탐색 → 비밀 접촉 → 선택 → 수수료 15~25% · 보증 3~6개월 · "30대부터는 이직 위주(경력직)-나중에 서치펌으로 데려올 때가 많도록" · "나온 사람이 서치펌 쪽에서 다른 일자리를 구하든지"
// 사용자 (2026-12-23): 서치펌이 내 직원을 접촉하면 "그냥 서치펌에서 접촉한 것 같다는 얘기만 해"
//   서치펌은 세계 회사 (data.js AGENCIES kind 'sf' — 대표 · 헤드헌터 팀장 c.hf · 헤드헌터 c.hfx · 대형은 본부장). 평가 · 이직 · 승진 · 돈 · 흥망은 다른 세계 회사와 같은 길 (worldco.js · lead.js · review.js)
//   기록 s.w.shf { n 번호, q 진행 중인 의뢰, g 성사 뒤 지켜보는 사람 }. 시각은 모두 달력 달 (lead.js ldCal — 자녀에게 넘겨도 이어진다)
//     q { i 번호, k 의뢰한 회사 열쇠 | 'me', g 자리, top, tk 트레이너 분야 | 'mgr', f 서치펌 열쇠, h 담당, at 맡긴 달, due 마감, dp 착수금, fr 수수료 없는 다시 추천 } — 내 회사는 cf 분야 · job · lv 눈높이 · mx 월급 한도 · dv 본부
//     g { id, k, g, tk, f, h, fee, at, end 보증이 끝나는 달, ok 보증 끝남, ev 첫 12월 평가를 봄 } — 내 회사는 cf · job
//   서치펌 기록: c.dl2 최근 성사 [해, 달, 자리, 데려간 회사, 이름] · c.dn { 해: 성사 수 }. 의뢰하는 회사: c.sfn { 자리: 맡길지 정한 달 } (한 빈자리에 한 번만 정한다)
//   세계 회사의 의뢰는 다음 달부터 마감까지 달마다 찾고 (sfTry), 내 회사는 마감 달에 명단을 받는다 (sf_list). 후보는 그 달 세계에 실제로 있는 사람 — 바로 묻고 바로 옮긴다 (한 사람이 두 의뢰에 걸리지 않는다). 옮기기는 lead.js ldGo · ldIn 하나
// SF: fee 수수료 (첫 해 연봉의 몫) · grt 보증 달 · dep 착수금 (수수료 어림의 몫 — 대형이거나 대표 의뢰) · back 보증에 걸리면 돌려주는 몫 · ask 세계 회사가 맡길 확률 [크기]
//   due 마감 · cap 한 사람이 맡는 의뢰 · min 최소 인원 · s 서치펌의 힘 [평판², 담당 스카우트², 특색] · n 살펴보는 사람 [앞, + × 힘] · err 실력을 잘못 보는 폭
//   yes 갈 마음에 더하는 값 [설득², 월급이 오르는 만큼의 끝, 이만큼 오르면 끝, 일 없는 사람] · want 바라는 월급 [바탕, 만족, 승진] · max 회사가 주는 끝 (그 자리 기준 월급의 배) · inc 인센티브 [팀원, 팀장]
//   rep 평판 [보증을 넘김, 보증에 걸림, 첫 평가가 높음, 낮음]. 모두 첫 어림 — 14-11에서 맞춤
const SF = {
  on: 1, fee: [0, 0.15, 0.2, 0.25], grt: [0, 3, 4, 6], dep: 0.1, back: 0.5,
  ask: { top: [0, 0.6, 0.85, 0.95], mem: [0, 0.4, 0.75, 0.9], ceo: [0, 0.35, 0.65, 0.9] },
  due: [2, 3], cap: 4, min: [0, 1, 2, 3], s: [0.45, 0.55, 0.08], n: [3, 3], err: 12,
  yes: [0.25, 0.28, 0.4, 0.85], want: [1.08, 0.12, 0.08], max: 1.5, inc: [0.1, 0.15], rep: [0.6, -2.5, 0.5, -0.8], keep: 6,
  size: [null, [0, 2, 1.1, 0.35], [0, 0.6, 1.3, 0.9], [0, 0.1, 0.8, 1.9]], // 서치펌 크기마다 의뢰하는 회사 크기의 무게
};
const SF_JOB = { mk: 'mkt', hh: 'cast', al: 'anr', tr: 'trainer', hd: 'mkt', hf: 'hf', xp: 'prod', xe: 'edit' };
function sfG(g) { return g === 'ceo' ? 'ceo' : ldB(g); } // 자리의 갈래 (ldB는 앞 두 글자만 — 'ceo'가 'ce'가 된다)
function sfOn(s) { return !!SF.on && wcoOn(s); }
function sfB(s) { return s.w.shf = s.w.shf || { n: 0, q: [], g: [] }; }
// v408: 내 서치펌 (company.js 분야 'sf' — 기획-v408.md). 의뢰 · 보증의 서치펌 열쇠는 SFK. 세계 서치펌과 같은 함수를 쓰고, 회사 기록을 읽고 쓰는 곳만 아래에서 가른다
//   읽기 sfFs 자리 { o, n, t, kd, mk } · sfFc 기록 { m 돈, r 평판, hd · hf · ceo 사람, sfd 방침 } · sfFt 헤드헌터 번호들 / 쓰기 sfFw (dn 해마다 성사 · dl2 최근 성사 · 방침 — 내 것은 t.f.sf) · sfGet · sfOut 돈
const SFK = 'my:sf';
function sfMyF(s) { return coOn(s) && coT(s).f && coT(s).f.sf || null; }
function sfFs(s, f) { if (f !== SFK) return wcoSlot(f); const t = coT(s), k = t.hire ? wcoKeyOf(t.name) : null, h = k && wcoSlot(k); return { o: { con: h && h.kd === 'sf' ? h.o.con : '' }, n: coFName(t, 'sf'), t: t.f.sf.tier, kd: 'sf', mk: 'kr' }; }
function sfFc(s, f) { if (f !== SFK) return s.w.C[f]; const t = coT(s), F = t.f.sf, C = coCeo(t, 'sf'), T = coTms(s, t, 'sf', 'hf').find(y => y.H), d = dvF(t, 'sf') ? F.dvs.map(d => dvHd(s, t, 'sf', d.id)).find(Boolean) : null; return { m: F.money || 0, r: F.rep || 0, hf: T ? T.H.id : null, hd: d ? d.id : null, ceo: C ? C.id : null, sfd: F.sfd }; }
function sfFt(s, f) { return f === SFK ? coStaff(s, 'hf', 'sf').filter(x => x.alive !== false && s.w.P[x.id]).map(x => x.id) : wcoTeam(s, s.w.C[f], 'hf'); }
function sfFw(s, f) { return f === SFK ? sfMyF(s) : s.w.C[f]; }
function sfGet(s, f, v, lab) { if (f === SFK) coIn(coT(s), v, lab, 'sf'); else wcoGet(s.w.C[f], v, true, 'sf'); }
function sfOut(s, f, v, lab) { if (f === SFK) coOut(coT(s), v, lab, 'sf'); else wcoPay(s.w.C[f], v, true); }
// 플레이어가 의뢰를 직접 맡을 수 있나 (CEO에게 맡겼거나 · 군 복무 · 자숙 · 출산 · 다른 서치펌에 다니는 동안은 아니다)
function sfDirOk(s) { return !!sfMyF(s) && !coCeo(coT(s), 'sf') && !s.army && !s.hiatus && !matRest(s) && !hfMe(s) && slotsOn(s, 'c_agency') > 0; }
function sfIs(s, k) { if (k === SFK) return !!sfMyF(s); const sl = k && s.w.C[k] && wcoSlot(k); return !!sl && sl.kd === 'sf' && !sl.o.off && !wcoMine(s, k); }
function sfCos(s) { return Object.keys(s.w.C).filter(k => sfIs(s, k)); }
function sfQs(s, k) { return s.w.shf ? s.w.shf.q.filter(q => q.f === k) : []; }
function sfNeed(s, k, sl) { return Math.max(SF.min[sl.t], Math.ceil(sfQs(s, k).length / (SF.cap * wcoRsWk(s, k)) - 1e-9)); } // v483
// v407: 헤드헌터 수 (플레이어도 일손)
function sfHn(s, k) { return wcoTeam(s, s.w.C[k], 'hf').length + (wcoMeHf(s, k) ? 1 : 0); }
// 헤드헌터 팀의 힘 (마케팅 팀 wcoMkLv와 같은 식: 팀장 80% + 팀원 10%씩. 플레이어가 팀장이면 그 몫은 플레이어의 스카우트)
function sfTeamCv(s, c, k) { const V = wcoTeam(s, c, 'hf').map(id => wcoLv(s, id, 'scout')); if (!c.hf) V.sort((a, b) => b - a); if (k && wcoMeHf(s, k) === 2) V.unshift(lv(me(s), 'scout')); if (!V.length) return 0; return coHHc(Math.min(100, 0.8 * V[0] + 0.1 * V.slice(1).reduce((a, v) => a + v, 0))); }
// 헤드헌터는 설득도 한다 (없으면 사람 보는 눈에 맞춰 — npc.js msPersUp과 같은 꼴)
function sfPersUp(s, r) {
  if (!r || !r.sk || r.sk.pers || !r.tl) return;
  const x = s.people[r.id], L = Math.max(1, Math.round(r.sk.scout ? r.sk.scout[0] : 20) - U.int(0, 14));
  if (x && x.alive !== false) { if (!has(x, 'pers')) learnSkill(s, x, 'pers', L); r.sk.pers = [x.sk.pers.lv, x.sk.pers.pot]; return; }
  r.sk.pers = [L, Math.max(L, rollPot({ tal: wTalR(s, r), by: r.by }, 'pers'))];
}
function sfDealN(c, y) { return c.dn ? (c.dn[y] || 0) + (c.dn[y - 1] || 0) : 0; }

// ── 특색 (맡는 일감의 갈래) ──
const SF_CON = {
  '경영진 전담': (b, top) => b === 'ceo' || b === 'hd' ? 3 : top ? 1.5 : 0.7,
  '음악과 배우': (b, top, kd) => ['music', 'vtuber', 'actor'].includes(kd) ? 1.7 : 0.5,
  '콘텐츠와 마케팅': (b, top, kd) => ['mcn', 'prod', 'ani', 'cp'].includes(kd) || b === 'mk' ? 1.7 : 0.5,
  '중소형 회사 실무자': (b, top, kd, t) => t <= 2 && b !== 'ceo' && b !== 'hd' ? 1.7 : 0.6,
  '회사를 나온 경력자': (b, top) => b === 'ceo' || b === 'hd' ? 0.5 : 1.3,
};
function sfConM(con, b, top, sl) { const f = SF_CON[con]; return f ? f(b, top, sl.kd, sl.t) : 1; }
// 새로 생기는 서치펌의 특색 (game.js coOpen1): 지금 가장 드문 것
function sfConPick(L) { const N = {}; for (const c in SF_CON) N[c] = 0; for (const x of L) if (x.o && x.o.kind === 'sf' && !x.o.off && N[x.o.con] != null) N[x.o.con]++; const m = Math.min(...Object.values(N)); return U.pick(Object.keys(N).filter(c => N[c] === m)); }

// ── 의뢰하는 쪽 ──
//   V: 내 회사 (lead.js ldCands의 V와 같은 꼴 + f 분야). 세계 회사면 null
function sfSl(q, V) { return V ? V.sl : wcoSlot(q.k); }
function sfF(q, V) { return V ? V.f : WCO_MF[wcoSlot(q.k).kd] || 'music'; }
function sfJob(b, tk) { return b === 'tr' ? tk === 'mgr' ? 'tmgr' : 'trainer' : SF_JOB[b]; }
// 그 자리의 기준 월급 (실력 v)
function sfPay(b, tk, f, v, t) { return b === 'ceo' ? ceoPay(t, v, f) : coStaffSal(sfJob(b, tk), f, v) * (b === 'hd' ? LD.hd.wc : 1); }
// 세계 회사가 맡길 수 있나 (한국 · 돈이 붙는 회사 · 빚 · 긴축이 아님. 서치펌은 제 사람을 직접 구한다)
function sfCan(s, k) { const sl = wcoSlot(k), c = s.w.C[k]; return sfOn(s) && !!c && !!sl && sl.kd !== 'sf' && (sl.mk || 'kr') === 'kr' && wcoMoneyOK(sl) && c.m != null && !wcoMine(s, k) && wcoStFw(s, k, c, sl) != null; }
function sfQOf(s, k, g, tk, top) { return s.w.shf ? s.w.shf.q.find(q => q.k === k && q.g === g && !q.top === !top && (q.tk || '') === (tk || '')) || null : null; } // 팀장 자리와 그 팀 팀원은 g가 같다 — top으로 가른다
// 어느 서치펌에: 평판 · 크기 · 특색. 일손이 다 찬 곳은 빼고
function sfRoom(s, f) { if (f === SFK) return sfMyRoom(s); return s.w.C[f].m != null && sfQs(s, f).length < Math.floor(SF.cap * wcoRsE(s, f, Math.max(1, sfHn(s, f)), wcoTeam(s, s.w.C[f], 'hf')) + 1e-9); } // v483
//   ck: 의뢰하는 세계 회사 (줄 때만 내 서치펌도 후보 — 내 회사의 의뢰와 접촉은 내 서치펌이 맡지 않는다)
function sfPick(s, sl, b, top, ck) {
  const L = sfCos(s).filter(f => sfRoom(s, f)); if (ck && sfMyF(s) && sfMyRoom(s)) L.push(SFK); if (!L.length) return null;
  return U.wpick(L, f => { if (f === SFK) return sfMyW(s, sl, b, top, ck); const o = wcoSlot(f), r = s.w.C[f].r / 100, D = s.w.C[f].sfd; return (0.5 + 1.2 * r * r) * SF.size[o.t][sl.t] * sfConM(o.o.con, b, top, sl) * (D ? hfDirM(D, b, top, sl.kd) : 1) * (b === 'ceo' || b === 'hd' ? coRsSf(s, f, 'ex') : 1); /* v483: 임원 인재 풀 */ }); // v407: sfd 본부장인 플레이어가 정한 방침
}
// 담당: 대표 · 본부장 의뢰는 본부장이나 팀장이, 그 밖에는 가장 적게 맡은 사람이. 헤드헌터가 없으면 대표가 직접
function sfH(s, f, b) {
  const c = sfFc(s, f), T = sfFt(s, f), n = id => sfQs(s, f).filter(q => q.h === id).length;
  if (b === 'ceo' || b === 'hd') { const h = [c.hd, c.hf].find(id => id && wcoAlive(s, id) && (f !== SFK || b === 'ceo' || n(id) < sfCapX(s, id) /* v408 켄고 검수: 내 서치펌은 꽉 찬 사람 대신 다음 사람 */)); if (h) return h; }
  const T1 = f === SFK ? T.filter(id => n(id) < sfCapX(s, id)) : T; // 내 서치펌은 한 사람 한도 (sfco.js sfCapX)를 넘겨 맡기지 않는다 (켄고 검수)
  return T1.sort((a, z) => n(a) - n(z))[0] || (c.ceo && wcoAlive(s, c.ceo) ? c.ceo : f === SFK && sfDirOk(s) && !hfQ(s) ? s.me : null);
}
function sfHOk(s, q) { if (q.h && q.h === s.me) return hfOn(s, q.f); /* v407: 플레이어 (headhunter.js) */ const c = sfFc(s, q.f); return !!q.h && wcoAlive(s, q.h) && (sfFt(s, q.f).includes(q.h) || c.hd === q.h || c.ceo === q.h); }
// 서치펌의 힘 (0~1)
function sfS(s, q, V) { const c = sfFc(s, q.f), h = q.h ? wcoLv(s, q.h, 'scout') / 100 : 0.1, W = SF.s; return U.clamp(W[0] * c.r * c.r / 1e4 + W[1] * h * h + (sfConM(sfFs(s, q.f).o.con, sfG(q.g), q.top, sfSl(q, V)) > 1.25 ? W[2] : 0) + (c.sfd && hfDirM(c.sfd, sfG(q.g), q.top, sfSl(q, V).kd) > 1 ? W[2] : 0), 0, 1); }
function sfPers(s, q) { const v = q.h ? wcoLv(s, q.h, 'pers') / 100 : 0; return v * v; }
// 그 의뢰의 수수료 어림 (그 자리 기준 실력의 월급으로)
function sfEst(s, o, V) { const b = sfG(o.g); return sfPay(b, o.tk, sfF(o, V), Math.max(5, b === 'ceo' ? WCO_J.ceo.L[sfSl(o, V).t] : ldNeed(s, o.k, o.g, o.top, V) + LD.sc.gap), sfSl(o, V).t) * 12 * SF.fee[sfFs(s, o.f).t]; }
// 의뢰를 넣는다 (착수금은 대형이거나 대표 의뢰일 때 — 그 자리 기준 실력의 월급으로 어림). 돈은 부르는 쪽이 낸다
function sfPut(s, o, V) {
  const B = sfB(s), b = sfG(o.g), t = sfFs(s, o.f).t, m = ldCal(s), q = Object.assign({ i: ++B.n, at: m, due: m + SF.due[o.top ? 1 : 0] }, o);
  q.h = sfH(s, o.f, b); if (!o.fr && (t === 3 || b === 'ceo')) q.dp = Math.round(sfEst(s, o, V) * SF.dep / 1e5) * 1e5;
  B.q.push(q); if (q.f === SFK) sfMyNew(s, q); return q;
}
function sfDrop(s, q) { const B = sfB(s), i = B.q.indexOf(q); if (i >= 0) B.q.splice(i, 1); }
// 세계 회사: 이 빈자리를 맡겨 두었나 · 지금 맡기나 → 서치펌이 찾는 중이면 true (lead.js ldSeek · worldco.js wcoStMonth · walbum.js waStkMonth)
function sfAsk(s, k, g, top, tk) {
  if (sfQOf(s, k, g, tk, top)) return true;
  if (!sfCan(s, k) || !top && ldMeHd(s, k)) return false; // 플레이어가 본부장이면 팀원은 지금처럼 직접 고른다 (lead.js hd_hire)
  const c = s.w.C[k], sl = wcoSlot(k), key = (top ? '' : '+') + g + (tk ? ':' + tk : ''), N = c.sfn = c.sfn || {};
  if (N[key] != null || top && !sfStill(s, { k, g, top }) /* v408: 정원이 다 찬 A&R 팀의 팀장 자리는 밖에서 올 수 없다 (갈 수 없는 의뢰가 한 달 떴다 사라졌다) */) return false;
  N[key] = ldCal(s);
  if (!U.chance(SF.ask[top ? 'top' : 'mem'][sl.t])) return false;
  const f = sfPick(s, sl, sfG(g), top, k); if (!f) return false;
  const q = sfPut(s, Object.assign({ k, g, f }, top ? { top: 1 } : {}, tk ? { tk } : {})); if (q.dp) { wcoPay(c, q.dp, true); sfGet(s, f, q.dp, '의뢰 착수금'); }
  return true;
}
// 그 자리가 아직 비어 있나 (g 자리 · top · tk)
function sfStill(s, q) {
  const c = s.w.C[q.k], sl = wcoSlot(q.k); if (!c || !sl || sl.o.off || wcoMine(s, q.k)) return false;
  if (q.g === 'ceo') return !c.ceo;
  if (q.top) return ldSlots(q.k, sfG(q.g)).includes(q.g) && !ldTop(s, q.k, q.g) && !ldHold(s, q.k, q.g) && !(sfG(q.g) === 'al' && warIds(s, q.k).length + (warMe(s, q.k) ? 1 : 0) >= (WAR.n[sl.t] || 0));
  if (q.g === 'al') return (c.anr || []).some((id, i) => !id && i) && warIds(s, q.k).length + (warMe(s, q.k) ? 1 : 0) < (WAR.n[sl.t] || 0);
  return wcoStNeed(s, q.k, c, sl).some(w => q.tk === 'mgr' ? w[0] === 'xt' : w[0] === q.g && (w[2] || '') === (q.tk || ''));
}
// 찬 자리의 표시를 지운다 (worldco.js wcoStMonth 맨 앞)
function sfTidy(s, k, c) { if (!c.sfn) return; for (const key in c.sfn) { const m = key[0] === '+', [g, tk] = (m ? key.slice(1) : key).split(':'); if (!sfStill(s, { k, g, tk, top: !m })) delete c.sfn[key]; } if (!Object.keys(c.sfn).length) delete c.sfn; }

// ── 후보 ──
//   일이 없는 사람 가운데 같은 일을 해 본 사람 (나온 지 두 해 안이면 먼저) · 업계 명단의 서른 살 넘은 사람 → [기록, 실력, 나온 지 얼마 안 됨]
let SF_PC = null;
function sfPool(s) { if (!SF_PC || SF_PC.t !== s.t || SF_PC.w !== s.w) SF_PC = { t: s.t, w: s.w, L: wcoPool(s, calY(s)).kr }; return SF_PC.L; }
function sfFree(s, q, V, need) {
  const b = sfG(q.g), y = calY(s), c = V ? V.c : s.w.C[q.k], sl = sfSl(q, V), re = b === 'ceo' || b === 'hd' ? /(본부장|대표)$/ : b === 'xp' ? /프로듀서$/ : b === 'xe' ? /(편집자|편집팀장)$/ : LD_JN[b], did = r => (r.th || []).some(e => e[1] - e[0] >= 1 && (b === 'tr' && q.tk !== 'mgr' ? e.length === 4 && e[2] !== '학원 강사' : re && re.test(e[4] || ''))), kn = q.h && q.h === s.me ? hfKnFree(s) : [], rec = r => !!r.st && (r.th || []).some(e => y - e[1] <= 2);
  if (b === 'tr' && !q.tk) return []; // 트레이닝 팀장은 지금 가르치는 사람 가운데
  let L, v;
  if (b === 'tr' && q.tk !== 'mgr') { v = r => tpTeach(r, q.tk); L = tpTrFind(s, q.tk, need + 12, y, 'kr', c.nr, TP.trx, false, true).concat(kn.filter(r => r.sk[teachSk(q.tk)] && r.sk.edu)).filter(r => !r.wj && (did(r) || y - r.by >= 30)); }
  else {
    const J = WCO_J[b === 'tr' ? 'xt' : b === 'al' && !q.top ? 'am' : b]; v = b === 'tr' ? r => cuMgV(sl.kd, z => r.sk[z] ? r.sk[z][0] : 0) : b === 'al' ? r => warLv(s, r.id) : r => r.sk[J.k] ? r.sk[J.k][0] : 0;
    L = sfPool(s).filter(r => wcoFree(s, r)).concat(kn).filter(r => r.sk[J.k] && y - r.by <= J.a[1] && y - r.by >= (b === 'ceo' || b === 'hd' ? J.a[0] : 26) && did(r)); for (const j of J.ms) if ('mshxk'.includes(j) || b === 'xp') L = L.concat(wPosMs(s, j, Math.max(30, b === 'ceo' || b === 'hd' ? J.a[0] : 30), J.a[1], 'co').filter(r => !r.ps && r.sk[J.k])); L = L.filter(r => !kidNoSeat(s, r, J, sl)); // v468
  }
  return L.filter(r => v(r) >= need && wcoNrOk(c, r, y) && !ldNo(s, r)).map(r => [r, v(r), rec(r)]);
}
// 지금 월급
function sfCur(s, e) { const r = s.w.P[e.id], b = sfG(e.g), sl = wcoSlot(e.k); return rvSal(r, sfPay(b, b === 'tr' ? cuIsM(r) ? 'mgr' : r.tk : null, WCO_MF[sl.kd] || 'music', ldSk(s, e.id, e.g), sl.t)); }
// v407: 살펴보는 사람 (갈 마음은 아직 모른다 — 헤드헌터인 플레이어는 여기서 골라 추천한다 — headhunter.js)
//   이달의 명단 (sfCand): 갈 마음이 있는 사람만 [{ id, e 다니는 자리 (없으면 일 없는 사람), sk 실력, est 서치펌이 본 실력, want 바라는 월급, base 그 자리 기준 월급, cur 지금 월급 }] — 거절한 사람은 열두 달 다시 묻지 않는다
//   v453: 후보와 무게 [[후보, 무게], …] (sfCandO — id가 있으면 그 사람만). 명단은 거기서 고른다 (sfCandL), 한 사람은 sfOne
function sfOne(s, q, V, id) { const o = sfCandO(s, q, V, id)[0]; return o ? o[0] : null; }
function sfCandO(s, q, V, id) {
  const b = sfG(q.g), top = !!q.top, S = sfS(s, q, V), sl = sfSl(q, V), f = sfF(q, V), need = b === 'ceo' ? WCO_J.ceo.L[sl.t] - LD.sc.gap + (q.lv || 0) : ldNeed(s, q.k, q.g, top, V) + (q.lv || 0) - (b === 'tr' && !top ? TP.trx - TP.trt : 0) /* 트레이너는 회사가 직접 뽑을 때처럼 조금 모자라는 사람까지 */, con = sfFs(s, q.f).o.con, C = x => U.clamp(x, 0, 1), O = [], MY = q.h && q.h === s.me ? hfW(s) : null; // v407: 플레이어가 맡은 의뢰 — 켜 둔 탐색 방향 · 아는 사람
  const E = b === 'ceo' ? sfCeoCands(s, q, V, need) : b === 'xp' || b === 'xe' ? sfXCands(s, q, V, need) : ldCands(s, q.k, q.g, top, q.tk, V).concat(ldCandsM(s, q.k, q.g, top, q.tk, V)), up = (1 + 1.5 * S) * coRsSf(s, q.f, 'db') /* v481: 인재 데이터베이스 — 자리에 맞는 사람이 더 먼저 */;
  for (const [e, w] of E) {
    if (id && e.id !== id) continue; const t2 = wcoSlot(e.k).t, sk = b === 'ceo' ? wcoLv(s, e.id, 'biz') : (top ? ldTopSk : ldSk)(s, e.id, e.g), pv = b === 'ceo' ? sk : b === 'hd' && sfG(e.g) !== 'hd' ? wcoLv(s, e.id, 'biz') : ldSk(s, e.id, e.g), x = C((sk - need) / 25); if (q.lv && sk < need) continue;
    const r = s.w.P[e.id], cur = sfCur(s, e), base = sfPay(b, q.tk || (b === 'tr' ? r.tk || 'mgr' : null), f, pv, sl.t), want = Math.round(Math.max(base, cur * (SF.want[0] + SF.want[1] * (1 - rvGr(r)) + (top && e.mem || b === 'ceo' ? SF.want[2] : 0))) / 1e4) * 1e4;
    if (want > base * (q.mf || SF.max)) continue;
    O.push([{ id: e.id, e, sk, want, base, cur }, w * (t2 === 3 ? 0.3 + 0.7 * S : t2 === 2 ? 0.65 + 0.35 * S : 1) * (1 + (up - 1) * x) * (con === '회사를 나온 경력자' ? 0.5 : 1)]);
  }
  for (const [r, sk, rec] of sfFree(s, q, V, need)) {
    if (id && r.id !== id) continue;
    const base = Math.round(sfPay(b, q.tk, f, sk, sl.t) / 1e4) * 1e4;
    O.push([{ id: r.id, sk, want: base, base, cur: 0 }, (0.4 + C((sk - need) / 25) * up) * (rec ? 2 : 1) * (con === '회사를 나온 경력자' ? 2.5 : 1)]);
  }
  if (MY) for (const o of O) o[1] *= MY(o[0]);
  return O;
}
// v481: 인재 데이터베이스 — 살펴보는 사람 수. 소수는 의뢰와 달마다 정해 둔 값으로 올리거나 내린다 (다시 열어도 같게)
function sfLookN(s, q, n) { const m = coRsSf(s, q.f, 'db'); return m === 1 ? n : Math.floor(n * m + hashN(`${q.id}:${ldCal(s)}`) % 100 / 100); }
function sfCandL(s, q, V) {
  const O = sfCandO(s, q, V), S = sfS(s, q, V), R = []; for (let n = Math.min(O.length, sfLookN(s, q, SF.n[0] + Math.round(SF.n[1] * S))); n > 0; n--) { const o = U.wpick(O, z => z[1]); O.splice(O.indexOf(o), 1); R.push(o[0]); }
  return R;
}
// 접촉하면 옮길 마음을 먹을 가능성 (v407: 바탕 + 담당의 설득 ps + 월급이 오르는 몫)
function sfYesP(s, q, V, z, ps) {
  const b = sfG(q.g), P = SF.yes; return z.e ? U.clamp((b === 'ceo' ? sfCeoYes(s, z.e, sfSl(q, V)) : ldYesP(s, z.e, q.k, !!q.top, q.g, V)) + P[0] * ps + P[1] * Math.pow(U.clamp((z.want / z.cur - 1) / P[2], 0, 1), 2), 0.03, 0.97) : P[3];
}
function sfNope(s, q, V, z) { if (z.e && !V && sfG(q.g) !== 'ceo') ldNope(s, z.e, q.k); else s.w.P[z.id].sn = ldCal(s); }
function sfCand(s, q, V) {
  const S = sfS(s, q, V), R = sfCandL(s, q, V).filter(z => z.id !== q.tg) /* v453: 지목한 사람은 따로 묻는다 (sfMeTg) */, ps = sfPers(s, q);
  return R.filter(z => {
    if (U.chance(sfYesP(s, q, V, z, ps))) { z.est = U.clamp(z.sk + U.normal(0, SF.err * (1 - S) * coRsSf(s, q.f, 'tt') /* v481 */), 1, 100); return true; }
    sfNope(s, q, V, z); return false;
  });
}

// ── 성사 ──
function sfDealIn(s, q, id, sal, V, nolog) { // 돈 (의뢰한 세계 회사 → 서치펌 → 담당 인센티브) · 기록 · 보증. 내 회사가 낼 돈은 부르는 쪽에서. 돌려주는 값: 성사 때 내는 수수료
  const F = sfFc(s, q.f), W = sfFw(s, q.f), fl = sfFs(s, q.f), m = ldCal(s), y = calY(s), b = sfG(q.g), full = Math.round(sal * 12 * SF.fee[fl.t] / 1e5) * 1e5, fee = q.fr ? 0 : full, pay = Math.max(0, fee - (q.dp || 0));
  if (pay) { if (!V) wcoPay(s.w.C[q.k], pay, true); sfGet(s, q.f, pay, '의뢰 수수료'); }
  if (fee && !(q.f === SFK && (!q.h || q.h === s.me || q.h === F.ceo) /* v408: 대표가 직접 맡은 의뢰 */)) { const my = !!q.h && q.h === s.me, v = fee * SF.inc[(my ? hfRk(hfMe(s)) > 1 : q.f === SFK ? sfMyLead(s, q.h) : q.h && (q.h === F.hf || q.h === F.hd)) ? 1 : 0]; sfOut(s, q.f, v, '헤드헌터 인센티브'); if (my) hfPaid(s, v); else if (q.f === SFK && s.people[q.h]) ernAdd(s, s.people[q.h], v); } // v407: 플레이어의 인센티브
  hfHs(s, q.f, 'd', fee);
  W.dn = W.dn || {}; W.dn[y] = (W.dn[y] || 0) + 1; for (const z in W.dn) if (z < y - 1) delete W.dn[z];
  if (!nolog) { const e = [y, calM(s) + 1, sfSeatN(q), V ? V.sl.n : wcoSlot(q.k).n, id === s.me ? me(s).name : s.w.P[id] ? s.w.P[id].n : '']; if (q.f === SFK) e.push(fee); (W.dl2 = W.dl2 || []).unshift(e); const n = q.f === SFK ? SFY.keep : SF.keep; if (W.dl2.length > n) W.dl2.length = n; }
  if (q.f === SFK) sfMyDid(s, q, id, fee);
  sfB(s).g.push(Object.assign({ id, k: q.k, g: q.g, f: q.f, h: q.h, fee, at: m, end: q.fr ? m : m + SF.grt[fl.t] }, q.top ? { top: 1 } : {}, q.tk ? { tk: q.tk } : {}, id === s.me ? { me: 1 } : {}, q.cf ? { cf: q.cf, mq: sfKeep(q) } : {}));
  return pay;
}
// 자리 이름 (팀장 · 본부장 · 대표 · 팀원)
function sfSeatN(q) { const b = sfG(q.g); return q.nm ? q.nm : b === 'ceo' ? '대표' : q.top ? LD_GN[b] : b === 'tr' ? q.tk === 'mgr' ? WCO_J.xt.n : trFieldN(q.tk) : (WCO_J[b === 'al' ? 'am' : b] || {}).n || LD_TN[b]; }
// 세계 회사의 이달 탐색 → 데려왔으면 true
function sfTry(s, q) {
  //   v453: 플레이어가 추천한 사람부터 (scout.js sf_rec)
  if (q.tg) {
    const z = sfOne(s, q, null, q.tg), nm = (s.w.P[q.tg] || {}).n; delete q.tg;
    if (z && sfZOk(s, z)) { if (U.chance(sfYesP(s, q, null, z, sfPers(s, q)))) { if (!sfClash(s, q, z) && sfTake(s, q, z)) return true; } else { sfNope(s, q, null, z); addLog(s, `추천한 ${josa(nm, '이가')} ${hfQn(q)} 자리를 거절했다.`, 'career'); } }
  }
  const L = sfCand(s, q, null); if (!L.length) return false;
  L.sort((a, b) => (b.est - Math.max(0, b.want / b.base - 1) * 20) - (a.est - Math.max(0, a.want / a.base - 1) * 20));
  if (sfMyF(s) && sfClash(s, q, L[0])) return false; // v408: 내 서치펌과 다른 서치펌이 같은 사람을 두고
  return sfTake(s, q, L[0]);
}
function sfTake(s, q, z) {
  const c = s.w.C[q.k], y = calY(s), r = s.w.P[z.id], b = sfG(q.g), top = !!q.top;
  if (z.e) { if (!ldGo(s, z.id, z.e.k, z.e.g, q.k, q.g, top, b === 'ceo' ? 'ceo' : 'scout')) return false; }
  else { if (r.sj) msEnd(s, r, y); ldIn(s, z.id, q.k, q.g, top, q.tk); }
  if (b !== 'ceo') { const w = Math.round(z.want / 1e4); r.rv = { s: w, s0: w }; c.hm = s.t; }
  sfDealIn(s, q, z.id, z.want, null); return true;
}

// ── 대표 자리 (worldco.js wcoYear — 회사 안에서 못 정했을 때. 지난가을부터 찾은 것으로 보고 그 자리에서 정한다) ──
//   다른 회사의 본부장 (그 회사보다 크거나 같은 곳에서) · 일 없는 사람 가운데 대표 · 본부장을 해 본 사람 · 업계 경영인
function sfCeoCands(s, q, V, need) {
  const y = calY(s), J = WCO_J.ceo, sl = sfSl(q, V), c = V ? V.c : s.w.C[q.k], O = [];
  for (const e of ldLeads(s)) {
    if (sfG(e.g) !== 'hd' || e.k === q.k || ldTop(s, e.k, e.g) !== e.id || !wcoAlive(s, e.id)) continue;
    const l2 = wcoSlot(e.k), r = s.w.P[e.id], x = s.people[e.id], v = wcoLv(s, e.id, 'biz'), a = y - r.by;
    if ((l2.mk || 'kr') !== 'kr' || l2.t < sl.t || a < J.a[0] - 3 || a > J.a[1] || x && x.co || kidNoK(s, e.id, sl, 'ceo') /* v468 */ || ldNo(s, r) || !wcoNrOk(c, r, y) || ldYrs(s, e.id, e.g) < LD.sc.yr || v < need) continue;
    const p = ldPerf(s, e.k, e.g); O.push([e, (0.5 + 2 * p * p) * (l2.kd === sl.kd ? 1 : 0.5) * (!V && wcoTdOf(s, r) === c.td ? 1.6 : 1)]);
  }
  return O;
}
function sfCeoYes(s, e, sl) { const r = s.w.P[e.id], g = rvGr(r), d = wcoSlot(e.k).t - sl.t; return 0.45 + (r.tr === 'ambition' || r.tr === 'leader' ? 0.15 : r.tr === 'calm' || r.tr === 'kind' ? -0.1 : 0) + 0.25 * g * g - 0.12 * d; }
let SF_NO = null; // 이 대표 자리는 이미 서치펌이 찾아 봤다 (아래 sfCeoNo)
function sfCeo(s, k) {
  const sl = wcoSlot(k); if (SF_NO === k || !sfCan(s, k) || s.w.C[k].ceo || !U.chance(SF.ask.ceo[sl.t])) return false;
  const f = sfPick(s, sl, 'ceo', true, k); if (!f) return false;
  const q = sfPut(s, { k, g: 'ceo', top: 1, f }); if (q.dp) { wcoPay(s.w.C[k], q.dp, true); sfGet(s, f, q.dp, '의뢰 착수금'); }
  let my = false; try { return sfCeoMe(s, k, q) || (my = hfCeoTake(s, q)) /* v407: 플레이어가 맡는다 — 그달 끝에 창으로 */ || sfTry(s, q) || !!s.w.C[k].ceo; } finally { if (!my) sfDrop(s, q); }
}

// ── 달마다 (worldco.js wcoMonth — 회사마다 사람을 뽑기 앞): 보증 → 의뢰 ──
function sfMonth(s) {
  if (!sfOn(s)) { if (s.w && s.w.shf) delete s.w.shf; return; }
  const B = sfB(s), m = ldCal(s); sfGrt(s, B, m);
  for (const q of B.q.slice()) {
    if (!B.q.includes(q)) continue;
    if (!sfIs(s, q.f)) { sfDrop(s, q); if (q.k === 'me') sfMeGone(s, q); continue; }
    if (q.k !== 'me' && q.g === 'ceo' && m > q.at) { sfDrop(s, q); sfCeoNo(s, { sfk: q.k, sf: q.f, dp: q.dp || 0 }); continue; } // v407: 플레이어가 맡았던 대표 의뢰는 한 달뿐 — 대표 자리가 오래 비지 않게
    if (!sfHOk(s, q)) q.h = sfH(s, q.f, sfG(q.g));
    if (q.f === SFK && !q.h) { if (m >= q.due || !sfStill(s, q)) sfDrop(s, q); continue; } // v408: 내 서치펌에 맡을 사람이 없다
    if (q.k === 'me') continue; // sfMeMonth
    if (!sfStill(s, q)) { sfDrop(s, q); if (q.h === s.me) hfGone(s, q); continue; }
    if (m <= q.at || q.h === s.me) continue; // 플레이어의 의뢰는 달 끝에 (hfStep)
    const c = s.w.C[q.k];
    if (c.hm !== s.t && wcoStRoom(s, q.k) && sfTry(s, q)) { sfDrop(s, q); continue; }
    if (m >= q.due) sfDrop(s, q); // 못 찾았다 — 그 빈자리는 회사가 직접 (c.sfn이 남는다)
  }
}
// 내 회사 의뢰는 세계 회사들이 그달 사람을 다 뽑은 뒤에 (worldco.js wcoMonth 맨 끝) — 명단에 오른 사람을 같은 달에 다른 회사가 데려가지 않게
function sfMeMonth(s) { if (!s.w.shf) return; for (const q of s.w.shf.q.filter(q => q.k === 'me')) sfMeStep(s, q, ldCal(s)); hfStep(s); } // v407: 헤드헌터인 플레이어도 이때
// 회사가 문을 닫는다 (worldco.js wcoChPush): 그 회사의 의뢰 · 보증을 지운다 (같은 자리에 새로 생긴 회사가 이어받지 않게)
function sfShut(s, k) { const B = s.w && s.w.shf; if (!B) return; for (const q of B.q.slice()) if (q.k === k || q.f === k) { sfDrop(s, q); if (q.k === 'me') sfMeGone(s, q); } B.g = B.g.filter(g => g.k !== k && g.f !== k); }
function sfRep(s, f, d, txt) { if (f === SFK) { const F = sfMyF(s); if (F) F.rep = U.clamp(F.rep + (d > 0 ? d * (100 - F.rep) : d * F.rep) / WCO.rn, 0, 100); return; } if (sfIs(s, f)) wcoEv(s, f, d, txt); }
// 데려간 사람이 아직 그 회사에 있나
function sfHere(s, g) { if (g.me) return g.g === 'ceo' ? wcoMine(s, g.k) : LD_ALL.some(z => ldAt(s, z, g.k)); const r = s.w.P[g.id], x = s.people[g.id]; if (g.k === 'me') return coOn(s) && (!!(x && x.co) && (coT(s).staff || []).includes(g.id) || Object.values(coT(s).f || {}).some(F => F.ceo && F.ceo.id === g.id)); return wcoMine(s, g.k) || !!r && (!!r.ps && r.ps[4] === g.k || !!r.ag && 'ag:' + r.ag === g.k && !!r.tk); }
function sfGrt(s, B, m) {
  B.g = B.g.filter(g => {
    if (!sfIs(s, g.f) || (g.me ? g.id !== s.me || s.army /* 입대는 퇴사가 아니다 */ : !wcoAlive(s, g.id)) || g.k !== 'me' && !s.w.C[g.k] || g.k === 'me' && !coOn(s)) return false;
    if (!sfHere(s, g)) { if (!g.ok && m <= g.end && g.fee) sfClaim(s, g, m); return false; }
    if (!g.ok && m > g.end) { g.ok = 1; if (g.fee) { sfRep(s, g.f, SF.rep[0]); hfGrt(s, g, 'ok'); } }
    const v = g.me ? null : g.k === 'me' ? (s.people[g.id].co || {}).wr : s.w.P[g.id].rv, e = v && v.g ? v.g[1] : null;
    if (!g.ev && e != null) { g.ev = 1; if (e >= 3) sfRep(s, g.f, SF.rep[2]); else if (e <= 1) sfRep(s, g.f, SF.rep[3]); if (e >= 3 || e <= 1) hfGrt(s, g, e >= 3 ? 'up' : 'dn'); }
    return !(g.ok && (g.ev || m - g.at > 15));
  });
}
// 보증 기간 안에 나갔다: 자리가 비어 있으면 수수료 없이 다시 추천, 아니면 절반을 돌려준다. 내 회사는 창에서 고른다 (sf_back)
function sfClaim(s, g, m) {
  sfRep(s, g.f, SF.rep[1]); hfGrt(s, g, 'no');
  if (g.k === 'me') { sfMeClaim(s, g); return; }
  if (g.f === SFK && sfMyClaim(s, g)) return; // v408: 대표가 고른다
  if (g.g !== 'ceo' && sfCan(s, g.k) && sfStill(s, g) && !sfQOf(s, g.k, g.g, g.tk, g.top)) { sfPut(s, Object.assign({ k: g.k, g: g.g, f: g.f, fr: 1 }, g.top ? { top: 1 } : {}, g.tk ? { tk: g.tk } : {})); return; }
  sfBackPay(s, g);
}
// 절반을 돌려준다 (세계 회사에)
function sfBackPay(s, g) {
  const v = Math.round(g.fee * SF.back), K = s.w.C[g.k]; if (!K) return 0; sfOut(s, g.f, v, '보증 환불'); if (!wcoMine(s, g.k)) { K.m += v; K.be = (K.be || 0) - v; } return v; // 돌려받은 돈은 수입이 아니라 쓴 돈이 준 것 (수입 내역 WCO_BK와 맞게)
}
// ───── 내 회사 (대표인 플레이어 · 맡은 회사) ─────
//   의뢰 q에 더 적는 것: cf 분야 · job 직원 종류 ('hd' 본부장 · 'ceo') · ck 트레이너 분야 · dv 본부 · key 자리 열쇠 (한 자리에 한 건) · nm 자리 이름 · lv 눈높이 (실력을 이만큼 더 바란다) · mf 월급 한도 (실력에 맞는 월급의 배)
const SFM = { n: 3, due: [[1, 2], [2, 3]], lv: [['0', '보통', '회사 크기에 맞게'], ['10', '높게', '+10레벨'], ['20', '아주 높게', '+20레벨']], mf: [['1.5', '1.5배'], ['1.25', '1.25배'], ['1', '1배']], keep: [0.1, 0.2, 0.3], ceo: 0.6 };
const SF_MG = { mkt: 'mk', cast: 'hh', anr: 'al', trainer: 'tr', tmgr: 'tr', prod: 'xp', edit: 'xe', hd: 'hd', ceo: 'ceo' };
function sfKeep(q) { const o = {}; for (const k of ['k', 'g', 'top', 'tk', 'cf', 'job', 'ck', 'dv', 'key', 'nm', 'lv', 'mf']) if (q[k] != null) o[k] = q[k]; return o; }
// 부르는 쪽 (lead.js ldCands의 V): 회사 크기 · 평판 · 바라는 실력은 세계의 같은 크기 회사와 같게
function sfMeV(s, t, f) {
  const T = coGrpTier(t, f), C = coCeo(t, f);
  return { k: 'me', f, sl: { t: T, kd: CO_WKD[f], mk: 'kr', n: coFName(t, f), o: {} }, c: { r: t.f[f].rep || 0, nr: null, td: C && C.td || null }, tks: f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS,
    need: (b, top) => (b === 'al' ? coRoleVals(T, 0).lv - 12 - (top ? 0 : 11) : b === 'tr' ? coStaffLE(T, 'trainer') : (WCO_J[b].L[T] || WCO_J[b].L[2]) - (top ? 0 : 4)) - LD.sc.gap };
}
function sfMeQs(s, f) { return s.w && s.w.shf ? s.w.shf.q.filter(q => q.k === 'me' && (!f || q.cf === f)) : []; }
function sfMeQ(s, f, key) { return sfMeQs(s, f).find(q => q.key === key) || null; }
// 맡길 수 있는 자리들 { key, job, k 트레이너 분야, dv, n 이름, why 못 맡기는 까닭 }
function sfMeSeats(s, t, f) {
  const O = [], put = (key, o, why) => O.push(Object.assign({ key, why: sfMeQ(s, f, key) ? '서치펌이 찾는 중' : why || '' }, o));
  if (!t.hire && !coCeo(t, f)) put('ceo', { job: 'ceo', n: 'CEO', sub: `착수금 ${pctN(SF.dep)}` });
  const F = dvF(t, f); if (F) for (const d of F.dvs) put('hd:' + d.id, { job: 'hd', dv: d.id, n: `${d.n} 본부장` });
  const J = new Set(coStaffActs(s, t, f).map(a => a.job));
  for (const j of ['mkt', 'cast', 'anr', 'prod', 'edit', 'tmgr']) if (J.has(j)) put(j, { job: j, n: CO_JOBS[j] }, coHireSeatWhy(s, t, j, f) ? '앉을 방이 없다' : '');
  if (J.has('trainer')) { const M = coTrLearnMap(s, t).M, w = coHireSeatWhy(s, t, 'trainer', f) ? '앉을 방이 없다' : ''; for (const k of f === 'label' ? LB_TR_FIELDS : CO_TR_FIELDS) if (M[f + ':' + k] > 0) put('tr:' + k, { job: 'trainer', k, n: trFieldN(k) }, w); }
  return O;
}
function sfMeWhy(s, t, f) { return f === 'sf' ? '서치펌은 헤드헌터가 직접 찾는다' /* v408 */ : !sfOn(s) ? '아직 서치펌이 없다' : coM(t, f) <= 0 ? '자본금이 없다' : sfMeQs(s, f).length >= SFM.n ? `한 번에 ${SFM.n}건까지 맡길 수 있다` : !sfCos(s).some(k => sfRoom(s, k)) ? '서치펌들이 모두 바쁘다' : ''; }
function sfFirmN(k) { if (k === SFK) return S && sfMyF(S) ? coFName(coT(S), 'sf') : '서치펌'; const sl = wcoSlot(k); return sl ? sl.n : '서치펌'; }
function sfFirmH(s, k) { const sl = wcoSlot(k), t = sl.t; return `평판 ${wcoRepW(s.w.C[k].r)} · ${sl.o.con} · 수수료 ${pctN(SF.fee[t])} · 보증 ${SF.grt[t]}개월${t === 3 ? ` · 착수금 ${pctN(SF.dep)}` : ''}`; }
function sfMeDue(q) { const D = SFM.due[q.top ? 1 : 0]; q.due = q.at + Math.max(1, U.int(D[0], D[1]) - (wcoSlot(q.f).o.con === '회사를 나온 경력자' ? 1 : 0)); return q; }
// 의뢰 넣기 (직원 탭 · 본부 · CEO 탭 · 전문 CEO): o { key, job, k, dv, n } 자리 · fm 서치펌 · lv · mf. 착수금은 바로 낸다
//   v453: tg 지목한 사람 (scout.js rcAsk)
function sfMeQo(f, o, fm, lv0, mf) {
  const b = SF_MG[o.job], top = o.job === 'hd' || o.job === 'ceo', tk = o.job === 'trainer' ? o.k : o.job === 'tmgr' ? 'mgr' : null;
  return Object.assign({ k: 'me', g: b, f: fm, cf: f, job: o.job, key: o.key, nm: o.n }, top ? { top: 1 } : {}, tk ? { tk } : {}, o.k ? { ck: o.k } : {}, o.dv ? { dv: o.dv } : {}, lv0 ? { lv: lv0 } : {}, mf ? { mf } : {});
}
function sfMePut(s, t, f, o, fm, lv0, mf, tg) {
  const q = sfPut(s, Object.assign(sfMeQo(f, o, fm, lv0, mf), tg ? { tg } : {}), sfMeV(s, t, f));
  sfMeDue(q);
  if (q.dp) { coOut(t, q.dp, '서치펌 착수금', f); wcoGet(s.w.C[fm], q.dp, true, 'sf'); }
  return q;
}
E({
  id: 'sf_ask', cat: '스태프 뽑기', tag: 'career', title: '서치펌에 의뢰', wide: true, submitT: () => '의뢰한다',
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); if (d.tg) { d.ks = (rcAsk(s, d.tg) || []).map(z => z.f + '|' + z.o.key); if (!d.ks.length) { d.skip = true; return; } d.f = d.ks[0].split('|')[0]; } d.f = d.f || coMainF(t); d.skip = !t.f[d.f] || !!sfMeWhy(s, t, d.f) || !sfMeSeats(s, t, d.f).some(o => !o.why); },
  text: (s, d) => { const t = coT(s), F = d.tg ? [...new Set(d.ks.map(k => k.split('|')[0]))] : [d.f], e = d.tg && rcSeat(s, d.tg); return (d.tg ? `지목한 사람: ${s.w.P[d.tg].n}${e ? ` · ${sfNow(s, { id: d.tg, e })}` : ''}\n` : '') + F.map(f => `「${coFName(t, f)}」 자본금 ${fmtWon(coM(t, f))}`).join('\n'); },
  form(s, d) {
    const t = coT(s), F2 = d.tg && new Set(d.ks.map(k => k.split('|')[0])).size > 1, S0 = d.tg ? d.ks.map(k => { const [f, q] = k.split('|'), o = sfMeSeats(s, t, f).find(z => z.key === q); return o && Object.assign({}, o, { key: k, n: F2 ? `${coFName(t, f)} ${o.n}` : o.n }); }).filter(Boolean) : sfMeSeats(s, t, d.f), on = S0.find(o => o.key === d.key && !o.why) || S0.find(o => !o.why), L = sfCos(s).sort((a, b) => s.w.C[b].r - s.w.C[a].r), F1 = L.find(k => sfRoom(s, k));
    return [{ type: 'head', label: '찾는 자리', grid: true }, ...S0.map(o => ({ k: 'seat', type: 'radio', v: o.key, on: o === on, dis: !!o.why, label: o.n, sub: o.why || o.sub })),
      { type: 'head', label: '맡길 곳' }, ...L.map(k => ({ k: 'fm', type: 'radio', v: k, on: k === F1, dis: !sfRoom(s, k), label: `${sfFirmN(k)} · ${TIER_N[wcoSlot(k).t]}`, sub: sfRoom(s, k) ? sfFirmH(s, k) : '맡은 일이 많아 더 받지 못한다' })),
      { type: 'head', label: '눈높이', grid: true }, ...SFM.lv.map((e, i) => ({ k: 'lv', type: 'radio', v: e[0], on: !i, label: e[1], sub: e[2] })),
      { type: 'head', label: '월급 한도 (실력에 맞는 월급의)', grid: true }, ...SFM.mf.map((e, i) => ({ k: 'mf', type: 'radio', v: e[0], on: !i, label: e[1] }))];
  },
  cancel: () => '',
  submit(s, d, v) {
    const t = coT(s), [f, sk] = d.tg ? String(v.seat || d.ks[0]).split('|') : [d.f, v.seat], o = sfMeSeats(s, t, f).find(x => x.key === sk), w = sfMeWhy(s, t, f); if (w || !o || o.why) return { err: w || (o ? o.why : '찾는 자리를 고른다') };
    if (!sfIs(s, v.fm) || !sfRoom(s, v.fm)) return { err: '맡길 서치펌을 고른다' };
    if (d.tg && !sfOne(s, sfMeQo(f, o, v.fm, +v.lv || 0, +v.mf || SF.max), sfMeV(s, t, f), d.tg)) return { err: `그 눈높이와 월급 한도로는 ${josa(s.w.P[d.tg].n, '을를')} 부를 수 없다` };
    const q = sfMePut(s, t, f, o, v.fm, +v.lv || 0, +v.mf || SF.max, d.tg);
    return { log: `「${sfFirmN(v.fm)}」에 ${o.n} 자리를 의뢰했다.${q.dp ? ` 착수금 ${fmtWon(q.dp)}.` : ''} ${q.due - q.at}개월 뒤에 후보 명단이 온다.` };
  },
});
function sfMeDo(s, d) { const w = sfMeWhy(s, coT(s), d.f); return w ? w : (fireEvent(s, 'sf_ask', d), ''); }
// 헤드헌터의 연락 (스카우트 제의 · 대표 제의)
function sfCallT(s, f, h, say) { const r = h && s.w.P[h]; return `「${sfFirmN(f)}」 ${r && s.w.C[f] && s.w.C[f].ceo !== h ? `헤드헌터 ${r.n}` : '대표'}에게서 연락이 왔다. "${say}"`; }
// CEO 탭의 줄
function sfCeoRow(s, t, f, why) {
  if (!sfOn(s) || f === 'sf') return ''; const q = sfMeQ(s, f, 'ceo'), w = why || sfMeWhy(s, t, f);
  return q ? sfQRow(s, q, '') : actRow({ t: '서치펌에 의뢰', ok: !w, why: w, btn: '의뢰', run: s => sfMeDo(s, { f, key: 'ceo' }) });
}
function sfQRow(s, q, ro) { return actRow({ emo: '🔎', t: `${q.nm} · ${sfFirmN(q.f)}`, h: `${Math.max(1, q.due - ldCal(s))}개월 뒤 후보 명단${q.fr ? ' · 다시 추천' : ''}`, btn: '의뢰 취소', ok: !ro, why: ro, confirm: `${q.nm} 의뢰를 취소할까요?${q.dp ? `\n착수금 ${josa(fmtWon(q.dp), '은는')} 돌려받지 못한다.` : ''}`, run: s => { sfDrop(s, q); return `「${sfFirmN(q.f)}」에 맡긴 ${q.nm} 의뢰를 취소했다.`; } }); }
// 서치펌 카드 (worldco.js wcoCardHTML): 맡는 일감 · 수수료 · 보증 · 최근에 성사한 자리
function sfCardHTML(s, k, c, sl) {
  const D = c.dl2 || [];
  return srSec('의뢰') + infoTable([['수수료', `첫 해 연봉의 ${pctN(SF.fee[sl.t])}`], ['보증', `${SF.grt[sl.t]}개월`], ['맡은 의뢰', `${sfQs(s, k).length}건`]]) + (D.length ? srSec('최근에 성사한 자리') + infoTable(D.map(e => [`${e[0]}년 ${e[1]}월`, `${e[3]} ${e[2]} · ${e[4]}`])) : '');
}
// 직원 탭 맨 위 상자
function sfBox(s, t, f, ro) {
  if (!sfOn(s) || f === 'sf') return ''; const L = sfMeQs(s, f), w = ro || sfMeWhy(s, t, f);
  return `<div class="sec-h">서치펌 <span class="n">${L.length ? `의뢰 ${L.length}건` : ''}</span></div>` + L.map(q => sfQRow(s, q, ro)).join('')
    + coHireBox({ t: '서치펌에 의뢰', ok: !w, why: w, btn: '의뢰', run: s => sfMeDo(s, { f }) }, '');
}

// ── 후보 명단 ──
function sfMeGone(s, q) { if (coOn(s)) addLog(s, `「${coT(s).name}」의 ${q.nm} 자리를 맡은 서치펌이 문을 닫았다.`, 'career'); }
function sfMeNeed(s, t, q) { return !!t.f[q.cf] && (q.job === 'ceo' ? !t.hire && !coCeo(t, q.cf) : q.job === 'hd' ? !!dvBy(t, q.cf, q.dv) : true); }
function sfMeStep(s, q, m) {
  const t = coOn(s) ? coT(s) : null; if (!t || !sfMeNeed(s, t, q)) { sfDrop(s, q); return; } if (m < q.due) return;
  sfDrop(s, q); const V = sfMeV(s, t, q.cf), S1 = sfS(s, q, V), T = q.tg ? sfMeTg(s, q, V) : null, L = sfCand(s, q, V).sort((a, b) => b.est - a.est); if (T && T.z) L.unshift(T.z); // v453: 지목한 사람이 맨 위
  if (!L.length) { addLog(s, `「${sfFirmN(q.f)}」가 「${coFName(t, q.cf)}」 ${q.nm} 자리에 맞는 사람을 찾지 못했다.${T ? ` ${T.tx}` : ''}`, 'career'); return; }
  const d = { q, L, tx: T ? T.tx : '', w: Math.round(2 * SF.err * (1 - S1) * coRsSf(s, q.f, 'tt')) };
  if (q.job !== 'ceo' && (coCeo(t, q.cf) || s.army)) sfMeAuto(s, t, d); else queueEv(s, 'sf_list', 0, d, true);
}
// v453: 지목한 사람에게 먼저 묻는다 → { z 후보 (옮길 마음이 있을 때), tx 명단에 붙일 글 }
function sfMeTg(s, q, V) {
  const z = sfOne(s, q, V, q.tg), nm = (s.w.P[q.tg] || {}).n || '지목한 사람'; if (!z) return { tx: `지목한 ${josa(nm, '은는')} 그 사이 자리가 바뀌어 물어볼 수 없었다.` };
  if (!U.chance(sfYesP(s, q, V, z, sfPers(s, q)))) { sfNope(s, q, V, z); return { tx: `지목한 ${josa(nm, '은는')} 옮길 뜻이 없다고 했다.` }; }
  z.est = z.sk; z.tg = 1; return { z, tx: `지목한 ${josa(nm, '이가')} 옮길 뜻이 있다고 했다.` };
}
// 아직 데려올 수 있는 사람인가
function sfZOk(s, z) { const r = s.w.P[z.id], x = s.people[z.id]; return !!r && wcoAlive(s, z.id) && r.st !== 4 && !(x && x.co) && (z.e ? r.ps ? r.ps[4] === z.e.k : !!r.ag && !!r.tk && 'ag:' + r.ag === z.e.k : !r.ps && !r.ag && !r.tm && !r.va && !r.yc && !r.sct); }
function sfZFee(q, sal) { return q.fr ? 0 : Math.max(0, Math.round(sal * 12 * SF.fee[wcoSlot(q.f).t] / 1e5) * 1e5 - (q.dp || 0)); }
// 실력은 서치펌이 본 폭으로 (잘 보는 서치펌일수록 좁다 — 참값은 늘 그 안에)
function sfSeen(z, k, v, w) { v = Math.floor(v); const lo = Math.max(1, v - hashN(z.id + k + 'sf') % (w + 1)), hi = Math.min(100, lo + w); return [(lo + hi) / 2, w ? `${lo}~${hi}` : String(v)]; }
// v417: 후보의 잠재력 별 — 뽑은 뒤 스태프 표에서 보일 별과 같은 셈 (company.js coStPot). 세계 사람 기록은 특기가 [레벨, 포텐]
function sfPot(s, q, r, k) { const v = r.sk && r.sk[k]; return v ? coStPot({ id: r.id, sk: { [k]: { lv: v[0], pot: Math.max(v[0], v[1]) } }, co: { job: q.job === 'hd' ? 'mkt' : q.job, f: q.cf } }, k) : ''; }
function sfKs(q) { return q.job === 'hd' ? ['biz', 'pers'] : coJobKs(q.job, q.ck, q.cf).slice(0, 3); }
function sfNow(s, z) { const r = s.w.P[z.id], e = z.e; if (!e) return ldPast(s, r); const b = sfG(e.g); return `${wcoSlot(e.k).n} ${r.ps ? e.mem || b === 'hd' || b === 'hh' ? r.ps[1].replace(wcoSlot(e.k).n + ' ', '') : LD_GN[b] : e.mem ? trFieldN(r.tk) : LD_GN.tr}`; }
// 다니던 회사에서 나온다 (lead.js ldGo의 앞부분과 같게)
function sfTakeOut(s, z) {
  const e = z.e, r = s.w.P[z.id], y = calY(s); if (!e) return true;
  const b = sfG(e.g), tk = cuIsM(r) ? 'mgr' : r.tk, c = s.w.C[e.k]; let ok = false; LD_TO = { n: coT(s).name, j: '', in: 0, t: e.mem ? 0 : 1 }; LD_HOW = 'scout';
  try { if (b === 'xp' || b === 'xe') { const i = (c[b] || []).indexOf(z.id); if (i >= 0) { wcoOut(s, e.k, c[b], i, y, 'scout'); c[b] = c[b].filter(Boolean); if (!c[b].length) delete c[b]; ok = true; } } else ok = ldLeave(s, z.id, e.k, e.g, y, 'scout'); } finally { LD_TO = null; LD_HOW = null; }
  if (ok && b === 'tr') ldTrFill(s, e.k, tk); if (ok && b !== 'xp' && b !== 'xe') ldFix(s, e.k, e.g); return ok;
}
// 데려온다 (rm: 바꿔 뽑을 때 내보낸 사람의 방)
function sfMeHire(s, q, z, rm) {
  const t = coT(s), f = q.cf, r = s.w.P[z.id]; if (!sfZOk(s, z) || !sfMeNeed(s, t, q) || !sfTakeOut(s, z)) return `${r ? r.n : '그 사람'}은 그 사이 다른 회사로 갔다.`;
  let log;
  if (q.job === 'hd') {
    const D = dvBy(t, f, q.dv), nb = !r.sk.biz, x = coStaffFromW(s, t, r, 'mkt', null, f); if (nb) delete x.sk.biz; if (!r.sk.study) delete x.sk.study;
    coWHired(s, x); Object.assign(x.co, { role: 'staff', since: s.t, f, sal: Math.round(z.want / DV.sal / 1e4) * 1e4 }); t.staff.push(x.id); dvHdSet(s, t, f, D, x); rvC(s, x); coTmSync(s, t, f); log = `${D.n} 본부장으로 ${josa(x.name, '을를')} 뽑았다. 월급 ${fmtWon(x.co.sal)}.`;
  } else { const x = coStaffFromW(s, t, r, q.job, q.ck || null, f); x.co.sal = z.want; log = coHireDo(s, { job: q.job, k: q.ck || null, f }, x, rm); }
  return log + sfMePay(s, t, q, z.id, z.want);
}
function sfMePay(s, t, q, id, sal) { const v = sfDealIn(s, q, id, sal, sfMeV(s, t, q.cf)); coOut(t, v, '서치펌 수수료', q.cf); return v ? ` 서치펌 수수료 ${fmtWon(v)}.` : ''; }
E({
  id: 'sf_list', cat: '스태프 뽑기', tag: 'career',
  title: (s, d) => `${d.q.nm} 후보`,
  cond: s => coOn(s),
  init(s, d) { const t = coT(s); d.L = d.L.filter(z => sfZOk(s, z)); d.skip = !d.L.length || !sfMeNeed(s, t, d.q) || !sfIs(s, d.q.f); if (!d.L.length) addLog(s, `${d.q.nm} 후보가 그 사이 모두 자리를 정했다.`, 'career'); },
  text: (s, d) => `「${sfFirmN(d.q.f)}」가 「${coFName(coT(s), d.q.cf)}」 ${d.q.nm} 자리에 후보 ${d.L.length}명을 추천했다.${d.tx ? `\n${d.tx}` : ''}`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), PPL_COLS.concat([['now', '지금 자리']], sfKs(d.q).map(k => [k, SKILLS[k].n, 1]), [['sal', '바라는 월급'], ['fee', '수수료']]), d.q.job === 'ceo' ? '계약 이야기' : '채용', coHw(s, d.q.cf, `${d.q.nm} 후보`, sfKs(d.q))); },
  ch: (s, d) => d.L.filter(z => s.w.P[z.id]).map(z => {
    const r = s.w.P[z.id], q = d.q, fee = sfZFee(q, z.want), a = calY(s) - r.by, row = { n: [r.n, r.n], g: [r.g, r.g], a: [a, `${a}세`], now: [sfNow(s, z), sfNow(s, z)], sal: [z.want, fmtWon(z.want)], fee: [fee, fee ? fmtWon(fee) : '-'] };
    for (const k of sfKs(q)) { const c = r.sk && r.sk[k] ? sfSeen(z, k, r.sk[k][0], d.w) : [-1, '-']; potPair(row, k, c[0], c[1], sfPot(s, q, r, k)); }
    return { wid: z.id, row, rec: z.tg ? '지목' : undefined, t: `${r.n} (${r.g} · ${a}세)`, h: coM(coT(s), q.cf) < fee ? '자본금이 모자란다' : `${sfNow(s, z)} · 월급 ${fmtWon(z.want)}`, ok: s => sfZOk(s, z) && coM(coT(s), q.cf) >= fee, f: s => {
      const t = coT(s); if (q.job === 'ceo') { fireEvent(s, 'co_ceo_deal', { f: q.cf, id: z.id, sf: { q, z } }); return ''; }
      if (q.job !== 'hd' && coHireFull(s, t, q.cf, q.job)) { fireEvent(s, 'sf_out', { q, z }); return ''; }
      return sfMeHire(s, q, z);
    } };
  }).concat([{ t: '모두 거절한다', no: 1, f: s => `「${sfFirmN(d.q.f)}」의 ${d.q.nm} 후보를 모두 거절했다.` }]),
});
// 방이 꽉 찼다: 누구를 내보내나 (company.js co_tr_out과 같은 뜻)
E({
  id: 'sf_out', cat: '스태프 뽑기', title: '누구를 내보낼까?', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { d.skip = !sfZOk(s, d.z) || !coStaff(s, d.q.job, d.q.cf).length; },
  text: (s, d) => `「${coFName(coT(s), d.q.cf)}」 ${CO_JOBS[d.q.job]} 방이 꽉 찼다. ${josa(s.w.P[d.z.id].n, '을를')} 뽑으려면 한 명을 내보내야 한다.`,
  tbl(s, d) { return chPplTbl(s, this.ch(s, d), coOutCols(d.q.job, d.q.cf), '내보내기', coHw(s, d.q.cf, '누구를 내보낼까?')); },
  ch: (s, d) => coStaff(s, d.q.job, d.q.cf).map(x => { const jn = x.co.job === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[x.co.job]; return { pid: x.id, by: coByKs(s, d.q.job === 'trainer' ? [teachSk(x.co.k), 'edu'] : coJobKs(d.q.job, null, d.q.cf)), row: coOutRow(s, x, d.q.job, d.q.cf), t: `${jn} ${x.name}`, h: coStaffLine(x), f: s => { if (!sfZOk(s, d.z)) return '후보가 그 사이 다른 회사로 갔다.'; const rm = x.co.rm, r = coFire(s, x, 1); return `${sfMeHire(s, d.q, d.z, rm)} ${r}`; } }; })
    .concat([{ t: '뽑지 않는다', no: 1, f: () => '' }]),
});
// CEO가 맡은 회사 · 군 복무 중: 창 없이 가장 나은 사람으로 (방이 없거나 자본금이 모자라면 그만둔다)
function sfMeAuto(s, t, d) {
  const q = d.q, z = d.L.find(z => sfZOk(s, z) && coM(t, q.cf) >= sfZFee(q, z.want) + coFixed(s, t, q.cf) * 3); if (!z || q.job !== 'hd' && coHireFull(s, t, q.cf, q.job)) return;
  addLog(s, sfMeHire(s, q, z), 'career');
}

// ── CEO와 계약하기 (company.js co_ceo_deal) — 명단에서 고른 사람을 잠깐 진짜 사람으로. 계약하지 않으면 다니던 곳에 그대로 ──
function sfCeoMk(s, d) {
  const { z, q } = d.sf, r = s.w.P[z.id], x0 = s.people[z.id], had = x0 && x0.alive !== false; if (!sfZOk(s, z)) return null;
  const j0 = had ? x0.job : null, c0 = had ? x0.coT : null, st = !r.sk.study, x = coStaffFromW(s, coT(s), r, 'mkt', null, q.cf); if (st) delete x.sk.study;
  x.co = { role: 'cand', job: 'ceo', f: q.cf, ask: Math.round(z.want / 10e4) * 10e4, td: typeof wcoTdOf === 'function' ? wcoTdOf(s, r) : null }; if (had) { x.co.old = 1; x.job = j0; x.coT = c0; } return x;
}
function sfCeoSign(s, t, d, x, sal) { x.co = null; if (!sfTakeOut(s, d.sf.z)) return null; return sfMePay(s, t, d.sf.q, d.id, sal); }

// ── 보증 (내 회사) ──
function sfMeClaim(s, g) {
  const t = coT(s), q = g.mq, C = coCeo(t, g.cf), v = Math.round(g.fee * SF.back / 1e4) * 1e4; if (!t.f[g.cf]) return;
  if (C || s.army) { sfRefund(s, t, g, v); addLog(s, `「${sfFirmN(g.f)}」에서 수수료 ${fmtWon(v)}을 돌려받았다.`, 'career'); return; }
  queueEv(s, 'sf_back', 0, { g, v, nm: q.nm, n: s.w.P[g.id] ? s.w.P[g.id].n : '' }, true);
}
function sfRefund(s, t, g, v) { if (sfIs(s, g.f)) wcoPay(s.w.C[g.f], v, true); coIn(t, v, '서치펌 수수료 환불', g.cf); }
E({
  id: 'sf_back', cat: '스태프 뽑기', title: '서치펌 보증', tag: 'career',
  cond: s => coOn(s),
  init(s, d) { d.skip = !coT(s).f[d.g.cf] || !sfIs(s, d.g.f); },
  text: (s, d) => `「${sfFirmN(d.g.f)}」가 추천한 ${d.nm} ${josa(d.n, '이가')} 보증 기간 안에 회사를 떠났다.`,
  ch: (s, d) => { const t = coT(s), q = d.g.mq, no = !sfOn(s) || !sfMeNeed(s, t, q) || !!sfMeQ(s, q.cf, q.key);
    return [{ t: `수수료 ${josa(fmtWon(d.v), '을를')} 돌려받는다`, f: s => { sfRefund(s, coT(s), d.g, d.v); return `「${sfFirmN(d.g.f)}」에서 수수료 ${fmtWon(d.v)}을 돌려받았다.`; } },
      { t: '다시 추천받는다', ok: () => !no, h: no ? '지금은 그 자리를 맡길 수 없다' : '', f: s => { sfMeDue(sfPut(s, Object.assign({}, q, { f: d.g.f, fr: 1 }), sfMeV(s, coT(s), q.cf))); return `${josa(`「${sfFirmN(d.g.f)}」`, '이가')} ${q.nm} 후보를 다시 찾기로 했다.`; } }]; },
});

// ───── 다른 회사가 서치펌을 거쳐 내 직원 · 플레이어를 부른다 ─────
// 세계 회사 k의 그 자리가 서치펌을 거치나 → 서치펌 열쇠 (이미 맡긴 자리면 그 서치펌)
function sfVia(s, k, g, top, tk) { if (!sfCan(s, k)) return null; const q = sfQOf(s, k, g, tk, top); return q ? q.f === SFK ? null : q.f : U.chance(SF.ask[top ? 'top' : 'mem'][wcoSlot(k).t]) ? sfPick(s, wcoSlot(k), sfG(g), top) : null; }
// 그렇게 옮긴 자리의 수수료 (실제로 그 회사가 낸다). no: 최근 성사에 적지 않는다 (내 회사와 관련된 접촉)
function sfViaDeal(s, o, id, sal, no) { if (!sfIs(s, o.f) || !s.w.C[o.k]) return; const q0 = sfQOf(s, o.k, o.g, o.tk, o.top); if (q0) { sfDrop(s, q0); if (q0.h === s.me) hfGone(s, q0); if (q0.f === o.f) { if (q0.fr) o.fr = 1; else if (q0.dp) o.dp = q0.dp; } } sfDealIn(s, Object.assign({ h: sfH(s, o.f, sfG(o.g)) }, o), id, sal, null, no); }
// 내 직원에게 온 접촉 (review.js rv_keep): 상대의 조건을 모르므로 월급을 얼마나 올릴지 고른다. 남을 가능성 — 실제 제의에 얼마나 가까운가 (월급을 다 맞추면 0 · 하나도 못 맞추면 RVK.half의 1.67배만큼 낮다)
function sfKeepP(s, d, up) { const a = d.sal, b = Math.max(a + 1, d.o.sal), z = U.clamp((a * (1 + up) - a) / (b - a), 0, 1); return U.clamp(rvKeepP(s, d, 0) - RVK.half * (1 - z) / 0.6, 0.03, 0.95); }
function sfKeepW(d, p) { const w = 25, lo = U.clamp(Math.floor((p * 100 - hashN(d.id + d.nm) % 16 - 5) / 5) * 5, 0, 95), hi = Math.min(100, Math.max(lo + w, Math.ceil(p * 20) * 5)); return `남을 가능성 ${lo}~${hi}%`; }
function sfKeepCh(s, d, T, go) { return SFM.keep.map((u, i) => { const v = Math.round(d.sal * (1 + u) / 1e4) * 1e4; return { t: `월급을 ${pctN(u)} 올려 붙잡는다`, h: `${fmtWon(v)} · ${sfKeepW(d, d.p[i])}`, f: T(i, v) }; }).concat([{ t: '말로 붙잡아 본다', h: sfKeepW(d, d.p[3]), f: T(3, d.sal) }, { t: '보내 준다', f: go }]); }

// ── 플레이어 경영인에게 온 다른 회사 대표 제의 (sf_ceo) — 본부장인 플레이어에게, 같은 분야 · 같거나 작은 회사의 빈 대표 자리만 ──
const SF_HF = { music: 'music', mcn: 'mcn', prod: 'video', ani: 'anime' };
function sfCeoMe(s, k, q) {
  if (s.army || s.hiatus || matRest(s) || trackOn(s, 'agency') || (s.cd.ceoOffer || 0) > s.t || s.cd.sfCeo > s.t || ['ceo_offer', 'sf_ceo', 'emp_scout', 'contract_nego'].some(e => hasQ(s, e))) return false;
  const kind = LD_ALL.find(z => { const t = ldMe(s, z); return t && t.hd; }), k0 = kind && ldKey(s, kind), sl = wcoSlot(k); if (!k0 || k0 === k || !s.w.C[k0] || wcoMine(s, k0) || shMineTop(s, k) /* v499 */ || SF_HF[sl.kd] !== hireJobF(s, kind) || sl.t > wcoSlot(k0).t) return false;
  const L = lv(me(s), 'biz'); if (L < Math.max(30, WCO_J.ceo.L[sl.t] - LD.sc.gap) || age(s) > WCO_J.ceo.a[1] || hireMonthsAt(s, kind) < LD.sc.yr * 12 || hireBlock(s, kind) || !U.chance(SFM.ceo)) return false;
  s.cd.sfCeo = s.t + SCO.no; queueEv(s, 'sf_ceo', 0, { job: kind, sfk: k, sf: q.f, h: q.h, dp: q.dp || 0 }, true); return true;
}
// 사양했다: 같은 서치펌이 다음 후보를 (착수금은 이미 받았다). 없으면 회사가 직접
function sfCeoNo(s, d) {
  const k = d.sfk, c = s.w.C[k]; if (!c || c.ceo || wcoMine(s, k)) return;
  const h = sfIs(s, d.sf) ? sfH(s, d.sf, 'ceo') : null;
  if (sfIs(s, d.sf) && !(d.sf === SFK && (!h || h === s.me)) && sfCan(s, k) && sfTry(s, { k, g: 'ceo', top: 1, f: d.sf, h, dp: d.dp || 0, at: ldCal(s) })) return;
  SF_NO = k; try { ldCeoNo(s, wcoSlot(k).n); } finally { SF_NO = null; }
}
E(Object.assign({}, EVENTS.ceo_offer, {
  id: 'sf_ceo', cat: 'CEO', tag: 'career', bg: 'meeting',
  title: (s, d) => `「${d.n || ''}」 CEO 제의`,
  init(s, d) {
    const jt = s.tracks[d.job], c = s.w.C[d.sfk], sl = c && wcoSlot(d.sfk), f = sl && SF_HF[sl.kd]; if (sl) d.n = sl.n;
    if (!sl || c.ceo || !f || !jt || !jt.hd || !sfIs(s, d.sf) || trackOn(s, 'agency') || !hireLead(s, d.job) || wcoMine(s, d.sfk)) { d.skip = true; if (sl) sfCeoNo(s, d); return; }
    d.f = f; d.tier = sl.t; d.role = hireRoleN(s, d.job); d.yrs = 0; d.keep = false; ceoOfferFill(s, d, { agN: sl.n, ag: d.sfk.slice(3), mcn: sl.kd === 'mcn' ? d.sfk.slice(3) : null });
  },
  text: (s, d) => { return EVENTS.ceo_offer.text(s, d).replace(/^[\s\S]*?\n\n/, () => sfCallT(s, d.sf, d.h, `「${d.n}」에서 새 대표를 찾고 있습니다.`) + '\n\n'); },
  ch: (s, d) => { const w = hireBlock(s, d.job); return [{ t: 'CEO를 맡는다', ok: s => !w && !trackOn(s, 'agency') && hireLead(s, d.job) && !!s.w.C[d.sfk] && !s.w.C[d.sfk].ceo, h: w || `${(s.tracks[d.job] || {}).agN} ${d.role} 일은 그만둔다`, f: s => { sfViaDeal(s, { k: d.sfk, g: 'ceo', top: 1, f: d.sf, dp: d.dp }, s.me, d.sal); return hireStart(s, d); } },
    { t: '거절한다', no: 1, f: s => { sfCeoNo(s, d); return `「${d.n}」 CEO 제의를 거절했다.`; } }]; },
}));

// ── CEO에게 맡긴 회사: 팀이 과중한데 자본금이 넉넉하면 (꼭 나가는 돈 12달치) 서치펌에 맡긴다 — 중형부터 (company.js ceoManage) ──
function sfCeoAsk(s, t, f, job, can) { // job: 자리 열쇠 (sfMeSeats)
  if (coGrpTier(t, f) < 2 || sfMeWhy(s, t, f) || !can(coFixed(s, t, f) * 12)) return false; const o = sfMeSeats(s, t, f).find(x => x.key === job && !x.why); if (!o) return false;
  if (!U.chance(SF.ask[o.job === 'hd' ? 'top' : 'mem'][coGrpTier(t, f)])) return false; const fm = sfPick(s, sfMeV(s, t, f).sl, SF_MG[o.job], o.job === 'hd'); if (!fm) return false; sfMePut(s, t, f, o, fm, 0, SF.max); addLog(s, `「${coFName(t, f)}」 CEO가 「${sfFirmN(fm)}」에 ${o.n} 자리를 의뢰했다.`, 'career'); return true;
}
// 백과사전 (회사 대표 · 직원 직업마다 — ui.js)
const SF_SD = [
  ['서치펌', `회사의 의뢰를 받아 경력자를 찾아 주는 회사. 대표 · 본부장 · 팀장 자리와 경력 있는 스태프를 찾는다. 중형 · 대형 회사일수록 자주 맡긴다. 특색마다 자주 맡는 자리가 다르고, 그 자리에서 후보를 더 잘 찾는다. 헤드헌터의 스카우트와 서치펌 평판이 높을수록 큰 회사 사람까지 찾고 실력을 정확히 본다. 화술이 높을수록 다니던 사람이 옮길 마음을 먹기 쉽다`],
  ['의뢰와 후보 명단', `회사 창의 스태프 · 본부 · CEO 탭에서 맡긴다. 회사마다 한 번에 ${SFM.n}건까지. 팀원은 1~2개월, 본부장 · CEO는 2~3개월 뒤에 명단이 온다 ('회사를 나온 경력자'가 특색인 곳은 한 달 빠르다). 옮길 마음이 있는 사람만 명단에 오른다. 다른 회사에 다니는 사람은 서치펌을 거쳐야 데려올 수 있고, 지금보다 높은 월급을 바란다. 실력은 서치펌이 본 폭으로 보인다`],
  ['수수료와 보증', `뽑으면 첫 해 연봉의 몫을 낸다: 소형 ${pctN(SF.fee[1])} · 중형 ${pctN(SF.fee[2])} · 대형 ${pctN(SF.fee[3])}. 대형 서치펌이거나 CEO 자리면 맡길 때 그 ${pctN(SF.dep)}를 착수금으로 먼저 내고, 못 뽑아도 돌려받지 못한다. 소형 ${SF.grt[1]} · 중형 ${SF.grt[2]} · 대형 ${SF.grt[3]}개월 안에 그 사람이 나가거나 내보내면, 수수료의 ${pctN(SF.back)}를 돌려받거나 다시 추천받는다`],
  ['서치펌의 접촉', '서치펌이 내 회사 스태프에게 접촉하면 어느 회사가 얼마에 부르는지 알 수 없다. 월급을 올리거나 말로 붙잡을 수 있고, 실제 조건에 가깝게 올릴수록 남기 쉽다. 스태프로 일하는 사람에게는 스카우트 제의가 서치펌을 거쳐 오기도 하고, 본부장이면 다른 회사의 빈 대표 자리를 제의받기도 한다'],
];
// 세계 회사의 사내 프로듀서 · 편집자 (내 회사 의뢰만 — lead.js ldMems에는 없다)
function sfXCands(s, q, V, need) {
  const y = calY(s), b = q.g, O = [];
  for (const k in s.w.C) { const c = s.w.C[k], sl = wcoSlot(k); if (!c[b] || !sl || sl.o.off || (sl.mk || 'kr') !== 'kr' || wcoMine(s, k) || sl.t > V.sl.t) continue;
    for (const id of c[b]) { const r = id && s.w.P[id], x = id && s.people[id]; if (!r || !r.ps || !wcoAlive(s, id) || milOn(s, id, r) /* v461 */ || x && x.co || ldNo(s, r) || y - r.by > LD.sc.a || y - r.ps[0] < LD.sc.yr) continue; const sk = wcoLv(s, id, WCO_J[b].k), g = rvGr(r); if (sk < need) continue; O.push([{ k, g: b, id, mem: 1 }, 1 + RV.gr.sc * g * g]); } }
  return O;
}
