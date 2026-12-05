'use strict';
// 음악 쪽 아티스트: 아이돌, 밴드 멤버, 솔로 가수(보컬형·래퍼형·퍼포먼스형), 솔로 뮤지션(연주가)
// 공통 부품: 오디션 확률, 차트·저작권료, 팬 반응 댓글, 활동명, 영입 제안(메시지함)
// 직업 활동을 하면 관련 특기가 혼자 연습할 때보다 빨리 는다 (직업 경험)

// ───── 공통 ─────
function audP(score, thr) { return U.clamp(U.sig((score - COLD_AUD - thr) / 5), 0.01, 0.97); } // v237: COLD_AUD — 업계 냉대가 걸린 직업의 구직활동 지원을 보는 동안만 0이 아니다 (game.js gateApplies)
function musicAgencies() { return AGENCIES.filter(a => a.kind === 'music'); }
function langOK(s, ag) { const p = me(s); return (!ag.needJp || lv(p, 'jp') >= ag.needJp) && (!ag.needEn || lv(p, 'en') >= ag.needEn); }
function langMult(p, k) { return 0.3 + lv(p, k) / 60; }
function langWhy(ag) { return ag.needJp ? `일본어 ${ag.needJp}레벨 이상 필요` : ag.needEn ? `영어 ${ag.needEn}레벨 이상 필요` : ''; }
function sgnFans(n) { return (n >= 0 ? '+' : '-') + fmtFans(Math.abs(n)); }
// 직업 활동 칸(c_직업)은 할 일을 골랐을 때만 일한다 (game.js jobN)
function slotsOn(s, act) { return act.startsWith('c_') ? jobN(s, act.slice(2)) : s.slots.filter(sl => sl.act === act).length; }
// 얼굴이 보이는 일(아이돌·가수·배우·모델 등)에서 외모가 바로 보태는 점수. -10 ~ +10쯤
// 스타성은 여기 들어가지 않고, 아티스트로 활동할 때 팬이 느는 속도(popSpeed)에 들어간다
function visB(p) { return (p.tal.looks - 50) * 0.2; }
function myRoom(s, mk) { return Math.max(0, 1 - s.fans[mk] / FANCAP[mk]); }
// 그룹·밴드처럼 나 말고 '팀'의 팬을 늘릴 때 (스타성 한계 cap 안에서)
function fanGainRaw(sc, cur, mult = 1, cap = 2.5e7) {
  sc = U.clamp(sc, 0, 100);
  const raw = Math.pow(10, sc / 18) * mult + cur * ((sc - (45 + Math.log10(1 + cur) * 4)) / 300);
  return Math.round(raw > 0 ? raw * Math.max(0, 1 - cur / cap) : raw);
}
function starCap(star, mk) { return FANCAP[mk] * (0.01 + 0.99 * Math.pow(U.clamp(star, 1, 100) / 100, 2.5)); }

// 차트와 저작권료
function chartFromScore(sc) {
  if (sc >= 90) return 1;
  if (sc >= 82) return U.int(1, 5);
  if (sc >= 74) return U.int(4, 15);
  if (sc >= 66) return U.int(12, 40);
  if (sc >= 58) return U.int(35, 100);
  return null;
}
function chartText(peak) { return peak ? `음원 차트 최고 ${peak}위` : '음원 차트 100위 밖'; }
// ───── v251: 차트 성적은 회사 규모에 맞춰 본다 ─────
// 같은 60위라도 소형 기획사 · 인디에게는 잘한 것이고 대형 기획사에게는 아쉬운 것이다.
// 기사 제목('순항' · '무난한 성적' · '아쉬운 성적') · 소속사 관계자의 말 · 순위 토스트 색이 모두 이 표 하나를 본다 (ui.js newsHead · newsAgQ · newsToasts)
// v272: 이 표(CHART_CUT)는 이제 예전 식 순위(chartRank · chartFromScore — 발매 때 한 번 정하는 최고 순위)를 쓰는 곡만 본다: 내 회사 그룹 · 레이블 음악가(co_res) · 프로젝트 앨범(proj_res) · 내가 써 준 곡(w_res) · 연주 앨범(player_relres)
//   주 단위 차트를 쓰는 내 아이돌 그룹 · 솔로 · 밴드 곡(v271)은 첫 주 순위가 예전 순위보다 낮게 나와서 따로 맞춘 표(CHART_CUT_WK)와 속 순위로 본다 — 아래 'v272' 블록. 아래 숫자(가운데 순위 · 등급 비율)는 v251 때 예전 식 순위로 잰 것이다
// CHART_CUT[회사 규모] = [대성공 · 성공 · 무난]까지의 순위. 그 아래(와 차트 밖)는 아쉬움. 회사 규모는 TIER_N 번호(1 소형 · 2 중형 · 3 대형), 회사가 없으면(인디) 0 = 소형과 같다
//   소형 · 인디: 20 · 60 · 100 — 차트에 오르기만 해도 무난하고, 60위 안이면 잘한 것이다
//   중형: 10 · 30 · 60 — 중위권(60위 안)이면 무난하고, 30위 안이어야 잘한 것이다
//   대형: 3 · 10 · 30 — 10위 안이어야 잘한 것이다
//   규모가 한 단계 오를 때마다 컷이 절반쯤으로 좁아진다. 자동 플레이(곡 6,900개)에서 소형 소속 아이돌 · 솔로의 가운데 순위가 60위쯤, 중형이 13~15위, 대형이 1위였다
//   그 자동 플레이의 등급 비율(대성공 · 성공 · 무난 · 아쉬움, 데뷔곡 빼고) — 데뷔 뒤 여섯 곡까지: 소형 아이돌 4 · 22 · 30 · 44%, 중형 아이돌 8 · 40 · 27 · 25%, 소형 솔로 2 · 15 · 30 · 53%
//     40세까지 모두: 소형 아이돌 24 · 31 · 24 · 21%, 중형 아이돌 42 · 35 · 15 · 8%, 대형 아이돌 67 · 21 · 8 · 4% (오래 버틴 팀은 팬이 받쳐 줘서 위쪽이 두껍다)
// 데뷔곡은 한 단계 작은 회사의 컷으로 본다 (아직 팬이 없어서 — 소형 · 인디는 그대로)
// 음악방송 1위는 순위와 따로 쳐 준다: 한 번이라도 하면 성공, 세 번 넘으면 대성공 (예전 기사 제목의 기준 그대로)
const CHART_CUT = [[20, 60, 100], [20, 60, 100], [10, 30, 60], [3, 10, 30]];
// 3 대성공 · 2 성공 · 1 무난 · 0 아쉬움
function chartGrade(peak, tier, debut, wins) {
  const C = CHART_CUT[U.clamp(Math.round(tier || 0) - (debut ? 1 : 0), 0, 3)];
  const g = !peak ? 0 : peak <= C[0] ? 3 : peak <= C[1] ? 2 : peak <= C[2] ? 1 : 0;
  return Math.max(g, wins >= 3 ? 3 : wins > 0 ? 2 : 0);
}
// ───── v223: 내 곡(아이돌 · 솔로 · 밴드)의 차트 순위는 '화력'으로 정한다 ─────
// 화력 = 대중 청취(곡의 힘만 본다) + 팬덤 스트리밍(팬 수가 받친다). 그달 차트의 다른 곡(CHART_LAD)과, 같은 때 곡을 낸 업계 인물(npc.js)과 견줘 순위를 매긴다
// 곡이 약해도 팬덤이 크면 상위권에 든다 (일부러 그렇게 둔다). 팬 증가 · 음악방송 1위 · 저작권료는 예전처럼 곡 점수(sc)로 정한다
const CHART_LAD = [[1, 100e4], [10, 30e4], [50, 7e4], [100, 2.5e4]]; // [순위, 그 순위에 필요한 화력]
const CHART_K = 13; // 곡 점수에서 팬 몫을 뺀 뒤 더하는 값: 팬 400명쯤인 가수의 순위가 예전과 같게 나오도록 맞춘 숫자
// 팬이 400명도 안 되는 무명 · 데뷔곡은 곡이 좋아도 들어 볼 사람이 적다: 팬 몫을 400명까지만 빼서, 그 아래는 예전 순위 그대로 나온다
function songPure(sc, fans) { return sc - Math.log10(1 + Math.max(400, fans)) * 3.2 + CHART_K; }
function chartPub(pure) { return 1e4 * Math.pow(2, (pure - 50) / 6); } // 대중 청취: 50점 1만, 12점마다 4배
function chartFandom(fans, pure) { return 1.6 * Math.pow(Math.max(0, fans), 0.9) * U.clamp(1 + (pure - 60) / 160, 0.85, 1.2); } // 팬덤 스트리밍: 팬 1만 6천 · 10만 5만 · 100만 40만쯤, 곡이 좋으면 조금 더
function chartRankOf(pw) {
  const L = CHART_LAD; if (pw >= L[0][1]) return 1;
  for (let i = 1; i < L.length; i++) if (pw >= L[i][1]) { const f = Math.log(L[i - 1][1] / pw) / Math.log(L[i - 1][1] / L[i][1]); return Math.max(1, Math.round(L[i - 1][0] * Math.pow(L[i][0] / L[i - 1][0], f))); }
  return null;
}
// 음반은 팬 수 × 구매율에 곡의 힘을 곱한다 (0.7~1.3배)
function albBuyMul(pure) { return U.clamp(1 + (pure - CHART_MID) / 50, 0.7, 1.3); }
const CHART_MID = 70;
// v253: 순위에 따른 음원 매출 (한 곡, 회사 몫을 떼기 전) — 실제 음원 수익 추정치에 맞췄다. k / (순위 + d) - m: 순위가 높을수록 기울기가 커지는 곡선
//   1위 약 12억 · 3위 약 8억 · 6위 약 5.6억 · 10위 약 3.8억 · 20위 약 2억 · 50위 약 0.6억 · 100위 약 0.1억. 순위 밖은 0
//   밴드(v253) · 아이돌 컴백 · 역주행 · 프로젝트 앨범(v254) · 솔로 · 내 회사 소속 팀(v255, company.js coAlbum)이 같이 쓴다. 예전에는 일직선 (101 - 순위) × 250만 · 400만 · 600만
const CHART_REV = { k: 58.3e8, d: 3.68, m: 0.46e8 };
function chartRev(peak) { return peak ? Math.max(0, Math.round(CHART_REV.k / (peak + CHART_REV.d) - CHART_REV.m)) : 0; }
// quiet: 까닭 글(cn)을 보여 주지 않는 곳(내 회사 그룹 — company.js coAlbum)에서는 밀어낸 업계 인물을 '아는 사람'에 넣지 않는다 (v270)
function chartRank(s, sc, fans, quiet) {
  const pure = songPure(sc, fans), pub = chartPub(pure), fd = chartFandom(fans, pure), pw = pub + fd;
  let peak = chartRankOf(pw), by = null;
  // 같은 때 곡을 낸 업계 인물 가운데 나보다 화력이 센 곡 하나마다 한 계단 밀린다
  if (peak && typeof npcChartAbove === 'function') { const A = npcChartAbove(s, pw); if (A.length) { peak += A.length; by = A[0]; if (peak > 100) peak = null; } }
  let cn = '';
  if (by && peak && chartRankOf(pw) <= 10 && U.chance(0.6)) { cn = `같은 때 나온 ${NPC_F[by.f].n} ${by.n}의 신곡에 밀려 순위가 조금 내려갔다.`; if (!quiet && typeof npcKnow === 'function') npcKnow(by); }
  else if (peak && peak <= 50 && fd >= pub * 1.5 && U.chance(0.6)) cn = '팬들이 밤낮으로 스트리밍을 돌려 순위를 끌어올렸다.';
  else if (peak && peak <= 30 && pub >= fd * 4) cn = '팬이 아닌 사람들 사이에서도 입소문을 탔다.';
  else if (!peak && fans >= 3e4) cn = '팬들은 열심히 들었지만 대중의 귀에는 닿지 못했다.';
  return { peak, pw, pub, fd, pure, cn };
}
// ───── v271: 음원 차트를 주 단위로 (1단계 — 내 아이돌 그룹 · 솔로 · 밴드 곡만. 내 회사 그룹 · 레이블 · 프로젝트 · 직원 직업의 곡은 아직 chartRank 그대로. 역주행은 v274부터 주 단위) ─────
// 사용자: "곡을 발매함 → 발매한 곡의 첫 성적이 나옴 → 입소문을 타거나 곡을 낸 사람이 급격하게 유명해지면 크게 변동, 그렇지 않으면 작은 폭으로 왔다갔다 → 2달쯤 후 최종 성적"
// 게임 한 턴은 그대로 한 달이고, 곡마다 주 단위 순위를 한 달에 4주씩 셈한다. 발매한 달의 1주 = 발매 결과 창(첫 주 성적). 그달 2~4주는 다음 달로 넘어갈 때, 다음 달 1~4주는 그다음 달로 넘어갈 때 셈한다
// 8주가 차면 '최종 성적' 창(chart_fin)이 뜨고 진행 목록(s.chart)에서 빠진다. 진행 중인 곡은 달을 넘기는 화면에 그래프로 보인다 (ui.js chartBoxHTML)
// 화력은 chartRank와 같은 조각(대중 청취 + 팬덤 스트리밍)으로 셈한다. 달라진 것:
//   (v277: 아래 두 줄의 주별 모양 — 주마다 쌓이는 입소문 · 5주째부터 식기 · 첫 주가 가장 센 팬 화력 — 은 예전 모양이다 (CHART_WK0). 지금 새 곡의 모양은 아래 'v277' 블록)
//   대중 청취 — 곡의 힘(chartPub)이 처음부터 다 닿지 않는다. 팬이 많을수록 처음부터 널리 닿고(chartReach), 좋은 곡은 주마다 조금씩 입소문(wom)이 쌓인다. 5주째부터는 주마다 관심이 식는다(late)
//   팬덤 스트리밍 — 그 주의 팬 수로 셈한다 (그 사이 유명해지면 순위도 오른다). 팬 화력(fan)은 전반 4주는 조금씩, 후반 4주는 빠르게 줄어든다 — 사용자: "전반에도 일단 하락세긴 한데 크진 않은 정도로"
//   그래서 팬이 적으면 곡이 좋아도 10위 안에 들기 힘들다 (입소문으로 크게 뛰는 일은 v274 — 아래 CHART_VZ)
// 닿는 정도(chartReach): 팬 1천 0.04 · 1만 0.13 · 10만 0.35 · 100만 1 (팬이 많을수록 기울기가 커지는 곡선), 소속 회사 등급 하나마다 0.04 더
// 음원 매출은 주마다 그 주 순위로: chartRev(순위) ÷ K. K는 팬 30만 넘는 곡의 8주 합계가 예전에 한 번에 주던 chartRev(순위)와 비슷하도록 맞춘 숫자다 (팬이 적은 곡은 순위가 낮아진 만큼 줄어든다)
//   v271 때 재 본 것(K 5.6 — 지금은 5.2: 아래 'v277' 블록): 팬 30만 · 100만 · 200만 × 곡 점수 65 · 75 · 85 아홉 칸의 평균이 예전의 0.94배(칸마다 0.75 ~ 1.14배), 자동 플레이(아이돌 · 솔로 · 밴드 봇 42명)에서 팬 30만 넘는 곡 394개의 평균이 1.03배
// s.chart 한 줄: { id 곡 열쇠(결과 카드 card.cid와 같다), job, title, who 가수 · 팀 이름, gn 팀 이름 · ag 소속사 · st 소속 상태(그 팀 · 그 소속 그대로인지 볼 때), t0 발매한 달, wk 주별 순위(100위 밖은 null),
//   sc · pure · pot · q · wom 모형 값, f 마지막으로 본 팬 수, tier 회사 등급, best 최고 순위, pay 음원 몫을 정산받는 곡인가, rev 음원 매출 합계(나누기 전) · mine 내 몫 합계 · my 비용을 갚고 실제로 받은 돈, ci 그래프 줄 색 번호, nw · nt 이번 달에 새로 생긴 주 수 · 그달, fin 8주가 찬 달 }
//   v272 · v273: x1 첫 주 속 순위, gt · db · wn 평가 기준(회사 규모 · 데뷔곡인가 · 음악방송 1위 횟수), hj 8주 뒤에 흥행을 정하는 곡인가(v273부터 낸 곡), ps 주마다 더한 화력, fc '아쉬움'이면 흥행 실패로 세는 곡인가, hit 8주 뒤 흥행 등급
//   v274: mk 큰 변동이 난 주 [{ i 몇째 주(0부터), k 'w' 입소문 · 's' 화제 · 'b' 역주행, y 까닭, nm 추천한 사람 }], vz 입소문이 난 주(+1) · sz 화제 표시를 했나, lx 지난주 속 순위, bk 역주행으로 다시 오른 옛 곡인가, pn 업계 인물에게 밀린 것을 기록에 남겼나
//   v275: n 이 곡이 차트를 도는 주 수(역주행 곡만 4 — 없으면 8 · chartN), bm 활동 중에 화제 사건이 난 곡인가(다음 달 첫 주에 순위가 오르면 '⭐ 화제' — 그달에 지운다)
//   v276: ws 주마다 음악방송 1위를 한 횟수(첫 네 주 — 이 줄이 없으면 v275까지 낸 곡이다: 발매 때 정한 횟수 wn 그대로 둔다), cp 컨셉(음악방송 활동이 끝날 때 유행을 바꾸는지 볼 때), sn 음악방송 1위를 내준 업계 인물을 기록에 남겼나, r1 이미 알린 '차트 N주 연속 1위'의 N
//   v277: w2 둘째 주가 고점인 모양으로 도는 곡인가 (v277부터 낸 새 곡. 이 줄이 없으면 예전 모양으로 끝까지 돈다 — 역주행 곡 · v276까지 낸 곡)
// ───── v277: 새 곡은 둘째 주가 고점, 그 뒤로 하락세 ─────
// 사용자: "1주차보다 2주차가 고점/그 후로 하락세로 해줘. 전후반 경향성은 그대로 가고" (전후반 경향성 — v271 때: "팬 화력은 첫 주 말고 전반(첫 4주)에 센 걸로 하고 후반에 빠르게 줄도록 하자. 전반에도 일단 하락세긴 한데 크진 않은 정도로")
// 첫 주는 발매한 주라 덜 찬 주로 본다: 팬덤은 발매 날부터 몰려 듣지만 한 주를 다 채우지 못하고(fan 0.85), 대중은 한 주 늦게 따라온다(pub 0.75). 둘째 주가 가장 세고(1.00), 전반(2~4주)은 조금씩 내려가고(0.94 · 0.88), 후반(5~8주)은 빠르게 줄어든다 (팬 화력은 예전 숫자 그대로 0.60 → 0.20, 대중 청취는 주마다 0.85배)
//   fan · pub: 그 주의 팬덤 스트리밍 · 대중 청취에 곱하는 주별 크기 (chartFanT · chartPubT). 예전에는 팬 화력이 첫 주에 가장 셌고(1.00 · 0.94 · 0.88 · 0.82), 대중 청취는 첫 다섯 주 동안 그대로였다 (6주째부터 0.85배씩)
// 좋은 곡의 입소문(wom)은 이제 주마다 쌓이지 않는다. 예전(v271~v276)에는 주마다 0.03 × 곡의 질(q)씩 쌓여서, 팬이 적고 곡이 좋으면 다섯째 주까지 계속 올랐다 (그대로 두면 그런 곡은 둘째 주가 고점이 될 수 없다)
//   이제 곡이 좋은 만큼의 입소문(wq × q)이 발매 때부터 들어 있고, 주별 모양은 위의 표 두 줄만 정한다. 크게 뛰는 것은 입소문 사건(CHART_VZ) · 화제뿐이다 — 사용자: "그렇지 않으면 작은 폭으로 왔다갔다 하는 정도로만 묘사"
//   wq 0.15: 예전에 5~8주째에 닿던 높이(쌓인 입소문 × 식는 정도가 0.15 × q쯤)와 같다. 그래서 최고 순위는 예전과 같고, 첫 주 순위는 곡이 좋고 팬이 적으면 예전보다 좋다 (팬 1천 · 85점: 첫 주 36위 → 24위, 최고 18위 그대로)
// 이 모양으로 도는 곡은 곡 기록에 w2를 적는다 (chartStart). 역주행 곡(이미 퍼지고 있는 옛 곡 — 4주)과 v276까지 낸 곡(w2 없음)은 예전 모양 · 예전 숫자(CHART_WK0 · CHART_HIT_WK0 · MSHOW0) 그대로 끝까지 돈다
// 큰 변동(입소문 · 화제) 판정: 둘째 주에는 별일 없어도 순위가 오른다. 그래서 첫 주의 '지난주 속 순위'(e.lx)에는 '별일 없으면 둘째 주에 나올 속 순위'를 적어 둔다 (chartStart) — 그보다 크게 올라야 알린다
// 재 본 것 (모형 — 소형 기획사, 팬 수가 8주 동안 그대로일 때의 가운데 속 순위 1~8주, v276 → v277):
//   팬 1천 · 75점: 96 89 84 79 75 80 85 90 → 90 75 78 81 91 101 114 127, 팬 1만 · 75점: 74 74 73 72 72 80 88 98 → 83 69 72 75 86 97 110 124, 팬 10만 · 75점: 32 33 34 35 41 52 60 70 → 40 32 34 37 49 58 69 81
//   팬 100만 · 65점: 5 6 6 7 11 16 24 35 → 7 5 6 7 12 17 25 37, 팬 100만 · 85점: 2 2 2 2 3 5 8 12 → 3 2 2 2 4 7 11 14
// 재 본 것 (자동 플레이 — 아이돌 210명 · 솔로 120명 · 밴드 70명, 8주를 채운 곡 12,092개. 같은 곡 · 같은 팬 · 같은 운 · 같은 입소문 사건에 예전 모양을 따로 셈해 나란히 봤다. v276 → v277):
//   둘째 주 순위가 첫 주보다 좋은 곡(차트에 든 곡 가운데): 22% → 96% (같은 순위 26% → 4% — 두 주 다 1위인 곡이 대부분), 둘째 주가 8주 가운데 가장 높은 곡: 44% → 99%
//   최고 순위는 그대로다: 차트에 든 곡 73.7% → 73.7%, 10위 안 15.0% → 15.3%, 1위 4.0% → 4.1%. 8주 화력 합은 0.93배 (대중 청취가 후반에 더 빨리 식어서)
// K 5.2: 8주 화력 합이 줄어든 만큼 다시 맞췄다. 같은 곡의 8주 음원 매출이 예전(K 5.6)의 1.01배 (팬 1만~10만 0.95배 · 10만~30만 0.99배 · 30만~100만 1.01배 · 100만 넘음 1.04배). 첫 주 몫은 곡마다 평균 0.32억 → 0.28억으로 줄고 그만큼 2~4주 몫이 는다
// 입소문이 터질 확률(CHART_VZ)은 숫자를 그대로 뒀다. 다만 터질 수 있는 주가 조금 줄었다 — 후반에 대중 청취가 더 빨리 식어 '터져도 차트에 못 드는' 주가 늘고, 처음부터 든 입소문만큼 '아직 못 닿은 몫'이 줄어서: 곡마다 터질 확률의 합이 예전의 0.83배
const CHART_WK = { n: 8, fan: [0.85, 1.00, 0.94, 0.88, 0.60, 0.42, 0.29, 0.20], pub: [0.75, 1.00, 0.94, 0.88, 0.75, 0.64, 0.54, 0.46], wq: 0.15, rMin: 0.03, rPow: 0.45, rTier: 0.04, K: 5.2 };
// 예전 모양 (v271~v276): 첫 주가 가장 센 팬 화력, 주마다 wom × q씩 쌓이는 입소문, 6주째부터(역주행 곡은 4주째부터) 주마다 late배로 식는 대중 청취. 역주행 곡 · v276까지 낸 곡이 쓴다. K는 v276까지 낸 곡의 남은 주에만 (역주행 곡의 K는 CHART_BACK)
const CHART_WK0 = { fan: [1.00, 0.94, 0.88, 0.82, 0.60, 0.42, 0.29, 0.20], wom: 0.03, late: 0.85, K: 5.6 };
// 그 곡의 i번째 주(0부터) 팬 화력 · 대중 청취의 주별 크기 (w2 곡은 새 표, 아니면 예전 모양 — 역주행 곡은 관심이 더 일찍 식는다: CHART_BACK.late)
function chartFanT(e, i) { const F = e.w2 ? CHART_WK.fan : CHART_WK0.fan; return F[Math.min(i, F.length - 1)]; }
function chartPubT(e, i) {
  if (e.w2) return CHART_WK.pub[Math.min(i, CHART_WK.pub.length - 1)];
  const l0 = e.bk ? CHART_BACK.late : 4;
  return i >= l0 ? Math.pow(CHART_WK0.late, i - l0) : 1;
}
// ───── v272: 주 단위 차트를 쓰는 곡의 평가 · 흥행 실패는 회사 규모에 맞춰, 100위 아래까지 이어 센 '속 순위'로 본다 ─────
// 사용자: "흥행 실패/아쉬운 성적 저건 원래 기획사 규모마다 차등을 줬었지 않아? 그 기준조차 지금 너무 높아진 거면 줄여주고 그게 제대로 안 돼 있었으면 일단 그것부터 구현한 다음에 비율을 다시 맞춰줘"
// 속 순위(chartRankXOf): 차트 사다리(CHART_LAD)를 100위 아래로 같은 기울기로 이어 쓴 순위다 (순위가 두 배 내려갈 때마다 화력이 0.36배쯤). 100위 안에서는 보이는 순위와 같고, 차트 밖이면 101위부터다 (화력이 100위에 아슬아슬하게 못 미쳐도 100위로 반올림하지 않는다). 평가와 흥행 실패 판정에만 쓰고, 화면 글 · 그래프는 그대로 '100위 밖'이다
const CHART_LAD_X = CHART_LAD.concat([[200, 0.9e4], [400, 0.32e4], [800, 0.115e4]]);
function chartRankXOf(pw) {
  const L = CHART_LAD_X; if (pw >= L[0][1]) return 1;
  for (let i = 1; i < L.length; i++) if (pw >= L[i][1]) { const f = Math.log(L[i - 1][1] / pw) / Math.log(L[i - 1][1] / L[i][1]); return Math.max(L[i - 1][0] >= 100 ? 101 : 1, Math.round(L[i - 1][0] * Math.pow(L[i][0] / L[i - 1][0], f))); }
  return 999;
}
// CHART_CUT_WK[직업][회사 규모] = [대성공 · 성공 · 무난]까지의 첫 주 속 순위. 그 아래는 아쉬움 (v273: 이 표는 발매 기사의 첫 주 평가에만 쓴다 — 흥행 실패는 8주 뒤 CHART_HIT_WK로 정한다). 회사 규모는 CHART_CUT과 같다 (0 인디 · 1 소형 · 2 중형 · 3 대형, 데뷔곡은 한 단계 작은 회사의 줄)
//   규모가 클수록 컷이 좁아지고, 클수록 더 가파르게 좁아진다 (무난 컷: 아이돌 300 → 205 → 100 → 35 — 한 단계마다 0.68배 · 0.49배 · 0.35배)
//   직업마다 줄이 다른 까닭: 같은 소형 기획사라도 아이돌 그룹은 그룹 팬이 0에서 시작해 첫 주에 대중에게 닿는 폭이 가장 좁고(소형 아이돌의 가운데 팬 3만), 솔로는 다른 일로 모은 내 팬까지 받쳐 준다(소형 솔로의 가운데 팬 7만) — 한 표로는 두 쪽을 같이 못 맞췄다 (소형 아이돌 · 소형 솔로가 9~12%p씩 어긋났다)
//   v272 때 맞춘 방법 (그때 표: 아이돌 [35,150,260] [35,100,180] [13,50,90] · 솔로 [25,70,150] [25,70,115] [12,40,75] · 밴드 [25,85,200] [25,85,145] [15,45,85] · 대형은 모두 [3,10,30]): 자동 플레이(아이돌 · 솔로 · 밴드 봇 206명, 곡 6,833개)에서 같은 곡을 예전 식 순위 + CHART_CUT과 첫 주 속 순위 + 이 표로 나란히 평가해, 묶음마다 네 등급의 비율이 예전과 같아지는 컷을 골랐다
//   평범한 봇의 등급 비율(대성공 · 성공 · 무난 · 아쉬움 %, 예전 → 지금): 소형 아이돌 25·35·21·19 → 19·37·25·19, 중형 아이돌 54·31·11·4 → 54·30·11·4, 소형 솔로 10·37·30·23 → 11·37·29·23, 중형 솔로 35·38·14·13 → 38·35·14·13,
//     인디 솔로 5·21·22·51 → 7·17·23·52, 소형 밴드 43·34·14·9 → 42·37·13·9, 중형 밴드 57·27·9·7 → 59·24·9·8, 인디 밴드 6·3·10·81 → 6·3·10·81. 컷을 따로 두지 않았다면(CHART_CUT 그대로) 아쉬움이 소형 아이돌 19 → 44% · 소형 솔로 23 → 33% · 소형 밴드 9 → 17%였다
//   v272 때의 흥행 실패(첫 주 아쉬움과 같은 기준이었다 — v273부터는 8주 뒤에 정한다): 소형 아이돌 19%(예전 '60위 밖'으로는 40%) · 중형 아이돌 4%(4%) · 소형 밴드 9%(예전 '차트 밖' 9%) · 중형 밴드 8%(3%)
//   v277: 첫 주가 덜 찬 주가 되어 첫 주 순위가 예전보다 낮게 나온다 (가운데 속 순위: 소형 아이돌 83 → 95위 · 중형 아이돌 16 → 20위 · 소형 솔로 72 → 81위 · 소형 밴드 24 → 29위). 음악방송 1위도 첫 주에는 덜 나온다 (1위를 한 곡 가운데 첫 주에 이미 한 곡: 아이돌 90% → 63%)
//     그래서 컷을 다시 맞췄다: 같은 곡을 예전 모양 + 예전 표와 새 모양 + 이 표로 나란히 평가해, 묶음마다 네 등급의 비율이 같아지는 컷 (자동 플레이 — 아이돌 210명 · 솔로 120명 · 밴드 70명, 곡 12,077개)
//     성공 · 무난 컷은 1.1~1.2배, 대성공 컷은 1.3~1.5배 넓어졌다 — 첫 주 1위 두 번으로 대성공 기사가 나던 곡이 줄어든 몫을 순위로 채운다 ('첫 주 1위 두 번이면 대성공 기사' 규칙은 그대로 뒀다: ui.js newsGrade. 한 번으로 낮추면 기사와 8주 뒤 흥행 등급이 어긋나는 곡이 는다 — 중형 아이돌에서 두 번이면 10%, 한 번이면 18%)
//     대형 줄은 대형 소속 곡이 적어서 팬 30만 · 50만 넘는 곡을 대형 줄로 평가해 맞췄다. 아이돌은 음악방송 1위로 대성공이 되던 곡이 많아서 대성공 컷이 가장 넓다
//     재 본 것 (다른 씨앗으로 돌린 두 번째 자동 플레이 — 곡 12,092개. 대성공 · 성공 · 무난 · 아쉬움 %, v276 → 지금): 소형 아이돌 20·40·25·15 → 21·38·25·15, 중형 아이돌 55·25·13·6 → 56·25·13·6, 대형 아이돌 87·7·4·2 → 87·7·4·3,
//       소형 솔로 13·39·27·21 → 13·39·27·21, 중형 솔로 32·42·16·11 → 33·41·15·11, 대형 솔로 61·18·11·10 → 64·14·11·11, 인디 솔로 4·6·19·71 → 4·6·19·71, 소형 밴드 53·27·11·8 → 54·27·11·8, 중형 밴드 62·21·9·8 → 62·21·8·8, 인디 밴드 3·4·17·76 → 2·5·15·78
const CHART_CUT_WK = {
  idol: [[45, 175, 300], [45, 110, 205], [20, 60, 100], [8, 16, 35]],
  solo: [[32, 80, 170], [32, 80, 130], [16, 50, 86], [6, 14, 35]],
  band: [[31, 97, 225], [31, 97, 165], [19, 55, 95], [5, 13, 35]],
};
// 3 대성공 · 2 성공 · 1 무난 · 0 아쉬움 (chartGrade와 같은 뜻 — 데뷔곡은 한 단계 작은 회사의 컷, 음악방송 1위는 따로 쳐 준다). hx: 속 순위, job: 'idol' · 'solo' · 'band'
function chartGradeWk(hx, tier, debut, wins, job) {
  const C = (CHART_CUT_WK[job] || CHART_CUT_WK.solo)[U.clamp(Math.round(tier || 0) - (debut ? 1 : 0), 0, 3)];
  const g = !hx ? 0 : hx <= C[0] ? 3 : hx <= C[1] ? 2 : hx <= C[2] ? 1 : 0;
  return Math.max(g, wins >= 3 ? 3 : wins > 0 ? 2 : 0);
}
// 발매 때: 그 곡을 어느 기준으로 평가할지 곡 기록에 적어 둔다 (gt 회사 규모 — 기사의 N.tier와 같은 값 · db 데뷔곡인가 · wn 음악방송 1위 횟수 · fc 8주 뒤 '아쉬움'이면 흥행 실패로 세는 곡인가). 8주 뒤 흥행 판정(chartHit)이 이 기준을 본다
function chartJudge(e, tier, debut, wins, fc) { e.gt = tier || 0; e.db = debut ? 1 : 0; e.wn = wins || 0; e.fc = fc ? 1 : 0; }
// ───── v273: 흥행(대성공 · 성공 · 무난 · 아쉬움)은 8주가 끝난 뒤 '두 달 동안 얼마나 들었나'로 한 번만 정한다 ─────
// 사용자: "애초에 흥행 실패 판정 자체를 그냥 활동이 전부 끝난 후에 그 성적을 기준으로 하면 안 됨?" → "ㅇㅋ 최종 성적 기준으로 ㄱㄱ"
// 발매 때는 기사만 첫 주 성적으로 평가하고(CHART_CUT_WK), 흥행 실패 · 팀 분위기는 건드리지 않는다. 8주가 차서 최종 성적 창이 줄 설 때 흥행 등급을 정하고, '아쉬움'이면 그때 흥행 실패로 센다 (teamHit)
// 재는 것: 8주 동안의 화력을 모두 더한 값(e.ps — 음원 매출이 따라가는 값). 최고 순위로 재면 팬 많은 팀은 늘 첫 주가 최고라 첫 주 판정과 다를 것이 없다. 더한 값으로 재야 첫 주만 반짝한 곡과 오래 버틴 곡이 갈린다
//   더한 값을 주 수로 나눠(한 주 평균 화력) 속 순위로 바꿔서 본다 (chartHitX — '8주 내내 이 순위에 있었던 셈'). 그래야 기준 표를 순위로 읽을 수 있다. 화면에는 이 순위도 기준도 보이지 않는다
// CHART_HIT_WK[직업][회사 규모] = [대성공 · 성공 · 무난]까지의 8주 평균 속 순위. 그 아래는 아쉬움. 줄 고르는 법 · 음악방송 1위 규칙은 CHART_CUT_WK와 같다 (0 인디 · 1 소형 · 2 중형 · 3 대형, 데뷔곡은 한 단계 작은 회사의 줄, 음악방송 1위 3회면 대성공 · 1회면 성공)
//   v276까지는 첫 주 컷(CHART_CUT_WK)보다 숫자가 1.1~1.3배쯤 컸다: 팬 화력이 8주 동안 줄어서 8주 평균 순위가 첫 주 순위보다 낮게 나왔기 때문이다. v277부터는 첫 주가 덜 찬 주라 두 표의 숫자가 비슷하다 (소형 아이돌의 가운데 값: 첫 주 95위 · 8주 평균 98위)
//   규모가 클수록 컷이 좁아지고, 클수록 더 가파르게 좁아진다 (무난 컷: 아이돌 325 → 228 → 105 → 38 — 한 단계마다 0.70배 · 0.46배 · 0.36배)
//   v273 때 맞춘 방법 (그때 표는 아래 CHART_HIT_WK0): 자동 플레이(아이돌 244명 · 솔로 140명 · 밴드 194명, 8주를 채운 곡 17,573개)에서 줄마다 8주 뒤 등급의 비율이 v272의 첫 주 등급 비율과 같아지는 컷을 골랐다
//   평범한 봇의 등급 비율(대성공 · 성공 · 무난 · 아쉬움 %, 첫 주 → 8주 뒤): 소형 아이돌 19·40·23·18 → 19·41·23·18, 중형 아이돌 46·30·15·9 → 47·30·15·9, 소형 솔로 12·38·30·20 → 12·38·29·21, 중형 솔로 31·44·18·8 → 31·43·18·8,
//     인디 솔로 6·16·23·56 → 6·16·22·57, 소형 밴드 46·33·12·9 → 46·32·13·9, 중형 밴드 63·19·11·7 → 63·20·10·7, 인디 밴드 7·12·16·65 → 6·13·15·66. 첫 주 등급과 8주 뒤 등급이 다른 곡은 100곡에 5~8곡이다 (오른 곡 · 내린 곡이 비슷하게)
//   흥행 실패(v272 첫 주 기준 → 8주 뒤 기준): 소형 아이돌 18 → 18% · 중형 아이돌 9 → 9% · 소형 밴드 9 → 9% · 중형 밴드 7 → 7% · 인디 밴드 40 → 41%
//   v277: 8주 화력 합이 예전의 0.93배가 되어(대중 청취가 후반에 더 빨리 식는다) 컷을 1.02~1.07배 넓혔다 (대형 줄은 5 · 13 · 38에서 아이돌 7 · 14 · 38, 밴드 6 · 14 · 38, 솔로는 그대로). 맞춘 방법은 첫 주 컷과 같다 — 같은 곡을 예전 모양 + 예전 표와 새 모양 + 이 표로 나란히
//     역주행 곡 · v276까지 낸 곡은 예전 모양으로 도니 예전 표(CHART_HIT_WK0)로 본다 (chartHitGrade)
//     재 본 것 (두 번째 자동 플레이, v276 → 지금): 소형 아이돌 20·41·24·15 → 20·41·24·14, 중형 아이돌 55·30·9·7 → 55·29·9·7, 대형 아이돌 88·8·3·1 → 87·8·4·2, 소형 솔로 13·40·27·21 → 13·39·26·21, 중형 솔로 31·42·16·10 → 32·42·15·11,
//       대형 솔로 57·23·10·10 → 56·22·11·11, 소형 밴드 52·28·12·8 → 53·28·12·8, 중형 밴드 61·22·9·7 → 61·22·9·7. 흥행 실패: 소형 아이돌 15.3 → 14.5% · 중형 아이돌 6.6 → 6.7% · 소형 밴드 8.4 → 8.2% · 중형 밴드 7.2 → 7.2% · 인디 밴드 82.3 → 82.3%
const CHART_HIT_WK = {
  idol: [[43, 180, 325], [43, 121, 228], [19, 62, 105], [7, 14, 38]],
  solo: [[37, 90, 198], [37, 90, 152], [17, 55, 94], [5, 13, 38]],
  band: [[36, 105, 243], [36, 105, 188], [20, 57, 102], [6, 14, 38]],
};
const CHART_HIT_WK0 = {
  idol: [[40, 170, 310], [40, 115, 215], [17, 60, 100], [5, 13, 38]],
  solo: [[35, 88, 195], [35, 88, 150], [16, 53, 92], [5, 13, 38]],
  band: [[34, 100, 235], [34, 100, 180], [19, 54, 100], [5, 13, 38]],
};
const CHART_HIT_N = ['아쉬움', '무난', '성공', '대성공'];
function chartHitX(e) { return chartRankXOf((e.ps || 0) / chartN(e)); }
function chartHitGrade(e) {
  const H = e.w2 ? CHART_HIT_WK : CHART_HIT_WK0, C = (H[e.job] || H.solo)[U.clamp(Math.round(e.gt || 0) - (e.db ? 1 : 0), 0, 3)], hx = chartHitX(e);
  const g = hx <= C[0] ? 3 : hx <= C[1] ? 2 : hx <= C[2] ? 1 : 0;
  return Math.max(g, e.wn >= 3 ? 3 : e.wn > 0 ? 2 : 0);
}
// 8주가 찼다: 흥행 등급을 곡 기록에 적고(e.hit), 그 팀이 그대로 있으면 팀 분위기에 알린다 (솔로는 팀이 없어 등급만 적는다)
// v271 · v272 때 낸 곡(e.hj 없음)은 발매 때 이미 흥행 실패를 셌으니 여기서 다시 세지 않는다 — 최종 성적 창에 흥행 줄도 없다
function chartHit(s, e) {
  if (!e.hj || e.hit != null) return;
  e.hit = chartHitGrade(e);
  // v274: 역주행으로 다시 오른 옛 곡(e.bk)은 등급만 적는다 — 옛 곡의 성적으로 지금 팀 분위기를 바꾸지 않는다
  // v275: 역주행은 시작할 때 멤버 의욕을 올리고(teamBack), 4주 뒤 역주행 흥행 등급이 낮아도 의욕을 내리지 않는다 — 사용자: "역주행의 경우는 멤버 의욕에 항상 긍정적으로 영향을 주도록 해줘"
  const t = e.job === 'solo' || e.bk ? null : chartNow(s, e).t;
  if (t) teamHit(s, e.job, t, e.hit, e.hit === 0 && !!e.fc);
}
// ───── v274: 2단계 — 큰 변동(입소문 · 갑자기 유명해짐) · 업계 인물 곡과 주별 경쟁 · 역주행 ─────
// 사용자: "곡을 발매함->발매한 곡의 첫 성적이 나옴->이후 곡이 아주 좋아서 입소문을 타거나 곡을 낸 사람이 어떤 이유로든 급격하게 유명해지거나 하면 크게 변동, 그렇지 않으면 작은 폭으로 왔다갔다 하는 정도로만 묘사->2달쯤 후 최종 성적" · "곡이 좋아도 팬이 적으면 10위 안에는 들기 힘든데 보통"
// 입소문(CHART_VZ): 2주째부터 주마다 작은 확률로 터진다. 터지면 입소문(e.wom)이 한 번에 lo~hi만큼 뛴다 — 곡의 힘(pot)이 아직 못 닿은 사람들에게 갑자기 닿는다. 한 곡에 한 번
//   한 주에 터질 확률 = (base + k × 곡의 질 q의 제곱) × (아직 못 닿은 몫)^pw. 못 닿은 몫 = (1 - 닿는 정도) × (1 - 입소문). 곡이 좋을수록 가파르게 커지고(제곱), 이미 다 아는 곡(팬이 아주 많은 팀)은 거의 안 터진다
//   못 닿은 몫이 room보다 작거나(터져도 순위가 크게 안 바뀐다), 곡의 힘이 pot보다 작으면(터져도 차트에 못 든다) 터지지 않는다
// 갑자기 유명해짐(CHART_STAR): 팬 수는 주마다 지금 값으로 들어간다. 지난달보다 팬이 r배 넘게, n명 넘게 늘고, 그달 첫 주 속 순위가 지난주의 up배 아래로 좋아졌으면 '⭐ 화제'로 표시한다 (한 곡에 한 번). 순위를 따로 올려 주지는 않는다 — 표시와 알림만
// 역주행(CHART_BACK): 아이돌 '화제의 중심'(idol_boom)이 터지면 옛 곡이 진행 목록에 다시 올라 8주를 돈다. 이미 퍼지고 있는 곡이라 입소문을 wom에서 시작하고, 새 곡보다 일찍(late — 3주째부터) 관심이 식는다
//   K: 역주행 곡의 주별 음원 매출은 chartRev(순위) ÷ K. 8주 합계가 예전에 한 번에 주던 역주행 정산(chartRev(순위))과 비슷하도록 맞춘 숫자다 — 역주행 곡은 8주 내내 1위에 머무는 일이 많아 새 곡과 같은 K(5.6)로는 예전의 1.3배가 나온다
//   재 본 것: 자동 플레이(아이돌 봇 620명)에서 터진 역주행 26번을 따로 12번씩 돌려, 8주 합계 ÷ 예전 방식이 모두 합쳐 0.97배 (예전 방식으로 1위였을 14곡 1.04배 · 나머지 12곡 0.80배)
//   터졌어도 그 주 속 순위가 지난주의 up배 아래로 좋아지지 않았으면 알리지 않는다 (알약 · 창 · 기록 없음 — 순위만 조금 오른다). 팬덤 화력이 큰 팀은 대중 청취가 늘어도 순위가 조금만 움직이기 때문
const CHART_VZ = { base: 0.003, k: 0.045, pw: 1.5, room: 0.5, pot: 6e4, lo: 0.35, hi: 0.7, up: 0.67 };
const CHART_STAR = { r: 1.5, n: 5000, up: 0.7 };
// v275: 역주행은 비활동기에만, 4주 — 사용자: "아이돌이 비활동기에 화제의 중심이 되면 이미 활동 종료한 옛날 곡이 역주행하게 된다는 뜻이야? 그런 의미 맞으면 잘 한 건데 8주 말고 4주만 해줘. 만약 활동 중에 역주행이 생긴다는 거면 내가 위에 말한 것처럼 바꿔줘. 활동기에 유명해져서 치고 올라오는 건 보통 역주행이라고 안 부르거든"
//   활동 중(그 팀의 새 곡이 아직 차트 8주를 돌고 있다 — boomNowSong, 아이돌은 활동기 t.promo도)에 화제 사건이 나면 역주행은 없다. 팬이 는 만큼 지금 곡이 치고 올라오고, 다음 달 첫 주에 순위가 실제로 올랐으면 '⭐ 화제'로 표시한다 (e.bm — 이때는 CHART_STAR의 r · n · up을 보지 않는다)
//   비활동기에 나면 활동이 끝난 옛 곡이 n주(4주 — 화제가 된 달에 첫 주, 다음 달에 2~4주) 동안 역주행한다. 첫 주에 100위 안에 못 들면 역주행이 아니다 (진행 목록에 올리지 않는다 — chartBack)
//   솔로 가수 · 밴드의 화제 사건(solo_boom · band_boom)도 같은 규칙으로 역주행한다
//   K: 4주 합계가 예전에 한 번에 주던 역주행 정산(chartRev(순위))과 비슷하도록 다시 맞춘 숫자. K8: v274 때 시작해 8주짜리로 돌고 있는 역주행 곡(e.n 없음)은 그때 숫자 그대로 8주를 채운다
//   재 본 것: 자동 플레이에서 터진 역주행 110번(아이돌 30 · 솔로 51 · 밴드 29 — 화제 사건 확률을 8배로 올려 모았다)을 따로 12번씩 돌려, 4주 합계(K 없이) ÷ 예전 방식이 3.92 (아이돌 3.97 · 솔로 3.87 · 밴드 3.93, 예전 방식으로 1위였을 19곡 3.94 · 나머지 3.91). 역주행 곡은 4주 동안 순위가 거의 그대로라 4에 가깝다
const CHART_BACK = { n: 4, wom: 0.9, late: 2, K: 3.9, K8: 7.2 };
function chartN(e) { return e && e.n > 0 ? e.n : CHART_WK.n; }
const CHART_MK = { w: ['🔥', '입소문'], s: ['⭐', '화제'], b: ['🔁', '역주행'] };
// 입소문이 난 까닭: [기록 줄에 적을 이름, 창에 적을 한 문장]. 직업마다 어울리는 것에서 고른다 (아이돌은 춤 · 직캠, 솔로는 커버 · 플레이리스트, 밴드는 라이브 영상). {n}에는 추천한 업계 인물이 들어간다
const CHART_VZ_WHY = {
  dance: ['숏폼 챌린지', '숏폼에서 이 곡에 맞춰 춤추는 챌린지가 퍼졌다.'],
  cam: ['무대 직캠', '음악방송 직캠 하나가 알고리즘을 타고 퍼졌다.'],
  cover: ['커버 영상', '구독자가 많은 채널이 올린 커버 영상이 퍼지면서 원곡을 찾아 듣는 사람이 늘었다.'],
  tv: ['방송 노출', '인기 예능에 배경 음악으로 깔리면서 무슨 노래냐고 묻는 글이 쏟아졌다.'],
  celeb: ['유명인 추천', '{n} 요즘 듣는 노래로 꼽으면서 찾아 듣는 사람이 늘었다.'],
  live: ['라이브 영상', '공연 라이브 영상이 알고리즘을 타고 퍼졌다.'],
  list: ['플레이리스트', '구독자가 많은 플레이리스트 채널에 실리면서 듣는 사람이 늘었다.'],
};
const CHART_VZ_JOB = { idol: ['dance', 'dance', 'cam', 'tv', 'celeb'], solo: ['cover', 'list', 'tv', 'celeb', 'dance'], band: ['live', 'list', 'tv', 'cover', 'celeb'] };
// 갑자기 유명해진 까닭: 지난 두 달 기록에서 팬이 크게 늘 만한 일을 찾는다 (없으면 etc). 직업마다 그 팬 수에 닿는 일만 본다 — 그룹 팬은 내 드라마로 늘지 않는다
const CHART_STAR_WHY = { boom: '크게 화제가 되면서', work: '출연한 작품이 잘되면서', tv: '방송에서 얼굴을 알리면서', award: '시상식 무대가 화제가 되면서', etc: '이름이 갑자기 알려지면서' };
const CHART_STAR_EV = { idol_boom: 'boom', solo_boom: 'boom', band_boom: 'boom', actor_res: 'work', work_res: 'work', idol_survres: 'tv', tv_audres: 'tv', mask_res: 'tv', award_show: 'award' };
const CHART_STAR_JOB = { idol: ['boom', 'tv', 'award'], solo: ['boom', 'work', 'tv', 'award'], band: ['boom', 'award'] };
function chartStarWhy(s, job) {
  const got = {};
  for (let i = s.log.length - 1; i >= 0 && s.t - s.log[i].t <= 2; i--) { const y = CHART_STAR_EV[s.log[i].e]; if (y) got[y] = 1; }
  return (CHART_STAR_JOB[job] || []).find(y => got[y]) || 'etc';
}
// 이번 주에 입소문이 터질 확률 (그 주의 팬 수 · 회사 등급으로)
function chartWomP(e, fans, tier) {
  const Z = CHART_VZ, i = e.wk.length, room = (1 - chartReach(fans, tier)) * (1 - (e.wom || 0));
  if (e.vz || e.bk || !i || room < Z.room || e.pot * chartPubT(e, i) < Z.pot) return 0;
  return (Z.base + Z.k * e.q * e.q) * Math.pow(room, Z.pw);
}
// 다음 한 주: 입소문이 터지는지 굴리고, 그 주의 화력 · 속 순위 · 순위를 낸다. 순위는 그 주가 든 달(s.t - 1)에 곡을 낸 업계 인물에게 밀린 것까지 (첫 주와 같은 규칙 — npc.js npcChartAbove). s가 없으면 업계 인물 없이 셈한다 (시험용)
function chartWeek(s, e, fans, tier) {
  const i = e.wk.length, vz = U.chance(chartWomP(e, fans, tier));
  if (vz) { e.wom = Math.min(1, (e.wom || 0) + U.fl(CHART_VZ.lo, CHART_VZ.hi)); e.vz = i + 1; }
  // v276: 그 주의 대중 청취(pub) · 팬덤 화력(fd)도 돌려준다 — 그 주 음악방송 1위를 정할 때 쓴다 (showWeek)
  const P = chartWkPw(e, fans, tier), pw = P.pw, hx = chartRankXOf(pw);
  let r = chartRankOf(pw), by = null;
  if (r && s && typeof npcChartAbove === 'function') { const A = npcChartAbove(s, pw, s.t - 1); if (A.length) { by = r <= 10 ? A[0] : null; r += A.length; if (r > 100) r = null; } }
  return { i, vz, pw, pub: P.pub, fd: P.fd, hx, r, by };
}
// 큰 변동을 곡 기록에 표시하고(e.mk — 그래프의 알약), 알릴 것을 만든다: { k, y 까닭, nm, i, r0 뛰기 전 순위, r1 뛴 주 순위, pl 커뮤니티 글 }
function chartMark(s, e, i, k, r0, r1) {
  const m = { i, k };
  if (k === 'w') {
    m.y = U.pick(CHART_VZ_JOB[e.job] || CHART_VZ_JOB.solo);
    if (m.y === 'celeb') { const L = typeof npcList === 'function' ? npcList(s).filter(n => n.pop >= 60 && n.ph !== 'rest' && n.n !== e.who) : []; if (L.length) { const n = U.pick(L); m.nm = josa(`${NPC_F[n.f].n} ${n.n}`, '이가'); } else m.y = 'tv'; }
  } else if (k === 's') m.y = e.bm ? 'boom' : chartStarWhy(s, e.job);
  if (!Array.isArray(e.mk)) e.mk = [];
  e.mk.push(m);
  const bz = Object.assign({ r0: r0 || null, r1: r1 || null }, m);
  if (typeof commSpec === 'function') bz.pl = commSpec(s, { k: 'chart', bd: '음악 게시판', t: e.title, me: e.who, tn: k === 'w' ? 'wom' : k === 's' ? 'star' : 'back' });
  return bz;
}
// 큰 변동을 알리는 글: 기록 줄에 넣을 말('숏폼 챌린지로 입소문') · 창에 적을 까닭 한 문장 · 순위 변화 · 창의 글 · 토스트
function chartBzTag(bz) { return bz.k === 's' ? `${CHART_STAR_WHY[bz.y] || CHART_STAR_WHY.etc} 급상승` : `${josa((CHART_VZ_WHY[bz.y] || CHART_VZ_WHY.tv)[0], '으로')} 입소문`; }
function chartBzWhy(e, bz) {
  if (bz.k === 's') return `${josa(e.who, '이가')} ${CHART_STAR_WHY[bz.y] || CHART_STAR_WHY.etc} ${josa(`「${e.title}」`, '을를')} 찾아 듣는 사람이 크게 늘었다.`;
  return `${(CHART_VZ_WHY[bz.y] || CHART_VZ_WHY.tv)[1].replace('{n}', bz.nm || '유명 배우가')} ${josa(`「${e.title}」`, '이가')} 입소문을 탔다.`;
}
function chartBzMove(bz) { return `${chartRk(bz.r0)} → ${chartRk(bz.r1)}`; }
function chartBzText(e, bz) { return `${chartBzWhy(e, bz)} 음원 차트 ${chartBzMove(bz)}.`; }
function chartBzToast(e, bz) { const K = CHART_MK[bz.k] || CHART_MK.w; return [K[0], `「${e.title}」 ${K[1]} · ${chartBzMove(bz)}`, 'g']; }
// 역주행: 옛 곡(w — 작품 기록)을 진행 목록에 다시 올린다. sc: 화제가 된 만큼 올린 곡 점수, fans: 화제가 된 뒤의 그룹 팬. 결과 카드가 있으면 같은 열쇠를 써서 그 카드의 최고 순위가 같이 오른다
// v275: 아이돌 · 솔로 · 밴드가 같이 쓴다 (job). 첫 주에 100위 안에 못 들면 역주행이 아니다 — 진행 목록에서 도로 빼고 null을 돌려준다
function chartBack(s, job, t, w, sc, fans) {
  if (w.card && !w.card.cid) w.card.cid = U.uid();
  const ck = chartStart(s, { job, title: w.title, who: job === 'idol' ? t.g.name : job === 'band' ? t.b.name : actName(s, 'solo'), sc, fans, bk: 1, id: w.card ? w.card.cid : null });
  if (!ck.peak) { s.chart = chartList(s).filter(x => x !== ck.e); return null; }
  chartJudge(ck.e, job === 'idol' || t.st === 'signed' ? t.tier : job === 'band' && bandLb(s) ? coTier(bandLb(s), 'label') : 0, false, 0, 0);
  if (w.card && (!w.card.peak || ck.peak < w.card.peak)) { w.card.peak = ck.peak; if (typeof w.note === 'string') w.note = w.note.replace(/^음원 차트 (최고 \d+위|100위 밖)/, chartText(ck.peak)); }
  chartMs(s, ck.e, ck.peak);
  return ck;
}
// v275: 역주행 첫 주 음원 몫 — 화제 사건에서 바로 정산한다 (나머지 주는 다음 달 chartMonth). 발매 때와 같은 정산 함수로 (chartPay). 음원 몫을 정산받지 않는 팀(인디 밴드)은 0. 돌려주는 값: 비용을 갚고 실제로 받은 돈
function chartBackPay(s, e, t, peak) {
  if (e.job === 'band' && t.st !== 'signed') return 0;
  e.pay = 1;
  const w1 = chartWkRev(peak, 1);
  if (!(w1 > 0)) return 0;
  const p = chartPay(s, e, t, w1, '첫 주');
  e.rev = w1; e.mine = p.mine; e.my = p.share;
  if (p.share > 0 && e.job !== 'band') { const w = chartWork(s, e); if (w) w.pay = (w.pay || 0) + p.share; }
  return p.share;
}
// v275: 다음 주 화력 어림 (굴리지 않고 곡 기록도 바꾸지 않는다) — 화제 사건 글에서 '순위도 다시 오르고 있다'고 말해도 되는지 볼 때
function chartPwEst(e, fans, tier) {
  const i = e.wk.length, reach = chartReach(fans, tier), wom = e.w2 ? e.wom || 0 : Math.min(1, (e.wom || 0) + CHART_WK0.wom * e.q);
  return e.pot * (reach + (1 - reach) * wom) * chartPubT(e, i) + chartFandom(fans, e.pure) * chartFanT(e, i);
}
// ───── v276: 3단계 — 음악방송 1위를 주 단위로, 큰일이 있는 달에는 기사 ─────
// 사용자: "주 단위 음악방송 1위 · 주차별 기사" (처음 바람: "곡을 발매함->발매한 곡의 첫 성적이 나옴->이후 곡이 아주 좋아서 입소문을 타거나 곡을 낸 사람이 어떤 이유로든 급격하게 유명해지거나 하면 크게 변동, 그렇지 않으면 작은 폭으로 왔다갔다 하는 정도로만 묘사->2달쯤 후 최종 성적을 보여주고 그 이후로는 안 보여줌")
// 예전에는 발매 때 곡 점수만 보고 1위 횟수를 한 번에 정했다 (showWins — 내 회사 그룹 · 프로젝트 곡은 아직 그렇게 한다). 이제 내 아이돌 그룹 · 솔로 곡은 주마다 그 주의 성적으로 정한다. 밴드는 음악방송 1위가 없다
// 음악방송 활동은 발매 뒤 첫 네 주다 (MSHOW.n — 한 주에 1위를 겨루는 방송 수: 첫 주 3 · 둘째 주 4 · 셋째 주 3 · 넷째 주 1, 모두 11번. v276은 5 · 3 · 2 · 1). 방송마다 그 주의 내 점수가 그 방송의 1위 문턱을 넘으면 1위다
//   네 주로 잡은 까닭: 발매한 달(첫 주)과 다음 달에 셈하는 주(2~4주)에 딱 맞고, 다섯째 주부터는 팬덤 화력이 뚝 떨어져(CHART_WK.fan 0.88 → 0.60) 1위가 거의 나오지 않는다. 첫 주에 1위의 3할, 둘째 주에 5할, 셋째 주에 1할 반이 나온다 (v276은 첫 주에 7할)
//   내 점수 = (그 주 대중 청취 + fd × 그 주 팬덤 화력) × wk[몇째 주]. 음원 차트와 같은 값(chartWkPw)에서 팬덤 쪽을 더 쳐 준다 — 음악방송은 음반 · 투표 점수가 커서 아이돌은 3.8배, 솔로는 1.2배. wk: 음반 · 컴백 점수는 첫 두 주에 몰리고 셋째 주부터 빠르게 줄어든다
//   그 방송의 1위 문턱 = B × exp(sb × 정규분포) — 그 주에 누가 같이 나왔느냐에 따라 크게 달라진다. 같은 달 · 지난달에 곡을 낸 업계 인물(npc.js n.rl)은 방송마다 rp 확률로 같이 나오고, 그 사람 화력 × kr(지난달 곡은 × old)이 문턱보다 높으면 그 사람이 문턱이 된다
//   팬이 적으면 1위가 어렵다는 예전 성질 그대로: 팬 2만 명 아래는 통틀어 한 번, 10만 명 아래는 세 번까지 (showWins와 같은 숫자)
//   near: 놓친 방송 가운데 내 점수가 문턱의 near배를 넘긴 적이 있으면 '1위 후보'였다 (발매 무대 창의 1위 발표 장면 · 기록에 남길 상대)
//   step: 'N관왕' 기사를 내는 단계 · run: '차트 N주 연속 1위' 기사를 내기 시작하는 주 수
//   v276 때 맞춘 방법 (그때 숫자는 아래 MSHOW0): v275 코드의 자동 플레이(아이돌 210명 · 솔로 120명, 곡 10,313개)에서 곡마다 첫 네 주의 대중 청취 · 팬덤 화력 · 팬 수 · 그때 곡을 낸 업계 인물을 적어 두고, 이 식으로 다시 굴려 예전 showWins와 견줬다
//   같은 곡에 예전 식과 이 식을 나란히 굴린 값 (v276 자동 플레이 — 아이돌 210명 · 솔로 120명, 곡 9,558개. 1위를 한 곡의 비율 · 곡마다 평균 횟수, 예전 → 지금):
//     아이돌 전체 33% · 0.84 → 32% · 0.79, 소형 아이돌 20% · 0.41 → 17% · 0.29, 중형 아이돌 62% · 1.78 → 65% · 1.88, 솔로 전체 11% · 0.23 → 14% · 0.24, 소형 솔로 7% · 0.13 → 9% · 0.13, 중형 솔로 32% · 0.72 → 36% · 0.73
//     대형 아이돌은 봇에 곡이 적어 모형으로 다시 굴린 값: 94% · 3.1 → 92% · 4.2 (세 번 이상 55% → 74%). 주별로는 첫 주 68% · 둘째 주 25% · 셋째 주 6% · 넷째 주 1%
//   달라진 성질: 예전에는 곡 점수 75점이면 팬이 적어도 반드시 한 번은 했다. 이제는 그 주의 화력으로 정해서, 곡 점수가 낮아도 팬덤이 크면 하고(60점대 0% → 16%) 곡이 좋아도 팬이 적으면 못 한다(75~80점 100% → 53%).
//     팬 2만~10만 곡 8% → 6%, 팬 30만~100만 곡 48% → 63%, 팬 100만 넘는 곡 77% → 94%
//   여섯 번 넘게 한 곡은 아이돌 2.5% → 1.8%, 유행을 바꿀 조건(차트 1위 + 여섯 번 이상)을 채운 곡은 0.50% → 0.43%. 8주 뒤 흥행 등급 비율은 같은 곡에서 1~2%p 안쪽으로 같고(중형 아이돌 52·29·13·6 → 54·30·11·5), 흥행 실패 비율은 그대로다
//   v277: 화력이 둘째 주에 가장 세지면서 1위도 둘째 주에 가장 많이 나오게 했다 (실제로도 컴백 주보다 둘째 주에 1위가 많다 — 첫 주는 집계가 덜 찬다). 방송 수 5 · 3 · 2 · 1 → 3 · 4 · 3 · 1, wk 1 · 0.6 · 0.3 · 0.12 → 1 · 0.9 · 0.4 · 0.15, B 170만 → 180만, 솔로 fd 1.1 → 1.2, near 0.4 → 0.25
//     곡마다 1위 횟수는 v276과 같게 맞췄다. 같은 곡에 v276 식(예전 모양의 화력 + MSHOW0)을 여러 번 다시 굴린 것 → 게임이 실제로 굴린 것 (두 번째 자동 플레이 — 아이돌 2,487곡 · 솔로 7,454곡. 1위를 한 곡 · 곡마다 평균 횟수 · 세 번 이상 · 여섯 번 이상):
//       아이돌 전체 38.1% · 1.11 · 18.2% · 4.7% → 38.4% · 1.12 · 17.9% · 5.2%, 소형 아이돌 18.7% · 0.32 → 18.9% · 0.32, 중형 아이돌 64.0% · 1.82 → 64.3% · 1.85, 대형 아이돌 91.7% · 4.53 → 91.6% · 4.55,
//       솔로 전체 13.4% · 0.24 · 2.8% · 0.3% → 14.4% · 0.27 · 3.2% · 0.3%, 소형 솔로 7.6% · 0.10 → 8.3% · 0.11, 중형 솔로 31.2% · 0.58 → 34.3% · 0.67, 대형 솔로 71.1% · 2.09 → 70.2% · 2.15
//     주별로는 66 · 25 · 7 · 1% → 32 · 51 · 15 · 1%. 발매 때(첫 주) 1위를 본 곡은 아이돌 34% → 24%, 솔로 12% → 7% — 나머지는 다음 달 기사 창('발매 2주 차에 음악방송 1위')으로 알린다. 유행을 바꿀 조건을 채운 곡은 아이돌 3.9% → 4.1%
//     near 0.25: 첫 주 방송이 5 → 3번으로 줄어도 발매 무대 창의 1위 발표 장면(1위를 했거나 후보였던 곡)이 예전만큼 나오게 (아이돌 47% → 44%, 솔로 25% → 25%)
//     by 0.4: 놓친 방송의 1위를 '그 업계 인물에게 내줬다'고 남기는 문턱은 v276의 near 그대로 둔다 (내 점수가 그 사람 점수의 0.4배를 넘겼을 때만 — 무대 창의 상대 이름 · 기록 줄 · 아는 사람에 넣기가 near를 낮춘 만큼 늘지 않게)
//   MSHOW0: v276까지 낸 곡(w2 없음)의 남은 주는 그때 숫자로 굴린다
const MSHOW = { n: [3, 4, 3, 1], wk: [1, 0.9, 0.4, 0.15], fd: { idol: 3.8, solo: 1.2 }, B: 180e4, sb: 1.7, kr: 1.2, rp: 0.6, old: 0.6, near: 0.25, by: 0.4, step: [3, 5, 7, 10], run: 4 };
const MSHOW0 = Object.assign({}, MSHOW, { n: [5, 3, 2, 1], wk: [1, 0.6, 0.3, 0.12], fd: { idol: 3.8, solo: 1.1 }, B: 170e4, near: 0.4 });
// 음악방송 이름 (지어낸 이름 — 기사 글에만 쓴다)
const MSHOW_NM = ['뮤직 온에어', '가요 플러스', '위클리 차트쇼', '라이브 팝콘', '사운드 웨이브'];
// 한 주의 음악방송: { w 1위 횟수, near 1위 후보였나, by 내가 놓친 방송에서 1위를 한 업계 인물 }. i 몇째 주(0부터), pub · fd 그 주의 대중 청취 · 팬덤 화력, fans 그 주의 팬 수, T 그 주가 든 달
function showWeek(s, e, i, pub, fd, fans, T) {
  const S = e.w2 ? MSHOW : MSHOW0, n = S.n[i] || 0, o = { w: 0, near: 0, by: null };
  if (!n || !S.fd[e.job] || e.bk) return o;
  const cap = fans < 2e4 ? 1 : fans < 1e5 ? 3 : 99, had = e.wn || 0, V = (pub + S.fd[e.job] * fd) * S.wk[i];
  const RV = s && typeof npcList === 'function' ? npcList(s).filter(x => x.rl && T - x.rl.t <= 1 && T - x.rl.t >= 0 && x.ph !== 'rest' && x.n !== e.who) : [];
  for (let j = 0; j < n && had + o.w < cap; j++) {
    let bar = S.B * Math.exp(S.sb * U.normal(0, 1)), by = null;
    for (const x of RV) if (U.chance(S.rp)) { const v = x.rl.pw * S.kr * (x.rl.t < T ? S.old : 1); if (v > bar) { bar = v; by = x; } }
    if (V > bar) o.w++;
    else if (V > bar * S.near) { o.near = 1; if (by && !o.by && V > bar * S.by) o.by = by; }
  }
  return o;
}
// 발매 때(첫 주): 그 주의 음악방송 1위를 정하고, 곡 기록에 주별 횟수를 적기 시작한다 (e.ws). fans: 발매 전 팬, c: 컨셉 — 활동이 끝나는 넷째 주에 유행을 바꾸는지 볼 때 쓴다 (chartMonth). 돌려주는 값은 showWeek와 같다
function showStart(s, ck, fans, c) {
  const e = ck.e, o = showWeek(s, e, 0, ck.pub, ck.fd, fans, s.t);
  e.ws = [o.w];
  if (c) e.cp = c;
  if (o.w) showMs(s, e);
  return o;
}
// 처음 해 본 음악방송 1위 (s.flags.show1): 그 주에 마일스톤 한 줄. 예전 저장에서 이미 1위를 해 본 사람(작품 기록의 카드에 1위 횟수가 있다)은 표시만 해 둔다. 돌려주는 값: 이번이 처음인가
function showMs(s, e) {
  if (s.flags.show1) return false;
  s.flags.show1 = true;
  if (s.works.some(w => w && w.card && w.card.wins > 0 && w.card.cid !== e.id)) return false;
  milestone(s, e.job === 'idol' ? `${age(s)}세에 ${e.who}의 ${josa(`「${e.title}」`, '으로')} 음악방송에서 처음 1위를 했다.` : `${age(s)}세에 ${josa(`「${e.title}」`, '으로')} 음악방송에서 처음 1위를 했다.`);
  return true;
}
// 2주째부터 1위가 늘었다: 곡 기록의 총횟수(e.wn — 8주 뒤 흥행 판정에 든다)와 결과 카드 · 작품 메모의 '음악방송 1위 N회'를 고친다 (chartBest가 최고 순위를 고치듯)
function showAdd(s, e, n) {
  e.wn = (e.wn || 0) + n;
  const w = chartWork(s, e);
  if (!w) return;
  w.card.wins = e.wn;
  if (typeof w.note === 'string') w.note = w.note.replace(/^(음원 차트 (?:최고 \d+위|100위 밖))(?: · 음악방송 1위 \d+회)?/, `$1 · 음악방송 1위 ${e.wn}회`);
}
// 발매 무대 창의 1위 발표에서 1위를 가져간 팀: 실제로 그 방송에서 나를 이긴 업계 인물이 있으면 그 이름(본 인물로 남긴다), 없으면 예전처럼 인기 그룹 가운데 하나
function showRival(s, o, not) {
  if (o.by) { if (typeof npcKnow === 'function') npcKnow(o.by); return o.by.n; }
  return typeof npcStageRival === 'function' ? npcStageRival(s, not) : '';
}
function chartText1(peak) { return peak ? `음원 차트 첫 주 ${peak}위` : '음원 차트 첫 주 100위 밖'; }
function chartRk(r) { return r ? `${r}위` : '100위 밖'; }
function chartList(s) { if (!Array.isArray(s.chart)) s.chart = []; return s.chart; }
function chartReach(fans, tier) { const W = CHART_WK; return Math.min(1, Math.max(W.rMin, Math.pow(Math.max(0, fans) / 1e6, W.rPow)) + W.rTier * (tier || 0)); }
// v274: bk — 역주행 곡. v275: 8이면 v274 때 시작한 8주짜리 역주행 곡 (CHART_BACK.K8)
// v277: 5 — v276까지 낸 새 곡 (그때 숫자 CHART_WK0.K로 끝까지)
function chartWkRev(rank, bk) { return rank ? Math.round(chartRev(rank) / (bk === 5 ? CHART_WK0.K : bk ? (bk === 8 ? CHART_BACK.K8 : CHART_BACK.K) : CHART_WK.K)) : 0; }
// 다음 한 주의 화력 (e.wk에 아직 안 넣은 주). 예전 모양으로 도는 곡(역주행 곡 · v276까지 낸 곡)은 입소문(e.wom)을 한 주 치 쌓는다 — v277부터 낸 곡(e.w2)은 쌓지 않는다 (주별 크기는 chartFanT · chartPubT)
function chartWkPw(e, fans, tier) {
  const i = e.wk.length, reach = chartReach(fans, tier);
  if (!e.w2) e.wom = Math.min(1, (e.wom || 0) + CHART_WK0.wom * e.q);
  const pub = e.pot * (reach + (1 - reach) * (e.wom || 0)) * chartPubT(e, i) * U.fl(0.9, 1.1);
  const fd = chartFandom(fans, e.pure) * chartFanT(e, i);
  return { pub, fd, pw: pub + fd };
}
// 그 곡을 낸 가수 · 팀의 지금 팬 수와 회사 등급. t: 그 팀의 트랙(팀이 바뀌었으면 null), on: 그 팀 · 그 소속 그대로인가 (아니면 그 뒤 음원 몫은 받지 못한다 — 순위는 마지막으로 본 팬 수로 계속 셈한다)
function chartNow(s, e) {
  const t = s.tracks && s.tracks[e.job], ag = x => (x.ag || null) === (e.ag || null);
  if (e.job === 'idol') { const on = !!t && t.st === 'active' && !!t.g && t.g.name === e.gn && ag(t); return on ? { on, t, fans: groupFans(t.g), tier: t.tier || 0 } : { on, t: null, fans: e.f, tier: e.tier }; }
  if (e.job === 'band') {
    if (!t || !trackOn(s, 'band') || !t.b || t.b.name !== e.gn) return { on: false, t: null, fans: e.f, tier: e.tier };
    const lb = bandLb(s);
    return { on: t.st === e.st && ag(t), t, fans: t.b.f, tier: t.st === 'signed' ? t.tier || 0 : lb ? coTier(lb, 'label') : 0 };
  }
  const act = !!t && (t.st === 'indie' || t.st === 'signed'), co = act && t.st === 'indie' ? ownCo(s, 'solo') : null;
  return { on: act && t.st === e.st && ag(t), t: act ? t : null, fans: totalFans(s), tier: !act ? e.tier : t.st === 'signed' ? t.tier || 0 : co ? coTier(co, ownCoF(s, 'solo')) : 0 };
}
// 곡을 냈다: 진행 목록에 올리고 첫 주 순위를 낸다. o: { job, title, who, sc, fans 발매 전 팬 }. 돌려주는 값은 chartRank와 같은 모양에 e(목록의 그 줄)를 더한 것
// 첫 주는 같은 때 곡을 낸 업계 인물에게 밀린다 (chartRank와 같게). 2주째부터도 주마다 같은 규칙으로 밀린다 (v274 — chartWeek)
function chartStart(s, o) {
  const t = s.tracks[o.job], pure = songPure(o.sc, o.fans), L = chartList(s), used = L.map(x => x.ci), ci = [0, 1, 2].find(i => !used.includes(i));
  const e = { id: o.id || U.uid(), job: o.job, title: o.title, who: o.who, gn: o.job === 'idol' ? t.g.name : o.job === 'band' ? t.b.name : '', ag: t.ag || null, st: t.st, t0: s.t, wk: [], sc: Math.round(o.sc * 10) / 10, pure, pot: chartPub(pure), q: U.clamp((pure - 70) / 20, 0, 1), wom: o.bk ? CHART_BACK.wom : 0, f: o.fans, tier: 0, best: 0, pay: 0, rev: 0, mine: 0, my: 0, ci: ci != null ? ci : L.length % 3 };
  e.tier = chartNow(s, e).tier;
  // v274: 역주행으로 다시 오른 옛 곡 — 첫 점에 '🔁 역주행' 알약. v275: 4주만 돈다 (e.n)
  if (o.bk) { e.bk = 1; e.n = CHART_BACK.n; e.mk = [{ i: 0, k: 'b' }]; }
  // v277: 새 곡은 둘째 주가 고점인 모양으로 돈다 (e.w2). 곡이 좋은 만큼의 입소문은 처음부터 들어 있다
  else { e.w2 = 1; e.wom = CHART_WK.wq * e.q; }
  const w = chartWkPw(e, o.fans, e.tier), r0 = chartRankOf(w.pw);
  let peak = r0, by = null;
  if (peak && typeof npcChartAbove === 'function') { const A = npcChartAbove(s, w.pw); if (A.length) { peak += A.length; by = A[0]; if (peak > 100) peak = null; } }
  let cn = '';
  if (by && peak && r0 <= 10 && U.chance(0.6)) { cn = `같은 때 나온 ${NPC_F[by.f].n} ${by.n}의 신곡에 밀려 순위가 조금 내려갔다.`; if (typeof npcKnow === 'function') npcKnow(by); }
  else if (peak && peak <= 50 && w.fd >= w.pub * 1.5 && U.chance(0.6)) cn = '팬들이 밤낮으로 스트리밍을 돌려 순위를 끌어올렸다.';
  else if (peak && peak <= 30 && w.pub >= w.fd * 4) cn = '팬이 아닌 사람들 사이에서도 입소문을 탔다.';
  else if (!peak && o.fans >= 3e4) cn = '팬들은 열심히 들었지만 대중의 귀에는 닿지 못했다.';
  e.wk.push(peak); e.best = peak || 0;
  e.x1 = chartRankXOf(w.pw) + (r0 && by ? peak ? peak - r0 : 101 - r0 : 0); // v272: 첫 주 속 순위 (업계 인물에게 밀린 만큼 더한다 — 밀려서 차트 밖으로 나갔으면 101위로)
  e.hj = 1; e.ps = Math.round(w.pw); // v273: 8주 뒤에 흥행을 정하는 곡 — 주마다 화력을 더해 둔다 (업계 인물에게 밀린 것은 순위에만 든다)
  // v274: 지난주 속 순위 (다음 주에 순위가 크게 뛰었는지 볼 때)
  // v277: 첫 주는 덜 찬 주라 둘째 주에는 별일 없어도 순위가 오른다. 그래서 새 곡은 '별일 없으면 둘째 주에 나올 속 순위'를 적어 둔다 — 그보다 크게 올라야 입소문 · 화제로 친다
  e.lx = e.w2 ? chartRankXOf(w.pub / chartPubT(e, 0) * chartPubT(e, 1) + w.fd / chartFanT(e, 0) * chartFanT(e, 1)) : chartRankXOf(w.pw);
  L.push(e);
  return { e, peak, pw: w.pw, pub: w.pub, fd: w.fd, pure, cn };
}
// 발매 정산(앨범 매출 + 첫 주 음원 매출)을 했다: 정산서 맨 위 한 줄을 앨범 매출과 음원 매출(첫 주)로 나눠 적고(음원은 이제 주마다 따로 들어온다), 그 가운데 음원 몫을 곡 기록에 적는다
//   alb 앨범 매출 · w1 첫 주 음원 매출 (둘 다 나누기 전), share 비용을 갚고 실제로 받은 돈, an 정산서에 적을 이름('앨범' · '음반')
function chartRel1(e, bill, share, alb, w1, an) {
  e.pay = 1; e.rev = w1;
  if (!bill || !Array.isArray(bill.rows) || !Array.isArray(bill.rows[0]) || !(alb + w1 > 0)) return;
  const k = w1 / (alb + w1), kb = bill.rows[0][1] / (alb + w1), last = bill.rows[bill.rows.length - 1];
  e.mine = Math.round(Math.max(0, Array.isArray(last) ? last[1] : 0) * k); e.my = Math.round(Math.max(0, share || 0) * k);
  bill.rows.unshift([`${an} 매출`, alb * kb], ['음원 매출 (첫 주)', w1 * kb], '-');
}
// 그 곡의 작품 기록 (결과 카드의 열쇠 card.cid로 찾는다 — 저장했다 불러오면 사건에 실린 카드와 다른 객체가 되기 때문)
function chartWork(s, e) { for (let i = s.works.length - 1; i >= 0; i--) { const w = s.works[i]; if (w && w.card && w.card.cid === e.id) return w; } return null; }
// 마일스톤: 아이돌은 처음 해 본 1위(s.flags.no1), 밴드 · 솔로는 10위 안에 든 곡마다 한 줄 (v233). 그 순위에 처음 닿은 주에 남기고, 같은 곡이 더 오르면 그 줄의 순위를 고친다
function chartMs(s, e, r) {
  if (!r) return;
  if (e.job === 'idol') { if (r === 1 && !s.flags.no1) { s.flags.no1 = true; milestone(s, e.bk ? `${age(s)}세에 ${e.who}의 ${josa(`「${e.title}」`, '이가')} 역주행해 음원 차트 1위에 올랐다.` : `${age(s)}세에 ${e.who}의 ${josa(`「${e.title}」`, '으로')} 음원 차트 1위를 했다.`); } return; }
  if (r > 10) return;
  if (e.msa == null) e.msa = age(s);
  const x = e.job === 'band' ? `${e.msa}세에 밴드 「${e.who}」의 ${josa(`「${e.title}」`, '이가')} ${e.bk ? '역주행해 ' : ''}차트 ${r}위에 올랐다.` : e.bk ? `${e.msa}세에 ${josa(`「${e.title}」`, '이가')} 역주행해 음원 차트 ${r}위에 올랐다.` : `${e.msa}세에 ${josa(`「${e.title}」`, '으로')} 음원 차트 ${r}위에 올랐다.`;
  const m = e.msx ? s.ms.slice().reverse().find(z => z.x === e.msx) : null;
  if (m) m.x = x; else milestone(s, x);
  e.msx = x;
}
// 2주째부터: 그 곡의 최고 순위가 올랐다 — 결과 카드 · 작품 기록 · 팀의 최고 기록 · 마일스톤 · 팀 사기를 그 주에 맞춘다 (첫 주 것은 발매 쪽이 적는다)
function chartBest(s, e, r, st) {
  e.best = r;
  const w = chartWork(s, e), t = st.t;
  // v274: 역주행 곡은 예전 최고 순위보다 좋아졌을 때만 카드를 고친다
  if (w && (!e.bk || !w.card.peak || r < w.card.peak)) { w.card.peak = r; if (typeof w.note === 'string') w.note = w.note.replace(/^음원 차트 (최고 \d+위|100위 밖)/, chartText(r)); }
  if (t && e.job !== 'idol' && (!t.bestPeak || r < t.bestPeak)) t.bestPeak = r;
  if (t && e.job === 'band' && t.c0 && t.st === 'signed' && (!t.c0.best || r < t.c0.best)) t.c0.best = r;
  if (t && e.job === 'band' && r === 1) bandMoodEv(s, 'no1');
  // 팀의 지난 곡 최고 순위(t.lastPeak): 그 뒤로 새 곡을 내지 않았으면 가장 좋은 순위로 고친다 (v273: 흥행 실패 · 멤버 의욕은 이 순위가 아니라 8주 뒤 흥행 등급으로 정한다 — chartHit)
  if (t && e.job !== 'solo' && !e.bk && t.lastRelT === e.t0) t.lastPeak = r;
  chartMs(s, e, r);
}
// 주별 음원 몫 정산: 발매 때와 같은 정산 함수로 (회사 몫 · 멤버 몫 · 갚을 비용 그대로). wkN: 정산서에 적을 기간('10월 1~4주'). 돌려주는 값: { mine 내 몫, share 비용을 갚고 실제로 받은 돈 }
function chartPay(s, e, t, rev, wkN) {
  const ti = `「${e.title}」 ${e.bk ? '역주행 ' : ''}음원 정산 (${wkN})`;
  let share = 0, bill = null;
  if (e.job === 'idol') { share = memberIncome(s, t, rev, e.bk ? '역주행 음원 정산' : '앨범·음원 정산'); bill = t.lastBill; }
  else if (e.job === 'band') { share = bandIncome(s, t, rev, '앨범·음원 정산'); bill = t.lastBill; }
  else { const owed = t.debt > 0, r = billPay(s, { t, rev, cut: t.st === 'signed' ? t.cut : 0, n: 1, costN: '연습생 비용', what: '음반·음원 정산', job: 'solo', title: ti }); share = r.share; bill = r.bill; if (owed && t.debt <= 0 && !t.firstPay) { t.firstPay = true; debtClear(s, 'solo', t); } }
  if (!bill || !Array.isArray(bill.rows) || !Array.isArray(bill.rows[0])) return { mine: 0, share: Math.round(share || 0) };
  bill.t = ti; bill.rows[0][0] = `음원 매출 (${wkN})`;
  const last = bill.rows[bill.rows.length - 1];
  return { mine: Math.round(Math.max(0, Array.isArray(last) ? last[1] : 0)), share: Math.round(share || 0) };
}
// 달마다 (game.js tick — 직업별 달 처리와 따로, 군 복무 중에도 돈다): 진행 중인 곡마다 그달 몫의 주를 셈하고, 음원 몫을 정산하고, 기록 한 줄을 남긴다. 8주가 찼으면 최종 성적 창을 줄 세운다
function chartMonth(s) {
  if (!Array.isArray(s.chart) || !s.chart.length) return;
  // 8주가 찬 곡은 보통 최종 성적 창이 뜰 때 목록에서 빠진다. 그 창이 못 떴어도 다음 달에는 뺀다
  s.chart = s.chart.filter(e => e && !e.fin && Array.isArray(e.wk));
  const mo = (calM(s) + 11) % 12 + 1;
  for (const e of s.chart) {
    const N = chartN(e), to = Math.min(N, (s.t - e.t0) * 4), i0 = e.wk.length;
    e.nw = 0;
    let bz = null, by = null, nw = null, ht = false;
    if (to > i0) {
      const f0 = e.f, st = chartNow(s, e); e.f = st.fans; e.tier = st.tier;
      let rev = 0, got = 0;
      // v276: 이달 들어오기 전의 음악방송 1위 횟수 · 최고 순위(이달에 큰일이 있었나 볼 때), 이달에 한 1위(wm) · 뒤늦게 첫 1위를 한 주(fw) · 처음 해 본 1위인가(ms1) · 내가 놓친 방송에서 1위를 한 업계 인물(sby)
      const wn0 = e.wn || 0, best0 = e.best;
      let wm = 0, fw = null, ms1 = 0, sby = null;
      // v274: 지난달보다 팬이 크게 늘었는가 ('⭐ 화제' 후보 — 그달 첫 주 순위가 크게 올랐을 때만 표시한다)
      // v275: 활동 중에 화제 사건이 난 곡(e.bm)은 팬이 몇 배 늘었는지 따지지 않는다 — 이달 첫 주에 순위가 실제로 올랐으면 표시한다
      const star = !e.bk && !e.sz && (!!e.bm || (f0 > 0 && st.fans >= f0 * CHART_STAR.r && st.fans - f0 >= CHART_STAR.n));
      // v273: 주마다 화력을 더해 둔다 (8주 뒤 흥행 판정에 쓴다 — chartHit). v272의 '뒤늦게 오르면 흥행 실패를 되돌리기'는 없앴다: 이제 발매 때 세지 않으니 되돌릴 것이 없다
      // v274: 주마다 입소문이 터지는지 굴리고, 그 주가 든 달에 곡을 낸 업계 인물에게 밀린다 (chartWeek). 큰 변동은 이달에 하나만 알린다 (bz)
      while (e.wk.length < to) {
        const lx = e.lx, r0 = e.wk[e.wk.length - 1], w = chartWeek(s, e, st.fans, st.tier), r = w.r;
        e.wk.push(r); e.lx = w.hx; rev += chartWkRev(r, e.bk ? (e.n ? 1 : 8) : e.w2 ? 0 : 5); if (e.hj) e.ps = Math.round((e.ps || 0) + w.pw);
        if (r && (!e.best || r < e.best)) chartBest(s, e, r, st);
        // v276: 음악방송 활동 주(첫 네 주)면 그 주의 1위를 정한다 (v276부터 낸 아이돌 · 솔로 곡만 — e.ws). 1위가 늘면 곡 기록 · 결과 카드 · 작품 메모를 그 주에 고친다 (showAdd)
        //   그 팀 · 그 소속을 떠났으면(st.on 아님 — 해체 · 계약 끝) 음악방송에 나가지 않는다: 그 주는 0번
        if (Array.isArray(e.ws) && w.i < MSHOW.n.length) {
          const sw = st.on ? showWeek(s, e, w.i, w.pub, w.fd, st.fans, s.t - 1) : { w: 0, near: 0, by: null };
          e.ws[w.i] = sw.w;
          if (sw.w) { if (!wn0 && !wm) fw = w.i; wm += sw.w; if (showMs(s, e)) ms1 = 1; showAdd(s, e, sw.w); }
          if (sw.by && !sby) sby = sw.by;
          // 음악방송 활동이 끝났다(넷째 주): 차트 최고 1위 + 1위 6회 이상이면 유행을 바꿀 수 있다 (예전엔 발매 때 굴렸다 — hitTrend). 유행이 바뀌면 이달 창들 뒤에 '유행을 바꾼 곡' 창이 뜬다
          if (w.i === MSHOW.n.length - 1 && e.cp && hitTrend(s, e.cp, e.best, e.wn)) ht = true;
        }
        const sOk = star && w.i === i0 && !bz && r && lx && (e.bm ? w.hx < lx && (!r0 || r < r0) : w.hx <= lx * CHART_STAR.up);
        if (sOk && e.bm) { e.sz = 1; bz = chartMark(s, e, w.i, 's', r0, r); }
        else if (w.vz && !bz && r && lx && w.hx <= lx * CHART_VZ.up) bz = chartMark(s, e, w.i, 'w', r0, r);
        else if (sOk) { e.sz = 1; bz = chartMark(s, e, w.i, 's', r0, r); }
        if (w.by && !e.pn) { e.pn = 1; by = w.by; if (typeof npcKnow === 'function') npcKnow(by); }
      }
      if (e.bm) e.bm = 0;
      e.nw = to - i0; e.nt = s.t;
      // 음원 몫: 발매 때 정산받던 곡만 (인디 밴드는 발매 때도 음반 · 음원 정산이 없다). 그 팀 · 그 소속을 떠났으면 매출만 적고 내 몫은 없다
      if (e.pay && rev > 0) {
        e.rev += rev;
        if (st.on && st.t) { const p = chartPay(s, e, st.t, rev, `${mo}월 ${i0 % 4 + 1}~${(to - 1) % 4 + 1}주`); e.mine += p.mine; e.my += p.share; got = p.share; if (got > 0 && e.job !== 'band') { const w = chartWork(s, e); if (w) w.pay = (w.pay || 0) + got; } }
      }
      const M = e.wk.slice(Math.floor((to - 1) / 4) * 4, to), same = M.every(r => r === M[0]);
      // v274: 큰 변동이 난 달은 까닭과 함께 (뛰기 전 주의 순위 → 뛴 뒤 그달에 가장 높이 오른 순위), 10위 안에서 업계 인물 곡에 밀렸으면 그 사람 이름을 한 번
      if (bz) { const A = e.wk.slice(bz.i, to).filter(r => r); if (A.length) bz.r1 = Math.min(...A); }
      // v276: 이달의 큰일 — 뒤늦은 음악방송 첫 1위(fw) · N관왕(cr: 이달에 넘은 가장 높은 단계) · 음원 차트 1위에 처음 오름(c1) · 차트 N주 연속 1위(run: 이달의 주가 든 가장 긴 연속 1위 — 이미 알린 것보다 길 때만)
      const cr = MSHOW.step.filter(x => wn0 < x && (e.wn || 0) >= x).pop() || 0, c1 = best0 !== 1 && e.best === 1 ? 1 : 0;
      let run = 0;
      for (let j = 0, k = 0; j < e.wk.length; j++) { k = e.wk[j] === 1 ? k + 1 : 0; if (j >= i0 && k > run) run = k; }
      if (run < MSHOW.run || run <= (e.r1 || 0)) run = 0; else e.r1 = run;
      if (fw != null || cr || c1 || run) {
        nw = { fw, cr, c1, run, wm, ms1 };
        if (!bz && typeof commSpec === 'function') nw.pl = commSpec(s, { k: 'chart', bd: '음악 게시판', t: e.title, me: e.who, tn: fw != null || cr ? 'win' : 'no1' });
      }
      // 음악방송 1위를 내준 업계 인물은 한 곡에 한 번만 이름을 남긴다 (이달에 1위 후보였는데 그 사람에게 밀렸을 때)
      if (sby && !e.sn) { e.sn = 1; if (typeof npcKnow === 'function') npcKnow(sby); } else sby = null;
      addLog(s, `「${e.title}」${e.bk ? ' 역주행' : ''} 음원 차트 ${mo}월: ${bz ? `${chartBzTag(bz)} — ${chartBzMove(bz)}` : same ? `내내 ${chartRk(M[0])}` : `${chartRk(M[0])} → ${chartRk(M[M.length - 1])}`}${run ? ` · ${run}주 연속 1위` : c1 ? ' · 처음으로 1위' : ''}${by ? ` · ${NPC_F[by.f].n} ${by.n}의 신곡에 밀림` : ''}${wm ? ` · 음악방송 1위 ${wm}회${cr ? ` (${e.wn}관왕)` : ''}` : ''}${sby ? ` · 음악방송 1위는 ${NPC_F[sby.f].n} ${sby.n}에게 내줌` : ''}${got > 0 ? ` · 음원 정산 +${fmtWon(got)}` : ''}`, 'career');
      { const lg = s.log[s.log.length - 1]; lg.e = 'chart_wk'; lg.c = '음원 성적'; if (bz && bz.pl) lg.pl = bz.pl; else if (nw && nw.pl) lg.pl = nw.pl; }
    }
    // v274: 큰 변동이 난 달 — 8주가 찼으면 최종 성적 창에 같이 알리고, 아니면 따로 창을 띄운다
    // v276: 큰 변동(bz)과 큰일(nw)을 한 창에 — 8주가 찬 달은 최종 성적 창에 같이, 아니면 기사 창 하나 (chart_news — 예전의 작은 창 chart_buzz를 합쳤다)
    const D = () => Object.assign({ e: JSON.parse(JSON.stringify(e)) }, bz ? { bz } : null, nw ? { nw } : null);
    if (e.wk.length >= N) { e.fin = s.t; chartHit(s, e); queueEv(s, 'chart_fin', 0, D(), true); }
    else if (bz || nw) queueEv(s, 'chart_news', 0, D(), true);
    if (ht) hitTrendGo(s, e.cp, e.title, e.who);
  }
}
function chartFinText(e) {
  const W = e.wk || [], best = W.reduce((a, r) => r && (!a || r < a) ? r : a, 0);
  // v273: 흥행 등급이 정해진 곡은 끝에 한마디 (화력 합계 · 기준은 적지 않는다)
  const hit = e.hit != null ? `${e.bk ? '역주행' : '이번 곡'} 흥행: ${CHART_HIT_N[e.hit]}` : '';
  // v276: 음악방송 1위 횟수 (아이돌 · 솔로 곡 — 역주행 곡은 음악방송에 나가지 않는다)
  const sw = chartShowN(e) ? `음악방송 1위 ${e.wn}회` : '';
  return best ? `「${e.title}」 ${e.bk ? '역주행' : '음원 차트'} ${chartN(e)}주 성적: 최고 ${best}위 · 10위 안 ${W.filter(r => r && r <= 10).length}주 · 100위 안 ${W.filter(r => r).length}주${sw ? ` · ${sw}` : ''}${hit ? ` · ${hit}` : ''}` : `${josa(`「${e.title}」`, '은는')} ${chartN(e)}주 동안 음원 차트 100위 안에 들지 못했다.${sw ? ` ${sw}.` : ''}${hit ? ` ${hit}` : ''}`;
}
// 그 곡의 음악방송 1위 횟수 (최종 성적 창에 보일 것 — 밴드 · 역주행 곡은 0)
function chartShowN(e) { return e && e.job !== 'band' && !e.bk && e.wn > 0 ? e.wn : 0; }
// 최종 성적 창: 8주 그래프와 숫자만 보여 준다 (공개 뒤 사람들 반응은 커뮤니티 · 영상 플랫폼 창에만 — 여기에는 넣지 않는다). 고를 것은 없지만 창으로 띄운다 (keepPop). 같은 달에 두 곡이 끝나면 창도 둘
// 곡 기록은 사건에 통째로 실어 온다(d.e). 진행 목록(s.chart)의 그 줄은 이 창을 넘길 때 뺀다 — 창이 준비될 때(init) 빼면 달을 넘기는 화면이 마지막 네 주를 그리기도 전에 사라진다
E({
  id: 'chart_fin', cat: '음원 성적', title: (s, d) => `${d.e.who} 「${d.e.title}」 ${d.e.bk ? '역주행' : '최종'} 성적`, tag: 'career', keepPop: true, card: 'chart-card',
  init(s, d) { if (!d.e || !Array.isArray(d.e.wk)) d.skip = true; },
  html: (s, d) => typeof chartFinHTML === 'function' ? chartFinHTML(s, d.e, d.bz, d.nw) : '',
  text: (s, d) => chartFinText(d.e),
  // v274: 마지막 달에 큰 변동이 났으면(d.bz) 이 창에서 같이 알린다 — 까닭 한 줄 · 커뮤니티 글 · 토스트
  // v276: 마지막 달의 큰일(d.nw — 차트 1위에 처음 오름 · N주 연속 1위)도 이 창에서 같이
  plio: (s, d) => d.bz && d.bz.pl || d.nw && d.nw.pl || null,
  toasts: (s, d) => (d.bz ? [chartBzToast(d.e, d.bz)] : []).concat(chartNwToasts(d.e, d.nw)),
  ch: (s, d) => [{ t: '확인', f: s => { s.chart = chartList(s).filter(x => x.id !== d.e.id); return chartFinText(d.e); } }],
});
// v274: 큰 변동(입소문 · 갑자기 유명해짐)이 난 달의 작은 창 — 지금까지의 그래프(알약이 붙은 점)와 까닭 한 줄, 사람들 반응은 커뮤니티 글로 (공개 뒤 반응은 커뮤니티 창에만). 한 곡에 큰 변동마다 한 번
//   v276: 이제 새로 줄 세우지 않는다 (기사 창 chart_news로 합쳤다). 예전 저장에 줄 서 있는 창이 뜰 수 있어 남겨 둔다
//   기록 줄은 달마다 남기는 음원 차트 줄(chart_wk)에 까닭과 함께 이미 있으니 이 창은 따로 남기지 않는다
E({
  id: 'chart_buzz', cat: '음원 성적', title: (s, d) => `${d.e.who} 「${d.e.title}」 ${(CHART_MK[d.bz.k] || CHART_MK.w)[1]}`, tag: 'career', keepPop: true, card: 'chart-card',
  init(s, d) { if (!d.e || !Array.isArray(d.e.wk) || !d.bz) d.skip = true; },
  html: (s, d) => typeof chartBuzzHTML === 'function' ? chartBuzzHTML(s, d.e, d.bz) : '',
  text: (s, d) => chartBzText(d.e, d.bz),
  plio: (s, d) => d.bz.pl || null,
  toasts: (s, d) => [chartBzToast(d.e, d.bz)],
  ch: () => [{ t: '확인', f: () => '' }],
});
// ───── v276: 주차별 기사 — 큰일이 있던 달만, 곡마다 한 달에 창 하나 ─────
// 큰일(chartMonth의 nw): 뒤늦은 음악방송 첫 1위(fw — 그 주, 0부터) · N관왕(cr — 이달에 넘은 MSHOW.step) · 음원 차트 1위에 처음 오름(c1) · 차트 N주 연속 1위(run) + v274의 큰 변동(bz — 입소문 · 화제)
//   그냥 오르내린 달은 예전처럼 그래프와 기록 줄만. 8주가 끝나는 달의 큰일은 최종 성적 창(chart_fin)에 같이 알린다 (창이 두 개 뜨지 않게)
// 기사는 발매 결과 기사와 같은 틀이다 (ui.js newsHTML — 매체 · 기자 · 제목 · 사실만 적은 본문 · 무대 사진 · 댓글). 그 위에 지금까지의 그래프(알약 · 트로피가 붙은). 제목 · 본문 글은 ui.js chartNewsHead · chartNewsBody
//   v274의 작은 창(chart_buzz)은 이 창으로 합쳤다 — 큰 변동이 난 달도 기사 창 하나. 예전 저장에 줄 서 있는 chart_buzz는 그대로 뜬다
//   공개 뒤 사람들 반응은 기사 댓글과 커뮤니티 글에만 (본문은 순위 · 1위 · 관계자 말 같은 사실만). 토스트는 창을 넘긴 뒤 차례로
function chartNewsWho(s, e) { const t = chartNow(s, e).t; return e.job === 'idol' ? `그룹 ${e.who}` : e.job === 'band' ? `밴드 ${e.who}` : `${t && t.type === 'rap' ? '래퍼' : '가수'} ${e.who}`; }
// 관계자 한마디를 할 회사: [이름, 부르는 말]. 그 팀 · 그 소속 그대로일 때만 (소속이 없으면 빈 이름 — 한마디를 뺀다)
function chartNewsAg(s, e) {
  const st = chartNow(s, e), t = st.t;
  if (!st.on || !t) return ['', ''];
  if (e.job === 'band') { const lb = bandLb(s); return t.st === 'signed' ? [t.agN || '', ''] : lb ? [coFName(lb, 'label'), '레이블'] : ['', '']; }
  return e.job === 'idol' || t.st === 'signed' ? [t.agN || '', ''] : ['', ''];
}
// 큰일 토스트. bare: 기사 창(맨 윗줄에 곡 이름이 따로 뜬다)에서는 곡 이름을 뺀다
function chartNwToasts(e, nw, bare) {
  const T = [], h = bare ? '' : `「${e.title}」 `;
  if (!nw) return T;
  if (nw.cr) T.push(['🏆', `${h}음악방송 ${e.wn}관왕`, 'g']);
  else if (nw.fw != null) T.push(['🏆', nw.ms1 ? `${h}처음 해 본 음악방송 1위` : `${h}음악방송 1위${nw.wm > 1 ? ` ${nw.wm}회` : ''}`, 'g']);
  if (nw.run) T.push(['🎵', `${h}음원 차트 ${nw.run}주 연속 1위`, 'g']);
  else if (nw.c1) T.push(['🎵', `${h}음원 차트 1위`, 'g']);
  return T;
}
// 기사 재료 (ui.js chartNewsHTML · newsHTML이 쓴다). main: 제목으로 세울 일 — 5관왕 이상 > 차트 1위에 처음 오름 > 3관왕 > 뒤늦은 첫 1위 > 연속 1위 > 큰 변동
function chartNewsN(s, d) {
  const e = d.e, bz = d.bz || null, nw = d.nw || {}, R = typeof liveRng === 'function' ? liveRng((d.nseed || 1) + 7) : Math.random;
  const main = nw.cr >= 5 ? 'cr' : nw.c1 ? 'c1' : nw.cr ? 'cr' : nw.fw != null ? 'fw' : nw.run ? 'run' : bz ? bz.k : 'run';
  const ag = chartNewsAg(s, e), tn = main === 'cr' || main === 'fw' ? 'win' : main === 'c1' || main === 'run' ? 'no1' : main === 's' ? 'star' : 'wom';
  // 댓글: 커뮤니티 글의 댓글 말투 그대로 (live.js CM_POST.chart). 큰 변동이 같이 난 달이면 그쪽 댓글도 섞는다
  const C = typeof CM_POST !== 'undefined' && CM_POST.chart ? CM_POST.chart.C : {}, t2 = bz ? (bz.k === 's' ? 'star' : 'wom') : '';
  const pool = (C[tn] || []).slice(), pool2 = t2 && t2 !== tn ? (C[t2] || []).slice() : [], cms = [];
  const take = (P, n) => { while (n-- > 0 && P.length) cms.push(P.splice(Math.floor(R() * P.length), 1)[0].split('{t}').join(e.title).split('{me}').join(e.who)); };
  take(pool, pool2.length ? 3 : 4); take(pool2, 2);
  const ts = chartNwToasts(e, nw, 1);
  if (bz) { const K = CHART_MK[bz.k] || CHART_MK.w; ts.push([K[0], `${K[1]} · 음원 차트 ${chartBzMove(bz)}`, 'g']); }
  return { who: chartNewsWho(s, e), solo: e.job === 'solo', job: e.job, t: e.title, e, bz, nw, main, wn: e.wn || 0, show: MSHOW_NM[Math.floor(R() * MSHOW_NM.length)], ag: ag[0], agW: ag[1], peak: e.best || 0, wins: 1, pl: d.pl || null, th: `「${e.title}」 소식`, ts, cms };
}
// 창 글 (그림 없이 읽을 때): 큰일을 한 줄로
function chartNewsText(d) {
  const e = d.e, L = chartNwToasts(e, d.nw, 1).map(x => x[1]);
  if (d.bz) L.push(chartBzText(e, d.bz));
  return `「${e.title}」: ${L.join(' · ')}`;
}
E({
  id: 'chart_news', cat: '음원 소식', title: (s, d) => `${d.e.who} 「${d.e.title}」 소식`, tag: 'career', keepPop: true,
  // 기사 씨앗(nseed)과 무대 사진(pl — 그 곡의 결과 카드로 만든다)은 창이 준비될 때 한 번 정해 사건에 붙여 둔다 (다시 그려도 같은 기사)
  init(s, d) {
    if (!d.e || !Array.isArray(d.e.wk) || (!d.bz && !d.nw)) { d.skip = true; return; }
    d.nseed = U.int(1, 2e9);
    const w = chartWork(s, d.e);
    d.pl = w && w.card && typeof plioSong === 'function' ? plioSong(s, { card: w.card, sc: d.e.sc }, d.e.job) : null;
  },
  html: (s, d) => typeof chartNewsHTML === 'function' ? chartNewsHTML(s, d, EVENTS.chart_news.news(s, d)) : '',
  news(s, d) {
    const N = chartNewsN(s, d);
    if (typeof chartNewsHead === 'function') { N.heads = chartNewsHead(N); N.body = pick => chartNewsBody(N, pick); } else { N.heads = [N.th]; N.body = [chartNewsText(d)]; }
    return N;
  },
  text: (s, d) => chartNewsText(d),
  plio: (s, d) => d.bz && d.bz.pl || d.nw && d.nw.pl || null,
  // 기록 줄은 달마다 남기는 음원 차트 줄(chart_wk)에 이미 있으니 이 창은 따로 남기지 않는다
  ch: () => [{ t: '확인', f: () => '' }],
});
function royaltyFromScore(sc, mult) { return Math.round(Math.pow(Math.max(0, sc - 42), 2.2) * 800 * mult); }
// 같은 곡에 가창·작곡처럼 여러 몫이 있으면 한 줄로 합친다. 매달 5%씩 줄고, 처음의 4% 밑으로는 안 떨어진다
function addCatalog(s, title, kind, sc, mult, job) {
  const m = royaltyFromScore(sc, mult);
  if (m <= 0) return 0;
  const c = s.catalog.find(x => x.title === title && s.t - x.t <= 3);
  if (c) { c.m += m; c.m0 += m; c.floor += Math.round(m * 0.04); if (!c.kind.split('·').includes(kind)) c.kind += '·' + kind; return m; }
  const j = job || EARN_JOB || null;
  s.catalog.push({ title, kind, m, m0: m, floor: Math.round(m * 0.04), t: s.t, job: j, co: ownCo(s, j) ? 1 : 0 });
  return m;
}
// 노래 한 곡의 성적 점수 (0~100). perf: 무대에 서는 사람들의 실력, q: 곡 완성도, fans: 지금 팬, tier: 회사 크기
function songScore(s, o) {
  // v237: o.job — 업계 냉대가 걸린 직업의 곡은 반응이 차갑다 (game.js coldSc)
  return U.clamp(o.perf * 0.5 + o.q * 0.35 + Math.log10(1 + o.fans) * 3.2 + (o.tier || 0) * 4 + (o.trend ? 5 : 0) + (o.bonus || 0) + U.normal(0, 7) + 4 - (o.job ? coldSc(s, o.job) : 0), 0, 100);
}
// 음악방송 1위 횟수 (v131): 곡 점수가 높아도 팬 투표가 받쳐 줘야 한다. 그룹 팬 2만 명 아래는 한 번까지, 10만 명 아래는 세 번까지
function showWins(sc, fans) { const w = sc >= 75 ? U.int(1, Math.max(1, Math.round((sc - 70) / 3))) : (sc >= 70 && U.chance(0.3) ? 1 : 0); return Math.min(w, fans < 2e4 ? 1 : fans < 1e5 ? 3 : 99); }
// 회사나 남이 써 준 곡의 완성도
function boughtQ(tier) { return 24 + tier * 7 + U.normal(0, 7); }

// ───── 곡 컨셉과 컨셉 숙련도 ─────
// 컨셉은 TRENDS(청량·강렬·큐티…)와 같은 목록이다. 해마다 유행 컨셉(s.trend)가 바뀌고, 그룹마다 대표 컨셉(sig)가 있다
// 내가 곡을 쓸 때 컨셉을 고른다. 같은 컨셉으로 많이 쓸수록 숙련도(0~100)가 올라 곡 완성도가 좋아진다
function cmGet(s, c) { return (s.cmast && s.cmast[c]) || 0; }
function cmGain(s, c, amt) { if (!c) return; s.cmast = s.cmast || {}; const m = cmGet(s, c); s.cmast[c] = Math.min(100, m + amt * (1 - m / 100) * (0.6 + me(s).tal.creative / 100)); }
function cmBonus(s, c) { return (cmGet(s, c) - 20) / 8; }
// v235: 같은 분위기를 연달아 내면 질린다. 네 번까지는 괜찮고, 다섯 번째부터 곡 점수가 크게 깎인다 (다섯 번째 -8 · 여섯 번째 -11 · 그 뒤 -14). 다른 분위기를 한 번 내면 처음부터 다시 센다
//   h = 곡을 내는 쪽 (아이돌은 그룹 t.g · 밴드는 t.b · 솔로는 t · 내 회사 그룹은 g). h.cRun = { c 분위기, n 연달아 낸 횟수 }. 회사가 정할 때는 질린 분위기를 피한다
const C_TIRE_N = 4, C_TIRE = [8, 11, 14];
function cRunN(h, c) { return h && h.cRun && c && h.cRun.c === c ? h.cRun.n : 0; }
function cTireB(h, c) { const n = cRunN(h, c); return n >= C_TIRE_N ? -C_TIRE[Math.min(C_TIRE.length - 1, n - C_TIRE_N)] : 0; }
function cRunAdd(h, c) { if (!h || !c) return; h.cRun = { c, n: cRunN(h, c) + 1 }; }
// v267: 내 밴드는 같은 분위기를 오래 이어 내면(네 번째 곡부터) 곡을 낼 때 질린 밴드 팬이 조금씩 떠난다 (v268: 내 아이돌 그룹 · 솔로도 같은 수치 · v269: 내 회사 그룹 · 레이블 음악가도 — company.js coAlbum. 남의 회사 그룹은 빼고) — 네 번째 0.2~0.4% · 다섯 번째 0.4~0.7% · 그 뒤 0.6~1% (다섯 번째부터는 곡 점수도 깎인다 — 큰 밴드는 둘이 겹쳐도 한 곡에 1~2%쯤)
//   사용자: "한 컨셉으로 오래 유지하면 조금씩만 줄도록 만들어줘. 크게 줄이면 음원이랑 합쳐져서 사달 날 수도 있겠다". n = 이번 곡 앞에 같은 분위기를 연달아 낸 횟수
const C_STALE = [[0.002, 0.004], [0.004, 0.007], [0.006, 0.01]];
function cStaleF(n) { const r = n >= C_TIRE_N - 1 ? C_STALE[Math.min(C_STALE.length - 1, n - C_TIRE_N + 1)] : null; return r ? U.fl(r[0], r[1]) : 0; }
function cTireH(h, c, mine) { const n = cRunN(h, c), band = mine != null ? !!mine : !!(h && h.part && h.my); return n >= C_TIRE_N ? ` · 같은 분위기만 ${n}번 연달아 냈다 (또 내면 질려 한다${band ? ' · 팬도 조금 빠진다' : ''})` : n === C_TIRE_N - 1 ? ` · 연달아 ${n + 1}번째 (${band ? '팬이 조금 빠진다 · 다음부터 더 질려 한다' : '다음부터는 질려 한다'})` : ''; } // v267: 내 밴드(t.b — 파트 칸이 있다)는 팬이 빠지는 것도 알린다 · v268 mine: 내 아이돌 그룹 · 솔로도 · v269 내 회사 그룹도
function cTireTi(h, c) { const n = cRunN(h, c); return n >= C_TIRE_N - 1 ? ` · 연달아 ${n + 1}번째` : ''; } // v269: 곡 고르는 표의 컨셉 칸 (그 곡을 타이틀로 내면 몇 번째인지 — 표가 넓어지지 않게 짧게, 뜻은 cTireNote)
function cTireNote(h, L) { const n = Math.max(0, ...(L || []).map(z => cRunN(h, z.c))); return n >= C_TIRE_N - 1 ? `\n\n'연달아'가 붙은 곡을 타이틀로 내면 같은 분위기에 질린 팬이 조금 빠진다${n >= C_TIRE_N ? ' · 사람들도 질려 해서 반응이 식는다' : ''}.` : ''; } // v269: 곡 고르는 창 글 (표에 '연달아'가 붙은 곡이 있을 때만)
function cTireF(tire) { return { z: tire / 4, g: ['같은 분위기인데도 여전히 좋다'], b: ['또 같은 분위기라 질린다', '이번에도 똑같은 느낌이다'] }; } // 곡 반응 카드에 넣는 줄 (늘 맨 뒤에 붙인다)
function cTireLog(s, h, c, who) { const n = cRunN(h, c); if (n >= C_TIRE_N) addLog(s, `${who || ''}같은 분위기의 곡이 ${n + 1}번째 이어져 사람들이 질려 했다.`, 'career'); }
function cHolderOf(s, d) { return d.cb === 'solo' || d.cb === 'soloT' ? s.tracks.solo : d.cb === 'band' || d.cb === 'bandT' || d.cb === 'bandQ' ? s.tracks.band.b : d.cb === 'coT' && typeof coGroup === 'function' ? coGroup(s, d.gid) : null; }
function cmLine(s) { const L = TRENDS.filter(c => cmGet(s, c) >= 1).sort((a, b) => cmGet(s, b) - cmGet(s, a)); return L.length ? L.map(c => `${c} ${Math.floor(cmGet(s, c))}`).join(' · ') : '아직 없음'; }
// 직업 창의 숙련도 막대: 1 이상인 컨셉과 지금 유행하는 컨셉 (높은 것부터)
function cmBars(s) { return TRENDS.filter(c => cmGet(s, c) >= 1 || c === s.trend).sort((a, b) => cmGet(s, b) - cmGet(s, a)).map(c => ({ n: c, v: cmGet(s, c), tag: c === s.trend ? '유행' : '' })); }
// 선택지 글자 안의 작은 막대 (5칸): 숙련도 52 → ▰▰▰▱▱
function gauge(v) { const n = Math.round(U.clamp(v, 0, 100) / 20); return '▰'.repeat(n) + '▱'.repeat(5 - n); }
// ───── 컨셉 궁합 (v97, 8-4 사용자 표) ─────
// 무대에 서는 사람들(ppl)의 재능 · 나이 · 랩을 본다. b: 곡 점수에 더하는 것, half: 나이와 안 맞아 반응이 반토막, rap: 판정에 넣을 평균 랩 레벨
// 재능: 평균이 50에서 벗어난 만큼 (하나면 1점에 0.2, 둘이면 0.1씩)
// 큐티 · 하이틴: 평균 나이 25세 이상이면 반토막. 그 아래에서도 어릴수록 조금 낫다 (21세 0, 17세 +4, 24세 −3)
// 레트로 (v98): 예술 감각 + 데뷔 연차 yrs. 오래 활동한 가수일수록 '추억' 반응이 조금 더 (4년 0, 6년 +1, 8년 +2, 10년부터 +3). 신인은 손해 없음
function pplAge(s, ppl) { return ppl.reduce((a, x) => a + (x.id === s.me ? age(s) : pAge(s, x)), 0) / ppl.length; }
function cFit(s, c, ppl, yrs) {
  const F = CONCEPT_FIT[c], R = { b: 0, half: false, rap: null, nost: 0 };
  if (!F || !ppl || !ppl.length) return R;
  if (F === 'young') { const A = pplAge(s, ppl); R.b = U.clamp(21 - A, -4, 4); R.half = A >= 25; }
  else if (F === 'rap') R.rap = ppl.reduce((a, x) => a + lv(x, 'rap'), 0) / ppl.length;
  else R.b = F.reduce((a, k) => a + (ppl.reduce((x, y) => x + (y.tal[k] || 50), 0) / ppl.length - 50) * 0.2, 0) / F.length;
  if (c === '레트로' && yrs) { R.nost = U.clamp((yrs - 4) * 0.5, 0, 3); R.b += R.nost; }
  return R;
}
// 가수 연차 (v98): 내가 가수로 무대에 선 개월 수 s.stageM (아이돌 데뷔 뒤 · 솔로 · 밴드 활동. 연습생과 밴드 멤버 모으기는 빼고, 한 달에 한 번만 센다)
function onStage(s) { const T = s.tracks; return !!(T.idol && T.idol.st === 'active') || ['solo', 'band'].some(k => T[k] && (T[k].st === 'indie' || T[k].st === 'signed')); }
// 예전 세이브: 솔로 · 밴드를 한 개월 수와 지금 아이돌 그룹의 데뷔 뒤 개월 수로 어림한다
function stageGuess(s) { const M = s.carM || {}, T = s.tracks; return (M.solo || 0) + (M.band || 0) + (T.idol && T.idol.st === 'active' ? T.idol.months || 0 : 0); }
function stageMonth(s) { if (s.stageM == null) s.stageM = stageGuess(s); if (onStage(s)) s.stageM++; }
function stageYrs(s) { return (s.stageM != null ? s.stageM : stageGuess(s)) / 12; }
// 반토막: 팬이 느는 반응이 반으로 줄 만큼 곡 점수를 깎는다 (점수 자체를 반으로 하면 팬이 크게 빠진다)
const C_HALF = 6;
function cScoreB(R) { return R.b - (R.half ? C_HALF : 0); }
// 힙합: 무대에 서는 사람의 랩을 실력에 보통으로 섞는다
function cPerf(perf, R) { return R.rap == null ? perf : jobMix([[perf, JS_], [R.rap, JM_]]); }
// 나이와 맞는 컨셉인가 (반토막이 아닌가). pad: 회사가 고를 때는 1살 여유를 둔다 (준비하는 사이 25세를 넘기지 않게)
function cAgeOK(s, ppl, c, pad = 0) { if (CONCEPT_FIT[c] !== 'young' || !ppl.length) return true; return pplAge(s, ppl) + pad < 25; }
function cNote(s, R, title) {
  if (R.half) addLog(s, `「${title}」 컨셉이 나이와 어울리지 않는다는 말이 많았다. 반응이 반토막 났다.`, 'bad');
  if (R.nost >= 2) addLog(s, `「${title}」 오래 활동한 가수의 레트로라 추억이 떠오른다는 반응이 많았다.`, 'good');
}
// '청량'이다 / '큐티'다 처럼 따옴표 낱말 뒤 '이다'
function qIda(w) { return `'${w}'` + josa(w, '이').slice(w.length) + '다'; }
function cTag(s, c, sig) { return sig && c === sig ? '그룹 대표 컨셉' : ''; }
// 컨셉 고르기 창. d.cb: 고른 뒤에 할 일(SONG_CB), d.what: 무엇을 쓰는지, d.sig: 어울리는 대표 컨셉
const SONG_CB = {};
function pickConcept(s, d) { if (s.pending) queueEv(s, 'song_concept', 0, d, true); else fireEvent(s, 'song_concept', d); return ''; }
// 그 곡으로 무대에 서는 사람들 (솔로 · 밴드 · 내 회사 그룹). 작곡가처럼 남에게 주는 곡은 모른다(null)
function cPplOf(s, d) { return d.cb === 'solo' || d.cb === 'soloT' ? [me(s)] : d.cb === 'band' || d.cb === 'bandT' || d.cb === 'bandQ' ? [me(s)].concat(bandMembers(s, s.tracks.band)) : d.cb === 'coT' && typeof coGroup === 'function' && coGroup(s, d.gid) ? coP(s, coGroup(s, d.gid).members) : null; }
E({
  id: 'song_concept', cat: '곡 작업', title: '어떤 컨셉으로 쓸까?', tag: 'career',
  cond: s => true,
  text: (s, d) => `${d.what} 컨셉을 정하자. 요즘 유행은 ${qIda(s.trend)}.${d.sig ? ` ${d.sigN || '우리'}의 대표 컨셉은 ${qIda(d.sig)}.` : ''}`,
  // v251: 인디 밴드의 곡은 큐티를 뺀다 (기획사 밴드는 그대로)
  ch: (s, d) => { const P = cPplOf(s, d), indie = ['band', 'bandT', 'bandQ'].includes(d.cb) && bandIndie(s); return TRENDS.filter(c => !(indie && c === '큐티')).map(c => ({ t: c, tr: c === s.trend, sig: !!d.sig && c === d.sig, h: `숙련도 ${gauge(cmGet(s, c))} ${Math.floor(cmGet(s, c))}${cTag(s, c, d.sig) ? ' · ' + cTag(s, c, d.sig) : ''}${d.cur === c ? ' · 지금 컨셉' : ''}${P && !cAgeOK(s, P, c) ? ' · 나이와 안 맞아 반응이 반토막' : ''}${cTireH(cHolderOf(s, d), c, true)}`, f: s => SONG_CB[d.cb](s, d, c) })); },
});
// 제목 짓기: 내가 저작권을 가진 창작물(내가 쓴 곡·가사·원고)은 제목을 직접 정한다. 처음에는 무작위로 추천한 제목이 들어 있다
// d: { cb: TITLE_CB 이름, title: 추천 제목, what: '○○의' (창 문장에 쓴다) } — 정한 제목은 d.title에 들어간 채로 TITLE_CB에 넘어간다
const TITLE_CB = {};
function askTitle(s, cb, d) { d.cb = cb; if (s.pending) queueEv(s, 'title_pick', 0, d, true); else fireEvent(s, 'title_pick', d); return ''; }
E({
  id: 'title_pick', cat: '제목 짓기', title: '제목 정하기', tag: 'career',
  cond: s => true,
  text: (s, d) => `${d.what} 제목을 정하자.`,
  form: (s, d) => [{ k: 'title', label: '제목', value: d.title, max: 24 }],
  submit(s, d, v) {
    const t = (v.title || '').trim().replace(/[「」]/g, '');
    if (!t) return { err: '제목은 비울 수 없어요' };
    d.title = t;
    return { log: TITLE_CB[d.cb](s, d) };
  },
});

const COMMENTS = {
  great: ['이번 노래 진짜 미쳤다', '1위 축하해!!', '무한 반복 중', '드디어 대중픽', '연말 무대 다 휩쓸자', '길거리에서 이 노래만 나온다'],
  good: ['수록곡까지 다 좋다', '컨셉 찰떡', '역주행 가자', '무대 보고 입덕함', '음색 미쳤다'],
  meh: ['타이틀 좀 아쉽다', '회사 일 좀 해라', '홍보가 너무 없어', '그래도 무대는 좋았어', '다음엔 더 잘될 거야'],
  bad: ['이번엔 좀...', '컨셉 누가 정했냐', '팬들만 듣는 노래', '다음엔 잘하자', '노래는 좋은데 왜 안 뜨지'],
};
const NICK_COMMENTS = {
  great: ['{n} 오늘도 미쳤다', '우리 {n} 1위 축하해', '{n} 없으면 못 살아'],
  good: ['{n} 파트 너무 좋아', '{n} 표정 뭐야', '{n} 많이 늘었다'],
  meh: ['{n} 분량 더 줘라', '{n}만 보고 산다', '{n} 고생했어'],
  bad: ['그래도 {n} 최고였어', '{n} 울지 마', '{n} 다음엔 꼭 잘될 거야'],
};
// ───── 정산서 (v118 UI C2) ─────
// 돈이 걸린 결과마다 표로: 받은 돈 → 회사 몫 → 밴드 · 그룹 몫 → 다른 멤버 몫 → 내 몫. 내 몫에서 갚을 비용(t.debt)을 먼저 갚는다
// 가장 최근 정산서를 t.lastBill과 s.bills[돈 이름]에 둔다 (결과 창의 '🧾 정산서', 재정 창의 수입 줄에서 다시 본다)
const BILL_WHAT = { '공연 정산': '공연 수익', '공연 수입': '공연 수익', '앨범·음원 정산': '앨범 · 음원 매출', '음반·음원 정산': '음반 · 음원 매출', '페스티벌 출연료': '출연료', '행사·광고·콘서트': '행사 · 광고 · 콘서트 매출' };
function billRows(o) {
  const n = Math.max(1, o.n || 1), cut = o.cut || 0, team = o.rev * (1 - cut), R = [[BILL_WHAT[o.what] || o.what, o.rev]];
  if (cut > 0) R.push([`${o.lb ? '레이블' : '회사'} 몫 (${Math.round(cut * 100)}%)`, -o.rev * cut], '-', [n > 1 ? `${o.team || '팀'} 몫` : '내 몫', team, n > 1 ? 0 : 1]);
  if (n > 1) R.push([`다른 멤버 몫 (${n - 1}명)`, -team * (n - 1) / n], '-', [`내 몫 (${n}명 중 1명)`, team / n, 1]);
  return R;
}
function billPay(s, o) {
  // v237: 업계 냉대가 걸린 직업은 들어오는 돈부터 적다 (정산서에도 줄어든 돈으로 적힌다)
  if (o.job && coldK(s, o.job)) o = Object.assign({}, o, { rev: Math.round(o.rev * coldPayM(s, o.job)) });
  // v261: 내 레이블 소속 밴드가 받은 돈은 레이블 몫(LB_CUT_MY)을 먼저 떼어 레이블 자본금에 넣고, 나머지를 멤버끼리 나눈다 (회사 소속 정산 · 이미 몫을 정해 온 정산은 그대로)
  if (o.job === 'band' && !o.t && !(o.cut > 0) && bandLb(s)) o = Object.assign({}, o, { cut: LB_CUT_MY, lb: 1 });
  if (o.lb && o.cut > 0) lbIn(s, o.rev * o.cut, '밴드 레이블 몫');
  const R = billRows(o), mine = Math.max(0, R[R.length - 1][1]), t = o.t;
  let share = mine, pay = 0;
  if (t && t.debt > 0 && share > 0) { pay = Math.min(t.debt, share); t.debt -= pay; share -= pay; }
  // 비용을 한 번 다 갚은 뒤(firstPay)에는 '빚을 갚았다'가 아니라 이번 비용을 제외했다고만 쓴다 (v124)
  const done = !!t && !!t.firstPay, cn = o.costN || '제작 비용';
  const note = !pay ? '' : done ? (share > 0 ? `${cn} ${fmtBill(pay)}을 제외한 ${fmtBill(share)}이 정산됐다.` : `내 몫 ${fmtBill(mine)}은 모두 ${cn}에 들어갔다. 다음 정산에서 제외할 비용 ${fmtWon(t.debt)}.`) : share > 0 ? `내 몫 ${fmtBill(mine)} 중 ${fmtBill(pay)}은 남은 비용을 갚는 데 들어갔다. 이걸로 비용을 다 갚았다.` : `내 몫 ${fmtBill(mine)}은 ${o.costN || '제작 비용'}을 갚는 데 들어갔다. 남은 비용 ${fmtWon(t.debt)}.`;
  const bill = { t: o.title || o.what, rows: R, note, px: PX }; // v257: px — 만든 때의 물가 지수
  if (t) t.lastBill = bill;
  (s.bills = s.bills || {})[o.what] = bill;
  if (share > 0) earn(s, share, o.what, o.job);
  // v259: 같이 나눠 받는 멤버들에게도 각자 몫을 적는다 (나와 같은 몫 — 갚을 비용을 뗀 뒤라, 비용에 다 들어갔으면 0원. person.js ernAdd)
  if ((o.n || 1) > 1) for (const m of billMates(s, o)) ernAdd(s, m, share);
  return { share, pay, mine, bill };
}
// 이 정산을 나와 같이 나눠 받는 사람들 (v259). o.who가 있으면 그 사람들 (일부만 나간 스케줄 · 프로젝트 그룹), 없으면 밴드 멤버 전원 · 그룹 멤버
function billMates(s, o) {
  if (o.who) return o.who;
  if (o.job === 'band') { const t = s.tracks.band; return t && t.b ? bandMembers(s, t) : []; }
  if (o.job === 'idol') { const t = s.tracks.idol; return t && t.g ? t.g.members.map(id => s.people[id]).filter(Boolean).slice(0, o.n - 1) : []; }
  return [];
}
// 밴드 멤버 모두가 나와 같은 돈을 받았다 (v259 — 정산서를 거치지 않는 돈: 인디 공연 수입 · 버스킹 · 계약금)
function bandMatesEarn(s, t, v) { if (t && t.b && v > 0) for (const m of bandMembers(s, t)) ernAdd(s, m, v); }
// 정산서 숫자: 1억 원 밑은 만 원 아래 한 자리까지 (38.6만 원)
// v257: 물가 지수 p를 곱해서 (안 주면 지금 물가). 정산서 · 곡 카드는 만든 때의 지수(px)를 함께 적어 둔다
function fmtBill(v, p) { p = p > 0 ? p : PX; const a = Math.abs(v) * p, m = Math.round(a / 1e3) / 10; return a >= 1e8 ? fmtWonP(Math.abs(v), p) : `${m.toLocaleString()}만 원`; }
// 연습생 · 제작 비용을 다 갚은 순간 (v118 UI C4): 기분 좋은 순간이라 창으로
function debtClear(s, k, t) {
  milestone(s, k === 'solo' ? `${age(s)}세에 연습생 시절 비용을 다 갚았다.` : `${age(s)}세에 처음으로 ${k === 'band' ? '밴드' : '그룹'} 정산을 받았다.`);
  queueEv(s, 'debt_clear', 0, { fromTr: k !== 'band' || !!t.fromTr, solo: k === 'solo' }, true);
}
E({
  id: 'debt_clear', cat: '정산', title: '비용을 다 갚았다!', tag: 'career', keepPop: true,
  text: (s, d) => d.solo ? '연습생 시절 비용을 다 갚았다. 이제부터는 음반 · 음원 정산금이 내 손에 들어온다!' : `${d.fromTr ? '연습생 시절 비용과 ' : ''}앨범 제작비를 다 갚았다. 이제부터는 정산금이 내 손에 들어온다!`,
  ch: (s, d) => [{ t: '드디어!', f: () => d.solo ? '연습생 시절 비용을 다 갚았다. 이제부터 음반 · 음원 정산이 들어온다!' : `${d.fromTr ? '연습생 시절 비용과 ' : ''}앨범 제작비를 다 갚았다. 이제부터 정산이 들어온다!` }],
});

// ───── 유행을 바꾼 곡 (v165) ─────
// 유행이 아닌 컨셉으로 낸 내 그룹 곡(내 회사 그룹 포함)이 차트 최고 1위 + 음악방송 1위 6회 이상이면, 그 컨셉이 새 유행이 될 수 있다
// v166: 확률은 6회에 50%, 6회를 넘는 1위 한 번마다 8%씩 (9회 74% · 12회 98%). v167: 솔로도 음악방송에 나가서 해당된다. 밴드는 해당 없음
// 한 번 바뀌면 2년 동안은 다시 일어나지 않고, 1년 동안은 유행이 저절로 바뀌지 않는다 (s.trendLock)
// v276: 내 아이돌 그룹 · 솔로 곡은 발매 때가 아니라 음악방송 활동이 끝나는 넷째 주에 굴린다 (chartMonth — 그때까지의 차트 최고 순위와 1위 횟수로). 내 회사 그룹 곡은 예전처럼 발매 때
function hitTrendP(peak, wins) { return peak === 1 && wins >= 6 ? Math.min(1, 0.5 + 0.08 * (wins - 6)) : 0; }
function hitTrend(s, c, peak, wins) {
  if (!c || c === s.trend || !TRENDS.includes(c) || (s.cd.hitTr || 0) > s.t) return false;
  const p = hitTrendP(peak, wins || 0);
  return p > 0 && U.chance(p);
}
function hitTrendGo(s, c, title, by) {
  const old = s.trend;
  s.trend = c; s.trendLock = s.t + 12; s.cd.hitTr = s.t + 24;
  queueEv(s, 'trend_hit', 0, { c, old, title, by }, true);
}
E({
  id: 'trend_hit', cat: '음원 성적', title: '유행을 바꾼 곡', tag: 'career', keepPop: true,
  text: (s, d) => `${d.by}의 ${josa(`「${d.title}」`, '이가')} 크게 히트하면서 차트 판도가 바뀌었다.\n\n요즘 차트에는 '${d.c}' 컨셉 곡이 쏟아지고, 다른 기획사들도 앞다투어 '${d.c}' 컨셉 앨범을 준비한다고 한다. 얼마 전까지 유행이던 '${d.old}' 컨셉은 한물간 분위기다.\n\n'${d.c}' 유행을 연 사람들로 이름이 오르내린다.`,
  ch: (s, d) => [{ t: '확인', f: s => { cmGain(s, d.c, 6); return `${josa(`「${d.title}」`, '이가')} 유행을 바꿨다. 요즘 유행은 '${d.c}' 컨셉이다.` + fx(s, { fame: 3, rep: 1 }); } }],
});

// ───── 곡 발매 결과 카드 (v118 UI C1) ─────
// 결과 창 맨 위 카드: 제목 · 최고 순위 · 팬 변화 · 듣는 사람 반응 3줄 · 지난 곡과 비교 · 정산서. s.works의 card로 남아 작품 탭 · 요약 창에서 다시 본다
// 반응 3줄: 점수에 들어간 것 중 가장 좋은 것, 가장 아쉬운 것, 그 밖 하나를 사람 말로. 숫자 · 강점 / 약점 표시는 없고 순서도 섞는다
// 반응 재료: z(좋을수록 큼, 대략 -1~1), g(좋을 때 말), b(아쉬울 때 말)
const RX = {
  q: q => ({ z: (q - 40) / 15, g: ['멜로디가 귀에 착 감긴다', '후렴이 하루 종일 맴돈다', '훅이 귀에 확 꽂힌다', '사운드가 꽤 탄탄하게 잘 잡혔다', '멜로디 전개가 매끄럽게 이어진다', '한 번만 들어도 포인트가 확실하다'], b: ['곡이 조금 밋밋하다', '어디서 들어 본 듯한 곡이다', '인상 남는 구간이 딱히 없다', '멜로디가 귀에 잘 안 남는다', '편곡이 좀 헐겁게 느껴진다', '끝까지 들어도 심심한 편이다'] }),
  // 팬: 팬이 많을수록 좋게 보지만, 이번에 팬이 오히려 줄었으면 늘 아쉬운 쪽
  fans: (f, gain) => gain < 0 ? { k: 'fans', z: -0.6, g: ['그래도 남은 팬들은 끝까지 들어 준다'], b: ['팬들 반응도 예전 같지 않다', '기존 팬들도 고개를 갸웃한다', '예전처럼 뜨겁게 반응하는 팬이 줄었다', '팬들 사이에서도 화력이 예전만 못하다'] } : { k: 'fans', z: (Math.log10(1 + f) - 4) / 1.2, g: ['기다리던 팬들이 바로 반응했다', '나오자마자 팬들이 여기저기 퍼 날랐다', '발매 소식에 팬들이 벌써 들썩인다', '팬덤 화력이 대단하다', '팬들이 추천 글마다 이 곡을 올린다', '응원하는 목소리가 크다'], b: ['아직 아는 사람이 적다', '들어 볼 사람한테까지 닿지를 않는다', '팬층이 아직 두텁지 못하다', '열성적으로 밀어주는 팬이 적다'] },
  // v165: fresh면 유행이 아니던 곡이 크게 떠서 유행을 바꾼 것. '결이 다르다' 대신 신선하다는 말
  trend: (on, fresh) => fresh ? { z: 0.8, g: ['요즘 이런 노래가 없었는데 신선하다', '다들 비슷한 노래만 낼 때 혼자 튄다', '처음 듣는 느낌인데 자꾸 생각난다'], b: ['요즘 이런 노래가 없었는데 신선하다'] } : { z: on ? 0.7 : -0.5, g: ['요즘 듣는 노래랑 결이 맞는다', '요즘 차트 분위기에 딱 맞는다', '지금 듣기 좋은 감성을 잘 잡았다', '요즘 많이 찾는 스타일을 잘 살렸다', '지금 유행하는 사운드와 잘 어울린다'], b: ['요즘 듣는 노래랑은 결이 다르다', '요즘 유행하는 흐름과는 거리가 있다', '몇 년 전 스타일을 그대로 가져온 것 같다', '지금 대중 취향과는 살짝 빗나갔다', '요즘 분위기에는 다소 올드하게 들린다'] },
  tw: tw => ({ z: (tw - 50) / 40, g: ['합이 착착 맞는다', '서로 숨소리까지 맞춘 느낌이다', '각자 파트가 자연스럽게 어우러진다', '팀 호흡이 한 몸처럼 잘 맞는다', '주고받는 호흡에서 내공이 느껴진다', '멤버들 음색 조합이 참 좋다'], b: ['합이 조금 어긋난다', '각자 따로 노는 느낌이다', '멤버 간 균형이 잘 안 맞는다', '파트 연결이 매끄럽지 못하다', '팀으로 모였을 때 시너지가 약하다', '호흡이 군데군데 어긋난다'] }),
  cf: b => ({ z: b / 4, g: ['컨셉이 잘 어울린다', '이번 컨셉을 찰떡처럼 소화했다', '분위기와 이미지가 잘 맞아떨어진다', '곡 색깔이랑 매력이 딱 맞는다', '잡은 컨셉에 설득력이 있다'], b: ['컨셉이 안 맞는 것 같다', '컨셉이 억지스럽게 입혀진 느낌이다', '컨셉이 이미지에 잘 안 녹아들었다', '어색한 옷을 입은 것처럼 겉돈다', '컨셉 소화력이 좀 부족하다'] }),
  promo: tier => ({ z: (tier - 1.2) / 1.2, g: ['홍보가 제대로 됐다', '홍보에 공을 많이 들였다', '발매 전부터 기대감을 잘 끌어올렸다', '발매 전부터 광고가 자주 보였다', '홍보 타이밍을 아주 잘 잡았다'], b: ['어디서 나왔는지 모르는 사람이 많다', '신곡이 나왔는데 조용히 묻히는 느낌이다', '알리는 데 힘을 거의 못 쓴 것 같다', '홍보가 부족해서 존재감이 약하다', '관심 있는 사람만 겨우 찾아서 들었다'] }),
};
// v260: 차트 30위 안에 든 곡에는 '홍보 부족' 쓴소리를 달지 않는다 — 인디(회사 홍보 없음)나 작은 회사 곡은 묻힌 곡에만 (1위 인디 곡에 '관심 있는 사람만 겨우 찾아서 들었음'이 달렸다). 홍보 칭찬은 그대로
function rxPromo(tier, indie, peak) { const r = RX.promo(indie ? 0 : tier || 0); return peak && peak <= 30 && r.z < 0 ? null : r; }
// 평가 색 표시 (v132): 좋은 평은 초록, 나쁜 평은 빨강, 애매한 평은 표시 없이 검정. 화면(ui.js evCol · rich)이 색으로 바꾼다. 기록에 넣을 때는 evPlain으로 뗀다
function evG(x) { return '\u0005' + x + '\u0007'; }
function evB(x) { return '\u0006' + x + '\u0007'; }
function evPlain(x) { return String(x).replace(/[\u0005\u0006\u0007]/g, ''); }
// ───── v251: 곡 · 앨범의 완성도 단계 — 댓글이 단계마다 다르다 ─────
// 완성도 = 곡 점수에서 팬 몫을 뺀 것 (songScore의 팬 항 log10(1 + 팬) × 3.2). 무대 실력 · 곡 · 유행 · 컨셉 궁합 · 회사의 손길만 남는다.
//   팬이 많으면 순위는 오르지만(chartRank의 팬덤 스트리밍) 댓글은 곡을 따라간다 — 팬이 많아도 완성도가 낮으면 실망 댓글이 달린다
// 단계: 4 명반 · 3 좋음 · 2 무난 · 1 아쉬움 · 0 혹평. SQ_CUT = [아쉬움 · 무난 · 좋음 · 명반]이 시작되는 완성도
//   실력 50 · 곡 45쯤인 평범한 곡이 46쯤(무난 36~50 안)이고, 14점마다 한 단계다. 혹평은 실력도 곡도 한참 모자란 곡(실력 30 · 곡 20 아래)에만 붙는다
//   자동 플레이(곡 6,900개)에서 소형 기획사 소속의 둘째 곡부터 — 아이돌: 혹평 1 · 아쉬움 13 · 무난 43 · 좋음 35 · 명반 8%, 밴드: 0 · 10 · 45 · 38 · 7%, 솔로: 4 · 33 · 47 · 14 · 1%
//   인디는 회사의 손길이 없어 한 단계쯤 낮고(인디 밴드 13 · 39 · 40 · 8 · 0%), 대형 기획사는 절반 넘게 명반이다
const SQ_CUT = [22, 36, 50, 64];
function songQual(sc, fans) { return sc - Math.log10(1 + Math.max(0, fans || 0)) * 3.2; }
function songTier(ql) { return SQ_CUT.filter(c => ql >= c).length; }
// 단계 댓글. 좋은 말 · 나쁜 말의 비율도 단계마다 다르다 (아래 songReact). 화면에는 커뮤니티 말투로 바뀌어 나온다 (ui.js CM_TONE)
const SQ_SAY = [
  ['이걸 왜 냈는지 모르겠다', '한 번 듣고 껐다', '준비가 덜 된 채로 나왔다', '다음에는 제대로 준비해서 나왔으면 한다', '끝까지 다 듣기가 고역이다', '듣는 내내 지루했다', '중간에 끄고 다른 노래를 틀었다', '여러 번 들어 봐도 정이 안 간다', '어디 하나 건질 구석이 없다', '역대급으로 실망스러운 곡이다'],
  ['기대에는 못 미친다', '듣다가 중간에 넘기게 된다', '뭔가 하나가 빠진 느낌이다', '공들인 티가 잘 안 난다', '나쁘진 않은데 손이 잘 안 간다', '한 번 듣고 나면 다시 안 찾게 된다', '마무리가 덜 된 느낌이다', '듣고 나서 남는 게 별로 없다', '전체적으로 힘이 좀 빠져 있다', '금방 질릴 것 같은 구성이다'],
  ['무난하게 들을 만하다', '나쁘지는 않은데 기억에 남지는 않는다', '몇 번 듣고 말 것 같다', '딱 평범한 곡이다', '크게 모난 곳 없이 무난하다', '틀어 놓으면 적당히 들을 만하다', '호불호 없이 편하게 넘길 수 있다', '특별하진 않아도 나쁘지 않다', '가볍게 한 번씩 듣기 좋다', '평타는 충분히 치는 곡이다'],
  ['곡이 잘 뽑혔다', '들을수록 좋아진다', '기대한 만큼 나왔다', '출근길에 계속 듣게 된다', '재생 목록에 바로 넣어 뒀다', '들을 때마다 기분이 좋아진다', '꽤 신경 써서 만든 티가 난다', '요즘 자주 돌려 듣는 곡이 됐다', '완성도가 안정적이라 믿고 들을 만하다', '주변 사람한테도 추천할 만하다'],
  ['올해 들은 노래 중에 제일 좋다', '처음부터 끝까지 흠잡을 데가 없다', '몇 년 뒤에도 찾아 들을 곡이다', '이 곡으로 완전히 다시 봤다', '한 번 틀면 멈출 수가 없다', '단번에 대표곡으로 자리 잡을 만하다', '들을 때마다 소름이 돋는다', '시간 지나서 들으면 더 좋을 명곡이다', '이 정도면 누구한테나 자신 있게 권한다', '퀄리티가 한 차원 다르게 느껴진다', '나올 수 있는 최선의 결과가 나왔다'],
];
// 앨범(아이돌 · 내 회사 그룹 · 프로젝트 그룹)에만 섞이는 말
const SQ_ALB = [['앨범을 끝까지 듣기가 힘들다'], ['수록곡은 손이 안 간다'], ['타이틀곡만 몇 번 들었다'], ['수록곡도 들을 만하다'], ['수록곡까지 버릴 곡이 없다']];
// 팬이 많은데(SQ_BIG 3만 명부터 — 발매 날 팬들이 댓글 창을 채울 만한 크기) 완성도가 낮을 때: 팬들의 실망
const SQ_BIG = 3e4, SQ_FAN = [['팬들도 이번에는 편을 못 든다', '이름값만 믿고 낸 곡 같다'], ['팬인데도 이번 곡은 아쉽다', '팬이라서 더 아쉽다']];
// 단계마다: [단계 댓글 수, 좋은 점 줄 수, 그 줄이 나올 z 바닥, 나쁜 점 줄 수, 그 줄이 나올 z 천장]
//   명반은 좋은 말 넷에 큰 흠(z -0.5 아래)이 있을 때만 쓴소리 하나, 혹평은 그 거꾸로. 무난은 예전처럼 가장 좋은 점 · 가장 아쉬운 점 · 그 밖 하나에 단계 댓글 하나를 더한다
const SQ_MIX = [[2, 1, 0.5, 2, 0], [1, 1, 0.25, 2, 0], [1, 1, -9, 1, 9], [1, 2, 0, 1, -0.25], [2, 2, 0, 1, -0.5]];
// tq(완성도 단계)가 없으면 예전 방식 그대로 석 줄 (사내 데뷔평가의 객석 반응 · 예전 세이브)
function songReact(F, tq, o) {
  F = F.filter(f => f && isFinite(f.z));
  if (tq == null) {
    if (!F.length) return [];
    const S = F.slice().sort((a, b) => b.z - a.z), say = f => { const x = `"${U.pick(f.z >= 0 ? f.g : f.b)}"`; return f.z >= 0.25 ? evG(x) : f.z <= -0.25 ? evB(x) : x; };
    const L = [say(S[0])];
    if (S.length > 1) L.push(say(S[S.length - 1]));
    if (S.length > 2) L.push(say(U.pick(S.slice(1, -1))));
    return U.shuffle(L);
  }
  o = o || {};
  const [nT, nG, gMin, nB, bMax] = SQ_MIX[tq], S = F.slice().sort((a, b) => b.z - a.z), seen = new Set(), col = x => tq >= 3 ? evG(x) : tq <= 1 ? evB(x) : x;
  // 한 창에 같은 말이 두 번 나오지 않게, 쓴 말은 다시 고르지 않는다
  // v258: 요즘 단 댓글(s.rU, 최근 30줄)은 다른 곡에서 되도록 다시 쓰지 않는다 (쓴소리 s.hU처럼 — 예전엔 '키보드 연주가 귀에 확 들어온다'가 곡마다 달렸다). 다 썼으면 가장 오래전에 쓴 말
  const RU = NAME_S ? (NAME_S.rU = NAME_S.rU || []) : [], old = x => RU.includes(x);
  const take = pool => { const P = pool.filter(x => !seen.has(x)); if (!P.length) return ''; const P2 = P.filter(x => !old(x)), x = P2.length ? U.pick(P2) : P.reduce((m, y) => RU.lastIndexOf(y) < RU.lastIndexOf(m) ? y : m); seen.add(x); if (NAME_S) { RU.push(x); while (RU.length > 30) RU.shift(); } return `"${x}"`; };
  // 아직 안 쓴 말이 남은 재료부터 (같은 순서 안에서는 좋은 것 · 아쉬운 것 순서 그대로)
  //   좋은 재료(z ≥ 0)와 아쉬운 재료(z < 0)는 섞지 않는다 — 아쉬운 점 자리에 칭찬이 들어가지 않게 (같은 쪽 안에서만 순서를 바꾼다)
  const fresh = f => (f.z >= 0 ? f.g : f.b).some(x => !seen.has(x) && !old(x)), fo = L => L.filter(fresh).concat(L.filter(f => !fresh(f))), fFirst = L => { const P = L.filter(f => f.z >= 0), N = L.filter(f => f.z < 0); return L.length && L[0].z < 0 ? fo(N).concat(fo(P)) : fo(P).concat(fo(N)); };
  const fsay = f => { const x = take(f.z >= 0 ? f.g : f.b); return !x ? '' : f.z >= 0.25 ? evG(x) : f.z <= -0.25 ? evB(x) : x; };
  const big = tq <= 1 && o.big, pool = SQ_SAY[tq].concat(o.alb ? SQ_ALB[tq] : []), T = [], R = [], usedF = new Set();
  // 단계 댓글: 팬이 많은데 완성도가 낮으면 첫 줄은 팬들의 실망
  if (big) T.push(col(take(SQ_FAN[tq])));
  while (T.length < nT) { const x = take(pool); if (!x) break; T.push(col(x)); }
  // 좋은 점: 가장 좋은 것부터. 완성도가 낮은데 팬이 많을 때는 '팬들이 바로 반응했다' 같은 말을 넣지 않는다 (바로 위의 실망 댓글과 어긋난다)
  for (const f of fFirst(S)) { if (R.length >= nG) break; if (f.z < gMin || (big && f.k === 'fans' && f.z >= 0)) continue; const x = fsay(f); if (x) { R.push(x); usedF.add(f); } }
  // 나쁜 점: 가장 아쉬운 것부터 (v258: 쓴소리만 나오는 단계(bMax 0 아래)에는 z가 딱 0인 재료를 넣지 않는다 — 그 재료는 칭찬 줄이 나온다)
  let b = 0;
  for (const f of fFirst(S.slice().reverse())) { if (b >= nB) break; if (usedF.has(f) || f.z > bMax || (bMax <= 0 && f.z >= 0)) continue; const x = fsay(f); if (x) { R.push(x); usedF.add(f); b++; } }
  // 무난: 예전처럼 그 밖의 것 하나를 더한다
  if (tq === 2) { const M = S.filter(f => !usedF.has(f)), M2 = M.filter(fresh); if (M.length) { const x = fsay(U.pick(M2.length ? M2 : M)); if (x) R.push(x); } }
  // 짚을 점이 모자라면(석 줄이 안 되면) 단계 댓글로 채운다
  while (T.length + R.length < 3) { const x = take(pool); if (!x) break; T.push(col(x)); }
  // 첫 줄은 늘 단계 댓글 (영상 댓글 맨 위에 올라간다 — live.js plioSong), 나머지는 섞는다
  return T.slice(0, 1).concat(U.shuffle(T.slice(1).concat(R)));
}
// 쓴소리 한 줄 (댓글 모니터링에서 '쓴소리까지 다 본다'를 고르면 카드에 더해진다)
// 위 반응에 이미 나온 말은 다시 쓰지 않는다 (남은 말이 없으면 쓴소리만)
// v252: 처지에 맞는 것만 — 의상 · 뮤비는 회사가 있을 때(CO), '거품'은 이름이 알려졌을 때(팬 SQ_BIG부터 또는 30위 안, BIG), 혼자 내는 인디(내 회사 소속도 아님)가 아직 덜 알려졌을 때(팬 1만 명 아래)는 녹음 이야기(IN)
const HARSH_NIT = ['노래는 좋은데 라이브가 좀 심하지 않음?', '음원이랑 무대랑 왜 이렇게 다름', '표정 어색한 거 나만 느낌?', '가사가 하나도 안 들리는데 나만 그럼?', '고음 올라갈 때마다 좀 불안함', '발음이 뭉개져서 자막 봐야 알겠음', '창법이 너무 느끼한 거 아님?', '숨소리까지 너무 크게 들어간 듯', '감정 과잉이라 듣기 좀 부담스러움', '무대 위에서 시선 처리가 왜 저렇게 어색함?'], HARSH_NIT_CO = ['이번 의상 누가 골랐냐', '뮤비에 돈 안 쓴 티 난다', '스타일리스트랑 싸웠나 머리 모양이 왜 저럼', '뮤비 색감이 너무 촌스러워서 못 보겠음', '티저가 너무 성의 없어 보였음', '의상이 컨셉이랑 하나도 안 어울림'], HARSH_NIT_BIG = ['솔직히 거품 아님?', '이름값에 비하면 너무 성의 없는 거 아님?', '유명한 거 빼면 남는 게 별로 없음', '이름값으로 대충 내는 느낌임', '솔직히 실력보다 띄워 주는 게 큰 듯'], HARSH_NIT_IN = ['녹음이 너무 먹먹하게 들림', '소리가 다 뭉개져서 뭐라는지 모르겠음', '아직 아마추어 티가 난다', '반주 소리만 크고 보컬은 다 묻히네', '집에서 마이크 대충 놓고 녹음한 티 남', '믹싱이 거칠어서 이어폰으로 듣기 힘듦'], HARSH_NIT_D = ['댄스 연습은 더 해야 될 듯 ㅋㅋ', '춤선이 좀 아쉽네', '안무가 너무 대충 짠 티 나는데?', '한 박자씩 계속 밀리는 거 보임', '동작이 작아서 무대가 텅 비어 보임'];
// v256: 꼬리말도 늘렸다 · 요즘 단 쓴소리(s.hU, 최근 12줄)는 다른 곡에서 되도록 다시 쓰지 않는다 (예전엔 '어디서 들어 본 듯한 곡이다. 솔직히 좀 아쉽다'가 두 곡에 똑같이)
const HARSH_TAIL = ['솔직히 좀 아쉬움', '이번 건 그냥 넘길게', '저번 곡이 더 낫지 않음?', '다음 거나 기다려 봐야겠음', '기대가 커서 그런지 더 아쉽네', '이번 활동은 좀 힘이 빠지는 듯', '나만 별로라고 느끼는 건 아닐 듯'];
function songHarsh(F, used, o) { const S0 = typeof NAME_S !== 'undefined' && NAME_S ? NAME_S : null, R0 = S0 ? (S0.hU = S0.hU || []) : [], hFresh = L => { const L2 = L.filter(x => !R0.includes(x)); return L2.length ? L2 : L; }, keep = x => { if (S0) { R0.push(x); while (R0.length > 12) R0.shift(); } return x; }; o = o || {}; const known = (o.fq || 0) >= SQ_BIG || !!o.peak && o.peak <= 30; const f = F.filter(f => f && isFinite(f.z)).sort((a, b) => a.z - b.z)[0], tail = U.pick(hFresh(HARSH_TAIL)); const seen = (used || []).map(evPlain), left = f ? f.b.filter(x => !seen.includes(`"${x}"`)) : [];
  // v219: 절반은 트집 잡는 댓글 (곡이 잘돼도 달린다)
  if (!left.length || U.chance(0.5)) return `"${keep(U.pick(hFresh(HARSH_NIT.concat(!o.indie ? HARSH_NIT_CO : (o.fq || 0) < 1e4 && !known ? HARSH_NIT_IN : [], known ? HARSH_NIT_BIG : [], o.dance ? HARSH_NIT_D : []))))}"`;
  keep(tail); return `"${keep(U.pick(hFresh(left)))}. ${tail}"`; }
// 지난 곡과 비교 (o.prevSc에 이번 점수를 남긴다)
function songCmp(o, sc) { const p = o.prevSc; o.prevSc = sc; return p == null ? '' : sc - p >= 4 ? '저번보다 반응이 낫다' : sc - p <= -4 ? '저번보다 반응이 아쉽다' : '저번과 반응이 비슷하다'; }
// v251: o.fq — 발매 전 팬 수 (곡 점수에 들어간 값). 주면 완성도 단계(card.tq)를 매겨 단계에 맞는 댓글을 만든다. o.alb — 앨범이면 수록곡 이야기도 섞는다
function songCardMake(o, F, sc, prevHolder) { const tq = o.fq != null ? songTier(songQual(sc, o.fq)) : null, L = songReact(F, tq, { alb: !!o.alb, big: (o.fq || 0) >= SQ_BIG }); const c = { t: o.t, by: o.by || '', peak: o.peak || 0, wins: o.wins || 0, fans: o.fans || [], lines: L, cmp: songCmp(prevHolder, sc), harsh: songHarsh(F, L, o), bill: o.bill || null, pay: o.pay != null ? Math.round(o.pay) : null, px: PX }; if (tq != null) c.tq = tq; return c; } // v257: px — 만든 때의 물가 지수 (정산 금액을 그때 돈으로 보여 준다)
// 카드가 있는 결과 창 (v119): html이 있으면 창에 본문(text)이 안 나오므로 본문을 카드 위에 붙인다 (v118에서 본문이 빠져 있었다)
function cardText(s, d) { const p = s.pending, ev = p && p.d === d ? EVENTS[p.id] : null; return ev && typeof rich === 'function' ? `<div class="m-text">${rich(ev.text(s, d))}</div>` : ''; }
// 결과 창 선택지: 댓글 모니터링
// 쓴소리까지 다 보면 (v131): 스트레스가 크게 오르고(예전의 7~8배), 대신 절반 확률로 그 직업의 대표 특기가 1레벨 오른다
function harshGain(s, job) {
  const c = CAREERS[job], k = c && c.mainSk ? c.mainSk(s, s.tracks[job]) : null, p = me(s);
  if (!k || !has(p, k) || !U.chance(0.5)) return '';
  const sk = p.sk[k]; sk.lv = Math.min(100, sk.lv + 1); sk.best = Math.max(sk.best || 0, sk.lv); sk.pot = Math.max(sk.pot || 0, sk.lv); sk.last = s.t;
  return ` 아픈 말을 곱씹으며 연습했다. (${SKILLS[k].n} +1레벨)`;
}
function songCommentCh(s, d, line, job) {
  const add = x0 => { const x = evB(x0); d.card.lines.push(x); const w = s.works.slice().reverse().find(w => w.card && w.card.t === d.card.t); if (w && w.card !== d.card) w.card.lines.push(x); };
  return [
    { t: '쓴소리까지 다 본다', f: s => { if (d.card && d.card.harsh) add(d.card.harsh); return line + (d.card && d.card.harsh ? ` 아픈 댓글도 봤다. ${d.card.harsh}` : '') + harshGain(s, job) + fx(s, { stress: 30 }); } },
    { t: '좋은 댓글만 본다', f: s => line + fx(s, { stress: -3 }) },
    { t: '댓글은 안 본다', f: () => line },
  ];
}
function comments(sc, nick) {
  const k = sc >= 80 ? 'great' : sc >= 65 ? 'good' : sc >= 52 ? 'meh' : 'bad';
  const list = U.shuffle(COMMENTS[k]).slice(0, 2);
  if (nick) list[U.int(0, 1)] = U.pick(NICK_COMMENTS[k]).replace('{n}', nick);
  return list.map(c => `"${c}"`).join(' ');
}

// ───── 활동명(예명)과 애칭 ─────
// 직업마다 따로 정한다. 정하지 않았으면 본명을 쓴다
const CAREER_SHORT = { idol: '아이돌', band: '밴드 멤버', solo: '가수', player: '연주가', composer: '작곡가', lyricist: '작사가', producer: '프로듀서' };
function actName(s, trk) { const sn = s.tracks[trk] && s.tracks[trk].sn; return sn && (sn.sur + sn.given) ? sn.sur + sn.given : me(s).name; }
function actNick(s, trk) { const sn = s.tracks[trk] && s.tracks[trk].sn; return sn && sn.nick ? sn.nick : ''; }
// '하린'이라는 / '수아'라는 처럼 따옴표 이름 뒤 조사
function qn(w, after) { return `'${w}'` + josa(w, '이').slice(w.length) + after; }
function qro(w) { return `'${w}'` + josa(w, '으로').slice(w.length); }
const LOOK_NICK = { '강아지상': '댕댕이', '고양이상': '냥이', '토끼상': '토끼', '여우상': '여우', '곰돌이상': '곰돌이', '앳된 인상': '아기', '소년 같은 인상': '소년' };
function genNick(s, given) {
  // 버튜버 RP 이름(하루노 유이)은 이름 쪽으로만 애칭을 만든다. '이'로 끝나면 '이이' 대신 '유이쨩'
  given = vtGiven(given);
  const p = me(s), last = given.slice(-1);
  const out = [last === '이' ? `${given}쨩` : last + last, josa(given, '이')];
  const ln = LOOK_NICK[p.look];
  if (ln) out.push(ln === '아기' || ln === '소년' ? `${ln} ${given}` : `${given}${ln}`);
  out.push(p.g === '여' ? U.pick([`${given} 공주`, `요정 ${given}`, `${last}뿅`]) : U.pick([`${given} 왕자`, `댕${last}`, `${last}뭉이`]));
  return U.pick([...new Set(out)]);
}
// 활동명 바꾸기: 내가 직접 정한 활동명만 바꿀 수 있다 (회사가 정해 준 이름은 못 바꾼다)
// 예전 세이브에는 누가 정했는지 기록이 없어서, 회사와 데뷔한 음악 쪽(아이돌·밴드·솔로)만 회사가 정한 걸로 본다
function snSelf(s, id) {
  const t = s.tracks[id];
  if (!t || !t.sn) return false;
  if (t.sn.self != null) return t.sn.self;
  return !(['idol', 'band', 'solo'].includes(id) && t.ag);
}
E({
  id: 'stage_rename', cat: '활동명', title: '활동명 바꾸기', tag: 'career',
  init(s, d) { d.old = Object.assign({}, s.tracks[d.trk].sn); },
  text: (s, d) => `${CAREER_SHORT[d.trk] || '활동'} 활동명을 바꾼다. 지금 활동명은 ${qn(d.old.sur + d.old.given, '다')}.`,
  form: (s, d) => [
    { k: 'sur', label: '성 (활동명)', value: d.old.sur, max: 4, ph: '비워 두면 이름만 쓴다' },
    { k: 'given', label: '이름 (활동명)', value: d.old.given, max: 10 },
    { k: 'nick', label: '애칭 (팬들이 부르는 이름)', value: d.old.nick || '', max: 12 },
  ],
  cancel: () => '활동명을 그대로 쓰기로 했다.',
  submit(s, d, v) {
    const sur = (v.sur || '').trim(), given = (v.given || '').trim(), nick = (v.nick || '').trim();
    if (!given) return { err: '이름 칸은 비울 수 없어요' };
    const t = s.tracks[d.trk];
    if (!t) return {};
    const before = d.old.sur + d.old.given, nm = sur + given;
    t.sn = { sur, given, nick, self: true };
    if (nm !== before) milestone(s, `${age(s)}세에 활동명을 '${before}'에서 ${qro(nm)} 바꿨다.`);
    return { log: nm !== before ? `활동명을 '${before}'에서 ${qro(nm)} 바꿨다.${nick ? ` 팬들은 나를 ${qn(nick, '라고')} 부른다.` : ''}` : (nick ? `애칭을 ${qro(nick)} 바꿨다.` : '활동명을 그대로 쓰기로 했다.') };
  },
});
// 회사와 데뷔하면 회사가 정해 주고(by), 혼자 시작하면 직접 정한다
function askStageName(s, trk, by) {
  const t = s.tracks[trk];
  if (!t || t.sn) return;
  const other = CAREER_IDS.filter(id => id !== trk).map(id => s.tracks[id].sn).find(Boolean);
  const name = me(s).name, given = name.slice(1);
  if (by) {
    if (other) { t.sn = Object.assign({}, other, { self: false }); return; }
    const nm = trk === 'idol' ? given : U.chance(0.5) ? given : name;
    t.sn = { sur: nm === name ? name.slice(0, 1) : '', given: nm === name ? given : nm, nick: genNick(s, nm === name ? given : nm), self: false };
    const full = t.sn.sur + t.sn.given, nk = t.sn.nick;
    addLog(s, `${by}에서 활동명을 ${qro(full)} 정해 줬다. 팬들은 ${qn(nk, '라고')} 부르기 시작했다.`, 'career');
    milestone(s, `${age(s)}세부터 ${qn(full, '라는')} 활동명을 썼다.`);
    return;
  }
  if (s.pending) queueEv(s, 'stage_name', 0, { trk });
  else fireEvent(s, 'stage_name', { trk });
}
E({
  id: 'stage_name', cat: '활동명', title: '활동명 정하기', tag: 'career',
  init(s, d) {
    const name = me(s).name;
    const other = CAREER_IDS.filter(id => id !== d.trk).map(id => s.tracks[id].sn).find(Boolean);
    d.dv = other ? Object.assign({}, other) : { sur: name.slice(0, 1), given: name.slice(1), nick: genNick(s, name.slice(1)) };
  },
  text: (s, d) => `${josa(CAREER_SHORT[d.trk] || '활동', '으로')} 쓸 이름(활동명)을 정하자. 본명은 ${josa(me(s).name, '이')}다. 성은 비워 둬도 된다.\n\n애칭은 팬들이 나를 부르는 이름이다. 팬 반응 댓글에 나온다.`,
  form: (s, d) => [
    { k: 'sur', label: '성 (활동명)', value: d.dv.sur, max: 4, ph: '비워 두면 이름만 쓴다' },
    { k: 'given', label: '이름 (활동명)', value: d.dv.given, max: 10 },
    { k: 'nick', label: '애칭 (팬들이 부르는 이름)', value: d.dv.nick || '', max: 12 },
  ],
  submit(s, d, v) {
    const sur = (v.sur || '').trim(), given = (v.given || '').trim(), nick = (v.nick || '').trim();
    if (!given) return { err: '이름 칸은 비울 수 없어요' };
    const t = s.tracks[d.trk];
    if (!t) return {};
    t.sn = { sur, given, nick, self: true };
    const nm = sur + given;
    milestone(s, `${age(s)}세에 ${qn(nm, '라는')} 이름으로 ${CAREER_SHORT[d.trk]} 활동을 시작했다${nick ? ` (팬들은 ${qn(nick, '라고')} 불렀다)` : ''}.`);
    return { log: `${qn(nm, '라는')} 이름으로 활동하기로 했다.${nick ? ` 팬들은 나를 ${qn(nick, '라고')} 부른다.` : ''}` };
  },
});

// 함께 활동할 사람 (아이돌 멤버·연습생 동기·밴드 멤버·제자). 업계 사람으로 계속 남는다
// main: 가장 잘하는 특기. base: 평균 레벨
function makeMusicMate(s, o) {
  const tal = randTalents();
  for (const t of o.tal || []) tal[t] = Math.min(98, tal[t] + U.int(8, 22));
  const p = makePerson(s, { g: o.g, age: Math.max(13, o.age != null ? o.age : age(s) + U.int(-3, 3)), rel: o.rel, job: o.job, aff: o.aff != null ? o.aff : 35, tal, met: o.met, mkt: o.mkt });
  for (const k in o.sk) {
    const l = Math.round(U.clamp(U.normal(o.sk[k], 6), 3, 92));
    learnSkill(s, p, k, l); p.sk[k].best = l; p.sk[k].pot = Math.min(100, Math.max(l, Math.round(l + U.int(4, 30) * (0.6 + talFactor(p, k) / 110))));
  }
  p.ind = true; p.contactT = s.t;
  return p;
}
// 상대도 같이 일하면서 실력이 는다
function mateGrow(s, p, k, amt) { if (p && has(p, k)) practice(s, p, k, amt); }

// ───── 영입 제안 (메시지함) ─────
// 소속 없이 활동하는데 팬이 모이면 회사들이 먼저 연락한다
// v260: 제안은 그 지위의 인기로 정한다 — 밴드는 밴드 팬(t.b.f)으로 회사 크기(bandRnTop: 4천 · 2만 · 15만 — 재계약과 같은 문턱) · 계약금(내 몫) · 회사 몫을, 솔로는 내 팬으로
//   밴드가 크면 어느 회사든 회사 몫을 깎아 준다 (bandSizeCut — 밴드 팬 2만부터 이어지게, 많아야 −30%p). 재계약 때 다른 회사 제안(bandRnAlts)도 같은 할인
//   재 본 값 (회사 기본 몫 대형 60~65% · 중형 50~55% · 소형 45~50%): 밴드 팬 5천 소형 45~50% · 3만 중형 45~50% · 14.9만 중형 24~29% · 15만 대형 34~39% · 80만 대형 30~35%
//   예전엔 밴드도 내 팬(19만)으로 정해서, 밴드 팬 80만 · 본상 밴드에 중형 기획사가 계약금 2,900만 원 · 회사 몫 47%를 내밀었다
function bandSizeCut(f) { return U.clamp(Math.log10(Math.max(1, f) / 2e4) * 0.3, 0, 0.3); }
function scoutOffer(s, kind) {
  const band = kind === 'band' && s.tracks.band && s.tracks.band.b, f = band ? s.tracks.band.b.f || 0 : totalFans(s);
  const maxTier = band ? bandRnTop(f) : f >= 1e6 ? 3 : f >= 1e5 ? 2 : f >= 8000 ? 1 : 0;
  if (!maxTier) return null;
  // v233: 방금 나온 회사(재계약 불발 · 계약 만료 · 해지 · 폐업, t.exAg)는 제안을 보내지 않는다. 다른 회사에 들어갔다 나오면 그 회사가 직전 소속사가 된다
  const ex = kind && s.tracks[kind] ? s.tracks[kind].exAg : null;
  const pool = musicAgencies().filter(a => a.tier <= maxTier && a.id !== ex && langOK(s, a) && (kind !== 'band' || a.mkt === 'kr'));
  if (!pool.length) return null;
  const a = U.shuffle(pool).sort((x, y) => y.tier - x.tier)[0];
  return { ag: a.id, bonus: Math.round((f * U.fl(15, 45) + a.tier * 800e4) / 1e5) * 1e5, cut: Math.round(U.clamp(a.cut - (maxTier - a.tier) * 0.05 - (band ? bandSizeCut(f) : f >= 1e6 ? 0.15 : f >= 1e5 ? 0.08 : 0), band ? 0.2 : 0.25, 0.7) * 100) / 100, months: U.pick([36, 48, 60]) + coLongC(a) };
}
INBOX.ag_offer = {
  ic: '🤝',
  text: (s, m) => { const a = AG[m.d.ag]; return `${a.n}(${TIER_N[a.tier]} 기획사)에서 ${m.d.kind === 'band' ? '우리 밴드와' : '솔로 가수로'} 전속 계약을 하고 싶다는 연락이 왔다.\n\n계약금 ${fmtWon(m.d.bonus)} · 회사 몫 ${pctN(m.d.cut)} · ${yrs(m.d.months)} 계약`; },
  ch: (s, m) => [
    { t: '계약 조건을 들어 본다', ok: s => !agencyContract(s) && trackOn(s, m.d.kind), h: agencyContract(s) ? contractWhy(s) : !trackOn(s, m.d.kind) ? '지금은 그 활동을 하고 있지 않다' : '계약서를 보고 조건을 협상할 수 있다 · 회사가 홍보와 제작비를 맡는다', f: s => startNego(s, { kind: m.d.kind, ag: m.d.ag, agN: AG[m.d.ag].n, months: m.d.months, cut: m.d.cut, bonus: m.d.bonus, type: m.d.kind === 'solo' ? s.tracks.solo.type : null, lev: U.clamp(Math.log10(1 + (m.d.kind === 'band' && s.tracks.band && s.tracks.band.b ? s.tracks.band.b.f || 0 : totalFans(s))) / 7, 0.2, 0.9) }) }, // v260: 밴드 제안은 밴드 팬으로 협상력
    { t: '거절한다', f: s => { if (m.d.kind === 'band') bandMoodEv(s, 'refuse'); return `${AG[m.d.ag].n}의 영입 제안을 거절했다.`; } }, // v261: 밴드 전속 제안을 거절하면 멤버들의 마음을 다시 본다
  ],
};
function maybeScout(s, kind) {
  if (agencyContract(s) || s.inbox.some(m => m.kind === 'ag_offer') || s.cd.agOffer > s.t) return;
  const o = scoutOffer(s, kind);
  if (!o) return;
  o.kind = kind;
  s.cd.agOffer = s.t + 12;
  sendMsg(s, 'ag_offer', { from: AG[o.ag].n, title: '전속 계약 제안', months: 6, d: o });
}

// 연말 시상식 (음악 직업 공통). best: 올해 가장 좋았던 점수, who: 상 이름 뒤에 붙일 말
// 받으면 상을 남기고, 후보에만 올라도 시상식 창(award_show)에 나온다. 한 해에 여러 직업이 후보면 한 창에 모은다
// 가수 신인상은 데뷔한 해에만: 아이돌 그룹·솔로·밴드 중 처음 데뷔한 해(s.flags.musicDebutY). 그 뒤로는 어떤 형태로 다시 데뷔해도 신인이 아니다
function musicRookie(s, debuted) { if (debuted && !s.flags.musicDebutY) s.flags.musicDebutY = calY(s); return !!s.flags.musicDebutY && s.flags.musicDebutY === calY(s); }
function musicAwards(s, t, who, rookie, job) {
  if ((job === 'solo' || job === 'band' || job === 'player') && !t.rel && !t.yearBest) return; // v219: 곡을 한 번도 안 냈으면(데뷔 전) 시상식 이야기가 나오지 않는다
  cereSeen(s, '가요');
  const yb = t.yearBest || 0; t.yearBest = 0;
  if (!yb) return;
  const newbie = rookie && !t.rookie;
  let won = null;
  if (newbie && yb >= 60) { t.rookie = true; won = '신인상'; }
  else if (yb >= 90 && totalFans(s) >= 1e6) won = '대상';
  else if (yb >= 80) won = '본상';
  const cat = won || (newbie && yb >= 50 ? '신인상' : yb >= 85 ? '대상' : yb >= 70 ? '본상' : null);
  if (!cat) return;
  if (won) award(s, `연말 시상식 ${won} (${who})`);
  ceremony(s, '가요', who, cat, !!won, job);
}
// 연말 시상식 창에 올릴 줄 (show: 가요·연기·연예). 한 해에 여러 시상식 후보면 한 창에 모은다
const CERE_N = { 가요: '연말 가요 시상식', 연기: '연기대상', 연예: '연예대상' };
// 상을 받았을 때 사건 창 위쪽 띠: 받은 상 이름을 '○○상을 받았다!'로 크게 쓰고, 트로피가 흔들리고 꽃가루가 떨어진다
function awardBanner(sub, names) {
  const last = names[names.length - 1], list = names.slice(0, -1).map(x => x + ', ').join('') + josa(last, '을를');
  let conf = '';
  for (let i = 0; i < 30; i++) conf += `<i style="left:${U.int(0, 98)}%;animation-delay:${U.fl(0, 2).toFixed(2)}s;animation-duration:${U.fl(1.8, 3.4).toFixed(2)}s;background:${U.pick(['#ffd34d', '#ff6fa8', '#7dd3fc', '#c4b5fd', '#4ade80', '#ffffff'])}"></i>`;
  return `<div class="aw-top win"><div class="aw-conf">${conf}</div><div class="aw-trophy">🏆</div><div class="aw-tx"><div class="aw-y">${U.esc(sub)}</div><div class="aw-t">${U.esc(list)} 받았습니다!</div></div></div>`;
}
// 상 이름: 연기대상·연예대상의 '대상'은 시상식 이름 그대로 쓴다 ('연기대상 대상' → '연기대상')
function cereName(show, cat) { return (show === '연기' || show === '연예') && cat === '대상' ? CERE_N[show] : `${CERE_N[show]} ${cat}`; }
function cereWinList(d) { const n = d.rows.filter(r => r.won).map(r => cereName(r.show, r.cat)), last = n.pop(); return n.map(x => x + ', ').join('') + josa(last, '을를'); }
// 아티스트로 활동하는 해에는 후보에 오르지 못해도 연말 시상식 창이 뜬다 (해마다 12월, musicAwards·actorAwards·varAwards가 부른다)
function cereSeen(s, show) {
  if (!s.cere || s.cere.y !== calY(s)) s.cere = { y: calY(s), rows: [] };
  if (!(s.cere.seen || []).includes(show)) s.cere.seen = (s.cere.seen || []).concat(show);
  queueEv(s, 'award_show', 0);
}
// 받은 상마다 늘어나는 팬(지금 팬의 비율 + 1,000명). 크지 않게
const AW_FAN = { 대상: 0.05, 작품상: 0.05, 최우수상: 0.03, 감독상: 0.03, 본상: 0.03, 우수상: 0.02, 각본상: 0.02, 신인상: 0.02, 신인감독상: 0.02, 아역상: 0.02 };
// 수상 프리미엄 (피드백 24): 어느 시상식이든 상을 받으면 상금 대신 그 분야 보수에 프리미엄이 쌓인다 (예전 연예대상 방식을 모든 시상식에)
// 피드백 25: 화면에는 보여 주지 않고(숨긴 규칙), 크기를 예전의 60% 정도로 줄였다
// s.awPrem[직업] 더해진 배율, s.awN[직업] 받은 상 수. 보수를 정하는 곳마다 awMul(s, 직업)을 곱한다
const AW_PREM = { 신인상: 0.02, 아역상: 0.02, 신인감독상: 0.02, 우수상: 0.03, 본상: 0.03, 각본상: 0.035, 최우수상: 0.05, 감독상: 0.05, 대상: 0.07, 작품상: 0.07 };
const AW_PAY_N = { variety: '예능 출연료', actor: '출연료', director: '연출료', writer: '원고료', idol: '행사·광고·방송 수입', band: '공연 수입', solo: '공연·행사 수입', player: '세션 연주비' };
function awMul(s, job) { return 1 + ((s.awPrem || {})[job] || 0); }
function awAddPrem(s, job, v) {
  const m0 = awMul(s, job);
  s.awPrem = s.awPrem || {}; s.awN = s.awN || {};
  s.awPrem[job] = (s.awPrem[job] || 0) + v; s.awN[job] = (s.awN[job] || 0) + 1;
  // 예능: 지금 하는 고정 프로그램 출연료도 같은 비율로 올려 준다
  const t = s.tracks.variety;
  if (job === 'variety' && t && t.shows) for (const sh of t.shows) sh.fee = Math.round(sh.fee * awMul(s, job) / m0 / 1e4) * 1e4;
}
// 시상식 창의 프리미엄 (예전 세이브에 떠 있던 창은 예능 출연료 숫자 하나였다)
function awPremOf(d) { return typeof d.prem === 'number' ? (d.prem ? { variety: d.prem } : {}) : (d.prem || {}); }
// 시상식 줄이 어느 직업의 상인지 (예전 세이브의 줄에는 직업이 없다)
function cereJob(s, r) { return r.job || (r.show === '연예' ? 'variety' : r.show === '연기' ? 'actor' : r.show === '영화' ? (r.cat === '각본상' ? 'writer' : 'director') : ['idol', 'band', 'solo', 'player'].find(id => trackOn(s, id)) || 'solo'); }
function ceremony(s, show, who, cat, won, job) {
  if (!s.cere || s.cere.y !== calY(s)) s.cere = { y: calY(s), rows: [] };
  s.cere.rows.push({ show, who, cat, won: !!won, job });
  queueEv(s, 'award_show', 0);
}
// 시상식 후보로 함께 오르는 다른 사람들 (지어낸 이름). 가요는 가수·그룹, 연기·연예는 사람 이름
function fakeNominees(s, n, not, show) {
  const out = [];
  while (out.length < n) { const x = freshName(() => show && show !== '가요' ? genName(U.chance(0.5) ? '여' : '남', calY(s) - U.int(20, 45)) : U.chance(0.5) ? groupNameRaw() : U.chance(0.5) ? U.pick(BAND_NAMES) : genName(U.chance(0.5) ? '여' : '남', calY(s) - U.int(20, 45))); if (x !== not && !out.includes(x)) out.push(x); }
  return out;
}
// v258: 만삭 · 산후조리 중이라 시상식에 가지 못한 해에 덧붙이는 말 (d.away: 1 만삭 · 2 산후조리)
function cereAway(d, pre) { return d && d.away ? `${pre}${d.away === 1 ? '만삭이라' : '산후조리 중이라'} 시상식에는 가지 못하고 집에서 중계로 지켜봤다.${d.won ? ' 상은 대신 받아 주었고, 소감은 영상으로 전했다.' : ''}` : ''; }
E({
  // 후보에 오른 해만 발표 창을 띄운다. 후보에도 못 들면 창 없이 요약의 특별한 일에만 남는다 (턴제 실험 7차)
  id: 'award_show', cat: '연말 시상식', tag: 'career', keepPop: (s, d) => !!(d.rows && d.rows.length), autoNoHtml: true,
  live: (s, d) => d.live,
  cond: s => true,
  init(s, d) {
    if (!s.cere || (!s.cere.rows.length && !(s.cere.seen || []).length)) { d.skip = true; return; }
    d.y = s.cere.y;
    const order = { 대상: 0, 작품상: 0, 최우수상: 1, 감독상: 1, 본상: 2, 각본상: 2, 우수상: 3, 신인상: 4, 신인감독상: 4, 아역상: 5 }, so = { 가요: 0, 연기: 1, 연예: 2, 영화: 3 };
    d.rows = s.cere.rows.slice().sort((a, b) => (so[a.show || '가요'] - so[b.show || '가요']) || (order[a.cat] - order[b.cat])).map(r => {
      const show = r.show || '가요', others = fakeNominees(s, 4, r.who, show), noms = U.shuffle(others.concat(r.who));
      return { show, who: r.who, cat: r.cat, won: r.won, job: cereJob(s, r), noms, winner: r.won ? r.who : U.pick(others) };
    });
    d.shows = [...new Set(d.rows.map(r => r.show).concat(s.cere.seen || []))].sort((a, b) => so[a] - so[b]);
    d.won = d.rows.some(r => r.won);
    // 상을 받으면 그 분야 보수에 프리미엄이 붙고(받을 때마다 쌓인다, AW_PREM) 팬이 는다. 받는 건 확인을 누를 때 (피드백 17·18·24)
    d.fans = 0; d.prem = {};
    for (const r of d.rows) if (r.won) {
      d.prem[r.job] = (d.prem[r.job] || 0) + (AW_PREM[r.cat] || 0.02);
      d.fans += Math.round(totalFans(s) * (AW_FAN[r.cat] || 0.02) + 1000);
    }
    // 실시간 창 (12-1): 가수 · 아이돌로 가요 시상식 후보에 오르면, 상 발표 전에 최근 곡 무대를 시상식에서 한 번 더 한다
    const mr = d.rows.find(r => r.show === '가요' && (r.job === 'idol' || r.job === 'solo'));
    const mw = mr && s.works.slice().reverse().find(w => w.card && w.card.live && w.card.live.k === mr.job && w.y >= d.y - 1);
    if (mw) d.live = liveAgain(mw.card.live, { place: CERE_N[mr.show] });
    // v258: 만삭 · 산후조리 중이면 시상식에 가지 못한다 (무대도 없다). 상은 그대로 받는다 — 대신 받아 주고 영상으로 소감을 전한다
    if (matLate(s)) { d.away = pregMe(s) ? 1 : 2; d.live = null; }
    s.cere = null;
  },
  // 제목에는 결과를 쓰지 않는다 (발표 전까지 모른다)
  title: (s, d) => d.shows && d.shows.length === 1 ? CERE_N[d.shows[0]] : '올해의 시상식',
  text: (s, d) => (d.rows.length ? d.rows.map(r => `[${CERE_N[r.show]}] ${r.cat} 후보: ${r.noms.join(', ')}\n→ ${r.won ? `${r.who} 수상!` : `수상은 ${r.winner}.`}`).join('\n\n') + '\n\n' : '') + (d.won ? `${cereWinList(d)} 받았습니다!` : '올해는 어떤 상도 받지 못했습니다...') + cereAway(d, '\n\n'),
  html(s, d) {
    const wins = d.rows.filter(r => r.won), sub = `${d.y} ${d.shows.map(x => CERE_N[x]).join(' · ')}`, open = !!d.revealed;
    // 발표 전: 2~3초 동안 후보만 보인다. 발표 뒤: 받은 상은 위쪽 띠에 크게 쓰고 꽃가루를 날린다
    let h = `<div class="aw">`;
    if (!open) h += `<div class="aw-top drum"><div class="aw-trophy">🥁</div><div><div class="aw-y">${sub}</div><div class="aw-t">수상자 발표<span class="aw-dots"><i>.</i><i>.</i><i>.</i></span></div></div></div>`;
    else if (wins.length) h += awardBanner(sub, wins.map(r => cereName(r.show, r.cat)));
    else h += `<div class="aw-top lose"><div class="aw-trophy">🎤</div><div><div class="aw-y">${sub}</div><div class="aw-t">올해는 어떤 상도 받지 못했습니다...</div></div></div>`;
    if (open && d.fans) h += `<div class="aw-none">${[d.prize ? `상금 ${fmtWon(d.prize)}` : ''].concat(`한국 팬 +${fmtFans(d.fans)}`).filter(Boolean).join(' · ')}</div>`;
    if (open && !d.rows.length) h += `<div class="aw-none">올해는 ${d.shows.map(x => CERE_N[x]).join(' · ')}에서 수상 후보에도 들지 못했다.</div>`;
    if (open && d.away) h += `<div class="aw-none">${U.esc(cereAway(d, ''))}</div>`; // v258
    for (const r of d.rows) {
      h += `<div class="aw-cat ${open && r.won ? 'won' : ''}"><div class="aw-cat-h"><span class="aw-badge ${r.cat === '대상' || r.cat === '작품상' ? 'gold' : r.cat === '신인상' || r.cat === '신인감독상' || r.cat === '아역상' ? 'new' : 'silver'}">${d.shows.length > 1 ? cereName(r.show, r.cat) : r.cat}</span>${!open ? '' : r.won ? '<b class="aw-res win">🏆 수상</b>' : '<span class="aw-res">수상 못 함</span>'}</div><div class="aw-noms">`;
      h += r.noms.map(n => { const w = open && n === r.winner; return `<span class="aw-nom ${w ? 'win' : ''} ${n === r.who ? 'me' : ''}">${w ? '🏆 ' : ''}${U.esc(n)}${n === r.who ? ' (나)' : ''}</span>`; }).join('');
      h += `</div></div>`;
    }
    return h + `</div>`;
  },
  // 창이 뜨면 2.1초 뒤에 결과를 보여 준다. 결과가 나오기 전에는 확인 버튼을 숨긴다
  onShow(s, d, card) {
    if (d.revealed || typeof UI === 'undefined') return;
    card.classList.add('aw-waiting');
    if (UI.awWait === d) return;
    UI.awWait = d;
    setTimeout(() => {
      if (UI.awWait !== d) return;
      UI.awWait = null; d.revealed = true;
      if (!S || !S.pending || S.pending.d !== d) return;
      showEventRaw();
    }, 2100);
  },
  ch: (s, d) => [{ t: '확인', f: s => { const P = awPremOf(d); if (d.prize) earn(s, d.prize, '시상식 상금'); for (const j in P) awAddPrem(s, j, P[j]); return (d.rows.length ? `${d.y} ` + d.rows.map(r => `${cereName(r.show, r.cat)} ${r.won ? '수상' : '후보'} (${r.who})`).join(' · ') + '.' : `올해는 ${d.shows.map(x => CERE_N[x]).join(' · ')}에서 수상 후보에도 들지 못했다.`) + (d.prize ? ` 상금 ${fmtWon(d.prize)}.` : '') + cereAway(d, ' ') + (d.fans ? fx(s, { fkr: d.fans }) : ''); } }],
});

// ════════ 아이돌 ════════
// 노래(또는 랩) · 춤 · 외모가 모두 강함이다 (v94). 어릴수록 유리하다
function idolScore(s, p = me(s)) { return jobMix([[Math.max(lv(p, 'vocal'), lv(p, 'rap')), JS_], [lv(p, 'dance'), JS_]]) + talB(p.tal.looks, true); }
function idolAgeAdj(a) { return a <= 13 ? 5 : a <= 16 ? 3 : a <= 19 ? 0 : a <= 21 ? -4 : -9; }
// 아이돌 재능 (v99, 8-5): 외모 · 스타성 · 리듬감은 강함, 음감 · 목소리 · 운동신경 · 표현력(무대 표정)은 보통 (0~100)
function idolTal(p) { const t = p.tal; return (t.looks + t.star + t.rhythm + (t.music + t.voice + t.athletic + t.express) * 0.5) / 5; }
// 오디션 점수: 회사 크기와 상관없이 어릴수록 재능(가능성)을, 나이가 들수록 지금 실력(특기)을 본다
// 재능은 특기 점수와 같은 눈금으로 바꾼다 (재능 45 → 20점, 55 → 32점, 65 → 44점)
// v226: 아이돌 오디션도 솔로 연습생 오디션(SOLO_AUD_K · SOLO_AUD_B)과 같은 기준으로 잡았다 — 재능 1에 1.5점 → 1.2점, 회사가 클수록 문턱이 더 높다 (소형 그대로 · 중형 +3 · 대형 +3.5)
// v227: 대형 세 곳이 보컬 · 춤 · 랩으로 나뉘어서 '70%쯤'은 내 유형에 맞는 대형 한 곳의 값이다 (맞지 않는 대형은 훨씬 낮다). 그래서 대형 문턱을 +3.5 → +6.5
//   넉넉한 집에서 어릴 때부터 명문 학원을 다닌 재능 있는 지원자가 16~18세에 대형 기획사에 붙을 가능성이 70%쯤 (예전 75~95%)
//   해외 대형(일본 · 미국)은 유형으로 나뉘지 않아 v226 값 그대로 둔다 (AUD_BX: 아이돌 +3.5 · 솔로 +4)
const IDOL_AUD_K = 1.2, IDOL_AUD_B = [0, 3, 6.5], AUD_BX = { idol: 3.5, solo: 4 };
function audTierB(B, ag, k) { return ag.tier >= 3 && ag.mkt !== 'kr' ? AUD_BX[k] : B[U.clamp(ag.tier, 1, 3) - 1]; }
function idolTalPts(p) { return 20 + (idolTal(p) - 45) * IDOL_AUD_K; }
function idolTalW(a) { return a <= 12 ? 0.75 : a <= 14 ? 0.6 : a <= 16 ? 0.45 : a <= 18 ? 0.3 : a <= 20 ? 0.15 : 0; }
function idolAudScore(s) { const w = idolTalW(age(s)); return idolScore(s) * (1 - w) + idolTalPts(me(s)) * w; }
// 오디션 합격률: 문턱 -2, 나이 보너스는 절반만
// v207: 회사 특징 (CO_FOCUS.music) — 그 회사가 특화한 능력치를 크게 본다
function idolAudP(s, ag) { return audP(coFocusT(s, 'music', ag.con, idolAudScore(s), 'idol') + idolAgeAdj(age(s)) * 0.5 + pm(s, 'audition', 0), ag.thr - 2 + audTierB(IDOL_AUD_B, ag, 'idol') + coCutT('music', ag.con, 'idol')); } // v235: 밴드를 주로 뽑는 회사는 아이돌 연습생 문턱이 높다 (game.js CO_FIT)
// 연습생 월말평가는 특기만 본다. 대신 어린 연습생은 방출·계약 만료를 잘 당하지 않는다 (idolYouth)
const IDOL_EVAL_OFF = [0, 6, 3, 3];
// 어린 연습생 보호: 1이면 보통, 0이면 방출되지 않는다
function idolYouth(a) { return a < 17 ? 0 : a < 19 ? 0.4 : 1; }
function idolBar(s, t) { return AG[t.ag].thr + IDOL_EVAL_OFF[t.tier] - Math.max(0, 17 - age(s)) * 6 + Math.min(3, t.months * 0.1); }
// v207: 걸크러시 회사는 20세 미만 연습생을 데뷔조에 잘 뽑지 않는다 (연습생으로 들어오는 건 막지 않는다)
function idolTeamMul(s, t) { const ag = AG[t.ag]; return ag && ag.con === '걸크러시' && t.kind !== 'band' && age(s) < 20 ? 0.15 : 1; }
function groupFans(g) { return g.f.kr + g.f.jp + g.f.us; }
// v224: 나를 내보낸(방출 · 계약 연장 거절) 회사에는 아이돌 · 밴드 · 솔로 어느 쪽으로도 다시 지원할 수 없다. 스태프(트레이너 · A&R · 프로듀서 · 마케터)로는 들어갈 수 있다
// 예전 세이브는 걸어온 길 기록(hist)으로 알아본다
function agCut(s, id) { const ag = AG[id]; return !!(s.cutAg && s.cutAg[id] != null) || !!(ag && s.tracks.idol && (s.tracks.idol.hist || []).includes(`${ag.n} 연습생 (방출)`)); }
const AG_CUT_WHY = '나를 내보낸 회사에는 다시 지원할 수 없다';
function idolBlock(s, band) {
  const a = age(s), p = me(s);
  if (s.army) return '군 복무 중';
  if (contractWhy(s)) return contractWhy(s);
  if (a < (band ? 13 : 11)) return `${band ? 13 : 11}세부터 지원할 수 있다`;
  if (a > 24) return '연습생 오디션은 24세까지만 볼 수 있다';
  if (hasQ(s, 'idol_aud')) return '다른 오디션 결과를 기다리는 중';
  if (!band && !['vocal', 'rap', 'dance'].some(k => has(p, k))) return '노래·랩·춤 중 하나는 할 줄 알아야 한다';
  return '';
}
for (const ag of musicAgencies().filter(a => !a.soloOnly)) JOB_APPLY.push({
  id: 'idol_' + ag.id, trk: 'idol', g: '💫 아이돌', get n() { return `${ag.n} 아이돌 오디션`; }, get tag() { return agTag(ag); },
  show: s => !trackOn(s, 'idol') && age(s) >= 10 && age(s) <= 26,
  h: s => `합격 가능성 ${fmtPct(idolAudP(s, ag))}${coMisfit('music', ag.con, 'idol') ? ' · 이 회사가 잘 안 뽑는 유형' : ''} · 결과는 다음 달 · 붙으면 연습생이 되어 숙소에서 지낸다`,
  ok: s => !idolBlock(s) && !agCut(s, ag.id) && !(s.cd['aud_' + ag.id] > s.t) && langOK(s, ag),
  why: s => idolBlock(s) || (agCut(s, ag.id) ? AG_CUT_WHY : s.cd['aud_' + ag.id] > s.t ? '같은 회사는 1년 뒤에 다시 볼 수 있다' : langWhy(ag)),
  run: s => { s.cd['aud_' + ag.id] = s.t + 12; queueEv(s, 'idol_aud', 1, { ag: ag.id, p: idolAudP(s, ag) }); return `${ag.n} 아이돌 오디션을 봤다.`; },
});
// 기획사 밴드 연습생: 회사가 밴드 데뷔조를 꾸린다 (이때만 멤버를 회사가 채워 준다)
// v99 (8-5): 그 파트 특기 + 그 파트를 빨리 배우는 재능(강함 재능 둘). 아이돌처럼 어릴수록 재능을 더 본다. 외모 · 예능은 안 본다
function bandTrTal(p, k) { const T = Object.entries(SKILLS[k].tal).filter(([, w]) => w >= 1).map(([x]) => p.tal[x] || 50); return T.reduce((a, x) => a + x, 0) / T.length; }
function bandTrScore(s, k) { const p = me(s), w = idolTalW(age(s)); return lv(p, k) * (1 - w) + (20 + (bandTrTal(p, k) - 45) * 1.5) * w; }
function bandTrP(s, ag, k) { return audP(coFocusT(s, 'music', ag.con, bandTrScore(s, k), 'band') + idolAgeAdj(age(s)) * 0.5, ag.thr - 2 + coCutT('music', ag.con, 'band')); } // v235: 보컬 · 랩 · 춤을 주로 뽑는 회사는 밴드 연습생 문턱이 높다
function bandTrParts(s) { return BAND_PARTS.map(x => x[0]).filter(k => lv(me(s), k) >= 12); }
for (const ag of musicAgencies().filter(a => a.mkt === 'kr' && a.tier <= 2)) JOB_APPLY.push({
  id: 'bandtr_' + ag.id, trk: 'band', g: '🎸 밴드 멤버', get n() { return `${ag.n} 밴드 연습생 오디션`; }, get tag() { return agTag(ag); },
  show: s => !trackOn(s, 'idol') && !trackOn(s, 'band') && age(s) >= 13 && age(s) <= 26,
  h: s => { const ps = bandTrParts(s); return (ps.length ? ps.map(k => `${partN(k)} ${fmtPct(bandTrP(s, ag, k))}`).join(' · ') + ' · ' : '') + (coMisfit('music', ag.con, 'band') ? '이 회사가 잘 안 뽑는 유형 · ' : '') + '붙으면 연습생이 되고, 회사가 밴드 데뷔조를 꾸린다'; },
  ok: s => !idolBlock(s, true) && !agCut(s, ag.id) && bandTrParts(s).length && !(s.cd['aud_' + ag.id] > s.t),
  why: s => idolBlock(s, true) || (agCut(s, ag.id) ? AG_CUT_WHY : !bandTrParts(s).length ? '보컬 · 기타 · 베이스 · 드럼 · 키보드 중 하나는 12레벨 이상이어야 한다' : '같은 회사는 1년 뒤에 다시 볼 수 있다'),
  run: s => { fireEvent(s, 'bandtr_pick', { ag: ag.id }); return ''; },
});
E({
  id: 'bandtr_pick', cat: '오디션', title: '어떤 파트로 오디션을 볼까?', tag: 'career',
  text: (s, d) => `${AG[d.ag].n} 밴드 연습생 오디션. 어떤 파트로 볼까?`,
  ch: (s, d) => bandTrParts(s).map(k => { const p = bandTrP(s, AG[d.ag], k); return { t: `${partN(k)} (${lvi(me(s), k)}레벨)`, h: `합격 가능성 ${fmtPct(p)} · 결과는 다음 달`, f: s => { s.cd['aud_' + d.ag] = s.t + 12; queueEv(s, 'idol_aud', 1, { ag: d.ag, p, kind: 'band', part: k }); return `${AG[d.ag].n} 밴드 연습생 오디션을 ${partN(k)}${josa(partN(k), '으로').slice(partN(k).length)} 봤다.`; } }; }).concat([{ t: '그만둔다', f: () => '오디션을 보지 않기로 했다.' }]),
});
function traineeScore(s, t) { return t.kind === 'band' ? bandTrScore(s, t.part) : t.kind === 'solo' ? soloTrScore(s, t.stype || bestSoloType(s)) : idolScore(s); }
// 첫 연습생 계약: 17세가 될 때까지 (17세가 넘어서 들어오면 1년). 그 뒤로는 1년마다 재계약을 통보받는다
function trFirstMonths(s) { return Math.max(12, 17 * 12 - s.t); }
function trContractText(s) { const m = trFirstMonths(s), y = Math.floor(m / 12), mo = m % 12; return m > 12 ? `17세가 될 때까지 ${y ? y + '년' : ''}${y && mo ? ' ' : ''}${mo ? mo + '개월' : ''}이고, 그 뒤로는 1년씩 다시 맺는다` : '1년이고, 끝날 때마다 1년씩 다시 맺는다'; }
function startTrainee(s, agId, o = {}) {
  const ag = AG[agId], p = me(s);
  s.tracks.idol = { st: 'trainee', kind: o.kind || 'idol', part: o.part || null, ag: agId, agN: ag.n, tier: ag.tier, cut: o.cut != null ? o.cut : ag.cut, gMonths: o.months || 84, mkt: ag.mkt, months: 0, cEnd: trFirstMonths(s), fails: 0, rank: 0, pool: U.int(18, 30), team: false, prep: 0, debt: 0, hist: s.tracks.idol.hist || [], sn: s.tracks.idol.sn, stype: o.kind === 'solo' ? o.stype || bestSoloType(s) : null };
  for (let i = 0; i < 3; i++) {
    let n;
    if (o.kind === 'band') { const k = U.pick(BAND_PARTS.map(x => x[0]).filter(x => x !== o.part)); n = makeMusicMate(s, { g: U.chance(0.5) ? '여' : '남', rel: '동기', job: '밴드 연습생', met: `${ag.n} 연습생 동기`, mkt: ag.mkt, tal: ['music', 'rhythm', 'hands'], sk: { [k]: ag.thr + 6 } }); n.part = k; }
    else { const main = U.pick(['vocal', 'vocal', 'dance', 'rap']); n = makeMusicMate(s, { g: p.g, rel: '동기', job: '연습생', met: `${ag.n} 연습생 동기`, mkt: ag.mkt, tal: ['music', 'voice', 'rhythm', 'looks'], sk: { vocal: ag.thr + (main === 'vocal' ? 8 : -2), dance: ag.thr + (main === 'dance' ? 8 : -2), rap: main === 'rap' ? ag.thr + 8 : ag.thr - 10 } }); }
    n.trainee = agId; n.metOrg = ag.n;
  }
  milestone(s, `${age(s)}세에 ${ag.n} ${o.kind === 'band' ? '밴드 ' : o.kind === 'solo' ? '솔로 ' : ''}연습생이 되었다.`);
  // 아이돌 연습생은 들어가자마자 보컬·랩 중 재능이 더 맞는 쪽과 댄스 트레이닝을 받는다 (없던 특기면 새로 생긴다)
  const vk = talFactor(p, 'vocal') >= talFactor(p, 'rap') ? 'vocal' : 'rap';
  const tag = o.kind === 'band' ? '' : learnMe(s, vk, null, true) + learnMe(s, 'dance', null, true);
  return `${ag.n} ${o.kind === 'band' ? `밴드 연습생(${partN(o.part)})` : o.kind === 'solo' ? '솔로 연습생' : '연습생'}이 되었다. 숙소 생활이 시작됐다. 일정 ${age(s) < 19 ? '한 칸이 회사 연습시간으로 고정된다 (19세부터 두 칸)' : '두 칸이 회사 연습시간으로 고정된다'}. 연습생 계약은 ${trContractText(s)}.` + tag;
}
NEGO.idol = {
  what: d => d.k2 === 'solo' ? '솔로 연습생 계약이다. 혼자 설 실력이 되면 회사가 데뷔를 정하고, 그대로 솔로 전속 계약으로 이어진다.' : `${d.k2 === 'band' ? '밴드 ' : ''}연습생 계약이다. 데뷔하면 그대로 ${d.k2 === 'band' ? '밴드' : '그룹'} 전속 계약으로 이어진다.`,
  block: s => agencyContract(s) ? contractWhy(s) : '',
  sign: (s, d) => startTrainee(s, d.ag, { kind: d.k2, part: d.part, months: d.months, cut: d.cut, stype: d.stype }),
  refuse: (s, d) => `${d.agN} 연습생 제안을 거절했다.`,
};
function quitTrainee(s, why) {
  const t = s.tracks.idol;
  for (const n of people(s, n => n.rel === '동기' && n.trainee === t.ag)) { n.rel = '친구'; n.trainee = null; }
  t.st = 'ended'; t.endNote = `${t.agN} 연습생 (${why})`; t.hist.push(t.endNote);
}
function endGroup(s, why) {
  const t = s.tracks.idol;
  if (t.g) {
    for (const id of t.g.members) { const n = s.people[id]; if (n && n.rel === '멤버') n.rel = '전 멤버'; }
    t.endNote = `${t.g.name} (${why})`;
    milestone(s, `${age(s)}세에 ${t.g.name} 활동을 마쳤다 (${why}).`);
  }
  t.hist.push(t.endNote || why);
  t.st = 'ended';
}
// 밴드 연습생(idol 트랙 kind 'band')의 고정 칸 · 직업 활동은 밴드 연습으로 보인다 (v116 버그 8). 연습 효과는 원래도 내 파트 위주(idolMonth)
const IDOL_ACT = { n: '아이돌 활동 (트레이닝·무대)', ic: '💫', g: '직업 활동', eff: [['노래·춤', '↑↑', 1], ['스트레스', '↑', 0]] };
// v222: 솔로 연습생(idol 트랙 kind 'solo')의 고정 칸 · 직업 창 설명
const SOLO_TR_ACT = { n: '솔로 연습 (트레이닝)', ic: '🎙️', g: '직업 활동', eff: [['노래·춤', '↑↑', 1], ['스트레스', '↑', 0]] };
const SOLO_TR_DESC = '기획사 솔로 연습생. 회사 트레이닝을 받으며 월말 평가를 본다. 혼자 무대에 설 실력이 됐다고 회사가 판단하면 솔로 가수로 데뷔한다. 연습생 비용은 데뷔한 뒤 번 돈에서 먼저 갚는다.';
const BAND_TR_ACT = { n: '밴드 연습 (합주·트레이닝)', ic: '🎸', g: '직업 활동', eff: [['내 파트', '↑↑', 1], ['스트레스', '↑', 0]] };
function idolIsBand(s) { const t = s && s.tracks && s.tracks.idol; return !!t && t.kind === 'band' && t.st === 'trainee'; }
CAREERS.idol = {
  n: '아이돌', ic: '💫',
  desc: '기획사 연습생으로 들어가 그룹으로 데뷔한다. 노래·랩·춤·외모가 중요하다. 연습생 비용과 앨범 제작비를 다 갚은 뒤부터 정산을 받는다.',
  get act() { const s0 = typeof S !== 'undefined' ? S : null; return idolIsBand(s0) ? BAND_TR_ACT : typeof idolIsSoloTr === 'function' && idolIsSoloTr(s0) ? SOLO_TR_ACT : IDOL_ACT; },
  status(s, t) {
    if (t.st === 'trainee') return `${t.agN} ${t.kind === 'band' ? `밴드 연습생(${partN(t.part)})` : t.kind === 'solo' ? `솔로 연습생(${soloTypeN(t.stype)})` : '연습생'} · ${t.months}개월 차 · 최근 평가 ${t.rank || '-'}위/${t.pool}명` + (t.team ? ` · 데뷔조 (데뷔까지 약 ${Math.max(1, 6 - t.prep)}개월)` : '');
    if (t.st === 'active') return `${t.g.name} · ${t.pos} · 데뷔 ${Math.floor(t.months / 12) + 1}년 차 · 그룹 팬 ${fmtFans(groupFans(t.g))}` + (t.promo > 0 ? ' · 활동 중' : t.alb ? ' · 앨범 준비 중' : '') + (t.debt > 0 ? ` · 갚을 비용 ${fmtWon(t.debt)}` : '');
    return t.endNote || '';
  },
  short(s, t) { return t.st === 'trainee' ? `${t.agN} 연습생` : t.st === 'active' ? `${t.g.name} 멤버` : ''; },
  title(s, t) { return t.g ? `${t.g.name}의 멤버` : null; },
  contract(s, t) { return t.st === 'trainee' || t.st === 'active' ? t.agN : ''; },
  // v245: 골라서 하는 일(picks)은 idolev.js가 넣는다 (예전 teamPicks는 없앴다)
  cLeft(s, t) { return t.st === 'trainee' ? t.cEnd - t.months : t.st === 'active' ? t.contract - t.months : null; },
  // 일정 칸에 보여 줄 특기: 밴드 연습생은 내 파트, 그룹은 포지션, 연습생은 가장 잘하는 것
  mainSk(s, t) {
    if (t.kind === 'band' && t.part) return t.part;
    if (t.kind === 'solo' && t.st === 'trainee') return soloMain({ type: t.stype });
    const pos = t.pos || '';
    if (pos.includes('래퍼')) return 'rap';
    if (pos.includes('댄서')) return 'dance';
    if (pos.includes('보컬')) return 'vocal';
    return ['vocal', 'rap', 'dance'].filter(k => has(me(s), k)).sort((a, b) => lv(me(s), b) - lv(me(s), a))[0] || null;
  },
  info(s, t) {
    const p = me(s), R = [];
    R.push(['회사', `${t.agN} (${TIER_N[t.tier]} 기획사)`]);
    R.push(['내 실력', ['vocal', 'rap', 'dance'].concat(t.part && !['vocal'].includes(t.part) ? [t.part] : []).filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ') || '-']);
    R.push(['정산', `회사 몫 ${pctN(t.cut)}${t.st === 'trainee' ? ` · 데뷔하면 ${t.kind === 'solo' ? '솔로' : t.kind === 'band' ? '밴드' : '그룹'} 계약 ${yrs(t.gMonths || 84)}` : ''}`]);
    // 회사가 고정하는 일정 칸: 연습생은 18세까지 1칸, 19세부터 2칸 · 데뷔 뒤에는 평소 1칸, 활동기 2칸
    R.push(['고정 일정', t.st === 'trainee' ? `연습시간 ${age(s) < 19 ? 1 : 2}칸 (18세까지 1칸, 19세부터 2칸)` : `그룹 일정 ${t.promo > 0 ? 2 : 1}칸 (평소 1칸, 활동기 2칸)`]);
    if (t.debt > 0) R.push([t.st === 'trainee' ? '쌓인 트레이닝 비용' : '갚을 비용', `${fmtWon(t.debt)} (데뷔한 뒤 번 돈에서 먼저 갚는다)`]);
    if (t.st === 'trainee') {
      R.push(['최근 평가', `${t.rank || '-'}위 (${t.pool}명 중)${t.team ? ' · 데뷔조' : ''}`]);
      const mates = people(s, x => x.rel === '동기' && x.trainee === t.ag);
      if (mates.length) R.push({ h: '연습생 동기', items: mates.map(x => ({ who: x.id, t: x.name, sub: `${x.g === '여' ? '여' : '남'} · ${pAge(s, x)}세 · ${relWord(x)}${soulTag(x)}` })) });
    } else if (t.st === 'active') {
      const g = t.g;
      R.push(['그룹 팬', MK.map(m => `${MK_N[m]} ${fmtFans(g.f[m])}`).join(' · ')]);
      R.push(['팀워크', twWord(g)]);
      R.push(['팬덤 · 대표 컨셉', `${g.fandom} · ${g.sig}`]);
      R.push(['낸 앨범', `${t.cbCount || 0}장`]);
      R.push(['팬 충성도', loyTxt(g)]);
      // 이번 앨범 (v154): 어느 단계인지, 누가 맡았는지
      if (t.alb) R.push(['이번 앨범', `${albStageW(s, t.alb)} · ${t.alb.mk ? t.alb.mk.boss : ''}`]);
      { const pr = typeof projInfoRow === 'function' && projInfoRow(s, t); if (pr) R.push(pr); }
      R.push({ h: '멤버', items: [{ who: s.me, t: `${me(s).name} (나)`, sub: t.pos }].concat(g.members.map(id => s.people[id]).filter(Boolean).map(x => ({ who: x.id, t: `${x.name}${g.pos[x.id] ? ` · ${g.pos[x.id]}` : ''}`, sub: `${pAge(s, x)}세 · ${relWord(x)}${soulTag(x)}` }))) });
    }
    return R;
  },
  // 아이돌은 연습생 때도, 그룹 활동 중에도 늘 숙소에서 함께 산다 (그룹이 끝나야 나온다)
  // 연습생 · 활동 중인 아이돌은 기획사 숙소에 산다. 결혼하면 숙소를 나와 가족과 산다 (턴제 실험 6차: 숙소에서 아이 셋을 키우던 것 고침)
  // 숙소를 나와 내 집(월세·전세·자가)이 생겼으면 다시 숙소에 들어가지 않는다 (v89: 집을 산 뒤에 '숙소를 나와야 한다'가 또 뜨던 것)
  dorm(s, t) { return (t.st === 'trainee' || t.st === 'active') && !married(s) && s.home.mode !== 'alone'; },
  // 연습생은 트레이닝으로, 데뷔하면 활동기에 더 많이 묶인다
  locks(s, t) {
    const n = s.slots.length;
    if (t.st === 'trainee') return Array(Math.min(n, age(s) < 19 ? 1 : 2)).fill('c_idol');
    if (t.st === 'active') return Array(Math.min(n, t.promo > 0 ? 2 : 1)).fill('c_idol');
    return [];
  },
  actions(s, t) {
    if (t.st === 'trainee') return [{ t: '연습생 그만두기', h: '기획사를 나온다. 다른 회사 오디션은 다시 볼 수 있다', ok: true, danger: true, confirm: '정말 연습생을 그만둘까요?', run: s => { const n = t.agN; quitTrainee(s, '스스로 그만둠'); return `${n} 연습생을 그만뒀다.`; } }];
    if (t.st === 'active') {
      const left = Math.max(0, t.contract - t.months), pen = Math.round(left * 200e4 * t.tier);
      // v157: 내 곡 내기 · 가사 내기는 골라서 하는 일로 옮겼다 (idolev.js)
      return [].concat([{ t: '그룹 탈퇴', h: `계약이 ${left}개월 남았다 · 위약금 약 ${fmtWon(pen)} · 팬들 반응이 나쁘다`, ok: true, danger: true, confirm: '정말 그룹을 탈퇴할까요?', run: s => { s.debt += pen; const r = '그룹을 탈퇴했다.' + fx(s, { pop: -10, rep: -5, fkr: -Math.round(s.fans.kr * 0.3) }); endGroup(s, '탈퇴'); return r; } }]);
    }
    return [];
  },
  monthly(s, t) {
    if (t.st === 'trainee') idolTraineeMonth(s, t);
    else if (t.st === 'active') idolActiveMonth(s, t);
  },
};
function idolTraineeMonth(s, t) {
  t.months++;
  if (t.wasSolo && !t.team && t.kind === 'idol') { t.kind = 'solo'; t.wasSolo = false; t.grpAsk = s.t + 18; addLog(s, `그룹 데뷔조에서 나와 다시 솔로 준비로 돌아왔다.`, 'career'); }
  if (age(s) >= 19 && !t.adult) { t.adult = true; if (t.months > 1) addLog(s, `성인이 돼서 ${t.agN} 연습시간이 일정 두 칸으로 늘었다.`, 'career'); }
  t.debt += [0, 80, 140, 220][t.tier] * 1e4;
  // 회사 트레이닝: 고정된 칸마다 노래·춤·랩이 함께 는다 (혼자 연습보다 훨씬 빠르다)
  const p = me(s), n = slotsOn(s, 'c_idol'), mult = 1.45 + t.tier * 0.15;
  const ks = t.kind === 'band' ? [t.part, 'vocal'] : ['vocal', 'dance', 'rap'];
  // v252: 회사 트레이닝 몫(mult)은 연습 양에 곱한다 (예전엔 배율 자리). 주인공의 겹친 배율 누르기(person.js meStack)는 학원 × 장비 × 학과 · 동아리에만 걸리고, 연습생 평가 · 데뷔 밸런스는 예전 그대로다 (대형 기획사 숙소 장비 2배만 1.81배로 눌린다)
  for (let i = 0; i < n; i++) for (const k of ks) if (has(p, k)) practice(s, p, k, (t.kind === 'band' ? (k === t.part ? 1 : 0.3) : 1.0) * mult);
  // v252: 동기도 회사 트레이닝을 받고 혼자 남아 연습한다 (성실성만큼 — mateSelfM). 예전에는 한 달 1뿐이라 2년에 내가 10레벨 오를 때 동기는 3레벨 올랐다
  for (const m of people(s, x => x.trainee === t.ag)) { const own = 1 + mateSelfM(m) + MATE_GROW.co; for (const k of (m.part ? [m.part] : ['vocal', 'dance', 'rap'])) { matePot(m, k); mateGrow(s, m, k, own); } }
  addStress(s, 2.5);
  // v157: 켜 둔 일(연기 · 예능 · 동기 챙기기) · 트레이너 특훈 (idolev.js)
  if (typeof idolWaysMonth === 'function') idolWaysMonth(s, t);
  const band = t.kind === 'band';
  const mine = (band ? traineeScore(s, t) + idolAgeAdj(age(s)) * 0.5 : traineeScore(s, t)) + pm(s, 'audition', 0) + U.normal(0, 3);
  // 아이돌 연습생 기준: 17세 전에는 같은 나이 또래와 비교한다 (한 살 어릴 때마다 6점 낮게). 오래 있어도 기준은 3점까지만 오른다
  const mean = band ? AG[t.ag].thr + 4 + t.months * 0.18 : idolBar(s, t);
  // 월말평가는 매달 보지만, 보여 주는 순위와 데뷔조 선발은 3개월 평균 순위로 한다
  const rk = U.clamp(Math.round(t.pool * (1 - U.sig((mine - mean) / 5))) + 1, 1, t.pool);
  t.rks = (t.rks || []).concat(rk).slice(-3);
  if (t.months % 3 === 0) {
    t.rank = Math.round(t.rks.reduce((a, x) => a + x, 0) / t.rks.length);
    addRes(s, `${t.agN} 월말평가 3개월 평균 ${t.rank}위 (${t.pool}명 중).`);
    // 데뷔조 마지막 한 자리를 놓쳤으면(v157) 다음 데뷔조 1순위
    if (t.kind !== 'solo' && !t.team && t.months >= 9 && (t.kind === 'band' || age(s) >= 15) && (t.rank <= Math.max(6, t.pool * 0.35) || t.seatLost) && !married(s) && U.chance((t.seatLost ? 0.9 : 0.45) * idolTeamMul(s, t)) && !hasQ(s, 'idol_team')) queueEv(s, 'idol_team', 0);
    // v222: 솔로 연습생은 데뷔조가 없다. 혼자 설 실력이 되고(soloTrReady) 평가가 상위권이면 회사가 솔로 데뷔를 정한다. 가끔은 그룹 데뷔조 자리를 권한다
    if (t.kind === 'solo' && age(s) >= 15) {
      if (t.months >= 6 && soloTrReady(s, t, t.stype) && t.rank <= Math.max(6, t.pool * 0.4)) { if (U.chance(0.6) && !hasQ(s, 'solo_trdebut')) queueEv(s, 'solo_trdebut', 0); }
      // v223: 그룹 제안은 외모가 좋은데(65부터) 솔로 데뷔가 오래(18달 넘게) 미뤄졌을 때만. 외모가 좋을수록 잘 온다
      else if (t.months >= SOLO_GRP_M && age(s) <= 22 && !married(s) && !(t.grpAsk > s.t) && me(s).tal.looks >= SOLO_GRP_LOOKS && U.chance((0.06 + (me(s).tal.looks - SOLO_GRP_LOOKS) * 0.004) * idolTeamMul(s, t)) && !hasQ(s, 'solo_togroup')) queueEv(s, 'solo_togroup', 0);
    }
    // 아이돌 연습생이 오래 데뷔조에 못 들었는데 혼자 설 실력은 되면, 회사가 솔로 데뷔를 권한다 (스무 살이 넘으면 더 자주)
    if (t.kind === 'idol' && !t.team && t.months >= 18 && age(s) >= 17 && !(t.soloAsk > s.t) && !hasQ(s, 'idol_team') && !hasQ(s, 'idol_tosolo') && soloTrReady(s, t, bestSoloType(s)) && U.chance(age(s) >= 20 ? 0.3 : 0.12)) queueEv(s, 'idol_tosolo', 0);
  }
  if (t.team) {
    t.prep++;
    // v157: 데뷔조 인원이 한 명 많을 때가 있다 (마지막 한 자리)
    if (t.prep === 2 && t.kind !== 'band' && !t.seatQ && U.chance(0.3)) { t.seatQ = true; queueEv(s, 'idol_last_seat', 0); }
    // 중간 점검: 데뷔조 안에서도 순위가 밀리면 빠지고, 회사 사정으로 데뷔가 통째로 무산되기도 한다
    if (t.prep === 3 && !hasQ(s, 'idol_teamcut')) {
      if (t.rank > t.pool * 0.4 && U.chance(0.5)) queueEv(s, 'idol_teamcut', 0, { why: 'rank' });
      else if (U.chance(0.12)) queueEv(s, 'idol_teamcut', 0, { why: 'scrap' });
    }
    if (t.prep >= 6) queueEv(s, t.kind === 'band' ? 'band_debut' : 'idol_debut', 0);
    return;
  }
  // 연습생 계약(첫 계약은 17세까지, 그 뒤로는 1년씩)이 끝나면 회사가 연장하거나 내보낸다. 오래 하위권이거나 나이가 차면 중간에 내보내기도 한다
  if (t.months >= t.cEnd) queueEv(s, 'idol_renew', 0);
  else if ((t.months >= 24 && t.rank > t.pool * 0.7 && U.chance(0.03 * idolYouth(age(s)))) || (age(s) >= (t.kind === 'solo' ? 33 : 25) && U.chance(0.12)) || (t.fails >= 2 && t.months >= 30 && U.chance(0.06 * idolYouth(age(s))))) queueEv(s, 'idol_cut', 0);
  // 서바이벌 출연은 회사가 정해서 알려 준다
  if (t.kind !== 'band' && t.kind !== 'solo' && !t.surv && t.months >= 6 && U.chance(0.015)) { t.surv = true; queueEv(s, 'idol_surv', 0); }
}
function idolActiveMonth(s, t) {
  t.months++;
  // 앨범 회의 · 앨범 발매는 그달 다른 일보다 먼저 (다른 창이 먼저 떠서 컴백이 한 달씩 밀리지 않게)
  qFront(s, ['idol_cbres', 'idol_cb']);
  const g = t.g, p = me(s), n = slotsOn(s, 'c_idol');
  // 그룹 연습으로 노래·춤·랩이 는다. v157: 자동으로 하는 일이 시기에 따라 바뀐다 — 활동(무대·스케줄) · 개인 연습(내 포지션 위주) · 활동 준비(녹음·안무, 팀워크도) (idolev.js)
  const ph = idolAutoPractice(s, t, n);
  // 멤버도 같이 큰다 (v117 밸런스 A). 같이 활동한 시간만큼 팀워크가 조금씩
  const tmI = teamOf(s, 'idol'); if (tmI) teamGrow(s, tmI, 1);
  twAdd(g, twOf(g) < 60 ? 0.5 : -0.3); // 그냥 같이 지내는 것만으로는 60까지. 그 위는 팀 활동 · 사건으로 올리고, 손을 놓으면 천천히 내려온다
  if (t.promo > 0) { t.promo--; if (!matRest(s)) addStress(s, 4 * pm(s, 'crowdStress')); } // v259: 임신 · 산후조리로 내가 빠진 활동기에는 무대 스트레스가 없다
  else {
    addStress(s, ph === 'prep' ? 2 : 1.5);
    // 앨범과 앨범 사이: 회사가 잡아 주는 광고·예능·화보·팬미팅·라디오 스케줄 (v154: 다음 앨범을 만드는 동안에도 온다. 오는 횟수는 예전과 같게. v157: 일을 잘 따 오는 매니저면 조금 더)
    if (!hasQ(s, 'idol_side') && U.chance(IDOL_SIDE_P * (t.mgrK === '열정' ? 1.3 : 1))) queueEv(s, 'idol_side', 0);
  }
  // v157: 켜 둔 일 · 고정 예능 · 매니저 (idolev.js)
  idolWaysMonth(s, t);
  // 다음 앨범 (v154 앨범 제작 틀): 활동 둘째 · 셋째 달에 회사가 기획을 시작하고, 심사 · 선정 → 편곡 · 작사 → 녹음을 거쳐 석 달 뒤에 나온다 (컴백 간격은 그대로 5~6달)
  if (t.alb) idolAlbMonth(s, t);
  else if (--t.nextCb <= 0 && !hasQ(s, 'idol_cbres') && !hasQ(s, 'idol_cb')) idolNextComeback(s, t);
  // 프로젝트 그룹 (v156): 회사가 여러 그룹 멤버를 모아 한 번 활동시킨다 (project.js)
  if (typeof projMonth === 'function') projMonth(s, 'idol', t);
  MK.forEach(m => { g.f[m] = Math.round(g.f[m] * loyDecay(g, t.promo > 0 ? 1 : t.months > 84 ? 0.993 : 0.996)); });
  // 멤버 평균 나이가 28세를 넘으면 인기가 꾸준히 떨어진다 (한 살 많을수록 더). v192: 30세가 넘으면 빠르게 (idolAgeFade)
  const ga = groupAges(s, g);
  if (ga.avg > 28) {
    const f = idolAgeFade(ga.avg, true);
    MK.forEach(m => { g.f[m] = Math.round(g.f[m] * f); });
    jpopAdd(s, 'idol', ga.avg > 30 ? -0.25 : -0.1);
    if (!t.oldTold) { t.oldTold = true; addLog(s, `「${g.name}」 멤버 평균 나이가 28세를 넘었다. 요즘 반응이 예전 같지 않다.`, 'career'); }
    if (ga.avg > 30 && !t.old30Told) { t.old30Told = true; addLog(s, `「${g.name}」 멤버 평균 나이가 30세를 넘었다. 팬들이 눈에 띄게 줄고 있다.`, 'career'); }
  }
  // v192: 가끔 다른 멤버 · 회사 논란 → 그룹 팬 충성도가 떨어진다 (내 논란은 scandal.js). 한 해에 7%쯤
  if (U.chance(0.006) && typeof CO_GSC !== 'undefined') {
    const mm = g.members.map(id => s.people[id]).filter(Boolean), co = !mm.length || U.chance(0.3), sev = U.int(1, 3), x = co ? null : U.pick(mm), what = U.pick(co ? CO_GSC.co : CO_GSC.mem);
    const ly = loyAdd(g, -sev * (co ? 2 : 3)); MK.forEach(m => { g.f[m] = Math.round(g.f[m] * (1 - sev * 0.01)); });
    addLog(s, co ? `${t.agN} ${what}이 퍼졌다. 「${g.name}」 팬 충성도 ${ly} → ${loyTxt(g)}.` : `「${g.name}」 멤버 ${x.name}의 ${what}이 퍼졌다. 팬 충성도 ${ly} → ${loyTxt(g)}.`, 'career');
    if (typeof rtQueue === 'function') rtQueue(s, [['💔', `${co ? t.agN : x.name} ${what} · 팬 충성도 ${ly} → ${loyTxt(g)}`, 'b']]);
  }
  // 대표 컨셉이 나이와 안 맞으면 회사가 바꾼다 (v97: 큐티 · 하이틴은 평균 25세 이상이면 반토막. v98부터 레트로는 나이를 안 본다)
  if (!cAgeOK(s, idolPpl(s, g), g.sig, 1) && !hasQ(s, 'idol_sig')) queueEv(s, 'idol_sig', 0);
  if (t.buzz > 0) t.buzz--;
  boomCheck(s, 'idol', t);
  // 행사·광고·콘서트는 어느 정도 알려진 그룹부터 들어온다
  { // v258: 임신 · 산후조리로 내가 빠진 달에는 내 몫이 없다 (멤버들끼리 다닌다). v259: 그 달의 몫은 멤버들끼리 나눠 받는다
    const rev = (Math.max(0, g.f.kr - 2e4) * 70 + Math.max(0, g.f.jp - 1e4) * 100 + Math.max(0, g.f.us - 1e4) * 80) * awMul(s, 'idol');
    if (!matRest(s)) memberIncome(s, t, rev, '행사·광고·콘서트');
    else if (rev > 0 && g.members.length) for (const id of g.members) ernAdd(s, s.people[id], rev * (1 - t.cut) / g.members.length);
  }
  const gf = groupFans(g);
  if (!t.jpDebut && t.months >= 18 && (t.tier >= 2 || g.f.jp > 2e4) && U.chance(0.04)) queueEv(s, 'idol_jp', 0);
  if (!t.usDebut && gf > 1.5e6 && U.chance(0.03)) queueEv(s, 'idol_us', 0);
  // 해체 위기는 v158부터 앨범을 낼 때 회사가 평가한다 (idolev.js idolReview)
  if (t.months >= t.contract) queueEv(s, 'idol_contract', 0);
  // v157: 계약 끝나기 반년 전 재계약 이야기 · 12월 연말 합동 무대
  else if (t.contract - t.months === 6 && !t.rn && !hasQ(s, 'idol_renego')) queueEv(s, 'idol_renego', 0);
  if (calM(s) === 11 && gf >= 5e4 && U.chance(0.2) && !hasQ(s, 'idol_year_stage')) queueEv(s, 'idol_year_stage', 0);
  if (!trackOn(s, 'solo') && t.months >= 30 && (lv(p, 'vocal') >= 40 || lv(p, 'rap') >= 40) && U.chance(0.015) && !s.inbox.some(m => m.kind === 'idol_solo')) sendMsg(s, 'idol_solo', { from: t.agN, title: '솔로 데뷔 제안', months: 8, d: {} });
  if (calM(s) === 11) musicAwards(s, t, g.name, musicRookie(s, true), 'idol');
}
// 스케줄 알림이 오는 가능성 (활동기가 아닌 달마다). 예전(앨범 사이 한 달에 30%)과 한 해 횟수가 같게
const IDOL_SIDE_P = 0.045;
// ───── 남의 회사 앨범 (v154: 앨범 제작 틀 album.js) ─────
// 소형 회사는 대표가, 중 · 대형 회사는 그룹(가수)마다 붙은 전담 프로듀서가 기획 · 데모곡 확보 · 선정을 하고, 회사 A&R 팀장이 심사한다
// 소형 회사 대표 (회사마다 한 명. 처음 볼 때 만든다)
function agBoss(s, agId) {
  const B = s.agBoss = s.agBoss || {};
  let p = B[agId] && s.people[B[agId]];
  if (!p || !p.alive || pAge(s, p) >= 68) {
    const o = p;
    p = makeIndustry(s, '프로듀서', { age: U.int(38, 56) }); p.job = '대표';
    const l = U.int(25, 60); learnSkill(s, p, 'scout', l); p.sk.scout.best = l; p.sk.scout.pot = l;
    B[agId] = p.id;
    // v258: 대표가 바뀌면 알린다 (예전엔 68세가 된 대표가 말없이 다른 사람으로 바뀌었다). 은퇴한 대표는 '전 대표'로 남는다. 내가 그 회사 소속일 때만 기록한다
    if (o) {
      if (o.alive) o.job = `전 대표 (${AG[agId] ? AG[agId].n : '회사'})`;
      if (Object.keys(s.tracks || {}).some(id => trackOn(s, id) && s.tracks[id].ag === agId)) addLog(s, `${AG[agId] ? AG[agId].n : '회사'} 대표가 바뀌었다. ${josa(o.name, '이가')} ${o.alive ? '은퇴하고' : '세상을 떠나고'} ${josa(p.name, '이가')} 새 대표가 됐다.`, 'career');
    }
  }
  return p;
}
function agAnr(s, agId) { const L = AG[agId] && typeof coTeamPeople === 'function' ? coTeamPeople(s, agId + '#anr') : []; return L[0] || null; }
// 그 가수를 맡는 사람: 소형 회사는 대표, 중 · 대형은 프로듀싱팀의 한 사람을 전담으로 붙인다 (o.prod에 남겨 다음 앨범도 같은 사람이 맡는다)
function agProd(s, agId, o) {
  const ag = AG[agId];
  if (!ag || ag.tier <= 1) { const p = ag ? agBoss(s, agId) : null; return { p, n: p ? `대표 ${p.name}` : '대표' }; }
  const tk = agId + '#pd';
  let p = o.prod && s.people[o.prod];
  if (!p || !p.alive || p.coT !== tk) { const L = coTeamPeople(s, tk); p = U.pick(L.length > 1 ? L.slice(1) : L) || null; o.prod = p ? p.id : null; }
  return { p, n: p ? `전담 프로듀서 ${p.name}` : '전담 프로듀서' };
}
// 아이돌 그룹 앨범을 시작한다: 회사가 ①~④를 정하고, 편곡 · 작사 한 달 + 녹음 한 달 뒤(데뷔 앨범은 한 달 뒤)에 성적표가 온다
function idolAlbStart(s, t, c, debut) {
  const g = t.g, ag = AG[t.ag] || { tier: t.tier || 1 }, P = idolPpl(s, g), who = agProd(s, t.ag, g);
  // v157: 자작곡의 길 — 심사 피드백을 들었으면 내 곡이 조금 나아지고(myB), 공동 프로듀서면 내 곡은 늘 후보에 오른다(myPass)
  const r = albNpc(s, { tier: ag.tier, rep: agPlan(t), sig: g.sig, mem: P.slice(1), cs: [c], ok: debut ? x => x === c : x => cAgeOK(s, P, x, 1), boss: who.p, bossN: who.n, anr: agAnr(s, t.ag), my: !!t.subSong && has(me(s), 'compose'), lyr: !!t.subLyr && has(me(s), 'lyric'), myB: t.myB || 0, myPass: !!t.selfProd });
  const a = albKeep(s, r, true);
  if (debut) a.deb = 1;
  else if (typeof idolArcAlb === 'function') idolArcAlb(s, t); // 전담 프로듀서와의 인연 (다음 앨범 · 그다음 앨범)
  t.alb = a; t.nextCb = 99;
  if (who.p && who.p.ind) meetAt(s, who.p, `「${g.name}」 ${debut ? '데뷔 앨범' : '앨범'}`, 'idol');
  queueEv(s, 'idol_cbres', debut ? 1 : 3, { c: a.c, debut: !!debut, a });
  return a;
}
// 앨범을 만드는 동안: 곡이 정해진 달에 소식 (내 곡 · 가사가 어떻게 됐는지). 성적표가 사라졌으면 다음 앨범으로
function idolAlbMonth(s, t) {
  const a = t.alb, k = s.t - a.at;
  if (k === 1 && !a.deb && !a.told) { a.told = true; addLog(s, albNewsLine(s, a, `「${t.g.name}」 다음 앨범에 실을`), 'career'); if (typeof idolMyArc === 'function') idolMyArc(s, t, a); }
  if (k > 6 && !hasQ(s, 'idol_cbres')) { t.alb = null; t.nextCb = 1; }
}
// v215: '중요할 때만' — 그 가수 · 그룹의 음악방송 첫 1위 후보, 첫 1위 무대는 본다 (o에 lvC · lvW로 남긴다)
function liveFirst(o, cand, wins) { let k = false; if (cand && !o.lvC) { o.lvC = 1; k = true; } if (wins > 0 && !o.lvW) { o.lvW = 1; o.lvC = 1; k = true; } return k; }
// '자작곡 쓰기 · 가사 쓰기' (v154): 켜 두면 다음 앨범부터 내 곡이 데모곡 모집에 들어가 남의 곡과 똑같이 심사를 받고, 실린 곡의 가사를 맡을 수도 있다
function songSubActs(s, t) {
  const p = me(s), A = [];
  if (has(p, 'compose')) A.push({ t: '🎼 자작곡 쓰기', sw: true, on: !!t.subSong, tag: t.subSong ? '켜 둠' : '', h: `다음 앨범 데모곡 모집에 내 곡을 낸다 · 남의 곡과 똑같이 A&R 심사를 받는다 · 작곡 ${lvi(p, 'compose')}레벨`, btn: t.subSong ? '끄기' : '켜기', ok: true, run: s => { t.subSong = !t.subSong; return t.subSong ? '다음 앨범부터 데모곡 모집에 내 곡을 내기로 했다.' : '데모곡 모집에 내 곡을 내지 않기로 했다.'; } });
  if (has(p, 'lyric')) A.push({ t: '✍️ 가사 쓰기', sw: true, on: !!t.subLyr, tag: t.subLyr ? '켜 둠' : '', h: `실릴 곡의 가사를 써 보겠다고 한다 · 맡을 작사가보다 잘 쓰면 타이틀곡, 조금 모자라면 수록곡 · 작사 ${lvi(p, 'lyric')}레벨`, btn: t.subLyr ? '끄기' : '켜기', ok: true, run: s => { t.subLyr = !t.subLyr; return t.subLyr ? '다음 앨범부터 가사를 써 보겠다고 했다.' : '가사는 내지 않기로 했다.'; } });
  return A;
}
// 그룹 나이: 나를 포함한 멤버 평균 나이와 막내 나이
function groupAges(s, g) { const a = [age(s)].concat(g.members.map(id => s.people[id]).filter(Boolean).map(x => pAge(s, x))); return { avg: a.reduce((x, y) => x + y, 0) / a.length, min: Math.min(...a) }; }
// v192: 아이돌 그룹 멤버 평균 나이가 30세를 넘으면 인기가 빠르게 떨어진다 (28~30세는 예전처럼 천천히, 밴드 · 버츄얼은 예전대로)
// v201: 버튜버(버츄얼 아이돌 · 버튜버 크리에이터)는 아이돌보다 전성기가 훨씬 길다: 36세까지 그대로, 40세까지 아주 조금, 40세가 넘으면 눈에 띄게 (한 달에 1%부터 46세 3%까지)
// v204: 36세부터 꾸준히 완만하게 줄어든다 (1년에 남는 구독자: 36세 97% · 40세 95% · 45세 92% · 50세 89%)
function vtAgeFade(a) { return a < 36 ? 1 : 1 - Math.min(0.03, 0.0025 + (a - 36) * 0.0005); }
function idolAgeFade(avg, idol) { if (avg <= 28) return 1; if (avg <= 30 || !idol) return 1 - Math.min(0.02, (avg - 28) * 0.004); return 1 - Math.min(0.06, 0.015 + (avg - 30) * 0.01); }
// v192: 아이돌 멤버 하나가 재계약할 가능성. 30세가 넘으면 잘 안 남고, 그룹 안에서 실력이 낮을수록 남으려 한다 (혼자 설 자신이 적다). 그룹이 클수록 조금 더 남는다
function idolMemPow(x) { return x.co && x.co.kind === 'band' ? lv(x, x.co.part) : (Math.max(lv(x, 'vocal'), lv(x, 'rap')) + lv(x, 'dance') + lv(x, 'variety') * 0.5) / 2.5; }
function idolStayP(a, pw, avgPw, fans) {
  const base = a <= 25 ? 0.85 : a < 30 ? 0.85 - (a - 25) * 0.05 : Math.max(0.05, 0.3 - (a - 30) * 0.05);
  return U.clamp(base - U.clamp((pw - avgPw) / 15, -1, 1) * 0.2 + U.clamp((Math.log10(1 + fans) - 5.5) * 0.08, -0.1, 0.1), 0.03, 0.95);
}
// ───── 팬 충성도 (v192) ─────
// 그룹마다 0~100 (처음 50). 성적은 안 보고 곡 완성도만 본다: 완성도가 좋으면 오르고(데뷔한 지 오래될수록 · 최근 세 장이 다 좋을수록 더), 낮으면 떨어진다
// 논란(멤버 · 그룹 · 회사)이 나면 떨어진다. 높을수록 활동이 없는 달에 팬이 덜 빠지고 앨범이 조금 더 팔린다 (콘서트 열기에도 들어간다)
function loyOf(g) { return g && typeof g.loy === 'number' && isFinite(g.loy) ? g.loy : 50; }
function loyAdd(g, v) { if (!g || !isFinite(v)) return 0; const b = loyOf(g); g.loy = U.clamp(Math.round((b + v) * 10) / 10, 0, 100); return Math.round((g.loy - b) * 10) / 10; }
function loyW(v) { return v >= 80 ? '매우 높음' : v >= 62 ? '높음' : v >= 40 ? '보통' : v >= 22 ? '낮음' : '매우 낮음'; }
function loyTxt(g) { const v = Math.round(loyOf(g)); return `${loyW(v)} (${v})`; }
function loyAlbum(g, q, yrs) {
  const Q = g.loyQ = (g.loyQ || []).concat([Math.round(q)]).slice(-3);
  const v = q >= 55 ? Math.min(5, (q - 55) / 6) * (1 + Math.min(1, Math.max(0, yrs || 0) / 6)) + (Q.length >= 3 && Q.every(x => x >= 60) ? 1.5 : 0) : q < 45 ? -Math.min(8, (45 - q) / 3) : 0;
  return loyAdd(g, v);
}
// 활동이 없는 달에 팬이 빠지는 몫(1 - f)에 곱한다: 50이면 그대로, 100이면 0.6배, 0이면 1.4배
function loyDecay(g, f) { return 1 - (1 - f) * (1.4 - loyOf(g) / 125); }
// 앨범 판매: 50이면 그대로, 100이면 1.15배, 0이면 0.85배
function loySaleM(g) { return 0.85 + loyOf(g) * 0.003; }
function loyToast(d, g) { return d ? ['💗', `팬 충성도 ${d > 0 ? '+' : ''}${d} → ${loyTxt(g)}`, d > 0 ? 'g' : 'b'] : null; }
E({
  id: 'idol_sig', cat: '그룹', title: '대표 컨셉 변경', tag: 'career',
  cond: s => s.tracks.idol.st === 'active' && !cAgeOK(s, idolPpl(s, s.tracks.idol.g), s.tracks.idol.g.sig, 1),
  init(s, d) { const g = s.tracks.idol.g, P = idolPpl(s, g); d.old = g.sig; d.young = CONCEPT_FIT[g.sig] === 'young'; d.nw = U.pick(TRENDS.filter(x => cAgeOK(s, P, x, 1))); g.sig = d.nw; },
  text: (s, d) => `${d.young ? '멤버 평균 나이가 스물다섯에 가까워지자' : '아직 멤버들이 어려서'}, 회사가 「${s.tracks.idol.g.name}」의 대표 컨셉을 '${d.old}'에서 ${qro(d.nw)} 바꾸기로 했다. 다음 앨범부터 새 컨셉에 맞춰 간다.`,
  ch: (s, d) => [{ t: '확인', f: () => `그룹 대표 컨셉이 '${d.old}'에서 ${qro(d.nw)} 바뀌었다.` }],
});
// ───── 앨범과 앨범 사이 스케줄 (회사가 잡아 주는 일, 알림) ─────
// 광고는 어느 정도 알려진 그룹부터, 팬미팅은 팬이 모인 그룹부터 들어온다. 정산은 나간 사람끼리 나누고, 연습생·제작 비용을 먼저 갚는다
// 팬미팅 말고는 그 일에 맞는 멤버 몇 명만 나간다 (sc: 그 일에 필요한 능력 점수, take: 나가는 사람 수, 0이면 전원)
// 내 점수가 멤버들 사이에서 밀리면 이번 스케줄에서는 빠진다 (빠지면 알림 없이 기록에만 남는다)
const CF_ITEMS = ['음료', '화장품', '통신사', '치킨', '모바일 게임', '스포츠 브랜드', '아이스크림', '편의점'];
const SHOW_KINDS = ['게임 예능', '먹방 예능', '토크쇼', '여행 예능', '아이돌 체육대회'];
const IDOL_SIDE = [
  // 광고: 외모와 연기(카메라 앞 연기). 그룹 전체 광고도, 몇 명만 찍는 광고도 있다
  { id: 'cf', n: '광고 촬영', w: g => groupFans(g) >= 5e4 ? 1 + Math.min(2, groupFans(g) / 5e5) : 0, take: () => U.pick([0, 1, 2, 3]), sc: x => x.tal.looks * 0.6 + lv(x, 'acting') * 0.4 + (x.tal.star - 50) * 0.2 },
  // 예능: 예능 특기와 유머 감각. 두세 명이 나간다
  { id: 'show', n: '예능 출연', w: () => 1.4, take: () => U.int(2, 3), sc: x => lv(x, 'variety') + (x.tal.humor - 50) * 0.3 },
  // 화보: 외모와 표현력. 전원이 찍기도, 두세 명만 찍기도 한다
  { id: 'photo', n: '화보 촬영', w: () => 1, take: () => U.pick([0, 2, 3]), sc: x => x.tal.looks * 0.7 + x.tal.express * 0.3 },
  // 팬미팅: 전원
  { id: 'meet', n: '팬미팅', w: g => groupFans(g) >= 2e4 ? 1 : 0, take: () => 0, sc: () => 0 },
  // 라디오·자체 콘텐츠: 라이브로 부를 노래나 입담. 두세 명이 나간다
  { id: 'radio', n: '라디오·자체 콘텐츠', w: () => 0.8, take: () => U.int(2, 3), sc: x => Math.max(lv(x, 'vocal'), lv(x, 'variety')) },
];
// 이번 스케줄에 나갈 사람 (나를 포함한 멤버 중 점수 높은 순, 회사 판단이라 조금 운이 섞인다). 점수는 정수로 반올림하고, 같으면 나를 먼저 뽑는다
function sideCast(s, g, kind) {
  const all = [s.me].concat(g.members.filter(id => s.people[id] && s.people[id].alive !== false));
  const take = kind.take();
  if (!take || take >= all.length) return all;
  return all.map(id => ({ id, v: Math.round(kind.sc(s.people[id]) + U.normal(0, 4)) })).sort((a, b) => b.v - a.v || (a.id === s.me ? -1 : b.id === s.me ? 1 : 0)).slice(0, take).map(x => x.id);
}
E({
  id: 'idol_side', cat: '스케줄', tag: 'career',
  live: (s, d) => d.live,
  title: (s, d) => d.n || '스케줄',
  cond: s => s.tracks.idol.st === 'active' && !(s.tracks.idol.promo > 0),
  init(s, d) {
    const t = s.tracks.idol, g = t.g, p = me(s), gf = groupFans(g), main = t.mkt === 'jp' ? 'jp' : 'kr';
    // v157: 예능 감을 익히고 있으면 예능 섭외가 두 배
    const K = U.wpick(IDOL_SIDE, x => x.w(g) * (x.id === 'show' && (t.ways || []).includes('var') ? 2 : 1)), k = K.id;
    const cast = sideCast(s, g, K), n = cast.length, whole = n === g.members.length + 1, castP = cast.filter(id => id !== s.me).map(id => s.people[id]).filter(Boolean);
    const others = cast.filter(id => id !== s.me).map(id => s.people[id].name);
    d.n = K.n;
    // 내가 빠졌으면 기록에만 남긴다
    if (!cast.includes(s.me)) { addLog(s, `${K.n}에는 ${others.join('·')}${josa(others[others.length - 1], '이가').slice(others[others.length - 1].length)} 나갔다. 나는 이번에는 빠졌다.`, 'career'); d.skip = true; return; }
    const who = whole ? `「${g.name}」 멤버 전원` : others.length ? `나와 ${others.join('·')}` : '나 혼자';
    // 누가 나갔는지 (조사까지 붙인 말). 나 혼자면 조사 없이
    const whoS = others.length || whole ? josa(who, '이가') : who;
    const debt0 = t.debt;
    let pay = 0, fans = 0, gfan = 0, fxo = {}, line = '';
    if (k === 'cf') {
      const item = U.pick(CF_ITEMS);
      pay = memberIncome(s, t, (3000e4 + gf * 300) * (whole ? 1 : 0.6) * awMul(s, 'idol'), '광고 정산', n, castP);
      fans = Math.round((300 + gf * 0.004) * (whole ? 1 : 1.6) * popSpeed(s) * myRoom(s, main));
      fxo = { jp: { idol: whole ? 2 : 3 }, fame: whole ? 1 : 2, stress: 3 };
      line = `${whoS} ${item} 광고 모델이 됐다. 하루 종일 같은 장면을 수십 번 찍었다.`;
    } else if (k === 'show') {
      const kind = U.pick(SHOW_KINDS), sk = K.sc(p);
      if (has(p, 'variety')) practice(s, p, 'variety', 2.5);
      pay = memberIncome(s, t, (400e4 + gf * 15) * n / (g.members.length + 1) * awMul(s, 'idol'), '방송 출연료', n, castP);
      fans = Math.round((200 + gf * 0.006) * U.clamp(0.4 + sk / 60, 0.3, 1.6) * popSpeed(s) * myRoom(s, main));
      fxo = { jp: { idol: sk >= 40 ? 2 : 1 }, fame: sk >= 45 ? 3 : 1, stress: 4 };
      line = `${whoS} 그룹을 대표해 ${kind}에 나갔다.` + (sk >= 45 ? ' 내 한마디에 녹화장이 뒤집혔다. 방송이 나간 뒤 내 이름이 검색어에 올랐다.' : sk >= 25 ? ' 무난하게 분량을 챙겼다.' : ' 긴장해서 말을 거의 못 했다. 편집으로 분량이 많이 잘렸다.');
      if (sk >= 45) s.flags.varHit = true;
      line += varLearn(s, sk >= 45);
    } else if (k === 'photo') {
      pay = memberIncome(s, t, (800e4 + gf * 40) * (whole ? 1 : 0.7) * awMul(s, 'idol'), '화보 정산', n, castP);
      fans = Math.round((150 + gf * 0.003) * (whole ? 1 : 1.5) * U.clamp(0.4 + (p.tal.looks - 30) / 60, 0.3, 1.6) * popSpeed(s) * myRoom(s, main));
      fxo = { jp: { idol: 1 }, stress: 2 };
      line = `${whoS} ${U.pick(['패션 잡지', '뷰티 잡지', '남성지', '여성지'])} 화보를 찍었다.` + (p.tal.looks >= 70 ? ' 내 단독 컷이 표지로 뽑혔다.' : '');
    } else if (k === 'meet') {
      pay = memberIncome(s, t, gf * 1200, '팬미팅 정산');
      gfan = Math.round(gf * U.fl(0.01, 0.03));
      g.f[main] = Math.min(FANCAP[main], g.f[main] + gfan);
      fxo = { stress: 4, rep: 1 };
      line = `「${g.name}」 팬미팅을 열었다. ${g.fandom} 앞에서 노래하고, 게임을 하고, 편지를 읽었다.`;
      // 실시간 창 (12-1): 팬미팅 (토크는 내 예능 · 유머, 노래는 그룹 실력)
      d.live = liveStage({ k: 'meet', place: '팬미팅', g: g.name, fd: g.fandom, sx: liveSx(idolPpl(s, g)), mem: idolPpl(s, g).map(x => [x.id === s.me ? actCall(s, 'idol') : callName(x.name), '']), mi: 0,
        z: { fans: (Math.log10(1 + gf) - 4) / 1.2, var: (lv(p, 'variety') + (p.tal.humor - 50) * 0.3 - 35) / 20, perf: (groupPower(s, g) - 45) / 18, star: (g.star - 50) / 25 }, sc: 70 });
    } else {
      if (has(p, 'variety')) practice(s, p, 'variety', 1);
      if (has(p, 'vocal')) useSkill(s, p, 'vocal', 0.5);
      pay = memberIncome(s, t, (150e4 + gf * 5) * n / (g.members.length + 1) * awMul(s, 'idol'), '방송 출연료', n, castP);
      fans = Math.round((80 + gf * 0.002) * popSpeed(s) * myRoom(s, main));
      fxo = { stress: 1 };
      line = `${whoS} ` + U.pick(['라디오 게스트로 나가 라이브를 부르고 수다를 떨었다.', '그룹 자체 콘텐츠를 찍었다. 숙소에서 하루를 보내는 브이로그다.', '음악 방송 MC 대타로 한 주를 채웠다.']);
    }
    const paid = pay > 0 ? `내 몫 ${fmtWon(pay)}` : debt0 > 0 ? '정산금은 연습생·제작 비용을 갚는 데 들어갔다' : '';
    d.txt = line + `\n\n` + [fans ? `내 개인 팬 +${fmtFans(fans)}` : '', gfan ? `그룹 팬 +${fmtFans(gfan)}` : '', paid].filter(Boolean).join(' · ');
    // 특별한 일에도 정산 · 팬 · 그룹 팬을 함께 남긴다 (v89: 자체 콘텐츠처럼 스트레스만 남던 것). 빚을 갚느라 정산이 없으면 남은 비용을 작게
    if (fans) fxo['f' + main] = fans;
    const fxs = fx(s, fxo), ex = [pay > 0 ? `정산 ${fmtWon(pay)}` : '', gfan ? `그룹 팬 +${fmtFans(gfan)}` : ''].filter(Boolean);
    d.log = `${d.n}: ${line.split('. ')[0].replace(/\.$/, '')}.` + (ex.length ? ` (${ex.concat(fxs ? [fxs.slice(2, -1)] : []).join(' · ')})` : fxs);
    d.sub = pay <= 0 && debt0 > 0 && t.debt > 0 ? `정산금은 연습생·제작 비용을 갚는 데 들어갔다 · 남은 비용 ${fmtWon(t.debt)}` : '';
  },
  text: (s, d) => d.txt,
  sub: (s, d) => d.sub || '',
  ch: (s, d) => [{ t: '확인', f: () => d.log }],
});
// ───── 화제의 중심 (떡상): 작은 팀 · 가수가 사건 하나로 크게 뜬다 ─────
// 아이돌 그룹(v117~): 그룹 팬 30만 아래, 데뷔 6개월 뒤부터, 그룹마다 한 번. 확률은 내 스탯과 회사 기획력(숨은 값)으로 정해진다. 터지면 팬이 크게 늘고, 2년 동안 화제성 보너스가 붙어 줄어든다
// v275 — 사용자: "화제가 되는 사건은 지금 그대로 유지하고 나중에 확률만 바꾸자 대신 화제가 되는 사건의 종류 자체는 다양하게 하고 솔로/밴드도 추가"
//   종류를 아이돌 2가지(무대 영상 · 밈) → 9가지로 늘리고, 솔로 가수(solo_boom) · 밴드(band_boom)에도 같은 사건을 넣었다 (각 6가지). 고를 것은 없다 (버튼 하나)
//   한 달에 터질 확률 = BOOM_H[직업] × 종류의 무게(w) × 스탯 배수(boomStatMult — 그 종류의 점수 S가 기준 mid보다 4점 높을 때마다 2배, 최대 3배) × 회사 기획력 배수(boomPlanMult) × 활동 중이면 on · 아니면 off
//   BOOM_H: 직업마다 '데뷔한 팀 · 가수 100에 5~6번'이 되게 맞춘 숫자다 (아이돌은 예전과 같은 빈도 — 예전 0.00055 × (무대 1.5 · 0.75 + 밈 1)을 무게 합 1로 다시 나눈 값). 확률은 사용자가 나중에 정한다 — 이 세 숫자만 바꾸면 된다
//     재 본 것: v274 자동 플레이의 아이돌 125팀이 지낸 같은 달들에서 예전 공식 기댓값 100팀에 5.86번 · 새 공식 5.85번. v275 자동 플레이(봇 510명 — 아이돌 164팀 · 솔로 335명 · 밴드 140팀)의 기댓값은 100에 아이돌 6.9 · 솔로 4.6 · 밴드 5.5번 (실제로 터진 것 11 · 14 · 8번)
//   BOOM_CAP: 팬이 이보다 많으면 '작은 팀'이 아니라 터지지 않는다. 솔로 · 밴드는 곡을 하나라도 낸 뒤, 활동을 시작한 지 6개월 뒤부터, 가수 · 밴드마다 한 번
//   BOOM_ADD: 터졌을 때 느는 팬 = max(지금 팬 × (1.5 + 3 × 크기), 바닥 + 폭 × 크기) × 0.8~1.2. 솔로는 아이돌 그룹의 3분의 2, 밴드는 절반
//   크기(mag 0.15~1) = z^1.5 + (기획력 - 50) ÷ 200. z = (S - z0) ÷ 25 (z0가 없으면 mid - 22). 점수가 높을수록 가파르게 커진다 (z 0.4 → 0.25 · 0.7 → 0.59 · 1 → 1)
//     song: 무대가 아닌 일(밈 · 예능 · 미담 · 추천)로 뜬 것은 곡이 받쳐 줘야 오래 간다 — z = 0.7 × (가장 좋은 곡 점수 - BOOM_SONG) ÷ 35 + 0.3 × 위의 값
//   st: 무대에 서야 생기는 일 (임신 · 산후조리 중에는 없다). need: 그 종류가 생길 수 있는 조건. my: 는 팀 팬 가운데 내 개인 팬이 되는 몫. nm: 기록 · 마일스톤에 적는 이름
//   mid는 자동 플레이(아이돌 200명 · 솔로 130명 · 밴드 150명)에서 터질 수 있는 달들의 점수 가운데 위에서 4분의 1쯤 되는 값이다 (무대 영상 43 · 밈 32는 예전 그대로)
const BOOM_H = { idol: 0.00128, solo: 0.00085, band: 0.00116 };
const BOOM_CAP = { idol: 3e5, solo: 1.5e5, band: 1.5e5 };
const BOOM_ADD = { idol: [3e4, 15e4], solo: [2e4, 10e4], band: [1.5e4, 7.5e4] };
const BOOM_SONG = { idol: 40, solo: 28, band: 38 };
function agPlan(t) { const a = AG[t.ag]; return a && a.plan != null ? a.plan : 50; }
function boomPlanMult(plan) { return 0.25 + 1.5 * Math.pow(plan / 100, 2); }
// 점수가 기준(상위 4분의 1쯤)보다 4점 높을 때마다 확률 2배 (최대 3배)
function boomStatMult(x, mid) { return Math.min(3, Math.pow(2, (x - mid) / 4)); }
// 무대·직캠: 내 춤·노래, 외모·스타성, 그룹 무대 실력
function boomStageS(s, t) { const p = me(s); return lv(p, 'dance') * 0.4 + Math.max(lv(p, 'vocal'), lv(p, 'rap')) * 0.3 + (p.tal.looks - 50) * 0.3 + (p.tal.star - 50) * 0.3 + groupPower(s, t.g) * 0.3; }
// 밈: 내 예능감·유머 감각·스타성 (말 한마디, 개인 채널, 예능 출연이 퍼진다)
function boomMemeS(s, t) { const p = me(s); return 25 + lv(p, 'variety') * 0.5 + (p.tal.humor - 50) * 0.6 + (p.tal.star - 50) * 0.4 + (p.tal.looks - 50) * 0.2; }
// v275: 여러 직업이 같이 쓰는 점수 — 예능 한 장면(예능감 · 유머 감각 · 전달력 · 스타성), 미담(평판 · 성실성 · 팀워크), 유명인의 추천(가장 좋은 곡 · 스타성 · 평판)
function boomTvS(s, p) { return 25 + lv(p, 'variety') * 0.6 + (p.tal.humor - 50) * 0.4 + (p.tal.verbal - 50) * 0.4 + (p.tal.star - 50) * 0.3; }
function boomGoodS(s, p, o) { return 25 + (s.rep - 50) * 0.5 + (p.tal.grit - 50) * 0.3 + (twOf(o) - 50) * 0.2; }
function boomCelebS(s, p, job, t) { const b = boomTop(s, job, t); return 25 + ((b ? b.sc : 0) - 55) * 0.6 + (p.tal.star - 50) * 0.4 + (s.rep - 50) * 0.15; }
const BOOM_KIND = {
  idol: {
    stage: { nm: '무대 영상', w: 0.15, mid: 43, z0: 24, on: 1.5, off: 0.75, st: 1, my: 0.35, S: (s, t) => boomStageS(s, t) },
    chal: { nm: '챌린지', w: 0.14, mid: 37, on: 1.5, off: 0.75, st: 1, my: 0.3, S: (s, t, p) => lv(p, 'dance') * 0.5 + (p.tal.rhythm - 50) * 0.3 + (p.tal.star - 50) * 0.3 + groupPower(s, t.g) * 0.3 },
    live: { nm: '라이브 영상', w: 0.11, mid: 47, on: 1.5, off: 0.75, st: 1, my: 0.35, S: (s, t, p) => Math.max(lv(p, 'vocal'), lv(p, 'rap')) * 0.5 + (p.tal.voice - 50) * 0.3 + (p.tal.music - 50) * 0.2 + groupPower(s, t.g) * 0.3 },
    abroad: { nm: '해외 반응 영상', w: 0.085, mid: 39, my: 0.25, S: (s, t, p) => groupPower(s, t.g) * 0.6 + lv(p, 'dance') * 0.2 + (p.tal.express - 50) * 0.3 + (p.tal.star - 50) * 0.3 },
    meme: { nm: '밈', w: 0.17, mid: 32, song: 1, my: 0.3, S: (s, t) => boomMemeS(s, t) },
    tv: { nm: '예능 한 장면', w: 0.11, mid: 30, song: 1, my: 0.35, S: (s, t, p) => boomTvS(s, p) },
    vlog: { nm: '비하인드 영상', w: 0.09, mid: 34, song: 1, my: 0.3, need: (s, t) => t.g.members.length > 0, S: (s, t, p) => 25 + (p.tal.looks - 50) * 0.4 + (p.tal.star - 50) * 0.4 + (p.tal.humor - 50) * 0.2 + (twOf(t.g) - 50) * 0.3 },
    good: { nm: '미담', w: 0.07, mid: 30, song: 1, my: 0.3, rep: 6, S: (s, t, p) => boomGoodS(s, p, t.g) },
    celeb: { nm: '유명인의 추천', w: 0.075, mid: 39, song: 1, my: 0.25, S: (s, t, p) => boomCelebS(s, p, 'idol', t) },
  },
  solo: {
    cover: { nm: '커버 영상', w: 0.24, mid: 31, S: (s, t, p) => lv(p, soloMain(t)) * 0.5 + (p.tal.voice - 50) * 0.4 + (p.tal.music - 50) * 0.3 + (p.tal.star - 50) * 0.2 },
    live: { nm: '라이브 영상', w: 0.23, mid: 32, on: 1.5, off: 0.75, st: 1, S: (s, t, p) => soloScore(s, t.type) * 0.8 + (p.tal.voice - 50) * 0.2 + (p.tal.express - 50) * 0.3 },
    busk: { nm: '거리 공연 영상', w: 0.14, mid: 23, st: 1, S: (s, t, p) => soloScore(s, t.type) * 0.6 + (p.tal.star - 50) * 0.4 + (p.tal.looks - 50) * 0.3 + (p.tal.express - 50) * 0.2 },
    tv: { nm: '예능 한 장면', w: 0.15, mid: 35, song: 1, S: (s, t, p) => boomTvS(s, p) },
    good: { nm: '미담', w: 0.11, mid: 28, song: 1, rep: 6, S: (s, t, p) => boomGoodS(s, p, null) },
    celeb: { nm: '유명인의 추천', w: 0.13, mid: 29, song: 1, S: (s, t, p) => boomCelebS(s, p, 'solo', t) },
  },
  band: {
    fest: { nm: '페스티벌 무대 영상', w: 0.21, mid: 45, st: 1, my: 0.25, need: (s, t) => t.festY != null, S: (s, t, p) => bandPower(s, t) * 0.8 + (p.tal.star - 50) * 0.3 + (p.tal.express - 50) * 0.2 },
    live: { nm: '공연 라이브 영상', w: 0.28, mid: 48, on: 1.5, off: 0.75, st: 1, my: 0.25, S: (s, t, p) => bandPower(s, t) * 0.6 + lv(p, t.b.my) * 0.3 + (p.tal.music - 50) * 0.2 },
    busk: { nm: '버스킹 영상', w: 0.17, mid: 38, st: 1, my: 0.3, S: (s, t, p) => bandPower(s, t) * 0.5 + (p.tal.star - 50) * 0.4 + (p.tal.looks - 50) * 0.3 + (twOf(t.b) - 50) * 0.2 },
    meme: { nm: '밈', w: 0.14, mid: 28, song: 1, my: 0.35, S: (s, t) => boomMemeS(s, t) },
    good: { nm: '미담', w: 0.09, mid: 34, song: 1, my: 0.3, rep: 6, S: (s, t, p) => boomGoodS(s, p, t.b) },
    celeb: { nm: '유명인의 추천', w: 0.11, mid: 32, song: 1, my: 0.25, S: (s, t, p) => boomCelebS(s, p, 'band', t) },
  },
};
// 직업마다 다른 것: ev 사건 이름 · on 활동하고 있나 · own 한 번 터졌는지 적어 둘 곳(아이돌 · 솔로는 트랙, 밴드는 밴드) · nm 팀 · 가수 이름 · fans 재는 팬 · songs 그 팀 · 가수의 곡들 · add 팬을 더한다 (돌려주는 값: 는 팬 · 그 가운데 내 개인 팬)
const BOOM_JOB = {
  idol: {
    ev: 'idol_boom', on: (s, t) => t.st === 'active' && !!t.g, own: t => t, nm: (s, t) => t.g.name, fans: (s, t) => groupFans(t.g),
    songs: (s, t) => s.works.filter(w => w.by === t.g.name && w.sc != null),
    add(s, t, add, my) { const m = t.mkt === 'jp' ? 'jp' : 'kr', mine = Math.round(add * my * myRoom(s, m)); t.g.f[m] = Math.min(FANCAP[m], t.g.f[m] + add); s.fans[m] += mine; return { add, my: mine }; },
  },
  solo: {
    ev: 'solo_boom', on: (s, t) => t.st === 'indie' || t.st === 'signed', own: t => t, nm: s => actName(s, 'solo'), fans: s => totalFans(s),
    songs: s => s.works.filter(w => w.type === '싱글' && w.sc != null),
    add(s, t, add) { const m = t.mkt || 'kr', a = Math.round(add * myRoom(s, m)); s.fans[m] += a; return { add: a, my: 0 }; },
  },
  band: {
    ev: 'band_boom', on: (s, t) => (t.st === 'indie' || t.st === 'signed') && !!t.b, own: t => t.b, nm: (s, t) => t.b.name, fans: (s, t) => t.b.f,
    songs: (s, t) => s.works.filter(w => w.type === '밴드 싱글' && w.by === `「${t.b.name}」` && w.sc != null),
    add(s, t, add, my) { const mine = Math.round(add * my * myRoom(s, 'kr')); t.b.f += add; s.fans.kr += mine; return { add, my: mine }; },
  },
};
// 그 팀 · 가수의 곡 가운데 가장 좋았던 것
function boomTop(s, job, t) { return BOOM_JOB[job].songs(s, t).sort((a, b) => b.sc - a.sc)[0] || null; }
// v275: 활동 중인 곡 — 그 팀 · 가수의 새 곡(역주행 곡은 빼고)이 아직 음원 차트 8주를 돌고 있다. 없으면 null
function boomNowSong(s, job, t) { const L = chartList(s).filter(e => e && e.job === job && !e.bk && !e.fin && Array.isArray(e.wk) && e.wk.length < chartN(e) && chartNow(s, e).t === t); return L[L.length - 1] || null; }
// 활동 중인가: 지금 곡이 차트를 돌고 있다. 아이돌은 활동기(t.promo)도
function boomActive(s, job, t) { return !!boomNowSong(s, job, t) || (job === 'idol' && t.promo > 0); }
// 화제성 보너스: 터진 뒤 2년 동안 줄어들며 다음 곡 점수에 붙는다 (o: 아이돌 · 솔로는 트랙, 밴드는 밴드)
function boomBuzz(o) { return o && o.buzz > 0 ? (o.buzzB || 0) * o.buzz / 24 : 0; }
// 달마다: 이번 달에 터지는가 (직업별 달 처리에서 부른다)
function boomCheck(s, job, t) {
  const J = BOOM_JOB[job], o = J.own(t);
  if (!o || o.boomed || t.months < 6 || (job !== 'idol' && !(t.rel > 0)) || J.fans(s, t) >= BOOM_CAP[job] || hasQ(s, J.ev)) return;
  const p = me(s), pl = boomPlanMult(agPlan(t)), act = boomActive(s, job, t), rest = matRest(s), KD = BOOM_KIND[job];
  for (const k in KD) {
    const K = KD[k];
    // v259: 무대에 서야 생기는 일은 내가 무대에 설 때만 (임신 · 산후조리 중에는 없다)
    if ((K.st && rest) || (K.need && !K.need(s, t))) continue;
    if (U.chance(BOOM_H[job] * K.w * boomStatMult(K.S(s, t, p), K.mid) * pl * (act ? K.on || 1 : K.off || 1))) { queueEv(s, J.ev, 0, { kind: k }); return; }
  }
}
// 사건 글: 무엇이 퍼졌는지만 적는다 (공개 뒤 사람들 반응은 커뮤니티 창에만). {n}에는 추천한 업계 인물이 들어간다 (boomCeleb)
const BOOM_TEXT = {
  idol: {
    stage: [
      '음악방송 직캠 하나가 SNS에서 퍼졌다. 내 표정과 춤선만 따로 잘라 낸 영상이 몇백만 번 돌았다.',
      '비 오는 야외 무대에서 몇 번이고 미끄러지면서도 끝까지 해낸 영상이 퍼졌다.',
      '대학 축제 무대 직캠이 알고리즘을 탔다. 하루 사이에 조회수가 몇십 배로 뛰었다.',
    ],
    chal: [
      '우리 곡 후렴 안무를 따라 추는 챌린지가 숏폼에서 퍼졌다. 유명 가수와 배우들까지 따라 춘 영상을 올렸다.',
      '대기실에서 장난처럼 찍어 올린 안무 영상이 챌린지가 됐다. 학교와 회사에서 따라 춘 영상이 줄줄이 올라왔다.',
      '안무의 손동작 하나가 숏폼에서 유행이 됐다. 아이부터 어른까지 따라 한 영상이 끝없이 올라왔다.',
    ],
    live: [
      '라디오에서 반주 없이 부른 영상이 퍼졌다. 내 목소리만 담긴 한 소절이 몇백만 번 돌았다.',
      '음악방송 앙코르 무대에서 라이브로 부른 영상이 퍼졌다. 춤추면서도 흔들리지 않는 노래가 화제가 됐다.',
      '마이크 소리만 따로 딴 우리 무대 영상이 퍼졌다. 생목소리가 그대로 담긴 영상이다.',
    ],
    abroad: [
      '해외 유명 채널이 우리 무대를 보고 놀라는 영상을 올렸다. 나라 밖에서 먼저 퍼진 뒤 거꾸로 국내에 알려졌다.',
      '해외 춤 채널이 우리 안무를 한 동작씩 뜯어본 영상이 퍼졌다. 여러 나라 말 자막이 붙어 돌았다.',
      '해외 팬이 만든 우리 무대 모음 영상이 알고리즘을 탔다. 나라 밖에서 먼저 이름이 알려졌다.',
    ],
    meme: [
      '예능에서 무심코 한 말 한마디가 밈이 됐다. 다들 따라 하는 사이 우리 노래까지 같이 퍼졌다.',
      '고향 말투로 외친 한마디가 담긴 영상이 퍼져 밈이 됐다. 그 한마디가 방송 자막과 광고에까지 쓰였다.',
      '멤버 개인 채널에 올린 영상이 퍼지면서 멤버들 캐릭터가 화제가 됐다.',
    ],
    tv: [
      '예능에 나가 보여 준 개인기 장면이 잘려서 퍼졌다. 몇십 초짜리 그 영상이 방송보다 더 많이 돌았다.',
      '예능 게임에서 끝까지 포기하지 않던 장면이 퍼졌다. 그 장면만 모은 영상이 여기저기 올라왔다.',
      '토크 예능에서 연습생 시절 이야기를 꺼낸 장면이 퍼졌다. 그 회차가 다시 보기 순위 맨 위에 올랐다.',
    ],
    vlog: [
      '숙소에서 찍은 브이로그가 알고리즘을 탔다. 멤버들끼리 티격태격하는 평범한 하루가 담긴 영상이다.',
      '컴백 준비 과정을 담은 비하인드 영상이 퍼졌다. 새벽까지 안무를 맞추는 연습실 장면이 화제가 됐다.',
      '무대 뒤에서 서로 챙겨 주는 멤버들 모습이 담긴 영상이 퍼졌다. 그 장면만 모은 영상이 줄줄이 올라왔다.',
    ],
    good: [
      '스태프가 올린 글 하나가 퍼졌다. 촬영장에서 내가 막내 스태프들까지 챙기던 이야기다.',
      '데뷔 전부터 몰래 이어 온 봉사 활동이 뒤늦게 알려졌다. 기사가 나고 이름이 검색어에 올랐다.',
      '팬 사인회에서 몸이 안 좋은 팬을 끝까지 챙긴 일이 알려졌다. 그 자리에 있던 사람이 올린 글이 퍼졌다.',
    ],
    celeb: [
      '{n} 방송에서 요즘 듣는 노래로 우리 곡을 꼽았다. 그 장면이 퍼지면서 그룹 이름이 검색어에 올랐다.',
      '{n} 개인 SNS에 우리 무대 영상을 올렸다. 그 글이 퍼지면서 그룹 이름이 알려졌다.',
    ],
  },
  solo: {
    cover: [
      '내가 올린 커버 영상 하나가 알고리즘을 탔다. 원곡 가수가 그 영상을 자기 SNS에 올리면서 더 퍼졌다.',
      '옛 노래를 내 식으로 바꿔 부른 영상이 퍼졌다. 한 소절만 잘라 낸 영상이 몇백만 번 돌았다.',
      '방 안에서 반주 하나에 맞춰 부른 커버 영상이 퍼졌다. 여러 나라 말 자막이 붙어 돌았다.',
    ],
    live: [
      '라디오에서 반주 없이 부른 영상이 퍼졌다. 내 목소리만 담긴 한 소절이 몇백만 번 돌았다.',
      '음악방송에서 라이브로 부른 무대 영상이 퍼졌다. 마이크 소리만 따로 딴 영상까지 올라왔다.',
      '작은 공연장에서 부른 라이브 영상이 알고리즘을 탔다. 관객이 휴대폰으로 찍어 올린 영상이다.',
    ],
    busk: [
      '길거리에서 노래하던 영상이 퍼졌다. 지나가던 사람이 찍어 올린 영상이 하루 만에 몇백만 번 돌았다.',
      '비 오는 날 우산도 없이 끝까지 부른 거리 공연 영상이 퍼졌다.',
      '지하철역 앞 거리 공연 영상이 알고리즘을 탔다. 발길을 멈춘 사람이 점점 늘어나는 모습이 그대로 담겼다.',
    ],
    tv: [
      '예능에서 무심코 한 말 한마디가 퍼졌다. 다들 따라 하는 사이 내 노래까지 같이 퍼졌다.',
      '토크 예능에서 무명 시절 이야기를 꺼낸 장면이 퍼졌다. 그 회차가 다시 보기 순위 맨 위에 올랐다.',
      '예능에서 즉석으로 한 소절 부른 장면이 잘려서 퍼졌다. 몇십 초짜리 그 영상이 방송보다 더 많이 돌았다.',
    ],
    good: [
      '스태프가 올린 글 하나가 퍼졌다. 공연장에서 내가 막내 스태프들까지 챙기던 이야기다.',
      '몰래 이어 온 기부가 뒤늦게 알려졌다. 기사가 나고 이름이 검색어에 올랐다.',
      '공연에 온 몸이 안 좋은 팬을 끝까지 챙긴 일이 알려졌다. 그 자리에 있던 사람이 올린 글이 퍼졌다.',
    ],
    celeb: [
      '{n} 방송에서 요즘 듣는 노래로 내 곡을 꼽았다. 그 장면이 퍼지면서 내 이름이 검색어에 올랐다.',
      '{n} 개인 SNS에 내 노래를 올렸다. 그 글이 퍼지면서 이름이 알려졌다.',
    ],
  },
  band: {
    fest: [
      '페스티벌 무대 영상이 알고리즘을 탔다. 낮 공연인데도 관객이 끝없이 몰려드는 모습이 그대로 담겼다.',
      '비가 쏟아지는 페스티벌에서 끝까지 연주한 영상이 퍼졌다.',
      '페스티벌 관객이 다 같이 우리 노래를 따라 부르는 영상이 퍼졌다.',
    ],
    live: [
      '클럽 공연 라이브 영상이 알고리즘을 탔다. 관객이 휴대폰으로 찍어 올린 영상이다.',
      '공연에서 기타 줄이 끊어진 채로 끝까지 연주한 영상이 퍼졌다.',
      '방송국 라이브 무대 영상이 퍼졌다. 연주만 따로 잘라 낸 영상이 몇백만 번 돌았다.',
    ],
    busk: [
      '길거리에서 연주하던 영상이 퍼졌다. 지나가던 사람이 찍어 올린 영상이 하루 만에 몇백만 번 돌았다.',
      '바닷가 버스킹 영상이 알고리즘을 탔다. 발길을 멈춘 사람이 점점 늘어나는 모습이 그대로 담겼다.',
      '비 오는 날 천막 아래에서 끝까지 연주한 버스킹 영상이 퍼졌다.',
    ],
    meme: [
      '공연 중에 무심코 한 말 한마디가 밈이 됐다. 다들 따라 하는 사이 우리 노래까지 같이 퍼졌다.',
      '합주실에서 장난처럼 찍어 올린 영상이 밈이 됐다. 따라 한 영상이 줄줄이 올라왔다.',
      '멤버들끼리 티격태격하는 영상이 퍼지면서 멤버들 캐릭터가 화제가 됐다.',
    ],
    good: [
      '공연장 스태프가 올린 글 하나가 퍼졌다. 공연이 끝난 뒤 우리가 끝까지 남아 뒷정리를 돕던 이야기다.',
      '몰래 이어 온 재능 기부 공연이 뒤늦게 알려졌다. 기사가 나고 밴드 이름이 검색어에 올랐다.',
      '공연에 온 몸이 안 좋은 팬을 끝까지 챙긴 일이 알려졌다. 그 자리에 있던 사람이 올린 글이 퍼졌다.',
    ],
    celeb: [
      '{n} 방송에서 요즘 듣는 노래로 우리 곡을 꼽았다. 그 장면이 퍼지면서 밴드 이름이 검색어에 올랐다.',
      '{n} 개인 SNS에 우리 공연 영상을 올렸다. 그 글이 퍼지면서 밴드 이름이 알려졌다.',
    ],
  },
};
// 추천한 유명인: 요즘 인기 있는 업계 인물 가운데 한 명 (없으면 '유명 배우가')
function boomCeleb(s, who) {
  const L = typeof npcList === 'function' ? npcList(s).filter(n => n.pop >= 60 && n.ph !== 'rest' && n.n !== who) : [];
  if (!L.length) return '유명 배우가';
  const n = U.pick(L);
  return josa(`${NPC_F[n.f].n} ${n.n}`, '이가');
}
// 터졌다 (사건이 준비될 때): 팬이 크게 늘고, 활동 중이면 지금 곡이 치고 올라오고(다음 달 '⭐ 화제'), 비활동기면 옛 곡이 4주 동안 역주행한다
function boomInit(s, d, job) {
  const J = BOOM_JOB[job], t = s.tracks[job], KD = BOOM_KIND[job], p = me(s);
  if (!KD[d.kind]) d.kind = Object.keys(KD)[0];
  const K = KD[d.kind], o = J.own(t), who = J.nm(s, t);
  o.boomed = true;
  d.who = who; d.v = U.pick(BOOM_TEXT[job][d.kind]).replace('{n}', boomCeleb(s, who));
  // 활동 중인 곡(now)이 있거나 아이돌 활동기면 역주행은 없다. 역주행할 곡(best): 활동이 끝난 곡 가운데 가장 좋았던 것
  const now = boomNowSong(s, job, t), act = !!now || (job === 'idol' && t.promo > 0), W = J.songs(s, t).sort((a, b) => b.sc - a.sc), top = W[0] || null;
  const onCh = chartList(s).filter(x => !x.fin).map(x => x.id), best = act ? null : W.filter(w => !(w.card && w.card.cid && onCh.includes(w.card.cid)))[0] || null;
  // 터지는 크기: 그 종류의 점수가 높을수록 가파르게 (z^1.5). 무대가 아닌 일은 예전 곡이 얼마나 좋았는지가 크다(좋은 음악이 받쳐 줘야 오래 간다). 기획력이 좋으면 회사가 기회를 더 잘 살린다
  const zs = U.clamp((K.S(s, t, p) - (K.z0 != null ? K.z0 : K.mid - 22)) / 25, 0, 1.3), z = K.song ? 0.7 * U.clamp(((top ? top.sc : 50) - BOOM_SONG[job]) / 35, 0, 1.3) + 0.3 * zs : zs;
  const mag = U.clamp(Math.pow(z, 1.5) + (agPlan(t) - 50) / 200, 0.15, 1), A = BOOM_ADD[job];
  const r = J.add(s, t, Math.round(Math.max(J.fans(s, t) * (1.5 + 3 * mag), A[0] + A[1] * mag) * U.fl(0.8, 1.2)), K.my || 0.3);
  d.add = r.add; d.my = r.my; d.gf = J.fans(s, t);
  let cmT = top ? top.title : '', cmN = 'star';
  if (now) {
    // 활동 중: 지금 곡에 표시해 두면 다음 달 첫 주에 순위가 올랐을 때 '⭐ 화제'가 붙는다 (chartMonth). 순위가 오를 것이 뻔할 때만 글에 그렇게 적는다
    const st = chartNow(s, now), hx = chartRankXOf(chartPwEst(now, st.fans, st.tier) * 0.92), r0 = now.wk[now.wk.length - 1];
    now.bm = 1; d.now = now.title; d.up = hx <= 100 && (!now.lx || hx < now.lx) && (!r0 || hx < r0) ? 1 : 0; cmT = now.title;
  } else if (best) {
    // v224: 역주행 순위도 화력으로: 화제가 된 뒤의 팬으로 셈한다
    // v274: 역주행한 곡이 차트 진행 목록에 다시 오른다 (chartBack) — 여기서는 첫 주 순위와 첫 주 음원 몫만, 나머지는 다음 달에(chartMonth) 들어오고 '역주행 성적' 창이 뜬다. v275: 8주 → 4주, 비활동기에만
    const ck = chartBack(s, job, t, best, U.clamp(best.sc + 2 + mag * 12 + U.normal(0, 4), 0, 100), d.gf);
    if (ck) {
      d.song = best.title; d.ago = calY(s) - best.y; d.peak = ck.peak; d.wk1 = 1;
      d.pay = chartBackPay(s, ck.e, t, ck.peak); d.pd = ck.e.pay ? 1 : 0;
      if (job !== 'solo') teamBack(s, job, t);
      cmT = best.title; cmN = 'back';
    } else d.old = best.title;
  }
  if (cmT && typeof commSpec === 'function') d.cm = commSpec(s, { k: 'chart', bd: '음악 게시판', t: cmT, me: who, tn: cmN });
  o.buzz = 24; o.buzzB = 4 + mag * 6;
  milestone(s, `${age(s)}세에 ${josa(K.nm, '으로')} ${job === 'idol' ? `${josa(`「${who}」`, '이가')} ` : job === 'band' ? `${josa(`밴드 「${who}」`, '이가')} ` : ''}크게 화제가 됐다.`);
}
function boomText(s, d, job) {
  const J = BOOM_JOB[job], t = s.tracks[job], who = d.who || J.nm(s, t);
  let x = `${d.v}\n\n` + (job === 'idol' ? `그룹 팬 +${fmtFans(d.add)} → ${fmtFans(d.gf)} · 내 개인 팬 +${fmtFans(d.my)}` : job === 'band' ? `밴드 팬 +${fmtFans(d.add)} → ${fmtFans(d.gf)} · 내 팬 +${fmtFans(d.my)}` : `내 팬 +${fmtFans(d.add)} → ${fmtFans(d.gf)}`);
  if (d.now) x += `\n활동 중인 ${josa(`「${d.now}」`, '을를')} 찾아 듣는 사람이 크게 늘었다.${d.up ? ' 음원 차트 순위도 다시 오르고 있다.' : ''}`;
  else if (d.song) {
    x += `\n${d.ago >= 1 ? `${d.ago}년 전에 낸 ` : ''}${josa(`「${d.song}」`, '이가')} 역주행했다. ${d.wk1 ? chartText1(d.peak) : chartText(d.peak)}.`;
    if (d.pay) x += d.wk1 ? `\n역주행 첫 주 정산금 ${fmtWon(d.pay)}. 남은 음원 몫은 다음 달에 들어온다.` : `\n역주행 정산금 ${fmtWon(d.pay)}.`;
    else if ((d.pd || job === 'idol') && d.peak && t.debt > 0) x += `\n아직 갚아야 할 ${job === 'idol' ? '연습생·제작 ' : ''}비용이 ${fmtWon(t.debt)} 남아 이번 정산금은 비용을 갚는 데 들어갔다.`;
  } else if (d.old) x += `\n${josa(`「${d.old}」`, '을를')} 다시 찾아 듣는 사람도 늘었지만, 음원 차트에 들지는 못했다.`;
  return x + (job === 'solo' ? `\n\n한동안 어디서나 내 이름이 들린다. 이 관심이 다음 곡까지 이어질지는 지금부터다.` : `\n\n한동안 ${josa(`${job === 'band' ? '밴드 ' : ''}「${who}」`, '이가')} 어디서나 화제다. 이 관심이 다음 ${job === 'idol' ? '앨범' : '곡'}까지 이어질지는 지금부터다.`);
}
// 버튼 하나: 기록에 남는 한 줄 (무엇으로 화제가 됐는지)
function boomDone(s, d, job) {
  const K = BOOM_KIND[job][d.kind] || {}, who = d.who || BOOM_JOB[job].nm(s, s.tracks[job]);
  return `${josa(K.nm || '영상', '으로')} ${job === 'solo' ? '크게 ' : `${josa(`${job === 'band' ? '밴드 ' : ''}「${who}」`, '이가')} `}화제가 됐다.` + fx(s, { jp: { [job]: 10 }, fame: 8, rep: K.rep || 3 });
}
// v275: 고를 것은 없지만 창으로 띄운다 (keepPop) — 창 없이 처리되면 기록에 버튼의 한 줄만 남아, 무엇이 퍼졌는지 · 팬이 얼마나 늘었는지 · 어느 곡이 오르는지를 볼 곳이 없다
E({
  id: 'idol_boom', cat: '화제', title: '화제의 중심', tag: 'career', keepPop: true,
  cond: s => BOOM_JOB.idol.on(s, s.tracks.idol),
  plio: (s, d) => d.cm || null,
  init(s, d) { boomInit(s, d, 'idol'); },
  text: (s, d) => boomText(s, d, 'idol'),
  ch: () => [{ t: '이 기회를 놓치지 않는다', f: (s, d) => boomDone(s, d, 'idol') }],
});
E({
  id: 'solo_boom', cat: '화제', title: '화제의 중심', tag: 'career', keepPop: true,
  cond: s => BOOM_JOB.solo.on(s, s.tracks.solo),
  plio: (s, d) => d.cm || null,
  init(s, d) { boomInit(s, d, 'solo'); },
  text: (s, d) => boomText(s, d, 'solo'),
  ch: () => [{ t: '이 기회를 놓치지 않는다', f: (s, d) => boomDone(s, d, 'solo') }],
});
E({
  id: 'band_boom', cat: '화제', title: '화제의 중심', tag: 'career', keepPop: true,
  cond: s => BOOM_JOB.band.on(s, s.tracks.band),
  plio: (s, d) => d.cm || null,
  init(s, d) { boomInit(s, d, 'band'); },
  text: (s, d) => boomText(s, d, 'band'),
  ch: () => [{ t: '이 기회를 놓치지 않는다', f: (s, d) => boomDone(s, d, 'band') }],
});
// 정산: 회사 몫을 떼고 멤버 수로 나눈다. 연습생 비용과 제작비를 다 갚기 전에는 빚부터 갚는다
// n: 나눠 갖는 사람 수 (스케줄에 일부만 나가면 나간 사람끼리 나눈다. 없으면 멤버 전원)
// 정산서를 남긴다 (v118 UI C2). 비용을 다 갚는 순간은 창으로 (C4)
// who (v259): 같이 나눠 받는 멤버들 (일부만 나간 스케줄일 때. 없으면 멤버 전원) — 그 사람들에게 각자 몫을 적는다
function memberIncome(s, t, rev, label, n, who) {
  if (!(rev > 0)) return 0;
  const r = billPay(s, { t, rev, cut: t.cut, n: n || t.g.members.length + 1, team: '그룹', what: label, job: 'idol', costN: '연습생 · 제작 비용', who });
  if (r.pay > 0 && t.debt <= 0 && !t.firstPay) { t.firstPay = true; debtClear(s, 'idol', t); }
  return r.share;
}
// 포지션: 메인보컬·메인래퍼·비주얼은 꼭 한 명씩. 나머지는 잘하는 쪽으로
function assignIdolPos(s, ids) {
  const P = id => s.people[id], left = ids.slice(), pos = {};
  // v199: 혼자 데뷔한 아이돌(솔로)은 포지션 대신 '솔로'
  if (ids.length === 1) { pos[ids[0]] = '솔로'; return pos; }
  const take = (name, f) => { if (!left.length) return; const b = left.slice().sort((a, c) => f(P(c)) - f(P(a)))[0]; pos[b] = name; left.splice(left.indexOf(b), 1); };
  take('메인보컬', x => lv(x, 'vocal'));
  take('메인래퍼', x => lv(x, 'rap') + lv(x, 'dance') * 0.1);
  take('비주얼', x => x.tal.looks);
  take('메인댄서', x => lv(x, 'dance'));
  for (const id of left) { const x = P(id); pos[id] = lv(x, 'vocal') >= lv(x, 'dance') && lv(x, 'vocal') >= lv(x, 'rap') ? (U.chance(0.5) ? '리드보컬' : '서브보컬') : lv(x, 'rap') > lv(x, 'dance') ? '서브래퍼' : '리드댄서'; }
  const byAge = ids.slice().sort((a, b) => P(a).by - P(b).by);
  pos[byAge[0]] += ' · 리더'; pos[byAge[byAge.length - 1]] += ' · 막내';
  return pos;
}
// 그룹 실력: 주인공이 절반(50%)을 차지하고, 나머지 절반은 다른 멤버들이 똑같이 나눈다 (내가 잘하면 그룹이 같이 산다)
function groupPower(s, g) {
  const all = [s.me].concat(g.members).map(id => s.people[id]).filter(Boolean);
  const at = name => all.find(x => (g.pos[x.id] || '').startsWith(name));
  const mine = s.people[s.me], others = all.filter(x => x.id !== s.me);
  const avg = f => !others.length ? f(mine) : f(mine) * 0.5 + others.reduce((a, x) => a + f(x), 0) / others.length * 0.5;
  const mv = at('메인보컬'), mr = at('메인래퍼'), vs = at('비주얼');
  // v117: 팀워크만큼 0.8~1.2배
  return ((mv ? lv(mv, 'vocal') : 0) * 0.25 + (mr ? lv(mr, 'rap') : 0) * 0.15 + avg(x => lv(x, 'dance')) * 0.25 + avg(x => Math.max(lv(x, 'vocal'), lv(x, 'rap'))) * 0.25 + avg(x => lv(x, 'variety')) * 0.1 + (vs ? (vs.tal.looks - 50) * 0.15 : 0)) * twMul(g);
}
// v252: 멤버가 예전보다 잘 크는 만큼(MATE_GROW) 그룹 실력이 오르고 팬도 따라 빨리 는다. 앨범으로 새로 느는 팬에, 그 나라 그룹 팬이 5천 명(IDOL_FAN.soft)을 넘으면 (5천 ÷ 팬)^IDOL_FAN.pow을 곱한다 (줄어드는 팬에는 곱하지 않는다)
//   재 본 것(SIMC 아이돌, 데뷔 뒤 그룹 팬 가운데값 — 예전 → 누르지 않으면 → 지금): 2년 1.9만 → 2.3만 넘게 → 2.0만 · 5년 5.9만 → 7.1만 넘게 → 6.3만 · 8년 10.5만 → 12.7만 넘게 → 10.5만
const IDOL_FAN = { soft: 5000, pow: 0.15 };
function idolFanK(f) { return f > IDOL_FAN.soft ? Math.pow(IDOL_FAN.soft / f, IDOL_FAN.pow) : 1; }
function newGroupName(s, size) {
  const used = new Set(s.usedNames || []);
  let n, tries = 0;
  do { n = groupNameRaw(size); tries++; } while ((used.has(n) || nameTaken(n)) && tries < 30);
  (s.usedNames = s.usedNames || []).push(n);
  return n;
}
// 내가 속한 아이돌 그룹의 멤버들 (나 포함)
function idolPpl(s, g) { return [me(s)].concat(g.members.map(id => s.people[id]).filter(Boolean)); }
// 그룹 나이에 맞지 않는 컨셉(반토막 나는 것)는 대표 컨셉으로, 대표 컨셉도 안 맞으면 맞는 것 중에서 고른다 (v97)
function fitConcept(s, g, c) { const P = idolPpl(s, g); return cAgeOK(s, P, c, 1) ? c : cAgeOK(s, P, g.sig, 1) ? g.sig : U.pick(TRENDS.filter(x => cAgeOK(s, P, x, 1))); }
function makeGroup(s, t, surv) {
  const ag = AG[t.ag], p = me(s);
  const size = U.int(4, 7), ids = [];
  for (const n of people(s, n => n.rel === '동기' && n.trainee === t.ag && n.g === p.g)) if (ids.length < size - 1 && U.chance(0.6)) ids.push(n.id);
  while (ids.length < size - 1) {
    const main = U.pick(['vocal', 'dance', 'rap', 'vocal']);
    ids.push(makeMusicMate(s, { g: p.g, rel: '멤버', job: '아이돌', met: '같은 그룹 멤버', mkt: ag.mkt, tal: ['music', 'voice', 'rhythm', 'looks', 'star'], sk: { vocal: ag.thr + (main === 'vocal' ? 10 : 0), dance: ag.thr + (main === 'dance' ? 10 : 0), rap: main === 'rap' ? ag.thr + 10 : ag.thr - 8, variety: ag.thr - 12 } }).id);
  }
  for (const id of ids) { const n = s.people[id]; n.rel = '멤버'; n.job = '아이돌'; n.trainee = null; n.aff = Math.max(n.aff, 40); n.metOrg = ag.n; }
  const all = [s.me].concat(ids);
  uniqNames(s, all); // 같은 그룹에 동명이인은 없다 (v163)
  const star = Math.round(all.reduce((a, id) => a + s.people[id].tal.star, 0) / all.length + U.normal(0, 6));
  return { tw: surv ? 20 : 30, name: newGroupName(s, all.length), fandom: U.pick(FANDOM_NAMES), members: ids, pos: assignIdolPos(s, all), mo: U.normal(0, 4) + (agPlan(t) - 50) * 0.04, sig: U.pick(TRENDS.filter(x => cAgeOK(s, all.map(id => s.people[id]).filter(Boolean), x, 1))), star: U.clamp(star, 10, 98), f: { kr: 0, jp: 0, us: 0 }, base: ag.tier * 3000 + U.int(300, 2000) + (surv || 0) };
}
// 아이돌 곡 점수에 붙는 회사 크기 보너스 (다른 직업은 등급×4 그대로). 소형과 중형보다 중형과 대형 차이가 훨씬 크다
const IDOL_TIER_B = [0, 7, 9, 13];
// 앨범 점수 흐름 조절: 신인 관심(데뷔 첫해), 대중 피로도(3년 뒤 해마다, 최대)
const IDOL_CURVE = { rookie: 3.2, rate: 0.5, max: 3.2 };
const IDOL_ALBUM_MULT = 1.9;
// a: 회사가 만든 앨범 (v154 album.js albKeep). 없으면(예전 세이브) 예전처럼 회사 크기만큼의 곡
// v259: 내가 임신 · 산후조리 중이면(away — 1 임신 · 2 산후조리) 그룹은 나 없이 활동한다. 음악 방송 · 무대로 느는 내 팬과 무대 실시간 창은 없고, 음반 · 음원 몫(정산)과 그룹 팬 · 점수는 그대로다
function idolRelease(s, t, c, debut, a) {
  const g = t.g, gf = groupFans(g), p = me(s), away = matRest(s) ? (pregMe(s) ? 1 : 2) : 0;
  const q = (a ? a.q : boughtQ(t.tier)) + (t.anrQ || 0) + (agPlan(t) - 50) * 0.08;
  const buzz = t.buzz > 0 ? (t.buzzB || 0) * t.buzz / 24 : 0;
  // 그룹 흐름(숨은 값): 앨범마다 조금씩 바뀐다. 좋은 흐름이 몇 앨범 이어지기도, 나쁜 흐름이 이어지기도 한다 (데뷔 때부터 그룹마다 다르다)
  if (g.mo == null) g.mo = U.normal(0, 4);
  // 대중 피로도: 데뷔 3년이 지나면 해마다 반응이 조금씩 무뎌진다 (최대 IDOL_CURVE.max). 오래 버티려면 실력과 흐름이 받쳐 줘야 한다
  const tired = Math.min(IDOL_CURVE.max, Math.max(0, t.months / 12 - 3) * IDOL_CURVE.rate);
  // 신인 관심: 데뷔 첫해에는 새 그룹이라는 것만으로 조금 더 봐 준다
  const rookie = t.months < 12 ? IDOL_CURVE.rookie : 0;
  // 회사 크기 보너스는 아이돌만 따로
  // 컨셉 궁합 (v97): 멤버들의 재능 · 나이 · 랩
  const cf = cFit(s, c, [p].concat(g.members.map(id => s.people[id]).filter(Boolean)), stageYrs(s));
  // v157: 이번 한 번의 보탬 — 안무 수정(무대) · 내 파트가 늘거나 줄었으면 내 몫 (idolev.js)
  const ob = typeof idolTakeB === 'function' ? idolTakeB(t) : { st: 0, part: 0 };
  const run = cRunN(g, c), tire = cTireB(g, c); cTireLog(s, g, c, `「${g.name}」: `); cRunAdd(g, c); // v235: 같은 분위기가 다섯 번째부터 · v268 run: 이번 앨범 앞에 같은 분위기를 연달아 낸 횟수
  const sc = songScore(s, { job: 'idol', perf: cPerf(groupPower(s, g), cf), q, fans: gf, tier: 0, trend: c === s.trend, bonus: IDOL_TIER_B[t.tier] + (g.star - 50) * 0.12 + (c === g.sig ? 3 : 0) + Math.min(t.cbCount, 6) * 0.6 + buzz + g.mo - tired + rookie + cScoreB(cf) + ob.st + tire });
  g.mo = g.mo * 0.6 + U.normal(0, 4.5);
  const title = a ? a.title : songTitle();
  const ck = chartStart(s, { job: 'idol', title, who: g.name, sc, fans: gf }), peak = ck.peak; // v223: 순위는 화력으로 · v271: 주 단위 — 여기 peak는 첫 주 순위 (그 뒤는 달마다 chartMonth)
  jpopWork(s, 'idol', sc);
  const main = t.mkt === 'jp' ? 'jp' : 'kr';
  const gain = { kr: 0, jp: 0, us: 0 };
  gain[main] = fanGainRaw(sc, g.f[main], 0.6 + t.tier * 0.25, starCap(g.star, main));
  if (debut) gain[main] = Math.max(gain[main], U.int(150, 800));
  const pos = Math.max(0, gain[main]);
  // 진출한 나라에서는 그 나라 말을 잘할수록 반응이 커진다 (말을 못 하면 0.3배, 30레벨 0.8배, 60레벨 1.3배, 100레벨 2배쯤)
  if (main === 'kr') gain.jp = t.jpDebut ? Math.round(fanGainRaw(sc - 3, g.f.jp, 0.5, starCap(g.star, 'jp')) * langMult(p, 'jp')) : Math.round(pos * 0.04);
  else gain.kr = Math.round(pos * 0.05);
  gain.us = t.usDebut ? Math.round(fanGainRaw(sc - 6, g.f.us, 0.5, starCap(g.star, 'us')) * langMult(p, 'en')) : Math.round(pos * 0.02);
  MK.forEach(m => { if (gain[m] > 0) gain[m] = Math.round(gain[m] * idolFanK(g.f[m])); }); // v252
  MK.forEach(m => { g.f[m] = U.clamp(g.f[m] + gain[m], 0, FANCAP[m]); });
  // v276: 음악방송 1위는 주 단위로 — 발매 때는 첫 주의 1위만 정한다 (showStart). 둘째 주부터는 달을 넘길 때 (chartMonth). 유행을 바꾸는지도 활동이 끝나는 넷째 주에 굴린다
  //   ht: 반응 줄의 '신선하다' — 예전엔 유행을 바꾼 곡이었다. 이제 발매 때는 알 수 없으니, 유행이 아닌 컨셉으로 첫 주에 차트 1위 · 음악방송 1위 두 번을 했으면 그렇게 본다 (v277: 첫 주 방송이 세 번으로 줄어 세 번 → 두 번. '중요할 때만 보기'의 큰 성적도 첫 주 네 번 → 세 번)
  const sw = showStart(s, ck, gf, c), wins = sw.w, ht = c !== s.trend && peak === 1 && wins >= 2;
  ck.e.f = groupFans(g); // v274: 이 곡으로 는 팬까지 넣은 수 — 다음 달에 '갑자기 유명해졌나'를 볼 때 이 곡이 모은 팬을 빼고 본다
  chartJudge(ck.e, t.tier, debut, wins, 1); // v272 · v273: 흥행 실패 = 그 회사 규모의 기준으로 '아쉬움' (예전엔 규모와 상관없이 60위 밖). 발매 때는 기준만 적어 두고, 8주 뒤에 정한다 (chartHit)
  // 내 개인 팬 (v94): 외모 · 스타성, 그리고 노래(랩) · 춤 실력이 좋을수록 그룹 팬 중에서 나를 좋아하는 사람이 많다
  const share = U.clamp(0.3 + ((p.tal.looks * 0.4 + p.tal.star * 0.3 + Math.max(lv(p, 'vocal'), lv(p, 'rap')) * 0.15 + lv(p, 'dance') * 0.15) - 45) / 80, 0.12, 0.85) * 3 / (g.members.length + 1) * (1 + ob.part);
  const my = {};
  MK.forEach(m => { my[m] = away ? 0 : Math.round(Math.max(0, gain[m]) * share * myRoom(s, m)); s.fans[m] += my[m]; });
  // v268: 같은 분위기를 오래 이어 내면 질린 그룹 팬이 조금씩 떠난다 (cStaleF — 밴드와 같은 숫자, 나라마다 같은 비율). 내 팬은 그대로. gain은 빠진 뒤 숫자(카드 '그룹 팬'), gain0은 빠지기 전(반응 줄 · 토스트 첫 줄 · 해외 줄 — 해외 줄은 말 실력과 붙어 있어서 질린 팬을 섞지 않는다)
  const gain0 = { kr: gain.kr, jp: gain.jp, us: gain.us }, g0 = gain.kr + gain.jp + gain.us, stf = cStaleF(run); let stale = 0;
  if (stf > 0) MK.forEach(m => { const l = Math.round(g.f[m] * stf); if (l > 0) { g.f[m] -= l; gain[m] -= l; stale += l; } });
  if (stale > 0) addLog(s, `「${g.name}」: ${run >= C_TIRE_N ? '' : `같은 분위기의 앨범이 ${run + 1}번째 이어져 `}질린 팬 일부가 떠났다. (그룹 팬 -${fmtFans(stale)})`, 'career');
  cNote(s, cf, title);
  // 앨범 판매량: 앨범 간격이 길어서(6~9달) 한 번 낼 때 팬들이 여러 장씩 산다 (IDOL_ALBUM_MULT). v154: 수록곡이 좋으면 조금 더 팔린다 (평균이면 그대로)
  const sideM = a && a.side != null ? U.clamp(1 + (a.side + (ALB_NPC_ADJ[t.tier] || 0) - (16 + t.tier * 7)) / 250, 0.9, 1.15) : 1;
  const albums = Math.round((g.f.kr * U.fl(0.25, 0.45) + g.f.jp * 0.25 + g.f.us * 0.1) * IDOL_ALBUM_MULT * sideM * loySaleM(g) * albBuyMul(ck.pure));
  // v192: 팬 충성도는 곡 완성도(q)만 본다
  const lyD = loyAlbum(g, q, t.months / 12);
  // 앨범 제작비: 아직 작은 그룹에는 회사도 돈을 덜 쓴다 (그룹 팬 30만 명이 되면 다 쓴다)
  t.debt += [0, 1.2e8, 2.5e8, 4e8][t.tier] * (0.45 + 0.55 * Math.min(1, gf / 3e5)) / (g.members.length + 1);
  // v271: 음원 몫은 주마다 그 주 순위로 들어온다 (chartWkRev). 발매 때는 앨범 매출과 첫 주 몫만 — 나머지 주는 달이 넘어갈 때 같은 정산 함수로 (chartMonth)
  const w1 = chartWkRev(peak), pay = memberIncome(s, t, albums * 14000 + w1, '앨범·음원 정산'); // v254: 순위 몫도 밴드와 같은 곡선
  chartRel1(ck.e, albums * 14000 + w1 > 0 ? t.lastBill : null, pay, albums * 14000, w1, '앨범');
  // 내 곡 · 가사 (v154): 예전에는 주사위로 이름이 올랐다. 이제 '자작곡 쓰기 · 가사 쓰기'를 켜 두고 심사 · 선정을 거쳐 실려야 한다
  const wrote = a ? albRoyalty(s, a, sc, 'idol').txt : '';
  // 그 컨셉으로 활동하는 것만으로도 컨셉 숙련도가 조금 오른다 (직접 작곡의 30%)
  cmGain(s, c, 3);
  // 활동기 2달 · 쉬는 2~3달: 5~6달에 한 번 컴백 (쉬는 동안 광고·예능 같은 다른 스케줄이 들어온다)
  // v154: 발매 뒤 2~3달째(활동 둘째 달이나 그다음 달)에 다음 앨범 기획이 시작되고, 석 달 뒤에 나온다
  t.cbCount++; t.promo = 2; t.nextCb = U.int(2, 3); t.alb = null;
  t.flops = sc < 50 ? (t.flops || 0) + 1 : Math.max(0, (t.flops || 0) - 1);
  // v158 회사 평가: 최근 두 앨범이 회사 기대에 못 미치면 해체 이야기가 나온다 (idolev.js)
  idolReview(s, t, sc, debut);
  t.yearBest = Math.max(t.yearBest || 0, sc);
  // 발매 결과 카드 (v118 UI C1): 무대 실력 · 곡 · 팬 · 유행 · 팀워크 · 컨셉 궁합 · 스타성 · 피로도 · 대표 컨셉
  if (t.lastBill) t.lastBill.t = `「${title}」 앨범 · 음원 정산`;
  const F = [{ z: (groupPower(s, g) - 45) / 18, g: ['퍼포먼스가 눈을 못 떼게 한다', '라이브가 안정적이다'], b: ['라이브가 조금 불안하다', '무대가 아직 덜 여물었다'] }, RX.q(q), RX.fans(gf, g0), RX.trend(c === s.trend, ht), RX.tw(twOf(g)), RX.cf(cScoreB(cf)), { z: (g.star - 50) / 25, g: ['멤버들 얼굴이 화면을 꽉 채운다'], b: ['눈에 확 띄는 멤버가 없다'] }];
  if (tired > 1) F.push({ z: -tired / 4, g: ['오래 봐도 질리지 않는다'], b: ['데뷔한 지 오래돼 새로움이 덜하다'] }); // v235: 이 줄은 데뷔 뒤 햇수 이야기라 글을 바꿨다 (같은 분위기가 이어진 것은 아래 tire)
  if (tire) F.push(cTireF(tire)); else if (stale) F.push(cTireF(-2)); // v268
  if (c === g.sig) F.push({ z: 0.5, g: ['역시 이 그룹다운 컨셉이다'], b: ['늘 하던 컨셉이라 뻔하다'] });
  const card = songCardMake({ dance: true, alb: true, fq: gf, t: title, by: g.name, peak, wins, fans: away ? [['그룹 팬', gain.kr + gain.jp + gain.us]] : [['그룹 팬', gain.kr + gain.jp + gain.us], ['내 팬', my.kr + my.jp + my.us]], pay, bill: pay > 0 || t.debt > 0 ? t.lastBill : null }, F, sc, g);
  card.cid = ck.e.id; // v271: 주별 차트 기록(s.chart)과 이 카드를 잇는 열쇠 — 최고 순위가 오르면 chartBest가 이 카드를 고친다
  if (a && a.mk) card.mk = a.mk; // 제작 과정 (v154): 성적표 · 작품 탭에서 본다
  // 실시간 창 (12-1): 데뷔 무대 · 컴백 첫 음악방송. 카드와 같은 요인으로 장면을 만든다 (내 몫: 내 실력 · 스타성)
  // v276: 1위 발표 장면은 첫 주 음악방송 그대로 — 1위를 했거나 1위 후보였을 때(sw.near), 놓쳤으면 그 방송에서 1위를 한 팀 이름 (showRival)
  card.live = away ? null : liveStage({ k: 'idol', place: debut ? '데뷔 무대' : '음악방송', t: title, g: g.name, fd: g.fandom, c, sx: liveSx(idolPpl(s, g)), mem: idolPpl(s, g).map(x => [x.id === s.me ? actCall(s, 'idol') : callName(x.name), (g.pos[x.id] || '').split(' · ')[0]]), mi: 0,
    z: { perf: F[0].z, q: F[1].z, fans: F[2].z, trend: F[3].z, tw: F[4].z, cf: F[5].z, star: F[6].z, me: (Math.max(lv(p, 'vocal'), lv(p, 'rap'), lv(p, 'dance')) * 0.6 + p.tal.star * 0.4 - 45) / 18 }, sc, wins, cand: wins > 0 || !!sw.near, debut, key: liveFirst(g, wins > 0 || !!sw.near, wins) || !!debut || wins >= 3, rv: !wins && sw.near ? showRival(s, sw, g.name) : '' });
  addWork(s, { type: debut ? '데뷔 앨범' : '앨범', title, by: g.name, sc, pay, note: chartText(peak) + (wins ? ` · 음악방송 1위 ${wins}회` : ''), card });
  chartMs(s, ck.e, peak); // v271: 처음 해 본 1위 (2주째부터 1위에 오르면 그 주에 남긴다 — chartBest)
  for (const id of g.members) { const m = s.people[id]; if (m) bond(s, m, sc >= 65 ? 3 : 1); }
  return { sc, peak, wins, ww: 1, albums, gain, my, pay, title, cm: comments(sc, away ? '' : actNick(s, 'idol')), wrote, debt: t.debt, card, lyD, cn: ck.cn, pw: ck.pw, away, stale, gain0, hx: ck.e.x1 };
}
// v259: 내가 빠진 컴백의 까닭 말 (r.away: 1 임신 · 2 산후조리)
function idolAwayW(r) { return r && r.away === 1 ? '임신 중이라' : '산후조리 중이라'; }
E({
  id: 'idol_aud', cat: '오디션', title: (s, d) => d.kind === 'band' ? '밴드 연습생 오디션 결과' : '아이돌 오디션 결과', tag: 'career',
  init(s, d) { d.pass = U.chance(d.p); },
  text(s, d) {
    const ag = AG[d.ag];
    if (!d.pass) return `${ag.n}에서 끝내 연락이 오지 않았다. 불합격이다.`;
    return `${ag.n} ${d.kind === 'band' ? '밴드 연습생 ' : ''}오디션에 합격했다! 연습생 계약서를 받았다. 연습생 계약은 ${trContractText(s)}.\n\n연습생이 되면 숙소에서 지내고, 일정 ${age(s) < 19 ? '한 칸' : '두 칸'}이 회사 트레이닝으로 고정된다. 트레이닝 비용은 데뷔한 뒤 번 돈에서 먼저 갚는다.\n계약 기간 안에 데뷔조에 들지 못하면 회사가 내보낼 수 있다.`;
  },
  ch(s, d) {
    const ag = AG[d.ag];
    if (!d.pass) return [{ t: '다시 준비한다', f: s => `${ag.n} 오디션에 떨어졌다.` + fx(s, { stress: 4 * pm(s, 'loseStress') }) }];
    return [
      { t: '계약서를 받아 본다', ok: s => !agencyContract(s), h: agencyContract(s) ? contractWhy(s) : '정산 비율과 데뷔 뒤 계약 기간을 협상할 수 있다', f: s => startNego(s, { kind: 'idol', ag: d.ag, agN: ag.n, months: 84 + coLongC(ag), cut: ag.cut, k2: d.kind, part: d.part, trC: trContractText(s), lev: U.clamp((d.p - 0.5) * 0.8 + 0.15, 0.05, 0.6) }) },
      { t: '거절한다', f: () => `${ag.n} 연습생 제안을 거절했다.` },
    ];
  },
});
E({
  id: 'idol_team', cat: '연습생', title: '데뷔조 발탁', tag: 'career', keepPop: true, // v123: 요약에만 남기지 않고 창으로
  cond: s => s.tracks.idol.st === 'trainee' && !married(s),
  text: s => { const t = s.tracks.idol; return `${t.agN}에서 새 ${t.kind === 'band' ? '밴드' : '그룹'} 데뷔조를 꾸린다. 최근 평가 ${t.rank}위로 이름이 올랐다.\n\n이제 반년쯤 데뷔 준비에 들어간다. 준비 중에도 평가가 밀리면 빠질 수 있다.`; },
  ch: () => [{ t: '열심히 하겠습니다', f: s => { const t = s.tracks.idol; t.team = true; t.prep = 0; t.seatLost = false; t.seatQ = false; return '데뷔조에 들어갔다!' + fx(s, { stress: -4 }); } }],
});
// 방출: 회사가 정해서 알려 준다 (연습생은 고를 수 없다)
function releaseTrainee(s, why) {
  const t = s.tracks.idol, n = t.agN;
  const mates = people(s, x => x.rel === '동기' && x.trainee === t.ag);
  (s.cutAg = s.cutAg || {})[t.ag] = s.t;
  quitTrainee(s, '방출');
  for (const m of mates) aff(m, 5);
  return `${n} 연습생 생활이 끝났다. ${why}숙소 짐을 챙겨 나왔다.${mates.length ? ` 동기 ${mates.map(m => m.name).join(', ')}${josa(mates[mates.length - 1].name, '이가').slice(mates[mates.length - 1].name.length)} 배웅해 줬다.` : ''}` + fx(s, { stress: 8 * pm(s, 'loseStress') });
}
E({
  id: 'idol_cut', cat: '연습생', title: '방출 통보', tag: 'career',
  cond: s => s.tracks.idol.st === 'trainee' && !s.tracks.idol.team,
  text: s => { const t = s.tracks.idol; return `${t.agN}에서 연습생 계약을 끝내기로 했다는 통보를 받았다. 최근 평가는 ${t.rank}위(${t.pool}명 중)였고, ${age(s) >= (t.kind === 'solo' ? 30 : 24) ? '데뷔하기엔 나이가 많다는' : t.fails ? '데뷔 기회를 놓친 게 벌써 여러 번이라는' : '성장이 더디다는'} 말이 돌아왔다.\n\n다른 회사 오디션은 볼 수 있다.`; },
  ch: () => [{ t: '짐을 싼다', f: s => releaseTrainee(s, '') }],
});
E({
  id: 'idol_renew', cat: '연습생', title: '연습생 계약 만료', tag: 'career',
  cond: s => s.tracks.idol.st === 'trainee' && !s.tracks.idol.team,
  // 어린 연습생은 순위가 낮아도 회사가 더 지켜본다 (17세 미만은 늘 연장, 17~18세는 하위 15%만 내보낸다)
  init(s, d) { const t = s.tracks.idol, a = age(s), line = a < 17 ? 1 : a < 19 ? 0.85 : 0.6; const solo = t.kind === 'solo'; d.wed = !solo && married(s); d.keep = !d.wed && t.rank <= t.pool * line && a < (solo ? 32 : 24) && t.fails < 3; d.young = d.keep && t.rank > t.pool * 0.6; },
  text: (s, d) => { const t = s.tracks.idol; return `${t.agN} 연습생 계약 기간이 끝났다. (들어온 지 ${yrsMo(t.months)}) 최근 평가 ${t.rank}위(${t.pool}명 중).\n\n` + (d.keep ? (d.young ? '순위는 아쉽지만 아직 어리니 회사는 1년 더 지켜보기로 했다.' : '회사는 1년 더 지켜보기로 했다.') : d.wed ? '회사는 결혼한 연습생과는 계약을 잇지 않는다고 했다.' : '회사는 계약을 연장하지 않기로 했다. 다른 회사 오디션은 볼 수 있다.'); },
  ch: (s, d) => d.keep ? [{ t: '1년 더 해 본다', f: s => { s.tracks.idol.cEnd += 12; return '연습생 계약이 1년 연장됐다.' + fx(s, { stress: 4 }); } }] : [{ t: '짐을 싼다', f: s => releaseTrainee(s, '계약 기간 안에 데뷔하지 못했다. ') }],
});
// 데뷔조에서 빠지거나 데뷔 자체가 무산되는 경우
E({
  id: 'idol_teamcut', cat: '연습생', title: '데뷔 무산', tag: 'career',
  cond: s => s.tracks.idol.st === 'trainee' && s.tracks.idol.team,
  text: (s, d) => { const t = s.tracks.idol; return d.why === 'rank' ? `데뷔조 중간 점검에서 내 이름이 빠졌다. 최근 평가가 ${t.rank}위로 밀렸다는 이유였다.\n\n다시 일반 연습생으로 돌아간다.` : `회사 사정으로 이번 ${t.kind === 'band' ? '밴드' : '그룹'} 데뷔 프로젝트가 통째로 무산됐다. 데뷔조가 흩어졌다.\n\n다시 일반 연습생으로 돌아간다.`; },
  ch: () => [{ t: '다시 시작한다', f: s => { const t = s.tracks.idol; t.team = false; t.prep = 0; t.fails = (t.fails || 0) + 1; milestone(s, `${age(s)}세에 데뷔 직전에 데뷔가 무산됐다.`); return '데뷔가 무산됐다. 다시 연습생으로 돌아갔다.' + fx(s, { stress: 6 * pm(s, 'loseStress') }); } }],
});
const SURV_SHOWS = ['별의 계단', '데뷔 카운트다운', '라스트 스테이지', '스타트 라인', '아이돌 런웨이', '데뷔 티켓',
  '센터를 찾아라', '아홉 개의 의자', '꿈의 데뷔조', '스테이지 제로', '마지막 한 자리', '데뷔 직행열차'];
// 서바이벌 출연은 회사가 정해서 연습생에게 알려 준다
E({
  id: 'idol_surv', cat: '연습생', title: '서바이벌 프로그램 출연', tag: 'career',
  init(s, d) { d.show = U.pick(SURV_SHOWS); },
  cond: s => s.tracks.idol.st === 'trainee' && !married(s),
  text: (s, d) => `${s.tracks.idol.agN}에서 데뷔 서바이벌 「${d.show}」에 연습생 몇 명을 내보내기로 했다. 명단에 내 이름이 있다.\n\n최종 7위 안에 들면 바로 데뷔한다. 떨어져도 얼굴은 알릴 수 있지만, 순위가 낮으면 상처도 크다. 결과는 석 달 뒤.`,
  ch: (s, d) => [{ t: '준비한다', f: s => { queueEv(s, 'idol_survres', 3, { show: d.show }); return `회사 결정으로 데뷔 서바이벌 프로그램 「${d.show}」에 나가게 됐다. 최종 7위 안에 들면 바로 데뷔한다. 결과는 석 달 뒤.` + fx(s, { stress: 8 }); } }],
});
E({
  id: 'idol_survres', cat: '서바이벌', title: '서바이벌 최종 순위', tag: 'career',
  init(s, d) {
    const p = me(s);
    const sc = idolScore(s) * 0.7 + lv(p, 'variety') * 0.15 + (p.tal.looks - 50) * 0.15 + (p.tal.star - 50) * 0.15 + pm(s, 'audition', 0) + U.normal(0, 6);
    d.rank = sc >= 40 ? U.int(1, 3) : sc >= 32 ? U.int(4, 9) : sc >= 25 ? U.int(10, 20) : sc >= 18 ? U.int(21, 40) : U.int(41, 80);
    if (s.tracks.idol.st !== 'trainee') d.rank = Math.max(d.rank, 8);
    d.fans = Math.round(300000 / Math.pow(d.rank, 1.1) * popSpeed(s));
    s.fans.kr += d.fans;
    // 방송에 얼굴이 나가서 이름이 알려진다 (순위가 높을수록 더)
    addFame(s, d.rank <= 3 ? 8 : d.rank <= 9 ? 5 : d.rank <= 20 ? 3 : d.rank <= 40 ? 2 : 1);
  },
  text: (s, d) => `「${d.show}」 최종 순위 ${d.rank}위.\n\n${d.rank <= 7 ? '데뷔 멤버에 들었다! 이름이 불리는 순간 다리가 풀렸다.' : '데뷔 멤버에는 들지 못했다.'}\n방송 덕분에 팬이 ${fmtFans(d.fans)} 생겼다.`,
  ch: (s, d) => [{
    t: '확인', f: s => {
      milestone(s, `${age(s)}세에 서바이벌 「${d.show}」에서 최종 ${d.rank}위를 했다.`);
      const fan = ` 방송 덕분에 팬이 ${fmtFans(d.fans)} 생겼다.`;
      if (d.rank <= 7) { const t = s.tracks.idol; t.team = true; t.prep = 6; queueEv(s, 'idol_debut', 0, { surv: d.fans }); return `데뷔 서바이벌 「${d.show}」 최종 ${d.rank}위로 데뷔가 확정됐다!` + fan; }
      return `데뷔 서바이벌 「${d.show}」 최종 ${d.rank}위. 데뷔 멤버에는 들지 못했다.` + fan + fx(s, { stress: d.rank <= 20 ? -3 : 8 * pm(s, 'loseStress') });
    },
  }],
});
E({
  id: 'idol_debut', cat: '데뷔', title: '드디어 데뷔', tag: 'career', keepPop: true,
  cond: s => s.tracks.idol.st === 'trainee',
  init(s, d) { d.g = makeGroup(s, s.tracks.idol, d.surv); d.c = fitConcept(s, d.g, U.chance(0.6) ? s.trend : d.g.sig); },
  text(s, d) {
    const t = s.tracks.idol, g = d.g;
    const lines = g.members.map(id => { const n = s.people[id]; return `· ${n.name} (${pAge(s, n)}세) ${g.pos[id]}${soulTag(n)}`; }).join('\n');
    return `${t.agN}의 새 ${me(s).g === '여' ? '걸그룹' : '보이그룹'} ${josa(`「${g.name}」`, '으로')} 데뷔한다!\n\n멤버 ${g.members.length + 1}명\n· 나 (${age(s)}세) ${g.pos[s.me]}\n${lines}\n\n포지션은 회사가 정했다.\n팬덤 이름은 '${g.fandom}', 그룹 대표 컨셉은 '${g.sig}'. 데뷔곡 컨셉은 '${d.c}'${josa(d.c, '이').slice(d.c.length)}다.${d.c === s.trend ? ' 요즘 유행하는 컨셉이다.' : ''}`;
  },
  ch: (s, d) => [{
    t: '데뷔 무대에 선다',
    f: s => {
      const t = s.tracks.idol;
      musicRookie(s, true);
      Object.assign(t, { st: 'active', g: d.g, pos: d.g.pos[s.me], months: 0, contract: t.gMonths || 84, promo: 0, nextCb: 99, cbCount: 0, flops: 0, yearBest: 0, firstPay: false, jpDebut: t.mkt === 'jp', usDebut: false });
      const main = t.mkt === 'jp' ? 'jp' : 'kr';
      t.g.f[main] = d.g.base + Math.round(s.fans[main] * 0.5);
      for (const n of people(s, n => n.rel === '동기' && n.trainee === t.ag)) { n.rel = '친구'; n.trainee = null; }
      milestone(s, `${age(s)}세에 「${d.g.name}」의 ${josa(d.g.pos[s.me].split(' · ')[0], '으로')} 데뷔했다.`);
      idolAlbStart(s, t, d.c, true); // v154: 데뷔 앨범도 회사가 앨범 제작 틀로 만든다 (데뷔 준비 동안 해 둔 것)
      askStageName(s, 'idol', t.agN);
      return `「${d.g.name}」 ${josa(d.g.pos[s.me].split(' · ')[0], '으로')} 데뷔 무대에 섰다! 데뷔곡은 '${d.c}' 컨셉.`;
    },
  }],
});
// 다음 컴백: 컨셉은 회사가 정하고, 그룹이 충분히 커지면 의견을 낼 수 있다
function idolSay(s, t) { return groupFans(t.g) >= 3e5 || t.months >= 48; }
function idolNextComeback(s, t) {
  let c = fitConcept(s, t.g, U.chance(0.55) ? s.trend : t.g.sig);
  // v235: 회사는 질린 분위기(네 번 연달아 낸 것)를 또 밀지 않는다 (v268: 내 그룹은 네 번째부터 팬이 빠져서 그 앞에서 바꾼다)
  if (cRunN(t.g, c) >= C_TIRE_N - 1) { const L = TRENDS.filter(x => x !== c && fitConcept(s, t.g, x) === x); if (L.length) c = L.includes(s.trend) ? s.trend : U.pick(L); }
  t.nextCb = 99;
  // 회의는 그달 다른 일보다 먼저 뜬다 (한 달 밀리면 컴백이 6달을 넘는다)
  if (idolSay(s, t)) { if (queueEv(s, 'idol_cb', 0, { c })) s.queue.unshift(s.queue.pop()); return; }
  idolAlbStart(s, t, c); // v234: '…기획했다. 데모곡을 모아 A&R 심사를 시작한다' 같은 과정 글은 남기지 않는다. 실을 곡이 정해진 달에 결과만 알린다 (albNewsLine)
}
E({
  id: 'idol_cb', cat: '컴백', title: '컴백 회의', tag: 'career',
  cond: s => s.tracks.idol.st === 'active',
  init(s, d) { const g = s.tracks.idol.g; { const P = idolPpl(s, g), fv = c => cFitV(s, P, c) + (c === g.sig ? 2 : 0); d.alt = TRENDS.filter(x => x !== d.c && fitConcept(s, g, x) === x).sort((a, b) => fv(b) - fv(a)).slice(0, 2); } d.p = U.clamp(0.3 + Math.log10(1 + groupFans(g)) / 20 + (s.rep - 50) / 200, 0.2, 0.85); },
  text(s, d) { const g = s.tracks.idol.g; return `「${g.name}」의 다음 앨범 회의가 열렸다. ${josa(agProd(s, s.tracks.idol.ag, g).n, '은는')} '${d.c}' 컨셉을 생각하고 있다. 요즘 차트에선 '${s.trend}' 컨셉이 강세고, 우리 그룹 대표 컨셉은 '${g.sig}'${josa(g.sig, '이').slice(g.sig.length)}다.\n\n그룹이 커진 만큼 멤버들도 의견을 낼 수 있다.`; },
  ch(s, d) {
    const g = s.tracks.idol.g;
    // v154: 컨셉이 정해지면 회사가 데모곡을 모아 심사 · 선정을 하고, 석 달 뒤에 앨범이 나온다
    const go = c => { const t = s.tracks.idol; if (t.st === 'active' && !t.alb && !hasQ(s, 'idol_cbres')) idolAlbStart(s, t, c); };
    const C = [{ t: `회사 뜻대로 '${d.c}' 컨셉으로 간다`, tr: d.c === s.trend, h: cTireH(g, d.c, true).replace(/^ · /, '') || undefined, f: s => { go(d.c); return `'${d.c}' 컨셉으로 다음 앨범 준비를 시작했다.`; } }];
    d.alt.forEach(c => C.push({ t: `'${c}' 컨셉을 제안한다`, tr: c === s.trend, sig: c === g.sig, h: `받아들여질 가능성 ${fmtPct(d.p)}${c === g.sig ? ' · 그룹에 잘 어울린다' : ''}${cTireH(g, c, true)}`, f: s => { const ok = U.chance(d.p); go(ok ? c : d.c); return ok ? `내 의견대로 '${c}' 컨셉으로 가기로 했다.` : `제안은 받아들여지지 않았다. '${d.c}' 컨셉으로 간다.`; } }));
    return C;
  },
});
E({
  id: 'idol_cbres', cat: '앨범 성적', title: '앨범 성적표', tag: 'career',
  plio: (s, d) => typeof plioSong === 'function' ? plioSong(s, d, 'idol') : null,
  live: (s, d) => d.card && d.card.live,
  init(s, d) { const t = s.tracks.idol; if (t.st !== 'active') { d.skip = true; return; } d.r = idolRelease(s, t, d.c, d.debut, d.a || null); d.card = d.r.card; if (typeof npcClashDue === 'function') npcClashDue(s, 'idolg', d.r.sc, d.r.title, d.r.pw); teamRel(s, 'idol', t, d.r.peak); },
  // v154: 성적표 위에 '제작 과정' 배너
  // v172 시안: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 순위 · 팬 · 정산 같은 숫자는 창이 뜰 때 토스트로
  html: (s, d) => d.card && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.idol_cbres.news(s, d)) : '',
  news(s, d) {
    const r = d.r, t = s.tracks.idol, g = t.g, p = me(s), mk = d.card.mk, a = d.a, A = `그룹 ${g.name}`, gs = r.gain.kr + r.gain.jp + r.gain.us, my = r.my.kr + r.my.jp + r.my.us;
    const ts = r.stale ? [['💜', `그룹 팬 ${sgnFans(gs + r.stale)}`, gs + r.stale >= 0 ? 'g' : 'b'], ['🥱', `같은 분위기에 질린 팬 -${fmtFans(r.stale)} → 그룹 팬 ${fmtFans(groupFans(g))}`, 'b']] : [['💜', `그룹 팬 ${sgnFans(gs)} → ${fmtFans(groupFans(g))}`, gs >= 0 ? 'g' : 'b']]; // v268
    if (my) ts.push(['⭐', `내 팬 +${fmtFans(my)}`, 'g']);
    const G0 = r.gain0 || r.gain; // v268: 해외 줄은 질린 팬을 빼기 전 숫자 (질린 팬은 🥱 줄에 따로)
    if (t.jpDebut && t.mkt !== 'jp') ts.push(['🇯🇵', `일본 그룹 팬 ${sgnFans(G0.jp)} · 내 일본어 ${has(p, 'jp') ? lvi(p, 'jp') + '레벨' : '못 함'}`, G0.jp >= 0 ? '' : 'b']);
    if (t.usDebut) ts.push(['🇺🇸', `미국 그룹 팬 ${sgnFans(G0.us)} · 내 영어 ${has(p, 'en') ? lvi(p, 'en') + '레벨' : '못 함'}`, G0.us >= 0 ? '' : 'b']);
    if (r.lyD) ts.push(loyToast(r.lyD, g));
    if (r.wrote) ts.push(['✍️', r.wrote, 'g']);
    if (r.pay > 0) ts.push(['💰', `정산금 +${fmtWon(r.pay)}`, 'g']);
    if (r.debt > 0) ts.push(['💸', `${r.pay > 0 ? '' : '정산금 없음 · '}남은 연습생·제작 비용 ${fmtWon(r.debt)}`, 'b']);
    const by = a && a.mine ? `타이틀곡은 멤버 ${josa(actName(s, 'idol'), '이가')} 직접 썼다.` : mk && mk.pk && mk.pk[0] && mk.pk[0].by ? `작곡은 ${josa(mk.pk[0].by, '이가')} 맡았다.` : '';
    return { who: A, what: d.debut ? '데뷔 앨범 타이틀곡' : '새 앨범 타이틀곡', kind: d.debut ? 'debut' : '', t: r.title, c: d.c, peak: r.peak, wk1: 'idol', hx: r.hx, wins: r.wins, ww: r.ww, show: true, albums: r.albums, cn: r.cn, by, ag: t.agN, sc: r.sc,
      tier: t.tier, end: `${josa(A, '은는')} 앞으로 두 달 동안 음악방송과 예능에서 ${d.debut ? '데뷔 ' : ''}활동을 이어 간다.${r.away ? ` 멤버 ${josa(actName(s, 'idol'), '은는')} ${r.away === 1 ? '임신 중이라' : '출산 뒤 몸을 추스르는 중이라'} 이번 활동에는 함께하지 않는다.` : ''}`, pl: typeof plioSong === 'function' ? plioSong(s, d, 'idol') : null, ts };
  },
  text(s, d) {
    const r = d.r, g = s.tracks.idol.g;
    const my = MK.filter(m => r.my[m]).map(m => `${MK_N[m]} ${sgnFans(r.my[m])}`).join(' · ') || '변화 없음';
    // 진출한 나라의 반응과 내 그 나라 말 실력
    const t = s.tracks.idol, p = me(s), abroad = [], G0 = r.gain0 || r.gain; // v268: 해외 줄은 질린 팬을 빼기 전 숫자
    if (t.jpDebut && t.mkt !== 'jp') abroad.push(`일본 ${sgnFans(G0.jp)} (내 일본어 ${has(p, 'jp') ? lvi(p, 'jp') + '레벨' : '못 함'})`);
    if (t.usDebut) abroad.push(`미국 ${sgnFans(G0.us)} (내 영어 ${has(p, 'en') ? lvi(p, 'en') + '레벨' : '못 함'})`);
    // 순위 · 팬 변화 · 반응은 카드에 있다 (v118 UI C1). 예전 세이브의 카드 없는 창은 예전처럼
    let x = d.card ? `${d.debut ? '데뷔' : '컴백'} 앨범 「${r.title}」 ('${d.c}' 컨셉)\n\n앨범 ${r.albums.toLocaleString()}장 · 그룹 팬 ${fmtFans(groupFans(g))}${abroad.length ? `\n해외 그룹 팬: ${abroad.join(' · ')}` : ''}`
      : `${d.debut ? '데뷔' : '컴백'} 앨범 「${r.title}」 ('${d.c}' 컨셉)\n\n${chartText(r.peak)} · 음악방송 1위 ${r.wins}회 · 앨범 ${r.albums.toLocaleString()}장\n그룹 팬 ${sgnFans(r.gain.kr + r.gain.jp + r.gain.us)} → ${fmtFans(groupFans(g))}${abroad.length ? `\n해외 그룹 팬: ${abroad.join(' · ')}` : ''}\n내 개인 팬 ${my}\n\n팬 반응: ${r.cm}`;
    if (r.away) x += `\n\n${idolAwayW(r)} 나는 이번 활동을 쉬었다. 무대에는 멤버들만 섰다.`; // v259
    if (r.wrote) x += `\n\n${r.wrote}`;
    if (d.card && d.card.bill && d.card.bill.note) return x + `\n\n${d.card.bill.note}`;
    x += r.debt > 0 ?`\n\n아직 갚아야 할 연습생·제작 비용이 ${fmtWon(r.debt)} 남아 이번 활동 정산금은 없다.` : `\n\n이번 앨범 정산금 ${fmtWon(r.pay)}.`;
    return x;
  },
  // 빚을 갚느라 정산금이 없으면 남은 비용을 특별한 일에 작게 (v89)
  sub: (s, d) => d.r && d.r.debt > 0 ? `이번 활동 정산금은 연습생·제작 비용을 갚는 데 들어갔다 · 남은 비용 ${fmtWon(d.r.debt)}` : '',
  // 댓글 모니터링 (v118 UI C1)
  ch: (s, d) => songCommentCh(s, d, (d.r.away ? `「${d.r.title}」 활동은 멤버들이 했다. ${idolAwayW(d.r)} 나는 쉬었다. ` : `「${d.r.title}」 활동을 했다. `) + `${chartText1(d.r.peak)}${d.r.wins ? `, 음악방송 1위 ${d.r.wins}회` : ''}.` + (d.r.debt > 0 || !(d.r.pay > 0) ? '' : ` 정산금 ${fmtWon(d.r.pay)}.`) + (d.r.wrote ? ' ' + d.r.wrote : ''), 'idol'),
});
E({
  id: 'idol_jp', cat: '해외 진출', title: '일본 데뷔 결정', tag: 'career',
  cond: s => s.tracks.idol.st === 'active',
  text: s => `회사가 「${s.tracks.idol.g.name}」의 일본 데뷔를 결정했다. 일본 활동을 하면 일본 팬이 크게 늘 수 있다.\n\n내 일본어는 ${has(me(s), 'jp') ? lvi(me(s), 'jp') + '레벨' : '할 줄 모른다'}.`,
  ch: () => [
    { t: '일본 활동을 준비한다', h: '일정이 빡빡해진다', f: s => { const t = s.tracks.idol, g = t.g; t.jpDebut = true; const add = Math.round((2e4 + groupFans(g) * 0.05) * langMult(me(s), 'jp')); g.f.jp += add; const tag = learnMe(s, 'jp', 1, true); useSkill(s, me(s), 'jp', 2); milestone(s, `${age(s)}세에 ${josa(`「${g.name}」`, '으로')} 일본 데뷔를 했다.`); return `「${g.name}」 일본 데뷔 싱글을 냈다.` + fx(s, { fjp: Math.round(add * 0.3), stress: 6 }) + tag; } },
  ],
});
E({
  id: 'idol_us', cat: '해외 진출', title: '미국 진출 결정', tag: 'career',
  cond: s => s.tracks.idol.st === 'active',
  text: s => `「${s.tracks.idol.g.name}」의 인기가 미국까지 번졌다. 회사가 현지 레이블과 손잡고 영어 싱글을 내기로 했다.\n\n내 영어는 ${has(me(s), 'en') ? lvi(me(s), 'en') + '레벨' : '할 줄 모른다'}.`,
  ch: () => [
    { t: '미국 활동을 준비한다', f: s => { const t = s.tracks.idol, g = t.g; t.usDebut = true; const add = Math.round((5e4 + groupFans(g) * 0.04) * langMult(me(s), 'en')); g.f.us += add; const tag = learnMe(s, 'en', 1, true); useSkill(s, me(s), 'en', 2); milestone(s, `${age(s)}세에 ${josa(`「${g.name}」`, '으로')} 미국에 진출했다.`); return '미국 데뷔 싱글을 냈다. 빌보드 차트에 이름이 올랐다.' + fx(s, { fus: Math.round(add * 0.3), stress: 8 }) + tag; } },
  ],
});
// v158: 앨범을 낼 때 회사가 평가해서 꺼낸다 (idolev.js idolReview). 회사 크기마다 기대와 참을성이 다르다. 끝나면 다른 회사 제안이 올 수 있다
E({
  id: 'idol_disband', cat: '그룹', title: '그룹 해체 위기', tag: 'career', bg: 'meeting',
  cond: s => s.tracks.idol.st === 'active',
  init(s, d) { const t = s.tracks.idol, b = agBoss(s, t.ag); meetAt(s, b, `${t.agN} 대표`, 'idol'); d.b = b.id; },
  text: (s, d) => {
    const t = s.tracks.idol, b = d.b && s.people[d.b], who = b ? `대표 ${josa(b.name, '이가')}` : '회사에서';
    if (d.last) return `마지막 기회라던 앨범도 기대에 못 미쳤다. ${who} 더는 어렵다고 했다.\n\n「${t.g.name}」 활동은 여기까지다.`;
    return `「${t.g.name}」의 최근 앨범 성적이 회사 기대에 못 미쳤다. ${who} 멤버들을 불러 그룹 활동을 정리하자고 했다.\n\n${t.tier === 1 ? '작은 회사라 앨범을 낼수록 빚이 쌓인다고 한다.' : '회사는 곧 데뷔할 신인 그룹에 힘을 싣기로 했다고 한다.'} 그룹 팬 ${fmtFans(groupFans(t.g))}.`;
  },
  ch: (s, d) => {
    const t = s.tracks.idol, mf = s.fans.kr + s.fans.jp + s.fans.us;
    const end = (x, st) => { endGroup(s, '해체'); idolMoveQ(s); return x + fx(s, { stress: st }); };
    if (d.last) return [{ t: '받아들인다', f: s => end('그룹이 해체됐다. 멤버들과 숙소에서 마지막 밤을 보냈다.', 8) }];
    // 내 팬이 많을수록 회사가 한 번 더 들어준다
    const pp = U.clamp(0.2 + Math.log10(1 + mf) * 0.03, 0.2, 0.45);
    return [
      { t: '받아들인다', f: s => end('그룹이 해체됐다.', 6) },
      { t: '한 번만 더 해 보자고 설득한다', h: `받아 줄 가능성 ${fmtPct(pp)} · 받아 주면 다음 앨범이 마지막 기회다`, f: s => { if (U.chance(pp)) { t.lastCh = true; return '마지막 기회를 얻었다. 다음 앨범에 모든 걸 걸어야 한다.' + fx(s, { stress: 10 }); } return end('설득은 실패했다. 그룹이 해체됐다.', 10); } },
    ];
  },
});
E({
  id: 'idol_contract', cat: '그룹', title: '계약 만료', tag: 'career',
  cond: s => s.tracks.idol.st === 'active',
  text: s => { const t = s.tracks.idol, ga = groupAges(s, t.g); return `「${t.g.name}」의 계약 기간이 끝났다. 데뷔 ${Math.floor(t.months / 12)}년 차, 그룹 팬 ${fmtFans(groupFans(t.g))}, 멤버 평균 ${Math.round(ga.avg)}세.\n\n멤버들도 각자 생각이 있다.${ga.avg > 28 ? ' 다들 나이가 있어서 각자 다른 길을 생각하는 눈치다.' : ''}`; },
  ch(s) {
    const t = s.tracks.idol;
    // v157: 반년 전 재계약 이야기에서 정한 태도 (idolev.js idolRnOf): 남을 가능성 · 회사 몫이 내려가는 만큼
    // v158: 전원 잔류 · 몇 명만 잔류(줄어든 채로 계속) · 해체 세 갈래 (idolev.js idolRenewP · idolRenew). 멤버 평균 나이가 28세를 넘으면 한 살마다 크게 준다
    const rn = idolRnOf(t), cut1 = Math.max(0.3, Math.round((t.cut - rn.cut) * 100) / 100), P = idolRenewP(s, t);
    return [
      // 재계약 조건 숫자와 남은 빚 (v118 UI C5)
      { t: '재계약한다', h: `멤버 전원이 남을 가능성 ${fmtPct(P.pa)} · 몇 명만 남아 계속할 가능성 ${fmtPct(P.pc - P.pa)} · 회사 몫 ${pctN(t.cut)} → ${pctN(cut1)} · 4년 (${ymLater(s, Math.max(0, t.contract + 48 - t.months))}까지)${t.debt > 0 ? ` · 남은 빚 ${fmtWon(t.debt)}은 정산에서 갚는다` : ''}`, f: s => idolRenew(s, t, P.pa, P.pc, cut1) },
      { t: '그룹은 정리하고 솔로로 회사에 남는다', h: '같은 회사 소속 솔로 가수가 된다', f: s => { const ag = t.ag; endGroup(s, '계약 만료로 해체'); return startSoloSigned(s, ag, { type: bestSoloType(s) }); } },
      { t: '재계약하지 않고 떠난다', h: '그룹은 남은 멤버들이 정한다 · 다른 회사에서 제안이 올 수 있다', f: s => { const n = t.g.name; endGroup(s, '재계약 안 함'); idolMoveQ(s); return `「${n}」 재계약서에 도장을 찍지 않았다. 숙소 짐을 챙겨 나왔다.`; } },
    ];
  },
});
INBOX.idol_solo = {
  ic: '🎙️',
  text: (s, m) => `회사에서 그룹 활동과 따로 솔로 앨범을 내 보자고 한다. ${({ rap: '랩', perf: '춤과 무대', vocal: '보컬' })[bestSoloType(s)]} 실력을 눈여겨봤다고 한다.`,
  ch: (s, m) => [
    { t: '솔로 앨범을 낸다', nj: 'solo', nm: ['artist'], ok: s => s.tracks.idol.st === 'active' && !trackOn(s, 'solo'), h: '그룹과 함께 솔로 가수로도 활동한다', f: s => startSoloSigned(s, s.tracks.idol.ag, { type: bestSoloType(s), withGroup: true }) },
    { t: '그룹에 집중한다', f: () => '솔로 데뷔 제안은 거절했다.' },
  ],
};
E({
  id: 'idol_conflict', cat: '그룹', title: '멤버 사이의 냉기', tag: 'career', cd: 12, p: 0.02,
  // v117: 밴드에서도 난다. 어떻게 푸느냐에 따라 팀워크가 오르내린다
  cond: s => myTeams(s).some(x => x.mem.length >= 2),
  init(s, d) { const tm = U.pick(myTeams(s).filter(x => x.mem.length >= 2)), m = U.shuffle(tm.mem.map(x => x.id)); d.k = tm.k; d.a = m[0]; d.b = m[1]; },
  text: (s, d) => { const a = s.people[d.a], b = s.people[d.b]; return `요즘 ${josa(a.name, '과와')} ${b.name} 사이가 냉랭하다. 연습실 공기가 무겁다. ${josa(a.name, '은는')} ${TRAIT_BY[a.trait].n}, ${josa(b.name, '은는')} ${TRAIT_BY[b.trait].n} 성격이다.`; },
  ch(s, d) {
    const a = s.people[d.a], b = s.people[d.b], tw = v => { const tm = teamOf(s, d.k || 'idol'); if (tm) twAdd(tm.o, v); };
    const p = U.clamp(0.35 + lv(me(s), 'variety') / 150 + (me(s).tal.insight - 50) / 200, 0.2, 0.9);
    return [
      { t: '둘 사이를 중재한다', h: `잘 풀릴 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { bond(s, a, 8); bond(s, b, 8); tw(3); return `${josa(a.name, '과와')} ${b.name} 사이를 풀어 줬다. 둘 다 고맙다고 했다.` + fx(s, { stress: 2 }); } bond(s, a, -4); bond(s, b, -4); tw(-4); return '중재하려다 오히려 둘 다 서운해했다.' + fx(s, { stress: 6 }); } },
      { t: `${a.name} 편을 든다`, f: s => { bond(s, a, 10); bond(s, b, -15); tw(-6); return `${a.name} 편을 들었다. ${josa(b.name, '과와')}는 서먹해졌다.`; } },
      { t: '모른 척한다', f: s => { tw(-3); return '모른 척했다. 시간이 지나면 풀리겠지.' + fx(s, { stress: 3 }); } },
    ];
  },
});

// ════════ 팀워크 · 멤버 성장 (v117 밸런스 A) ════════
// 팀워크(0~100): 밴드는 t.b.tw, 아이돌 그룹은 g.tw. 무대 · 곡 점수의 실력(bandPower · groupPower)에 0.8~1.2배로 들어간다
// 같이 활동하면 조금씩, 팀 활동(골라서 하는 일) · 팀 사건의 좋은 선택으로 많이 오른다. 멤버가 바뀌거나 다투거나 오래 쉬면 내려간다
function twOf(o) { return o && typeof o.tw === 'number' ? o.tw : 50; }
function twMul(o) { return 0.8 + 0.4 * twOf(o) / 100; }
function twAdd(o, v) { if (o) o.tw = U.clamp(twOf(o) + v, 0, 100); }
// 직업 창에 보이는 말 (숫자는 보이지 않는다)
function twWord(o) { const v = twOf(o); return v < 25 ? '아직 서먹하다' : v < 45 ? '조금씩 맞아 간다' : v < 65 ? '손발이 맞는다' : v < 85 ? '척척 맞는다' : '눈빛만 봐도 안다'; }
// 지금 같이 활동하는 팀: 공연하는 밴드, 데뷔한 아이돌 그룹
function myTeams(s) {
  const L = [], b = s.tracks.band, i = s.tracks.idol;
  if (b && b.b && ['indie', 'signed'].includes(b.st)) L.push({ k: 'band', t: b, o: b.b, nm: `밴드 「${b.b.name}」`, mem: bandMembers(s, b), part: m => b.b.part[m.id], my: b.b.my });
  if (i && i.g && i.st === 'active') L.push({ k: 'idol', t: i, o: i.g, nm: `「${i.g.name}」`, mem: i.g.members.map(id => s.people[id]).filter(Boolean), part: m => idolMain(i.g, m), my: 'dance' });
  return L;
}
function teamOf(s, k) { return myTeams(s).find(x => x.k === k) || null; }
// 곡을 냈다: 낸 달과 첫 주 순위만 적어 둔다
// v273: 발매 때는 흥행 실패를 세지 않는다 (relFlops를 올리지도, 0으로 되돌리지도 않는다) — 8주 뒤 teamHit이 한다
//   예전 저장: 지난 곡의 흥행 등급(lastHit)이 아직 없으면, 지난 곡의 최고 순위를 예전 기준(50위 안이면 좋은 성적)으로 한 번 옮겨 적는다 — 곧 새 곡의 첫 주 순위가 lastPeak를 덮어쓰기 때문
function teamRel(s, k, t, peak) {
  if (t.lastHit == null) { t.lastHit = t.lastPeak && t.lastPeak <= 50 ? 2 : 1; t.hitT = t.lastRelT != null ? t.lastRelT : s.t; }
  t.lastRelT = s.t; t.lastPeak = peak || 0;
}
// v273: 곡의 8주가 끝나 흥행 등급이 정해졌다 (chartHit). g: 3 대성공 · 2 성공 · 1 무난 · 0 아쉬움, flop: 흥행 실패로 세는가 (아쉬움 — 인디 밴드는 발매 때 팬도 줄었을 때만)
//   멤버 의욕이 이 등급을 본다 (mateMot). 흥행에 실패하면 가끔 '가라앉은 연습실' 사건이 다음 달에 난다 (최종 성적 창을 넘긴 뒤)
function teamHit(s, k, t, g, flop) {
  t.lastHit = g; t.hitT = s.t; t.relFlops = flop ? (t.relFlops || 0) + 1 : 0; // 아이돌 트랙의 flops(해체 위기용)와 따로
  const tm = teamOf(s, k);
  if (flop && tm && tm.mem.length && U.chance(0.5) && !hasQ(s, 'team_flop')) queueEv(s, 'team_flop', 1, { k });
}
// v275: 옛 곡이 역주행하기 시작했다 (화제 사건 — boomInit). 사용자: "역주행의 경우는 멤버 의욕에 항상 긍정적으로 영향을 주도록 해줘"
//   지난 곡이 흥행에 성공한 것과 같게 본다: 멤버 의욕 1.2배가 1년쯤 간다 (mateMot — lastHit 2 이상 · hitT부터 12달). 연달아 흥행 실패한 횟수도 0으로, 줄 서 있던 '가라앉은 연습실'도 없던 일로
//   4주 뒤 역주행 흥행 등급은 여기에 넣지 않는다 (chartHit이 역주행 곡은 teamHit을 부르지 않는다) — 등급이 낮아도 의욕은 그대로다. 그 뒤에 낸 새 곡의 흥행이 정해지면 그때 그 등급으로 바뀐다
function teamBack(s, k, t) {
  t.lastHit = Math.max(2, t.lastHit || 0); t.hitT = s.t; t.relFlops = 0;
  if (Array.isArray(s.queue)) s.queue = s.queue.filter(q => !(q.id === 'team_flop' && q.d && q.d.k === k));
}
function idolMain(g, m) { const p = (g.pos || {})[m.id] || ''; return p.includes('래퍼') ? 'rap' : p.includes('댄서') ? 'dance' : 'vocal'; }
// 멤버의 의욕: 슬럼프 · 사이가 틀어짐 · 연달아 흥행 실패 · 먹고살 걱정이면 0.6, 친하거나 최근 성적이 좋거나 힘을 받았으면 1.2
// v273: '최근'은 지난 곡의 흥행이 정해진 때(hitT — 발매 8주 뒤)부터 1년, '성적이 좋다'는 지난 곡의 흥행 등급이 성공 이상(lastHit) — 예전엔 규모와 상관없이 최고 순위 50위 안이었다
//   예전 저장에서 아직 새 곡을 내지 않은 팀(hitT · lastHit 없음)은 예전 기준 그대로 본다 (지난 곡을 낸 때 · 최고 순위 50위 안)
function mateMot(s, tm, m) {
  const t = tm.t, hT = t.hitT != null ? t.hitT : t.lastRelT, recent = hT != null && s.t - hT <= 12;
  const good = t.lastHit != null ? t.lastHit >= 2 : !!t.lastPeak && t.lastPeak <= 50;
  const worry = tm.k === 'band' && t.st === 'indie' && t.months >= 36 && t.b.f < 2000;
  if ((m.slumpT || 0) > s.t || m.aff < 30 || (recent && (t.relFlops || 0) >= 2) || worry) return 0.6;
  if (m.aff >= 65 || (recent && good) || (m.motT || 0) > s.t) return 1.2;
  return 1;
}
// 멤버도 나처럼 재능만큼 클 여지가 있다 (예전에는 들어올 때 실력에서 조금 위가 끝이라 몇 년을 해도 거의 안 컸다)
function matePot(m, k) { const o = m && m.sk && m.sk[k]; if (!o || o.potUp) return; o.potUp = 1; o.pot = Math.min(100, Math.max(o.pot, rollPot(m, k), Math.round(o.lv + 10))); }
// 멤버 연습에 붙는 회사 몫: 내 회사 소속이면 내 회사 연습실 · 트레이너, 기획사 소속이면 그 회사 연습실 (밴드 악기 트레이너는 따로 없다: 외부 레슨)
function mateEqM(s, tm, k) {
  const own = tm.k === 'band' ? ownCo(s, 'band') : null;
  if (own) { const of = ownCoF(s, 'band'), tr = typeof coTrainer === 'function' ? coTrainer(s, k, of) : null; return (typeof coTrainM === 'function' ? coTrainM(s, own, k, of) : 1) * (tr ? 1 + teachLv(tr, k) / 50 : 1); } // v261: 레이블 소속이면 레이블 트레이너
  const ag = tm.t.ag && AG[tm.t.ag];
  return ag && AG_EQ.some(id => EQUIP[id].k.includes(k)) ? 1 + eqPct(ag.eq || 1) / 100 : 1;
}
// v252: 동료(밴드 멤버 · 아이돌 그룹 멤버 · 연습생 동기)도 혼자 연습하고 배우러 다닌다. 예전에는 같이 하는 연습 몫(한 달 1)뿐이라, 주인공이 일정 칸마다 연습하고 학원을 다니는 동안 동료는 10년에 절반쯤만 컸다
//   혼자 연습하는 몫(mateSelfM): 성실성이 높을수록 갈수록 가파르게 — 성실성 20이면 0.55 · 45면 0.74 · 70이면 1.09 · 90이면 1.47 (한 달, 같이 하는 연습 1에 더한다)
//   배우러 다니는 몫(mateOwnLes): 회사 소속(아이돌 그룹 · 기획사 밴드 · 내 회사 밴드)은 회사 트레이닝 0.7, 인디 밴드는 스무 살 전이면 학원 0.7,
//     어른이면 밴드 벌이만큼 — 밴드 팬이 없으면 0.4 · 2천 명이면 0.58 · 2만 명부터 0.7 (서른다섯부터는 0.8배)
//   둘 다 의욕(mateMot)만큼 달라지고, 그달의 바탕 연습(teamGrow의 noLes가 아닌 호출)에만 한 번 더한다. 내 회사 연습생 · 소속 그룹 · 직원(company.js)은 따로 밸런스를 잡아 둔 것이라 건드리지 않는다
//   재 본 것(SIMC 밴드, 14~18세 결성 → 10년): 멤버가 큰 만큼 ÷ 내가 큰 만큼의 가운데값 58% → 90% · 같은 재능 · 같은 시작 레벨 · 성실성 45로 맞추면 49% → 80%
const MATE_GROW = { self0: 0.5, self1: 1.2, co: 0.7, teen: 0.7, indie: 0.4, indieUp: 0.3, old: 0.8, les0: 2.2, les1: 0.1 };
function mateSelfM(m) { const g = U.clamp(((m.tal || {}).grit != null ? m.tal.grit : 45) / 100, 0, 1); return MATE_GROW.self0 + MATE_GROW.self1 * g * g; }
function mateOwnLes(s, tm, m) {
  const G = MATE_GROW, a = pAge(s, m);
  if (tm.k !== 'band' || tm.t.ag || ownCo(s, 'band')) return G.co;
  if (a < 20) return G.teen;
  const f = U.clamp(Math.log10(1 + (tm.o.f || 0)) / 4.3, 0, 1);
  return (G.indie + G.indieUp * f * f) * (a >= 35 ? G.old : 1);
}
function mateOwn(s, tm, m) { return mateSelfM(m) + mateOwnLes(s, tm, m); }
// v252: 외부 레슨(band_lesson — 석 달 · 한 사람에 한 달 50만 원)의 한 달 몫. 예전 1.5는 석 달에 0.3레벨쯤이라 값을 못 했다
//   레슨은 수준에 맞는 선생을 붙이니 레벨이 높을수록 몫도 크다 (2.2 + 레벨 × 0.1). 보통 재능이면 석 달에 레슨 몫만으로 10레벨 +1.5 · 25레벨 +1.5 · 40레벨 +1.1쯤 (한계에 가까우면 덜 오른다)
//   회사 연습실 배율(mateEqM)은 곱하지 않는다 (밖에서 받는 레슨)
function mateLesM(m, k) { return MATE_GROW.les0 + MATE_GROW.les1 * lv(m, k); }
// 멤버들이 한 달 동안 큰다. 밴드는 맡은 파트, 아이돌은 노래 · 춤 · 랩 (주 포지션이 더 많이). 외부 레슨을 다니는 동안은 더
// v245: noLes — 켜 두는 일 '추가 합주'(idolev.js bandWaysMonth)처럼 같은 달에 한 번 더 부를 때는 레슨 몫을 다시 더하지 않는다 (v252: 혼자 연습 · 배우러 다니는 몫도)
function teamGrow(s, tm, base, noLes) {
  const les = !noLes && (tm.t.lesT || 0) > s.t;
  for (const m of tm.mem) {
    const mot = mateMot(s, tm, m), main = tm.part(m), own = noLes ? 0 : mateOwn(s, tm, m);
    for (const k of tm.k === 'band' ? [main] : ['vocal', 'dance', 'rap']) {
      if (!has(m, k)) continue;
      matePot(m, k);
      practice(s, m, k, (base + own) * mot * (k === main ? 1 : 0.6), mateEqM(s, tm, k));
      if (les && k === main) practice(s, m, k, mateLesM(m, k) * mot);
    }
    if (tm.k === 'band' && has(m, 'compose') && U.chance(0.3)) { matePot(m, 'compose'); practice(s, m, 'compose', 0.5 * mot); }
    m.contactT = s.t;
  }
}
// v245: 예전 팀 활동(teamPicks — 한 번 누르는 추가 합주 · 멤버 코칭 · 외부 레슨 · 버스킹 · 밥 먹기)은 없앴다. 밴드는 켜 두는 일(idolev.js BAND_WAYS)과 지원 탭의 외부 레슨(band_lesson)으로 옮겼다
// 아래 멤버 코칭 창(team_coach)은 예전 세이브에 줄 서 있을 수 있어 남겨 둔다. 예전 세이브의 t.tcd(쉬는 기간)는 이제 읽지 않는다
E({
  id: 'team_coach', cat: '팀', title: '멤버 코칭', tag: 'career',
  init(s, d) { if (!teamOf(s, d.k)) d.skip = true; },
  text: (s, d) => `누구를 봐 줄까?`,
  ch(s, d) {
    const tm = teamOf(s, d.k), p = me(s);
    if (!tm) return [{ t: '확인', f: () => '' }];
    return tm.mem.map(m => {
      const k = tm.part(m);
      return { t: `${m.name} (${partN(k)})`, h: `${partN(k)} ${lvSee(s, m, k)}레벨 · ${relWord(m)}`, f: s => {
        (tm.t.tcd = tm.t.tcd || {}).coach = s.t + 2;
        matePot(m, k);
        const g = practice(s, m, k, 2 * (1 + teachLv(p, k) / 20) * mateMot(s, tm, m));
        bond(s, m, 4); twAdd(tm.o, 1); teach(s, p, 0.6);
        return `${m.name}의 ${josa(partN(k), '을를')} 봐 줬다. ${g >= 0.5 ? '눈에 띄게 좋아졌다.' : g >= 0.2 ? '조금 나아졌다.' : '내가 가르치기엔 한계가 있었다.'}` + fx(s, { stress: 2 });
      } };
    }).concat([{ t: '다음에 한다', f: () => '' }]);
  },
});
// 팀 사건 (모두 선택지가 있다)
// v253: 이미 큰 팀인가 (출연료 없는 선배 공연 오프닝이 어울리지 않는다)
function teamBig(tm) { return tm.k === 'band' ? (tm.t.b.f || 0) >= 3e4 : groupFans(tm.t.g) >= 1e5; }
// 친한 음악 하는 사람 (가수 · 밴드 · 아이돌 · 래퍼, 사이 60 이상). 연습생 · 지망생(자기 공연이 없다) · 우리 팀 멤버 · 가족 · 친척 · 연인은 빼고, 친할수록 잘 뽑힌다
function openFriend(s, tm) {
  const not = new Set([s.me, s.partner, s.family && s.family.mom, s.family && s.family.dad].concat(tm.mem.map(m => m.id)));
  const L = people(s, p => !not.has(p.id) && (p.aff || 0) >= 60 && !p.hidden && /가수|밴드|아이돌|래퍼|「.+」 멤버/.test(p.job || '') && !/연습생|지망생/.test(p.job || '') && !/엄마|아빠|어머니|아버지|형|누나|언니|오빠|동생|아들|딸|자녀|친척/.test(p.rel || ''));
  return L.length ? U.wpick(L, p => p.aff) : null;
}
function teamPickRand(s, min = 1) { const L = myTeams(s).filter(x => x.mem.length >= min); return L.length ? U.pick(L) : null; }
E({
  id: 'team_stay', cat: '팀', title: '같이 남아서 연습할래?', tag: 'career', cd: 8, p: 0.03,
  cond: s => !s.army && myTeams(s).some(x => x.mem.length),
  init(s, d) { const tm = teamPickRand(s); if (!tm) { d.skip = true; return; } d.k = tm.k; d.id = U.pick(tm.mem).id; },
  text: (s, d) => { const m = s.people[d.id]; return `연습이 끝나고 다들 짐을 챙기는데, ${josa(m.name, '이가')} 슬쩍 다가온다. "오늘 좀 더 맞춰 보고 갈래?"`; },
  ch(s, d) {
    const tm = teamOf(s, d.k), m = s.people[d.id];
    return [
      { t: '같이 남는다', f: s => { if (tm) { matePot(m, tm.part(m)); practice(s, m, tm.part(m), 2 * mateMot(s, tm, m)); practice(s, me(s), tm.my, 0.6); twAdd(tm.o, 3); } bond(s, m, 5); return `${josa(m.name, '과와')} 늦게까지 남아 연습했다.` + fx(s, { stress: 3 }); } },
      { t: '오늘은 먼저 간다', f: s => { bond(s, m, -2); return `오늘은 먼저 들어갔다. ${josa(m.name, '은는')} 혼자 남았다.` + fx(s, { stress: -2 }); } },
    ];
  },
});
E({
  id: 'team_slump', cat: '팀', title: '멤버의 슬럼프', tag: 'career', cd: 12, p: 0.02,
  cond: s => !s.army && myTeams(s).some(x => x.mem.length),
  init(s, d) { const tm = teamPickRand(s); if (!tm) { d.skip = true; return; } const m = U.pick(tm.mem); d.k = tm.k; d.id = m.id; m.slumpT = s.t + 6; },
  text: (s, d) => { const m = s.people[d.id]; return `요즘 ${josa(m.name, '이가')} 영 힘이 없다. 연습에 나와도 멍하니 있다가 실수를 반복한다.`; },
  ch(s, d) {
    const tm = teamOf(s, d.k), m = s.people[d.id], tw = v => { if (tm) twAdd(tm.o, v); };
    const p = U.clamp(0.35 + m.aff / 200, 0.2, 0.75);
    return [
      { t: '이야기를 들어 준다', f: s => { m.slumpT = 0; bond(s, m, 6); tw(2); return `${josa(m.name, '과와')} 오래 이야기를 나눴다. 조금 후련해 보인다.` + fx(s, { stress: 2 }); } },
      { t: '잠깐 쉬게 한다', f: s => { m.slumpT = s.t + 1; bond(s, m, 3); tw(-1); return `${josa(m.name, '은는')} 한동안 쉬기로 했다.`; } },
      { t: '다그친다', h: `다시 정신을 차릴 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { m.slumpT = 0; if (tm) practice(s, m, tm.part(m), 2); bond(s, m, -4); return `${josa(m.name, '이가')} 이를 악물고 다시 연습에 매달렸다.`; } bond(s, m, -10); tw(-4); return `${josa(m.name, '은는')} 더 움츠러들었다. 연습실 분위기가 싸늘해졌다.` + fx(s, { stress: 3 }); } },
    ];
  },
});
E({
  id: 'team_flop', cat: '팀', title: '가라앉은 연습실', tag: 'career',
  init(s, d) { if (!teamOf(s, d.k)) d.skip = true; },
  text: (s, d) => `이번 곡 반응이 기대에 못 미쳤다. 연습실에 아무도 먼저 말을 꺼내지 않는다.`,
  ch(s, d) {
    const tm = teamOf(s, d.k), n = tm ? tm.mem.length : 0, eat = 10e4 * (n + 1);
    return [
      { t: '연습을 더 하자', f: s => { if (tm) { teamGrow(s, tm, 1); twAdd(tm.o, 3); for (const m of tm.mem) bond(s, m, -1); } return '다시 연습부터 하자고 했다. 다들 말없이 악기를 잡았다.' + fx(s, { stress: 5 }); } },
      { t: '같이 밥 먹으며 푼다', h: fmtWon(eat), ok: s => s.money >= eat, f: s => { addMoney(s, -eat, '멤버들과 식사'); if (tm) { twAdd(tm.o, 4); for (const m of tm.mem) { bond(s, m, 3); m.motT = s.t + 3; } } return '다 같이 고기를 구우며 털어 냈다. 다음엔 잘하자고 잔을 부딪쳤다.' + fx(s, { stress: -3 }); } },
      { t: '각자 쉬자', f: s => { if (tm) twAdd(tm.o, -2); return '한동안 각자 쉬기로 했다.' + fx(s, { stress: -6 }); } },
    ];
  },
});
E({
  id: 'team_camp', cat: '팀', title: '합숙 캠프', tag: 'career', cd: 18, p: 0.015,
  cond: s => !s.army && myTeams(s).some(x => x.mem.length && x.t.ag),
  init(s, d) { const L = myTeams(s).filter(x => x.mem.length && x.t.ag); if (!L.length) { d.skip = true; return; } d.k = U.pick(L).k; },
  text: (s, d) => { const tm = teamOf(s, d.k); return `회사가 ${tm ? tm.nm : '팀'} 멤버들끼리 한 달 동안 합숙 캠프를 떠나 보라고 한다. 아침부터 밤까지 같이 연습하고 같이 지낸다.`; },
  ch(s, d) {
    const tm = teamOf(s, d.k);
    return [
      { t: '참가한다', f: s => { if (tm) { teamGrow(s, tm, 2); practice(s, me(s), tm.my, 1.5); twAdd(tm.o, 12); const t = tm.t; t.tcd = t.tcd || {}; for (const x of ['extra', 'busk', 'hang']) t.tcd[x] = Math.max(t.tcd[x] || 0, s.t + 2); } return '한 달 동안 합숙했다. 서로 눈빛만 봐도 다음 박자를 안다.' + fx(s, { stress: 8 }); } },
      { t: '빠진다', f: s => { if (tm) { twAdd(tm.o, -3); for (const m of tm.mem) bond(s, m, -3); } return '나는 캠프에 빠졌다. 멤버들은 조금 서운한 눈치다.'; } },
    ];
  },
});
E({
  id: 'team_open', cat: '팀', title: '선배 공연 오프닝 무대', tag: 'career', cd: 12, p: 0.015,
  cond: s => !s.army && myTeams(s).some(x => x.mem.length),
  init(s, d) {
    const tm = teamPickRand(s); if (!tm) { d.skip = true; return; }
    d.k = tm.k;
    // v253: 이미 큰 팀(밴드 팬 3만 · 그룹 팬 10만 이상)에는 출연료 없는 오프닝 제안이 오지 않는다. 대신 친한 가수 · 밴드 · 아이돌이 자기 공연에 특별 게스트로 불러 준다 (친구 사이라 출연료는 받지 않는다)
    if (teamBig(tm)) { const p = openFriend(s, tm); if (!p) { d.skip = true; return; } d.fr = p.id; return; }
    d.who = U.pick(tm.k === 'band' ? ['10년 차 선배 밴드', '대선배 가수', '전설적인 록 밴드'] : ['요즘 잘나가는 선배 그룹', '대선배 가수']);
  },
  title: (s, d) => d.fr ? '친구 공연 특별 게스트' : '선배 공연 오프닝 무대',
  text: (s, d) => {
    const tm = teamOf(s, d.k), p = d.fr && s.people[d.fr];
    if (p) return `친하게 지내는 ${(p.job || '').replace(/\s*\([^)]*\)\s*$/, '')} ${josa(p.name, '이가')} 연락해 왔다. 곧 열리는 공연에 ${tm ? josa(tm.nm, '이가') : '우리가'} 특별 게스트로 와서 한 곡 해 줄 수 있느냐고 한다.

친구 공연이라 출연료는 받지 않는다.`;
    return `${d.who}의 단독 공연 오프닝 무대에 ${tm ? josa(tm.nm, '을를') : '우리를'} 세우고 싶다는 연락이 왔다. 출연료는 거의 없다.`;
  },
  ch(s, d) {
    const tm = teamOf(s, d.k), p = d.fr && s.people[d.fr];
    if (p) return [
      { t: '특별 게스트로 나간다', h: `${p.name}${josa(p.name, '과와').slice(p.name.length)} 더 가까워진다`, f: s => {
        if (!tm) return '';
        const band = tm.k === 'band', g = Math.max(30, Math.round((band ? tm.t.b.f : groupFans(tm.t.g)) * U.fl(0.004, 0.01)));
        if (band) { tm.t.b.f += g; bandLiveLog(s, tm.t, { k: 'guest', n: p.name, g }); } else tm.t.g.f.kr += g; // v256: 밴드 공연 기록
        bond(s, p, 10); twAdd(tm.o, 1);
        return `${p.name}의 공연에 특별 게스트로 올라 한 곡을 함께했다. 객석이 크게 술렁였고, 공연이 끝난 뒤 ${p.name}${josa(p.name, '이가').slice(p.name.length)} 몇 번이나 고맙다고 했다. ${band ? '밴드' : '그룹'} 팬 ${sgnFans(g)}.` + fx(s, { fkr: Math.round(g * 0.35), stress: 2 });
      } },
      { t: '일정이 안 된다고 미안해한다', f: s => { bond(s, p, -2); return `${p.name}에게 이번에는 일정이 안 된다고 미안하다고 했다.`; } },
    ];
    return [
      { t: '무대에 선다', f: s => {
        if (!tm) return '';
        const band = tm.k === 'band', pw = band ? bandPower(s, tm.t) : groupPower(s, tm.t.g), g = Math.max(50, Math.round(Math.pow(10, U.clamp(pw + U.normal(0, 6) + 10, 0, 100) / 20) * (band ? 1 : 2)));
        if (band) { tm.t.b.f += g; bandLiveLog(s, tm.t, { k: 'open', n: d.who, g }); } else tm.t.g.f.kr += g; // v256: 밴드 공연 기록
        twAdd(tm.o, 2); for (const m of tm.mem) m.motT = s.t + 6;
        return `${d.who}의 오프닝 무대에 섰다. 큰 무대를 겪고 나니 멤버들 눈빛이 달라졌다. ${band ? '밴드' : '그룹'} 팬 ${sgnFans(g)}.` + fx(s, { fkr: Math.round(g * 0.35), stress: 3 });
      } },
      { t: '사양한다', f: s => '오프닝 무대는 사양했다.' },
    ];
  },
});
// 아이돌 그룹만: 숙소 갈등 · 파트 분배 갈등
E({
  id: 'idol_dorm_clash', cat: '그룹', title: '숙소 갈등', tag: 'career', cd: 18, p: 0.015,
  cond: s => !!teamOf(s, 'idol') && teamOf(s, 'idol').mem.length >= 2 && isDorm(s),
  init(s, d) { const m = U.shuffle(teamOf(s, 'idol').mem); d.a = m[0].id; d.b = m[1].id; d.why = U.pick(['방 배정', '씻는 순서', '밤늦게 켜 두는 불', '청소 당번']); },
  text: (s, d) => { const a = s.people[d.a], b = s.people[d.b]; return `숙소에서 ${josa(a.name, '과와')} ${b.name} 사이에 ${d.why} 문제로 언성이 높아졌다. 다들 눈치만 본다.`; },
  ch(s, d) {
    const tm = teamOf(s, 'idol'), a = s.people[d.a], b = s.people[d.b], tw = v => { if (tm) twAdd(tm.o, v); };
    const p = U.clamp(0.35 + (me(s).tal.insight - 50) / 150 + lv(me(s), 'variety') / 200, 0.2, 0.85);
    return [
      { t: '내가 양보한다', f: s => { bond(s, a, 5); bond(s, b, 5); tw(3); return '내가 한발 물러서서 정리했다. 둘 다 머쓱해했다.' + fx(s, { stress: 4 }); } },
      { t: '생활 규칙을 정하자고 한다', h: `잘 풀릴 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { tw(5); bond(s, a, 3); bond(s, b, 3); return '다 같이 숙소 규칙을 정했다. 한결 편해졌다.'; } tw(-2); bond(s, a, -2); bond(s, b, -2); return '규칙을 정하자고 했다가 오히려 말다툼이 길어졌다.' + fx(s, { stress: 3 }); } },
      { t: '신경 쓰지 않는다', f: s => { tw(-3); bond(s, a, -3); bond(s, b, -3); return '못 들은 척 방에 들어갔다. 숙소 공기가 며칠째 무겁다.' + fx(s, { stress: -2 }); } },
    ];
  },
});
E({
  id: 'idol_part_clash', cat: '그룹', title: '파트 분배', tag: 'career', cd: 12, p: 0.015,
  cond: s => !!teamOf(s, 'idol') && teamOf(s, 'idol').mem.length >= 1,
  init(s, d) { d.id = U.pick(teamOf(s, 'idol').mem).id; },
  text: (s, d) => { const m = s.people[d.id]; return `새 곡 파트 분배를 두고 ${josa(m.name, '이가')} 서운함을 털어놓는다. 자기 파트가 너무 적다고, 센터에 한 번쯤은 서 보고 싶다고 한다.`; },
  ch(s, d) {
    const tm = teamOf(s, 'idol'), m = s.people[d.id], tw = v => { if (tm) twAdd(tm.o, v); };
    return [
      { t: '내 파트를 나눠 준다', f: s => { bond(s, m, 8); tw(4); m.motT = s.t + 6; return `내 파트 일부를 ${m.name}에게 넘겼다. ${josa(m.name, '은는')} 눈이 반짝였다.`; } },
      { t: '회사 결정에 맡긴다', f: s => { tw(-2); bond(s, m, -2); return '회사가 정한 대로 가자고 했다.'; } },
      { t: '센터는 내가 하겠다고 한다', f: s => { bond(s, m, -8); tw(-5); return `센터는 내가 서겠다고 했다. ${josa(m.name, '과와')} 사이가 어색해졌다.` + fx(s, { fame: 1, stress: 2 }); } },
    ];
  },
});

// ════════ 밴드 멤버 ════════
// 보컬·기타·베이스·드럼은 꼭 한 명씩 있어야 하고, 키보드는 있어도 되고 없어도 된다
// 직접 만든 밴드는 멤버를 하나하나 구한다 (구인 글, 아는 사람에게 부탁). 기획사가 밴드 데뷔조를 꾸릴 때만 회사가 멤버를 채운다
const BAND_PARTS = [['vocal', '보컬'], ['guitar', '기타'], ['bass', '베이스'], ['drum', '드럼'], ['keyboard', '키보드']];
const BAND_NEED = ['vocal', 'guitar', 'bass', 'drum'];
function partN(k) { return (BAND_PARTS.find(x => x[0] === k) || [k, SKILLS[k].n])[1]; }
function myBandParts(s, min) { return BAND_PARTS.filter(([k]) => lv(me(s), k) >= min).map(x => x[0]); }
function bandBlock(s, min = 8) {
  if (s.army) return '군 복무 중';
  if (age(s) < 14) return '14세부터 할 수 있다';
  if (trackOn(s, 'band')) return '이미 밴드를 하고 있다';
  if (artistContractWhy(s)) return artistContractWhy(s);
  if (!myBandParts(s, min).length) return `보컬·기타·베이스·드럼·키보드 중 하나는 ${min}레벨 이상이어야 한다`;
  return '';
}
function bandMembers(s, t) { return t.b.members.map(id => s.people[id]).filter(Boolean); }
// 아직 비어 있는 꼭 필요한 파트
function bandMissing(t) { const have = new Set([t.b.my].concat(Object.values(t.b.part))); return BAND_NEED.filter(k => !have.has(k)); }
function bandHasKeys(t) { return t.b.my === 'keyboard' || Object.values(t.b.part).includes('keyboard'); }
// 밴드 실력: 보컬이 가장 크게 보이고, 나머지는 파트 실력의 평균. 빈 파트가 있으면 크게 깎인다
function bandPower(s, t) {
  const all = [me(s)].concat(bandMembers(s, t));
  const pl = x => lv(x, x.id === s.me ? t.b.my : t.b.part[x.id]);
  const voc = all.find(x => (x.id === s.me ? t.b.my : t.b.part[x.id]) === 'vocal');
  const others = all.filter(x => x !== voc);
  // v94: 각자 파트 실력만 본다 (보컬 담당의 외모는 뺐다)
  const pw = (voc ? lv(voc, 'vocal') : 0) * 0.35 + (others.reduce((a, x) => a + pl(x), 0) / Math.max(1, others.length)) * 0.65;
  return pw * (bandMissing(t).length ? 0.6 : 1) * twMul(t.b); // v117: 팀워크만큼 0.8~1.2배
}
// v252: 멤버가 예전보다 잘 크는 만큼(MATE_GROW) 밴드 실력이 오르고 팬도 따라 빨리 는다. 팬이 느는 속도를 예전과 비슷하게 두려고, 밴드 팬이 2,500명(BAND_FAN.soft)을 넘으면 새로 느는 팬에 (2,500 ÷ 팬)^BAND_FAN.pow을 곱한다
//   재 본 것(SIMC 밴드, 14~18세 결성, 밴드 팬 가운데값 — 예전 → 지금): 5년 1.06만 → 1.18만 · 8년 3.0만 → 3.2만 · 10년 5.9만 → 6.2만. 5천 석 넘는 공연장을 채운 밴드 10년 44% → 43%
//   팬이 적은 밴드(클럽 · 소극장)는 그대로 두고 위쪽만 누른다 (v251 bandLiveRate와 같은 꼴). 클럽 공연 · 새 곡 · 페스티벌 · 버스킹 · 단독 공연 · 오프닝 · 투어(bandFansAdd)로 느는 팬에 모두 곱한다. 줄어드는 팬에는 곱하지 않는다
// v258 (후반 성장 늦추기 — 사용자: "후반에 너무 세지는 건 적당히 느리게"): 체육관을 매진시킬 만한 팬(soft2 13만 명)을 넘으면 (13만 ÷ 팬)^pow2를 한 번 더 곱한다. 그 아래는 예전 그대로다
//   팬 13만 명까지 1배 · 30만 명 0.81배 · 60만 명 0.68배 · 100만 명 0.60배 (위로 갈수록 더 느리게). 단독 공연에 오는 비율도 같은 선에서 더 줄인다 (idolev.js BAND_LIVE_SOFT2)
//   재 본 것(SIMC 밴드 240명 × 3번, 52세까지 — 예전 → 지금, 페스티벌 · 공연장 바뀐 것까지 넣은 값): 밴드 팬 가운데값 결성 10년 8.9만 → 9.1만 · 20년 54만 → 54만 · 30년 127만 → 107만
//     한 해에 느는 밴드 팬 가운데값: 39~41세 6.7만 → 5.4만(-20%) · 44~46세 7.5만 → 5.5만(-26%) · 49~51세 7.9만 → 5.7만(-28%)
const BAND_FAN = { soft: 2500, pow: 0.3, soft2: 1.3e5, pow2: 0.25 };
function bandFanK(f) { return f > BAND_FAN.soft ? Math.pow(BAND_FAN.soft / f, BAND_FAN.pow) * (f > BAND_FAN.soft2 ? Math.pow(BAND_FAN.soft2 / f, BAND_FAN.pow2) : 1) : 1; }
function bandMate(s, k, base, o = {}) {
  return makeMusicMate(s, { rel: o.rel || '멤버', job: o.job || '밴드 멤버', met: o.met || '같은 밴드 멤버', aff: 45, tal: k === 'vocal' ? ['music', 'star'] : ['music', 'rhythm'], sk: Object.assign({ [k]: base }, U.chance(0.3) ? { compose: base - 6 } : {}) });
}
// 멤버 한 명이 들어온다. 꼭 필요한 파트가 다 차면 밴드가 결성된다
function addBandMember(s, x, k, how) {
  const t = s.tracks.band;
  x.rel = '멤버'; x.job = '밴드 멤버'; x.met = `밴드 「${t.b.name}」 (${how})`; x.contactT = s.t; x.aff = Math.max(x.aff, 45); x.hidden = false;
  if (t.st !== 'forming') twAdd(t.b, -15); // 새 멤버와는 처음부터 다시 맞춰야 한다 (v117)
  t.b.members.push(x.id); t.b.part[x.id] = k;
  let r = `${josa(x.name, '이가')} 밴드 「${t.b.name}」의 ${josa(partN(k), '으로')} 들어왔다.`;
  const miss = bandMissing(t);
  if (t.st === 'forming' && !miss.length) {
    t.st = 'indie'; t.nextRel = U.int(4, 7);
    milestone(s, `${age(s)}세에 밴드 ${josa(`「${t.b.name}」`, '을를')} 결성했다.`);
    r += ' 멤버가 다 모였다! 이제 공연을 할 수 있다.';
  } else if (miss.length) r += ` 아직 ${miss.map(partN).join('·')} 자리가 비어 있다.`;
  return r;
}
// 부탁을 들어줄 가능성: 친할수록 높다
function bandAskP(s, x) { return U.clamp(0.15 + (x.aff - 40) / 60 + (s.rep - 50) / 300, 0.05, 0.9); }
JOB_APPLY.push({
  id: 'band_make', trk: 'band', g: '🎸 밴드 멤버', n: '밴드 만들기', show: s => !trackOn(s, 'band'),
  h: s => '내 파트와 밴드 이름을 정하고, 나머지 멤버는 구인 글이나 아는 사람에게 부탁해서 직접 모은다 · 보컬·기타·베이스·드럼이 다 모여야 공연을 할 수 있다',
  ok: s => !bandBlock(s), why: s => bandBlock(s),
  run: s => { fireEvent(s, 'band_form', { join: false }); return ''; },
});
JOB_APPLY.push({
  id: 'band_join', trk: 'band', g: '🎸 밴드 멤버', n: '인디 밴드 구인 공고에 지원', show: s => !trackOn(s, 'band'),
  h: s => '멤버가 다 갖춰져 이미 공연을 하고 있는 밴드의 빈자리에 들어간다 · 팬이 조금 있는 상태로 시작한다 · 결과는 다음 달',
  ok: s => !bandBlock(s, 18) && !hasQ(s, 'band_join_res'), why: s => bandBlock(s, 18) || '결과를 기다리는 중',
  run: s => { fireEvent(s, 'band_form', { join: true }); return ''; },
});
// 인디 밴드: 영입 제안을 기다리지 않고 기획사에 데모를 보내 전속 계약을 노린다
function bandSignScore(s) { const t = s.tracks.band; return bandPower(s, t) + Math.log10(1 + t.b.f) * 2.5 - 10; }
for (const ag of musicAgencies().filter(a => a.mkt === 'kr')) JOB_APPLY.push({
  id: 'bandsign_' + ag.id, trk: 'band', g: '🎸 밴드 멤버', get n() { return `${ag.n}에 밴드 데모 보내기`; }, tag: TIER_N[ag.tier],
  show: s => s.tracks.band.st === 'indie',
  h: s => `인디 밴드로 기획사 전속 계약을 노린다 · 밴드 실력과 밴드 팬을 본다 · 합격 가능성 ${fmtPct(audP(bandSignScore(s), ag.thr))} · 결과는 다음 달`,
  ok: s => !s.army && !agencyContract(s) && !bandMissing(s.tracks.band).length && !agCut(s, ag.id) && !hasQ(s, 'band_sign_res') && !(s.cd['bsign_' + ag.id] > s.t),
  why: s => s.army ? '군 복무 중' : agencyContract(s) ? contractWhy(s) : bandMissing(s.tracks.band).length ? '멤버가 다 모여야 한다' : agCut(s, ag.id) ? AG_CUT_WHY : hasQ(s, 'band_sign_res') ? '다른 회사의 답을 기다리는 중' : '같은 회사에는 1년 뒤에 다시 보낼 수 있다',
  run: s => { s.cd['bsign_' + ag.id] = s.t + 12; queueEv(s, 'band_sign_res', 1, { ag: ag.id, p: audP(bandSignScore(s), ag.thr) }); return `${ag.n}에 밴드 「${s.tracks.band.b.name}」의 데모를 보냈다.`; },
});
E({
  id: 'band_sign_res', cat: '밴드', title: '데모를 보낸 회사의 답', tag: 'career',
  init(s, d) { if (s.tracks.band.st !== 'indie') { d.skip = true; return; } d.pass = U.chance(d.p); },
  text: (s, d) => d.pass ? `${AG[d.ag].n}에서 밴드 ${josa(`「${s.tracks.band.b.name}」`, '과와')} 전속 계약을 하고 싶다는 연락이 왔다!` : `${AG[d.ag].n}에서 답이 오지 않았다.`,
  ch: (s, d) => d.pass ? [
    { t: '계약 조건을 들어 본다', ok: s => !agencyContract(s) && s.tracks.band.st === 'indie', h: agencyContract(s) ? contractWhy(s) : '정산 비율과 계약 기간을 협상할 수 있다', f: s => startNego(s, { kind: 'band', ag: d.ag, agN: AG[d.ag].n, months: 48 + coLongC(AG[d.ag]), cut: AG[d.ag].cut, lev: U.clamp((d.p - 0.5) * 0.8 + 0.3, 0.05, 0.8) }) },
    { t: '거절한다', f: () => `${AG[d.ag].n}의 계약 제안을 거절했다.` },
  ] : [{ t: '다음에 다시', f: () => `${AG[d.ag].n}에서 답이 오지 않았다.` }],
});
E({
  id: 'band_form', cat: '밴드', title: '내가 맡을 파트', tag: 'career',
  init(s, d) { d.parts = myBandParts(s, d.join ? 18 : 8); },
  text: (s, d) => d.join ? '구인 공고가 난 밴드들이 있다. 어떤 파트로 지원할까?' : '밴드를 만들자. 나는 어떤 파트를 맡을까? 나머지 파트는 구인 글을 올리거나 아는 사람에게 부탁해서 직접 모은다.',
  ch: (s, d) => d.parts.map(k => ({
    t: `${partN(k)} (${lvi(me(s), k)}레벨)`,
    f: s => {
      if (d.join) { const p = U.clamp(U.sig((lv(me(s), k) - 24) / 5), 0.1, 0.9); queueEv(s, 'band_join_res', 1, { k, p }); return `인디 밴드 ${partN(k)} 자리에 지원했다.`; }
      fireEvent(s, 'band_make_name', { k, join: false }); return '';
    },
  })).concat([{ t: '그만둔다', f: () => '밴드는 다음에 하기로 했다.' }]),
});
E({
  id: 'band_join_res', cat: '밴드', title: '밴드 오디션 결과', tag: 'career',
  init(s, d) { d.pass = U.chance(d.p); },
  text: (s, d) => d.pass ? `지원한 밴드에서 같이 하자는 연락이 왔다! ${partN(d.k)} 자리다.` : '지원한 밴드들에서 연락이 오지 않았다.',
  ch: (s, d) => d.pass ? [{ t: '합류한다', f: s => { fireEvent(s, 'band_name', { k: d.k, join: true }); return ''; } }] : [{ t: '다음에 다시', f: () => '밴드 오디션에 떨어졌다.' }],
});
// v212: 직접 만드는 밴드는 이름을 내가 쓴다 (예전엔 후보 셋 가운데 고르기). 처음 적힌 이름은 예시
E({
  id: 'band_make_name', cat: '밴드', title: '밴드 결성', tag: 'career',
  init(s, d) { d.mem = []; const used = new Set(s.usedNames || []); d.name = U.shuffle(BAND_NAMES.filter(n => !used.has(n)))[0] || U.pick(BAND_NAMES) + ' ' + U.int(2, 9); },
  text: (s, d) => `나는 ${partN(d.k)} 담당. 먼저 밴드 이름을 정하자.\n\n나머지 멤버(${BAND_NEED.filter(k => k !== d.k).map(partN).join('·')}${d.k === 'keyboard' ? '' : ', 있으면 키보드'})는 이름을 정한 다음 직업 창 '그룹' 탭에서 구인 글을 올리거나 아는 사람에게 부탁해서 모은다.`,
  form: (s, d) => [{ k: 'name', label: '밴드 이름', value: d.name, max: 20 }],
  submitT: () => '이 이름으로 한다',
  cancel: () => '밴드 결성을 미뤘다.',
  submit(s, d, v) {
    const name = String(v.name || '').replace(/[<>&"'`「」]/g, '').trim().slice(0, 20);
    if (!name) return { err: '밴드 이름을 적어 주세요' };
    if ((s.usedNames || []).includes(name)) return { err: '이미 있는 이름이에요. 다른 이름을 적어 주세요' };
    const jb = !trackOn(s, 'band') && jobBlock(s, 'band');
    if (jb) return { err: `${jb}` };
    return { log: startBand(s, d, name) };
  },
});
// 이름을 정한다. 직접 만든 밴드는 이름만 정하고 멤버는 직업 창 '그룹' 탭에서 모은다 (v245: 예전에는 진로 창). 합류한 밴드는 이미 멤버와 이름이 있다
E({
  id: 'band_name', cat: '밴드', title: '밴드 결성', tag: 'career',
  init(s, d) {
    d.mem = [];
    if (d.join) for (const k of BAND_NEED.concat(U.chance(0.45) ? ['keyboard'] : [])) if (k !== d.k) { const m = bandMate(s, k, U.int(22, 32), { rel: '업계' }); d.mem.push([m.id, k]); }
    const used = new Set(s.usedNames || []);
    d.names = U.shuffle(BAND_NAMES.filter(n => !used.has(n))).slice(0, d.join ? 1 : 3);
    if (!d.names.length) d.names = [U.pick(BAND_NAMES) + ' ' + U.int(2, 9)];
  },
  text: (s, d) => d.join ? `밴드 「${d.names[0]}」에 ${josa(partN(d.k), '으로')} 들어가게 됐다.\n\n` + d.mem.map(([id, k]) => { const m = s.people[id]; return `· ${partN(k)}: ${m.name} (${pAge(s, m)}세) — ${skillLine(m, 2, s)}`; }).join('\n') : `나는 ${partN(d.k)} 담당. 먼저 밴드 이름을 정하자.\n\n나머지 멤버(${BAND_NEED.filter(k => k !== d.k).map(partN).join('·')}${d.k === 'keyboard' ? '' : ', 있으면 키보드'})는 이름을 정한 다음 직업 창 '그룹' 탭에서 구인 글을 올리거나 아는 사람에게 부탁해서 모은다.`,
  ch: (s, d) => { const jb = !trackOn(s, 'band') && jobBlock(s, 'band'); return jb ? [{ t: '확인', f: () => `${jb}. 밴드는 하지 못했다.` }] : d.names.map(n => ({ t: d.join ? '첫 합주에 간다' : `「${n}」`, f: s => startBand(s, d, n) })); },
});
function startBand(s, d, name) {
  (s.usedNames = s.usedNames || []).push(name);
  const part = {};
  // 이미 있는 밴드에 들어가면(AI가 만든 밴드) 동명이인이 없게 (v163)
  if (d.join) uniqNames(s, [s.me].concat(d.mem.map(x => x[0])));
  for (const [id, k] of d.mem) { const m = s.people[id]; m.rel = '멤버'; m.job = '밴드 멤버'; m.met = `밴드 「${name}」`; m.hidden = false; part[id] = k; }
  const old = s.tracks.band;
  const full = d.mem.length > 0;
  s.tracks.band = { st: full ? 'indie' : 'forming', b: { name, members: d.mem.map(x => x[0]), part, my: d.k, f: d.join ? U.int(200, 900) : 0, tw: d.join ? U.int(25, 40) : 20 }, months: 0, rel: 0, nextRel: U.int(4, 7), idle: 0, cut: 0, tier: 0, ag: null, agN: '', bestPeak: null, yearBest: 0, hist: old.hist || [], sn: old.sn };
  milestone(s, `${age(s)}세에 밴드 「${name}」의 ${josa(partN(d.k), '으로')} 활동을 시작했다.`);
  if (!full) return `밴드 ${josa(`「${name}」`, '을를')} 만들었다. 나는 ${partN(d.k)} 담당. 직업 창 '그룹' 탭에서 멤버를 모아야 공연을 할 수 있다.`;
  return `밴드 「${name}」 ${partN(d.k)} 멤버가 됐다. 일정에 '밴드 활동'을 넣어야 합주와 공연을 한다.`;
}
// 구인 글을 보고 연락해 온 지원자 중에서 고른다
const BAND_CAND = { fan: 0.35, age: 0.2, me: 0.45, gap0: 5, gap1: 0.2 };
E({
  id: 'band_cands', cat: '밴드', title: '구인 글을 보고 연락이 왔다', tag: 'career',
  cond: s => trackOn(s, 'band'),
  init(s, d) {
    const t = s.tracks.band;
    const n = Math.min(3, U.int(1, 3) + (access(s) >= 0.9 ? 1 : 0));
    // v252: 지원자 실력은 밴드 이름값(팬 · 소속)만이 아니라 내 파트 실력과 내 나이도 따라온다 — 잘하는 사람 곁에는 비슷한 수준이 모이고, 나이가 찰수록 악기를 오래 잡은 사람이 온다
    //   바탕 = 이름값(10 + 팬 자릿수 × 3, 소속이면 +8) × 0.35 + 나이 몫(14세 6 → 한 살에 2씩 → 26세부터 30) × 0.2 + 내 파트 레벨 × 0.45
    //     14세 · 내 27레벨 · 팬 0명이면 17 (예전 10) · 20세 · 45레벨 · 팬 3천 명이면 31 (예전 20) · 25세 · 67레벨 · 팬 3만 명이면 44 (예전 23)
    //   세 명은 실력이 눈에 띄게 갈린다: 한 명은 바탕보다 위, 한 명은 바탕쯤, 한 명은 아래 (벌어지는 폭 5 + 바탕 × 0.2 — 바탕 17이면 ±8 · 44면 ±14). 한두 명만 올 때는 셋 가운데 아무나
    //   나이는 예전 그대로 내 나이 ±3살 (13세부터 — makeMusicMate)
    const fanB = 10 + Math.log10(1 + t.b.f) * 3 + (t.st === 'signed' ? 8 : 0), ageB = U.clamp(6 + (age(s) - 14) * 2, 6, 30);
    const base = fanB * BAND_CAND.fan + ageB * BAND_CAND.age + lv(me(s), t.b.my) * BAND_CAND.me, gap = BAND_CAND.gap0 + base * BAND_CAND.gap1, off = U.shuffle([1, 0, -1]);
    d.c = [];
    for (let i = 0; i < n; i++) d.c.push(bandMate(s, d.k, base + off[i] * gap, { rel: '업계', job: '밴드 지망생', met: '밴드 구인 글' }).id);
  },
  text: (s, d) => `${partN(d.k)} 구인 글을 보고 ${d.c.length}명이 연락해 왔다. 누구와 같이 할까?\n\n` + d.c.map(id => { const m = s.people[id]; return `· ${m.name} (${pAge(s, m)}세 · ${TRAIT_BY[m.trait].n}) — ${partN(d.k)} ${lvSee(s, m, d.k)}레벨${potTok(me(s), m, d.k, seeExact(s, m), !canScout(me(s), d.k))}${has(m, 'compose') ? ` · 작곡 ${lvSee(s, m, 'compose')}레벨` : ''}`; }).join('\n'),
  ch: (s, d) => d.c.map(id => { const m = s.people[id]; return { t: `${josa(m.name, '과와')} 같이 한다`, ok: s => trackOn(s, 'band') && (bandMissing(s.tracks.band).includes(d.k) || (d.k === 'keyboard' && !bandHasKeys(s.tracks.band))), f: s => addBandMember(s, m, d.k, '구인 글') }; }).concat([{ t: '마음에 드는 사람이 없다', f: () => '이번 지원자들과는 함께하지 않기로 했다.' }]),
});
// 기획사가 꾸린 밴드 데뷔조 (이때만 회사가 멤버를 채운다)
E({
  id: 'band_debut', cat: '데뷔', title: '밴드로 데뷔', tag: 'career', keepPop: true,
  cond: s => s.tracks.idol.st === 'trainee' && s.tracks.idol.kind === 'band',
  init(s, d) {
    const t = s.tracks.idol, ag = AG[t.ag];
    d.mem = [];
    for (const k of BAND_NEED.concat(U.chance(0.5) ? ['keyboard'] : []).filter(k => k !== t.part)) {
      const mate = people(s, x => x.trainee === t.ag && x.part === k && !d.mem.some(m => m[0] === x.id))[0];
      d.mem.push([(mate || bandMate(s, k, ag.thr + 6, { rel: '업계', met: `${ag.n} 밴드 데뷔조` })).id, k]);
    }
    const used = new Set(s.usedNames || []);
    d.name = U.pick(BAND_NAMES.filter(n => !used.has(n))) || U.pick(BAND_NAMES) + ' ' + U.int(2, 9);
  },
  text: (s, d) => { const t = s.tracks.idol; return `${t.agN}의 새 밴드 ${josa(`「${d.name}」`, '으로')} 데뷔한다! 멤버는 회사가 꾸렸다.\n\n· 나 (${age(s)}세) ${partN(t.part)}\n` + d.mem.map(([id, k]) => { const m = s.people[id]; return `· ${m.name} (${pAge(s, m)}세) ${partN(k)} — ${skillLine(m, 2, s)}`; }).join('\n'); },
  ch: (s, d) => [{ t: '데뷔 무대에 선다', f: s => {
    const t = s.tracks.idol, ag = AG[t.ag];
    for (const x of people(s, x => x.rel === '동기' && x.trainee === t.ag && !d.mem.some(m => m[0] === x.id))) { x.rel = '친구'; x.trainee = null; }
    for (const [id] of d.mem) s.people[id].trainee = null;
    startBand(s, { k: t.part, mem: d.mem }, d.name);
    // 연습생 계약 때 정한 정산 비율 · 그룹 계약 기간을 그대로 (v116 버그 6: 회사 기본값 · 5년으로 돌아갔다)
    Object.assign(s.tracks.band, { st: 'signed', ag: t.ag, agN: ag.n, tier: ag.tier, cut: t.cut != null ? t.cut : ag.cut, contract: t.gMonths || 84, cm: 0, nextRel: 99, debt: t.debt || 0, fromTr: true, firstPay: false });
    s.tracks.band.b.tw = Math.min(50, 20 + Math.floor((t.months || 0) / 2)); // 데뷔조로 같이 연습한 만큼 팀워크를 안고 시작한다 (v117)
    t.debt = 0;
    s.tracks.band.b.f = ag.tier * U.int(1500, 4000);
    s.tracks.band.c0 = bandC0(s.tracks.band); // v252
    t.st = 'ended'; t.endNote = `${ag.n} 연습생 → 밴드 ${josa(`「${d.name}」`, '으로')} 데뷔`; t.hist.push(t.endNote);
    { const c = U.chance(0.5) ? s.trend : U.pick(TRENDS); queueEv(s, 'band_relres', 1, { q: boughtQ(ag.tier), self: false, title: songTitle(c), debut: true, c }); } // v256: 제목은 컨셉을 정한 뒤 그 컨셉으로
    milestone(s, `${age(s)}세에 ${ag.n} 밴드 「${d.name}」의 ${josa(partN(t.part), '으로')} 데뷔했다.`);
    askStageName(s, 'band', ag.n);
    return `밴드 「${d.name}」 ${partN(t.part)} 멤버로 데뷔 무대에 섰다!`;
  } }],
});
function endBand(s, why) {
  const t = s.tracks.band;
  for (const m of bandMembers(s, t)) if (m.rel === '멤버') m.rel = '전 멤버';
  t.endNote = `밴드 「${t.b.name}」 (${why})`; t.hist.push(t.endNote); t.st = 'ended';
  milestone(s, `${age(s)}세에 밴드 「${t.b.name}」 활동을 마쳤다 (${why}).`);
}
function signBand(s, o) {
  const t = s.tracks.band, ag = AG[o.ag];
  Object.assign(t, { st: 'signed', ag: o.ag, agN: ag.n, tier: ag.tier, cut: o.cut, contract: o.months, cm: 0, debt: 0, fromTr: false, firstPay: false, rn: null, rnw: null, rnW: null, spec: null, c0: bandC0(t) }); // v252: c0 — 계약 동안의 성과 기준 (밴드 재계약)
  milestone(s, `${age(s)}세에 밴드 ${josa(`「${t.b.name}」`, '이가')} ${josa(ag.n, '과와')} 계약했다.`);
  return `밴드 ${josa(`「${t.b.name}」`, '이가')} ${josa(ag.n, '과와')} 계약했다. (${yrs(o.months)} · 회사 몫 ${pctN(o.cut)}) 이제 회사가 앨범과 홍보를 맡는다.`;
}
// v252: d.rnw — 계약 만료 때의 협상 (재계약 d.renew, 또는 다른 회사로 옮기기). 아직 옛 회사와 계약 중이어도 막지 않고, 내려놓거나 깨지면 만료 창으로 돌아간다. 특약(BAND_SPEC) 하나를 요구할 수 있다 (아래 '밴드 재계약')
NEGO.band = {
  what: d => d.rnw ? (d.renew ? '밴드 재계약이다. 회사가 앨범과 홍보를 계속 맡는다. 계약금은 내 몫이다.' : '밴드 전속 계약이다. 지금 회사와의 계약이 끝나는 대로 옮긴다. 계약금은 내 몫이다.') : '밴드 전속 계약이다. 회사가 앨범과 홍보를 맡는다.',
  block: (s, d) => d && d.rnw ? (bandRnOn(s) ? '' : '계약 이야기가 이미 끝났다') : agencyContract(s) ? contractWhy(s) : !trackOn(s, 'band') ? '지금은 밴드 활동을 하고 있지 않다' : '',
  sign: (s, d) => { if (d.rnw) return bandRnSign(s, d); if (d.bonus) { earn(s, d.bonus, '전속 계약금', 'band'); bandMatesEarn(s, s.tracks.band, d.bonus); } return signBand(s, d); },
  refuse: (s, d) => d.rnw ? bandRnBack(s, d) : `${d.agN}의 영입 제안을 거절했다.`,
  lost: (s, d) => d.rnw ? bandRnLost(s, d) : `${d.agN}에서 계약 이야기를 없던 일로 하자고 했다.` + fx(s, { stress: 5 }),
  asks: d => d.rnw ? Object.keys(BAND_SPEC).map(k => ({ k: 'spec', t: BAND_SPEC[k].ask, h: BAND_SPEC[k].h, to: x => { x.spec = k; }, done: x => `특약을 넣기로 했다 — ${BAND_SPEC[k].n}.` })) : [],
  terms: d => d.spec && BAND_SPEC[d.spec] ? [`특약 — ${NOW(BAND_SPEC[d.spec].n)}`] : [],
  backT: d => d.rnw ? '이 조건은 내려놓고 다시 생각한다' : '', // 만료 때의 협상은 그만둬도 만료 창으로 돌아갈 뿐이다
};
// 계약을 중간에 깨면 남은 기간만큼 위약금을 문다 (밴드는 인디로 돌아간다)
function bandBreakPen(t) { return Math.max(500e4, Math.max(0, t.contract - t.cm) * 50e4 * t.tier); }
// 기획사 밴드 정산 (아이돌과 같은 방식): 회사 몫을 떼고 멤버 수로 나눈다. 연습생 비용과 제작비를 다 갚기 전에는 비용부터 갚는다
// v253: 앨범 제작비를 줄였다 (예전 0.4억 · 0.8억 · 1.3억). 밴드 곡 매출(BAND_SALE 앨범 · chartRev 음원)이 줄어든 만큼 같이 줄여, 비용을 갚는 데 걸리는 시간은 예전과 비슷하다
const BAND_PROD = [0, 0.15e8, 0.3e8, 0.5e8];
// v253: 밴드 곡 매출 (회사 몫을 떼기 전) — 실제 음원 수익 추정치에 맞췄다
//   lo ~ hi: 앨범을 사는 팬의 비율 (예전 0.15 ~ 0.3). 밴드는 실물 앨범보다 공연으로 번다. 순위에 따른 음원 매출은 chartRev (아이돌과 같이 쓴다)
const BAND_SALE = { lo: 0.04, hi: 0.07 };
// 정산서를 남긴다 (v118 UI C2). 비용을 다 갚는 순간은 창으로 (C4)
function bandIncome(s, t, rev, label) {
  const n = bandMembers(s, t).length + 1;
  t.gross = Math.max(0, Math.round(rev * (1 - t.cut) / n));
  if (!(rev > 0)) return 0;
  const r = billPay(s, { t, rev, cut: t.cut, n, team: '밴드', what: label, job: 'band', costN: `${t.fromTr ? '연습생 · ' : ''}제작 비용` });
  if (r.pay > 0 && t.debt <= 0 && !t.firstPay) { t.firstPay = true; debtClear(s, 'band', t); }
  return r.share;
}
CAREERS.band = {
  n: '밴드 멤버', ic: '🎸',
  // 기획사 연습생에서 데뷔한 밴드는 아이돌처럼 숙소에 산다 (v116 버그 5: 데뷔하는 순간 본가로 돌아갔다). 어른이 되어 인디 밴드로 계약한 밴드(fromTr 없음)는 그대로
  dorm(s, t) { return t.st === 'signed' && !!t.fromTr && !!t.ag && !married(s) && s.home.mode !== 'alone'; },
  desc: '밴드에서 한 파트를 맡는다. 보컬·기타·베이스·드럼이 한 명씩 있어야 공연할 수 있다. 기획사 소속이면 연습생 비용과 앨범 제작비를 다 갚은 뒤부터 정산을 받는다.',
  // v245: 밴드를 하는 동안에는 시기(멤버 모으기 · 합주 · 새 곡 작업 · 활동)에 따라 이름과 효과가 바뀐다 (idolev.js BAND_PH가 이 칸을 덮어쓴다). 아래는 밴드를 하지 않을 때의 기본값
  act: { n: '밴드 활동 (합주·공연)', ic: '🎸', g: '직업 활동', eff: [['내 파트', '↑↑', 1], ['팬', '↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) {
    if (t.st === 'ended' || t.st === 'none') return t.endNote || '';
    const miss = bandMissing(t).map(partN).join('·');
    if (t.st === 'forming') return `밴드 「${t.b.name}」 ${partN(t.b.my)} · 멤버 모으는 중 (필요: ${miss}) · 직업 창 '그룹' 탭에서 모은다`;
    return `밴드 「${t.b.name}」 ${partN(t.b.my)} · ${t.st === 'signed' ? `${t.agN} 소속` : ownCoTag(s, 'band') || '인디'} · 밴드 팬 ${fmtFans(t.b.f)} · 발표곡 ${t.rel}곡${t.st === 'signed' && t.debt > 0 ? ` · 갚을 비용 ${fmtWon(t.debt)}` : ''}` + (miss ? ` · ${miss} 자리 비어 있음` : t.alb || t.nextRel > 12 || musRelQ(s, 'band') ? ' · 새 곡 준비 중' : t.nextRel > 0 ? ` · 다음 곡까지 ${t.nextRel}개월` : '');
  },
  short(s, t) { return `밴드 「${t.b.name}」`; },
  seg(s, t) { return `밴드 「${t.b.name}」 ${partN(t.b.my)}${t.st === 'signed' ? ` · ${t.agN} 소속` : ''}`; },
  title(s, t) { return t.b && t.st !== 'forming' && t.rel ? `밴드 「${t.b.name}」의 ${partN(t.b.my)}` : null; },
  contract(s, t) { return t.st === 'signed' ? t.agN : ''; },
  cLeft(s, t) { return t.st === 'signed' ? t.contract - t.cm : null; },
  mainSk(s, t) { return t.b ? t.b.my : null; },
  // v245: 켜 두는 일 여섯 가지 (두 가지까지, 언제든 바꾼다 — idolev.js BAND_WAYS · bandPicks). 예전 '골라서 하는 일'(teamPicks, 한 번 누르기)은 없앴다
  picks(s, t) { return typeof bandPicks === 'function' ? bandPicks(s, t) : []; },
  info(s, t) {
    const R = [];
    R.push(['소속', t.st === 'signed' ? `${t.agN} (${TIER_N[t.tier]} 기획사) · 회사 몫 ${pctN(t.cut)}` : t.st === 'forming' ? '아직 결성 전' : '인디']);
    if (t.st === 'signed' && t.debt > 0) R.push(['갚을 비용', fmtWon(t.debt)]);
    if (t.st === 'signed' && t.spec && BAND_SPEC[t.spec]) R.push(['특약', BAND_SPEC[t.spec].n]); // v252
    R.push(['밴드 팬', fmtFans(t.b.f)]);
    if (t.st !== 'forming') R.push(['팀워크', twWord(t.b)]);
    R.push(['발표곡', `${t.rel}곡${t.bestPeak ? ` · 최고 ${t.bestPeak}위` : ''}`]);
    if (t.alb) R.push(['이번 새 곡', t.alb.at != null ? `${albStageW(s, t.alb)}${t.alb.mk ? ` · ${t.alb.mk.boss}` : ''}` : '실을 곡을 정할 차례']);
    const miss = bandMissing(t);
    R.push({ h: '멤버', items: [{ who: s.me, t: `${me(s).name} (나)`, sub: `${partN(t.b.my)} ${lvi(me(s), t.b.my)}레벨` }].concat(bandMembers(s, t).map(x => ({ who: x.id, t: `${x.name} · ${partN(t.b.part[x.id])}`, sub: `${x.g === '여' ? '여' : '남'} · ${pAge(s, x)}세 · ${partN(t.b.part[x.id])} ${lvi(x, t.b.part[x.id])}레벨 · ${relWord(x)}` }))).concat(miss.map(k => `${partN(k)}: 비어 있음`)) });
    // v256: 공연 기록 (t.liveH — 아래 bandLiveLog). 직업 창 '그룹' 탭의 멤버 아래에 보인다 (ui.js GRP_HEADS)
    if (t.st !== 'forming') R.push({ h: '공연 기록', items: bandLiveRows(s, t) });
    return R;
  },
  // v245: 행동 탭에는 켜 두는 일만 둔다 (사용자 규칙). 자작곡 · 가사 쓰기는 켜 두는 일(idolev.js BAND_WAYS)로, 멤버 구하기는 '그룹' 탭 맨 아래(grpActs)로 옮겼다. 여기에는 계약 해지 · 그만두기(정보 탭 맨 아래)만 남는다
  actions(s, t) {
    if (!['forming', 'indie', 'signed'].includes(t.st)) return [];
    const A = [];
    if (t.st === 'signed') { const pen = bandBreakPen(t); A.push({ t: '회사와 계약 해지', h: `계약이 ${Math.max(0, t.contract - t.cm)}개월 남았다 · 위약금 ${fmtWon(pen)} · 밴드는 인디로 돌아간다`, ok: true, danger: true, confirm: `${josa(t.agN, '과와')}의 계약을 해지할까요? 위약금 ${fmtWon(pen)}을 물어야 해요.`, run: s => { s.debt += pen; const n = t.agN; t.hist.push(`${n} (계약 해지)`); t.exAg = t.ag; t.st = 'indie'; t.ag = null; t.agN = ''; t.tier = 0; t.cut = 0; t.nextRel = U.int(3, 6); t.subSong = t.subLyr = false; t.spec = t.rn = t.rnw = t.rnW = t.c0 = null; return `${josa(n, '과와')}의 계약을 해지했다. 밴드는 다시 인디가 됐다.` + fx(s, { rep: -3 }); } }); }
    if (t.st === 'forming') A.push({ t: '밴드 만들기 그만두기', ok: true, danger: true, run: s => { for (const m of bandMembers(s, t)) { m.rel = '친구'; } t.st = 'ended'; t.endNote = `밴드 「${t.b.name}」 (결성 전에 그만둠)`; t.hist.push(t.endNote); return '밴드 만들기를 그만뒀다.'; } });
    else A.push({ t: '밴드 그만두기', h: t.st === 'signed' ? `계약 중에 나가면 위약금 ${fmtWon(1000e4 * t.tier)}` : '멤버들에게 미안하지만 혼자 나온다', ok: true, danger: true, confirm: '정말 밴드를 그만둘까요?', run: s => { if (t.st === 'signed') s.debt += 1000e4 * t.tier; endBand(s, '탈퇴'); return '밴드를 그만뒀다.'; } });
    return A;
  },
  // v245: 멤버 구하기 (한 번 하는 일) — 직업 창 '그룹' 탭 맨 아래에 보인다 (ui.js jobGrpActsHTML). 예전에는 행동 탭 '할 수 있는 일'에 있었다
  grpActsH: '📣 멤버 구하기',
  // 꼭 있어야 하는 파트가 비어 있다 (공연 · 새 곡을 못 한다). gDot: 그 가운데 구인 글을 안 올려 둔 때 (빨간 점)
  grpNeed(s, t) { return !s.army && ['forming', 'indie', 'signed'].includes(t.st) && !!t.b && bandMissing(t).length > 0; },
  grpDot(s, t) { return this.grpNeed(s, t) && !hasQ(s, 'band_cands'); },
  grpActs(s, t) {
    if (!['forming', 'indie', 'signed'].includes(t.st)) return [];
    const A = [], miss = bandMissing(t);
    const want = miss.concat(!bandHasKeys(t) ? ['keyboard'] : []);
    for (const k of want) A.push({ t: `${partN(k)} 구인 글 올리기${miss.includes(k) ? '' : ' (있으면 좋다)'}`, h: '다음 달에 지원자들이 연락해 온다 · 실력과 사람을 보고 고른다', ok: !hasQ(s, 'band_cands'), why: '다른 구인 글의 지원자를 기다리는 중', run: s => { queueEv(s, 'band_cands', 1, { k }); return `밴드 ${partN(k)} 구인 글을 올렸다.`; } });
    // 아는 사람 중에 비어 있는 파트를 할 줄 아는 사람에게 부탁한다 (같은 사람에게는 반년에 한 번)
    const cand = people(s, x => ['친구', '동료', '동기', '선배', '지인', '전 멤버', '제자'].includes(x.rel) && !x.hidden && want.some(k => lv(x, k) >= 8) && !(x.bandAskT > s.t - 6)).sort((a, b) => b.aff - a.aff).slice(0, 4);
    for (const x of cand) {
      const k = want.filter(k => lv(x, k) >= 8).sort((a, b) => lv(x, b) - lv(x, a))[0], p = bandAskP(s, x);
      A.push({ t: `${x.name}에게 ${josa(partN(k), '을를')} 맡아 달라고 하기`, h: `${x.rel} · ${partN(k)} ${lvSee(s, x, k)}레벨 · ${relWord(x)} · 들어줄 가능성 ${fmtPct(p)}`, ok: true, run: s => { x.bandAskT = s.t; if (U.chance(p)) return addBandMember(s, x, k, '아는 사이'); aff(x, -3); return `${x.name}에게 같이 하자고 했지만, 지금은 어렵다며 거절했다.`; } });
    }
    // v252: 멤버 내보내기 (파트가 다 차면 멤버를 바꿀 길이 없었다). 따로 묶음(sec)으로 맨 아래에 — 되돌릴 수 없는 일이라 danger (자동 플레이 봇은 누르지 않는다)
    if (bandMembers(s, t).length) { const why = bandKickWhy(s, t); A.push({ sec: '🚪 멤버 내보내기', t: '멤버 내보내기', h: '누구를 내보낼지 고른다 · 그 멤버와 남은 멤버들의 사이 · 팀워크 ↓ · 되돌릴 수 없다', ok: !why, why, danger: true, btn: '고르기', run: s => { fireEvent(s, 'band_kick', {}); return ''; } }); }
    return A;
  },
  monthly(s, t) {
    if (!['forming', 'indie', 'signed'].includes(t.st)) return;
    qFront(s, ['band_fest_play']); // 페스티벌 무대는 그달에 바로 (다른 창이 밀려 있어도 늦지 않게)
    t.months++;
    const n = slotsOn(s, 'c_band'), p = me(s), mem = bandMembers(s, t);
    // 멤버를 모으는 동안에는 혼자 또는 모인 멤버끼리 연습만 한다
    if (t.st === 'forming') {
      if (n) { practice(s, p, t.b.my, 1 * n, 1); for (const m of mem) { matePot(m, t.b.part[m.id]); practice(s, m, t.b.part[m.id], 0.6 + (typeof bandTm === 'function' ? mateOwn(s, bandTm(s, t), m) : 0)); m.contactT = s.t; } twAdd(t.b, 0.3); if (typeof bandWaysMonth === 'function') bandWaysMonth(s, t); } // v245: 멤버가 모였으면 켜 둔 일(추가 합주 · 멤버 봐 주기 · 멤버 챙기기)도 한다
      if (t.months === 12) addLog(s, `밴드 「${t.b.name}」 멤버를 1년째 모으는 중이다. 아직 ${bandMissing(t).map(partN).join('·')} 자리가 비어 있다.`, 'career');
      return;
    }
    if (calM(s) === 11) musicAwards(s, t, t.b.name, musicRookie(s, t.rel > 0), 'band');
    // v252: 계약이 끝나기 반년 전에 회사가 재계약 이야기를 꺼낸다 (성적이 회사 기대에 많이 못 미치면 꺼내지 않는다 — bandRnVal)
    if (t.st === 'signed') { t.cm++; if (t.cm >= t.contract) queueEv(s, 'band_contract', 0); else if (t.contract - t.cm === 6 && !t.rn && !hasQ(s, 'band_renego') && bandRnVal(s, t) >= -0.4) queueEv(s, 'band_renego', 0); }
    // v275: 화제성 보너스 (boomBuzz) — 쉬는 달에도 줄어든다
    if (t.b.buzz > 0) t.b.buzz--;
    if (!n && t.st === 'indie') { if (!matRest(s)) { t.idle++; twAdd(t.b, -1); if (t.idle >= 6) queueEv(s, 'band_idle', 0); } return; } // v258: 임신 · 산후조리로 쉬는 달은 '합주에 안 나온 달'로 세지 않는다
    t.idle = 0;
    // v258: 회사 소속 밴드는 내가 임신 · 산후조리로 빠진 달(rest)에도 곡 작업은 이어 가지만, 내가 서는 공연은 없다 — 내 연습 · 공연으로 느는 팬 · 공연 정산 · 무대 스트레스가 없다
    const rest = !n && matRest(s);
    // v245: 시기(합주 · 새 곡 작업 · 활동)에 따라 연습 · 팬 · 스트레스가 다르다. 한 주기(평균 7.5달)로 보면 예전(연습 1.3 · 팬 1 · 스트레스 2)과 같다 (idolev.js BAND_PH_M에 계산)
    //   지난달 화면에 보이던 시기가 이번 달에 한 일이다 (s.t - 1)
    const PM = typeof bandPhM === 'function' ? bandPhM(s, t, s.t - 1) : { pr: 1.3, fan: 1, st: 2, tw: 0 };
    // 합주: 내 파트가 빨리 늘고 멤버들도 같이 는다
    if (!rest) practice(s, p, t.b.my, PM.pr * Math.max(1, n), 1);
    if (has(p, 'compose') && U.chance(0.3)) useSkill(s, p, 'compose', 0.5);
    // 멤버도 같이 큰다 (v117 밸런스 A: 재능 · 나이 · 의욕 · 회사 연습실만큼). 같이 활동한 시간만큼 팀워크가 조금씩, 가끔 티격태격하면 조금 내려간다
    const tmB = teamOf(s, 'band'); if (tmB) teamGrow(s, tmB, 1);
    twAdd(t.b, twOf(t.b) < 60 ? 0.5 : -0.3); // 그냥 같이 지내는 것만으로는 60까지. 그 위는 팀 활동 · 사건으로 올리고, 손을 놓으면 천천히 내려온다
    if (PM.tw) twAdd(t.b, PM.tw); // v245: 새 곡 작업 중에는 편곡 · 녹음을 같이 하며 손발이 더 맞는다
    for (const m of mem) { if (U.chance(0.1)) { bond(s, m, -U.int(3, 8)); twAdd(t.b, -1); } else bond(s, m, U.int(0, 2)); }
    // 클럽 공연: 팬이 조금씩 는다
    if (!rest) {
      const pw = bandPower(s, t);
      const g = Math.max(0, Math.round((pw - 6) * U.fl(1.2, 3) * (1 + Math.log10(1 + t.b.f) / 3) * access(s) * (t.st === 'signed' ? 1.8 : 1) * Math.max(1, n) * PM.fan * bandFanK(t.b.f) * Math.max(0, 1 - t.b.f / starCap(55, 'kr'))));
      t.b.f += g; s.fans.kr += Math.round(g * 0.35 * popSpeed(s) * myRoom(s, 'kr'));
      if (t.b.f >= 300) { const live = (45e4 + Math.min(t.b.f, 2e4) * 180 + Math.max(0, t.b.f - 2e4) * 270) * awMul(s, 'band'); if (t.st === 'signed') bandIncome(s, t, live, '공연 정산'); else { const lbc = bandLb(s) ? LB_CUT_MY : 0, lm = lbc && typeof lbLiveM === 'function' ? lbLiveM(s) : 1; if (lbc) lbIn(s, live * lm * lbc * coldPayM(s, 'band'), '밴드 레이블 몫'); const v = Math.round(live * lm * (1 - lbc) / (mem.length + 1) * coldPayM(s, 'band')); earn(s, v, '공연 수입'); bandMatesEarn(s, t, v); } } // v261: 내 레이블 소속이면 레이블 몫을 먼저 떼고, 공연 기획자가 있으면 공연이 더 잡힌다 (lbLiveM)
      addStress(s, PM.st * pm(s, 'crowdStress'));
    }
    if (typeof bandWaysMonth === 'function') bandWaysMonth(s, t); // v245: 켜 둔 일 (idolev.js)
    if (typeof bandExtraMonth === 'function') bandExtraMonth(s, t); // v246: 단독 공연 (idolev.js)
    t.nextRel--;
    // v275: 화제의 중심 (band_boom) — 합주 · 공연을 한 달에만 굴린다
    boomCheck(s, 'band', t);
    musAlbMonth(s, 'band'); // v154: 인디는 새 곡 기획 창, 회사 소속은 새 곡 회의
    if (t.st === 'indie' && t.b.f >= 3000 && U.chance(0.04)) maybeScout(s, 'band');
    // v261: 알아보기로 한 전속 제안 · 해마다 + 큰일 뒤 멤버들의 마음 · 레이블 트레이너 · '우리 레이블을 차릴까?'
    if (t.st === 'indie') { if (t.seekT && s.t >= t.seekT) bandSeekOffer(s, t); bandMoodMonth(s, t); lbMatesLearn(s, t); bandLabelAsk(s, t); }
    // 페스티벌 섭외 (v117 밸런스 C2): 페스티벌마다 열리는 달이 정해져 있고, 섭외는 2~4달 전에 온다. 답장 기한은 페스티벌 한 달 전
    //   v247: 지난 페스티벌 무대가 아주 좋았으면(t.festUp: 그 무대에 선 해 — bandFestPlay) 다음 해 섭외는 메인 무대로 온다. 새로 반하는 관객 1.3배 · 출연료 1.6배. 2년 안에 섭외가 없으면 사라진다. 예전 세이브에는 없다
    //   v256: 어느 페스티벌이 부를지를 한 해에 한 번 미리 정해 두고(bandFestPlan — t.festPY · t.festPN · t.festPU), 그 페스티벌의 섭외 창(개최 2~4달 전) 석 달 가운데 한 달에 섭외가 온다
    //     예전에는 달마다 15%를 굴려 그달 창이 열린 곳 가운데서 골랐다 — 한 해에 62%(팬 5,000명부터) · 39%(팬 3,000명 아래)뿐이었고, 창이 먼저 열리는 작은 페스티벌에 치우쳤다
    //     재 본 것(SIMC 밴드 240명 × 3번): 섭외가 온 해 71% → 92% (팬 3,000명 아래 38% → 77% · 10만 명부터 79% → 99%). '내년에도 꼭 와 달라'고 한 페스티벌이 이듬해 메인 무대로 부른 것 23% → 96%
    //     '내년에도 꼭 와 달라'고 한 바로 그 페스티벌(t.festUpN)이 메인 무대로 부른다 (예전에는 그달 창이 열린 곳 가운데 가장 큰 곳이라, 2월이면 작은 페스티벌의 메인 무대가 됐다)
    //   v258: 페스티벌마다 따로 우리를 부를지 정한다 (bandFestPlan). 여름 페스티벌 출연진을 짜는 3월(BAND_FEST_ASK_M)에 그해 섭외가 한꺼번에 오고, 둘 이상이면 견줘 보고 한 곳을 고른다 (INBOX.band_fest)
    //     해 중간에 팬 문턱을 넘었거나 3월에 쉬고 있었으면(임신 · 산후조리) 그 뒤 첫 달에, 아직 두 달 넘게 남은 페스티벌만. t.festSY: 섭외를 정한 해 (예전 세이브에는 없다 — 올해 섭외를 아직 안 받았으면 불러온 뒤 한 번 정한다)
    if (t.b.f >= 1500 && t.festY !== calY(s) && t.festSY !== calY(s) && calM(s) >= BAND_FEST_ASK_M && !matRest(s) && !s.inbox.some(m => m.kind === 'band_fest') && !hasQ(s, 'band_fest_play')) {
      const L = bandFestPlan(s, t);
      if (L.length) bandFestOffer(s, t, L);
    }
    // 나가겠다는 멤버 (v123): 사이가 틀어졌거나(친밀도 35 아래) 밴드가 먹고살기 힘들 때만(인디 · 팬 5,000명 아래). 잘되는 밴드에서 '먹고살려고' 나가지 않는다
    if (mem.length && t.months >= 24 && (mem.some(m => m.aff < 35) || (t.st === 'indie' && t.b.f < 5000)) && !bandMoodQ(s) && U.chance(0.008)) queueEv(s, 'band_leave', 0);
  },
};
// v245: 멤버 외부 레슨 (한 번 하는 일 — 밴드 직업 창의 '지원' 탭, game.js AA_OWN). 예전에는 '골라서 하는 일'(teamPicks)에 있었다
//   멤버 모두 석 달 동안 맡은 파트가 더 빨리 는다 (teamGrow가 t.lesT를 본다). 돈은 예전처럼 내 돈에서 나간다
//   '매달 알아서 지원'을 켜면 레슨이 끝날 때마다 다시 보낸다 (돈이 모자라면 쉰다). 그 줄에는 나가는 돈을 적어 둔다 (autoH — ui.js jobAutoApplyHTML)
function bandLesCost(s) { const t = s.tracks.band; return 50e4 * bandMembers(s, t).length * 3; }
function bandLesWhy(s) {
  const t = s.tracks.band;
  if (!t || !t.b || !['indie', 'signed'].includes(t.st) || !bandMembers(s, t).length) return '같이 활동하는 멤버가 있어야 한다';
  if ((t.lesT || 0) > s.t) return '레슨을 다니는 중이다';
  if (s.money < bandLesCost(s)) return '돈이 모자라다';
  return '';
}
ACT_APPLY.push({
  id: 'band_lesson', cat: 'music', n: '외부 레슨 보내기', ic: '🎼',
  show: s => { const t = s.tracks.band; return !!t && !!t.b && ['indie', 'signed'].includes(t.st); },
  h: s => `멤버 모두 석 달 · ${fmtWon(bandLesCost(s))} · 멤버 실력 ↑`,
  autoH: s => `레슨이 끝날 때마다 다시 보낸다 · 그때마다 ${fmtWon(bandLesCost(s))}이 나간다`,
  ok: s => !bandLesWhy(s), why: s => bandLesWhy(s),
  run: s => { const t = s.tracks.band, c = bandLesCost(s); t.lesT = s.t + 3; addMoney(s, -c, '멤버 외부 레슨'); return `멤버들을 석 달 동안 외부 레슨에 보냈다. (${fmtWon(c)})`; },
});
E({
  id: 'band_idle', cat: '밴드', title: '합주에 안 나온 지 오래됐다', tag: 'career',
  cond: s => s.tracks.band.st === 'indie',
  text: s => `반년 넘게 밴드 「${s.tracks.band.b.name}」 합주에 나가지 않았다. 멤버들 단톡방이 조용하다. 다들 서운해하는 눈치다.`,
  ch: () => [
    { t: '다시 열심히 하겠다고 한다', h: '일정에 밴드 활동을 넣어야 한다', f: s => { s.tracks.band.idle = -6; for (const m of bandMembers(s, s.tracks.band)) bond(s, m, -3); return '다시 열심히 하겠다고 했다.'; } },
    { t: '밴드를 정리한다', f: s => { endBand(s, '활동 중단'); return '밴드를 정리했다.'; } },
  ],
});
// 곡 내기: 밴드 안에서 작곡을 가장 잘하는 사람이 곡을 쓴다
E({
  id: 'band_rel', cat: '밴드', title: '새 곡 준비', tag: 'career',
  cond: s => trackOn(s, 'band'),
  init(s, d) {
    const t = s.tracks.band;
    const all = [me(s)].concat(bandMembers(s, t)).filter(x => has(x, 'compose'));
    d.w = all.sort((a, b) => lv(b, 'compose') - lv(a, 'compose'))[0] || null;
    d.title = songTitle();
  },
  text: (s, d) => { const t = s.tracks.band; return `밴드 「${t.b.name}」 새 곡을 낼 때가 됐다.${d.w ? ` 작곡은 ${d.w.id === s.me ? '내가' : josa(d.w.name, '이가')} 할 수 있다 (작곡 ${lvi(d.w, 'compose')}레벨).` : ' 멤버 중에 작곡을 할 줄 아는 사람이 없다.'}` + (t.st === 'signed' ? `\n${josa(t.agN, '이가')} 제작비를 댄다.` : ownCo(s, 'band') ? `\n녹음비 중 내 몫은 내 회사 ${josa(`「${ownCo(s, 'band').name}」`, '이가')} 낸다.` : '\n인디라서 녹음비는 멤버들이 나눠 낸다.'); },
  ch(s, d) {
    const t = s.tracks.band, signed = t.st === 'signed', cost = signed ? 0 : 40e4;
    const o = [];
    // 컨셉 (v116 버그 7): 멤버 자작곡 · 산 곡은 컨셉 고르기 창(bandQ), 기획사가 구해 온 곡은 컨셉 회의(band_cb). 예전엔 내가 쓴 곡만 컨셉이 있었다
    if (d.w) o.push({ t: '자작곡으로 낸다', h: `${d.w.id === s.me ? '내가' : josa(d.w.name, '이가')} 곡을 쓴다${cost ? ' · 녹음비 ' + fmtWon(cost) : ''}`, ok: s => jobMoney(s, 'band') >= cost, f: s => { if (cost) jobPay(s, cost, '녹음비', 'band'); if (d.w.id === s.me) { useSkill(s, me(s), 'compose', 2); return pickConcept(s, { cb: 'bandT', what: `밴드 「${t.b.name}」 자작곡의`, title: d.title }); } const q = lv(d.w, 'compose') * 0.9 + U.normal(0, 6); return pickConcept(s, { cb: 'bandQ', what: `${josa(d.w.name, '이가')} 쓴 밴드 새 곡의`, title: d.title, q, w: d.w.name }); } });
    o.push({ t: signed ? '회사가 구해 온 곡으로 낸다' : '아는 작곡가에게 곡을 받는다', h: signed ? '컨셉은 회사와 회의해서 정한다' : `곡값 ${fmtWon(150e4)}`, ok: s => signed || jobMoney(s, 'band') >= 150e4, f: s => {
      const x = { q: boughtQ(t.tier), title: d.title };
      if (signed) { if (s.pending) queueEv(s, 'band_cb', 0, x, true); else fireEvent(s, 'band_cb', x); return ''; }
      jobPay(s, 150e4, '곡 구입비', 'band');
      return pickConcept(s, Object.assign(x, { cb: 'bandQ', what: '밴드 새 곡의' }));
    } });
    o.push({ t: '이번엔 공연만 한다', h: '석 달 뒤에 다시', f: s => { t.nextRel = 3; return '새 곡은 미루고 공연에 집중하기로 했다.'; } });
    return o;
  },
});
// 컨셉을 먼저 고르고 제목을 짓는다
SONG_CB.bandT = (s, d, c) => askTitle(s, 'bandSelf', { title: songTitle(c), what: `'${c}' 컨셉 ${d.what}`, c }); // v256: 제목 후보도 고른 컨셉으로
TITLE_CB.bandSelf = (s, d) => d.c ? SONG_CB.band(s, d, d.c) : (pickConcept(s, { cb: 'band', what: `밴드 자작곡 「${d.title}」의`, title: d.title }), `밴드 자작곡 「${d.title}」 작업을 시작했다.`);
SONG_CB.band = (s, d, c) => {
  const q = lv(me(s), 'compose') * 0.9 + U.normal(0, 6) + cmBonus(s, c);
  cmGain(s, c, 10);
  queueEv(s, 'band_arr', 0, { q, self: true, title: d.title, w: me(s).name, c }); // 편곡 회의를 거쳐 다음 달에 나온다 (v118)
  return `'${c}' 컨셉으로 밴드 자작곡 ${josa(`「${d.title}」`, '을를')} 썼다.`;
};
// 멤버 자작곡 · 산 곡: 고른 컨셉으로 녹음한다 (숙련도만큼 곡이 나아지는 건 내가 쓴 곡과 같다)
SONG_CB.bandQ = (s, d, c) => {
  d.title = songTitle(c); // v256: 제목은 컨셉을 고른 뒤 그 컨셉으로
  queueEv(s, 'band_arr', 0, { q: d.q + cmBonus(s, c), self: false, title: d.title, w: d.w, c });
  return `'${c}' 컨셉으로 밴드 새 곡 ${josa(`「${d.title}」`, '을를')} 녹음하기 시작했다.`;
};
// 기획사 밴드가 회사가 구해 온 곡을 낼 때: 아이돌 컴백 회의처럼 회사 컨셉으로 가거나 다른 컨셉을 제안한다
E({
  id: 'band_cb', cat: '밴드', title: '새 곡 컨셉 회의', tag: 'career',
  cond: s => s.tracks.band.st === 'signed',
  init(s, d) {
    const t = s.tracks.band;
    d.c = U.chance(0.5) ? s.trend : U.pick(TRENDS);
    if (cRunN(t.b, d.c) >= C_TIRE_N - 1) d.c = U.pick(TRENDS.filter(x => x !== d.c)); // v235: 회사는 질린 분위기를 또 밀지 않는다 (v267: 밴드는 네 번째부터 팬이 빠져서 그 앞에서 바꾼다)
    d.alt = U.shuffle(TRENDS.filter(x => x !== d.c)).slice(0, 2);
    d.p = U.clamp(0.3 + Math.log10(1 + t.b.f) / 20 + (s.rep - 50) / 200, 0.2, 0.85);
    if (bandSpec(t, 'say')) d.p = Math.min(0.95, d.p + BAND_SPEC_SAY); // v252: 특약
  },
  text: (s, d) => `${josa(s.tracks.band.agN, '이가')} 구해 온 새 곡 회의가 열렸다. 회사는 '${d.c}' 컨셉으로 가려고 한다. 요즘 차트에선 '${s.trend}' 컨셉이 강세다.`,
  ch(s, d) {
    // v256: 제목은 컨셉이 정해진 뒤 그 컨셉으로 짓는다 (go가 지은 제목을 돌려준다)
    const go = (s, c) => { const title = songTitle(c); queueEv(s, 'band_arr', 0, { q: d.q + cmBonus(s, c), self: false, title, c }); return title; };
    const C = [{ t: `회사 뜻대로 '${d.c}' 컨셉으로 간다`, tr: d.c === s.trend, h: `숙련도 ${gauge(cmGet(s, d.c))} ${Math.floor(cmGet(s, d.c))}${cTireH(s.tracks.band.b, d.c)}`, f: s => `'${d.c}' 컨셉으로 새 곡 「${go(s, d.c)}」 녹음을 시작했다.` }];
    d.alt.forEach(c => C.push({ t: `'${c}' 컨셉을 제안한다`, tr: c === s.trend, h: `받아들여질 가능성 ${fmtPct(d.p)} · 숙련도 ${gauge(cmGet(s, c))} ${Math.floor(cmGet(s, c))}${cTireH(s.tracks.band.b, c)}`, f: s => { const ok = U.chance(d.p), title = go(s, ok ? c : d.c); return ok ? `내 의견대로 '${c}' 컨셉으로 새 곡 ${josa(`「${title}」`, '을를')} 녹음하기로 했다.` : `제안은 받아들여지지 않았다. 회사 뜻대로 '${d.c}' 컨셉으로 간다.`; } }));
    return C;
  },
});
E({
  id: 'band_relres', cat: '음원 성적', title: '밴드 새 곡 성적', tag: 'career',
  plio: (s, d) => typeof plioSong === 'function' ? plioSong(s, d, 'band') : null,
  live: (s, d) => d.card && d.card.live,
  init(s, d) {
    const t = s.tracks.band;
    if (!trackOn(s, 'band')) { d.skip = true; return; }
    // 컨셉 궁합 (v97): 멤버들의 재능 · 나이, 힙합은 보컬의 랩
    const bp = [me(s)].concat(bandMembers(s, t)), cf = cFit(s, d.c, bp, stageYrs(s)), bv = bp.find(x => (x.id === s.me ? t.b.my : t.b.part[x.id]) === 'vocal');
    if (cf.rap != null) cf.rap = bv ? lv(bv, 'rap') : 0;
    const run = cRunN(t.b, d.c), tire = cTireB(t.b, d.c); cTireLog(s, t.b, d.c, `밴드 「${t.b.name}」: `); cRunAdd(t.b, d.c); // v235 · v267 run: 이번 곡 앞에 같은 분위기를 연달아 낸 횟수
    const f0 = t.b.f; // v251: 발매 전 팬 (완성도 단계에 쓴다)
    // v275: 화제의 중심이 터진 뒤 2년 동안 줄어드는 화제성 보너스가 곡 점수에 붙는다 (boomBuzz — 아이돌과 같다)
    const sc = songScore(s, { job: 'band', perf: cPerf(bandPower(s, t), cf), q: d.q, fans: t.b.f, tier: t.tier || lbPromo(s), trend: !!d.c && d.c === s.trend, bonus: (d.self ? 3 : 0) + cScoreB(cf) + bandArrB(s, t, d) + tire + boomBuzz(t.b) });
    cNote(s, cf, d.title);
    const ck = chartStart(s, { job: 'band', title: d.title, who: t.b.name, sc, fans: t.b.f }); d.peak = ck.peak; d.cn = ck.cn; d.ht = false; // 밴드는 음악방송 1위가 없어 유행을 바꾸지 않는다 (v166) · v271: 주 단위 — d.peak는 첫 주 순위
    jpopWork(s, 'band', sc);
    d.gain = fanGainRaw(sc, t.b.f, t.st === 'signed' ? 1 : 0.6 + Math.min(0.35, 0.15 * lbPromo(s)), starCap(60, 'kr')); // v261: 내 레이블 소속이면 레이블이 알리는 만큼 (lbPromo)
    if (d.gain > 0) d.gain = Math.round(d.gain * bandFanK(t.b.f)); // v252
    t.b.f = Math.max(0, t.b.f + d.gain);
    // 흥행 실패: 소속사가 있는데 성적이 그 회사 규모의 기준으로 '아쉬움'이거나, 인디인데 성적이 '아쉬움'이고 팬도 오히려 줄었을 때 (멤버 의욕 · '가라앉은 연습실')
    // v272: 예전엔 규모와 상관없이 '차트 100위 밖'이었다 — 회사 규모에 맞춰 (회사 규모는 기사의 N.tier와 같은 값 · 첫 곡은 한 단계 너그럽게)
    // v273: 발매 때는 기준만 적어 두고(소속사가 있나 · 팬이 줄었나는 지금 본 것을 적는다), 8주 뒤 흥행 등급이 '아쉬움'이면 그때 센다 (chartHit)
    chartJudge(ck.e, t.st === 'signed' ? t.tier : bandLb(s) ? coTier(bandLb(s), 'label') : 0, !t.rel, 0, t.st === 'signed' || d.gain <= 0);
    teamRel(s, 'band', t, d.peak);
    d.hx = ck.e.x1; ck.e.f = t.b.f; // v274: 이 곡으로 는 팬까지 넣은 수 ('갑자기 유명해졌나'를 볼 때의 출발점)
    const my = Math.round(Math.max(0, d.gain) * 0.35 * popSpeed(s) * myRoom(s, 'kr')); s.fans.kr += my; d.my = my;
    // v267: 같은 분위기를 오래 이어 내면 질린 팬이 조금씩 떠난다 (cStaleF). 흥행 실패(teamRel)와는 따로 — 결과 카드 · 토스트의 밴드 팬 숫자에는 넣고, 질린 팬은 따로 한 줄
    const stf = cStaleF(run);
    const lost = stf > 0 ? Math.round(t.b.f * stf) : 0;
    // 밴드 팬만 뺀다 (내 팬은 그대로 — 결과 카드 · 토스트의 '내 팬' 숫자가 맞게)
    if (lost > 0) { t.b.f -= lost; d.gain0 = d.gain; d.gain -= lost; d.stale = lost; addLog(s, `밴드 「${t.b.name}」: ${run >= C_TIRE_N ? '' : `같은 분위기의 곡이 ${run + 1}번째 이어져 `}질린 팬 일부가 떠났다. (밴드 팬 -${fmtFans(lost)})`, 'career'); } // 다섯 번째부터는 cTireLog가 '질려 했다'를 먼저 적는다
    const share = 1 / (bandMembers(s, t).length + 1);
    d.roy = addCatalog(s, d.title, '연주', sc, (t.st === 'signed' ? 0.6 : 1) * share * 1.5, 'band') + (d.self ? addCatalog(s, d.title, '작곡', sc, 0.8, 'band') : 0) + (d.lyr ? addCatalog(s, d.title, '작사', sc, 0.35, 'band') : 0);
    // v154: 수록곡에 실린 내 곡 · 가사
    if (d.a) { const r = albRoyalty(s, d.a, sc, 'band', true); d.roy += r.m; d.side = r.txt; }
    if (t.st === 'signed') {
      d.signed = true; d.fromTr = !!t.fromTr;
      t.debt = (t.debt || 0) + BAND_PROD[t.tier] * (0.45 + 0.55 * Math.min(1, t.b.f / 1e5)) / (bandMembers(s, t).length + 1);
      const albums = Math.round(t.b.f * U.fl(BAND_SALE.lo, BAND_SALE.hi) * albBuyMul(ck.pure)); // v253
      // v271: 음원 몫은 주마다 (chartWkRev) — 발매 때는 앨범 매출과 첫 주 몫만, 나머지 주는 달이 넘어갈 때 (chartMonth)
      const w1 = chartWkRev(d.peak);
      d.pay = bandIncome(s, t, albums * 14000 + w1, '앨범·음원 정산'); d.debt = t.debt; d.gross = t.gross;
      chartRel1(ck.e, albums * 14000 + w1 > 0 ? t.lastBill : null, d.pay, albums * 14000, w1, '앨범');
      if (t.lastBill) { t.lastBill.t = `「${d.title}」 앨범 · 음원 정산`; d.bill = t.lastBill; }
    }
    if (d.c) cmGain(s, d.c, 3); // 아이돌처럼 그 컨셉으로 활동만 해도 숙련도 +3 (v116 버그 7)
    // v154: 다음 곡 기획은 3~6달 뒤 (기획 → 선정 → 편곡 · 녹음이 석 달 걸려서, 곡 간격은 예전처럼 6~9달)
    t.rel++; musicRookie(s, true); t.nextRel = U.int(3, 6); t.alb = null; t.yearBest = Math.max(t.yearBest || 0, sc);
    if (d.peak && (!t.bestPeak || d.peak < t.bestPeak)) t.bestPeak = d.peak;
    if (t.c0 && t.st === 'signed' && d.peak && (!t.c0.best || d.peak < t.c0.best)) t.c0.best = d.peak; // v252: 이번 계약 동안 가장 좋은 순위
    // 발매 결과 카드 (v118 UI C1)
    d.card = songCardMake({ fq: f0, indie: t.st !== 'signed' && !ownCo(s, 'band'), t: d.title, by: `밴드 「${t.b.name}」`, peak: d.peak, fans: [['밴드 팬', d.gain], ['내 팬', my]], pay: d.pay, bill: d.bill }, bandReactF(s, t, d, cf).concat(tire ? [cTireF(tire)] : d.stale ? [cTireF(-2)] : []), sc, t);
    d.card.cid = ck.e.id; // v271: 주별 차트 기록(s.chart)과 이 카드를 잇는 열쇠
    if (d.ht) hitTrendGo(s, d.c, d.title, `밴드 「${t.b.name}」`);
    if (d.mk) d.card.mk = d.mk;
    // 무대 창 (12-3): 인디는 클럽 공연, 소속사가 있으면 쇼케이스. 첫 곡이거나 차트에 든 곡이 '중요할 때'
    // v261: 인디도 밴드가 크면 그 크기에 맞는 무대 (bandRelStage). 차트 1위는 멤버들의 마음을 다시 보게 한다
    const RS = bandRelStage(s, t); d.rs = RS.end; if (d.peak === 1) bandMoodEv(s, 'no1');
    d.card.live = bandLive(s, t, { vn: RS.vn, place: RS.place, t: d.title, sc, key: t.rel === 1 || d.peak === 1, z: { q: (d.q - 45) / 15, trend: d.c && d.c === s.trend ? 0.7 : -0.5 } });
    addWork(s, { type: '밴드 싱글', title: d.title, by: `「${t.b.name}」`, sc, note: chartText(d.peak) + (d.self ? ' · 자작곡' : ''), card: d.card });
    if (t.rel === 1) milestone(s, `${age(s)}세에 밴드 「${t.b.name}」의 첫 곡 ${josa(`「${d.title}」`, '을를')} 냈다.`);
    chartMs(s, ck.e, d.peak); // v271: 10위 안에 든 곡 (2주째부터 오르면 그 주에 남기고, 더 오르면 그 줄을 고친다 — chartBest)
    for (const m of bandMembers(s, t)) bond(s, m, sc >= 60 ? 4 : 0);
    d.sc = sc; d.cm = comments(sc, actNick(s, 'band'));
    if (typeof npcClashDue === 'function') npcClashDue(s, 'band', sc, d.title, ck.pw);
  },
  // v172 시안: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 숫자는 토스트로
  html: (s, d) => d.card && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.band_relres.news(s, d)) : '',
  news(s, d) {
    const t = s.tracks.band, A = `밴드 ${t.b.name}`, first = t.rel === 1, ts = d.stale ? [['🎸', `밴드 팬 ${sgnFans(d.gain0)}`, d.gain0 >= 0 ? 'g' : 'b'], ['🥱', `같은 분위기에 질린 팬 -${fmtFans(d.stale)} → 밴드 팬 ${fmtFans(t.b.f)}`, 'b']] : [['🎸', `밴드 팬 ${sgnFans(d.gain)} → ${fmtFans(t.b.f)}`, d.gain >= 0 ? 'g' : 'b']]; // v267: 질린 팬이 있으면 늘어난 팬 → 질린 팬 → 지금 팬 순서로
    if (d.my) ts.push(['⭐', `내 팬 +${fmtFans(d.my)}`, 'g']);
    if (d.side) ts.push(['✍️', d.side, 'g']);
    if (d.roy >= 1e4) ts.push(['🎧', `매달 들어올 음원 수익 약 ${fmtWon(d.roy)}`, 'g']);
    if (d.signed && d.pay > 0) ts.push(['💰', `정산금 +${fmtWon(d.pay)}`, 'g']);
    if (d.signed && d.debt > 0) ts.push(['💸', `${d.pay > 0 ? '' : '정산금 없음 · '}남은 ${d.fromTr ? '연습생·' : ''}제작 비용 ${fmtWon(d.debt)}`, 'b']);
    const by = d.self ? `멤버 ${josa(actName(s, 'band'), '이가')} 직접 쓴 곡이다.` : d.w ? `작곡은 ${josa(d.w, '이가')} 맡았다.` : '';
    return { who: A, what: first ? '첫 곡' : '새 곡', kind: first ? 'debut' : '', t: d.title, c: d.c, peak: d.peak, wk1: 'band', hx: d.hx, wins: 0, cn: d.cn, by, ag: d.signed ? t.agN : bandLb(s) ? coFName(bandLb(s), 'label') : '', agW: !d.signed && bandLb(s) ? '레이블' : '', tier: d.signed ? t.tier : bandLb(s) ? coTier(bandLb(s), 'label') : 0, sc: d.sc,
      end: d.rs || (d.signed ? `${josa(A, '은는')} 쇼케이스를 시작으로 공연을 이어 간다.` : `${josa(A, '은는')} 클럽 공연으로 팬들을 만날 예정이다.`), pl: typeof plioSong === 'function' ? plioSong(s, d, 'band') : null, ts };
  },
  // 순위 · 팬 · 반응은 카드에 있다. 본문에는 곡 정보와 앞으로 들어올 돈만 (예전 세이브의 카드 없는 창은 예전처럼)
  text: (s, d) => `밴드 「${s.tracks.band.b.name}」의 ${josa(`「${d.title}」`, '이가')} 나왔다.${d.w || d.c ? ` (${[d.w ? `작곡 ${d.self ? '나' : d.w}` : '', d.c ? `'${d.c}' 컨셉` : ''].filter(Boolean).join(' · ')})` : ''}${d.c && d.c === s.trend ? ' 요즘 유행하는 컨셉이다.' : ''}${d.side ? ` ${d.side}` : ''}${d.card ? '' : `\n\n${chartText(d.peak)}\n밴드 팬 ${sgnFans(d.gain)} · 내 팬 +${fmtFans(d.my)}`}${d.roy >= 1e4 ? `\n\n매달 들어올 음원 수익 약 ${fmtWon(d.roy)} (조금씩 줄어든다)` : '\n'}${d.bill ? (d.bill.note ? `\n${d.bill.note}` : `\n이번 앨범 정산금 ${fmtWon(d.pay)}.`) : d.signed ? (d.debt > 0 ? `\n이번 앨범 정산금 ${fmtWon(d.gross)}은 ${d.fromTr ? '연습생·' : ''}제작 비용을 갚는 데 들어갔다. 남은 비용 ${fmtWon(d.debt)}` : `\n이번 앨범 정산금 ${fmtWon(d.pay)}`) : ''}${d.card ? '' : `\n\n반응: ${d.cm}`}`,
  // 댓글 모니터링 (v118 UI C1)
  ch: (s, d) => songCommentCh(s, d, `밴드 새 곡 ${josa(`「${d.title}」`, '을를')} 냈다. ${chartText1(d.peak)}.`, 'band'),
});
// 편곡 회의 (v118 UI C1): 곡을 내기 전에 편곡 방향을 정한다. 고른 방향이 점수(숨은 값)와 발매 결과 카드의 반응에 나온다
E({
  id: 'band_arr', cat: '밴드', title: '편곡 회의', tag: 'career',
  init(s, d) { if (!trackOn(s, 'band') || !s.tracks.band.b) d.skip = true; },
  text: (s, d) => `「${d.title}」 편곡 방향을 정할 차례다. 멤버들이 내 얼굴을 쳐다본다.`,
  ch(s, d) {
    const t = s.tracks.band, my = t.b.my;
    // v154: 앨범 제작 틀로 온 곡은 편곡 한 달 + 녹음 한 달 뒤에 나온다
    const go = (a, x) => s => { queueEv(s, 'band_relres', d.alb ? 2 : 1, Object.assign({}, d, { arr: a }), true); return `「${d.title}」 ${x}`; };
    const C = [];
    if (my !== 'vocal') C.push({ t: `내 ${josa(partN(my), '을를')} 앞에 세운다`, f: go('me', `편곡은 ${josa(partN(my), '을를')} 앞에 세우기로 했다.`) });
    C.push({ t: '보컬 중심으로 간다', f: go('voc', '편곡은 보컬 중심으로 가기로 했다.') }, { t: '요즘 유행 쪽으로 다듬는다', f: go('trend', '편곡을 요즘 유행 쪽으로 다듬기로 했다.') }, { t: '우리 색을 고수한다', f: go('own', '편곡은 우리 색 그대로 가기로 했다.') });
    return C;
  },
});
// 편곡 방향이 점수에 주는 것 (숨은 값): 내 파트 · 보컬을 앞에 세우면 그 실력이 밴드 평균보다 좋을수록, 유행 쪽은 유행 컨셉이 아닐 때 (팬이 많으면 덜), 우리 색은 팀워크 · 팬이 많을수록
function bandPl(s, t, x) { return x.id === s.me ? t.b.my : t.b.part[x.id]; }
function bandArrB(s, t, d) {
  if (!d.arr) return 0;
  const all = [me(s)].concat(bandMembers(s, t)), avg = all.reduce((a, x) => a + lv(x, bandPl(s, t, x)), 0) / all.length, voc = all.find(x => bandPl(s, t, x) === 'vocal');
  if (d.arr === 'me') return U.clamp((lv(me(s), t.b.my) - avg) / 5, -4, 4);
  if (d.arr === 'voc') return U.clamp(((voc ? lv(voc, 'vocal') : 0) - avg) / 5, -4, 4);
  if (d.arr === 'trend') return d.c === s.trend ? 0.5 : 2.5 - (t.b.f >= 2e4 ? 1.5 : 0);
  return U.clamp((twOf(t.b) - 50) / 20 + (t.b.f >= 1e4 ? 1.5 : 0), -2, 4);
}
// 밴드 곡 반응 재료: 가장 잘하는 파트 · 가장 처지는 파트 · 곡 · 팬 · 유행 · 팀워크 · 홍보 · 컨셉 궁합 · 편곡 방향
// 무대 창 (12-3): 밴드 무대. vn: 장소 모양 (club 클럽 · hall 쇼케이스 · fest 페스티벌). 내가 맨 앞(mi 0)
// v246: 무대 의상 — 회사 소속이거나 큰 무대(페스티벌 · 5,000석부터의 단독 공연)는 록(rock), 인디의 클럽 · 작은 홀은 인디(indie). 부르는 쪽이 o.cos로 정하면 그것을 쓴다. 악기는 파트 이름(mem[i][1])을 보고 무대 창이 그린다 (live.js LV_INST)
function bandLive(s, t, o) {
  const p = me(s), mem = [[actCall(s, 'band'), partN(t.b.my)]].concat(bandMembers(s, t).map(x => [callName(x.name), partN(t.b.part[x.id])]));
  return liveStage(Object.assign({ k: 'band', g: t.b.name, cn: t.b.name, mem, mi: 0, sx: liveSx([p].concat(bandMembers(s, t))), cos: t.st === 'signed' || o.vn === 'fest' ? 'rock' : 'indie' }, o, { z: Object.assign({ perf: (bandPower(s, t) - 45) / 18, tw: (twOf(t.b) - 50) / 20, me: (lv(p, t.b.my) - 45) / 18, fans: (Math.log10(1 + t.b.f) - 3.4) / 0.9 }, o.z || {}) }));
}
function bandReactF(s, t, d, cf) {
  const L = [me(s)].concat(bandMembers(s, t)).map(x => ({ k: bandPl(s, t, x), v: lv(x, bandPl(s, t, x)) })).sort((a, b) => b.v - a.v), hi = L[0], lo = L[L.length - 1];
  const F = [
    // v258: 가장 잘하는 파트 칭찬을 늘렸다 (늘 같은 파트가 가장 잘해서 곡마다 같은 말이 달렸다)
    { z: (hi.v - 45) / 18, g: hi.k === 'vocal' ? ['보컬이 곡을 꽉 채운다', '보컬 목소리가 귀에 확 들어온다', '보컬 음색이 곡이랑 딱 붙는다', '보컬 하나로 곡이 산다', '라이브로 들어도 보컬은 안 흔들릴 것 같다'] : [`${partN(hi.k)} 사운드가 꽉 찼다`, `${partN(hi.k)} 연주가 귀에 확 들어온다`, `${partN(hi.k)} 소리가 곡 분위기를 다 잡는다`, `${partN(hi.k)} 라인이 은근히 중독성 있다`, `${partN(hi.k)} 실력이 확실히 한 단계 위에 있다`, `간주에서 ${partN(hi.k)} 나올 때 소름 돋았다`], b: ['연주가 전체적으로 아직 서툴다', '연주가 아직 곡을 못 따라간다'] },
    { z: (lo.v - 32) / 15, g: ['빠지는 파트 없이 고르다'], b: [`${josa(partN(lo.k), '이가')} 조금 힘에 부친다`, `${josa(partN(lo.k), '이가')} 다른 파트를 못 따라간다`, `${partN(lo.k)} 쪽이 아직 덜 여문 느낌이다`, `${partN(lo.k)} 소리가 묻혀서 아쉽다`, `${partN(lo.k)}만 살짝 겉도는 느낌이다`] }, // v258: 약한 파트 쓴소리도 늘렸다
    RX.q(d.q), RX.fans(t.b.f, d.gain0 != null ? d.gain0 : d.gain), RX.trend(!!d.c && d.c === s.trend, d.ht), RX.tw(twOf(t.b)), rxPromo(t.tier || lbPromo(s), t.st !== 'signed' && !bandLb(s), d.peak), cf ? RX.cf(cScoreB(cf)) : null,
  ];
  const ab = bandArrB(s, t, d), mp = partN(t.b.my);
  // v253: 편곡 댓글을 늘렸다 (예전에는 한 줄뿐이라 곡마다 같은 댓글이 달렸다)
  if (d.arr) F.push({ z: ab / 3, g: { me: [`${josa(mp, '이가')} 앞에 나온 편곡이 시원하다`, `${mp} 소리가 선명해서 도입부부터 확 끌린다`, `${mp} 연주에 귀가 쏠리면서 곡 전체가 살아났네`, `${mp} 파트가 중심을 잡아 주니까 든든함`, `이번 곡은 ${mp} 소리가 치고 나올 때 쾌감이 장난 아니다`, `${mp} 연주 비중을 늘린 게 신의 한 수였다`, `${mp} 파트가 돋보이니까 합주 맛도 두 배네`, `깔끔하게 뻗는 ${mp} 소리 덕분에 계속 돌려 듣게 된다`], voc: [`보컬을 살린 편곡이 귀에 쏙 들어온다`, `목소리가 잘 들리게 반주를 비워 둔 게 좋네`, `숨소리까지 생생하게 들려서 몰입감이 엄청나다`, `노래하는 사람 매력을 끝까지 끌어올린 편곡임`, `후렴에서 보컬이 탁 트이면서 터지는 맛이 있다`, `악기들이 한 발 물러서 주니까 가사가 또렷하게 꽂힌다`, `담백한 반주 위에 목소리만 얹으니 오히려 더 묵직하네`, `감정이 고스란히 전해져서 끝까지 집중하게 됨`], trend: [`요즘 감성으로 잘 다듬었다`, `세련된 소리로 갈아입으니까 확실히 신선하네`, `요즘 듣는 사람들 취향에 맞게 비트를 잘 살렸다`, `무겁지 않고 산뜻해서 출퇴근길에 듣기 딱 좋음`, `요즘 질감을 얹었는데도 어색하지 않고 매끈하다`, `낡은 느낌 싹 빼고 깔끔하게 다듬은 게 먹히네`, `지금 차트 곡들 사이에 섞어 놔도 전혀 안 꿀린다`, `소리 배치에 감각이 살아 있어서 듣는 재미가 있음`], own: [`역시 이 밴드다운 소리다`, `첫 소절 듣자마자 누구 곡인지 바로 알겠네`, `유행 안 타고 자기들 색깔 지키는 게 멋짐`, `오래 호흡 맞춘 팀에서만 나오는 탄탄한 결이 있다`, `이 팀 특유의 질감이 살아 있어서 반갑네`, `남 눈치 안 보고 하고 싶은 음악 밀어붙인 게 느껴지네`, `처음부터 좋아하던 그 감성이 더 깊어져서 돌아왔다`, `이 밴드만의 에너지가 고스란히 담긴 편곡임`] }[d.arr], b: { me: [`${josa(mp, '이가')} 너무 앞에 나와 노래가 묻힌다`, `${mp} 소리가 혼자 튀어서 다른 악기랑 따로 노네`, `${mp} 연주만 과하게 들리고 정작 멜로디는 안 남음`, `${mp} 파트를 너무 몰아줘서 곡 균형이 살짝 깨졌다`, `계속 ${mp} 소리만 귀에 박혀서 듣다 보면 좀 피곤하다`, `${mp} 연주 힘은 좋은데 곡 분위기랑은 겉도는 느낌임`], voc: [`보컬만 덩그러니 남은 느낌이다`, `반주를 너무 줄여서 밴드 곡 맛이 안 사네`, `목소리만 계속 앞세우다 보니 소리가 좀 허전함`, `보컬에 힘이 너무 실려서 편곡이 단조롭게 들린다`, `연주가 받쳐 주질 못하니 후렴이 생각보다 심심하다`, `혼자 노래방 반주에 부르는 것처럼 들려서 아쉽네`], trend: [`유행 따라가다 이 밴드 색이 흐려졌다`, `남들 다 쓰는 소리라 어디서 들어 본 기분이네`, `괜히 멋 부리려다 곡 본래의 매력이 반으로 줄었음`, `유행하는 소리만 덕지덕지 붙여서 어딘가 어색하다`, `가볍게 다듬은 건 좋은데 깊이가 같이 빠져 버렸다`, `요즘 스타일 흉내 내다가 색깔만 애매해졌네`], own: [`늘 듣던 그 소리라 좀 지루하다`, `저번 곡이랑 흐름이 너무 비슷해서 어디서 들은 느낌이네`, `자기 색깔 지킨 건 좋은데 변화가 너무 없음`, `이번엔 새로운 시도를 할 줄 알았는데 아쉽네`, `익숙하긴 한데 새로운 게 없어서 금방 질린다`, `예전 곡 제목만 바꿔서 다시 낸 기분이라 심드렁함`] }[d.arr] });
  return F;
}
// v258: 섭외 하나(예전 방식 — m.d에 바로 적혀 있다) 또는 여럿(m.d.L)을 같은 꼴의 목록으로. { n 페스티벌, m 열리는 달, mult, up 메인 무대, fee, prom 약속한 곳(예전 섭외에는 없다) }
function bandFestL(m) { return Array.isArray(m.d.L) && m.d.L.length ? m.d.L : [{ n: m.from, m: m.d.festM, mult: m.d.mult || 1, up: m.d.up ? 1 : 0, fee: m.d.fee, prom: m.d.prom }]; }
// v266: 섭외 창의 출연료는 밴드 전체 몫이라 내 몫도 적는다 (단독 공연 · 투어 창처럼). 소속사는 회사 몫(t.cut), 내 레이블 소속이면 레이블 몫(LB_CUT_MY)을 떼고 멤버끼리 똑같이 나눈다 (bandFestPlay와 같은 셈)
function bandFestMy(s, t, fee) { const cut = t.st === 'signed' ? t.cut || 0 : typeof bandLb === 'function' && bandLb(s) ? LB_CUT_MY : 0; return Math.round(fee * (1 - cut) / (t.b && t.b.members ? bandMembers(s, t).length + 1 : 1)); }
//   업계 냉대 중이면 받을 때 깎이는 만큼(billPay coldPayM) 출연료부터 깎아 적는다. 회사 소속이고 갚을 비용이 남았으면 내 몫은 그것부터 갚는다 (단독 공연 · 투어 창과 같은 말)
function bandFestMyW(s, t, fee) { const f = Math.round(fee * (typeof coldPayM === 'function' ? coldPayM(s, 'band') : 1)); return `출연료 ${fmtWon(f)} 가운데 내 몫 ${fmtWon(bandFestMy(s, t, f))}`; }
function bandFestDebtW(t) { return t && t.st === 'signed' && t.debt > 0 ? '내 몫은 갚을 비용부터 갚는다.' : ''; }
function bandFestSizeW(n) { const x = BAND_FESTS.find(x => x.n === n), k = x ? x.mult : 1; return k >= 2 ? '가장 큰 페스티벌' : k >= 1.5 ? '큰 페스티벌' : k >= 1.2 ? '중간 크기 페스티벌' : '아담한 페스티벌'; }
// 섭외를 거절한 것을 그 페스티벌이 기억한다 (t.festNo[이름] = 거절한 해 — 다음 두 해 동안 조금 덜 부른다, bandFestNoM)
function bandFestNo(s, t, n) { if (t && n) (t.festNo = t.festNo && typeof t.festNo === 'object' ? t.festNo : {})[n] = calY(s); }
function bandFestNoM(s, t, x) { const y = t.festNo && t.festNo[x.n], g = y ? calY(s) - y : 9; return g <= 1 ? BAND_FEST_NO[0] : g === 2 ? BAND_FEST_NO[1] : 1; }
INBOX.band_fest = {
  ic: '🎪',
  to: s => `밴드 「${((s.tracks.band || {}).b || {}).name || ''}」`,
  text: (s, m) => {
    const L = bandFestL(m), t = s.tracks.band, bn = `「${(t.b || {}).name || ''}」`;
    // 한 곳뿐이면 예전 글 그대로
    if (L.length === 1) { const o = L[0]; return `「${o.n}」에서 밴드 ${josa(bn, '을를')} 섭외하고 싶다고 한다. ${o.m != null ? `${o.m + 1}월 첫 주말 · ` : ''}${o.up ? '해가 진 뒤 메인 무대 · ' : ''}${bandFestMyW(s, t, o.fee)}. ${o.up ? (o.prom === 0 ? '이만한 밴드라면 가장 큰 무대의 좋은 시간을 맡기고 싶다고 한다.' : '지난 페스티벌 무대를 눈여겨봤다며, 이번에는 가장 큰 무대의 좋은 시간을 맡기고 싶다고 한다.') : (o.mult || 1) >= 1.5 ? '큰 무대라 새 팬을 모으기 좋다.' : '아담한 무대지만 처음 보는 관객을 만날 수 있다.'}${bandFestPast(s, t, o.n)}${bandFestDebtW(t) ? ' ' + bandFestDebtW(t) : ''}`; } // v256: 그 페스티벌과의 지난 기록
    // v258: 둘 이상이면 견줘 볼 수 있게 한 줄씩 (큰 페스티벌부터)
    return `올여름 페스티벌 ${L.length}곳에서 밴드 ${josa(bn, '을를')} 섭외하고 싶다고 한다. 올해는 이 가운데 한 곳에만 설 수 있다.\n\n` + bandFestSort(L).map(o => `· 「${o.n}」 — ${o.m + 1}월 첫 주말 · ${o.up ? '해가 진 뒤 메인 무대' : '낮 무대'} · ${bandFestMyW(s, t, o.fee)} · ${bandFestSizeW(o.n)}.${o.prom ? ' 지난 무대를 보고 꼭 다시 와 달라던 곳이다.' : ''}${bandFestPast(s, t, o.n)}`).join('\n') + (bandFestDebtW(t) ? '\n\n' + bandFestDebtW(t) : '');
  },
  ch: (s, m) => {
    const L = bandFestSort(bandFestL(m)), t = s.tracks.band, many = L.length > 1;
    // 나간다 = 그 자리에서 공연하지 않고, 페스티벌 달에 무대에 서는 일정으로 잡는다. (예전 세이브의 날짜 없는 섭외는 바로 공연)
    const C = L.map(o => ({ t: many ? `「${o.n}」 ${o.m + 1}월 ${o.up ? '메인 ' : ''}무대에 선다` : '나간다', h: many ? `${bandFestMyW(s, t, o.fee)} · ${bandFestSizeW(o.n)}` : '', ok: s => trackOn(s, 'band') && !s.army && !matRest(s) && (o.m == null || calM(s) <= o.m), f: s => {
      const d = { from: o.n, fee: o.fee, mult: o.mult || 1, festM: o.m, up: o.up ? 1 : 0 }, no = L.filter(x => x !== o);
      // v258: 고르지 않은 곳에는 거절을 알린다 (그 페스티벌이 기억한다)
      for (const x of no) bandFestNo(s, t, x.n);
      const tail = no.length ? ` ${no.map(x => `「${x.n}」`).join(' · ')} 섭외는 정중히 거절했다.` : '';
      if (o.m == null || o.m <= calM(s)) { bandFestPlay(s, d); return `「${o.n}」 무대에 섰다.${d.fx}${tail}`; }
      queueEv(s, 'band_fest_play', Math.max(0, o.m - calM(s)), d);
      return `「${o.n}」 ${o.m + 1}월 ${o.up ? '메인 ' : ''}무대에 서기로 했다.${tail}`;
    } }));
    C.push({ t: many ? '모두 거절한다' : '거절한다', f: s => { for (const x of L) bandFestNo(s, t, x.n); return many ? `페스티벌 ${L.length}곳의 섭외를 모두 거절했다.` : `「${L[0].n}」 섭외를 거절했다.`; } });
    return C;
  },
};
// 페스티벌: 열리는 달(calM) · 규모(mult: 새로 반하는 관객 수에 곱함) · 섭외가 올 만한 밴드 팬 수(minF)
//   v258: topF 그 페스티벌의 간판(메인 무대)급 밴드 팬 수 — 이만큼 크면 약속이 없어도 메인 무대로 부른다 · p 한 해에 부를 가능성 (대중 호감도 50 · 선 적 없는 밴드일 때)
//         big 가장 큰 페스티벌 — 아무리 큰 밴드도 부를 수 있다. 나머지는 간판급의 BAND_FEST_BIG배를 넘는 밴드를 부르기 어렵다 (출연료)
//         ramp 팬 문턱을 갓 넘은 밴드는 덜 부른다 — 문턱에서 0.4배, 팬이 문턱의 10^ramp배가 되면 1배 (숲속 뮤직 캠프는 신인도 잘 부른다 · 바다 9,500명 · 도시의 밤 2만 5천 명 · 한여름 10만 명부터 1배)
const BAND_FESTS = [
  { n: '숲속 뮤직 캠프', m: 5, mult: 0.8, minF: 1500, topF: 3e4, p: 0.8, ramp: 0 },
  { n: '바다 음악축제', m: 6, mult: 1.2, minF: 3000, topF: 8e4, p: 0.55, ramp: 0.5 },
  { n: '한여름 록 페스티벌', m: 7, mult: 2.0, minF: 1e4, topF: 5e5, p: 0.62, ramp: 1, big: 1 },
  { n: '도시의 밤 페스티벌', m: 8, mult: 1.5, minF: 5000, topF: 2e5, p: 0.55, ramp: 0.7 },
];
// ───── v256: 페스티벌 섭외 → v258: 페스티벌마다 따로 정한다 ─────
// 예전(v256 ~ v257): 한 해에 한 곳만 정해서 섭외가 왔다 (대중 호감도 50일 때 85%). '내년에도 꼭 와 달라'고 한 페스티벌은 97%로 메인 무대에 불러서,
//   가장 작은 페스티벌에서 한 번 잘하면 밴드가 아무리 커져도 해마다 그곳 메인 무대에 묶였다 (사용자 플레이: 밴드 팬 44만 → 60만 동안 4년 내리 숲속 뮤직 캠프)
// v258: 페스티벌마다 따로, 우리 밴드 크기가 그 페스티벌에 맞는지 보고 부를지 정한다 (bandFestP). 그해 섭외는 3월에 한꺼번에 오고, 둘 이상이면 내가 한 곳을 고른다 (한 해에 서는 페스티벌은 예전처럼 한 곳)
//   BAND_FEST_UP_PY: '내년에도 꼭 와 달라'고 한 페스티벌이 이듬해 메인 무대로 부를 가능성 — 대중 호감도 50일 때 70% (예전 97%). 호감도가 낮으면 42%까지 내려간다 (예전처럼 offerPopM을 0.6 ~ 1로 자른다)
//     약속은 한 번 굴리면 끝난다 (예전에는 안 불렀으면 이듬해에 한 번 더 굴렸다 — 두 번이면 91%가 된다)
//   BAND_FEST_ASK_M: 섭외가 오는 달 (3월 — calM 2) · BAND_FEST_BIG · BAND_FEST_BIGP: 너무 큰 밴드를 부를 가능성이 줄어드는 선과 가파르기 · BAND_FEST_NO: 섭외를 거절당한 페스티벌이 다음 해 · 그다음 해에 부를 가능성에 곱하는 값
//   출연료는 예전 식((100 + 팬 ÷ 50)만 원 × 크기 × 메인 1.6배) 그대로, 다만 가장 큰 페스티벌이 아니면 그 페스티벌이 낼 수 있는 만큼까지 (간판급의 BAND_FEST_BIG배 밴드에게 주는 메인 무대 출연료 — 숲속 뮤직 캠프 3,600만 · 바다 음악축제 1억 1,440만 · 도시의 밤 페스티벌 3억 2,200만 원)
//   재 본 것은 맨 아래 bandFestPlan 위에 적는다
const BAND_FEST_UP_PY = 0.7, BAND_FEST_ASK_M = 2, BAND_FEST_BIG = 4, BAND_FEST_BIGP = 1.2, BAND_FEST_NO = [0.75, 0.9];
// 올해 메인 무대로 부르기로 한 페스티벌 (없으면 null): 지난해나 지지난해에 무대가 아주 좋았던(80점부터) 그 페스티벌. 팬이 그 페스티벌 문턱의 0.6배는 돼야 한다
//   예전 세이브(t.festUp만 있고 이름이 없다) · 지금은 없는 페스티벌 이름이면, 부를 만한 곳 가운데 가장 큰 페스티벌로 본다
function bandFestInv(s, t) {
  if (!t.festUp || !(t.festUp < calY(s)) || calY(s) - t.festUp > 2) return null;
  const x = (t.festUpN && BAND_FESTS.find(x => x.n === t.festUpN)) || BAND_FESTS.filter(x => t.b.f >= x.minF * 0.6).sort((a, b) => b.mult - a.mult)[0];
  return x && t.b.f >= x.minF * 0.6 ? x : null;
}
// 그 페스티벌 무대에 선 기록 (공연 기록 t.liveH에서, 오래된 것부터) · 다시 부를 마음: 선 적이 없으면 1배, 지난 무대가 떠나갈 듯했으면 1.3배 · 좋았으면 1.15배 · 미지근했으면 0.5배 (v258: 예전에는 한 곳을 뽑는 무게 1 · 3 · 2 · 0.5였다)
function bandFestHist(t, n) { return (t && Array.isArray(t.liveH) ? t.liveH : []).filter(x => x.k === 'fest' && x.n === n); }
function bandFestW(t, x) { const H = bandFestHist(t, x.n), L = H[H.length - 1]; return !L ? 1 : L.sc >= 80 ? 1.3 : L.sc >= 60 ? 1.15 : 0.5; }
// 그 페스티벌이 올해 우리를 부를 가능성 (inv: 올해 메인 무대로 부르기로 약속한 페스티벌)
//   약속한 곳: BAND_FEST_UP_PY × 대중 호감도 · 그 밖: 팬 문턱(minF)을 넘어야 하고, 페스티벌마다의 가능성(p) × 대중 호감도 × 지난 무대 × 문턱을 갓 넘은 밴드 보정(ramp) × 너무 큰 밴드 보정
//   너무 큰 밴드 보정: 팬이 간판급(topF)의 BAND_FEST_BIG배를 넘으면 (그 선 ÷ 팬)^BAND_FEST_BIGP — 숲속 뮤직 캠프는 팬 12만 명까지 1배 · 30만 명 0.33배 · 60만 명 0.14배, 바다 음악축제는 32만 명까지 1배 · 60만 명 0.47배
function bandFestP(s, t, x, inv) {
  const f = t.b.f, pm = offerPopM(s, 'band'), no = bandFestNoM(s, t, x);
  if (x === inv) return U.clamp(BAND_FEST_UP_PY * U.clamp(pm, 0.6, 1) * no, 0, 0.95);
  if (f < x.minF) return 0;
  const fit = x.ramp ? 0.4 + 0.6 * Math.min(1, Math.log10(f / x.minF) / x.ramp) : 1;
  const big = x.big || f <= x.topF * BAND_FEST_BIG ? 1 : Math.pow(x.topF * BAND_FEST_BIG / f, BAND_FEST_BIGP);
  return U.clamp(x.p * U.clamp(pm, 0.2, 1.3) * bandFestW(t, x) * fit * big * no, 0, 0.95);
}
function bandFestFee(t, x, up) {
  const k = 0.5 + 0.5 * x.mult, fee = (100 + t.b.f / 50) * k * (up ? 1.6 : 1), cap = x.big ? Infinity : (100 + x.topF * BAND_FEST_BIG / 50) * k * 1.6;
  return Math.round(Math.min(fee, cap)) * 1e4;
}
// 올해 섭외를 정한다 (한 해에 한 번 — CAREERS.band.monthly). 돌려주는 값: 부르기로 한 페스티벌들 [{ n, m, mult, up, fee, prom }] (없으면 빈 목록)
//   아직 두 달 넘게 남은 페스티벌만 본다. 메인 무대(up): 약속한 곳이거나, 우리 팬이 그 페스티벌의 간판급(topF)부터 — 새로 반하는 관객 1.3배 · 출연료 1.6배 (v247 그대로)
//   재 본 것(SIMC 밴드 240명 × 3번, 52세까지 — 예전 → 지금): 섭외가 온 해 93.7% → 90.9% · 한 해 섭외 수 0곳 6.3% · 1곳 93.7% · 2곳 넘게 0% → 0곳 9.1% · 1곳 30.2% · 2곳 넘게 60.7% (임신 · 산후조리로 쉰 해도 0곳에 든다)
//     약속한 곳이 이듬해 메인 무대로 부른 것 96.7% → 68.4% · 밴드 팬 50만 명부터 선 곳: 숲속 20% · 바다 23% · 도시 29% · 한여름 27% → 숲속 1% · 바다 2% · 도시 14% · 한여름 83%
//     큰 밴드가 가장 큰 페스티벌에 서게 되면서 페스티벌로 느는 팬이 늘었다 (이것만 넣으면 결성 20년 밴드 팬 가운데값 54만 → 61만). 후반 성장은 BAND_FAN.soft2로 따로 누른다
function bandFestPlan(s, t) {
  t.festSY = calY(s);
  const inv = bandFestInv(s, t), L = [];
  for (const x of BAND_FESTS) {
    if (x.m - calM(s) < 2) continue;
    const prom = x === inv;
    if (prom) { t.festUp = 0; t.festUpN = null; } // 약속은 올해 한 번 굴리면 끝난다
    if (!U.chance(bandFestP(s, t, x, inv))) continue;
    const up = prom || t.b.f >= x.topF ? 1 : 0;
    L.push({ n: x.n, m: x.m, mult: x.mult * (up ? 1.3 : 1), up, fee: bandFestFee(t, x, up), prom: prom ? 1 : 0 });
  }
  return L;
}
// 견줘 볼 때 · 고를 때의 차례: 새로 반할 관객이 많은 곳(mult)부터, 같으면 출연료가 많은 곳부터
function bandFestSort(L) { return L.slice().sort((a, b) => (b.mult || 1) - (a.mult || 1) || (b.fee || 0) - (a.fee || 0)); }
// 섭외 글에 붙는 지난 기록 한 줄 (선 적이 없으면 빈 글)
//   기록이 처음부터 다 남아 있을 때만 몇 번째 무대인지 적는다 (예전 세이브 · 오래돼 지운 기록이 있으면 '다시 부른다'고만)
function bandFestPast(s, t, n) {
  const H = bandFestHist(t, n), L = H[H.length - 1];
  if (!L) return '';
  const full = !t.liveHx && t.liveH.filter(x => x.k === 'solo').length >= (t.liveN || 0) && t.liveH.filter(x => x.k === 'tour').length >= (t.tourN || 0);
  return ` ${bandLiveYM(s, L.t).y}년 ${L.u ? '메인 ' : ''}무대에 이어${full ? `, 이 페스티벌에서 서는 ${H.length + 1}번째 무대가 된다.` : ' 다시 부르는 것이다.'}`;
}
// 예전 세이브(v257까지)를 불러올 때 한 번 (game.js migrate): 아직 답하지 않은 올해 섭외(한 해에 한 곳만 오던 것)가 있으면 그 섭외는 그대로 두고,
//   다른 페스티벌들이 새 규칙으로 올해 우리를 부를지 정해 같은 섭외에 더한다 — 불러오자마자 견줘 보고 고를 수 있다. 올해 섭외를 이미 답했으면 내년부터 새 규칙이다
function bandFestMig(s) {
  const t = s.tracks && s.tracks.band, m = (s.inbox || []).find(m => m.kind === 'band_fest' && m.d && !m.d.L);
  if (!t || !t.b || !['indie', 'signed'].includes(t.st) || !m || m.d.festM == null || m.d.festM <= calM(s) || matRest(s)) return;
  const L = [{ n: m.from, m: m.d.festM, mult: m.d.mult || 1, up: m.d.up ? 1 : 0, fee: m.d.fee, prom: m.d.up ? 1 : 0 }];
  for (const x of BAND_FESTS) {
    if (x.n === m.from || x.m - calM(s) < 2 || !U.chance(bandFestP(s, t, x, null))) continue;
    const up = t.b.f >= x.topF ? 1 : 0;
    L.push({ n: x.n, m: x.m, mult: x.mult * (up ? 1.3 : 1), up, fee: bandFestFee(t, x, up), prom: 0 });
  }
  t.festSY = calY(s);
  if (L.length < 2) return;
  m.d = { L }; m.from = `페스티벌 ${L.length}곳`; m.title = `여름 페스티벌 섭외 ${L.length}곳`; m.months = Math.max(m.months || 1, Math.max(...L.map(o => o.m)) - calM(s) - 1);
}
// 섭외를 보낸다: 한 곳이면 예전 꼴 그대로(m.d에 바로), 둘 이상이면 m.d.L에 목록으로 (INBOX.band_fest가 둘 다 읽는다)
function bandFestOffer(s, t, L) {
  t.festY = calY(s);
  const last = Math.max(...L.map(o => o.m)), o = L[0];
  if (L.length === 1) sendMsg(s, 'band_fest', { from: o.n, title: o.up ? `${o.m + 1}월 페스티벌 메인 무대 섭외` : `${o.m + 1}월 페스티벌 섭외`, months: o.m - calM(s) - 1, d: { festM: o.m, mult: o.mult, up: o.up, fee: o.fee, prom: o.prom } });
  else sendMsg(s, 'band_fest', { from: `페스티벌 ${L.length}곳`, title: `여름 페스티벌 섭외 ${L.length}곳`, months: Math.max(1, last - calM(s) - 1), d: { L } });
}
// ───── v256: 밴드 공연 기록 (t.liveH) ─────
// 밴드로 선 무대를 하나씩 적어 둔다: 페스티벌(fest) · 단독 공연(solo) · 지방 투어(tour) · 오프닝 무대(open) · 특별 게스트(guest) · 합동 공연(joint) · 클럽 정기 공연(reg — 반년을 마쳤을 때 한 줄)
//   { t 달, k 종류, n 이름(페스티벌 · 공연장 · 도는 곳 · 같이 한 팀), v 공연장, seat 자리, sold 관객, c 곳 수, sc 무대 점수 · 열기, g 는 밴드 팬, pay 내 몫, u 메인 무대면 1 } — 없는 칸은 적지 않는다
//   밴드를 새로 만들면 처음부터다 (s.tracks.band를 새로 만든다). 예전 세이브에는 없다 — 빈 목록에서 시작하고, 단독 공연 · 지방 투어 횟수는 t.liveN · t.tourN을 그대로 쓴다
//   BAND_LIVEH_MAX개를 넘으면 가장 오래된 것부터 지우고, 지운 것은 종류별 횟수(t.liveHx)로만 남긴다
const BAND_LIVEH_MAX = 80;
const BAND_LIVE_K = { fest: '페스티벌', solo: '단독 공연', tour: '지방 투어', open: '오프닝 무대', guest: '특별 게스트', joint: '합동 공연', reg: '클럽 정기 공연' };
function bandLiveLog(s, t, o) {
  if (!t || !o || !BAND_LIVE_K[o.k]) return;
  const H = Array.isArray(t.liveH) ? t.liveH : t.liveH = [], r = { t: s.t };
  for (const k in o) { const v = o[k]; if (v == null || v === '' || (typeof v === 'number' && !isFinite(v))) continue; r[k] = typeof v === 'number' ? Math.round(v) : v; }
  H.push(r);
  while (H.length > BAND_LIVEH_MAX) { const x = H.shift(), X = t.liveHx && typeof t.liveHx === 'object' ? t.liveHx : t.liveHx = {}; X[x.k] = (X[x.k] || 0) + 1; }
}
function bandLiveYM(s, tt) { const m = s.birthMonth + tt; return { y: s.birthYear + Math.floor(m / 12), m: m % 12 + 1 }; }
// 종류별 횟수 (지운 기록 · 기록을 남기기 전에 한 단독 공연 · 지방 투어까지)
function bandLiveCnt(t) {
  const C = Object.assign({}, t.liveHx && typeof t.liveHx === 'object' ? t.liveHx : {});
  for (const x of Array.isArray(t.liveH) ? t.liveH : []) C[x.k] = (C[x.k] || 0) + 1;
  C.solo = Math.max(C.solo || 0, t.liveN || 0); C.tour = Math.max(C.tour || 0, t.tourN || 0);
  return C;
}
// 직업 창에 보이는 줄: 종류별 횟수 한 줄 + 최근 여섯 번 (새것부터). 무대 점수는 숫자 대신 그날 분위기로 적는다
function bandLiveLine(s, x) {
  const d = bandLiveYM(s, x.t), g = x.g > 0 ? ` · 밴드 팬 +${fmtFans(x.g)}` : '', ppl = x.sold > 0 ? ` · 관객 ${x.sold.toLocaleString()}명` : '';
  const mood = x.sc == null ? '' : ' · ' + (x.k === 'fest' ? (x.sc >= 80 ? '객석이 떠나갈 듯했다' : x.sc >= 60 ? '반응이 좋았다' : '반응이 미지근했다') : typeof soloHeatW === 'function' ? soloHeatW(x.sc) : '');
  const what = x.k === 'fest' ? `「${x.n}」${x.u ? ' 메인 무대' : ''}`
    : x.k === 'solo' ? `단독 공연 · ${x.n}${x.seat > 0 && x.sold >= x.seat ? ' 매진' : x.seat > 0 && x.sold >= x.seat * 0.98 ? ' 거의 매진' : ''}`
      : x.k === 'tour' ? `지방 투어 · ${x.v || '공연장'} ${x.c || ''}곳 (${x.n})`
        : x.k === 'open' ? `${x.n} 공연 오프닝${x.v ? ` · ${x.v}` : ''}`
          : x.k === 'guest' ? `${x.n}의 공연 특별 게스트`
            : x.k === 'joint' ? `${josa(x.n, '과와')} 합동 공연`
              : `${x.n} 정기 공연 반년`;
  return `${d.y}년 ${d.m}월 · ${what}${ppl}${mood}${g}`;
}
function bandLiveRows(s, t) {
  const C = bandLiveCnt(t), R = [], cnt = Object.keys(BAND_LIVE_K).filter(k => C[k] > 0).map(k => `${BAND_LIVE_K[k]} ${C[k]}번`).join(' · ');
  if (cnt) R.push(cnt);
  for (const x of (Array.isArray(t.liveH) ? t.liveH : []).slice(-6).reverse()) R.push(bandLiveLine(s, x));
  return R;
}
// 페스티벌 무대 (v117 밸런스 C1): 관객 대부분이 아직 우리 팬이 아니라서, 기존 팬 반응 없이 새로 반한 사람만 센다 (최소 100명)
// v256: 그날 운에 따라 '새로 반한 관객'이 너무 크게 갈리지 않게 가운데로 모았다 (사용자 요청 — 같은 페스티벌 메인 무대가 +15만과 +1만으로 갈렸다)
//   예전에는 그날 점수(밴드 실력 + 20 + 그날 운 ±8쯤)를 그대로 써서 18점마다 10배였다 (10^(점수/18)) — 운이 20점 갈리면 13배
//   지금은 밴드의 평소 점수(실력 + 20, 운을 뺀 값 mu)와 그날 점수의 가운데(BAND_FEST_LUCK 0.5 — 그날 운은 절반만)로 센다: 운이 20점 갈려도 3.6배
//     평소 점수가 80인 밴드: 그날 60 · 70 · 80 · 90 · 100점 → 예전 2,150 · 7,740 · 2.78만 · 10만 · 35.9만 / 지금 7,740 · 1.47만 · 2.78만 · 5.28만 · 10만 (페스티벌 크기 · 팬 수 보정을 곱하기 전)
//   실력이 좋은 밴드일수록 갈수록 가파르게 더 얻는 것은 그대로다 (평소 점수 18점마다 10배). 운이 좋은 날의 몫이 줄어 한 번에 얻는 팬의 평균은 3분의 2쯤이 되지만, 섭외가 잦아져(BAND_FEST_PY) 한 해로 치면 예전과 비슷하다
//   재 본 것(SIMC 밴드 240명 × 3번, 결성 뒤 밴드 팬 가운데값 — 예전 → 지금): 5년 1.37만 → 1.41만 · 8년 4.0만 → 4.1만 · 10년 7.5만 → 7.6만 · 15년 24.3만 → 23.9만 · 20년 52.8만 → 49.8만 (섭외 · 버스킹 · 투어 바뀐 것까지 넣은 값. 240명으로도 한 번에 ±10%쯤 흔들린다)
const BAND_FEST_LUCK = 0.5;
function bandFestBase(sc, mu) { return Math.pow(10, (mu + (sc - mu) * BAND_FEST_LUCK) / 18); }
function bandFestPlay(s, d) {
  const t = s.tracks.band, raw = bandPower(s, t) + 20 - coldSc(s, 'band'), mu = U.clamp(raw, 0, 100), sc = U.clamp(raw + U.normal(0, 8), 0, 100); // 그날 점수(sc)는 예전과 똑같이 나온다
  const g = Math.max(100, Math.round(bandFestBase(sc, mu) * (d.mult || 1) * bandFanK(t.b.f) * Math.max(0, 1 - t.b.f / starCap(60, 'kr'))));
  t.b.f += g;
  // 정산서 (v118 UI C2): 소속사가 있으면 회사 몫을 떼고, 멤버끼리 나눈다
  d.pay = Math.round(t.st === 'signed' ? bandIncome(s, t, d.fee, '페스티벌 출연료') : billPay(s, { rev: d.fee, n: bandMembers(s, t).length + 1, team: '밴드', what: '페스티벌 출연료', job: 'band' }).share) || 0;
  d.bill = Object.assign({}, s.bills['페스티벌 출연료'], { t: `「${d.from}」 출연료` });
  for (const x of bandMembers(s, t)) bond(s, x, 3);
  // 밴드 팬과 내 팬을 둘 다 보여 준다 (v118 UI C3)
  const my = Math.round(g * 0.35);
  s.fans.kr += my;
  d.sc = sc; d.g = g; d.my = my;
  // v247: 객석이 떠나갈 듯한 무대(80점부터)였으면 다음 해 섭외는 메인 무대로 온다 (CAREERS.band.monthly)
  //   v256: 어느 페스티벌이었는지도 적어 둔다 (t.festUpN — 다음 해에 바로 그 페스티벌이 부른다, bandFestInv). 공연 기록에도 남긴다
  if (sc >= 80) { t.festUp = calY(s); t.festUpN = d.from; d.next = 1; }
  bandLiveLog(s, t, { k: 'fest', n: d.from, u: d.up ? 1 : null, sc: Math.floor(sc), g, pay: d.pay }); // 점수는 내림 (79.6점이 '떠나갈 듯했다'(80점)로 적히지 않게)
  // 무대 창 (12-3): 페스티벌. 객석 대부분이 우리를 처음 본다 (nw). 객석 크기는 페스티벌 크기만큼
  d.live = bandLive(s, t, { vn: 'fest', place: d.up ? `${d.from} 메인 무대` : d.from, t: '', sc, nw: t.b.f < 5e4, z: { q: (sc - 60) / 15, fans: t.b.f >= 5e4 || d.up ? 1 : 0.5 } });
  d.say = sc >= 80 ? '객석이 떠나갈 듯했다.' : sc >= 60 ? '반응이 좋았다.' : '반응이 미지근했다.';
  d.fx = ` ${d.say} (밴드 팬 ${sgnFans(g)} · 내 팬 +${fmtFans(my)} · 정산 ${fmtWon(d.pay)})`;
}
E({
  id: 'band_fest_play', cat: '밴드', title: (s, d) => `「${d.from}」 무대`, tag: 'career', keepPop: s => true,
  live: (s, d) => d.cancel ? null : d.live,
  init(s, d) { if (!trackOn(s, 'band') || s.army || !s.tracks.band.b) { d.cancel = true; return; } if (matRest(s)) { d.cancel = true; d.rest = pregMe(s) ? 1 : 2; return; } bandFestPlay(s, d); }, // v258: 임신 · 산후조리 중이면 서지 못한다 (d.rest)
  html: (s, d) => d.bill && typeof billBtnHTML === 'function' ? cardText(s, d) + billBtnHTML(d.bill) + (d.live && typeof liveBtnHTML === 'function' ? ' ' + liveBtnHTML(d.live) : '') : '',
  text: (s, d) => d.cancel ? (d.rest ? `${d.rest === 1 ? '아이를 가진 몸이라' : '산후조리 중이라'} 「${d.from}」 무대에는 서지 못했다. 주최 측에 사정을 알리고 양해를 구했다.` : `밴드가 활동을 쉬게 되어 「${d.from}」 무대에 서지 못했다. 주최 측에 출연 취소를 알렸다.`)
    : `「${d.from}」 ${d.up ? '메인 ' : ''}무대에 섰다. ${d.sc >= 80 ? evG(d.say || '') : d.sc < 60 ? evB(d.say || '') : d.say || ''}${d.next ? ' 무대에서 내려오자 주최 측이 내년에도 꼭 와 달라고 했다.' : ''}\n\n밴드 팬 ${sgnFans(d.g)} · 내 팬 +${fmtFans(d.my || 0)}${d.pay != null ? ` · 정산 ${fmtWon(d.pay)}` : ''}${d.bill && d.bill.note ? `\n\n${d.bill.note}` : ''}`,
  ch: (s, d) => [{ t: '확인', f: () => d.cancel ? `「${d.from}」 출연을 취소했다.` : `「${d.from}」 무대에 섰다.${d.fx}` }],
});
// 멤버 한 명이 밴드를 나간다 (v247: band_leave 안에 있던 것을 꺼냈다 — 멤버 갈등 · 음악성 차이 · 생계 고민 사건도 같이 쓴다, idolev.js). 나간 자리는 자동으로 채워지지 않는다. 직업 창 '그룹' 탭에서 다시 구해야 한다
function bandMemOut(s, t, m) {
  if (!t.b.members.includes(m.id)) return `${josa(m.name, '은는')} 이미 밴드를 떠났다.`;
  const k = t.b.part[m.id];
  t.b.members = t.b.members.filter(x => x !== m.id); delete t.b.part[m.id]; m.rel = '전 멤버'; twAdd(t.b, -10);
  return `${josa(m.name, '이가')} 밴드를 나갔다. ${partN(k)} 자리가 비었다.${BAND_NEED.includes(k) ? ' 새 멤버를 구하기 전까지는 공연이 예전 같지 않고, 새 곡도 낼 수 없다.' : ''}`;
}
// ───── v252: 멤버 내보내기 (직업 창 '그룹' 탭 맨 아래 — CAREERS.band.grpActs) ─────
// 누구를 내보낼지 고르고(band_kick) 한 번 더 확인한 뒤 내보낸다 (bandKick → bandMemOut). 나간 자리는 다시 구해야 한다
//   그 멤버와의 사이 -25 · 남은 멤버들과의 사이 -4씩 · 팀워크 -14 (bandMemOut의 -10에 -4 더). 가깝게 지내던 멤버(친밀도 60부터)면 -35 · -8씩 · -18
//   할 수 없는 때: 군 복무 · 새 곡 작업 중(기획 ~ 발매) · 잡아 둔 무대(단독 공연 · 투어 · 오프닝 · 페스티벌)가 있을 때 · 재계약 이야기가 오가는 중 · 내보낸 지 1년이 안 됐을 때 (t.kickT)
//   기획사 소속이면 회사가 동의해야 한다: 맡은 파트 실력이 밴드 평균(나까지 넣어)에 못 미치는 멤버만 내보낼 수 있다
function bandKickWhy(s, t) {
  if (!t || !t.b || !['forming', 'indie', 'signed'].includes(t.st) || !bandMembers(s, t).length) return '내보낼 멤버가 없다';
  if (s.army) return '군 복무 중';
  if ((t.kickT || 0) > s.t) return '멤버를 내보낸 지 1년이 지나야 한다';
  if (t.st !== 'forming' && (t.alb || musRelQ(s, 'band'))) return '새 곡 작업을 마친 뒤에 할 수 있다';
  if (hasQ(s, 'band_fest_play') || (typeof BAND_BIG_EVS !== 'undefined' && BAND_BIG_EVS.some(id => hasQ(s, id)))) return '잡아 둔 무대를 마친 뒤에 할 수 있다';
  if (['band_renego', 'band_contract', 'band_rn_mem', 'band_leave', 'band_fight_end', 'band_dir_leave', 'band_closed', 'band_mood', 'band_label'].some(id => hasQ(s, id))) return '지금은 다른 이야기가 오가는 중이다';
  return '';
}
function bandAvgLv(s, t) { const A = [lv(me(s), t.b.my)].concat(bandMembers(s, t).map(x => lv(x, t.b.part[x.id]))); return A.reduce((a, v) => a + v, 0) / A.length; }
// 회사가 반대하는가 (기획사 소속일 때만)
function bandKickVeto(s, t, m) { return t.st === 'signed' && lv(m, t.b.part[m.id]) >= bandAvgLv(s, t); }
function bandKick(s, t, m) {
  if (!t.b.members.includes(m.id)) return `${josa(m.name, '은는')} 이미 밴드를 떠났다.`;
  const close = m.aff >= 60, rest = bandMembers(s, t).filter(x => x.id !== m.id);
  const out = bandMemOut(s, t, m);
  bond(s, m, close ? -35 : -25);
  for (const x of rest) bond(s, x, close ? -8 : -4);
  twAdd(t.b, close ? -8 : -4);
  t.kickT = s.t + 12;
  return `${m.name}에게 밴드를 나가 달라고 했다. ${close ? `가깝게 지내던 ${josa(m.name, '은는')} 한참 말이 없다가 악기를 챙겨 나갔다.` : `${josa(m.name, '은는')} 굳은 얼굴로 악기를 챙겨 나갔다.`} ${out}${rest.length ? ' 남은 멤버들도 말수가 줄었다.' : ''}` + fx(s, { stress: close ? 8 : 4 });
}
E({
  id: 'band_kick', cat: '밴드', title: '멤버 내보내기', tag: 'career', bg: 'jamroom',
  cond: s => trackOn(s, 'band') && !!s.tracks.band.b,
  init(s, d) { if (bandKickWhy(s, s.tracks.band)) d.skip = true; },
  text: (s, d) => {
    const t = s.tracks.band;
    return `누구에게 밴드를 나가 달라고 할까? 한번 내보내면 되돌릴 수 없고, 남은 멤버들의 마음도 편하지 않다. 나간 자리는 직업 창 '그룹' 탭에서 다시 구해야 한다.${t.st === 'signed' ? `\n\n${josa(t.agN, '과와')} 계약한 밴드라 회사가 동의해야 한다. 회사는 실력이 밴드 평균에 못 미치는 멤버만 내보내는 데 동의한다.` : ''}\n\n` + bandMembers(s, t).map(m => `· ${m.name} (${pAge(s, m)}세 · ${TRAIT_BY[m.trait].n}) — ${partN(t.b.part[m.id])} ${lvi(m, t.b.part[m.id])}레벨 · ${relWord(m)}`).join('\n');
  },
  ch: (s, d) => {
    const t = s.tracks.band;
    return bandMembers(s, t).map(m => {
      const k = t.b.part[m.id], veto = bandKickVeto(s, t, m);
      return { t: `${m.name}(${partN(k)})에게 나가 달라고 한다`, h: veto ? `${josa(t.agN, '이가')} 동의하지 않는다 · 밴드에서 실력이 처지지 않는다` : `${m.aff >= 60 ? '가깝게 지내던 멤버라 남은 멤버들이 더 크게 흔들린다' : '남은 멤버들과의 사이 · 팀워크 ↓'}${BAND_NEED.includes(k) ? ' · 새 멤버를 구할 때까지 새 곡과 공연이 멈춘다' : ''}`, ok: s => !veto && !bandKickWhy(s, t), confirm: `정말 ${josa(m.name, '을를')} 내보낼까요?\n되돌릴 수 없어요.`, f: s => bandKick(s, t, m) };
    }).concat([{ t: '아무도 내보내지 않는다', f: () => '' }]);
  },
});
E({
  id: 'band_leave', cat: '밴드', title: '멤버가 나가겠다고 한다', tag: 'career',
  cond: s => trackOn(s, 'band') && bandMembers(s, s.tracks.band).length > 0,
  init(s, d) { const t = s.tracks.band; const m = bandMembers(s, t).sort((a, b) => a.aff - b.aff)[0]; d.id = m.id; d.k = t.b.part[m.id]; },
  text: (s, d) => { const m = s.people[d.id]; return `${partN(d.k)} ${josa(m.name, '이가')} 밴드를 나가겠다고 한다. ${m.aff < 35 ? '요즘 사이가 좋지 않았다.' : '먹고살 길을 찾아야 한다고 한다.'}`; },
  ch(s, d) {
    const m = s.people[d.id], t = s.tracks.band;
    const p = U.clamp(0.2 + m.aff / 150 + (s.rep - 50) / 200, 0.1, 0.8);
    const leave = s => bandMemOut(s, t, m);
    return [
      { t: '붙잡는다', h: `남아 줄 가능성 ${fmtPct(p)}`, f: s => { if (U.chance(p)) { bond(s, m, 10); return `${josa(m.name, '이가')} 조금 더 해 보기로 했다.`; } return '붙잡지 못했다. ' + leave(s); } },
      { t: '보내 준다', h: "직업 창 '그룹' 탭에서 새 멤버를 구해야 한다", f: s => leave(s) },
    ];
  },
});
// ════════ v252: 밴드 재계약 ════════
// 예전: 계약이 끝나면 '재계약(몫 -10%p · 4년 고정)'과 '인디로' 둘 중에서만 골랐다. 이제 아이돌 · MCN처럼 이야기가 여러 단계로 오간다
//   ① 만료 반년 전 '재계약 이야기'(band_renego): 일찍 도장 · 멤버들과 상의 · 조건을 끝까지 따지기 · 다른 회사 알아보기 → t.rn
//   ② 만료 '밴드 계약 만료'(band_contract): 지난 계약의 성과 · 회사가 내민 조건(없을 수도 있다) · 멤버 한 명 한 명의 마음 · 다른 회사의 제안(0~2곳)
//   ③ 조건 협상(inbox.js contract_nego · NEGO.band): 몫 · 기간 · 계약금 · 특약 하나. 내려놓으면 ②로 돌아오고(요구했던 것은 그대로 남는다), 회사가 거둬들이면 그 제안만 사라진 채 ②로 돌아온다
//   ④ 정한 뒤: 바람과 다르게 된 멤버는 사이가 내려가고, 바람이 굳은데 사이까지 낮으면 나가겠다고 한다 (band_rn_mem — 붙잡을 기회 한 번). 그만두려던 멤버는 설득해 볼 수 있다
// 적어 두는 값 (모두 예전 세이브에는 없다 — 없으면 그때 만든다):
//   t.rn   재계약 이야기에서 고른 태도 ('talk' · 'hold' · 'look' · 'caught'). 일찍 도장을 찍었으면 계약이 바로 4년 늘고 t.rn은 비운다
//   t.rnW  { ag, w } 상의해서 미리 들어 둔 멤버들의 마음 (만료 때 그대로 쓴다)
//   t.rnw  { ag, v, offer, alts, wish, heard, perf, lost } 만료 창의 내용. 한 번 정해지면 창을 다시 열어도 그대로다. 끝나면 지운다
//   t.c0   { f, rel, best, top } 이번 계약을 맺을 때의 밴드 팬 · 발표곡 수와, 계약 동안 가장 좋은 순위 · 가장 큰 공연장 (성과 한눈에). 없는 예전 세이브는 작품 기록에서 어림한다
//   t.spec 특약 ('say' · 'prod' · 'live') — 회사를 나오면 사라진다
// 군 복무 중에는 직업의 한 달이 돌지 않아 계약 기간도 멈춘다 (game.js tick). 임신 · 자숙 · 아플 때는 계약이 그대로 흘러 만료 창이 뜬다 (서류 일이라 그대로 둔다)
// 내 회사 소속 밴드(ownCo)는 st가 'indie'라 계약이 없다 — 이 흐름과 상관없다

// 특약: 이미 있는 갈고리에만 얹는다
//   say  새 곡 회의에 늘 들어간다(musSay) · 내가 낸 컨셉이 받아들여질 가능성 +25%p (band_meet · band_cb의 d.p)
//   prod 회사가 만드는 새 곡 완성도 +3 (musAlbStart)
//   live 단독 공연 · 지방 투어 이야기가 1년이 아니라 여덟 달 뒤에 다시 나온다 (idolev.js bandLiveGap · bandTourGap)
const BAND_SPEC = {
  say: { n: '음악은 우리가 정한다', ask: '특약: 음악은 우리가 정하게 해 달라고 한다', h: '새 곡 회의에 늘 들어가고, 우리가 낸 컨셉이 더 잘 통한다' },
  prod: { n: '제작비를 더 쓴다', ask: '특약: 새 곡 제작비를 더 써 달라고 한다', h: '회사가 만드는 새 곡이 조금 더 잘 나온다' },
  live: { n: '공연을 더 자주 잡는다', ask: '특약: 공연을 더 자주 잡아 달라고 한다', h: '단독 공연과 지방 투어 이야기가 더 자주 나온다' },
};
const BAND_SPEC_SAY = 0.25, BAND_SPEC_PROD = 3, BAND_SPEC_GAP = 8;
function bandSpec(t, k) { return !!t && t.st === 'signed' && t.spec === k; }
function bandC0(t) { return { f: t.b.f, rel: t.rel || 0, best: 0, top: -1 }; }
// 계약이 끝나 이야기가 오가는 중인가
function bandRnOn(s) { const t = s.tracks.band; return !!t && !!t.b && t.st === 'signed' && (t.cm || 0) >= (t.contract || 0); }
// 지난 계약 기간의 성과
function bandCtrPerf(s, t) {
  const c = t.c0, by = `「${t.b.name}」`, a0 = Math.floor((s.t - (t.cm || 0)) / 12);
  const W = (s.works || []).filter(w => w.by === by && w.a >= a0);
  let best = c ? c.best || 0 : 0, top = c && c.top != null ? c.top : -1;
  if (!c) for (const w of W) {
    if (w.type === '밴드 싱글' && w.card && w.card.peak && (!best || w.card.peak < best)) best = w.card.peak;
    if (w.type === '단독 공연') top = Math.max(top, SOLO_VENUE.findIndex(V => V.n === w.title));
  }
  return { f0: c ? c.f : null, rel: c ? Math.max(0, (t.rel || 0) - (c.rel || 0)) : W.filter(w => w.type === '밴드 싱글').length, best, top };
}
// 회사가 이 밴드를 얼마나 붙잡고 싶은가 (숨은 값). 0이 '회사 크기에 걸맞은 밴드'
//   밴드 팬이 회사 크기의 기대(소형 4천 · 중형 2만 5천 · 대형 12만 5천 명)의 몇 배인가(자릿수) + 계약 동안 팬이 는 만큼 + 차트 성적(10위 안 +0.35 · 50위 안 +0.15 · 차트에 든 곡이 없으면 -0.2) - 요즘 연달아 흥행 실패 0.2
const BAND_RN_EXP = [3.4, 3.6, 4.4, 5.1];
function bandRnVal(s, t) {
  const f = t.b.f, P = bandCtrPerf(s, t);
  let v = Math.log10(1 + f) - (BAND_RN_EXP[t.tier] || 3.6);
  if (P.f0 != null) v += U.clamp(Math.log10((1 + f) / (1 + P.f0)), -0.5, 1) * 0.4;
  v += P.best ? (P.best <= 10 ? 0.35 : P.best <= 50 ? 0.15 : 0) : -0.2;
  if ((t.relFlops || 0) >= 2) v -= 0.2;
  return v;
}
function bandRnTop(f) { return f >= 1.5e5 ? 3 : f >= 2e4 ? 2 : f >= 4000 ? 1 : 0; }
// 계약금 (내 몫): 첫 계약의 영입 제안(scoutOffer — 팬 한 명에 15~45원 + 회사 크기 한 단계에 800만 원)과 같은 크기로 맞춘다. 재계약이 첫 계약보다 적으면 이상하다
//   지금 회사의 재계약: (팬 × 15~30원 + 회사 크기 × 800만 원) × 붙잡고 싶은 만큼(0.3~1.5배 — 0.6 + v × 0.5). 알아보다 들켰으면 0.6배
//   일찍 도장: (팬 × 20원 + 회사 크기 × 800만 원) × 붙잡고 싶은 만큼 × 0.8 (확실한 대신 조금 적다)
//   다른 회사의 제안: 팬 × 15~45원 + 그 회사 크기 × 800만 원 (영입 제안과 같은 식)
//   재 본 것(팬 10만 명 · 소형 회사 · 회사가 꽤 붙잡고 싶어 할 때): 재계약 1,240만~1,420만 원 · 일찍 도장 1,040만 원 · 다른 소형 회사 950만~1,250만 원 · 다른 중형 회사 1,750만~2,040만 원 (예전 값은 310만~380만 · 620만~990만 원이었다)
const BAND_RN_PER = 800e4;
function bandRnBonus(t, v, lo, hi, k = 1) { return Math.round((t.b.f * U.fl(lo, hi) + t.tier * BAND_RN_PER) * U.clamp(0.6 + v * 0.5, 0.3, 1.5) * k / 1e5) * 1e5; }
// 회사가 내미는 재계약 조건. 성적이 많이 모자라면 아예 제안하지 않는다 (v -0.7이면 24% · -1이면 48% · -1.4부터 80%)
//   회사 몫: 아주 잘됐으면 -15%p · 잘됐으면 -10%p · 무난하면 -5%p · 조금 모자라면 그대로 · 많이 모자라면 +5%p (계약금도 없다). 다른 회사를 알아보다 들켰으면 5%p 더 나쁘고 계약금은 0.6배
function bandRnOffer(s, t, v) {
  if (U.chance(U.clamp((-0.4 - v) * 0.8, 0, 0.8))) return null;
  const d = (v >= 0.8 ? -0.15 : v >= 0.3 ? -0.1 : v >= -0.1 ? -0.05 : v >= -0.4 ? 0 : 0.05) + (t.rn === 'caught' ? 0.05 : 0);
  // v260: 계약 뒤 밴드가 커진 만큼(bandSizeCut 지금 − 계약 때) 지금 회사도 회사 몫을 깎아 준다 — 다른 회사 제안(bandRnAlts)이 큰 밴드에 깎아 주는 것과 맞춘다 (켄고 검수: 안 그러면 남는 쪽이 늘 손해). 계약 때 기록(t.c0)이 없는 예전 세이브는 없음
  const P = bandCtrPerf(s, t), g = P.f0 != null ? Math.max(0, bandSizeCut(t.b.f) - bandSizeCut(P.f0)) : 0;
  const cut = Math.round(U.clamp(t.cut + d - g, Math.min(t.cut, g > 0 ? 0.2 : 0.25), 0.75) * 100) / 100;
  const bonus = v < -0.4 ? 0 : bandRnBonus(t, v, 15, 30, t.rn === 'caught' ? 0.6 : 1);
  return { ag: t.ag, cut, bonus, months: v >= 0.3 ? 48 : v >= -0.4 ? 36 : 24 };
}
// 다른 회사의 제안 (0~2곳): 밴드 팬에 걸맞은 크기까지, 지금 회사보다 한 단계 작은 곳부터. 잘된 밴드일수록 · 미리 알아봤으면(t.rn 'look' · 'caught') 더 잘 온다
function bandRnAlts(s, t, v) {
  const top = bandRnTop(t.b.f), look = t.rn === 'look' || t.rn === 'caught', out = [];
  let pool = musicAgencies().filter(a => a.mkt === 'kr' && !a.soloOnly && a.id !== t.ag && a.tier <= top && a.tier >= t.tier - 1 && !agCut(s, a.id) && langOK(s, a));
  const p = U.clamp(0.2 + v * 0.35 + (look ? 0.4 : 0), 0.03, 0.95);
  for (let i = 0; i < 2 && pool.length; i++) {
    if (!U.chance(i ? p * 0.45 : p)) break;
    const a = U.wpick(pool, x => x.tier > t.tier ? 3 : x.tier === t.tier ? 2 : 1);
    pool = pool.filter(x => x !== a);
    out.push({ ag: a.id, bonus: Math.round((t.b.f * U.fl(15, 45) + a.tier * BAND_RN_PER) / 1e5) * 1e5, cut: Math.round(U.clamp(a.cut - (top - a.tier) * 0.05 - (v >= 0.8 ? 0.05 : 0) - bandSizeCut(t.b.f), 0.2, 0.7) * 100) / 100, months: U.pick([36, 48, 60]) + coLongC(a) }); // v260: 큰 밴드에는 회사 몫을 깎아 준다 (bandSizeCut — 첫 영입 제안과 같은 할인)
  }
  return out;
}
// 멤버 한 명의 마음: 남고 싶다(stay) · 더 큰 회사로(big) · 인디로(indie) · 그만두고 싶다(quit). 숨은 마음(포부 · 충성) · 나와의 사이 · 실제로 번 돈 · 성적 · 나이 · 가족으로 바람마다 점수를 내고 가장 높은 것을 고른다 (v259 — 아래 bandRnWish. 예전에는 무게를 주고 주사위로 뽑았다)
//   strong: 그 마음이 다른 마음보다 훨씬 클 때 (마음을 굳혔다). why: 까닭. say: 창에 보일 말
//   한 창에서 같은 말이 겹치지 않게, 까닭마다 말을 네 가지 둔다 (밴드 멤버는 나를 빼고 많아야 넷). 한 번 정한 말은 wish에 담아 두어 창을 다시 열어도 그 멤버는 같은 말을 한다
//   말은 만료 창에서 한 줄에 들어오게 짧게 쓴다 (따옴표는 보여 줄 때 붙인다)
const BAND_WISH = {
  stay: { n: '남고 싶어 한다',
    bond: ['여기까지 같이 왔잖아. 난 이대로가 좋아.', '우리끼리면 어디든 괜찮아. 그냥 남자.', '네가 있는 팀이면 돼. 굳이 안 옮겨도.', '다 같이 있는 지금이 좋아. 바꾸지 말자.'],
    good: ['잘되고 있는데 굳이 판을 흔들어야 해?', '지금 흐름 좋잖아. 깨고 싶지 않아.', '회사랑 손발이 이제 맞기 시작했어.', '여기서 한 곡만 더 내 보자. 느낌이 좋아.'],
    safe: ['새 회사에서 처음부터 다시는 자신 없어.', '옮긴다고 더 나아진다는 보장이 없잖아.', '익숙한 데가 낫지. 모험은 하기 싫어.', '여기 사람들은 그래도 우리를 알잖아.'],
    // v259: 벌이가 넉넉해서(pay) · 식구가 있어서(home)
    pay: ['정산이 이만큼 나오는데 왜 옮겨.', '요즘처럼 벌어 본 적이 없어. 이대로 가자.', '통장 볼 맛이 나는데 굳이 바꿀 까닭이 없지.', '벌이가 괜찮잖아. 괜히 흔들지 말자.'],
    home: ['식구가 있으니 안정된 게 제일이야.', '집에서도 지금이 좋대. 옮기면 불안해해.', '이제 나 혼자 몸이 아니잖아. 모험은 못 해.', '가족을 생각하면 익숙한 데가 나아.'] },
  big: { n: '더 큰 회사로 가고 싶어 한다',
    amb: ['더 큰 무대에 서 보고 싶어. 지금이 기회야.', '우리 이름이면 큰 회사도 받아 줄 거야.', '여기서 멈추긴 아까워. 더 위로 가자.', '판을 키울 때야. 작은 물에선 못 커.'],
    fans: ['팬이 이만큼 늘었어. 회사도 맞춰 가야지.', '이 회사 힘으로는 여기까지인 것 같아.', '홍보가 팬 느는 속도를 못 따라오잖아.', '더 큰 데서 밀어 주면 훨씬 멀리 가.'],
    // v259: 벌이가 바라는 만큼 안 돼서(pay)
    pay: ['이 벌이로는 모자라. 더 큰 데로 가야 해.', '큰 회사면 정산도 달라질 거야.', '더 벌 수 있는 판으로 옮기자.', '우리 값어치를 제대로 쳐 주는 데로 가자.'] },
  indie: { n: '인디로 돌아가고 싶어 한다',
    pay: ['정산서 볼 때마다 힘이 빠져.', '빚만 갚다 끝나겠어. 우리끼리 하자.', '버는 족족 회사로 가잖아. 이게 맞아?', '우리끼리 하던 때가 차라리 나았어.'],
    bad: ['회사에 있어도 달라진 게 없잖아.', '이럴 거면 우리 손으로 하는 게 낫지.', '회사가 해 준 게 뭔지 잘 모르겠어.', '성적도 안 나오는데 왜 묶여 있어야 해?'],
    free: ['눈치 안 보고 하고 싶은 음악을 할래.', '곡마다 허락받는 거 이제 지쳤어.', '우리 색깔대로 가자. 회사 없이도 돼.', '작아도 우리 마음대로 하는 무대가 좋아.'] },
  quit: { n: '밴드를 그만두고 싶어 한다',
    age: ['나이도 있고, 다른 일을 알아봐야겠어.', '언제까지 이럴 순 없잖아. 나도 살아야지.', '집에서도 이제 그만하라고 해.', '더 늦기 전에 다른 길을 찾고 싶어.'],
    rel: ['요즘은 합주실 오는 게 즐겁지 않아.', '우리 예전 같지 않잖아. 너도 알잖아.', '같이 있는 게 불편해진 지 좀 됐어.', '이 팀에 내 자리가 있는지 모르겠어.'],
    tired: ['많이 지쳤어. 이번 계약까지만 할게.', '좀 쉬고 싶어. 음악이 싫어질 것 같아.', '무대에 서도 예전처럼 설레지 않아.', '몇 년을 쉬지 않고 달렸잖아. 이제 멈출래.'],
    // v259: 벌이가 생활이 안 돼서(live)
    live: ['이 벌이로는 생활이 안 돼.', '통장을 보면 더는 못 버티겠어.', '음악만으로는 먹고살 수가 없어. 미안해.', '집에 가져다줄 돈이 없어. 다른 일을 해야겠어.'] },
};
// 그 마음 · 까닭의 말 가운데 이 창에서 아직 아무도 하지 않은 것을 고른다 (used: 이미 나온 말들 — 고른 말을 여기에 더한다). 다 나왔으면 같은 마음의 다른 까닭에서
function bandWishPick(k, why, used) {
  const B = BAND_WISH[k] || BAND_WISH.stay, own = B[why] || [], all = Object.keys(B).filter(x => x !== 'n').reduce((a, x) => a.concat(B[x]), []);
  const free = own.filter(x => !used.includes(x)), rest = all.filter(x => !used.includes(x));
  const say = free.length ? U.pick(free) : rest.length ? U.pick(rest) : U.pick(own.length ? own : all);
  used.push(say);
  return say;
}
// 말이 아직 없는 마음(이 값을 넣기 전에 만들어진 것)에 말을 채운다
function bandWishFill(W) { const used = Object.keys(W).map(id => W[id].say).filter(Boolean); for (const id in W) if (!W[id].say) W[id].say = bandWishPick(W[id].k, W[id].why, used); return W; }
// v259 (사용자: "사람 마음은 바뀔 수 있는 거니까 그럴 수 있는데 그게 완전 무작위는 아니었으면 좋겠음"): 예전에는 무게를 제곱해 주사위로 뽑아서, 같은 회사에서 잘되고 있는데도 재계약 때마다 바람이 까닭 없이 바뀌었다
//   이제 바람마다 점수를 내고 가장 높은 것을 고른다. 점수 = 그 사람의 숨은 마음(포부 · 충성 — person.js pAmb · pLoy, 거의 평생 그대로) + 지금 처지(실제로 번 돈 · 나이 · 가족 · 밴드 성적 · 회사 몫과 빚 · 나와의 사이 · 슬럼프)
//   주사위는 작게 (사람마다 늘 같은 기울기 BAND_WISH_LEAN + 그때그때의 흔들림 BAND_WISH_NOISE — 점수가 비슷할 때만 갈린다). 지난 재계약 때의 바람(m.rnLast)은 같은 회사에 있고 처지가 크게 달라지지 않았으면 그대로 가는 쪽으로 (BAND_WISH_KEEP — 처지가 달라진 만큼 줄어든다)
//   까닭(why)은 고른 바람의 점수를 가장 크게 올린 것이다 → 말(say)이 실제 까닭과 맞는다
//   재 본 것 ① SIMC 밴드 240명, 52세까지 — 재계약 이야기 · 만료 1,410번, 멤버 바람 5,640개를 예전 식과 새 식에 같은 처지로 물음:
//       같은 회사에서 다음 재계약 때 바람이 바뀐 비율 52% → 2%. 바뀐 까닭 — 벌이가 크게 달라짐 70% · 밴드 성적 15% · 식구(결혼 · 아이) 12% · 나와의 사이 4%
//       바람 비율 (봇의 밴드는 거의 다 회사보다 훨씬 커졌고 나와 사이가 100이다): 예전 남기 50% · 큰 회사 45% · 그만두기 4% · 인디 1% → 지금 남기 78% · 큰 회사 22%
//       포부 15 이상은 93%가 큰 회사 · 5 이하는 모두 남기 / 충성 15 이상은 93%가 남기 · 5 이하는 65%가 큰 회사
//     ② 처지를 정해 놓고 사람 400명씩 (예전 → 지금): 안 풀리는 밴드(성적 부진 · 갚을 비용 · 회사 몫 60%) 20대 중반 — 인디 43% → 73% / 같은 밴드 30대 후반 기혼 — 인디 33% → 46% · 그만두기 28% → 20%
//       그저 그런 밴드 30세 — 남기 89% → 96% / 나와 사이가 30이면 남기 65% → 50% · 큰 회사 11% → 23% · 그만두기 20% → 20% / 회사보다 훨씬 커진 밴드(사이 70) — 큰 회사 28% → 13%, 사이 95면 21% → 3%
//       큰 회사의 잘 버는 42세 기혼 — 그만두기 15% → 0% (까닭 없이 그만두지 않는다) / 한물간 밴드 46세(성적 부진 · 정산 한 달 120만 원) — 그만두기 34% → 72%
//     ③ 같은 사람이 같은 회사에서 네 번 재계약 (처지는 조금씩만 흔들림): 바뀐 비율 37~49% → 0%. 밴드가 번마다 크게 커지면 39% → 6%
const BAND_WISH_NOISE = 0.1, BAND_WISH_LEAN = 0.25, BAND_WISH_KEEP = 0.7;
// 바람을 정할 때 본 그 멤버의 처지 (바람과 함께 남겨 두었다가 다음 재계약 때 얼마나 달라졌는지 견준다)
//   r: 최근 1년에 실제로 받은 정산의 한 달 평균 ÷ 바라는 벌이. 바라는 벌이 = 또래 직장인 월급(300만 원 × 경력 몫) × 식구(결혼 +15% · 아이 +25%) × 포부(보통을 넘는 만큼 — 포부 20이면 1.5배)
//      정산을 받기 시작한 지 반년이 안 됐으면(새 멤버 · 기록이 없는 예전 세이브) 1로 본다 (모자라지도 넉넉하지도 않다)
//   v: 회사가 붙잡고 싶은 정도(bandRnVal — 밴드 성적) · aff: 나와의 사이 · fam: 결혼 1 + 아이 2
function bandWishSit(s, t, m, v) {
  const a = pAge(s, m), wed = pWed(s, m), kid = pKid(s, m), e = ernRoll(s, m), n = e ? U.clamp(s.t - e.t0 + 1, 1, 12) : 0;
  const need = 300e4 * U.clamp(0.84 + (a - 24) * 0.02, 0.84, 1.16) * (1 + (wed ? 0.15 : 0) + (kid ? 0.25 : 0)) * (1 + 0.5 * Math.max(0, (pAmb(s, m) - 10) / 10));
  return { r: n >= 6 ? Math.round(ern12(s, m) / n / need * 100) / 100 : 1, v: Math.round(v * 100) / 100, aff: Math.round(m.aff), fam: (wed ? 1 : 0) + (kid ? 2 : 0) };
}
// 처지가 지난번과 얼마나 달라졌나 (0 = 그대로 · 1 이상 = 아주 다르다): 밴드 성적 0.8 · 사이 30 · 벌이 2.8배가 저마다 1 (벌이는 바라는 벌이의 4배까지만 견준다 — 그 위로는 더 벌어도 마음이 달라지지 않는다), 식구가 달라졌으면 0.5
function bandWishChg(a, b) { return !a || !b ? 1 : Math.abs(a.v - b.v) / 0.8 + Math.abs(a.aff - b.aff) / 30 + Math.abs(Math.log2((Math.min(4, a.r) + 0.2) / (Math.min(4, b.r) + 0.2))) / 1.5 + (a.fam !== b.fam ? 0.5 : 0); }
// 바람마다 점수를 올리는 것들 (까닭 이름: 점수). 바탕 점수 — 남기 1.6 · 큰 회사 0.4 · 인디 0.3 · 그만두기 0.1(충성이 낮을수록 조금 더)
function bandWishParts(s, t, m, v, sit) {
  const a = pAge(s, m), tr = m.trait, A = (pAmb(s, m) - 10) / 10, L = (pLoy(s, m) - 10) / 10, r = sit.r, wed = sit.fam & 1, kid = sit.fam & 2;
  return {
    // 남기: 나와의 사이(45면 +0.3 · 60이면 +0.6 · 80이면 +1.0, 45 아래로는 더 가파르게 깎인다 — 30이면 -0.4 · 10이면 -1.3) · 충성(1이면 -0.7 · 20이면 +0.8) · 밴드가 잘되고 있음 · 벌이가 넉넉함(바라는 벌이의 2배면 +0.3 · 4배부터 +0.6) · 식구가 있고 벌이가 모자라지 않음
    stay: { bond: m.aff / 50 - 0.6 - Math.max(0, 45 - m.aff) / 40, safe: 0.8 * L, good: v > 0 ? 0.5 + Math.min(0.3, v * 0.3) : 0, pay: r >= 1 ? Math.min(0.6, 0.3 * Math.log2(r)) : 0, home: r >= 0.8 ? (wed ? 0.15 : 0) + (kid ? 0.25 : 0) : 0 },
    // 큰 회사: 포부(15면 +1.0 · 20이면 +2.0, 보통 아래면 깎인다) · 밴드가 회사보다 커짐(v 0.25면 +1.0 · 0.5면 +1.5 · 1이면 +2.2 · 2면 +3.3 — 회사보다 한참 커진 뒤로는 더디게 오른다. 사이가 가깝고 벌이가 넉넉한 멤버는 포부가 커야 이 점수가 남기를 넘는다) · 포부는 있는데 벌이가 모자람
    big: { amb: 2 * A, fans: 2.2 * Math.pow(Math.max(0, v), 0.6), pay: r < 0.8 && A > 0 ? 0.4 : 0 },
    // 인디: 갚을 비용 · 회사 몫이 큼 · 그런데 벌이도 적음 / 성적이 안 나옴 / 제 뜻대로 하고 싶은 성격 · 낮은 충성
    indie: { pay: (t.debt > 0 ? 0.8 : 0) + (t.cut >= 0.55 ? 0.4 : 0) + (r < 0.6 && t.cut >= 0.4 ? 0.3 : 0), bad: v < -0.3 ? 0.5 + ((t.relFlops || 0) >= 2 ? 0.2 : 0) : 0, free: (tr === 'quirky' ? 0.8 : ['sensitive', 'blunt'].includes(tr) ? 0.4 : 0) + Math.max(0, -L) * 0.5 },
    // 그만두기: 나이(30세부터 한 살에 +0.15, 37세 +1.2, 41세부터 한 살에 +0.08씩 더 — 벌이가 넉넉하면 0.7배 · 아주 넉넉하면 0.4배) · 나와 사이가 나쁨(35 아래 — 나쁠수록 더: 30이면 +0.9 · 10이면 +1.4) · 슬럼프와 성적 부진 · 벌이가 생활이 안 됨(식구가 있거나 서른둘이 넘었을 때)
    quit: { age: (U.clamp((a - 29) * 0.15, 0, 1.2) + Math.max(0, a - 40) * 0.08) * (r >= 1.5 ? 0.4 : r >= 1 ? 0.7 : 1), rel: m.aff < 35 ? 0.8 + (35 - m.aff) / 35 * 0.8 : 0, tired: ((m.slumpT || 0) > s.t ? 0.5 : 0) + (v < -0.5 ? 0.6 : 0), live: r < 0.6 && (wed || kid || a >= 32) ? 0.5 + (kid ? 0.3 : 0) : 0 },
    base: { stay: 1.6, big: 0.4, indie: 0.3, quit: 0.1 - 0.4 * L },
  };
}
const BAND_WISH_DEF = { stay: 'safe', big: 'fans', indie: 'free', quit: 'tired' };
function bandRnWish(s, t, m, v, upOK, used = []) {
  const sit = bandWishSit(s, t, m, v), P = bandWishParts(s, t, m, v, sit), W = {}, last = m.rnLast;
  for (const k of ['stay', 'big', 'indie', 'quit']) W[k] = Math.max(0, P.base[k] + Object.values(P[k]).reduce((x, y) => x + y, 0));
  if (!upOK) W.big = 0;
  // 지난 바람: 같은 회사에 그대로 있고 처지가 비슷하면 그 바람 쪽으로
  if (last && last.ag === t.ag && W[last.k] > 0) W[last.k] += BAND_WISH_KEEP * Math.max(0, 1 - bandWishChg(sit, last.sit));
  // 주사위: 그 사람이 본디 기우는 쪽(id에서 나온다 — 늘 같다) ±BAND_WISH_LEAN + 그때그때의 흔들림 ±BAND_WISH_NOISE
  const L = Object.keys(W).filter(k => W[k] > 0), N = {}, rs = seedRnd(idSeed(m.id) ^ 0x77a1);
  for (const k of ['stay', 'big', 'indie', 'quit']) { const lean = (rs() * 2 - 1) * BAND_WISH_LEAN; if (W[k] > 0) N[k] = W[k] + lean + U.fl(-BAND_WISH_NOISE, BAND_WISH_NOISE); }
  const k = L.reduce((b, x) => N[x] > N[b] ? x : b, L[0]);
  const rest = Math.max(0.01, ...L.filter(x => x !== k).map(x => W[x]));
  // 까닭: 고른 바람의 점수를 가장 크게 올린 것 (올린 것이 없으면 그 바람의 기본 까닭)
  const why = Object.keys(P[k]).reduce((b, x) => P[k][x] > (b ? P[k][b] : 0.05) ? x : b, '') || BAND_WISH_DEF[k];
  return { k, strong: W[k] >= rest * 1.5 ? 1 : 0, why, say: bandWishPick(k, why, used), sit };
}
function bandWishSay(w) { if (w.say) return w.say; const B = BAND_WISH[w.k] || BAND_WISH.stay; return (B[w.why] || B[Object.keys(B)[1]])[0]; }
// 멤버들의 마음 줄 (detail: 마음을 얼마나 굳혔는지도 — 미리 상의했을 때)
function bandWishLines(s, t, W, detail) {
  return bandMembers(s, t).filter(m => W[m.id]).map(m => { const w = W[m.id], B = BAND_WISH[w.k] || BAND_WISH.stay; return `· ${partN(t.b.part[m.id])} ${m.name} — "${bandWishSay(w)}" (${B.n}${detail ? (w.strong ? ' · 마음을 굳혔다' : ' · 아직 흔들린다') : ''})`; }).join('\n');
}
// 뜻이 달라 나가겠다는 멤버의 말 (band_rn_mem). 한 번에 여러 명이 나가겠다고 해도 창마다 말이 다르게 (d.li)
const BAND_LEAVE_SAY = {
  big: ['나는 더 큰 데서 해 보고 싶었어. 이대로는 같이 못 갈 것 같아.', '여기 남을 거면 나는 빠질게. 더 큰 무대를 찾아볼래.', '기회가 왔는데 그냥 보내는 건 못 하겠어. 나는 따로 가 볼게.'],
  indie: ['회사 밑에서 하는 음악은 여기까지만 할래. 나는 나가서 내 음악을 할게.', '또 몇 년을 묶이는 건 못 하겠어. 미안하지만 나는 여기까지야.', '계약서에 또 도장 찍을 자신이 없어. 나는 혼자라도 인디로 갈게.'],
  stay: ['나는 {old}에 남고 싶었어. 다시 시작할 자신이 없어.', '{old} 없이 하는 건 생각해 본 적이 없어. 나는 여기서 내릴게.', '나는 {old} 사람들이 좋았어. 낯선 데서 또 버틸 힘이 없어.'],
};
// 만료 창의 내용 (한 번 정하면 그대로)
function bandRnw(s, t) {
  let R = t.rnw;
  if (R && R.ag === t.ag) { bandWishFill(R.wish || {}); return R; }
  const v = bandRnVal(s, t), alts = bandRnAlts(s, t, v);
  const upOK = bandRnTop(t.b.f) > t.tier || alts.some(a => AG[a.ag].tier > t.tier);
  const W0 = t.rnW && t.rnW.ag === t.ag ? bandWishFill(t.rnW.w || {}) : {}, wish = {}, used = Object.keys(W0).map(id => W0[id].say);
  for (const m of bandMembers(s, t)) wish[m.id] = W0[m.id] || bandRnWish(s, t, m, v, upOK, used);
  R = t.rnw = { ag: t.ag, v, offer: bandRnOffer(s, t, v), alts, wish, heard: t.rn === 'talk' ? 1 : 0, perf: bandCtrPerf(s, t) };
  return R;
}
// 만료 창의 제안 한 줄. 협상에서 받아 낸 뒤 내려놓은 조건(o.keep)이 있으면 그 조건(몫 · 기간 · 계약금 · 특약)으로 보여 준다 (own: 지금 회사 — 몫이 어떻게 바뀌는지도)
function bandRnTerms(t, o, own) {
  const k = o.keep || o, sp = o.keep && o.keep.spec && BAND_SPEC[o.keep.spec];
  return `${k.bonus ? `계약금 ${fmtWon(k.bonus)} · ` : ''}회사 몫 ${own ? (k.cut === t.cut ? `${pctN(t.cut)} 그대로` : `${pctN(t.cut)} → ${pctN(k.cut)}`) : pctN(k.cut)} · ${yrs(k.months)}${sp ? ` · 특약 — ${sp.n}` : ''}${o.keep && o.keep.chg ? ' (협상해서 바꾼 조건)' : ''}`;
}
// 조건 협상을 연다 (own: 지금 회사와의 재계약). 한 번 내려놓았던 협상은 요구했던 것 · 바뀐 조건 그대로 이어진다 (o.keep)
//   협상력: 회사가 붙잡고 싶을수록 높다. 끝까지 따지기로 했으면 +0.2 · 다른 제안을 쥐고 있으면 +0.1 · 알아보다 들켰으면 -0.1
function bandRnNego(s, t, o, own) {
  const R = bandRnw(s, t), ag = AG[o.ag];
  const lev = own ? U.clamp(0.3 + R.v * 0.25 + (t.rn === 'hold' ? 0.2 : 0) + (R.alts.length ? 0.1 : 0) - (t.rn === 'caught' ? 0.1 : 0), 0.05, 0.85) : U.clamp(0.3 + R.v * 0.2 + (R.offer ? 0.1 : 0), 0.1, 0.8);
  return startNego(s, Object.assign({ kind: 'band', rnw: 1, renew: !!own, noJob: true, ag: o.ag, agN: ag.n, months: o.months, cut: o.cut, bonus: o.bonus || 0, lev }, o.keep || {}));
}
function bandRnFind(t, d) { const R = t.rnw; return !R ? null : d.ag === t.ag ? R.offer : (R.alts || []).find(a => a.ag === d.ag) || null; }
// 협상을 내려놓았다 → 만료 창으로 돌아간다
function bandRnBack(s, d) {
  const t = s.tracks.band, o = bandRnOn(s) ? bandRnFind(t, d) : null;
  if (o) o.keep = { months: d.months, cut: d.cut, bonus: d.bonus, spec: d.spec, tried: d.tried, orig: d.orig, chg: d.chg };
  if (bandRnOn(s)) queueEv(s, 'band_contract', 0, {});
  return `${d.agN}의 조건은 일단 내려놓았다.`;
}
// 회사가 제안을 거둬들였다 → 그 제안만 사라진 채 만료 창으로 돌아간다
function bandRnLost(s, d) {
  const t = s.tracks.band, own = d.ag === t.ag;
  if (bandRnOn(s)) { const R = bandRnw(s, t); if (own) { R.offer = null; R.lost = 1; } else R.alts = (R.alts || []).filter(a => a.ag !== d.ag); queueEv(s, 'band_contract', 0, {}); }
  return `${d.agN}에서 ${own ? '재계약' : '영입'} 이야기를 없던 일로 하자고 했다.` + fx(s, { stress: 5 });
}
// 정한 뒤 멤버들: got — 'stay' 재계약 · 'up' 더 큰 회사로 옮김 · 'move' 비슷하거나 작은 회사로 옮김 · 'indie' 인디로
//   바람대로 됐으면 사이 +3. 아니면 사이가 내려간다 (마음을 굳혔으면 -12 · 흔들리던 마음이면 -7. 남고 싶었는데 회사만 옮겼거나, 큰 회사를 바랐는데 비슷한 회사로 옮겼으면 절반. 미리 상의했으면 0.6배)
//   마음을 굳혔는데 뜻과 다르게 됐고 사이까지 낮으면(40 아래) 나가겠다고 한다. 그만두고 싶어 하던 멤버는 어떻게 정하든 이야기를 꺼낸다
function bandRnAfter(s, t, got, oldN) {
  const R = t.rnw, W = (R && R.wish) || {}, heard = !!(R && R.heard), sad = [], li = {};
  for (const m of bandMembers(s, t)) {
    const w = W[m.id]; if (!w) continue;
    // v259: 이번 바람과 그때의 처지를 그 사람에게 남긴다 (다음 재계약 때 bandRnWish가 본다 — ag는 바람을 품었을 때의 회사)
    m.rnLast = { k: w.k, ag: R ? R.ag : null, t: s.t, sit: w.sit || null };
    if (w.k === 'quit') { queueEv(s, 'band_rn_mem', 0, { id: m.id, k: 'quit', why: w.why, say: bandWishSay(w) }, true); continue; }
    const ok = w.k === 'stay' ? got === 'stay' : w.k === 'big' ? got === 'up' : got === 'indie';
    if (ok) { bond(s, m, 3); continue; }
    const half = (w.k === 'stay' && (got === 'up' || got === 'move')) || (w.k === 'big' && got === 'move');
    bond(s, m, -(w.strong ? 12 : 7) * (half ? 0.5 : 1) * (heard ? 0.6 : 1));
    if (w.strong && !half && m.aff < 40) { queueEv(s, 'band_rn_mem', 0, { id: m.id, k: w.k, old: oldN || '', li: li[w.k] || 0 }, true); li[w.k] = (li[w.k] || 0) + 1; }
    else sad.push(m.name);
  }
  t.rn = null; t.rnw = null; t.rnW = null;
  return sad.length ? ` ${josa(sad.join(' · '), '은는')} 서운한 눈치다.` : '';
}
// 도장을 찍었다 (재계약 또는 다른 회사로). 옮기면 옛 회사에 남은 빚은 사라진다 (인디로 나올 때와 같다 — signBand가 0으로)
function bandRnSign(s, d) {
  const t = s.tracks.band, own = d.ag === t.ag, old = { ag: t.ag, n: t.agN, tier: t.tier, cut: t.cut };
  let r;
  if (own) {
    t.cm = 0; t.contract = d.months; t.cut = d.cut;
    milestone(s, `${age(s)}세에 밴드 ${josa(`「${t.b.name}」`, '이가')} ${josa(t.agN, '과와')} 재계약했다.`);
    r = `${josa(t.agN, '과와')} 재계약했다. 회사 몫 ${pctN(old.cut)} → ${pctN(d.cut)}, 계약 ${ymLater(s, d.months)}까지.`;
  } else {
    t.hist.push(`${old.n} (계약 만료 · 이적)`); t.exAg = old.ag;
    const R = t.rnw; // signBand가 재계약 값(t.rnw)을 비운다 — 멤버들의 마음은 bandRnAfter까지 들고 간다
    r = `${josa(old.n, '을를')} 떠났다. ` + signBand(s, d);
    t.rnw = R;
  }
  if (d.bonus) { earn(s, d.bonus, own ? '재계약 계약금' : '전속 계약금', 'band'); bandMatesEarn(s, t, d.bonus); r += ` 계약금 ${fmtWon(d.bonus)}을 받았다.`; }
  t.spec = d.spec && BAND_SPEC[d.spec] ? d.spec : null;
  if (t.spec) r += ` 특약 — ${BAND_SPEC[t.spec].n}.`;
  t.c0 = bandC0(t);
  return r + bandRnAfter(s, t, own ? 'stay' : AG[d.ag].tier > old.tier ? 'up' : 'move', old.n);
}
function bandRnIndie(s, t) {
  const ag = t.agN;
  t.hist.push(`${ag} (계약 만료)`);
  t.exAg = t.ag; t.st = 'indie'; t.ag = null; t.agN = ''; t.tier = 0; t.cut = 0; t.debt = 0; t.subSong = t.subLyr = false; t.spec = null; t.c0 = null;
  return `${josa(ag, '을를')} 나와 다시 인디 밴드가 됐다.` + bandRnAfter(s, t, 'indie', ag);
}
// ① 만료 반년 전: 회사가 먼저 말을 꺼낸다 (성적이 많이 모자란 밴드에게는 꺼내지 않는다 — CAREERS.band.monthly)
E({
  id: 'band_renego', cat: '밴드', title: '재계약 이야기', tag: 'career', bg: 'meeting',
  cond: s => { const t = s.tracks.band; return t.st === 'signed' && !!t.b && !t.rn && (t.cm || 0) < (t.contract || 0); },
  init(s, d) {
    const t = s.tracks.band, b = agBoss(s, t.ag), v = bandRnVal(s, t);
    meetAt(s, b, `${t.agN} 대표`, 'band'); d.b = b.id;
    d.cut = Math.round(Math.max(Math.min(t.cut, 0.25), t.cut - 0.05) * 100) / 100;
    d.bonus = bandRnBonus(t, v, 20, 20, 0.8);
    // 들킬 가능성: 사람을 잘 읽고 말을 잘할수록 낮다 (통찰력 · 전달력 50이면 33% · 둘 다 90이면 18%)
    d.pc = U.clamp(0.52 - 0.3 * Math.pow(me(s).tal.insight / 100, 2) - 0.12 * Math.pow(me(s).tal.verbal / 100, 2), 0.12, 0.55);
  },
  text: (s, d) => { const t = s.tracks.band, b = s.people[d.b]; return `${josa(t.agN, '과와')}의 계약이 끝나기까지 반년. 대표 ${josa(b ? b.name : '', '이가')} 멤버들을 회의실로 불러 재계약 이야기를 꺼냈다. "다음도 우리랑 같이 가자."\n\n밴드 팬 ${fmtFans(t.b.f)} · 지금 회사 몫 ${pctN(t.cut)}${t.debt > 0 ? ` · 갚을 비용 ${fmtWon(t.debt)}` : ''}\n\n멤버들이 내 얼굴을 본다.`; },
  ch: (s, d) => {
    const t = s.tracks.band, b = s.people[d.b];
    return [
      { t: '일찍 도장을 찍는다', h: `계약금 ${fmtWon(d.bonus)} · 회사 몫 ${pctN(t.cut)} → ${pctN(d.cut)} · 지금 계약이 끝난 뒤로 4년 더 · 멤버들도 함께 남는다`, f: s => {
        const c0 = t.cut; t.cut = d.cut; t.contract += 48; t.c0 = bandC0(t); t.rn = null; t.rnW = null; t.rnw = null;
        if (b) bond(s, b, 6);
        for (const m of bandMembers(s, t)) bond(s, m, 2); twAdd(t.b, 2);
        if (d.bonus) { earn(s, d.bonus, '재계약 계약금', 'band'); bandMatesEarn(s, t, d.bonus); }
        milestone(s, `${age(s)}세에 밴드 ${josa(`「${t.b.name}」`, '이가')} ${josa(t.agN, '과와')} 재계약했다.`);
        return `멤버들과 함께 재계약서에 도장을 찍었다. 계약금 ${fmtWon(d.bonus)}, 회사 몫 ${pctN(c0)} → ${pctN(t.cut)}, 계약 ${ymLater(s, Math.max(0, t.contract - t.cm))}까지.` + fx(s, { stress: -4 });
      } },
      { t: '멤버들과 먼저 상의하겠다고 한다', h: '멤버들의 속마음을 미리 듣는다 · 멤버 사이 · 팀워크 ↑', f: s => {
        const v = bandRnVal(s, t), upOK = bandRnTop(t.b.f) > t.tier, W = {}, used = [];
        for (const m of bandMembers(s, t)) { W[m.id] = bandRnWish(s, t, m, v, upOK, used); bond(s, m, 3); }
        t.rn = 'talk'; t.rnW = { ag: t.ag, w: W }; twAdd(t.b, 3);
        const L = bandWishLines(s, t, W, true);
        return `대표에게 멤버들과 먼저 이야기해 보겠다고 했다. 그날 밤 합주실에 둘러앉아 늦게까지 속마음을 나눴다.${L ? `\n\n${L}` : ''}` + fx(s, { stress: -2 });
      } },
      { t: '조건을 끝까지 따져 보겠다고 한다', h: '계약이 끝날 때 조건을 요구하기 쉬워진다', f: s => { t.rn = 'hold'; return '"조건을 다 보고 정하겠습니다." 대표가 천천히 고개를 끄덕였다.'; } },
      { t: '다른 회사를 조용히 알아본다', h: `다른 회사의 제안이 오기 쉬워진다 · 회사가 눈치챌 가능성 ${fmtPct(d.pc)} (눈치채면 재계약 조건이 나빠진다)`, f: s => {
        if (U.chance(d.pc)) { t.rn = 'caught'; if (b) bond(s, b, -10); return `아는 사람들에게 다른 회사 분위기를 물어봤다. 며칠 뒤 대표가 불렀다. "밖에서 말이 돌던데." 대표의 얼굴이 굳어 있었다.` + fx(s, { stress: 5 }); }
        t.rn = 'look'; return '대표에게는 생각해 보겠다고만 하고, 아는 사람들을 통해 다른 회사들에 밴드 소식을 흘려 뒀다.';
      } },
    ];
  },
});
// ② 만료
E({
  id: 'band_contract', cat: '밴드', title: '밴드 계약 만료', tag: 'career', bg: 'meeting', keepPop: true,
  cond: s => s.tracks.band.st === 'signed' && !!s.tracks.band.b,
  init(s, d) { bandRnw(s, s.tracks.band); },
  // 예전 세이브에서 떠 있던 창(d가 비어 있다)도 여기서 내용을 만든다 (bandRnw)
  text: s => {
    const t = s.tracks.band, R = bandRnw(s, t), P = R.perf || bandCtrPerf(s, t), o = R.offer;
    // v252: 성과는 한두 줄로 (창이 길어 한 화면에 안 들어왔다). 갚을 비용은 있을 때만
    const perf = `지난 계약 동안 — 밴드 팬 ${P.f0 != null ? `${fmtFans(P.f0).replace(/ ?명$/, '')} → ` : ''}${fmtFans(t.b.f)} · ${P.rel ? `낸 곡 ${P.rel}곡 (${P.best ? `최고 ${P.best}위` : '차트에 든 곡 없음'})` : '낸 곡 없음'} · ${P.top >= 0 && SOLO_VENUE[P.top] ? `가장 큰 단독 공연 ${SOLO_VENUE[P.top].n}` : '단독 공연은 열지 못했다'}${t.debt > 0 ? ` · 갚을 비용 ${fmtWon(t.debt)}` : ''}`;
    const co = o ? `${t.agN}의 재계약 조건\n· ${bandRnTerms(t, o, true)}\n${t.rn === 'caught' ? '다른 회사를 알아본 일로 대표의 얼굴이 굳어 있다.' : R.v >= 0.3 ? '회사는 꼭 붙잡고 싶어 하는 눈치다.' : o.cut > t.cut ? '성적이 기대에 못 미쳤다며 회사 몫을 올리겠다고 한다.' : o.cut === t.cut ? '성적이 기대에 못 미쳤다며 좋은 조건은 내밀지 않았다.' : '회사는 무난한 조건을 내밀었다.'}`
      : R.lost ? `${josa(t.agN, '과와')}의 재계약 이야기는 깨졌다.` : `${josa(t.agN, '은는')} 재계약 이야기를 꺼내지 않았다. 성적이 회사 기대에 못 미쳤다는 말만 돌아왔다.`;
    const mem = bandWishLines(s, t, R.wish || {}, !!R.heard);
    const alt = (R.alts || []).length ? '다른 회사의 제안\n' + R.alts.map(a => { const g = AG[a.ag]; return `· ${g.n} (${TIER_N[g.tier]} 기획사) — ${bandRnTerms(t, a, false)}`; }).join('\n') : '다른 회사의 연락은 없었다.';
    return `밴드 ${josa(`「${t.b.name}」`, '과와')} ${t.agN}의 계약이 끝났다.\n\n${perf}\n\n${co}${mem ? `\n\n멤버들의 마음\n${mem}` : ''}\n\n${alt}`;
  },
  ch: s => {
    const t = s.tracks.band, R = bandRnw(s, t), C = [];
    if (R.offer) C.push({ t: `${josa(t.agN, '과와')} 재계약 조건을 협상한다`, h: `회사 몫 · 기간 · 계약금을 하나씩 더 요구할 수 있고, 특약을 하나 넣을 수 있다${t.debt > 0 ? ` · 남은 빚 ${fmtWon(t.debt)}은 정산에서 갚는다` : ''}`, f: s => bandRnNego(s, t, R.offer, true) });
    for (const a of R.alts || []) { const g = AG[a.ag]; C.push({ t: `${josa(g.n, '으로')} 옮긴다`, h: `${TIER_N[g.tier]} 기획사 · 조건은 협상할 수 있다${t.debt > 0 ? ` · 남은 빚 ${fmtWon(t.debt)}은 갚지 않는다` : ''}`, f: s => bandRnNego(s, t, a, false) }); }
    C.push({ t: '회사를 나와 인디로 돌아간다', h: t.debt > 0 ? `남은 빚 ${fmtWon(t.debt)}은 갚지 않는다` : '', f: s => bandRnIndie(s, t) });
    return C;
  },
});
// ④ 정한 뒤 멤버 한 명의 뒷일: 그만두겠다(quit) · 뜻이 달라 나가겠다(stay · big · indie)
E({
  id: 'band_rn_mem', cat: '밴드', title: (s, d) => d.k === 'quit' ? '멤버가 그만두겠다고 한다' : '멤버가 나가겠다고 한다', tag: 'career', bg: 'jamroom',
  cond: s => trackOn(s, 'band') && !!s.tracks.band.b && ['indie', 'signed'].includes(s.tracks.band.st),
  init(s, d) { const t = s.tracks.band, m = s.people[d.id]; if (!m || !m.alive || !t.b.members.includes(d.id)) { d.skip = true; return; } d.pk = t.b.part[d.id]; },
  text: (s, d) => {
    const m = s.people[d.id];
    if (d.k === 'quit') return `계약 이야기가 마무리된 날, ${partN(d.pk)} ${josa(m.name, '이가')} 잠깐 남아 달라고 했다. "${d.say || bandWishSay({ k: 'quit', why: d.why })}"\n\n${josa(m.name, '은는')} 내 눈을 피하지 않았다.`;
    const L = BAND_LEAVE_SAY[d.k] || BAND_LEAVE_SAY.stay;
    return `계약 이야기가 마무리된 날, ${partN(d.pk)} ${josa(m.name, '이가')} 악기를 내려놓고 말했다. "${L[(d.li || 0) % L.length].replace('{old}', d.old || '그 회사')}"`;
  },
  ch: (s, d) => {
    const t = s.tracks.band, m = s.people[d.id], quit = d.k === 'quit';
    const p = bandHoldP(s, m) * (quit && pAge(s, m) >= 33 ? 0.8 : 1);
    const out = s => t.b.members.includes(m.id) ? bandMemOut(s, t, m) : '';
    return [
      { t: quit ? '조금만 더 같이 하자고 설득한다' : '붙잡는다', h: `마음을 돌릴 가능성 ${fmtPct(p)}`, f: s => { if (t.b.members.includes(m.id) && U.chance(p)) { bond(s, m, 8); return `${josa(m.name, '은는')} 한참 말이 없다가, 조금 더 해 보겠다고 했다.`; } return '마음을 돌리지 못했다. ' + out(s); } },
      { t: quit ? '그동안 고마웠다고 보내 준다' : '보내 준다', h: "직업 창 '그룹' 탭에서 새 멤버를 구해야 한다", f: s => { bond(s, m, 5); return `${m.name}에게 그동안 고마웠다고 했다. ` + out(s); } },
    ];
  },
});

// ════════ v261: 폐업 · 인디 때 멤버들의 마음 ════════
// 예전에는 멤버 바람을 재계약 때만 물었다. 회사가 문을 닫으면 아무에게도 묻지 않고 인디가 됐고, 인디가 된 뒤로는 계약이 없어 다시 묻지 않았다
//   ① 소속사가 문을 닫은 달: 폐업 창에 이어 밴드 회의(band_closed) — 다른 회사를 알아본다 · 인디로 간다 · 우리 레이블을 차린다 (game.js CO_CLOSE.band → bandCloseSet)
//   ② 인디(내 레이블 소속 포함)인 동안: 해마다 한 번(5월부터, 시상식 달은 빼고) + 큰일 뒤(차트 1위 · 단독 공연 매진 · 객석 절반도 못 채움 · 전속 제안 거절 — 여섯 달에 한 번까지) 마음을 다시 본다 (bandMoodMonth)
//      아무도 마음을 굳히지 않았으면 조용히 기록만(m.rnLast). 회사에 들어가자(big) · 그만두겠다(quit)를 굳힌 멤버가 있으면 그 멤버가 말을 꺼낸다 (band_mood — 한 번에 두 명까지)
// 처지(ctx): close 폐업 · indie 소속 없는 인디 · label 내 레이블 소속. 바람: any 어디든 같이(폐업 때만) · stay 지금처럼 · big 회사로 · indie 인디로(폐업 때만) · quit 그만두기
// 점수는 재계약 바람(bandWishParts)의 조각을 처지에 맞게 다시 짠다. 지난 바람(m.rnLast)은 같은 처지(ag '#indie' · '#label')에서만 관성으로 — 회사 재계약의 관성(ag = 회사 id)과 섞이지 않는다
const BAND_MOOD_Q = { n: '밴드를 그만두고 싶어 한다',
  age: ['나이도 있고, 이참에 다른 일을 알아볼게.', '언제까지 이럴 순 없잖아. 나도 살아야지.', '집에서도 이제 그만하라고 해.', '더 늦기 전에 다른 길을 찾고 싶어.'],
  rel: ['요즘은 합주실 오는 게 즐겁지 않아.', '우리 예전 같지 않잖아. 너도 알잖아.', '같이 있는 게 불편해진 지 좀 됐어.', '이 팀에 내 자리가 있는지 모르겠어.'],
  tired: ['많이 지쳤어. 여기까지만 할게.', '좀 쉬고 싶어. 음악이 싫어질 것 같아.', '무대에 서도 예전처럼 설레지 않아.', '몇 년을 쉬지 않고 달렸잖아. 이제 멈출래.'],
  live: ['이 벌이로는 생활이 안 돼.', '통장을 보면 더는 못 버티겠어.', '음악만으로는 먹고살 수가 없어. 미안해.', '집에 가져다줄 돈이 없어. 다른 일을 해야겠어.'] };
const BAND_MOOD_STAY = {
  bond: ['우리끼리 하는 지금이 좋아.', '이 멤버로 이대로 가면 돼.', '네가 있는 팀이면 난 됐어.', '다 같이 있는 지금이 좋아. 바꾸지 말자.'],
  safe: ['괜히 판을 흔들지 말자.', '지금 하던 대로가 제일 편해.', '낯선 데 묶이는 것보다 지금이 나아.', '난 지금 이대로가 마음이 놓여.'],
  home: ['집에서도 지금이 좋대.', '식구들도 이제 마음을 놓았어.', '가족을 생각하면 지금처럼이 좋아.', '이제 겨우 자리 잡았잖아. 이대로 가자.'] };
const BAND_MOOD = {
  close: {
    any: { n: '어디든 같이 가겠다고 한다',
      bond: ['어디든 같이 가면 돼. 네가 정해.', '우리끼리면 어디서든 다시 하면 되지.', '회사는 없어져도 팀은 그대로잖아. 따라갈게.', '난 이 멤버면 돼. 길은 네가 골라.'],
      safe: ['뭘 고르든 난 남아. 걱정하지 마.', '이럴 때일수록 흩어지면 안 돼. 끝까지 같이 가.', '정해지면 말해 줘. 난 그대로 따를게.', '어디로 가든 내 자리는 여기야.'] },
    big: { n: '다른 회사를 찾고 싶어 한다',
      amb: ['이참에 더 큰 회사 문을 두드려 보자.', '우리 이름이면 받아 줄 데가 있을 거야.', '여기서 멈추긴 아까워. 새 회사를 찾자.', '판을 키울 기회일 수도 있어. 회사를 알아보자.'],
      home: ['식구가 있어서 소속 없이는 불안해.', '집에는 뭐라고 해. 회사부터 구하자.', '나 혼자 몸이 아니잖아. 울타리가 있어야 해.', '가족을 생각하면 회사가 있는 쪽이 나아.'],
      pay: ['회사 없이는 벌이가 더 줄 거야.', '당장 생활이 걱정이야. 새 회사를 찾자.', '정산이라도 꼬박꼬박 나오는 데가 필요해.', '우리끼리 벌어서는 못 버텨. 회사를 구하자.'],
      good: ['회사가 해 주던 일을 우리가 다 할 순 없어.', '잘되던 흐름을 끊고 싶지 않아. 새 회사를 찾자.', '홍보며 공연이며 손이 너무 많이 가.', '음악만 하려면 회사가 있어야 해.'] },
    indie: { n: '인디로 가고 싶어 한다',
      pay: ['회사에 떼이는 것 없이 우리끼리 해 보자.', '이참에 우리 손으로 벌어 보자.', '남 좋은 일은 할 만큼 했어. 우리끼리 하자.', '버는 대로 우리가 갖는 게 맞지.'],
      bad: ['회사가 있어도 달라진 게 없었잖아.', '어차피 우리가 다 했어. 그냥 우리끼리 가자.', '회사 덕 본 게 뭔지 모르겠어. 인디로 가자.', '또 다른 회사에 묶이긴 싫어.'],
      free: ['이제 눈치 안 보고 하고 싶은 음악을 하자.', '곡마다 허락받던 것도 끝이네. 난 좋아.', '우리 색깔대로 갈 기회야.', '작아도 우리 마음대로 하는 무대가 좋아.'] },
    quit: BAND_MOOD_Q },
  indie: {
    stay: Object.assign({ n: '지금처럼 가고 싶어 한다',
      good: ['회사 없이도 잘되고 있잖아.', '지금 흐름 좋아. 깨고 싶지 않아.', '우리 손으로 여기까지 왔어. 계속 가자.', '이 정도면 굳이 회사가 필요 없지.'],
      pay: ['버는 대로 우리가 갖는 지금이 좋아.', '요즘처럼 벌어 본 적이 없어. 이대로 가자.', '통장 볼 맛이 나는데 왜 나눠 줘.', '벌이가 괜찮잖아. 괜히 흔들지 말자.'] }, BAND_MOOD_STAY),
    big: { n: '회사에 들어가고 싶어 한다',
      amb: ['이제 회사를 끼고 더 크게 가 보자.', '우리끼리는 여기까지야. 큰 무대로 가자.', '회사가 밀어 주면 훨씬 멀리 갈 수 있어.', '판을 키울 때야. 회사를 알아보자.'],
      pay: ['이 벌이로는 모자라. 회사에 들어가자.', '정산이 꼬박꼬박 나오는 데로 가고 싶어.', '공연 없는 달엔 손에 쥐는 게 없잖아.', '회사가 있으면 벌이가 좀 안정될 거야.'],
      reach: ['우리끼리 하는 홍보는 한계가 있어.', '곡은 좋은데 알릴 길이 없잖아.', '객석을 채우려면 회사 힘이 필요해.', '이대로는 아는 사람만 아는 밴드로 끝나.'] },
    quit: BAND_MOOD_Q },
  label: {
    stay: Object.assign({ n: '레이블에 남고 싶어 한다',
      own: ['우리가 같이 세운 레이블이잖아.', '우리 간판 걸고 하는 지금이 좋아.', '남의 회사보다 우리 레이블이 낫지.', '여기는 우리 집이야. 어디 안 가.'],
      good: ['레이블이 자리를 잡아 가고 있잖아.', '지금 흐름 좋아. 깨고 싶지 않아.', '우리 손으로 여기까지 왔어. 계속 가자.', '레이블 덕에 음악에만 마음을 쓸 수 있어.'],
      pay: ['비용 걱정 없이 정산을 받는 지금이 좋아.', '요즘처럼 벌어 본 적이 없어. 이대로 가자.', '통장 볼 맛이 나. 굳이 옮길 까닭이 없지.', '벌이가 괜찮잖아. 괜히 흔들지 말자.'] }, BAND_MOOD_STAY),
    big: { n: '큰 회사로 옮기고 싶어 한다',
      amb: ['우리 레이블로는 여기까지인 것 같아.', '큰 회사가 밀어 주면 훨씬 멀리 갈 수 있어.', '더 큰 판에서 해 보고 싶어.', '작은 간판으로는 못 닿는 무대가 있어.'],
      pay: ['이 벌이로는 모자라. 큰 회사로 가자.', '큰 회사면 정산도 달라질 거야.', '레이블 살림에 우리 몫이 너무 줄었어.', '더 벌 수 있는 판으로 옮기고 싶어.'],
      reach: ['레이블 홍보로는 한계가 있어.', '곡은 좋은데 알릴 힘이 모자라.', '객석을 채우려면 더 큰 회사 힘이 필요해.', '이대로는 아는 사람만 아는 밴드로 끝나.'] },
    quit: BAND_MOOD_Q },
};
const BAND_MOOD_DEF = { any: 'safe', stay: 'safe', big: 'amb', indie: 'free', quit: 'tired' };
// 해마다 마음을 다시 보는 달(5월부터 · 12월은 시상식이라 뺀다) · 큰일 뒤 다시 보기까지의 사이 · 같은 멤버가 다시 말을 꺼내기까지 (마음을 돌렸을 때 · 못 돌렸을 때) · 밴드에서 레이블을 차릴 만한 밴드 팬(bandRnTop의 중형 문턱)
const BAND_MOOD_M = 4, BAND_MOOD_GAP = 6, BAND_MOOD_CD = [24, 12], LB_BAND_FANS = 2e4;
// 다른 멤버 이야기가 오가는 달에는 마음을 다시 보지 않는다 (한 달에 멤버 창이 겹치지 않게). 아래 창들이 떠 있는 동안에는 기존 이탈 사건(band_leave · band_job · band_fight · band_dir_leave)도 미룬다 (bandMoodQ)
const BAND_MOOD_BUSY = ['band_leave', 'band_job', 'band_fight', 'band_fight_end', 'band_dir_leave', 'band_rn_mem', 'band_contract', 'band_renego', 'band_kick', 'band_closed', 'band_mood', 'band_label'];
function bandMoodQ(s) { return ['band_closed', 'band_mood', 'band_label'].some(id => hasQ(s, id)); }
// 내 레이블 소속 밴드인가 (그 회사 · 아니면 null). 레이블 몫: 밴드가 번 돈에서 레이블이 먼저 떼는 몫 (기획사 몫 45~65%보다 훨씬 낮다 — 대신 레이블이 공연 · 투어 비용을 다 낸다)
const LB_CUT_MY = 0.2;
function bandLb(s) { const co = ownCo(s, 'band'); return co && ownCoF(s, 'band') === 'label' ? co : null; }
function lbIn(s, v, label) { const co = bandLb(s); if (co && v > 0) coIn(co, v, label, 'label'); }
// 레이블의 홍보 힘 (기획사 크기 1 · 2 · 3에 견주는 값): 레이블 크기 한 단계에 0.5 + 마케터 곡선((사업/100)² — 30이면 0.09 · 50이면 0.25 · 70이면 0.49 · 90이면 0.81). 소형 0.5~1.5 · 대형 1.5~2.5
function lbPromo(s) { const co = bandLb(s); return co && typeof coMkc === 'function' ? 0.5 * coTier(co, 'label') + coMkc(s, 'label') : 0; }
// 레이블 트레이너가 있으면 내 밴드 멤버도 없던 특기(맡은 파트 · 보컬)를 배운다 (company.js coLearnMissing과 같은 달마다 20%)
function lbMatesLearn(s, t) { if (!bandLb(s) || typeof coTrainer !== 'function') return; for (const m of bandMembers(s, t)) for (const k of [t.b.part[m.id], 'vocal']) if (k && !has(m, k) && coTrainer(s, k, 'label') && U.chance(0.2)) learnSkill(s, m, k, 1); }
// 밴드에서 레이블을 차릴 수 없는 까닭 ('' = 차릴 수 있다)
function lbBandWhy(s) {
  const t = s.tracks.band;
  if (trackOn(s, 'agency')) return ownCo(s, 'band') ? '밴드가 이미 내 회사 소속이다' : '이미 회사를 운영하고 있다 (회사 창에서 레이블을 자회사로 세울 수 있다)';
  if (!t || !t.b || t.st !== 'indie') return '소속 없는 인디 밴드여야 한다';
  return typeof coFoundWhy === 'function' ? coFoundWhy(s, 'label') : '회사를 차릴 수 없다';
}
// 밴드 창에서 레이블 차리기로 넘어간다 (사옥 고르기 → 이름). from: 'close' 폐업 회의 · 'mood' 멤버가 꺼낸 말(id) · 'ask' 레이블 제안 창
//   사옥 고르기나 이름 창에서 그만두면 레이블은 없던 일이 된다 (company.js co_bld_pick '다음에 한다' · co_found 그만두기 → lbBandCancel). 차렸으면 label.js lbFounded가 t.lbTry를 지운다
function lbBandGo(s, from, id) { const t = s.tracks.band; if (from !== 'close') t.lbTry = { t: s.t, from: from || 'ask', id: id || null }; fireEvent(s, 'co_bld_pick', { f: 'label', band: 1 }); }
// 레이블 차리기를 그만뒀다: 밴드는 그대로 인디다 (멤버들의 마음 기록은 '#indie' 그대로)
//   폐업 회의에서 왔으면 — 회사를 바라던 멤버는 레이블이라 절반만 서운해했는데, 그 레이블도 없으니 나머지 절반만큼 더 서운해한다
//   멤버가 꺼낸 말에서 왔으면 — 그 멤버와 사이 -4, 열두 달 뒤에 다시 말을 꺼낼 수 있다
function lbBandCancel(s) {
  const t = s.tracks.band, L = t && t.lbTry, base = '레이블 차리기는 다음으로 미뤘다.';
  if (!L) return '회사 차리기를 미뤘다.';
  t.lbTry = null;
  if (L.t !== s.t || !t.b) return base;
  if (L.from === 'close') {
    const sad = [];
    for (const m of bandMembers(s, t)) if (L.half && L.half[m.id]) { bond(s, m, -L.half[m.id]); sad.push(m.name); }
    return `${base} 밴드는 회사 없이 인디로 활동한다.${sad.length ? ` 회사를 바라던 ${josa(sad.join(' · '), '은는')} 더 서운해했다.` : ''}`;
  }
  if (L.from === 'mood') { const m = s.people[L.id]; if (m && t.b.members.includes(m.id)) { bond(s, m, -4); m.moodCd = s.t + BAND_MOOD_CD[1]; return `${base} ${josa(m.name, '은는')} 아무 말도 하지 않았다.`; } }
  return base;
}
function bandMoodCtx(s, t) { if (!t || !t.b || t.st !== 'indie') return null; return ownCo(s, 'band') ? (bandLb(s) ? 'label' : null) : 'indie'; }
// 소속 없이 하는 밴드가 얼마나 잘되고 있나 (재계약의 bandRnVal 자리 — 0이 팬 2만 5천 명쯤): 팬 자릿수 + 요즘 연달아 흥행 실패 -0.4
function bandMoodV(s, t) { return U.clamp((Math.log10(1 + t.b.f) - 4.4) * 0.5, -1, 1) - ((t.relFlops || 0) >= 2 ? 0.4 : 0); }
function bandMoodPick(B, why, used) {
  const own = B[why] || [], all = Object.keys(B).filter(x => x !== 'n').reduce((a, x) => a.concat(B[x]), []);
  const free = own.filter(x => !used.includes(x)), rest = all.filter(x => !used.includes(x));
  const say = free.length ? U.pick(free) : rest.length ? U.pick(rest) : U.pick(own.length ? own : all);
  used.push(say);
  return say;
}
// 멤버 한 명의 마음. o: { v 밴드 성적(안 주면 bandMoodV) · ev 방금 있었던 큰일('no1' · 'sell' · 'empty' · 'refuse') · used 이 창에서 이미 나온 말 }
//   폐업: 어디든 같이(any) — 나와의 사이 · 충성 / 다른 회사(big) — 포부 · 식구 · 모자란 벌이 · 잘되던 흐름 / 인디(indie) — 회사 몫과 갚을 비용 · 부진 · 제 뜻대로 하고 싶은 성격 / 그만두기 — 재계약 때와 같다
//   인디 · 레이블: 지금처럼(stay) — 사이(재계약 때의 절반 — 회사에 들어가자는 것은 나를 떠나자는 말이 아니다) · 충성 · 잘되고 있음 · 넉넉한 벌이 · 식구 (레이블은 같이 세운 곳이라 +0.4) / 회사로(big) — 포부 · 모자란 벌이(바라는 벌이의 80% 아래 +0.6 · 절반 아래 +1.0 · 4분의 1 아래 +1.4) · 홍보의 한계(연달아 흥행 실패 · 빈 객석 · 걷어찬 제안) / 그만두기
//   인디 밴드는 벌이가 넉넉할수록 · 사이가 가까울수록 남는다. 큰 밴드라는 것만으로 회사에 가자고 하지 않는다 (회사 몫을 떼이니까)
function bandMoodWish(s, t, m, ctx, o = {}) {
  const v = o.v != null ? o.v : bandMoodV(s, t), sit = bandWishSit(s, t, m, v), P = bandWishParts(s, t, m, v, sit), ev = o.ev || '', r = sit.r, wed = sit.fam & 1, kid = sit.fam & 2, A = (pAmb(s, m) - 10) / 10;
  let S, base;
  if (ctx === 'close') {
    S = { any: { bond: P.stay.bond, safe: P.stay.safe }, big: { amb: P.big.amb, home: (wed ? 0.3 : 0) + (kid ? 0.4 : 0), pay: r < 0.8 ? 0.4 : 0, good: v > 0 ? 0.4 : 0 }, indie: P.indie, quit: P.quit };
    base = { any: 1.4, big: 0.5, indie: 0.3, quit: P.base.quit };
    if (bandRnTop(t.b.f) < 1) base.big = -9; // 받아 줄 회사가 없을 만큼 작은 밴드
  } else {
    S = { stay: { bond: P.stay.bond * 0.5, safe: P.stay.safe, good: P.stay.good + (ev === 'no1' || ev === 'sell' ? 0.4 : 0), pay: P.stay.pay, home: P.stay.home, own: ctx === 'label' ? 0.4 : 0 },
      big: { amb: 2 * A, pay: r < 0.25 ? 1.4 : r < 0.5 ? 1.0 : r < 0.8 ? 0.6 : 0, reach: ((t.relFlops || 0) >= 2 ? 0.5 : 0) + (ev === 'empty' ? 0.4 : 0) + (ev === 'refuse' && A > 0 ? 0.5 : 0) },
      quit: Object.assign({}, P.quit, { tired: P.quit.tired + (ev === 'empty' ? 0.3 : 0) }) };
    base = { stay: 1.6, big: ctx === 'label' ? 0.2 : 0.4, quit: P.base.quit };
    if (bandRnTop(t.b.f) < 1) base.big = -9;
  }
  const K = Object.keys(S), W = {}, last = m.rnLast, tag = '#' + (ctx === 'close' ? 'indie' : ctx);
  for (const k of K) W[k] = Math.max(0, base[k] + Object.values(S[k]).reduce((x, y) => x + y, 0));
  if (last && last.ag === tag && W[last.k] > 0) W[last.k] += BAND_WISH_KEEP * Math.max(0, 1 - bandWishChg(sit, last.sit));
  const L = K.filter(k => W[k] > 0), N = {}, rs = seedRnd(idSeed(m.id) ^ 0x77a1);
  for (const k of K) { const lean = (rs() * 2 - 1) * BAND_WISH_LEAN; if (W[k] > 0) N[k] = W[k] + lean + U.fl(-BAND_WISH_NOISE, BAND_WISH_NOISE); }
  const k = L.length ? L.reduce((b, x) => N[x] > N[b] ? x : b, L[0]) : K[0];
  const rest = Math.max(0.01, ...L.filter(x => x !== k).map(x => W[x]));
  const why = Object.keys(S[k]).reduce((b, x) => S[k][x] > (b ? S[k][b] : 0.05) ? x : b, '') || BAND_MOOD_DEF[k];
  return { k, strong: W[k] >= rest * 1.5 ? 1 : 0, why, say: bandMoodPick(BAND_MOOD[ctx][k], why, o.used || []), sit };
}
function bandMoodLines(s, t, W, ctx) {
  return bandMembers(s, t).filter(m => W[m.id]).map(m => { const w = W[m.id], B = (BAND_MOOD[ctx] || {})[w.k] || { n: '' }; return `· ${partN(t.b.part[m.id])} ${m.name} — "${w.say}" (${B.n}${w.strong ? ' · 마음을 굳혔다' : ' · 아직 흔들린다'})`; }).join('\n');
}
// ① 폐업: 회사 값이 지워지기 전에(game.js CO_CLOSE.band의 첫 줄) 멤버들의 마음을 정해 둔다 (t.clW). 멤버가 없으면 회의도 없다
function bandCloseSet(s, t, n) {
  if (!t || !t.b || !bandMembers(s, t).length) return false;
  const v = bandRnVal(s, t), W = {}, used = [];
  for (const m of bandMembers(s, t)) W[m.id] = bandMoodWish(s, t, m, 'close', { v, used });
  t.clW = { old: n, w: W, t: s.t };
  return true;
}
// 정한 뒤 멤버들: got — 'big' 다른 회사를 알아본다 · 'indie' 인디로 · 'label' 우리 레이블
//   (우리 레이블을 골랐다가 사옥 · 이름 창에서 그만두면 lbBandCancel — 인디로 친다)
//   어디든 같이 가겠다던 멤버는 무엇을 골라도 사이 +3. 바람대로면 +3 (인디를 바란 멤버는 우리 레이블도 반긴다), 아니면 -7(마음을 굳혔으면 -12). 인디를 바랐는데 회사를 알아보기만 하는 것(아직 정해진 게 아니다) · 회사를 바랐는데 레이블(레이블도 회사는 회사다)은 절반
//   그만두겠다던 멤버는 어떻게 정하든 말을 꺼내고, 마음을 굳혔는데 뜻과 다르게 됐고 사이까지 낮으면(40 아래) 나가겠다고 한다 (band_mood)
function bandCloseAfter(s, t, got) {
  const C = t.clW, W = (C && C.w) || {}, sad = [], held = {};
  for (const m of bandMembers(s, t)) {
    const w = W[m.id]; if (!w) continue;
    m.rnLast = { k: w.k === 'big' || w.k === 'quit' ? w.k : 'stay', ag: '#indie', t: s.t, sit: w.sit || null }; // 레이블을 골랐어도 차리기 전까지는 인디 (차리면 label.js lbFounded가 '#label'로 바꾼다)
    if (w.k === 'quit') { queueEv(s, 'band_mood', 0, { id: m.id, k: 'quit', why: w.why, say: w.say, ctx: 'close' }, true); continue; }
    const ok = w.k === 'any' || (w.k === 'big' ? got === 'big' : got !== 'big');
    if (ok) { bond(s, m, 3); continue; }
    const half = w.k === 'indie' || got === 'label';
    bond(s, m, -(w.strong ? 12 : 7) * (half ? 0.5 : 1));
    if (got === 'label' && w.k === 'big') held[m.id] = (w.strong ? 12 : 7) * 0.5;
    if (w.strong && !half && m.aff < 40) queueEv(s, 'band_mood', 0, { id: m.id, k: w.k, ctx: 'close', out: 1 }, true);
    else sad.push(m.name);
  }
  t.clW = null; t.moodT = s.t; t.moodY = calY(s);
  t.lbTry = got === 'label' ? { t: s.t, from: 'close', half: held } : null;
  return sad.length ? ` ${josa(sad.join(' · '), '은는')} 서운한 눈치다.` : '';
}
// 다른 회사를 알아보기로 했다: 한두 달 안에 전속 제안이 온다 (옛 회사는 빼고 — scoutOffer가 t.exAg를 뺀다. 제안이 1년에 한 번뿐인 쿨다운은 따지지 않는다)
function bandSeek(s, t) { t.seekT = s.t + U.int(1, 2); }
function bandSeekOffer(s, t) {
  t.seekT = null;
  if (t.st !== 'indie' || agencyContract(s) || s.inbox.some(m => m.kind === 'ag_offer')) return;
  const o = scoutOffer(s, 'band');
  if (!o) { addLog(s, `밴드 「${t.b.name}」을 받아 줄 회사를 알아봤지만, 관심을 보이는 곳이 없었다.`, 'career'); return; }
  o.kind = 'band'; s.cd.agOffer = s.t + 12;
  sendMsg(s, 'ag_offer', { from: AG[o.ag].n, title: '전속 계약 제안', months: 6, d: o });
}
function bandSeekWhy(s, t) { return agencyContract(s) ? contractWhy(s) : bandRnTop(t.b.f) < 1 ? '밴드 팬이 아직 적어 관심을 보일 회사가 없다' : ''; }
E({
  id: 'band_closed', cat: '밴드', title: '밴드 회의', tag: 'career', bg: 'jamroom', keepPop: true,
  cond: s => trackOn(s, 'band') && !!s.tracks.band.b,
  init(s, d) { const t = s.tracks.band; if (!t.clW || t.st !== 'indie') { t.clW = null; d.skip = true; } },
  text: s => {
    const t = s.tracks.band, C = t.clW || { old: '', w: {} }, mem = bandMoodLines(s, t, C.w, 'close');
    return `${josa(`「${C.old}」`, '이가')} 문을 닫은 날 저녁, 멤버들이 합주실에 모였다. 밴드 ${josa(`「${t.b.name}」`, '이가')} 이제 어디로 갈지 정해야 한다.\n\n밴드 팬 ${fmtFans(t.b.f)} · 발표곡 ${t.rel}곡${mem ? `\n\n멤버들의 마음\n${mem}` : ''}`;
  },
  ch: s => {
    const t = s.tracks.band, sw = bandSeekWhy(s, t), lw = lbBandWhy(s);
    return [
      { t: '다른 회사를 알아본다', h: sw || '한두 달 안에 전속 제안이 온다 · 조건을 보고 그때 정한다', ok: () => !sw, f: s => { bandSeek(s, t); return '아는 사람들에게 밴드 소식을 알리고, 새 회사를 알아보기로 했다.' + bandCloseAfter(s, t, 'big'); } },
      { t: '인디로 간다', h: '회사 없이 우리끼리 곡을 내고 공연한다', f: s => '회사 없이 우리끼리 해 보기로 했다.' + bandCloseAfter(s, t, 'indie') },
      { t: '우리 레이블을 차린다', h: lw || `사옥을 고르고 이름을 지으면 내가 대표가 된다 · 시작 금액 ${fmtWon(coBldMinStart('label'))}부터`, ok: () => !lw, f: s => { const x = bandCloseAfter(s, t, 'label'); lbBandGo(s, 'close'); return '남의 회사를 찾는 대신 우리 레이블을 차려 보기로 했다. 먼저 사옥부터 알아본다.' + x; } },
    ];
  },
});
// ② 인디 · 레이블: 큰일이 있었다고 적어 둔다 (다음 달 bandMoodMonth가 본다)
function bandMoodEv(s, k) { const t = s.tracks.band; if (t && t.b && t.st === 'indie' && trackOn(s, 'band')) t.moodEv = k; }
function bandMoodMonth(s, t) {
  const ctx = bandMoodCtx(s, t);
  if (!ctx || t.clW || !bandMembers(s, t).length) { t.moodEv = null; return; }
  if (BAND_MOOD_BUSY.some(id => hasQ(s, id))) return;
  const ev = t.moodEv || '', gap = s.t - (t.moodT == null ? -99 : t.moodT) >= BAND_MOOD_GAP;
  t.moodEv = null;
  if (!gap) return; // 여섯 달 안에 또 일어난 큰일은 넘어간다. 해마다 보는 것은 사이가 벌어진 뒤로 미룬다
  const year = t.moodY !== calY(s) && calM(s) >= BAND_MOOD_M && calM(s) !== 11 && t.months >= 12;
  if (!ev && !year) return;
  t.moodT = s.t; if (year) t.moodY = calY(s);
  bandMoodCheck(s, t, ctx, ev);
}
// 멤버마다 마음을 다시 정해 남기고(m.rnLast), 회사로 · 그만두기를 굳힌 멤버는 말을 꺼낸다 (그만두겠다는 멤버 먼저 · 두 명까지 · 얼마 전에 말을 꺼냈던 멤버는 쉰다 m.moodCd)
function bandMoodCheck(s, t, ctx, ev) {
  const used = [], H = [];
  for (const m of bandMembers(s, t)) {
    const w = bandMoodWish(s, t, m, ctx, { ev, used });
    m.rnLast = { k: w.k, ag: '#' + ctx, t: s.t, sit: w.sit };
    if (w.strong && w.k !== 'stay' && !((m.moodCd || 0) > s.t)) H.push([m, w]);
  }
  H.sort((a, b) => (b[1].k === 'quit' ? 1 : 0) - (a[1].k === 'quit' ? 1 : 0));
  for (const [m, w] of H.slice(0, 2)) queueEv(s, 'band_mood', 0, { id: m.id, k: w.k, why: w.why, say: w.say, ctx, ev, out: w.k === 'big' && m.moodOut ? 1 : 0 }, true);
  return H.length;
}
const BAND_MOOD_OPEN = { no1: '차트 1위를 축하하던 자리가 끝나 갈 무렵,', sell: '매진 공연 뒤풀이가 끝나 갈 무렵,', empty: '객석이 텅 빈 공연을 마친 날 밤,', refuse: '전속 제안을 거절하고 며칠 뒤,', close: '회의가 끝난 뒤,' };
const BAND_MOOD_OUT = {
  big: ['회사 얘기는 지난번에도 했잖아. 더는 못 기다리겠어. 나는 따로 가 볼게.', '나는 회사가 있는 데서 해 보고 싶어. 이대로는 같이 못 갈 것 같아.', '기회가 있을 때 가야 해. 미안하지만 나는 여기까지야.'],
  lbig: ['큰 회사 얘기는 지난번에도 했잖아. 더는 못 기다리겠어. 나는 따로 가 볼게.', '나는 더 큰 판에서 해 보고 싶어. 우리 레이블로는 같이 못 갈 것 같아.', '기회가 있을 때 가야 해. 미안하지만 나는 여기까지야.'], // 내 레이블 소속일 때
  indie: ['또 회사 밑으로 들어가는 건 못 하겠어. 나는 내 음악을 할게.', '회사를 찾을 거면 나는 빠질게. 우리끼리 하고 싶었어.', '남의 회사에 또 묶일 자신이 없어. 나는 여기서 내릴게.'],
};
// 마음을 굳힌 멤버가 말을 꺼낸다. d = { id, k: 'big' · 'quit' · 'indie'(폐업 때 뜻이 달라 나감), why, say, ctx, ev, out: 뜻이 달라 나가겠다 }
E({
  id: 'band_mood', cat: '밴드', title: (s, d) => d.k === 'quit' ? '멤버가 그만두겠다고 한다' : d.out ? '멤버가 나가겠다고 한다' : '멤버가 할 말이 있다고 한다', tag: 'career', bg: 'jamroom',
  cond: s => trackOn(s, 'band') && !!s.tracks.band.b && s.tracks.band.st === 'indie',
  init(s, d) { const t = s.tracks.band, m = s.people[d.id]; if (!m || !m.alive || !t.b.members.includes(d.id)) { d.skip = true; return; } d.pk = t.b.part[d.id]; if (d.ctx !== 'close') d.ctx = bandMoodCtx(s, t) || 'indie'; if (d.out) d.li = U.int(0, 2); },
  text: (s, d) => {
    const m = s.people[d.id], open = BAND_MOOD_OPEN[d.ctx === 'close' ? 'close' : d.ev] || '합주가 끝난 뒤,', who = `${partN(d.pk)} ${josa(m.name, '이가')}`;
    if (d.out) { const L = BAND_MOOD_OUT[d.ctx === 'label' && d.k === 'big' ? 'lbig' : d.k] || BAND_MOOD_OUT.big; return `${open} ${who} 악기를 내려놓고 말했다. "${L[(d.li || 0) % L.length]}"`; }
    if (d.k === 'quit') return `${open} ${who} 잠깐 남아 달라고 했다. "${d.say || BAND_MOOD_Q.tired[0]}"\n\n${josa(m.name, '은는')} 내 눈을 피하지 않았다.`;
    return `${open} ${who} 할 말이 있다고 했다. "${d.say || BAND_MOOD[d.ctx === 'label' ? 'label' : 'indie'].big.amb[0]}"\n\n${josa(m.name, '은는')} ${d.ctx === 'label' ? '큰 회사로 옮기자는' : '회사에 들어가자는'} 마음을 굳힌 눈치다.`;
  },
  ch: (s, d) => {
    const t = s.tracks.band, m = s.people[d.id], hp = bandHoldP(s, m);
    const out = s => t.b.members.includes(m.id) ? bandMemOut(s, t, m) : '';
    const kept = s => { bond(s, m, 6); m.moodOut = 0; m.moodCd = s.t + BAND_MOOD_CD[0]; if (m.rnLast) m.rnLast.k = 'stay'; };
    if (d.k === 'quit' || d.out) {
      const quit = d.k === 'quit', p = hp * (quit ? (pAge(s, m) >= 33 ? 0.8 : 1) : 0.8);
      return [
        { t: quit ? '조금만 더 같이 하자고 설득한다' : '붙잡는다', h: `마음을 돌릴 가능성 ${fmtPct(p)}`, f: s => { if (t.b.members.includes(m.id) && U.chance(p)) { kept(s); return `${josa(m.name, '은는')} 한참 말이 없다가, 조금 더 해 보겠다고 했다.`; } return '마음을 돌리지 못했다. ' + out(s); } },
        { t: quit ? '그동안 고마웠다고 보내 준다' : '보내 준다', h: "직업 창 '그룹' 탭에서 새 멤버를 구해야 한다", f: s => { bond(s, m, 5); return `${m.name}에게 그동안 고마웠다고 했다. ` + out(s); } },
      ];
    }
    const fail = s => { bond(s, m, -8); m.moodOut = 1; m.moodCd = s.t + BAND_MOOD_CD[1]; return `${josa(m.name, '은는')} 알겠다고 했지만 얼굴이 굳어 있었다. 마음을 접은 것 같지는 않다.`; };
    if (d.ctx === 'label') {
      const co = bandLb(s), p = U.clamp(hp + 0.1 + (co ? (coTier(co, 'label') - 1) * 0.1 : 0), 0.1, 0.9);
      return [
        { t: '레이블을 더 키우겠다고 약속한다', h: `마음을 돌릴 가능성 ${fmtPct(p)} · 못 돌리면 사이가 멀어지고 나중에 나갈 수 있다`, f: s => { if (U.chance(p)) { kept(s); return `우리 레이블을 어떻게 키울지 밤늦게까지 이야기했다. ${josa(m.name, '은는')} 조금 더 지켜보겠다고 했다.`; } return fail(s); } },
        { t: '그럼 다른 회사로 가 보라고 한다', h: "붙잡지 않는다 · 직업 창 '그룹' 탭에서 새 멤버를 구해야 한다", f: s => { bond(s, m, 3); return `${m.name}에게 원하는 데로 가 보라고 했다. ` + out(s); } },
      ];
    }
    const sw = bandSeekWhy(s, t), lw = lbBandWhy(s);
    return [
      { t: '전속 제안을 알아보자고 한다', h: sw || '한두 달 안에 전속 제안이 온다 · 조건을 보고 그때 정한다', ok: () => !sw, f: s => { bandSeek(s, t); bond(s, m, 3); m.moodOut = 0; m.moodCd = s.t + BAND_MOOD_CD[1]; return `${m.name}의 말대로 회사를 알아보기로 했다. 아는 사람들에게 밴드 소식을 알렸다.`; } },
      { t: '인디로 계속 가자고 설득한다', h: `마음을 돌릴 가능성 ${fmtPct(hp)} · 못 돌리면 사이가 멀어지고 나중에 나갈 수 있다`, f: s => { if (U.chance(hp)) { kept(s); return `우리끼리 여기까지 온 길을 하나하나 짚었다. ${josa(m.name, '은는')} 한참 듣다가, 조금 더 해 보자고 했다.`; } return fail(s); } },
      { t: '우리 레이블을 차리자고 한다', h: lw || `사옥을 고르고 이름을 지으면 내가 대표가 된다 · 시작 금액 ${fmtWon(coBldMinStart('label'))}부터`, ok: () => !lw, f: s => { bond(s, m, 2); m.moodOut = 0; m.moodCd = s.t + BAND_MOOD_CD[0]; lbBandGo(s, 'mood', m.id); return `남의 회사에 들어가는 대신 우리 레이블을 차리자고 했다. ${josa(m.name, '은는')} 그것도 방법이라며 고개를 끄덕였다.`; } },
    ];
  },
});
// 밴드가 충분히 컸으면(LB_BAND_FANS) 가끔 '우리 레이블을 차릴까?' (3년에 한 번까지 — s.cd.lbAsk). 내 회사 소속이거나 회사를 운영 중이면 묻지 않는다
//   v263: 레이블을 차릴 수 없을 때(lbBandWhy — 업계 경력 · 시작 금액 · 직업 수 등)에도 묻지 않는다 (잠긴 선택지만 있는 창이 뜨지 않게. 그때는 3년 기다림도 걸지 않는다)
function bandLabelAsk(s, t) {
  if (t.st !== 'indie' || trackOn(s, 'agency') || t.b.f < LB_BAND_FANS || (s.cd.lbAsk || 0) > s.t || t.months < 24 || age(s) < 20 || s.army || BAND_MOOD_BUSY.some(id => hasQ(s, id)) || !U.chance(0.04) || lbBandWhy(s)) return;
  s.cd.lbAsk = s.t + 36;
  queueEv(s, 'band_label', 0, {});
}
E({
  id: 'band_label', cat: '밴드', title: '우리 레이블을 차릴까?', tag: 'career', bg: 'jamroom', keepPop: true,
  cond: s => trackOn(s, 'band') && !!s.tracks.band.b && s.tracks.band.st === 'indie' && !trackOn(s, 'agency'),
  init(s, d) { const t = s.tracks.band, used = []; d.w = {}; for (const m of bandMembers(s, t)) d.w[m.id] = bandMoodWish(s, t, m, 'indie', { used }); },
  text: (s, d) => {
    const t = s.tracks.band, YES = ['우리 간판을 거는 거네. 난 좋아.', '남의 회사보다야 우리 레이블이지.', '해 보자. 일은 나눠서 하면 돼.', '우리 이름으로 내는 음반이라니, 좋은데.', '네가 대표면 믿고 갈게.'];
    const mem = bandMembers(s, t).filter(m => d.w[m.id]).map((m, i) => `· ${partN(t.b.part[m.id])} ${m.name} — "${d.w[m.id].k === 'big' ? '레이블도 좋지만, 난 큰 회사가 더 끌려.' : d.w[m.id].k === 'quit' ? '글쎄, 나는 잘 모르겠어.' : YES[i % YES.length]}"`).join('\n');
    return `밴드 ${josa(`「${t.b.name}」`, '이가')} 이만큼 커지자, 곡 유통이며 공연 계약이며 우리끼리 하기엔 일이 많아졌다. 합주가 끝난 뒤 누군가 말을 꺼냈다. "이럴 거면 우리 레이블을 차리는 게 어때?"\n\n레이블을 차리면 내가 대표가 되고, 밴드는 우리 레이블 소속이 된다. 직원을 두고, 다른 인디 음악가와도 계약할 수 있다. 밴드가 번 돈에서 레이블 몫 ${pctN(LB_CUT_MY)}를 떼고, 공연과 투어 비용은 레이블이 낸다.\n\n밴드 팬 ${fmtFans(t.b.f)} · 내 돈 ${fmtWon(s.money)}${mem ? `\n\n멤버들의 생각\n${mem}` : ''}`;
  },
  ch: (s, d) => {
    const lw = lbBandWhy(s);
    return [
      { t: '우리 레이블을 차린다', h: lw || `사옥을 고르고 이름을 지으면 내가 대표가 된다 · 시작 금액 ${fmtWon(coBldMinStart('label'))}부터`, ok: () => !lw, f: s => { lbBandGo(s, 'ask'); return '우리 레이블을 차려 보기로 했다. 먼저 사옥부터 알아본다.'; } },
      { t: '아직은 우리끼리 한다', f: () => '레이블 이야기는 다음으로 미뤘다.' },
    ];
  },
});
// 새 곡을 낼 때의 무대와 기사 (v261): 예전에는 인디면 늘 클럽 공연이었다 — 밴드 팬이 5천 명을 넘으면 발매 쇼케이스, 5만 명을 넘으면 발매 기념 공연. 내 레이블 소속이면 기사에 레이블 이름이 나온다
function bandRelStage(s, t) {
  const A = `밴드 ${t.b.name}`, co = bandLb(s);
  if (t.st === 'signed') return { vn: 'hall', place: '쇼케이스', end: `${josa(A, '은는')} 쇼케이스를 시작으로 공연을 이어 간다.` };
  const k = t.b.f >= 5e4 ? 2 : t.b.f >= 5000 ? 1 : 0, who = co ? `레이블 ${coFName(co, 'label')} 소속 ${A}` : A;
  return { vn: k ? 'hall' : 'club', place: ['클럽 공연', '발매 쇼케이스', '발매 기념 공연'][k], end: [`${josa(who, '은는')} 클럽 공연으로 팬들을 만날 예정이다.`, `${josa(who, '은는')} 발매 쇼케이스를 열고 공연을 이어 간다.`, `${josa(who, '은는')} 발매 기념 공연을 시작으로 전국의 공연장을 돈다.`][k] };
}

// ════════ 솔로 가수 (보컬형·래퍼형·퍼포먼스형) ════════
// v94: 보컬형은 보컬(강함) · 댄스(보통), 래퍼형은 랩(강함) · 댄스(보통), 퍼포먼스형은 댄스(강함) · 노래 · 랩 중 잘하는 쪽(보통). 셋 다 외모(보통) — v234부터 보컬형 · 래퍼형은 주특기 하나만 (아래)
// 0.85배: 오디션 · 신곡 점수 크기가 예전과 비슷하게
// v234: 보컬형 · 래퍼형은 춤을 보지 않는다. 주특기 하나만 보는 대신 레벨이 낮을수록 더 깎이는 곡선 (soloOne. 곡선 모양은 v235에 바꿨다. v236부터 춤은 아주 작은 가산점으로만 본다: soloDanceB).
//   예전 식에서 춤이 주특기의 0.6배였던 가수와 견주면(재 본 것) 솔로 점수가 50레벨 38 → 22 · 60레벨 45 → 32 · 70레벨 53 → 43 · 80레벨 60 → 55 · 90레벨 67 → 70. 85레벨쯤에서 같아진다 (0.7 · 0.85제곱도 재 봤는데 오디션 합격 가능성 차이가 작아 가장 깐깐한 쪽으로). 퍼포먼스형은 그대로 춤(강함) · 노래 · 랩 중 잘하는 쪽(보통). 오디션 · 연습생 평가 · 신곡 · 공연 · 매달 팬 모두 이 점수를 쓴다
// v235: v234의 '레벨² ÷ 100'은 너무 깐깐했다 (17세 보컬 50레벨의 대형 합격 가능성 23% → 4%). 사용자 기준: 70레벨부터는 솔로 점수도 오디션도 예전보다 잘 나와야 한다
//   soloOne = 예전에 춤이 주특기의 0.6배였던 가수의 점수(레벨 × 1.3 ÷ 1.5) × √(레벨 ÷ 65). 65레벨에서 예전과 같고, 그 아래는 낮고 그 위는 높다
//   솔로 점수(예전 → 지금): 30레벨 23 → 16 · 40 31 → 24 · 50 38 → 33 · 60 45 → 44 · 70 53 → 55 · 80 60 → 66 · 90 67 → 79
const SOLO_ONE = 0.5, SOLO_EVEN = 65;
function soloOne(x) { x = Math.max(0, x); return x * (JS_ + JM_ * 0.6) / (JS_ + JM_) * Math.pow(x / SOLO_EVEN, SOLO_ONE); }
// v236: 보컬형 · 래퍼형도 춤을 잘 추면 아주 작게 더 쳐 준다 (사용자: '춤 높은 보컬/래퍼는 아주 작게 가산점으로만'). 춤 레벨의 제곱이라 높을 때만 눈에 띈다
//   솔로 점수에 더해지는 값(0.85배 뒤): 춤 30 → 0.3 · 50 → 0.7 · 70 → 1.5 · 90 → 2.4 · 100 → 3. 보컬 70 · 춤 70이면 53.5 → 55.0 (v233 59.5)
const SOLO_DANCE_B = 3.5;
function soloDanceB(p) { return SOLO_DANCE_B * Math.pow(Math.min(100, lv(p, 'dance')) / 100, 2); }
function soloScore(s, type) { const p = me(s); return 0.85 * (type === 'perf' ? jobMix([[lv(p, 'dance'), JS_], [Math.max(lv(p, 'vocal'), lv(p, 'rap')), JM_]]) : soloOne(lv(p, type === 'rap' ? 'rap' : 'vocal')) + soloDanceB(p)) + talB(p.tal.looks, false); }
// 솔로 가수 종류: [종류, 이름, 고를 때 이름]. 퍼포먼스형은 춤에 노래나 랩 하나가 있어야 한다
const SOLO_TYPES = [['vocal', '보컬형', '보컬형 (노래)'], ['rap', '래퍼형', '래퍼형 (랩)'], ['perf', '퍼포먼스형', '퍼포먼스형 (춤과 노래·랩)']];
function soloTypeOK(s, type) { const p = me(s); return type === 'perf' ? has(p, 'dance') && (has(p, 'vocal') || has(p, 'rap')) : has(p, type); }
// 지금 실력으로 가장 점수가 잘 나오는 종류 (그룹에서 솔로로 나설 때 회사가 정한다)
function bestSoloType(s) { return SOLO_TYPES.map(x => x[0]).filter(k => soloTypeOK(s, k)).sort((a, b) => soloScore(s, b) - soloScore(s, a))[0] || 'vocal'; }
// 퍼포먼스형이 무대에서 함께 쓰는 노래·랩 (둘 중 잘하는 쪽)
function perfVoice(p) { return lv(p, 'rap') > lv(p, 'vocal') ? 'rap' : 'vocal'; }
// 솔로 신곡의 음반·음원 판매 정산: 팬 중 사는 비율(최소~최대). 차트 순위에 따른 음원 수익은 chartRev
// v233: promo = 회사 홍보 · 유통으로 팬이 아닌 사람에게 팔리는 음반 (회사 크기 한 단계마다 2,000장). 팬이 적을 때는 회사 소속이, 팬이 많을 때는 인디가 더 번다 (재 본 것: 중형 회사 · 회사 몫 47%면 팬 20만~40만 명 사이에서 갈린다. 인디가 곡값 · 제작비를 얼마나 쓰느냐에 따라 다르다. v255에 순위 몫이 커지기 전, 예전 (101 - 순위) × 60만으로 잰 값)
const SOLO_SALE = { lo: 0.017, hi: 0.027, promo: 2000 }; // v255: 순위에 따른 음원 매출은 밴드 · 아이돌과 같은 chartRev (예전 (101 - 순위) × 60만 — 1위여도 0.6억이라 실제보다 한참 작았다)
function soloMain(t) { return t.type === 'rap' ? 'rap' : t.type === 'perf' ? 'dance' : 'vocal'; }
function soloTypeN(type) { return type === 'rap' ? '래퍼' : type === 'perf' ? '퍼포머' : '보컬'; }
function soloBlock(s) {
  const a = age(s);
  if (s.army) return '군 복무 중';
  if (artistContractWhy(s) && !(s.tracks.idol.st === 'active')) return artistContractWhy(s);
  if (a < 15) return '15세부터 지원할 수 있다';
  if (!has(me(s), 'vocal') && !has(me(s), 'rap')) return '노래나 랩을 할 줄 알아야 한다';
  return '';
}
// (v222부터 인디 가수가 볼 때만) v219: 솔로 계약은 곧바로 데뷔라 연습생 오디션보다 문턱이 높다 (예전 '회사 문턱 - 4' → 회사 문턱 + 소형 0 · 중형 2 · 대형 4. 곧 예전보다 4 · 6 · 8 높다)
// v222: 기획사 솔로 오디션에 붙으면 솔로 연습생으로 들어간다 (예전엔 곧바로 데뷔). 합격 문턱은 아이돌 연습생 오디션과 같은 틀 — 어릴수록 재능을 더 보고, 실력은 솔로 유형 점수로 본다
// v223: 솔로는 혼자 노래(랩 · 춤)로 서는 자리라 외모를 덜 본다. 실력 점수의 외모 보정은 절반만, 재능도 목소리 · 음감 · 스타성을 앞에 둔다
// v235: 회사 특징과 솔로 유형 (game.js CO_FIT · coMisfit). 유형이 회사와 맞으면 예전처럼 특징을 섞는다 (보컬형 · 래퍼형은 춤을 거의 안 보니(v236부터 아주 작은 가산점뿐) 제 주특기 레벨을 섞는다).
//   안 맞으면(퍼포먼스 명가에 보컬형 · 보컬 명가에 래퍼형 등) 점수는 그대로 두고 오디션 문턱이 CO_MISFIT만큼 오른다 (soloAudP). 그 밖의 특징(재능 · 외국어 · 자작곡)은 예전 그대로
function soloFocus(s, con, type, base) { if (coMisfit('music', con, type)) return base; if (type !== 'perf' && ((CO_FIT.music || {})[con] || []).includes(type)) return base * (1 - CO_FOCUS_W) + lv(me(s), type) * CO_FOCUS_W; return coFocus(s, 'music', con, base); }
function soloTrScore(s, type) { const lk = talB(me(s).tal.looks, false); return (soloScore(s, type) - lk) / 0.85 + lk * 0.5; }
function soloTal(p) { const t = p.tal; return (t.voice + t.music + t.star + (t.looks + t.rhythm + t.express + t.athletic) * 0.5) / 5; }
// v225 솔로 연습생 오디션 밸런스: 넉넉한 집에서 어릴 때부터 명문 학원을 다닌 재능 있는 지원자가 대형 기획사에 붙을 가능성이 절반쯤 되게 맞췄다 (예전엔 60~90%) · v226: 70%쯤으로 올렸다 (대형 문턱 +9 → +4)
//   ① 재능 점수의 기울기를 낮췄다 (재능 1에 1.5점 → 1.2점: 재능 68이면 54점 → 48점)
//   ② 퍼포먼스형은 춤 재능(리듬감 · 운동신경 · 스타성)으로 본다 (예전엔 유형과 상관없이 목소리 · 음감 위주라 노래 재능만 좋아도 퍼포먼스형이 잘 붙었다)
//   ③ 회사가 클수록 문턱이 더 높다 (소형 그대로 · 중형 +4 · 대형 +7.5. v225에는 대형 +9, v226에는 +4. v227: 대형 세 곳이 보컬 · 춤 · 랩으로 나뉘어 맞는 대형 한 곳에서 70%쯤이 되게)
//   ④ 그 유형의 주특기(보컬 · 랩 · 댄스)가 너무 낮으면 깎인다 (소형 15 · 중형 20 · 대형 25레벨에 모자란 만큼 × 0.5점)
const SOLO_AUD_K = 1.2, SOLO_AUD_B = [0, 4, 7.5];
// v227: 래퍼형은 랩 재능(리듬감 · 전달력 · 스타성)으로 본다 (예전엔 보컬형과 같은 식)
function soloTalT(p, type) { const t = p.tal; return type === 'perf' ? (t.rhythm + t.athletic + t.star + (t.looks + t.express + t.music + t.voice) * 0.5) / 5 : type === 'rap' ? (t.rhythm + t.verbal + t.star + (t.voice + t.looks + t.express + t.music) * 0.5) / 5 : soloTal(p); }
function soloTrAudScore(s, type) { const w = idolTalW(age(s)); return soloTrScore(s, type) * (1 - w) + (20 + (soloTalT(me(s), type) - 45) * SOLO_AUD_K) * w; }
function soloAudGate(s, ag, type) { return Math.max(0, 10 + ag.tier * 5 - lv(me(s), type === 'perf' ? 'dance' : type)) * 0.5; }
// 이미 인디 가수로 활동 중이면 예전처럼 곧바로 계약하는 오디션이다 (문턱도 예전 그대로: 회사 문턱 + 소형 0 · 중형 2 · 대형 4)
const SOLO_GRP_M = 18, SOLO_GRP_LOOKS = 65;
function soloIndieOn(s) { const t = s.tracks.solo; return !!t && t.st === 'indie'; }
function soloTrBlock(s) { return soloIndieOn(s) ? '' : jobBlock(s, 'idol', ['trainee']); }
function soloAudP(s, ag, type) { const a = age(s); if (soloIndieOn(s)) return audP(soloFocus(s, ag.con, type, soloScore(s, type)) + pm(s, 'audition', 0) + (a <= 22 ? 2 : -3), ag.thr + ag.tier * 2 - 2 + coCutT('music', ag.con, type)); return audP(soloFocus(s, ag.con, type, soloTrAudScore(s, type)) + (a <= 13 ? 2.5 : a <= 16 ? 1.5 : a <= 24 ? 0 : -2) + pm(s, 'audition', 0) - soloAudGate(s, ag, type), ag.thr - 2 + audTierB(SOLO_AUD_B, ag, 'solo') + coCutT('music', ag.con, type)); }
// 솔로로 데뷔할 만한 실력인가 (예전 솔로 오디션의 합격선: 회사 문턱 + 소형 0 · 중형 2 · 대형 4)
function soloTrReady(s, t, type) { const ag = AG[t.ag]; return !!ag && soloFocus(s, ag.con, type, soloScore(s, type) - talB(me(s).tal.looks, false) * 0.5) + pm(s, 'audition', 0) >= ag.thr + ag.tier * 2 - 2; }
for (const ag of musicAgencies()) JOB_APPLY.push({
  id: 'solo_' + ag.id, trk: 'solo', g: '🎙️ 솔로 가수', get n() { return `${ag.n} 솔로 오디션`; }, get tag() { return agTag(ag); },
  show: s => (!trackOn(s, 'solo') || s.tracks.solo.st === 'indie') && age(s) >= 14 && age(s) <= 32,
  h: s => (soloIndieOn(s) ? [] : ['붙으면 솔로 연습생이 되어 숙소에서 지낸다']).concat(SOLO_TYPES.filter(([k]) => soloTypeOK(s, k)).map(([k, n]) => `${n} ${fmtPct(soloAudP(s, ag, k))}${coMisfit('music', ag.con, k) ? ' (잘 안 뽑는 유형)' : ''}`), ['결과는 다음 달']).join(' · '),
  ok: s => !soloBlock(s) && !soloTrBlock(s) && !agencyContract(s) && age(s) <= 30 && !agCut(s, ag.id) && !(s.cd['saud_' + ag.id] > s.t) && langOK(s, ag) && !hasQ(s, 'solo_aud'),
  why: s => soloBlock(s) || soloTrBlock(s) || contractWhy(s) || (age(s) > 30 ? '솔로 오디션은 30세까지만 볼 수 있다' : agCut(s, ag.id) ? AG_CUT_WHY : s.cd['saud_' + ag.id] > s.t ? '같은 회사는 1년 뒤에 다시 볼 수 있다' : hasQ(s, 'solo_aud') ? '다른 오디션 결과를 기다리는 중' : langWhy(ag)),
  run: s => { fireEvent(s, 'solo_pick', { ag: ag.id }); return ''; },
});
JOB_APPLY.push({
  id: 'solo_indie', trk: 'solo', g: '🎙️ 솔로 가수', n: '인디 가수로 시작하기', show: s => !trackOn(s, 'solo'),
  h: s => '버스킹과 공연으로 혼자 팬을 모은다 · 곡을 낼 때 제작비는 내 돈으로 낸다 · 이름이 알려지면 기획사에서 연락이 온다',
  ok: s => !soloBlock(s) && !artistContract(s) && Math.max(lv(me(s), 'vocal'), lv(me(s), 'rap')) >= 12,
  why: s => soloBlock(s) || artistContractWhy(s) || '보컬이나 랩이 12레벨 이상이어야 한다',
  run: s => { fireEvent(s, 'solo_pick', { indie: true }); return ''; },
});
E({
  id: 'solo_pick', cat: '솔로 가수', title: '어떤 가수가 될까?', tag: 'career',
  text: (s, d) => d.indie ? '혼자 무대에 서 보자. 노래로 갈까, 랩으로 갈까, 춤과 무대로 갈까?' : `${AG[d.ag].n} 솔로 오디션. 무엇으로 오디션을 볼까?`,
  ch(s, d) {
    const p = me(s), ag = d.ag ? AG[d.ag] : null;
    return SOLO_TYPES.filter(([type]) => soloTypeOK(s, type)).map(([type, , n]) => { const k = type === 'perf' ? 'dance' : type;
      const pp = ag ? soloAudP(s, ag, type) : 0;
      return { t: n, h: `${SKILLS[k].n} ${lvi(p, k)}레벨` + (type === 'perf' ? ` · ${SKILLS[perfVoice(p)].n} ${lvi(p, perfVoice(p))}레벨` : '') + (ag ? ` · 합격 가능성 ${fmtPct(pp)}${coMisfit('music', ag.con, type) ? ' · 이 회사가 잘 안 뽑는 유형' : ''}` : ''), f: s => {
        if (d.indie) { const old = s.tracks.solo; s.tracks.solo = { st: 'indie', type, exAg: old.exAg, cRun: old.cRun, months: 0, rel: old.rel || 0, nextRel: 3, bestPeak: old.bestPeak || null, yearBest: 0, mkt: 'kr', cut: 0, tier: 0, sn: old.sn, hist: old.hist || [], liveT: old.liveT, liveN: old.liveN, ostMs: old.ostMs, xcd: old.xcd, ostN: old.ostN, ostHit: old.ostHit, featN: old.featN, featHit: old.featHit }; milestone(s, `${age(s)}세에 인디 ${soloTypeN(type)}${josa(soloTypeN(type), '으로').slice(soloTypeN(type).length)} 활동을 시작했다.`); return `인디 ${soloTypeN(type)}${josa(soloTypeN(type), '으로').slice(soloTypeN(type).length)} 활동을 시작했다. 일정에 '가수 활동'을 넣어야 공연을 한다.`; }
        s.cd['saud_' + d.ag] = s.t + 12; queueEv(s, 'solo_aud', 1, { ag: d.ag, p: pp, type }); return `${ag.n} 솔로 오디션을 ${josa(type === 'rap' ? '랩' : type === 'perf' ? '퍼포먼스' : '노래', '으로')} 봤다. 결과는 다음 달에 나온다.`;
      } };
    }).concat([{ t: '그만둔다', f: () => '다음에 하기로 했다.' }]);
  },
});
function startSoloSigned(s, agId, o = {}) {
  const ag = AG[agId], old = s.tracks.solo;
  const type = o.type || old.type || bestSoloType(s);
  s.tracks.solo = { st: 'signed', type, exAg: old.exAg, cRun: old.cRun, ag: agId, agN: ag.n, tier: ag.tier, cut: o.cut || ag.cut, mkt: ag.mkt, months: 0, contract: o.months || 60, rel: old.rel || 0, nextRel: 2, bestPeak: old.bestPeak || null, yearBest: 0, sn: old.sn || s.tracks.idol.sn, hist: old.hist || [], withGroup: !!o.withGroup, liveT: old.liveT, liveN: old.liveN, ostMs: old.ostMs, xcd: old.xcd, ostN: old.ostN, ostHit: old.ostHit, featN: old.featN, featHit: old.featHit };
  milestone(s, `${age(s)}세에 ${josa(ag.n, '과와')} 솔로 ${soloTypeN(type)} 계약을 했다.`);
  askStageName(s, 'solo', ag.n);
  return `${josa(ag.n, '과와')} 솔로 ${soloTypeN(type)} 계약을 했다. (${yrs(o.months || 60)} · 회사 몫 ${pctN(s.tracks.solo.cut)})`;
}
NEGO.solo = {
  what: d => `솔로 ${soloTypeN(d.type)} 전속 계약이다. 회사가 곡과 홍보, 제작비를 맡는다.`,
  block: s => agencyContract(s) ? contractWhy(s) : '',
  sign: (s, d) => { if (d.bonus) earn(s, d.bonus, '전속 계약금', 'solo'); return startSoloSigned(s, d.ag, { type: d.type, months: d.months, cut: d.cut }); },
  // v238: 오디션 프로그램 뒤 여러 곳에서 연락이 왔으면(d.tvBack), 계약 이야기가 깨져도 남은 회사 중에서 다시 고른다 (tvAudBack)
  refuse: (s, d) => { tvAudBack(s, d); return `${d.agN}의 계약 제안을 거절했다.`; },
  lost: (s, d) => { tvAudBack(s, d); return `${d.agN}에서 계약 이야기를 없던 일로 하자고 했다.` + fx(s, { stress: 5 }); },
};
// 솔로 계약을 맺을 때 쓰는 협상 시작 (오디션 합격·오디션 프로그램·영입 제안)
function soloNego(s, agId, type, lev, extra) { const ag = AG[agId]; return startNego(s, Object.assign({ kind: 'solo', ag: agId, agN: ag.n, type, months: 60 + coLongC(ag), cut: ag.cut, lev }, extra || {})); }
E({
  id: 'solo_aud', cat: '오디션', title: '솔로 오디션 결과', tag: 'career',
  init(s, d) { d.pass = U.chance(d.p); d.indie = soloIndieOn(s); },
  text: (s, d) => d.pass && d.indie ? `${AG[d.ag].n}에서 솔로 ${soloTypeN(d.type)}${josa(soloTypeN(d.type), '으로').slice(soloTypeN(d.type).length)} 계약하자는 연락이 왔다!` : d.pass ? `${AG[d.ag].n} 솔로 오디션에 합격했다! 솔로 연습생(${soloTypeN(d.type)}) 계약서를 받았다. 연습생 계약은 ${trContractText(s)}.\n\n연습생이 되면 숙소에서 지내고, 일정 ${age(s) < 19 ? '한 칸' : '두 칸'}이 회사 트레이닝으로 고정된다. 트레이닝 비용은 데뷔한 뒤 음반 · 음원 정산에서 먼저 갚는다.\n혼자 무대에 설 실력이 됐다고 회사가 판단하면 솔로로 데뷔한다. 계약 기간 안에 데뷔하지 못하면 회사가 내보낼 수 있다.` : `${AG[d.ag].n}에서 연락이 오지 않았다. 불합격이다.`,
  ch: (s, d) => d.pass ? [
    { t: '계약서를 받아 본다', ok: s => !agencyContract(s), h: agencyContract(s) ? contractWhy(s) : d.indie ? '정산 비율과 계약 기간을 협상할 수 있다' : '정산 비율과 데뷔 뒤 계약 기간을 협상할 수 있다', f: s => d.indie ? soloNego(s, d.ag, d.type, U.clamp((d.p - 0.5) * 0.9 + 0.3, 0.05, 0.8)) : startNego(s, { kind: 'idol', ag: d.ag, agN: AG[d.ag].n, months: 60 + coLongC(AG[d.ag]), cut: AG[d.ag].cut, k2: 'solo', stype: d.type, trC: trContractText(s), lev: U.clamp((d.p - 0.5) * 0.8 + 0.15, 0.05, 0.6) }) },
    { t: '거절한다', f: () => `${AG[d.ag].n}의 ${d.indie ? '계약' : '솔로 연습생'} 제안을 거절했다.` },
  ] : [{ t: '다시 준비한다', f: s => `${AG[d.ag].n} 솔로 오디션에 떨어졌다.` + fx(s, { stress: 4 * pm(s, 'loseStress') }) }],
});
CAREERS.solo = {
  n: '솔로 가수', ic: '🎙️',
  desc: '혼자 무대에 서는 가수. 보컬형은 보컬, 래퍼형은 랩 실력이 거의 전부다. 그 실력이 낮으면 더 낮게, 높으면 더 높게 쳐 주고, 춤을 잘 추면 아주 조금 더 쳐 준다. 퍼포먼스형은 춤이 가장 중요하고 다음이 노래·랩 중 잘하는 쪽이다. 셋 다 외모도 조금 본다. 인디로 시작하거나, 기획사 오디션에 붙어 솔로 연습생으로 들어간 뒤 데뷔한다.',
  act: { n: '가수 활동 (공연·녹음)', ic: '🎙️', g: '직업 활동', eff: [['노래·랩', '↑↑', 1], ['팬', '↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) {
    if (t.st === 'ended' || t.st === 'none') return t.endNote || '';
    return `${t.st === 'indie' ? ownCoTag(s, 'solo') || '인디' : `${t.agN} 소속`} 솔로 ${soloTypeN(t.type)} · 발표곡 ${t.rel}곡` + (t.bestPeak ? ` · 최고 ${t.bestPeak}위` : '') + (t.alb || t.nextRel > 12 || musRelQ(s, 'solo') ? ' · 신곡 준비 중' : t.nextRel > 0 ? ` · 다음 곡까지 ${t.nextRel}개월` : '');
  },
  short(s, t) { return `${t.st === 'indie' && !ownCo(s, 'solo') ? '인디 ' : ''}${soloTypeN(t.type)} ${actName(s, 'solo')}`; },
  seg(s, t) { return `${t.st === 'indie' ? (ownCo(s, 'solo') ? `「${ownCo(s, 'solo').name}」 소속` : '인디') : t.agN + ' 소속'} 솔로 ${soloTypeN(t.type)}`; },
  title(s, t) { return t.rel ? (t.bestPeak && t.bestPeak <= 10 ? `히트곡을 남긴 ${soloTypeN(t.type)}` : `솔로 ${soloTypeN(t.type)}`) : null; },
  contract(s, t) { return t.st === 'signed' && !t.withGroup ? t.agN : ''; },
  dorm(s, t) { return t.st === 'signed' && !!t.fromTr && !!t.ag && !married(s) && s.home.mode !== 'alone'; }, // v222: 연습생 출신은 데뷔한 뒤에도 숙소에 남는다 (밴드와 같다)
  cLeft(s, t) { return t.st === 'signed' && !t.withGroup ? t.contract - t.months : null; },
  mainSk(s, t) { return soloMain(t); },
  info(s, t) {
    const p = me(s), R = [];
    R.push(['소속', t.st === 'signed' ? `${t.agN} (${TIER_N[t.tier]} 기획사) · 회사 몫 ${pctN(t.cut)}${t.withGroup ? ' · 그룹 활동과 함께' : ''}` : '인디 (제작비는 내 돈)']);
    R.push(['내 실력', [soloMain(t)].concat(t.type === 'perf' ? [perfVoice(p)] : []).concat(['compose', 'lyric', 'variety']).filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')]);
    R.push(['발표곡', `${t.rel}곡${t.bestPeak ? ` · 최고 ${t.bestPeak}위` : ''}`]);
    if (t.debt > 0) R.push(['갚을 비용', `${fmtWon(t.debt)} (연습생 시절 비용 · 음반 · 음원 정산에서 먼저 갚는다)`]);
    if (t.alb) R.push(['이번 신곡', t.alb.at != null ? `${albStageW(s, t.alb)}${t.alb.mk ? ` · ${t.alb.mk.boss}` : ''}` : '실을 곡을 정할 차례']);
    { const pr = typeof projInfoRow === 'function' && projInfoRow(s, t); if (pr) R.push(pr); }
    return R;
  },
  actions(s, t) {
    if (t.st === 'indie') return [{ t: '가수 활동 그만두기', ok: true, danger: true, confirm: '정말 가수 활동을 그만둘까요?', run: s => { t.st = 'ended'; t.endNote = `인디 ${soloTypeN(t.type)} 활동 종료`; t.hist.push(t.endNote); return '가수 활동을 그만뒀다.'; } }];
    if (t.st === 'signed' && !t.withGroup) { const pen = Math.max(1000e4, (t.contract - t.months) * 100e4 * t.tier); return [{ t: '회사와 계약 해지', h: `계약이 ${Math.max(0, t.contract - t.months)}개월 남았다 · 위약금 ${fmtWon(pen)} · 해지하면 인디 가수로 활동한다`, ok: true, danger: true, confirm: `${josa(t.agN, '과와')}의 계약을 해지할까요? 위약금 ${fmtWon(pen)}을 물어야 해요.`, run: s => { s.debt += pen; const n = t.agN; t.hist.push(`${n} (계약 해지)`); t.exAg = t.ag; t.st = 'indie'; t.ag = null; t.agN = ''; t.cut = 0; t.tier = 0; t.debt = 0; t.nextRel = 3; t.subSong = t.subLyr = false; s.cd.agOffer = s.t + 12; return `${josa(n, '과와')}의 솔로 계약을 해지했다. 이제 인디로 활동한다.` + fx(s, { rep: -5 }); } }]; }
    return t.st === 'signed' ? songSubActs(s, t) : [];
  },
  monthly(s, t) {
    if (t.st !== 'indie' && t.st !== 'signed') return;
    t.months++;
    // v275: 화제성 보너스 (boomBuzz)
    if (t.buzz > 0) t.buzz--;
    if (typeof soloWaysMonth === 'function') soloWaysMonth(s, t);
    if (typeof soloExtraMonth === 'function') soloExtraMonth(s, t); // v220: OST · 피처링 · 단독 공연
    if (calM(s) === 11) musicAwards(s, t, actName(s, 'solo'), musicRookie(s, t.rel > 0), 'solo');
    // v247: 회사 소속 밴드를 하면서 같은 회사에서 낸 솔로(idolev.js band_solo)도 '그룹 활동과 함께'다. 그 밴드가 그 회사를 떠나거나 끝나면 보통 솔로 계약으로 돌아간다 (아이돌과 같다)
    if (t.withGroup && s.tracks.idol.st !== 'active' && !(s.tracks.band.st === 'signed' && s.tracks.band.ag === t.ag)) t.withGroup = false;
    // 45세가 넘으면 인기가 꾸준히 떨어진다 (한 살 많을수록 더)
    if (age(s) > 45) { const fd = 1 - Math.min(0.02, (age(s) - 45) * 0.004); MK.forEach(m => { s.fans[m] = Math.round(s.fans[m] * fd); }); jpopAdd(s, 'solo', -0.1); if (!t.oldTold) { t.oldTold = true; addLog(s, '마흔다섯을 넘기자 요즘 노래 반응이 예전 같지 않다.', 'career'); } }
    const n = slotsOn(s, 'c_solo'), p = me(s), mk = t.mkt || 'kr';
    if (t.st === 'signed' && t.months >= t.contract && !t.withGroup) queueEv(s, 'solo_contract', 0);
    if (!n && t.st !== 'signed') return;
    // 공연·녹음으로 노래(랩)가 빨리 늘고, 래퍼는 가사도 쓴다
    if (n) { practice(s, p, soloMain(t), 1.3 * n, 1); if (t.type === 'rap') useSkill(s, p, 'lyric', 0.5 * n); if (t.type === 'perf') useSkill(s, p, perfVoice(p), 0.5 * n); useSkill(s, p, 'variety', 0.2 * n); }
    // v258: 임신 · 산후조리로 쉬는 달에는 공연 · 행사가 없다 (팬 · 공연 수입 · 무대 스트레스 없음). 신곡 작업은 이어 간다
    if (n || !matRest(s)) {
      const perf = soloScore(s, t.type);
      const g = Math.max(0, Math.round((perf - 6) * U.fl(1.5, 4) * (1 + Math.log10(1 + s.fans[mk]) / 3) * (t.st === 'signed' ? 1.4 + t.tier * 0.2 : 1) * access(s) * Math.max(0.6, n) * popSpeed(s) * myRoom(s, mk)));
      s.fans[mk] += g;
      if (s.fans[mk] >= 1500) earn(s, Math.round((Math.max(0, s.fans[mk] - 5000) * 22 + Math.min(s.fans[mk], 5000) * 8) * (1 - t.cut) * awMul(s, 'solo') * coldPayM(s, 'solo')), '공연·행사');
      addStress(s, 2 * pm(s, 'crowdStress'));
    }
    if (!(s.tracks.idol.st === 'active' && s.tracks.idol.promo > 0)) t.nextRel--;
    // v275: 화제의 중심 (solo_boom) — 활동한 달에만 굴린다
    boomCheck(s, 'solo', t);
    musAlbMonth(s, 'solo'); // v154: 인디는 신곡 기획 창, 회사 소속은 신곡 회의
    if (t.st === 'signed' && !t.withGroup && typeof projMonth === 'function') projMonth(s, 'solo', t);
    if (t.st === 'indie' && s.fans.kr >= 8000 && U.chance(0.04)) maybeScout(s, 'solo');
    if (!t.jp && lv(p, 'jp') >= 25 && s.fans.kr >= 3e4 && U.chance(0.02)) queueEv(s, 'solo_jp', 0);
    if (!t.us && lv(p, 'en') >= 32 && totalFans(s) >= 5e5 && U.chance(0.015)) queueEv(s, 'solo_us', 0);
  },
};
// 새 곡: 자작곡, 가사만 직접 쓰기(래퍼), 남의 곡 받기
E({
  id: 'solo_rel', cat: '신곡', title: '솔로 신곡 준비', tag: 'career',
  cond: s => s.tracks.solo.st === 'indie' || s.tracks.solo.st === 'signed',
  init(s, d) { d.title = songTitle(); },
  text: s => { const t = s.tracks.solo, p = me(s); return `솔로 가수로 새 노래를 낼 때가 됐다. 어떤 곡으로 갈까?\n\n${SKILLS[soloMain(t)].n} ${lvi(p, soloMain(t))}레벨 · 작곡 ${has(p, 'compose') ? lvi(p, 'compose') + '레벨' : '못 함'} · 작사 ${has(p, 'lyric') ? lvi(p, 'lyric') + '레벨' : '못 함'} · 요즘 유행 '${s.trend}'` + (t.st === 'signed' ? `\n${josa(t.agN, '이가')} 제작비를 댄다.` : ownCo(s, 'solo') ? `\n내 회사 ${josa(`「${ownCo(s, 'solo').name}」`, '이가')} 제작비를 대고, 수익도 회사로 들어간다.` : '\n인디라서 제작비는 내 돈으로 낸다.'); },
  ch(s, d) {
    const t = s.tracks.solo, signed = t.st === 'signed', p = me(s);
    const selfCost = signed ? 0 : 50e4, buyCost = signed ? 0 : 300e4;
    const go = (q, self, lyr, msg) => s => { queueEv(s, 'solo_relres', 1, { q, self, lyr, title: d.title }); if (!t.sn) askStageName(s, 'solo'); return msg; };
    const o = [];
    if (lv(p, 'compose') >= 20) o.push({ t: '자작곡으로 낸다', h: `완성도는 작곡 실력에 달렸다 · 컨셉을 고른다 · 저작권료도 ${ownCo(s, 'solo') ? '회사' : '내'} 몫${selfCost ? ' · 제작비 ' + fmtWon(selfCost) : ''}`, ok: s => jobMoney(s, 'solo') >= selfCost, f: s => { if (selfCost) jobPay(s, selfCost, '음원 제작비', 'solo'); useSkill(s, p, 'compose', 2); pickConcept(s, { cb: 'soloT', title: d.title, what: '자작곡의', lyr: lv(p, 'lyric') >= 15 }); if (!t.sn) askStageName(s, 'solo'); return ''; } });
    if (t.type === 'rap' && lv(p, 'lyric') >= 15) o.push({ t: '비트를 받고 가사는 직접 쓴다', h: `가사는 작사 실력에 달렸다${buyCost ? ' · 비트값 ' + fmtWon(buyCost / 2) : ''}`, ok: s => jobMoney(s, 'solo') >= buyCost / 2, f: s => { if (buyCost) jobPay(s, buyCost / 2, '비트 구입비', 'solo'); useSkill(s, p, 'lyric', 2); askTitle(s, 'soloLyr', { title: d.title, what: '직접 가사를 쓴 신곡의', q: (boughtQ(t.tier) + lv(p, 'lyric')) / 2 + 3 }); if (!t.sn) askStageName(s, 'solo'); return ''; } });
    o.push({ t: signed ? '회사가 구해 온 곡으로 낸다' : '작곡가에게 곡을 사서 낸다', h: buyCost ? '곡값 ' + fmtWon(buyCost) : '곡 완성도는 회사 크기에 따라 다르다', ok: s => jobMoney(s, 'solo') >= buyCost, f: s => { if (buyCost) jobPay(s, buyCost, '곡 구입비', 'solo'); return go(boughtQ(t.tier || 1), false, false, `새 노래 「${d.title}」 녹음을 시작했다.`)(s); } });
    o.push({ t: '이번엔 넘긴다', h: '석 달 뒤에 다시', f: s => { t.nextRel = 3; return '신곡 발표를 미뤘다.'; } });
    return o;
  },
});
// 컨셉을 먼저 고르고 제목을 짓는다
SONG_CB.soloT = (s, d, c) => askTitle(s, 'soloSelf', { title: d.title, what: `'${c}' 컨셉 ${d.what}`, lyr: d.lyr, c });
TITLE_CB.soloSelf = (s, d) => d.c ? SONG_CB.solo(s, d, d.c) : (pickConcept(s, { cb: 'solo', what: `자작곡 「${d.title}」의`, title: d.title, lyr: d.lyr }), `자작곡 「${d.title}」 작업을 시작했다.`);
TITLE_CB.soloLyr = (s, d) => { queueEv(s, 'solo_relres', 1, { q: d.q, self: false, lyr: true, title: d.title }); return `직접 쓴 가사로 「${d.title}」 녹음을 시작했다.`; };
// 자작곡: 컨셉을 고르면 숙련도만큼 완성도가 달라지고, 그 컨셉 숙련도가 오른다
SONG_CB.solo = (s, d, c) => {
  const p = me(s), q = lv(p, 'compose') * 0.9 + U.normal(0, 5) + cmBonus(s, c);
  cmGain(s, c, 10);
  queueEv(s, 'solo_relres', 1, { q, self: true, lyr: d.lyr, title: d.title, c });
  return `'${c}' 컨셉으로 자작곡 ${josa(`「${d.title}」`, '을를')} 썼다.`;
};
E({
  id: 'solo_relres', cat: '음원 성적', title: '솔로 신곡 성적', tag: 'career',
  plio: (s, d) => typeof plioSong === 'function' ? plioSong(s, d, 'solo') : null,
  live: (s, d) => d.card && d.card.live,
  init(s, d) {
    const t = s.tracks.solo;
    if (t.st !== 'indie' && t.st !== 'signed') { d.skip = true; return; }
    const mk = t.mkt || 'kr', signed = t.st === 'signed', p = me(s);
    // 컨셉 궁합 (v97): 내 재능 · 나이 · 랩
    const cf = cFit(s, d.c, [p], stageYrs(s));
    const run = cRunN(t, d.c), tire = cTireB(t, d.c); cTireLog(s, t, d.c); cRunAdd(t, d.c); // v235 · v268 run: 이번 곡 앞에 같은 분위기를 연달아 낸 횟수
    const f0 = totalFans(s); // v251: 발매 전 팬 (완성도 단계에 쓴다)
    // v275: 화제의 중심이 터진 뒤 2년 동안 줄어드는 화제성 보너스가 곡 점수에 붙는다 (boomBuzz — 아이돌과 같다)
    const sc = songScore(s, { job: 'solo', perf: cPerf(soloScore(s, t.type), cf), q: d.q, fans: totalFans(s), tier: signed ? t.tier : 0, trend: (d.tr = d.c ? d.c === s.trend : U.chance(0.3)), bonus: (d.self ? 3 : 0) + (p.tal.star - 50) * 0.12 + cScoreB(cf) + tire + boomBuzz(t) });
    cNote(s, cf, d.title);
    // v167: 솔로도 아이돌처럼 음악방송에 나가 1위를 한다 (팬이 적으면 1위 횟수가 적다). 유행을 바꾸는 조건도 아이돌과 같다
    // v271: 주 단위 — d.peak는 첫 주 순위
    const ck = chartStart(s, { job: 'solo', title: d.title, who: actName(s, 'solo'), sc, fans: totalFans(s) }); d.peak = ck.peak; d.cn = ck.cn;
    // v276: 음악방송 1위도 주 단위로 — 발매 때는 첫 주의 1위만 (showStart · d.ww: 기사 · 토스트에 '첫 주'라고 적는다). fresh: 반응 줄의 '신선하다' (아이돌과 같다 — idolRelease)
    const sw = showStart(s, ck, totalFans(s), d.c), fresh = !!d.c && d.c !== s.trend && d.peak === 1 && sw.w >= 2; d.wins = sw.w; d.ww = 1;
    chartJudge(ck.e, signed ? t.tier : 0, !t.rel, d.wins, 0); d.hx = ck.e.x1; // v272: 기사 평가에 쓸 속 순위 (솔로는 팀이 없어 흥행 실패를 세지 않는다 — v273: 8주 뒤 최종 성적 창에 흥행 등급만 보인다)
    jpopWork(s, 'solo', sc);
    d.gain = Math.round(fanGain(s, sc, mk, signed ? 1.1 : 0.7, 58) * myRoom(s, mk)); // v228: 솔로 신곡은 50점대 후반부터 팬이 는다 (예전엔 팬이 5만이면 57점, 30만이면 63점부터)
    s.fans[mk] = Math.max(0, s.fans[mk] + d.gain);
    if (mk === 'kr') s.fans.jp += Math.round(Math.max(0, d.gain) * 0.03);
    ck.e.f = totalFans(s); // v274: 이 곡으로 는 팬까지 넣은 수 ('갑자기 유명해졌나'를 볼 때의 출발점)
    // v268: 같은 분위기를 오래 이어 내면 질린 팬이 조금씩 떠난다 (cStaleF — 밴드와 같은 숫자). 솔로로 모은 팬(s.jf.solo — 이번 곡 전 + 이번 곡으로 는 팬, 밴드 · 아이돌처럼 곡을 낸 뒤 팬에서)만큼에서, 활동하는 나라 팬에서 뺀다 (밴드 · 배우 같은 다른 일로 모은 팬은 안 건드린다)
    const stf = cStaleF(run), sb = s.jf ? Math.min(Math.max(0, (s.jf.solo || 0) + d.gain), s.fans[mk]) : s.fans[mk], lost = stf > 0 ? Math.round(sb * stf) : 0;
    if (lost > 0) { s.fans[mk] = Math.max(0, s.fans[mk] - lost); d.gain0 = d.gain; d.gain -= lost; d.stale = lost; addLog(s, `${run >= C_TIRE_N ? '' : `같은 분위기의 곡이 ${run + 1}번째 이어져 `}질린 팬 일부가 떠났다. (팬 -${fmtFans(lost)})`, 'career'); }
    d.roy = addCatalog(s, d.title, t.type === 'rap' ? '랩' : '가창', sc, signed ? 0.6 : 1.0, 'solo') + (d.self ? addCatalog(s, d.title, '작곡', sc, 0.8, 'solo') : 0) + (d.lyr ? addCatalog(s, d.title, '작사', sc, 0.35, 'solo') : 0);
    // v154: 수록곡에 실린 내 곡 · 가사
    if (d.a) { const r = albRoyalty(s, d.a, sc, 'solo', true); d.roy += r.m; d.side = r.txt; }
    // 음반·음원 판매 정산: 팬 일부가 음반을 사고(아이돌 앨범보다 적게), 차트에 오르면 음원 수익이 붙는다. 소속이면 회사 몫을 뗀다
    const buyers = Math.round((totalFans(s) * U.fl(SOLO_SALE.lo, SOLO_SALE.hi) + (signed ? (t.tier || 0) * SOLO_SALE.promo : 0)) * albBuyMul(ck.pure));
    // 정산서 (v118 UI C2)
    // v271: 음원 몫은 주마다 (chartWkRev) — 발매 때는 음반 매출과 첫 주 몫만, 나머지 주는 달이 넘어갈 때 (chartMonth)
    const w1 = chartWkRev(d.peak), gross = buyers * 14000 + w1;
    d.sale = 0;
    if (gross > 0) { const owed = t.debt > 0; const r = billPay(s, { t, rev: gross, cut: signed ? t.cut : 0, n: 1, costN: '연습생 비용', what: '음반·음원 정산', job: 'solo', title: `「${d.title}」 음반 · 음원 정산` }); d.sale = Math.round(r.share); d.bill = r.bill; if (owed && t.debt <= 0 && !t.firstPay) { t.firstPay = true; debtClear(s, 'solo', t); } } // v223: 연습생 시절 비용을 다 갚으면 축하 창
    chartRel1(ck.e, gross > 0 ? d.bill : null, d.sale, buyers * 14000, w1, '음반');
    t.rel++; musicRookie(s, true); t.nextRel = U.int(3, 6); t.alb = null; t.yearBest = Math.max(t.yearBest || 0, sc);
    if (d.peak && (!t.bestPeak || d.peak < t.bestPeak)) t.bestPeak = d.peak;
    // 발매 결과 카드 (v118 UI C1): 내 노래 · 랩 · 무대, 곡, 팬, 유행, 컨셉 궁합, 홍보
    const sp = soloScore(s, t.type), ty = t.type === 'rap' ? 'rap' : t.type === 'perf' ? 'perf' : 'vocal';
    // v230: 아쉬운 말은 실제로 약한 쪽을 짚는다. 퍼포먼스형은 춤이 쓸 만한데(45레벨부터) 노래나 랩이 10레벨 넘게 처지면 라이브를 말한다 (v234: 보컬형 · 래퍼형은 둘째 특기가 없어 늘 주특기를 말한다)
    const mLv = lv(p, ty === 'perf' ? 'dance' : ty), sLv = Math.max(lv(p, 'vocal'), lv(p, 'rap')), subWeak = ty === 'perf' && mLv >= 45 && sLv < mLv - 10; // v234: 보컬형 · 래퍼형은 춤을 보지 않으니 춤을 탓하지 않는다 (v236부터 춤은 아주 작은 가산점뿐이라 여전히 탓하지 않는다)
    const F = [{ z: (sp - 45) / 18, g: { vocal: ['목소리가 곡을 꽉 채운다', '노래 실력이 확실하다'], rap: ['랩이 귀에 꽂힌다', '플로우가 살아 있다'], perf: ['퍼포먼스가 눈을 못 떼게 한다', '무대 장악력이 대단하다'] }[ty],
      b: subWeak ? ['춤은 좋은데 라이브가 불안하다', '라이브가 춤을 못 따라간다'] : { vocal: ['노래가 곡을 다 못 받쳐 준다'], rap: ['랩이 조금 어설프다'], perf: ['무대가 아직 덜 여물었다'] }[ty] },
      RX.q(d.q), RX.fans(totalFans(s), d.gain0 != null ? d.gain0 : d.gain), RX.trend(!!d.tr, fresh), RX.cf(cScoreB(cf)), rxPromo(t.tier, !signed, d.peak)];
    if (tire) F.push(cTireF(tire)); else if (d.stale) F.push(cTireF(-2)); // v268
    d.card = songCardMake({ dance: t.type === 'perf', fq: f0, indie: !signed && !ownCo(s, 'solo'), t: d.title, by: actName(s, 'solo'), peak: d.peak, wins: d.wins, fans: [['내 팬', d.gain]], pay: gross > 0 ? d.sale : null, bill: d.bill }, F, sc, t);
    d.card.cid = ck.e.id; // v271: 주별 차트 기록(s.chart)과 이 카드를 잇는 열쇠
    if (d.mk) d.card.mk = d.mk;
    // 실시간 창 (12-1): 데뷔 무대 · 컴백 음악방송. v167: 1위 후보에 들면 1위 발표 장면도 (아이돌과 같다) · v276: 첫 주 음악방송 그대로 (sw.near · showRival)
    d.card.live = liveStage({ k: 'solo', c: d.c, mic: 1, key: liveFirst(t, d.wins > 0 || !!sw.near, d.wins) || t.rel === 1 || d.wins >= 3, place: t.rel === 1 ? '데뷔 무대' : '음악방송', t: d.title, g: actName(s, 'solo'), cn: actCall(s, 'solo'), mem: [[actCall(s, 'solo'), '']], mi: 0,
      z: { perf: F[0].z, q: F[1].z, fans: F[2].z, trend: F[3].z, cf: F[4].z, star: (p.tal.star - 50) / 25, me: F[0].z }, sc, wins: d.wins, cand: d.wins > 0 || sw.near ? 1 : 0, rv: !d.wins && sw.near ? showRival(s, sw, actName(s, 'solo')) : '', debut: t.rel === 1 });
    if (d.c) cmGain(s, d.c, 3); // v215: 솔로도 신곡을 낼 때마다 그 컨셉 숙련도가 오른다 (예전엔 직접 쓴 곡일 때만 올랐다)
    addWork(s, { type: '싱글', title: d.title, by: actName(s, 'solo'), sc, pay: d.sale || 0, note: chartText(d.peak) + (d.wins ? ` · 음악방송 1위 ${d.wins}회` : '') + (d.self ? ' · 자작곡' : ''), card: d.card });
    if (t.rel === 1) milestone(s, `${age(s)}세에 첫 솔로곡 ${josa(`「${d.title}」`, '을를')} 냈다.`);
    // v233: 10위 안에 든 곡은 모두 남긴다 (밴드 싱글도). 예전에는 처음 한 번만 남겼고(t.hitMs), 새 회사와 계약하면 그 표시가 지워져 한 번 더 남았다 — 가장 높은 순위가 빠지기도 했다
    chartMs(s, ck.e, d.peak); // v271: 2주째부터 10위 안에 들면 그 주에 남기고, 더 오르면 그 줄을 고친다 (chartBest)
    d.sc = sc; d.cm = comments(sc, actNick(s, 'solo'));
    if (typeof npcClashDue === 'function') npcClashDue(s, 'solo', sc, d.title, ck.pw);
  },
  // v172 시안: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 숫자는 토스트로
  html: (s, d) => d.card && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.solo_relres.news(s, d)) : '',
  news(s, d) {
    const t = s.tracks.solo, A = `${t.type === 'rap' ? '래퍼' : '가수'} ${actName(s, 'solo')}`, first = t.rel === 1, ts = d.stale ? [['⭐', `내 팬 ${sgnFans(d.gain0)}`, d.gain0 >= 0 ? 'g' : 'b'], ['🥱', `같은 분위기에 질린 팬 -${fmtFans(d.stale)} → 내 팬 ${fmtFans(totalFans(s))}`, 'b']] : [['⭐', `내 팬 ${sgnFans(d.gain)} → ${fmtFans(totalFans(s))}`, d.gain >= 0 ? 'g' : 'b']]; // v268
    if (d.side) ts.push(['✍️', d.side, 'g']);
    if (d.sale) ts.push(['💰', `음반·음원 정산 +${fmtWon(d.sale)}`, 'g']);
    if (d.roy >= 1e4) ts.push(['🎧', `매달 들어올 음원·저작권 수익 약 ${fmtWon(d.roy)}`, 'g']);
    const by = d.self ? `${josa(A, '이가')} 직접 쓴 곡이다.` : d.w ? `작곡은 ${josa(d.w, '이가')} 맡았다.` : '';
    return { who: A, solo: true, what: first ? '데뷔곡' : '신곡', kind: first ? 'debut' : '', t: d.title, c: d.c, peak: d.peak, wk1: 'solo', hx: d.hx, wins: d.wins, ww: d.ww, show: true, cn: d.cn, by, ag: t.st === 'signed' ? t.agN : '', tier: t.st === 'signed' ? t.tier : 0, sc: d.sc,
      end: `${josa(A, '은는')} 음악방송과 라디오로 활동을 이어 간다.`, pl: typeof plioSong === 'function' ? plioSong(s, d, 'solo') : null, ts };
  },
  text: (s, d) => `「${d.title}」${d.self ? ` (자작곡${d.c ? ` · '${d.c}' 컨셉` : ''})` : d.w && d.c ? ` (작곡 ${d.w} · '${d.c}' 컨셉)` : ''} 성적이 나왔다.${d.side ? ` ${d.side}` : ''}${d.c && d.c === s.trend ? ' 요즘 유행하는 컨셉이다.' : ''}${d.card ? '' : `\n\n${chartText(d.peak)}${d.wins ? ` · 음악방송 1위 ${d.wins}회` : ''}\n${MK_N[s.tracks.solo.mkt || 'kr']} 팬 ${sgnFans(d.gain)}`}${d.sale ? `\n\n음반·음원 정산 ${fmtWon(d.sale)}` : ''}\n매달 들어올 음원·저작권 수익 약 ${fmtWon(d.roy)} (조금씩 줄어든다)${d.card ? '' : `\n\n반응: ${d.cm}`}`,
  ch: (s, d) => songCommentCh(s, d, `${josa(`「${d.title}」`, '을를')} 발표했다. ${chartText1(d.peak)}${d.wins ? `, 음악방송 1위 ${d.wins}회` : ''}.`, 'solo'),
});
// v233: 회사가 재계약을 받아 줄 가능성. 44세까지는 늘 받아 준다. 45세부터는 나이가 바탕이고(한 살마다 15%p씩 줄어 15%까지), 팬(10만 → 100만 명)과 요즘 싱글 네 곡의 평균 성적(60 → 85점)이 각각 15%p까지 보탠다 (갈수록 가파르게)
function soloStayP(s) {
  const a = age(s); if (a < 45) return 1;
  const base = Math.max(0.15, 1 - (a - 44) * 0.15), fb = 0.15 * Math.pow(U.clamp(Math.log10(Math.max(1, totalFans(s)) / 1e5), 0, 1), 1.5);
  const W = (s.works || []).filter(w => w.type === '싱글').slice(-4), av = W.length ? W.reduce((x, w) => x + (w.sc || 0), 0) / W.length : 0, rb = 0.15 * Math.pow(U.clamp((av - 60) / 25, 0, 1), 1.5);
  return Math.min(1, Math.round((base + fb + rb) * 100) / 100);
}
E({
  id: 'solo_contract', cat: '계약', title: '솔로 계약 만료', tag: 'career',
  cond: s => s.tracks.solo.st === 'signed',
  // v233: 회사가 망설일 때는 받아 줄 가능성을 낮추는 대신, 회사 몫을 올린 조건으로 재계약을 내밀기도 한다 (망설일수록 그럴 때가 많고, 올리는 폭도 크다: 5~18%p). 그 조건은 받아들이면 바로 된다
  init(s, d) { const t = s.tracks.solo; d.p = soloStayP(s); d.stayCut = Math.round(Math.max(0.25, t.cut - 0.1) * 100) / 100; const upCut = Math.round(Math.min(0.75, t.cut + 0.05 + 0.15 * (1 - d.p)) * 100) / 100; if (d.p < 1 && upCut > t.cut && U.chance(U.clamp(1.1 - d.p, 0, 0.8))) { d.up = true; d.stayCut = upCut; d.p = 1; } },
  text: (s, d) => { const t = s.tracks.solo, p = d.p != null ? d.p : soloStayP(s); return `${josa(t.agN, '과와')}의 솔로 계약이 끝났다. 발표곡 ${t.rel}곡, 팬 ${fmtFans(totalFans(s))}.\n\n회사를 나오면 이름이 알려진 만큼 다른 회사에서 연락이 올 수도 있다.${d.up ? ' 다만 나이가 있어서, 회사는 몫을 더 받아야 재계약하겠다고 한다.' : p < 1 ? ' 다만 나이가 있어서 회사도 재계약을 망설이는 눈치다.' : ''}`; },
  ch(s, d) {
    const t = s.tracks.solo;
    const p = d.p != null ? d.p : soloStayP(s);
    return [
      { t: `${josa(t.agN, '과와')} 재계약`, h: d.up ? `회사 몫 ${pctN(t.cut)} → ${pctN(d.stayCut)}로 올린다 · 4년` : `회사 몫 ${Math.round(d.stayCut * 100)}%로 낮춰 준다 · 4년${p < 1 ? ` · 회사가 받아 줄 가능성 ${fmtPct(p)}` : ''}`, f: s => { if (!U.chance(p)) { t.hist.push(`${t.agN} (재계약 불발)`); t.exAg = t.ag; t.st = 'indie'; t.ag = null; t.agN = ''; t.cut = 0; t.tier = 0; t.debt = 0; t.nextRel = 3; t.subSong = t.subLyr = false; return '회사가 재계약을 거절했다. 이제 인디로 활동한다.' + fx(s, { stress: 6 }); } t.sayM = (t.sayM || 0) + (t.months || 0); t.months = 0; t.contract = 48; t.cut = d.stayCut; return `${josa(t.agN, '과와')} 재계약했다.`; } },
      { t: '회사를 나와 인디로 활동한다', f: s => { t.hist.push(`${t.agN} (계약 만료)`); t.exAg = t.ag; t.st = 'indie'; t.ag = null; t.agN = ''; t.cut = 0; t.tier = 0; t.debt = 0; t.nextRel = 3; t.subSong = t.subLyr = false; s.cd.agOffer = s.t + 2; return '회사를 나와 혼자 음악을 하기로 했다.'; } },
    ];
  },
});
E({
  id: 'solo_jp', cat: '해외 진출', title: '일본 투어 제안', tag: 'career',
  cond: s => trackOn(s, 'solo'),
  text: s => `일본 공연 기획사에서 소극장 투어를 해 보자는 연락이 왔다. 일본어는 ${lvi(me(s), 'jp')}레벨.`,
  ch: () => [
    { t: '일본 투어를 간다', f: s => { s.tracks.solo.jp = true; const add = Math.round((5000 + s.fans.kr * 0.1) * (0.5 + lv(me(s), 'jp') / 100)); earn(s, Math.round(add * 3000 * coldPayM(s, 'solo')), '일본 공연'); useSkill(s, me(s), 'jp', 2); milestone(s, `${age(s)}세에 일본 투어를 했다.`); return '일본 투어를 다녀왔다.' + fx(s, { fjp: add, stress: 6 }); } },
    { t: '거절한다', f: () => '일본 투어는 다음으로 미뤘다.' },
  ],
});
E({
  id: 'solo_us', cat: '해외 진출', title: '미국 레이블 제안', tag: 'career',
  cond: s => trackOn(s, 'solo'),
  text: s => `미국 레이블에서 영어 싱글을 내 보자고 한다. 영어는 ${lvi(me(s), 'en')}레벨.`,
  ch: () => [
    { t: '미국 싱글을 낸다', f: s => { s.tracks.solo.us = true; const add = Math.round((3e4 + totalFans(s) * 0.05) * (0.4 + lv(me(s), 'en') / 100)); useSkill(s, me(s), 'en', 2); milestone(s, `${age(s)}세에 미국 싱글을 냈다.`); return '미국 싱글을 냈다.' + fx(s, { fus: add, stress: 6 }); } },
    { t: '거절한다', f: () => '미국 진출 제안을 거절했다.' },
  ],
});
// 오디션 프로그램 (직업이 없을 때 하는 지원 — game.js AA_OWN): 노래로 겨루는 것과 랩으로 겨루는 것이 따로 있다
const TV_AUD = { vocal: ['별의 무대', '싱어 게이트', '보이스 로드', '노래의 탄생'], rap: ['라임 로드', '비트 위의 왕', '스트릿 마이크', '랩 그라운드'] };
function tvAudWhy(s, k) {
  if (s.army) return '군 복무 중';
  if (age(s) < 15 || age(s) > 32) return '15~32세만 나갈 수 있다';
  if (artistContract(s)) return artistContractWhy(s);
  if (s.cd['tvAud_' + k] > s.t) return '1년에 한 번만 나갈 수 있다';
  if (hasQ(s, 'tv_audres')) return '다른 오디션 프로그램 결과를 기다리는 중';
  if (lv(me(s), k) < 15) return `${SKILLS[k].n}${josa(SKILLS[k].n, '이가').slice(SKILLS[k].n.length)} 15레벨 이상이어야 한다`;
  return '';
}
for (const k of ['vocal', 'rap']) ACT_APPLY.push({
  id: 'tv_aud_' + k, cat: 'music', n: k === 'rap' ? '오디션 프로그램 (랩)' : '오디션 프로그램 (노래)', ic: '📺',
  h: s => `${k === 'rap' ? '랩' : '노래'} 실력으로 겨루는 방송이다. 높이 올라가면 팬이 크게 늘고 기획사에서 계약 제안이 온다 · 결과는 두 달 뒤 · 지금 ${SKILLS[k].n} ${has(me(s), k) ? lvi(me(s), k) + '레벨' : '못 함'}`,
  ok: s => !tvAudWhy(s, k), why: s => tvAudWhy(s, k),
  run: s => { const show = U.pick(TV_AUD[k]); s.cd['tvAud_' + k] = s.t + 12; queueEv(s, 'tv_audres', 2, { show, type: k }); return `오디션 프로그램 「${show}」에 ${josa(k === 'rap' ? '랩' : '노래', '으로')} 지원했다.` + fx(s, { stress: 5 }); },
});
// 예전 세이브에 남아 있을 수 있는 지원 창 (지금은 쓰지 않는다)
E({
  id: 'tv_aud', cat: '오디션 프로그램', title: '오디션 프로그램 지원', tag: 'career',
  init(s, d) { d.show = U.pick(TV_AUD.vocal); },
  text: (s, d) => `오디션 프로그램 「${d.show}」 참가자를 모집한다. 무엇으로 나갈까?\n\n무대 매너(예능)와 외모도 본다.`,
  ch: (s, d) => [['vocal', '노래로 나간다'], ['rap', '랩으로 나간다']].filter(([k]) => has(me(s), k)).map(([k, n]) => ({ t: n, h: `${SKILLS[k].n} ${lvi(me(s), k)}레벨`, f: s => { s.cd.tvAud = s.t + 12; queueEv(s, 'tv_audres', 2, { show: d.show, type: k }); return `「${d.show}」에 ${josa(k === 'rap' ? '랩' : '노래', '으로')} 지원했다.` + fx(s, { stress: 5 }); } })).concat([{ t: '그만둔다', f: () => '이번엔 나가지 않기로 했다.' }]),
});
// v238: 결과가 좋을수록 더 많은 기획사가, 더 높은 등급에서 연락해 온다. 연락해 온 곳 중 하나를 골라 계약 이야기를 한다 (사용자 결정)
//   등급 r: 첫 회 탈락 0 · 중간 탈락 1 · TOP 10 2 · TOP 3 3 · 우승 4
//   몇 곳 (tvAudN): 첫 회 탈락 0 · 중간 탈락은 가끔(15%) 1곳 · TOP 10은 1~2곳 · TOP 3는 1~3곳(대개 2곳) · 우승은 2~3곳
//   어느 회사 (tvAudW, 회사마다 뽑힐 무게): 대형 2·(r−2)³ → TOP 3 2 · 우승 16 / 중형 (r−1)² → TOP 10 1 · TOP 3 4 · 우승 9 / 소형 3÷r → 중간 탈락 3 · TOP 10 1.5 · TOP 3 1 · 우승 0.75
//     등급이 오를수록 큰 회사 쪽 무게가 갈수록 가파르게 커진다 (일직선이 아니다 — 사용자 규칙)
//   내 유형(보컬 · 래퍼)을 잘 안 뽑는 회사(game.js coMisfit)는 드물게만 연락한다: 연락 한 건마다 열에 한 번만 안 맞는 회사 중에서 뽑고, 나머지는 맞는 회사 중에서 뽑는다
//     (처음에는 안 맞는 회사의 무게만 0.12배로 낮췄는데, 맞는 큰 회사가 두세 곳뿐이라 그 회사들이 뽑히고 나면 남은 자리를 안 맞는 회사가 차지했다 — 우승 연락의 20~30%)
//   해외 회사 · 나를 내보낸 회사(agCut) · 직전 소속사(솔로 exAg)는 뺀다. 맞는 회사가 다 떨어지면 그 자리는 비운다
//   업계 냉대(game.js coldOfferM)는 연락 하나하나에 곱한다 (가요계에서 갑자기 그만뒀으면 연락이 거의 사라진다)
//   협상력: 우승 0.75 · TOP 3 0.5 · TOP 10 0.3 · 중간 탈락 0.2
const TV_AUD_R = { '첫 회 탈락': 0, '중간 탈락': 1, 'TOP 10': 2, 'TOP 3': 3, '우승': 4 };
const TV_AUD_LEV = [0, 0.2, 0.3, 0.5, 0.75], TV_AUD_MISFIT = 0.1;
function tvAudN(r) { return r >= 4 ? (U.chance(0.6) ? 3 : 2) : r === 3 ? U.wpick([1, 2, 3], n => [0, 0.2, 0.55, 0.25][n]) : r === 2 ? (U.chance(0.3) ? 2 : 1) : r === 1 ? (U.chance(0.15) ? 1 : 0) : 0; }
function tvAudW(r, tier) { return tier >= 3 ? 2 * Math.pow(Math.max(0, r - 2), 3) : tier === 2 ? Math.pow(Math.max(0, r - 1), 2) : r >= 1 ? 3 / r : 0; }
function tvAudAgs(s, res, type) {
  const r = TV_AUD_R[res] || 0, ex = (s.tracks.solo || {}).exAg, out = [];
  let pool = musicAgencies().filter(a => a.mkt === 'kr' && a.id !== ex && !agCut(s, a.id)).map(a => ({ a, w: tvAudW(r, a.tier), mis: coMisfit('music', a.con, type) })).filter(x => x.w > 0);
  for (let n = tvAudN(r); n > 0 && pool.length; n--) {
    const mis = U.chance(TV_AUD_MISFIT);
    let P = pool.filter(x => x.mis === mis);
    if (!P.length && mis) P = pool.filter(x => !x.mis);
    if (!P.length) continue;
    const x = U.wpick(P, y => y.w); pool = pool.filter(y => y !== x);
    if (U.chance(coldOfferM(s, 'solo'))) out.push(x.a);
  }
  return out.sort((a, b) => b.tier - a.tier).map(a => a.id);
}
// 연락해 온 회사들. 예전 세이브에 떠 있던 결과 창(d.ag 한 곳 · 우승과 TOP 3만)은 그 한 곳만
function tvAudList(d) { return (d.ags || ((d.res === '우승' || d.res === 'TOP 3') && d.ag ? [d.ag] : [])).filter(id => AG[id]); }
function tvAudOfferTxt(d, L) {
  if (!L.length) return '';
  return L.length === 1 ? `

${AG[L[0]].n}(${TIER_N[AG[L[0]].tier]} 기획사)에서 솔로 ${soloTypeN(d.type)} 계약을 제안했다.` : `

방송이 끝나자 여러 곳에서 연락이 왔다. ${L.length}곳 모두 솔로 ${soloTypeN(d.type)} 계약을 하자고 한다. 한 곳을 골라 계약 이야기를 해 볼 수 있다.`;
}
// 회사마다 '계약 이야기를 해 본다' + 맨 끝에 거절. pre: 고르기 전에 한 번 할 일 (상금 · 기록), okTxt · noTxt: 기록 글
function tvAudCh(s, d, L, pre, okTxt, noTxt) {
  const lev = TV_AUD_LEV[TV_AUD_R[d.res] || 0] || 0.2;
  return L.map(id => ({ t: `${josa(`「${AG[id].n}」`, '과와')} 계약 이야기를 해 본다`, h: `${TIER_N[AG[id].tier]} 기획사 · ${AG[id].con}`, f: s => { if (pre) pre(s); soloNego(s, id, d.type, lev, { tvBack: { show: d.show, type: d.type, res: d.res, ags: L.filter(x => x !== id) } }); return okTxt; } }))
    .concat([{ t: L.length > 1 ? '모두 거절한다' : '거절한다', f: s => { if (pre) pre(s); return noTxt; } }]);
}
// 계약 이야기가 깨지면(내가 거절 · 회사가 제안을 거둠) 연락해 온 다른 회사가 남아 있는 동안 다시 고른다 (NEGO.solo)
function tvAudBack(s, d) { const b = d && d.tvBack; if (b && b.ags && b.ags.length) queueEv(s, 'tv_audpick', 0, { show: b.show, type: b.type, res: b.res, ags: b.ags }, true); }
E({
  id: 'tv_audres', cat: '오디션 프로그램', title: '오디션 프로그램 결과', tag: 'career',
  init(s, d) {
    const p = me(s);
    const sc = soloScore(s, d.type) + lv(p, 'variety') * 0.1 + (p.tal.star - 50) * 0.1 + pm(s, 'audition', 0) + U.normal(0, 6);
    d.res = sc >= 42 ? '우승' : sc >= 35 ? 'TOP 3' : sc >= 28 ? 'TOP 10' : sc >= 20 ? '중간 탈락' : '첫 회 탈락';
    d.fans = Math.round({ '우승': 250000, 'TOP 3': 120000, 'TOP 10': 40000, '중간 탈락': 6000, '첫 회 탈락': 400 }[d.res] * popSpeed(s));
    s.fans.kr += d.fans;
    useSkill(s, p, d.type, 3);
    // 그사이 전속 계약을 했으면 연락이 오지 않는다
    d.ags = artistContract(s) ? [] : tvAudAgs(s, d.res, d.type);
  },
  text: (s, d) => `「${d.show}」 결과: ${d.res}.

방송 덕분에 팬이 ${fmtFans(d.fans)} 늘었다.` + tvAudOfferTxt(d, tvAudList(d)),
  ch(s, d) {
    // 우승 상금은 무엇을 고르든 받는다
    const after = s => { milestone(s, `${age(s)}세에 오디션 프로그램 「${d.show}」에서 ${d.res}${josa(d.res, '을를').slice(d.res.length)} 했다.`); if (d.res === '우승') earn(s, 1e8, '오디션 우승 상금'); };
    const L = tvAudList(d);
    if (L.length && !artistContract(s)) return tvAudCh(s, d, L, after, `「${d.show}」 ${d.res}.`, `「${d.show}」 ${d.res}. 계약 제안은 ${L.length > 1 ? '모두 ' : ''}거절했다.`);
    return [{ t: '확인', f: s => { after(s); return `「${d.show}」 ${d.res}.` + fx(s, { stress: d.fans >= 3e4 ? -6 : 5 }); } }];
  },
});
E({
  id: 'tv_audpick', cat: '오디션 프로그램', title: '남은 계약 제안', tag: 'career',
  cond: s => true,
  init(s, d) { d.ags = (d.ags || []).filter(id => AG[id] && !agCut(s, id)); if (!d.ags.length || artistContract(s)) d.skip = true; },
  text: (s, d) => `「${d.show}」 뒤에 연락해 온 곳이 아직 ${d.ags.length}곳 남아 있다. ${d.ags.length > 1 ? '한 곳을 골라' : '여기와'} 계약 이야기를 해 볼 수 있다.`,
  ch: (s, d) => tvAudCh(s, d, d.ags, null, '', `남은 계약 제안은 ${d.ags.length > 1 ? '모두 ' : ''}거절했다.`),
});

// 가면을 쓰고 노래로만 겨루는 프로그램 (직업이 없을 때 · 솔로 가수 창의 지원 — game.js AA_OWN). 이미 이름이 알려진 사람이 스스로 나간다
const MASK_SHOWS = ['얼굴 없는 무대', '가면 속 목소리', '목소리만 들려요', '가면 뒤의 가수', '정체를 밝혀라', '숨은 목소리 찾기'];
const MASKS = ['해바라기', '고양이 집사', '달빛 토끼', '붉은 장미', '눈사람', '등대지기', '종이비행기', '꿀벌 기사', '구름 위 산책'];
function maskWhy(s) {
  const p = me(s);
  if (s.army) return '군 복무 중';
  if (age(s) < 16) return '16세부터 나갈 수 있다';
  if (totalFans(s) < 5000) return '이름이 어느 정도 알려진 사람만 섭외한다 (팬 5천 명 이상)';
  if (lv(p, 'vocal') < 20) return '보컬이 20레벨 이상이어야 한다';
  if (s.cd.mask > s.t) return '1년에 한 번만 나갈 수 있다';
  if (hasQ(s, 'mask_res')) return '방송을 기다리는 중이다';
  return '';
}
ACT_APPLY.push({
  id: 'mask', cat: 'music', n: '가면 쓰고 노래하는 대결 프로그램', ic: '🎭',
  h: s => '정체를 숨기고 노래 실력으로만 겨룬다. 오래 살아남을수록, 정체가 뜻밖일수록 화제가 된다 · 방송은 두 달 뒤',
  ok: s => !maskWhy(s), why: s => maskWhy(s),
  run: s => { const show = U.pick(MASK_SHOWS), mask = U.pick(MASKS); s.cd.mask = s.t + 12; queueEv(s, 'mask_res', 2, { show, mask }); useSkill(s, me(s), 'vocal', 1); return `「${show}」에 나가기로 했다. 가면은 '${mask}'.`; },
});
E({
  id: 'mask_res', cat: '지원', title: s => '가면을 벗는 순간', tag: 'career',
  init(s, d) {
    const p = me(s);
    const sc = lv(p, 'vocal') * 0.8 + lv(p, 'variety') * 0.1 + U.normal(0, 6);
    d.round = sc >= 52 ? 5 : sc >= 44 ? 4 : sc >= 36 ? 3 : sc >= 28 ? 2 : 1;
    // 노래로 알려진 사람이 아닐수록 정체가 공개될 때 더 놀란다
    const singer = ['idol', 'solo', 'band'].some(id => trackOn(s, id));
    d.surprise = !singer;
    const base = [0, 800, 2500, 6000, 15000, 40000][d.round] * (d.surprise ? 1.6 : 1) * (0.6 + Math.log10(1 + totalFans(s)) / 8);
    d.fans = Math.round(base * popSpeed(s) * myRoom(s, 'kr'));
    s.fans.kr += d.fans;
    useSkill(s, p, 'vocal', d.round);
    if (d.round === 5) milestone(s, `${age(s)}세에 「${d.show}」에서 최종 우승을 차지했다.`);
  },
  text: (s, d) => `「${d.show}」 방송. '${d.mask}' 가면을 쓰고 무대에 섰다.\n\n${d.round === 5 ? '끝까지 살아남아 왕좌에 올랐다! 몇 주 동안 가면을 지켰다.' : `${d.round}라운드에서 떨어졌다.`} 가면을 벗자 ${d.surprise ? '객석이 술렁였다. 노래를 이렇게 잘하는 줄 아무도 몰랐다.' : '반가운 탄성이 터졌다.'}\n\n새 팬 ${fmtFans(d.fans)}`,
  ch: (s, d) => [{ t: '확인', f: s => `「${d.show}」에 '${d.mask}' 가면을 쓰고 나갔다. ${d.round === 5 ? '최종 우승!' : `${d.round}라운드 탈락.`}` + fx(s, { pop: d.round >= 3 ? 3 : 1, fame: d.round >= 3 ? 4 : 1, stress: d.round >= 3 ? -5 : -1 }) }],
});

// ════════ 솔로 뮤지션 (연주가) ════════
// 악기 하나로 활동한다. 공연, 연주 앨범, 다른 가수의 녹음에 세션으로 참여하기
const INSTS = ['guitar', 'bass', 'piano', 'keyboard', 'drum'];
function playerBlock(s) {
  if (s.army) return '군 복무 중';
  if (age(s) < 14) return '14세부터 할 수 있다';
  if (!INSTS.some(k => lv(me(s), k) >= 15)) return '악기 하나는 15레벨 이상이어야 한다';
  return '';
}
JOB_APPLY.push({
  id: 'player_start', trk: 'player', g: '🎹 솔로 뮤지션 (연주가)', n: '연주가로 활동 시작', show: s => !trackOn(s, 'player'),
  h: s => '악기 하나로 공연하고 연주 앨범을 낸다 · 실력이 쌓이면 다른 가수의 녹음 세션 의뢰가 들어온다',
  ok: s => !playerBlock(s), why: s => playerBlock(s),
  run: s => { fireEvent(s, 'player_pick', {}); return ''; },
});
E({
  id: 'player_pick', cat: '연주가', title: '어떤 악기로 활동할까?', tag: 'career',
  text: () => '연주가로 무대에 서 보자. 어떤 악기로 활동할까?',
  ch: s => INSTS.filter(k => lv(me(s), k) >= 15).map(k => ({ t: `${SKILLS[k].n} (${lvi(me(s), k)}레벨)`, f: s => { const old = s.tracks.player; s.tracks.player = { st: 'active', inst: k, months: 0, rel: old.rel || 0, nextRel: U.int(6, 9), rep: old.rep || 5, sessions: old.sessions || 0, bestPeak: old.bestPeak || null, yearBest: 0, sn: old.sn, hist: old.hist || [], liveT: old.liveT, liveN: old.liveN, ostMs: old.ostMs, xcd: old.xcd, ostN: old.ostN, ostHit: old.ostHit, featN: old.featN, featHit: old.featHit }; milestone(s, `${age(s)}세에 ${SKILLS[k].n} 연주가로 활동을 시작했다.`); return `${SKILLS[k].n} 연주가로 활동을 시작했다. 일정에 '연주 활동'을 넣어야 공연을 한다.`; } })).concat([{ t: '그만둔다', f: () => '다음에 하기로 했다.' }]),
});
CAREERS.player = {
  n: '솔로 뮤지션 (연주가)', ic: '🎹',
  desc: '악기 하나로 활동하는 연주가. 다른 가수의 녹음에 세션으로도 참여한다.',
  act: { n: '연주 활동 (공연·연습)', ic: '🎹', g: '직업 활동', eff: [['내 악기', '↑↑', 1], ['팬', '↑', 1], ['스트레스', '↑', 0]] },
  status(s, t) { if (t.st !== 'active') return t.endNote || ''; return `${SKILLS[t.inst].n} 연주가${ownCo(s, 'player') ? ` · ${ownCoTag(s, 'player')}` : ''} · 연주 앨범 ${t.rel}장 · 세션 ${t.sessions}번 · 업계 평판 ${Math.round(t.rep)}`; },
  short(s, t) { return `${SKILLS[t.inst].n} 연주가`; },
  title(s, t) { return t.rel || t.sessions ? `${SKILLS[t.inst].n} 연주가` : null; },
  mainSk(s, t) { return t.inst; },
  info(s, t) { const p = me(s); return [['내 실력', [t.inst, 'compose'].filter(k => has(p, k)).map(k => `${SKILLS[k].n} ${lvi(p, k)}`).join(' · ')], ['팬', fmtFans(totalFans(s))], ['연주 앨범', `${t.rel}장${t.bestPeak ? ` · 최고 ${t.bestPeak}위` : ''}`], ['세션 참여', `${t.sessions}번`], ['업계 평판', `${Math.round(t.rep)}`]]; },
  actions(s, t) { return t.st === 'active' ? [{ t: '연주가 활동 그만두기', ok: true, danger: true, confirm: '정말 연주가 활동을 그만둘까요?', run: s => { t.st = 'ended'; t.endNote = `${SKILLS[t.inst].n} 연주가 활동 종료`; t.hist.push(t.endNote); return '연주가 활동을 그만뒀다.'; } }] : []; },
  monthly(s, t) {
    if (t.st !== 'active') return;
    t.months++;
    if (calM(s) === 11) musicAwards(s, t, actName(s, 'player'), false, 'player');
    const n = slotsOn(s, 'c_player'), p = me(s);
    // 세션 의뢰는 실력과 평판이 쌓이면 일정과 상관없이 온다
    if (lv(p, t.inst) >= 25 && U.chance(0.02 + t.rep / 900) && !s.inbox.some(m => m.kind === 'session')) {
      const a = makeArtist(s, t.rep);
      sendMsg(s, 'session', { from: `${a.name} 앨범 제작팀`, title: `${SKILLS[t.inst].n} 세션 의뢰`, months: 6, d: { a, fee: Math.round((30 + a.tier * 40 + t.rep * 2) * awMul(s, 'player') * coldPayM(s, 'player') * 1e4) } });
    }
    if (!n) return;
    practice(s, p, t.inst, 1.4 * n, 1);
    const lvl = lv(p, t.inst), pf = lvl + talB(p.tal.looks, false);
    const g = Math.max(0, Math.round((pf - 12) * U.fl(0.8, 2.5) * (1 + Math.log10(1 + s.fans.kr) / 3) * access(s) * n * popSpeed(s) * 0.7 * myRoom(s, 'kr')));
    s.fans.kr += g;
    earn(s, Math.round((15 + Math.max(0, pf)) * 1e4 * (0.4 + Math.min(1.2, s.fans.kr / 5e4)) * (1 + (n - 1) * 0.4) * coldPayM(s, 'player')), '공연·레슨');
    addStress(s, 1.5);
    t.rep = U.clamp(t.rep + (lvl - 30) / 200, 0, 100);
    t.nextRel--;
    if (t.nextRel <= 0 && !hasQ(s, 'player_relres')) { t.nextRel = U.int(8, 12); const title = U.pick(['피아노 소품집', '밤의 연주', '현 위의 계절', '리듬 노트', '손끝의 기록', '조용한 방', '즉흥 일기']) + (t.rel ? ` ${t.rel + 1}` : ''); queueEv(s, 'player_relres', 1, { title }); addLog(s, `연주 앨범 「${title}」 녹음을 시작했다.`, 'career'); }
    if ((t.inst === 'piano' || t.inst === 'keyboard') && lvl >= 55 && U.chance(0.01) && !s.inbox.some(m => m.kind === 'recital')) sendMsg(s, 'recital', { from: U.pick(['예술의 숲 콘서트홀', '한강 아트센터', '별빛 문화재단']), title: '독주회 제안', months: 8, d: { fee: Math.round((300 + lvl * 10) * coldPayM(s, 'player') * 1e4) } });
  },
};
// 남의 노래를 부르는 가수나 그룹 (작곡·작사·세션·프로듀싱 의뢰에 쓴다)
function makeArtist(s, rep) {
  const tier = U.wpick([1, 2, 3], w => [6, 3, 1 + rep / 15][w - 1]);
  const kind = U.pick(['걸그룹', '보이그룹', '솔로 가수', '밴드']);
  const name = freshName(() => kind === '솔로 가수' ? genName(U.chance(0.5) ? '여' : '남', calY(s) - U.int(20, 45)) : kind === '밴드' ? U.pick(BAND_NAMES) : groupNameRaw());
  return { name, kind, tier };
}
INBOX.session = {
  ic: '🎚️',
  text: (s, m) => `${m.d.a.name}(${TIER_N[m.d.a.tier]} 기획사 ${m.d.a.kind})의 새 앨범 녹음에 ${SKILLS[s.tracks.player.inst || 'guitar'].n} 세션으로 참여해 달라는 의뢰다. 보수 ${fmtWon(m.d.fee)}.`,
  ch: (s, m) => [
    { t: '참여한다', ok: s => trackOn(s, 'player'), f: s => { const t = s.tracks.player; earn(s, m.d.fee, '세션 연주비'); t.sessions++; t.rep = U.clamp(t.rep + 1 + m.d.a.tier * 0.5, 0, 100); useSkill(s, me(s), t.inst, 2); addWork(s, { type: '세션 참여', pay: m.d.fee, title: songTitle(), by: m.d.a.name, sc: 50, note: `${SKILLS[t.inst].n} 세션` }); return `${m.d.a.name} 앨범에 ${SKILLS[t.inst].n} 세션으로 참여했다.` + fx(s, { stress: 2 }); } },
    { t: '거절한다', f: s => '세션 의뢰를 거절했다.' },
  ],
};
INBOX.recital = {
  ic: '🎼',
  text: (s, m) => `「${m.from}」에서 단독 독주회를 열어 보자고 한다. 출연료 ${fmtWon(m.d.fee)}. 준비하는 동안 연습량이 많아진다.`,
  ch: (s, m) => [
    { t: '연다', ok: s => trackOn(s, 'player'), f: s => { const t = s.tracks.player; const lvl = lv(me(s), t.inst); const good = lvl + U.normal(0, 8) >= 58; earn(s, m.d.fee, '독주회 출연료'); practice(s, me(s), t.inst, 3, 1); t.rep = U.clamp(t.rep + (good ? 6 : 1), 0, 100); addWork(s, { type: '독주회', pay: m.d.fee, title: m.from, sc: good ? 75 : 55, note: good ? '기립 박수' : '무난한 공연' }); if (good) milestone(s, `${age(s)}세에 「${m.from}」에서 독주회를 열었다.`); return good ? '독주회가 끝나자 관객들이 일어서서 박수를 쳤다.' + fx(s, { fkr: U.int(800, 3000), stress: -6 }) : '독주회를 무사히 마쳤다.' + fx(s, { fkr: U.int(100, 600) }); } },
    { t: '거절한다', f: () => '독주회 제안을 거절했다.' },
  ],
};
// 연주 앨범의 무대 사진 (v174): 곡 카드가 없어서 발매 기념 연주회(d.live)의 모습으로 만든다. 한 번 만들면 사건에 붙여 둔다
function plioPlayer(s, d) {
  if (d.pl !== undefined) return d.pl;
  if (d.sc == null || typeof plioSpec !== 'function') return d.pl = null;
  const L = d.live || {}, lsx = L.sx || '';
  return d.pl = plioSpec({ k: 'solo', t: `${actName(s, 'player')} 「${d.title}」 연주`, ch: `${PF.video.n} 뮤직`, me: actName(s, 'player'), sc: d.sc, rv: d.sc >= 80 ? 2 : d.sc >= 65 ? 1 : 0, vw: Math.pow(10, 3.4 + d.sc / 22), sx: lsx.length > 1 ? lsx[0] : lsx || (L.mi === 0 ? L.ms : ''), cos: L.cos });
}
E({
  // 중요한 연주회(첫 앨범 · 반응이 좋았을 때)는 요약에만 남기지 않고 창으로 (무대 창이 먼저 뜬다)
  id: 'player_relres', cat: '음원 성적', title: '연주 앨범 성적', tag: 'career', keepPop: (s, d) => !!(d.live && d.live.key),
  plio: (s, d) => plioPlayer(s, d),
  live: (s, d) => d.live,
  init(s, d) {
    const t = s.tracks.player;
    if (t.st !== 'active') { d.skip = true; return; }
    const p = me(s);
    const sc = songScore(s, { job: 'player', perf: lv(p, t.inst), q: lv(p, 'compose') * 0.6 + lv(p, t.inst) * 0.4, fans: s.fans.kr, tier: 0, bonus: t.rep * 0.05 - 6 });
    d.peak = sc >= 66 ? chartFromScore(sc) : null;
    jpopWork(s, 'player', sc);
    d.gain = Math.round(Math.max(0, fanGain(s, sc, 'kr', 0.5)) * myRoom(s, 'kr'));
    s.fans.kr += d.gain;
    d.roy = addCatalog(s, d.title, '연주', sc, 0.7, 'player');
    t.rel++; t.yearBest = Math.max(t.yearBest || 0, sc - 8);
    t.rep = U.clamp(t.rep + (sc - 50) / 6, 0, 100);
    addWork(s, { type: '연주 앨범', title: d.title, by: actName(s, 'player'), sc, note: d.peak ? chartText(d.peak) : sc >= 60 ? '평론가 호평' : '조용히 나왔다' });
    if (t.rel === 1) milestone(s, `${age(s)}세에 첫 연주 앨범 ${josa(`「${d.title}」`, '을를')} 냈다.`);
    d.sc = sc;
    // 무대 창 (12-3): 발매 기념 연주회
    d.live = liveStage({ k: 'player', vn: 'hall', place: '연주회', t: d.title, g: actName(s, 'player'), cn: actCall(s, 'player'), mem: [[actCall(s, 'player'), partN(t.inst)]], mi: 0, sc, key: t.rel === 1 || sc >= 85,
      z: { perf: (lv(p, t.inst) - 45) / 18, me: (lv(p, t.inst) - 45) / 18, q: (lv(p, 'compose') * 0.6 + lv(p, t.inst) * 0.4 - 45) / 15, fans: (Math.log10(1 + s.fans.kr) - 3.6) / 0.9 } });
  },
  text: (s, d) => `연주 앨범 ${josa(`「${d.title}」`, '이가')} 나왔다.\n\n${d.peak ? chartText(d.peak) : d.sc >= 60 ? '차트에는 못 올랐지만 평론가들이 좋게 봤다.' : '크게 알려지지는 않았다.'}\n한국 팬 +${fmtFans(d.gain)} · 매달 들어올 음원 수익 약 ${fmtWon(d.roy)}`,
  // v174: 결과 창을 인터넷 기사로 (ui.js newsEvHTML). 곡 기사와 같은 틀, 사진은 혼자 선 무대 (plioPlayer)
  html: (s, d) => d.sc != null && typeof newsEvHTML === 'function' ? newsEvHTML(s, d, EVENTS.player_relres.news(s, d)) : '',
  news(s, d) {
    const t = s.tracks.player, A = `${SKILLS[t.inst] ? SKILLS[t.inst].n + ' ' : ''}연주가 ${actName(s, 'player')}`, ts = d.gain > 0 ? [['⭐', `내 팬 ${sgnFans(d.gain)} → ${fmtFans(totalFans(s))}`, 'g']] : [];
    if (d.roy >= 1e4) ts.push(['🎧', `매달 들어올 음원 수익 약 ${fmtWon(d.roy)}`, 'g']);
    return { who: A, solo: true, what: '연주 앨범', unit: '앨범', t: d.title, peak: d.peak, wins: 0, show: false, by: '수록곡은 모두 직접 쓰고 연주했다.', sc: d.sc,
      end: d.live ? '발매를 기념해 연주회도 연다.' : '', pl: plioPlayer(s, d), live: d.live, ts };
  },
  ch: (s, d) => [{ t: '확인', f: () => `연주 앨범 ${josa(`「${d.title}」`, '을를')} 냈다.` }],
});

// ════════ 솔로 · 밴드 앨범 (v154: 앨범 제작 틀 album.js) ════════
// 회사 소속: 신곡 회의(회사가 컨셉을 정해 오고 나는 제안할 수 있다) → 회사(대표 · 전담 프로듀서 · A&R 팀장)가 나머지를 한다. '자작곡 쓰기 · 가사 쓰기'를 켜 두면 내 곡도 심사를 받는다
// 회사 없음(인디 · 내 회사 소속): 내가 대표 역할로 ① 기획 · 데모곡 확보 → 한 달 뒤 ② 곡 선정을 직접 한다. A&R 팀이 없어 모인 곡을 내가 전부 듣는다 (내 회사면 회사 A&R 팀장이 추린다)
// 밴드는 곡이 정해지면 편곡 회의(band_arr)를 거친다. 다음 곡 기획은 발매 3~6달 뒤, 기획에서 발매까지 석 달
function musPpl(s, k) { return k === 'band' ? [me(s)].concat(bandMembers(s, s.tracks.band)) : [me(s)]; }
function musFans(s, k) { return k === 'band' ? s.tracks.band.b.f : totalFans(s); }
function musRelQ(s, k) { return (k === 'band' ? ['band_rel', 'band_relres', 'band_arr', 'band_cb', 'band_plan', 'band_sel', 'band_meet'] : ['solo_rel', 'solo_relres', 'solo_plan', 'solo_sel', 'solo_meet']).some(id => hasQ(s, id) || (s.pending && s.pending.id === id)); }
// 매달: 다음 곡 차례가 되면 기획 창(인디) · 신곡 회의(회사 소속), 미뤄 둔 선정이 있으면 선정 창을 다시 띄운다. 회사가 곡을 정한 달에는 소식을 남긴다
function musAlbMonth(s, k) {
  const t = s.tracks[k];
  if (t.alb && t.alb.five && t.alb.at == null && t.st === 'signed') t.alb = null; // 인디 때 모아 둔 곡은 회사와 계약하면 없던 일로
  const a = t.alb;
  if (a && a.at != null) {
    if (a.npc && s.t - a.at === 1 && !a.told) { a.told = true; addLog(s, albNewsLine(s, a, k === 'band' ? `밴드 「${t.b.name}」 새 앨범에 실을` : '다음 솔로 신곡에 실을'), 'career'); }
    if (s.t - a.at > 6 && !musRelQ(s, k)) t.alb = null;
    return;
  }
  if (t.nextRel > 0 || musRelQ(s, k) || (k === 'band' && bandMissing(t).length)) return;
  // v233: 계약이 끝나기 직전(곡이 계약이 끝난 뒤에 나오게 될 때)에는 회사가 새 곡 준비를 시작하지 않는다. 회의에서 발매까지 석 달. 재계약하거나 회사를 나오면 이어진다
  if (t.st === 'signed' && !t.withGroup && t.contract - (k === 'band' ? t.cm || 0 : t.months || 0) <= 3) return;
  t.nextRel = 99;
  // v219: 회사 소속은 아이돌처럼 팬이 30만 명을 넘거나 활동 4년이 지나야 회의에서 의견을 낼 수 있다. 그 전에는 회사가 정한다
  if (t.st === 'signed' && !(a && a.five) && !musSay(s, k)) {
    musAlbStart(s, k, musCoPick(s, k)); // v234: 기획 · 심사 같은 과정 글은 남기지 않는다. 다음 달 '실을 곡이 정해졌다'만 알린다
    return;
  }
  queueEv(s, a && a.five ? k + '_sel' : t.st === 'signed' ? k + '_meet' : k + '_plan', 0, {});
}
// v230: 솔로는 같은 회사와 재계약하면 계약 개월(months)이 0으로 돌아가므로, 그 전까지 활동한 달을 sayM에 모아 함께 센다 (예전엔 재계약하면 회의에서 빠졌다). 밴드의 months는 활동 개월이라 그대로
function musSay(s, k) { const t = s.tracks[k]; return (k === 'band' && bandSpec(t, 'say')) || musFans(s, k) >= 3e5 || (t.months || 0) + (t.sayM || 0) >= 48; } // v252: 밴드 특약 '음악은 우리가 정한다'
// 그 컨셉이 무대에 서는 사람들에게 어울리는 정도 (곡 점수에 더해지는 만큼. 힙합은 랩 실력으로 본다: 랩 30레벨이 0)
function cFitV(s, P, c) { const R = cFit(s, c, P, stageYrs(s)); return R.rap != null ? (R.rap - 30) / 5 : cScoreB(R); }
function musFitV(s, k, c) { return cFitV(s, musPpl(s, k), c); }
// 회사가 미는 컨셉: 나이에 맞고, 가수에게 영 안 어울리지는 않는 것 가운데서 (절반은 유행 컨셉)
function musCoPick(s, k) {
  const P = musPpl(s, k), L = TRENDS.filter(c => cAgeOK(s, P, c, 1)), G = L.filter(c => musFitV(s, k, c) > -2), B = G.length ? G : L.length ? L : TRENDS;
  // v224: 회사는 한번 잡은 방향을 쉽게 바꾸지 않는다: 절반은 지난번에 회사가 고른 컨셉 그대로, 나머지 절반은 예전처럼 (유행 · 어울리는 것 가운데)
  const t = s.tracks[k];
  if (t.coCA !== t.ag) { t.coC = null; t.coCA = t.ag; } // 회사를 옮겼으면 새로 정한다
  // v235: 회사는 질린 분위기(네 번 연달아 낸 것)를 또 밀지 않는다
  const H = k === 'band' ? t.b : t, B2 = B.filter(c => cRunN(H, c) < C_TIRE_N - 1), BB = B2.length ? B2 : B; // v267 · v268: 밴드 · 솔로는 네 번째부터 팬이 빠져서 그 앞에서 바꾼다
  if (t.coC && BB.includes(t.coC) && U.chance(0.5)) return t.coC;
  return t.coC = U.chance(0.5) && BB.includes(s.trend) ? s.trend : U.pick(BB);
}
// 회사 소속: 컨셉이 정해지면 회사가 데모곡 모집 · 심사 · 선정을 하고 석 달 뒤에 나온다 (밴드는 한 달 뒤 편곡 회의를 거친다)
function musAlbStart(s, k, c) {
  const t = s.tracks[k], ag = AG[t.ag] || { tier: t.tier || 1, plan: 50 }, P = musPpl(s, k), who = agProd(s, t.ag, k === 'band' ? t.b : t);
  const r = albNpc(s, { tier: ag.tier, rep: ag.plan != null ? ag.plan : 50, sig: null, mem: P.slice(1), cs: [c], ok: x => cAgeOK(s, P, x, 1), boss: who.p, bossN: who.n, anr: agAnr(s, t.ag), fav: 6, my: !!t.subSong && has(me(s), 'compose'), lyr: !!t.subLyr && has(me(s), 'lyric') });
  const a = albKeep(s, r, true);
  if (k === 'band' && bandSpec(t, 'prod')) a.q += BAND_SPEC_PROD; // v252: 특약 '제작비를 더 쓴다'
  t.alb = a;
  if (who.p && who.p.ind) meetAt(s, who.p, k === 'band' ? `밴드 「${t.b.name}」 앨범` : '솔로 신곡', k);
  const o = { q: a.q, self: a.mine, lyr: a.lyrT, title: a.title, c: a.c, w: a.w, mk: a.mk, a, alb: 1 };
  if (k === 'band') queueEv(s, 'band_arr', 1, o, true); else queueEv(s, 'solo_relres', 3, o, true);
  return a;
}
for (const k of ['solo', 'band']) E({
  id: k + '_meet', cat: k === 'band' ? '밴드' : '신곡', title: k === 'band' ? '새 곡 회의' : '솔로 신곡 회의', tag: 'career',
  cond: s => s.tracks[k].st === 'signed',
  init(s, d) {
    const t = s.tracks[k], P = musPpl(s, k), L = TRENDS.filter(c => cAgeOK(s, P, c, 1));
    // v219: 회사는 영 안 어울리는 컨셉(랩을 못 하는데 힙합 등)을 밀지 않는다. 내가 제안할 수 있는 컨셉은 나에게 가장 잘 어울리는 두 가지
    d.c = musCoPick(s, k);
    d.alt = L.filter(x => x !== d.c).sort((a, b) => musFitV(s, k, b) - musFitV(s, k, a)).slice(0, 2);
    d.p = U.clamp(0.3 + Math.log10(1 + musFans(s, k)) / 20 + (s.rep - 50) / 200, 0.2, 0.85);
    if (k === 'band' && bandSpec(t, 'say')) { d.p = Math.min(0.95, d.p + BAND_SPEC_SAY); d.spec = 1; } // v252: 특약
    d.who = agProd(s, t.ag, k === 'band' ? t.b : t).n;
  },
  text: (s, d) => `${k === 'band' ? `밴드 「${s.tracks.band.b.name}」의 다음 앨범` : '다음 솔로 신곡'} 회의가 열렸다. ${josa(d.who, '은는')} '${d.c}' 컨셉으로 가려고 한다. 요즘 차트에선 '${s.trend}' 컨셉이 강세다.\n\n컨셉이 정해지면 회사가 데모곡을 모아 A&R 심사를 하고, 실을 곡을 정해 편곡 · 녹음을 거친다. 석 달쯤 걸린다.${s.tracks[k].subSong ? ' 내 곡도 데모곡 모집에 낸다.' : ''}\n\n${d.spec ? '계약서에 적은 대로, 새 곡 방향은 밴드가 먼저 말한다.' : '활동이 쌓인 만큼 나도 의견을 낼 수 있다.'}`,
  ch(s, d) {
    const go = c => { if (s.tracks[k].st === 'signed' && !s.tracks[k].alb) musAlbStart(s, k, c); };
    const nm = k === 'band' ? '새 곡' : '솔로 신곡';
    const C = [{ t: `회사 뜻대로 '${d.c}' 컨셉으로 간다`, tr: d.c === s.trend, h: `숙련도 ${gauge(cmGet(s, d.c))} ${Math.floor(cmGet(s, d.c))}${cTireH(k === 'band' ? s.tracks.band.b : s.tracks.solo, d.c, true)}`, f: s => { go(d.c); return `'${d.c}' 컨셉으로 ${nm} 준비를 시작했다.`; } }];
    d.alt.forEach(c => C.push({ t: `'${c}' 컨셉을 제안한다`, tr: c === s.trend, h: `받아들여질 가능성 ${fmtPct(d.p)} · ${k === 'band' ? '우리' : '나'}에게 ${albFit(s, musPpl(s, k), c)} · 숙련도 ${gauge(cmGet(s, c))} ${Math.floor(cmGet(s, c))}${cTireH(k === 'band' ? s.tracks.band.b : s.tracks.solo, c, true)}`, f: s => { const ok = U.chance(d.p); go(ok ? c : d.c); return ok ? `내 의견대로 '${c}' 컨셉으로 가기로 했다.` : `제안은 받아들여지지 않았다. 회사 뜻대로 '${d.c}' 컨셉으로 간다.`; } }));
    return C;
  },
});
// ── 인디 · 내 회사 소속: 내가 대표 역할 ──
// 제작비 (곡을 정할 때 낸다): 인디 · 내 회사 크기 차례
const MY_ALB_PROD = { solo: [80e4, 800e4, 1500e4, 2500e4], band: [60e4, 600e4, 1200e4, 2000e4] };
// v251: 인디 밴드(회사 없이 하는 밴드. 내 회사 소속은 아님)는 큐티를 하지 않는다. 기획사 · 내 회사 밴드는 여덟 가지 다
function bandIndie(s) { const t = s.tracks.band; return !!t && t.st === 'indie' && !ownCo(s, 'band'); }
function myAlbX(s, k) {
  const co = ownCo(s, k), of = ownCoF(s, k), tier = co ? coTier(co, of) : 0, prod = MY_ALB_PROD[k][tier], P = musPpl(s, k);
  // 처음부터 체크해 둘 컨셉: 내가 잘 아는 컨셉 · 나에게 어울리는 컨셉 · 유행 컨셉 순으로 따진다
  const fitN = c => ({ '잘 어울린다': 20, '무난하다': 10, '나이에 안 맞는다': -50 })[albFit(s, P, c)] || 0, H = k === 'band' ? s.tracks.band.b : s.tracks.solo, val = c => cmGet(s, c) + fitN(c) + (c === s.trend ? 5 : 0) - (cRunN(H, c) >= C_TIRE_N - 1 ? 99 : 0); // v269: 네 번째가 될 분위기는 처음 체크로 안 둔다
  const cl = k === 'band' && bandIndie(s) ? TRENDS.filter(c => c !== '큐티') : null, def = (cl || TRENDS).slice().sort((a, b) => val(b) - val(a))[0] || s.trend;
  return { tier, rep: co ? (co.f[of] || { rep: 0 }).rep : s.rep, sig: null, cl, def, mem: P.slice(1), prod, budget: Math.max(100e4, (jobMoney(s, k) - prod) * 0.5) };
}
function myAlbJudge(s, k) { return ownCo(s, k) && typeof coAnrLead === 'function' ? coAnrLead(s, ownCoF(s, k)) : null; }
function myMoneyN(s, k) { return ownCo(s, k) ? '자본금' : '내 돈'; }
function myAlbFit(s, k, c) { return albFit(s, musPpl(s, k), c) + (has(me(s), 'compose') ? ` · 내 숙련도 ${gauge(cmGet(s, c))}` : '') + cTireH(k === 'band' ? s.tracks.band.b : s.tracks.solo, c, true); }
function myPickRead(a, v) { const idx = a.five.map((x, i) => i).filter(i => albOn(v, 'p' + i)), ti = v.ti ? +String(v.ti).slice(1) : -1, pol = albPolRead(v); return { idx, ti: idx.includes(ti) ? ti : -1, pol, ly: pol.lyr === 'me' }; }
function myPickCost(s, x, ti, pol) { return (ti ? ti.price || 0 : 0) + albPolPay(s, x, pol) + x.prod; }
// 편곡자 · 작사가 후보 (v165, 앨범마다 한 번 정해 둔다). 작사는 내가 직접 쓸 수도 있다 (작사 특기)
function myPolC(s, k) { const t = s.tracks[k]; return t.alb.polC || (t.alb.polC = albPolCands(s, t.lastPol)); }
function myPolFields(s, k) {
  const p = me(s), co = ownCo(s, k) && typeof coPolBase === 'function', v = co && typeof coViewer === 'function' ? sk => coViewer(s, 'anr', sk, ownCoF(s, k)) : () => p;
  // v166: 내 회사 소속이면 사내 프로듀서에게 맡길 수 있다 (v173: 돈이 안 드는 칸에는 돈 이야기를 하지 않는다)
  const B = co ? coPolBase(s) : { arr: [{ v: '', label: '따로 맡기지 않는다', sub: '조금만 다듬어진다' }], lyr: [{ v: '', label: '따로 맡기지 않는다', sub: '조금만 다듬어진다' }] };
  if (has(p, 'lyric')) B.lyr.splice(1, 0, { v: 'me', label: '타이틀곡 가사는 내가 쓴다', sub: `작사 ${lvi(p, 'lyric')}레벨 · 실력만큼 곡이 달라지고, 작사 저작권료 몫이 생긴다` });
  return albPolFields(s, myAlbX(s, k), myPolC(s, k), s.tracks[k].lastPol, B, v);
}
function myAlbTbl(s, k) {
  const a = s.tracks[k].alb, v = ownCo(s, k) && typeof coViewer === 'function' ? coViewer(s, 'anr', 'compose', ownCoF(s, k)) : me(s);
  const H = k === 'band' ? s.tracks.band.b : s.tracks.solo; // v269: 타이틀로 내면 팬이 빠지는 분위기 (cTireTi)
  const rows = a.five.map((x, i) => { const c = x.mine ? me(s) : x.cid && s.people[x.cid]; return { k: 'p' + i, tr: x.c === s.trend, cells: {
    t: [x.title, `「${x.title}」`], by: [albBy(s, x), albBy(s, x)], c: [x.c, x.c + cTireTi(H, x.c)], lv: c ? coCellLv(v, c, 'compose', !!x.mine || x.src === 'mem') : [-1, '?'],
    q: coCellG(grade5(v, x.q, 'q', 'compose'), 'q'), m: x.m == null ? [-1, '-'] : coCellG(grade5(v, x.m, 'pot', 'compose')), p: [x.price, x.price ? fmtWon(x.price) : '-'] } }; });
  return { cols: [['t', '제목'], ['by', '작곡가'], ['c', '컨셉'], ['lv', '작곡 레벨'], ['q', '완성도'], ['m', '컨셉 숙련도'], ['p', '곡값']], rows, radio: { k: 'ti', n: '타이틀' }, sort: ['q', -1] };
}
function myAlbHead(s, k) {
  const t = s.tracks[k], p = me(s), co = ownCo(s, k);
  return `${k === 'band' ? `밴드 「${t.b.name}」 새 곡을` : '솔로 가수로 새 노래를'} 낼 때가 됐다.\n\n작곡 ${has(p, 'compose') ? lvi(p, 'compose') + '레벨' : '못 함'} · 작사 ${has(p, 'lyric') ? lvi(p, 'lyric') + '레벨' : '못 함'} · 요즘 유행 '${s.trend}'${k === 'band' && s.trend === '큐티' && bandIndie(s) ? ' (인디 밴드와는 안 어울린다)' : ''}\n` + (co ? `내 회사 ${josa(`「${co.name}」`, '이가')} 비용을 대고, 수익도 회사로 들어간다.` : '인디라서 비용은 내 돈으로 낸다.');
}
// 곡을 정하면: 돈을 치르고, 작곡가들을 만나고, 편곡 · 작사를 거쳐 두 달 뒤에 나온다 (밴드는 편곡 회의를 먼저)
function myAlbGo(s, k) {
  const t = s.tracks[k], a = t.alb, x = myAlbX(s, k), p = me(s), picks = a.sel.p.map(i => a.five[i]), ti = a.five[a.sel.ti];
  const cost = myPickCost(s, x, ti, a.sel.pol);
  jobPay(s, cost, k === 'band' ? '밴드 새 곡 제작비' : '신곡 제작비', k);
  for (const d of picks) { const c = d.cid && s.people[d.cid]; if (c && c.ind) { meetAt(s, c, `「${d.title}」`, k); bond(s, c, d === ti ? 3 : 1); const cm = coCm(c); cm[d.c] = Math.min(100, cm[d.c] + (100 - cm[d.c]) * (d === ti ? 0.06 : 0.02)); } }
  x.cs = a.cs; x.src = a.src;
  const pol = albPolish(s, x, a.sel.pol); // v173: '회사에서 편곡 · 작사'가 없어져 맡기지 않은 쪽은 조금만 다듬어진다
  // 타이틀곡 가사를 내가 쓰면: 내 작사 실력만큼 곡이 달라지고, 작사 저작권료 몫이 생긴다
  if (a.sel.ly) { pol.dq += U.clamp((lv(p, 'lyric') - 35) * 0.05, -2, 2.5); useSkill(s, p, 'lyric', 2); pol.lyr = '나'; }
  const mk = albMk(s, a, picks, ti, pol, '나');
  if (a.sel.ly) { const z = mk.pk.find(q => q.ti); if (z) z.ly = '나'; }
  const side = picks.filter(d => d !== ti);
  const keep = { at: s.t - 1, q: ti.q + pol.dq, side: side.length ? side.reduce((n, d) => n + d.q, 0) / side.length : null, c: ti.c, title: ti.title, cid: ti.cid || null, w: albBy(s, ti), mine: !!ti.mine, sub: side.filter(d => d.mine).map(d => d.title), lyrT: !!a.sel.ly, lyrS: [], mk };
  t.alb = keep;
  if (k === 'solo' && !t.sn) askStageName(s, 'solo');
  const o = { q: keep.q, self: keep.mine, lyr: keep.lyrT, title: ti.title, c: ti.c, w: keep.w, mk, a: keep, alb: 1 };
  if (k === 'band') queueEv(s, 'band_arr', 0, o, true); else queueEv(s, 'solo_relres', 2, o, true);
  return `${k === 'band' ? `밴드 「${t.b.name}」 새 곡에` : '솔로 신곡에'} 실을 곡을 정했다. 타이틀곡은 ${ti.mine ? '내가 쓴' : `${albBy(s, ti)}의`} 「${ti.title}」 ('${ti.c}' 컨셉). ${k === 'band' ? '편곡 회의를 하고' : '편곡과'} 녹음을 거쳐 두 달 뒤에 나온다. (${fmtWon(cost)})`;
}
TITLE_CB.myAlb = (s, d) => { const t = s.tracks[d.k]; if (!trackOn(s, d.k) || !t.alb || !t.alb.sel) return ''; t.alb.five[t.alb.sel.ti].title = d.title; return myAlbGo(s, d.k); };
for (const k of ['solo', 'band']) {
  const nm = k === 'band' ? '새 곡' : '솔로 신곡', cat = k === 'band' ? '밴드' : '신곡';
  const live = s => trackOn(s, k) && s.tracks[k].st !== 'signed' && (k !== 'band' || !!s.tracks.band.b);
  // ① 기획 · 데모곡 확보
  E({
    id: k + '_plan', cat, tag: 'career', title: k === 'band' ? '밴드 새 곡 기획' : '솔로 신곡 기획',
    cond: live,
    init(s, d) { if (!live(s)) d.skip = true; },
    text: (s, d) => { const j = myAlbJudge(s, k); return myAlbHead(s, k) + `\n\n컨셉과 곡을 모을 곳을 정하자. 여러 개를 같이 고를 수 있고, 고른 만큼 돈이 든다. ${j ? `모인 곡은 A&R 팀장 ${josa(j.name, '이가')} 다섯 곡으로 추려 오고,` : '회사가 없어 A&R 팀도 없다. 모인 곡은 내가 전부 들어 보고,'} 한 달 뒤에 실을 곡을 정한다.`; },
    card: 'plan-card', // v208
    form: (s, d) => { const x = myAlbX(s, k), H = k === 'band' ? s.tracks.band.b : s.tracks.solo; x.last = s.tracks[k].lastPlan; x.tired = c => cRunN(H, c) >= C_TIRE_N - 1; return albPlanForm(s, x, c => myAlbFit(s, k, c)); }, // v269: 네 번째가 될 분위기는 지난 기획에 있었어도 미리 체크하지 않는다
    sum: (s, d, v) => { const x = myAlbX(s, k), r = albPlanRead(s, x, v), n = ALB_SRC.filter(z => r.src.includes(z.k)).reduce((a, z) => a + albSrcCnt(x, z, r.cs.length), 0); return `컨셉 ${r.cs.length}개 · 데모곡 ${n}곡쯤 · 드는 돈 ${fmtWon(albPlanCost(x, r.cs, r.src))} · ${myMoneyN(s, k)} ${fmtWon(jobMoney(s, k))}`; },
    cancel: (s, d) => { s.tracks[k].nextRel = 3; return `${nm}은 석 달 뒤로 미뤘다.`; },
    cancelT: () => '이번엔 넘긴다',
    // 자동 플레이: 처음 체크된 컨셉 하나에 외부 공모 (작곡을 하면 내 곡도)
    sim: (s, d) => { const x = myAlbX(s, k), v = { s_open: true }; v['c_' + x.def] = true; if (lv(me(s), 'compose') >= 20) v.s_me = true; if (albWriters(x).length) v.s_mem = true; return v; },
    submit(s, d, v) {
      const t = s.tracks[k], x = myAlbX(s, k), r = albPlanRead(s, x, v);
      if (!r.cs.length) return { err: '컨셉을 하나 이상 골라 주세요' };
      if (!r.src.length) return { err: '곡을 모을 곳을 하나 이상 골라 주세요' };
      const cost = albPlanCost(x, r.cs, r.src);
      if (cost > 0 && jobMoney(s, k) < cost) return { err: `${myMoneyN(s, k)}이 ${fmtWon(cost - jobMoney(s, k))} 모자라요` };
      if (cost > 0) jobPay(s, cost, '기획 · 데모곡', k);
      t.lastPlan = { cs: r.cs.slice(), src: r.src.slice() }; // v165: 다음 기획에 그대로 체크해 둔다
      x.cs = r.cs; x.src = r.src;
      const demos = albDemos(s, x), j = myAlbJudge(s, k), sc = albScreen(s, x, demos, j), my = demos.find(z => z.mine);
      if (my) { useSkill(s, me(s), 'compose', 2); cmGain(s, my.c, 10); }
      t.alb = { cs: r.cs, src: r.src, n: demos.length, five: sc.five, by: j ? j.id : null };
      queueEv(s, k + '_sel', 1, {}, true);
      return { log: `${k === 'band' ? `밴드 「${t.b.name}」 ` : ''}${nm} 기획을 마쳤다. ${albDemoSay(r.cs, demos)}이 모였다.${my ? ' 나도 한 곡 썼다.' : ''}${cost ? ` (${fmtWon(cost)})` : ''}` };
    },
  });
  // ② 곡 선정: 실을 세 곡 + 타이틀곡, 편곡 · 작사를 맡길지, 타이틀곡 가사를 내가 쓸지
  E({
    id: k + '_sel', cat, tag: 'career', title: k === 'band' ? '밴드 새 곡 · 실을 곡 정하기' : '솔로 신곡 · 실을 곡 정하기',
    cond: live,
    init(s, d) { const a = s.tracks[k].alb; if (!live(s) || !a || !a.five || !a.five.length || a.at != null) { d.skip = true; return; } myPolC(s, k); },
    text: (s, d) => {
      const a = s.tracks[k].alb, j = a.by && s.people[a.by], need = Math.min(ALB_PICK, a.five.length), x = myAlbX(s, k);
      return `${nm}에 실을 곡을 정할 차례다.\n\n${j && a.n > a.five.length ? `모인 데모곡 ${a.n}곡 가운데 A&R 팀장 ${josa(j.name, '이가')} ${a.five.length}곡을 추려 왔다.` : `모인 데모곡 ${a.n}곡을 직접 들어 봤다.`} 실을 ${need}곡을 체크하고, 그중 타이틀곡을 하나 찍자.${cTireNote(k === 'band' ? s.tracks.band.b : s.tracks.solo, a.five)}\n\n타이틀곡 값과 제작비(${fmtWon(x.prod)})가 든다 · ${myMoneyN(s, k)} ${fmtWon(jobMoney(s, k))}`;
    },
    form: (s, d) => s.tracks[k].alb.five.map((z, i) => ({ k: 'p' + i, type: 'check', label: z.title })).concat(myPolFields(s, k)),
    tbl: (s, d) => myAlbTbl(s, k),
    sum: (s, d, v) => { const a = s.tracks[k].alb, r = myPickRead(a, v), x = myAlbX(s, k); return `체크 ${r.idx.length}곡${r.ti >= 0 ? ` · 타이틀 「${a.five[r.ti].title}」` : ''} · 드는 돈 ${fmtWon(myPickCost(s, x, r.ti >= 0 ? a.five[r.ti] : null, r.pol))} · ${myMoneyN(s, k)} ${fmtWon(jobMoney(s, k))}`; },
    // 두 번 미루면 모아 둔 곡들은 다른 가수에게 넘어가고, 다음에는 기획부터 다시 한다
    cancel: (s, d) => { const t = s.tracks[k], a = t.alb; t.nextRel = 3; if (a) { a.wait = (a.wait || 0) + 1; if (a.wait >= 2) t.alb = null; } return `${nm}은 석 달 뒤로 미뤘다.` + (a && !t.alb ? ' 모아 둔 곡들은 다른 가수에게 넘어갔다.' : ''); },
    cancelT: () => '이번엔 넘긴다',
    // 자동 플레이: 내 곡 · 싼 곡부터 세 곡, 맨 앞 곡을 타이틀로
    sim: (s, d) => { const F = s.tracks[k].alb.five, I = F.map((x, i) => i).sort((p, q) => (F[q].mine ? 1 : 0) - (F[p].mine ? 1 : 0) || F[p].price - F[q].price).slice(0, ALB_PICK), v = {}; I.forEach(i => v['p' + i] = true); v.ti = 'p' + I[0]; if (lv(me(s), 'lyric') >= 30) v.lyr = 'me'; return v; },
    submit(s, d, v) {
      const t = s.tracks[k], a = t.alb, need = Math.min(ALB_PICK, a.five.length), r = myPickRead(a, v), x = myAlbX(s, k);
      if (r.idx.length !== need) return { err: `실을 곡을 ${need}곡 체크해 주세요 (지금 ${r.idx.length}곡)` };
      if (r.ti < 0) return { err: '체크한 곡 가운데 타이틀곡을 하나 찍어 주세요' };
      const cost = myPickCost(s, x, a.five[r.ti], r.pol);
      if (jobMoney(s, k) < cost) return { err: `${myMoneyN(s, k)}이 ${fmtWon(cost - jobMoney(s, k))} 모자라요` };
      a.sel = { p: r.idx, ti: r.ti, pol: r.pol, ly: r.ly }; t.lastPol = Object.assign({}, r.pol);
      // 내가 쓴 곡이 타이틀이면 제목을 직접 짓는다
      if (a.five[r.ti].mine) { askTitle(s, 'myAlb', { title: a.five[r.ti].title, what: `${nm} 타이틀곡의`, k }); return { log: '' }; }
      return { log: myAlbGo(s, k) };
    },
  });
}
