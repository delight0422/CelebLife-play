'use strict';
// ════════ 레이블 (v261) ════════
// 회사 분야 'label' (company.js CO_FIELDS): 이미 활동하는 인디 밴드 · 싱어송라이터와 계약해 앨범과 공연을 꾸리는 작은 음반사. 연습생 · 오디션 · 데뷔가 없다
// 자본금 · 사옥 · 직원 · 평판 · 크기(소형 → 중형 → 대형) · 폐업 · 자회사 · CEO는 다른 회사와 같은 틀(company.js)을 그대로 쓴다. 시작 금액은 다른 회사의 절반 (CO_START_F)
//
// 소속 음악가: 회사 그룹(t.groups)에 들어가는 밴드 그룹(kind 'band')이고 g.lf = 'label'이 붙는다 (싱어송라이터 · 솔로 가수는 한 명짜리 — g.solo)
//   그래서 컴백 회의 → 곡 선정 → 발매(company.js co_plan · co_pick · co_res의 밴드 갈래) · 매달 공연 수입 · 시상식 · 재계약(co_renew)을 기획사 밴드와 같은 흐름으로 돈다
//   그룹 · 사람이 어느 회사 것인지는 kind가 아니라 coGF(g) · coXF(x)로 가린다 (company.js). 사옥 방에는 앉지 않는다 (따로 활동하던 음악가들이라 — coBldUnits에서 뺀다)
//   돈: 계약금은 레이블이 먼저 주고 멤버 몫에서 돌려받는다 (g.debt — 기획사의 연습생 비용 자리). 앨범 제작비도 같다. 레이블 몫(g.cut)은 20~35% (기획사 70%)
//   기획사 그룹과 다른 것: 전담 프로듀서 · 프로젝트 그룹 · 논란 사건 · 굿즈 · 대표의 자동 활동(준비 · 활동 지원)이 없다. 단독 공연은 레이블 방식(lbActLive — 작은 공연장부터)
//
// 내 밴드: 레이블이 있으면 내 밴드 · 솔로 · 연주 활동은 레이블 소속이다 (game.js ownCo · ownCoF). 내 몫 수입은 예전 '내 회사 소속'처럼 자본금으로 들어가고,
//   멤버들도 밴드가 번 돈에서 레이블 몫(music.js LB_CUT_MY 20%)을 낸다 (billPay · 매달 공연). 대신 단독 공연 · 투어 비용은 레이블이 다 내고 표값에서 먼저 돌려받는다 (idolev.js d.lb)
//   새 곡은 '인디'가 아니다 — 레이블 크기와 마케터만큼 알려진다 (music.js lbPromo). 멤버들의 마음(music.js bandMoodWish 'label')에서는 '레이블에 남기'가 stay
//
// 직원 (CO_NEW_JOBS.label): 캐스팅 디렉터(영입 후보를 찾는다) · 마케터(평판 · 곡 홍보 · 합동 공연은 마케터가 있어야 연다) · A&R 팀장(곡 고르기) · 트레이너(악기 · 보컬 — 소속 음악가와 내 밴드 멤버) · 공연 기획자('live')
//   공연 기획자 효과 곡선 = (연출/100)² (헤드헌터 · 마케터와 같은 꼴 — 30이면 0.09 · 50이면 0.25 · 70이면 0.49 · 90이면 0.81):
//     소속 음악가 · 내 밴드의 매달 공연 수입 +40% × 곡선 (lbLiveM) · 내 밴드 단독 공연 · 투어에 오는 사람 +15% × 곡선 (lbLiveDm) · 음악가 단독 공연 · 합동 공연 관객 +40% × 곡선
// 새로 적는 값: g.lf · g.solo · g.lbType('band' · 'ssw' · 'idol') · g.f0(계약할 때 팬) · g.cb0(계약 전에 낸 곡 수 — g.cbCount에 들어 있다) · g.liveT · g.sigOK(v270: 대표 컨셉을 나이에 맞게 본 뒤 — 한 번만 고친다), t.lscoutT · t.lnightT · t.lfirst. 예전 세이브에는 없다 (없으면 기획사 그룹 그대로)

// 소속 음악가 수(크기별) · 영입 제안 때 고르는 레이블 몫 · 계약 기간 · 영입 후보를 다시 보기까지
const LB_ACT_CAP = [0, 3, 6, 12], LB_CUTS = [0.2, 0.25, 0.35] /* v496: 예전 20 · 30 · 40% */, LB_TERM = 36, LB_SCOUT_CD = 3;
// 음악가 단독 공연: 팬 3천 명부터 · 1년에 한 번 · 비용은 팬 한 명에 250원(300만~2억 원)
const LB_LIVE = { min: 3000, cd: 12, per: 250, lo: 300e4, hi: 2e8 };
// 레이블 합동 공연: 1년에 한 번 · 크기별 기본 비용 · 표값 · 크기별로 잡을 수 있는 공연장 객석
const LB_NIGHT = { cd: 12, cost: [0, 1500e4, 4000e4, 1e8], tk: 55000, max: [0, 2500, 8000, 30000] };
// 앨범을 냈을 때 늘어나는 팬 (기획사 그룹에 견줘): 레이블은 방송 · 대형 홍보 없이 알리니 덜 는다
const LB_GAIN = 0.8;
const LB_CON = '레이블'; // game.js CO_FIT.label — 밴드 · 싱어송라이터를 주로 받는다
function lbKindN(g) { return g.lbType === 'idol' ? '솔로 가수' : g.solo ? '싱어송라이터' : '밴드'; }
function lbActs(t) { return (t.groups || []).filter(g => g.lf === 'label'); }
// 공연 기획자
//   v368: 공연 기획 팀 — 팀장 80% + 팀원 10%씩 · 공연 수 ÷ 팀원 수 (올림)가 3을 넘으면 업무 과중 · 회의실 1.10배 (company.js coTeamLv)
//   v384: key = 음악가 id · 'me:band' — 그 음악가를 맡은 팀. 없으면 (합동 공연) 공연 기획 팀들의 평균 (company.js coTmC)
function lbLivec(s, key) { return coOn(s) && coT(s).f.label ? coTmC(s, coT(s), 'label', 'live', 'direct', key) : 0; }
function lbLiveM(s, key) { return 1 + 0.4 * lbLivec(s, key); }
function lbLiveDm(s) { return typeof bandLb === 'function' && bandLb(s) ? 1 + 0.15 * lbLivec(s, 'me:band') : 1; }

