// ───── 앨범 제작 틀 (v153, 12-4) ─────
// 앨범 하나가 거치는 단계. 대표 · 전담 프로듀서 · A&R · 작곡가 · 가수가 같은 앨범을 놓고 각자 제 차례를 맡는다
//   ① 기획: 컨셉 (여러 개를 같이 고를 수 있다. 둘째부터 기획비)
//   ② 데모곡 확보: 곡을 모으는 곳 (여러 곳을 같이 고를 수 있다. 곳마다 비용)
//   ③ 심사: A&R이 모인 곡을 다섯 곡으로 줄인다 (듣는 귀가 나쁘면 좋은 곡이 떨어진다)
//   ④ 선정: 다섯 곡 중 세 곡 + 타이틀곡 (대표 또는 전담 프로듀서)
//   ⑤ 편곡 · 작사 · 수정 한 달 → ⑥ 녹음 한 달 (고를 것 없음) → 발매
// 여기에는 누가 하든 똑같은 계산만 둔다. 창과 돈은 쓰는 쪽(company.js 등)에 있다
// x(제작 조건) = { tier 회사 크기 1~3 (회사 없는 인디는 0), rep 회사 평판, sig 대표 컨셉, def 처음부터 체크해 둘 컨셉, mem 멤버들, prod 앨범 제작비, budget 타이틀곡에 쓸 만한 돈, cs 고른 컨셉들, src 고른 곳들 }
const ALB_KEEP = 5, ALB_PICK = 3;
// v372: 앨범 규모 (사용자 2026-12-17 세 번째 답 3 · 네 번째 답 1 · 3 — 기획-v372.md). 순서: 디지털 싱글 · 싱글 · 미니 · 정규. 클수록 하이리스크 하이리턴
//   n 곡 수 · cost 제작비 배수 · make 곡을 고른 뒤 발매까지 달 (= st 합) · st [편곡 · 작사, 연습, 녹음] 달 · promo 활동 달 · rest 발매부터 다음 기획까지 달 (활동과 겹친다) · sale 실물 판매 배수 [실패 · 무난 · 성공] (디지털 싱글은 실물 없음) · price 한 장 값
//   dig 차트 밖 기본 음원 몫 배수 · fan 성공 때 팬 유입 배수 · rep 평판 [성공 · 실패] · loss 실패 때 떠나는 팬 비율 · w 앨범 평가에서 수록곡 비중 · sw 수록곡이 실물 판매를 움직이는 폭 · lo 수록곡이 부실할 때 (평균 35 아래) 팬 유입 배수
//   싱글의 실물 배수 · 한 장 값은 지금까지의 3곡 앨범 그대로. 평판 (계단식) · 실패 이탈 · 수록곡 폭은 싱글도 바뀌었다. 숫자는 14-11에서 맞춘다
//   v379: 만드는 기간 (사용자 2026-12-18 "기획 1달(최초 결정하는 과정)+편곡 1달+연습 2달+녹음 1달 하면 최소 5달은 돼야" → 이즈 안 "이 안대로"): 기획 1달 뒤 곡을 정하고 편곡 · 연습 · 녹음
//     디지털 싱글 · 싱글 1 · 2 · 1 (모두 5달) · 미니 2 · 2 · 1 (6달) · 정규 2 · 2 · 2 (7달). 다음 기획은 활동 중에 시작해 컴백 주기는 그대로 (rest: 예전 2~3 · 3~5 · 4~6 · 6~9달 → 1 · 1~3 · 2~4 · 4~7달)
//   v396: 디지털 싱글은 석 달 (사용자 2026-12-22 "기획 1달 없애고 연습 1달 줄여서 3달로 맞춰") — 기획 달이 없고 (pl 0) 편곡 1 · 연습 1 · 녹음 1. 기획부터 나올 때까지는 albLen (3 · 5 · 6 · 7달) 한 곳에서
//     규모를 기획할 때 모르는 길 (인디 · 데뷔)은 기획 한 달 뒤 곡을 고르고 두 달 뒤에 나온다 (합쳐서 석 달)
const ALB_SIZE = {
  ds: { n: 1, name: '디지털 싱글', cost: 0.4, pl: 0, make: 3, st: [1, 1, 1], promo: 1, rest: [1, 1], sale: null, price: 0, dig: 1, fan: 0.75, rep: [1, -1], loss: [0, 0.02], w: 0, sw: 0, lo: 1 },
  sg: { n: 3, name: '싱글', cost: 1, pl: 1, make: 4, st: [1, 2, 1], promo: 2, rest: [1, 3], sale: [1, 1, 1], price: 14000, dig: 1, fan: 1, rep: [3, -2], loss: [0.03, 0.05], w: 0.2, sw: 0.15, lo: 1 },
  mini: { n: 5, name: '미니', cost: 1.8, pl: 1, make: 5, st: [2, 2, 1], promo: 2, rest: [2, 4], sale: [0.9, 1.15, 1.35], price: 18000, dig: 1.08, fan: 1.35, rep: [6, -5], loss: [0.06, 0.1], w: 0.35, sw: 0.25, lo: 0.8 },
  full: { n: 7, name: '정규', cost: 3, pl: 1, make: 6, st: [2, 2, 2], promo: 3, rest: [4, 7], sale: [0.75, 1.3, 1.8], price: 22000, dig: 1.15, fan: 1.8, rep: [12, -10], loss: [0.1, 0.15], w: 0.5, sw: 0.35, lo: 0.65 },
};
const ALB_SZ = ['ds', 'sg', 'mini', 'full'];
function albSzK(k) { return ALB_SIZE[k] ? k : 'sg'; } // 규모가 없는 예전 앨범은 싱글
function albSz(k) { return ALB_SIZE[albSzK(k)]; }
function albSzFit(n, max) { return ALB_SZ.filter(k => ALB_SIZE[k].n <= n && (!max || ALB_SIZE[k].n <= albSz(max).n)).pop() || null; } // 후보 n곡으로 낼 수 있는 가장 큰 규모 (max보다 크지 않게)
function albSzName(k) { const Z = albSz(k); return k === 'ds' ? Z.name : `${Z.name} 앨범`; }
// v379: 곡을 정한 뒤 단계 — left: 발매까지 남은 달 (1 이상). 편곡 · 작사 → 연습 → 녹음
function albStepW(k, left) { const S = albSz(k).st; return left <= S[2] ? '녹음 중' : left <= S[2] + S[1] ? '연습 중' : '편곡 · 작사 중'; }
// v379: 기획한 달 (a.at)에서 나오는 달 — 규모대로 기획 1달 + 만드는 달. len: 따로 정한 길이 (버츄얼 아이돌 석 달) · 규모가 없는 예전 앨범은 석 달
function albLen(k) { const Z = albSz(k); return Z.pl + Z.make; } // 기획부터 나올 때까지 달 수
function albRelAt(a) { return a.at + (a.len || (a.sz ? albLen(a.sz) : 3)); }
function albMonW(m) { return ['', '한 달', '두 달', '석 달', '넉 달', '다섯 달', '여섯 달', '일곱 달'][m] || `${m}달`; }
// 앨범 평가 (발매 때 — 기획-v372.md ② · 15절): 타이틀 점수에 수록곡 평균 (타이틀 완성도와의 차이)을 섞는다. 0.35는 곡 완성도가 점수에 들어가는 몫. 50 아래 실패 · 65부터 성공
function albEval(sc, k, tq, B) { const Z = albSz(k); return B == null || !Z.w ? sc : U.clamp(sc + 0.35 * Z.w * (B - tq), 0, 100); }
function albJudge(ev) { return ev < 50 ? 0 : ev < 65 ? 1 : 2; }
// v379: 발매 성적 한 묶음 (v378 myAlbRes를 아이돌 · 소속 · 프로젝트도 쓰게 뺐다). tq: 타이틀 완성도 (남의 회사 기준선 보정 전 — albKeep q0) · side: 수록곡 평균 · last: 마지막 정규를 낸 달
function albRes(sk0, sc, tq, side, debut, last, now) {
  const sk = albSzK(sk0), Z = albSz(sk), aev = albEval(sc, sk, tq, side), jd = albJudge(aev);
  return { sk, Z, aev, jd, debut: !!debut, side, gp: albFullGap(sk, !!debut, last, now), lowB: Z.n > 1 && side != null && side < 35, sideM: Z.sw ? 1 + U.clamp(((side != null ? side : 40) - 40) / 40, -1, 1) * Z.sw : 1 };
}
// 앨범 평가가 회사 평판에 주는 몫 (v372 company.js coAlbum에서 v381에 뺐다 — 세계 회사도: walbum.js): 성공 +1 · +3 · +6 · +12 / 무난 0 / 실패 -1 · -2 · -5 · -10. R: albRes가 주는 값 · cl 명반 · band 밴드
function albRepD(R, cl, band) {
  const gp = R.gp;
  let rb = R.jd === 2 ? (R.lowB ? 0 : R.Z.rep[0]) : R.jd === 0 ? R.Z.rep[1] : 0;
  if (gp) { if (gp.rp != null && R.jd > 0) rb = gp.rp; else if (R.jd === 2) { if (gp.rb) rb += gp.rb; if (gp.rh) rb *= gp.rh; } }
  if (cl) rb += 5;
  return R.sk === 'full' && rb > 0 && band ? rb * 1.2 : rb;
}
// 정규 간격 (사용자 네 번째 답 1: 막지 않고 결과로 · 3: 데뷔 정규는 고를 수 있지만 같은 종류의 손해를 더 크게). m 실물 · mf 늘어나는 팬 배수 · rp 성공 · 무난 평판 대신 · rb 성공 평판 더함 · rh 성공 평판 몇 배
function albFullGap(k, debut, last, now) {
  if (k !== 'full') return null;
  if (debut) return { k: 'debut', tag: '데뷔 정규', m: 0.5, mf: 0.5, rp: -5 };
  if (last == null) return { k: 'first', tag: '첫 정규', m: 1.15, mf: 1.15, rb: 5 };
  const d = now - last;
  return d < 12 ? { k: 'near', tag: '최근 정규', m: 0.65, mf: 0.65, rp: -3 } : d < 24 ? { k: 'soon', tag: '최근 정규', m: 0.85, mf: 0.85, rh: 0.5 } : d < 36 ? { k: 'ok', m: 1, mf: 1 } : { k: 'long', m: 1.1, mf: 1 };
}
// v368: A&R 팀 (사용자 2026-12-17 '기획-직원개편' A&R 팀 · 답 2) — A&R이 있으면 외부 공모는 A&R 한 명마다 10곡씩 따로 모으고, 팀장이 모인 곡에서 10곡을 추려 올린다
//   x.anrN: 곡을 모은 A&R 수 (없거나 0이면 예전대로 회사 크기만큼 · 다섯 곡) · 지명 의뢰 · 송캠프 · 사내 제작 · 멤버 자작곡 · 내 곡은 예전처럼 한 번씩
//   A&R이 모을 때는 세계에 없는 작곡가를 지어내지 않는다 (x.noMake — 세계에 맞는 작곡가가 모자라면 적게 모인다)
const ALB_PER_ANR = 10, ALB_KEEP_TEAM = 10;
// 곡을 모으는 곳: cnt 모이는 곡 수 · cost 드는 돈 (회사 크기 차례. 0은 회사 없는 인디: v154)
const ALB_SRC = [
  { k: 'open', n: '외부 공모', h: '작곡가들에게 두루 곡을 받는다 · 곡은 많지만 수준이 들쭉날쭉', cnt: [5, 9, 13, 17], cost: [0, 0, 0, 0] },
  { k: 'name', n: '지명 의뢰', h: '이름난 작곡가 몇 명에게 따로 부탁한다 · 곡은 적지만 믿을 만하다', cnt: [2, 3, 3, 4], cost: [400e4, 1500e4, 3000e4, 5000e4] },
  { k: 'camp', n: '송캠프', h: '작곡가들을 한데 모아 고른 컨셉으로 곡을 쓰게 한다', cnt: [3, 4, 5, 6], cost: [900e4, 2500e4, 5000e4, 9000e4] },
  { k: 'in', n: '사내 제작', h: '회사 사내 프로듀서들이 곡을 쓴다', cnt: [0, 0, 0, 0], cost: [0, 0, 0, 0] },
  { k: 'mem', n: '멤버 자작곡', h: '작곡할 줄 아는 멤버에게 곡을 받는다', cnt: [0, 0, 0, 0], cost: [0, 0, 0, 0] },
  { k: 'kid', n: '자녀에게 부탁', h: '곡을 쓰는 자녀에게 한 곡씩 부탁한다', cnt: [0, 0, 0, 0], cost: [0, 0, 0, 0] }, // v473: 작곡가 · 프로듀서로 일하는 자녀 (kid.js kidSong)
  { k: 'me', n: '내가 쓴 곡', h: '내가 직접 한 곡 쓴다', cnt: [1, 1, 1, 1], cost: [0, 0, 0, 0] }, // v371: '심사 없이 후보에 오른다'는 A&R 팀이 없을 때만 (albPlanForm)
];
// 그 크기 회사에 '헐한 곡'으로 치는 값 (심사 때 이런 곡을 둘은 끼워 온다)
const ALB_CHEAP = [300e4, 1500e4, 3500e4, 7000e4];
// 인디(회사 없음)에게는 작곡가들도 곡값을 낮춰 부른다
const ALB_PRICE_M = [0.3, 1, 1, 1];
function albWriters(x) { return (x.mem || []).filter(p => has(p, 'compose') && lv(p, 'compose') >= 20).slice(0, 2); }
// 지금 고를 수 있는 곳 (멤버 자작곡은 작곡하는 멤버가 있을 때, 내 곡은 내가 작곡을 할 때)
// 사내 제작은 사내 프로듀서가 있을 때 (v155: 내 회사)
//   v371: x.anrJ — A&R 팀이 매달 곡 창고를 채우는 회사 (내 회사). 외부 공모는 없다 (곡 창고가 대신한다)
function albSrcList(s, x) { x.kds = kidSong(s); return ALB_SRC.filter(z => z.k === 'mem' ? albWriters(x).length : z.k === 'kid' ? x.kds.length : z.k === 'me' ? has(me(s), 'compose') : z.k === 'in' ? (x.inh || []).length : z.k === 'open' ? !x.anrJ : true); }
function albSrcCnt(x, z, ncs) { return z.k === 'mem' ? albWriters(x).length : z.k === 'kid' ? (x.kds || []).length : z.k === 'in' ? (x.inh || []).length : z.k === 'open' ? (x.anrN > 0 ? ALB_PER_ANR * x.anrN : Math.round(z.cnt[x.tier] * (1 + 0.25 * Math.max(0, (ncs || 1) - 1)))) : z.cnt[x.tier]; }
// 컨셉을 하나 더 고를 때마다 드는 기획비
function albPlanFee(x) { return Math.max(x.tier ? 300e4 : 50e4, Math.round((x.prod || 0) * 0.1 / 1e5) * 1e5); }
function albPlanCost(x, cs, src) { return ALB_SRC.filter(z => src.includes(z.k)).reduce((a, z) => a + z.cost[x.tier], 0) + Math.max(0, cs.length - 1) * albPlanFee(x); }
// 편곡 · 작사를 이름난 사람에게 맡길 때 드는 돈
function albPolCost(x) { return [300e4, 800e4, 2000e4, 4000e4][x.tier] * (x.polM || 1); } // v372 polM: 앨범 규모 배수 (편곡 · 작사 외주비 — 회사 그룹)
// 곡값: 타이틀곡 값만 따로 낸다 (수록곡 값은 앨범 제작비에 들어 있다)
function albSongCost(picks, ti) { return ti ? ti.price || 0 : 0; }

