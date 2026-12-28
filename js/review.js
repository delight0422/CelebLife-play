'use strict';
// ───── v400: 업무 평가 (기획-v400.md) — 12월 업무 평가 = 연봉 협상 ─────
// 사용자 (2026-12-16 설계 원본): 대표 → 본부장 → 팀장 → 팀원 차례로 바로 아래 직원을 다섯 단계로 평가 (매우 높음 +4 ~ 매우 낮음 −4) · 신입은 50점 · 팀장은 70점 이상이 기본
// 사용자 (2026-12-23): "지금 점수에 더하되 12월 업무평가를 제외하고는 변동폭이 매우 적도록 ㄱㄱ" · "사실상 정규직이라 재계약 창이 따로 필요 없을 거 같은데 아무때나 퇴사 가능하게 만들고 12월 업무평가(=연봉협상)만 하는게" · 인상 10 / 6 / 3 / 1 / 0% · 두 해 이어 '매우 낮음'인 팀원은 정리해고 대상
// 플레이어 (직장 직업의 기록 t): ev 업무 평가 점수 (0~100 — 프리랜서 평판 t.rep와 따로) · yr 올해 실적 (달마다 한 일이 쌓인다) · ym 올해 달마다 움직인 점수 (±mo) · yn 올해 일한 달 · gd 지난 등급 [재작년, 작년] · cut 정리해고 대상 · nsal 1월부터 받을 월급 · rvy 평가를 받은 해
// 숫자는 첫 어림 (14-11에서 맞춤). 팀장까지 햇수는 dev/bot/t_lead.js
const RV = {
  g: ['매우 낮음', '낮음', '보통', '높음', '매우 높음'], pt: [-4, -2, 0, 2, 4], up: [0, 0.01, 0.03, 0.06, 0.1], z: [-1.48, -0.67, 0.44, 1.4],
  ev0: 50, ld0: 70, lo: 40, mo: 4, mn: 3, cap: 2.2,   // 신입 · 팀장으로 들어갈 때 · 지난 점수가 낮아도 여기서 · 달마다 움직이는 한 해 합 · 이만큼 (달) 일해야 평가 · 월급의 끝 (그 자리 첫 월급의 배수)
  tr: { perfect: -0.25, blunt: -0.25, kind: 0.25, calm: 0.25 }, aff: 0.25, // 평가하는 사람의 성격 · 사이
  out: 0.3, up1: 45, itv: 60,                       // 밖에서 온 일 (안무 의뢰)이 올해 실적에 드는 몫 · 마케터 · 번역가의 업계 등급이 오르는 업무 평가 · 인터뷰가 오는 업무 평가
  ask: [0.03, 0.08, 0.25, 0.45, 0.6], pers: 0.25, plus: 0.03, no: 4,       // 연봉 협상: 등급마다 · 설득 · 통하면 더 (제시한 월급의) · 안 되면 사이
  //   올해 실적의 [보통인 한 해, 폭] — 직업마다 하는 일의 눈금이 다르다. 팀장은 실적이 1.8배라 보통도 1.8배
  //     (2026-12-23 봇: 회사에 넣어 여덟 해 — A&R 8.5 · 트레이너 5 · 프로듀서 5.3 · 편집자 12 · 애니메이터 1 (기준에 못 미치는 봇이 많다) · 번역가 14. 마케터 22 (홍보 계획을 세울 때. 아예 안 세우면 −8.7) · 연기 트레이너는 v401에서 다시: 제자가 실제 연습생 · 소속 배우가 되어 9)
  //     달마다의 몫 (me)은 보통인 해가 2.5 (보통으로 일해도 8년 안팎에 70 — 사용자 v391 "평균은 7~12년도 나쁘지 않을듯") · 70을 넘으면 오르는 몫이 줄어 100에서 0
  yr: { marketer: [20, 12], anr: [9, 6.5], trainer: [11.5, 6], trin: [3.5, 4.5], acttrainer: [9, 6.5], producer: [10.5, 6.5], editor: [11, 9], animator: [5, 11], translator: [13, 7], headhunter: [6, 5], hd: [2, 7] },
  me: [2.5, 1.2], // 달마다의 몫을 한 해 모은 것: 보통인 해 · 실적의 폭마다
  //   세계 직원: 실적 = 실력 · 팀 성과 · 운의 몫 (팀원 w · 팀장 wl) · sk [팀원 가운데, 팀장 가운데, 폭] 자리가 바라는 실력보다 (2026-12-23 잼) · pf 팀 성과 [가운데, 폭] · mo 달마다의 몫 [보통인 해, 폭 하나마다, 70을 넘은 1점마다 덜]
  w: { w: [0.6, 0.25, 0.72], wl: [0.45, 0.45, 0.72], sk: [3, 6, 9.5], pf: [0.5, 0.21], mo: [0.2, 1, 0.07], ev: { m: [45, 65], t: [70, 85], hd: [75, 90] } },
  //   불만 (0~100): 실적보다 낮은 등급 한 단계 · 높은 등급 한 단계 · 등급보다 덜 오른 월급 1%p · 더 오른 1%p · 손해가 없던 해에 풀리는 만큼 · 성격 배수 · 같은 크기 회사로도 가려는 문턱
  gr: { g: [18, -12], s: [3.5, -3], ok: 10, tr: { ambition: 1.4, sensitive: 1.4, perfect: 1.4, calm: 0.6, kind: 0.6 }, same: 45, sc: 1.5, yes: [0.45, 0.9], q: [35, 0.35] }, // sc 제의받을 무게 · yes 제의를 받아들일 가능성 [팀원, 팀장] · q 스스로 그만둠 [문턱, 끝]
};
// 평가 점수를 확률 · 눈길로 읽는 곳의 눈금 (예전 업무 평가: 들어간 해 30 · 팀장 문턱 70)
function rvP(t) { return U.clamp((rvEv(t) - RV.ev0) * 2 + 30, 0, 100); }
// 올해 실적에 쌓인 만큼 (글)
function rvG(v) { const x = Math.round((v || 0) * 10) / 10; return x < 0 ? `−${-x}` : `+${x}`; }
const RV_ONLY = { marketer: 1, anr: 1, trainer: 1, acttrainer: 1, headhunter: 1 }; // 직원으로만 일하는 직업 (t.rep를 쓰지 않는다)
const RV_SAY = { // 윗사람의 말 [높음 쪽, 보통, 낮음 쪽]
  perfect: ['올해는 흠잡을 데가 없었어요. 내년에도 이 기준을 지켜 주세요.', '맡은 선은 지켰지만 아직 아쉬운 부분이 보입니다.', '기준에 한참 못 미쳤어요. 내년엔 일하는 방식부터 다시 잡아야 합니다.'],
  ambition: ['이 기세 그대로 갑시다. 내년엔 더 큰 판을 맡겨 보죠.', '무난하긴 한데, 이 정도로는 위로 올라가기 어렵습니다.', '뒤처지면 자리도 없습니다. 내년엔 결과로 보여 주세요.'],
  kind: ['올해 정말 고생 많았어요. 덕분에 팀이 한결 든든했네요.', '한 해 동안 묵묵히 잘 해내 줬어요. 고맙습니다.', '올해 좀 버거웠죠? 내년엔 같이 천천히 다시 맞춰 봐요.'],
  calm: ['잘해 줬네요. 올해는 마음 놓고 연말 쉬어도 되겠어요.', '별 탈 없이 한 해 잘 넘겼어요. 수고했습니다.', '올해는 영 안 풀렸네요. 내년엔 조금만 더 신경 써 봐요.'],
  blunt: ['잘했습니다. 이대로만 하세요.', '무난했습니다. 수고했습니다.', '부족합니다. 내년엔 달라져야 합니다.'],
  cool: ['깔끔하게 해냈네요. 기대 이상이었어요.', '딱 할 만큼은 했네요. 나쁘지 않았습니다.', '기대에 못 미쳤어요. 내년엔 좀 더 날카롭게 움직여 주세요.'],
  leader: ['팀을 앞에서 끌어 줘서 고맙습니다. 다음 단계도 같이 가죠.', '제 몫은 해 줬습니다. 내년엔 한 발 더 나서 봅시다.', '이 상태로는 팀 전체가 흔들립니다. 내년엔 꼭 만회합시다.'],
  prank: ['이야, 올해 완전히 날아다녔는데요? 연말에 한턱내야겠어요.', '딱 중간으로 잘 버텼네요. 내년엔 사고 한번 쳐 봅시다.', '올해는 좀 삐끗했네요. 내년엔 정신 바짝 차려야겠어요.'],
  chatty: ['올해 진짜 잘해 줘서 위에서도 다들 칭찬이 자자하더라고요!', '올해도 무난하게 잘 넘어갔죠, 뭐. 내년엔 더 좋은 일 생기겠죠.', '아휴, 올해 좀 아쉬웠다는 얘기가 많았어요. 내년엔 꼭 뒤집어 봐요.'],
  quirky: ['올해는 별자리가 잘 맞았나 봐요. 숫자가 아주 예쁘게 나왔어요.', '파도가 잔잔한 한 해였네요. 이 리듬도 나쁘지 않아요.', '올해는 주파수가 좀 어긋난 모양이에요. 내년엔 채널을 다시 맞춰 봐요.'],
  sensitive: ['꼼꼼하게 챙겨 줘서 마음 놓였습니다. 정말 고마워요.', '큰 문제는 없었지만, 군데군데 신경 쓰이는 부분이 있었어요.', '올해는 계속 불안했습니다. 내년엔 실수가 없었으면 해요.'],
  clumsy: ['어, 생각보다 훨씬 잘 나왔네요! 잘할 줄 알았죠.', '음, 적당히 잘한 것 같아요. 올해도 고생 많았어요.', '어라, 결과가 좀 안 좋네요…. 내년엔 저랑 같이 분발해 봐요.'],
};
function rvGi(z) { let i = 0; while (i < 4 && z >= RV.z[i]) i++; return i; }
// ── 플레이어 ──
// 회사에 소속된 직원으로 일하는 중인가 (프리랜서 · 전담 편집자는 아니다)
function rvOn(s, kind) { const t = s.tracks && s.tracks[kind]; return !!t && t.st === 'active' && !!EMP_N[kind] && (!!RV_ONLY[kind] || t.mode === (kind === 'producer' ? 'in' : 'emp')); }
function rvEv(t) { return t.ev == null ? RV.ev0 : t.ev; }
// 새로 들어갈 때 (입사 함수가 기록에 펼쳐 넣는다): 지난 점수는 이어지고 그 밖은 처음부터
function rvNew(s, kind, lead) { const e = (s.tracks[kind] || {}).ev; return { ev: lead ? Math.max(RV.ld0, e || 0) : e == null ? RV.ev0 : Math.max(RV.lo, e), yr: 0, ym: 0, yn: 0, gd: null, cut: 0, nsal: 0, rvy: null }; }
// 회사를 나와 프리랜서로 (점수만 남긴다)
function rvEnd(t) { for (const k of ['yr', 'ym', 'yn', 'gd', 'cut', 'nsal', 'rvy', 'cEnd']) delete t[k]; }
// 하던 저장: 다니는 사람은 예전 업무 평가로 (50보다 낮으면 50) · 계약 기간과 기다리던 재계약 · 권고사직 창을 없앤다
function rvMig(s) {
  const old = q => q && (['emp_renew', 'mk_fire', 'tl_fire'].includes(q.id) || q.id === 'contract_nego' && q.d && q.d.renew && EMP_N[q.d.kind]);
  if (s.queue) s.queue = s.queue.filter(q => !old(q)); if (old(s.pending)) s.pending = null;
  for (const kind in EMP_N) {
    const t = s.tracks && s.tracks[kind]; if (!t || t.ev != null) continue;
    if (rvOn(s, kind)) { t.ev = Math.max(RV.ev0, t.rep || 0); t.yr = t.ym = t.yn = 0; if (t.frep != null) t.rep = t.frep; }
    else if (RV_ONLY[kind] && t.rep != null && t.months) t.ev = Math.max(RV.ev0, t.rep);
    if (RV_ONLY[kind]) delete t.rep; delete t.cEnd; delete t.frep;
  }
}
// 올해 실적의 눈금 (0 보통 · 1 폭만큼 잘함)
// v402: 연습생이 없는 곳의 음악 트레이너 (악기 · 버츄얼 기획사)는 데뷔시킬 제자가 없어 보통이 다르다
function rvKy(kind, t) { return t.hd ? 'hd' : kind === 'trainer' && (TR_INST.includes(t.k) || (AG[t.ag] || {}).kind === 'vtuber') ? 'trin' : kind; }
function rvZ(kind, t) { const K = RV.yr[rvKy(kind, t)], r = (t.yn || 0) / 12; /* 11월에 들어온 사람은 다음 12월에 14달 몫 (켄고 검수) */ return r > 0 ? ((t.yr || 0) / (t.lead && !t.hd ? LEAD_MULT : 1) - K[0] * r) / (K[1] * Math.sqrt(r)) : 0; }
function rvYrTxt(kind, t) { return (t.yn || 0) >= RV.mn ? RV.g[rvGi(rvZ(kind, t))] : '-'; }
function rvRows(kind, t) { return [['업무 평가', `${Math.round(rvEv(t))}${t.gd && t.gd[1] != null ? ` · 지난해 ${RV.g[t.gd[1]]}` : ''}${t.cut ? ' · 정리해고 대상' : ''}`], ['올해 실적', rvYrTxt(kind, t)]]; }
// 달마다 한 일 → 올해 실적. musicstaff.js empRep
function rvAdd(kind, t, v) { const w = v * (t.lead && !t.hd ? LEAD_MULT : 1); t.yr = Math.round(((t.yr || 0) + w) * 100) / 100; return w; }
// 달마다 점수에 붙는 작은 몫 (한 해를 다 합쳐 ±mo 안 · 70을 넘으면 오르는 몫이 줄어 100에서 0)
function rvStep(kind, t) {
  const r = Math.min(1, (t.yn || 0) / 12), y0 = t.ym || 0, y1 = U.clamp((RV.me[0] + RV.me[1] * U.clamp(rvZ(kind, t), -3, 3)) * r, -RV.mo, RV.mo), d = y1 - y0;
  t.ym = Math.round(y1 * 1000) / 1000; t.ev = U.clamp(rvEv(t) + d * (d > 0 ? U.clamp((100 - rvEv(t)) / (100 - RV.ld0), 0, 1) : 1), 0, 100);
}
// 다니는 세계 회사의 열쇠 · 바로 윗사람 [번호, 직함]
function rvKey(s, kind) { const t = s.tracks[kind]; if (!wcoOn(s)) return null; if (kind === 'marketer' || kind === 'translator') { const c = coByKey(t.ag); return c ? wcoKeyC(s, c.n) : null; } return t.ag ? 'ag:' + t.ag : t.agN ? wcoKeyC(s, t.agN) : null; }
function rvBoss(s, kind) {
  const t = s.tracks[kind], k = rvKey(s, kind), c = k && s.w.C[k], ld = LD_ALL.includes(kind), L = !t.hd && !t.lead && ld ? ldNow(s, kind) : null;
  if (L) return [L, '팀장']; const h = c && ld && !t.hd ? ldHdNow(s, k, t.dv) : null; if (h) return [h, '본부장'];
  return c && c.ceo && wcoAlive(s, c.ceo) ? [c.ceo, '대표'] : null;
}
function rvTrait(s, id) { const x = s.people[id], r = wOn(s) && s.w.P[id]; return x && x.trait || r && r.tr || ''; }
function rvBias(s, id) { const x = s.people[id]; return (RV.tr[rvTrait(s, id)] || 0) + (x ? U.clamp(((x.aff || 0) - 50) / 50, -1, 1) * RV.aff : 0); }
// 월급을 올릴 형편이 아닌 회사 (빚 · 긴축 · 파산 위기)
function rvTight(s, k) { const c = k && s.w.C[k]; return !!c && (c.m != null && c.m < 0 || c.st < 0 || !!c.br); }
// 달마다 (musicstaff.js empMonth): 1월부터 새 월급 · 일한 달 세기 · 12월 평가
function rvMonth(s, kind, t) {
  if (t.nsal && calM(s) !== 11) { t.sal = Math.max(t.sal, t.nsal); delete t.nsal; }
  if (!matRest(s) && !s.hiatus) { t.yn = (t.yn || 0) + 1; rvStep(kind, t); }
  if (calM(s) !== 11 || t.rvy === calY(s)) return;
  if ((t.yn || 0) < RV.mn) { t.rvy = calY(s); t.ym = 0; return; } // 들어온 지 얼마 안 됐다 (올해 한 일은 다음 해 몫으로)
  if (!hasQd(s, 'rv_me', d => d.kind === kind)) queueEv(s, 'rv_me', 0, { kind }, true);
}
E({
  id: 'rv_me', cat: '회사', tag: 'career', title: '12월 업무 평가', keepPop: true,
  init(s, d) {
    const t = s.tracks[d.kind], y = calY(s); if (!rvOn(s, d.kind) || t.rvy === y || (t.yn || 0) < RV.mn) { d.skip = true; return; }
    const B = rvBoss(s, d.kind), k = rvKey(s, d.kind), g = d.g = rvGi(rvZ(d.kind, t) + (B ? rvBias(s, B[0]) : 0)), p = t.gd ? t.gd[1] : null;
    d.agN = t.agN; d.b = B && B[0]; d.bn = B ? `${ldName(s, B[0])} ${B[1]}` : ''; d.e0 = rvEv(t); t.ev = d.e1 = U.clamp(d.e0 + RV.pt[g], 0, 100); d.w0 = ldRkN(t);
    t.rvy = y; t.yr = 0; t.ym = 0; t.yn = 0; t.gd = [p, g]; d.y = y;
    if (t.cut) { if (g <= 1) d.fire = 1; else { delete t.cut; d.free = 1; } }
    else if (g === 0 && p === 0) {
      if (t.hd) { d.down = '본부장'; ldHdOff(s, d.kind); if (k && s.w.C[k]) cpUnhold(s, k); t.gd = null; } else if (t.lead) { d.down = LD_N[d.kind] || '팀장'; ldOff(s, d.kind); ldLook(s, d.kind); t.gd = null; } else { t.cut = 1; d.cut = 1; }
    }
    d.tight = rvTight(s, k) ? 1 : 0; d.cur = t.sal; const cap = d.cap = Math.max(t.sal, empSalCap(t)); d.sal = d.tight || d.down ? t.sal : Math.min(cap, Math.round(t.sal * (1 + RV.up[g]) / 1e4) * 1e4);
    d.p = d.fire || d.tight || d.down || d.sal >= cap ? 0 : U.clamp(RV.ask[g] + RV.pers * Math.pow(lv(me(s), 'pers') / 100, 1.3) + negoVb({ vb: me(s).tal.verbal }), 0.03, 0.85);
  },
  text: (s, d) => (d.b ? `${d.agN} ${josa(d.bn, '이가')} 올해 업무 평가를 전했다.\n"${(RV_SAY[rvTrait(s, d.b)] || RV_SAY.calm)[d.g >= 3 ? 0 : d.g === 2 ? 1 : 2]}"` : `${d.agN}에서 올해 업무 평가를 전했다.`)
    + (d.fire ? `\n\n정리해고 대상인 채로 올해도 '${RV.g[d.g]}' 평가를 받아 ${josa(d.agN, '을를')} 떠나게 됐다.` : d.cut ? `\n\n두 해 이어 '${RV.g[0]}' 평가를 받아 정리해고 대상에 올랐다.` : d.down ? `\n\n두 해 이어 '${RV.g[0]}' 평가를 받아 ${d.down} 자리에서 내려왔다.` : d.free ? '\n\n정리해고 대상에서 풀렸다.' : ''),
  html: (s, d) => `<div class="m-text">${U.esc(EVENTS.rv_me.text(s, d))}</div>` + infoTable([d.b ? ['평가한 사람', d.bn] : null, ['등급', RV.g[d.g]], ['업무 평가', `${Math.round(d.e0)} → ${Math.round(d.e1)}`], d.fire ? null : ['1월부터 월급', d.sal === d.cur ? `${fmtWon(d.cur)}${d.tight ? ' (긴축으로 동결)' : ''}` : `${fmtWon(d.cur)} → ${fmtWon(d.sal)}`]].filter(Boolean)),
  ch(s, d) {
    const on = s => rvOn(s, d.kind) && s.tracks[d.kind].agN === d.agN, set = (s, v) => { const t = s.tracks[d.kind]; if (v > t.sal) t.nsal = v; };
    if (d.fire) return [{ t: '짐을 정리한다', f: s => on(s) ? leaveEmp(s, d.kind, '정리해고') + fx(s, { stress: 8 }) : '' }];
    const O = [{ t: '받아들인다', f: s => { if (!on(s)) return ''; set(s, d.sal); return `올해 업무 평가는 '${RV.g[d.g]}'. ${d.sal > d.cur ? `1월부터 월급 ${josa(fmtWon(d.sal), '을를')} 받는다.` : '월급은 그대로다.'}`; } }];
    if (d.p) O.push({ t: '연봉을 협상한다', h: `받아들여질 가능성 ${fmtPct(d.p)}`, f: s => {
      if (!on(s)) return ''; const x = s.people[d.b], w = d.bn || '회사';
      if (U.chance(d.p)) { const v = Math.min(d.cap, Math.round(d.sal * (1 + RV.plus) / 1e4) * 1e4); set(s, v); return `${josa(w, '이가')} 제안을 받아들였다. 1월부터 월급 ${josa(fmtWon(v), '을를')} 받는다.`; }
      if (x) x.aff = Math.max(0, (x.aff || 0) - RV.no); set(s, d.sal); return `${josa(w, '이가')} 난색을 보였다. ${d.sal > d.cur ? `회사가 제시한 ${josa(fmtWon(d.sal), '으로')} 정해졌다.` : '월급은 그대로다.'}`;
    } });
    return O;
  },
});
// 회사가 일손을 줄일 때 (worldco.js wcoStLoose): 정리해고 대상인 플레이어가 그 팀에 있으면 맨 먼저
function rvOutFirst(s, k, b, tk) {
  const kind = ldGk(s, k, b), t = kind && ldAt(s, kind, k) ? s.tracks[kind] : null; if (!t || !t.cut || t.lead || t.hd || b === 'tr' && t.k !== tk || hasQ(s, 'rv_out')) return false;
  queueEv(s, 'rv_out', 0, { kind }); return true;
}
E({
  id: 'rv_out', cat: '회사', tag: 'career', title: '정리해고 통보', keepPop: true,
  init(s, d) { const t = s.tracks[d.kind]; if (!rvOn(s, d.kind) || !t.cut) { d.skip = true; return; } d.agN = t.agN; },
  text: (s, d) => `${josa(d.agN, '이가')} 인원을 줄이기로 하면서, 정리해고 대상으로 올라 있던 ${me(s).name}에게 퇴사를 통보했다.`,
  ch: (s, d) => [{ t: '짐을 정리한다', f: s => rvOn(s, d.kind) ? leaveEmp(s, d.kind, '정리해고') + fx(s, { stress: 8 }) : '' }],
});
// ── 세계 회사의 직원 (업계 기록 r) — 12월에 창 없이 ──
// r.ev 업무 평가 (회사를 옮겨도 이어진다) · r.rv 지금 회사에서의 것 { g [재작년, 작년] 등급 · d 불만 · s 월급 · s0 첫 월급 (만원) · c 정리해고 대상 · n 이 해까지 팀장을 맡지 못한다 } — 그 회사를 나오면 지운다 (rvWOff)
function rvWEv(r, top) { return !r ? RV.ev0 : r.ev != null ? r.ev : top ? RV.ld0 : RV.ev0; }
let RV_KEEP = 0; // 내가 그 회사를 맡을 때는 받은 평가 · 월급을 이어 온다 (rvC)
function rvKeep(f) { RV_KEEP++; try { return f(); } finally { RV_KEEP--; } }
function rvWOff(r) { if (!r || RV_KEEP) return; delete r.rv; if (r.ev != null && r.ev < RV.lo) r.ev = RV.lo; }
// 겨루기에 더하는 값: 팀장 문턱보다 위 · 아래인 만큼 (플레이어와 같은 무게 — lead.js LD.rep)
function rvWV(r) { return (rvWEv(r) - LEAD_UP) * LD.rep; }
function rvWNo(s, r) { return !!(r && r.rv && r.rv.n >= calY(s)); }
// 불만의 몫 (0~1)
function rvGr(r) { return U.clamp((r && r.rv && r.rv.d || 0) / 100, 0, 1); }
// 월급 (원): 그 회사 첫 월급에서 해마다 오른 값. 아직 첫 12월을 안 지났으면 v (지금 실력의 월급)
function rvSal(r, v) { return r && r.rv && r.rv.s ? r.rv.s * 1e4 : v; }
// 그 회사의 직원 모두 [{ id, b 팀, x 자리 없는 직원, top, dv 본부, sk 실력, need 자리가 바라는 실력, sal 지금 실력의 월급 }]
function rvWList(s, k) {
  const sl = wcoSlot(k), c = s.w.C[k], f = WCO_MF[sl.kd] || 'music', O = [], P = s.w.P, J = { mk: 'mkt', hh: 'cast', al: 'anr', tr: 'trainer', hd: 'mkt', hf: 'hf' };
  for (const b of new Set(ldSeats(k, sl).map(ldB))) {
    const T = ldTops(s, k, b);
    for (const id of b === 'hd' ? T : new Set(ldMem(s, k, b))) { if (!P[id] || !wcoAlive(s, id)) continue; const top = T.includes(id), sk = ldSk(s, id, b), jb = b === 'tr' && cuIsM(P[id]) ? 'tmgr' : J[b]; O.push({ id, b, top, dv: P[id].dv || 0, sk, need: b === 'hd' ? WCO_J.hd.L[sl.t] : ldMemStd(s, k, b, top), sal: coStaffSal(jb, f, sk) * (b === 'hd' ? LD.hd.wc : 1) }); }
  }
  for (const [x, id] of wcoXIds(s, k, c)) { if (x === 'xt' && O.some(o => o.id === id) || milOn(s, id) /* v461 */) continue; /* v402: 트레이닝 매니저는 위 트레이닝 팀에서 */ const sk = x === 'xt' ? cuWMgV(s, id, sl.kd) : wcoLv(s, id, WCO_J[x].k), job = WCO_J[x].job; O.push({ id, b: x, x: 1, top: x === 'xe' && c.xel === id, /* v405: 편집팀장 */ dv: 0, sk, need: coStaffLE(sl.t, job), sal: coStaffSal(job, f, sk) }); }
  return O;
}
// 바로 윗사람: 번호 · 'me' 플레이어 · null (대표 자리가 빔)
function rvWBoss(s, k, e, L) {
  const c = s.w.C[k], ok = o => !o.dv || !e.dv || o.dv === e.dv, me = kind => { const t = kind && s.tracks[kind]; return t && (!t.dv || !e.dv || t.dv === e.dv); };
  if (e.b !== 'hd') {
    if (!e.top && (!e.x || e.b === 'xe')) { const kd = ldGk(s, k, e.b); if (kd && ldAt(s, kd, k) && ldIsLead(s, kd) && me(kd)) return 'me'; const T = L.find(o => o.top && o.b === e.b && ok(o)); if (T) return T.id; }
    const h = ldMeHd(s, k); if (h && me(h)) return 'me'; const H = L.find(o => o.b === 'hd' && ok(o)); if (H) return H.id;
  }
  return c.ceo && wcoAlive(s, c.ceo) ? c.ceo : null;
}
function rvWLv(s, k, e) { return e === 'me' ? 1 : s.w.C[k].ceo === e ? 0 : 1; } // 대표는 '매우 높음'의 수에 제한이 없다
// 팀장 · 본부장이 줄 수 있는 '매우 높음'의 수
function rvTopN(n) { return Math.ceil(n / 3); }
// 한 해가 지난 뒤의 불만: g 받은 등급 · g0 실적대로의 등급 · sh 등급보다 덜 오른 월급 (%p — 더 올랐으면 음수)
function rvD(d0, tr, g, g0, sh) { const G = RV.gr; let d = (g < g0 ? G.g[0] : G.g[1]) * Math.abs(g0 - g) + (sh > 0.5 ? G.s[0] * sh : sh < -0.5 ? -G.s[1] * sh : 0); d = d > 0 ? d * (G.tr[tr] || 1) : d - G.ok; return Math.round(U.clamp((d0 || 0) + d, 0, 100)); }
// 한 사람의 평가를 적는다 (g 받은 등급 · g0 실적대로의 등급 · tight 월급 동결)
function rvWSet(s, k, e, g, g0, tight) {
  const r = s.w.P[e.id], v = r.rv = r.rv || {}, y = calY(s), p = v.g ? v.g[1] : null, R1 = x => Math.round(x * 10) / 10;
  r.ev = R1(U.clamp(rvWEv(r, e.top) + RV.pt[g] + U.clamp(RV.w.mo[0] + RV.w.mo[1] * e.z - RV.w.mo[2] * Math.max(0, rvWEv(r, e.top) - RV.ld0), -RV.mo, RV.mo), 0, 100));
  const b = v.s || Math.round(e.sal / 1e4), s0 = v.s0 = v.s0 || b, cap = Math.max(b, Math.round(s0 * RV.cap)), want = Math.min(cap, b * (1 + RV.up[g])), n = tight ? b : Math.round(want), sh = (want - n) / b * 100;
  v.s = n; v.g = [p, g];
  v.d = rvD(v.d, r.tr, g, g0, sh); if (!v.d) delete v.d;
  if (v.n && v.n < y) delete v.n;
  if (v.c) { if (g > 1) delete v.c; else return 'out'; }
  else if (g === 0 && p === 0) { if (e.top) return 'down'; v.c = 1; }
  return '';
}
// 회사에서 내보낸다 · 팀장 자리에서 내려온다 (본부장은 회사를 떠난다)
function rvWOut(s, k, e, y) {
  const c = s.w.C[k], r = s.w.P[e.id], tk = r.tk; (c.nr = c.nr || {})[e.id] = y;
  if (e.x) { const A = c[e.b], i = A ? A.indexOf(e.id) : -1; if (i >= 0) { wcoOut(s, k, A, i, y, 'gone'); c[e.b] = A.filter(Boolean); if (!c[e.b].length) delete c[e.b]; } return; }
  if (ldLeave(s, e.id, k, e.b, y, 'gone') && e.b === 'tr') ldTrFill(s, k, tk);
}
// 팀장 자리 (g)를 내놓고 팀원으로 (rvWDown · v461 mil.js milDown)
function ldStep(s, k, b, g, id) {
  const c = s.w.C[k], r = s.w.P[id];
  if (g !== b) { delete c[g]; ldTitle(s, k, b, id, false); } else if (b === 'tr') c.trl = null;
  else if (b === 'al') { const A = c.anr; A[0] = null; let i = A.findIndex((z, j) => j && !z); if (i < 0) i = Math.max(1, A.length); warSit(s, k, i, r, r.ps[0]); ldTitle(s, k, b, id, false); }
  else { c[b] = null; (c[WCO_TX[b]] = c[WCO_TX[b]] || []).push(id); }
}
function rvWDown(s, k, e, y) {
  const c = s.w.C[k], b = e.b, id = e.id, r = s.w.P[id]; if (b === 'hd') { rvWOut(s, k, e, y); return; }
  if (b === 'xe') { if (edWIds(s, k).some(z => z !== id && !rvWNo(s, s.w.P[z]))) { ldLeft(s, k, 'xe', id, 'down'); c.xel = null; r.rv = Object.assign(r.rv || {}, { n: y + 2, g: null }); edLead(s, k); } else r.rv.c = 1; return; } // v405: 편집팀장
  const g = ldSlots(k, b).find(x => ldTop(s, k, x) === id); if (!g) return;
  //   팀에 이어받을 사람이 없으면 (혼자인 팀 · 남은 사람이 플레이어뿐) 내려오는 대신 정리해고 대상으로 (내 회사와 같게 — rvCoSet)
  if (!ldTeam(s, k, g).some(z => z !== id && !rvWNo(s, s.w.P[z]))) { r.rv.c = 1; return; }
  ldLeft(s, k, g, id, 'down');
  ldStep(s, k, b, g, id);
  r.rv = Object.assign(r.rv || {}, { n: y + 2, g: null });
}
// 처음 세계 · 하던 저장: 직급에 맞는 점수
function rvWInit(s) { npcSeeded(s.w.id + ':rv0', () => { for (const k in s.w.C) { const sl = wcoSlot(k); if (!sl || wcoMine(s, k)) continue; for (const e of rvWList(s, k)) { const r = s.w.P[e.id], E = RV.w.ev; if (r.ev == null) r.ev = U.int(...(e.b === 'hd' ? E.hd : e.top ? E.t : E.m)); } } }); }
// 12월 (worldco.js wcoMonth 끝): 회사마다 윗사람이 바로 아래 직원을. 플레이어가 팀장 · 본부장이면 그 아래 사람은 창에서 (rv_team)
function rvWYear(s) {
  const y = calY(s), M = [];
  npcSeeded(s.w.id + ':rv:' + y, () => {
    for (const k of Object.keys(s.w.C)) {
      const sl = wcoSlot(k); if (!sl || sl.o && sl.o.off || wcoMine(s, k)) continue;
      const L = rvWList(s, k), tight = rvTight(s, k), PF = {}, W = RV.w, B = {}; if (!L.length) continue;
      const pf = e => { const q = e.b + e.dv; if (PF[q] == null) { const g = e.x ? 'x' : ldSlots(k, e.b).find(x => ldDvOf(s, k, x) === e.dv) || e.b; PF[q] = ldPerf(s, k, g); } return PF[q]; };
      for (const e of L) {
        const w = e.top ? W.wl : W.w, C = x => U.clamp(x, -2.5, 2.5); e.pf = pf(e); e.z = w[0] * C((e.sk - e.need - W.sk[e.top ? 1 : 0]) / W.sk[2]) + w[1] * C((e.pf - W.pf[0]) / W.pf[1]) + w[2] * U.normal(0, 1);
        const o = rvWBoss(s, k, e, L); (B[o] = B[o] || []).push(e);
      }
      const T = [];
      for (const o in B) {
        for (const e of B[o]) { e.g0 = rvGi(e.z); e.g = o === 'me' ? e.g0 : rvGi(e.z + (o === 'null' ? 0 : rvBias(s, o))); }
        if (o === 'me' || s.w.C[k].ceo !== o && o !== 'null') { const Q = B[o].filter(e => e.g === 4).sort((a, b) => b.z - a.z); Q.slice(rvTopN(B[o].length)).forEach(e => { e.g = 3; }); }
        if (o === 'me') { M.push([k, B[o], tight]); continue; }
        for (const e of B[o]) T.push([e, rvWSet(s, k, e, e.g, e.g0, tight)]);
      }
      rvWDo(s, k, T, y);
    }
  });
  for (const [k, L, tight] of M) queueEv(s, 'rv_team', 0, { m: 'w', k, y, tight: tight ? 1 : 0, L: L.map(e => { const r = s.w.P[e.id]; return { id: e.id, b: e.b, x: e.x, top: e.top ? 1 : 0, dv: e.dv, nm: e.b === 'xe' && e.top ? LD_N.editor : e.top ? `${ldDvNm(k, e.dv)} ${LD_GN[e.b]}`.trim() : `${WCO_J[e.b === 'al' ? 'am' : e.b] ? WCO_J[e.b === 'al' ? 'am' : e.b].n : cuIsM(r) ? WCO_J.xt.n : trFieldN(r.tk)} · ${ldRkW(s, r, e.b === 'tr')}`, p: r.rv && r.rv.g ? r.rv.g[1] : null, z: Math.round(e.z * 100) / 100, g0: e.g0, g: e.g, sal: e.sal }; }) }, true);
}
function rvWDo(s, k, T, y) { const F = new Set(); for (const [e, r] of T) if (r) { (r === 'out' ? rvWOut : rvWDown)(s, k, e, y); if (!e.x) F.add(e.b); } for (const b of F) if (b === 'al') { warFix(s, k); ldFix(s, k, b); } else ldFix(s, k, b); }
// ── 플레이어가 평가한다 (팀장 · 본부장: 다니는 회사의 실제 팀 / 대표: 내 회사) — 12월 창 하나 ──
//   d { m 'w' 다니는 회사 | 'c' 내 회사, k 회사 열쇠, y, L 줄 [{ id, b, nm 자리, z, g0 실적대로의 등급, g 고른 등급, p 지난 등급, tx 올해 한 일, sal, cap, up 인상률, tg 월급 동결 }], B 권하는 등급 }
const RVU = [0, 0.01, 0.03, 0.06, 0.1, 0.15, 0.2]; // 대표가 고를 수 있는 인상률
function rvTeamIn(s, d, e) { const c = s.w.C[d.k]; return !!(c && s.w.P[e.id] && wcoAlive(s, e.id) && (e.x ? wcoXIds(s, d.k, c).some(z => z[1] === e.id) : ldMem(s, d.k, e.b).concat(ldTops(s, d.k, e.b)).includes(e.id))); }
function rvTeamDo(s, d) {
  const T = []; let n = 0;
  for (const e of d.L) {
    if (!rvTeamIn(s, d, e)) continue; const x = s.people[e.id], v = e.g - e.g0; n++;
    if (x && v) x.aff = U.clamp((x.aff || 0) + (v > 0 ? 2 : 4) * v, 0, 100);
    T.push([e, rvWSet(s, d.k, e, e.g, e.g0, d.tight)]);
  }
  rvWDo(s, d.k, T, d.y); return n;
}
function rvLim(d) { return d.m === 'w' ? rvTopN(d.L.length) : 99; }
function rvPick(what, id, v) {
  const s = S, ev = s && s.pending; if (!ev || ev.id !== 'rv_team') return; const d = ev.d, e = d.L.find(q => q.id === id);
  if (what === 'au') { const A = coAuto(coT(s)).on; if (A.rv) delete A.rv; else A.rv = 1; }
  else if (!e) return;
  else if (what === 'g') { if (+v === 4 && e.g !== 4 && d.L.filter(q => q.g === 4).length >= rvLim(d)) { toast(`'${RV.g[4]}'은 ${rvLim(d)}명까지 줄 수 있어요.`); return; } e.g = +v; if (!e.tg) e.up = RV.up[e.g]; }
  else if (what === 'up') { if (e.tg) return; const i = RVU.findIndex(u => u >= e.up - 1e-9), j = U.clamp((i < 0 ? RVU.length - 1 : i) + +v, 0, RVU.length - 1); e.up = RVU[j]; }
  const el = $('#mcard .m-html'); if (el) el.innerHTML = EVENTS.rv_team.html(s, d);
}
function rvNs(e, u) { return Math.max(e.sal, Math.min(e.cap, Math.round(e.sal * (1 + (u == null ? e.up : u)) / 1e4) * 1e4)); }
E({
  id: 'rv_team', cat: '회사', tag: 'career', bg: 'meeting', card: 'rv-card', keepPop: true,
  title: (s, d) => `${d.y}년 업무 평가`,
  init(s, d) {
    const on = d.m === 'w' ? wcoOn(s) && LD_ALL.some(j => ldAt(s, j, d.k) && (s.tracks[j].lead || s.tracks[j].hd)) : coOn(s);
    if (d.m === 'w') d.L = d.L.filter(e => rvTeamIn(s, d, e)); else d.L = d.L.filter(e => rvCoIn(s, e));
    if (!on || !d.L.length) { if (d.L.length) (d.m === 'w' ? rvTeamDo : rvCoDo)(s, d); d.skip = true; return; }
    d.B = d.L.map(e => [e.g, e.up]);
  },
  text: () => '',
  html(s, d) {
    const co = d.m === 'c', n4 = d.L.filter(e => e.g === 4).length, au = co && coAuto(coT(s)).on.rv, sum = co ? d.L.reduce((a, e) => a + rvNs(e) - e.sal, 0) : 0;
    let h = `<div class="cbp-who"><b class="cbp-un">${U.esc(co ? coT(s).name : wcoSlot(d.k).n)}</b>${co ? `<span>월급 <b>${sum ? '+' + fmtWon(sum) : '그대로'}</b></span>` : `<span>${RV.g[4]} <b>${n4} / ${rvLim(d)}</b>명</span>`}${d.L.some(e => e.tg) || d.tight ? '<span class="tag neg">긴축 · 월급 동결</span>' : ''}${co ? `<button type="button" class="cbp-au${au ? ' on' : ''}" data-rv="au">${au ? '✓ ' : ''}평가 맡기기</button>` : ''}</div>`;
    h += `<div class="cbp-w"><table class="cbp-t rv-t ${co ? 'c' : 'w'}"><thead><tr><th class="nm">이름</th>${co ? '<th>올해 한 일</th>' : ''}<th class="rs">올해 실적</th><th class="rs">지난해</th><th class="gd">등급</th>${co ? '<th class="sl">월급</th>' : ''}</tr></thead><tbody>`;
    for (const e of d.L) {
      const x = s.people[e.id], ns = co ? rvNs(e) : 0;
      h += `<tr><td class="nm"><b>${U.esc(x ? x.name : ldName(s, e.id))}</b><small>${U.esc(e.nm)}</small></td>${co ? `<td class="tx">${U.esc(e.tx || '-')}</td>` : ''}<td class="rs"><i class="rv-g g${e.g0}">${RV.g[e.g0]}</i></td><td class="rs">${e.p == null ? '-' : RV.g[e.p]}</td><td class="gd">${RV.g.map((n, i) => `<button type="button" class="rv-b g${i}${e.g === i ? ' on' : ''}" data-rv="g" data-id="${U.esc(e.id)}" data-v="${i}">${n}</button>`).join('')}</td>`
        + (co ? `<td class="sl">${e.ceo ? '<span class="muted">계약대로</span>' : `<b>${fmtWon(ns)}</b><span class="rv-u"><button type="button" data-rv="up" data-id="${U.esc(e.id)}" data-v="-1"${e.up <= 0 ? ' disabled' : ''}>−</button><i>${ns > e.sal ? '+' + pctN(e.up) : '그대로'}</i><button type="button" data-rv="up" data-id="${U.esc(e.id)}" data-v="1"${e.tg || e.up >= RVU[RVU.length - 1] || ns >= e.cap ? ' disabled' : ''}>+</button></span>`}</td>` : '') + '</tr>';
    }
    return h + '</tbody></table></div>';
  },
  form: () => [], sim: () => ({}),
  submitT: () => '평가 확정',
  cancel(s, d) { d.L.forEach((e, i) => { [e.g, e.up] = d.B[i]; }); return this.submit(s, d).log || ''; }, cancelT: () => '추천대로 한다', cancelK: () => 'mid',
  submit(s, d) { const a = d.L.filter(e => !e.ceo).reduce((q, e) => q + (d.m === 'c' ? rvNs(e) - e.sal : 0), 0), n = (d.m === 'w' ? rvTeamDo : rvCoDo)(s, d); return { log: `${d.y}년 업무 평가를 마쳤다. (${n}명${d.m === 'c' ? ` · 월급 ${a ? '+' + fmtWon(a) : '그대로'}` : ''})` }; },
});
// ── 내 회사의 직원 (x.co.wr) — { ev 점수 · g [재작년, 작년] · d 불만 · s0 첫 월급 · c 정리해고 대상 · no 붙잡은 달 · l0 올해 시작 때 가르치는 · 맡은 사람의 값 } ──
//   월급은 x.co.sal 그대로. 점수는 세계 기록 (r.ev)과 늘 같다 — 회사를 옮겨도 이어진다. 다니던 세계 회사를 내가 맡으면 받은 평가 · 불만 · 월급 (r.rv)도 이어진다
function rvCEv(x) { return x.co.wr ? x.co.wr.ev : RV.ev0; } // 읽기만 (company.js coHeadSort)
function rvC(s, x) {
  const c = x.co, r = wOn(s) && s.w.P[x.id]; if (c.wr) return c.wr;
  const v = r && r.rv, w = c.wr = { ev: Math.max(c.hdv ? RV.ld0 : RV.lo, r && r.ev != null ? r.ev : c.hdv ? RV.ld0 : RV.ev0), s0: v && v.s0 ? v.s0 * 1e4 : c.sal0 != null ? c.sal0 : c.sal };
  if (v) { if (v.g) w.g = v.g; if (v.d) w.d = v.d; if (v.c) w.c = 1; delete r.rv; } if (r) r.ev = w.ev; return w;
}
// 세계 회사에 돌려줄 때 (worldco.js wcoGive): 그 회사에서 받던 것 그대로
function rvCBack(s, L) { for (const [id, w, sal] of L) { const r = s.w.P[id]; if (!r || !(r.ps || r.ag)) continue; r.ev = w.ev; r.rv = { s: Math.round(sal / 1e4), s0: Math.round(w.s0 / 1e4) }; if (w.g) r.rv.g = w.g; if (w.d) r.rv.d = w.d; if (w.c) r.rv.c = 1; } }
function rvCKeep(s, t) { return coP(s, t.staff).filter(x => x.co).map(x => [x.id, rvC(s, x), x.co.sal]); }
function rvCTx(s, x) { const w = x.co && x.co.role === 'staff' ? rvC(s, x) : null; return w ? ` · 업무 평가 ${Math.round(w.ev)}${w.g && w.g[1] != null ? ` · 지난해 ${RV.g[w.g[1]]}` : ''}` : ''; }
function rvCTag(s, x) { const w = x.co && x.co.role === 'staff' ? rvC(s, x) : null; return !w ? '' : w.c ? '정리해고 대상' : (w.d || 0) >= RV.gr.q[0] ? '불만' : ''; }
// 세계 직원의 줄 (search.js)
function rvWTx(s, r) { return r && (r.ps && !/ceo/.test(r.ps[3] || '') || r.ag && r.tk) && r.ev != null ? `${Math.round(r.ev)}${r.rv && r.rv.g && r.rv.g[1] != null ? ` · 지난해 ${RV.g[r.rv.g[1]]}` : ''}` : ''; }
function rvCoIn(s, e) { const t = coT(s); if (e.ceo) { const C = coCeo(t, e.f); return !!C && C.id === e.id; } const x = s.people[e.id]; return !!(x && x.co && x.co.role === 'staff' && t.staff.includes(e.id)); }
// 그 직원의 올해 실제 기록 → [0~1 성과 (없으면 null), 글]
//   낸 곡 · 앨범의 최고 순위 (회사가 클수록 기대가 높다) · 가르친 사람이 자란 레벨 · 맡은 채널의 구독자 · 새로 들인 사람 · 공개한 작품
const RVC = { rk: [0, 0.3, 0.45, 0.6], rw: 0.9, gr: [7, 14], ch: [0.06, 0.25], tr: [55, 8, 30], pj: [58, 45], no: 0.45 };
function rvCoPf(s, t, x) {
  const c = x.co, f = coStaffF(t, x), y = calY(s), T = coGrpTier(t, f), dv = c.hdv || dvOfX(t, f, x), C = v => U.clamp(v, 0, 1), avg = L => L.reduce((a, b) => a + b, 0) / L.length, j = c.job;
  if (f === 'video' || f === 'anime') {
    const L = ((f === 'video' ? t.vdone : t.adone) || []).filter(p => p.y === y); if (!L.length || j === 'cast') return [null, ''];
    const m = L.reduce((a, p) => a + (p.profit || 0), 0); return [C(0.5 + (avg(L.map(p => p.sc || 0)) - RVC.pj[0]) / RVC.pj[1]), `공개 ${L.length}편 · ${m < 0 ? '손실' : '이익'} ${fmtWon(Math.abs(m))}`];
  }
  if (f === 'sf') return sfMyPf(s, t, x); // v408 (sfco.js)
  if (f === 'mcn') {
    const CR = coCrs(s), l0 = rvC(s, x).l0 || {};
    if (j === 'cast') { const n = CR.filter(q => q.co && q.co.since != null && s.t - q.co.since < 12).length; return [C(0.3 + 0.14 * n), `새 크리에이터 ${n}명`]; }
    const L = CR.filter(q => l0[q.id] > 0 && q.yt), a = L.reduce((p, q) => p + l0[q.id], 0), b = L.reduce((p, q) => p + q.yt.subs, 0); if (!a) return [null, ''];
    return [C(0.5 + (b / a - 1 - RVC.ch[0]) / RVC.ch[1] / 2), `채널 ${L.length}개 · 구독자 ${b >= a ? '+' : '−'}${Math.round(Math.abs(b / a - 1) * 100)}%`];
  }
  //   v402: 트레이닝 매니저 — 연습생마다 배우는 특기에서 자란 값의 합 (고른 네 특기면 트레이너 넷 몫이라 넷으로 나눈다)
  if (j === 'tmgr' && !c.hdv) { const l0 = rvC(s, x).l0 || {}, D = Object.keys(l0).map(id => s.people[id]).filter(q => q && q.co).map(q => (cuSum(q) - l0[q.id]) / CU.n); if (!D.length) return [null, '']; const m = avg(D); return [C(0.5 + (m - RVC.gr[0]) / RVC.gr[1]), `연습생 ${D.length}명 · 평균 +${Math.max(0, m).toFixed(1)}`]; }
  if (j === 'trainer' && !c.hdv) {
    const l0 = rvC(s, x).l0 || {}, D = Object.keys(l0).map(id => s.people[id]).filter(q => q && q.co && has(q, c.k)).map(q => lv(q, c.k) - l0[q.id]); if (!D.length) return [null, ''];
    const m = avg(D); return [C(0.5 + (m - RVC.gr[0]) / RVC.gr[1]), `가르친 ${D.length}명 · 평균 +${Math.max(0, m).toFixed(1)}`];
  }
  if (j === 'cast') {
    const N = coP(s, t.tr.concat(...t.groups.map(g => g.members))).filter(q => q.co && (q.co.f || 'music') === f && q.co.since != null && s.t - q.co.since < 12); if (!N.length) return [null, ''];
    const m = avg(N.map(q => { const P = coSkillsOf(q).map(k => q.sk[k].pot).sort((a, b) => b - a).slice(0, 2); return P.length ? avg(P) : 0; })); return [C(0.5 + (m - RVC.tr[0] - RVC.tr[1] * (T - 1)) / RVC.tr[2]), `새 연습생 ${N.length}명`];
  }
  const G = t.groups.filter(g => coGF(g) === f && (j === 'prod' ? g.prod === x.id : !dv || dvOfK(t, f, g.id) === dv)), L = G.flatMap(g => (g.disc || []).filter(a => a.y === y)); if (!L.length) return [null, ''];
  const q = p => !p || p > 100 ? 0 : 1 - Math.log(p) / Math.log(100) * RVC.rw, b = L.reduce((a, d) => d.peak && (!a || d.peak < a) ? d.peak : a, 0);
  return [C(0.5 + avg(L.map(d => q(d.peak))) - RVC.rk[T]), `발매 ${L.length}번 · ${b && b <= 100 ? `최고 ${b}위` : '100위 밖'}`];
}
// 올해 시작 때의 값 (가르치는 사람의 레벨 · 맡은 채널의 구독자)
function rvCoL0(s, t, x) {
  const c = x.co, f = coStaffF(t, x), w = rvC(s, x), o = {};
  if (c.hdv || c.job === 'cast') { delete w.l0; return; }
  //   켄고 검수: 편집자는 편집을 맡은 채널만 (policy.js pvEdSet) · 본부가 있으면 그 트레이너가 가르치는 본부 사람만 (lead.js dvTrPool)
  const ES = c.job !== 'edit' ? null : EDX.on ? new Set(edCoOf(s, x.id).map(q => q.x.id)) : pvEdSet(s) /* v405: 그 편집자가 맡은 채널만 */, my = dv => !dvF(t, f) || dvTrPool(s, t, f, c.k, dv).L.includes(x);
  if (f === 'mcn') for (const q of coCrs(s)) { if (q.yt && (!ES || ES.has(q.id))) o[q.id] = q.yt.subs; }
  else if (c.job === 'tmgr') for (const q of coTrainees(s, null, f)) o[q.id] = Math.round(cuSum(q) * 10) / 10;
  else if (c.job === 'trainer') for (const q of coP(s, (my('') ? t.tr : []).concat(...t.groups.filter(g => coGF(g) === f && my(dvOfK(t, f, g.id))).map(g => g.members)))) { if (q.co && (q.co.f || f) === f && has(q, c.k)) o[q.id] = Math.round(lv(q, c.k) * 10) / 10; }
  if (Object.keys(o).length) w.l0 = o; else delete w.l0;
}
// 자리 이름: '제1본부 본부장' · '마케팅 팀장' · '댄스 트레이너'
function rvCoNm(t, f, x, head) { const c = x.co; return c.hdv ? `${(dvBy(t, f, c.hdv) || { n: '' }).n} 본부장`.trim() : head ? `${CO_TEAM_N[coTeamOf(c.job)].replace(/ ?팀$/, '')} 팀장` : coStaffN(x); }
// 회사마다 직원 줄 [{ x, id, f, job, hd, top, dv, z, tx, nm, bs 윗사람 'me' | 번호 }]
function rvCoList(s, t) {
  const O = [], W = RV.w, y = calY(s);
  npcSeeded((s.w && s.w.id || 'x') + ':rvc:' + y, () => {
    for (const f of coFields(t)) {
      const C = coCeo(t, f), T = coGrpTier(t, f), tp = coTight(t, f), H = {}, J = {};
      for (const x of coStaff(s, null, f).filter(x => !milOn(s, x.id, x)) /* v461 */) {
        const c = x.co, job = c.job, tj = coTeamOf(job), tms = c.hdv || !CO_TEAM_ORD.includes(tj) ? null : (J[tj] = J[tj] || coTms(s, t, f, tj)), y0 = tms && tms.find(z => z.L.includes(x)), hd = y0 && y0.H, dv = c.hdv || dvOfX(t, f, x), top = !!c.hdv || !tms || hd === x || !hd;
        const need = c.hdv ? WCO_J.hd.L[T] : job === 'anr' ? coRoleVals(T, 0).lv - (top ? 12 : 23) : coStaffLE(T, job) - (top || tj === 'trainer' ? 0 : 4), sk = c.hdv ? dvHdV(x) : job === 'trainer' ? teachLv(x, c.k) : job === 'tmgr' ? cuPV(x) : job === 'edit' ? lv(x, 'edit') : job === 'prod' ? lv(x, 'compose') : coHeadLv(x);
        const [pf, tx] = rvCoPf(s, t, x), w = top ? W.wl : W.w, K = v => U.clamp(v, -2.5, 2.5), z = w[0] * K((sk - need - W.sk[top ? 1 : 0]) / W.sk[2]) + (pf == null ? 0 : w[1] * K((pf - W.pf[0]) / W.pf[1])) + RVC.no * U.normal(0, 1);
        const e = { x, id: x.id, f, job, b: job, hd: !!c.hdv, top, dv, z, tx, C, tp, nm: rvCoNm(t, f, x, tms && hd === x), tm: hd && hd !== x ? hd.id : null }; if (c.hdv) H[c.hdv] = x.id; O.push(e);
      }
      for (const e of O) if (e.f === f && !e.bs) e.bs = e.hd ? (C ? C.id : 'me') : e.top ? (e.dv && dvHd(s, t, f, e.dv) ? dvHd(s, t, f, e.dv).id : C ? C.id : 'me') : e.tm;
    }
  });
  return O;
}
// 월급을 올릴 형편이 아닌 내 회사
function coTight(t, f) { return coM(t, f) < 0; }
function rvCoRow(s, t, e) { const w = rvC(s, e.x), c = e.x.co; return { id: e.id, f: e.f, nm: coFields(t).length > 1 ? `${coFName(t, e.f)} ${e.nm}` : e.nm, z: Math.round(e.z * 100) / 100, g0: e.g0, g: e.g0, p: w.g ? w.g[1] : null, tx: e.tx, sal: c.sal, cap: Math.max(c.sal, Math.round(w.s0 * (c.hdv ? DV.sal : 1) * RV.cap / 1e4) * 1e4), up: e.tp ? 0 : RV.up[e.g0], tg: e.tp ? 1 : 0, top: e.top ? 1 : 0 }; }
// 한 사람의 평가를 적는다 (up 인상률). 두 해 이어 '매우 낮음'이면 팀장은 자리에서 내려오고, 팀원은 정리해고 대상으로 표시만 (내보내는 것은 대표가)
function rvCoSet(s, t, e, g) {
  const x = s.people[e.id], c = x.co, v = rvC(s, x), p = v.g ? v.g[1] : null, ns = rvNs(e), want = rvNs(e, RV.up[g]), r = wOn(s) && s.w.P[e.id];
  v.ev = Math.round(U.clamp(v.ev + RV.pt[g] + U.clamp(RV.w.mo[0] + RV.w.mo[1] * e.z - RV.w.mo[2] * Math.max(0, v.ev - RV.ld0), -RV.mo, RV.mo), 0, 100) * 10) / 10; if (r) r.ev = v.ev;
  v.d = rvD(v.d, x.trait, g, e.g0, (want - ns) / e.sal * 100); if (!v.d) delete v.d; v.g = [p, g];
  if (c.sal0 != null && ns > e.sal) c.sal0 = Math.round(c.sal0 * ns / e.sal / 1e4) * 1e4; c.sal = ns;
  if (v.c) { if (g > 1) delete v.c; }
  else if (g === 0 && p === 0) {
    if (c.hdv) { dvHdOff(s, t, x); coTmSync(s, t, e.f); v.g = null; addLog(s, `${josa(x.name, '이가')} 두 해 이어 '${RV.g[0]}' 평가를 받아 본부장 자리에서 내려왔다.`, 'career'); return; }
    const cj = coTeamOf(c.job), y = CO_TEAM_ORD.includes(cj) ? coTms(s, t, e.f, cj).find(z => z.H === x) : null, q = y && coHeadSort(y.L.filter(z => z !== x))[0];
    if (q) { coHeadSet(s, t, e.f, cj, q, 1); v.g = null; addLog(s, `${josa(x.name, '이가')} 두 해 이어 '${RV.g[0]}' 평가를 받아 팀장 자리에서 내려왔다. 새 팀장은 ${q.name}.`, 'career'); } else { v.c = 1; addLog(s, `${josa(x.name, '이가')} 두 해 이어 '${RV.g[0]}' 평가를 받아 정리해고 대상이 됐다.`, 'career'); }
  }
}
function rvCoDo(s, d) {
  const t = coT(s); let n = 0;
  for (const e of d.L) { if (!rvCoIn(s, e)) continue; n++; if (e.ceo) { const C = coCeo(t, e.f); C.mood = U.clamp((C.mood == null ? 60 : C.mood) + (e.g - e.g0) * 5 + (e.g - 2) * 2, 0, 100); C.gd = [C.gd ? C.gd[1] : null, e.g]; continue; } const x = s.people[e.id], v = e.g - e.g0; if (v && !e.bs) x.aff = U.clamp((x.aff || 0) + (v > 0 ? 2 : 4) * v, 0, 100); rvCoSet(s, t, e, e.g); }
  return n;
}
// CEO의 올해: 목표 순이익을 얼마나 이뤘나
function rvCeoG(t, f, C) { const n = coBizNet(t.f[f].Y || {}), g = C.goal || 0, q = g > 0 ? n / g : n > 0 ? 1.1 : 0; return n < 0 && g > 0 ? 0 : q >= 1.4 ? 4 : q >= 1 ? 3 : q >= 0.6 ? 2 : q >= 0.25 ? 1 : g > 0 ? 0 : 1; }
// 플레이어가 남의 회사 CEO일 때 1월에 받는 회사 평가 (company.js hireYear)의 다섯 단계 말: 달성하면 높음, 크게 넘기면 매우 높음 · 못 미치면 얼마나 모자란가로 (보너스 · 물러남은 달성 여부 그대로)
function rvHireG(H, r) {
  const v = r.v || 0, g = H.goal || 0;
  if (H.dir === 'profit') { if (r.hit) return g < 0 ? (v > 0 ? 4 : 3) : g > 0 && v >= g * 1.4 ? 4 : 3; return g > 0 ? (v >= g * 0.8 ? 2 : v >= 0 ? 1 : 0) : g < 0 ? (v >= g * 1.5 ? 1 : 0) : 1; }
  if (H.dir === 'grow') { if (H.gk === 'fans') { const q = g > 0 ? v / g : 1; return r.hit ? (q >= 1.15 ? 4 : 3) : q >= 0.92 ? 2 : q >= 0.8 ? 1 : 0; } const d = v - g; return r.hit ? (d >= 4 ? 4 : 3) : d >= -2 ? 2 : d >= -5 ? 1 : 0; }
  return r.hit ? (v > g ? 4 : 3) : 1;
}
// 12월 (company.js coMonth): CEO · 본부장 · 팀장이 저마다 바로 아래 직원을, 대표는 창 하나에서
function rvCoYear(s, t) {
  const y = calY(s), Me = [], B = {}; if (t.rvy === y) return; t.rvy = y;
  for (const f of coFields(t)) { const C = coCeo(t, f); if (C && !C.act && ceoP(s, C)) { const g = rvCeoG(t, f, C), n = coBizNet(t.f[f].Y || {}); Me.push({ id: C.id, f, ceo: 1, nm: `「${coFName(t, f)}」 CEO`, z: 0, g0: g, g, p: C.gd ? C.gd[1] : null, tx: `순이익 ${n < 0 ? '−' : ''}${fmtWon(Math.abs(n))} · 목표 ${fmtWon(C.goal || 0)}`, sal: C.sal, cap: C.sal, up: 0 }); } }
  for (const e of rvCoList(s, t)) if ((e.m0 = (s.t - e.x.co.since)) >= RV.mn) { e.g0 = rvGi(e.z); (B[e.bs] = B[e.bs] || []).push(e); }
  for (const o in B) {
    if (o === 'me') { Me.push(...B[o].sort((a, b) => b.hd - a.hd).map(e => rvCoRow(s, t, e))); continue; }
    const L = B[o].map(e => Object.assign(rvCoRow(s, t, e), { bs: o, g: rvGi(e.z + (RV.tr[rvTrait(s, o)] || 0)) })), Q = L.filter(e => e.g === 4).sort((a, b) => b.z - a.z);
    Q.slice(rvTopN(L.length)).forEach(e => { e.g = 3; }); for (const e of L) if (!e.tg) e.up = RV.up[e.g]; rvCoDo(s, { L });
  }
  for (const x of coP(s, t.staff)) if (x.co) rvCoL0(s, t, x);
  if (!Me.length) return; const d = { m: 'c', y, L: Me };
  if (coAuto(t).on.rv || s.army) { const a = Me.reduce((q, e) => q + (e.ceo ? 0 : rvNs(e) - e.sal), 0), n = rvCoDo(s, d); addLog(s, `${y}년 업무 평가를 맡겼다. (${n}명 · 월급 ${a ? '+' + fmtWon(a) : '그대로'})`, 'career'); } else queueEv(s, 'rv_team', 0, d, true);
}
// ── 떠나려는 직원 (내 회사) — 다른 회사가 데려가려 하거나 (실제로 빈자리가 난 세계 회사만 · 한 회사가 한 해에 한 명까지 부른다 — 회사 기록 c.rvo) 불만이 쌓여 스스로 ──
const RVK = { p: [0.06, 0.09], yr: 24, pf: 0.35, no: 24, up: [1.1, 1.25], J: { mkt: 'mk', cast: 'hh', anr: 'al', trainer: 'tr', tmgr: 'tr', hf: 'hf' /* v408 */ }, keep: [0.5, 0.35, 0.3, 0.45, 0.1], half: 0.28, ask: 0.3, raise: 0.1 };
function rvCoMonth(s, t) {
  if (!wOn(s)) return;
  for (const f of coFields(t)) {
    const L = coStaff(s, null, f).filter(x => !milOn(s, x.id, x) /* v461 */ && !(x.co.wr && x.co.wr.no != null && s.t - x.co.wr.no < RVK.no));
    for (const x of L) { const G = U.clamp(((rvC(s, x).d || 0) - RV.gr.q[0]) / (100 - RV.gr.q[0]), 0, 1); if (G > 0 && U.chance(1 - Math.pow(1 - RVK.pf * G * G * G, 1 / 12))) { rvCoAsk(s, t, f, x, null); return; } }
    if (!wcoOn(s)) continue;
    const E = L.filter(x => s.t - x.co.since >= RVK.yr && (x.co.hdv || RVK.J[x.co.job])); if (!E.length) continue;
    const x = U.wpick(E, q => { const g = (rvC(s, q).d || 0) / 100; return (1 + RV.gr.sc * g * g) * (0.4 + Math.pow(rvC(s, q).ev / 100, 2)); }), g = (rvC(s, x).d || 0) / 100;
    if (!U.chance(RVK.p[0] + RVK.p[1] * g * g)) continue;
    const o = rvCoOff(s, t, f, x); if (o) { const sf = sfVia(s, o.k, o.g, o.top, x.co.hdv ? null : x.co.job === 'tmgr' ? 'mgr' : x.co.job === 'trainer' && !o.top ? x.co.k : null); if (sf) o.sf = sf; /* v406: 서치펌을 거친 접촉 */ s.w.C[o.k].rvo = calY(s); rvCoAsk(s, t, f, x, o); return; }
  }
}
// 그 직원을 부를 만한 세계 회사의 실제 빈자리 { k, g 칸, top, sal }
function rvCoOff(s, t, f, x) {
  const c = x.co, T = coGrpTier(t, f), head = !c.hdv && CO_TEAM_ORD.includes(coTeamOf(c.job)) && coTms(s, t, f, c.job).some(y => y.H === x), sk1 = c.hdv ? null : c.job === 'trainer' ? teachLv(x, c.k) : c.job === 'tmgr' ? cuPV(x) : null, b = c.hdv ? 'hd' : RVK.J[c.job], r = wReg(s, x), y = calY(s), O = [], sk = b === 'hd' ? lv(x, 'biz') : coHeadLv(x);
  if (pAge(s, x) > LD.sc.a) return null;
  for (const k in s.w.C) {
    const sl = wcoSlot(k), q = s.w.C[k]; if (!sl || sl.o && sl.o.off || (sl.mk || 'kr') !== 'kr' || wcoMine(s, k) || q.rvo === y || !wcoNrOk(q, r, y) || !ldSeats(k, sl).some(z => ldB(z) === b) || b === 'tr' && !(c.job === 'tmgr' ? cuWNeed(s, k) > 0 : k.startsWith('ag:') && s.tp && s.tp.at && s.tp.at[k.slice(3)] && s.tp.at[k.slice(3)][c.k])) continue;
    for (const g of ldSlots(k, b)) if (!ldTop(s, k, g) && !ldHold(s, k, g) && sk >= ldNeed(s, k, g, true) && (sl.t > T || sl.t === T && head === false && !c.hdv || sl.t === T && q.r > (t.f[f].rep || 0) + 8 || sl.t === T - 1 && !head && !c.hdv)) O.push([{ k, g, top: true }, 3 + q.r / 25]);
    if (b !== 'hd' && sl.t > T && q.hm !== s.t && wcoStRoom(s, k) && (sk1 != null ? sk1 : sk) >= ldNeed(s, k, b, false) && (b === 'al' ? ldRoom(s, k, b, x.id) === true : wcoStNeed(s, k, q, sl).some(e => c.job === 'tmgr' ? e[0] === 'xt' : e[0] === b && (b !== 'tr' || e[2] === c.k)))) O.push([{ k, g: b, top: false }, 1 + q.r / 50]);
  }
  if (!O.length) return null; const o = U.wpick(O, z => z[1])[0], sl = wcoSlot(o.k), J = { mk: 'mkt', hh: 'cast', al: 'anr', tr: c.job, hd: 'mkt', hf: 'hf' }[b];
  o.sal = Math.round(Math.max(c.sal * U.fl(...RVK.up), coStaffSal(J, WCO_MF[sl.kd] || 'music', sk1 != null ? sk1 : sk) * (b === 'hd' ? LD.hd.wc : 1)) / 1e5) * 1e5; return o;
}
function rvCoAsk(s, t, f, x, o) {
  const c = x.co, C = coCeo(t, f), tm = CO_TEAM_ORD.includes(coTeamOf(c.job)), hd = tm && coTms(s, t, f, c.job).some(y => y.H === x), top = c.hdv || hd || !tm && coStaff(s, c.job, f).length === 1 /* 팀이 없는 일을 혼자 맡은 사람도 (켄고 검수) */ || !!coRsWhat(s, t, f, x.id) /* v485: 연구 담당도 */, d = Object.assign({ id: x.id, f, nm: rvCoNm(t, f, x, hd), sal: c.sal }, o ? { o } : {});
  if (top && !C && !s.army) { queueEv(s, 'rv_keep', 0, d, true); return; }
  //   대리 · 사원 (그리고 CEO가 맡은 회사)은 창 없이: CEO는 월급을 맞춰 붙잡아 본다
  if (top && C && U.chance(rvKeepP(s, d, 0))) { rvKept(s, x, o ? o.sal : Math.round(c.sal * (1 + RVK.raise) / 1e4) * 1e4); return; }
  if (!top && o && !U.chance(0.35 + 0.5 * rvCGr(s, x))) { rvC(s, x).no = s.t; return; }
  addLog(s, rvCoGo(s, t, f, x, o), 'career');
}
// 붙잡으러 나서는 사람: 떠나려는 그 사람은 빼고 (company.js coPersWho · lead.js dvPers)
let RV_NOT = null;
function rvNot(id, f) { RV_NOT = id; try { return f(); } finally { RV_NOT = null; } }
function rvCGr(s, x) { return U.clamp((rvC(s, x).d || 0) / 100, 0, 1); }
// 붙잡힐 가능성 (0 월급을 맞춘다 · 1 조금만 올린다 · 2 그만두려는 사람을 붙잡아 본다)
function rvKeepP(s, d, w) {
  const x = s.people[d.id], K = RVK.keep, g = rvCGr(s, x), dt = d.o ? Math.max(0, wcoSlot(d.o.k).t - coGrpTier(coT(s), d.f)) : 0, tr = x.trait, pr = rvNot(d.id, () => coPers(s, d.f));
  return U.clamp(K[0] + K[1] * pr + K[2] * ((x.aff || 0) - 50) / 50 - K[3] * g * g - K[4] * dt + (tr === 'ambition' ? -0.12 : tr === 'calm' || tr === 'kind' ? 0.1 : 0) - (w === 1 ? RVK.half : w === 2 ? RVK.ask * 0.5 : 0), 0.03, 0.95);
}
function rvKept(s, x, sal) { const c = x.co, w = rvC(s, x), a = c.sal; if (sal > a) { if (c.sal0 != null) c.sal0 = Math.round(c.sal0 * sal / a / 1e4) * 1e4; c.sal = sal; w.s0 = Math.max(w.s0, Math.round(sal / (c.hdv ? DV.sal : 1) / RV.cap / 1e4) * 1e4); } w.no = s.t; w.d = Math.round((w.d || 0) * 0.4); if (!w.d) delete w.d; }
// 내 회사를 떠난다: 부른 회사의 그 자리로 (lead.js ldIn) · 스스로 그만두면 일이 없는 사람으로
function rvCoGo(s, t, f, x, o) {
  const c = x.co, n = rvCoNm(t, f, x, CO_TEAM_ORD.includes(coTeamOf(c.job)) && coTms(s, t, f, c.job).some(y => y.H === x)), nm = x.name, tk = c.job === 'tmgr' ? 'mgr' : c.k, w = rvC(s, x), r = wReg(s, x), y = calY(s), m = Math.max(1, Math.floor((s.t - c.since) / 12)); wSeen(s, x, true);
  coFire(s, x); r.ev = w.ev; (r.th = r.th || []).push(c.job === 'trainer' && !c.hdv ? [y - m, y, coFName(t, f), tk] : [y - m, y, '', c.hdv ? 'biz' : (WCO_J[{ mkt: 'mk', anr: 'am', cast: 'hh' }[c.job] || WCO_XJ[c.job]] || { k: coWKs(c.job)[0] }).k, `${coFName(t, f)} ${c.hdv ? '본부장' : n}`]); // v402: 특기도 적는다 (경력 햇수 — lead.js ldYrs)
  const ok = o && s.w.C[o.k] && !r.ps && !r.ag && !r.sj && (!o.top || !ldTop(s, o.k, o.g)); if (!ok) return `${n} ${josa(nm, '이가')} 회사를 그만뒀다.`;
  const b0 = ldB(o.g); delete r.st; delete r.ly; ldIn(s, x.id, o.k, o.g, o.top, tk); r.rv = { s: Math.round(o.sal / 1e4), s0: Math.round(o.sal / 1e4) }; s.w.C[o.k].hm = s.t; if (o.sf) sfViaDeal(s, Object.assign({ k: o.k, g: o.g, f: o.sf }, o.top ? { top: 1 } : {}, b0 === 'tr' && !o.top ? { tk } : {}), x.id, o.sal, 1); // v406
  const b = b0; return `${n} ${josa(nm, '이가')} 「${wcoSlot(o.k).n}」 ${josa(o.top ? LD_GN[b] : LD_TN[b] || LD_GN[b], '으로')} 자리를 옮겼다.`;
}
E({
  id: 'rv_keep', cat: '회사', tag: 'career', bg: 'meeting', keepPop: true,
  title: (s, d) => d.o ? d.o.sf ? '서치펌이 접촉한 스태프' : '스카우트 제의를 받은 스태프' : '사직서',
  init(s, d) { const x = s.people[d.id]; if (!coOn(s) || !rvCoIn(s, { id: d.id }) || d.o && (!s.w.C[d.o.k] || d.o.top && ldTop(s, d.o.k, d.o.g))) { d.skip = true; return; } d.sal = x.co.sal; d.r = Math.round(d.sal * (1 + RVK.raise) / 1e4) * 1e4; if (d.o) d.h = Math.round((d.sal + (d.o.sal - d.sal) * 0.4) / 1e4) * 1e4; d.p = d.o && d.o.sf ? SFM.keep.concat(0).map(u => sfKeepP(s, d, u)) : [0, 1, 2].map(w => rvKeepP(s, d, w)); },
  text: (s, d) => { const x = s.people[d.id], sl = d.o && wcoSlot(d.o.k), b = d.o && ldB(d.o.g); return d.o && d.o.sf ? `${d.nm} ${x.name}에게 서치펌에서 접촉한 것 같다.` /* v406: 어디서 부르는지 · 조건은 모른다 */ : d.o ? `${d.nm} ${josa(x.name, '이가')} 「${sl.n}」에서 ${d.o.top ? LD_GN[b] : LD_TN[b] || LD_GN[b]} 자리를 제의받았다.` : `${d.nm} ${josa(x.name, '이가')} 사직서를 냈다.`; },
  html(s, d) { const x = s.people[d.id], w = rvC(s, x); return `<div class="m-text">${U.esc(EVENTS.rv_keep.text(s, d))}</div>` + infoTable([['업무 평가', `${Math.round(w.ev)}${w.g && w.g[1] != null ? ` · 지난해 ${RV.g[w.g[1]]}` : ''}`], ['월급', fmtWon(d.sal)], coRsWhat(s, coT(s), d.f, d.id) ? ['연구 담당', coRsWhat(s, coT(s), d.f, d.id)] /* v485 */ : null, d.o && !d.o.sf ? ['제의받은 월급', fmtWon(d.o.sal)] : null, ['나서는 사람', rvNot(d.id, () => coPersTxt(s, d.f)) || '-']].filter(Boolean)); },
  ch(s, d) {
    const x = s.people[d.id], go = s => rvCoIn(s, { id: d.id }) ? rvCoGo(s, coT(s), d.f, x, d.o) : '', T = (w, sal) => s => { if (!rvCoIn(s, { id: d.id })) return ''; const ok = U.chance(d.p[w]); rvNot(d.id, () => coPersUse(s, d.f, ok ? 1 : 0, ok ? 0 : 1)); if (!ok) return `붙잡지 못했다. ${go(s)}`; rvKept(s, x, sal); return `${josa(x.name, '이가')} 남기로 했다. 월급 ${fmtWon(x.co.sal)}.`; };
    if (d.o && d.o.sf) return sfKeepCh(s, d, T, go); // v406
    return (d.o ? [{ t: `월급 ${josa(fmtWon(d.o.sal), '으로')} 맞춰 붙잡는다`, h: `남을 가능성 ${fmtPct(d.p[0])}`, f: T(0, d.o.sal) }, { t: `월급 ${josa(fmtWon(d.h), '을를')} 제안한다`, h: `남을 가능성 ${fmtPct(d.p[1])}`, f: T(1, d.h) }] : [{ t: `월급 ${josa(fmtWon(d.r), '을를')} 제안하며 붙잡는다`, h: `남을 가능성 ${fmtPct(d.p[2])}`, f: T(2, d.r) }]).concat([{ t: '보내 준다', f: go }]);
  },
});
// 백과사전 (직원 직업마다 — lead.js LD_SD에 붙는다)
const RV_SD = [
  ['업무 평가', '해마다 12월에 바로 위 사람이 다섯 단계로 평가한다: 매우 높음 +4 · 높음 +2 · 보통 0 · 낮음 −2 · 매우 낮음 −4. 올해 실적이 바탕이고, 평가하는 사람의 성격 (다정함 · 느긋함은 후하고 완벽주의 · 무뚝뚝함은 짜다)과 플레이어와의 사이가 조금 들어간다. 새로 들어가면 50에서 시작하고 회사를 옮겨도 이어진다. 12월 말고는 한 해를 다 합쳐도 4 안에서만 움직인다. 들어온 지 석 달이 안 됐으면 그해 평가는 없다'],
  ['월급', '계약 기간이 없고 아무 때나 그만둘 수 있다. 12월 업무 평가 때 다음 해 월급이 정해진다: 매우 높음 10% · 높음 6% · 보통 3% · 낮음 1% · 매우 낮음 0%. 협상이 통하면 3%를 더 받고, 안 되면 회사가 제시한 월급을 받는다. 평가와 화술이 높을수록 잘 통한다. 그 자리에서 받은 첫 월급의 2.2배까지 오른다. 빚을 졌거나 긴축하는 회사는 올리지 않는다'],
  ['정리해고', "두 해 이어 '매우 낮음'이면 팀장 · 본부장은 자리에서 내려오고, 팀원은 정리해고 대상이 된다. 대상은 회사가 사람을 줄일 때 맨 먼저 나가고, 다음 12월에도 '낮음' 이하면 나간다. '보통' 이상이면 풀린다"],
];
// 백과사전 (회사 대표 — lead.js DV_SD에 붙는다)
const RV_CSD = [
  ['업무 평가', "해마다 12월에 대표가 바로 아래 스태프를 평가한다: 매우 높음 +4 · 높음 +2 · 보통 0 · 낮음 −2 · 매우 낮음 −4. CEO가 있으면 CEO를, 없으면 본부장을, 본부가 없으면 팀장과 팀 없는 스태프를 평가한다. 그 아래는 윗사람이 평가한다. 등급마다 월급이 10 · 6 · 3 · 1 · 0% 오르고, 대표는 줄마다 바꿀 수 있다 (첫 월급의 2.2배까지). 자본금이 마이너스인 회사는 올리지 못한다. '평가 맡기기'를 켜면 창 없이 올해 실적대로 정해진다"],
  ['올해 실적', '스태프의 실력과 올해 실제로 한 일로 정해진다: 낸 곡과 앨범의 최고 순위 (마케터 · A&R · 공연 기획자 · 사내 프로듀서), 가르친 사람이 자란 만큼 (트레이너), 맡은 채널의 구독자 (편집자), 새로 들인 연습생과 크리에이터 (캐스팅 디렉터), 공개한 작품 (기획 PD · 마케터)'],
  ['떠나려는 스태프', "실적보다 낮은 등급을 받거나 등급보다 월급이 덜 오르면 불만이 쌓인다 (야심가 · 예민함 · 완벽주의는 크게, 느긋함 · 다정함은 작게). 불만이 클수록 다른 회사가 데려가기 쉽고 스스로 그만두기도 한다. 팀장 · 본부장, 연구 담당과 그 일을 혼자 맡은 스태프는 붙잡을 수 있다 — 화술 · 사이 · 성격 · 불만에 달렸다. 두 해 이어 '매우 낮음'이면 팀장 · 본부장은 자리에서 내려오고 팀원은 정리해고 대상으로 표시된다"],
];