// ───── 영입 후보 ─────
// 헤드헌터가 좋을수록 팬이 많은 음악가까지 찾아오고(곡선), 스타성이 높은 쪽을 골라 온다. 아이돌로 활동하던 가수는 레이블과 결이 달라 영입 문턱이 오른다 (CO_FIT)
// v286: 영입 후보는 업계 목록에 있는 소속 없는 밴드 · 솔로 가수다 (npc.js — 이름 · 멤버 · 팬 그대로. 계약하면 업계 목록에서 빠지고, 계약이 끝나면 소속 없이 돌아간다 — lbRelease)
//   사용자: (그 자리에서 새로 만들던 영입 후보를 업계 목록에서 데려올까 묻자) "업계 목록에서 데려온다"
//   찾는 범위: 쉬는 중이 아닌 소속 없는 밴드 · 솔로 가수 가운데 팬이 lbFanCap 이하인 팀 (예전 후보 팬의 윗값 그대로 — 10^(3.9 + 크기 × 0.35 + 0.45 × 헤드헌터 곡선), 솔로는 0.7배)
//   모자라면 지망생들이 새로 활동을 시작한다 (npc.js npcIndie — 밴드 2 : 싱어송라이터 1. 예전 후보의 밴드 · 싱어송라이터 몫 60 : 30과 같게. 업계 목록에 들어간다)
//   종류: 밴드 · 싱어송라이터 · 아이돌로 활동하던 가수 (기획사 연습생에서 데뷔한 솔로 가수 — n.io. 예전에는 열에 하나를 그 자리에서 만들었다)
//   헤드헌터가 고른 후보는 스타성이 높은 쪽으로: 곡선만큼의 가능성으로 한 팀을 더 보고 높은 쪽 (찾은 팀이 남을 때만. 예전에는 스타성을 한 번 더 뽑았다)
// v287: 영입 후보 실력 바탕에 더하는 만큼. 업계 목록에서 데려오면서(v286) 후보 실력이 예전보다 1쯤 낮아져(45.9 → 44.8) 레이블 첫 성공이 42.4 → 34.9%가 됐다
//   사용자: (맞출까 묻자) "맞추고 공개". 봇(레이블 1,500개): 0 34.9% · 1.5 41.8% · 3(헤드헌터가 세 팀까지 견줌과 함께) 53.0% · 헤드헌터가 세 팀까지 견줌만 34.0%
const LB_SK = 1.5;
function lbFanCap(t, hc, band) { return Math.pow(10, 3.9 + coTier(t, 'label') * 0.35 + 0.45 * hc) * (band ? 1 : 0.7); }
// 예전에 우리 레이블 · 회사에 있던 멤버(n.pi)가 지금 다른 일로 내 회사에 있으면 그 팀은 빼고 본다 (후보 표시만 남은 사람은 괜찮다 — 후보 창이 닫히지 않고 사라졌을 때)
function lbBusy(x) { return !!(x && x.co && x.co.role !== 'cand'); }
//   v327: 부모님 (예전 주인공)의 활동은 빼고
function lbFree(s, t, hc) { return npcList(s).filter(n => (n.f === 'band' || n.f === 'solo') && n.ag === '소속 없음' && n.ph !== 'rest' && !n.me0 && npcFans(n) <= lbFanCap(t, hc, n.f === 'band') && !(n.pi || []).some(id => lbBusy(s.people[id]) || n.f === 'solo' && (s.w && s.w.P[id] || {}).rap /* v476: 레이블에는 래퍼의 곡 식이 없다 */)); }
//   돌려주는 값: { id, npc 업계 인물 id, name, type, ids: 멤버 id, fans, sig: 컨셉, star, act: 활동한 햇수, rel: 낸 곡 수 }. 멤버는 업계 사람(x.co.role 'cand' — 계약하지 않으면 coClean이 지운다)
//   같은 음악가는 다시 봐도 같은 멤버 · 나이 · 재능 · 실력 · 컨셉이다 (npc.js npcSeeded — 그 인물 id에서 정한 난수). 예전에 우리 회사에 있던 멤버는 그 사람 그대로 (n.pi — coClean이 지우지 않는다)
//   실력 바탕은 예전처럼 팬 자릿수에서 (22 + 자릿수 × 7). 예전의 운(표준편차 6) 자리에 그 음악가의 업계 실력 순위(npcZ — ±2.5) × 6, 거기에 LB_SK (v287)
//   v298: 실제 특기를 아는 멤버(세계 기록의 sk)는 그 값 그대로 (npc.js wRealSk). 위 눈금은 특기를 모르는 멤버(처음 세계의 업계 기록)만
//   멤버 나이: 밴드는 17~24세에 데뷔한 것으로, 솔로 가수는 기록에 있는 나이 그대로 (v290: 세계의 그 사람이면 그 사람의 태어난 해 · 파트) (예전에는 모두 21~33세)
//   활동한 햇수: 밴드는 데뷔한 해에서. 솔로 가수는 기록에 데뷔한 해가 없어 시기로 어림한다 (npc.js npcMake와 같은 눈금 — 신인 0 · 떠오름 3 · 전성기 7 · 내리막 12년)
function lbMakeAct(s, t, n) {
  // 멤버 이름이 없는 예전 밴드 기록은 정한 난수를 쓰기 전에 이름을 지어 남긴다 (안에서 지으면 처음 볼 때만 난수를 더 써서, 다음에 볼 때 멤버 나이 · 재능 · 실력이 달라진다 — 켄고 검수)
  if (n.f === 'band') npcMb(s, n);
  return npcSeeded(n.id + ':lb', () => {
    const r0 = n.f === 'solo' && n.pi && wOn(s) && s.w.P[n.pi[0]], type = n.f === 'band' ? 'band' : n.io || r0 && r0.sk && !r0.pt /* v476: 악기 없이 노래로 시작한 가수 */ ? 'idol' : 'ssw', fans = Math.round(npcFans(n)), ids = [];
    const base = U.clamp(Math.round(22 + Math.log10(Math.max(100, fans)) * 7 + 6 * npcZ(n) + LB_SK), 18, 88);
    const act = type === 'band' ? Math.max(0, calY(s) - n.by) : ({ rookie: 0, rise: 3, mid: 7, peak: 7, peak2: 12, fall: 12 }[n.ph] || 0) + U.int(0, 2);
    (type === 'band' ? npcMb(s, n).slice(0, NPC_PARTS.length) : [n.n]).forEach((nm, i) => {
      const k0 = type === 'band' ? NPC_PARTS[i] : type === 'ssw' ? U.pick(['guitar', 'guitar', 'keyboard']) : 'vocal';
      // v290: 지난번에 보고 정리되지 않은 후보(창이 닫히지 않고 사라졌을 때)는 없는 것으로 본다 — 같은 번호로 다시 만들면 같은 사람으로 덮인다 (켄고 검수)
      let o = n.pi && s.people[n.pi[i]];
      if (o && o.co && o.co.role === 'cand' && !o.co.old) o = null;
      // v290: 업계 기록의 그 사람 (세계의 가벼운 기록 — npc.js wPpl). 이름 · 성별 · 태어난 해 · 얼굴 · 성격 · 재능 · 파트(밴드 · 싱어송라이터)는 그 사람 그대로, 실력은 실제 특기를 아는 사람이면 그 값 (v298 — npc.js wRealSk), 모르면 예전 눈금
      //   파트는 정한 난수 차례가 그대로이게 예전처럼 뽑은 뒤 바꾼다
      const r = !o && n.pi && wOn(s) ? s.w.P[n.pi[i]] : null, rp = r || (n.pi && wOn(s) ? s.w.P[n.pi[i]] : null), k = type !== 'idol' && rp && rp.pt ? rp.pt : k0;
      if (o && !o.alive || r && r.st === 2) return;
      if (o && !lbBusy(o)) { o.co = { f: 'label', role: 'cand', kind: 'band', part: o.sk[k] ? k : ['vocal'].concat(NPC_PARTS).find(p => o.sk[p]) || k, old: 1 }; ids.push(o.id); return; }
      //   정한 난수의 차례가 그대로이게 예전 성별 · 태어난 해를 먼저 뽑는다 (다시 봐도 같은 멤버 · 실력)
      const g0 = type === 'band' ? npcNameG(nm) || (U.chance(0.5) ? '여' : '남') : n.g, by0 = type === 'band' ? n.by - U.int(17, 24) : n.by;
      const x = makeIndustry(s, type === 'band' ? '밴드 멤버' : type === 'idol' ? '솔로 가수' : '싱어송라이터', { id: r ? r.id : 'p' + n.id + i, name: r ? r.n : nm, g: r ? r.g : g0, by: r ? r.by : by0, aff: 40 });
      if (r) wApply(s, x, r);
      const L = U.clamp(base + U.int(-8, 8), 10, 92), sk = (kk, l) => { if (!learnSkill(s, x, kk, l) && x.sk[kk]) x.sk[kk].lv = Math.max(x.sk[kk].lv, l); if (x.sk[kk]) { x.sk[kk].best = x.sk[kk].lv; x.sk[kk].pot = Math.min(100, Math.max(x.sk[kk].pot || 0, Math.round(x.sk[kk].lv + U.int(4, 22)))); } };
      sk(k, L);
      if (k === 'vocal' || type !== 'band') sk('vocal', Math.max(10, L + (type === 'band' ? 0 : U.int(-4, 6)))); else if (U.chance(0.4)) sk('vocal', Math.max(5, Math.round(L * U.fl(0.3, 0.7))));
      if (type === 'ssw' || (type === 'band' && U.chance(0.35))) sk('compose', Math.max(8, Math.round(L * U.fl(0.6, 1.05))));
      if (type === 'idol') sk('dance', Math.max(10, L + U.int(-6, 6)));
      // v298: 실제 특기를 아는 사람(풀에서 데뷔한 음악가 — 업계에서 활동하며 자란 값)이면 그 값 그대로 (npc.js wRealSk — 곡을 쓰는 사람은 작곡도 풀에서 자란 값, TP.bc)
      //   정한 난수의 차례가 그대로이게 예전 눈금을 먼저 뽑은 뒤 바꾼다 (다시 봐도 같은 사람 · 실력)
      if (r) wRealSk(s, x, r, k);
      x.co = { f: 'label', role: 'cand', kind: 'band', part: k };
      ids.push(x.id);
    });
    if (!ids.length) return null;
    // v296: 업계 목록에 스타성이 있으면 그대로 (npc.js tpStar · coNpcBack — 같은 팀이 오갈 때마다 다시 뽑지 않는다)
    const P = ids.map(id => s.people[id]), star = n.st != null ? n.st : Math.round(U.clamp(P.reduce((a, x) => a + x.tal.star, 0) / P.length + U.normal(0, 6), 10, 98));
    return { id: 'a' + n.id, npc: n.id, name: n.n, type, ids, fans, pop: n.pop, sig: (c => n.sig || c)(lbSigPick(s, P, type)), star, act, rel: n.a0 || !n.disc ? U.int(1, 2 + act) + (n.disc || []).length : n.disc.length }; // v358: pop — 내 경영 성향 기록 (lbSign · Codex 검수)
  });
}
// 영입 후보 고르기: 찾는 범위에서 섞어 want팀 (모자라면 지망생들이 새로 시작한다)
function lbScout(s, t, want) {
  if (!npcOn(s)) npcInit(s);
  const hc = coHHc(coHHSc(s, 'label')), C = U.shuffle(lbFree(s, t, hc)), A = [];
  for (let i = C.length; i < want; i++) { const n = npcIndie(s, U.chance(2 / 3) ? 'band' : 'ssw') || npcIndie(s, 'band'); if (n) C.push(n); }
  while (A.length < want && C.length) {
    let a = lbMakeAct(s, t, C.shift());
    if (a && C.length > want - A.length - 1 && U.chance(0.9 * hc)) { const b = lbMakeAct(s, t, C.shift()); if (b && b.star > a.star) { coClean(s, a.ids, []); a = b; } else if (b) coClean(s, b.ids, []); }
    if (a) A.push(a);
  }
  return A;
}
// 활동한 햇수 (올해 시작한 음악가는 '1년 안')
function lbActYr(a) { return a.act > 0 ? `${a.act}년` : '1년 안'; }
// v270: 대표 컨셉은 그 음악가에게 맞는 것(잘 어울린다 · 무난하다)에서 고른다. 예전엔 나이를 보지 않고 아무거나 골라 20대 후반 밴드가 '하이틴'이 되기도 했다
//   맞는 것이 없으면 나이에만 맞는 것, 그것도 없으면 아무거나. 인디 밴드 · 싱어송라이터는 '큐티'를 빼고 (예전처럼)
function lbSigPick(s, P, type) { const fit = TRENDS.filter(c => type === 'idol' || c !== '큐티'), fw = c => albFit(s, P, c); return U.pick([fit.filter(c => fw(c) === '잘 어울린다' || fw(c) === '무난하다'), fit.filter(c => fw(c) !== '나이에 안 맞는다'), fit].find(L => L.length)); }
// v270: 예전 저장에서 이미 영입한 음악가의 대표 컨셉이 나이에 안 맞으면 저장을 열 때 맞는 것으로 바꾼다 (game.js migrate)
//   그룹마다 한 번만 (g.sigOK). 새로 영입한 음악가는 처음부터 sigOK라 건드리지 않는다 — 나이가 들어 안 맞게 되거나 대표 컨셉을 직접 바꾼 것은 그대로 둔다
function lbSigFix(s) { const t = s.tracks && s.tracks.agency && s.tracks.agency.groups ? s.tracks.agency : null; if (!t) return; for (const g of t.groups) { if (g.lf !== 'label' || g.sigOK) continue; g.sigOK = 1; const P = (g.members || []).map(id => s.people[id]).filter(Boolean); if (g.sig && P.length && !cAgeOK(s, P, g.sig, 1)) g.sig = lbSigPick(s, P, g.lbType); } }
function lbActP(s, a) { return a.ids.map(id => s.people[id]).filter(x => x && x.alive !== false); }
// 그 음악가의 실력 (회사 밴드 그룹의 coPower와 같은 식 — 파트 실력 평균 0.7 + 가장 좋은 보컬 0.3)
function lbActPow(s, a) { const P = lbActP(s, a); if (!P.length) return 0; return P.reduce((x, p) => x + lv(p, p.co.part), 0) / P.length * 0.7 + Math.max(...P.map(p => lv(p, 'vocal'))) * 0.3; }
// 계약금 (레이블이 먼저 주고 멤버 몫에서 돌려받는다): 300만 원 + 팬 한 명에 30원
function lbBonus(fans) { return Math.round((300e4 + fans * 30) / 1e5) * 1e5; }
// 받아들일 가능성 (오디션 합격 가능성과 같은 꼴 — music.js audP: 점수가 문턱보다 5점 높을 때마다 한 단계)
//   점수: 55 + 레이블 크기 한 단계에 6 + 평판(30을 넘는 만큼 × 0.15) + 설득 18 × 곡선(v395: 본부장, 대표의 설득이 더 높으면 대표 — company.js coPers) - 레이블 몫(20%를 넘는 1%p마다 0.6)
//   문턱: 50 + 팬 자릿수(2천 명 50 · 2만 명 59 · 20만 명 68) + 결이 다른 음악가(아이돌로 활동하던 가수)면 CO_MISFIT 10 (game.js CO_FIT.label · coCutT)
//   재 본 것(소형 · 평판 5 · 레이블 몫 20% · 헤드헌터 전달력 보통): 팬 2천 명 — 헤드헌터 없이(내 스카우트 1) 56% · 스카우트 30 64% · 60 82% · 90 96% / 팬 2만 명 — 17% · 23% · 44% · 80% / 팬 20만 명 — 3% · 5% · 11% · 39%
//     레이블 몫 30% · 40%(스카우트 60): 팬 2천 명 59% · 30% / 팬 2만 명 19% · 7%. 아이돌로 활동하던 가수(스카우트 60 · 몫 20%): 팬 2천 명 39% · 2만 명 9%
//     중형 · 평판 45(스카우트 60 · 몫 20%): 팬 2천 명 97% · 2만 명 90% · 20만 명 59%. 대형 · 평판 70: 20만 명 91%
function lbSignP(s, t, a, cut) {
  const F = t.f.label;
  const sc = 55 + (F.tier - 1) * 6 + (F.rep - 30) * 0.15 + 18 * coPers(s, 'label') - (cut - 0.2) * 60;
  const thr = 50 + (Math.log10(Math.max(100, a.fans)) - 3.3) * 9 + coCutT('label', LB_CON, a.type);
  return audP(sc, thr);
}
function lbScoutWhy(s, t) {
  if (hasQ(s, 'co_lscout')) return '영입 후보를 보는 중';
  if ((t.lscoutT || 0) > s.t) return `${t.lscoutT - s.t}개월 뒤에 다시 볼 수 있다`;
  const cap = LB_ACT_CAP[coTier(t, 'label')];
  if (lbActs(t).length >= cap) return `${coSizeN(t, 'label')}은 아티스트를 ${cap}팀까지 둔다`;
  return '';
}
function lbActLabel(s, a) { const P = lbActP(s, a); return `${a.type === 'band' ? `「${a.name}」` : a.name} · ${a.type === 'band' ? `밴드 ${P.length}명` : a.type === 'idol' ? '솔로 가수 (아이돌로 활동했다)' : '싱어송라이터'} · '${a.sig}'`; }
function lbSign(s, t, a, cut) {
  //   v358: 내 경영 성향 기록 (데려온 사람의 인지도 — 세계 wcoAgW 눈금. 업계 인물의 인기가 없으면 팬 수에서 MCN 영입과 같은 식)
  if (typeof coTdAdd === 'function') coTdAdd(s, t, 'label', 'hiS', U.clamp(((a.pop != null ? a.pop : 30 + 20 * U.clamp((Math.log10(Math.max(1, a.fans || 0)) - 4) / 1.5, 0, 1)) - 30) / 20, 0, 1), 'hiN');
  const P = lbActP(s, a), bonus = lbBonus(a.fans);
  const g = { id: 'g' + U.uid(), kind: 'band', lf: 'label', solo: a.type === 'band' ? 0 : 1, lbType: a.type, sigOK: 1, name: a.name, fandom: U.pick(FANDOM_NAMES), members: a.ids.slice(), pos: Object.fromEntries(P.map(x => [x.id, partN(x.co.part)])), sig: a.sig, star: a.star,
    f: { kr: a.fans, jp: 0, us: 0 }, f0: a.fans, t0: s.t, months: 0, debuted: true, debutT: s.t - a.act * 12, debutY: calY(s) - a.act, cut, cEnd: LB_TERM, debt: bonus, paid: 0, cbCount: a.rel, cb0: a.rel, promo: 0, nextCb: U.int(1, 3), cbQ: false, mo: U.normal(0, 4), flops: 0, yearBest: 0, best: 0, peakF: a.fans, disc: [], aw: [] };
  for (const x of P) { x.co.role = 'art'; x.co.gid = g.id; x.co.since = s.t; delete x.co.old; x.job = a.type === 'band' ? '밴드 멤버' : a.type === 'idol' ? '솔로 가수' : '싱어송라이터'; ernAdd(s, x, bonus / P.length); }
  // v286: 업계 목록에서 빠진다 (그때 업계 실력은 남겨 둔다 — 계약이 끝나 돌아갈 때 쓴다, company.js coNpcBack)
  const n = a.npc && npcBy(s, a.npc);
  //   v290: 빠진 기록은 세계의 끝난 활동으로 남는다 (멤버는 내 레이블에서 활동한다)
  if (!n && a.rel) g.wa0 = 1; // v381: 앞선 앨범의 기록이 없다
  if (n) { waJoin(s, n, g); /* v381: 낸 앨범 · 만들던 앨범 (walbum.js) */ g.nsk = n.sk; s.npc.L.splice(s.npc.L.indexOf(n), 1); wEnd(s, n, 'lb'); }
  t.groups.push(g);
  coOut(t, bonus, '계약금', 'label');
  (s.usedNames = s.usedNames || []).push(a.name);
  if (a.fans >= 1e5) coVRepF(t, 'label', 1.5); else if (a.fans >= 1e4) coVRepF(t, 'label', 0.5);
  return g;
}
// 재계약 때 남을 가능성 (company.js co_renew — 기획사 그룹의 아이돌 나이 규칙(music.js idolStayP: 서른이 넘으면 거의 떠난다) 대신). 음악가는 서른이 넘어도 활동하니 나이는 안 보고, 레이블이 해 준 것을 본다
//   바탕 55% · 계약하는 동안 팬이 두 배 넘게 늘었으면 +15%p (줄었으면 -15%p) · 정산을 받아 봤으면 +10%p (아직 비용만 갚고 있으면 -10%p) · 레이블 크기 한 단계에 +8%p
//   레이블에 견줘 너무 커졌으면 -30%p (소형 팬 5만 명 · 중형 30만 명부터 — 더 큰 회사가 부른다) · 챙겨 준 만큼(company.js coCareB) · 설득 +10%p × 곡선
//   밴드는 멤버마다 따로 정하고 절반 넘게 남아야 이어 간다 (company.js coRenewEach) — 4명 밴드가 이어 갈 가능성은 한 명이 45%면 24% · 65%면 56% · 80%면 82%
const LB_OUTGROW = [0, 5e4, 3e5, Infinity];
function lbStayP(s, t, g, x) {
  const f = coGFans(g), lf = coGF(g) /* v502: 음악 기획사의 솔로 가수도 */, k = coTier(t, lf), gr = g.f0 > 0 ? f / g.f0 : 1;
  return Math.round(U.clamp(0.55 + (gr >= 2 ? 0.15 : gr < 0.9 ? -0.15 : 0) + (g.paid > 0 ? 0.1 : g.debt > 0 ? -0.1 : 0) + (k - 1) * 0.08 - (f >= LB_OUTGROW[k] ? 0.3 : 0) + coCareB(x) + cpTrP(g) /* v396: 레이블과의 사이 */ + 0.1 * coPers(s, lf, g.id), 0.05, 0.95) * 100) / 100;
}
// 계약이 끝난다 (해지 · 재계약 불발 · 레이블 정리): 해체가 아니라 레이블을 떠나 따로 활동한다 (company.js coDisband가 레이블 음악가면 여기로 보낸다)
// v286: 업계 목록으로 소속 없이 돌아간다 (팬 · 멤버 그대로 — company.js coNpcBack)
function lbRelease(s, t, g, why, quiet) {
  coNpcBack(s, g, '소속 없음');
  for (const x of coP(s, g.members)) x.co = null;
  t.groups = t.groups.filter(y => y !== g);
  t.past.push({ name: g.name, kind: g.kind, lf: 'label', solo: g.solo, lbType: g.lbType, y0: calY(s) - Math.floor(g.months / 12), y1: calY(s), best: Math.round(g.best), peakF: g.peakF, why, disc: g.disc || [] }); // v372: 앨범 기록도 남긴다 (켄고 검수)
  if (!quiet) addLog(s, `「${g.name}」 계약 종료 (${why}).`, 'career');
  return `${josa(`「${g.name}」`, '과와')}의 계약이 끝났다. 레이블을 떠나 따로 활동한다.`;
}
E({
  id: 'co_lscout', cat: '레이블', title: '영입 후보', tag: 'career',
  cond: s => coOn(s) && !!coT(s).f.label,
  init(s, d) {
    const t = coT(s), hh = coHH(s, 'label');
    if (!LB_CUTS.includes(d.cut)) d.cut = LB_CUTS[0];
    d.acts = lbScout(s, t, U.int(3, 4) + (hh ? (lv(hh, 'scout') >= 60 ? 2 : 1) : 0));
  },
  tbl: (s, d) => {
    const t = coT(s), v = coViewer(s, 'cast', null, 'label'), hh = coHH(s, 'label');
    const rows = d.acts.map(a => { const p = lbSignP(s, t, a, d.cut), P = lbActP(s, a); return { k: a.id, tr: a.sig === s.trend, cells: {
      n: [a.name, a.type === 'band' ? `「${a.name}」` : a.name], kind: [a.type, a.type === 'band' ? `밴드 ${P.length}명` : a.type === 'idol' ? '솔로 가수' : '싱어송라이터'], c: [a.sig, a.sig], fans: [a.fans, fmtFans(a.fans)], yr: [a.act, `${lbActYr(a)} · ${a.rel}곡`],
      pw: coCellG(grade5(v, lbActPow(s, a), 'q', 'scout'), 'q'), st: hh ? coCellG(grade5(hh, a.star, 'pot', 'scout')) : [0, '-'], bn: [lbBonus(a.fans), fmtWon(lbBonus(a.fans))], p: [p, fmtPct(p)] } }; });
    return { cols: [['n', '이름'], ['kind', '종류'], ['c', '컨셉'], ['fans', '팬'], ['yr', '활동'], ['pw', '실력']].concat(hh ? [['st', '스타성']] : [], [['bn', '계약금'], ['p', '받아들일 가능성']]), rows };
  },
  text: (s, d) => { const t = coT(s), hh = coHH(s, 'label'); if (!d.acts.length) return '소속 없는 아티스트 가운데 지금 영입할 만한 사람을 찾지 못했다.'; return `영입 제안을 보낼 아티스트를 체크하자. 레이블 몫 ${pctN(d.cut)} · 계약 ${yrs(LB_TERM)}. 계약금은 레이블이 먼저 주고, 그 아티스트의 정산 몫에서 돌려받는다.\n\n${hh ? `${CO_JOBS.cast} ${hh.name} · 스카우트 ${lvi(hh, 'scout')}\n` : ''}${coPersTxt(s, 'label')}\n소속 아티스트 ${coCapN(lbActs(t).length, LB_ACT_CAP[coTier(t, 'label')], '팀')} · 자본금 ${fmtWon(coM(t, 'label'))}`; },
  form: (s, d) => { const t = coT(s); return d.acts.map(a => ({ k: a.id, type: 'check', label: lbActLabel(s, a), tr: a.sig === s.trend, sub: `팬 ${fmtFans(a.fans)} · 활동 ${lbActYr(a)} · 계약금 ${fmtWon(lbBonus(a.fans))} · 받아들일 가능성 ${fmtPct(lbSignP(s, t, a, d.cut))}` })); },
  cancel: (s, d) => { for (const a of (d && d.acts) || []) coClean(s, a.ids, []); return '이번엔 영입 제안을 보내지 않았다.'; },
  submit(s, d, v) {
    const t = coT(s), pick = d.acts.filter(a => v[a.id]), room = LB_ACT_CAP[coTier(t, 'label')] - lbActs(t).length, cost = pick.reduce((x, a) => x + lbBonus(a.fans), 0);
    if (pick.length > room) return { err: `아티스트는 ${Math.max(0, room)}팀까지 더 둘 수 있어요` };
    if (cost > coM(t, 'label')) return { err: `자본금이 모자라요 (계약금 ${fmtWon(cost)} · 자본금 ${fmtWon(coM(t, 'label'))})` };
    if (!pick.length) { for (const a of d.acts) coClean(s, a.ids, []); return { log: '이번엔 영입 제안을 보내지 않았다.' }; }
    t.lscoutT = s.t + LB_SCOUT_CD;
    const yes = [], no = [], nm = a => a.type === 'band' ? `「${a.name}」` : a.name;
    for (const a of d.acts) {
      if (pick.includes(a) && U.chance(lbSignP(s, t, a, d.cut))) { lbSign(s, t, a, d.cut); yes.push(nm(a)); }
      else { if (pick.includes(a)) no.push(nm(a)); coClean(s, a.ids, []); }
    }
    coPersUse(s, 'label', yes.length, no.length); // v385
    if (yes.length && !t.lfirst) { t.lfirst = true; milestone(s, `${age(s)}세에 레이블 「${coFName(t, 'label')}」의 첫 아티스트 ${josa(yes[0], '과와')} 계약했다.`); }
    return { log: [yes.length ? `${josa(yes.join(', '), '이가')} ${josa(`「${coFName(t, 'label')}」`, '과와')} 계약했다. 아티스트 탭에서 앨범 준비를 시작할 수 있다.` : '', no.length ? `${josa(no.join(', '), '은는')} 제안을 거절했다.` : ''].filter(Boolean).join(' ') };
  },
});
// CEO가 맡은 레이블: 받아들일 만한 후보를 자리가 남는 만큼 (꼼꼼하면 가능성 × 팬이 큰 순서로)
function lbCeoPick(s, t, d, sm) {
  const room = Math.min(2, LB_ACT_CAP[coTier(t, 'label')] - lbActs(t).length), vals = {};
  let L = (d.acts || []).slice(), mo = coM(t, 'label');
  //   v359: 성향 무게 (세계 회사가 업계 인물을 데려가는 무게 — company.js ceoHiW · 인기 눈금은 내 기록 coTdAdd 'hiS'와 같게). 대충 고를 때도 성향은 걸린다
  const C = coCeo(t, 'label'), hw = a => typeof ceoHiW === 'function' && C ? ceoHiW(s, C, U.clamp(((a.pop != null ? a.pop : 30 + 20 * U.clamp((Math.log10(Math.max(1, a.fans || 0)) - 4) / 1.5, 0, 1)) - 30) / 20, 0, 1)) : 1;
  L = sm ? L.sort((a, b) => lbSignP(s, t, b, d.cut) * Math.log10(b.fans) * hw(b) - lbSignP(s, t, a, d.cut) * Math.log10(a.fans) * hw(a)) : C && typeof ceoWShuffle === 'function' ? ceoWShuffle(L, hw) : U.shuffle(L);
  for (const a of L.slice(0, Math.max(0, room))) { if (lbBonus(a.fans) > mo * 0.3) continue; mo -= lbBonus(a.fans); vals[a.id] = true; }
  return vals;
}
// CEO가 매달 하는 일 (company.js ceoManage): 영입 후보 → 음악가 단독 공연 → 합동 공연. 한 달에 하나 (했으면 true)
function lbCeoManage(s, t, C, can) {
  if ((C.lx || 0) <= s.t && !lbScoutWhy(s, t) && can(0)) { C.lx = s.t + LB_SCOUT_CD; ceoOpen(s, 'co_lscout', { cut: C.dir === 'profit' ? LB_CUTS[1] : LB_CUTS[0] }); return true; }
  for (const g of lbActs(t)) if (!lbActLiveWhy(s, t, g) && can(lbActLiveCost(g))) { addRes(s, lbActLive(s, t, g, true)); return true; }
  if (!lbNightWhy(s, t) && can(LB_NIGHT.cost[coTier(t, 'label')]) && C.dir !== 'profit') { addRes(s, lbNight(s, t, true)); return true; }
  return false;
}