// 곡을 보내는 작곡가: 회사가 클수록 이름난 작곡가가 많고, 나머지는 신인의 싼 곡 (v131 규칙 그대로)
//   v382: x.co — 곡을 받는 회사 이름이 있으면 작곡가의 기억 (아래 sgOk — 곡을 실어 준 회사에 조금 더, 오래 묵혔다 돌려보낸 회사에 조금 덜)
function albComposer(s, x, kind, used) {
  let c = albComposer1(s, x, kind, used);
  if (c && x.co && !sgOk(s, c.id, x.co)) c = albComposer1(s, x, kind, used) || c;
  if (c) used.push(c.id);
  return c;
}
function albComposer1(s, x, kind, used) {
  const free = y => !used.includes(y.id), pick = () => x.noMake ? albPickReal(s, free) : pickIndustry(s, '작곡가', free, 0.6);
  let c;
  if (kind === 'name' || U.chance(kind === 'camp' ? 0.5 : 0.25 + x.tier * 0.17)) {
    c = pick();
    // 지명 의뢰는 둘을 알아보고 더 잘하는 쪽에 맡긴다
    if (kind === 'name' && c) { used.push(c.id); const c2 = pick(); used.pop(); if (c2 && lv(c2, 'compose') > lv(c, 'compose')) c = c2; }
  } else {
    c = industry(s, '작곡가', y => free(y) && !kidLow(s, y) /* v476 */ && lv(y, 'compose') < 45)[0];
    //   v318: 신인은 작곡 18~44인 일 없는 세계 사람 (npc.js msFree — 작곡을 배운 지망생이 꿈을 접고 곡을 판다). 세계에 없으면 예전처럼
    if (!c || U.chance(0.5)) {
      const r = typeof msFree === 'function' ? msFree(s, 'compose', 18, 44, free) : null;
      if (r) c = msMake(s, 'c', r, 0.2);
      else if (x.noMake) c = c || albPickReal(s, free); // v368: 신인이 모자라면 세계에 있는 다른 작곡가
      else { c = makeIndustry(s, '작곡가'); const l = U.int(18, 44); c.sk.compose.lv = c.sk.compose.best = l; c.sk.compose.pot = Math.max(c.sk.compose.pot, l + U.int(5, 25)); c.fame = Math.round(c.fame * 0.2); }
    }
  }
  return c || null;
}
// v368: 세계에 있는 작곡가만 (지어내지 않는다 — 없으면 null)
function albPickReal(s, free) { const w = typeof msReal === 'function' ? msReal(s, '작곡가', free, 0.6) : null; if (w) return w; const have = industry(s, '작곡가', y => !kidLow(s, y) && (!free || free(y))); return have.length ? U.pick(have) : null; }
// 데모곡 한 곡. 완성도(숨은 값): 작곡 실력 · 그 컨셉 숙련도 · 운. 이름난 작곡가도 작은 회사 · 평판 낮은 회사에는 아껴 둔 곡을 주지 않는다
function albSong(s, x, kind, used) {
  const c = x.who || albComposer(s, x, kind, used); if (!c) return null;
  const cm = coCm(c);
  const CL = x.cl || TRENDS, best = CL.slice().sort((a, b) => cm[b] - cm[a])[0], mine = x.cs.slice().sort((a, b) => cm[b] - cm[a])[0];
  // 공모에는 주문한 컨셉이 아닌 곡도 섞여 온다. 지명 의뢰 · 송캠프는 주문한 컨셉으로 쓴다
  const cn = kind === 'open' ? (U.chance(0.5) ? U.pick(x.cs) : U.chance(0.6) ? best : U.pick(CL)) : kind === 'name' ? (U.chance(0.7) ? mine : U.pick(x.cs)) : U.pick(x.cs);
  const m = cm[cn], L = lv(c, 'compose');
  const q0 = U.clamp(L * 0.6 + (m - 30) / 6 + U.normal(0, 7) + 4 + (kind === 'name' ? 2 : kind === 'camp' ? 1 : 0), 5, 90), qc = 40 + x.tier * 10 + x.rep / 8;
  const q = Math.round(q0 > qc ? qc + (q0 - qc) * 0.3 : q0);
  const price = Math.round((100 + L * L * 1.2 + m * 2) * (1 + Math.log10(1 + (c.fame || 0)) / 12) * (kind === 'name' ? 1.2 : 1) * ALB_PRICE_M[x.tier] / 10) * 10 * 1e4;
  return { cid: c.id, q, c: cn, m, price, title: songTitle(cn), src: kind };
}
// 사내 프로듀서가 쓴 곡 (v155): 회사 사람이라 아껴 둔 곡 없이 제 실력대로, 고른 컨셉 가운데 자기가 가장 잘 아는 컨셉으로 쓴다
function albInSong(s, x, P) {
  const cm = coCm(P), c = x.cs.slice().sort((a, b) => cm[b] - cm[a])[0];
  // x.inQ: 그 프로듀서에게 붙는 덤 (대표 회사의 녹음/작업실, company.js coWorkQ)
  return { cid: P.id, q: Math.round(U.clamp(lv(P, 'compose') * (x.inOv ? x.inOv(P) : 1) * 0.6 + (cm[c] - 30) / 6 + U.normal(0, 7) + 4 + (x.inQ ? x.inQ(P) || 0 : 0), 5, 90)), c, m: cm[c], price: 0, title: songTitle(c), src: 'in' };
}
// 모인 데모곡을 말로 (v252): 공모에는 다른 컨셉 곡도 섞여 오니, 컨셉에 맞는 곡이 몇 곡인지 나눠 적는다. 뒤에 '모였다 · 모았다'를 붙인다
function albDemoSay(cs, demos) { const on = demos.filter(z => cs.includes(z.c)).length, n = demos.length, c = cs.map(x => `'${x}'`).join(' · '); return on >= n ? `${c} 컨셉 데모곡 ${n}곡` : on ? `${c} 컨셉 데모곡 ${on}곡과 다른 컨셉 데모곡 ${n - on}곡` : `${c} 아닌 다른 컨셉의 데모곡 ${n}곡`; }
// ② 모인 데모곡 전부
function albDemos(s, x) {
  const used = x.used || [], out = [], p = me(s); // v368: x.used — 여러 번 모을 때 같은 작곡가를 피한다 (내가 A&R일 때 팀원마다)
  for (const z of ALB_SRC) {
    if (!x.src.includes(z.k)) continue;
    if (z.k === 'me') { if (!has(p, 'compose')) continue; const c = x.cs.slice().sort((a, b) => cmGet(s, b) - cmGet(s, a))[0]; out.push({ mine: true, q: Math.round(U.clamp(lv(p, 'compose') * 0.9 + U.normal(0, 5) + cmBonus(s, c), 5, 95)), c, m: cmGet(s, c), price: 0, title: songTitle(c), src: 'me' }); continue; }
    if (z.k === 'in') { for (const P of x.inh || []) out.push(albInSong(s, x, P)); continue; }
    if (z.k === 'mem') { for (const w of albWriters(x)) { const c = U.pick(x.cs); out.push({ cid: w.id, q: Math.round(U.clamp(lv(w, 'compose') * 0.85 + U.normal(0, 7), 5, 90)), c, m: null, price: 0, title: songTitle(c), src: 'mem' }); } continue; } // v256: 멤버 곡도 제목을 그 컨셉으로 (예전엔 '강렬' 곡이 「우리의 여행」)
    if (z.k === 'kid') { for (const w of kidSong(s)) { used.push(w.id); const y = albSong(s, Object.assign({}, x, { who: w }), 'name', used); if (y) out.push(Object.assign(y, { src: 'kid' })); } continue; }
    //   v368: A&R이 있으면 외부 공모는 A&R 한 명마다 10곡 (세계에 없는 작곡가는 지어내지 않는다)
    //     A&R마다 따로 모으니 한 사람 몫 안에서만 작곡가가 겹치지 않는다 (다른 A&R에게는 같은 작곡가가 다른 곡을 보낼 수 있다)
    const team = z.k === 'open' && x.anrN > 0, n = team ? albSrcCnt(x, z) : Math.max(1, albSrcCnt(x, z, x.cs.length) + (z.k === 'open' ? U.int(-1, 1) : 0)), xm = team || x.noMake ? Object.assign({}, x, { noMake: true }) : x;
    for (let i = 0, u = used; i < n; i++) { if (team && i % ALB_PER_ANR === 0) u = used.slice(); const y = albSong(s, xm, z.k, u); if (y) out.push(y); }
  }
  albUniqTitles(s, out, x.taken); // v371: x.taken — 곡 창고에 있는 곡 제목도 피한다
  return out;
}
// v260: 데모 제목이 겹치지 않게 — 같은 회차 안, 그리고 요즘 모인 데모(s.demoT 최근 60곡) 제목과도 피한다 (멤버 자작곡 둘이 모두 「잠든 별자리」였다)
//   낸 곡 · 쓰인 이름은 songTitle(nameTaken)이 이미 피한다. 안 뽑힌 데모 제목은 그 기억이 없어서 다음 회차에 또 나왔다
const ALB_DEMO_T_MAX = 60;
function albUniqTitles(s, out, more) { // v371: more — 더 피할 제목 (곡 창고에 있는 곡)
  const R = Array.isArray(s.demoT) ? s.demoT : s.demoT = [], seen = new Set(R);
  if (more) for (const t of more) seen.add(t);
  for (const d of out) {
    for (let i = 0; i < 30 && seen.has(d.title); i++) d.title = songTitle(d.c);
    seen.add(d.title); R.push(d.title);
  }
  if (R.length > ALB_DEMO_T_MAX) R.splice(0, R.length - ALB_DEMO_T_MAX);
}
// ③ 심사: 듣는 사람의 귀만큼 흐리게 들린다 (스카우트 · 작곡이 높을수록 정확). 내 곡(대표 · 전담 프로듀서의 곡)은 심사 없이 올라간다
// 심사하는 사람은 회사 형편도 본다: 타이틀곡으로 쓰기엔 너무 비싼 곡(x.budget 넘는 곡)은 웬만큼 좋지 않으면 올리지 않는다
// 심사하는 사람이 없거나 곡이 다섯 곡 이하면 전부 올라간다. lost: 떨어뜨린 곡이 올린 곡들보다 눈에 띄게 좋았을 때
function albEarSd(p) { return (30 - 25 * U.clamp(earLv(p, 'compose'), 0, 100) / 100) * 0.45; }
function albKeepN(x) { return Math.max(x.keep || 0, x.anrN > 0 ? ALB_KEEP_TEAM : ALB_KEEP); } // v379: x.keep — 규모를 정하고 모은 남의 회사 앨범은 곡 수 + 2곡까지 (정규 9곡) // v366: 회의실의 데모곡 효과(x.more)를 없앴다 · v368: A&R 팀이 모았으면 10곡
function albScreen(s, x, demos, judge) {
  const keep = albKeepN(x);
  if (!judge || demos.length <= keep) return { five: demos.slice(), lost: null };
  const sd = albEarOf(judge);
  const over = d => x.budget != null && d.price > x.budget ? 20 + Math.min(30, (d.price / Math.max(1, x.budget) - 1) * 15) : 0;
  const seen = demos.map(d => ({ d, v: d.mine || d.pass ? 999 : d.q + U.normal(0, sd) + (x.cs.includes(d.c) ? 3 : 0) + (d.fav || 0) - over(d) })).sort((a, b) => b.v - a.v);
  const five = seen.slice(0, keep).map(z => z.d);
  // 값이 헐한 곡도 둘은 있게: 올린 곡이 죄다 비싸면 가장 아쉬운 비싼 곡을 빼고 회사 크기 · 형편에 맞는 곡을 끼워 온다
  if (x.budget != null) {
    // 헐한 곡이 둘도 안 모였으면 모인 곡 가운데 가장 싼 두 곡을 헐한 곡으로 친다
    const line = Math.min(x.budget, Math.max(ALB_CHEAP[x.tier], x.budget * 0.1)), low = demos.slice().sort((a, b) => a.price - b.price).slice(0, 2);
    const fit = demos.filter(d => d.mine || d.price <= line).length >= 2 ? d => d.mine || d.price <= line : d => low.includes(d);
    for (const z of seen.slice(keep).filter(z => fit(z.d))) {
      if (five.filter(fit).length >= 2) break;
      let i = five.length - 1; while (i >= 0 && fit(five[i])) i--;
      if (i < 0) break;
      five[i] = z.d;
    }
  }
  const out = demos.filter(d => !five.includes(d)).sort((a, b) => b.q - a.q)[0];
  const top = Math.max(...five.map(d => d.q));
  return { five, lost: out && out.q >= 55 && out.q > top + 4 && !over(out) ? out : null };
}
// ───── A&R 곡 창고 (v371 — 사용자 2026-12-17 답 6 · 세 번째 답 1 · 네 번째 답 6, 기획-v371.md) ─────
// A&R 팀은 컴백 때만 모으지 않고 매달 한 번 외부 곡을 듣는다. 팀장을 뺀 팀원 한 사람마다 10곡을 듣고 5곡을 올리고, 팀장이 올라온 곡의 절반 (반올림)을 남긴다. 팀장 혼자면 10곡을 듣고 1곡
//   A&R 1 · 2 · 3 · 4 · 5 · 6명 → 한 달 1 · 3 · 5 · 8 · 10 · 13곡. 세계에 있는 작곡가만 (지어내지 않는다 — 모자라면 적게 듣는다). 작곡가는 한 사람 몫 10곡 안에서만 겹치지 않는다
//   남긴 곡은 쓰는 쪽 (company.js coStkRun)이 어울리는 그룹의 곡 창고에 나눈다: 그룹마다 12곡 · 12달, 미배정 5곡 · 6달
//   지명 의뢰 · 송캠프 · 사내 제작 · 멤버 자작곡 · 내 곡 (그룹을 먼저 정하는 곳)은 팀장이 바로 듣는다: 그 그룹 창고 곡의 가운데 값 이상이면 통과 (빈 창고면 STK_BAR — 회사 크기 차례)
const STK_HEAR = 10, STK_UP = 5, STK_CAP = 12, STK_UN = 5, STK_AGE = 12, STK_UN_AGE = 6, STK_BAR = [30, 35, 40, 45], STK_HOLD = 6; // STK_HOLD: 미뤄 둔 회의가 창고 곡을 붙잡는 달 수
function stkUpN(w) { return Math.max(1, Math.round(STK_UP * w)); } // v478: 담당자 한 사람이 올리는 곡 (w 맡는 양 — cors.js coRsE)
function stkYield(n) { return n <= 0 ? 0 : n === 1 ? 1 : Math.round((n - 1) * STK_UP / 2); }
// v382: 한 달 일을 네 걸음으로 나눴다 — 듣기 (stkHear) → 담당자 고르기 (stkPick) → 팀장 거르기 (stkCut) → 가수에게 나누기 (stkRun). 내 회사 (company.js coStkRun)와 세계 회사 (walbum.js waStkRun)가 같은 함수를 쓴다
//   x: { tier, rep, taken 피할 제목, co 회사 이름, mk(u) 새 곡 하나 (없으면 albSong), old(u) 다른 회사가 돌려보낸 곡 하나 } · u: 이 담당자가 이미 들은 작곡가 번호
const STK_OLD = { n: 2, p: 0.75 }; // 열 곡 가운데 많아야 두 곡은 다시 낸 곡 (자리마다 이 확률로 찾아본다)
function stkHear(s, x, w) {
  const u = [], L = [], N = [], mk = x.mk || (v => albSong(s, x, 'open', v));
  for (let i = 0, n = w == null ? STK_HEAR : Math.max(1, Math.round(STK_HEAR * w)); i < n; i++) {
    let y = i < STK_OLD.n && x.old && U.chance(STK_OLD.p) ? x.old(u) : null;
    if (y) u.push(y.cid); else { y = mk(u); if (y) N.push(y); }
    if (y) L.push(y);
  }
  if (!x.mk) { for (const y of L) if (!y.title) { y.title = songTitle(y.c); N.push(y); } albUniqTitles(s, N, x.taken); } // 다시 낸 곡의 제목은 그대로
  return L;
}
// 담당자 한 사람이 자기 귀로 듣고 다섯 곡을 올린다 → [올린 곡, 떨어뜨린 곡]
function stkPick(L, p, w) { const n = w == null ? STK_UP : stkUpN(w), sd = albEarOf(p), V = L.map(d => ({ d, v: d.q + U.normal(0, sd) })).sort((a, b) => b.v - a.v).map(z => z.d); for (const d of V.slice(0, n)) d.up = p.id; return [V.slice(0, n), V.slice(n)]; }
// 팀장이 올라온 곡의 절반을 남긴다 (혼자면 한 곡) → [남긴 곡 (d.v 팀장이 매긴 값), 떨어뜨린 곡]
//   keep: 남길 곡 수를 정해 줄 때 (v478 — company.js coStkRun)
function stkCut(up, lead, solo, keep) {
  const n = !up.length ? 0 : Math.min(up.length, keep != null ? keep : solo ? 1 : Math.max(1, Math.round(up.length / 2))), sd = albEarOf(lead), V = up.map(d => ({ d, v: d.q + U.normal(0, sd) })).sort((a, b) => b.v - a.v);
  return [V.slice(0, n).map(z => { z.d.v = Math.round(z.v * 10) / 10; return z.d; }), V.slice(n).map(z => z.d)];
}
// 한 달 몫: lead 팀장 (귀만 쓰는 사람 — coSeeUp · warEar), mem 팀원들 → { kept 남긴 곡 (d.up 올린 사람), heard 들은 곡 수, up 올라온 곡 수, out 떨어진 곡 [곡, 까닭 (u 담당자 · l 팀장), 떨어뜨린 사람] }
//   v383: hold — 이달 고르는 창을 띄울 사람 (A&R 직원인 플레이어의 귀. lead거나 mem 가운데 하나): 그 사람이 고를 곡에서 멈춘다 → { L 고를 곡 (담당자는 들은 곡 · 팀장은 올라온 곡), up 다른 담당자가 올린 곡, out, heard }. 나머지는 musicstaff.js anrPkEnd가 마친다
function stkCollect(s, x, lead, mem, hold) {
  const xm = x.mk ? x : Object.assign({}, x, { cs: TRENDS.slice(), cl: TRENDS, noMake: true }), up = [], out = [];
  let heard = 0, L0 = null; const wk = x.wk || (() => 1);
  if (!mem.length) { const L = stkHear(s, xm, wk(lead)); heard = L.length; for (const d of L) { d.up = lead.id; up.push(d); } }
  else for (const p of mem) { const L = stkHear(s, xm, wk(p)); heard += L.length; if (p === hold) { L0 = L; continue; } const [a, b] = stkPick(L, p, wk(p)); up.push(...a); for (const d of b) out.push([d, 'u', p]); }
  if (hold) return L0 ? { L: L0, up, out, heard } : { L: up, up: [], out, heard };
  const [kept, cut] = stkCut(up, lead, !mem.length, x.keepF ? x.keepF(up.length) : x.keep); // v483: 세계 회사의 A&R 팀 (cors.js wcoRsKeep)
  for (const d of cut) out.push([d, 'l', lead]);
  return { kept, heard, up: up.length, out };
}
// 한 달 일의 알맹이: 정리 → 모으기 → 미배정 곡 · 새 곡을 팀장 값 높은 순으로 나누기 → 미배정은 5곡까지
//   B 창고 · o: { gs 나눠 받을 가수들, ids 창고를 가진 가수 번호 (없으면 gs — 세계는 쉬는 가수까지), lk 회의에 올린 곡 번호, lead 팀장 (없으면 듣지 않는다), mem 담당자들, x 곡을 듣는 값 (stkHear), got(R) 모은 뒤, back(곡, 까닭, 사람) 작곡가에게 돌려보내기 }
//     v383: R 이미 모은 결과 (창에서 고른 뒤) · to(곡) 넣을 가수를 정해 둔 곡 ('' 미배정 · 그 가수의 창고가 꽉 찼으면 가장 낮은 곡보다 좋을 때만 바꿔 넣는다 · 못 넣었거나 안 정한 곡은 여느 때처럼 나눈다)
function stkRun(s, B, o, now) {
  const gs = o.gs, lk = o.lk, ids = o.ids || new Set(gs.map(g => g.id)), M = new Map(), orph = new Set(), drop = f => { const X = new Set(B.songs.filter(f)); if (!X.size) return; B.songs = B.songs.filter(z => !X.has(z)); for (const z of X) o.back(z, 'x'); };
  for (const z of B.songs) if (z.g && !ids.has(z.g)) { z.g = ''; orph.add(z); } // 없어진 그룹의 곡은 이번 달에 다른 그룹으로 나눠 보고, 갈 곳이 없으면 6달이 지난 곡은 돌려보낸다 (켄고 검수)
  drop(z => !lk.has(z.id) && now - z.at >= (z.g || orph.has(z) ? STK_AGE : STK_UN_AGE));
  let R = null;
  if (o.lead || o.R) {
    R = o.R || (o.collect ? o.collect() : stkCollect(s, o.x, o.lead, o.mem)); // v384: collect — A&R 팀이 여럿인 회사는 팀마다 모아 합친다 (company.js coStkRun)
    if (o.got) o.got(R);
    for (const d of R.kept) { d.id = ++B.seq; d.at = now; d.g = ''; const g = o.to && o.to(d); if (g === '') d.bump = now; else if (g) coStkPlace(s, B, d, gs.filter(y => y.id === g), lk, M, now, o.back); B.songs.push(d); }
    for (const [d, w, p] of R.out) o.back(d, w, p);
  }
  for (const z of B.songs.filter(z => !z.g && z.bump !== now && !lk.has(z.id)).sort((a, b) => b.v - a.v)) {
    const G = z.dv && o.dvG ? o.dvG(z.dv) : null; if (G && G.length && coStkPlace(s, B, z, G, lk, M, now, o.back)) continue; // v394: 본부 A&R 팀이 남긴 곡은 그 본부 가수부터 (company.js coStkRun)
    coStkPlace(s, B, z, gs, lk, M, now, o.back);
  }
  if (orph.size) drop(z => orph.has(z) && !z.g && !lk.has(z.id) && now - z.at >= STK_UN_AGE);
  //   미배정은 5곡까지 — 회의에 빌려 간 미배정 곡도 센다 (켄고 검수). 넘치면 회의에 없는 곡 가운데 값이 낮은 곡부터 돌려보낸다
  const unL = B.songs.filter(z => !z.g && lk.has(z.id)).length, un = B.songs.filter(z => !z.g && !lk.has(z.id)).sort((a, b) => b.v - a.v);
  if (unL + un.length > STK_UN) { const X = new Set(un.slice(Math.max(0, STK_UN - unL))); drop(z => X.has(z)); }
  B.rec = R ? { m: now, h: R.heard, u: R.up, k: R.kept.length, ids: R.kept.map(z => z.id) } : null;
  return R;
}
// ───── v382: 곡의 일생 — 작곡가에게 돌아간 곡 · 작곡가의 기억 (세계 · 내 회사가 같이 쓴다) ─────
//   s.w.sgp[작곡가 번호] = 다시 낼 곡들 (완성도 좋은 두 곡까지 + 플레이어 회사가 놓친 곡 하나). 곡: 창고 곡과 같은 값 + u 세계 곡 번호 (s.w.sgn 차례) · by 작곡가 이름 · b 쓴 달 · nx 이달부터 다른 회사에 낸다
//     · tr 거쳐 간 회사 [[회사 이름, 돌아온 달, 까닭], …] (까닭: u 담당자 · l 팀장이 떨어뜨림 · k 앨범 심사에서 떨어짐 · c 회의에서 안 고름 · r 플레이어가 돌려보냄 · x 기한이 지남 · 자리가 없음 · g 회사가 문을 닫음)
//     · ls 놓친 곡 (내 회사가 그달 남긴 곡 가운데 하나보다 좋았던 곡 — { n 회사 이름, t 달, y 까닭, w 떨어뜨린 사람 이름 })
//     쓴 지 24달이 지났거나 네 곳에서 돌아온 곡은 더 내지 않는다. 떨어뜨린 회사에는 다시 내지 않는다. 한 곡은 늘 한 곳 (어느 회사의 창고 · 앨범 · 여기)에만 있다
//   작곡가 기록 r.fv[회사 이름] = [점수 −4~4, 해] — 한 해마다 반으로 옅어진다. 곡이 앨범에 실리면 +1, 여섯 달 넘게 묵혔다 돌려보내면 −1
const SG = { max: 2, ls: 1, age: 24, no: 4, hold: 6, mem: 4, w: 0.08 };
function sgMemV(s, id, nm) { const r = wOn(s) && s.w.P[id], e = r && r.fv && r.fv[nm]; return e ? e[0] * Math.pow(0.5, Math.max(0, calY(s) - e[1])) : 0; }
function sgMem(s, id, nm, d) {
  const r = wOn(s) && id && nm && s.w.P[id]; if (!r || r.st === 2) return;
  const y = calY(s), v = U.clamp(sgMemV(s, id, nm) + d, -SG.mem, SG.mem), F = {};
  for (const k in r.fv || {}) if (k !== nm && Math.abs(sgMemV(s, id, k)) >= 0.2) F[k] = r.fv[k];
  if (Math.abs(v) >= 0.2) F[nm] = [Math.round(v * 100) / 100, y];
  if (Object.keys(F).length) r.fv = F; else delete r.fv;
}
// 이 작곡가가 이 회사에 곡을 보내나 (아니면 부른 쪽이 다른 작곡가를 본다)
function sgOk(s, id, nm) { return U.chance((1 + SG.w * sgMemV(s, id, nm)) / (1 + SG.w * SG.mem)); }
function sgNo(s) { return s.w.sgn = (s.w.sgn || 0) + 1; }
function stkBack(s, z, nm, why, now, ls) {
  { const c = z && cmpBy(s, z.u); if (c) { cmpBack(s, c, nm, why); return; } } // v530: 작곡가인 플레이어의 곡은 다음 회사로 (cmp.js)
  if (!wOn(s) || !z || !z.cid || z.cid === s.me || z.mine || z.me || z.src === 'mem' || z.src === 'in') return;
  const r = s.w.P[z.cid], x = s.people[z.cid]; if (!r || r.st === 2 || x && x.alive === false) return;
  if (why === 'x' && z.at != null && now - z.at >= SG.hold) sgMem(s, z.cid, nm, -1);
  const b = z.b != null ? z.b : z.at != null ? z.at : now, tr = (z.tr || []).concat([[nm, now, why]]); if (tr.length >= SG.no || now - b >= SG.age) return;
  const P = s.w.sgp = s.w.sgp || {}, L = P[z.cid] || [], lk = !!(ls || z.ls); if (L.filter(y => y.q >= z.q).length >= SG.max && (!lk || L.slice(SG.max).some(y => y.ls && y.q >= z.q))) return;
  const o = { u: z.u || sgNo(s), cid: z.cid, by: z.by || (x ? x.name : r.n), q: z.q, c: z.c, m: z.m, price: z.price || 0, src: 'open', b, nx: now + 1, tr };
  if (z.title) o.title = z.title;
  if (ls || z.ls) o.ls = ls || z.ls;
  L.push(o); L.sort((p, q) => q.q - p.q); P[z.cid] = L.slice(0, SG.max).concat(L.slice(SG.max).filter(y => y.ls).slice(0, SG.ls));
}
// 이달에 다시 낼 수 있는 곡들 (한 달에 한 번 모은다 — 저장하지 않는다). 오래된 곡 · 세상을 떠난 작곡가의 곡은 여기서 뺀다
let SG_M = null;
function sgOpen(s, now) {
  const P = s.w.sgp = s.w.sgp || {};
  if (SG_M && SG_M.P === P && SG_M.t === now) return SG_M.L;
  const L = [];
  for (const id in P) { const r = s.w.P[id], Q = !r || r.st === 2 ? [] : P[id].filter(z => now - z.b < SG.age); if (!Q.length) { delete P[id]; continue; } if (Q.length < P[id].length) P[id] = Q; for (const z of Q) if (z.nx <= now) L.push(z); }
  SG_M = { P, t: now, L };
  return L;
}
// 그 회사에 다시 낼 곡 하나를 꺼낸다 (셋을 알아보고 작곡가의 기억 · 완성도로 — 꺼낸 곡은 여기서 빠진다)
function sgTake(s, nm, u, now) {
  const L = sgOpen(s, now), C = [];
  for (let i = 0; i < 12 && C.length < 3 && L.length; i++) { const z = U.pick(L), Q = s.w.sgp[z.cid]; if (!Q || !Q.includes(z)) { L.splice(L.indexOf(z), 1); continue; } if (C.includes(z) || u.includes(z.cid) || z.tr.some(e => e[0] === nm)) continue; C.push(z); }
  if (!C.length) return null;
  const z = U.wpick(C, d => (1 + SG.w * sgMemV(s, d.cid, nm)) * d.q), Q = s.w.sgp[z.cid].filter(d => d !== z);
  if (Q.length) s.w.sgp[z.cid] = Q; else delete s.w.sgp[z.cid];
  L.splice(L.indexOf(z), 1); delete z.nx;
  return z;
}
// v373: 팀장 심사 기준 — 8곡 이상이면 아래에서 네 번째, 7곡 이하면 가운데
function stkBarV(L) { return L.length > 7 ? L.slice().sort((p, q) => p - q)[3] : stkMed(L); }
function stkMed(L) { if (!L.length) return null; const a = L.slice().sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
// ⑤ 편곡 · 작사: 이름난 사람에게 맡기면 그 실력만큼 곡이 다듬어진다
// v165: out이 { arr, lyr }(사람 id)면 고른 사람에게만 맡긴다. 맡기지 않은 쪽은 조금만 다듬어진다 ('me'는 내가 직접 · 쓰는 쪽에서 따로 셈한다)
// 편곡은 작곡 특기, 작사는 작사 특기로 본다 (편곡 특기는 따로 없다)
// v166: 'in:사람 id'는 사내 프로듀서 (곡값이 따로 안 든다). arrLv · lyrLv가 있으면 맡기지 않은 쪽도 그 실력만큼 (v173부터 회사 쪽은 쓰지 않는다: '회사에서 편곡 · 작사'를 없앰)
function albPolWho(s, v) { if (!v || v === 'me') return null; return s.people[String(v).replace(/^in:/, '')] || null; }
function albPolDa(L) { return U.clamp(0.25 + L * 0.02 + U.normal(0, 0.35), 0.5, 2.5); }
function albPolDl(L) { return U.clamp(0.25 + L * 0.015 + U.normal(0, 0.35), 0.5, 2); }
function albPolish(s, x, out) {
  if (out && typeof out === 'object') {
    const a = albPolWho(s, out.arr), l = albPolWho(s, out.lyr);
    const da = a ? albPolDa(lv(a, 'compose')) : out.arrLv ? albPolDa(out.arrLv) : U.fl(0, 0.75);
    const dl = l ? albPolDl(lv(l, 'lyric')) : out.lyrLv ? albPolDl(out.lyrLv) : U.fl(0, 0.75);
    return { dq: da + dl, da, arr: a ? a.name : '', lyr: l ? l.name : '', aid: a ? a.id : null, lid: l ? l.id : null };
  }
  //   v379 da: 편곡 몫 — 실린 곡 모두가 다듬어진다 (사용자 2026-12-18 "편곡은 … 기획 후에 앨범에 들어갈 곡들만" → 이즈 안 "이 안대로"). 작사 몫 (dq − da)은 타이틀곡만
  if (!out) { const dq = U.fl(0, 1.5); return { dq, da: dq / 2, arr: '', lyr: '' }; }
  const a = pickIndustry(s, '프로듀서'), l = pickIndustry(s, '작사가'), ca = lv(a, 'compose'), cl = lv(l, 'lyric'), wa = 0.25 + ca * 0.02, wl = 0.25 + cl * 0.015;
  const dq = U.clamp(0.5 + ca * 0.02 + cl * 0.015 + U.normal(0, 0.7), 1, 4.5);
  return { dq, da: dq * wa / (wa + wl), arr: a.name, lyr: l.name, aid: a.id, lid: l.id }; // 편곡 몫은 편곡자 실력의 몫만큼 (켄고 검수 — 작사가 실력은 타이틀곡에만)
}
// ⑤ 편곡 · 작사 의뢰 (v165): 편곡자와 작사가를 따로 고른다. 후보는 앨범마다 세 명씩이고, 지난번에 맡긴 사람은 늘 후보에 든다
const ALB_POL_N = 3;
// 한 사람에게 맡기는 값: 실력 · 이름값 · 회사 크기 (예전 '둘 다 맡기기' 값의 절반쯤이 보통)
function albPolFee(x, p, k) { const L = lv(p, k === 'arr' ? 'compose' : 'lyric'); return Math.max(50e4, Math.round(albPolCost(x) * 0.5 * (0.4 + L / 100 * 1.2) * (1 + Math.log10(1 + (p.fame || 0)) / 15) / 1e5) * 1e5); }
function albPolCands(s, last) {
  const pick = (job, keep) => {
    const out = [], k = keep && s.people[keep];
    if (k && k.alive) out.push(k.id);
    for (let i = 0; i < 15 && out.length < ALB_POL_N; i++) { const p = pickIndustry(s, job, y => !out.includes(y.id), 0.6); if (p && !out.includes(p.id)) out.push(p.id); }
    return out;
  };
  return { arr: pick('프로듀서', last && last.arr), lyr: pick('작사가', last && last.lyr) };
}
// 표 아래에 놓는 고르는 줄. base: 맡기지 않을 때의 줄 { arr: [{ v, label, sub }], lyr: [...] }, vf(특기): 실력을 보는 눈
// 처음 찍혀 있는 줄은 지난번 고른 것 (그 사람이 후보에 있으면)
//   v373: xs (규모마다 x)가 있으면 사람 칸 값은 규모마다 (fees — 규모 칸을 바꾸면 ui.js가 바꾼다), fk = 처음 규모
function albPolFields(s, x, C, last, base, vf, xs, fk) {
  const F = [];
  for (const [k, n, sk] of [['arr', '편곡', 'compose'], ['lyr', '작사', 'lyric']]) {
    const L = (base[k] || []).map(o => o.v).concat(C[k] || []), cur = last && L.includes(last[k]) ? last[k] : '';
    F.push({ type: 'head', label: `${n} 맡기기`, after: true });
    for (const o of base[k] || []) F.push({ k, type: 'radio', after: true, v: o.v, on: cur === o.v, label: o.label, sub: o.sub || '' });
    for (const id of C[k] || []) { const p = s.people[id]; if (!p) continue; F.push({ k, type: 'radio', after: true, v: id, on: cur === id, label: `${p.name}${last && last[k] === id ? ' · 지난번에 맡김' : ''}`, sub: `${SKILLS[sk].n} ${typeof coCellLv === 'function' ? coCellLv(vf(sk), p, sk, false)[1] : lvi(p, sk)}레벨${xs ? '' : ` · ${fmtWon(albPolFee(x, p, k))}`}`, fees: xs ? Object.fromEntries(Object.keys(xs).map(z => [z, fmtWon(albPolFee(xs[z], p, k))])) : undefined, feeK: fk }); }
  }
  return F;
}
function albPolRead(v) { return { arr: v.arr || '', lyr: v.lyr || '' }; }
// 편곡 · 작사에 드는 돈: 예전 방식(참 · 거짓)도 그대로 받는다
function albPolPay(s, x, pol) { if (!pol) return 0; if (typeof pol !== 'object') return albPolCost(x); return ['arr', 'lyr'].reduce((a, k) => { const p = pol[k] && !String(pol[k]).startsWith('in:') && s.people[pol[k]]; return a + (p ? albPolFee(x, p, k) : 0); }, 0); }
function albBy(s, d) { const c = d.cid && s.people[d.cid], r = !c && d.cid && wOn(s) && s.w.P[d.cid]; return d.mine || d.me ? '나' : c ? c.name : d.by || (r ? r.n : '작곡가'); } // v382: 만나지 않은 세계 작곡가도 이름으로
// 성적표에 남기는 제작 기록 (작게): 누가 무엇을 했는지
function albMk(s, a, picks, ti, pol, boss) {
  const j = a.by && s.people[a.by];
  //   v372: sz 앨범 규모 · 곡마다 작곡가 번호 · 완성도 (화면에는 안 보인다 — 수록곡 차트 v373에 쓴다)
  //   v379: 곡마다 완성도는 다듬은 뒤 값 (타이틀 dq · 수록곡 편곡 몫 da) · st 편곡 · 연습 · 녹음 달 (제작 과정 창)
  return { boss, cs: a.cs.slice(), src: a.src.slice(), n: a.n, stk: a.stk, cut: a.cut ? a.cut.length : undefined, by: j ? j.name : a.byN || '', k: a.five.length, sz: a.size || undefined, st: a.size && ALB_SIZE[a.size] && !a.len ? ALB_SIZE[a.size].st.slice() : undefined, pk: picks.map(d => ({ t: d.title, by: albBy(s, d), c: d.c, ti: d === ti ? 1 : 0, cid: d.cid || undefined, q: Math.round((d.q || 0) + (d === ti ? pol.dq || 0 : pol.da || 0)) })).sort((p, q) => q.ti - p.ti), arr: pol.arr || '', lyr: pol.lyr || '', dn: pol.dn || undefined, sn: pol.sn && pol.sn.length ? pol.sn : undefined /* v513: 안무가 · 세션 */ };
}
// 성적표 위의 '제작 과정' 배너 (누르면 작은 창)
function albBannerHTML(mk) { return mk && typeof popBtnHTML === 'function' ? `<div class="co-last">${popBtnHTML('🎼 제작 과정', albStepsHTML(mk))}</div>` : ''; }
// v374 · v380: 차트에 든 수록곡 수 (제작 기록 mk.pk의 bp — music.js chartBsRec). 앨범 줄 · 작품 목록의 꼬리표
function albSideIn(mk) { return mk && mk.pk ? mk.pk.filter(z => !z.ti && z.bp).length : 0; }
function albStepsHTML(mk) {
  if (!mk) return '';
  //   v381: 업계에서 낸 앨범 (mk.wd — walbum.js waToCo)은 실린 곡만
  const src = ALB_SRC.filter(z => mk.src.includes(z.k)).map(z => z.n).join(' · ');
  const R = mk.wd ? [] : [
    ['기획', `${mk.boss} · ${mk.cs.map(c => `'${c}'`).join(' ')} 컨셉`],
    ['데모곡', `${mk.n}곡 · ${[mk.stk != null ? `곡 창고 ${mk.stk}곡` : '', src].filter(Boolean).join(' · ')}`], // v371: 곡 창고에서 온 곡 수
    ['심사', mk.cut != null && mk.by ? `A&R 팀장 ${mk.by}${mk.cut ? ` · ${mk.cut}곡 떨어뜨림` : ''}` : mk.by ? `${/A&R/.test(mk.by) ? mk.by : `A&R 팀장 ${mk.by}`}${mk.n > mk.k ? ` · ${mk.k}곡으로 추림` : ''}` : mk.boss === '나' ? '내가 직접 들음' : `${josa(mk.boss, '이가')} 직접 들음`],
    ['선정', `${mk.boss} · ${mk.sz ? `${albSz(mk.sz).name} · ` : ''}${mk.pk.length}곡`], // v372: 앨범 규모
    ['편곡 · 작사', (mk.arr || mk.lyr ? `편곡 ${mk.arr || (mk.boss === '나' ? '직접' : '회사')} · 작사 ${mk.lyr || (mk.boss === '나' ? '직접' : '회사')}` : mk.boss === '나' ? '직접' : '회사에서') + (mk.st ? ` · ${albMonW(mk.st[0])}` : '')],
  ];
  //   v379: 편곡 · 연습 · 녹음 달 (mk.st). 그 앞 앨범은 예전처럼 녹음만
  if (mk.dn) R.push(['안무', mk.dn]);
  if (mk.sn) R.push(['세션', mk.sn.join(' · ')]);
  if (mk.wd) ; else if (mk.st) R.push(['연습', albMonW(mk.st[1])], ['녹음', albMonW(mk.st[2])]);
  else R.push(['녹음', ['한 달', '두 달', '석 달'][Math.max(0, (mk.sz ? albSz(mk.sz).make : 2) - 2)] || '한 달']);
  // 내가 낸 곡이 어디까지 갔는지 (v154: 가수가 '자작곡 쓰기'를 켜 뒀을 때)
  if (mk.my) R.push(['내 곡', `「${mk.my.t}」 · ${mk.my.r}`]);
  return `<div class="alb-mk">${mk.wd ? '' : '<div class="alb-h">제작 과정</div>'}<div class="alb-steps">${R.map(([k, v], i) => `<div class="alb-st"><b>${i + 1}</b><span class="alb-k">${U.esc(k)}</span><span class="alb-v">${U.esc(v)}</span></div>`).join('')}</div><div class="alb-h">실린 곡</div><div class="alb-songs">${mk.pk.map(p => `<div class="alb-sg${p.ti ? ' ti' : ''}"><span class="alb-tag">${p.ti ? '타이틀' : '수록'}</span><b>「${U.esc(p.t)}」</b><span>작곡 ${U.esc(p.by)}${p.ly ? ` · 작사 ${U.esc(p.ly)}` : ''} · '${U.esc(p.c)}'${p.bp != null ? ` · ${p.bp ? `최고 ${p.bp}위` : '차트 밖'}` : ''}${p.rev ? ` · 음원 ${fmtWon(p.rev)}` : ''}${p.vz ? ' · 역주행' : ''}</span></div>`).join('')}</div></div>`;
}
// 기획 창의 체크 줄: 컨셉 여덟 개 + 곡을 모으는 곳. fit(c) = 그 컨셉이 가수에게 어울리는 정도를 말해 주는 글 (쓰는 쪽에서 준다)
function albPlanForm(s, x, fit) {
  const F = [{ type: 'head', label: '컨셉', grid: true }];
  // v165: 지난번 기획 설정(x.last)이 있으면 그대로 체크해 둔다
  const CL = x.cl || TRENDS; // v251: 고를 수 있는 컨셉 (x.cl이 없으면 여덟 가지 다)
  const L = x.last && x.last.cs && x.last.cs.some(c => CL.includes(c)) ? x.last : null, Lc = L ? L.cs.filter(c => CL.includes(c) && !(x.tired && x.tired(c))) : [], SL = albSrcList(s, x), srcOn = L && L.src && L.src.some(k => SL.some(z => z.k === k)) ? k => L.src.includes(k) : k => k === 'open';
  // v269: x.tired(c)가 참이면(같은 분위기 네 번째 — 팬이 빠진다) 지난 기획에 있었어도 미리 체크하지 않는다. 지난 기획에 그것밖에 없었으면 x.def(대안 — 어울리는 대안이 없으면 그 분위기 그대로, 힌트에 팬이 빠진다고 나온다)를 체크한다 (곡을 모을 곳은 지난 기획 그대로)
  // v260: 나이에 안 맞는 컨셉은 체크하면 빨갛게 보인다 (warn — ui.js formFieldHTML · style.css ck-warn). 지난 기획 기억(x.last)은 그대로 둔다
  for (const c of CL) { const w = fit ? fit(c) : ''; F.push({ k: 'c_' + c, type: 'check', on: Lc.length ? Lc.includes(c) : c === (x.def || x.sig), label: c, tr: c === s.trend, warn: /나이에 안 맞는다/.test(w), sub: [c === x.sig ? '대표 컨셉' : '', w].filter(Boolean).join(' · ') }); }
  F.push({ type: 'head', label: '곡을 모으는 곳', grid: !!x.compact }); // v372: 회사 그룹은 시안대로 한 줄 칸 (설명 글은 백과사전)
  if (x.stkF) F.push(x.stkF); // v371: 곡 창고 줄 (누르면 창고 곡 목록 — 고른 곡은 컴백 회의에 체크된 채로 · 사용자 2026-12-17 네 번째 답 6)
  //   v371: A&R 팀이 있으면 창고 밖 곡은 팀장이 한 번 더 듣고 거른다 ('팀장 심사'). 없으면 내 곡은 심사 없이 오른다
  for (const z of SL) { const n = albSrcCnt(x, z, 1), w = z.k === 'mem' ? albWriters(x).map(p => p.name).join(' · ') : z.k === 'kid' ? x.kds.map(p => p.name).join(' · ') : z.k === 'in' ? x.inh.map(p => p.name).join(' · ') : ''; if (x.compact) { F.push({ k: 's_' + z.k, type: 'check', on: srcOn(z.k), label: z.n, sub: [`${n}곡${z.k === 'open' ? '쯤' : ''}`, z.cost[x.tier] ? fmtWon(z.cost[x.tier]) : '', x.anrJ ? '팀장 심사' : ''].filter(Boolean).join(' · ') }); continue; } F.push({ k: 's_' + z.k, type: 'check', on: srcOn(z.k), label: z.n, sub: `${z.h}${z.k === 'me' && !x.anrJ ? ' · 심사 없이 후보에 오른다' : ''}${w ? ` (${w})` : ''} · ${n}곡${z.k === 'open' ? '쯤' : ''}${z.cost[x.tier] ? ` · ${fmtWon(z.cost[x.tier])}` : ''}${x.anrJ ? ' · 팀장 심사' : ''}` }); } // v173: 돈이 안 드는 곳은 돈 이야기를 하지 않는다
  return F;
}
function albOn(v, k) { return !!v[k] && v[k] !== 'false'; }
function albPlanRead(s, x, v) { return { cs: (x.cl || TRENDS).filter(c => albOn(v, 'c_' + c)), src: albSrcList(s, x).filter(z => albOn(v, 's_' + z.k)).map(z => z.k), size: albSzK(v.size) }; }

// ───── 남이 정하는 앨범 (v154: 아이돌 멤버 · 회사 소속 솔로 · 밴드 · 버츄얼 아이돌) ─────
// 대표(소형 회사) 또는 전담 프로듀서(중 · 대형)가 ① 기획 · ② 데모곡 확보 · ④ 선정을, 회사 A&R 팀장이 ③ 심사를 맡는다. 가수(나)는 정하지 않는다
// 직업 창에서 '자작곡 쓰기 · 가사 쓰기'를 켜 두면 내 곡도 남의 곡과 똑같이 심사를 받고, 실린 곡 하나의 가사를 맡을 수도 있다
// o = { tier, rep, sig, mem 다른 멤버들, cs 정한 컨셉, ok(c) 가수에게 맞는 컨셉인가, boss · anr 정하는 사람 · A&R 팀장 (인물 또는 귀만 { sd }),
//       bossN · anrN 제작 기록에 남길 이름, my 내 곡을 낸다, lyr 가사를 낸다, out 편곡 · 작사를 밖에 맡길 가능성, fav 가수 본인 · 멤버 곡을 더 챙겨 보는 정도 }
// 남의 회사 타이틀곡 완성도를 예전 평균(24 + 회사 크기 × 7)에 맞추는 값 (v154 기준선)
const ALB_NPC_ADJ = [0, -17, -18, -17];
// 듣는 귀: 인물이면 스카우트 · 작곡만큼, { sd }면 그만큼, 없으면 보통
function albEarOf(p) { return !p ? 8 : p.sd != null ? p.sd : albEarSd(p); }
// 내가 낸 데모곡: 정한 컨셉 가운데 내가 가장 잘 아는 컨셉으로 쓴다 (숙련도가 조금 오른다)
function albMyDemo(s, x) {
  const p = me(s), c = x.cs.slice().sort((a, b) => cmGet(s, b) - cmGet(s, a))[0];
  const q = Math.round(U.clamp(lv(p, 'compose') * 0.9 + U.normal(0, 5) + cmBonus(s, c), 5, 95));
  useSkill(s, p, 'compose', 1.5); cmGain(s, c, 6);
  return { cid: s.me, me: true, q, c, m: cmGet(s, c), price: 0, title: songTitle(c), src: 'self' };
}
// v219: 타이틀곡은 기획한 컨셉의 곡으로 한다 (예전엔 점수만 높으면 다른 컨셉 데모가 타이틀이 됐다: 회의에서 '강렬'로 정했는데 '청량' 타이틀)
// 고른 곡 가운데 기획 컨셉 곡을 맨 앞으로. 없으면 다섯 곡 → 모인 곡에서 가장 좋은 기획 컨셉 곡을 데려오고, 그래도 없으면 가장 좋은 곡을 그 컨셉으로 다시 편곡한다
function albTitleFit(x, picks, five, demos) {
  const fit = d => x.cs.includes(d.c);
  if (!picks.length || !x.cs.length || fit(picks[0])) return;
  let i = picks.findIndex(fit);
  if (i < 0) {
    const best = L => L.filter(d => fit(d) && !picks.includes(d)).sort((a, b) => b.q - a.q)[0];
    const d = best(five) || best(demos);
    if (!d) { picks[0].c = x.cs[0]; picks[0].title = songTitle(x.cs[0]); return; } // 제목도 그 컨셉으로 다시 짓는다
    let j = picks.length - 1; while (j > 0 && (picks[j].me || picks[j].mine)) j--;
    picks[j] = d; i = j;
  }
  picks.unshift(picks.splice(i, 1)[0]);
}
function albNpc(s, o) {
  const need0 = o.size && ALB_SIZE[o.size] ? ALB_SIZE[o.size].n : ALB_PICK;
  //   v382: 세계의 한국 음악 기획사 소속이면 (o.key) 그 회사 A&R 팀이 달마다 모아 나눠 둔 실제 곡 창고에서 고른다 (walbum.js waMyD). 창고 밖 곡은 팀장이 듣고 창고 곡과 견준다
  //     창고에 정한 컨셉의 곡이 없으면 그 컨셉으로 작곡가에게 따로 맡긴다 (지명 의뢰)
  const W = o.key && typeof waMyD === 'function' ? waMyD(s, o.ag, o.key, need0, !!o.deb) : null;
  const src = W ? [] : ['open'];
  if (W && !W.D.some(d => o.cs.includes(d.c)) || o.tier >= 2 && U.chance(o.tier >= 3 ? 0.8 : 0.5)) src.push('name');
  if (o.tier >= 3 && U.chance(0.4)) src.push('camp');
  const x = { tier: o.tier, rep: o.rep, sig: o.sig, mem: o.mem || [], cs: o.cs.slice(), src, budget: null };
  //   v379: o.size — 회사가 정한 규모만큼 고른다 (심사에서 곡 수 + 2곡을 남긴다). 없으면 예전처럼 세 곡 (a.size도 없음)
  const sk = o.size && ALB_SIZE[o.size] ? o.size : null, need = sk ? ALB_SIZE[sk].n : ALB_PICK;
  if (sk) x.keep = need + 2;
  if (albWriters(x).length) src.push('mem');
  const demos = albDemos(s, x), my = o.my ? albMyDemo(s, x) : null; if (my) albUniqTitles(s, [my]); // v260: 내 데모도 같은 회차 제목과 겹치지 않게
  if (my) demos.push(my);
  // v157 자작곡의 길: 심사 피드백을 들었으면 조금 더 잘 쓰고(myB), 공동 프로듀서면 늘 다섯 곡에 오르고 고를 때도 더 챙겨 본다(myPass)
  if (my && o.myB) my.q = Math.min(95, my.q + o.myB);
  if (my && o.myPass) { my.pass = true; my.fav = 8; }
  // 가수 본인 · 멤버가 쓴 곡을 조금 더 챙겨 본다 (o.fav: 솔로 · 밴드)
  if (o.fav) for (const d of demos) if (d === my || d.src === 'mem') d.fav = o.fav;
  let sc, cut = null;
  if (W) {
    const L = demos.filter(d => d.pass || d.q + U.normal(0, W.sd) + (d.fav || 0) >= W.bar), on = d => x.cs.includes(d.c);
    //   회의에서 정한 컨셉의 곡이 창고에도 · 통과한 곡에도 없으면 그 컨셉으로 맡긴 곡 가운데 가장 좋은 한 곡은 타이틀 후보로 남긴다 (정한 컨셉대로 나오게 — v219)
    if (!W.D.concat(L).some(on)) { const d = demos.filter(on).sort((p, q) => q.q - p.q)[0]; if (d) L.push(d); }
    cut = demos.filter(d => !L.includes(d)); sc = { five: W.D.concat(L), lost: null };
    if (!sc.five.length) sc.five = albDemos(s, Object.assign({}, x, { src: ['open'] })); // 만일을 위해
  }
  else sc = albScreen(s, x, demos, o.anr || { sd: 8 });
  // ④ 선정: 정하는 사람의 귀로 듣고, 정한 컨셉 · 가수에게 맞는 곡을 고른다
  const sd = albEarOf(o.boss);
  let picks = sc.five.map(d => ({ d, v: d.q + U.normal(0, sd) + (x.cs.includes(d.c) ? 10 : 0) + (d.fav || 0) - (o.ok && !o.ok(d.c) ? 30 : 0) })).sort((a, b) => b.v - a.v).slice(0, need).map(z => z.d);
  //   v379: 후보가 모자라면 낼 수 있는 가장 큰 규모로 (안전망 — 봇 R.v379 ⑧에서 1% 넘으면 실패)
  const sz = sk ? (picks.length >= need ? sk : albSzFit(picks.length, sk) || 'ds') : null;
  if (sz && sz !== sk) picks = picks.slice(0, ALB_SIZE[sz].n);
  if (W) { // 정한 컨셉의 곡이 하나도 없으면 고른 타이틀의 컨셉으로 나온다 (남의 곡을 고쳐 짓지 않는다)
    if (!sc.five.some(d => x.cs.includes(d.c))) x.cs = [picks[0].c];
    albTitleFit(x, picks, sc.five, sc.five);
    waMyUse(s, W, picks, sc.five, cut);
  } else albTitleFit(x, picks, sc.five, demos);
  const ti = picks[0], pol = albPolish(s, x, U.chance(o.out != null ? o.out : [0, 0, 0.4, 0.8][o.tier] || 0));
  const sg = o.stg || (o.key === 'me:idol' ? 'idolg' : o.key === 'me:solo' && !soloInst(s) ? 'solo' : ''); if (sg) msStage(s, pol, sg, o.key || 'me:' + sg, o.fans); // v513: 안무가 · 세션 (npc.js)
  if (o.ag) pol.dq += tqAlb(s, o.ag, o.key === 'me:band' ? 'band' : o.key === 'me:solo' ? 'solo' : 'idolg'); // v403: 소속사 트레이너 몫 (monthly.js)
  // 가사: 내 작사 실력이 맡을 사람보다 좋으면 타이틀곡, 조금 모자라면 수록곡 하나
  let lyr = null;
  if (o.lyr) {
    const L = lv(me(s), 'lyric'), w = pol.lid && s.people[pol.lid], rival = w ? lv(w, 'lyric') : 30 + o.tier * 6, r = L + U.normal(0, 8) - rival;
    useSkill(s, me(s), 'lyric', 1.5);
    lyr = r >= 0 ? ti : r >= -15 && picks.length > 1 ? U.pick(picks.slice(1)) : null;
    if (lyr === ti) { pol.dq += U.clamp((L - rival) * 0.03, -1, 1.5); if (pol.lyr) pol.lyr = '나'; }
  }
  const a = { cs: x.cs, src, n: demos.length + (W ? W.D.length : 0), stk: W ? W.D.length : undefined, cut: W ? cut : undefined, five: sc.five, by: o.anr && o.anr.id ? o.anr.id : null, byN: o.anrN || '', size: sz || undefined, len: o.len || undefined, cut0: sz && sz !== sk ? sk : undefined };
  const mk = albMk(s, a, picks, ti, pol, o.bossN || '회사');
  if (lyr) { const k = mk.pk.find(p => p.t === lyr.title); if (k) k.ly = '나'; }
  if (my) mk.my = { t: my.title, r: ti === my ? '타이틀곡' : picks.includes(my) ? '수록곡으로 실림' : sc.five.includes(my) ? '후보에 들었지만 빠짐' : '심사에서 떨어짐' }; // v379: 후보는 규모에 따라 3 · 5 · 7 · 9곡
  const side = picks.filter(d => d !== ti);
  return { x, a, picks, ti, pol, mk, my, lyr, lost: sc.lost, side: side.length ? side.reduce((n, d) => n + d.q, 0) / side.length + (pol.da || 0) : null }; // v379: 수록곡도 편곡 몫만큼
}
// 트랙에 남겨 두는 앨범 (발매 때 쓴다). at: 기획한 달, q: 타이틀곡 완성도 (남의 회사면 기준선 값을 더한다. 내가 · 멤버가 쓴 곡이 타이틀이면 예전 자작곡처럼 그대로)
function albKeep(s, r, npc) {
  const ti = r.ti, my = r.my;
  //   v379: sz 규모 · len 따로 정한 길이 · q0 기준선 보정 전 타이틀 완성도 (앨범 평가 · 명반은 이것으로 — 보정을 넣으면 '수록곡 − 타이틀'이 17점쯤 부푼다)
  const K = { at: s.t, q: ti.q + r.pol.dq + (npc && ti !== my && ti.src !== 'mem' ? ALB_NPC_ADJ[r.x.tier] || 0 : 0), q0: ti.q + r.pol.dq, side: r.side, c: ti.c, title: ti.title, cid: ti.cid || null, w: albBy(s, ti),
    mine: !!my && ti === my, sub: my && my !== ti && r.picks.includes(my) ? [my.title] : [], lyrT: !!r.lyr && r.lyr === ti, lyrS: r.lyr && r.lyr !== ti ? [r.lyr.title] : [], mk: r.mk, npc: npc ? 1 : 0 };
  if (r.a.size) K.sz = r.a.size;
  if (r.a.len) K.len = r.a.len;
  return K;
}
// 가수 쪽 '이번 앨범' 단계 (직업 창): 기획한 달 → 심사 · 선정 → 편곡 · 작사 → 녹음
function albStageW(s, a) { const k = s.t - a.at; return a.deb ? '녹음 중' : k <= 0 && !(a.sz === 'ds' && !a.len) ? a.mk && a.mk.stk != null ? '곡 창고에서 실을 곡을 고르는 중' : '데모곡을 모아 A&R 심사 중' : a.sz && !a.len ? albStepW(a.sz, Math.max(1, albRelAt(a) - s.t)) : k === 1 ? '편곡 · 작사 중' : '녹음 중'; } // v379: 규모가 있으면 편곡 · 연습 · 녹음 달대로
// 선정이 끝난 달에 남기는 소식 (내 곡 · 가사가 어떻게 됐는지)
function albNewsLine(s, a, what) {
  const R = [`${what} 곡이 정해졌다. ${a.sz === 'ds' ? '곡은' : '타이틀곡은'} ${a.mine ? '내가 쓴' : `${a.w}의`} 「${a.title}」 ('${a.c}' 컨셉).`]; // v379: 디지털 싱글은 한 곡
  if (a.mk && a.mk.my && !a.mine) R.push(`내가 낸 곡 「${a.mk.my.t}」 — ${a.mk.my.r}.`);
  if (a.lyrT) R.push('타이틀곡 가사를 내가 맡았다.');
  else if (a.lyrS && a.lyrS.length) R.push(`수록곡 「${a.lyrS[0]}」 가사를 내가 맡았다.`);
  return R.join(' ');
}
// 발매 때: 내 곡 · 가사가 실렸으면 저작권료 (타이틀 작곡 0.7 · 수록곡 작곡 0.25 · 타이틀 작사 0.35 · 수록곡 작사 0.12)
// sideOnly: 타이틀곡 몫은 쓰는 쪽(솔로 · 밴드 성적표)이 따로 셀 때. { txt 글, m 매달 들어올 돈 }
function albRoyalty(s, a, sc, job, sideOnly) {
  const R = [];
  let m = 0;
  if (!a) return { txt: '', m };
  if (a.mine && !sideOnly) { m += addCatalog(s, a.title, '작곡', sc, 0.7, job); cmGain(s, a.c, 4); R.push(`타이틀곡 ${josa(`「${a.title}」`, '을를')} 내가 썼다.`); }
  for (const t of a.sub || []) { m += addCatalog(s, t, '작곡', sc, 0.25, job); R.push(`내가 쓴 ${josa(`「${t}」`, '이가')} 수록곡으로 실렸다.`); }
  if (a.lyrT && !sideOnly) { m += addCatalog(s, a.title, '작사', sc, 0.35, job); R.push('타이틀곡 가사를 내가 썼다.'); }
  for (const t of a.lyrS || []) { m += addCatalog(s, t, '작사', sc, 0.12, job); R.push(`수록곡 「${t}」 가사를 내가 썼다.`); }
  return { txt: R.join(' '), m };
}
// 그 컨셉이 무대에 서는 사람들에게 어울리는 정도 (회사 창 · 기획 창에서 같은 말)
function albFit(s, P, c) {
  if (!cAgeOK(s, P, c, 1)) return '나이에 안 맞는다';
  const F = CONCEPT_FIT[c], R = cFit(s, c, P, 0);
  return F === 'rap' ? (R.rap >= 30 ? '잘 어울린다' : R.rap >= 15 ? '무난하다' : '안 어울린다') : R.b >= 1 ? '잘 어울린다' : R.b <= -1 ? '안 어울린다' : '무난하다';
}