// ───── 음악가 단독 공연 ─────
// 기획사 단독 콘서트(coGLive — 제작비 2억 · 팬 20만 명부터)는 인디 음악가에게 너무 크다. 레이블은 팬 수에 맞는 공연장을 잡는다
//   올 사람: 팬 × 4~7% × 실력(0.6 + 점수/100) × 공연 기획자(+40% × 곡선) · 표값 4만 4천 원. 비용 = 팬 × 250원 (300만~2억 원)
function lbActLiveCost(g) { return Math.round(U.clamp(coGFans(g) * LB_LIVE.per, LB_LIVE.lo, LB_LIVE.hi) / 1e5) * 1e5; }
function lbActLiveWhy(s, t, g) { return g.mz != null ? milRestW(s, g) : (g.liveT || 0) > s.t ? `${g.liveT - s.t}개월 뒤에 다시 열 수 있다` : coGFans(g) < LB_LIVE.min ? `팬이 ${fmtFans(LB_LIVE.min)}을 넘어야 한다` : coCbBusy(s, g) && g.rel > s.t ? '앨범 녹음 중이다' : coM(t, 'label') < lbActLiveCost(g) ? '자본금이 모자라다' : ''; }
function lbActLive(s, t, g, quiet) { return ledWrap(s, ledGT(g), '단독 공연', () => lbActLive0(s, t, g, quiet)); }
function lbActLive0(s, t, g, quiet) {
  const P = coP(s, g.members), fans = coGFans(g), cost = lbActLiveCost(g);
  g.liveT = s.t + LB_LIVE.cd; coOut(t, cost, '공연 제작비', 'label');
  const avg = P.reduce((a, x) => a + lv(x, x.co.part || 'vocal') * 0.7 + lv(x, 'vocal') * 0.3, 0) / Math.max(1, P.length);
  const sc = U.clamp(avg + Math.log10(1 + fans) * 4 + U.normal(0, 7) - 5, 0, 100);
  const n = Math.round(fans * U.fl(0.04, 0.07) * (0.6 + sc / 100) * lbLiveM(s, g.id) * coRsM(s, 'label', 'ps') /* v480: 공연 음향 */), inc = Math.round(n * 44000 * 0.9), hid = vnFor(s, n), at = hid ? `${vnN(hid)}에서 ` : ''; // v424: 온 사람이 들어가는 공연장 (돈은 그대로)
  vnShow(s, hid, g.name, n, null);
  coIn(t, inc, '공연', 'label'); coSettle(s, t, g, inc);
  const up = sc >= 60 ? U.fl(1.04, 1.1) : U.fl(1, 1.03); for (const m in g.f) g.f[m] = Math.round(g.f[m] * up);
  coVRepF(t, 'label', sc >= 70 ? 1 : 0.3);
  g.cons = (g.cons || 0) + 1;
  const how = sc >= 70 ? '앙코르 요청이 끝없이 이어졌다.' : sc >= 50 ? '무난하게 공연을 마쳤다.' : '긴장해서 실수가 잦았다.';
  const tx = `${at}${n.toLocaleString()}명이 봤다. ${how}`, mn = `표 매출 ${fmtWon(inc)} (공연 제작비 ${fmtWon(cost)})`;
  if (quiet) return `「${g.name}」 단독 공연을 열었다. ${tx} ${mn}.`;
  return showResult(s, `「${g.name}」 단독 공연`, `${tx}\n\n${mn}`, `「${g.name}」 단독 공연. ${mn}.`);
}
// 음악가 탭의 줄 (company.js coGActs가 레이블 음악가면 여기로)
function lbGActs(s, t, g) {
  const w = lbActLiveWhy(s, t, g);
  return [{ t: '단독 공연 열기', h: `${fmtWon(lbActLiveCost(g))} · 팬 ${fmtFans(LB_LIVE.min)}부터 · 연주와 노래 실력이 좋을수록 잘된다 · 1년에 한 번`, ok: !w, why: w, btn: '열기', run: s => lbActLive(s, t, g) }];
}

// ───── 레이블 합동 공연 (마케터가 있어야 연다) ─────
// 소속 음악가와 내 밴드가 한 무대에 선다 (둘 이상 있어야 한다). 올 사람: 저마다 팬의 3~6% 합 × 마케터(+30% × 곡선) × 공연 기획자(+40% × 곡선), 레이블 크기로 잡을 수 있는 공연장 객석까지 (소형 2,500석 · 중형 8,000석 · 대형 3만 석)
//   비용 = 크기별 기본 비용 + 표 매출의 30%. 남은 돈은 무대에 선 음악가들이 데려온 관객만큼 나눠 저마다 정산한다 (소속 음악가는 coSettle — 레이블 몫을 떼고 멤버 몫, 내 밴드는 billPay — 레이블 몫 20%를 떼고 멤버끼리). 적자는 레이블이 진다
//   돈을 벌려는 공연이 아니다: 팬이 적은 음악가가 큰 음악가의 관객 앞에 서는 자리 — 무대에 선 음악가마다 온 사람의 8~20%쯤 팬이 늘고, 레이블 평판이 오른다
//   (처음에는 남은 돈을 모두 레이블이 가졌다 — 팬 80만 명 밴드로 재 보니 해마다 3만 명 · 13억 원이 그냥 들어와서 고쳤다)
function lbNightActs(s, t) { const L = lbActs(t).map(g => ({ g, n: g.name, f: coGFans(g) })); if (typeof bandLb === 'function' && bandLb(s)) { const b = s.tracks.band; L.unshift({ me: 1, n: b.b.name, f: b.b.f }); } return L; }
function lbNightWhy(s, t) {
  if ((t.lnightT || 0) > s.t) return `${t.lnightT - s.t}개월 뒤에 다시 열 수 있다`;
  if (!coMk(s, 'label')) return CO_MK_NO;
  if (lbNightActs(s, t).length < 2) return '무대에 설 아티스트가 둘 이상 있어야 한다 (내 밴드 포함)';
  if (coM(t, 'label') < LB_NIGHT.cost[coTier(t, 'label')]) return '자본금이 모자라다';
  return '';
}
function lbNight(s, t, quiet) { return ledWrap(s, ledCT(t, 'label'), '레이블 합동 공연', () => lbNight0(s, t, quiet)); }
function lbNight0(s, t, quiet) {
  const A = lbNightActs(s, t), k = coTier(t, 'label'), nm = coFName(t, 'label');
  t.lnightT = s.t + LB_NIGHT.cd;
  for (const x of A) x.w = x.f * U.fl(0.03, 0.06);
  const W = Math.max(1, A.reduce((a, x) => a + x.w, 0)), n = Math.min(LB_NIGHT.max[k], Math.round(W * (1 + 0.3 * coMkc(s, 'label')) * lbLiveM(s) * coRsM(s, 'label', 'ps')));
  const gross = Math.round(n * LB_NIGHT.tk * 0.9), cost = Math.round((LB_NIGHT.cost[k] + gross * 0.3) / 1e5) * 1e5, net = Math.max(0, gross - cost);
  coOut(t, cost, '합동 공연 제작비', 'label'); coIn(t, gross - net, '합동 공연', 'label');
  for (const x of A) {
    const rev = Math.round(net * x.w / W); if (!(rev > 0)) continue;
    if (x.me) { const b = s.tracks.band; billPay(s, { rev, cut: LB_CUT_MY, lb: 1, n: bandMembers(s, b).length + 1, team: '밴드', what: '레이블 합동 공연', job: 'band' }); }
    else { coIn(t, rev, '합동 공연', 'label'); coSettle(s, t, x.g, rev); }
  }
  for (const x of A) { const g = Math.round(n * U.fl(0.08, 0.2) / A.length); if (x.me) { const b = s.tracks.band; b.b.f += g; } else x.g.f.kr = Math.min(FANCAP.kr, x.g.f.kr + g); }
  coVRepF(t, 'label', n >= 5000 ? 2 : 1);
  const hid = vnFor(s, n); vnShow(s, hid, `「${nm}」 합동 공연`, n, null); // v424
  const tx = `${A.map(x => `「${x.n}」`).join(' · ')} — ${hid ? `${vnN(hid)}에서 ` : ''}${n.toLocaleString()}명이 봤다.`, mn = `표 매출 ${fmtWon(gross)} · 제작비 ${fmtWon(cost)}`;
  if (quiet) return `레이블 「${nm}」 합동 공연을 열었다. ${tx} ${mn}.`;
  return showResult(s, `레이블 「${nm}」 합동 공연`, `${tx}\n\n${mn}\n${net > 0 ? '남은 돈은 무대에 선 아티스트들과 나눴다. ' : ''}무대에 선 아티스트들의 팬이 늘었고, 레이블 이름도 조금 더 알려졌다.`, `레이블 「${nm}」 합동 공연. ${mn}.`);
}
// 음악가 탭 맨 위의 줄 (company.js coTabGrp)
function lbTabActs(s, t) {
  const sw = lbScoutWhy(s, t), nw = lbNightWhy(s, t), hh = coHH(s, 'label'), k = coTier(t, 'label');
  return [
    { t: '영입 후보 보기', h: `${hh ? `${CO_JOBS.cast} ${josa(hh.name, '이가')} 찾아온다` : '내가 찾아본다'} · 레이블 몫을 고른다 (몫이 클수록 덜 받아들인다) · 아티스트 ${coCapN(lbActs(t).length, LB_ACT_CAP[k], '팀')} · 3개월에 한 번`, why: sw, cls: 'act-wrap',
      opts: LB_CUTS.map(c => ({ btn: `몫 ${pctN(c)}`, on: true, ok: !sw, run: s => { fireEvent(s, 'co_lscout', { cut: c }); return ''; } })) },
    { t: '레이블 합동 공연', h: `소속 아티스트와 내 밴드가 한 무대에 선다 · ${LB_NIGHT.max[k].toLocaleString()}석 공연장 · 기본 비용 ${fmtWon(LB_NIGHT.cost[k])} · 남은 돈은 아티스트들과 나눈다 · 무대에 선 아티스트들의 팬 ↑ · 레이블 평판 ↑ · 1년에 한 번`, ok: !nw, why: nw, btn: '열기', run: s => lbNight(s, t) },
  ];
}
// 레이블을 차렸다 (company.js co_found): 내 밴드가 레이블 소속이 되면 멤버들의 마음을 '레이블에 남기'에서 다시 시작한다 (회사에 가자던 멤버는 그 마음 그대로)
function lbFounded(s, t) {
  if (typeof bandLb !== 'function' || !bandLb(s)) return;
  const b = s.tracks.band;
  for (const m of bandMembers(s, b)) { const big = m.rnLast && m.rnLast.k === 'big'; if (!big) bond(s, m, 2); m.rnLast = { k: big ? 'big' : 'stay', ag: '#label', t: s.t, sit: (m.rnLast && m.rnLast.sit) || null }; }
  b.moodY = calY(s); b.moodT = s.t; b.clW = null; b.seekT = null; b.lbTry = null;
  addLog(s, `밴드 ${josa(`「${b.b.name}」`, '이가')} 우리 레이블 「${coFName(t, 'label')}」 소속이 됐다. 밴드가 번 돈에서 레이블 몫 ${pctN(LB_CUT_MY)}를 떼고, 공연과 투어 비용은 레이블이 낸다.`, 'career');
}
