'use strict';
// 화면 그리기와 버튼 처리

const $ = (sel, el = document) => el.querySelector(sel);
const UI = { speed: 1, lastSpeed: 1, overlay: null, timer: null, minimized: false, acts: [], onConfirm: null, openCats: {}, openGroups: { artist: true, staff: true, biz: true }, apTab: {}, trk: null, kid: null, pickSlot: null, pickQ: '', logLen: -1, logAge: -1 };
const SPEED_MS = { 1: 1500, 2: 750, 4: 360, 8: 160 };
// 모든 직업 파일을 읽었으니 직업 지원 · 한 번 하는 지원에 자숙과 겸직 규칙을 씌운다 (game.js)
gateApplies();

function show(id) { document.querySelectorAll('.screen').forEach(e => e.classList.toggle('hidden', e.id !== id)); }
function nl(t) { return U.esc(t).replace(/\n/g, '<br>'); }
// 사건 글자 꾸미기: WAS(취소선)·NOW(초록색) 표시를 태그로 바꾼다 (inbox.js)
// 평가 색 (v132): \u0005…\u0007 = 좋은 평(초록), \u0006…\u0007 = 나쁜 평(빨강). 표시가 없으면 애매한 평(검정). music.js evG · evB가 붙인다
function evCol(html) { return html.replace(/\u0005([^\u0007]*)\u0007/g, '<span class="ev-g">$1</span>').replace(/\u0006([^\u0007]*)\u0007/g, '<span class="ev-b">$1</span>'); }
// v219: '[새 특기: 영어]'는 어디서나 '🌱 새 특기 · 영어'로 보인다 (예전엔 토스트에서만 바뀌었다)
function rich(t) { return potH(evCol(nl(t).replace(/\u0001([^\u0002]*)\u0002/g, '<s class="was">$1</s>').replace(/\u0003([^\u0004]*)\u0004/g, '<b class="now">$1</b>'))).replace(/\[새 특기: ([^\]<]+)\]/g, '<span class="res-new">🌱 새 특기 · $1</span>'); }
// v190: 별 (work.js potSpec 'p' · '?'): 별 수 p = 잠재력 (우리 회사 사람들과 견줌). v417: 노란 별만 (사용자 — 흰 별 · 다른 색 없음)
//   v418: '?' = 정보가 부족하다 · '?0' = 스카우트한 사람의 수준이 너무 낮다 (글로 보인다). 예전 기록에 남은 표시 'cp' · 'fp' · 'fab' · '?f'도 읽는다 (맨 끝 숫자가 별 수)
const POT_WHY = { '?': '정보가 부족하다', '?0': '스카우트한 사람의 수준이 너무 낮다' };
function potBars(g) {
  g = String(g || ''); if (!/^(\?[0-5]?|[0-5]?[1-5]|[1-5]{3})$/.test(g)) return '';
  if (g[0] === '?') return `<span class="potv unk">${POT_WHY[g === '?0' ? g : '?']}</span>`;
  const p = +g[g.length - 1];
  return `<span class="potv" role="img" aria-label="잠재력 별 ${p}개">${'<i>★</i>'.repeat(p)}</span>`;
}
// 이미 HTML로 바꾼 글 속의 성장성 표시(work.js potTok)를 별로
function potH(h) { return String(h).replace(/\u0005(\?[0-5]?|[0-5]?[1-5]|[1-5]{3})\u0006/g, (m, g) => potBars(g)); }
let toastTimer = null;
// cls 'pt' (v180): 작품 기획처럼 창이 이어질 때 위쪽에 띄우는 여러 줄 토스트
function toast(msg, cls) { const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (cls ? ' ' + cls : ''); void t.offsetWidth; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), cls ? 3600 : 2600); }
function askConfirm(text, yes) {
  UI.onConfirm = yes;
  $('#ccard').className = 'mcard dw dw-q'; // v421: 확인 창도 결정 창 모양 — 왼쪽 빨강 '아니요' · 오른쪽 초록 '네'
  $('#ccard').innerHTML = `<div class="dw-b"><div class="dw-in"><div class="m-text">${nl(text)}</div></div></div><div class="hw-b"><button type="button" class="hw-bt no" data-confirm="0">아니요</button><button type="button" class="hw-bt go" data-confirm="1">네</button></div>`;
  $('#confirm').classList.remove('hidden');
}
function bar(v, max = 100, cls = '') { return `<div class="bar ${cls}"><i style="width:${U.clamp(v / max * 100, 0, 100)}%"></i></div>`; }

// ───── 시간 흐름 (턴제 실험, turn-test 갈래) ─────
// 실시간으로 흐르지 않는다. '진행'(Space)을 누르면 창(사건)이 뜨거나, 새 메시지가 오거나, 6개월(7세 전에는 1년)이 지날 때까지 한 달씩 넘어간다
// 넘어가는 동안 화면이 어두워지고 가운데에서 날짜가 넘어간다. 멈추면 그 사이 인생 기록을 모은 요약 창이 뜬다 (FM의 지난주 결과처럼)
// 고를 게 없는 사건은 창 없이 바로 처리되어 요약 창의 '특별한 일'에 강조된다 (game.js autoEvs)
const TURN_MS = 230;
// 일정 칸이 생기기 전(초등학교 입학 전)에는 최대 24개월까지 넘어가다 특별한 일(일상이 아닌 기록)이 생기면 멈춘다 (v121: 예전엔 7세까지 제한 없이)
// 초등학교에 들어가 일정을 정할 수 있게 되면 그 달에 멈추고, 그 뒤로는 최대 6개월
// v220: 중학교에 들어가기 전(초등학교 6학년까지)에는 일곱 살 전처럼 빨리 넘어간다 — 특별한 일이 있거나 일정 칸이 늘 때만 멈춘다
function turnKid(s) { return schoolYear(s) < 7; }
function turnMax(s) { return turnKid(s) ? 24 : 6; }
function turnKidSpecial(s, T) { const i = T.last ? s.log.lastIndexOf(T.last) + 1 : 0; return s.log.slice(i).some(x => x.k !== 'flavor'); }
// 예전 실시간 흐름을 부르던 자리(startLoop · kickLoop)는 그대로 두고 아무것도 하지 않는다
function startLoop() { }
function stopLoop() { clearTimeout(UI.timer); }
function ymOfT(s, t) { const m = s.birthMonth + t; return { y: s.birthYear + Math.floor(m / 12), m: m % 12 + 1 }; }
function turnGo(max) {
  const s = S;
  if (!s || s.ended || UI.turn) return;
  if (s.pending) { UI.minimized = false; showEvent(); return; }
  if (apBookHold(s)) { if (UI.overlay) closePanel(); UI.minimized = false; showEvent(); return; } // v363: 이달 공개 오디션 예약에 답하기 전에는 달을 넘기지 않는다
  if (UI.overlay) closePanel();
  const p = me(s);
  // v244: 메인 화면 특기 판의 '+N'(지난 진행에서 오른 만큼)을 위해 지금 레벨을 적어 둔다
  s.skPrev = {}; for (const k of learnedSkills(p)) s.skPrev[k] = lvi(p, k);
  // 요약에는 이번에 넘어간 동안 생긴 일만 넣는다 (창에서 고른 결과 · 버튼으로 한 일은 이미 아는 일이라 넣지 않는다)
  UI.turn = { max, kid: turnKid(s) && max > 1, sl0: slotCount(s), n: 0, last: s.log[s.log.length - 1] || null, t0: s.t, money: s.money, fans: totalFans(s), stress: Math.round(s.stress), g0: growSnap(s), why: '', co: trackOn(s, 'agency') ? s.tracks.agency.money : null, px: econOf(s).P, inc: (MONEY_TAP = {}), acc0: ledSnapA(s), gf0: ledGF(s) };
  $('#tcard').innerHTML = turnRunHTML(s); $('#tcard').classList.add('run'); $('#tcard').classList.remove('mr'); // v205: 진행 중 화면은 작게 그대로
  $('#turn').classList.remove('hidden');
  UI.timer = setTimeout(turnStep, TURN_MS);
}
function turnStep() {
  const s = S, T = UI.turn;
  if (!s || !T) return;
  const a0 = age(s);
  // 한 달 진행 중에 오류가 나도 게임이 멈추지 않게 한다 (오류는 콘솔에 남긴다)
  const t1 = s.t;
  try { tick(s); } catch (e) { console.error('한 달 진행 오류', e); toast('이번 달 계산에 문제가 있어 일부를 건너뛰었어요'); }
  if (s.t !== t1 || !s.pending) T.n++; // v363: 예약 창 때문에 달을 넘기지 않고 돌아오면 세지 않는다 (같은 달 '지난달' 요약이 두 번 뜨지 않게) · 창 없이 못 넘긴 달 (오류)은 세서 턴이 끝나게
  // v289: 저장은 달마다 하지 않고 턴이 멈출 때 한 번 한다 (turnStepEnd). 한 턴이 도는 사이에 탭을 닫으면 그 턴은 남지 않는다
  //   생일 달에는 멈추지 않아도 저장한다 (한 해에 한 번) — 나이별 백업이 그 나이가 됐을 때의 저장이 되게 (game.js bakPlan은 그 나이의 첫 저장을 백업한다)
  if (age(s) !== a0) T.sv = true;
  render();
  // v271: 이번 달에 음원 차트의 새 주가 생겼으면 그 점들을 하나씩 그린 다음에 넘어간다 (그리는 동안 화면의 날짜는 그 주들이 속한 지난달 그대로다)
  if (chartAnimStart(s, T)) return;
  turnStepEnd();
}
// 한 달 처리 뒤: 멈출지 정하고, 멈추면 요약 창 · 아니면 다음 달로 (v271: 차트 점을 다 그린 뒤에도 여기로 온다)
function turnStepEnd() {
  const s = S, T = UI.turn;
  if (!s || !T) return;
  // v196: 경고(s.warnT, 그만둘까 고민하는 연습생)가 생긴 달에도 멈춘다
  T.why = s.ended ? 'end' : s.pending ? 'ev' : s.warnT === s.t ? 'warn' : T.n >= T.max ? 'max' : T.kid && (slotCount(s) !== T.sl0 || !turnKid(s) || turnKidSpecial(s, T)) ? 'sp' : '';
  if (T.why || T.sv) { T.sv = false; save(s); }
  if (T.why && !T.n) { turnClose(); return; } // v363: 한 달도 안 넘어갔으면 요약 없이 창으로
  $('#tcard').innerHTML = T.why ? turnSumHTML(s, T) : turnRunHTML(s); $('#tcard').classList.toggle('run', !T.why); $('#tcard').classList.toggle('mr', !!T.why);
  if (!T.why) UI.timer = setTimeout(turnStep, TURN_MS);
}
// 넘어가는 중: 가운데에 날짜와 몇 번째 달인지
function turnRunHTML(s) {
  const T = UI.turn, d = ymOfT(s, s.t);
  // 7세 전처럼 달 수 제한이 길면 점 대신 몇 달째인지 쓴다
  const pips = T.max <= 12 ? `<div class="tr-pips">${Array.from({ length: T.max }, (_, i) => `<i class="${i < T.n ? 'on' : ''}"></i>`).join('')}</div>` : `<div class="tr-k">${T.n + 1}개월째</div>`;
  // 일상 기록은 생기는 대로 아래에 차례로 쌓인다 (v124). 최근 것이 맨 아래, 이번 달에 생긴 줄은 살짝 떠오른다
  const i0 = T.last ? s.log.lastIndexOf(T.last) + 1 : 0, F = s.log.slice(i0).filter(x => x.k === 'flavor' && x.t > T.t0).slice(-7);
  // v271: 진행 중인 내 곡이 있으면 날짜 · 점 아래에 음원 차트 그래프 (그래프가 있으면 일상 기록 칸을 조금 줄인다)
  let cb = ''; try { cb = chartBoxesHTML(s); } catch (e) { console.error('음원 차트 그래프 오류', e); }
  const feed = `<div class="tr-feed${cb ? ' sm' : ''}${cb && chartBoxN(s) >= 3 ? ' n3' : ''}">${F.map(x => `<div class="tr-f${x.t === s.t ? ' new' : ''}"><span class="ts-mo">${ymOfT(s, x.t).m}월</span><span>${nl(x.x)}</span></div>`).join('')}</div>`;
  return `<div class="tr-run"><div class="tr-k">진행 중</div><div class="tr-date">${d.y}년 ${d.m}월</div>${pips}</div><div id="tr-chart" class="tr-chart${cb ? '' : ' hidden'}${cb && chartBoxN(s) >= 3 ? ' n3' : ''}">${cb}</div>${feed}`;
}
// ───── v271: 음원 차트 그래프 (달을 넘기는 화면 · 최종 성적 창) ─────
// 발매 뒤 8주 동안 내 곡의 주별 순위(s.chart — music.js chartMonth)를 그래프로 보여 준다. 사용자: "발매 후 2달동안은 아예 그래프로 매 달을 4주로 나눠서 ... 스페이스로 넘길 때 그래프로 1주-2주-3주-4주를 천천히 넘기는 느낌"
// 가로는 두 달(달마다 4주), 세로는 순위 — 위쪽 순위일수록 넓게 보이게 눈금을 벌렸다(log). 10위 안은 노란 띠, 100위 밖은 그래프 아래 따로 둔 칸. 줄은 세 개까지 (보라 · 분홍 · 민트 — 곡마다 e.ci)
// 달을 넘길 때: 그달에 새로 생긴 주의 점을 CH_MS마다 하나씩 그린다 (그 달만 느려진다). 그리는 중에 스페이스바를 누르거나 화면을 누르면 남은 점을 바로 다 그리고 이어 간다
const CH_COL = ['#7b6dab', '#ff5c9a', '#19b58c'], CH_MS = 450;
function chY(r, T, PH) { return r ? T + PH * (Math.log(r + 3) - Math.log(4)) / (Math.log(103) - Math.log(4)) : T + PH + 18; }
// 그래프 너비: 창 안쪽 너비에 맞춘다 (좁은 화면에서는 글자 크기는 그대로 두고 칸만 좁힌다)
function chW() { return Math.round(U.clamp((window.innerWidth || 640) - 68, 272, 540)); }
// 그래프에 올릴 곡들: [{ e 곡, n 그릴 점 수, nu 방금 그린 점인가 }]. k를 주면 달을 넘기는 중 — 지난달의 k번째 주(0~3)까지 그린 모습 (방금 8주가 찬 곡은 넣고, 이번 달에 나와 아직 결과 창을 안 본 곡은 뺀다)
function chartViews(s, k) {
  // v280: 곁가지 곡(s.schart — OST · 피처링 · 연주 앨범 · 버츄얼 아이돌 곡)이 돌고 있으면 내 곡과 한 상자에 그린다. 셋보다 많으면 지금 순위가 높은 세 곡 + '외 N곡' (회사 상자와 같은 방식 — coChartViews)
  if (coChartViews(s, k, s.schart || []).length) return coChartViews(s, k, (s.chart || []).concat(s.schart));
  const anim = k != null, L = (s.chart || []).filter(e => e && Array.isArray(e.wk) && (anim ? (!e.fin || e.fin === s.t) && e.t0 < s.t : !e.fin)).slice(-3);
  return L.map(e => chartViewOf(s, e, k));
}
function chartViewOf(s, e, k) {
  const anim = k != null, nw = anim && e.nt === s.t ? e.nw || 0 : 0, old = e.wk.length - nw, add = U.clamp(k - old % 4 + 1, 0, nw);
  return { e, n: anim ? old + add : e.wk.length, nu: anim && nw > 0 && add > 0 && old % 4 + add - 1 === k };
}
// ───── v278: '🏢 회사 음원 차트' 상자 — 내 회사 그룹 · 레이블 음악가의 곡 (s.cochart — company.js coChartMonth) ─────
// 내 곡 그래프와 따로 둔다 (대표와 아티스트를 겸하면 두 상자가 위아래로, 대표만 하면 회사 상자만). 회사 곡은 한꺼번에 여럿 돌 수 있어, 지금 순위가 높은 세 곡만 줄로 그리고 나머지는 칩 줄 끝에 '외 N곡'
//   고르는 순위는 그달의 마지막 주 것이다 — 달을 넘기며 주를 하나씩 그리는 동안 곡이 바뀌지 않게. 줄 색은 곡마다 정해 둔 색(e.ci)을 쓰되, 고른 곡끼리 겹치면 남는 색으로 바꾼다 (v.ci)
// v279: A0 — 올릴 곡 목록 (없으면 회사 곡 s.cochart). 참여곡 상자(s.wchart)도 같은 방식으로 고른다
function coChartViews(s, k, A0) {
  const anim = k != null, A = (A0 || s.cochart || []).filter(e => e && Array.isArray(e.wk) && e.wk.length && (anim ? (!e.fin || e.fin === s.t) && e.t0 < s.t : !e.fin));
  const last = e => e.wk[e.wk.length - 1] || 999, L = A.slice().sort((a, b) => last(a) - last(b) || b.t0 - a.t0).slice(0, 3), used = [];
  const V = L.map(e => { const v = chartViewOf(s, e, k), c = (e.ci || 0) % 3; v.ci = used.includes(c) ? [0, 1, 2].find(i => !used.includes(i)) : c; used.push(v.ci); return v; });
  V.more = A.length - L.length;
  return V;
}
// 달을 넘기는 화면의 그래프 칸: 내 곡 상자 + 회사 곡 상자. 둘 다 있으면 그래프를 조금 낮게 그린다 (한 화면에 들어가게)
// v279: 셋째 상자 '🎼 참여곡 음원 차트' (s.wchart — musicstaff.js wChartMonth: 남이 부르는 곡에 내가 작곡 · 작사 · 프로듀싱 · A&R · 홍보로 참여한 곡). 상자가 셋이면 그래프를 더 낮게(140) 그리고, 곡 이름 칩을 한 줄로 줄이고(넘치면 말줄임), 일상 기록 칸을 접는다 (tr-chart · tr-feed에 n3 — 1280 · 390 폭에서 한 화면)
function chartBoxesHTML(s, k) {
  const V = chartViews(s, k), C = coChartViews(s, k), P = coChartViews(s, k, s.wchart || []), n = chartBoxN(s, k), H = n >= 3 ? 140 : n === 2 ? 200 : 0;
  // v329: '이번 주 차트' 버튼은 맨 위 상자에만 (market.js mktChartHTML — 10위까지의 실제 곡과 내 곡 자리)
  const b = V.length ? 0 : C.length ? 1 : 2;
  return chartBoxHTML(s, V, Object.assign({ more: V.more || 0, btn: b === 0 }, H ? { H } : null)) + chartBoxHTML(s, C, { co: 1, more: C.more, H, btn: b === 1 }) + chartBoxHTML(s, P, { w: 1, more: P.more, H, btn: b === 2 });
}
function chartBoxN(s, k) { return [chartViews(s, k), coChartViews(s, k), coChartViews(s, k, s.wchart || [])].filter(x => x.length).length; }
// v275: o.nc — 가로 칸 수 (없으면 8). 4주만 도는 역주행 곡의 성적 창은 한 달(4칸)만 그린다
// v276: 음악방송 1위를 한 주 — 그 주의 점을 금색으로 칠하고, 주 이름 바로 아래 트로피 줄에 '🏆2'(그 주에 1위를 한 횟수)를 그 곡의 줄 색으로 적는다
//   트로피를 점 옆에 붙이지 않고 줄을 따로 둔 까닭: 1위를 하는 주는 순위도 높아 점들이 그래프 맨 위에 몰리고, 휴대폰에서는 주 칸이 24px쯤이라 점 옆에 붙이면 트로피끼리 · 큰 변동 알약과 겹친다. 그래프 칸 밖의 줄이라 어느 폭에서도 알약 · 줄과 겹치지 않는다
//   트로피 줄(높이 TR)은 1위를 한 주가 있는 곡이 올라 있을 때만 생긴다 — 그래프 칸(PH)은 그대로 두고 그림만 그만큼 길어진다. 아직 안 그린 주의 트로피는 안 보여도 자리는 미리 잡는다 (달을 넘기는 화면에서 그림 높이가 흔들리지 않게)
function chartSVG(s, V, o) {
  const TR = V.some(v => Array.isArray(v.e.ws) && v.e.ws.some(x => x > 0)) ? 20 : 0;
  const W = o.W || chW(), H = (o.H || 250) + TR, L = 50, RM = o.end ? 82 : 14, T = 30, PW = W - L - RM, PH = H - T - 58 - TR, g = [], lab = [], NC = o.nc || 8, NM = NC / 4;
  const x = c => L + PW * (c + 0.5) / NC, f1 = v => Math.round(v * 10) / 10;
  for (let m = 0; m < NM; m++) g.push(`<rect x="${f1(L + m * (PW / NM + 1))}" y="${T - 24}" width="${f1(PW / NM - 1)}" height="18" rx="6" fill="#e4e5ec"/><text x="${f1(L + PW * (m * 2 + 1) / (NM * 2))}" y="${T - 11}" text-anchor="middle" font-size="12" font-weight="800" fill="#5f5390">${ymOfT(s, o.base + m).m}월</text>`);
  g.push(`<rect x="${L}" y="${T}" width="${PW}" height="${f1(chY(10, T, PH) - T)}" fill="#eef0f6"/>`);
  // v279: 낮게 그리는 그래프(상자 셋 — 높이 140)는 눈금 글자가 겹쳐 1 · 10 · 100위만 적는다
  for (const r of (o.H && o.H < 180 ? [1, 10, 100] : [1, 10, 30, 50, 100])) { const y = f1(chY(r, T, PH)); g.push(`<line x1="${L}" x2="${L + PW}" y1="${y}" y2="${y}" stroke="#e2e3e9" stroke-width="1"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#85776f">${r}위</text>`); }
  g.push(`<rect x="${L}" y="${T + PH + 8}" width="${PW}" height="20" rx="5" fill="#eceef2"/><text x="${L - 8}" y="${T + PH + 22}" text-anchor="end" font-size="10.5" fill="#85776f">100위 밖</text>`);
  if (NM > 1) g.push(`<line x1="${f1(L + PW / 2)}" x2="${f1(L + PW / 2)}" y1="${T}" y2="${T + PH + 28}" stroke="#d3d4dc" stroke-dasharray="3 3"/>`);
  const maxC = Math.max(-1, ...V.map(v => (v.e.t0 - o.base) * 4 + v.n - 1));
  // 주 이름: 그린 데까지 진하게, 맨 끝 주는 굵게 (칸이 좁은 휴대폰에서는 글자를 조금 줄인다)
  for (let c = 0; c < NC; c++) g.push(`<text x="${f1(x(c))}" y="${T + PH + 47}" text-anchor="middle" font-size="${PW / NC < 22 ? 10 : 11.5}" font-weight="${c === maxC ? 800 : 500}" fill="${c <= maxC ? '#3b3331' : '#bcbdc3'}">${c % 4 + 1}주</text>`);
  const PIL = [], LN = [], TW = [];
  for (const v of V) {
    const e = v.e, col = CH_COL[(v.ci != null ? v.ci : e.ci || 0) % 3], c0 = (e.t0 - o.base) * 4, Pt = [];
    for (let i = 0; i < v.n && i < e.wk.length; i++) if (c0 + i >= 0 && c0 + i < NC) Pt.push([f1(x(c0 + i)), f1(chY(e.wk[i], T, PH)), i]);
    if (!Pt.length) continue;
    // v274: 큰 변동이 난 주(e.mk)의 점을 모아 둔다 — 줄을 다 그린 뒤에 알약을 얹는다
    LN.push(Pt);
    for (const m of Array.isArray(e.mk) ? e.mk : []) { const p = Pt.find(q => q[2] === m.i); if (p && CHART_MK[m.k]) PIL.push({ p, col, k: m.k, nu: !!v.nu && p === Pt[Pt.length - 1] }); }
    // 방금 그린 점(nu): 앞 점에서 이어지는 줄이 먼저 그어지고 점이 톡 튀어나온다 (style.css ch-seg · ch-pt)
    const n = Pt.length, st = v.nu && n > 1 ? Pt.slice(0, n - 1) : Pt, sw = o.big ? 3.2 : 3;
    if (st.length > 1) g.push(`<path d="${st.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`);
    if (v.nu && n > 1) g.push(`<path class="ch-seg" pathLength="1" d="M${Pt[n - 2][0]},${Pt[n - 2][1]} L${Pt[n - 1][0]},${Pt[n - 1][1]}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`);
    // v276: 음악방송 1위를 한 주의 점은 금색으로 칠하고 조금 크게, 트로피 줄에 올릴 것을 모아 둔다 (TW)
    const ws = Array.isArray(e.ws) ? e.ws : [];
    Pt.forEach((p, i) => {
      const last = i === n - 1, tw = ws[p[2]] > 0;
      if (tw) TW.push({ c: c0 + p[2], n: ws[p[2]], col, nu: !!v.nu && last });
      if (last && v.nu) g.push(`<circle class="ch-halo" cx="${p[0]}" cy="${p[1]}" r="11" fill="${col}" opacity=".18"/>`);
      g.push(`<circle${last && v.nu ? ' class="ch-pt"' : ''} cx="${p[0]}" cy="${p[1]}" r="${last ? 5.5 : tw ? 4.6 : 3.6}" fill="${tw ? '#ffc93c' : '#fff'}" stroke="${col}" stroke-width="${last ? 3 : 2.4}"/>`);
    });
    if (o.end) lab.push({ y: Pt[n - 1][1], col, r: e.wk[v.n - 1], pr: v.n > 1 ? e.wk[v.n - 2] : undefined, one: v.n < 2 });
  }
  // v274: 큰 변동 알약 ('🔥 입소문' · '⭐ 화제' · '🔁 역주행') — 그 주의 점 옆에, 그 곡의 줄 색으로. 자리 후보(오른쪽 · 위 · 아래 · 대각선 · 왼쪽) 가운데 줄 · 점 · 다른 알약과 가장 덜 겹치는 곳에 놓는다. 그래프 칸 밖으로는 안 나간다
  const put = [];
  for (const k of PIL) {
    const N = CHART_MK[k.k], w = Math.round(32 + N[1].length * 11.2), h = 18, px = +k.p[0], py = +k.p[1];
    // 앞의 여덟 자리는 점 바로 곁, 뒤의 여섯 자리는 한 칸 더 떨어진 곳 (곁이 모두 막혔을 때 — 조금 손해를 주고 본다)
    const C = [[px + 11, py - h / 2], [px - w / 2, py - h - 9], [px - w / 2, py + 9], [px + 5, py - h - 7], [px - w - 5, py - h - 7], [px + 5, py + 7], [px - w - 5, py + 7], [px - w - 11, py - h / 2],
      [px - w / 2, py - h - 28, 1], [px - w / 2, py + 28, 1], [px + 14, py - h - 18, 1], [px + 14, py + 18, 1], [px - w - 14, py - h - 18, 1], [px - w - 14, py + 18, 1], [px - w / 2, py + 50, 2], [px - w / 2, py - h - 50, 2], [px + 16, py + 40, 2], [px - w - 16, py + 40, 2]];
    let best = null;
    for (const [cx, cy, far] of C) {
      const b = { x: U.clamp(cx, L + 1, L + PW - w - 1 + (o.end ? 0 : RM - 2)), y: U.clamp(cy, T + 1, T + PH + 27 - h) };
      let bad = (b.x !== cx ? 2 : 0) + (b.y !== cy ? 2 : 0) + (far || 0);
      const inB = (ax, ay, m) => ax > b.x - m && ax < b.x + w + m && ay > b.y - m && ay < b.y + h + m;
      for (const Pt of LN) for (let i = 0; i < Pt.length; i++) {
        if (inB(+Pt[i][0], +Pt[i][1], 7)) bad += 5;
        if (i) for (let q = 1; q < 8; q++) if (inB(+Pt[i - 1][0] + (Pt[i][0] - Pt[i - 1][0]) * q / 8, +Pt[i - 1][1] + (Pt[i][1] - Pt[i - 1][1]) * q / 8, 4)) bad += 1;
      }
      for (const d of put) if (b.x < d.x + d.w + 2 && d.x < b.x + w + 2 && b.y < d.y + h + 2 && d.y < b.y + h + 2) bad += 40;
      if (!best || bad < best.bad) best = { b, bad };
      if (!bad) break;
    }
    const b = best.b; put.push({ x: b.x, y: b.y, w });
    g.push(`<g class="ch-mk${k.nu ? ' nu' : ''}"><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${w}" height="${h}" rx="9" fill="${k.col}"/><text x="${f1(b.x + w / 2)}" y="${f1(b.y + 13)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${N[0]} ${N[1]}</text></g>`);
  }
  // v276: 트로피 줄 — 주 이름 아래에. 같은 주에 두 곡이 1위를 했으면 한 칸에 나란히 (글자를 조금 줄인다). 방금 그린 주의 트로피는 점과 같이 톡 튀어나온다
  if (TR) {
    g.push(`<text x="${L - 8}" y="${T + PH + 65}" text-anchor="end" font-size="10" fill="#85776f">음악방송</text>`);
    const byC = {};
    for (const k of TW) (byC[k.c] = byC[k.c] || []).push(k);
    for (const c in byC) { const A = byC[c], fs = A.length > 1 || PW / NC < 20 ? 9.5 : PW / NC < 30 ? 10.5 : 12; g.push(`<text${A.some(k => k.nu) ? ' class="ch-mk nu"' : ''} x="${f1(x(+c))}" y="${T + PH + 65}" text-anchor="middle" font-size="${fs}" font-weight="800">${A.map(k => `<tspan fill="${k.col}">🏆${k.n}</tspan>`).join('')}</text>`); }
  }
  // 오른쪽: 지금 순위와 지난주보다 오른 · 내린 칸. 순위가 붙어 있으면 글자가 겹치지 않게 위아래로 조금 벌린다
  lab.sort((a, b) => a.y - b.y);
  for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 17) lab[i].y = lab[i - 1].y + 17;
  for (let i = lab.length - 1, lim = T + PH + 24; i >= 0; i--) { if (lab[i].y > lim) lab[i].y = lim; lim = lab[i].y - 17; }
  for (const b of lab) {
    const ch = b.one ? '' : b.r && b.pr ? (b.r < b.pr ? `▲${b.pr - b.r}` : b.r > b.pr ? `▼${b.r - b.pr}` : '–') : b.r ? '진입' : b.pr ? '▼' : '';
    const cc = ch[0] === '▼' ? '#d6336c' : ch === '–' ? '#85776f' : '#0e9a70';
    g.push(`<text x="${L + PW + 10}" y="${f1(b.y + 5)}"><tspan font-size="${b.r ? 15 : 13}" font-weight="800" fill="${b.col}">${b.r ? b.r + '위' : '100위 밖'}</tspan>${ch ? `<tspan dx="4" font-size="12" font-weight="800" fill="${cc}">${ch}</tspan>` : ''}</text>`);
  }
  return `<svg class="ch-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g.join('')}</svg>`;
}
// 달을 넘기는 화면의 그래프 상자: 제목 · 지금 몇 월 몇 주인지 · 곡 이름 칩 · 그래프
// v278: o — { co 회사 곡 상자인가('🏢 회사 음원 차트'), more 그래프에 못 올린 곡 수('외 N곡'), H 그래프 높이 }
// v279: o.w — 참여곡 상자인가('🎼 참여곡 음원 차트')
function chartBoxHTML(s, V, o) {
  if (!V || !V.length) return '';
  o = o || {};
  const base = Math.min(...V.map(v => v.e.t0)), maxC = Math.max(0, ...V.map(v => (v.e.t0 - base) * 4 + v.n - 1));
  const chips = V.map(v => `<span class="ch-chip"><i style="background:${CH_COL[(v.ci != null ? v.ci : v.e.ci || 0) % 3]}"></i>${U.esc(v.e.who || '')} 「${U.esc(v.e.title)}」${v.e.bk ? ' 역주행' : ''}</span>`).join('') + (o.more > 0 ? `<span class="ch-chip more">외 ${o.more}곡</span>` : '');
  return `<div class="ch-box${o.co ? ' co' : o.w ? ' w' : ''}"><div class="ch-h"><b>${o.co ? '🏢 회사 음원 차트' : o.w ? '🎼 참여곡 음원 차트' : '🎵 음원 차트'}</b>${o.btn && typeof mktChartHTML === 'function' ? '<button type="button" class="btn sm ch-open" data-mkchart>이번 주 차트 ›</button>' : ''}<span>${ymOfT(s, base + Math.floor(maxC / 4)).m}월 ${maxC % 4 + 1}주</span></div><div class="ch-chips">${chips}</div>${chartSVG(s, V, Object.assign({ base, end: true }, o.H ? { H: o.H } : null))}</div>`;
}
// 최종 성적 창 (music.js chart_fin): 8주 그래프와 칸 넷 — 최고 순위 · 10위 안 · 100위 안 · 음원 매출(회사 · 멤버와 나누기 전 곡 전체 매출, 그 아래 내 몫). 음원 몫을 정산받지 않는 곡(v378 전에 낸 인디 밴드 곡)은 넷째 칸이 마지막 주 순위
// v273: 그래프 아래에 '이번 곡 흥행' 한 줄 (music.js chartHit이 정한 e.hit — 대성공 금색 · 성공 초록 · 무난 회색 · 아쉬움 빨강). 등급 이름만 보이고 화력 합계 · 기준은 보이지 않는다. 예전에 낸 곡(e.hit 없음)은 이 줄이 없다
// v274: bz — 마지막 달에 큰 변동(입소문 · 화제)이 났으면 그 까닭과 순위 변화를 짧게 한 줄로 그래프 아래에 (칸이 많은 창이라 긴 문장은 넣지 않는다). 역주행 곡(e.bk)은 '역주행 흥행'
// v275: 4주만 도는 역주행 곡(e.n 4)은 한 달짜리 그래프로 (v274 때 시작한 8주짜리 역주행 곡은 e.n이 없어 예전처럼 두 달)
// v276: nw — 마지막 달의 큰일(차트 N주 연속 1위 · 차트 1위에 처음 오름)을 짧게 한 줄. 음악방송 1위를 한 곡은 그 아래 '🏆 음악방송 1위 N회' 한 줄 (music.js chartShowN — 주마다 몇 번인지는 그래프의 트로피 줄에)
function chartFinHTML(s, e, bz, nw) {
  const W = e.wk || [], best = W.reduce((a, r) => r && (!a || r < a) ? r : a, 0), col = CH_COL[(e.ci || 0) % 3];
  const st = (k, v, c, sub) => `<div class="ch-st"><div class="ch-sk">${k}</div><div class="ch-sv${String(v).length > 6 ? ' sm' : ''}"${c ? ` style="color:${c}"` : ''}>${U.esc(v)}</div>${sub ? `<div class="ch-ss">${U.esc(sub)}</div>` : ''}</div>`;
  const Tl = [st('최고 순위', best ? `${best}위` : '100위 밖', best ? col : ''), st('10위 안', `${W.filter(r => r && r <= 10).length}주`), st('100위 안', `${W.filter(r => r).length}주`)];
  Tl.push(e.pay ? st('음원 매출', fmtWon(e.rev || 0), '', `내 몫 ${fmtWon(e.mine || 0)}`) : st('마지막 주', W.length ? chartRk(W[W.length - 1]) : '-'));
  const debt = e.pay && (e.mine || 0) - (e.my || 0) >= 1e4 ? `<div class="ch-note">내 몫 가운데 ${fmtWon(e.mine - e.my)}은 비용을 갚는 데 들어갔다.</div>` : '';
  const hit = e.hit != null && CHART_HIT_N[e.hit] ? `<div class="ch-hit h${e.hit}">${e.bk ? '역주행' : '이번 곡'} 흥행<b>${CHART_HIT_N[e.hit]}</b></div>` : '';
  const why = bz ? `<div class="ch-bz">${U.esc(`${chartBzTag(bz)} · ${chartBzMove(bz)}`)}</div>` : '';
  const big = nw && nw.run ? `음원 차트 ${nw.run}주 연속 1위` : nw && nw.c1 ? `발매 ${W.indexOf(1) + 1}주 차에 음원 차트 1위` : '';
  const sw = typeof chartShowN === 'function' ? chartShowN(e) : 0;
  // v380: 차트에 든 수록곡마다 최고 순위 · 역주행한 수록곡 한 줄씩
  const sb = chartBsBest(e), sbT = (sb.length ? `<div class="ch-bz sb">${U.esc(`수록곡 ${sb.map(b => `「${b.title}」 최고 ${b.best}위`).join(' · ')}`)}</div>` : '') + sb.filter(b => chartBvBest(b)).map(b => `<div class="ch-bz sb">${U.esc(`📈 수록곡 「${b.title}」 역주행 ${chartBvBest(b)}위`)}</div>`).join('');
  return `<div class="ch-fin">${chartSVG(s, [{ e, n: W.length }], { base: e.t0, big: true, nc: e.n === 4 ? 4 : 8 })}${why}${big ? `<div class="ch-bz">${U.esc(big)}</div>` : ''}${sw ? `<div class="ch-bz tw">🏆 음악방송 1위<b>${sw}회</b></div>` : ''}${hit}${sbT}<div class="ch-sts">${Tl.join('')}</div>${debt}</div>`;
}
// v274: 큰 변동이 난 달의 작은 창 (music.js chart_buzz) — 지금까지의 그래프(알약이 붙은 점)와 까닭 · 순위 변화 한 줄
function chartBuzzHTML(s, e, bz) {
  const W = e.wk || [];
  return `<div class="ch-fin">${chartSVG(s, [{ e, n: W.length }], { base: e.t0, big: true })}<div class="ch-bz">${U.esc(chartBzWhy(e, bz))}</div><div class="ch-bz mv">음원 차트 <b>${U.esc(chartBzMove(bz))}</b></div></div>`;
}
// v276: 주차별 기사 창 (music.js chart_news) — 위에 지금까지의 그래프(큰 변동 알약 · 트로피 줄), 그 아래 기사 (발매 결과 기사와 같은 틀 — newsHTML · 제목과 본문은 chartNewsHead · chartNewsBody)
//   넓은 화면에서는 그래프가 기사 안으로 들어가 사진 옆에 나란히 선다 (style.css nw-chw — 위에 따로 두면 창이 한 화면을 넘는다). 그때는 그래프를 조금 낮게 그린다
//   발매 결과 기사의 아래 버튼 줄(제작 과정 · 무대 · 성과 다시 보기 · 정산서)은 없다 — 이 창의 토스트는 한두 줄뿐이고, 정산은 달마다 기록 줄에 있다
function chartNewsHTML(s, d, N) {
  const e = d.e, W = e.wk || [], wide = (window.innerWidth || 0) >= 1000;
  return `<div class="nw-chw"><div class="ch-fin nw-ch">${chartSVG(s, [{ e, n: W.length }], Object.assign({ base: e.t0, big: true }, wide ? { H: 214 } : null))}</div>${newsHTML(s, d, N)}</div>`;
}
// v278: 회사 곡 묶음 창 (company.js co_chart) — 한 달에 하나. 위에 그래프(창에 실린 곡 가운데 앞의 세 곡 — 큰일이 있던 곡이 먼저), 큰일이 있던 곡의 기사(N — 주차별 기사와 같은 틀), 둘째로 큰일이 있던 곡은 제목과 한 문단만,
//   그 아래 곡마다 성적 한 줄(8주가 찬 곡은 흥행 등급 · 음원 매출까지 — 그달에 큰일이 있었으면 그 아래 한 줄), 맨 아래 버튼 줄(성과 다시 보기 · 이달 정산서). 기사가 없는 달(8주가 찬 곡만)은 그래프와 성적 줄만 있는 좁은 창
// v279: 참여곡 묶음 창(musicstaff.js w_chart)도 이 틀을 쓴다 — ev: 창의 사건 id (없으면 co_chart). 참여곡은 곡 이름 옆에 내가 한 일 꼬리표(e.rl — 작곡 · 작사 · 프로듀싱 · A&R · 홍보)가 붙고, 음원 매출 · 정산서는 없다
function coChartWinHTML(s, d, N, ev) {
  const L = d.L || [], G = L.slice(0, 3), wide = (window.innerWidth || 0) >= 1000, base = Math.min(...G.map(x => x.e.t0));
  const V = G.map((x, i) => ({ e: x.e, n: x.e.wk.length, ci: i }));
  const chips = L.length > 1 ? `<div class="ch-chips">${G.map((x, i) => `<span class="ch-chip"><i style="background:${CH_COL[i]}"></i>${U.esc(x.e.who || '')} 「${U.esc(x.e.title)}」</span>`).join('')}${L.length > 3 ? `<span class="ch-chip more">외 ${L.length - 3}곡</span>` : ''}</div>` : '';
  const svg = `<div class="ch-fin nw-ch">${chips}${chartSVG(s, V, Object.assign({ base, big: true, end: L.length > 1 }, N && wide ? { H: 214 } : null))}</div>`;
  // 둘째 기사: 기사로 세운 곡 말고 큰일이 있던 다음 곡 하나 — 제목과 첫 문단만
  const m = N ? N.e : null, m2 = L.find(x => (x.bz || x.nw) && !x.fin && x.e !== m);
  let sub = '';
  if (m2) { const N2 = chartNewsN(s, { e: m2.e, bz: m2.bz, nw: m2.nw, nseed: (d.nseed || 1) + 1, pl: null }), pick = a => a[0]; sub = `<div class="cc-sub"><b>${U.esc(chartNewsHead(N2)[0])}</b><p>${U.esc(chartNewsBody(N2, pick)[0] || '')}</p></div>`; }
  const row = (x, i) => {
    const e = x.e, W = e.wk || [], hit = x.fin && e.hit != null && CHART_HIT_N[e.hit] ? `<span class="cc-hit h${e.hit}">흥행 ${CHART_HIT_N[e.hit]}</span>` : '';
    const st = [e.best ? `최고 ${e.best}위` : '100위 밖'].concat(x.fin && e.best ? [`10위 안 ${W.filter(r => r && r <= 10).length}주`, `100위 안 ${W.filter(r => r).length}주`] : [], !x.fin ? [`지금 ${chartRk(W[W.length - 1])}`] : [], chartShowN(e) ? [`🏆 음악방송 1위 ${e.wn}회`] : [], x.fin && e.pay ? [`음원 매출 ${fmtWon(e.rev || 0)}`] : []);
    return `<div class="cc-row"><div class="cc-rt"><i style="background:${i < 3 ? CH_COL[i] : '#c9cad2'}"></i><b>${U.esc(e.who || '')} 「${U.esc(e.title)}」</b>${e.rl && e.rl !== e.who ? `<span class="cc-role">${U.esc(e.rl)}</span>` : ''}<span class="cc-tag">${x.fin ? `${chartN(e)}주 성적` : `발매 ${W.length}주 차`}</span>${hit}</div><div class="cc-rs">${U.esc(st.join(' · '))}</div>${(e.bs || []).some(b => b.best) ? `<div class="cc-rs">${U.esc('수록곡 ' + e.bs.filter(b => b.best).sort((p, q) => p.best - q.best).map(b => `「${b.title}」 최고 ${b.best}위`).join(' · '))}</div>` : ''}${x.fin && (x.bz || x.nw) ? `<div class="cc-big">${U.esc(coChartBigs(x).join(' · '))}</div>` : ''}${(x.bv || []).length ? `<div class="cc-big">${U.esc(x.bv.map(v => `📈 수록곡 「${v.t}」 역주행 ${v.r}위${v.over ? ' (타이틀보다 위)' : ''}`).join(' · '))}</div>` : ''}</div>`;
  };
  const bns = `<div class="co-last nw-bns"><button class="lv-re" data-rtoast="${rtKey(EVENTS[ev || 'co_chart'].toasts(s, d))}">📊 성과 다시 보기</button>${d.bill ? billBtnHTML(d.bill) : ''}</div>`;
  return `<div class="cc-win${N ? '' : ' solo'}"><div class="nw-chw">${svg}${N ? newsHTML(s, d, N) : ''}</div>${sub}<div class="cc-rows">${L.map(row).join('')}</div>${bns}</div>`;
}
// 달을 넘긴 직후 (turnStep): 이번 달에 새로 생긴 주가 있으면 그리기를 시작한다. 그릴 것이 없으면 false
function chartAnimStart(s, T) {
  try {
    // v278: 회사 곡(s.cochart)에 새로 생긴 주가 있어도 그린다
    // v279: 참여곡(s.wchart)도
    // v280: 곁가지 곡(s.schart)도
    const N = (s.chart || []).concat(s.cochart || [], s.wchart || [], s.schart || []).filter(e => e && Array.isArray(e.wk) && e.nt === s.t && e.nw > 0 && e.t0 < s.t);
    if (!N.length || !$('#tr-chart')) return false;
    T.cz = { k: Math.min(...N.map(e => (e.wk.length - e.nw) % 4)) - 1 };
    UI.timer = setTimeout(chartAnimTick, 260);
    return true;
  } catch (e) { console.error('음원 차트 그리기 오류', e); T.cz = null; return false; }
}
function chartAnimDraw() {
  const T = UI.turn, el = $('#tr-chart');
  if (!T || !T.cz || !el || !S) return;
  try { const h = chartBoxesHTML(S, T.cz.k); el.innerHTML = h; el.classList.toggle('hidden', !h); const f = $('#tcard .tr-feed'); const n3 = chartBoxN(S, T.cz.k) >= 3; el.classList.toggle('n3', n3); if (f) { f.classList.toggle('sm', !!h); f.classList.toggle('n3', n3); } } catch (e) { console.error('음원 차트 그리기 오류', e); }
}
function chartAnimTick() {
  const T = UI.turn;
  if (!T || !T.cz) return;
  T.cz.k++;
  chartAnimDraw();
  // 4주째까지 그렸으면 잠깐 보여 준 뒤 다음 달로
  UI.timer = T.cz.k >= 3 ? setTimeout(chartAnimEnd, CH_MS + 250) : setTimeout(chartAnimTick, CH_MS);
}
function chartAnimEnd() { const T = UI.turn; if (!T) return; clearTimeout(UI.timer); T.cz = null; turnStepEnd(); }
// 그리는 중에 스페이스바 · 화면 누르기: 남은 점을 바로 다 그리고 잠깐 뒤 이어 간다. 한 번 더 누르면 바로 이어 간다
function chartAnimSkip() {
  const T = UI.turn;
  if (!T || !T.cz) return;
  clearTimeout(UI.timer);
  if (T.cz.sk) { chartAnimEnd(); return; }
  T.cz.sk = 1; T.cz.k = 3;
  chartAnimDraw();
  UI.timer = setTimeout(chartAnimEnd, 400);
}
// 요약 창: '✨ 특별한 일'은 칸마다 상자에 나눠 담고(맨 아래는 성장), '☕ 일상'은 펼쳐 둔 트리 뷰
// 칸: 직업 · 성과 · 제안 · 사람 · 학교 · 돈 · 소식 · 기타 · 성장. 기록 종류(k), 사건 분류(c) · 사건(e), 결과 표시(r), 글로 정한다
const TS_CATS = [['warn', '⚠️', '경고'], ['job', '💼', '직업'], ['win', '🏆', '성과'], ['offer', '📨', '제안'], ['ppl', '👪', '사람'], ['school', '🏫', '학교'], ['money', '💰', '돈'], ['news', '📰', '소식'], ['etc', '🗂️', '기타'], ['grow', '📈', '성장']];
const TS_BY_C = { 배움: 'grow', 재능: 'grow', 특기: 'grow', '연말 시상식': 'win', '작품 성적': 'win', '음원 성적': 'win', '앨범 성적': 'win', '애니 성적': 'win', 가족: 'ppl', 친구: 'ppl', 연애: 'ppl', 결혼: 'ppl', '첫 돌': 'ppl', 초등학교: 'school', 중학교: 'school', 학교: 'school', '학창 시절': 'school', 진학: 'school', 돈: 'money', 독립: 'money', 알림: 'news', '📝 지원': 'job', 병역: 'news', 캐스팅: 'job', 방송: 'job' };
// 직업 활동의 결과로 뜨는 창 (고를 게 없어 창 없이 처리되면 '성과' 칸)
// v271: chart_fin 음원 최종 성적 · chart_wk 달마다 남는 음원 차트 한 줄 (music.js chartMonth)
// v278: co_chart 회사 곡 묶음 창 · co_chart_wk 달마다 남는 회사 음원 차트 한 줄 (company.js coChartMonth)
// v279: w_chart 참여곡 묶음 창 · w_chart_wk 달마다 남는 참여곡 음원 차트 한 줄 (musicstaff.js wChartMonth)
// v280: s_chart 곁가지 곡 묶음 창 · s_chart_wk 달마다 남는 곁가지 곡 음원 차트 한 줄 (music.js sChartMonth)
const TS_RES_EV = new Set(['s_chart', 's_chart_wk', 'w_chart', 'w_chart_wk', 'actor_res', 'work_res', 'dir_res', 'script_res', 'band_relres', 'solo_relres', 'player_relres', 'w_res', 'co_res', 'co_vres', 'co_ares', 'idol_cbres', 'idol_survres', 'tv_audres', 'mask_res', 'mk_cb_res', 'mk_launch_res', 'mk_ad_res', 'anr_out', 'tq_res', 'tq_cbres', 'tu_res', 'tu_ol_res', 'chart_fin', 'chart_wk', 'co_chart', 'co_chart_wk']);
function tsCat(x) {
  const t = x.x, c = x.c || '';
  // v196: 경고 (그만둘까 고민하는 연습생 등) — 맨 위 칸
  if (x.k === 'warn') return 'warn';
  // 다른 사람 소식 (친구 취업 · 청첩장 · 아이 입학)
  if (x.k === 'news') return 'news';
  // v310: 🏫 학교 소식 (school.js meSchNews — 시험 · 장학금 · 대회 · 교내 공연 · 졸업)
  if (x.k === 'school') return 'school';
  // 입학식 · 영어 시간처럼 학교에서 생긴 일은 새 특기를 배웠어도 학교 칸에
  if (TS_BY_C[c] === 'school') return 'school';
  if (/\[새 특기:/.test(t)) return 'grow';
  if (/제안이 왔다|^📨/.test(t)) return 'offer';
  if (x.r || x.k === 'good' || TS_RES_EV.has(x.e) || /🏆|상을 받았|1위|돌파/.test(t)) return 'win';
  if (TS_BY_C[c]) return TS_BY_C[c];
  if (/태어났다|돌아가셨|사귀기 시작|결혼했|헤어졌|이혼했/.test(t)) return 'ppl';
  if (/입학했다|졸업했다/.test(t)) return 'school';
  if (/판도가 바뀌었|대세다/.test(t)) return 'news';
  if (/돈이 모자라|학원비|빚|대출|월세|용돈|세뱃돈/.test(t)) return 'money';
  if (x.k === 'career' || x.k === 'bad') return 'job';
  return 'etc';
}
// 성장: 특기 레벨 · 재능 · 숙련도 · 평판 · 인지도. 넘어가기 전과 뒤를 견줘 오른 것만 '보컬 3→5레벨이 되었다.'처럼 한 줄씩
const TS_MAST = [['cmast', '곡 컨셉'], ['chm', '안무 컨셉'], ['emast', '편집', k => (typeof EM_N !== 'undefined' && EM_N[k]) || k], ['anm', '작화 장르'], ['adm', '애니 연출 장르'], ['tum', '과목'], ['ilm', '일러스트 분야', k => ((typeof IL_JOBS !== 'undefined' && IL_JOBS.find(j => j.id === k)) || { n: k }).n], ['dmast', '연출'], ['smast', '각본']];
function growSnap(s) {
  const p = me(s), o = { sk: {}, tal: {}, m: {}, 평판: Math.round(s.rep), 인지도: Math.round(s.fame || 0) };
  for (const k of learnedSkills(p)) o.sk[k] = lvi(p, k);
  for (const x of TALENTS_SHOWN) o.tal[x.id] = p.tal[x.id];
  for (const [key, n, nm] of TS_MAST) {
    const M = s[key] || {};
    const put = (k, v, name) => { if (v >= 1) o.m[`${key}|${k}`] = { n: `${n} 숙련도 · ${name}`, v: Math.floor(v) }; };
    if (key === 'dmast' || key === 'smast') { for (const k in M.g || {}) put('g' + k, M.g[k], k); for (const k in M.f || {}) put('f' + k, M.f[k], (typeof DIR_PJ !== 'undefined' && DIR_PJ[k]) ? DIR_PJ[k].n : k); }
    else for (const k in M) put(k, M[k], nm ? nm(k) : k);
  }
  return o;
}
function growLines(a, b) {
  const L = [];
  for (const k in b.sk) if (a.sk[k] != null && b.sk[k] > a.sk[k]) L.push(`${SKILLS[k].n} ${a.sk[k]}→${b.sk[k]}레벨`);
  for (const k in b.tal) if (b.tal[k] > a.tal[k]) L.push(`${TALENT_BY[k].n} ${a.tal[k]}→${b.tal[k]}`);
  for (const k in b.m) { const v0 = a.m[k] ? a.m[k].v : 0; if (b.m[k].v > v0) L.push(`${b.m[k].n} ${v0}→${b.m[k].v}`); }
  for (const k of ['평판', '인지도']) if (b[k] > a[k]) L.push(`${k} ${a[k]}→${b[k]}`);
  return L;
}
// 요약 창 '특별한 일' 한 줄
// v420: 글 맨 앞의 그림 글자를 뺀다 (⚠️는 뜻이 있어 둔다) · v421: 창의 제목 · 탭 · 단추 · 줄 이름에서도 (deIc — 그린 뒤 그 자리의 첫 글자만)
const IC_RE = /^(\s*(?:[\u25B8\u25BE]\s*)?)(?:(?!\u26A0)(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)[\uFE0F\u200D]*)+\s*/u, IC_AT = 'h2, h3, .ap-tab, .a-t, .m-cat > span, .m-title, summary, .choice .t, .btn, .hw-bt, .sec-h, .dx-h, .ltile > b, .life-cash, .log-i, .ap-tog, .rw-t > b, .rw-sh, .bw-hd > b, .bw-m, .rw-b, .res-x, .ct-s';
function icKeep(x) { return IC_RE.test(x) ? '\u2060' + x : x; } // 지은 이름이 그림 글자로 시작하면 deIc가 지우지 않게
function noIc(x) { return String(x).replace(IC_RE, '$1'); }
function deIc(root) { if (!root) return; root.querySelectorAll(IC_AT).forEach(e => { const n = [...e.childNodes].find(x => x.nodeType !== 3 || x.nodeValue.trim()); if (n && n.nodeType === 3 && IC_RE.test(n.nodeValue) && noIc(e.textContent).trim()) n.nodeValue = noIc(n.nodeValue); }); }
function tsItemHTML(s, x, mo, noSub) {
  const hh = LOG_HTML.get(x), si = x.e ? songIdx(s, x) : -1;
  return `<div class="ts-i${si !== -1 ? ' ts-song' : ''}"${si !== -1 ? ` data-song="${si}"` : ''}>${mo ? `<span class="ts-mo">${x.up ? '' : ymOfT(s, x.t).m + '월'}</span>` : ''}<span class="ts-x">${hh ? `<div class="ts-html">${hh}</div>` : x.ln ? nwLn(noIc(x.x), x.ln) : nl(noIc(x.x))}${x.sub && !noSub ? `<span class="ts-sub">${nl(x.sub)}</span>` : ''}${x.lv ? liveBtnHTML(x.lv, '무대 보기') : ''}${x.pl ? plioBtnHTML(x.pl) : ''}</span></div>`;
}
// 기록의 제목 (창 없이 처리된 사건의 제목). 예전 세이브의 창 준비 표시(알 수 없는 글자)는 빼고
function logSp(x) { return x && x.sp && !(x.tk == null && /^[a-z0-9]{5,9}$/.test(x.sp)) ? x.sp : ''; }
// v204: 결산표 — CEO 보고서 같은 종이 한 장. 대상(나 · 그룹 · 회사)마다 표 하나: 왼쪽 위에 대상, 오른쪽에 수입 · 지출 · 팬 · 평가, 왼쪽에 활동
//   사건 줄(s.led)은 game.js ledPop이 남긴다. 사건에 들지 않은 돈 · 팬(월급 · 생활비 · 운영비 · 매달 늘고 준 팬)은 '그 밖에' 줄로 채워, 합계가 실제로 바뀐 만큼이 되게 한다
//   돈: 나는 내 돈, 그룹 · 회사는 회사 돈. 평가: 나는 바뀐 평가 · 평판 · 인지도, 그룹 · 회사는 회사 평판. 결과 글(성과)은 활동 아래 작게. 줄이 없는 성과는 맨 아래 '그 밖의 성과'
function ledWon(v) { v = Math.round(Math.abs(v) * PX); // v257: 물가
  return v >= 1e8 ? `${(Math.round(v / 1e7) / 10).toLocaleString()}억` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만` : `${v.toLocaleString()}원`; }
function ledFans(v) { const a = Math.abs(Math.round(v)); return (v >= 0 ? '+' : '−') + (a >= 1e4 ? `${(Math.round(a / 1e3) / 10).toLocaleString()}만` : a.toLocaleString()); }
function tsLed(s, T, P, W, inc, mo, range) {
  // 지난 결산표 뒤로 생긴 일 모두 (진행을 멈춘 창 · 진행 전에 고르고 누른 일도 다음 결산표에). 지금 떠 있는 창 몫은 그 창을 본 뒤 다음 결산표로
  const pre = P && P.pre, E = pre && pre.acc ? pre.acc : ledSnapA(s), GF = pre && pre.gf ? pre.gf : ledGF(s), MK = s.ledMk, A0 = MK ? MK.a : T.acc0 || E, GF0 = MK ? MK.gf : T.gf0 || GF, F0 = MK ? MK.fans : T.fans, FE = pre ? pre.fans : totalFans(s);
  const R = (s.led || []).filter(r => !r.sh && r.t > s.t - 36 && !(P && (r.tok === P.tok || (P.d && r.tok === P.d._lt))));
  if (new Set(R.map(r => r.t)).size > 1) mo = true;
  const logOf = new Map(); for (const x of W) if (x.lt) logOf.set(x.lt, x);
  const tabs = new Map(), tb = o => { if (!tabs.has(o.k)) tabs.set(o.k, Object.assign({ rows: [] }, o)); return tabs.get(o.k); };
  const sum = (L, f) => L.reduce((a, r) => a + (f(r) || 0), 0), cio = (r, k) => Object.values(r.c || {}).reduce((a, c) => a + c[k], 0);
  const repTx = v => Math.abs(v) >= 0.05 ? `평판 ${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}` : '';
  const noMe = ledCoOn(s); // v208: 회사를 차렸으면 결산표는 회사 일만 (주인공 표는 뺀다)
  for (const r of R) {
    const me = r.k === 'me';
    if (me && noMe) continue;
    tb({ k: r.k, n: r.n, kd: r.kd, ic: r.ic, g: r.g, f: r.f }).rows.push({ t: r.t, a: (me && r.j && CAREERS[r.j] ? jobName(r.j) + ' · ' : '') + r.a, inc: me ? r.pi : cio(r, 'i'), exp: me ? r.po : cio(r, 'o'), fans: r.fans, ev: me ? (r.dv || []).map(([k, d]) => `${k} ${d > 0 ? '+' : ''}${d}`).join(' · ') : repTx(r.rep), lg: logOf.get(r.tok), x: r.x });
  }
  // 나: 사건에 들지 않은 돈 · 팬
  const meR = R.filter(r => r.k === 'me'), oi = Math.max(0, E.pi - A0.pi - sum(meR, r => r.pi)), oe = Math.max(0, E.po - A0.po - sum(meR, r => r.po)), of = Math.round(FE - F0 - sum(meR, r => r.fans));
  if (!noMe && (oi >= 1 || oe >= 1 || of)) { const rg = inc.filter(([, o]) => o.reg).slice(0, 3).map(([k]) => k); tb({ k: 'me', n: me(s).name, kd: '나', ic: '👤' }).rows.push({ other: true, a: '그 밖에', sub: `${rg.length ? `매달 들어오는 돈(${rg.join(' · ')}) · ` : ''}생활비 · 학원비 · 늘고 준 팬 등`, inc: oi, exp: oe, fans: of }); }
  if (ledCoOn(s)) {
    const t = coT(s), gm = {};
    // v205: 이번에 활동이 없던 그룹 · 기수 표('다른 그룹 · 기수')는 뺐다. 활동이 있던 그룹만 '그 밖에' 줄로 팬을 맞춘다
    // v210: 그룹 달 처리 몫 돈(매달 방송 수익 · 정산 등, game.js ledGM)도 그 그룹 '매달 수입 · 지출' 줄로. 이 돈이 있으면 사건이 없던 그룹도 나온다
    //   기간 중에 해체 · 정리돼 지금은 없는 그룹 몫도 (A.gt에 적어 둔 이름으로) 그 그룹 줄로 간다. 회사 키는 실제로 돈이 오간 키를 모두 본다
    const EG = E.g || {}, AG = A0.g || {}, GT = ledA(s).gt || {}, alive = new Map((t.groups || []).map(g => [g.id, g]));
    for (const id of new Set([...alive.keys(), ...Object.keys(EG)])) {
      const g = alive.get(id), T = g ? ledGT(g) : GT[id]; if (!T) continue;
      const k = 'g:' + id, o = g && GF[id] != null && GF0[id] != null ? Math.round(GF[id] - GF0[id] - sum(R.filter(r => r.k === k), r => r.fans)) : 0;
      let gi = 0, go = 0;
      for (const f in EG[id] || {}) { const a = EG[id][f], b = (AG[id] || {})[f] || { i: 0, o: 0 }, di = Math.max(0, a.i - b.i), dO = Math.max(0, a.o - b.o); if (di || dO) { const m = gm[f] || (gm[f] = { i: 0, o: 0 }); m.i += di; m.o += dO; gi += di; go += dO; } }
      const money = gi >= 1 || go >= 1;
      if (money || (tabs.has(k) && o)) tb(T).rows.push({ other: true, a: money ? '매달 들고 난 돈' : '그 밖에', inc: gi, exp: go, fans: o });
    }
    const disp = R.filter(r => r.k !== 'me');
    for (const f of coFields(t)) {
      const e = E.c[f] || { i: 0, o: 0 }, a0 = A0.c[f] || { i: 0, o: 0 }, ci = Math.max(0, e.i - a0.i - sum(disp, r => (r.c[f] || {}).i) - (gm[f] ? gm[f].i : 0)), co = Math.max(0, e.o - a0.o - sum(disp, r => (r.c[f] || {}).o) - (gm[f] ? gm[f].o : 0));
      if (ci >= 1 || co >= 1) tb(ledCT(t, f)).rows.push({ other: true, a: '매달 들고 난 돈 (월급 · 운영비 · 매출 등)', inc: ci, exp: co });
    }
  }
  const TB = [...tabs.values()].filter(B => B.rows.length && B.k !== 'me');
  // v210: 결산표는 표 하나 (사용자 양식). 칸: 수입 · 지출 · 순수익 · 팬수
  //   회사 줄(그 회사의 총수입 · 총지출 · 순수익) → 그룹 줄(그룹 총수입 · 총지출 · 순수익 · 팬 변화) → 활동 줄 → 그룹들 아래 '기타'(회사 몫: 월급 · 운영비 · 작품 · 채용 등)
  //   회사가 여럿이면 모회사부터 차례로. 맨 아래 두 줄 선 밑에 '그룹 전체'(회사가 하나면 '전체') 순수익
  const won = (v, sg) => Math.abs(v) >= 1 ? `<td class="${sg > 0 ? 'pos' : 'neg'}">${sg > 0 ? '+' : '−'}${ledWon(v)}</td>` : '<td class="led-0">-</td>';
  const net = v => Math.abs(v) >= 1 ? `<td class="led-n ${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' : '−'}${ledWon(v)}</td>` : '<td class="led-0">-</td>';
  const fan = v => v && Math.abs(v) >= 1 ? `<td class="${v > 0 ? 'pos' : 'neg'}">${ledFans(v)}</td>` : '<td class="led-0">-</td>';
  const tot = L => ({ i: sum(L, x => x.inc), e: sum(L, x => x.exp), f: sum(L, x => x.fans) });
  const row = x => `<tr class="led-r${x.other ? ' led-o' : ''}"><td class="led-a l2">${mo && x.t != null ? `<span class="led-mo">${ymOfT(s, x.t).m}월</span>` : ''}${U.esc(x.a)}</td>${won(x.inc, 1)}${won(x.exp, -1)}${net((x.inc || 0) - (x.exp || 0))}${fan(x.fans)}</tr>`;
  // 그룹 줄 · 기타 줄 (그 아래 활동 줄. '그 밖에' 한 줄뿐이면 위 줄과 같으니 뺀다)
  const sub = (name, rows, etc) => { const o = tot(rows); return `<tr class="led-g${etc ? ' etc' : ''}"><td class="led-a l1">${name}</td>${won(o.i, 1)}${won(o.e, -1)}${net(o.i - o.e)}${etc && !o.f ? '<td></td>' : fan(o.f)}</tr>` + (rows.length === 1 && rows[0].other ? '' : rows.map(row).join('')); };
  const tc = ledCoOn(s) ? coT(s) : null, FS = tc ? [coMainF(tc), ...coFields(tc).filter(f => f !== coMainF(tc))] : [];
  const fOf = B => FS.includes(B.f) ? B.f : /^c:/.test(B.k) && FS.includes(B.k.slice(2)) ? B.k.slice(2) : FS[0];
  const GIX = new Map(((tc && tc.groups) || []).map((g, i) => ['g:' + g.id, i])), gix = B => GIX.has(B.k) ? GIX.get(B.k) : 999;
  const byF = new Map(); for (const B of TB) { const f = fOf(B); if (!f) continue; if (!byF.has(f)) byF.set(f, { g: [], c: [] }); byF.get(f)[/^g:/.test(B.k) ? 'g' : 'c'].push(B); }
  //   v420: 회사마다 표 하나 (한 달 결과의 회사 칸) — by[f] = { net, h }
  const by = {}; let all = 0;
  for (const f of FS) {
    const C = byF.get(f); if (!C) continue;
    const etc = [].concat(...C.c.map(B => B.rows)), o = tot([].concat(...C.g.map(B => B.rows), etc)); all += o.i - o.e;
    const R1 = C.g.sort((a, b) => gix(a) - gix(b)).map(B => sub(`「${U.esc(B.n)}」`, B.rows)).join('') + (!etc.length ? '' : C.g.length ? sub('기타', etc, true) : etc.map(x => row(x).replace('led-a l2', 'led-a l1')).join(''));
    by[f] = { net: o.i - o.e, h: `<table class="led-one"><thead><tr><th></th><th>수입</th><th>지출</th><th>순수익</th><th>팬수</th></tr></thead><tbody class="led-cb">${R1}</tbody><tbody class="led-tot"><tr><td class="led-a">합계</td>${won(o.i, 1)}${won(o.e, -1)}${net(o.i - o.e)}${fan(o.f)}</tr></tbody></table>` };
  }
  // 여기까지 보여 줬다 (다음 결산표는 여기서부터)
  s.ledMk = { a: E, gf: GF, fans: FE }; for (const r of R) r.sh = 1;
  if (tc) { const LA = ledA(s), on = new Set((tc.groups || []).map(g => g.id)); for (const id of Object.keys(LA.g || {})) if (!on.has(id)) { delete LA.g[id]; if (LA.gt) delete LA.gt[id]; } }
  return { by, all, FS };
}
function turnSumHTML(s, T) {
  // 아직 안 본 창(사건)이 준비하며 남긴 기록 · 돈 · 팬 · 성장은 그 창을 보기 전에 새어 나가지 않게 한다 (v129, game.js fireEvent의 pre)
  const P = s.pending && s.pending.pre ? s.pending : null, pre = P ? P.pre : null;
  const i = T.last ? s.log.lastIndexOf(T.last) + 1 : 0, L = s.log.slice(i).filter(x => x.t > T.t0 && !(P && (x.tk === P.tok || x.sp === P.tok))), p = me(s);
  const a = ymOfT(s, T.t0 + 1), b = ymOfT(s, s.t);
  const range = T.n === 1 ? `${b.y}년 ${b.m}월` : `${a.y}년 ${a.m}월 ~ ${a.y === b.y ? '' : b.y + '년 '}${b.m}월`;
  // 바뀐 것: 돈 · 팬 · 스트레스
  const kx = (T.px || PX) / PX; // v257: 넘어가기 전 돈을 지금 물가의 실질 값으로 (화면 금액의 차이가 그대로 보이게)
  const dm = (pre ? pre.money : s.money) - T.money * kx, df = (pre ? pre.fans : totalFans(s)) - T.fans, st = Math.round(pre ? pre.stress : s.stress);
  MONEY_TAP = null;
  // 일상은 같은 문장을 한 요약에 한 번만 (v118 UI A2)
  // v179: 맡긴 일(CEO · 전담 프로듀서, x.dl)은 특별한 일에 넣지 않고 맨 아래 접힌 줄 하나로
  // v420: 한 달 결과 — '나' 한 칸 + 회사마다 한 칸 (사용자 시안 22). 회사 일 (기록의 f — game.js addLog)은 그 회사 칸에, 모르는 것은 모회사 칸에
  const coL = ledCoOn(s), mo = T.n > 1, K0 = coL ? coMainF(coT(s)) : '', colOf = x => !coL || !x.f ? '' : coT(s).f[x.f] ? x.f : K0, COL = {}, cc = k => COL[k] || (COL[k] = { box: {}, dl: [], fl: [] });
  for (const x of L) { const c = cc(colOf(x)); if (x.k === 'flavor') { if (!c.fl.some(y => y.x === x.x)) c.fl.push(x); } else if (x.dl) c.dl.push(x); else { const k = tsCat(x); (c.box[k] = c.box[k] || []).push(x); } }
  // 성장 칸 맨 아래: 이번에 오른 특기 · 재능 · 숙련도 · 평판 · 인지도 (이번에 처음 배운 특기는 위에 따로 있다)
  const ups = growLines(T.g0, pre && pre.grow ? pre.grow : growSnap(s)).map(x => ({ x, up: true }));
  if (ups.length) { const B = cc('').box; (B.grow = B.grow || []).push(...ups); }
  const W = [].concat(...Object.values(COL).map(c => c.box.win || [])), inc = Object.entries(T.inc || {}).filter(([k, o]) => o.v > 0 && !(pre && pre.tap && pre.tap[k])).sort((a, b) => b[1].v - a[1].v);
  const LG = tsLed(s, T, P, W, inc, mo, range), sg = v => `${v >= 0 ? '+' : '-'}${fmtWon(Math.abs(Math.round(v))).replace(/ 원$/, '')}`; // 장부 표시 (s.ledMk)를 넘기므로 회사가 없어도 꼭 한 번 부른다
  const kv = (k, v, c) => `<div class="mr-kv"><span>${k}</span><b${c ? ` class="${c}"` : ''}>${v}</b></div>`, sm = (L, n, cls, op) => L.length ? `<details class="ts-more ${cls}"${op ? ' open' : ''}><summary>${n} ${L.length}건</summary>${L.map(x => `<div class="ts-i flavor">${mo ? `<span class="ts-mo">${ymOfT(s, x.t).m}월</span>` : ''}<span class="ts-x">${nl(noIc(x.x))}</span></div>`).join('')}</details>` : '';
  const col = (k, who, nm, v, top, tbl) => {
    const c = COL[k] || { box: {}, dl: [], fl: [] }, G = TS_CATS.filter(q => c.box[q[0]]).map(([id, , n]) => `<div class="mr-g g-${id}"><div class="mr-gh">${n}</div>${c.box[id].map(x => { const m = x.up && /^(.+) (\S+→\S+)$/.exec(x.x); return m ? kv(U.esc(m[1]), U.esc(m[2]), 'pos') : tsItemHTML(s, x, mo); }).join('')}</div>`).join('');
    const b = top + G + tbl + sm(c.dl, '맡긴 일', 'ts-dl') + sm(c.fl, '일상', '', 1);
    return `<section class="mr-c${k ? '' : ' me'}"><header><span><small>${U.esc(who)}</small><b>${U.esc(nm)}</b></span><strong>${sg(v)}</strong></header><div class="mr-b">${b || '<div class="empty">별일 없이 지나갔다.</div>'}</div></section>`;
  };
  const tr = s.txR && s.txR[3] > T.t0 && s.txR[2] ? s.txR[2] / PX : 0; // v503: 5월 종합소득세
  const top = (tr ? kv(tr > 0 ? '종합소득세' : '종합소득세 환급', `${tr > 0 ? '-' : '+'}${fmtWon(Math.abs(tr))}`, tr > 0 ? 'neg' : 'pos') : '') + (df ? kv('팬', `${df > 0 ? '+' : '-'}${fmtFans(Math.abs(df))}`, df > 0 ? 'pos' : 'neg') : '') + (st !== T.stress ? kv('스트레스', `${T.stress} → ${st}`) : ''), CS = [col('', '나', p.name, dm, top, '')];
  if (coL) for (const f of LG.FS) { const q = LG.by[f]; CS.push(col(f, CO_FIELDS[f].n, coFName(coT(s), f), q ? q.net : 0, '', q ? `<div class="mr-g led"><div class="mr-gh">결산</div>${q.h}</div>` : '')); }
  const why = T.why === 'ev' ? '결정할 일이 생겼다' : T.why === 'warn' ? '살펴볼 일이 생겼다' : '';
  const h = `<div class="mr-h"><b>${range}</b>${coL && LG.FS.length > 1 ? `<span>그룹 전체 ${sg(LG.all)}</span>` : ''}</div><div class="mr-w n${Math.min(4, CS.length)}">${CS.join('')}</div><div class="hw-b one"><button type="button" class="hw-bt go" data-turnok="">${why ? `<small>${why}</small>` : ''}확인</button></div>`;
  return h;
}
// 장래희망 발표 (피드백): 정해진 달이 없다. 9세가 된 해에 진행이 멈추면 요약 창 다음에 덧붙여 뜬다
function dreamNow(s) {
  if (s.pending || s.ended || s.done.dream || age(s) < 9 || age(s) > 11) return;
  fireEvent(s, 'dream', {});
}
// 버튼으로 한 일 다음에 생긴 사건: 고를 게 없으면 창 없이 처리하고 알림으로 보여 준다
function actAuto(s) { const n0 = s.log.length; autoEvs(s); chMark(s); pullNow(s); if (s.log.length > n0) toast(s.log[s.log.length - 1].x); }
// 요약 창을 닫는다: 사건이 있으면 사건 창, 인생이 끝났으면 결산 (v237: 메시지함을 없앴다 — 제안은 사건 창으로 뜬다)
function turnClose() {
  if (!UI.turn || !UI.turn.why) return;
  UI.turn = null;
  $('#turn').classList.add('hidden');
  if (!S.ended) dreamNow(S);
  // v229: 사건 창이 기다리고 있으면 성과 토스트(달마다 오른 등급 등)는 모아 둔 채로 창부터 띄운다. 기다리는 창이 없으면 어두운 화면 가운데에 띄우고, 다 끝나면 이어 간다 (v176)
  const L = rtHold(S) ? null : rtTake(S);
  render();
  const go = () => {
    if (S.ended) { showEnding(); return; }
    if (S.pending) { UI.minimized = false; showEvent(); return; }
  };
  if (L) resToast(L, true, go); else go();
}

// ───── 첫 화면 ─────
function showTitle() {
  stopLoop(); closeAll();
  const sv = loadSave();
  $('#btn-continue').classList.toggle('hidden', !sv || !!sv.ended);
  if (sv && !sv.ended) $('#continue-info').textContent = `(${sv.people[sv.me].name} · ${age(sv)}세)`;
  // v288: 백업에서 되돌리기 (index.html을 바꾸지 않으려고 여기서 붙인다 — 아티팩트의 index.html은 따로라서)
  let bb = $('#btn-bak-title');
  if (!bb && $('#btn-code-title')) { bb = document.createElement('button'); bb.className = 'btn ghost'; bb.id = 'btn-bak-title'; bb.textContent = '백업에서 되돌리기'; $('#btn-code-title').after(bb); }
  if (bb) bb.classList.toggle('hidden', !BAK.length && !UNDO);
  show('title-screen');
  if (STORE_OLD && !UI.oldTold) { UI.oldTold = true; toast('브라우저의 큰 저장소를 열지 못해서 예전 저장 칸에 저장해요.\n이어하기가 안 보이면 새로 고쳐 보세요. 메뉴에서 세이브 파일로 따로 받아 둘 수 있어요.', 'pt'); }
}
// v387 보탬 (사용자 2026-12-21 "창 띄워놓고 스크롤하면 메인화면이 위아래로 왔다갔다"): 창이 하나라도 떠 있으면 뒤 화면 (좁은 화면에서 쌓인 페이지)을 잠근다.
//   잠그기 직전에 스크롤바 넓이를 재어 그만큼 오른쪽을 비운다 — 스크롤바가 사라져도 뒤 화면이 옆으로 밀리지 않게
function ovLock() {
  const h = document.documentElement, on = !!document.querySelector('.overlay:not(.hidden)');
  if (on === (h.dataset.lk === '1')) return;
  if (on) { const w = innerWidth - h.clientWidth; h.dataset.lk = '1'; h.style.overflow = 'hidden'; h.style.paddingRight = w > 0 ? w + 'px' : ''; }
  else { delete h.dataset.lk; h.style.overflow = ''; h.style.paddingRight = ''; }
}
//   나중에 body에 붙는 창 (성과 알림 #rtov)도 감시한다 (켄고 검수)
{ const mo = new MutationObserver(ovLock), see = o => mo.observe(o, { attributes: true, attributeFilter: ['class'] }); document.querySelectorAll('.overlay').forEach(see);
  new MutationObserver(R => { for (const r of R) for (const n of r.addedNodes) if (n.classList && n.classList.contains('overlay')) see(n); ovLock(); }).observe(document.body, { childList: true }); ovLock(); }
function closeAll() { ['#modal', '#panel', '#confirm', '#turn'].forEach(id => $(id).classList.add('hidden'));  UI.overlay = null; UI.turn = null; UI.pickNew = null; UI.skFrom = null; clearTimeout(UI.timer); }

// ───── 태어나기 ─────
function showBirth() { S = newLife(); renderBirth(); show('birth-screen'); }
// 탄생 창: 설명 없이 정보만. 위에 이름, 왼쪽에 기본 정보 표, 오른쪽에 재능 막대
function renderBirth() {
  const s = S, p = me(s), r = REGION_BY[s.region], m = mom(s), d = dad(s);
  const gf = gifts(p).filter(k => k !== 'looks' && k !== 'star');
  const pips = `<span class="bp-pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < s.wealth ? 'on' : ''}"></i>`).join('')}</span>`;
  const rows = [
    ['태어난 곳', U.esc(`${s.place}`)],
    ['집안 형편', `${pips}<span>${U.esc(wealthWord(s.wealth))} 집 · ${s.wealth}/10</span>`],
    ['엄마', m ? U.esc(`${pAge(s, m)}세 · ${m.job}`) : '-'],
    ['아빠', d ? U.esc(`${pAge(s, d)}세 · ${d.job}`) : '없음'],
    ['형제자매', s.olderSib ? `위로 ${s.olderSib}명` : '없음'],
    ['성격', U.esc(PERSONA_BY[s.persona].n)],
    ['건강', U.esc(HEALTH_BY[s.health].n)],
  ];
  // 재능은 수치가 높은 것부터 위에서 아래로 (피드백 19)
  const tals = talSorted(p).map(t => `<div class="bp-tal${p.tal[t.id] >= 70 ? ' gift' : ''}"><span class="bt-n">${t.n}</span>${bar(p.tal[t.id], 100, 'tal')}<b>${p.tal[t.id]}</b></div>`).join('');
  $('#birth-cards').innerHTML = `<div class="bp-top"><div class="bp-name">${U.esc(p.name)}</div><div class="bp-sub">${p.g === '여' ? '여성' : '남성'} · ${s.birthYear}년 ${s.birthMonth + 1}월생</div>${gf.length ? `<div class="bp-gifts">${gf.map(k => `<span>✨ ${TALENT_BY[k].n}</span>`).join('')}</div>` : ''}</div>`
    + `<div class="bp-body"><div class="bp-info">${rows.map(([k, v]) => `<div class="bp-k">${k}</div><div class="bp-v">${v}</div>`).join('')}</div><div class="bp-tals"><div class="bp-h">재능</div>${tals}</div></div>`;
}

// ───── 게임 화면 ─────
function showGame() {
  closeAll(); UI.logLen = -1; UI.minimized = false; UI.apF = null; UI.apCard = null; UI.srAp = false; UI.sp = UI.so = null; /* v440: 부모가 고치다 만 시간표가 자녀의 학교에 뜨지 않게 */ // v363
  show('game-screen');
  render();
  if (S.ended) showEnding(); else if (S.pending) showEvent(); else startLoop();
}
// 진행 버튼 (v118 UI A1): 선택 창을 내려 둔 동안에는 '선택 대기중'. 누르거나 스페이스를 치면 그 창이 다시 뜬다 (떠 있던 '다시 보기' 버튼은 없앴다)
function goBtnSync() { const b = $('#btn-go'); if (!b) return; const w = !!(S && S.pending && UI.minimized); b.classList.toggle('waiting', w); b.textContent = w ? '선택 대기중' : '진행'; }
// v364: 모든 팝업 오른쪽 위에 지금 날짜 (사용자: "지금이 몇월인지를 모든 팝업의 오른쪽 위에 항상 적어줘. 이거 하나 보겠다고 껐다켰다 하기 불편할듯") — style.css .mcard[data-ym]
//   진행 중 창 (#tcard)은 따로 날짜가 있어서 뺀다
function popYM() {
  const s = S, d = s ? ymOfT(s, s.t) : null, v = d ? `${d.y}년 ${d.m}월` : '';
  for (const id of ['mcard', 'pop-card', 'live-card', 'pcard', 'ccard', 'rtoast']) { const el = document.getElementById(id); if (!el) continue; if (v) el.dataset.ym = v; else delete el.dataset.ym; }
}
function render() {
  popYM();
  if (!S) return;
  econSync(S); // v257: 화면 금액에 곱할 물가 지수 (game.js)
  // 박스 하나를 그리다 오류가 나도 나머지는 그리고 게임은 계속 간다 (오류는 콘솔에 남긴다)
  UI.ceoD = null; // v242: 대표 화면 데이터는 그릴 때마다 한 번 새로 만든다 (g2CeoData)
  try { nxRender(); } catch (e) { console.error('화면 그리기 오류', e); } // v418: 새 메인 화면 (main.js)
  $('#ended-bar').classList.toggle('hidden', !S.ended);
  goBtnSync();
  rtDrain(S);
}
// 성과 토스트 줄 (v174 · v176 · v229): 결과 기사의 성과 · 기업 등급 · 그룹 등급 오름을 s.rtq에 모아 둔다.
// v229: 줄 서 있는 사건 창을 모두 넘긴 뒤(afterChoice · turnClose에서 다음 창이 없을 때)에 어두운 화면 가운데에 들어온 차례대로 한꺼번에 띄운다 (예전엔 창 하나를 넘길 때마다 띄웠다). rtHold: 다음 사건 창이 기다리는 중
// rtDrain은 그 밖의 길로 쌓인 것(창 없이 지나간 달 등)을 아무 창도 없을 때 띄운다. 인생이 끝났으면 띄우지 않고 버린다 (결산 화면 위에 뜨지 않게)
// 여러 창의 것이 쌓이므로 ① 넣을 때 미리 거른다 (띄우지 않을 줄이 자리를 차지하지 않게 · 아래 줄이 없는 머리 줄이 다음 창의 줄 위에 붙지 않게) ② 36줄까지 모으고(예전 24줄), 넘치면 오래된 묶음부터 머리 줄째로 버린다
const RT_Q_MAX = 36;
function rtQueue(s, L) { let Q = (s.rtq || []).concat(rtKeep(L)); if (Q.length > RT_Q_MAX) { Q = Q.slice(-RT_Q_MAX); const i = Q.findIndex(x => x && x[2] === 'h'); if (i > 0) Q = Q.slice(i); } s.rtq = Q; }
function rtHold(s) { return !!s && !s.ended && !!s.pending; }
function rtTake(s) { if (!s || s.ended || !s.rtq || !s.rtq.length) return null; const L = s.rtq; s.rtq = []; return L; }
function rtDrain(s) {
  if (s && s.ended && s.rtq && s.rtq.length) { s.rtq = []; return; }
  if (!s || !s.rtq || !s.rtq.length || s.pending || ['#modal', '#live', '#turn'].some(q => !$(q).classList.contains('hidden'))) return;
  const L = s.rtq; s.rtq = []; try { resToast(L, true); } catch (e) { console.error('토스트 오류', e); }
}
// ───── v239: 새 메인 화면 ─────
// 지금 보는 역할: 하는 직업의 id, 직업이 없으면 'none'(무직 · 학생 · 군 복무). 왼쪽 역할 배지를 누르면 바뀐다. 보던 일이 끝났으면 첫 직업으로 돌아간다
function g2Jobs(s) { return CAREER_IDS.filter(id => CAREERS[id] && trackOn(s, id)); }
function g2Role(s) { const J = g2Jobs(s); if (!J.includes(UI.role)) UI.role = J[0] || 'none'; return UI.role; }
// 바뀌었을 때만 다시 넣는다 (캐릭터 그림이 달마다 깜빡이지 않게)
function g2Set(q, h) { const el = $(q); if (!el) return null; if (el._h !== h) { el._h = h; el.innerHTML = h; } return el; }
// 내 캐릭터 (실시간 창과 같은 그림 조각): 이름마다 머리 · 얼굴이 정해진다
function g2Me(p, o) { o = o || {}; return typeof liveChar === 'function' ? liveChar('me/' + p.id + '/' + p.name, o.hue != null ? o.hue : 265, o.gk || 'me/' + p.id, Object.assign({ sx: p.g === '여' ? 'f' : 'm' }, o)) : ''; } // v309: o.hue · o.gk — 교복 색 (학교마다)
// ───── v240: 직업별 화면 ─────
// 왼쪽에서 고른 직업에 따라 장면(배경) · 옷 · '지금 하는 일' · 최근 결과 · 숙련도 · 행동 버튼이 바뀐다. 표에 없는 직업은 집 배경에 기본 카드만
// 장면: 지금 있는 그림만 쓴다 (img/st 무대 4장 · img/sc 연습실 · 회의실 · 대기실). 그림이 없는 직업은 집 (앞으로-할-일.md '직업별 장면 그림')
const G2_SCENE = {
  idol: (s, t) => t.st === 'active' && t.promo > 0 ? 'st/musicshow' : 'sc/practice',
  solo: (s, t) => t.st === 'signed' ? 'st/musicshow' : 'st/soloclub',
  band: (s, t) => t.st === 'signed' ? 'st/musicshow' : 'st/soloclub',
  player: 'st/solohall', dancer: 'sc/practice', trainer: 'sc/practice', acttrainer: 'sc/practice',
  actor: 'sc/waiting', model: 'sc/waiting', variety: 'sc/waiting',
  teacher: 'bg/classroom', // v411
  schown: 'sc/meeting', // v436
  anr: 'sc/meeting', marketer: 'sc/meeting', headhunter: 'sc/meeting', producer: (s, t) => t.mode === 'in' ? 'sc/meeting' : null,
  translator: (s, t) => t.mode === 'emp' ? 'sc/meeting' : null, // v250: 회사 번역가는 회의실, 프리랜서는 집
};
function g2SceneKey(s) {
  const r = g2Role(s), f = G2_SCENE[r]; let k = null;
  if (f && s.tracks[r]) { try { k = typeof f === 'function' ? f(s, s.tracks[r]) : f; } catch (e) { k = null; } }
  // v309: 고등학생은 집 대신 교실 (school.js meSchBg — 그림이 없으면 집으로)
  return k || (typeof meSchBg === 'function' && meSchBg(s) ? 'bg/classroom' : 'bg/' + homeBgKey(s));
}
// 옷: 가수는 준비 중인 곡의 분위기 옷(없으면 그 사람 기본 옷), 연습실에서는 연습복. 솔로 가수는 마이크
function g2Cos(s) {
  // v309: 교실 장면이면 교복 (하이틴 의상에 학교 색 — school.js meSchCos)
  //   교실 그림을 못 읽었으면 (집 배경이 대신 나온다) 교복도 입지 않는다 (켄고 검수)
  const sch = () => (typeof meSchCos === 'function' && g2SceneKey(s) === 'bg/classroom' && !(UI.bgOK && UI.bgOK['bg/classroom'] === -1) && meSchCos(s)) || {};
  const r = g2Role(s), t = s.tracks[r]; if (!t || r === 'none') return sch();
  const c = (t.alb && typeof CH_COS !== 'undefined' && CH_COS[t.alb.c]) || '';
  if (r === 'idol') return t.st === 'active' && t.promo > 0 ? { cos: c } : { cos: 'practice' };
  if (r === 'solo') return { cos: c, mic: 1 };
  // v246: 밴드 멤버는 내 파트의 악기를 든다 (보컬은 스탠드 마이크 — live.js liveInst)
  if (r === 'band') return { cos: c, inst: t.b && typeof liveInst === 'function' ? liveInst(partN(t.b.my)) : '' };
  if (r === 'dancer' || r === 'trainer' || r === 'acttrainer') return { cos: 'practice' };
  if (r === 'teacher') return { cos: 'teacher' }; // v422
  return sch();
}
// 지금 하는 일: [{ k: 작은 제목, big: 큰 글, sub: 덧붙임, pct: 진행 막대(없으면 안 그림) }] — 직업 상태 글(status)과 같은 값을 읽는다
// 인디는 실을 곡을 고르는 동안 at이 없다 (직업 창도 '실을 곡을 정할 차례'). 곡 이름은 게임이 '곡이 정해졌다'고 알린 달부터 보인다
// v379: 진행 칸은 그 앨범의 길이대로 (기획 한 달 + 편곡 · 연습 · 녹음 — album.js albRelAt) · 규모 이름
function g2Alb(s, t, k) { const a = t.alb; if (!a) return null; if (a.at == null) return { k, big: '실을 곡을 정할 차례' }; const L = Math.max(1, albRelAt(a) - a.at), n = U.clamp(s.t - a.at, 0, L - 1); return { k, big: a.title && (n >= (a.sz && !a.len ? albSz(a.sz).pl : 1) || a.deb) ? `「${a.title}」` : '곡을 고르는 중', sub: `${a.sz && !a.len ? `${albSzName(a.sz)} · ` : ''}${albStageW(s, a)}`, pct: a.deb ? 75 : Math.round((n + 1) / (L + 1) * 100) }; } // 데뷔 앨범은 데뷔조 동안 만들어 둔 것 (예전처럼 75%)
function g2Rel(s, t, k, q) { return g2Alb(s, t, k) || (cpMe(s, 'me:' + q) ? (e => ({ k, big: e ? `${cpYm(e.r)} · ${albSz(e.z).name}` : '잡힌 컴백 없음' }))(cpMeH(s, 'me:' + q).cp.L[0]) : t.nextRel > 12 || musRelQ(s, q) ? { k, big: '준비 중' } : t.nextRel > 0 ? { k, big: `${t.nextRel}개월 뒤` } : null); }
function g2Wb(s, t, id) { const w = t.w; return [w ? { k: '연재 중', big: `「${w.title}」`, sub: `${w.pro ? w.plat + ' 연재' : WB[id].free} · 독자 ${fmtFans(w.readers)}${w.pro ? ' · ' + wbRankN(id, w, s) : ''}` } : { k: '연재', big: '다음 작품 준비 중' }]; }
function g2Sub(s, t) { const L = cmpL(s), n = k => L.filter(z => z.st === k).length, o = n('out'), v = n('rev'); return [o ? { k: '발매 준비 중', big: `${o}곡` } : v ? { k: '심사 중', big: `${v}곡` } : null]; }
const G2_NOW = {
  idol(s, t) {
    const ev = `최근 평가 ${t.rank || '-'}위 / ${t.pool}명`;
    if (t.st === 'trainee') return [t.team ? { k: '데뷔조', big: `데뷔까지 약 ${Math.max(1, 6 - t.prep)}개월`, sub: ev, pct: U.clamp(t.prep / 6 * 100, 8, 95) } : { k: '연습생', big: `${t.months}개월 차`, sub: ev }];
    return [t.promo > 0 ? { k: '활동기', big: `${t.promo}개월 남음` } : null, g2Alb(s, t, '다음 앨범')];
  },
  solo: (s, t) => [g2Rel(s, t, '다음 발매', 'solo')],
  band: (s, t) => [t.st === 'forming' ? { k: '멤버 모으는 중', big: `필요: ${bandMissing(t).map(partN).join(' · ')}` } : g2Rel(s, t, '다음 발매', 'band')],
  actor: (s, t) => [t.proj ? { k: '촬영 중', big: `「${t.proj.title}」`, sub: `${t.proj.left}개월 남음` } : null, (t.wait || []).length ? { k: '공개 대기', big: `「${t.wait[0].title}」`, sub: `${ymLater(s, t.wait[0].at - s.t)} 공개${t.wait.length > 1 ? ` · 그 밖에 ${t.wait.length - 1}편` : ''}` } : null],
  director: (s, t) => [t.proj ? { k: '촬영 중', big: `「${t.proj.title}」`, sub: `${t.proj.left}개월 남음` } : null],
  variety: (s, t) => (t.shows || []).slice(0, 2).map(x => ({ k: '고정 프로그램', big: `「${x.title}」`, sub: x.m ? `${x.m}개월째` : '' })),
  youtube: (s, t) => [t.st === 'prep' ? { k: '데뷔 준비', big: `${VT_AV[t.av].n} 제작`, sub: `${t.left}개월 남음` } : { k: '채널', big: `「${t.ch}」`, sub: `구독자 ${fmtFans(t.subs)}${t.lastInc > 0 ? ` · 지난달 수입 ${fmtWon(t.lastInc)}` : ''}` }],
  vidol: (s, t) => t.st === 'prep' ? [{ k: '데뷔 준비', big: `${t.gen}기 · ${t.prepM || 0}개월째`, sub: `동기 ${t.mates.length + 1}/${VI_GEN_N}명` }] : [{ k: '채널', big: `「${t.ch}」`, sub: `구독자 ${fmtFans(t.subs)}` }],
  composer: g2Sub,
  producer(s, t) { const w = s.projects.find(x => x.type === 'produce'), M = t.mode === 'in' ? pdMine(s).map(x => npcBy(s, x)).filter(Boolean) : []; if (M.length && !w) { const A = M.filter(n => n.alb).sort((a, b) => a.alb.rel - b.alb.rel)[0]; return [A ? { k: '준비 중', big: `${A.n} ${albSzName(A.alb.sz)}`, sub: `${Math.max(0, A.alb.rel - s.t)}개월 뒤 발매` } : { k: '맡은 가수', big: M.map(n => n.n).join(' · '), sub: '' }]; } return [w ? { k: '작업 중', big: w.title ? `${w.a.name} 「${w.title}」` : `${w.a.name} 앨범`, sub: `${w.left}개월 남음` } : null]; },
  writer(s, t) { const d = draftOf(s); return [d ? { k: '쓰는 원고', big: `「${d.title}」`, sub: `${Math.floor(d.prog)}% 씀`, pct: d.prog } : null]; },
  webtoon: (s, t) => g2Wb(s, t, 'webtoon'), webnovel: (s, t) => g2Wb(s, t, 'webnovel'),
  tutor: (s, t) => [t.book ? { k: '교재 집필', big: `「${t.book.title}」`, sub: `${t.book.prog}/${t.book.need}개월`, pct: t.book.prog / t.book.need * 100 } : null, t.tv ? { k: '고정 출연', big: `「${t.tv.title}」`, sub: `${t.tv.left}개월 남음` } : null],
  adir: (s, t) => [t.pj ? { k: '만드는 중', big: `「${t.pj.title}」`, sub: `${Math.max(1, t.pj.end - s.t)}개월 남음` } : null],
  // v250: 번역가 — 프리랜서는 맡은 의뢰, 회사 번역가는 맡은 분야
  headhunter: s => hfNow(s), // v407 (headhunter.js)
  teacher: s => tcNowG(s), // v411 (teacher.js)
  schown: s => soNowG(s), // v436 (schow.js)
  translator: (s, t) => [t.mode === 'emp' ? { k: '맡은 일', big: `${tlFieldsN(t)} 번역` } : t.job ? { k: '번역 중', big: t.job.n, sub: `${t.job.who} · ${t.job.left}개월 남음`, pct: U.clamp((t.job.m - t.job.left) / t.job.m * 100, 5, 95) } : null],
};
function g2Now(s, id) {
  const f = G2_NOW[id], t = s.tracks[id]; if (!f || !t) return [];
  try { return (f(s, t) || []).filter(x => x && x.big && !/undefined|NaN/.test(x.big + (x.sub || ''))).slice(0, 2); } catch (e) { return []; }
}
// 최근 결과: 기록(s.works)에서 그 직업이 낸 것 (작품 기록에는 직업이 적혀 있지 않아 종류 이름으로 고른다)
const G2_WK = {
  solo: ['싱글', 'OST', '피처링', '단독 공연', '페스티벌'], idol: ['데뷔 앨범', '앨범', '프로젝트 앨범'], band: ['밴드 싱글'], player: ['연주 앨범', '독주회', '세션 참여', '공연 세션', '연주 경연', '국제 콩쿠르'],
  composer: ['작곡 참여곡'], lyricist: ['작사 참여곡'], producer: ['프로듀싱 앨범'], anr: ['A&R 참여곡'], dancer: ['댄서', '안무', '댄스 배틀', '댄스 경연 방송'],
  variety: ['예능'], model: ['모델'], voice: ['성우'], vidol: ['오리지널 곡', '단체곡'], webtoon: ['웹툰'], webnovel: ['웹소설'], illust: ['일러스트'],
  animator: ['작화'], adir: ['애니 연출'], editor: ['영상 편집'], tutor: ['교재', '드라마 특별출연'], translator: ['번역'],
  actor: w => w.type === '뮤지컬' || w.type === 'OTT 영화' || (typeof PJ_TYPES !== 'undefined' && Object.values(PJ_TYPES).some(T => T.n === w.type)),
  director: w => / 연출$/.test(w.type) && w.type !== '애니 연출', writer: w => / 각본/.test(w.type), marketer: w => / (홍보|런칭)$/.test(w.type),
};
function g2WkNote(w) { if (w.card) return w.card.peak ? `${w.card.peak}위` : '100위 밖'; const P = String(w.note || '').split(' · '); return (P.find(x => /\d+위|위 밖|독자|조회수|시청률|관객/.test(x)) || P[0]).replace('음원 차트 최고 ', '').replace('음원 차트 ', ''); }
// 숙련도: 직업 창 정보 탭에 있는 막대와 같은 값 (높은 것부터)
const G2_BARS = {
  idol: s => cmBars(s), band: s => cmBars(s), solo: s => cmBars(s), composer: s => cmBars(s), lyricist: s => cmBars(s), producer: s => cmBars(s),
  dancer: s => chBars(s), webtoon: s => wbMBars(s, 'webtoon'), webnovel: s => wbMBars(s, 'webnovel'), illust: s => ilMBars(s), tutor: s => tuMBars(s),
  director: s => dmBars(s, 'g'), writer: s => smBars(s, 'g'), animator: s => aniMBars(s, 'anm'), adir: s => aniMBars(s, 'adm'), editor: s => emBars(s),
};
// 아래 가운데: 지금 보는 역할에서 할 수 있는 일. 누르면 바로 한다 (설명이 있으면 한 번 묻는다). 자동으로 하는 활동은 일정 칸에 보이므로 여기 두지 않는다
// 그림: 이름 앞에 붙은 그림 → 이름에 든 말 → 그 직업 그림
const G2_ACT_IC = [[/고용|영입|뽑|채용|스카우트|구인/, '🧑‍💼'], [/해고|내보내/, '🚪'], [/계약|협상|재계약/, '📝'], [/이름|개명/, '🏷️'], [/아바타|외모|스타일/, '🧑‍🎤'], [/타겟|대상/, '🎯'], [/홍보|광고|마케팅/, '📣'], [/휴식|쉬|휴가|휴재/, '🛌'], [/장비|작업실|스튜디오/, '🎛️'], [/공연|콘서트|투어/, '🎤'], [/앨범|음반|신곡|곡/, '💿'], [/연재|원고|집필|대본|각본/, '✍️'], [/촬영|영상|방송|연출/, '🎥'], [/가격|요금|수강료|단가/, '💰'], [/바꾸|옮기|전환|돌리/, '🔄']];
// 행동 버튼을 눌렀을 때 (직업 창 '하기' 버튼과 같은 순서 — ui.js data-act). 못 하는 일은 까닭을 알려 주고, 설명이 있는 일은 한 번 묻는다
function g2ActRun(x) {
  const a = x.a;
  if (S.ended) return;
  if (S.pending) { UI.minimized = false; showEvent(); return; }
  if (!a.ok) { toast(a.why || '지금은 할 수 없다'); return; }
  const go = () => {
    const L0 = S.log[S.log.length - 1], p0 = S.pending, jf0 = totalFans(S);
    CH_RAND = 0; const r = a.run(S); UI.actUnc = CH_RAND > 0;
    jfAdd(S, x.role, totalFans(S) - jf0); applyLocks(S);
    if (S.pending && S.pending !== p0) UI.minimized = false;
    if (r) addLog(S, r, 'ev');
    actAuto(S); save(S);
    // 켜고 끈 것은 내가 한 일이니 '새로 생긴 선택 활동' 표시를 다시 맞춘다 (직업 창에서 눌렀을 때와 같게)
    if (a.sw) { try { const c = CAREERS[x.role]; pickNewMark(S, x.role, c.picks(S, S.tracks[x.role]) || []); } catch (e) { } }
    actDone(L0, x.n);
    // 창이 뜨지 않는 일은 결과를 아래쪽 알림으로 (직업 창 안에서 했을 때와 같게)
    if (!S.pending && !S.ended && !UI.overlay) { const L = logsAfter(S, L0); if (L.length) ctoastShow({ title: x.n, L, all: true }); }
  };
  const q = a.confirm || (a.h && !x.nq ? `${x.n}\n${evPlain(a.h)}\n\n${a.sw ? (a.on ? '이제 그만할까요?' : '매달 꾸준히 할까요?') : '지금 할까요?'}` : '');
  if (q) askConfirm(q, go); else go();
}

// ───── v242: 대표 화면 — 사옥 단면 · 방 창 · 증축 창 · 사옥 고르기 창 ─────
// 방 사진: [그림, 한 칸 너비의 몇 배로 깔까, 가로 위치 %, 세로 위치 %] — 바닥이 보이게 고른 값. 그림이 생기면 이 표만 바꾼다. null(녹음실)은 CSS로 그린다 (.booth: 흡음판 + 창문)
const G2_ROOM_BG = {
  lobby: ['sc/lobby', 2.4, 40, 62], ceo: ['sc/ceo', 2.4, 50, 62], meet: ['sc/meeting', 2.4, 22, 58], office: ['sc/office', 2.4, 45, 62],
  work: ['st/solohall', 2.6, 50, 70], wait: ['sc/waiting', 2.36, 40, 60], prac: ['sc/practice', 2.3, 20, 62], dance: ['sc/practice', 2.36, 50, 62],
  vocal: null, band: ['st/soloclub', 2.2, 50, 70], show: ['sc/waiting', 2.6, 92, 60], game: ['bg/m', 2.2, 60, 66], lab: ['sc/lab', 2.4, 50, 62],
};
// 할 일 줄의 그림: 이름 앞에 붙은 그림 → 이름에 든 말 → 그 방 그림
const G2_CO_IC = [[/데뷔평가/, '🏆'], [/데뷔조|밴드 만들기/, '👥'], [/오디션/, '🎤'], [/돈 넣기|주식 매입/, '💰'], [/대표 월급/, '💼'], [/준비$/, '🎵'], [/프로듀서/, '🎧'], [/굿즈/, '🛍️'], [/콘서트|라이브/, '🎪'], [/캐스팅 디렉터/, '🔍'], [/마케터/, '📣'], [/A&R/, '💿'], [/PD/, '🎬'], [/트레이너/, '🧑‍🏫'], [/편집자/, '✂️'], [/영입/, '🤝'], [/합동/, '🎬'], [/행사/, '🎉'], [/3D/, '🧊'], [/자회사/, '🏬']];
function g2CoIc(t, dflt) { const m = /^([^\w가-힣\s「『(]+)\s+(.+)$/.exec(t || ''); if (m && m[1] !== '＋') return [m[1], m[2]]; if (m) t = m[2]; const x = G2_CO_IC.find(([re]) => re.test(t || '')); return [x ? x[1] : dflt, t || '']; }
// 할 일 줄 아랫글: 설명은 빼고 값 · 인원 · 주기 같은 데이터 조각만 (숫자나 ↑ · ↓가 든 짧은 조각, 세 개까지). 전체 글은 줄에 마우스를 올리면 보인다
function g2Plain(h) { return String(h || '').replace(/\u0005[^\u0006]*\u0006/g, '').replace(/[\u0001-\u0007]/g, '').replace(/💸\s*/g, ''); }
function g2ActShort(h) { return g2Plain(h).split(' · ').map(x => x.trim()).filter(x => x === '없음' || ((/\d|[↑↓]/.test(x)) && x.length <= 34 && !/^자동:/.test(x))).slice(0, 3).join(' · '); }
// 못 하는 까닭을 버튼에 들어갈 만큼 짧게 (긴 까닭은 누르면 알려 준다)
function g2WhyShort(w) { w = String(w || ''); return /이미 있다/.test(w) ? '이미 있음' : /모자라|모자란/.test(w) && /자본금|돈/.test(w) ? '돈이 모자람' : /옆 칸/.test(w) ? '옆 칸 없음' : /빈 칸/.test(w) ? '칸이 모자람' : /최고 등급/.test(w) ? '최고 등급' : /가장 큰/.test(w) ? '가장 큰 크기' : /지금 사옥/.test(w) ? '지금 사옥' : /다 들어가지 않는다/.test(w) ? '다 안 들어감' : /먼저 다른 방으로/.test(w) ? '사람 있음' : /만드는 중|회의 중/.test(w) ? w : /사람이 없다/.test(w) ? '사람 없음' : /CEO/.test(w) ? 'CEO가 맡음' : '할 수 없음'; }
// 그 사람 · 그룹이 지금 들어갈 수 있는 방 (자리 없는 사람을 넣을 곳)
function g2SeatRoom(s, t, b, u) { const B = coBldB(t, b), occ = coBldOcc(s, t, b); return (B && B.rooms.find(R => !coSeatWhy(s, t, u, R, occ))) || null; }
// 한 번 그릴 때 쓰는 회사 데이터: 사옥마다 보기 데이터(V) · 이번 달 회사 일(todo) · 방마다 지금 할 일 글(hot → 방의 '!' · 노란 칩)
// 이번 달 회사 일 = 방마다 할 일(coRoomActs) 가운데 지금 할 수 있는 때맞춘 일(now) + 자리 없는 사람 · 그만둘까 고민하는 연습생 · 여섯 달 안에 끝나는 그룹 계약
//   연습실류는 어느 방에서나 같은 일이 나오므로 사람이 가장 많은 방 하나에만 단다. 그리기 한 번에 한 번만 만든다 (render가 UI.ceoD를 비운다)
function g2CeoData(s) {
  if (UI.ceoD) return UI.ceoD;
  const t = coT(s), D = { t, V: {}, todo: [], hot: {} }, m = coMainF(t);
  for (const b of coBlds(t)) {
    const B = coBldB(t, b), V = B && coBldView(s, t, b); if (!V) continue;
    // 본사 밖 사옥의 일은 방 이름 앞에 사옥(회사) 이름을 붙인다. 같은 일이 여러 방에서 나오면(사무실 둘의 영입 제안) 첫 방에만 단다
    const at0 = b === m ? '' : ((t.bldN && t.bldN[b]) || coFName(t, b)) + ' ', seen = new Set();
    D.V[b] = V;
    if (V.unseated.length && !coCeo(t, b)) {
      const n = V.unseated.reduce((a, u) => a + u.n, 0), R = g2SeatRoom(s, t, b, V.unseated[0].u);
      D.todo.push({ ic: '⚠️', n: `자리 없는 사람 ${n}명`, at: at0 + (R ? coRoomName(t, b, R) : '증축'), b, rid: R ? R.id : null, br: 1, build: !R, warn: 1 });
      if (R) D.hot[R.id] = '자리 없는 사람이 있음';
    }
    const pr = V.rooms.filter(R => CO_PRAC_K.includes(R.k)).sort((a, c) => c.n - a.n || c.w - a.w)[0];
    for (const RV of V.rooms) {
      if (CO_PRAC_K.includes(RV.k) && RV !== pr) continue;
      let A = []; try { A = coRoomActs(s, t, b, B.rooms.find(x => x.id === RV.id)) || []; } catch (e) { console.error('방 할 일 오류', RV.k, e); }
      for (const a of A) if (a.now) { const n = g2CoIc(a.t, RV.ic)[1]; if (seen.has(n)) continue; seen.add(n); D.todo.push({ ic: RV.ic, n, at: at0 + RV.name, b, rid: RV.id }); if (!D.hot[RV.id]) D.hot[RV.id] = a.chip || n; }
    }
  }
  const W = coTrainees(s).filter(x => x.co.worry && !coCeo(t, x.co.f || coFOfKind(x.co.kind)));
  if (W.length) { const b = coUnitB(t, W[0]), R = coRoomById(t, b, W[0].co.rm); D.todo.push({ ic: '⚠️', n: `그만둘까 고민하는 연습생 ${W.length}명`, at: R ? coRoomName(t, b, R) : '', b, rid: R ? R.id : null, warn: 1 }); }
  for (const g of t.groups || []) {
    const left = g.cEnd - g.months, f = coGF(g);
    if (g.proj || !(left > 0 && left <= 6) || coCeo(t, f)) continue;
    const b = coBld(t, f), R = coRoomById(t, b, g.rm);
    D.todo.push({ ic: '📄', n: `「${g.name}」 계약 만료`, at: `${left}개월 뒤`, b, rid: R ? R.id : null, gid: g.id });
  }
  return UI.ceoD = D;
}
// 건물 크기 (1600×900 무대 기준, 시안 3): 가운데 898×668 자리. 층 높이는 층수에 맞춰 나누되 196을 넘기지 않는다 — 2층 사옥은 낮은 건물이 되어 길 위에 선다
const G2B = { W: 898, H: 668, PAD: 10, ROOF: 46, GAP: 8, FN: 40, FH: 196 };
// 이번 달 회사 일 · 소속 그룹 줄을 눌렀을 때: 그 일이 있는 방 창을 연다
function g2TodoGo(i) {
  const x = ((UI.ceoD || {}).todo || [])[i]; if (!x || !S || S.ended || !coOn(S)) return;
  if (x.rid) { g2RoomOpen(x.b, x.rid, { br: x.br }); return; }
  if (x.build) { const p = coBldSpot(coBldB(coT(S), x.b), 1); UI.bld = x.b; if (p) g2BuildOpen(x.b, p.fl, p.x); else { toast('빈 칸이 없다. 더 큰 사옥으로 이사하면 칸이 는다'); render(); } return; }
  if (x.gid) g2GrpGo(x.gid);
}
function g2GrpGo(gid) {
  if (!S || S.ended || !coOn(S)) return;
  const t = coT(S), g = coGroup(S, gid); if (!g) return;
  const f = coGF(g), b = coBld(t, f);
  if (!g.proj && coRoomById(t, b, g.rm)) { g2RoomOpen(b, g.rm); return; }
  UI.coF = f; UI.coTab = 'grp'; UI.coGrp = g.id; openPanel('company');
}

// ───── 방 창 (UI.cr = { b: 사옥, rid: 방, mv: 옮길 사람 · 그룹 키, br: 데려오기 목록 }) ─────
// 위: 방 사진 띠 + 이름 · 크기 · 등급. 왼쪽 '할 일'(coRoomActs + 방 손보기 coRoomMgmt), 오른쪽 '여기 있는 사람'(자리가 있는 방만 — 옮기기 · 데려오기). 대표실 · 회의실은 할 일만 넓게
function g2RoomOpen(b, rid, o) {
  if (!S || S.ended || !coOn(S) || !coRoomById(coT(S), b, rid)) return;
  UI.bld = b; UI.cr = { b, rid, mv: null, br: !!(o && o.br), tw: (o && o.tw) || null }; // v384: tw — 오른쪽에 맡은 그룹 · 작품 · 팀장 고르기 (g2TwHTML)
  if (UI.overlay) { UI.overlay = 'coroom'; renderPanel(); } else openPanel('coroom');
}
function g2Face(x) { return `<span class="rw-face">${typeof liveChar === 'function' ? liveChar('co/' + x.id, 0, 'co/' + x.id, { sx: x.g === '여' ? 'f' : 'm' }) : ''}</span>`; }
// 사람 줄 아랫글: 직원은 자리 이름 + 그 일에 쓰는 특기, 연습생 · 멤버는 주특기 (높은 것부터 세 개), 크리에이터는 채널 · 구독자
function g2PplSub(s, x) {
  const c = x.co || {};
  if (c.kind === 'cr' && x.yt) return `${mcnCrName(x)} · 구독자 ${fmtFans(x.yt.subs)}`;
  const ks = (c.job ? coStKs(x) : coSkillsOf(x)).slice().sort((a, k) => lv(x, k) - lv(x, a)).slice(0, c.job ? 2 : 3).map(k => `${SKILLS[k].n} ${lvi(x, k)}`);
  //   v387: 트레이너는 직업 바로 뒤에 그 분야 배우는 사람 수 (줄 끝은 잘리므로)
  const tl = c.job === 'trainer' && !c.hdv && c.role !== 'cand' && typeof coTrLearnX === 'function' ? [cuTrTx(s, coT(s), coStaffF(coT(s), x), x)] : [];
  return (c.job ? [coStaffN(x)] : []).concat(tl, ks, c.job === 'cast' && typeof coFdKs === 'function' && coFdKs(coStaffF(coT(s), x)) ? [coFdN(x)] : []).join(' · '); // v386: 캐스팅 디렉터는 끝에 담당 분야
}
// 사람 · 그룹 한 줄 (그룹은 얼굴을 겹쳐 한 줄로). pre = 아랫글 앞에 붙일 말 (데려오기 목록의 '지금 있는 방')
function g2UnitRow(s, t, u, btn, pre) {
  pre = pre ? pre + ' · ' : '';
  if (u.grp) {
    const g = u.u, P = coP(s, g.members), st = g.promo > 0 ? ` · 활동 ${g.promo}개월 남음` : coCbBusy(s, g) ? ` · ${g.debuted ? '앨범' : '데뷔'} 준비 중` : '';
    return `<div class="rw-r pp grp"><span class="rw-faces">${P.slice(0, 4).map(x => g2Face(x)).join('')}</span><span class="rw-tx"><b>${g.kind === 'band' ? '🎸' : g.kind === 'vt' ? '🎙️' : '🎤'} ${U.esc(g.name)}</b><small>${U.esc(pre + u.what + st)}</small></span>${btn}</div>`;
  }
  const x = u.u;
  return `<div class="rw-r pp"><button type="button" class="rw-who" data-pinfo="${x.id}">${g2Face(x)}<span class="rw-tx"><b>${U.esc(x.name)}${x.co.worry ? '<i class="rw-tg">고민 중</i>' : ''}${x.co.job === 'trainer' && x.co.role !== 'cand' && typeof coTrOver === 'function' && !x.co.hdv && coTrOver(s, t, coStaffF(t, x), x.co.k, x) ? `<i class="rw-tg">${CO_OV_W}</i>` : ''}</b><small>${U.esc(pre + (u.sub || g2PplSub(s, x)))}</small></span></button>${btn}</div>`;
}
// 할 일 한 줄: 그림 · 이름 · 값 줄 · 버튼. 지금 할 일(now)은 노란 테두리 + '이번 달', 못 하는 것은 흐리게 (누르면 까닭)
// 누를 일은 UI.cra에 모아 둔다 (data-cract). a.sub = 미리 지은 값 줄, a.offBtn = 못 할 때 버튼 글, a.panel = 회사 창 열기
function g2ActRowHTML(a, dflt) {
  const [ic, n] = a.emo ? [a.emo, a.t] : g2CoIc(a.t, dflt), sub = a.sub != null ? a.sub : g2ActShort(a.h);
  const reg = x => UI.cra.push({ x, t: n, why: a.why || x.why || '' }) - 1;
  let btns = '', dim = false;
  if (a.panel) btns = `<button type="button" class="rw-b s" data-panel="company" data-cofx="${a.panel}">열기</button>`;
  else if (a.opts) { dim = !a.opts.some(o => o.ok); btns = a.opts.map((o, i) => { const au = /^🔁/.test(o.btn || ''); return `<button type="button" class="rw-b${au || o.confirm || (i > 0 && !o.on) ? ' s' : ''}${au && o.on ? ' on' : ''}${o.ok ? '' : ' off'}" data-cract="${reg(o)}">${U.esc(o.btn || '하기')}</button>`; }).join(''); }
  else { dim = !a.ok; btns = `<button type="button" class="rw-b${a.danger || (a.sw && a.on) ? ' s' : ''}${a.ok ? '' : ' off'}" data-cract="${reg(a)}">${U.esc(!a.ok && a.offBtn ? a.offBtn : a.btn || (a.danger ? '실행' : '하기'))}</button>`; }
  const tip = g2Plain(a.h);
  return `<div class="rw-r${a.now ? ' hot' : ''}${dim ? ' off' : ''}${a.sw && a.on ? ' on' : ''}"${tip ? ` title="${U.esc(tip)}"` : ''}><em>${ic}</em><span class="rw-tx"><b>${U.esc(n)}${a.now ? '<i class="rw-tg">이번 달</i>' : ''}${a.ov ? `<i class="rw-tg ov">${CO_OV_W}</i>` : ''}</b>${sub ? `<small>${U.esc(sub)}</small>` : ''}</span>${btns}</div>`;
}
// 방 손보기 줄 (coRoomMgmt)의 값 줄 · 못 할 때 버튼 글을 방 창에 맞게 짧게 짓는다
//   v366: 사무실은 맨 위에 '팀 정하기 · 바꾸기' (사람이 없을 때만 — 누르면 팀 고르기 창). 첫 줄에 '방 관리' 묶음 이름 (매달 꾸준히 하는 일과 나눈다 — 사용자 2026-12-17 답 3)
function g2MgmtRows(s, t, b, R) {
  const C = coCeo(t, b), nm = C ? (ceoP(s, C) || {}).name || 'CEO' : '';
  const A = coRoomMgmt(s, t, b, R).map(a0 => {
    const a = C ? coCeoRO(a0, nm) : a0;
    const sub = a.t === '등급 올리기' ? (R.lv >= 3 ? CO_RLV_N[3] : `${CO_RLV_N[R.lv]} → ${CO_RLV_N[R.lv + 1]} · ${fmtWon(coUpgCost(R))}`) : a.t === '방 넓히기' ? (R.w >= 3 ? '3칸' : `${R.w + 1}칸 · 최대 ${coRoomSzN(R.k, R.w + 1)} · ${fmtWon(coWidenCost(R))}`) : g2ActShort(a.h);
    return Object.assign({}, a, { sub, offBtn: g2WhyShort(a.why) });
  });
  if (R.k === 'office' && !C) { const why = coOfficeSetWhy(s, t, b, R); A.unshift({ emo: '👔', t: R.team ? '팀 바꾸기' : '팀 정하기', sub: R.team ? `지금 ${coTeamN(t, b, R.team, R.tf, R)}` : '팀 없음', ok: !why, why, offBtn: '사람 있음', btn: R.team ? '바꾸기' : '정하기', ui: () => g2TeamOpen(b, R.id) }); }
  if (A.length) A[0] = Object.assign({}, A[0], { sec: '방 관리' });
  return A;
}
function panel_coroom() {
  const s = S, c = UI.cr, t = s && coOn(s) ? coT(s) : null, R = t && c ? coRoomById(t, c.b, c.rid) : null;
  UI.cra = [];
  if (!R) return '<div class="rw-none">방이 없다.</div>';
  const b = c.b, V = coRoomView(s, t, b, R), bg = G2_ROOM_BG[R.k], ro = !!coCeo(t, b);
  let h = `<div class="rw-h${bg ? '' : ' booth'}"${bg ? ` style="background-image:url('img/${bg[0]}.webp')"` : ''}><div class="rw-t"><b>${V.ic} ${U.esc(V.name)}</b><span>${V.w}칸</span>${V.lvN ? `<span class="lv">${V.lvN}</span>` : ''}</div><button type="button" class="rw-x" data-close>✕</button></div>`;
  let A = []; try { A = coRoomActs(s, t, b, R) || []; } catch (e) { console.error('방 할 일 오류', R.k, e); }
  // 대표실(없으면 로비) 할 일 맨 아래: 회사 창으로 가는 길
  if (R.k === 'ceo' || (R.k === 'lobby' && !coRoomHas(t, b, 'ceo'))) A = A.concat([{ emo: '🏢', t: '회사 창 열기', ok: true, panel: b }]);
  A = A.concat(g2MgmtRows(s, t, b, R));
  let left = '';
  for (const a of A) { if (a.sec) left += `<div class="rw-sec">${U.esc(a.sec)}</div>`; left += g2ActRowHTML(a, V.ic); }
  if (!V.cap) return h + `<div class="rw-cols one"><div><div class="rw-sh">📋 할 일</div><div class="rw-list two">${left}</div></div></div>`;
  // 오른쪽: 여기 있는 사람 / 옮길 방 고르기 / 데려오기 (10줄부터는 두 줄로 촘촘하게 — .rw-list.cmp)
  let right = '';
  const mvU = c.mv ? coUnitByKey(s, c.mv) : null;
  if (c.tw && !c.mv && !c.br) right = g2TwHTML(s, t, c.tw, !!coCeo(t, c.tw.f)); // v384: 팀이 맡은 그룹 · 작품 · 팀장
  else if (c.stk) { c.mv = null; c.br = false; right = g2StkHTML(s, t, c.stk, !!coCeo(t, c.stk.f)); } // v371: A&R 사무실의 곡 창고
  else if (mvU && coSeatOf(mvU) === R.id) {
    const T = coSeatTargets(s, t, mvU).filter(o => o.R.id !== R.id).sort((x, y) => (y.ok ? 1 : 0) - (x.ok ? 1 : 0));
    right = `<div class="rw-sh">↪ ${U.esc(coUnitName(mvU))} 옮길 방<button type="button" class="rw-bk back-btn" data-crback>← 뒤로</button></div><div class="rw-list">`
      + (T.length ? T.map(o => `<div class="rw-r pp${o.ok ? '' : ' off'}"><em>${coRK(o.R.k).ic}</em><span class="rw-tx"><b>${U.esc(o.name)}</b><small>${U.esc(o.ok ? `${o.R.fl + 1}층 · ${o.n}/${o.cap}명` : o.why)}</small></span>${o.ok ? `<button type="button" class="rw-b" data-crto="${o.R.id}">여기로</button>` : `<button type="button" class="rw-b s off" data-g2why="${U.esc(o.why)}">${o.n}/${o.cap}명</button>`}</div>`).join('') : '<div class="rw-none">옮길 수 있는 다른 방이 없다.</div>') + `</div>`;
  } else {
    c.mv = null;
    right = `<div class="rw-sh">👥 여기 있는 사람<span>${V.n} / ${V.cap}명</span></div><div class="rw-list${V.units.length >= 10 ? ' cmp' : ''}">`
      + V.units.map(u => g2UnitRow(s, t, u, ro ? '' : `<button type="button" class="rw-b s" data-crmv="${u.key}">옮기기</button>`)).join('')
      + (ro ? '' : `<button type="button" class="rw-r pp rw-addr" data-crbr><span class="rw-face rw-plus"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 2.5v13M2.5 9h13" stroke="#7b6dab" stroke-width="3" stroke-linecap="round"/></svg></span><span class="rw-tx"><b>인원 추가</b></span></button>`) + `</div>`;
  }
  let pop = '', popH = 0;
  if (c.br && !ro && !c.mv) {
    const occ = coBldOcc(s, t, b), rank = u => (coRoomById(t, b, coSeatOf(u)) ? 1 : 0);
    const L = coBldUnits(s, t, b).filter(u => coSeatOf(u) !== R.id && !coSeatWhy(s, t, u, R, occ)).sort((x, y) => rank(x) - rank(y) || coUnitRank(y) - coUnitRank(x));
    popH = 90 + (L.length ? Math.min(480, L.length >= 10 ? Math.ceil(L.length / 2) * 46 : L.length * 58) : 56); // 창이 방 창 아래로 잘리지 않게 그만큼 방 창을 늘린다
    pop = `<button type="button" class="rw-pbg" data-crback aria-label="닫기"></button><div class="rw-pop"><div class="rw-ph"><b>＋ 인원 추가</b><span>${V.ic} ${U.esc(V.name)}</span><em>${V.n} / ${V.cap}명</em><button type="button" class="rw-x" data-crback>✕</button></div><div class="rw-list${L.length >= 10 ? ' cmp' : ''}">`
      + (L.length ? L.map(u => { const R0 = coRoomById(t, b, coSeatOf(u)), uv = coUnitView(s, t, u); return g2UnitRow(s, t, uv, `<button type="button" class="rw-b" data-crin="${uv.key}">데려오기</button>`, R0 ? coRoomName(t, b, R0) : '자리 없음'); }).join('') : '<div class="rw-none">지금 이 방으로 올 수 있는 사람이 없다.</div>') + `</div></div>`;
  } else c.br = false;
  return h + `<div class="rw-cols"${popH ? ` style="min-height:${popH}px"` : ''}><div><div class="rw-sh">📋 할 일</div><div class="rw-list">${left || '<div class="rw-none">여기서 할 일이 없다.</div>'}</div></div><div>${right}</div></div>` + pop;
}
// v384: 팀 사무실 방 창 오른쪽 (시안 dev/_mock384-2 · 3 · 5 · 6.png). st = { f, job, rid, hd: 팀장 고르기, oth: 다른 그룹 · 작품 }
//   맡은 그룹 · 작품만 보이고, 맨 아래 '다른 그룹' 줄을 누르면 다른 팀이 맡은 것이 나온다 (사용자 2026-12-17). 다른 팀이 없으면 그 줄도 없다
function g2TwRow(s, t, f, it, pre, btn) {
  if (it.g) return g2UnitRow(s, t, { grp: 1, u: it.g, what: `${it.g.kind === 'vt' ? '구독자' : '팬'} ${fmtFans(it.g.kind === 'vt' ? coVSubs(s, it.g) : coGFans(it.g))}` }, btn, pre);
  const an = f === 'anime', p = it.pj || {}, K = an ? A_KIND : V_KIND, st = (an ? A_STAGE : V_STAGE)[p.stage];
  const sub = it.band ? `밴드 · 팬 ${fmtFans(((s.tracks.band || {}).b || {}).f || 0)}` : [K[p.kind] ? `${K[p.kind].n} ${(an ? A_BUD_N : V_BUD_N)[p.lvl] || ''}`.trim() : '', st ? st + (p.stage === 'shelf' ? '' : ` · ${coPjRelN(p, K)}`) : ''].filter(Boolean).join(' · ');
  return `<div class="rw-r pp"><em>${it.band ? '🎸' : an ? '🎨' : '🎬'}</em><span class="rw-tx"><b>${U.esc(it.band ? it.n : `「${it.n}」`)}</b><small>${U.esc((pre ? pre + ' · ' : '') + sub)}</small></span>${btn}</div>`;
}
function g2TwHTML(s, t, st, ro) {
  const P = coTmPlan(s, t, st.f, st.job), y = P.T.find(z => z.rid === st.rid) || P.T[0], hd = (ic, n, k) => `<div class="rw-sh">${ic} ${n}<button type="button" class="rw-bk back-btn" data-${k}>← 뒤로</button></div><div class="rw-list">`, none = w => `<div class="rw-none">${w}</div>`;
  //   v386: 심사 분야 — 디렉터마다 한 줄 (특기) + 분야 알약 (시안 dev/_mock386-3.png)
  if (st.fd) { const K = coFdKs(st.f) || [''], D = y.L.filter(x => x.co.job === 'cast'); return hd('🎯', '심사 분야', 'twclose') + (D.length ? D.map(x => g2UnitRow(s, t, { u: x, sub: `${CO_JOBS.cast} · ${coStaffLine0(x, k => lvi(x, k))}` }, '') + `<div class="rw-pills rw-fdp">${K.map(k => `<button type="button" class="rw-b s rw-pill${(x.co.fd || '') === k ? ' on' : ''}" ${ro ? 'disabled' : `data-twfd="${x.id}:${k}"`}>${CO_FD_N[k]}</button>`).join('')}</div>`).join('') : none('팀에 캐스팅 디렉터가 없다.')) + '</div>'; }
  if (st.hd) return hd('👑', '팀장', 'twclose') + (y.H ? [y.H].concat(y.L.filter(x => x !== y.H).sort((a, b) => coHeadLv(b) - coHeadLv(a))).map(x => g2UnitRow(s, t, { u: x }, x === y.H ? '<span class="rw-b s on">팀장</span>' : ro ? '' : `<button type="button" class="rw-b" data-twhd="${x.id}">팀장으로</button>`)).join('') : none('팀에 사람이 없다.')) + '</div>';
  const [w, u] = coTwW(st.f);
  if (st.job === 'pd') {
    const an = st.f === 'anime', p = coPdMap(s, t, st.f).M[y.rid], D = ((an ? t.adone : t.vdone) || []).filter(x => x.pt ? x.pt === y.rid : y === P.T[0]).slice().reverse();
    return hd('📋', '맡은 작품', 'twclose') + (p ? g2TwRow(s, t, st.f, { n: p.title, pj: p }, '', '') : none('쉬는 중')) + (D.length ? `<div class="rw-sec">만든 작품 ${D.length}편</div>` + D.map(x => `<div class="rw-r pp"><em>${an ? '🎨' : '🎬'}</em><span class="rw-tx"><b>「${U.esc(x.title)}」</b><small>${U.esc([`${x.y}년`, ((an ? A_KIND : V_KIND)[x.kind] || {}).n, x.res].filter(Boolean).join(' · '))}</small></span></div>`).join('') : '') + '</div>';
  }
  const O = P.I.filter(it => P.by[it.k] !== y), can = !ro && y.L.length > 0 && P.T.length > 1;
  if (st.oth && O.length) return hd('👥', `다른 ${w}`, 'twback') + O.map(it => g2TwRow(s, t, st.f, it, coTmN(t, st.f, st.job, (P.by[it.k] || {}).rid), can ? `<button type="button" class="rw-b" data-twto="${U.esc(it.k)}">맡기</button>` : '')).join('') + '</div>';
  st.oth = 0;
  return hd('📋', `맡은 ${w}`, 'twclose') + (y.I.length ? y.I.map(it => g2TwRow(s, t, st.f, it, '', '')).join('') : none(`맡은 ${josa(w, '이가')} 없다.`)) + (O.length && P.T.length > 1 ? `<button type="button" class="rw-r rw-oth" data-twoth><em>👥</em><span class="rw-tx"><b>다른 ${w}</b><small>${O.length}${u}</small></span><span class="rw-go">›</span></button>` : '') + '</div>';
}
function g2TwDo(k, v) {
  const st = UI.cr && UI.cr.tw; if (!st || !S || S.ended || !coOn(S)) return; const t = coT(S); if (coCeo(t, st.f)) return;
  if (k === 'fd') { const [id, fd] = v.split(':'), x = S.people[id]; if (x && x.co && x.co.job === 'cast' && (coFdKs(st.f) || []).includes(fd)) { coFdSet(S, x, fd); save(S); } renderPanel(); return; } // v386: 알약을 누르면 바로 (창은 그대로)
  const r = k === 'hd' ? (S.people[v] ? coHeadSet(S, t, st.f, st.job, S.people[v]) : '') : coTmSet(S, t, st.f, st.job, v, st.rid);
  if (k === 'hd') UI.cr.tw = null; else st.oth = 0;
  if (r) { save(S); toast(r); } UI.ceoD = null; renderPanel();
}
// v371: A&R 사무실 방 창 오른쪽의 곡 창고 (시안 dev/_mock369-4.png) — 그룹마다 거르기 · 옮기기 · 반환. CEO가 맡은 회사 · 회의에 올린 곡은 보기만
function g2StkHTML(s, t, st, ro) {
  const f = st.f, B = coStkBox(t, f), L = B ? B.songs : [], gs = coStkGs(t, f, s), lk = coStkLk(t, f, s), vw = coViewer(s, 'anr', 'compose', f);
  const gn = id => { const g = gs.find(x => x.id === id); return g ? g.name : ''; }, gi = id => { const i = gs.findIndex(x => x.id === id); return i < 0 ? 99 : i; };
  const sub = z => { return [z.c, albBy(s, z), coCellG(grade5(vw, z.q, 'q', 'compose'), 'q')[1], lk.has(z.id) ? '회의 중' : `남은 ${coStkLeft(s, z)}달`].join(' · '); };
  const z0 = st.mv != null ? L.find(z => z.id === st.mv) : null;
  if (z0 && !ro && !lk.has(z0.id)) {
    const O = gs.filter(g => g.id !== z0.g).map(g => ({ g, why: coStkWhy(s, t, f, z0, g), n: coStkOf(t, f, g.id).length })).sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0));
    let h = `<div class="rw-sh">↪ 「${U.esc(z0.title)}」 옮길 곳<button type="button" class="rw-bk back-btn" data-stkback>← 뒤로</button></div><div class="rw-list">`;
    h += O.map(o => `<div class="rw-r pp${o.why ? ' off' : ''}"><em>🎤</em><span class="rw-tx"><b>${U.esc(o.g.name)}</b><small>${U.esc(`${o.why || coFitWord(s, o.g, z0.c)} · 창고 ${o.n}/${STK_CAP}곡`)}</small></span>${o.why ? `<button type="button" class="rw-b s off" data-g2why="${U.esc(o.why)}">${o.n}/${STK_CAP}</button>` : `<button type="button" class="rw-b" data-stkto="${U.esc(o.g.id)}">여기로</button>`}</div>`).join('');
    if (z0.g) { const w = coStkWhy(s, t, f, z0, null), un = L.filter(z => !z.g).length; h += `<div class="rw-r pp${w ? ' off' : ''}"><em>📦</em><span class="rw-tx"><b>미배정</b><small>${U.esc(w || `미배정 ${un}/${STK_UN}곡`)}</small></span>${w ? `<button type="button" class="rw-b s off" data-g2why="${U.esc(w)}">${un}/${STK_UN}</button>` : '<button type="button" class="rw-b" data-stkto="">여기로</button>'}</div>`; }
    return h + (O.length || z0.g ? '' : '<div class="rw-none">옮길 그룹이 없다.</div>') + '</div>';
  }
  st.mv = null;
  const flt = st.flt === 'un' || st.flt === 'all' || gs.some(g => g.id === st.flt) ? st.flt : (st.flt = 'all'), pill = (k, n, on) => `<button type="button" class="rw-b s rw-pill${on ? ' on' : ''}" data-stkf="${U.esc(k)}">${U.esc(n)}</button>`;
  const V = L.filter(z => flt === 'all' || (flt === 'un' ? !z.g : z.g === flt)).sort((a, b) => gi(a.g) - gi(b.g) || b.at - a.at);
  let h = `<div class="rw-sh">🎵 곡 창고<span>${L.length}곡</span><button type="button" class="rw-bk back-btn" data-stkclose>← 뒤로</button></div>`;
  h += `<div class="rw-pills">${pill('all', '전체', flt === 'all')}${gs.map(g => pill(g.id, `${g.name} ${coStkOf(t, f, g.id).length}`, flt === g.id)).join('')}${pill('un', `미배정 ${L.filter(z => !z.g).length}`, flt === 'un')}</div><div class="rw-list stk-list">`;
  h += V.length ? V.map(z => `<div class="rw-r pp"><em>🎵</em><span class="rw-tx"><b>「${U.esc(z.title)}」</b><small>${U.esc((flt === 'all' ? `${z.g ? gn(z.g) : '미배정'} · ` : '') + sub(z))}</small></span>${ro || lk.has(z.id) ? '' : `<button type="button" class="rw-b s" data-stkmv="${z.id}">옮기기</button><button type="button" class="rw-b s" data-stkret="${z.id}">반환</button>`}</div>`).join('') : '<div class="rw-none">창고에 곡이 없다.</div>';
  return h + '</div>';
}
function g2StkDo(k, id, gid) {
  const st = UI.cr && UI.cr.stk; if (!st || !S || !coOn(S) || coCeo(coT(S), st.f)) return; const t = coT(S);
  if (k === 'ret') { const B = coStkBox(t, st.f), z = B && B.songs.find(y => y.id === id); if (!z) return; askConfirm(`${josa(`「${z.title}」`, '을를')} 작곡가에게 돌려보낼까요?`, () => { const r = coStkReturn(S, t, st.f, id); if (r) addLog(S, r, 'career'); save(S); renderPanel(); }); return; }
  const r = coStkMove(S, t, st.f, id, gid); if (r && r.err) { toast(r.err); return; }
  if (r) addLog(S, r, 'career'); st.mv = null; save(S); renderPanel();
}
// 방 창의 할 일 버튼 (회사 창 '하기' 버튼과 같은 순서 — data-act). 못 하는 일은 까닭을 알려 주고, 사건 창이 뜨는 일은 마친 뒤 이 방 창으로 돌아온다 (S.uiOpen)
function g2CrAct(i) {
  const c = (UI.cra || [])[i]; if (!c || !S || S.ended) return;
  const a = c.x, key = UI.overlay === 'coroom' && UI.cr ? `coroom:${UI.cr.b}:${UI.cr.rid}` : '';
  if (!a.ok) { toast(c.why || '지금은 할 수 없다'); return; }
  if (a.ui) { a.ui(); return; } // v366: 창만 바꾸는 줄 (팀 정하기)
  const go = () => {
    const L0 = S.log[S.log.length - 1], p0 = S.pending;
    CH_RAND = 0; const r = a.run(S); UI.actUnc = CH_RAND > 0;
    applyLocks(S); if (S.pending && S.pending !== p0) UI.minimized = false;
    if (r) addLog(S, r, 'ev');
    actAuto(S); save(S); UI.ceoD = null;
    actDone(L0, c.t, () => { if (key) S.uiOpen = key; });
    // 방이 없어졌으면(허물기 · 회사 정리) 창을 닫는다
    if (UI.overlay === 'coroom' && !(coOn(S) && UI.cr && coRoomById(coT(S), UI.cr.b, UI.cr.rid))) closePanel();
  };
  if (a.confirm) askConfirm(a.confirm, go); else go();
}
// 사람 · 그룹을 방으로 옮긴다 (옮기기에서 고른 방 · 데려오기). 기록에는 남기지 않고 알림만 띄운다 (자리만 바뀌는 일이라)
function g2SeatDo(key, rid) {
  const s = S; if (!s || s.ended || !coOn(s) || !UI.cr) return;
  const t = coT(s), u = coUnitByKey(s, key), R = coRoomById(t, UI.cr.b, rid); if (!u || !R) return;
  const why = coCeo(t, UI.cr.b) ? 'CEO가 맡고 있다' : coUnitB(t, u) !== UI.cr.b ? '다른 사옥에 있다' : coSeatWhy(s, t, u, R);
  if (why) { toast(why); return; }
  const r = coSeatMove(s, t, u, R);
  save(s); UI.cr.mv = null; UI.ceoD = null;
  if (r) toast(r);
  renderPanel(); render();
}

// ───── 증축 창 (UI.cb = { b: 사옥, fl: 층, x: 누른 칸, a · e: 그 칸에서 이어진 빈 칸의 처음 · 끝, w: 고른 크기 }) ─────
// 크기(1 · 2 · 3칸)를 고르고 들일 방을 누르면 바로 들인다. 누른 칸이 들어가게, 이어진 빈 칸 안에서 자리를 잡는다 (g2BuildX)
function g2BuildOpen(b, fl, x) {
  if (!S || S.ended || !coOn(S)) return;
  const t = coT(S), B = coBldB(t, b); if (!B || coCeo(t, b) || !coCellsFree(B, fl, x, 1)) return;
  let a = x, e = x; while (a > 0 && coCellsFree(B, fl, a - 1, 1)) a--; while (e < CO_BLD_W - 1 && coCellsFree(B, fl, e + 1, 1)) e++;
  UI.bld = b; UI.cb = { b, fl, x, a, e, w: Math.min(2, e - a + 1, 3) };
  if (UI.overlay) { UI.overlay = 'cobuild'; renderPanel(); } else openPanel('cobuild');
}
function g2BuildX(c, w) { return Math.max(c.a, Math.min(c.x, c.e - w + 1)); }
function g2BuildW(c) { return Math.max(1, Math.min(c.w, c.e - c.a + 1, 3)); }
//   v366: 사무실 팀 고르기 — 새로 들일 때 (c.office) · 있는 사무실의 팀을 정할 때 (c.rid). 카드 = 그 사옥 회사의 팀들 (+ 새로 들일 때 '나중에 정하기')
const G2_TEAM_IC = { cast: '🔍', mkt: '📣', anr: '💿', pd: '🎬', live: '🎤', trainer: '🧑‍🏫' };
function g2TeamOpen(b, rid) { if (!S || !coOn(S)) return; UI.bld = b; UI.cb = { b, rid, team: 1 }; if (UI.overlay) { UI.overlay = 'cobuild'; renderPanel(); } else openPanel('cobuild'); }
function g2TeamHTML(s, t, c) {
  const R = c.rid ? coRoomById(t, c.b, c.rid) : null, w = g2BuildW(c), card = (v, ic, n, sub, on) => `<button type="button" class="bw-c${on ? ' off' : ''}" data-cbt="${v}"><em>${ic}</em><span class="rw-tx"><b>${U.esc(n)}</b><small>${U.esc(sub)}</small></span></button>`;
  const hd = R ? `<b>👔 ${U.esc(coRoomName(t, c.b, R))} · 팀 정하기</b>` : `<b>👔 사무실 · ${c.fl + 1}층 · ${w}칸</b><span class="bw-chip">${fmtWon(coRoomVal('office', w, 1))} · 매달 ${fmtWon(coRoomUpOf('office', w, 1))}</span><span class="bw-m">💰 자본금 <b>${fmtWon(coM(t, c.b))}</b></span>`;
  const C = coOfficeTeams(s, t, c.b).map(o => { const L = coStaff(s, o.job, o.f).concat(o.job === 'trainer' ? coStaff(s, 'tmgr', o.f) : []), R0 = L.length === 1 && coRoomById(t, c.b, coSeatOf(L[0])); return card(`${o.job}|${o.f}`, G2_TEAM_IC[o.job] || '👔', o.n, `${L.length}명${R0 ? ` · 지금 ${coRoomName(t, c.b, R0)}` : ''}`, R && R.team === o.job && (!R.tf || R.tf === o.f)); });
  if (!R) C.push(card('', '⏳', '나중에 정하기', '팀 없는 사무실'));
  return `<div class="bw-hd">${hd}<button type="button" class="rw-x" data-close>✕</button></div><div class="bw-grid">${C.join('')}</div>`;
}
function g2TeamDo(v) {
  const s = S, c = UI.cb; if (!s || s.ended || !coOn(s) || !c) return;
  const t = coT(s), [job, f] = v ? v.split('|') : [null, null];
  if (!c.rid) { g2BuildDo('office', job || null, f || null); return; }
  const R = coRoomById(t, c.b, c.rid); if (!R) { closePanel(); return; }
  if (R.team === job && (!R.tf || R.tf === f)) { toast('지금 쓰는 팀이다'); return; }
  const why = coCeo(t, c.b) ? 'CEO가 맡고 있다' : coOfficeSetWhy(s, t, c.b, R); if (why) { toast(why); return; }
  const r = coOfficeSet(s, t, c.b, R, job, f);
  save(s); UI.ceoD = null; if (r) toast(r);
  g2RoomOpen(c.b, c.rid); render();
}
// v367: 특기 연습실 등급 고르기 (방 고르기에서 특기 연습실을 누르면 같은 팝업이 바뀐다 — c.lvk = 방 종류). 카드 = 기본 · 좋은 · 최고급
const G2_LV_IC = ['', '🔹', '🔷', '💎'];
function g2LvHTML(s, t, c) {
  const k = c.lvk, D = coRK(k), w = g2BuildW(c), L = coBuildLvOpts(s, t, c.b, k, w, c.fl, g2BuildX(c, w)), lab = k === 'lab', ks = lab ? '' : D.sp.k.map(x => SKILLS[x].n).join(' · '), fs = lab ? coRsFs(t, c.b) : []; if (lab && !fs.includes(c.tf)) c.tf = fs[0]; // v477: 연구실은 설비 · 쓰는 회사
  const hd = `<b>${D.ic} ${U.esc(D.n)} · ${c.fl + 1}층 · ${w}칸</b>${fs.length > 1 ? `<span class="bw-seg">${fs.map(f => `<button type="button" class="${f === c.tf ? 'on' : ''}" data-cbtf="${f}">${U.esc(coFName(t, f))}</button>`).join('')}</span>` : ''}<span class="bw-m">💰 자본금 <b>${fmtWon(coM(t, c.b))}</b></span><button type="button" class="rw-x" data-close>✕</button>`;
  const C = L.map(o => { const poor = !o.ok && /자본금/.test(o.why);
    return `<button type="button" class="bw-c${o.ok ? '' : ' off'}" data-cblv="${o.lv}"><em>${G2_LV_IC[o.lv]}</em><span class="rw-tx"><b>${o.n}</b><small>${lab ? `${o.lv}단계까지 연구 · ${coRoomSzN(k, w)}` : `${U.esc(ks)} 연습 <i>×${o.mult}</i> · 최대 ${coRoomCapW(k, w)}명`}</small></span>`
      + `<span class="bw-p"><b>${!o.ok && !poor ? g2WhyShort(o.why) : fmtWon(o.price)}</b><small${poor ? ' class="neg"' : ''}>${poor ? '자본금이 모자라다' : `매달 ${fmtWon(o.up)}`}</small></span></button>`; });
  return `<div class="bw-hd">${hd}</div><div class="bw-grid">${C.join('')}</div>`;
}
function panel_cobuild() {
  const s = S, c = UI.cb, t = s && coOn(s) ? coT(s) : null, B = t && c ? coBldB(t, c.b) : null;
  if (!B) return '<div class="rw-none">사옥이 없다.</div>';
  if (c.team || c.office) return g2TeamHTML(s, t, c);
  if (c.lvk) return g2LvHTML(s, t, c);
  const seg = Math.min(3, c.e - c.a + 1), w = g2BuildW(c), L = coBuildList(s, t, c.b, w, c.fl, g2BuildX(c, w)).filter(o => o.k !== 'lobby');
  let h = `<div class="bw-hd"><b>🔨 증축 · ${c.fl + 1}층</b><span class="bw-seg">${[1, 2, 3].map(n => `<button type="button" class="${n === w ? 'on' : n > seg ? 'off' : ''}" data-cbw="${n}">${n}칸</button>`).join('')}</span><span class="bw-m">💰 자본금 <b>${fmtWon(coM(t, c.b))}</b></span><button type="button" class="rw-x" data-close>✕</button></div>`;
  h += `<div class="bw-grid">` + L.map(o => {
    const poor = !o.ok && /자본금/.test(o.why), has = !o.ok && /이미 있다/.test(o.why);
    return `<button type="button" class="bw-c${o.ok ? '' : ' off'}" data-cbk="${o.k}"><em>${o.ic}</em><span class="rw-tx"><b>${U.esc(o.n)}${o.w !== w ? '<u>1칸</u>' : ''}</b><small>${[U.esc(o.eff).replace(/([↑↓])/g, '<i>$1</i>'), o.sz ? `최대 ${o.sz}` : ''].filter(Boolean).join(' · ')}</small></span>`
      + `<span class="bw-p"><b>${has ? '이미 있음' : !o.ok && !poor ? g2WhyShort(o.why) : fmtWon(o.price) + (o.sp ? '~' : '')}</b>${has ? '' : `<small${poor ? ' class="neg"' : ''}>${poor ? '자본금이 모자라다' : `매달 ${fmtWon(o.up)}`}</small>`}</span></button>`; // v367: 특기 연습실은 기본 등급 값 뒤에 ~ (누르면 등급을 고른다)
  }).join('') + `</div>`;
  return h;
}
function g2BuildDo(k, team, tf, lv) {
  const s = S, c = UI.cb; if (!s || s.ended || !coOn(s) || !c) return;
  const t = coT(s), w = coRK(k).fix ? 1 : g2BuildW(c), x0 = g2BuildX(c, w), why = coCeo(t, c.b) ? 'CEO가 맡고 있다' : coBuildWhy(s, t, c.b, k, w, c.fl, x0, lv);
  if (why) { toast(why); return; }
  if (k === 'office' && team === undefined) { c.office = 1; renderPanel(); return; } // v366: 사무실은 쓸 팀부터 고른다
  if (coRLv(k) && lv === undefined) { c.lvk = k; renderPanel(); return; } // v367: 특기 연습실은 등급부터 고른다
  const L0 = s.log[s.log.length - 1], r = coBuild(s, t, c.b, k, w, c.fl, x0, team, tf, lv);
  if (r) addLog(s, r, 'ev');
  actAuto(s); save(s); UI.ceoD = null;
  closePanel();
  const L = logsAfter(s, L0); if (L.length) ctoastShow({ title: '증축', L, all: true });
}

// ───── 사옥 고르기 창 (회사 차리기 co_bld_pick · 사옥 이사 co_bld_move · 자회사 사옥 옮기기 co_own) ─────
// 선택지에 사옥 규모 줄(c.bld)이 실린 사건은 사건 창을 집 고르기처럼 그린다 (showEventRaw). 입지 탭(c.locTab) · 규모 줄(c.bld) · 있는 사옥으로 옮기는 줄(c.to), 마지막 선택지(그만두기)는 창 아래 왼쪽 빨강 단추 (v421)
function g2BldPickHTML(s, id, d, C) {
  const t = coOn(s) ? coT(s) : null, pick = id === 'co_bld_pick', own = id === 'co_own', f = own || pick ? d.f : d.b;
  const head = pick ? ['사옥 고르기', ''] : own ? ['사옥 옮기기', coFName(t, f)] : ['사옥 이사', coBldN(t, f)]; // v421: 결정 창 모양 (dwHTML) — 닫기는 왼쪽 빨강
  const plain = C.map((c, i) => i).filter(i => !C[i].bld && !C[i].locTab && !C[i].to), iX = plain.length ? plain[plain.length - 1] : -1;
  let h = '';
  if (C.some(c => c.locTab)) {
    const cur = t ? coLocRid(t) : '', ord = (CO_LOC[s.region] ? [s.region] : []).concat(CO_LOC_ORD.filter(r => r !== s.region));
    h += `<div class="fw-tabs">${ord.map(r => { const i = C.findIndex(c => c.locTab === r), n = `${REGION_BY[r].n}${!pick && r === cur ? ' (지금 사옥)' : r === s.region ? ' (지금 사는 곳)' : ''}`; return r === d.loc ? `<span class="on">${n}</span>` : i >= 0 ? `<button type="button" data-choice="${i}">${n}</button>` : ''; }).join('')}</div>`;
  }
  const first = pick || own ? ` · 로비 · ${coRK(coBldFirstK(f)).n} 1칸` : '';
  h += `<div class="fw-list">` + C.map((c, i) => {
    const ok = !c.ok || c.ok(s);
    if (c.bld) {
      const o = c.bld, why = o.why || '고를 수 없다';
      const big = pick ? fmtWon(o.start) : o.cur ? '' : o.cost >= 0 ? fmtWon(o.cost) : `${fmtWon(-o.cost)} 돌려받는다`;
      // 값 줄은 조각마다 끊기지 않게 싸 둔다 (길면 조각 사이에서 두 줄로 넘어간다)
      const sm = (pick ? [`보증금 ${fmtWon(o.dep)}`, `매달 임대료 ${fmtWon(o.rent)}`] : o.cur ? [`매달 임대료 ${fmtWon(o.rent)}`] : [`보증금 ${fmtWon(o.dep)}`, `이사비 ${fmtWon(o.fee)}`, own && o.rooms ? `방 ${fmtWon(o.rooms)}` : '', o.back ? `돌려받는 보증금 ${fmtWon(o.back)}` : '', `매달 임대료 ${fmtWon(o.rent)}`]).filter(Boolean).map(x => `<i>${x}</i>`).join(' · ');
      return `<div class="fw-r${ok ? '' : ' off'}"><span class="fw-ico">${'<i></i>'.repeat(o.fl)}</span><span class="rw-tx"><b>${U.esc(o.n)} · ${o.fl}층</b><small>${o.cells}칸${first}</small></span><span class="fw-m"><b>${big}</b><small>${sm}</small></span>`
        + (ok ? `<button type="button" class="fw-b" data-choice="${i}">고르기</button>` : `<button type="button" class="fw-b off" data-g2why="${U.esc(why)}">${g2WhyShort(why)}</button>`) + `</div>`;
    }
    if (c.to) return `<div class="fw-r${ok ? '' : ' off'}"><span class="fw-ico one">${nxSvg(NX_I.co)}</span><span class="rw-tx"><b>${U.esc(coBldN(t, c.to))}</b><small>${U.esc(c.h || '')}</small></span>` + (ok ? `<button type="button" class="fw-b" data-choice="${i}">옮기기</button>` : `<button type="button" class="fw-b off" data-g2why="${U.esc(c.h || '')}">옮길 수 없음</button>`) + `</div>`;
    return '';
  }).join('') + `</div>`;
  h += `<div class="fw-ft"><span>${pick ? '내 돈' : `「${U.esc(coFName(t, f))}」 자본금`} <b>${fmtWon(pick ? s.money : coM(t, f))}</b></span></div>`;
  const o = { no: [], mid: [], go: [] }; plain.forEach(i => dwPut(s, o, C[i], i, i === iX ? 'no' : 'mid'));
  return dwHTML({ who: dwWho(s, f), cat: U.esc(head[1]), ti: head[0], b: h, img: '', no: o.no.join(''), mid: o.mid.join(''), go: '' });
}
// 캐릭터 그림 칠하기: 그 창 안의 것만 (방 창의 얼굴)
function g2PaintIn(q) { if (typeof chLoad !== 'function' || !document.querySelector(q + ' canvas.lv-chc')) return; chLoad(); if (CH.ok) document.querySelectorAll(q + ' canvas.lv-chc').forEach(chPaint); }

// 고정된 칸의 이유 (그 칸 바로 아래에 보인다)
function lockWhy(s, lock) {
  if (lock === 'army') return s.army ? `군 복무 중 · 전역까지 ${s.army.left}개월` : '전역';
  if (lock === 'sick') return s.ill ? `${s.ill.n} · ${s.ill.left}개월 쉰다` : '몸을 회복하는 중';
  if (lock === 'taegyo') { const x = s.preg && TAEGYO_BY[s.preg.tae]; return `${x ? `${josa(x.n, '으로')} 태교 중` : '태교'}${s.preg ? ` · ${s.preg.left > 0 ? `${s.preg.left}개월 뒤 출산` : '곧 출산'}` : ''}`; }
  if (lock === 'postp') return `산후조리 중 (${matEndM(s)}월까지)`; // v258
  if (lock === 'kidteach') { const k = s.kidTeach && s.people[s.kidTeach.id]; return k ? `${k.name}에게 ${josa(SKILLS[s.kidTeach.sk].n, '을를')} 가르치는 중 · ${s.kidTeach.left}개월 남음` : '아이를 가르치는 중'; }
  if (lock === 'proj') { const w = s.projects.find(x => x.slot), W = w && WORK_TYPES[w.type]; return W && W.status ? W.status(s, w) : '맡은 작품'; }
  if (lock && lock[0] === '+') return jobName(lock.slice(3));
  if (lock && lock.startsWith('c_')) {
    const id = lock.slice(2), t = s.tracks[id], C = CAREERS[id];
    // 그 일이 방금 끝났으면(데뷔·탈락·탈퇴) 다음 달에 칸이 풀린다. 그 사이에는 이유를 비워 둔다
    if (!C || !trackOn(s, id)) return '';
    if (id === 'idol') return t.st === 'trainee' ? `${t.agN || '기획사'} 연습시간` : !t.g ? '' : t.promo > 0 ? `${t.g.name} 활동기 · ${t.promo}개월 남음` : `${t.g.name} 그룹 일정`;
    if (id === 'actor' && t.proj) return `「${t.proj.title}」 ${ROLE_N[t.proj.ri]} 촬영 중 · ${t.proj.left}개월 남음`;
    if (id === 'director' && t.proj) return `「${t.proj.title}」 연출 · 촬영 ${t.proj.left}개월 남음`;
    return C ? C.n : '';
  }
  return '';
}

// 걸어온 길 (v89): 인생 기록 전체. 프로필 창의 '걸어온 길' 탭에 있다 (최신순, 나이마다 머리글). 예전의 굵직한 기록(s.ms)은 인생 결산에서만 보여 준다
function lifeLogHTML(s) {
  const items = s.log.slice(-400).reverse();
  let h = '', lastA = -1;
  for (const it of items) {
    if (it.a !== lastA) { lastA = it.a; h += `<div class="log-y">${it.a}세</div>`; }
    h += `<div class="log-i ${it.k}">${it.ln ? nwLn(it.x, it.ln) : nl(it.x)}${it.lv ? `<div>${liveBtnHTML(it.lv, '무대 보기')}</div>` : ''}${it.pl && plioBtnHTML(it.pl) ? `<div>${plioBtnHTML(it.pl)}</div>` : ''}</div>`;
  }
  return `<div class="log-tab">${h || '<div class="empty">아직 기록이 없다.</div>'}</div>`;
}
// 예전 '걸어온 길' 창을 열면 프로필 창의 걸어온 길 탭으로
function panelLifelog() { UI.pfTab = 'log'; UI.overlay = 'profile'; return panelProfile(); }

// 공개 예정 작품: 찍거나 써 두고 공개(발매)를 기다리는 것들. 빨리 나오는 것부터
const WORK_TRKS = ['actor', 'director', 'writer', 'composer', 'lyricist', 'solo', 'band'];
function upcomingWorks(s) {
  const L = [], q = id => s.queue.filter(x => x.id === id);
  //   v350: j 그 직업 · kn 종류 이름 (직업 창 '경력' 탭 — jobCarRows)
  //   v350: pay 촬영하며 받은 출연료 · 연출료, wid 실제 작품 — 자리를 받았으면 '거는 곳 · 언제 개봉 · 방송 · 공개', 못 받았으면 '개봉 기다림 (창고 N개월째)'
  const at = (m, title, what, j, kn, pay, wid) => {
    const v = wid && typeof mktVFind === 'function' ? mktVFind(s, wid) : null, D = v && !v.o && v.di && DIST[v.di], vb = v && typeof wcoVb === 'function' ? wcoVb(v) : '공개';
    const when = v && !v.o && !v.di ? `${vb} 기다림${v.sk != null ? ` (창고 ${s.t - v.sk}개월째)` : ''}` : D ? `${D.n} · ${ymLater(s, Math.max(0, v.at - s.t))} ${vb}` : `${ymLater(s, Math.max(0, m - s.t))} 공개`;
    L.push({ m, title, what, j, kn, pay, when });
  };
  const ta = s.tracks.actor;
  if (ta) for (const w of (ta.wait || [])) { const r = q('actor_res').find(x => x.d.pj && x.d.pj.id === w.id), pj = r ? r.d.pj : null; at(w.at, w.title, `${pj ? pjKn(pj) : PJ_TYPES[w.tk].n} · ${ROLE_N[w.ri]}${w.promo ? ' · 예능에서 홍보함' : ''}`, 'actor', pj ? pjKn(pj) : PJ_TYPES[w.tk].n, pj && pj.paid, pj && pj.wid); }
  for (const x of q('dir_res')) at(x.at, x.d.pj.title, `${dirKn(x.d.pj)} · ${x.d.pj.writer === 'me' ? '각본·연출' : '연출'}`, 'director', `${dirKn(x.d.pj)} 연출`, x.d.pj.paid, x.d.pj.wid);
  for (const sc of (s.scripts || []).filter(x => x.st === 'sold' || x.st === 'fixsold')) at(sc.madeAt, sc.title, `${DIR_PJ[sc.tk].n} · ${sc.genre} · ${sc.st === 'fixsold' ? '각본 수정' : '각본'} · ${sc.co}`, 'writer', `${DIR_PJ[sc.tk].n} ${sc.st === 'fixsold' ? '각본 수정' : '각본'}`);
  for (const x of q('w_res')) at(x.at, x.d.title, `${x.d.a.name} ${x.d.main ? '타이틀곡' : '수록곡'} · ${wJob(x.d.kind)}`, x.d.kind === 'composer' ? 'composer' : 'lyricist', `${wJob(x.d.kind)} 참여곡`);
  //   v378: 규모를 고른 앨범은 그 규모로 (디지털 싱글 · 싱글 · 미니 앨범 · 정규 앨범)
  //   v379: 소속 아이돌 앨범 · 프로젝트 앨범도 곡이 정해진 달부터 (회사가 정한 규모로)
  for (const x of q('idol_cbres')) { const a = x.d.a, t = s.tracks.idol; if (a && t && t.g && (x.d.debut || s.t - a.at >= 1)) at(x.at, a.title, `「${t.g.name}」 ${x.d.debut ? '데뷔 ' : ''}${a.sz ? albSzName(a.sz) : '앨범'}`, 'idol', a.sz ? albSzName(a.sz) : '앨범'); }
  for (const x of q('proj_res')) { const t = s.tracks[x.d.k], P = t && t.proj; if (P && P.a && s.t - P.a.at >= 1) at(x.at, P.a.title, `프로젝트 그룹 「${P.name}」 ${P.sz ? albSzName(P.sz) : '앨범'}`, x.d.k, '프로젝트 앨범'); }
  for (const x of q('solo_relres')) { const z = x.d.a && x.d.a.sz; at(x.at, x.d.title, `${z ? `내 ${albSzName(z)}` : '내 신곡'}${x.d.self ? ' · 자작곡' : ''}`, 'solo', z ? albSzName(z) : '싱글'); }
  for (const x of q('band_relres')) if (s.tracks.band && s.tracks.band.b) { const z = x.d.a && x.d.a.sz; at(x.at, x.d.title, `밴드 「${s.tracks.band.b.name}」 ${z ? albSzName(z) : '신곡'}${x.d.self ? ' · 자작곡' : ''}`, 'band', z ? `밴드 ${albSzName(z)}` : '밴드 싱글'); }
  // 수락한 페스티벌 무대 (v117 밸런스 C2)
  for (const x of q('band_fest_play')) if (s.tracks.band && s.tracks.band.b) L.push({ m: x.at, title: x.d.from, what: `🗓️ 밴드 「${s.tracks.band.b.name}」 페스티벌 출연 예정`, j: 'band', kn: '페스티벌', when: `${ymLater(s, Math.max(0, x.at - s.t))} 첫 주말 출연` });
  for (const x of q('fest_play')) if (x.d && (x.d.j !== 'band' || s.tracks.band && s.tracks.band.b)) L.push({ m: x.at, title: x.d.from, what: `🗓️ ${x.d.j === 'band' ? `밴드 「${s.tracks.band.b.name}」` : actName(s, 'solo')} 페스티벌 출연 예정`, j: x.d.j, kn: '페스티벌', when: `${ymLater(s, Math.max(0, x.at - s.t))} 출연` }); // v514 (fest.js)
  return L.sort((a, b) => a.m - b.m);
}
// 공개 예정 작품 창
function panelSoon() {
  const s = S, L = upcomingWorks(s);
  let h = `<h2>🗓️ 공개 예정 작품</h2>`;
  if (!L.length) return h + `<div class="empty">공개를 기다리는 작품이 없다.</div>`;
  return h + `<div class="trks soon-list">${L.map(w => `<div class="trk soon"><b>「${U.esc(w.title)}」</b><div class="st">${U.esc(w.what)}</div><div class="soon-at">${U.esc(w.when)}</div></div>`).join('')}</div>`;
}
// 직업 이름: 진로 목록과 같은 이름 (연주가만 짧게)
// 밴드 연습생(idol 트랙 kind 'band')은 직업 카드 · 창에서 '밴드 연습생' · 🎸로 보인다 (v116 버그 8). 진로 백과사전 설명은 그대로
function jobName(id) { return id === 'player' ? '연주가' : id === 'idol' && idolIsBand(S) ? '밴드 연습생' : id === 'idol' && typeof idolIsSoloTr === 'function' && idolIsSoloTr(S) ? '솔로 연습생' : id === 'agency' && S && (S.tracks.agency || {}).hire && trackOn(S, 'agency') ? 'CEO' : CAREERS[id].n; }
function jobIc(id) { return id === 'idol' && idolIsBand(S) ? '🎸' : id === 'idol' && typeof idolIsSoloTr === 'function' && idolIsSoloTr(S) ? '🎙️' : CAREERS[id].ic || '⭐'; }
// 직업마다 관련 분야의 유행: 직업 창 맨 위에 그 분야 유행만 보인다 (모델은 없음)
const JOB_FIELD = { idol: 'music', band: 'music', solo: 'music', player: 'music', composer: 'music', lyricist: 'music', producer: 'music', anr: 'music', trainer: 'music', dancer: 'music', animator: 'anime', adir: 'anime', voice: 'anime', webtoon: 'web', webnovel: 'web', actor: 'drama', director: 'drama', writer: 'drama', acttrainer: 'drama', variety: 'show', youtube: 'yt', vidol: 'yt', editor: 'yt', agency: 'music' };
function trendRowHTML(s, only) {
  const tv = s.trendTV || {}, T = { music: ['🎵 음악', s.trend], drama: ['📺 드라마', tv.drama], show: ['😆 예능', tv.show], yt: ['▶️ 인터넷 방송', tv.yt], anime: ['🎨 애니', tv.anime], web: ['📖 웹툰·웹소설', tv.web] };
  return `<div class="trend-row"><span class="tr-h">📈 요즘 유행</span>${(only ? [only] : ['music', 'drama', 'show', 'yt']).map(k => `<span class="tr-i">${T[k][0]} '${U.esc(T[k][1] || '-')}'</span>`).join('')}</div>`;
}
// 학교: 고등학교(3년), 대학 (군 복무 중이면 휴학)
function schoolLine(s) {
  const u = s.edu.uni;
  if (u && s.t < u.end) return [`🎓 ${u.n}`, s.army ? `휴학 중 (군 복무) · 졸업까지 ${u.end - s.t}개월` : `졸업까지 ${u.end - s.t}개월`];
  if (s.edu.tc && s.edu.tc.g) return ['🎓 교육대학원', `교육대학원 졸업까지 ${s.edu.tc.g.end - s.t}개월`]; // v410
  if (age(s) >= 16 && age(s) < 19 && s.edu.hs) return [`🏫 ${s.edu.hs}`, `졸업까지 ${19 * 12 - s.t}개월`];
  return null;
}
// 신분 (UI 개편 시안): 프로필 박스 첫 줄. 학생 · 군인 같은 신분, 성인이면 하는 직업 이름만 (현황은 빼고)
function idLabel(s) {
  const a = age(s);
  if (s.army) return '군 복무 중';
  const y = schoolYear(s);
  if (y < 1 && a < 19) return a < 1 ? '아기' : '유년기';
  if (y < 7) return '초등학생';
  if (y < 10) return '중학생';
  if (!s.edu.graduated && y <= 12) { const x = typeof meSchNow === 'function' ? meSchNow(s) : null; return x ? `고등학생 · ${x.sc.n} ${x.D.d.n} ${x.g}학년` : `고등학생${s.edu.hs && s.edu.hs !== '일반고' ? ' · ' + s.edu.hs : ''}`; } // v309: 학교 기록이 있으면 학년까지
  if (inUni(s)) return `대학생 · ${s.edu.uni.n}`;
  const jobs = CAREER_IDS.filter(id => CAREERS[id] && trackOn(s, id));
  if (jobs.length) return jobs.map(jobName).join(' · ');
  if (married(s) && a >= 30 && !s.slots.some(sl => sl.act === 'job')) return '전업주부';
  return s.slots.some(sl => sl.act === 'job') ? '아르바이트 중' : '진로를 찾는 중';
}
const PF_BNS = [['born', '🪪', '프로필'], ['fam', '👪', '가족'], ['rec', '📖', '기록'], ['skills', '🎯', '특기/재능']];
function infoTabs(cur) { return `<div class="ap-row pf-tabs info-tabs">${PF_BNS.map(([k, ic, n]) => `<button class="ap-tab ${cur === k ? 'on' : ''}" ${k === 'skills' ? 'data-tstab="tal"' : `data-pftab="${k}"`}>${ic} ${n}</button>`).join('')}</div>`; }
// 직업 배너에 보이는 것 (UI 개편 시안): 소속 · 그룹 팬 · 개인 팬 · 인기 · 계약 만료일. 없는 것은 빼고 보여 준다
function jobInfoRows(s, id) { const c = CAREERS[id]; try { return (c.info ? c.info(s, s.tracks[id]) : []).filter(r => Array.isArray(r)); } catch (e) { return []; } }
function jobGroupFans(s, id) {
  const t = s.tracks[id];
  if (id === 'idol' && t.st === 'active' && t.g && t.g.f) return MK.reduce((a, m) => a + (t.g.f[m] || 0), 0);
  if (id === 'band' && t.b && t.b.f != null) return t.b.f;
  return null;
}
function jobFacts(s, id) {
  const R = jobInfoRows(s, id), F = [];
  const org = R.find(r => ['소속', '회사', '일하는 곳'].includes(r[0]));
  if (org && org[1] && org[1] !== '-') F.push(['소속', String(org[1]).split(/ \(| · /)[0]]);
  const gf = jobGroupFans(s, id);
  if (gf != null) F.push(['그룹 팬', fmtFans(gf)]);
  const jf = Math.round((s.jf || {})[id] || 0);
  if (POP_JOBS.includes(id) || jf > 0) F.push([gf != null ? '개인 팬' : '모은 팬', fmtFans(jf)]); // v219: 그룹이 없는 일은 '이 일로 모은 팬'
  if (POP_JOBS.includes(id)) F.push(['대중 호감도', popTxt(jpop(s, id), s)]);
  const cl = contractLine(s, id);
  if (cl) F.push(['계약', cl.replace('계약 ', '')]);
  return F;
}
// 직업 활동 박스: 첫 줄에 요즘 유행, 그 아래 직업마다 배너(누르면 그 직업 창), 그 아래 공개 예정 작품 · 맡은 작품 · 광고 · 스캔들 · 자숙
const WAIT_CAT = /^(오디션|채용|공채 시험|임용|공모전|투고|MCN|밴드|지원|오디션 프로그램)$/; // v238: 한 번 하는 지원의 분류 글 '활동 지원' → '지원'
function waitLine(s, q) {
  const ev = EVENTS[q.id];
  if (!ev || !(q.at > s.t)) return '';
  let tt = ''; try { tt = typeof ev.title === 'function' ? ev.title(s, q.d || {}) : ev.title; } catch (e) { } // 아이돌 · 밴드 연습생 오디션은 제목이 함수
  if (typeof tt !== 'string' || !/결과$/.test(tt) || !WAIT_CAT.test(evCat(ev, s, q.d))) return '';
  const d = q.d || {}, n = d.ag && AG[d.ag] ? AG[d.ag].n : typeof d.co === 'string' ? d.co : typeof d.agN === 'string' ? d.agN : '';
  return `${n ? n + ' ' : ''}${tt.replace(/ 결과$/, '')}`;
}
// v238: 하는 직업이 하나도 없을 때의 배너 이름 [아이콘, 이름]. 군 복무 중이면 '군 복무', 다니는 학교가 있으면 '학생', 그 밖에는 '무직'. 학교에 가기 전 어린아이는 null (배너를 두지 않는다)
function noJobLabel(s) {
  if (s.army) return ['🪖', '군 복무'];
  const y = schoolYear(s);
  if (y < 1 && age(s) < 19) return null;
  if (y < 10 || (!s.edu.graduated && y <= 12) || inUni(s)) return ['🎒', '학생'];
  return ['🧑', '무직'];
}
const G2_APPLY_AGE = 8, G2_CO_AGE = 19;
// 회사 박스 (UI 개편 시안): 가운데 줄 맨 아래, 남는 높이를 채우는 그릇. 회사는 그 안의 배너 하나 (분야마다 배너가 하나씩 늘어날 자리)
// 자본금 · 지난달 순수익, 적자면 버틸 수 있는 기간. 누르면 회사 창. 회사를 차리기 전에는 사슬로 잠가 둔다
// 회사 박스 안의 회사 배너: 첫 회사(모회사)는 돈 줄 + 규모 줄, 자회사는 분야 규모 줄. 누르면 그 회사 창 (회사마다 따로, UI.coF)
function coFieldFacts(s, t, f) {
  const v = t.groups.filter(g => g.kind === 'vt').length, lb = t.groups.filter(g => g.lf).length, m = t.groups.length - v - lb, mk = (n, w) => w ? ` (만드는 중 ${w})` : '';
  // v189: 연습실 정원 (그 회사가 든 사옥). 꽉 차면 빨갛게
  const room = () => { if (typeof coBldCap !== 'function') return []; const b = coBld(t, f), cap = coBldCap(t, b), n = coBldPpl(s, t, b).length; return cap ? [['연습실', `${n}/${cap}명${n >= cap ? ' 꽉 참' : ''}`, n > cap ? 'neg' : '']] : []; };
  if (f === 'music') return [['연습생', `${coTrainees(s, null, 'music').length}명`], ['그룹', `${m}팀`]].concat(room());
  if (f === 'vidol') return [['연습생', `${coTrainees(s, null, 'vidol').length}명`], ['기수', `${v}개`]].concat(room());
  if (f === 'mcn') return [['크리에이터', `${(t.crs || []).length}명`]];
  if (f === 'video') return [['작품', `${(t.vdone || []).length}편${mk(0, (t.vw || []).length)}`]];
  if (f === 'anime') return [['애니', `${(t.adone || []).length}편${mk(0, (t.aw || []).length)}`]];
  if (f === 'label') return [['아티스트', `${lb}팀`]].concat(typeof bandLb === 'function' && bandLb(s) ? [['내 밴드', `「${s.tracks.band.b.name}」`]] : []); // v261
  if (f === 'sf') return [['의뢰', `${sfQs(s, SFK).length}건`], ['올해 성사', `${(t.f.sf.dn || {})[calY(s)] || 0}건`]]; // v408
  return [];
}
// v187: grp = 그룹 창 안의 회사 배너 (자본금 · 지난달 순수익 · 분야 · 직원 · CEO)
function coBannerHTML(s, t, f, main, grp) { return `<button class="job-bn co-bn" data-cof="${f}">${coBnInner(s, t, f, main, grp)}</button>`; }
function coBnFacts(L) { return `<span class="jb-facts">${L.map(([k, v, c]) => `<span class="jf"><i>${k}</i><span class="${c || ''}">${U.esc(v)}</span></span>`).join('')}</span>`; }
function coNetRow(L) { const V = Object.values(L || {}), net = V.reduce((a, v) => a + v, 0); return [net, -V.filter(v => v < 0).reduce((a, v) => a + v, 0)]; }
function coBnInner(s, t, f, main, grp) {
  const facts = coBnFacts;
  let rows = '';
  if (grp) {
    const F = t.f[f], [net] = coNetRow(Object.fromEntries(Object.entries(F.lastL || {}).filter(([k]) => !CO_CAP_IO.includes(k))));
    rows = facts([['자본금', fmtWon(F.money || 0), (F.money || 0) < 0 ? 'neg' : ''], ['지난달 순수익', `${net >= 0 ? '+' : '-'}${fmtWon(Math.abs(net))}`, net >= 0 ? 'pos' : 'neg']]) + facts(coFieldFacts(s, t, f).concat([['스태프', `${coStaff(s, null, f).length}명`]], coCeo(t, f) ? [['CEO', ceoName(s, t, f)]] : []));
    return `<span class="jb-top"><span class="sb-ic">${CO_FIELDS[f].ic}</span><span class="sb-t">${U.esc(coFName(t, f))}</span><span class="jb-auto">${f === coMainF(t) ? '모회사 · ' : ''}${TIER_N[t.f[f].tier]} ${CO_TYPE_N[f] || CO_FIELDS[f].n}</span><span class="sb-n">›</span></span>${rows}`;
  }
  if (main) {
    const N = coSum(t.lastL), net = N.net, out = N.exp; // v487: 넣은 돈 · 배당 · 보증금은 빼고
    // 돈 줄: 자본금(그룹 전체) · 지난달 순수익 · (적자면) 버틸 수 있는 기간
    const R = [[coFields(t).length > 1 ? '그룹 자본금' : '자본금', fmtWon(t.money), t.money < 0 ? 'neg' : ''], ['지난달 순수익', `${net >= 0 ? '+' : '-'}${fmtWon(Math.abs(net))}`, net >= 0 ? 'pos' : 'neg']];
    if (net < 0 && out > 0) R.push(['버틸 수 있는 기간', t.money > 0 ? `약 ${Math.floor(t.money / out)}개월` : '바닥났다', 'neg']);
    rows = facts(R) + facts([[coFields(t).length > 1 ? '그룹 등급' : '등급', coRankName(t, coRank(t))]].concat(coFieldFacts(s, t, f), [['스태프', `${coStaff(s, null, f).length}명`]].concat(typeof coCeo === 'function' && coCeo(t, f) ? [['CEO', ceoName(s, t, f)]] : t.hire ? [['내 자리', 'CEO']] : [])));
  } else rows = facts([['모회사', t.name], ['자본금', fmtWon(coM(t, f)), coM(t, f) < 0 ? 'neg' : '']].concat(coFieldFacts(s, t, f), [['스태프', `${coStaff(s, null, f).length}명`]].concat(typeof coCeo === 'function' && coCeo(t, f) ? [['CEO', ceoName(s, t, f)]] : [])));
  return `<span class="jb-top"><span class="sb-ic">${CO_FIELDS[f].ic}</span><span class="sb-t">${U.esc(coFName(t, f))}</span><span class="jb-auto">${TIER_N[t.f[f].tier]} ${CO_TYPE_N[f] || CO_FIELDS[f].n}</span><span class="sb-n">›</span></span>${rows}`;
}
// 회사 설립 배너: 첫 회사는 내 현금이 1억 원 이상일 때만 보인다. 자회사는 세울 분야가 남아 있으면 늘 보이고, 조건이 안 되면 잠금 + 빨간 이유
// 아랫줄은 설립 비용만 (절차는 누르면 차례로 나온다)
function coNewBannerHTML(sub, why) {
  const t = sub ? '자회사 설립' : '회사 설립', h = sub ? `설립 비용 ${fmtWon(CO_ADD_COST)} (그룹 자본금)` : `자본금 ${fmtWon(CO_SEED)}부터 (입지마다 다름 · 내 돈)`;
  return `<button class="co-new${why ? ' chainlk' : ''}"${why ? '' : ` data-cofound="${sub ? 'sub' : 'new'}"`}><span class="co-new-t">＋ ${t}</span><span class="co-new-h">${h}</span>${why ? `<span class="co-why">${U.esc(why)}</span>` : ''}</button>`;
}
// 상태: 군 복무·병은 맨 위에 눈에 띄게 (누르면 자세히)
// 집에 따라 바뀌는 배경 (v151): img/bg/ 안에 그림이 있으면 게임 화면 뒤에 깐다. 없으면 지금 바탕 그대로. 원본은 img/home/ 에 두고 python dev/make_bg.py 로 가볍게 줄여 img/bg/ 에 만든다 (v152)
// 그림 이름: parents(본가) · dorm(기획사 숙소) · s(원룸) · m(투룸 · 아파트) · l(넓은 아파트) + .webp
function homeBgKey(s) { if (isDorm(s)) return 'dorm'; const h = s.home || {}; return h.mode !== 'alone' || !h.type ? 'parents' : homeSize(h); }
// 사건 창 위쪽 띠 그림 (v154 보탬): img/sc/ 의 장면 그림. 원본은 img/scene/ 에 두고 python dev/make_bg.py 로 줄인다
// 사건 이름 → 장면 (사건에 bg: '장면' 또는 (s, d) => '장면' 을 적어도 된다). 그림이 읽힌 것만 쓴다 (없으면 띠 없이 예전 그대로)
const SC_OF = {};
for (const [k, L] of Object.entries({
  // 회의실: 컴백 · 신곡 · 편곡 회의, 프로듀서 · A&R · 마케터의 기획, 계약 이야기
  meeting: ['co_plan', 'co_pick', 'idol_cb', 'band_cb', 'solo_meet', 'band_meet', 'prod_plan', 'prod_song', 'anr_pick', 'mk_promo', 'mk_launch', 'co_aud_pick', 'contract_nego', 'idol_contract', 'solo_contract', 'band_contract', 'idol_renew', 'idol_jp'],
  // 연습실: 연습생 오디션 · 평가 · 데뷔조 · 방출, 같이 남아서 하는 연습
  practice: ['idol_aud', 'bandtr_pick', 'idol_tosolo', 'solo_togroup', 'idol_team', 'idol_cut', 'idol_teamcut', 'team_stay', 'team_flop', 'co_eval', 'co_eval_res', 'co_sq_ready', 'co_tr_left', 'dc_aud'],
  // 길거리: 캐스팅
  street: ['child_model'],
  // 음악방송 대기실: 데뷔 날 · 서바이벌 프로그램
  waiting: ['idol_debut', 'band_debut', 'solo_trdebut', 'idol_surv'],
  // fansign(팬사인회장)은 v157 팬사인회 사건에서 쓴다
  // v246: 녹음실 — 밴드 새 곡 기획 · 실을 곡 정하기 · 편곡 (회사와 하는 새 곡 회의 band_meet · band_cb는 회의실 그대로)
  studio: ['band_rel', 'band_plan', 'band_sel', 'band_arr'],
  // v246: 합주실 — 밴드 멤버를 구하거나 잃는 일, 합주에 안 나온 지 오래됐을 때. 인디 밴드의 단독 공연 이야기(band_concert)는 사건에 적어 뒀다 (idolev.js)
  jamroom: ['band_cands', 'band_join_res', 'band_idle', 'band_leave'],
  // v309: 교문 — 고등학교 진학 · 입시 결과. 강당 — 학예회 · 학교 축제 · 대회 (교내 공연 · 교내 오디션 · 졸업은 v310)
  schoolgate: ['hs_choice', 'hs_result'],
  auditorium: ['talent_show', 'festival', 'kid_contest'],
  // v422: 교무실 — 교사의 부임 · 담임 · 승진 · 평가 · 동료 선생님. 상담실 — 교감이 맡는 커진 학생 일 (학생 사건 tc_ev · 제자 tc_al_…는 사건에 적어 뒀다 — stuev.js · tcalum.js)
  staffroom: ['tc_hire', 'tc_gt_end', 'tc_ret', 'tc_sc_ask', 'tc_hr_ask', 'tc_dh_ask', 'tc_dh_y', 'tc_op', 'tc_vp_ask', 'tc_vp_rec', 'tc_vp_h'],
  counsel: ['tc_vp_ev'],
  // v422: 번역가의 책상 — 번역 공고 · 결과 (의뢰 제안 INBOX.tl_offer · 끝낸 의뢰 work_res는 bg로)
  transdesk: ['tl_find', 'tl_find_res'],
  // van(이동하는 차 안)은 v247 투어 사건에서 쓴다 (그림만 미리 읽어 둔다)
})) for (const id of L) SC_OF[id] = k;
function scLoad() {
  UI.scOK = UI.scOK || {};
  for (const k of ['meeting', 'practice', 'street', 'waiting', 'fansign', 'jamroom', 'studio', 'van', 'schoolgate', 'auditorium', 'staffroom', 'counsel', 'transdesk']) {
    if (UI.scOK[k] != null) continue;
    UI.scOK[k] = 0; const im = new Image(); im.onload = () => { UI.scOK[k] = 1; }; im.onerror = () => { UI.scOK[k] = -1; }; im.src = `img/sc/${k}.webp`;
  }
}
function scBandHTML(id, ev, s, d) {
  scLoad();
  let k = SC_OF[id];
  try { if (ev.bg) k = typeof ev.bg === 'function' ? ev.bg(s, d) : ev.bg; } catch (e) { }
  return k && UI.scOK[k] === 1 ? `<div class="m-scene" style="background-image:linear-gradient(180deg, transparent 50%, var(--card)), url('img/sc/${k}.webp')"></div>` : '';
}
// 재정: 현금(크게) → 빚 → 지난달 → 맨 아래 총자산(집에 든 내 돈까지). 누르면 재정 창
// 가족이 대 준 돈이 무엇이었는지 (v116 버그 14): 대학 다니는 중이면 등록금, 고교 졸업 전이면 학원비, 그 밖에는 생활비만
function famPaidWhat(s) { return inUni(s) ? '등록금·생활비' : !s.edu.graduated ? '학원비·생활비' : '생활비'; }
// 특기 순서 (특기 창)
// 레벨이 높은 특기부터, 학업 · 외국어는 맨 뒤
function skOrder(p) { return learnedSkills(p).sort((a, b) => (SK_FREE.includes(a) - SK_FREE.includes(b)) || (p.sk[b].lv - p.sk[a].lv)); }
// v248: 특기마다 제 그림(SKILLS.ic)을 쓴다. 없는 특기만 분류 그림 (예전에는 분류 그림이라 피아노가 🎸로 보였다)
function skIc(k) { const c = SKILL_CATS.find(c => c.id === SKILLS[k].cat), ic = SKILLS[k].ic || (c && c.ic); return ic ? ic + ' ' : ''; }
// 특기 창: 두 줄로 이름 · 레벨 · 막대. 오래 안 해서 떨어지는 중이면 레벨 옆에 ↓ (설명은 맨 아래 한 줄)
// '그만두기'는 맨 아래 '특기 그만두기'를 누르면 특기마다 나온다
// 재능 및 특기 창 (UI 개편 시안): 재능 탭 · 특기 탭
function panel_skills() {
  const p = me(S), tab = UI.skTab === 'sk' ? 'sk' : 'tal';
  return `${UI.skFrom === 'applyjob' ? '<button class="btn sm ghost back-btn" data-skback>← 구직활동</button>' : infoTabs('skills')}<h2>🎯 특기/재능</h2><div class="ap-row pf-tabs">${[['tal', '✨ 재능'], ['sk', '🎯 특기']].map(([t, n]) => `<button class="ap-tab ${tab === t ? 'on' : ''}" data-tstab="${t}">${n}</button>`).join('')}</div>`
    + (tab === 'tal' ? pfTalTab(p) : skillsTabHTML());
}
function skillsTabHTML() {
  const s = S, p = me(s), ks = skOrder(p);
  const dec = k => s.t - p.sk[k].last > 6, drop = ks.some(k => !SK_FREE.includes(k));
  if (!drop) UI.skDrop = false;
  let h = '';
  if (!ks.length) return `<div class="empty">아직 배운 특기가 없다. 특기는 살면서 만나는 선택지로 처음 배운다.</div>`;
  h += `<div class="sk-grid">` + ks.map(k => { const x = p.sk[k], ls = skLoseTag(s, p, k); return `<div class="sk"><div class="row"><span>${skIc(k)}${SKILLS[k].n}${ls ? `<span class="tag neg">${ls}</span>` : ''}</span><b>${Math.floor(x.lv)}레벨${dec(k) ? '<i class="sk-dn" title="오래 안 해서 조금씩 떨어지는 중">↓</i>' : ''}</b></div>${bar(x.lv, 100)}${UI.skDrop && !SK_FREE.includes(k) ? `<div class="sk-foot"><button class="sk-drop" data-skdrop="${k}">그만두기</button></div>` : ''}</div>`; }).join('') + `</div>`;
  if (ks.some(dec) || drop) h += `<div class="sk-legend">${ks.some(dec) ? '<span><i class="sk-dn">↓</i> 오래 안 해서 조금씩 떨어지는 중</span>' : '<span></span>'}${drop ? `<button class="sk-drop" data-skdropmode>${UI.skDrop ? '그만두기 닫기' : '특기 그만두기'}</button>` : ''}</div>`;
  return h;
}

// ───── 사건 창 ─────
function statLine(s) { return `돈 ${fmtWon(s.money)} · 스트레스 ${Math.round(s.stress)} · 팬 ${fmtFans(totalFans(s))}`; }
// 사건 창을 그리다 오류가 나면 그 사건만 건너뛰고 게임을 이어 간다 (멈춰 버리지 않게)
function showEvent() {
  try { showEventRaw(); }
  catch (e) {
    console.error('사건 창 오류', S && S.pending && S.pending.id, e);
    if (S) S.pending = null;
    $('#modal').classList.add('hidden');
    toast('사건 하나를 띄우지 못해 건너뛰었어요');
    if (S) { save(S); render(); startLoop(); }
  }
}
// ───── v420: 결정 창 (새 화면) ─────
function dwWho(s, f) { return `<span class="hw-tag${f ? '' : ' me'}">${f ? U.esc(CO_FIELDS[f] ? CO_FIELDS[f].n : '회사') : '나'}</span>`; }
// 창의 사진: 장면 사진 (scBandHTML) · 없으면 회사 일은 그 일을 하는 방 (cwRoom — 글과 고르는 것뿐인 창에만)
function dwImg(s, id, ev, d, plain) { const u = (/url\('(img\/sc\/[^']+)'\)/.exec(scBandHTML(id, ev, s, d)) || [])[1]; if (u || !plain) return u || ''; const r = cwRoom(id) || g2RoomFrom(); return r && G2_ROOM_BG[r] ? `img/${G2_ROOM_BG[r][0]}.webp` : ''; }
function dwBadge(c) { return `${c.tr ? TR_BADGE : ''}${c.rec ? REC_BADGE : ''}${c.sig ? SIG_BADGE : ''}`; }
// 창 안의 고르는 줄 · 창 바깥 단추 (k: no 빨강 · mid 가운데 · go 초록)
function dwChoice(s, c, i) { const ok = !c.ok || c.ok(s); return `<button class="choice${c.tr ? ' tr' : ''}${c.rec || c.sig ? ' rec' : ''}" data-choice="${i}" ${ok ? '' : 'disabled'}>${c.fid && NX_CI[c.fid] ? nxSvg(NX_CI[c.fid], 'ci') : ''}<div class="t">${U.esc(c.t)}${dwBadge(c)}</div>${c.h ? `<div class="h">${U.esc(c.h)}</div>` : ''}${c.warn ? `<div class="h ch-warn">⚠️ ${U.esc(c.warn)}</div>` : ''}</button>`; }
function dwPut(s, o, c, i, k) { const ok = !c.ok || c.ok(s); o[k].push(`<button type="button" class="hw-bt ${k === 'mid' ? 'md' : k}" data-choice="${i}"${ok ? '' : ' disabled'}>${U.esc(c.t)}${dwBadge(c)}${c.h ? `<small>${U.esc(c.h)}</small>` : ''}</button>`); }
// o: who 꼬리표 · cat 갈래 · ti 제목 · b 창 안 · img 사진 · ph 사진을 왼쪽 절반에 · no / mid / go 단추 · one 단추 하나를 한가운데 (결과 창 — 내릴 수 없다)
//   DW_CUT: 오른쪽 아래에 만든 곳 표시(✦)가 있는 그림 (v422) — 창에서는 그 자리가 안 보이게 왼쪽 위로 조금 당겨 자른다 (style.css .dw-im.cut)
const DW_CUT = /sc\/(office|ceo|lobby|staffroom|counsel|transdesk)\./;
// 창 내리기 (v437 — 사용자 2026-12-25 "왼쪽 끝으로 붙이고 빨간색으로 칠해"): 늘 왼쪽 끝에. 거절 · 닫기와 그 밖의 단추는 가운데, 정하는 단추는 오른쪽
const DW_MIN = '<button type="button" class="hw-bt dn" data-min>창 내리기</button>';
function dwHTML(o) {
  o.cat = noIc(o.cat || ''); const hd = `<div class="m-cat">${o.who || ''}${o.cat && o.cat !== o.ti ? `<span>${o.cat}</span>` : ''}</div><div class="m-title">${o.ti}</div>`, im = o.img ? `<div class="dw-im${DW_CUT.test(o.img) ? ' cut' : ''}" style="background-image:url('${o.img}')"></div>` : '';
  return `<div class="dw-b${o.ph ? ' ph' : ''}">${im}<div class="dw-in">${hd}${o.b}</div></div><div class="hw-b${o.one ? ' one' : ''}">${o.one ? o.no : `${DW_MIN}<span class="hw-m">${o.no}${o.mid}</span>`}${o.go}</div><div class="why" id="form-err"></div>`;
}
// 특기 사건: 선택지에서 특기를 처음 배우거나(learnMe) 특기 이야기를 하는(gainH) 사건, 그리고 직접 고르는 '새 특기 배우기'
function isSkillEv(ev) {
  if (ev._sk == null) ev._sk = !!ev.sk || /learnMe|gainH|learnable/.test(String(ev.ch || '') + String(ev.init || '') + String(ev.submit || ''));
  return ev._sk;
}
// 선택지 중 지금 유행하는 것: 이름 옆 꼬리표 (컨셉·장르·예능 형식·라이브온 분야 어디서든)
const TR_BADGE = '<span class="trb">🔥 유행</span>';
// 초록 표시 (v132): 직원이 권한 것은 '추천', 그룹 · 밴드의 대표 컨셉과 같은 것은 '대표 컨셉'
const REC_BADGE = '<span class="trb rec">추천</span>', SIG_BADGE = '<span class="trb rec">대표 컨셉</span>';
// v369 · v420: 회사 쪽 창의 사진 — 내 회사 · 맡은 회사 사건 (co_ · ceo_offer · hire_)
//   그 일을 하는 방 (G2_ROOM_BG). 기획 · 회의 → 회의실, 사람 뽑기 → 사무실, 오디션 · 평가 · 교육 → 연습실, 공연 → 무대, 나머지 → 대표실
const CW_ROOM = [[/^co_cc_/, 'band'], [/^rv_keep|^sf_(ask|list|out|back)|^co_(hire|dv_hire|tr_out|new_staff|short|auto_full|office_team|lscout|mscout|mrenew|renew)/, 'office'], [/^cu_(tab|rep|swap)|^co_(aud|tr_left|eval|edu_|make|sq_ready)/, 'prac'], [/^(cb_|pv_|vu_|rv_team|co_(plan|pick|proj|sig|lost|prod_set|v|a(plan|src|dir|key|team)|mpick|mevent))/, 'meet']];
function cwRoom(id) { if (!/^(co_|cb_|pv_|vu_|cu_(tab|rep|swap)$|rv_(team|keep)|ceo_offer$|sf_|hire_)/.test(id || '')) return null; const x = CW_ROOM.find(([re]) => re.test(id)); return x ? x[1] : 'ceo'; }
// v370: 사옥 칸 (방 창)에서 갈 수 있는 창은 모두 어둡게 (사용자 2026-12-17 "회사 화면에서 사옥 내의 한 칸을 누른 후 거기서 갈 수 있는 칸이면 다 어둡게 통일하라는 뜻이야. 사옥 칸 화면에서 갈 수 없는 곳은 원래 디자인 그대로 해 일단")
//   g2RoomFrom: 방 창에서 누른 일로 뜬 창이면 그 방 (S.uiOpen 'coroom:' — 창이 다 끝나면 그 방 창으로 돌아간다). 띠 사진은 그 방 (사진이 없는 방은 대표실)
//   g2DarkOn: 방 창 · 팀 (증축) 창이 열려 있거나, 어두운 사건 창 (방에서 뜬 창도 어둡다)이 떠 있을 때 그 위에 뜬 작은 창 (사람 정보 · 확인)
//     켄고 검수: 방에서 뜬 사건 창을 내려 두고 다른 화면에서 연 작은 창까지 어두워지지 않게 S.uiOpen은 보지 않는다
//   회사 창 (탭 화면)은 방 창에서 '회사 창 열기'로도 가지만 사옥 칸 화면이 아니라 그대로 둔다
function g2RoomFrom() { const m = S && /^coroom:([^:]+):(.+)$/.exec(S.uiOpen || ''); if (!m || !coOn(S)) return null; const R = coRoomById(coT(S), m[1], m[2]); return R ? (G2_ROOM_BG[R.k] ? R.k : 'ceo') : null; }
function g2DarkOn() { return UI.overlay === 'coroom' || UI.overlay === 'cobuild'; }
function showEventRaw() {
  const s = S;
  if (!s.pending) { $('#modal').classList.add('hidden'); return; }
  if (UI.minimized) { $('#modal').classList.add('hidden'); nxRender(); goBtnSync(); return; } // v418: 내려 둔 창이 직업 카드 · 스태프 메뉴에 바로 보이게
  goBtnSync();
  if (s.pending.id === 'scandal' && s.scandal) s.scandal.seen = 1;
  const ev = EVENTS[s.pending.id], d = s.pending.d;
  // 실시간 창 (12-1): 결과 창보다 먼저 한 번만 (보고 나면 결과 창이 뜬다). 설정에 따라 건너뛴다
  if (ev.live && !d.lvSeen) {
    d.lvSeen = 1;
    let sp = null; try { sp = ev.live(s, d); } catch (e) { }
    if (sp && liveWant(sp)) { $('#modal').classList.add('hidden'); liveOpen(sp, () => showEvent()); return; }
  }
  if (liveOn()) return;
  // v242: 사옥 고르기 창 (회사 차리기 · 사옥 이사 · 자회사 사옥 옮기기) — 선택지에 사옥 규모 줄(c.bld)이 실린 사건은 집 고르기처럼 따로 그린다 (g2BldPickHTML). 고르는 버튼은 그대로 data-choice
  if (!ev.form && !ev.tbl && ev.ch) { const CB = evChoices(s); if (CB.some(c => c.bld)) { UI.res = null; $('#mcard').className = 'mcard dw fw'; $('#mcard').innerHTML = g2BldPickHTML(s, s.pending.id, d, CB); $('#modal').classList.remove('hidden'); return; } }
  const hx = ev.html ? ev.html(s, d) : '';
  UI.res = null;
  //   v420: 결정 창 (새 화면) — 창 위에 누구 일인지 (나 · 회사 종류) · 갈래 · 제목, 단추는 창 바깥 아래: 왼쪽 끝 창 내리기 (빨강 — v437) · 가운데 거절 (no: 1 · 폼의 cancel)과 그 밖의 것 · 오른쪽 초록
  //     고를 것이 둘 이상이면 (거절 빼고) 창 안의 목록에서 고른다. 사진은 글과 고르는 것뿐인 창이면 왼쪽 절반, 표 · 칸이 있는 창이면 장면 사진만 위에 띠로
  const id = s.pending.id, mCat = U.esc(evCat(ev, s, d)), mTi = U.esc(typeof ev.title === 'function' ? ev.title(s, d) : ev.title);
  let T = null; if (ev.tbl) { try { T = ev.tbl(s, d); } catch (e) { console.error('표 오류', id, e); T = null; } }
  const HW = hwOn(s, T); // v419: 사람을 고르는 표는 지원자 창으로
  let h = '', nw = false, CL = '';
  if (HW) h = hwHTML(s, ev, d, T, mCat, mTi, hx);
  else {
    let b = hx ? `<div class="m-html">${hx}</div>` : `<div class="m-text">${rich(ev.text(s, d))}</div>`;
    // 공개 뒤 반응: 결과 글 아래에 라이브온 배너 (12-3)
    if (ev.plio) { let pl = null; try { pl = ev.plio(s, d); } catch (e) { } const bn = pl ? plioBtnHTML(pl) : ''; if (bn) b += `<div class="pf-row">${bn}</div>`; }
    const o = { no: [], mid: [], go: [] }, C = ev.form ? [] : evChoices(s);
    if (ev.form) {
      // type 'check': 체크 칸 한 줄 (오디션 지원자·그룹 멤버 고르기). 나머지는 글자 적는 칸. 표(tbl)가 있으면 체크 줄은 표로 간다
      b += formFieldsHTML(ev.form(s, d).filter(f => !(T && f.type === 'check') && !f.after));
      if (T) b += evTblHTML(T, true);
      if (ev.calc) b += '<div id="form-calc"></div>'; // v487: 칸을 바꿀 때마다 바로 바뀌는 셈 줄
      b += formFieldsHTML(ev.form(s, d).filter(f => f.after));
      if (ev.sum) b += `<div class="form-sum" id="form-sum"></div>`;
      // v180: 확인 버튼 글(submitT)과 따로 할 일 버튼(fbtn). 폼의 취소가 거절이 아니면 (추천대로 한다) ev.cancelK가 'mid'
      o.go.push(`<button type="button" class="hw-bt go" data-submit>${U.esc(ev.submitT ? ev.submitT(s, d) : '확인')}</button>`);
      (ev.fbtn ? ev.fbtn(s, d) || [] : []).forEach((x, i) => o.mid.push(`<button type="button" class="hw-bt md${x.go && x.ok !== false ? ' gd' : ''}" data-fbtn="${i}"${x.ok === false ? ' disabled' : ''}>${U.esc(x.t)}${x.h ? `<small>${U.esc(x.h)}</small>` : ''}</button>`));
      if (ev.cancel) { const k = ev.cancelK ? ev.cancelK(s, d) : 'no'; o[k].push(`<button type="button" class="hw-bt ${k === 'no' ? 'no' : 'md'}" data-cancel>${U.esc(ev.cancelT ? ev.cancelT(s, d) : '닫기')}</button>`); }
    } else if (T) {
      // 표에서 줄을 고르고 초록 단추로 정한다. 표에 없는 선택지(미루기 등)는 가운데 단추
      b += evTblHTML(T, false);
      o.go.push(`<button type="button" class="hw-bt go" data-tgo disabled>${U.esc(T.go || '결정')}</button>`);
      for (const i of T.rest || []) if (C[i]) dwPut(s, o, C[i], i, C[i].no ? 'no' : 'mid');
    } else {
      const L = C.map((c, i) => [c, i]).filter(x => !x[0].inHtml), Y = L.filter(x => !x[0].no), N = L.filter(x => x[0].no), one = L.length === 1;
      if (one || (Y.length === 1 && N.length)) { dwPut(s, o, Y[0] ? Y[0][0] : N[0][0], Y[0] ? Y[0][1] : N[0][1], 'go'); if (!one) N.forEach((x, n) => dwPut(s, o, x[0], x[1], n ? 'mid' : 'no')); }
      else { if (Y.length) b += `<div class="choices${Y.some(x => x[0].fid) ? ' two' : ''}">${Y.map(([c, i]) => dwChoice(s, c, i)).join('')}</div>`; N.forEach((x, n) => dwPut(s, o, x[0], x[1], n ? 'mid' : 'no')); }
      b += [...o.no, ...o.go].length ? L.filter(x => x[0].warn && (one || x[0].no || Y.length === 1)).map(x => `<div class="dw-warn">⚠️ ${U.esc(x[0].warn)}</div>`).join('') : '';
    }
    // 자녀 이야기가 나오는 사건: 그 아이의 재능을 바로 볼 수 있는 버튼 · 특기를 고르거나 처음 배우는 사건: 내 프로필(재능·타고난 것) (고를 게 하나뿐인 사건에는 없다)
    const kidId = ev.kid ? ev.kid(s, d) : null, kid = kidId && s.people[kidId], myProf = !kid && !ev.form && isSkillEv(ev) && C.length >= 2;
    b += `<div class="m-foot"><div class="m-stats">${statLine(s)}</div>${kid ? `<button class="btn sm" data-kid="${kid.id}">${U.esc(kid.name)} 재능</button>` : myProf ? `<button class="btn sm" data-myprof>내 프로필</button>` : ''}</div>`;
    // v173: 결과 기사는 넓은 창 (사진 옆에 본문, 댓글은 옆으로 늘어선다)
    nw = !!ev.news && b.includes('<article class="news">');
    const plain = !hx && !ev.form && !T && !C.some(c => c.fid), sc = nw || ev.card === 'go-card' ? '' : dwImg(s, id, ev, d, plain);
    CL = (T || ev.wide ? ' wide' : '') + (nw ? ' nw-wide' : '') + (ev.card ? ' ' + ev.card : '');
    if (ev.card === 'go-card') h = `<div class="m-html">${hx}</div><div class="choices">${C.map((c, i) => `<button class="btn primary" data-choice="${i}">${U.esc(c.t)}</button>`).join('')}</div><div class="m-foot"><div class="m-stats">${statLine(s)}</div></div>`; // 제작 시작 창은 제 모양 그대로
    else h = dwHTML({ who: ev.who && ev.who(s, d) ? `<span class="hw-tag">${U.esc(ev.who(s, d))}</span>` /* v456: 학교 이름 */ : dwWho(s, evCoF(s, id, d)), cat: mCat, ti: mTi, b, img: sc, ph: !!sc && plain, no: o.no.join(''), mid: o.mid.join(''), go: o.go.join('') });
  }
  $('#mcard').className = HW ? 'mcard hw-card' : 'mcard' + (ev.card === 'go-card' ? '' : ' dw') + CL;
  $('#mcard').innerHTML = h; deIc($('#mcard')); // v421: 제목 · 단추 · 선택지 앞의 그림 글자를 뺀다
  $('#modal').classList.remove('hidden');
  // 결과 기사: 처음 뜰 때 성과를 토스트 줄에 넣어 둔다. 줄 서 있는 창을 모두 넘긴 뒤에 '「제목」 결과' 줄부터 차례로 뜬다 (v175 · v229). 기사 사진 속 캐릭터를 칠한다
  // v192: 기사가 아닌 창도 ev.toasts가 있으면 처음 뜰 때 토스트 줄에 넣어 둔다 (CEO 보고서)
  if (!nw && ev.toasts && !d.tsSeen) { d.tsSeen = 1; try { rtQueue(s, ev.toasts(s, d).filter(Boolean)); } catch (e) { console.error('토스트 오류', e); } }
  // v276: N.th — 토스트 맨 윗줄 글을 사건이 정한다 (주차별 기사는 '「곡」 소식')
  if (nw && !d.tsSeen) { d.tsSeen = 1; try { const N = ev.news(s, d); rtQueue(s, [['📰', N.th || (N.t ? `「${N.t}」 결과` : '결과'), 'h']].concat(newsToasts(N))); } catch (e) { console.error('성과 토스트 오류', e); } }
  if (typeof chLoad === 'function' && $('#mcard canvas.lv-chc')) { chLoad(); chPaintAll(); }

  // 글자를 적는 창은 바로 적을 수 있게 첫 칸에 커서를 둔다 (Enter로 확인)
  if (ev.form) { const i = $('#mcard input[data-k]:not([type=checkbox]):not([type=radio]):not([type=hidden])'); if (i && FINE_POINTER) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } formSum(); }
  if (ev.onShow) ev.onShow(s, d, $('#mcard'));
}
// ───── 표로 고르는 창 (v131, FM식) ─────
// 사건이 tbl(s, d)를 주면 체크 줄 · 선택지 대신 넓은 표로 보여 준다. 줄 = 고를 것 하나, 칸 = [정렬에 쓰는 값, 보이는 글]
// T = { cols: [[키, 이름]], rows: [{ k: 체크 칸 키(폼) 또는 ci: 선택지 번호, on, tr, ok, cells }], rest: 표 밖에 버튼으로 둘 선택지 번호들, go: 고르는 버튼 글 }
// 칸 이름을 누르면 그 칸으로 줄을 세우고(다시 누르면 거꾸로), 찾기 칸에 적으면 그 글자가 든 줄만 남는다. 줄을 옮기기만 해서 체크는 그대로 남는다
// 사건 창의 적는 칸 · 체크 줄 (v153): head = 묶음 제목(grid면 두세 칸으로), opt = 표가 있어도 그대로 보이는 체크 줄
function formFieldHTML(f) { return f.type === 'won' ? wonFieldHTML(f) : f.type === 'num' ? numFieldHTML(f) : f.type === 'stk' ? stkFieldHTML(f) : f.type === 'radio' ? `<label class="ck-row rd${f.tags ? ' rdt' : ''}${f.dis ? ' ck-dis' : ''}"><input type="radio" name="fr-${f.k}" data-k="${f.k}" value="${U.esc(f.v)}" ${f.on ? 'checked' : ''}${f.dis ? ' disabled' : ''}><span><span class="ck-t">${U.esc(f.label)}${(f.tags || []).map(z => `<span class="trb sz-${z[1]}">${U.esc(z[0])}</span>`).join('')}</span>${f.sub || f.fees ? `<span class="ck-h">${f.sub ? potH(U.esc(f.sub)) : ''}${f.fees ? `${f.sub ? ' · ' : ''}<span data-fees="${U.esc(JSON.stringify(f.fees))}">${U.esc(f.fees[f.feeK] || '')}</span>` : ''}</span>` : ''}${f.sub2 ? `<span class="ck-h">${U.esc(f.sub2)}</span>` : ''}</span></label>` : f.type === 'check' || f.type === 'opt' ? `<label class="ck-row${f.warn ? ' ck-warn' : ''}${f.dis ? ' ck-dis' : ''}"><input type="checkbox" data-k="${f.k}" ${f.on ? 'checked' : ''}${f.dis ? ' disabled' : ''}><span><span class="ck-t">${U.esc(f.label)}${f.tr ? TR_BADGE : ''}</span>${f.sub ? `<span class="ck-h">${potH(U.esc(f.sub))}</span>` : ''}</span></label>` : `<div class="field"><label>${U.esc(f.label)}</label><input data-k="${f.k}" value="${U.esc(f.value || '')}" maxlength="${f.max || 20}" placeholder="${U.esc(f.ph || '')}"></div>`; }
// v371: 컴백 기획 창의 '곡 창고' 줄 — '보기'를 누르면 창고 곡 목록 (사건의 stkPop), 거기서 고른 곡 번호가 숨은 칸에 들어간다 (사용자 2026-12-17 네 번째 답 6)
function stkFieldHTML(f) { const n = String(f.v || '').split(',').filter(Boolean).length; return `<div class="ck-row stk-row"><input type="hidden" data-k="${f.k}" value="${U.esc(f.v || '')}"><span><span class="ck-t">🎵 ${U.esc(f.label)}</span><span class="ck-h" data-stkh="${U.esc(f.sub)}">${U.esc(f.sub)}${n ? ` · 고른 곡 ${n}곡` : ''}</span></span><button type="button" class="btn sm" data-stkopen>보기</button></div>`; }
// v373: 고를 수 있는 창고 곡 수 = 정규 곡 수 (일곱 곡 — 앨범 규모는 곡 선정 회의에서 고른다)
function stkCap() { return typeof ALB_SIZE === 'object' ? ALB_SIZE.full.n : ALB_PICK; }
// 작은 창에서 체크할 때마다: 숨은 칸 · 줄 글 · 고른 수 · 더 못 고르는 줄
function stkSync() {
  const I = [...document.querySelectorAll('#pop-card input[data-stkc]')], sel = I.filter(i => i.checked).map(i => i.dataset.stkc), h = $('#mcard input[data-k="stk"]'), sh = $('#mcard [data-stkh]'), n = $('#pop-card [data-stkn]');
  if (h) h.value = sel.join(',');
  if (sh) sh.textContent = sh.dataset.stkh + (sel.length ? ` · 고른 곡 ${sel.length}곡` : '');
  const cap = stkCap();
  if (n) n.textContent = `고른 곡 ${sel.length} / ${cap}`;
  I.forEach(i => { i.disabled = !i.checked && sel.length >= cap; const r = i.closest('.stk-r'); if (r) r.classList.toggle('on', i.checked); });
  formSum();
}
function formFieldsHTML(F) {
  let h = '', open = false;
  for (const f of F) {
    if (f.type === 'head') { h += (open ? '</div>' : '') + `<div class="ck-head">${U.esc(f.label)}</div><div class="ck-grp${f.grid ? ' grid' : ''}${f.grid === 'w' ? ' gw' : ''}${f.grid === 'g4' ? ' g4' : ''}">`; open = true; continue; }
    h += formFieldHTML(f);
  }
  return h + (open ? '</div>' : '');
}
// 지금 창에 적힌 값 (체크 칸은 참 · 거짓, 동그라미 칸은 찍힌 것만)
function formVals() { const vals = {}; document.querySelectorAll('#mcard input[data-k]').forEach(i => { if (i.type === 'radio') { if (i.checked) vals[i.dataset.k] = i.value; } else vals[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; }); document.querySelectorAll('#mcard select[data-k]').forEach(i => { vals[i.dataset.k] = i.value; }); return vals; }
// 체크할 때마다 바뀌는 합계 줄 (사건의 sum)
function formSum() { tblCnt(); formCalc(); const el = $('#form-sum'), p = S && S.pending, ev = p && EVENTS[p.id]; if (!el || !ev || !ev.sum) return; let x = ''; try { x = ev.sum(S, p.d, formVals()) || ''; } catch (e) { } el.textContent = x; el.classList.toggle('warn', !!(x && ev.sumWarn)); /* v361: 노란 줄 (교내 오디션 겸임) */ }
// 표에서 고른 수 (v177): T.cnt = { n: 이름, min, max } → '고른 멤버 7/9명'. 모자라거나 넘치면 빨강
// v182: cnt.need가 있으면(배우 · 성우 섭외) 성별 조건도 같이: 이미 섭외한 사람(cnt.have) + 지금 체크한 사람, 채우면 초록 · 모자라면 빨강
function tblCnt() {
  tblRank();
  const el = $('#tbl-cnt'), T = UI.tblT, C = T && T.cnt; if (!el || !C) return;
  const ck = [...document.querySelectorAll('#ev-tbl tbody input[type=checkbox]:checked')], n = ck.length;
  let g = '';
  if (C.need) {
    const G = Object.assign({ m: 0, f: 0 }, C.have);
    for (const cb of ck) { const tr = cb.closest('tr'), r = tr && T.rows[+tr.dataset.ti], x = r && r.cells.g && r.cells.g[0]; if (x) G[x === '여' ? 'f' : 'm']++; }
    g = [['m', '남'], ['f', '여']].filter(([k]) => C.need[k]).map(([k, w]) => `<span class="cg ${G[k] >= C.need[k] ? 'ok' : 'no'}">${w} ${G[k]}/${C.need[k]}</span>`).join('');
  }
  el.innerHTML = `${U.esc(C.n || '고른 사람')} <b>${n}</b>${C.max ? `/${C.max}` : ''}${U.esc(C.u || '명')}${g}`;
  el.classList.toggle('bad', (C.max > 0 && n > C.max) || n < (C.min || 0));
}
// v360: 지망 차례 칸 (T.rank — 그 칸 키): 체크한 차례대로 1지망 · 2지망 … (체크를 풀면 뒤가 당겨진다). 숨은 칸 _rk에 열쇠를 차례로 (학교 제휴 신청 — school.js sch_pa_apply)
function tblRank() {
  const T = UI.tblT;
  if (!T || !T.rank) return;
  const ck = [...document.querySelectorAll('#ev-tbl tbody input[type=checkbox]:checked')].map(c => c.dataset.k), R = (UI.tblRk || []).filter(k => ck.includes(k));
  for (const k of ck) if (!R.includes(k)) R.push(k);
  UI.tblRk = R;
  document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => { const cb = tr.querySelector('input[type=checkbox]'), c = tr.querySelector('td[data-rk]'); if (cb && c) { const i = R.indexOf(cb.dataset.k); c.textContent = i >= 0 ? `${i + 1}${T.rkN || '지망'}` : ''; } });
  const h = $('#tbl-rk'); if (h) h.value = R.join(',');
}
// v383: 표 안의 고르는 칸 — 칸의 셋째 값 { k 이름, v 지금 값, L [[값, 글]] } (A&R 팀장이 곡마다 넣을 가수)
function tblSelHTML(col, o) { return `<select class="tbl-sel" data-k="${o.k}" data-col="${col}">${o.L.map(([v, w]) => `<option value="${U.esc(v)}"${v === o.v ? ' selected' : ''}>${U.esc(w)}</option>`).join('')}</select>`; }
// v417: 현재 (숫자 — 바탕색은 높낮이) · 잠재력 (노란 별)
function lvQ(v) { return v >= 70 ? 4 : v >= 50 ? 3 : v >= 30 ? 2 : 1; }
function tblPairHTML(c, p) { return `<td class="pc">${c[0] >= 0 ? `<b class="lvq q${lvQ(c[0])}">${U.esc(String(c[1]))}</b>` : '-'}</td><td class="pp">${p ? potH(U.esc(String(p[1]))) : '-'}</td>`; }
// ───── v419: 지원자 창 (새 화면) ─────
// 줄이 모두 사람인 표 (T.rows의 pid · k)는 왼쪽 표 · 오른쪽에 지금 보고 있는 사람 · 아래 왼쪽 빨강 (닫기) · 오른쪽 초록 (결정)
//   T.hw = { tag 회사 종류, t 제목, by 별을 매긴 사람 ['이름 · 스카우트 44', …], cos 옷 }. 없으면 사건의 제목 · 글
//   거절하는 선택지는 사건 정의에 no: 1 (글로 짐작하지 않는다) — 없으면 가운데 단추
const HW_FACE = 60, HW_Q = 20; // 이보다 많으면 얼굴을 안 그린다 · 찾기 칸이 나오는 줄 수
//   wd: 아직 만난 적 없는 세계 사람 (서치펌 · 헤드헌터 후보) · 연습생 풀의 학생 (교내 연합 오디션)
function hwP(s, r) { if (!r) return null; if (r._p !== undefined) return r._p; const id = r.pid || r.wid || r.k, x = s.people[id]; if (x) return r._p = x; const w = s.w && s.w.P && s.w.P[id] || s.tp && s.tp.L && s.tp.L.find(q => q.id === id); return r._p = w && w.n ? { id, name: w.n, g: w.g, by: w.by, wd: 1 } : null; }
function hwOn(s, T) { return !!(T && T.rows.length && T.rows.every(r => hwP(s, r))); }
function hwHTML(s, ev, d, T, cat, ti, hx) {
  const form = !!ev.form, H = T.hw || {}, F = form ? ev.form(s, d) : [], C = form ? [] : evChoices(s), btn = (c, i, k) => { const ok = !c.ok || c.ok(s); return `<button type="button" class="hw-bt ${k}" data-choice="${i}"${ok ? '' : ' disabled'}>${U.esc(c.t)}${c.h ? `<small>${U.esc(c.h)}</small>` : ''}</button>`; };
  T._hw = 1; if (!form) { T.cols = T.cols.filter(c => c[0] !== 'g' && c[0] !== 'a'); for (const r of T.rows) { const x = hwP(s, r); r.cells.a = r.cells.a || [pAge(s, x), `${pAge(s, x)}세`]; r.cells.g = r.cells.g || [gNn(x), gNn(x)]; } } // 나이 · 성별은 이름 칸 안에 (머리의 작은 '나이' · '성별'을 눌러 줄 세우기)
  //   잠재력이 안 보이는 까닭은 칸마다 되풀이하지 않고 별을 매긴 사람 자리에 한 번만 (칸에는 '?')
  //   별을 매긴 사람 · 까닭은 보고 있는 줄의 것 (r._by — hwBy). 창 글 (지금 있는 트레이너 등)에 든 까닭도 거기로
  const cut = (t, W) => String(t).replace(/(?: · )?\u0005(\?0?)[0-5]?\u0006/g, (m, g) => { W.add(POT_WHY[g]); return ''; }), W0 = new Set(), tx0 = hx ? '' : cut(ev.text(s, d) || '', W0);
  for (const r of T.rows) { const W = new Set(W0); for (const k in r.cells) { const c = r.cells[k]; if (typeof c[1] !== 'string' || !c[1].includes('\u0005?')) continue; const t = cut(c[1], W); r.cells[k] = [c[0], k.endsWith('*') ? '?' : t].concat(c.slice(2)); } r._by = (r.by || H.by || []).concat([...W]); }
  UI.hwT = 0; const tb = evTblHTML(T, form);
  const tx = hx || rich(tx0), R = (T.rest || []).map(i => [C[i], i]).filter(x => x[0]), FB = form && ev.fbtn ? ev.fbtn(s, d) || [] : [];
  const no = form ? (ev.cancel ? `<button type="button" class="hw-bt no" data-cancel>${U.esc(ev.cancelT ? ev.cancelT(s, d) : '닫기')}</button>` : '') : R.filter(x => x[0].no).map(x => btn(x[0], x[1], 'no')).join('');
  const go = form ? `<button type="button" class="hw-bt go" data-submit>${U.esc(ev.submitT ? ev.submitT(s, d) : '확인')}</button>` : `<button type="button" class="hw-bt go" data-tgo${T.rows[UI.hwI].ok === false ? ' disabled' : ` data-choice="${T.rows[UI.hwI].ci}"`}>${U.esc(T.go || '결정')}</button>`;
  const mid = FB.map((b, i) => `<button type="button" class="hw-bt md" data-fbtn="${i}"${b.ok === false ? ' disabled' : ''}>${U.esc(b.t)}${b.h ? `<small>${U.esc(b.h)}</small>` : ''}</button>`).join('') + R.filter(x => !x[0].no).map(x => btn(x[0], x[1], 'md')).join('');
  return `<div class="hw${form ? '' : ' one'}${T.rows.length < 5 && !form ? ' few' : ''}${T.cols.filter(c => c[2]).length > 3 ? ' many' : ''}"><div class="hw-l">${tx ? `<div class="hw-tx">${tx}</div>` : ''}${formFieldsHTML(F.filter(f => f.type !== 'check' && !f.after))}${tb}${formFieldsHTML(F.filter(f => f.after))}${form && ev.sum ? '<div class="form-sum" id="form-sum"></div>' : ''}</div><div class="hw-s"><div class="hw-hd"><div>${H.tag ? `<span class="hw-tag">${U.esc(H.tag)}</span>` : dwWho(s, evCoF(s, s.pending && s.pending.id, d))}<b>${H.t ? U.esc(H.t) : ti}</b></div><div id="hw-by">${hwBy(T)}</div></div><div id="hw-p">${hwSide(s, T)}</div></div></div><div class="hw-b">${DW_MIN}<span class="hw-m">${no}${mid}</span>${go}</div>${form ? '<div class="why" id="form-err"></div>' : ''}`;
}
function hwBy(T) { const r = T.rows[UI.hwI]; return ((r && r._by) || []).map(t => `<small>${U.esc(t)}</small>`).join(''); }
function hwChar(s, x, T) { return typeof nxChar === 'function' ? nxChar(s, x, T.hw && T.hw.cos ? { cos: T.hw.cos } : {}) : ''; }
// 오른쪽: 지금 보고 있는 사람 (이름 · 성별 · 나이 · 월급)
function hwSide(s, T) {
  const r = T.rows[UI.hwI], x = hwP(s, r); if (!x) return '';
  const c = r.cells.sal || r.cells.ask, m = T.cols.find(q => q[0] === (r.cells.sal ? 'sal' : 'ask'));
  return `<span class="hw-ch">${hwChar(s, x, T)}</span><div class="hw-nb"><b>${U.esc(x.name)}</b><span>${gNn(x)} · ${pAge(s, x)}세${c && m && c[1] ? ` · ${U.esc(m[1])} ${U.esc(String(c[1]))}` : ''}</span>${x.wd ? '' : `<button type="button" data-pinfo="${x.id}">정보</button>`}</div>`;
}
function hwPick(i) { const T = UI.tblT, el = $('#hw-p'); if (!el || !T || !T._hw || !T.rows[i]) return; UI.hwI = i; UI.hwT = 1; el.innerHTML = hwSide(S, T); const eb = $('#hw-by'); if (eb) eb.innerHTML = hwBy(T); document.querySelectorAll('#ev-tbl tr.now').forEach(x => x.classList.remove('now')); const tr = document.querySelector(`#ev-tbl tr[data-ti="${i}"]`); if (tr) tr.classList.add('now'); g2PaintIn('#hw-p'); }
function evTblHTML(T, form) {
  UI.tblT = T; UI.tblS = null; UI.tblRk = T.rank ? T.rows.filter(r => r.on).map(r => r.k) : null;
  // 처음 정렬 (v134): 오디션은 나이, 타이틀곡은 완성도. 줄 번호(data-ti)는 그대로 두고 그리는 순서만 바꾼다
  const ord = T.rows.map((r, i) => i);
  if (T.sort) { const [sk, sd] = T.sort, val = i => { const c = T.rows[i].cells[sk]; return c ? c[0] : 0; }; ord.sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ko')) * sd; }); UI.tblS = { k: sk, dir: sd }; }
  const hw = !!T._hw, nk = T.cols.some(c => c[0] === 'n') ? 'n' : T.cols[0][0]; if (hw) { const i0 = ord.find(i => T.rows[i].ok !== false && (!form || T.rows[i].on)), i1 = ord.find(i => T.rows[i].ok !== false); UI.hwI = i0 != null ? i0 : i1 != null ? i1 : ord[0]; }
  const face = hw && ord.length <= HW_FACE, hwN = (r, w) => { const x = hwP(S, r); return `<span class="hw-n">${face ? `<span class="hw-f">${hwChar(S, x, T)}</span>` : ''}<span>${w}${T.cols.some(c => c[0] === 'a') ? '' : ` <small>${pAge(S, x)}세 · ${gNn(x)}</small>`}</span></span>`; };
  //   v417: 특기 칸은 둘로 (칸 머리의 셋째 값 1 — work.js potPair): 특기 이름 아래에 '현재 | 잠재력', 따로 눌러 줄을 세운다
  const pr = T.cols.some(c => c[2]), rs = pr ? ' rowspan="2"' : '', th1 = (k, n, a) => `<th data-tsort="${k}"${a || ''}${T.sort && T.sort[0] === k ? ' class="on"' : ''}>${U.esc(n)}<i>${T.sort && T.sort[0] === k ? (T.sort[1] > 0 ? ' ▲' : ' ▼') : ''}</i></th>`;
  const th = T.cols.map(([k, n, two]) => two ? `<th colspan="2" class="pr">${U.esc(n)}</th>` : hw && !form && k === nk ? th1(k, n, rs).replace('</th>', `<span class="hw-sub"><span data-tsort="a">나이<i></i></span><span data-tsort="g">성별<i></i></span></span></th>`) : th1(k, n, rs)).join(''), th2 = pr ? `<tr>${T.cols.filter(c => c[2]).map(([k]) => th1(k, '현재') + th1(k + '*', '잠재력')).join('')}</tr>` : '';
  const tr = ord.map(i => [T.rows[i], i]).map(([r, i]) => `<tr data-ti="${i}" class="${r.ok === false ? 'off' : ''}${form && r.on ? ' sel' : ''}${r.rec ? ' rec' : ''}${hw && i === UI.hwI ? ' now' : ''}"${form ? '' : ` data-trow="${r.ci}"`}><td class="tc">${form ? `<input type="checkbox" data-k="${r.k}" ${r.on ? 'checked' : ''}${r.ok === false ? ' disabled' : ''}>` : '<span class="tdot"></span>'}</td>${form && T.radio ? `<td class="tc"><input type="radio" name="tbl-r" data-k="${T.radio.k}" value="${r.k}"${r.ro ? ' checked' : ''}></td>` : ''}` + T.cols.map(([k, , two], j) => { const c = r.cells[k] || ['', '']; if (two) return tblPairHTML(c, r.cells[k + '*']); return `<td${typeof c[0] === 'number' ? ' class="num"' : ''}${T.rank === k ? ' data-rk' : ''}>${c[2] ? tblSelHTML(k, c[2]) : hw && k === nk ? hwN(r, potH(U.esc(String(c[1])))) : potH(U.esc(String(c[1])))}${j === 0 && r.tr ? TR_BADGE : ''}${j === 0 && r.sig ? SIG_BADGE : ''}${j === 0 && r.rec && !r.cells.rec ? `<span class="trb rec">${U.esc(r.rec)}</span>` : ''}${j === 0 && r.ov ? `<span class="trb">${U.esc(r.ov)}</span>` : ''}${j === 0 && !hw && S && S.people[r.pid || r.k] ? `<button type="button" class="pi-btn" data-pinfo="${r.pid || r.k}">정보</button>` : ''}</td>`; }).join('') + `</tr>`).join('');
  // 추천 묶음 (v132): 버튼을 누르면 그 줄들만 체크된다 (트레이너가 권하는 데뷔 멤버 등)
  const pre = form && T.presets && T.presets.length ? `<div class="tbl-pre">${T.presets.map((p, i) => `<button type="button" class="btn sm rec" data-tpre="${i}">${U.esc(p.n)}</button>`).join('')}</div>` : '';
  //   v361: 학교마다 탭 (T.tabs — [[열쇠, 이름]], 줄의 r.tab) · 표는 하나 (체크 · 정렬 · 고른 수가 그대로)
  UI.tblTab = ''; UI.tblF = {};
  const tabs = T.tabs && T.tabs.length > 1 ? `<div class="seg tbl-tabs">${T.tabs.map(([k, n], i) => `<button type="button" class="ap-tab${i ? '' : ' on'}" data-ttab="${U.esc(k)}">${U.esc(n)}</button>`).join('')}</div>` : '';
  return pre + tabs + `<div class="tbl-tools">${form && T.rank ? `<input type="hidden" data-k="_rk" id="tbl-rk" value="${U.esc((UI.tblRk || []).join(','))}">` : ''}${form && T.cnt ? `<span class="tbl-cnt" id="tbl-cnt"></span>` : ''}${form && T.flt ? tblFltHTML(T) : hw && T.rows.length <= HW_Q ? '' : '<input class="search" id="tbl-q" placeholder="찾기">'}</div><div class="tbl-wrap"><table class="ev-tbl" id="ev-tbl"><thead><tr><th class="tc"${rs}>${form ? T.ckN || (T.radio ? '실을 곡' : '') : ''}</th>${form && T.radio ? `<th class="tc"${rs}>${U.esc(T.radio.n)}</th>` : ''}${th}</tr>${th2}</thead><tbody>${tr}</tbody></table></div>` + (form && T.clear ? `<div class="tbl-foot"><button type="button" class="btn sm" data-tall>전체 선택</button><button type="button" class="btn sm" data-tclear>전체 해제</button></div>` : '');
}
function evTblSort(k) {
  const T = UI.tblT, tb = $('#ev-tbl tbody');
  if (!T || !tb) return;
  const val = tr => { const c = T.rows[+tr.dataset.ti].cells[k]; return c ? c[0] : ''; }, rows = [...tb.children];
  const num = rows.some(r => typeof val(r) === 'number'), dir = UI.tblS && UI.tblS.k === k ? -UI.tblS.dir : (num ? -1 : 1);
  UI.tblS = { k, dir };
  rows.sort((a, b) => { const x = val(a), y = val(b); return (num ? (+x || 0) - (+y || 0) : String(x).localeCompare(String(y), 'ko')) * dir; }).forEach(r => tb.appendChild(r));
  document.querySelectorAll('#ev-tbl thead [data-tsort]').forEach(h => { h.classList.toggle('on', h.dataset.tsort === k); h.querySelector('i').textContent = h.dataset.tsort === k ? (dir > 0 ? ' ▲' : ' ▼') : ''; });
}
// v361: 오디션 표 거르기 (사용자: "오디션에 필터링 기능 좀 만들어줘. 성별(남녀)/외모,스타성(xx 이상) 정도만" · 찾기 칸은 뺌 — "이름으로 검색할 일이 없을 거 같은데")
//   보이는 단계 (칸의 정렬 값 — 외모 coCellTal · 스타성 coCellG 0~4)로만 거른다 (숨은 값으로 거르지 않는다). 줄을 숨기기만 해서 체크는 그대로
//   v368: 컴백 회의 곡 고르기는 완성도로만 (T.flt = ['q'] — 사용자: "컴백 회의 필터링 좀 추가해줘(완성도만)")
const TBL_FLT = { q: [['', '전체'], ['1', '나쁨 이상'], ['2', '보통 이상'], ['3', '좋음 이상'], ['4', '매우 좋음']], g: [['', '전체'], ['여', '여'], ['남', '남']], lk: [['', '전체'], ['1', '보통 이상'], ['2', '괜찮음 이상'], ['3', '뛰어남 이상'], ['4', '타고남']], st: [['', '전체'], ['1', '낮음 이상'], ['2', '보통 이상'], ['3', '높음 이상'], ['4', '매우 높음']] };
function tblFltHTML(T) {
  return (Array.isArray(T.flt) ? T.flt : ['g', 'lk', 'st']).map(k => T.cols.find(c => c[0] === k)).filter(Boolean).map(([k, n]) => `<label class="tbl-flt"><span>${U.esc(n)}</span><select data-tflt="${k}">${TBL_FLT[k].map(([v, w]) => `<option value="${v}">${w}</option>`).join('')}</select></label>`).join('');
}
function evTblFlt() {
  const T = UI.tblT, F = UI.tblF || {}, tab = UI.tblTab || '';
  if (!T) return;
  document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => {
    const r = T.rows[+tr.dataset.ti], c = r.cells;
    let ok = !tab || r.tab === tab;
    if (ok && F.g) ok = !!c.g && c.g[0] === F.g;
    if (ok && F.lk) ok = !!c.lk && c.lk[0] >= +F.lk;
    if (ok && F.st) ok = !!c.st && c.st[0] >= +F.st;
    if (ok && F.q) ok = !!c.q && c.q[0] >= +F.q;
    tr.style.display = ok ? '' : 'none';
  });
}
function evTblFilter(q) {
  const T = UI.tblT; q = String(q || '').trim();
  if (!T) return;
  document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => { const r = T.rows[+tr.dataset.ti]; tr.style.display = !q || Object.values(r.cells).some(c => String(c[1]).includes(q)) ? '' : 'none'; });
}
// 작은 창에 띄울 글을 버튼에 걸어 둔다 (정산서 버튼처럼 번호로)
function popBtnHTML(label, html) { UI.popMap = UI.popMap || {}; const k = UI.popN = (UI.popN || 0) + 1; UI.popMap[k] = html; delete UI.popMap[k - 200]; return `<button class="lv-re" data-pop="${k}">${U.esc(label)}</button>`; }
// 돈 적는 칸 (v118 UI D4 → v205): 억 단위로 적고(1.5 = 1억 5천만 원, 0.1억 단위까지 알아듣는다), 아래 버튼으로 ±1억 · ±10억 (가진 돈까지만). 옆에 'X억 원'으로 읽어 준다
function wonFieldHTML(f) {
  // v257: 적는 금액은 지금 물가의 금액이다 (company.js wonVal이 게임 안의 돈으로 되돌린다)
  const v = Math.max(0, Math.floor((f.value || 0) * PX / 1e6) / 100), mx = f.max != null ? Math.max(0, Math.floor(f.max * PX / 1e4) / 1e4) : '';
  return `<div class="field won-f"><label>${U.esc(f.label)} (억 원)</label><div class="won-row"><input data-k="${f.k}" data-won data-wmax="${mx}" value="${v}" inputmode="decimal" maxlength="10"><span class="won-eq">${v > 0 ? '= ' + fmtWon(wonVal(v)) : ''}</span></div><div class="won-btns">${[-10, -1, 1, 10].map(n => `<button type="button" class="btn sm" data-wonadd="${n}" data-wk="${f.k}">${n < 0 ? '−' : '+'}${Math.abs(n)}억</button>`).join('')}</div></div>`;
}
// v487: 수를 정하는 칸 (주식 수 · 비율 · 월급) — 막대 · 숫자 · 단추가 함께 움직이고, 바꿀 때마다 사건의 calc 줄 (금액 · 지분율)이 바로 바뀐다
//   f = { k, type: 'num', label, unit, value, max, st: [작은 걸음, 큰 걸음] (없으면 max에 맞춰) }. 적은 값은 창을 내렸다 올려도 남는다 (d.nv)
function numVal(x) { const n = Math.floor(parseFloat(String(x == null ? '' : x).replace(/[,\s]/g, ''))); return n > 0 ? n : 0; }
function numSt(mx) { const p = Math.max(0, Math.floor(Math.log10(Math.max(1, mx))) - 1); return [Math.pow(10, p), Math.pow(10, p + 1)]; }
function numU(n) { return n >= 1e8 ? `${n / 1e8}억` : n >= 1e4 ? `${n / 1e4}만` : n.toLocaleString(); }
function numFieldHTML(f) {
  const mx = Math.max(0, Math.floor(f.max || 0)), nv = S && S.pending && S.pending.d && S.pending.d.nv, v = Math.min(mx, nv && nv[f.k] != null ? nv[f.k] : Math.floor(f.value || 0)), st = f.st || numSt(mx);
  const bt = [-st[1], -st[0], st[0], st[1]].filter((n, i, A) => Math.abs(n) <= mx && A.indexOf(n) === i);
  return `<div class="field num-f"><label>${U.esc(f.label)}${f.sub ? ` <span class="hint">${U.esc(f.sub)}</span>` : ''}</label><div class="num-row"><input type="range" data-numr="${f.k}" min="0" max="1000" value="${mx ? Math.round(v / mx * 1000) : 0}" aria-label="${U.esc(f.label)}"><span class="num-in"><input data-k="${f.k}" data-num data-mx="${mx}" value="${v.toLocaleString()}" inputmode="numeric" maxlength="16"><i>${U.esc(f.unit || '')}</i></span></div><div class="num-b">${bt.map(n => `<button type="button" class="btn sm" data-numadd="${n}" data-nk="${f.k}">${n < 0 ? '−' : '+'}${numU(Math.abs(n))}</button>`).join('')}<button type="button" class="btn sm" data-numadd="mx" data-nk="${f.k}">${U.esc(f.mxT || '최대')}</button></div></div>`;
}
// 값을 바꾼다. src: 'r' 막대에서 (막대는 그대로 둔다) · 't' 적는 중 (적은 글자는 그대로 둔다)
function numSet(k, v, src) {
  const i = $(`#mcard input[data-num][data-k="${k}"]`), r = $(`#mcard input[data-numr="${k}"]`); if (!i) return;
  const mx = +i.dataset.mx || 0; v = Math.max(0, Math.min(mx, Math.floor(v)));
  if (src !== 't' || numVal(i.value) > mx) i.value = v.toLocaleString();
  if (r && src !== 'r') r.value = mx ? Math.round(v / mx * 1000) : 0;
  if (S && S.pending && S.pending.d) (S.pending.d.nv = S.pending.d.nv || {})[k] = v;
  formSum();
}
//   막대: 끝이면 가장 많은 수 그대로, 사이는 보기 좋은 수로 (max의 200분의 1쯤 걸음)
function numSlide(r) {
  const i = $(`#mcard input[data-num][data-k="${r.dataset.numr}"]`); if (!i) return;
  const mx = +i.dataset.mx || 0, x = +r.value; let v = mx * x / 1000;
  if (x < 1000 && mx > 200) { const s = Math.pow(10, Math.max(0, Math.floor(Math.log10(mx)) - 2)); v = Math.round(v / s) * s; }
  numSet(r.dataset.numr, x >= 1000 ? mx : Math.round(v), 'r');
}
function numAdd(k, n) { const i = $(`#mcard input[data-num][data-k="${k}"]`); if (i) numSet(k, n === 'mx' ? +i.dataset.mx || 0 : numVal(i.value) + +n); }
// 셈 줄 [[이름, 값, 1이면 크게]] — 사건의 calc(s, d, vals)
function calcHTML(L) { return `<div class="calc-l">${(L || []).map(x => `<div${x[2] ? ' class="on"' : ''}><span>${U.esc(x[0])}</span><b>${U.esc(x[1])}</b></div>`).join('')}</div>`; }
function formCalc() { const el = $('#form-calc'), p = S && S.pending, ev = p && EVENTS[p.id]; if (!el || !ev || !ev.calc) return; try { el.innerHTML = calcHTML(ev.calc(S, p.d, formVals())); } catch (e) { console.error('셈 줄 오류', p.id, e); } }
function wonEq(i) { const e = i.parentNode.querySelector('.won-eq'), w = wonVal(i.value); if (e) e.textContent = w > 0 ? '= ' + fmtWon(w) : ''; }
function wonAdd(k, n) {
  const i = $(`#mcard input[data-k="${k}"]`); if (!i) return;
  let v = (parseFloat(String(i.value).replace(/[^0-9.]/g, '')) || 0) + n;
  const mx = i.dataset.wmax === '' ? Infinity : +i.dataset.wmax;
  v = Math.max(0, Math.min(mx, v));
  i.value = String(Math.round(v * 1e4) / 1e4); wonEq(i);
}
// 글자 적는 창에서 Enter = 확인. 한글을 적는 중(조합 중)에 누른 Enter는 조합이 끝난 뒤 확인한다. 두 번 눌리지 않게 0.4초 안의 Enter는 한 번만
function formEnter() {
  const now = Date.now();
  if (now - (UI.enterT || 0) < 400) return;
  const b = $('#mcard [data-submit]');
  if (!b || $('#modal').classList.contains('hidden')) return;
  UI.enterT = now; b.click();
}
function afterChoice() {
  $('#modal').classList.add('hidden');
  // v229: 다음 사건 창이 기다리고 있으면 성과 토스트를 띄우지 않고 모아 둔다. 마지막 창을 넘겼을 때 카드만 내린 어두운 화면 가운데에 한꺼번에 띄우고, 다 뜨면(또는 남은 줄 없이 눌러서 닫으면 · Esc) 이어 간다 (v176 · v230)
  const L = rtHold(S) ? null : rtTake(S);
  render();
  if (UI.ptoast) { toast(UI.ptoast, 'pt'); UI.ptoast = null; }
  if (L) { resToast(L, true, afterChoiceGo); return; }
  afterChoiceGo();
}
function afterChoiceGo() {
  if (S.ended) { showEnding(); return; }
  if (!S.uiOpen) dreamNow(S);
  if (S.pending) { showEvent(); return; }
  // 사건에서 '지원 창 열기' 같은 걸 골랐으면 그 창을 연다
  // v238: 'job:직업:탭' — 그 직업 창(none이면 무직 창)의 그 탭을 연다 (지원 알림의 '지원하러 가기'). 예전 세이브의 'applyact'(없앤 활동 지원 창)도 이리로
  // v242: 'coroom:사옥:방' — 방 창에서 연 사건을 마치면 그 방 창으로 돌아온다 (방이 없어졌으면 열지 않는다)
  if (S.uiOpen && /^apco:/.test(S.uiOpen)) { const k = S.uiOpen.slice(5); delete S.uiOpen; UI.apF = { job: '', ty: '', q: '', sz: '', now: false, dd: false }; UI.apCard = k; UI.apCt = 'h'; UI.apY = 0; UI.apjFrom = ''; openPanel('applyjob'); } // v365
  if (S.uiOpen && /^guidewish/.test(S.uiOpen)) { const m = S.uiOpen.split(':'); delete S.uiOpen; guideWishOpen(''); UI.gwRe = m[1] && EVENTS[m[1]] ? { id: m[1], k: m[2] || '' } : null; } // v365: 정하거나 취소하면 그 창으로 (고3 진로 점검 · 취직)
  if (S.uiOpen && /^coroom:/.test(S.uiOpen)) { const m = /^coroom:([^:]+):(.+)$/.exec(S.uiOpen); delete S.uiOpen; if (m) g2RoomOpen(m[1], m[2]); }
  if (S.uiOpen) { const k = S.uiOpen; delete S.uiOpen; const m = /^job:([^:]+):?(.*)$/.exec(k === 'applyact' ? `job:${aaHome(S)}:apply` : k); if (m) { UI.jobId = m[1]; UI.jobFrom = ''; UI.jobTab = m[2] || 'act'; openPanel('job'); } else openPanel(k); }
  startLoop();
}
// 팝업에서 고른 결과는 그 팝업에서 바로 보여 준다 (v88): 고른 것 · 그 결과로 생긴 기록(걸어온 길에도 그대로 남는다) · 확인
// 고를 게 둘 이상인 창과 글자를 적는 창만 (확인 하나뿐인 창은 그 창이 곧 결과다)
function logsAfter(s, L0) { const i = L0 ? s.log.lastIndexOf(L0) : -1; return s.log.slice(i + 1); }
function resPre(s) {
  CH_END = undefined;
  const p = s.pending, ev = p && EVENTS[p.id];
  if (!ev) return null;
  let title = '';
  try { title = typeof ev.title === 'function' ? ev.title(s, p.d) : ev.title; } catch (e) { }
  return { L0: s.log[s.log.length - 1], cat: evCat(ev, s, p.d), title, form: !!ev.form, noRes: ev.noRes || false, noToast: !!ev.noToast, resAll: !!ev.resAll, C: ev.form ? [] : evChoices(s) };
}
// v202: 고른 결과와 그사이 생긴 일을 나눈다. M: 고른 결과의 끝 기록 (game.js CH_END). 모르면 모두 고른 결과
//   다음에 뜰 창이 준비하며 남긴 기록(tk)은 그 창에서 보여 주니 빼고, 그사이 생긴 일에서는 일상 · 맡긴 일도 뺀다
function resSplit(s, L0, M) {
  const P = s.pending, tk = P && P.tok, i0 = L0 ? s.log.lastIndexOf(L0) + 1 : 0, im = M ? s.log.lastIndexOf(M) : -1;
  const ie = M === undefined || (M && im < i0 - 1) ? s.log.length : Math.max(i0, im + 1);
  const ok = x => !(tk && x.tk === tk);
  return { mine: s.log.slice(i0, ie).filter(ok), other: s.log.slice(ie).filter(x => ok(x) && x.k !== 'flavor' && !x.dl) };
}
// v202: 창에서 고른 결과는 결과 창 대신 화면 아래쪽 큰 토스트로 (다음 창이 바로 떠도 한동안 남는다).
//   그사이 따로 생긴 일(다른 그룹 성적 등)이 있으면 다음 창 '그사이 생긴 일'로 따로 보여 준다
//   확인 하나뿐인 창은 그 창이 곧 결과라 토스트는 없고, 그사이 생긴 일만. noRes 창은 예전처럼 아무것도 띄우지 않는다
function resAfter(pre, i) {
  const M = CH_END; CH_END = undefined;
  const unc = CH_UNC; CH_UNC = false;
  if (!pre || !S || S.ended || pre.noRes === true) return false;
  const { mine, other } = resSplit(S, pre.L0, M), one = !pre.form && pre.C.length < 2 && pre.noRes !== 'toast' && !unc;
  // noRes 'toast' (작품 기획 중 고르는 창): 제작 시작 창처럼 따로 그리는 창이 바로 뜨면 그 창이 결과를 보여 주니 생략
  const nx = S.pending && EVENTS[S.pending.id], c = pre.C[i];
  // v205: ev.noToast — 창 글을 되풀이할 뿐인 결과(데뷔조의 합이 맞기 시작했다 등)는 토스트를 띄우지 않는다 (기록에는 남는다)
  // v237: ev.resAll — 제안 창(inbox.js 'offer')은 고른 결과를 늘 알린다 (예전 메시지함에서 답했을 때처럼. '광고 모델이 되었다'처럼 잘됐다 · 안됐다 낱말이 없는 줄도)
  if (mine.length && !one && !pre.noToast && !(pre.noRes === 'toast' && nx && nx.card && nx.card !== 'plan-card')) ctoastShow({ cat: pre.cat, title: pre.title, pick: c ? c.t : '', L: mine, all: unc || pre.resAll });
  if (!other.length) return false;
  resShow({ cat: '방금 고른 것과 따로', title: '그사이 생긴 일', L: other, next: afterChoice });
  return true;
}
// ───── 고른 결과 토스트 (v202) ─────
// 화면 아래쪽 가운데에 크게. 한동안(글이 길수록 오래, 6~16초) 남고, 마우스를 올리면 멈춘다. ✕로 닫는다
// v235: 늘 화면 아래 가운데에 가로로 길게 뜬다 (패널 · 요약 창이 떠 있어도 같은 자리. v234에는 한가운데 · 패널이 떠 있으면 오른쪽 아래였는데, 패널을 닫으면 자리를 옮겨 다시 뜨는 것처럼 보였다)
//   글은 가운데 정렬이고 한 문장이 두 줄로 나뉘지 않는다 (ctLine: 문장마다 한 덩어리. 화면보다 긴 문장만 나뉜다). 스페이스바 · 엔터 · 눌러서 넘기고 Esc로 닫는다 (패널 · 요약 창이 떠 있을 때는 눌러서만)
// 떠 있는 동안 창(사건 · 결과 · 요약)은 토스트 위쪽으로 비켜 선다 (body.ct-on, --ct-h). 한꺼번에 3개까지, 넘치면 오래된 것부터
// v209: 결과 한 줄이 잘된 일(1)인지 · 안된 일(-1)인지 · 둘 다 아닌지(0). 0인 줄은 토스트로 띄우지 않는다 (멤버를 정했다 · 출자했다 같은 것)
const TONE_B = /받아들여지지 않았다|맞대결에서 밀렸다|그런 쪽으로 볼 수 없다|결혼은 생각하지 않는다|자리를 피했|떨어졌|불합격|탈락|거절|실패|혹평|손해|망했|해체|떠났|그만뒀|그만두었|잃었|식었|아쉬|실수(?! 없)|지쳐|논란|모자라|못 했|못했|빚을 내|빚 \d|폐업|문을 닫|쫓겨|불발|무산|하락|지쳤|다쳤|줄었|낮아졌|내려갔|싸늘|외면|비판|악플|헤어졌|이혼|💔|⚠️/;
const TONE_BS = /받아들여지지 않았다|떨어졌|불합격|탈락|거절|실패|혹평|손해|망했|해체|폐업|문을 닫|무산|불발|하지 못|못했|못 했|지쳐/;
const TONE_G = /친구가 되었다|일정에 넣었다|내 의견대로|더 주목받았다|같은 마음이었|사귀게 됐|오늘부터 1일|결혼했다|합격|뽑혔|발탁|성공|(?:^|[^0-9])1위|🏆|상을 받|돌파|매진|호평|대박|흥행|올랐|늘었|데뷔했|데뷔한다|데뷔하게 됐|데뷔가 확정|데뷔를 확정|데뷔 무대|화제가 됐|화제가 되|화제를 모|화제였|캐스팅됐|캐스팅되었|캐스팅이 확정|계약했|재계약을 하고|선정|칭찬|반응이 좋|터졌|인기를|이겼|우승|입상|승진|벌었|받아 줬|손잡았|제작을 시작했|\[새 특기|높아졌|좋아했|뜨거웠|박수|환호|등급 ↑/;
// 내가 고른 거절 · 그만둠(주어가 없는 문장: '입사 제안을 거절했다', '고백을 정중히 거절했다', '애니메이터 일을 그만뒀다')은 빼고 본다
//   남이 거절한 것('김도윤은 주연 제안을 거절했다')은 주어가 있어 그대로 실패
const TONE_N = /(?:제안|고백|부탁|요청|초대|섭외|의뢰|권유)[을를]\s*(?:정중히\s*|결국\s*)?거절했다|(?:일|활동|연재|방송|수업|아르바이트|알바)[을를]\s*그만(?:뒀|두었)다/;
function toneStrip(t) { return (t.match(/[^.!?]+[.!?]*/g) || [t]).filter(sn => { const m = sn.match(TONE_N); return !(m && !/[가-힣](?:은|는|이|가)\s/.test(sn.slice(0, m.index))); }).join(' '); }
// v215: 재능 · 특기가 오른 글('성실성 재능 +1' · '보컬 +2' · '[새 특기: 예능]')은 잘된 일로 친다 → 늘 토스트
const TONE_UP = new RegExp(`재능 \\+\\d|\\[새 특기|(?:${Object.values(SKILLS).map(x => x.n).join('|')}) \\+\\d`);
// 앨범 · 신곡 준비를 시작했다는 글은 결과가 아니라 토스트로 띄우지 않는다 (솔로 · 밴드 · 아이돌)
const TONE_SKIP = /컨셉으로 .{1,14} 준비를 시작했다|컨셉으로 기획했다/;
function logTone(x) {
  if (!x || x.k === 'flavor') return 0;
  if (x.k === 'good') return 1; // v209: 결과 기록(x.r)이라도 글로 성공 · 실패를 가린다
  if (x.k === 'bad' || x.k === 'warn') return -1;
  const t = toneStrip(String(x.x || '').replace(/<[^>]+>/g, '')), g = TONE_G.test(t) || TONE_UP.test(t), b = TONE_B.test(t);
  if (TONE_SKIP.test(t) && !TONE_UP.test(t)) return 0;
  return g && b ? (TONE_BS.test(t) ? -1 : 1) : g ? 1 : b ? -1 : 0;
}
// v219: 수치가 바뀐 결과('[팬 +300]')와 결과를 기다리게 된 지원은 잘됐다 · 안됐다 낱말이 없어도 토스트로 알린다
const TONE_SHOW = /\([^()]*(?:[+\-]\d|[↑↓])[^()]*\)|결과는 [^.]{0,14}(?:나온다|알 수 있다)/;
function ctoastShow(o) {
  if (S && S.ended) { CT_Q = []; return; } // v220: 인생이 끝난 뒤에는 토스트를 띄우지 않고, 모아 둔 것도 버린다
  // v214: o.all — 결과가 정해져 있지 않던 선택(확률을 굴린 선택)은 잘됐다 · 안됐다 낱말이 없는 줄도 띄운다 (일상 줄은 빼고)
  const L = (o.L || []).map(x => [x, logTone(x)]).filter(([x, tn]) => tn || (x.k !== 'flavor' && TONE_SHOW.test(String(x.x || '')) && !TONE_SKIP.test(String(x.x))) || (o.all && x.k !== 'flavor' && String(x.x || '').trim() && !TONE_SKIP.test(String(x.x))));
  if (!L.length) return; // v209: 잘됐다 · 안됐다가 없는 결과는 토스트를 띄우지 않는다
  // v219: 사건 창이 떠 있으면 모아 둔다. 창을 다 넘기면 한꺼번에 뜬다 (ctWatch). 창 위에 겹쳐 선택지를 가리지 않는다
  if (!o.now && ctBlocked()) { CT_Q.push(o); ctWatch(); return; }
  const nG = L.filter(([, tn]) => tn > 0).length, nB = L.filter(([, tn]) => tn < 0).length, tone = nB && !nG ? 'b' : nG && !nB ? 'g' : 'm';
  let box = $('#ctoast');
  if (!box) { box = document.createElement('div'); box.id = 'ctoast'; box.className = 'ctoast'; document.body.appendChild(box); }
  const e = document.createElement('div'), hd = [o.cat, o.title].filter(Boolean).filter((x, i, A) => A.indexOf(x) === i).join(' · ');
  e.className = 'ct-i ' + tone;
  e.innerHTML = `<button type="button" class="ct-x" aria-label="닫기">✕</button><div class="ct-h">${tone === 'g' ? '✅ ' : tone === 'b' ? '❌ ' : ''}${U.esc(hd || '방금 한 일')}</div>${o.pick ? `<div class="ct-pick">✔ ${U.esc(o.pick)}</div>` : ''}<div class="ct-b">${L.map(([x, tn]) => `<div class="ct-l ${tn > 0 ? 'g' : tn < 0 ? 'b' : ''}">${ctLine(x.x)}${x.sub ? `<span class="res-sub">${nl(x.sub)}</span>` : ''}</div>`).join('')}</div><div class="ct-k"><kbd>Space</kbd> 넘기기</div>`;
  const len = L.map(([x]) => x).reduce((a, x) => a + String(x.x || '').replace(/<[^>]+>/g, '').length, 0), ms = Math.min(9000, 3200 + len * 28); // v219: 떠 있는 시간을 줄였다 (예전 6~16초 → 3~9초)
  deIc(e); let tm = null; const go = () => { clearTimeout(tm); tm = setTimeout(() => ctOut(e), ms); };
  e.addEventListener('mouseenter', () => clearTimeout(tm)); e.addEventListener('mouseleave', go);
  e.querySelector('.ct-x').addEventListener('click', ev => { ev.stopPropagation(); clearTimeout(tm); ctOut(e); });
  e.addEventListener('click', () => { clearTimeout(tm); ctOut(e); });
  e._o = o; e._t = Date.now();
  box.appendChild(e);
  [...box.children].filter(c => !c.classList.contains('out')).slice(0, -4).forEach(ctOut);
  go(); ctFit(); ctWatch();
}
// v219: 토스트를 가리는 창 (사건 · 결과 카드 · 실시간 · 확인 · 한가운데 성과 알림). 요약 창과 패널은 가리지 않는다
let CT_Q = [], CT_TM = null;
// v234 · v235: ctOn: 떠 있는 토스트가 있는가 (사건 창 등에 가려 있지 않을 때). ctSkip: 떠 있는 것을 모두 넘긴다 (막 뜬 참 0.5초 안에 누른 것은 창을 넘기던 손이 한 번 더 누른 것으로 보고 넘기지 않는다)
// ctLine: 결과 글을 문장마다 한 덩어리(.ct-s)로 묶는다. 줄은 문장과 문장 사이, 문장과 괄호 값 사이에서만 바뀐다 ('1.5배'처럼 마침표 뒤에 빈칸이 없으면 나누지 않는다)
//   짝을 이루는 표시 글자(\u0001…\u0002 · \u0003…\u0004 · \u0005 · \u0006…\u0007)와 ( ) · [ ] 안에서는 나누지 않는다 (색 · 꼬리표가 깨지지 않게)
function ctLine(x) {
  const t = String(x || ''), P = []; let d = 0, a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if ('\u0001\u0003\u0005\u0006[('.includes(c)) d++;
    else if ('\u0002\u0004\u0007])'.includes(c)) d = Math.max(0, d - 1);
    else if (!d && '.!?'.includes(c)) {
      let j = i + 1; while (j < t.length && '.!?"\'”’」』'.includes(t[j])) j++;
      if (j >= t.length || /\s/.test(t[j])) { P.push(t.slice(a, j)); while (j < t.length && /\s/.test(t[j])) j++; a = j; i = j - 1; }
    }
  }
  if (a < t.length) P.push(t.slice(a));
  return (P.length ? P : [t]).map(p => `<span class="ct-s">${resLine(p.trim())}</span>`).join(' ');
}
function ctLive() { const b = $('#ctoast'); return b ? [...b.children].filter(c => !c.classList.contains('out')) : []; }
function ctOn() { return !!S && !S.ended && !$('#game-screen').classList.contains('hidden') && !ctBlocked() && !['#panel', '#turn'].some(q => { const e = $(q); return !!e && !e.classList.contains('hidden'); }) && ctLive().length > 0; } // 패널 · 요약 창이 떠 있을 때는 키를 받지 않는다 (그 창의 Enter · Esc가 먼저. 토스트는 눌러서 닫는다)
function ctSkip(now) { const L = ctLive(), t = Date.now(); if (!now && L.some(c => t - (c._t || 0) < 500)) return; L.forEach(ctOut); }
function ctBlocked() { return ['#modal', '#pop', '#live', '#confirm'].some(q => { const e = $(q); return !!e && !e.classList.contains('hidden'); }) || !!document.querySelector('.rt-ov:not(.hidden)'); }
// 0.25초마다 살핀다: 창이 뜨면 떠 있던 토스트를 내리고(뜬 지 2.5초가 안 된 것은 다시 모아 둔다), 창이 없으면 모아 둔 토스트를 한꺼번에 띄운다 (최근 4개)
function ctWatch() {
  if (CT_TM) return;
  CT_TM = setInterval(() => {
    const box = $('#ctoast'), live = box ? [...box.children].filter(c => !c.classList.contains('out')) : [];
    if (S && S.ended) CT_Q = [];
    if (ctBlocked()) { const young = live.filter(e => e._o && Date.now() - e._t < 2500).map(e => e._o); live.forEach(ctOut); if (young.length) CT_Q = young.concat(CT_Q); }
    else if (CT_Q.length) { const Q = CT_Q.slice(-4); CT_Q = []; for (const o of Q) ctoastShow(Object.assign({}, o, { now: 1 })); }
    if (!CT_Q.length && !(box && box.children.length)) { clearInterval(CT_TM); CT_TM = null; }
  }, 250);
}
function ctOut(e) { if (e.classList.contains('out')) return; e.classList.add('out'); setTimeout(() => { e.remove(); ctFit(); }, 360); }
function ctFit() { const b = $('#ctoast'), h = b ? [...b.children].filter(c => !c.classList.contains('out')).reduce((a, c) => a + c.offsetHeight + 8, 0) : 0; document.body.classList.toggle('ct-on', h > 0); document.documentElement.style.setProperty('--ct-h', h + 'px'); }
// 결과 한 줄: 새로 배운 특기는 눈에 띄게, [ ] 안의 바뀐 수치는 꼬리표로
function resLine(x) { return rich(x || '').replace(/\[새 특기: ([^\]<]+)\]/g, '<span class="res-new">🌱 새 특기 · $1</span>').replace(/\[([^\]<]+)\]/g, '<span class="res-chip">$1</span>'); }
function resItems(L) { return L.map(x => `<div class="res-i${x.k === 'flavor' ? ' flavor' : ''}">${logSp(x) ? `<div class="res-sp">${U.esc(logSp(x))}</div>` : ''}<div class="res-x">${resLine(x.x)}</div>${x.sub ? `<div class="res-sub">${nl(x.sub)}</div>` : ''}</div>`).join(''); }
function resShow(o) {
  const s = S;
  UI.res = o;
  render();
  const more = !!s.pending && !s.ended;
  const b = `${o.pick ? `<div class="res-pick">✔ ${U.esc(o.pick)}</div>` : ''}<div class="res-box">${resItems(o.L)}</div><div class="m-foot"><div class="m-stats">${statLine(s)}</div></div>`;
  $('#mcard').className = 'mcard dw res-card';
  $('#mcard').innerHTML = dwHTML({ who: o.who || '', cat: U.esc(o.cat || ''), ti: U.esc(o.title || '결과'), b, img: '', no: '', mid: '', go: `<button type="button" class="hw-bt go" data-resok>${more ? '다음' : '확인'}</button>`, one: 1 }); deIc($('#mcard'));
  $('#modal').classList.remove('hidden');
  
  const db = $('#mcard .dw-b'); if (db) db.scrollTop = 0;
}
function resOk() { const o = UI.res; UI.res = null; if (o && o.next) o.next(); }
// 창 안에서 누른 일 다음: 고를 일이 생겼으면 결과를 사건 창에서 먼저 보여 주고(다음 ▶) 그 사건으로, 아니면 아래쪽 토스트로 (v216)
function actDone(L0, title, onPend) {
  // 누른 일로 생긴 사건 중 고를 게 없는 것(방송 결과 등)은 창 없이 처리해서 결과에 같이 보여 준다
  const M = CH_END; CH_END = undefined;
  const actUnc = !!UI.actUnc; UI.actUnc = false;
  autoEvs(S); pullNow(S); save(S);
  const L = logsAfter(S, L0);
  if (S.ended) { closePanel(); stopLoop(); showEnding(); return; }
  if (S.pending) {
    if (onPend) onPend();
    closePanel(); stopLoop();
    // v202: 누른 일의 결과는 아래쪽 토스트로, 그사이 생긴 일은 다음 창 '그사이 생긴 일'로 (resAfter와 같다)
    const { mine, other } = resSplit(S, L0, M);
    if (mine.length) ctoastShow({ title: title || '방금 한 일', L: mine, all: actUnc });
    if (other.length) resShow({ cat: '방금 한 것과 따로', title: '그사이 생긴 일', L: other, next: showEvent }); else showEvent();
    return;
  }
  // v216: 창 아래에 붙던 '방금 한 일' 띠 대신 아래쪽 토스트로 (창은 그대로 둔다)
  if (UI.overlay) { if (L.length) ctoastShow({ title: title || '방금 한 일', L, all: true }); renderPanel(); }
  render();
}
// 이어 할 자녀 카드: 재능 수치와 특기를 바로 보여 준다
function heirCard(s, k, noBtn) {
  const ml = typeof milTx === 'function' ? milTx(s, k) : ''; // v441
  const wk = typeof tcKnNow === 'function' ? tcKnNow(s, k.id) : ''; // v440: 이어 하면 그 일로 시작한다
  const kr = kidRec(s, k.id), hs = kr && kr.hs; // v463: 다니는 고등학교 · 꿈
  const gf = gifts(k).filter(x => x !== 'looks' && x !== 'star').map(x => TALENT_BY[x].n);
  const sk = learnedSkills(k).sort((a, b) => lv(k, b) - lv(k, a)).slice(0, 4).map(x => `${SKILLS[x].n} ${lvi(k, x)}`).join(' · ') || '아직 배운 특기가 없다';
  const tal = talSorted(k).map(t => `<div><div class="row"><span>${t.n}</span><b>${k.tal[t.id]}</b></div>${bar(k.tal[t.id], 100, 'tal')}</div>`).join('');
  return `<div class="heir-card"><div class="hc-h"><b>${U.esc(k.name)}</b><span class="muted">${kidAge(s, k)}세 · ${k.g === '여' ? '딸' : '아들'} · ${TRAIT_BY[k.trait].n}</span></div><div class="hc-g">뛰어난 재능: <b>${gf.length ? gf.join(' · ') : '고르게 평범함'}</b></div><div class="tal-grid tal-col" style="grid-template-rows:repeat(${Math.ceil(TALENTS_SHOWN.length / 2)}, auto)">${tal}</div><div class="hc-sk">특기: ${U.esc(sk)}</div>${wk || heirNow(s, k) ? `<div class="hc-sk">지금 하는 일: ${U.esc(wk || heirNow(s, k))}</div>` : ''}${unRow(s, k).map(u => `<div class="hc-sk">${u[0]}: ${U.esc(u[1])}</div>`).join('')}${(z => z ? `<div class="hc-sk">물려받을 주식: ${U.esc(z)}</div>` : '')(shHeirTx(s, k)) /* v492 */}${kr ? `<div class="hc-sk">꿈: ${U.esc(kidDrN(kr.k))}</div>` : ''}${hs ? `<div class="hc-sk">학교: ${srHsLine(s, hs)}</div>` : ''}${ml ? `<div class="hc-sk">병역: ${U.esc(ml)}</div>` : ''}${noBtn ? '' : `<button class="btn primary" data-heir="${k.id}">${U.esc(josa(k.name, '으로'))} 이어 하기</button>`}</div>`;
}
// 인생 결산: 숫자 카드, 마지막 이야기, 받은 상, 대표작, 걸어온 길(나이별), 자녀로 이어 하기
// 엔딩 칭호 옆: '장래희망은 가수가 되는 것이었다' (장래희망 발표를 안 했으면 없음)
function dreamLine(s) {
  const d = s.flags.dream;
  if (!d) return '';
  return d === '없음' ? '장래희망은 없었다' : `장래희망은 ${josa(d, '이가')} 되는 것이었다`;
}
// ───── 인생 결산 창 (12-5) ─────
// 모양은 '사진 무대' 하나로 정했다 (v150, 사용자 결정): 사용자가 만든 무대 그림(img/ending/stage.webp)을 머리에 깔고, 아래는 무대 바닥에서 이어지는 어두운 바탕에 금빛 글씨
// 그래프 자료: 해마다 기록이 있으면 그것, 없으면(예전 세이브) 작품 수입으로 번 돈만 어림한다
function endYears(s) {
  // 팬도 번 돈도 없던 어린 시절은 그래프에서 뺀다 (처음 무언가 생기기 바로 전 해부터)
  if ((s.yr || []).length >= 2) { let L = s.yr.map(([y, f, e]) => ({ y, f, e })); const i0 = L.findIndex(x => x.f > 0 || x.e > 0); L = L.slice(Math.max(0, (i0 < 0 ? L.length - 2 : i0) - 1)); if (L.length >= 2) return { L, fans: true }; }
  const by = {}; for (const w of s.works) if (w.y) by[w.y] = (by[w.y] || 0) + (w.pay || 0);
  const ys = Object.keys(by).map(Number).sort((a, b) => a - b);
  if (ys.length < 2) return null;
  let acc = 0; const L = [];
  for (let y = ys[0]; y <= ys[ys.length - 1]; y++) { acc += by[y] || 0; L.push({ y, f: 0, e: acc }); }
  return { L, fans: false };
}
// 숫자 칸에 들어갈 짧은 돈 (225억 8,347만 원 → 225.8억 원)
function endWon(v, p) { v = Math.round((v || 0) * (p > 0 ? p : PX)); // v257: 물가 (p를 주면 그 지수로)
  return v >= 1e12 ? `${(v / 1e12).toFixed(1)}조 원` : v >= 1e8 ? `${(v / 1e8).toFixed(1)}억 원` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만 원` : `${v.toLocaleString()}원`; }
function endGraphHTML(s) {
  const D = endYears(s);
  if (!D) return '';
  const L = D.L, W = 600, H = 170, px = 8, py = 14, n = L.length, mf = Math.max(1, ...L.map(x => x.f)), me2 = Math.max(1, ...L.map(x => x.e));
  const X = i => px + (W - px * 2) * (n === 1 ? 0.5 : i / (n - 1)), Y = (v, m) => H - py - (H - py * 2) * (v / m);
  const line = (k, m) => L.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x[k], m).toFixed(1)}`).join(' ');
  const area = (k, m) => `${line(k, m)} L${X(n - 1).toFixed(1)} ${H - py} L${X(0).toFixed(1)} ${H - py} Z`;
  const aw = {}; for (const a of s.awards) aw[a.y] = (aw[a.y] || 0) + 1;
  const stars = L.map((x, i) => aw[x.y] ? `<text x="${X(i).toFixed(1)}" y="${H - 1}" class="eg-star" text-anchor="middle">★</text>` : '').join('');
  const ticks = L.map((x, i) => i === 0 || i === n - 1 || (x.y % 10 === 0 && i >= 4 && i <= n - 5) ? `<text x="${X(i).toFixed(1)}" y="11" class="eg-y" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${x.y}</text>` : '').join('');
  return `<section class="en-sec en-graph"><h3>📈 해마다</h3><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="eg">${ticks}`
    + `<path d="${area('e', me2)}" class="eg-ea"/><path d="${line('e', me2)}" class="eg-e"/>` + (D.fans ? `<path d="${line('f', mf)}" class="eg-f"/>` : '') + stars + `</svg>`
    + `<div class="eg-lg">${D.fans ? `<span class="f">팬 (가장 많을 때 ${fmtFans(Math.max(mf, (s.peak && s.peak.fans) || 0))})</span>` : ''}<span class="e">번 돈 (모두 ${endWon(me2)})</span>${Object.keys(aw).length ? '<span class="s">★ 상을 받은 해</span>' : ''}${D.fans ? '' : '<span class="n">팬 기록은 이번 버전부터 남아요</span>'}</div></section>`;
}
// 인연: 가장 가까웠던 사람들 (가족 · 연인 · 친구 · 동료)과 업계의 라이벌 · 단짝
function endBonds(s) {
  const P = Object.values(s.people).filter(x => x && x.id !== s.me && x.name && (x.aff || 0) >= 55 && x.rel).sort((a, b) => (b.aff || 0) - (a.aff || 0)).slice(0, 5).map(x => ({ n: x.name, r: x.rel, k: 'p' }));
  const N = (s.npc && s.npc.L || []).filter(n => n.rk === 'rival' || n.rk === 'pal').sort((a, b) => Math.abs(b.r || 0) - Math.abs(a.r || 0)).slice(0, 2).map(n => ({ n: n.n, r: n.rk === 'rival' ? '라이벌' : '단짝', k: n.rk }));
  return P.concat(N);
}
function showEnding(preview) {
  stopLoop();
  const s = S;
  if (!s) return;
  // 미리 보기: 지금 은퇴한다면 (끝내지 않고 모양만 본다)
  if (preview === true && !s.ended) UI.endPrev = { kind: 'retire', retireAge: age(s), deathAge: 0, title: endTitle(s), last: endLastLine(s, 'retire'), lines: [], preview: 1 };
  else if (preview !== 'keep') UI.endPrev = null;
  const ep = s.ended || UI.endPrev;
  if (!ep) return;
  const p = me(s), M = endMain(s), handoff = ep.kind === 'handoff', pv = !!ep.preview;
  // 아이가 태어나자마자 넘어간 경우에는 그 아이로만 이어 할 수 있다
  const heirs = ep.heir ? kids(s).filter(k => k.id === ep.heir) : kids(s);
  const jobs = new Set((s.careerLog || []).map(c => c.id).concat(Object.keys(s.carOn || {}))).size;
  const title = ep.title || (pv ? endTitle(s) : ''), last = ep.last != null ? ep.last : '';
  const sub = [M && ep.kind !== 'fail' ? `${M.ic} ${M.n}${CAREERS[M.id].title && CAREERS[M.id].title(s, s.tracks[M.id]) ? ' · ' + CAREERS[M.id].title(s, s.tracks[M.id]) : ''}` : '', dreamLine(s)].filter(Boolean).join(' / ');
  const years = pv ? `${s.birthYear}년생 · 지금 ${age(s)}세 (지금 은퇴한다면)` : `${s.birthYear}년생 · ${handoff ? `${ep.retireAge}세에 아이에게 넘김` : `${ep.retireAge}세 ${ep.kind === 'fail' ? '꿈을 접음' : '은퇴'} · ${ep.deathAge}세에 세상을 떠남`}`;
  const badges = endBadges(s);
  let h = `<div class="en en-cur cv-P th-${ep.kind === 'fail' ? 'none' : M ? M.cat : 'none'} k-${ep.kind}">`;
  h += `<header class="en-hero"><div class="en-kicker">${handoff ? '이야기를 넘기며' : '인생 결산'}</div><div class="en-name">${U.esc(p.name)}</div><div class="en-title">${U.esc(title)}</div>${sub ? `<div class="en-sub">${U.esc(sub)}</div>` : ''}<div class="en-years">${years}</div>`
    + (badges.length ? `<div class="en-badges">${badges.map(([ic, n]) => `<span>${ic} ${n}</span>`).join('')}</div>` : '') + (last ? `<div class="en-last">${U.esc(last)}</div>` : '') + `</header>`;
  h += `<div class="en-body"><div class="en-col1">`;
  const tiles = [['👥', '가장 많을 때 팬', fmtFans(s.peak.fans)], ['💰', '업계에서 번 돈', endWon(s.earned)], ['🏆', '받은 상', `${s.awards.length}개`], ['🎬', '작품', `${s.works.length}개`], ['💼', '해 본 일', `${jobs}가지`], ['👶', '자녀', `${kids(s).length}명`]].concat(shMine(s) > 0 ? (L => [['📈', '회사 주식', endWon(shMine(s))], ['🏢', L.length > 1 ? `「${U.esc(L[0][0])}」 지분율` : '내 지분율', shPcT(L[0][3])], ['💵', '받은 월급 · 배당', endWon((coT(s).out || 0) + (s.shOut || 0))]])(shMineL(s).sort((a, b) => b[2] - a[2])) : []); // v488 · v499: 세계 회사의 주식도 (여럿이면 가장 값이 큰 곳)
  h += `<section class="en-nums">${tiles.map(([ic, k, v]) => `<div class="en-n"><i>${ic}</i><b>${v}</b><span>${k}</span></div>`).join('')}</section>`;
  if (handoff && heirs.length) h += `<section class="en-sec"><h3>이어 받을 아이</h3><div class="heirs">${heirs.map(k => heirCard(s, k)).join('')}</div></section>`;
  h += endGraphHTML(s);
  const best = bestWorks(s); // v233: 피처링은 뺀다
  if (best.length) h += `<section class="en-sec"><h3>🎬 대표작</h3><div class="en-works">${best.map((w, i) => `<div class="en-w${i === 0 ? ' top' : ''}"><div class="en-w-r">${i + 1}</div><div class="en-w-t">「${U.esc(w.title)}」</div><div class="en-w-s">${w.y}년 · ${U.esc(w.type)}${w.by ? ' · ' + U.esc(w.by) : ''}</div>${w.note ? `<div class="en-w-n">${U.esc(w.note)}</div>` : ''}</div>`).join('')}</div></section>`;
  const bonds = endBonds(s);
  if (bonds.length) h += `<section class="en-sec"><h3>🤝 인연</h3><div class="en-bonds">${bonds.map(b => `<div class="en-b ${b.k}"><i style="background:hsl(${hashN(b.n) % 360} 50% 62%)">${U.esc(b.n.slice(0, 1))}</i><div><b>${U.esc(b.n)}</b><span>${U.esc(b.r)}</span></div></div>`).join('')}</div></section>`;
  // v212: 자녀 박스 — 인연 바로 아래 (예전엔 맨 아래 '자녀로 이어 하기')
  if (!handoff && heirs.length && !pv) h += `<section class="en-sec"><h3>👶 자녀</h3><div class="heirs">${heirs.map(k => heirCard(s, k)).join('')}</div></section>`;
  h += `</div><div class="en-col2">`;
  if (s.awards.length) h += `<section class="en-sec"><h3>🏆 받은 상 ${s.awards.length}개</h3><div class="en-shelf">${s.awards.map(a => `<div class="en-tr"><i>🏆</i><b>${a.y}</b><span>${U.esc(a.n)}</span></div>`).join('')}</div></section>`;
  if (s.ms.length) h += `<section class="en-sec"><h3>📜 걸어온 길</h3><div class="en-tl">${s.ms.map(m => { const x = msText(m), stripped = x.replace(/^\d+세에 /, ''); return `<div class="en-t"><b>${stripped === x && /^(\d{4}년|타고난)/.test(x) ? 0 : m.a}</b><span>${U.esc(stripped)}</span></div>`; }).join('')}</div></section>`;
  h += `</div></div>`;
  h += `</div>`;
  h += pv ? `<div class="choices end-btns"><button class="btn primary" data-endclose>닫기</button></div>`
    : `<div class="choices end-btns"><button class="btn primary" id="end-new">다시 태어나기</button><button class="btn" id="end-title">첫 화면으로</button><button class="btn ghost" data-endclose>기록 더 보기</button></div>`;
  $('#mcard').className = 'mcard ending'
  $('#mcard').innerHTML = h; deIc($('#mcard'));
  $('#modal').classList.remove('hidden');
  $('#modal').scrollTop = 0;
  render();
}

// ───── 패널 ─────
// v194: 인간관계 창은 다시 열어도 저번에 펼치고 접은 그대로 (UI.pplOpen을 지우지 않는다). 스크롤만 맨 위로 (top0)
function openPanel(kind) { if (!S && kind !== 'hall' && kind !== 'pastecode' && kind !== 'bak') return; if (kind === 'people') UI.pplTab = '0'; UI.overlay = kind; renderPanel(); $('#panel').classList.remove('hidden'); apPlace(); const top0 = () => { $('#pcard').scrollTop = 0; $('#panel').scrollTop = 0; }; top0(); requestAnimationFrame(top0); }
function closePanel() { $('#panel').classList.add('hidden'); UI.overlay = null; UI.srAp = false; UI.apCard = null; UI.apjFrom = null; UI.dictFrom = null; UI.skFrom = null; UI.pickNew = null; UI.aaNew = null; UI.skDrop = false; UI.pickSlot = null; if (S) render(); }
// 행동 버튼 한 줄. 버튼이 누를 일은 UI.acts(창) 또는 UI.lacts(오른쪽 생활 카드)에 모아 둔다
function actRow(a) {
  const reg = UI.rowReg || UI.acts, at = UI.rowReg ? 'lact' : 'act';
  //   v386: o.sel — 버튼 대신 고르는 칸 (data-{o.sel}=o.id · o.L [[값, 글]] · o.cur 지금 값) — 캐스팅 디렉터 담당 분야
  const btn = (o, cls) => o.sel ? `<select class="btn sm co-fd" data-${o.sel}="${U.esc(o.id)}" ${o.ok === false ? 'disabled' : ''}>${o.L.map(([v, n]) => `<option value="${U.esc(v)}" ${v === o.cur ? 'selected' : ''}>${U.esc(n)}</option>`).join('')}</select>` : `<button class="btn sm ${cls}" data-${at}="${reg.push(o) - 1}" ${o.ok ? '' : 'disabled'}>${U.esc(o.btn || (o.danger ? '실행' : '하기'))}</button>`;
  const head = `<div class="a-t">${a.emo ? a.emo + ' ' : ''}${U.esc(a.t)}${a.tag ? `<span class="tag">${a.tag}</span>` : ''}${a.ntag ? `<span class="tag neg">${U.esc(a.ntag)}</span>` : ''}</div>`; // v387: ntag — 빨간 꼬리표 (업무 과중)
  // 생활 창처럼 돈(price)·효과(eff)·덧붙임(note)을 나눠 둔 줄: 돈을 가장 크게, 효과는 보통, 덧붙임은 작게
  const body = o => o.price || o.eff || o.note ? `${o.price ? `<div class="lr-price">${U.esc(o.price)}</div>` : ''}${o.eff ? `<div class="lr-eff">${U.esc(o.eff)}</div>` : ''}${o.note ? `<div class="lr-note">${U.esc(o.note)}</div>` : ''}` : (o.h ? `<div class="a-h">${potH(U.esc(o.h))}</div>` : '');
  const lr = a.price || a.eff ? ' lrow' : '';
  // 사람 줄 (v177): a.who가 있으면 왼쪽을 배너로 (누르면 그 사람 정보 창), a.ppl은 줄 아래에 사람 칩
  const wx = a.who && S.people[a.who], wc = wx ? ' act-who' : '';
  const ppl = a.ppl && a.ppl.length ? `<div class="a-ppl">${a.ppl.map(p => S.people[p.id || p] ? pchipHTML(S.people[p.id || p], p.lab) : '').join('')}</div>` : '';
  const left = why => wx ? `<button type="button" class="pbn-in" data-pinfo="${wx.id}">${pAvHTML(wx)}<span class="pbn-b">${head}${body(a)}${why}</span><span class="pbn-go">정보 ›</span></button>` : `<div>${head}${body(a)}${why}${ppl}</div>`;
  // 한 칸에 설명 줄마다 버튼 하나 (장비: 지금 효과 + 처분하기 / 업그레이드)
  if (a.lines) return `<div class="act act-lines${a.lines.some(o => o.price || o.eff) ? ' lrow' : ''}">${head}${a.lines.map(o => `<div class="act-line"><div class="al-txt">${body(o)}${o.run && !o.ok && o.why ? `<div class="a-why">${U.esc(o.why)}</div>` : ''}</div>${o.run ? btn(o, o.danger ? 'danger' : 'primary') : ''}</div>`).join('')}</div>`;
  // 여러 단계 중에서 고르는 줄 (자녀 교육비 없음·약간·보통·많이): 고른 단계가 진하게 보인다. 아이를 고르는 상자가 있으면 그 아래에 둔다
  if (a.opts) {
    const btns = a.opts.map(o => btn(o, o.on ? 'primary' : '')).join('');
    if (a.kidSel) return `<div class="act act-kid${lr}">${head}${body(a)}<div class="kid-sel"><select data-kidedu>${a.kidSel.ks.map(k => `<option value="${k.id}" ${k.id === a.kidSel.cur ? 'selected' : ''}>${U.esc(k.n)}</option>`).join('')}</select><div class="act-opts">${btns}</div></div></div>`;
    return `<div class="act${lr}${wc}${a.cls ? ' ' + a.cls : ''}">${left(a.why ? `<div class="a-why">${U.esc(a.why)}</div>` : '')}<div class="act-opts">${btns}</div></div>`;
  }
  return `<div class="act${lr}${wc}${a.cls ? ' ' + a.cls : ''}">${left(!a.ok && a.why ? `<div class="a-why">${U.esc(a.why)}</div>` : '')}${a.noBtn ? '' : btn(a, a.danger ? 'danger' : 'primary')}</div>`;
}
function renderPanel() {
  const k = UI.overlay;
  UI.acts = [];
  let h = `<button class="m-close" data-close>✕</button>`;
  const P = { lifelog: panelLifelog, soon: panelSoon, job: panelJob, lifesec: panelLifeSec, money: panelMoney, trk: panelTrk, kid: panelKid, applyjob: panelApplyJob, guidewish: panelGuideWish, pastecode: panelPasteCode, profile: panelProfile, me: panelProfile, family: panelFamily, love: panelLove, career: panelCareer, people: panelPeople, life: panelLife, menu: panelMenu, hall: panelHall, help: panelHelp, pick: panelPick };
  if (P[k]) h += P[k]();
  else if (typeof window['panel_' + k] === 'function') h += window['panel_' + k]();
  $('#pcard').classList.toggle('wide', k === 'company' || k === 'group' || k === 'hsapp' || k === 'schtt' || (k === 'job' && (UI.jobId === 'school' || UI.jobId === 'schown' /* v436 */ || UI.jobId === 'teacher' && tcPrMe(S)))); // 회사 창은 넓게 (v131) · v308 고등학교 지원서도
  $('#pcard').classList.toggle('hsa', k === 'hsapp' || k === 'schtt' /* v426 */ || (k === 'job' && (UI.jobId === 'school' || UI.jobId === 'schown' || UI.jobId === 'teacher' && tcPrMe(S) /* v427 */))); // v309: 학교 창도 넓게
  // v205: 메뉴 · 세이브 코드 창은 작게 그대로 (v288: 백업 창도)
  $('#pcard').classList.toggle('p-small', k === 'menu' || k === 'pastecode' || k === 'bak');
  // v242: 방 창 · 증축 창은 대표 화면 모양 (.g2w — 무대와 같은 배율로 뜬다)
  for (const [c, on] of [['g2w', k === 'coroom' || k === 'cobuild'], ['rw', k === 'coroom'], ['bw', k === 'cobuild']]) $('#pcard').classList.toggle(c, on);
  $('#panel').classList.toggle('top', panelTop(k));
  $('#pcard').innerHTML = h; deIc($('#pcard'));
  apPlace();
  if (k === 'coroom') g2PaintIn('#pcard');
  if (k === 'pick') { const q = $('#pick-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
}
// 위쪽에 붙는 창 (v183): 탭 · 펼치기 · 찾기 · 행동 결과 띠로 높이가 바뀌는 창은 가운데 정렬이면 누를 때마다 위치가 튄다.
// 안에서 높이가 안 바뀌는 창(메뉴 · 도움말 · 세이브 코드 · 프로필 · 가족 · 백업)만 가운데에 두고, 나머지는 위쪽에 붙인다
const PANEL_MID = new Set(['menu', 'help', 'pastecode', 'soon', 'family', 'bak']);
function panelTop(k) { return !(PANEL_MID.has(k) || ((k === 'profile' || k === 'me') && ['born', 'fam'].includes(UI.pfTab))); }
// 일정 칸 고르기: 검색과 설명
function panelPick() {
  const s = S, p = me(s), i = UI.pickSlot, sl = s.slots[i];
  const q = UI.pickQ.trim();
  let h = `<h2>${i + 1}번 칸에서 할 일</h2><input id="pick-q" class="search" placeholder="찾기 (예: 보컬, 쉬기)" value="${U.esc(UI.pickQ)}">`;
  // 같은 직업 활동은 한 칸만: 다른 칸이 이미 넣은 직업 활동은 목록에서 뺀다
  const ids = availableActs(s).filter(id => !id.startsWith('c_'));
  const groups = {};
  for (const id of ids) {
    const a = actInfo(id);
    const desc = a.skill ? `${SKILLS[a.skill].n} ${lvi(p, a.skill)}레벨${a.les ? (lesOK(p, a.skill) ? ` · 학원: ${a.les.n} 월 ${fmtWon(lesCost(p, a.skill) * 1e4)}` : lesOK(p, a.skill, 2) ? ` · 학원: 명문 ${a.les.n} 월 ${fmtWon(lesCost(p, a.skill, 2) * 1e4)}` : ' · 학원에서 배울 수준을 넘어섰다') : ' · 학원 없음'}` : a.trk ? (careerSkill(s, a.trk) || a.d || '') : (a.d || '');
    if (q && !(a.n + desc + (a.g || '')).includes(q)) continue;
    const g = a.trk ? '직업 활동' : a.skill ? `특기 연습 · ${a.g}` : '생활';
    (groups[g] = groups[g] || []).push({ id, a, desc });
  }
  const order = Object.keys(groups).sort((x, y) => (x === '직업 활동' ? -1 : y === '직업 활동' ? 1 : x === '생활' ? 1 : y === '생활' ? -1 : 0));
  for (const g of order) {
    h += `<div class="sec-h">${g}</div>`;
    for (const { id, a, desc } of groups[g]) h += `<button class="pick ${sl.act === id ? 'on' : ''}" data-pickact="${id}"><span class="ic">${a.ic}</span><span><div class="t">${U.esc(a.n)}</div><div class="h">${U.esc(desc)}${a.eff ? ' · ' + (a.skill && skCapNear(p, a.skill) ? [['더 이상 잘 오르지 않는다', '']].concat(a.eff.slice(1)) : a.eff).map(([n, v]) => v ? `${n} ${v}` : n).join(', ') : ''}</div></span></button>`;
  }
  if (!order.length) h += `<div class="empty">찾는 활동이 없다.</div>`;
  if (!learnedSkills(p).length) h += `<p class="hint">아직 배운 특기가 없어서 연습할 수 있는 게 없다. 특기는 살면서 만나는 선택지로 처음 배운다.</p>`;
  return h;
}
// 활동명 (v162): 직업 창 정보 탭 맨 위 한 줄. 내가 직접 정한 이름만 '바꾸기'를 누를 수 있다
function snRowHTML(s, id) {
  const tr = s.tracks[id];
  if (!tr || !tr.sn) return '';
  const sn = tr.sn, self = snSelf(s, id);
  return actRow({ t: '🪪 활동명', h: `지금 '${sn.sur + sn.given}'${sn.nick ? ` · 애칭 '${sn.nick}'` : ''}`, ok: self && !s.pending, why: self ? '지금은 바꿀 수 없다' : '회사가 정해 준 이름이라 바꿀 수 없다', btn: '바꾸기', run: s => { fireEvent(s, 'stage_rename', { trk: id }); return ''; } });
}
// 지원할 수 있는 곳은 합격 가능성이 높은 것부터 (피드백 29). 지금 지원할 수 없는 곳은 그 아래에 원래 차례대로
// 합격 가능성: 그 줄 설명에 적힌 'N%' 중 가장 높은 것 (파트·종류가 여럿이면 가장 잘 붙을 것). 시험 없이 바로 시작하는 곳은 100%
function apP(s, a) {
  if (a.p) return a.p(s);
  const h = (a.h ? a.h(s) : '').replace(/(수익의|몫) \d+%/g, ''), m = h.match(/\d+(?=%)/g);
  return m ? Math.max(...m.map(Number)) / 100 : 1;
}
// v362: 구직활동에 보이는 것 — 지금 지원할 수 있는 곳 + 그 달이 아니라서 (또는 이달 다른 곳에 지원해서) 닫힌 공개 오디션 (game.js gateApplies ok0)
//   v364: 닫힌 공채 (ok0) · 다시 지원할 날만 남은 수시 (okWait — game.js gateApplies cdk)도
function apVis(s, a) { return !!(a.un && a.show(s) && (a.un(s) || gongOpen(s, a) && !s.army && !s.hiatus)) /* v507: 학교는 지원한 곳 · 두 곳을 채워 잠긴 곳도 */ || !!a.ok(s) || !!(a.ok0 && a.ok0(s)) || !!(a.okWait && a.okWait(s)); }
// 지금 지원할 수 있는지 (구직활동 화면) — 예약 취소 때문에 남긴 자리 (나이 · 학위 단계처럼 보이기 조건 show가 안 맞게 된 것)는 지원하지 못한다 (켄고 검수 v364)
function apOk(s, a) { return (!a.show || !!a.show(s)) && !!a.ok(s); }
function apSorted(s, L) {
  const ok = L.filter(a => apOk(s, a)), no = L.filter(a => !apOk(s, a));
  return ok.map((a, i) => [a, apP(s, a), i]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(x => x[0]).concat(no);
}
// ───── v363: 구직활동을 회사 검색창처럼 (기획-v363.md) ─────
// 사용자 (2026-12-16): "구직활동 탭을 검색창처럼 회사 유형별로 탭 분리+검색 및 필터링 기능 추가+직업별 삭제+예약은 회사 창 내에서(구직활동에서 들어갔을 때 맨 처음으로 나오는 탭으로 '구인활동'을 추가해주고, 오디션과 다른 구인방식(마케터 공채 등)을 따로따로 써놓은 다음 예약 가능하도록 …)"
//   · "탭 위에 드롭다운 형태로 직업 필터를 넣어주되 30개 넘게 한 번에 보여주면 좀 힘드니까 분야별로 나눠서 보여줘"
//   · "윗줄의 '전체'는 지워주고 아랫줄의 '지금 지원 가능' 오른쪽으로는 싹 지워줘. 아랫줄의 맨 왼쪽 '전체'는 지우면 안 된다"
// 지원 하나 (jobApplies의 한 줄)는 회사 하나 (열쇠)에 붙는다: 검색 창 열쇠 ('ag:' · 'prod:' · 'ani:' · 'tu:' · 'dist:')가 있으면 그것,
//   없으면 'n:종류:이름' (대학 · 웹 플랫폼 등) · 'direct:행동' (회사 없이 종류 바로 아래 — 개그맨 공채 · 교수) · 'free:행동' (무소속)
// UI.apF (화면에서만 — 저장 안 함): job 직업 (a.g, ''는 전체) · ty 회사 종류 탭 · q 찾을 이름 · sz 크기 ('' 전체) · now 지금 지원 가능만 · dd 직업 목록 펼침
// UI.apCard: 구직활동에서 연 회사 열쇠 (회사 창 — UI.apCt 'h' 구인활동 · 'c' 회사 · 'f' 재정) · UI.apY 목록 위치
function apF() { return UI.apF = UI.apF || { job: '', ty: '', q: '', sz: '', now: false, dd: false }; }
function apKey(a, c) {
  if (c.free) return 'free:' + a.id;
  const k = a.coKey != null ? String(a.coKey) : '';
  if (k) {
    if (AG[k]) return 'ag:' + k;
    const m = k.match(/^(prod|ani|tu|vo|uni)\.(\d+)$/); // v364: 대학 (uni.N → 'uni:N' — 공채 예약 열쇠와 같게)
    if (m && m[1] === 'vo') { const x = VO_BCS[+m[2]]; if (x && x.id != null && DIST[x.id]) return 'dist:' + x.id; }
    else if (m) return m[1] + ':' + m[2];
  }
  const o = a.co || a.aud;
  if (o && o.id != null && AG[o.id] && AG[o.id].n === o.n) return 'ag:' + o.id;
  if (a.sch) return 'sch:' + a.sch; // v411: 학교 (teacher.js)
  const m2 = a.id.match(/^(pin|anr|tr|marketer|acttrainer|headhunter)_(.+)$/);
  if (m2 && AG[m2[2]]) return 'ag:' + m2[2];
  if (c.co) { const g = AGENCIES.find(x => x.n === c.co && !x.off); return g ? 'ag:' + g.id : 'n:' + c.ty + ':' + c.co; } // 이름만 아는 기획사 (밴드 데모 등)도 같은 카드에
  return 'direct:' + a.id;
}
// 지금 구직활동에 보이는 것 (apVis) 하나하나: [행동, { ty, co, pos, spec, tier, free, k 열쇠, tab 탭 }]
function apItems(s) {
  const R = [];
  const bk = new Set((s.apBook || []).map(b => b.id)); // 예약한 자리는 지금 조건이 안 맞아도 남긴다 (예약한 달 전에 취소할 수 있게 — 켄고 검수)
  const L = jobApplies(s); for (const id of bk) if (!L.some(a => a.id === id)) { const a = JOB_APPLY.find(x => x.id === id); if (a && (!a.co || !a.co.off)) L.push(a); } // v364: 예약 뒤 조건이 바뀌어 안 보이게 된 자리도 (예약 취소 — 켄고 기획)
  for (const a of L) { if (!apVis(s, a) && !bk.has(a.id)) continue; const c = apCoOf(a); c.k = apKey(a, c); c.tab = c.free ? 'free' : c.ty; const g = /^ag:/.test(c.k) && AG[c.k.slice(3)]; if (g) { if (!c.tier && !apSize(s, a)) c.tier = g.tier; if (!c.spec) c.spec = g.con || ''; } R.push([a, c]); } // 크기는 지원 줄 것이 먼저 (커진 MCN — mcnTierOf)
  return R;
}
const AP_FREE_TY = ['free', '🧑', '무소속'];
function apTyOf(t) { return t === 'free' ? AP_FREE_TY : AP_CO_TY.find(x => x[0] === t) || ['etc', '🧩', '그 밖에']; }
// 탭 이름은 짧게 (한 줄에 들어가게)
const AP_TY_SHORT = { vidol: '버츄얼', actor: '배우·모델', vprod: '영상 제작', anime: '애니', web: '웹툰·웹소설', acad: '학원·인강', etc: '기타' };
function apSzOf(s, x) { return x[1].tier ? AP_SZ[x[1].tier] || '' : apSize(s, x[0]); }
// 회사 카드 묶기 (지원 단위로 먼저 거른 뒤 — 기획 후반부 2번)
function apCards(s, X) {
  const by = new Map();
  for (const x of X) { let C = by.get(x[1].k); if (!C) by.set(x[1].k, C = { k: x[1].k, tab: x[1].tab, L: [] }); C.L.push(x); }
  const W = typeof wcoOn === 'function' && wcoOn(s) && s.w.C;
  for (const C of by.values()) {
    const [a, c] = C.L[0];
    C.direct = /^direct:/.test(C.k); C.free = C.tab === 'free';
    C.n = C.free || C.direct ? apPosT(a, c.pos).replace(/^\S+\s/, '') : String(c.co || '').replace(/^(대형|중형|소형) /, '');
    C.sz = apSzOf(s, C.L[0]); C.spec = (C.L.find(x => x[1].spec) || [0, {}])[1].spec || '';
    C.rep = W && W[C.k] && W[C.k].r != null ? W[C.k].r : a.sch && s.w.S[a.sch] ? s.w.S[a.sch].fm : -1;
  }
  const szI = z => ['대형', '중형', '소형'].indexOf(z) + 1 || 4;
  return [...by.values()].sort((x, y) => (y.direct - x.direct) || szI(x.sz) - szI(y.sz) || y.rep - x.rep || x.n.localeCompare(y.n, 'ko'));
}
// 카드 오른쪽 상태 하나 (카드에 든 자리만 — 직업을 골랐으면 그 직업 자리): 무소속 '시작 가능' · 지금 지원할 수 있는 자리 · 예약 · 공개 오디션 (이달 지원 완료 · 다음 달)
//   켄고 검수 (v363): 예약을 맨 앞에 두면 다른 직업으로 걸러도 예약이 보이고 지원 가능한 자리 수가 가려졌다
function apStat(s, C) {
  if (C.free) return ['시작 가능', 1];
  if (C.L.some(x => x[0].un && x[0].un(s))) return ['지원함', 1]; // v507: 학교 지원
  if (C.L[0][0].un && gongOpen(s, C.L[0][0]) && !C.L.some(x => apOk(s, x[0]))) return [tcApL(s).length >= TCJ.ap ? `${TCJ.ap}곳 지원 마침` : tcCoWhy(s) || !tcApL(s).length ? '지원 불가' : '다른 교과로 지원함', 0];
  const OK = C.L.filter(x => apOk(s, x[0])), ok = OK.length;
  if (ok) return [apF().job ? (OK.some(x => x[0].aud) ? '오디션 열림' : '지원 가능') : ok > 1 ? `지원 가능 ${ok}` : '지원 가능', 1];
  const ids = new Set(C.L.map(x => x[0].id)), bk = (s.apBook || []).filter(b => b.k === C.k && ids.has(b.id)).sort((p, q) => p.at - q.at)[0];
  if (bk) return [`예약 · ${apBookMon(s, bk)}월`, 1];
  if (C.L.some(x => x[0].aud && audOpen(s, x[0].aud))) return ['이달 지원 완료', 0];
  //   v364: 닫힌 공개 오디션 · 공채 · 다시 지원할 날을 기다리는 수시 가운데 가장 가까운 달 (해를 넘겨도 맞게 — 달 숫자가 아니라 때로 견준다)
  const T = C.L.map(x => apNextT(s, x[0])).filter(t => t > s.t);
  return T.length ? [`다음 ${ymOfT(s, Math.min(...T)).m}월`, 0] : ['', 0];
}
function apNextT(s, a) {
  if (a.aud) return audOpen(s, a.aud) ? 0 : s.t + (audNext(s, a.aud) - (calM(s) + 1) + 12) % 12;
  if (a.gong) return gongNextT(s, a);
  return a.okWait && a.okWait(s) ? s.cd[a.cdk] : 0;
}
function apCardRow(s, C) {
  const [st, on] = apStat(s, C), [a] = C.L[0];
  const sub = C.free ? (APPLY_CATS.find(x => x[0] === applyCatOf(a)) || ['', ''])[1] : C.direct ? String(a.tag || '').replace(/^(대형|중형|소형)( · )?/, '') : [C.sz, C.spec].filter(Boolean).join(' · ');
  return `<button type="button" class="pbn" data-apco="${U.esc(C.k)}"><span class="pav sr-ic">${C.free || C.direct ? (String(a.g || '').match(/^\S+/) || [apTyOf(C.tab)[1]])[0] : apTyOf(C.tab)[1]}</span><span class="pbn-b"><b>${U.esc(C.n)}${C.wr ? `<span class="ap-wtag">${C.wr}지망</span>` : ''}</b><span class="pbn-s">${U.esc(sub)}</span></span><span class="pbn-go${on ? ' ap-go-on' : ''}">${U.esc(st)} ›</span></button>`;
}
// 직업 고르기 (분야마다 한 칸 — 아티스트 다음 스태프). 숫자는 그 직업으로 갈 수 있는 곳 수
function apDDHTML(s, all) {
  const F = apF(), G = {};
  for (const [a, c] of all) { const cid = applyCatOf(a), g = a.g || '기타', o = (G[cid] = G[cid] || {}); (o[g] = o[g] || { side: applySideOf(a), K: new Set() }).K.add(c.k); }
  let h = `<button type="button" class="ap-dd" data-apdd>${U.esc(F.job || '전체 직업')} <span>▾</span></button>`;
  if (!F.dd) return h;
  h += `<div class="ap-ddm"><button type="button" class="ap-ddi all${F.job ? '' : ' on'}" data-apjob="">전체 직업</button>`;
  for (const [cid, cn] of APPLY_CATS) {
    if (!G[cid]) continue;
    const L = Object.keys(G[cid]).sort((x, y) => (G[cid][x].side === 'artist' ? 0 : 1) - (G[cid][y].side === 'artist' ? 0 : 1));
    h += `<div class="ap-ddc"><div class="ap-ddg">${cn}</div>${L.map(g => `<button type="button" class="ap-ddi${F.job === g ? ' on' : ''}" data-apjob="${U.esc(g)}">${U.esc(g)}<span>${G[cid][g].K.size}</span></button>`).join('')}</div>`;
  }
  return h + `</div>`;
}
function apJobItems(s) { const F = apF(), all = apItems(s); if (F.job && !all.some(x => (x[0].g || '기타') === F.job)) F.job = ''; return [all, F.job ? all.filter(x => (x[0].g || '기타') === F.job) : all]; }
// 찾기 칸에 쓰는 동안은 결과 칸 (#ap-res)만 다시 그린다 (search.js와 같게 — 한글 조합이 끊기지 않게)
function apResHTML(s, J) {
  const F = apF(), q = F.q.trim().toLowerCase();
  let X = J.filter(x => x[1].tab === F.ty);
  if (F.sz) X = X.filter(x => apSzOf(s, x) === F.sz);
  if (F.now) X = X.filter(x => apOk(s, x[0]));
  if (q) X = X.filter(x => [x[1].co, x[0].n, x[1].pos, x[0].g].some(v => String(v || '').toLowerCase().includes(q)));
  const C = guideApSort(s, apCards(s, X));
  return C.length ? `<div class="ap-cos">${C.map(c => apCardRow(s, c)).join('')}</div>` : `<p class="empty">조건에 맞는 곳이 없다.</p>`;
}
function panelApplyJob() {
  const s = S, F = apF();
  const back = UI.apjFrom ? '<button class="btn sm ghost back-btn" data-dictback>← 백과사전</button>' : '';
  if (UI.apCard) { const h = apCardHTML(s, UI.apCard); if (h) return h; UI.apCard = null; }
  let h = `${back}<h2>📝 구직활동 <button type="button" class="btn sm ghost ren-btn" data-tstab="tal" data-skfrom="applyjob">🎯 특기/재능 보기</button> <button type="button" class="btn sm ghost ren-btn" data-apdict>📚 지원 조건 보기</button></h2>`;
  h += guideApRow(s); // v365: 장래희망 (지원할 곳이 없어도 정할 수 있게 — 아래 빈 화면보다 먼저)
  const [all, J] = apJobItems(s);
  if (!all.length) return h + `<div class="empty">지금 지원할 수 있는 곳이 없다. 위의 '📚 지원 조건 보기'를 누르면 직업마다 조건이 나온다.</div>`;
  const tabs = AP_CO_TY.map(x => x[0]).concat('free').filter(t => J.some(x => x[1].tab === t));
  if (!tabs.includes(F.ty)) F.ty = guideApTab(s, J, tabs) || tabs[0];
  h += `<div class="ap-bar"><div class="ap-ddw">${apDDHTML(s, all)}</div><input id="ap-q" class="search" placeholder="회사 · 자리 이름" value="${U.esc(F.q)}" autocomplete="off"></div>`;
  h += `<div class="ap-row pf-tabs ap-tys">${tabs.map(t => `<button type="button" class="ap-tab${t === F.ty ? ' on' : ''}" data-apty="${t}">${AP_TY_SHORT[t] || apTyOf(t)[2]}</button>`).join('')}</div>`;
  h += `<div class="ap-chips">${['', '대형', '중형', '소형'].map(z => `<button type="button" class="ap-tab${F.sz === z ? ' on' : ''}" data-apszf="${z}">${z || '전체'}</button>`).join('')}<span class="ap-sep"></span><button type="button" class="ap-tab${F.now ? ' on' : ''}" data-apnow>지금 지원 가능</button>${F.ty === 'sch' ? tcApBg(s) : ''}</div>`;
  return h + `<div id="ap-res">${apResHTML(s, J)}</div>`;
}

// ───── v365: 장래희망 · 진로 가이드 화면 (game.js guideSt · events.js hs_wish · hs_guide · college · guide_job — 기획-v365.md) ─────
// 직업마다 내 특기 가운데 가장 높은 것 [열쇠, 레벨] (추천 특기 GUIDE_JOB에서 — 배운 것만)
function guideBestSk(s, id) { let b = null; for (const k of GUIDE_JOB[id] || []) if (has(me(s), k)) { const v = lvi(me(s), k); if (!b || v > b[1]) b = [k, v]; } return b; }
// 잘하는 특기 상위 n개 (학업 · 교육은 다른 특기가 모자랄 때만)
function guideTopSk(s, n) { const p = me(s), L = learnedSkills(p).filter(k => lvi(p, k) >= 1).sort((a, b) => lvi(p, b) - lvi(p, a)); return L.filter(k => k !== 'study' && k !== 'edu').concat(L.filter(k => k === 'study' || k === 'edu')).slice(0, n); }
// '학과 · 특기 맞춤' 탭: 가장 높은 관련 특기 + 둘째 × 0.25 + 지금 학과와 겹치면 8 — 8개까지
function guideFit(s) {
  const x = typeof meSchNow === 'function' ? meSchNow(s) : null, dk = x ? x.D.d.k : (s.edu.hsBonus || []);
  return CAREER_IDS.filter(id => CAREERS[id] && GUIDE_JOB[id]).map(id => {
    const v = (GUIDE_JOB[id] || []).filter(k => has(me(s), k)).map(k => lvi(me(s), k)).sort((a, b) => b - a), dep = (GUIDE_JOB[id] || []).some(k => k !== 'study' && dk.includes(k));
    return [id, (v[0] || 0) + (v[1] || 0) * 0.25 + (dep ? 8 : 0), v[0] || 0];
  }).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1] || b[2] - a[2] || CAREER_IDS.indexOf(a[0]) - CAREER_IDS.indexOf(b[0])).slice(0, 8).map(r => r[0]);
}
const GW_CIR = ['①', '②', '③'];
// 고르는 칸 (고1 창 · 장래희망 창 같이): 지금까지의 기록 한 줄 · 1~3지망 칸 · 분야 탭 · 직업 칸 (누른 차례대로 1 · 2 · 3 — 다시 누르면 빠짐)
function guideWishHTML(s, sel, tab, inEv) {
  const g = guideSt(s), dr = String(s.flags.dream || '').trim(), A = guideActive(s), fit = guideFit(s);
  const tabs = (fit.length ? [['fit', '✨ 학과 · 특기 맞춤']] : []).concat(APPLY_CATS);
  if (!tabs.some(x => x[0] === tab)) tab = tabs[0][0];
  const L = tab === 'fit' ? fit : CAREER_PLAN.filter(c => c.sub === tab && CAREERS[c.id]).map(c => c.id);
  const rec = [A.length ? `지금 하는 일: ${A.map(guideNm).join(' · ')}` : '', dr && dr !== '없음' ? `어릴 적 꿈: ${dr}` : '', g.exp ? `진로 체험: ${g.exp}` : ''].filter(Boolean);
  return (rec.length ? `<div class="gw-rec">${rec.map(x => `<span>${U.esc(x)}</span>`).join('')}</div>` : '')
    + `<div class="gw-slots">${[0, 1, 2].map(i => { const id = sel[i]; return `<div class="gw-slot${id ? ' on' : ''}"><b>${i + 1}지망</b>${id ? `${CAREERS[id].ic || '⭐'} ${U.esc(guideNm(id))}` : ''}</div>`; }).join('')}</div>`
    + `<div class="ap-row pf-tabs ap-tys gw-tabs">${tabs.map(([k, n]) => `<button type="button" class="ap-tab${k === tab ? ' on' : ''}" data-gwt="${k}">${n}</button>`).join('')}</div>`
    + `<div class="gw-grid">${L.map(id => { const r = sel.indexOf(id) + 1, b = guideBestSk(s, id); return `<button type="button" class="gw-job${r ? ' on' : ''}" data-gwj="${id}"><span class="ic">${CAREERS[id].ic || '⭐'}</span><span><span class="nm">${U.esc(guideNm(id))}</span><span class="sk">${b ? `${SKILLS[b[0]].n} ${b[1]}` : '아직 안 배움'}</span></span>${r ? `<span class="rk">${r}</span>` : ''}</button>`; }).join('')}</div>`;
}
function guideToggle(sel, id) { const i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else if (sel.length < 3 && CAREERS[id]) sel.push(id); return sel; }
// 장래희망 창 (구직활동 · 학교 · 무직 창 · 고3 진로 점검에서 '바꾸기') — UI.gwSel 고르는 중 · UI.gwTab · UI.gwFrom 돌아갈 창
function panelGuideWish() {
  const s = S; if (!Array.isArray(UI.gwSel)) UI.gwSel = guidePreset(s).slice();
  const back = UI.gwFrom ? `<button class="btn sm ghost back-btn" data-gwno>← 돌아가기</button>` : '';
  return `${back}<h2>🌟 장래희망</h2>` + guideWishHTML(s, UI.gwSel, UI.gwTab || '', false)
    + `<div class="gw-btns"><button type="button" class="btn primary" data-gwok>이대로 정한다</button><button type="button" class="btn" data-gwclr>선택 비우기</button><button type="button" class="btn ghost" data-gwno>취소</button></div>`;
}
function guideWishOpen(from) { UI.gwSel = guidePreset(S).slice(); UI.gwTab = ''; UI.gwFrom = from || ''; UI.gwRe = null; openPanel('guidewish'); }
// 구직활동 맨 위 한 줄: 장래희망 단추 (누르면 그 직업으로 거른다) · 바꾸기
function guideApRow(s) {
  const W = guideWishes(s), F = apF();
  if (!W.length) return `<div class="ap-wish"><span class="wl">장래희망</span><button type="button" class="btn sm ghost" data-gwopen="applyjob">정하기</button></div>`;
  const g0 = id => (apItems(s).find(x => x[0].trk === id) || [{}])[0].g;
  return `<div class="ap-wish"><span class="wl">장래희망</span>${W.map((id, i) => `<button type="button" class="ap-tab${F.job && F.job === g0(id) ? ' on' : ''}" data-gwgo="${id}">${i + 1}. ${CAREERS[id].ic || '⭐'} ${U.esc(guideNm(id))}</button>`).join('')}<button type="button" class="btn sm ghost" data-gwopen="applyjob">바꾸기</button></div>`;
}
//   처음 열 때 회사 종류 탭: 지금 지원할 수 있는 가장 높은 지망의 탭
function guideApTab(s, J, tabs) { for (const id of guideWishes(s)) { const x = J.find(x => x[0].trk === id && apOk(s, x[0]) && tabs.includes(x[1].tab)); if (x) return x[1].tab; } return ''; }
//   카드 꼬리표 (지금 지원할 수 있는 장래희망 자리 — 가장 높은 지망) · 그 카드를 앞으로 (지망 순 — 나머지는 그대로)
function guideApSort(s, C) {
  const W = guideWishes(s); if (!W.length) return C;
  for (const c of C) { let r = 0; for (const x of c.L) { const i = W.indexOf(x[0].trk) + 1; if (i && apOk(s, x[0]) && (!r || i < r)) r = i; } c.wr = r; }
  return C.filter(c => c.wr).sort((a, b) => a.wr - b.wr).concat(C.filter(c => !c.wr));
}
// 무직 창: 장래희망 · 취직 (학교를 마쳤으면)
function guideNoJobRow(s) {
  const W = guideWishes(s), g = guideSt(s);
  const job = s.edu.graduated && !s.army ? `<button type="button" class="btn sm primary" data-gwjob>💼 취직</button>` : '';
  const on = g.off ? `<button type="button" class="btn sm ghost" data-gwon>무직 안내 다시 받기</button>` : '';
  return `<div class="ap-wish"><span class="wl">장래희망</span>${W.length ? W.map((id, i) => `<span class="gw-w">${i + 1}. ${CAREERS[id].ic || '⭐'} ${U.esc(guideNm(id))}</span>`).join('') : ''}<button type="button" class="btn sm ghost" data-gwopen="job">${W.length ? '바꾸기' : '정하기'}</button>${job}${on}</div>`;
}
// 합격 가능성 (지원의 a.p — 없으면 설명 글의 N%. 밴드 연습생 · 솔로 오디션처럼 파트 · 유형마다 적혀 있으면 가장 높은 것 — apP와 같게). 모르면 null (설명에 %가 없다고 바로 합격으로 보지 않는다)
function guideProb(s, a) {
  try {
    if (typeof a.p === 'function') { const v = a.p(s); if (isFinite(v)) return U.clamp(v, 0, 1); }
    const m = String(a.h ? a.h(s) : '').replace(/(수익의|몫) \d+%/g, '').match(/\d+(?=%)/g); return m ? Math.max(...m.map(Number)) / 100 : null;
  } catch (e) { return null; }
}
// '취직' 카드: 실제 지원 (jobApplies)에서 — 지금 낼 수 있거나 (apOk) 나중 달에 열리는 공개 오디션 · 공채 (apBookAt). 회사 (열쇠)마다 하나
//   장래희망 자리가 셋 이상이면 그 안에서 고르고, 모자라면 장래희망 자리는 모두 넣고 (켄고 검수 — 1지망에 낼 수 있는데 다른 직업만 나오지 않게) 나머지를 잘하는 특기 (상위 셋)와 이어진 직업에서
//   합격 가능성을 모르는 자리는 무소속으로 바로 시작하는 길만 (한 장까지)
//   고르기 (사용자 2026-12-17 ③ 답 — 후보 안에서): 쉬운 곳 (지금 낼 수 있는 35% 넘는 곳 먼저 · 35% 아래뿐이면 바로 시작하는 길) · 어려운 곳 (10% 넘는 곳 가운데 가장 어려운 곳) · 그 사이 (지금 낼 수 있는 곳 먼저)
//   상 · 중 · 하는 고른 뒤 합격 가능성 순서로 붙인다 (바로 시작은 가장 쉬운 쪽 — 켄고 검수: 상 20% · 중 1% · 하 80%처럼 뒤집히지 않게)
//   같은 상태면 늘 같은 결과 (난수 없음) · 아무것도 바꾸지 않는다
function guideOffers(s) {
  const W = guideWishes(s), top = guideTopSk(s, 3), bk = new Set((s.apBook || []).map(b => b.id)), best = new Map();
  const better = (x, y) => (x.r || 9) - (y.r || 9) || (y.ok - x.ok) || ((y.p == null ? 2 : y.p) - (x.p == null ? 2 : x.p));
  for (const a of jobApplies(s)) {
    if (!a.trk || !CAREERS[a.trk] || bk.has(a.id)) continue;
    const r = W.indexOf(a.trk) + 1, sk = !r && (GUIDE_JOB[a.trk] || []).some(k => top.includes(k));
    if (!r && !sk) continue;
    const ok = apOk(s, a), at = !ok && (a.aud || a.gong) ? apBookAt(s, a) : 0;
    if (!ok && !(at > s.t)) continue;
    const c = apCoOf(a), k = apKey(a, c), p = guideProb(s, a), free = !!c.free;
    if (p == null ? !(free && ok) : p <= 0) continue;
    const o = { a, c, k: free ? 'free:' + a.trk : k, ck: k, r, ok: ok ? 1 : 0, at, p, free };
    const q = best.get(o.k); if (!q || better(o, q) < 0) best.set(o.k, o);
  }
  const all = [...best.values()], wish = all.filter(o => o.r).sort(better), W3 = wish.length >= 3, sel = [];
  if (!W3) { let fr = 0; for (const o of wish) { if (o.p == null) { if (fr) continue; fr = 1; } sel.push(o); } }
  const pool = W3 ? wish : all.filter(o => !o.r), P = pool.filter(o => o.p != null).sort((x, y) => x.p - y.p || better(x, y)), F = pool.filter(o => o.p == null);
  const add = o => { if (o && sel.length < 3 && !sel.includes(o)) sel.push(o); }, num = () => sel.filter(o => o.p != null).map(o => o.p);
  //   쉬운 곳 (고른 것 가운데 35% 넘는 곳 · 바로 시작이 없을 때)
  if (sel.length < 3 && !sel.some(o => o.p == null || o.p >= 0.35)) {
    const okE = P.filter(o => o.ok && o.p >= 0.35), e = okE.length ? okE[okE.length - 1] : P[P.length - 1];
    add(e && (e.p >= 0.35 || !F.length || sel.some(o => o.p == null)) ? e : F[0]);
  }
  //   어려운 곳 (고른 것보다 어려운 곳이 있으면)
  if (sel.length < 3) { const H = P.filter(o => !sel.includes(o)), h10 = H.filter(o => o.p >= 0.10), h = (h10.length ? h10 : H)[0], N = num(); if (h && (!N.length || h.p < Math.min(...N))) add(h); }
  //   그 사이 (고른 것 사이에 드는 곳 먼저 · 지금 낼 수 있는 곳 먼저) — 바로 시작은 넣지 않는다
  for (let g = 0; sel.length < 3 && g < 3; g++) {
    const N = num(), lo = N.length ? Math.min(...N) : -1, hi = sel.some(o => o.p == null) ? 2 : N.length ? Math.max(...N) : 2;
    const R = P.filter(o => !sel.includes(o)); if (!R.length) break;
    const M = R.filter(o => o.p > lo && o.p < hi), L = M.length ? M : R, Lo = L.filter(o => o.ok).length ? L.filter(o => o.ok) : L;
    add(Lo[Math.floor((Lo.length - 1) / 2)]);
  }
  if (!sel.length) return [];
  const z = o => o.p == null ? 2 : o.p, O = sel.sort((x, y) => z(x) - z(y) || better(x, y));
  if (O.length === 1) O[0].tier = O[0].p == null || O[0].p >= 0.7 ? '하' : O[0].p >= 0.35 ? '중' : '상';
  else O.forEach((o, i) => { o.tier = i === 0 ? '상' : i === O.length - 1 ? '하' : '중'; });
  return O;
}
function guideOfferName(o) { return o.free || /^direct:/.test(o.ck) ? apPosT(o.a, o.c.pos).replace(/^\S+\s/, '') : String(o.c.co || '').replace(/^(대형|중형|소형) /, ''); }
function guideOfferWay(s, o) { const m = ymOfT(s, o.ok ? s.t : o.at).m; return o.a.gong ? o.a.gong.k === 'tj' ? `채용 · ${TCJ.jm}~${TCJ.j2}월` : `공채 · ${m}월` : o.a.aud ? `공개 오디션 · ${m}월` : o.free ? '무소속' : '수시'; }
const GW_SAY = { work: '졸업하면 바로 일을 구하기로 했다.', hs: '교복을 벗고 나니 달력이 비었다.', uni: '4년 과정을 마쳤다. 대학에서 쌓은 실력을 들고 도전할 자리를 골라 본다.', idle: '소속 없이 시간이 꽤 흘렀다.' };
function guideJobHTML(s, d) {
  const O = guideOffers(s), W = guideWishes(s);
  let h = `<div class="m-text">${U.esc(GW_SAY[d.k] || '일자리를 찾아본다.')}</div><div class="gw-rec"><span>장래희망: ${W.length ? W.map((id, i) => `${GW_CIR[i]} ${U.esc(guideNm(id))}`).join(' · ') : '없음'}</span></div>`;
  if (!O.length) {
    return h + `<div class="gw-none"><b>지금 지원할 수 있는 맞춤 자리가 없다.</b>${W.map(id => `<div class="gw-row">${CAREERS[id].ic || '⭐'} ${U.esc(guideNm(id))}<span>${U.esc(guideWhy(s, id))}</span></div>`).join('')}</div>`;
  }
  return h + `<div class="gw-cards">${O.map((o, i) => { const z = apSzOf(s, [o.a, o.c]); return `<div class="gw-card"><div class="gw-tags"><span class="gw-t ${{ '상': 'h', '중': 'm', '하': 'l' }[o.tier]}">${o.tier}</span><span class="gw-t w">${o.r ? `${o.r}지망` : '특기 맞춤'}</span></div><div class="gw-co">${U.esc(guideOfferName(o))}</div><div class="gw-sub">${z ? U.esc(z) + ' · ' : ''}${CAREERS[o.a.trk].ic || '⭐'} ${U.esc(guideNm(o.a.trk))} · ${guideOfferWay(s, o)}</div><div class="gw-p">${o.p != null ? `합격 가능성 ${fmtPct(o.p)}` : '바로 시작'}</div><button type="button" class="btn${o.ok ? ' primary' : ''}" data-choice="${i}">${o.ok ? (o.free ? '시작하기' : '지원하기') : '회사 보기'}</button></div>`; }).join('')}</div>`;
}
//   그 직업에 지금 낼 곳이 없는 까닭: 보이는 지원의 실제 까닭 (a.why) — 다 숨어 있으면 (나이 · 회사 차리기처럼 구직활동에 없는 것) 백과사전 '시작하는 법' (CAREER_REQ)
function guideWhy(s, id) {
  try { const a = jobApplies(s).find(a => a.trk === id && (!a.show || a.show(s)) && a.why && a.why(s)); if (a) return a.why(s); } catch (e) { }
  const q = (typeof CAREER_REQ !== 'undefined' && CAREER_REQ[id] || [])[0]; return q ? `${q[0]} · ${q[1]}` : '';
}
function guideJobCh(s, d) {
  const O = guideOffers(s);
  const C = O.map(o => ({ t: `${guideOfferName(o)} ${o.ok ? '지원' : '회사 보기'}`, inHtml: true, f: s => o.ok ? guideApply(s, o.a.id) : (s.uiOpen = 'apco:' + o.ck, '') }));
  C.push({ t: '구직활동 열기', f: s => { s.uiOpen = 'applyjob'; return ''; } });
  C.push({ t: '장래희망 바꾸기', f: s => { s.uiOpen = `guidewish:guide_job:${d.k === 'idle' ? 'again' : d.k}`; return ''; } }); // 켄고 검수: 바꾼 뒤 이 창으로 (오래 쉴 때 창은 다시 세지 않게 again)
  if (d.k === 'idle') C.push({ t: '앞으로 무직 안내 받지 않기', f: s => { guideSt(s).off = true; return ''; } });
  C.push({ t: '나중에', no: 1, f: () => '' });
  return C;
}
//   지원: 그 지원을 다시 찾아 지금 낼 수 있으면 a.run 한 번 (예약 창 ap_gong_due와 같게). 낼 곳이 더 남았으면 창을 다시 줄 세운다
function guideApply(s, id) {
  const a = jobApplies(s).find(x => x.id === id);
  if (!a || !apOk(s, a)) return '지금은 지원할 수 없다.';
  const r = a.run(s);
  if (!s.queue.some(q => q.id === 'guide_job') && guideOffers(s).some(o => o.ok)) queueEv(s, 'guide_job', 0, { k: 'again' }, true);
  return r || '';
}
// 고3 진로 점검: 지망마다 (없으면 특기 맞춤 셋) 지금 특기 · 지금 낼 수 있는 곳 수 · 다음 시기 · 이어지는 학과
function guideCheckHTML(s) {
  const W = guideWishes(s), L = W.length ? W : guideFit(s).slice(0, 3), A = jobApplies(s);
  return `<div class="gw-chk">${L.map((id, i) => {
    const b = guideBestSk(s, id), my = A.filter(a => a.trk === id), n = new Set(my.filter(a => apOk(s, a)).map(a => apKey(a, apCoOf(a)))).size;
    const T = my.filter(a => !apOk(s, a)).map(a => a.aud || a.gong ? apBookAt(s, a) : a.okWait && a.okWait(s) ? s.cd[a.cdk] : 0).filter(t => t > s.t);
    const dep = Object.keys(GUIDE_DEPT).find(k => GUIDE_DEPT[k].includes(id));
    return `<div class="gw-row"><b>${W.length ? `${i + 1}지망` : '특기 맞춤'}</b>${CAREERS[id].ic || '⭐'} ${U.esc(guideNm(id))}<span>${b ? `${SKILLS[b[0]].n} ${b[1]}` : '아직 안 배움'}</span><span>지금 ${n}곳</span><span>${T.length ? `다음 ${ymOfT(s, Math.min(...T)).m}월` : ''}</span><span>${dep ? U.esc(dep) : ''}</span></div>`;
  }).join('') || '<div class="gw-row">장래희망 없음</div>'}</div>`;
}
// ── 회사 창 (구직활동에서 회사를 누르면 — 맨 처음 탭 '구인활동') ──
//   검색 카드가 있는 회사는 검색 카드 (search.js srCHTML — '회사' · '재정' 탭)를 함께 쓴다. 없는 곳 (대학 · 웹 플랫폼 · 공채 · 무소속)은 이름 머리와 '구인활동' 하나
function apCardHTML(s, k) {
  const back = `<button type="button" class="btn sm ghost back-btn" data-apback>← 구직활동</button>`;
  const sc = /^(ag|prod|ani|tu|dist):/.test(k) && typeof srCo === 'function' ? srCo(k) : null;
  if (sc && !sc.me) return back + srCHTML(s, k, { ap: true });
  const L = apItems(s).filter(x => x[1].k === k);
  //   v411: 학교 — '구인활동' · '학교' (검색 창의 학교 카드 그대로)
  if (/^sch:/.test(k) && schOn(s) && s.w.S[k.slice(4)]) {
    const z = s.w.S[k.slice(4)], c = UI.apCt === 'c' || !L.length, T = [['h', '구인활동'], ['c', '학교']]; /* v507: 지원한 곳 수 (tcApBg) */
    return back + `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">🏫</span><div><div class="pi-name">${U.esc(z.n)}</div><div class="pi-sub">${U.esc(`${schPuN(z)} · ${SR_TIER[schTier(z)]} · ${SCH_TY[z.ty].n} · ${srRg(z.rg)}`)}</div></div></div><div class="ap-row pf-tabs">${T.map(([x, n]) => `<button type="button" class="ap-tab${(x === 'c') === c ? ' on' : ''}" data-apct="${x}">${n}</button>`).join('')}${c ? '' : tcApBg(s)}</div>`
      + (c ? srSHTML(s, z.id).replace(/<div class="pi-h">[\s\S]*?<\/div><\/div><\/div>/, '') : apHireHTML(s, k, apF().job)) + `</div>`;
  }
  if (!L.length) return '';
  const C = apCards(s, L)[0], [a] = L[0];
  const sub = C.free ? '무소속' : C.direct ? apTyOf(C.tab)[2] : k === 'sch:pub' ? C.spec : [apTyOf(C.tab)[2], C.sz].filter(Boolean).join(' · ');
  return back + `<div class="pinfo"><div class="pi-h"><span class="pav big sr-ic">${C.free || C.direct ? (String(a.g || '').match(/^\S+/) || ['🏢'])[0] : apTyOf(C.tab)[1]}</span><div><div class="pi-name">${U.esc(C.n)}</div><div class="pi-sub">${U.esc(sub)}</div></div></div>`
    + `<div class="ap-row pf-tabs"><button type="button" class="ap-tab on">구인활동</button>${k === 'sch:pub' ? tcApBg(s) : ''}</div>${apHireHTML(s, k, apF().job)}</div>`;
}
// 검색 창 회사 카드에도 '구인활동' 탭 (v363 ③ 답 1 "추천대로" — 맨 끝): 지원 자리가 있거나, 사람을 뽑을 수 있는 종류의 회사
function apHireOn(s, k, c) { return !!(c && !c.me && (AP_KIND_TY[c.kind] || c.kind === 'dist')) || apItems(s).some(x => x[1].k === k); }
// 구인활동: 그 회사의 자리 하나하나 (오디션 · 공채 · 채용 · 가입 · 투고). 구직활동에서 직업을 골라 왔으면 그 직업 자리가 맨 위
function apHireHTML(s, k, job) { // job: 구직활동에서 고른 직업 (검색 창에서는 없음)
  const L = apItems(s).filter(x => x[1].k === k);
  if (!L.length) return `<p class="empty">지금 지원할 수 있는 자리가 없다.</p>`;
  const list = X => `<div class="ap-list">${apSorted(s, X.map(x => x[0])).map(a => apHireRow(s, a, X.find(x => x[0] === a)[1])).join('')}</div>`;
  const mine = job ? L.filter(x => (x[0].g || '기타') === job) : [], rest = L.filter(x => !mine.includes(x));
  if (mine.length && rest.length) return srSec(job.replace(/^\S+\s/, ''), mine.length) + list(mine) + srSec('그 밖의 구인', rest.length) + list(rest);
  return list(L);
}
// 자리 한 줄: 꼬리표는 구인 방식 (공개 오디션 · 달 / 공채) + 원래 꼬리표 (회사 크기 · 특징은 머리에 있어서 뗀다)
function apHireRow(s, a, c) {
  const ok = apOk(s, a), wt = !ok && !!(a.okWait && a.okWait(s));
  let tag = String(a.tag || '').replace(/^(대형|중형|소형)( · )?/, ''); if (tag === c.spec) tag = '';
  //   v364: 공채 (개그맨 · 전속 성우 · 교수 임용)는 그 달 · 수시는 꼬리표 없이 (달이 없으면 수시), 다시 지원할 날을 기다리면 그 달
  const meth = a.aud ? `공개 오디션 · ${audMonTxt(s, a.aud)}` : a.gong ? `${a.gong.k === 'tj' ? '채용' : '공채'} · ${a.gong.k === 'tj' ? `${TCJ.jm}~${TCJ.j2}` : gongM(s, a)}월` : wt ? `다시 지원: ${ymOfT(s, s.cd[a.cdk]).m}월` : '';
  const un = a.un ? a.un(s) : 0; if (un) return actRow({ t: apPosT(a, c.pos), tag: meth, h: a.h ? a.h(s) : '', ok: un === 1, why: un === 1 ? '' : '결과는 2월', btn: un === 1 ? '지원 취소' : '지원함', run: a.unr, cls: '' }); // v507
  const bk = apBookRowOpt(s, a, c);
  tag = [meth, bk && bk.tag, tag].filter(Boolean).join(' · ');
  if (bk && bk.btn) return actRow({ t: apPosT(a, c.pos), tag, h: a.h ? a.h(s) : '', ok: true, why: '', btn: bk.btn, run: bk.run, cls: '' });
  const why = a.why ? a.why(s) : '';
  return actRow({ t: apPosT(a, c.pos), tag, h: a.h ? a.h(s) : '', ok, why: wt && /^다시 지원/.test(why) ? '' : why, btn: '지원하기', run: a.run, cls: ok ? '' : 'ap-off' });
}
function apBookMon(s, b) { return ymOfT(s, b.at).m; }
//   v364: 공채 (a.gong)도 — 자리마다 따로 (같은 회사의 다른 자리로 '바꾸기'는 공개 오디션만)
function apBookRowOpt(s, a, c) {
  if (!a.aud && !a.gong) return null;
  const k = a.aud ? 'ag:' + a.aud.id : '', B = a.aud ? (s.apBook || []).filter(b => b.k === k) : [], mine = (s.apBook || []).find(b => b.id === a.id && (!k || b.k === k));
  if (apOk(s, a)) return mine && mine.at === s.t ? { tag: '이달 예약' } : null; // 지금 지원할 수 있으면 지원하기
  if (mine) return { tag: `${apBookMon(s, mine)}월 예약됨`, btn: '예약 취소', run: s => { apBookDel(s, mine.k, a.id); return ''; } };
  const at = apBookAt(s, a); if (!at) return null;
  const m = ymOfT(s, at).m;
  return { btn: B.some(b => b.at === at) ? `${m}월 예약으로 바꾸기` : `${m}월 예약`, run: s => { apBookSet(s, a); return ''; } };
}
// 찾기 칸: 쓰는 동안은 결과 칸만 · 직업 목록은 바깥을 누르면 닫는다 (먼저 잡는 단계에서 — 누른 단추의 일은 그대로)
document.addEventListener('input', e => { if (!e.target || e.target.id !== 'ap-q' || UI.overlay !== 'applyjob' || !S) return; apF().q = e.target.value; const b = document.getElementById('ap-res'); if (b) { b.innerHTML = apResHTML(S, apJobItems(S)[1]); deIc(b); } });
document.addEventListener('click', e => { if (UI.overlay !== 'applyjob' || !UI.apF || !UI.apF.dd || (e.target.closest && e.target.closest('.ap-ddw'))) return; UI.apF.dd = false; renderPanel(); }, true);
// 고른 직업의 목록(ap-drop): 그 탭이 있는 줄(화면에 보이는 한 줄) 바로 아래에, 칸 왼쪽 끝부터. 줄이 어디서 꺾이는지는 그려 본 뒤에 안다
function apPlace() {
  document.querySelectorAll('#pcard .ap-drop').forEach(dp => {
    const row = dp.parentElement, sel = row.querySelector('.ap-tab.on');
    if (!sel) return;
    row.appendChild(dp);
    if (!sel.offsetParent) return;
    const top = sel.getBoundingClientRect().top;
    let last = sel, seen = false;
    for (const b of row.querySelectorAll('.ap-tab')) { if (b === sel) seen = true; if (seen && Math.abs(b.getBoundingClientRect().top - top) < 4) last = b; }
    last.after(dp);
  });
}
window.addEventListener('resize', () => { if (UI.overlay === 'applyjob') apPlace(); });
// 직업 탭 안: 인디(프리랜서)처럼 회사 크기가 없는 곳은 바로 보이고, 회사는 소형 · 중형 · 대형 트리 뷰 아래에 (묶음 안은 원래처럼 합격 가능성 순)
const AP_SZ = ['', '소형', '중형', '대형'];
function apSize(s, a) {
  if (a.coKey) { const c = coByKey(a.coKey); if (c) return AP_SZ[c.tier] || ''; }
  const m = String(a.tag || '').match(/^(대형|중형|소형)/) || a.n.match(/(대형|중형|소형) /);
  if (m) return m[1];
  let x = a.id.match(/^editor_mcn_(.+)$/);
  if (x) return AP_SZ[mcnTierOf(s, x[1])] || '';
  x = a.id.match(/_contest(\d)$/);
  if (x) return AP_SZ[+x[1]] || '';
  return '';
}
// ───── 구직활동 회사별 보기 (v205) ─────
// 회사 종류 → 회사(대형 · 중형 · 소형 순) → 그 회사에 지원할 수 있는 자리. 어느 회사인지 붙은 뒤에 정해지는 채용(대형 배우 소속사 연기 트레이너 등)은 '대형 배우 소속사' 한 곳으로 묶는다
// v206: 회사 없이 혼자 시작하는 일(인디 · 프리랜서 · 채널 열기 등)은 그 분야 회사 종류 맨 아래 '🧑 프리랜서'에. 지금 지원할 수 없는 곳은 보이지 않는다
const AP_CO_TY = [['label', '🎤', '기획사'], ['vidol', '🎙️', '버츄얼 아이돌 기획사'], ['mcn', '📡', 'MCN'], ['dance', '🕺', '댄스팀'], ['actor', '🎬', '배우 · 모델 소속사'], ['bc', '📺', '방송사'], ['vprod', '🎞️', '영상 제작사'], ['anime', '✏️', '애니메이션 제작사'], ['web', '📚', '웹툰 · 웹소설 플랫폼'], ['univ', '🎓', '대학'], ['acad', '👩‍🏫', '학원 · 인강 회사'], ['sch', '🏫', '학교'], ['sf', '🔎', '서치펌'], ['etc', '🧩', '그 밖에']];
// 회사 종류 이름 아래 작은 설명
const AP_CO_DESC = { web: '작가가 웹툰 · 웹소설을 회차마다 올리고 독자가 돈을 내거나 광고를 보며 읽는 인터넷 사이트 · 앱. 플랫폼 공모전에 붙거나, CP사(작가와 계약해 작품을 다듬고 플랫폼에 연재를 넣어 주는 회사)를 거쳐 연재한다.' };
const AP_CO_RULE = [[/^(idol|bandtr|bandsign)_|^solo_(?!indie$)/, 'label'], [/^vidol_aud_/, 'vidol'], [/^(mcn_join|editor_mcn)_/, 'mcn'], [/^dancer_dc_/, 'dance'], [/^actor_(?!indie$)/, 'actor'], [/^model_(?!free$)/, 'actor'], [/^voice_bc_|^variety_gong$/, 'bc'], [/^(webtoon|webnovel)_contest\d$/, 'web'], [/^prof_/, 'univ'], [/^tutor_/, 'acad'], [/^tc_/, 'sch']];
// 프리랜서: 회사 없이 혼자 시작하는 일이 어느 회사 종류 아래에 들어가나
const AP_FREE = [[/^(band_make|band_join|solo_indie|player_start|composer_start|lyricist_start|producer_start)$/, 'label'], [/^youtube_vt\d$/, 'vidol'], [/^(youtube_open|editor_ded)$/, 'mcn'], [/^dancer_free$/, 'dance'], [/^actor_indie$/, 'actor'], [/^model_free$/, 'actor'], [/^(variety_start|voice_free)$/, 'bc'], [/^(editor_free|director_short|writer_start)$/, 'vprod'], [/^(animator_free|adir_short)$/, 'anime'], [/^(webtoon_free|webnovel_free|illust_start)$/, 'web'], [/^translator_free$/, 'etc']]; // v250: 프리랜서 번역가 (무소속 묶음 · 사무직)
// 지원 하나가 어느 회사의 어떤 자리인가: { ty 회사 종류, co 회사 이름(없으면 그 종류 바로 아래), pos 자리, free 프리랜서 }
// v207: 회사마다 따로 지원하는 자리(coKey)는 회사 열쇠로 바로 찾는다 (CP사 · 영상 제작사 · 애니 제작사 · 연기 트레이너 · 대학 · 학원 · 마케팅팀 등)
const AP_KIND_TY = { music: 'label', vtuber: 'vidol', mcn: 'mcn', dance: 'dance', actor: 'actor', model: 'actor', bc: 'bc', prod: 'vprod', ani: 'anime', cp: 'web', uni: 'univ', acad: 'acad', ol: 'acad' };
function apCoOf(a) {
  const n = String(a.n);
  if (a.sch === 'pub') return { ty: 'sch', co: '교육청', pos: a.pos, spec: `공립 학교 ${S && S.w && S.w.S ? Object.values(S.w.S).filter(c => c.pu).length : SCH_PU.length}곳` }; // v507
  if (a.sch) { const c = S && S.w && S.w.S && S.w.S[a.sch]; if (c) return { ty: 'sch', co: c.n, pos: a.pos, spec: `${schPuN(c)} · ${SR_TIER[schTier(c)]} · ${SCH_TY[c.ty].n} · ${srRg(c.rg)}` }; } // v411
  if (a.coKey) { const c = coByKey(a.coKey); if (c && AP_KIND_TY[c.kind]) return { ty: AP_KIND_TY[c.kind], co: c.n, pos: a.pos || n, spec: c.con || '', tier: c.tier }; }
  // v206: 회사마다 따로 뽑는 직원 자리 (사내 프로듀서 · A&R · 트레이너 · 마케팅팀)
  let m = a.id.match(/^(pin|anr|tr|marketer|acttrainer|headhunter)_(.+)$/);
  if (m && AG[m[2]]) { const ag = AG[m[2]]; return { ty: ag.kind === 'vtuber' ? 'vidol' : ag.kind === 'sf' ? 'sf' : 'label', co: ag.n, pos: n.startsWith(ag.n + ' ') ? n.slice(ag.n.length + 1) : n, spec: ag.con || '', tier: ag.tier }; }
  const f = AP_FREE.find(([re]) => re.test(a.id));
  if (f) return { ty: f[1], co: '', pos: n, free: true };
  const r = AP_CO_RULE.find(([re]) => re.test(a.id)), ty = r ? r[1] : 'etc';
  if (ty === 'etc') return { ty, co: '', pos: n };
  m = n.match(/^((?:대형|중형|소형) (?:기획사|배우 소속사|영상 제작사|애니 제작사|대학|학원|인강 회사|CP사)) (.+)$/);
  if (m) return { ty, co: m[1], pos: m[2], gen: true };
  m = n.match(/^(.+?)에 (밴드 데모 보내기)$/) || n.match(/^(.+?) (가입 신청|편집팀 채용) \(MCN\)$/) || n.match(/^(.+?) ((?:아이돌|밴드 연습생|솔로|배우|모델|입단) 오디션|전속 성우 공채|웹툰 공모전|웹소설 공모전|오디션)$/);
  return m ? { ty, co: m[1], pos: m[2] } : { ty, co: '', pos: n };
}
// 자리 이름: 직업 아이콘 + 자리 ('오디션' · '투고'처럼 짧으면 직업 이름을 붙인다)
function apPosT(a, pos) {
  const g = String(a.g || ''), ic = (g.match(/^\S+/) || [''])[0], jb = g.replace(/^\S+\s*/, '').replace(/ \(.*\)$/, '');
  if (pos === '오디션') pos = `${jb} 오디션`; else if (pos === '투고') pos = `${jb.replace(/ 작가$/, '')} 투고`;
  return `${ic} ${pos}`;
}
// v205: 접고 펼치는 제목 (그룹 창 등의 트리 뷰). key마다 UI.tsec에 기억하고, 처음에는 def대로
function treeSec(key, title, hint, body, def) { UI.tsec = UI.tsec || {}; const open = UI.tsec[key] != null ? UI.tsec[key] : !!def; return `<div class="ap-cat tsec"><button class="ap-cat-h ap-tog" data-tsec="${U.esc(key)}" data-open="${open ? 1 : 0}">${open ? '▾' : '▸'} ${title}${hint ? `<span class="hint">${hint}</span>` : ''}</button>${open ? body : ''}</div>`; }
// 생활 행동 한 줄 (여행): 하기 + 자동 (켜 두면 할 수 있게 될 때마다 저절로 한다, 턴제 실험 6차)
function lifeAutoRow(a) {
  if (!a.autoKey) return actRow(a);
  const s = S, on = !!(s.lifeAuto || {})[a.autoKey];
  return actRow({ t: a.t, price: a.price, eff: a.eff, note: [a.note, on ? a.autoH : ''].filter(Boolean).join(' · '), why: a.ok ? '' : a.why, opts: [
    { btn: a.btn || '하기', on: true, ok: a.ok, run: a.run },
    { btn: on ? '🔁 자동 켜짐' : '🔁 자동', on, ok: true, run: s => { s.lifeAuto = s.lifeAuto || {}; s.lifeAuto[a.autoKey] = !on; return ''; } }] });
}
// 나이 때문에 못 하는지: '15세부터 지원할 수 있다' · '15~32세만 나갈 수 있다' · '30세까지만' 같은 이유 (v184)
function ageWhy(w) { return /\d+세(부터|까지)|\d+~\d+세/.test(w || ''); }
// v238: '활동 지원' 창을 없앴다. 한 번 하는 지원(ACT_APPLY)은 주인(game.js AA_OWN)의 직업 창 · 무직 창에 나눠 둔다 — '지원' 탭에는 지원 단추, '행동' 탭 맨 아래에는 매달 알아서 지원
// 지원 탭: 누르면 바로 지원한다. 못 하는 줄은 회색 (ap-off, v183 · v184). 새로 지원할 수 있게 된 줄에는 점 — 탭을 열면 본 것으로 치고(inbox.js aaSeenMark), 창을 닫을 때까지는 남는다 (UI.aaNew)
function jobApplyTab(s, own) {
  const L = aaList(s, own);
  if (!L.length) return `<div class="empty">지금 지원할 수 있는 곳이 없다.</div>`;
  const N = UI.aaNew = UI.aaNew || {};
  for (const a of aaFresh(s, own)) N[a.id] = 1;
  aaSeenMark(s, own);
  return L.map(a => {
    const ok = applyOKNow(s, a);
    return actRow({ t: `${a.ic || ''} ${a.n}`, emo: N[a.id] && ok ? '<i class="rdot in"></i>' : '', tag: (s.actAuto || {})[a.id] ? '매달 알아서 지원' : '', h: a.h ? a.h(s) : '', ok, why: ok ? '' : (a.why ? a.why(s) : ''), btn: '지원하기', run: a.run, cls: ok ? '' : 'ap-off' });
  }).join('');
}
// 행동 탭 맨 아래: 한 번 하는 지원을 매달 알아서 하게 맡긴다 (s.actAuto — game.js actAutoMonth, 피드백 24). 빨간 점은 달지 않는다
//   나이 때문에 못 할 때만 막는다: 결과를 기다리는 동안 · 실력이 모자랄 때는 맡겨 두면 할 수 있게 될 때 알아서 지원한다. 맡겨 둔 것은 언제든 끌 수 있다
function jobAutoApplyHTML(s, own) {
  const L = aaList(s, own).filter(a => !a.noAuto); // v340: 창을 여는 지원 (합방 제안하기)은 맡겨 둘 수 없다
  if (!L.length) return '';
  return `<div class="sec-h">🔁 매달 알아서 지원</div><div class="lnote">다시 지원할 수 있게 될 때마다 알아서 지원한다</div>` + L.map(a => {
    const ok = applyOKNow(s, a), on = !!(s.actAuto || {})[a.id], why = ok ? '' : (a.why ? a.why(s) : '');
    // v245: autoH — 맡겨 두면 돈이 나가는 지원(밴드 외부 레슨)은 얼마가 나가는지 적어 둔다
    return actRow({ t: `${a.ic || ''} ${a.n}`, tag: on ? (ok || !why ? '켜 둠' : `켜 둠 · 쉬는 중 (${why})`) : '', h: a.autoH ? a.autoH(s) : '', ok: ok || on || !ageWhy(why), why, btn: on ? '끄기' : '켜기', run: s => { s.actAuto = s.actAuto || {}; s.actAuto[a.id] = !on; return ''; } });
  }).join('');
}
// 무직 창 (v238): 하는 직업이 하나도 없을 때 직업 활동 칸의 배너(무직 · 학생 · 군 복무)를 누르면 뜬다. 직업 창과 같은 틀에 행동 · 지원 두 탭
function panelNoJob() {
  const s = S, nj = noJobLabel(s) || ['🧑', '무직'], tab = UI.jobTab === 'act' ? 'act' : 'apply', fresh = tab !== 'apply' && aaFresh(s, 'none').length > 0;
  const h = `<h2>${nj[0]} ${nj[1]}</h2><p class="p-intro">📝 구직활동에서 직업을 시작할 수 있다. 직업이 생기면 이런 일은 섭외로 들어온다.</p>` + guideNoJobRow(s)
    + `<div class="ap-row pf-tabs">${[['act', '🎬 행동'], ['apply', '📝 지원']].map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-jobtab="${k}">${n}${k === 'apply' && fresh ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>`;
  return h + (tab === 'act' ? jobAutoApplyHTML(s, 'none') || `<div class="empty">지금 할 수 있는 일이 없다.</div>` : jobApplyTab(s, 'none'));
}
// 프로필 창: 프로필 박스를 누르면 뜬다. 탭: 프로필(타고난 것) · 직업 · 재능 · 가족 정보 · 걸어온 길(인생 기록) · 작품 (특기는 특기 박스에서 본다)
// 한 직업에만 해당하는 것(등급·숙련도·내 실력·할 수 있는 일)은 직업 활동 박스의 그 직업 창에 있다
const PF_TABS = [['born', '👤 프로필'], ['job', '💼 직업'], ['tal', '✨ 재능'], ['fam', '👪 가족 정보'], ['log', '📖 걸어온 길'], ['works', '🎬 작품']];
// UI 개편 시안: 프로필 박스의 배너마다 창이 하나씩. 기본 정보 = 타고난 것, 가족 = 가족 정보, 기록 = 작품 + 경력 + 걸어온 길, 재능 및 특기 = 재능 · 특기 탭 (panel_skills)
function panelProfile() {
  const s = S, p = me(s), k = UI.pfTab;
  if (k === 'fam') return infoTabs('fam') + `<h2>👪 가족</h2>` + famHTML(s);
  if (k === 'rec' || k === 'log' || k === 'works' || k === 'job') { const tab = UI.recTab === 'log' || (k === 'log' && !UI.recTab) ? 'log' : 'career'; return infoTabs('rec') + `<h2>📖 기록</h2><div class="ap-row pf-tabs">${[['career', '💼 경력'], ['log', '📖 걸어온 길']].map(([t, n]) => `<button class="ap-tab ${tab === t ? 'on' : ''}" data-rectab="${t}">${n}</button>`).join('')}</div>` + (tab === 'log' ? lifeLogHTML(s) : pfRecHTML(s)); }
  if (k === 'tal') { UI.skTab = 'tal'; return panel_skills(); }
  return infoTabs('born') + `<h2>🪪 프로필</h2>` + pfBornTab(s, p);
}
// 기록 창의 경력 탭: 작품(받은 상 포함) → 번 돈 → 지난 경력. 걸어온 길은 따로 탭 (v162)
function pfRecHTML(s) {
  return `<div class="sec-h">🎬 작품${s.works.length ? ` <span class="n">${s.works.length}편</span>` : ''}</div>` + pfWorksTab(s)
    + jobEarnHTML(s) + `<div class="sec-h">💼 지난 경력</div>` + careerTab(s);
}
// 직업별 번 돈: 맨 위에 합계, 아래에 직업마다 많이 번 것부터. 어느 직업도 아닌 돈은 '그 밖에', 나눠 적기 전(예전 세이브)에 번 돈은 '예전에 번 돈'
// 직업별 인기: 지금 하는 직업과 예전에 했던 직업 (대중 앞에 이름을 거는 직업만)
// 인기 글자: '45(보통)'
function popTxt(v, s) { return s && popUnknown(s) ? '아직 알려지지 않음' : popWord(v); } // v219: 숫자 없이 낱말로만
function jobEarnName(j) { return EARN_EXTRA[j] || (CAREERS[j] ? `${jobIc(j)} ${jobName(j)}` : j); }
function jobEarnHTML(s) {
  const E = s.jobEarn || {}, L = Object.keys(E).filter(j => E[j] > 0).map(j => [jobEarnName(j), E[j]]).sort((a, b) => b[1] - a[1]);
  const old = s.jobEarn0 || 0, etc = s.earned - old - L.reduce((a, x) => a + x[1], 0);
  if (etc >= 1e4) L.push(['그 밖에', etc]);
  if (old > 0) L.push(['예전에 번 돈', old]);
  return `<div class="sec-h">💰 번 돈</div><table class="list earn-t"><tr class="sum"><td>합계</td><td>${fmtWon(s.earned)}</td></tr>${L.map(([n, v]) => `<tr><td>${U.esc(n)}</td><td>${fmtWon(v)}</td></tr>`).join('')}</table>`;
}
// 재능을 수치가 높은 것부터: 칸이 두 줄이면 왼쪽 줄 위에서 아래로, 그다음 오른쪽 줄 (tal-col)
function talSorted(p) { return TALENTS_SHOWN.slice().sort((a, b) => p.tal[b.id] - p.tal[a.id]); }
function pfTalTab(p) {
  const gf = gifts(p).filter(k => k !== 'looks' && k !== 'star');
  // 수치가 높은 재능부터, 위에서 아래로: 왼쪽 줄 1~7등, 오른쪽 줄 8~14등 (피드백 18)
  const ts = talSorted(p);
  return `<p class="p-intro">뛰어난 재능: <b>${gf.length ? gf.map(k => TALENT_BY[k].n).join(' · ') : '고르게 평범함'}</b></p><div class="tal-grid tal-col" style="grid-template-rows:repeat(${Math.ceil(ts.length / 2)}, auto)">` + ts.map(t => `<div title="${U.esc(t.d)}"><div class="row"><span>${t.n} <span class="hint">${talentWord(p.tal[t.id])}</span></span><b>${p.tal[t.id]}</b></div>${bar(p.tal[t.id], 100, 'tal')}</div>`).join('') + `</div>`;
}
function pfBornTab(s, p) {
  const r = REGION_BY[s.birthRegion] || REGION_BY[s.region];
  const rows = [['성별', p.g === '여' ? '여성' : '남성'], ['나이', `${age(s)}세 (${s.birthYear}년 ${s.birthMonth + 1}월생)`], ['태어난 곳', `${s.birthPlace || s.place}`], ['성격', `${PERSONA_BY[s.persona].n} — ${PERSONA_BY[s.persona].d}`], ['타고난 건강', `${HEALTH_BY[s.health].n} — ${HEALTH_BY[s.health].d}`], ['인상', p.look]];
  if (s.flags.dream) rows.push(['어릴 적 장래희망', s.flags.dream]);
  if (s.armyExempt) rows.push(['병역', '생계유지 곤란 사유 병역 감면']);
  if (s.armyArt) rows.push(['병역', '예술요원 복무를 마침']); else if (s.artsv) rows.push(['병역', `예술요원 · ${s.artsv.left}개월 남음 · 올해 발표 ${s.artsv.own}번 · 함께한 공연 ${s.artsv.w}번${s.artsv.warn ? ` · 경고 ${s.artsv.warn}번` : ''}`]); // v522
  rows.push(...tcMeRows(s)); // v410 (teacher.js)
  return `<table class="list">` + rows.map(([k, v]) => `<tr><td style="width:120px;color:var(--muted)">${k}</td><td>${U.esc(v)}</td></tr>`).join('') + `</table>` + tcQuitRow(s, false) + tcQuitRow(s, true);
}
// 가족 정보: 집안 형편, 부모님, 형제자매, 배우자·자녀(카드). 프로필의 가족 정보 탭과 가족 배너 창이 같이 쓴다
function famHTML(s) {
  const hw = married(s) ? homeWealth(s) : s.wealth, row = (k, v) => `<tr><td style="width:120px;color:var(--muted)">${k}</td><td>${v}</td></tr>`;
  let h = `<table class="list">` + row('집안 형편', `${wealthWord(hw)} 집 (10단계 중 ${hw})${married(s) ? ` · 나와 배우자 기준 · 태어난 집은 ${wealthWord(s.wealth)} 집` : ''}`);
  if (!graduated(s)) h += row('학원 지원', parentsAlive(s).length ? '성인이 되기 전까지 학원비는 부모님이 내 준다' : '학원비를 대 줄 가족이 없다');
  for (const f of [mom(s), dad(s)].filter(Boolean)) h += row(`${f.rel} ${U.esc(f.name)}`, f.alive ? `${pAge(s, f)}세 · ${U.esc(f.job)} · ${skillLine(f, 3, s)}` : '돌아가셨다');
  if (s.family.single) h += row('아빠', '없음 (엄마 혼자 키우신 집)');
  if (s.olderSib || s.youngerSib) h += row('형제자매', sibText(s));
  h += `</table>`;
  const sp = partner(s);
  const M = nearMap(s);
  if (isSpouse(sp)) h += `<div class="sec-h">💍 배우자</div>` + npcCards(s, [sp], M);
  const ks = kids(s);
  if (ks.length) { h += `<div class="sec-h">👶 자녀 ${ks.length}명</div>` + npcCards(s, ks, M); const k = s.kidTeach && ks.find(x => x.id === s.kidTeach.id); if (k) h += `<button class="soon-banner" data-trk="kidteach"><span class="sb-ic">👶</span><span><span class="sb-t">${U.esc(k.name)}에게 ${U.esc(SKILLS[s.kidTeach.sk].n)} 가르치는 중</span><br><span class="sb-s">${s.kidTeach.left}개월 남음</span></span><span class="sb-n">›</span></button>`; }
  return h;
}
// 가족 배너 창
function panelFamily() { return `<h2>👪 가족</h2>` + famHTML(S); }
// 연인 배너 창: 연인이 있으면 그 사람, 없으면 새로운 만남(성인)
function panelLove() {
  const s = S, pt = partner(s);
  let h = `<h2>💕 연인</h2>`;
  if (pt) return h + npcCards(s, [pt]);
  h += `<div class="empty">없음</div>`;
  if (age(s) >= 19) h += meetHTML(s);
  return h;
}
// 형제자매: 동생이 태어날 때 남동생·여동생을 기록해 둔다
function sibText(s) {
  const g = s.sibG || [], m = g.filter(x => x === '남').length, f = g.filter(x => x === '여').length, unk = s.youngerSib - m - f;
  const down = [m ? `남동생 ${m}명` : '', f ? `여동생 ${f}명` : '', unk > 0 ? `동생 ${unk}명` : ''].filter(Boolean).join(', ');
  return [s.olderSib ? `위로 ${s.olderSib}명` : '', down ? `아래로 ${down}` : ''].filter(Boolean).join(' · ');
}
// 자녀 능력 보기: 재능과 특기, 다니는 학원
function panelKid() {
  const s = S, k = s.people[UI.kid];
  if (!k) return `<div class="empty">찾을 수 없다.</div>`;
  let h = `<h2>${k.g === '여' ? '딸' : '아들'} · ${U.esc(k.name)} <span class="muted" style="font-size:var(--fs-3)">${kidAge(s, k)}세</span></h2>`;
  const gf = gifts(k).filter(x => x !== 'looks' && x !== 'star');
  h += `<p class="p-intro">뛰어난 재능: ${gf.length ? gf.map(x => TALENT_BY[x].n).join(' · ') : '고르게 평범함'} · 성격 ${TRAIT_BY[k.trait].n} · 친밀도 ${Math.round(k.aff)}</p>`;
  h += `<div class="sec-h">재능</div><div class="tal-grid tal-col" style="grid-template-rows:repeat(${Math.ceil(TALENTS_SHOWN.length / 2)}, auto)">` + talSorted(k).map(t => `<div title="${U.esc(t.d)}"><div class="row"><span>${t.n} <span class="hint">${talentWord(k.tal[t.id])}</span></span><b>${k.tal[t.id]}</b></div>${bar(k.tal[t.id], 100, 'tal')}</div>`).join('') + `</div>`;
  const ls = learnedSkills(k);
  h += `<div class="sec-h">특기</div>` + (ls.length ? `<table class="list">` + ls.sort((a, b) => lv(k, b) - lv(k, a)).map(x => `<tr><td style="width:110px">${SKILLS[x].n}</td><td><b>${lvi(k, x)}레벨</b></td></tr>`).join('') + `</table>` : `<div class="muted">아직 배운 특기가 없다.</div>`);
  const les = Object.keys(k.lessons || {}).filter(x => k.lessons[x] > s.t);
  const kt = s.kidTeach && s.kidTeach.id === k.id ? s.kidTeach : null;
  if (les.length || kt) h += `<div class="sec-h">배우는 중</div>` + les.map(x => `<div class="ms">${SKILLS[x].les ? SKILLS[x].les.n : SKILLS[x].n + ' 학원'} · ${k.lessons[x] - s.t}개월 남음 · 월 ${fmtWon((SKILLS[x].les ? lesCost(k, x) : 20) * 1e4)}</div>`).join('') + (kt ? `<div class="ms">내가 직접 ${josa(SKILLS[kt.sk].n, '을를')} 가르치는 중 · ${kt.left}개월 남음</div>` : '');
  return h;
}
// 정보 표: [이름, 값] 줄은 표로, { h, items } 는 제목 + 목록, { h, bars } 는 제목 + 막대 (숙련도)
// 7등급 직업의 몇 번째 등급인지: 노란 별(채운 별) + 빈 별, 합쳐서 7개
function tierStars(k) { k = U.clamp(Math.round(k), 0, 6); return ` <span class="tstars">${'★'.repeat(k + 1)}<i>${'☆'.repeat(6 - k)}</i></span>`; }
function infoTable(rows) {
  let h = '', tb = [];
  //   v340: r.btn — 줄 끝에 붙는 버튼 (미리 만든 조각 — 구독자 순위의 [순위표 ›])
  const flush = () => { if (tb.length) h += `<table class="list">` + tb.map(r => `<tr><td style="width:130px;color:var(--muted)">${U.esc(r[0])}</td><td>${U.esc(r[1])}${r[2] != null ? tierStars(r[2]) : ''}${r.btn || ''}</td></tr>`).join('') + `</table>`; tb = []; };
  for (const r of rows) {
    if (!r) continue;
    if (Array.isArray(r)) { tb.push(r); continue; }
    flush();
    if (r.bars) { h += `<div class="sec-h">${U.esc(r.h)}</div>` + mastBars(r.bars); continue; }
    // html: 미리 만든 조각을 그대로 (라이브온 배너 등)
    if (r.html != null) { h += (r.h ? `<div class="sec-h">${U.esc(r.h)}</div>` : '') + r.html; continue; }
    // 사람은 배너로 (v177): items에 { who: id, t: 글자, sub: 작은 글자 }를 넣으면 배너 묶음으로 그린다
    const it = r.items.filter(x => !(x && x.who)), wh = r.items.filter(x => x && x.who && S.people[x.who]);
    h += `<div class="sec-h">${U.esc(r.h)}</div>` + (wh.length ? `<div class="pbn-list">${wh.map(x => pbnHTML(S.people[x.who], x.t, x.sub)).join('')}</div>` : '') + (it.length ? it.map(x => `<div class="ms">· ${potH(U.esc(x))}</div>`).join('') : wh.length ? '' : '<div class="muted">없음</div>');
  }
  flush();
  return h;
}
// 막대 목록: 숙련도(0~100)·특기 레벨. 이름(+유행 같은 꼬리표) | 막대(20칸마다 눈금) | 숫자
function mastBars(L, cls = '', wrap = '') {
  if (!L.length) return '<div class="muted">아직 없음</div>';
  return `<div class="mb ${wrap}">${L.map(x => `<div class="mb-r"><span class="mb-n">${U.esc(x.n)}${x.tag ? `<i class="mb-tag${x.down ? ' down' : ''}">${U.esc(x.tag)}</i>` : ''}</span><div class="mb-bar ${cls}"><i style="width:${U.clamp(x.v, 0, 100)}%"></i></div><b>${x.txt != null ? U.esc(x.txt) : Math.floor(x.v)}</b></div>`).join('')}</div>`;
}
// 곡을 직접 만드는 직업은 직업 창에 곡 컨셉 숙련도를, 원고를 쓰는 영화감독은 각본 숙련도를 함께 보여 준다
const SONG_JOBS = ['idol', 'band', 'solo'];
function panelTrk() {
  const s = S, key = UI.trk || '', [k, id] = key.split(':');
  const gone = `<div class="empty">지금은 진행 중이 아니다.</div>`;
  if (k === 'c') { UI.jobId = id; return panelJob(); }
  if (k === 'w') {
    const w = s.projects[+id];
    if (!w) return gone;
    const T = WORK_TYPES[w.type], cast = workPeople(s, w);
    const rows = [['진행', T.status(s, w)], ['끝나는 때', `${ymLater(s, w.left)} (${w.left}개월 남음)`]];
    if (w.co) rows.push(['제작', w.co]);
    if (w.slot) rows.push(['일정', '끝날 때까지 일정 한 칸이 묶인다']);
    if (cast.length) rows.push({ h: '함께하는 사람', items: cast.map(x => ({ who: x.id, t: x.name, sub: `${x.job} · ${relWord(x)}` })) });
    return `<h2>${T.ic} ${U.esc(T.n)}${w.title ? ` 「${U.esc(w.title)}」` : ''}</h2>` + infoTable(rows);
  }
  if (key === 'kidteach') {
    const kt = s.kidTeach, x = kt && s.people[kt.id];
    if (!x) return gone;
    let h = `<h2>👶 ${U.esc(x.name)}에게 ${U.esc(SKILLS[kt.sk].n)} 가르치기</h2>` + infoTable([['남은 기간', `${kt.left}개월 (일정 한 칸이 묶인다)`], [`${x.name}의 ${SKILLS[kt.sk].n}`, `${lvi(x, kt.sk)}레벨`], [`내 ${SKILLS[kt.sk].n}`, `${lvi(me(s), kt.sk)}레벨`], ['내 교육', has(me(s), 'edu') ? `${lvi(me(s), 'edu')}레벨` : '없음']]);
    h += `<div class="sec-h">할 수 있는 일</div>` + actRow({ t: '그만 가르치기', h: '묶여 있던 일정 칸이 다음 달부터 풀린다', ok: true, danger: true, run: s => { s.kidTeach = null; return `${x.name}에게 ${josa(SKILLS[kt.sk].n, '을를')} 가르치는 걸 그만뒀다.`; } }) + actRow({ t: `${x.name} 능력 보기`, ok: true, btn: '보기', run: () => { UI.kid = x.id; UI.overlay = 'kid'; return ''; } });
    return h;
  }
  if (key === 'scandal' && s.scandal) {
    const sc = s.scandal, T = SC[sc.id];
    return `<h2>🔥 ${U.esc(T.n)}</h2>` + infoTable([['시작', `${ymLater(s, sc.t - s.t)}`], ['사람들이 하는 말', scText(T.claim, s)], ['실제로는', scText(T.know[sc.truth], s)], ['내 대응', sc.resp ? { apo: (T.lab || {}).apo || '사과문', deny: (T.lab || {}).deny || '해명', prove: '증거로 반박', sue: '법적 대응', quiet: '침묵', hiatus: '자숙' }[sc.resp] : '아직 고르지 않았다']]);
  }
  if (key === 'hiatus' && s.hiatus) return `<h2>🤐 자숙</h2>` + infoTable([['까닭', s.hiatus.n], ['끝나는 때', `${ymLater(s, s.hiatus.left)} (${s.hiatus.left}개월 남음)`], ['그동안', '직업 활동과 지원을 할 수 없다']]);
  if (key === 'brands') {
    const B = s.brands || [];
    if (!B.length) return gone;
    return `<h2>📺 광고 모델</h2>` + infoTable(B.map(x => { const b = BRAND_BY[x.id]; return [b.n, `${b.cat} · 모델료 ${fmtWon(x.fee)} · ${ymLater(s, x.end - s.t)}까지`]; }));
  }
  if (key === 'army' && s.army) return `<h2>🪖 군 복무</h2>` + infoTable([['전역', `${ymLater(s, s.army.left)} (${s.army.left}개월 남음)`], ['월급', `${fmtWon(100e4)} (생활비는 들지 않는다)`], ['일정', '복무하는 동안 모든 칸이 묶이고 특기를 연습할 수 없다']]);
  if (key === 'ill' && s.ill) return `<h2>${s.ill.wander ? '🌀' : s.ill.mil ? '🪖' : '🏥'} ${U.esc(s.ill.n)}</h2>` + infoTable([[s.ill.wander || s.ill.mil ? '남은 기간' : '회복', `${s.ill.left}개월 남음`], ['일정', s.ill.wander ? '회사 연습시간 · 촬영처럼 정해진 일 말고는 모든 칸이 묶인다' : s.ill.mil ? '모든 일정이 멈춘다' : s.ill.all ? '모든 칸이 치료로 묶인다' : '한 칸이 치료로 묶인다']]);
  const p = me(s);
  const bonus = ks => ks.map(x => `${SKILLS[x].n} ${has(p, x) ? lvi(p, x) + '레벨' : '(안 배움)'}`).join(' · ');
  if (key === 'uni' && s.edu.uni) return `<h2>🎓 ${U.esc(s.edu.uni.n)}</h2>` + infoTable([['졸업', `${ymLater(s, s.edu.uni.end - s.t)} (${s.edu.uni.end - s.t}개월 남음)`], ['빨리 느는 특기', bonus(s.edu.uni.bonus)], ['등록금', s.wealth >= 5 && parentsAlive(s).length ? '부모님이 내 주신다' : `학자금 대출 (매달 ${fmtWon(70e4)}씩 빚)`]]);
  if (key === 'hs' && s.edu.hs) return `<h2>🏫 ${U.esc(s.edu.hs)}</h2>` + infoTable([['졸업', `${ymLater(s, 19 * 12 - s.t)}`], ['빨리 느는 특기', bonus(s.edu.hsBonus || [])]]);
  const pt = partner(s);
  if (key === 'pt' && pt) return `<h2>${pt.rel === '배우자' ? '💍' : '💕'} ${U.esc(pt.name)}</h2>` + infoTable([['관계', pt.rel], ['나이 · 직업', `${pAge(s, pt)}세 · ${pt.job}`], ['성격', TRAIT_BY[pt.trait].n], ['친밀도', `${Math.round(pt.aff)}`], ['만난 곳', pt.met || '-'], ['특기', skillLine(pt, 3)]]);
  return gone;
}
// ───── 백과사전 (v184): 위쪽 '📚 백과사전' 버튼. 탭 두 개 — 진로(직업 설명 + 시작하는 법) · 생활(생활 박스 네 칸 안의 것이 언제 열리는지) ─────
const DICT_TABS = [['career', '🧭 진로'], ['life', '🏠 생활'], ['school', '🏫 학교 운영']]; // v438: 학교 운영 (schdx.js)
// 직업마다 시작하는 길과 그 조건: [길, 조건]. 지원 항목(JOB_APPLY · ACT_APPLY)의 show · ok · why에서 옮겨 적었다. 조건을 바꾸면 여기도 같이 고친다
const CAREER_REQ = {
  idol: [['기획사 아이돌 오디션', '11~24세 · 노래 · 랩 · 춤 중 하나를 할 줄 알아야 한다 · 일본 · 미국 기획사는 일본어나 영어도 본다']],
  band: [['밴드 만들기', '14세부터 · 보컬 · 기타 · 베이스 · 드럼 · 키보드 중 하나가 8레벨 이상'], ['인디 밴드 구인 공고에 지원', '14세부터 · 위 파트 중 하나가 18레벨 이상'], ['기획사 밴드 연습생 오디션', '13~24세 · 보컬 · 기타 · 베이스 · 드럼 · 키보드 중 하나가 12레벨 이상 (피아노를 배우면 키보드도 절반씩 는다) · 한국 소형 · 중형 기획사'], ['기획사에 밴드 데모 보내기', '인디 밴드 멤버가 다 모이면']],
  solo: [['인디 가수로 시작하기', '15세부터 · 보컬이나 랩이 12레벨 이상'], ['기획사 솔로 오디션', '15~30세 · 노래나 랩을 할 줄 알아야 한다 · 붙으면 솔로 연습생으로 들어가고, 혼자 설 실력이 되면 회사가 데뷔를 정한다 · 이미 인디 가수로 활동 중이면 붙는 대로 곧바로 계약한다 · 일본 · 미국 기획사는 일본어나 영어도 본다']],
  player: [['연주가로 활동 시작', '14세부터 · 악기 하나가 15레벨 이상']],
  dancer: [['프리랜서 댄서로 시작하기', '15세부터 · 댄스 25레벨 이상'], ['댄스팀 입단 오디션', '15~35세']],
  actor: [['드라마 · 영화 오디션 (직업이 없을 때 · 배우 창의 지원 탭)', '8세부터 · 연기 10레벨 이상 · 붙으면 배우 일을 시작한다'], ['배우 소속사 오디션', '8~40세'], ['지금 소속사를 통해 연기 시작하기', '14세부터 · 음악 소속사에 있을 때 · 연기 15레벨 이상'], ['소속사 없이 배우 시작하기', '19세부터 · 연기 15레벨 이상']],
  variety: [['예능 출연 신청 (직업이 없을 때 · 예능인 창의 지원 탭)', '10세부터'], ['예능인으로 활동 시작하기', '16세부터 · 예능 25레벨 이상 · 팬 5천 명이 넘거나 예능에 나가 좋은 반응을 얻은 적이 있어야 한다'], ['방송사 개그맨 공채 시험', '19~34세 · 예능 25레벨 이상 · 1년에 한 번']],
  youtube: [['라이브온 채널 열기', '14세부터 · 아이돌 연습생은 열 수 없다'], ['버튜버 개인세 준비', '14세부터 · 아바타 값이 든다 · 그림 실력이 있어야 고를 수 있는 아바타도 있다'], ['MCN 가입 신청', '채널을 하는 중 · MCN마다 정한 구독자 수를 넘어야 한다']],
  vidol: [['버츄얼 아이돌 기획사 오디션', '14세부터 · 개인 채널이 없거나 개인세 버튜버일 때 · 일본 회사는 일본어도 본다']],
  model: [['배우 · 모델 소속사 모델 오디션', '14~32세'], ['프리랜서 모델로 시작하기', '16세부터 · 외모 · 운동신경 재능과 연기로 본다']],
  voice: [['방송사 전속 성우 공채', '18~35세 · 연기 25레벨 이상 · 방송사마다 1년에 한 번'], ['프리랜서 성우로 시작하기', '18세부터 · 연기 30레벨 이상']],
  composer: [['작곡가로 활동 시작', '14세부터 · 작곡 15레벨 이상']],
  lyricist: [['작사가로 활동 시작', '14세부터 · 작사 15레벨 이상']],
  producer: [['프로듀서로 나서기', '작곡 40레벨 이상 · 작곡가로 평판 30을 쌓았거나 히트곡 2곡 (가수 출신이면 작곡 50레벨 + 팬 5만 명으로 대신)'], ['기획사 사내 프로듀서 채용', '20세부터 · 위 조건을 채웠거나 프로듀서로 앨범을 만든 적이 있어야 한다']],
  anr: [['기획사 A&R 채용', '20세부터']],
  trainer: [['기획사 트레이너 채용', '20세부터 · 보컬 · 랩 · 댄스 · 악기 중 하나가 30레벨 이상']],
  marketer: [['기획사 마케팅팀 채용', '20세부터']],
  headhunter: [['서치펌 헤드헌터 채용', '20세부터 · 업계에서 일한 경력이 있으면 유리하다']], // v407
  get teacher() { return [['학교 교사 지원', `해마다 ${TCJ.jm}~${TCJ.j2}월 · 그 교과 교원자격증 · ${TCL.em}월에 임용고시 · ${SCH.th}세까지`]]; }, // v411 (teacher.js)
  get schown() { return [['학교 세우기', `${SO.age}세부터 · 업계나 교직에서 일한 지 ${SO.exp / 12}년 · 위쪽 '학교 설립'에서`]]; }, // v436 (schow.js)
  // v250: 번역가 (translator.js TL_NEED · tlCoKeys)
  translator: [['프리랜서 번역가로 시작하기', '18세부터 · 영어나 일본어가 25레벨 이상'], ['회사 번역가 채용', '20세부터 · 영어나 일본어가 35레벨 이상 · 중형 · 대형 기획사 · MCN · CP사 · 영상 제작사 · 애니 제작사 · 방송사']],
  director: [['단편영화 찍으며 시작하기', '16세부터 · 연출 15레벨 이상'], ['영상 제작사 연출부 (조감독)', '20세부터 · 연출 25레벨 이상']],
  writer: [['시나리오 작가로 시작하기', '16세부터 · 작문 15레벨 이상']],
  webtoon: [['도전 만화에 올리기', '14세부터 · 그림 15 · 작문 10레벨 이상'], ['웹툰 공모전', '14세부터 · 그림 25 · 작문 20레벨 이상 · 1년에 한 번'], ['CP사 투고', '16세부터 · 그림 25 · 작문 20레벨 이상']],
  webnovel: [['자유 연재에 올리기', '14세부터 · 작문 15레벨 이상'], ['웹소설 공모전', '14세부터 · 작문 25레벨 이상 · 1년에 한 번'], ['CP사 투고', '16세부터 · 작문 25레벨 이상']],
  illust: [['일러스트레이터로 시작하기', '14세부터 · 그림 20레벨 이상']],
  prof: [['대학원 진학 (대학원 길)', '21~45세 · 대학을 졸업해야 한다 · 박사를 마치면 교수 임용에 지원한다'], ['겸임교수 (현장 경력 길)', '25세부터 · 이어지는 현장 경력 5년 이상 · 그 직업 4등급 이상'], ['전임교수 (현장 경력 길)', '25세부터 · 현장 경력 10년 이상 · 그 직업 5등급 이상 · 대학 졸업'], ['산학협력중점교수 (현장 경력 길)', '25세부터 · 현장 경력 15년 이상 · 대학 졸업']],
  tutor: [['학원 · 인강 강사 채용', '20세부터 · 학업이나 영어가 25레벨 이상']],
  editor: [['프리랜서 영상 편집자로 시작하기', '16세부터 · 영상 편집 20레벨 이상'], ['스트리머 전담 편집자 구하기', '17세부터 · 영상 편집 25레벨 이상'], ['영상 제작사 · MCN 편집팀 채용', '20세부터 · 영상 편집 30레벨 이상']],
  acttrainer: [['배우 소속사 연기 트레이너 채용', '20세부터 · 연기 30레벨 이상'], ['기획사 연기 트레이너 채용', '20세부터 · 연기 30레벨 이상 · 연기를 배우는 소속 가수가 있는 곳만']],
  animator: [['프리랜서 애니메이터로 시작하기', '16세부터 · 그림 20레벨 이상'], ['애니 제작사 작화팀 채용', '18세부터 · 그림 30레벨 이상']],
  adir: [['단편 애니메이션 만들기', '16세부터 · 연출 · 그림 20레벨 이상 · 제작비가 든다'], ['애니 제작사 연출부 (각 화 연출)', '20세부터 · 연출 25레벨 이상']],
  get agency() { return [['회사 차리기 (메인 화면 왼쪽 「회사 설립」)', `20세부터 · 자본금 ${fmtWon(1e8)} · 다른 회사와 소속 계약이 없을 때`]]; }, // v257: 물가가 곱해지게 볼 때마다 만든다
};
// v460: 영재에게 오는 연락 (prodigy.js PDG_K · PDG_MA — 알려지는 것은 열 살부터, 약속은 시작할 나이 두 해 전부터 RC_.pre)
[['idol', 'idol', '노래 · 춤 영재'], ['band', 'band', '연주 영재'], ['vidol', 'vt', '노래 · 예능 영재'], ['actor', 'act', '연기 영재']].forEach(([id, k, w]) => CAREER_REQ[id].push(['집으로 온 연락', `${Math.max(10, PDG_MA[k] - RC_.pre)}세부터 · 알려진 ${w} · ${PDG_MA[k] > 10 ? `${PDG_MA[k]}세가 되면 ` : ''}오디션 없이 계약 창으로 간다`]));
// 백과사전 한 칸: 제목 + [이름, 설명] 줄들 (+ 맨 아래 덧붙일 것)
function dxBox(title, rows, foot) { return `<div class="dx-box">${title ? `<div class="dx-h">${title}</div>` : ''}${rows.map(([n, c]) => `<div class="dx-r"><b>${U.esc(n)}</b><span>${U.esc(c)}</span></div>`).join('')}${foot || ''}</div>`; }
// 백과사전 → 구직활동 (v185): '시작하는 법' 칸의 '(직업) 지원하러 가기'. 구직활동에 지금 그 직업이 있으면 그 직업 탭을 고른 채로 연다
// 회사 대표는 구직활동이 아니라 메인 화면 회사 박스에서 차려서 버튼이 없다
// v206: 지원할 수 없는 곳은 구직활동에 보이지 않아서, 지금 지원할 수 있는 곳이 있어야 넘어간다
function apjFor(s, id) { return jobApplies(s).find(a => a.trk === id && apVis(s, a)); } // v363: 닫힌 공개 오디션밖에 없는 직업도 (예약하러)
function dxGoHTML(s, id) {
  if (!JOB_APPLY.some(a => a.trk === id)) return '';
  const C = CAREERS[id], has = !!apjFor(s, id);
  return `<div class="dx-go">${has ? '' : `<span class="hint">${trackOn(s, id) ? '지금 하고 있어서 새로 지원할 곳이 없다' : '지금은 지원할 수 있는 곳이 없다'}</span>`}<button class="btn sm primary" data-gojob="${id}"${has ? '' : ' disabled'}>${C.ic || ''} ${U.esc(C.n.replace(/ \(.*\)$/, ''))} 지원하러 가기 ›</button></div>`;
}
function goApplyJob(id) {
  const a = S && apjFor(S, id);
  if (!a) return;
  const y = $('#pcard').scrollTop;
  UI.apF = { job: a.g || '기타', ty: '', q: '', sz: '', now: false, dd: false }; UI.apCard = null; // v363: 그 직업을 골라 둔 채로
  openPanel('applyjob');
  UI.apjFrom = { y }; renderPanel();
}
// 구직활동 → 백과사전으로 돌아가기: 보던 자리로
function dictBack() { const y = UI.apjFrom ? UI.apjFrom.y : 0; UI.apjFrom = null; openPanel('career'); requestAnimationFrame(() => requestAnimationFrame(() => { $('#pcard').scrollTop = y; })); }
function panelCareer() {
  const tab = DICT_TABS.some(([k]) => k === UI.dictTab) ? UI.dictTab : 'career';
  return `${UI.dictFrom === 'applyjob' ? '<button class="btn sm ghost back-btn" data-dictfromback>← 구직활동</button>' : ''}<h2>📚 백과사전</h2><div class="ap-row pf-tabs">${DICT_TABS.map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-dicttab="${k}">${n}</button>`).join('')}</div>` + (tab === 'life' ? dictLifeHTML(S) : tab === 'school' ? dictSchHTML(S) : dictCareerHTML(S));
}
// 진로 탭: 예전 진로 백과사전 그대로 + 직업마다 '시작하는 법'
function dictCareerHTML(s) {
  let h = `<p class="p-intro">직업을 얻은 뒤에는 일정에서 직업 관련 활동을 할 수 있다. 직업은 여러 개를 같이 할 수 있지만, 소속 계약은 한 번에 한 곳과만 할 수 있다. 직업마다 '시작하는 법'에 지원할 수 있는 나이와 꼭 필요한 특기를 적었다. 군 복무 중에는 지원할 수 없다.${agencyContract(s) ? `<br><b>지금 계약:</b> ${U.esc(agencyContract(s))}` : ''}</p>`;
  for (const g of CAREER_GROUPS) {
    const open = UI.openGroups[g.id];
    h += `<div class="sec-h tog" data-grp="${g.id}">${open ? '▾' : '▸'} ${g.n}</div>`;
    if (!open) continue;
    for (const [sub, sn] of g.subs) {
      const list = CAREER_PLAN.filter(c => c.g === g.id && c.sub === sub);
      // v196: 하위 분류(음악 · 방송·영상 · 사무직)도 트리처럼 접고 펼친다 (처음엔 펼침)
      const sk = `${g.id}:${sub}`, so = UI.openGroups[sk] !== false;
      if (sn) h += `<div class="sec-h tog dict-sub" data-grp="${sk}">${so ? '▾' : '▸'} ${sn} <span class="n">${list.length}</span></div>`;
      if (sn && !so) continue;
      if (sn) h += `<div class="dict-subb">`;
      for (const c of list) {
        const C = CAREERS[c.id];
        if (!C) { h += `<div class="act"><div><div class="a-t">${U.esc(c.n)}<span class="tag soon">준비 중</span></div><div class="a-h">다음 업데이트에서 열려요${c.soon ? ' · ' + U.esc(c.soon) : ''}</div></div></div>`; continue; }
        const t = s.tracks[c.id];
        // 안 하는 직업의 덧붙임: 끝난 사연 · 현황 (v183: '직업 지원에서 시작할 수 있어요'는 뺐다, v184: 회사 차리는 곳은 '시작하는 법'으로)
        const note = t.endNote || (C.status && C.status(s, t)) || '';
        // 지금 하는 일은 현황 아래에 그 직업 설명도 함께 보여 준다
        h += `<div class="act" style="border:none;padding-bottom:0"><div><div class="a-t">${C.ic || ''} ${U.esc(C.n)}${trackOn(s, c.id) ? '<span class="tag">진행 중</span>' : ''}</div><div class="a-h">${U.esc(trackOn(s, c.id) && C.status ? careerStatus(s, c.id) : C.desc || '')}</div>${trackOn(s, c.id) && C.status && C.desc ? `<div class="hint">${U.esc(C.desc)}</div>` : ''}${trackOn(s, c.id) || !note ? '' : `<div class="hint">${U.esc(note)}</div>`}</div></div>`;
        if (CAREER_REQ[c.id]) h += dxBox('📋 시작하는 법', CAREER_REQ[c.id], dxGoHTML(s, c.id));
        if (c.id === 'agency' && typeof CO_DD !== 'undefined') h += dxBox('🏢 내 회사의 돈 · 크기', CO_DD) + dxBox('📈 주식 · 월급 · 배당', SH_DD); // v357 (company.js) · v487 (shares.js)
        if (c.id === 'agency' && typeof POT_DD !== 'undefined') h += dxBox('⭐ 잠재력 별', POT_DD); // v417 (company.js)
        if (c.id === 'agency' && typeof CO_SD !== 'undefined') h += dxBox('🏢 내 회사의 스태프 · 시설', CO_SD); // v366 (company.js)
        if (c.id === 'agency' && typeof CORS_SD !== 'undefined') h += dxBox('🔬 내 회사의 연구', coRsSD()); // v477 (cors.js)
        if (c.id === 'agency' && typeof DV_SD !== 'undefined') h += dxBox('🏛️ 내 회사의 본부', DV_SD); // v394 (lead.js)
        if (typeof CB_SD !== 'undefined' && (c.id === 'agency' || LD_ALL.includes(c.id) && c.id !== 'headhunter' || ['idol', 'solo', 'band'].includes(c.id))) h += dxBox('🗓️ 활동 계획표', CB_SD); // v396 (cbplan.js)
        if (typeof PV_SD !== 'undefined' && (c.id === 'agency' || (LD_ALL.includes(c.id) && c.id !== 'anr' && c.id !== 'headhunter') || PV_ME.includes(c.id))) h += dxBox('🗓️ 활동 방침', PV_SD); // v397 (policy.js)
        if (typeof VU_SD !== 'undefined' && (c.id === 'agency' || c.id === 'vidol' || c.id === 'marketer' || c.id === 'trainer')) h += dxBox('🎙️ 버츄얼 기수의 단체곡', VU_SD); // v398 (vtunit.js)
        if ((c.id === 'solo' || c.id === 'band') && typeof MY_ALB_SD !== 'undefined') h += dxBox('💿 내가 직접 내는 앨범', MY_ALB_SD); // v378 (music.js)
        if ((c.id === 'idol' || c.id === 'solo' || c.id === 'band') && typeof SIGN_ALB_SD !== 'undefined') h += dxBox('💿 회사가 내는 앨범', SIGN_ALB_SD); // v379 (music.js)
        if ((c.id === 'idol' || c.id === 'solo' || c.id === 'band' || c.id === 'agency') && typeof WAL_SD !== 'undefined') h += dxBox('🌏 세계 가수의 앨범', WAL_SD); // v381 (walbum.js)
        if (['agency', 'idol', 'trainer', 'actor', 'acttrainer'].includes(c.id) && typeof CU_SD !== 'undefined') h += dxBox('🗒️ 트레이닝 매니저와 커리큘럼', CU_SD); // v402 (curri.js)
        if (['agency', 'idol', 'trainer', 'actor', 'acttrainer'].includes(c.id) && typeof TQ_SD !== 'undefined') h += dxBox('📋 월말평가와 코칭', TQ_SD); // v403 (monthly.js)
        if (['agency', 'idol', 'solo', 'trainer'].includes(c.id) && typeof AU_SD !== 'undefined') h += dxBox('📺 오디션 프로그램', AU_SD); // v404 (audition.js)
        if (['agency', 'producer', 'idol', 'solo', 'band'].includes(c.id) && typeof PD_SD !== 'undefined') h += dxBox('🎧 사내 프로듀서', PD_SD); // v405 (pdteam.js)
        if (['agency', 'editor', 'youtube'].includes(c.id) && typeof ED_SD !== 'undefined') h += dxBox('🎞️ 편집자와 편집 방향', ED_SD); // v405 (edteam.js)
        if ((c.id === 'agency' || LD_ALL.includes(c.id)) && typeof SF_SD !== 'undefined') h += dxBox('🔎 서치펌', SF_SD); // v406 (searchfirm.js)
        if (c.id === 'agency' && typeof SFY_SD !== 'undefined') h += dxBox('🔎 내 서치펌', SFY_SD); // v408 (sfco.js)
        if ((c.id === 'actor' || c.id === 'acttrainer') && typeof AC_SD !== 'undefined') h += dxBox('🎭 연기 레슨과 배우 연습생', AC_SD); // v401 (actteam.js)
        if (c.id === 'headhunter' && typeof HF_SD !== 'undefined') h += dxBox('🤝 헤드헌터의 일', HF_SD); // v407 (headhunter.js)
        if (c.id === 'teacher' && typeof TC_SD !== 'undefined') h += dxBox('🏫 교사의 일', TC_SD, DX_SCH); // v411 (teacher.js)
        if (c.id === 'schown' && typeof SO_SD !== 'undefined') h += dxBox('🏛️ 이사장의 일', SO_SD(), DX_SCH); // v436 (schow.js)
        if (c.id === 'composer') h += dxBox('🎼 쓴 곡이 가는 길', CMP_SD); // v531 (cmp.js)
        if (c.id === 'anr' && typeof ANR_SD !== 'undefined') h += dxBox('🎧 A&R 팀이 하는 일', ANR_SD); // v383 (musicstaff.js)
        if (typeof LD_SD !== 'undefined' && LD_ALL.includes(c.id)) h += dxBox('👑 직급', c.id === 'marketer' ? LD_MKD.concat(LD_SD) : LD_SD); // v391 · v392 (lead.js)
        if (c.id === 'agency' && typeof WCO_TDD !== 'undefined') h += dxBox('🏢 업계 회사의 운영 성향', WCO_TDD); // v351 (worldco.js)
        for (const a of (C.actions ? C.actions(s, t) : []).filter(a => !a.danger)) h += actRow(a);
        if (trackOn(s, c.id) && C.actions && C.actions(s, t).some(a => a.danger)) h += `<div class="hint" style="margin:0 0 var(--sp-2)">그만두기·탈퇴는 그 직업 창 '정보' 탭 맨 아래에서 할 수 있어요</div>`;
      }
      if (sn) h += `</div>`;
    }
  }
  return h;
}
// 생활 탭: 생활 박스 네 칸(장비 · 집 · 지속 관리 · 기타) 안의 것이 언제 열리는지. 장비 · 지속 관리 · 시술은 자료(EQUIP · SUBS · SURGERY)에서 바로 만든다
function dictLifeHTML(s) {
  let h = `<p class="p-intro">메인 화면 아래쪽 생활 네 칸에 무엇이 언제 생기는지와 학교 · 공연장 · 인간관계 · 검색 · 영재에서 쓰는 규칙을 적었다. 장비 · 기타 칸은 새로 할 수 있는 게 생기면 빨간 점이 뜬다.</p>`;
  const eq = Object.values(EQUIP).filter(x => !x.slot).map(x => [`${x.ic} ${x.n}`, `${x.k.map(k => SKILLS[k].n).join(' · ')} 특기를 배우면${x.out ? ' · 집 자리를 차지하지 않는다' : ''}`]);
  const van = Object.values(EQUIP).filter(x => x.slot).map(x => [`${x.ic} ${x.n}`, `${x.min}세부터 · 일정 칸이 하나 늘어난다`]);
  h += `<div class="sec-h">🎛️ 장비</div><div class="lnote">혼자 나가 살면(독립) 직접 들일 수 있다. 본가에 사는 동안에는 한 특기를 여섯 달 넘게 연습하면 부모님이 그 장비를 가끔 사 주신다. 기획사 숙소에 살면 숙소 연습실 장비를 쓴다. 장비는 3단계까지 올릴 수 있다.</div>`;
  h += dxBox('', [['들일 수 있는 수', `본가는 집안 형편에 따라 2 · 4 · 6개, 혼자 사는 집은 크기에 따라 ${Object.values(SIZE_EQ).join(' · ')}개`]]) + dxBox('장비마다 열리는 때', eq.concat(van));
  h += `<div class="sec-h">🏠 집</div>` + dxBox('', [
    ['본가 (부모님 집)', '처음부터 · 19세부터는 생활비를 조금 낸다'],
    ['이사 (월세 · 전세 · 매매)', '19세부터 · 지금 사는 곳 · 서울 · 강남 · 고향으로 갈 수 있다 · 기획사 숙소에 살거나 군 복무 중에는 못 한다'],
    ['전세 · 매매 대출', '전세 · 내 집은 모자란 돈을 대출로 채우고 매달 갚는다'],
    ['집 팔기', '내 집에 살 때'],
    ['본가로 돌아가기', '혼자 살 때 · 부모님이 살아 계시면'],
    ['독립 권유', '26세부터 본가에 계속 살면 부모님이 나가 살라고 하신다 (한 번은 버틸 수 있다)'],
    ['대출 · 빚 한 번에 갚기', '대출이나 빚이 생기면'],
    ['형제자매에게 돈 빌리기', '19세부터 · 형제자매가 있을 때'],
    ['집 크기 제한', '결혼하면 원룸에 살 수 없고, 자녀가 셋이면 아파트에 산다']]);
  h += `<div class="sec-h">🧾 세금</div><div class="lnote">금액은 처음 물가 기준이다. 물가를 따라 오른다.</div>` + dxBox('', TX_DD); // v503 (tax.js)
  const subs = Object.values(SUBS).map(x => [x.n, x.kids ? '아이가 생기면 · 4~18세 아이마다 정한다' : `${x.min || 14}세부터${x.side ? ` · ${SIDE_N[x.side]} 일을 하는 동안` : ''}${x.lvs ? ' · 1~3단계' : ''}`]);
  h += `<div class="sec-h">🥗 지속 관리</div><div class="lnote">매달 돈이 나간다. 군 복무 중에는 쓸 수 없다 (자녀 교육비는 빼고).</div>` + dxBox('', subs);
  h += `<div class="sec-h">💉 기타</div>` + dxBox('', [['📚 새 특기 배우기', '19세부터 · 석 달에 한 번 · 아직 안 배운 특기를 골라 학원에 등록한다']]
    .concat(Object.values(SURGERY).map(x => [`💉 ${x.n}`, `${x.min}세부터 · 평생 한 번`]))
    .concat([['✈️ 여행 다녀오기', '19세부터 · 반년에 한 번']]));
  // v355: 학교 창 · 검색 창에 있던 풀이 글을 여기로 (사용자: "저런 설명류는 다 삭제" — 설명은 백과사전에만)
  // v460: 화술 (person.js persWith · TALK_W)
  // v463: 자녀의 길 (kid.js · heir.js)
  h += `<div class="sec-h">👶 자녀의 길</div>` + dxBox('', [
    ['특기 배우기', '4~9세 · 플레이어의 일에 쓰이는 특기를 곁에서 보고 익힌다 · 가장 중요한 특기 하나와 재능에 맞는 특기 한두 개 · 하는 일이 없으면 가장 오래 한 일에서 · 따로 사는 아이는 배우지 않는다'],
    ['꿈', '10세부터 · 가진 특기를 쓸 수 있는 꿈을 스스로 고른다 · 많이 자란 특기와 재능에 맞는 쪽을 고르기 쉽다 · 지치면 꿈을 바꾸기도 한다'],
    ['고등학교', '15세 11월에 스스로 지원해 다른 아이들과 겨룬다 · 시험 · 대회 · 공연 · 장학금 · 졸업도 똑같이 겪는다'],
    ['졸업 뒤', '꿈의 일을 준비하거나, 대학에 가거나, 일을 시작한다 · 꿈에 맞는 일을 할 수 있으면 그 일부터, 아니면 가장 잘하는 특기로 할 수 있는 일 (학업은 누구나 배우니 절반만 친다) · 할 일이 없으면 구직 중이고 3월마다 다시 찾는다 · 혼자 하는 일을 하다가도 꿈의 일을 할 수 있게 되면 옮긴다'],
    ['혼자 하는 일', '댄서 · 연주가 · 일러스트레이터 · 번역가 · 편집자 · 강사 · 그 특기가 10레벨이 되면 시작한다 (강사는 스무 살부터)'],
    ['소속 없이 시작하는 일', `플레이어와 같은 조건이 되면 스스로 시작한다 · 배우 (연기 ${SELF_LV.actor.acting}레벨) · 모델 (외모 · 운동신경 · 연기) · 성우 (연기 ${SELF_LV.voice.acting}레벨) · 웹툰 작가 (그림 ${SELF_LV.webtoon.art} · 작문 ${SELF_LV.webtoon.script}레벨) · 웹소설 작가 (작문 ${SELF_LV.webnovel.script}레벨) · 솔로 가수 (보컬이나 랩 ${SELF_SOLO}레벨) · 작곡가 (작곡 ${SELF_LV.composer.compose}레벨) · 작사가 (작사 ${SELF_LV.lyricist.lyric}레벨) · 시나리오 작가 (작문 ${SELF_LV.writer.script}레벨) · 연출감독 (연출 ${SELF_LV.director.direct}레벨) · 애니메이터 (그림 ${SELF_LV.animator.art}레벨) · 애니메이션 감독 (연출 · 그림 ${SELF_LV.adir.art}레벨과 모아 둔 돈 ${fmtWon(ADIR_SHORT_COST)}) · 밴드 (꿈이 밴드이고 파트 하나가 ${SELF_BAND}레벨 이상이며, 나머지 파트의 지망생이 모일 때) · 스트리머 (꿈이 방송이거나 예능 · 화술 · 게임을 가장 잘할 때) · 개인 버튜버 (꿈이 버츄얼일 때) · 한 번 그만둔 일은 스스로 다시 시작하지 않는다`],
    ['선생님', '대학에서 교직 과정을 밟거나 나중에 교육대학원에 들어가 자격증을 딴다 · 가을에 학교에 지원하고 임용고시를 본다 · 플레이어가 이사장이나 교장인 학교에도 지원한다'],
    ['모아 둔 돈', '어른이 된 자녀는 번 돈의 5분의 1을 모은다 · 증여받은 주식의 배당도 쌓인다 · 그 자녀로 이어서 하면 함께 받는다'],
    ['자녀로 이어서 하기', '다니던 고등학교와 학과가 그대로 이어진다 · 대학생이면 다니던 대학의 학년 그대로 · 혼자 하는 일을 하고 있었으면 그 일로, 일한 햇수 그대로 · 어린 형제자매는 부모님이 하던 일에서 특기를 배우고 같은 길을 걷는다'],
    ['부모가 세운 회사', '이름 · 규모 · 평판 · 돈 · 소속 그룹 · 버츄얼 기수 · 연습생 · 직원 · 제휴 학교 그대로 세계의 회사로 남는다 · 분야가 여럿이면 분야마다 따로 남는다 · 만들던 작품은 그 회사가 이어서 낸다 · 대표는 맡겨 둔 CEO, 없으면 본부장, 둘 다 없으면 다른 경영인이 맡는다 · 부모가 가진 주식은 이어 하는 자녀가 물려받고, 가장 많은 주주면 성인이 된 뒤 대표로 취임할 수 있다 · 살아 있는 부모는 회장 (소형 회사는 창업자)으로 남는다 · 그 뒤로는 다른 회사처럼 스스로 자라거나 기운다 · 세계에 빈자리가 없으면 문을 닫는다'],
    ['자녀의 일', '세계의 다른 사람과 똑같이 빈자리에 지원해 뽑히거나, 만드는 일은 소속 없이 스스로 시작한다 · 작곡가 · 작사가 · 프로듀서 · 연출감독 · 시나리오 작가 · 애니메이션 감독 · 애니메이터 · 편집자 · 강사와 회사의 A&R · 마케터 · 트레이너 · 헤드헌터 (스물세 살부터) · 이어 하면 다니던 회사와 자리, 월급, 참여한 작품 수와 히트가 그대로다'],
    ['배우 · 모델 · 예능인 · 성우', '세계의 신인과 같은 길로 데뷔하거나, 예능인이 아니면 소속 없이 시작한다 · 데뷔할 때 플레이어의 인지도가 30 이상이면 기사가 나고, 처음 인기가 조금 높다 (인지도 100이면 30%, 50이면 7%) · 이어 하면 인기 · 소속사와 남은 계약 · 지난 작품과 상 · 고정 프로그램이 그대로다'],
    ['웹툰 · 웹소설 · 방송', '스스로 연재하거나 채널을 연다 · 연재는 바로 플랫폼의 정식 연재로 시작한다 · 버츄얼 아이돌은 소속사가 새 기수를 뽑을 때 지원한다 (열여덟 살부터) · 이어 하면 연재 중인 작품과 독자, 완결작, 채널과 구독자, 소속이 그대로다'],
    ['오디션 · 연습생', '열두 살부터 스스로 오디션을 본다 · 플레이어 회사의 오디션에도 지원하고, 꿈이 맞으면 자녀 카드에서 연습생으로 권할 수 있다 · 또래보다 실력이 많이 모자라면 낙하산 소문이 난다 · 이어 하면 그 회사의 연습생 그대로다'],
    ['아이돌 · 밴드 · 솔로', '연습생이던 자녀는 회사가 짠 팀이나 솔로로 데뷔하고, 밴드는 스스로 팀을 만난다 · 솔로 가수와 밴드는 소속사 없이도 시작한다 · 플레이어가 속한 팀에는 들어오지 않는다 · 처음 팬은 배우와 같고, 팀이면 그 멤버의 몫만큼만 높다 · 이어 하면 팀 · 멤버 · 앨범 · 팬 · 소속사와 남은 계약이 그대로다'],
    ['첫 계약', '열아홉 살이 안 된 자녀가 처음으로 회사와 계약할 때는 플레이어에게 동의를 묻는다 · 말리면 친밀도가 5 떨어지고, 열아홉 살이 될 때까지 어느 회사에도 지원하지 않는다'],
    ['회사로 부르기', '가족과 가까운 사람 (친밀도 65부터)에게 직원 자리를 권할 수 있다 · 받아들일지는 사이와 지금 벌이로 정해진다 · 그 자리에 바라는 실력보다 많이 모자라면 낙하산 소문이 난다'],
    ['함께 일하기', '자녀가 하는 일이 맞으면 부를 수 있다 · 작곡가와 프로듀서는 앨범의 곡, 배우와 성우는 작품의 배역, 방송하는 자녀는 합방과 예능 · 결과는 두 사람의 실력으로 정해진다 · 차트와 시상식에서 자녀의 이름에 딸 · 아들이 붙는다']]);
  h += `<div class="sec-h">💼 사람들의 일</div>` + dxBox('', [
    ['정하는 법', '업계에서 활동하지 않는 어른은 가장 잘하는 특기의 일을 한다 · 어느 특기도 10레벨이 안 되면 회사원'],
    ['특기와 일', '보컬 · 랩 · 연기는 트레이너 · 댄스는 댄서 · 악기와 작곡은 연주가 · 그림은 일러스트레이터 · 영어와 일본어는 번역가 · 영상 편집과 연출은 편집자 · 학업과 교육은 강사 · 사업 · 화술 · 작문 · 작사 · 예능 · 게임 · 스카우트는 마케터'],
    ['공부를 잘한 사람', '대학을 나와 공부를 잘했으면 의사 · 변호사 · 약사 · 회계사 · 개발자 · 은행원 · 공무원이 된다'],
    ['자기 가게', '28세부터는 드물게 하던 일을 그만두고 자영업을 하거나 카페를 연다']]);
  h += `<div class="sec-h">🗣️ 화술</div>` + dxBox('', [
    ['느는 길', '예능 수업을 받거나 예능인 · 스트리머 · 버츄얼 아이돌 · 강사로 일하면 조금씩 함께 는다. 방송 쪽 학교의 예능 수업, 대학의 방송연예과, 토론 동아리, 강좌에서도 는다'],
    ['쓰이는 곳', '예능 출연, 스트리머와 버츄얼 아이돌의 방송, 솔로 가수의 오디션 프로그램, 강사의 영상과 특강, 인터뷰의 재치 있는 답, 협상과 영입에 쓰인다']]);
  h += `<div class="sec-h">🏫 학교</div>` + dxBox('', [
    ['고등학교 지원', '11월 입시 · 두 곳까지 · 적어 둔 지원서가 그대로 들어가고, 둘 다 떨어지면 집 근처 일반고에 간다'],
    ['학비', '공립은 학비가 없다. 사립 예고 · 외고는 학비가 있다 — 집 형편 상위 30%는 상위 학교까지 · 중위 40%는 중위까지 · 하위 30%는 하위 학교까지 다닐 수 있다. 형편 밖 학교도 장학금을 받을 만큼 잘하면 갈 수 있다 (장학금을 주는 수는 학교마다 다르다)'],
    ['미달', '다른 곳에 붙었거나 형편이 안 되는 사람은 합격자에 들지 않아서, 지원이 많아도 미달일 수 있다'],
    ['일반고', '집 근처 · 입시 · 학비 없음 · 실기 수업은 없지만 학원 · 혼자 연습은 그대로 할 수 있다'],
    ['시험', '7월 · 12월 기말'],
    //   v409: 학교의 자리 (teacher.js)
    ['담임', '반마다 한 명 · 해마다 3월에 새로 정한다. 과목 선생님이 함께 맡는다'],
    ['학과장', '학과마다 한 명 · 그 학과 과목을 가르치는 선생님 가운데서 해마다 3월에 · 교직 8년부터 (없으면 그 아래에서도)'],
    ['교감 · 교장', '학교마다 한 명씩 · 수업과 담임은 맡지 않는다. 사립의 교감은 그 학교 선생님 가운데 교직 15년 · 학과장 3년을 채운 사람부터, 교장은 그 학교 교감이나 다른 학교 교장을 지낸 사람 가운데서 정한다'],
    ['교육 실적', '가르친 학생 · 그 과목으로 받은 대회 상 · 담임을 맡은 반에서 나온 연습생과 데뷔한 제자. 해마다 2월에 맡은 학생이 한 해 동안 는 만큼과 함께 평가해 다음 자리를 정할 때 본다'],
    ['정년', '선생님은 62살에 은퇴한다'],
    //   v410: 교원자격증 · v508: 임용고시 (teacher.js · tcexam.js)
    ['교원자격증', '음악 · 국어처럼 교과마다 따로다 (직업 → 교사). 대학에서 교직 과정을 듣고 졸업하거나 교육대학원 2년을 마치면 나온다'],
    ['교직 과정', '대학 2학년 3월에 한 번 고른다 · 학과마다 고를 수 있는 교과가 다르다 · 4학년 5월에 교육실습'],
    ['교육대학원', `대학을 졸업했거나, 졸업하지 않았어도 그 교과의 업계 경력이 ${TCL.iy}년 있으면 들어간다 (수학 · 사회 · 과학은 대학 졸업만) · 그 교과 전공 하나가 ${TCL.lv}레벨부터 · 일하면서 다닐 수 있다`],
    ['임용고시', `해마다 ${TCL.em}월 · 학교에 지원한 사람이 본다 · 공립과 사립이 같은 시험 · 1차 결과는 12월 · 1월에 수업 실연과 면접 · 최종 결과는 2월. 그 교과에서 가장 잘하는 전공으로 보고, 그 전공 특기 · 교육 · 학업과 업계 경력을 본다 · 졸업을 앞둔 사람도 볼 수 있다. 붙은 것은 그해에만 쓴다`],
    ['선생님이 되는 길', '사립은 1차에 붙은 지원자와 옮기려는 다른 학교 선생님 가운데서 학교가 고르고, 명성 · 교원 수당 · 교사 만족도가 높은 학교가 먼저 고른다. 공립은 점수순으로 붙고 교육청이 학교를 정한다'],
    //   v365: 장래희망 · 진로 가이드 (game.js guideSt · events.js hs_wish · hs_guide · college · guide_job)
    ['장래희망', '고등학교에 들어가면 진로 희망서에 해 보고 싶은 직업을 세 가지까지 적는다 (나중에 정해도 된다). 처음 고를 때는 지금 하는 일이나 어릴 적 꿈이 미리 짚여 있고, \'학과 · 특기 맞춤\' 탭은 내 학과와 잘하는 특기에 맞는 직업 8개까지다. 언제든 구직활동 · 학교 · 무직 창에서 바꿀 수 있다. 장래희망은 추천에만 쓰고 특기 · 재능 · 합격 가능성 · 돈은 바뀌지 않는다'],
    ['고3 진로 점검', '3학년 3월에 일도 지원 결과도 없으면 한 번 — 지망마다 지금 특기 · 지금 낼 수 있는 곳 · 다음 시기 · 이어지는 학과'],
    ['졸업 후 진로', '3학년 12월 (다른 창에 밀리면 1~2월) — 대학 7학과 · 졸업 후 취업 도전 (바로 \'취직\' 창) · 대학에 가지 않고 직접 정하기 (일을 하고 있으면 지금 일 계속하기). 장래희망과 이어지는 학과에 지망이 붙는다'],
    ['취직', '고교 · 대학을 마칠 때 일이 없으면 (지원 결과를 기다리면 그 뒤에), 학교를 마치고 여섯 달 동안 일이 없을 때 (끌 수 있다), 무직 창의 \'취직\'에서 뜬다. 장래희망 (모자라면 잘하는 특기)에 맞는 실제 자리 세 곳까지를 상 · 중 · 하로 — 그 세 곳 안에서 가장 어려운 곳이 상, 가장 쉬운 곳이 하다 (가장 쉬운 곳도 35%가 안 되면 무소속으로 바로 시작하는 일을 하로). 지금 낼 수 있는 곳은 바로 지원하고, 다른 달에 열리는 곳은 회사 창 구인활동에서 예약한다'],
    ['같은 꿈', '내 학교 창의 같은 반 친구 꿈이 내 장래희망과 같으면 \'같은 꿈\', 넓은 분야 (방송 · 그림)가 겹치면 \'같은 분야\''],
    //   v363: 구직활동 (회사 검색창처럼 — 화면에 있던 풀이 글을 여기로)
    ['구직활동', `맨 위 직업 목록 (분야마다 묶음)에서 직업을 고르면 그 직업을 시작할 수 있는 회사 종류 탭과 회사만 남는다. 회사 · 자리 이름으로 찾을 수 있고, 크기와 '지금 지원 가능'으로 거른다. 맨 위 장래희망 단추를 누르면 그 직업으로 거르고, 장래희망 자리는 \'N지망\'을 달고 앞에 선다. 회사를 누르면 그 회사의 구인활동 (공개 오디션 · 공채 · 채용 · 가입 신청 · 투고)이 따로따로 나오고, '회사' · '재정' 탭은 검색 창과 같다. 무소속은 회사 없이 혼자 시작하는 일이다. 지금 지원할 수 없는 곳은 보이지 않는다 — 닫힌 공개 오디션 · 공채와 다시 지원할 날을 기다리는 자리는 다음 달과 함께 보인다. 개그맨 공채는 해마다 3월, 교수 임용은 해마다 10월에 열리고, 학교 교사는 해마다 ${TCJ.jm}~${TCJ.j2}월에 ${TCJ.ap}곳까지 지원한다. 전속 성우 공채는 방송사마다 정한 달에 한 번 열린다. 닫힌 공채와 교사 채용은 구인활동에서 예약할 수 있고, 같은 달에 서로 다른 공채에는 각각 지원할 수 있다. 그 밖의 채용은 수시라 달에 관계없이 지원하고, 같은 회사의 같은 자리에 다시 지원하려면 지원한 달부터 6개월을 기다린다 (붙거나 그만둬도 다시 세지 않는다). 수시는 예약할 수 없다. 직업은 ${JOB_CAP}개까지 같이 할 수 있다.`],
    //   v362: 공개 오디션 시기 (game.js AUD_PM · audWhy · npc.js tpAudRound)
    ['공개 오디션', '기획사 · 버츄얼 기획사 · 배우 · 모델 소속사 · 댄스팀은 회사마다 한 해에 두 번, 정한 달에 공개 오디션을 연다 (1 · 7월, 2 · 8월, 3 · 9월, 4 · 10월, 6 · 12월 가운데 하나 — 5 · 11월은 교내 연합 오디션 달). 떨어져도 그 회사의 다음 오디션에 다시 지원할 수 있지만, 공개 오디션은 한 달에 한 곳만 지원한다 (아이돌 · 밴드 · 솔로 · 버츄얼 · 댄스팀 · 배우 · 모델 통틀어). 지망생도 그달 열린 곳 가운데 한 곳만 골라 지원한다 — 회사의 크기 · 평판과 지난 오디션 (합격선 · 몇 명 가운데 몇 명이 붙었는지)을 보고, 모자라면 작은 회사로 가거나 쉰다. 그래서 대형 기획사가 여럿 여는 달에는 작은 회사에 오는 지원자가 준다. 길거리 캐스팅 · 교내 연합 오디션은 따로다. 공개 오디션의 한 달 한 곳은 개그맨 · 전속 성우 공채와 교수 임용에는 걸리지 않는다. 닫힌 공개 오디션은 회사 창 \'구인활동\'에서 예약할 수 있다 (그달 이미 다른 곳에 냈으면 그 회사의 다음 회차도). 같은 회사는 한 회차에 한 자리만. 예약한 달이 되면 진행이 멈추고 지원할지 묻는다 — 같은 달 예약이 여럿이면 한 창에서 한 곳만 고른다. 지원하거나 \'이번엔 안 함\'을 고르면 예약은 끝나고, 회사가 문을 닫으면 풀린다.'],
    ['기업 오디션', '내 회사가 여는 일반 오디션은 분야마다 6개월에 한 번 (달은 아무 때나). 16살부터는 교내 오디션이 있는 실용음악 예고 학생은 잘 지원하지 않고 (열에 하나), 그 밖의 학생 · 졸업생은 반쯤 지원한다 — 지원자는 대체로 중학생이다']]);
  // v424: 세계의 공연장 (venue.js)
  h += `<div class="sec-h">🎪 공연장</div>` + dxBox('', [
    ['공연장', '단독 공연과 콘서트는 세계에 있는 공연장을 빌려 연다. 크기마다 두세 곳이 열려 있고, 크기를 고른 다음 공연장을 고른다. 체육관부터의 큰 공연장은 수도권과 광역시에만 있다'],
    ['지역', '강남권 · 서울은 대관료가 비싸고 관객이 잘 든다. 지방으로 갈수록 싸고 관객이 덜 온다. 좌석과 무대 · 연출비는 크기가 같으면 어디나 같다'],
    ['문 닫는 공연장', '오래된 공연장은 드물게 문을 닫고, 얼마 뒤 가까운 지역에 새 공연장이 생긴다. 빌려 둔 공연장이 문을 닫으면 같은 크기의 다른 곳에서 연다'],
    ['업계 가수의 공연', '업계의 그룹 · 밴드 · 솔로 가수도 팬 수에 맞는 공연장에서 단독 공연을 연다. 최근 공연은 검색 창의 공연장 · 팀 카드에서 본다'],
    ['페스티벌', '국내 페스티벌 넷 (6~9월)과 해외 대형 페스티벌 둘 (미국 4월 · 일본 8월)이 해마다 열린다. 업계의 밴드 · 솔로 가수 · 그룹이 팬 수에 맞는 곳에 서고, 팬이 가장 많은 팀이 마지막 순서를 맡는다. 국내는 한 팀이 한 해에 한 곳만 선다. 밴드 멤버와 솔로 가수는 3월에 국내 섭외를 받고, 1월에 해외 초청을 받을 수 있다. 해외 초청은 국내 팬이 아주 많거나 그 나라 팬이 5만 명이 넘어야 온다. 해외 무대에서는 그 나라 팬이 늘고, 잘하면 대중 호감도가 크게 오르고, 반응이 나쁘면 떨어진다. 해마다 선 팀은 검색 창의 공연장 칸에서 본다']]);
  // v515: 연주가 · 댄서의 일감 (gig.js)
  h += `<div class="sec-h">🎹 연주가</div>` + dxBox('', [
    ['등급', `${PL_TIERS.join(' → ')}. 세션 · 연주 앨범 · 독주회를 잘 해낼수록 점수가 쌓이고, 업계 평판이나 팬 가운데 하나가 그 등급만큼 되면 오른다. 거장은 악기에 이어진 재능도 좋아야 한다`],
    ['켜 두는 일', '세션 일 찾기는 처음 보는 팀이 나를 더 자주 떠올리게 하고, 자작곡 쓰기는 달마다 한 곡씩 쌓아 여섯 곡이 모이면 연주 앨범이 나온다 (더 쌓아 두면 완성도가 오른다). 연주 영상은 팬을, 레슨은 꾸준한 수입을, 합주 모임은 아는 연주자를 늘린다. 자작곡과 레슨에 시간을 쓰면 내 악기가 느리게 는다'],
    ['독주회', `${SKILLS.guitar.n} · 베이스 · 피아노 · 키보드 · 드럼 모두 열 수 있다. 내 악기 ${PL_RC.lv}레벨과 연주 앨범 한 장부터 지원 탭에서 공연장을 빌려 열고, 이름이 알려지면 공연장이 먼저 부른다`],
    ['연주 경연', `해마다 ${PL_CONTESTS[0].m + 1}월에 다섯 악기가 따로 열린다. 지원 탭에서 대회 넉 달 전부터 신청하고, 경연 준비를 켜 두면 성적이 오른다. 상대는 모두 세계에 실제로 있는 연주자이고, 피아노 대회에는 키보드 연주자도 나온다`],
    ['국제 콩쿠르', `피아노와 기타에만 있고 ${PL_CONTESTS[1].a[0]}~${PL_CONTESTS[1].a[1]}세만 나간다. 국내 경연에서 입상한 적이 있어야 한다. 심사 기준에 못 미치면 그 순위는 비워 둔다`],
    ['예술요원', `병역을 마치지 않은 남자가 국제 콩쿠르 2위 안에 들면 입대하지 않는다. 군사교육 한 달을 받고 ${ART.n}개월 동안 연주가로 활동하며, 해마다 내 이름의 발표 ${ART.own}번이나 남과 함께하는 공연 ${ART.w}번을 채워야 한다. 두 번 못 채우거나 연주가를 그만두면 취소되고 입대한다`],
    ['업계 평판', '세션 · 공연 · 독주회 · 경연을 잘 해낼수록 오른다. 높을수록 덜 오르고 달마다 조금씩 식어서, 꾸준히 일해야 높은 평판이 지켜진다. 높으면 의뢰가 자주 오고 보수가 는다'],
    ['협연', `${PL_TIERS[2]}부터 다른 가수와 밴드의 단독 공연에 내 이름을 걸고 선다. 그 팀의 팬이 나를 알게 된다`],
    ['공연 세션', '다음 달에 단독 공연을 여는 가수가 연주 팀의 한 자리를 맡긴다. 합주에 들어가는 한 달 동안 다른 세션은 오지 않는다'],
    ['밴드 마스터', `같은 가수와 공연을 ${PL_LIVE.n}번 이상 잘 치른 ${PL_TIERS[PL_LIVE.tier]}부터 제안이 온다. 그 가수의 공연마다 내 자리가 정해지고 나머지 악기에 부를 사람을 내가 고른다. 고른 사람의 실력이 공연 평가의 절반이다. 보수는 공연 세션의 두 배이고 그 가수의 녹음에도 먼저 불린다. 가수가 활동을 마치거나 한 해 쉬거나, 공연이 잇달아 나쁘면 끝난다. ${PL_LIVE.max}명까지 맡는다`]]);
  h += `<div class="sec-h">🎧 세션과 댄서의 일감</div>` + dxBox('', [
    ['일감이 오는 곳', '업계 팀의 실제 활동에서만 온다. 녹음 세션과 안무는 곡이 정해지고 발매를 기다리는 앨범, 뮤직비디오는 발매 전달, 음악방송은 곡을 낸 달, 공연 백댄서는 그달에 단독 공연이나 페스티벌에 서는 팀, 시상식 무대는 12월 후보에 오른 팀이다. 맞는 팀이 없는 달에는 일감도 없다'],
    ['댄서의 일', `켜 둔 일대로 저절로 맡는다. 처음 하는 일 · 시상식 무대 · 단골 팀과 다른 팀의 일이 겹칠 때만 고르는 창이 뜬다`],
    ['댄서 일의 결과', '화제 · 반응 좋음 · 무난 · 아쉬움 · 혹평 다섯 가지. 무난은 잃는 것이 없다. 아쉬움이면 그 팀이 한동안 부르지 않고, 혹평이면 더 오래 부르지 않으며 팬이 조금 빠진다'],
    ['안무 시안', `${DANCER_TIERS[3]}부터 아이돌 그룹의 타이틀곡에 시안을 낸다. 그 곡을 맡기로 한 업계 안무가의 시안과 겨룬다. 뽑히면 내 안무 실력이 곡의 힘에 들어가고, 발매한 뒤 무대의 결과가 나온다. 크게 잘되면 챌린지가 번져 음원 힘이 더 커진다`],
    ['댄스팀', `팀원은 모두 세계에 실제로 있는 댄서이고, 맞는 사람이 없으면 빈자리로 둔다. 팀마다 맡는 가수가 정해져 있어 그 가수들의 무대를 잡아 준다. 신뢰가 쌓이고 등급이 오르면 ${DC_RK.join(' → ')} 순으로 자리가 오른다`],
    ['댄스 경연 방송', `「${DC_SHOW.n}」은 ${DC_SHOW.ev}년마다 ${DC_SHOW.m[0] + 1}월부터 넉 달 동안 열린다. 댄스팀들이 팀원의 실력으로 겨뤄 ${DC_SHOW.cut.slice(0, 3).join('팀 → ')}팀으로 줄고 마지막에 우승 팀이 정해진다. 우승한 팀은 세 해 동안 일이 는다`],
    ['댄서의 부상', '지칠수록, 배틀에 나갈수록, 서른을 넘길수록 다치기 쉽다. 다친 동안 무대 일과 배틀은 쉬고 안무 일은 할 수 있다'],
    ['자리를 맡는 사람', '업계의 세션 연주자 · 안무가와 실력 · 이름값을 견준다. 처음 보는 팀은 평판이 높을수록 나를 떠올린다'],
    ['곡에 닿는 몫', '녹음 세션은 그 앨범 모든 곡의 완성도에, 타이틀곡 안무는 타이틀곡의 힘에 내 실력이 들어간다. 원래 맡기로 한 사람보다 잘하면 오르고 못하면 내린다'],
    ['팀의 기억', '잘한 팀은 다음에 먼저 부르고 보수를 더 준다. 아쉬웠던 팀은 한동안 부르지 않는다. 기억은 팀마다 따로이고 해마다 반으로 옅어진다']]);
  // v442: 가까이 지내기 (rel.js)
  h += `<div class="sec-h">🤝 인간관계</div>` + dxBox('', [
    ['가까워지기', '함께 지내는 사람과는 달마다 저절로 가까워진다. 같은 그룹 · 밴드 · 연습생 동기가 가장 빠르고, 같이 사는 가족, 같은 반 · 학원 · 팀 · 교무실 사람과 가르치는 제자, 플레이어 회사 사람, 같은 학교의 다른 반 · 같은 회사의 다른 팀 차례다. 다정하거나 수다스러운 사람과는 더 빨리, 차갑거나 직설적인 사람과는 더 천천히 가까워진다'],
    ['저절로 오르는 끝', `친밀도가 오를수록 천천히 오르고, 그룹 · 밴드는 ${NEAR.grp[1]}, 가족은 ${NEAR.fam[1]}, 같은 반 · 같은 팀은 ${NEAR.mid[1]}, 플레이어 회사는 ${NEAR.co[1]}, 다른 반 · 다른 팀은 ${NEAR.slow[1]}에서 멈춘다. 그 위는 함께 겪은 일로만 오른다`],
    ['멀어지기', '떨어져 지낸 지 1년이 지나면 한 해에 3쯤 멀어지고, 떨어질 때 친밀도의 절반에서 멈춘다. 가족은 따로 살아도 멀어지지 않는다. 플레이어나 그 사람이 군 복무 중인 동안에도 멀어지지 않는다'],
    ['데이트', '연인 · 배우자와 한 사람에 반년 두 번까지. 반년 넘게 데이트하지 않으면 멀어진다. 새로운 만남에서 잘된 상대와도 만난 지 1년 동안 데이트할 수 있다'],
    ['놀기', '일정에 \'친구와 놀기\'를 넣으면 달마다 친구 한 명과 조금 가까워진다'],
    ['떠남', `만난 사람도 세계에 사는 사람과 똑같이 나이가 들면 세상을 떠난다. 가족 · 연인과 같은 그룹 · 같은 반 · 같은 팀 사람, 친밀도 ${LOSS.near} 이상인 사람은 부고 창이 뜨고 (한 달에 ${LOSS.win}번까지), 플레이어 회사 사람과 예전에 함께 일한 사람은 소식 한 줄로 나온다. 빌린 돈은 그 사람의 가족에게 이어서 갚는다`]]);
  // v461: 세계 남자의 군대 (mil.js)
  h += `<div class="sec-h">🪖 군 복무</div>` + dxBox('', [
    ['누가 언제', `한국 남자는 ${MIL.a[0]}세부터 ${MIL.a[1]}세 사이에 ${MIL.n}개월 복무한다. 대부분 ${MIL.a[0]}~${MIL.a[0] + 2}세에 간다. 외국인과 국제 콩쿠르 2위 안에 든 연주자는 가지 않는다`],
    ['미루는 사람', '이름을 알리는 활동을 하는 사람과 회사 소속 연습생은 미루다가 대부분 25~27세에 간다. 활동이나 연습생을 접으면 그다음 1월에 간다'],
    ['복무하는 동안', '배우 · 솔로 가수 · 작가는 새 작품이 없고 크리에이터는 채널을 쉰다. 회사 직원 · 트레이너 · 정교사는 휴직하고 월급이 나가지 않는다. 팀장과 학교 보직은 내놓는다. 소속사 계약과 나이 제한은 그동안 멈춘다'],
    ['그룹 · 밴드', `팀마다 따로 가거나 함께 간다. 따로 가면 남은 멤버들이 활동하고, 남은 사람이 둘보다 적으면 그동안 팀이 쉰다. 함께 가면 아직 안 간 멤버가 같은 달에 모두 가고 팀은 ${MIL.n}개월 쉰다. 맏이와 막내의 나이 차가 ${MILT.gap}살을 넘으면 따로 간다`],
    ['팀이 쉬는 동안', '새 앨범이 없고 팬이 한 달에 0.7%씩 준다. 복무하는 멤버가 있는 동안에는 그 멤버의 탈퇴와 논란, 팀의 해체와 재계약이 없다'],
    ['플레이어의 팀', '따로 가는 팀이면 플레이어가 복무하는 동안 남은 멤버들이 활동을 이어 가고, 함께 가는 팀이면 플레이어가 입대하는 달에 모두 간다. 함께 가는 팀은 맏이가 27세인 해 12월에는 더 미룰 수 없다. 소속사가 없는 밴드는 플레이어가 없으면 쉰다'],
    ['플레이어 회사의 그룹', "그룹 탭의 '멤버 입대'에서 '따로'와 '함께' 가운데 고른다. 가는 때는 저절로 정해진다"],
    ['전역하면', '하던 일과 자리로 돌아온다. 기간제 교사는 입대할 때 계약이 끝난다'],
    ['소식', '가족 · 연인 · 가까운 사람 · 플레이어의 회사와 그룹 사람 · 관심 인물 · 업계 거물의 입대와 전역은 소식 한 줄로 나온다']]);
  h += `<div class="sec-h">🔍 검색</div>` + dxBox('', [
    ['찾기', '이름 한 칸으로 회사 (문 닫은 회사까지) · 학교 · 업계 인물 · 팀 · 사람을 한꺼번에 찾는다. 칩으로 갈래를 좁히고, 전체에서는 갈래마다 6개까지 보인다. 이름 칸이 비면 최근에 본 카드 · 회사와 학교 전체 목록 · 알게 된 업계 인물 · 관심 인물이 나온다'],
    ['사람', '세계에 사는 사람(아이 · 학생 · 지망생 · 연습생 · 선생님 · 트레이너 · 업계 사람)은 이름을 써야 나온다. 한 사람으로 활동하는 업계 인물은 업계 인물 줄 하나로 나온다'],
    ['특기', '플레이어의 눈으로 본 현재 레벨의 범위와 잠재력 별이 나온다. 스카우트가 높을수록 범위가 좁아지고, 스카우트가 없으면 잠재력을 볼 수 없다. 가족 · 멤버 · 제자는 정확히, 플레이어 회사 사람은 회사의 눈으로 보인다. 그 사람의 일에 맞는 특기부터 여섯까지 나온다'],
    ['지난 기록', `업계를 떠난 지 오래된 사람과 끝난 팀은 이름을 두 글자 이상 쓰면 결과 맨 아래에 나온다 (${PAST.max}줄까지). 그때의 활동 기간 · 마지막 일 · 상 · 지난 일이 보이고, 그 뒤로도 나이가 들어 세상을 떠난다`],
    ['관심 인물', `카드의 \'관심 인물\'을 켜면 그 사람의 큰 소식 (데뷔 · 이적 · 큰 성공 · 논란 · 은퇴 · 부고)이 온다. ${SR_EY.fl}명까지. 라이벌 · 가까운 동료 · 데뷔 동기는 저절로 켜지고 여기에 세지 않는다`],
    ['회사 돈 · 계약', '계약은 조사해야 보인다. 돈이 붙는 회사는 \'재정\' 탭에 금액이 지금 물가로 나온다 (법인세는 1월에 정해 3월에 내고, 남는 돈이 많으면 3월에 배당한다)']]);
  h += `<div class="sec-h">🕵️ 조사와 접촉</div>` + dxBox('', [
    ['조사', `플레이어 회사의 캐스팅 디렉터나 헤드헌터가 있으면 카드의 \'조사\'로 그 사람을 알아볼 수 있다. 한 달 걸리고, 한 사람이 한 번에 하나씩 맡는다 (밴드는 팀 하나). 끝나면 ${SC_.keep}달 동안 특기 범위와 잠재력이 지원자 창과 같은 눈으로 보이고, 계약이 끝나는 때와 꿈도 보인다. 조사하는 동안에도 원래 일은 그대로 한다. 서치펌에 다니는 헤드헌터는 본인이 한 명씩 조사한다`],
    ['접촉', `조사를 마친 사람 가운데 플레이어 회사에 들어올 자리가 있는 사람에게 할 수 있다. 음악 기획사 · 버츄얼 아이돌 기획사는 소속 없는 지망생을 연습생으로, 레이블은 소속 없는 밴드 · 솔로 가수를, MCN은 소속 없는 스트리머 · 버튜버를, 어느 회사든 일이 없는 스태프를 직원으로 부른다. 전문 CEO가 맡은 회사로는 부를 수 없다. ${RC_.adult}세 아래면 부모님께 연락한다. 지망생이 와 줄 가능성은 회사의 크기와 평판이 높을수록 커지고, 어릴수록 · 꿈이 다를수록 · 공부를 잘할수록 작아진다. 연습생을 시작할 나이 (아이돌 ${TP.age.idol[0]}세 · 밴드 ${TP.age.band[0]}세 · 버츄얼 ${TP.age.vt[0]}세)가 안 됐으면 ${RC_.pre}년 전부터 약속만 하고, 그 나이가 되는 해에 들어온다. 거절당하면 ${RC_.cd}달 동안 다시 접촉할 수 없다`],
    ['다른 회사 사람에게 접촉', `밴드 · 솔로 가수에게는 계약이 끝나는 달에 제의하기로 미리 걸어 둘 수 있다. 재계약하지 않기로 했을 때만 제의를 듣는다. 계약이 ${RC_TP.ct[0]}~${RC_TP.ct[1]}달 남았으면 몰래 접촉할 수도 있고, 응하면 계약이 끝나는 달에 옮겨 온다. 연습생은 몰래 접촉하는 길뿐이고, 응하면 다음 달에 옮겨 온다. 스태프는 몰래 접촉해도 거의 응하지 않는다 (${pctN(RC_TP.st)}). 서치펌에 지목해 의뢰하면 서치펌이 그 사람에게 먼저 묻는다`],
    ['템퍼링', `다른 회사와 계약한 가수 · 연습생에게 몰래 접촉하는 일. 접촉한 달에 ${pctN(RC_TP.hit)} (거절당하면 ${pctN(RC_TP.no)}), 약속한 뒤에는 달마다 ${pctN(RC_TP.mon)}로 걸린다. 걸리면 템퍼링 논란이 돼 평판과 소속 그룹의 팬 충성도가 떨어지고, 약속은 없던 일이 된다. 그 회사 사람에게는 ${RC_TP.ban}달 동안 접촉할 수 없다`],
    ['의뢰에 추천', `서치펌을 운영하거나 서치펌에서 헤드헌터로 일하면, 조사한 스태프 · 경영진을 맡은 의뢰에 추천할 수 있다. 플레이어가 맡은 의뢰면 추천 창의 명단에 그 사람이 들어가고, 헤드헌터가 맡은 의뢰면 그 사람부터 접촉한다`]]);
  h += `<div class="sec-h">🌟 영재</div>` + dxBox('', [
    ['영재', `해마다 열 살이 되는 아이들 가운데 노래 · 춤 · 연기 · 예능 · 연주 · 그림 · 공부에서 재능이 가장 뛰어난 아이가 영재다. 재능이 아주 높은 아이가 없는 해에는 그 분야의 영재도 없다. 열 살에서 열다섯 살 사이에 한 번 세상에 알려진다. 노래 · 춤 · 연기는 ${PF.video.n} 영상으로, 나머지는 그때 방송 중인 예능 가운데 어울리는 프로그램에 나와서 알려진다. 열에 셋쯤은 끝내 알려지지 않는다`],
    ['영재의 데뷔', `알려진 영재가 가수로 데뷔하면 첫 팬이 ${DEB_FM.yj[1]}배다. 한 팀에 둘 이상이면 ${DEB_FM.yj[2]}배다. 노래 · 춤 · 연기 · 예능 · 연주 영재는 끝내 알려지지 않아도 ${DEB_FM.yj[0]}배다`],
    ['영재의 캐스팅', `노래 · 춤 · 연주 영재에게는 음악 기획사, 예능 · 노래 영재에게는 버츄얼 아이돌 기획사, 연기 영재에게는 배우 소속사가 알려진 다음 달에 부모님께 연락한다 (아직 어리면 그 일을 시작할 나이 두 해 전에). 어디로 갈지는 회사의 크기와 평판, 아이의 꿈과 나이, 함께 연락한 다른 회사로 정해진다. 플레이어 회사는 조사를 마쳐야 연락할 수 있다`],
    ['영재와 학교', `그림 영재에게는 만화애니메이션고가, 공부 영재에게는 외고와 상업고가 알려진 다음 달에 입학을 권한다. '재능 있는 중학생 찾기' 홍보에 힘쓰는 학교일수록 자주 권한다. 플레이어가 이사장이나 교장인 학교는 플레이어가 정한다. 약속한 아이는 중학교 3학년 입시에서 그 학교에 들어온다. 사립 외고는 세 해 동안 전액 장학금을 준다`],
    ['플레이어가 영재일 때', `플레이어도 열 살이 되는 해에 또래 아이들과 똑같이 재능으로 겨룬다. 영재면 열 살에서 열다섯 살 사이에 영상을 올리거나 예능에 나갈 기회가 온다. 알려지면 다음 달에 (아직 어리면 그 일을 시작할 나이 두 해 전에) 회사나 학교가 집으로 먼저 연락해 올 수 있다. 오디션이나 입학시험 없이 들어가고, 나이가 안 됐으면 약속해 두고 그 나이에 들어간다`]]);
  return h;
}
const REL_ORDER = ['배우자', '연인', '자녀', '형제자매', '멤버', '친구', '동료', '제자', '부모님 지인', '동기', '선배', '전 멤버', '지인', '전 연인', '전 배우자'];
// 데이트는 한 사람과 반년(1~6월, 7~12월)에 두 번까지. v442: '연락하기'와 부모님의 '같이 시간 보내기'는 없앴다 — 함께 지내는 사람과 저절로 가까워진다 (rel.js)
const DATE_PER = 2;
function halfKey(s) { return calY(s) * 2 + Math.floor(calM(s) / 6); }
function halfName(s) { return calM(s) < 6 ? '1~6월' : '7~12월'; }
function calledN(s, n) { return n.callH === halfKey(s) ? (n.callN || 1) : 0; }
function calledThisHalf(s, n) { return calledN(s, n) >= DATE_PER; }
// '사람' 메뉴의 노란 느낌표 (v442): 연인 · 배우자와 이번 반년에 아직 데이트하지 않았다
function pplDot(s) { const p = s && !s.ended && partner(s); return !!p && p.alive !== false && calledN(s, p) === 0; }
// 인간관계 창의 같은 묶음 안 차례 (v162): 나와의 나이 차이(작은 순) → 친밀도(낮은 순) → 직급(높은 순) → 팀(가나다)
const PPL_RANK = [[/대표|사장|회장/, 9], [/임원|이사|본부장|국장/, 8], [/부장|실장|총괄|수석/, 7], [/팀장|리더|감독|교수|원장/, 6], [/PD|프로듀서|작가|매니저|과장/, 5], [/선배|대리|주임/, 4], [/트레이너|강사|담당자|기자/, 3], [/사원|직원|스태프|막내|연습생|인턴|신입/, 1]];
function pplRank(n) { const j = `${n.job || ''} ${n.co && n.co.job ? n.co.job : ''}`; for (const [re, v] of PPL_RANK) if (re.test(j)) return v; return 2; }
function pplCmp(s, a, b) {
  const my = age(s), da = Math.abs(pAge(s, a) - my), db = Math.abs(pAge(s, b) - my);
  if (da !== db) return da - db;
  if (Math.round(a.aff) !== Math.round(b.aff)) return b.aff - a.aff; // v215: 친밀도 높은 사람부터
  const ra = pplRank(a), rb = pplRank(b);
  if (ra !== rb) return rb - ra;
  const ta = (typeof orgOf === 'function' ? orgOf(s, a) : '') || a.job || '', tb = (typeof orgOf === 'function' ? orgOf(s, b) : '') || b.job || '';
  return ta.localeCompare(tb, 'ko');
}
function panelPeople() {
  const s = S;
  // v241: 고른 직업 배지와 관련 있는 사람만 보인다 (가족 · 연인은 늘). 직업이 없으면(무직 · 학생 · 군 복무) 다 보인다. '전체'를 누르면 모두
  // v243: 탭 둘 — 고른 직업 ('0') · 👥 전체 ('1'). v449: 업계 인물 탭은 검색의 '업계 인물' 칩으로 (search.js srKnHTML)
  const role = g2Role(s);
  let tab = UI.pplTab || '0';
  if (tab === '0' && role === 'none') tab = '1';
  const rf = tab === '0', T = [];
  if (role !== 'none') T.push(['0', `${jobIc(role)} ${U.esc(role === 'agency' && typeof coOn === 'function' && coOn(s) ? coT(s).name : jobName(role))}`]);
  T.push(['1', '👥 전체']);
  let h = `<h2>인간관계</h2>`;
  if (T.length > 1) h += `<div class="ap-row pf-tabs">${T.map(([v, n]) => `<button class="ap-tab ${v === tab ? 'on' : ''}" data-pall="${v}">${n}</button>`).join('')}</div>`;
  // 돌아가신 부모님 · 엄마 혼자 키우신 집만 한 줄 (살아 있는 가족은 아래 카드 — v442)
  let fam = '';
  for (const p of [mom(s), dad(s)].filter(x => x && !x.alive)) fam += `<div class="npc-d">${p.rel} · 돌아가셨다</div>`;
  if (s.family.single) fam += `<div class="npc-d">엄마 혼자 키우신 집이다.</div>`;
  if (fam) h += `<div class="npc">${fam}</div>`;
  // 새로운 만남: 애인·배우자가 없는 성인만
  if (age(s) >= 19 && !partner(s)) h += meetHTML(s);
  // 묶음 안에서는 친밀도가 높은 사람부터 (가족·연인만 배우자 → 연인 → 자녀 → 형제자매 순서를 먼저 따른다)
  // v251: 부모님은 가족 묶음 맨 위에 (엄마 → 아빠)
  const grp = n => PPL_TOP.findIndex(x => x[0] === pplTop(n)), famR = n => pplTop(n) === 'fam' ? REL_ORDER.indexOf(n.rel) : 0, parR = n => n.rel === '엄마' ? 0 : n.rel === '아빠' ? 1 : 2;
  const list = people(s, n => (n.rel !== '업계' || coMine(s, n)) && !n.hidden && (!rf || pplForRole(s, n, role))).sort((a, b) => grp(a) - grp(b) || parR(a) - parR(b) || pplCmp(s, a, b));
  if (rf ? !list.some(n => pplTop(n) !== 'fam') : !list.length) h += `<div class="muted">${rf ? '이 일로 만난 사람이 아직 없다.' : '아직 가까운 사람이 없다.'}</div>`;
  // 트리 뷰 (피드백 26): 가족·연인 · 친구 · 동료(어느 직업으로 만났나) · 지인(그 사람의 직업)
  UI.pplOpen = UI.pplOpen || {};
  const tog = pplTog, M = nearMap(s), few = list.length <= 24; // v442: 사람이 적으면 모두 펼쳐 둔다
  for (const [k, title] of PPL_TOP) {
    const L = list.filter(n => pplTop(n) === k);
    if (!L.length) continue;
    // 창을 열 때마다 가족·연인만 펼쳐 둔다 (닫으면 펼친 것이 다시 접힌다)
    const open = UI.pplOpen[k] != null ? UI.pplOpen[k] : few || k === 'fam';
    h += `<div class="ap-cat">` + tog(k, open, title, L.length);
    if (open && (k === 'work' || k === 'know')) {
      const G = {};
      for (const n of L) { const g = k === 'work' ? orgOf(s, n) : (n.job || '기타'); (G[g] = G[g] || []).push(n); }
      // 그룹은 소속사 아래에 (v179): 동료 묶음 가운데 그룹 · 밴드 · 기수(와 내 회사의 직원 · 연습생 · 소속)는 그 회사 묶음 안의 작은 묶음으로
      const par = {};
      if (k === 'work') for (const g of Object.keys(G)) { const p = orgPar(s, g); if (p && p !== g) (par[p] = par[p] || []).push(g); }
      const kid = new Set([].concat(...Object.values(par)));
      const cnt = g => (G[g] || []).length + (par[g] || []).reduce((a, c) => a + G[c].length, 0);
      // '기타'는 늘 맨 아래 (v134)
      const etc = x => /기타$/.test(x) ? 1 : 0;
      const keys = [...new Set(Object.keys(G).filter(g => !kid.has(g)).concat(Object.keys(par)))].sort((a, b) => etc(a) - etc(b) || cnt(b) - cnt(a) || a.localeCompare(b));
      for (const g of keys) {
        const key = k + ':' + g, o2 = UI.pplOpen[key] != null ? UI.pplOpen[key] : few || keys.length === 1;
        h += `<div class="ap-sub">` + tog(key, o2, U.esc(g), cnt(g));
        if (o2) {
          if (G[g]) h += npcCards(s, G[g], M);
          const C = (par[g] || []).sort((a, b) => G[b].length - G[a].length);
          for (const c of C) { const ck = key + '>' + c, o3 = UI.pplOpen[ck] != null ? UI.pplOpen[ck] : few || C.length === 1; h += `<div class="ap-sub ap-sub2">` + tog(ck, o3, U.esc(orgKidN(c, g)), G[c].length) + (o3 ? npcCards(s, G[c], M) : '') + `</div>`; }
        }
        h += `</div>`;
      }
    } else if (open) h += npcCards(s, L, M);
    h += `</div>`;
  }
  return h;
}
const PPL_TOP = [['fam', '👪 가족·연인'], ['friend', '🤝 친구'], ['work', '💼 동료'], ['know', '🙂 지인'], ['etc', '📁 기타']];
// 묶음 머리 (누르면 펼치고 접는다. UI.pplOpen[key]에 남는다)
function pplTog(key, open, title, n) { return `<button class="ap-cat-h ap-tog" data-pgrp="${U.esc(key)}" data-open="${open ? 1 : 0}">${open ? '▾' : '▸'} ${title}<span class="hint">${n}명</span></button>`; }
// 고른 직업과 관련 있는 업계 분야 (검색의 '업계 인물' 칩이 이 분야부터 보여 준다 — v449)
// 관련 분야: 그 분야에서 활동하는 직업(NPC_F[f].trk) + 그 분야와 같이 일하는 직업(PPL_NPC_REL) + 내 회사가 하는 분야(PPL_NPC_CO)
const PPL_NPC_REL = {
  composer: ['idolg', 'solo', 'band'], lyricist: ['idolg', 'solo', 'band'], producer: ['idolg', 'solo', 'band'], anr: ['idolg', 'solo', 'band'], trainer: ['idolg', 'solo'], dancer: ['idolg', 'solo'],
  director: ['actor'], writer: ['actor'], acttrainer: ['actor'], editor: ['vtuber', 'actor'], animator: ['voice'], adir: ['voice'],
};
const PPL_NPC_CO = { music: ['idolg', 'solo', 'band'], vidol: ['vtuber'], mcn: ['vtuber'], video: ['actor'], anime: ['voice'], label: ['band', 'solo'] };
function pplNpcFs(s, role) {
  if (!role || role === 'none') return [];
  const F = NPC_FIDS.filter(f => NPC_F[f].trk.includes(role)).concat(PPL_NPC_REL[role] || []);
  if (role === 'agency' && typeof coOn === 'function' && coOn(s)) for (const k of coFields(coT(s))) F.push(...(PPL_NPC_CO[k] || []));
  return NPC_FIDS.filter(f => F.includes(f));
}
// v208: 일을 그만두고 은퇴한 사람(은퇴한 직원 등)은 동료 · 지인이 아니라 맨 아래 '기타'로. 가족 · 연인 · 친구는 그대로
function pplRetired(n) { return /^은퇴한 /.test(n.job || ''); }
// 내 회사 사람인가 (v134): 직원 · 연습생 · 소속 아티스트 · 크리에이터. 지원자는 뺀다
function coMine(s, n) { return !!n.co && !!n.co.role && n.co.role !== 'cand' && typeof coOn === 'function' && coOn(s); }
function pplTop(n) {
  if (n.rel === '업계' && n.co && n.co.role && n.co.role !== 'cand') return 'work';
  if (['엄마', '아빠', '배우자', '연인', '자녀', '형제자매', '전 연인', '전 배우자'].includes(n.rel)) return 'fam';
  if (n.rel === '친구') return 'friend';
  if (pplRetired(n)) return 'etc';
  if (['동료', '멤버', '전 멤버', '동기', '선배', '제자'].includes(n.rel)) return 'work';
  return 'know';
}
// v241: 이 직업과 관련 있는 사람인가. 가족 · 연인(배우자 · 자녀 · 형제자매 · 전 연인 포함)은 늘. 회사 대표는 내 회사 사람(직원 · 연습생 · 소속)과 회사 일로 만난 사람
//   나머지 직업은 그 일로 엮인 사람(pplJobs)
function pplForRole(s, n, role) {
  if (pplTop(n) === 'fam') return true;
  if (role === 'agency' && coMine(s, n)) return true;
  return pplJobs(s, n).has(role);
}
// 그 사람과 엮인 직업들: 처음 만난 직업(relJob) + 그 뒤 다른 직업 일로 다시 만난 것(metJobs, meetAt) + 지금 같은 팀인 것
//   (아이돌 그룹 멤버 · 연습생 동기 → idol, 밴드 멤버 → band, 교수의 제자 → prof). 뮤지컬은 무대에 서는 직업 모두
function pplJobs(s, n) {
  const J = new Set([relJob(s, n)].concat(n.metJobs || []));
  if (J.has('musical')) for (const j of ['actor', 'idol', 'solo', 'band']) J.add(j);
  const it = s.tracks.idol, bt = s.tracks.band, pt = s.tracks.prof;
  // 연습생 동기는 방출 · 데뷔 뒤 친구가 되면 trainee가 지워지므로 만난 곳 글자('… 연습생 동기')로도 본다
  if (n.trainee || /연습생 동기$/.test(n.met || '') || (it && it.g && (it.g.members || []).includes(n.id))) J.add('idol');
  if (bt && bt.b && (bt.b.members || []).includes(n.id)) J.add('band');
  if (pt && (pt.studs || []).includes(n.id)) J.add('prof');
  return J;
}
// 동료 묶음 이름 (피드백 27): 만났을 때 내 소속. 앞에 그 직업의 그림 글자를 붙인다 (예: '🎬 라온 액터스', '🎥 연출감독 · 소속 없음')
function orgOf(s, n) {
  const job = relJob(s, n), ic = CAREERS[job] ? CAREERS[job].ic : job === 'musical' ? '🎭' : '📁';
  // 밴드 멤버 · 전 멤버는 만났을 때 소속(기획사)과 상관없이 모두 밴드 묶음으로 (v123)
  const bd = (s.tracks.band || {}).b;
  if (bd && bd.name && ((bd.members || []).includes(n.id) || (['멤버', '전 멤버'].includes(n.rel) && job === 'band'))) return `🎸 밴드 「${bd.name}」`;
  // 될 수 있으면 가장 작은 묶음으로 (v129): 회사보다 그룹. 내 아이돌 그룹 멤버, 내 회사에 속한 그룹 · 밴드의 멤버
  const ig = (s.tracks.idol || {}).g;
  if (ig && ig.name && ((ig.members || []).includes(n.id) || (['멤버', '전 멤버'].includes(n.rel) && job === 'idol'))) return `💫 그룹 「${ig.name}」`;
  if (coMine(s, n) && n.co.role === 'staff') return `🏢 ${coT(s).name} 스태프`;
  if (coMine(s, n) && n.co.role === 'tr') return `🌱 ${coT(s).name} 연습생`;
  const cg = coCardGroups(s).find(g => (g.members || []).includes(n.id));
  if (cg) return `${cg.solo ? `🎤 ${coGrpKN(cg)}` : cg.kind === 'band' ? '🎸 밴드' : cg.kind === 'vt' ? '🎙️ 기수' : '💫 그룹'} 「${cg.name}」`;
  if (coMine(s, n)) return `🏢 ${coT(s).name} 소속`;
  // 내 회사 일로 만났지만 회사 소속이 아닌 업계 사람(곡을 준 작곡가 등)은 회사 묶음이 아니라 '기타'로 (v133)
  if (job === 'agency' && !n.co && !/^(전|은퇴한) /.test(n.job || '')) return '📁 기타';
  // v251: 다른 밴드 · 그룹의 선배는 만난 소속이 따로 없다 → 그 사람의 팀 이름으로 (예전에는 '밴드 멤버 시절' · '아이돌 시절'에 묶였다)
  const tm = n.rel === '선배' && !n.metOrg ? /^(밴드) (「.+」)$|^아이돌 \((「.+」)\)$/.exec(n.job || '') : null;
  if (tm) return tm[1] ? `🎸 밴드 ${tm[2]}` : `💫 그룹 ${tm[3]}`;
  const o = n.metOrg || orgGuess(s, n, job);
  return o ? `${ic} ${o}` : `${relJobName(job)} 시절`;
}
// 동료 묶음의 부모 묶음 (v179): 그룹은 그 그룹의 소속사 아래, 내 회사의 직원 · 연습생 · 소속 · 그룹은 회사 묶음 아래. 없으면 null
function orgPar(s, g) {
  const co = typeof coOn === 'function' && coOn(s) ? coT(s) : null, coK = co ? `🏢 ${co.name}` : null;
  if (co && [`🏢 ${co.name} 스태프`, `🌱 ${co.name} 연습생`, `🏢 ${co.name} 소속`].includes(g)) return coK;
  if (co && coCardGroups(s).some(cg => g === `${cg.solo ? `🎤 ${coGrpKN(cg)}` : cg.kind === 'band' ? '🎸 밴드' : cg.kind === 'vt' ? '🎙️ 기수' : '💫 그룹'} 「${cg.name}」`)) return coK;
  const it = s.tracks.idol, ig = it && it.g;
  if (ig && ig.name && it.agN && g === `💫 그룹 「${ig.name}」`) return co && it.agN === co.name ? coK : `${CAREERS.idol.ic} ${it.agN}`;
  const bt = s.tracks.band, bd = bt && bt.b;
  if (bd && bd.name && bt.st === 'signed' && bt.agN && g === `🎸 밴드 「${bd.name}」`) return co && bt.agN === co.name ? coK : `${CAREERS.band.ic} ${bt.agN}`;
  return null;
}
// 부모 묶음 안에서 보이는 작은 묶음 이름: 회사 이름은 위에 있으니 뺀다 ('🏢 새벽빛 엔터 직원' → '🏢 직원')
function orgKidN(c, p) { const nm = p.replace(/^\S+\s/, ''); return c.replace(` ${nm} `, ' ').replace(new RegExp(` ${nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), ''); }
// 소속을 남기기 전(예전 세이브)에 만난 사람: 관계와 만난 곳 글자로 짐작한다. 모르면 ''
function orgGuess(s, n, job) {
  if (n.coT && coBase(n.coT)) return coBase(n.coT).n;
  if (n.trainee && AG[n.trainee] && !AG[n.trainee].off) return AG[n.trainee].n; // v354: 빈 자리 빼고
  const m = (n.met || '').match(/^(.+?) (편집팀|연습생 동기|연습생 \(내 제자\)|신인 \(내 제자\)|레슨 \(내 제자\)|A&R팀|선배|\d+기 데뷔 준비|합방|합작)$/);
  if (m) return m[1];
  if (['멤버', '전 멤버'].includes(n.rel)) { if (job === 'band') { const b = (s.tracks.band || {}).b; return b && b.name ? `밴드 「${b.name}」` : ''; } return (s.tracks.idol || {}).agN || ''; }
  return '';
}
// 동료가 된 직업: 만날 때 남긴 값(metJob), 없으면 관계와 만난 곳 글자로 짐작한다
const MEET_JOB_N = { musical: '🎭 뮤지컬', etc: '📁 그 밖의 일' };
function relJob(s, n) { return n.metJob || metJobGuess(s, n); }
function relJobName(id) { return CAREERS[id] ? `${CAREERS[id].ic} ${CAREERS[id].n}` : MEET_JOB_N[id] || MEET_JOB_N.etc; }
function metJobGuess(s, n) {
  const m = n.met || '', j = n.job || '', did = id => !!s.tracks[id] && !!s.tracks[id].st && s.tracks[id].st !== 'none';
  if (['멤버', '전 멤버', '동기', '선배'].includes(n.rel)) return /밴드/.test(j + m) ? 'band' : 'idol';
  if (n.rel === '제자') return /배우/.test(j) || /연기 레슨/.test(m) ? 'acttrainer' : /대학생/.test(j) || (/\(내 제자\)$/.test(m) && !/(연습생|신인) \(내 제자\)$/.test(m)) ? 'prof' : 'trainer';
  if (/뮤지컬/.test(m)) return 'musical';
  if (/A&R/.test(m)) return 'anr';
  if (/합작/.test(m)) return 'youtube';
  if (/기 데뷔 준비|합방|선배$/.test(m)) return 'vidol';
  if (/전담 편집/.test(m)) return 'editor';
  if (/편집팀/.test(m)) return did('youtube') && !did('editor') ? 'youtube' : 'editor';
  if (/뮤직비디오/.test(m)) return 'actor';
  if (/작사 계약/.test(m)) return 'lyricist';
  if (/작곡 계약/.test(m)) return 'composer';
  if (/^「[^」]*」 「/.test(m)) return 'agency';
  if (/「/.test(m)) {
    if (did('actor') && !did('director')) return 'actor';
    if (did('director') && !did('actor')) return 'director';
    return /감독/.test(j) ? 'actor' : did('director') ? 'director' : 'actor';
  }
  return 'etc';
}
// 새로운 만남: 소개팅 앱 · 취미 동호회 · 결혼정보회사 (인간관계 창과 연인 창이 같이 쓴다)
function meetHTML(s) {
  let h = `<div class="sec-h">💞 새로운 만남</div><div class="npc meet-row">`;
  for (const src of ['app', 'club', 'duo']) {
    const M = MEET_SRC[src], why = meetWhy(s, src);
    h += `<div class="opt"><button class="btn sm" data-meet="${src}" ${why ? 'disabled' : ''}>${M.ic} ${M.n} · ${fmtWon(M.c * 1e4)}</button>${why ? `<span class="h">${U.esc(why)}</span>` : ''}</div>`;
  }
  return h + `</div>`;
}
// v251 부모님과 같이 산다: 본가에 살고, 숙소 · 군대에 가 있지 않을 때
function isParent(n) { return !!n && (n.rel === '엄마' || n.rel === '아빠'); }
function withParents(s) { return s.home.mode === 'parents' && !isDorm(s) && !s.army; }
// v259: 숨은 마음(포부 · 충성 — person.js)을 넌지시 알려 주는 한마디. 가까운 사이(친밀도 60부터)이고 한쪽으로 뚜렷할 때만, 숫자는 보이지 않는다
function drvHint(s, n) {
  if (!n || n.id === s.me || !(n.aff >= 60) || pAge(s, n) < 15 || typeof pAmb !== 'function') return '';
  const a = pAmb(s, n), l = pLoy(s, n), H = [];
  if (a >= 15) H.push('욕심이 많은 편'); else if (a <= 5) H.push('욕심이 없는 편');
  if (l >= 15) H.push('의리가 있는 편'); else if (l <= 5) H.push('마음이 잘 바뀌는 편');
  return H.join(' · ');
}
// 사람 카드는 rel.js npcCard (v442)
// 그 사람의 특기: 레벨은 범위로(가까운 사람은 정확히), 성장성은 내가 스카우트 특기와 그 분야 특기를 가졌을 때만 5단계로 보인다
function scoutLine(s, n) {
  const ks = learnedSkills(n).sort((a, b) => lv(n, b) - lv(n, a)).slice(0, 4);
  if (!ks.length) return '특기 없음';
  const v = me(s);
  return potH(potOnce(ks.map(k => `${SKILLS[k].n} ${lvSee(s, n, k)}${potTok(v, n, k, seeExact(s, n))}`).join(' · ')));
}
function npcOp(id, op) {
  const s = S, n = s.people[id];
  if (!n) return;
  let r = '';
  if (op === 'date') {
    if (!canDate(s, n) || calledThisHalf(s, n)) return;
    n.callN = calledN(s, n) + 1; n.callH = halfKey(s); n.callT = s.t; n.contactT = s.t;
    const kid = age(s) < 19;
    aff(n, kid ? U.int(2, 4) : U.int(4, 8)); r = `${josa(n.name, '과와')} ${kid ? U.pick(['분식집에서 떡볶이를 먹었다', '동네 공원을 같이 걸었다', '편의점에서 컵라면을 나눠 먹었다']) : '데이트를 했다'}.` + fx(s, { money: kid ? -1e4 : -10e4, stress: kid ? -3 : -6 });
  } else if (op === 'confess') {
    askConfirm(`${n.name}에게 고백할까요?\n${confessWord(s, n, true)}. 거절당하면 사이가 어색해집니다.`, () => { const x = confess(S, S.people[id]); addLog(S, x, 'ev'); save(S); toast(x); renderPanel(); render(); });
    return;
  } else if (op === 'sibborrow' || op === 'borrow') {
    const sib = op === 'sibborrow', v = sib ? sibLendAmt(s) : friendLendAmt(n);
    if (sib ? sibLendWhy(s, n) : !friendLendOK(s, n)) return;
    askConfirm(`${n.name}에게 ${josa(fmtWon(v), '을를')} 빌릴까요?\n매달 ${fmtWon(sibLoanPay(v))}씩 저절로 갚아요.`, () => { const x = sib ? sibBorrow(S, S.people[id]) : friendBorrow(S, S.people[id]); addLog(S, x, 'ev'); save(S); toast(x); renderPanel(); render(); });
    return;
  } else if (op === 'propose') {
    if (!canPropose(s, n) || s.cd.propose > s.t || s.money < PROPOSE_MONEY) return;
    askConfirm(`${n.name}에게 청혼할까요?\n받아 줄 가능성 ${fmtPct(proposeP(n))}. 받아 주면 바로 결혼하고(결혼식 ${fmtWon(2000e4)}) 두 사람의 재산을 합쳐요.`, () => { const x = propose(S, S.people[id]); addLog(S, x, 'ev'); save(S); toast(x); renderPanel(); render(); });
    return;
  } else if (op === 'break') {
    askConfirm(`${josa(n.name, '과와')} 헤어질까요?`, () => { const x = breakUp(S, S.people[id]); addLog(S, x, 'ev'); save(S); toast(x); renderPanel(); render(); });
    return;
  }
  if (r) { addLog(s, r, 'ev'); save(s); toast(r); }
  renderPanel(); render();
}
// 해마다 순수익 (UI 개편 시안): 올해(지금까지) · 작년, 그리고 해가 바뀔 때 적어 둔 예전 해들 (s.yNet)
function ySum(y) { return Object.values(y || {}).reduce((a, v) => a + v, 0); }
function yearNetHTML(s) {
  const N = Object.assign({}, s.yNet || {});
  if (s.lastYinc && Object.keys(s.lastYinc).length) N[s.lastYincY || calY(s) - 1] = ySum(s.lastYinc);
  N[calY(s)] = ySum(s.yinc);
  const all = Object.keys(N).map(Number).sort((a, b) => b - a), first = Math.min(...all.filter(y => Math.abs(N[y]) >= 1).concat([calY(s)]));
  const ys = all.filter(y => y >= first);
  return `<div class="sec-h">해마다 순수익</div><table class="list y-net">${ys.map(y => `<tr><td>${y}년${y === calY(s) ? ' <span class="hint">(올해 지금까지)</span>' : ''}</td><td class="${N[y] >= 0 ? 'pos' : 'neg'}">${N[y] >= 0 ? '+' : '-'}${fmtWonY(s, Math.abs(N[y]), y)}</td></tr>`).join('')}</table>`; // v257: 지난 해는 그해 물가로
}
function incomeTable(title, y, px) {
  const fmtWon = v => fmtWonP(v, px > 0 ? px : PX); // v257: 지난 해 표는 그해 물가로 (px)
  const rows = Object.entries(y || {}).filter(([, v]) => Math.abs(v) >= 1);
  if (!rows.length) return '';
  const inc = rows.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), exp = rows.filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  const sum = a => a.reduce((x, [, v]) => x + v, 0);
  const net = sum(rows);
  return `<div class="sec-h">${title} <span class="n ${net >= 0 ? 'pos' : 'neg'}">순수익 ${net >= 0 ? '+' : '-'}${fmtWon(Math.abs(net))}</span></div><div class="two-col"><table class="list"><tr><th>수입</th><th>${fmtWon(sum(inc))}</th></tr>${inc.map(([k, v]) => `<tr><td>${U.esc(k)}</td><td class="pos">+${fmtWon(v)}</td></tr>`).join('')}</table><table class="list"><tr><th>지출</th><th>${fmtWon(-sum(exp))}</th></tr>${exp.slice(0, 12).map(([k, v]) => `<tr><td>${U.esc(k)}</td><td class="neg">${fmtWon(v)}</td></tr>`).join('')}</table></div>`;
}
// 경력: 예전에 했던 일 (지금 하는 일은 빼고, 최근 것부터)
function yrsMo(m) { const y = Math.floor(m / 12), mo = m % 12; return y && mo ? `${y}년 ${mo}개월` : y ? `${y}년` : `${Math.max(1, mo)}개월`; }
function careerTab(s) {
  const L = (s.careerLog || []).slice().reverse(), al = !tcOn(s) && tcAlList(s).length ? `<div class="sec-h">🎓 제자</div>` + tcAlHTML(s) : ''; // v414: 학교를 떠난 뒤의 제자 목록 (tcalum.js)
  if (!L.length) return `<div class="empty">아직 끝난 일이 없다. 그만두거나 계약이 끝난 일이 여기에 남는다.</div>` + al;
  return `<table class="list"><tr><th>나이</th><th>한 일</th><th>기간</th><th>끝난 까닭</th></tr>` + L.map(c => {
    const dated = c.from != null && c.to != null;
    return `<tr><td style="white-space:nowrap">${dated ? `${Math.floor(c.from / 12)}~${Math.floor(c.to / 12)}세` : '<span class="hint">예전</span>'}</td><td>${c.ic || ''} ${U.esc(c.n)}</td><td style="white-space:nowrap">${dated ? yrsMo(c.to - c.from) : '-'}</td><td>${U.esc(c.end || (dated ? '' : '-'))}</td></tr>`;
  }).join('') + `</table>` + al;
}
// 직업 창: 직업 활동 박스의 직업 배너(또는 프로필 창의 직업)를 누르면 뜬다
// 맨 위 그 분야의 유행 → 현황 → 할 일(일정의 직업 활동 칸에서 하는 일) → 그 직업 정보(등급·숙련도·내 실력·계약) → 할 수 있는 일
// 직업 창 (UI 개편 시안): 행동 · 지원 · 정보 · 소속 탭 (v234: 행동 탭이 맨 앞이고, 창을 열면 행동 탭부터 보인다. v243: 업계 인물 탭은 인간관계 창으로 옮김)
// v238: '지원' 탭 — 그 직업이 주인인 한 번 하는 지원(game.js AA_OWN)이 있을 때만 보인다. 행동 탭에는 매달 하는 일만 (사용자 규칙)
// 직업마다 정보 줄(c.info)을 이름으로 나눈다: 회사 · 그룹 · 팀에 대한 줄은 소속, 나에 대한 줄은 정보
const JOB_TABS = [['act', '🎬 행동'], ['apply', '📝 지원'], ['stu', '🧑‍🎓 학생'], ['al', '🎓 제자'], ['stk', '🎵 곡 창고'], ['sg', '🎼 써 둔 곡'], ['info', '📋 정보'], ['car', '📜 경력'], ['grp', '🎤 그룹'], ['org', '🏢 회사']];
const GRP_ROWS = ['그룹 팬', '밴드 팬', '팀워크', '팬덤 · 대표 컨셉', '대표 컨셉', '팬덤', '기수 안 순위', '동기', '선배', '최근 평가'];
const CO_ROWS = ['소속', '회사', '일하는 곳', '팀장', '고정 일정', '작곡팀', '전담 방송인', 'MCN 지원', '공채'];
const ORG_ROWS = GRP_ROWS.concat(CO_ROWS);
const GRP_HEADS = /^(멤버|연습생 동기|선배|공연 기록)/, ORG_HEADS = GRP_HEADS; // v256: 밴드 공연 기록 (music.js bandLiveRows)도 그룹 탭에
const MONEY_ROWS = ['계약 기간', '특약', '정산', '갚을 비용', '쌓인 트레이닝 비용', '월급', '수입', '지난달', '지난달 강의료', '조건', '지금까지 번 돈'];
// 줄 묶음을 소제목 하나 아래에 모은다. 비어 있는 묶음은 빼고
function infoGroups(G) { return G.filter(([, L]) => L.length).map(([h, L]) => `<div class="ig"><div class="ig-h">${h}</div>${infoTable(L)}</div>`).join(''); }
const GROUP_JOBS = ['idol', 'band', 'vidol'];
// v418: 직업 창의 정보 줄과 탭 (직업 카드의 단추도 이 목록 — 새 화면에서는 행동 탭이 직업 카드로 옮겨 가서 없다)
function jobTabD(s, id) {
  const c = CAREERS[id], t = s.tracks[id];
  // 정보 줄을 모아서 정보 · 그룹 · 회사로 나눈다
  const ci = c.info ? c.info(s, t) : [], info = [], org = [];
  // 실력은 '내 실력' 한 줄만: 직업 정보에 '내 실력'이 없으면 그 일과 가장 가까운 특기를 '내 실력'으로 넣는다
  if (!ci.some(r => Array.isArray(r) && r[0] === '내 실력')) { const cs = careerSkill(s, id); if (cs) info.push(['내 실력', cs]); }
  // 개인 팬 = 이 일로 모은 팬 (v149): 직업마다 따로 센다. 합친 팬 수는 상태 박스에 있다
  if (POP_JOBS.includes(id)) info.unshift(['대중 호감도', popTxt(jpop(s, id), s)]);
  info.unshift([jobGroupFans(s, id) != null ? '개인 팬' : '이 일로 모은 팬', fmtFans(Math.round((s.jf || {})[id] || 0))]);
  const cl = contractLine(s, id); if (cl) { const m = c.cLeft(s, t); info.push(['계약 기간', `${cl.replace('계약 ', '')} (${Math.max(0, m)}개월 남음)`]); }
  // 회사 대표는 회사가 곧 소속: 내 실력 · 돈 줄 말고는 모두 회사 탭
  const coOwn = id === 'agency';
  for (const r of ci) {
    if (!r) continue;
    //   v340: r.tab ('grp' 그룹 · 'org' 회사) — 줄이 놓일 탭을 직업이 정한다 (버츄얼 아이돌의 버튜버 순위 · 동기 · 선배)
    if (r.tab) org.push(r);
    else if (Array.isArray(r)) (ORG_ROWS.includes(r[0]) || (coOwn && r[0] !== '내 실력' && !MONEY_ROWS.includes(r[0])) ? org : info).push(r);
    else if (r.bars) (GROUP_JOBS.includes(id) ? org : info).push(r);
    else (ORG_HEADS.test(r.h) || coOwn ? org : info).push(r);
  }
  // 그 일에서 함께 일하는 팀들 = 회사 직원 (피드백 28 · 29): 내가 그 팀 사람이면 '나'도 들어간다
  { let i = org.findIndex(r => !Array.isArray(r)); if (i < 0) i = org.length; for (const r of ldDvRows(s, id)) if (Array.isArray(r)) org.splice(i++, 0, r); else org.push(r); } // v393: 본부 · 본부장 (lead.js)
  for (const x of jobTeams(s, id)) { const dv = ldDvPre(s, id, t).trim(), hd = LD_ALL.includes(id) && !!t.hd; if (!hd || !LD_KG[id]) org.push({ h: LD_KG[id] && dv ? `${coTeamName(x.tk).replace(/ (\S+)$/, ` ${dv} $1`)}` : coTeamName(x.tk), items: coTeamItems(s, x.tk, hd ? '' : x.me, x.lead) }); }
  if (SONG_JOBS.includes(id)) (GROUP_JOBS.includes(id) ? org : info).push({ h: '곡 컨셉 숙련도', bars: cmBars(s) });
  // v237: 업계 냉대 (game.js coldK) — 기간 · 숫자는 보여 주지 않는다
  if (coldK(s, id) > 0) info.push(['업계 분위기', '싸늘하다 · 갑자기 그만뒀던 일이 아직 잊히지 않았다']);
  // 그 직업으로 지금까지 번 돈은 정보 맨 아래
  info.push(['지금까지 번 돈', fmtWon((s.jobEarn || {})[id] || 0)]);
  // 등급(자리) 칸에는 몇 번째 등급인지 별로 보인다. 교수는 대학원 길에만 등급이 있다
  const tk = id === 'prof' ? (t.route === 'grad' ? t.tier || 0 : null) : typeof t.tier === 'number' ? t.tier : null;
  if (tk != null) { const i = info.findIndex(r => Array.isArray(r) && (r[0] === '등급' || r[0] === '자리')); if (i >= 0) info[i] = [info[i][0], info[i][1], tk]; }
  const isG = r => r.tab ? r.tab === 'grp' : Array.isArray(r) ? GRP_ROWS.includes(r[0]) : r.bars || GRP_HEADS.test(r.h), grp = org.filter(isG), co = org.filter(r => !isG(r));
  // 탭: 그룹이 없는 직업(배우 등)은 그룹 탭이 없다
  //   v350: 경력 탭은 작품이 있는 직업만 (G2_WK — 지금 만드는 · 공개 예정 · 이미 나온 작품)
  const tabs = JOB_TABS.filter(([k]) => k !== 'act' && (k !== 'grp' || grp.length) && (k !== 'apply' || aaList(s, id).length) && (k !== 'stu' || id === 'teacher' && !s.army && !tcUpMe(s)) && (k !== 'al' || id === 'teacher' && tcAlList(s).length) && (k !== 'stk' || id === 'anr' && anrOk(s, t)) && (k !== 'sg' || id === 'composer') && (k !== 'car' || !!G2_WK[id]));
  if (id === 'schown' || id === 'teacher' && tcPrMe(s)) tabs.sort((a, b) => (b[0] === 'org') - (a[0] === 'org')); // v427: 교장은 학교 탭부터
  return { info, grp, co, tabs };
}
function panelJob() {
  // v309: 학교에 다니면 무직(학생) 창 대신 학교 창 (오른쪽 '새로 지원할 수 있는 곳' · 알림의 '지원하러 가기'도 — 그 탭 그대로, 켄고 검수)
  if (UI.jobId === 'none' && typeof meSchNow === 'function' && meSchNow(S)) UI.jobId = 'school';
  if (UI.jobId === 'none') return panelNoJob(); // v238: 무직 창
  if (UI.jobId === 'school') return typeof panel_school === 'function' ? panel_school() : ''; // v309: 학교 창 (school.js)
  const s = S, id = UI.jobId, c = CAREERS[id];
  const back = UI.jobFrom === 'profile' ? '<button class="btn sm ghost back-btn" data-pftab="rec">← 기록</button>' : UI.jobFrom === 'company' ? '<button class="btn sm ghost back-btn" data-panel="company">← 회사</button>' : '';
  if (!c || !trackOn(s, id)) return back + '<div class="empty">지금은 하지 않는 일이다.</div>';
  const { info, grp, co, tabs } = jobTabD(s, id), tab = tabs.some(x => x[0] === UI.jobTab) ? UI.jobTab : tabs[0][0];
  //   v350: 제목은 그 일에서 쓰는 이름 (활동명이 있으면 활동명) + 작은 글씨로 직업 이름 (사용자 2026-12-13 — 모든 직업)
  let h = back + `<h2>${jobIc(id)} ${U.esc(actName(s, id))}<small class="jt-job">${U.esc(jobName(id))}</small></h2>`;
  if (JOB_FIELD[id]) h += trendRowHTML(s, JOB_FIELD[id]);
  if (c.status) h += `<p class="p-intro">${U.esc(careerStatus(s, id))}</p>`;
  h += `<div class="ap-row pf-tabs">${tabs.map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-jobtab="${k}">${k === 'org' && (id === 'teacher' || id === 'schown') ? '🏫 학교' : n}${(k === 'act' && tab !== 'act' && jobDot(s, id)) || (k === 'apply' && tab !== 'apply' && aaFresh(s, id).length) || (k === 'grp' && tab !== 'grp' && CAREERS[id].grpDot && CAREERS[id].grpDot(s, s.tracks[id])) ? '<i class="rdot in"></i>' : ''}</button>`).join('')}</div>`;
  if (tab === 'act') return h + jobActTab(s, id);
  if (tab === 'apply') return h + jobApplyTab(s, id) + jobAutoApplyHTML(s, id); // v418: 행동 탭이 없어져서 '매달 알아서 지원'은 여기에
  if (tab === 'grp') return h + infoTable(grp) + jobGrpActsHTML(s, id);
  //   v402: 연습생 · 신인 배우의 커리큘럼 (curri.js)은 회사 줄 아래 · 팀 사람들 위에
  const cu = tab === 'org' ? cuMeRow(s, id) : '';
  if (tab === 'org' && id === 'teacher' && tcPrMe(s) && !s.army) return h + tcOrgHTML(s); // v427 (schui.js)
  if (tab === 'org' && id === 'schown') return h + soHTML(s); // v436 (schow.js)
  if (tab === 'org') return h + (co.length ? (cu ? infoTable(co.filter(r => Array.isArray(r))) + cu + infoTable(co.filter(r => !Array.isArray(r))) : infoTable(co)) : `<div class="empty">소속 없이 혼자 하는 일이다.</div>`) + cbHdRow(s, id) + pvHdRow(s, id) + (id === 'teacher' ? tcOrgHTML(s) : ''); // v396: 본부장의 활동 계획표 · v397: 활동 방침
  if (tab === 'stu') return h + tcStuHTML(s); // v411 (teacher.js)
  if (tab === 'al') return h + tcAlHTML(s); // v414 (tcalum.js)
  if (tab === 'stk') return h + jobStkTab(s);
  if (tab === 'sg') return h + jobSgTab(s);
  if (tab === 'car') return h + (id === 'anr' ? jobAnrCar(s) : jobCarTab(s, id));
  const isM = r => Array.isArray(r) && MONEY_ROWS.includes(r[0]), isB = r => !Array.isArray(r) && r.bars;
  // 활동명 (v162): 직업 지원 창이 아니라 여기서만 바꾼다
  const sn = snRowHTML(s, id);
  return h + sn + infoGroups([['⭐ 나', info.filter(r => !isM(r) && !isB(r))], ['📈 숙련도', info.filter(isB)], ['💰 계약 · 돈', info.filter(isM)]]) + jobQuitHTML(s, id); // v350: 직업 설명은 빼고 백과사전에만 (사용자 2026-12-13)
}
// v350: 경력 탭 — 지금 만드는 작품 · 공개 예정 작품 · 이미 나온 작품과 그 수입. 가장 최근 것이 위 (사용자 2026-12-13 — 모든 직업)
//   이미 나온 작품은 기록 (s.works)에서 그 직업 것 (G2_WK — 종류 이름으로 고른다), 공개 예정은 upcomingWorks의 그 직업 것 (늦게 나오는 것이 위)
function jobCarRows(s, id) {
  const R = [], t = s.tracks[id];
  if ((id === 'actor' || id === 'director') && t && t.proj) { const pj = t.proj, T = (id === 'actor' ? PJ_TYPES : DIR_PJ)[pj.tk]; R.push({ y: '촬영 중', type: T ? (id === 'director' ? dirKn(pj) + ' 연출' : pjKn(pj)) : '', title: pj.title, note: `${pj.left}개월 남음`, pay: pj.paid || 0, now: 1 }); }
  for (const w of upcomingWorks(s).filter(w => w.j === id).reverse()) R.push({ y: '공개 예정', type: w.kn || '', title: w.title, note: w.when, pay: w.pay || 0, now: 1 });
  const m = G2_WK[id], ok = !m ? null : typeof m === 'function' ? m : w => m.includes(w.type);
  if (ok) for (let i = s.works.length - 1; i >= 0; i--) { const w = s.works[i]; if (ok(w)) R.push({ y: w.y, type: w.type, title: w.title, note: w.note || '', pay: w.pay, i, card: w.card }); }
  return R;
}
function jobCarTab(s, id) {
  const R = jobCarRows(s, id);
  if (!R.length) return `<div class="empty">아직 만든 작품이 없다.</div>`;
  return `<table class="list"><tr><th>때</th><th>종류</th><th>제목</th><th>성적</th><th>수입</th></tr>${R.map(r => `<tr class="${r.card ? 'has-card' : ''}${r.now ? ' car-now' : ''}"${r.card ? ` data-song="${r.i}"` : ''}><td style="white-space:nowrap">${U.esc(String(r.y))}</td><td>${U.esc(r.type)}</td><td>「${U.esc(r.title)}」${r.card ? ' 🎧' : ''}</td><td>${U.esc(r.note)}</td><td style="white-space:nowrap">${r.pay ? (r.now ? fmtWon(r.pay) : fmtWonY(s, r.pay, r.y)) : '-'}</td></tr>`).join('')}</table>`;
}
// v383: A&R 직원의 경력 — 만드는 중인 앨범 · 나온 앨범 · 놓친 곡 (musicstaff.js anrCar)
function jobAnrCar(s) {
  const R = anrCar(s); if (!R.length) return `<div class="empty">아직 앨범에 실린 곡이 없다.</div>`;
  return `<table class="list"><tr><th>때</th><th>종류</th><th>제목</th><th>가수 · 앨범</th><th>성적</th><th>성과급</th></tr>${R.map(r => `<tr${r.now ? ' class="car-now"' : ''}><td style="white-space:nowrap">${U.esc(String(r.y))}</td><td>${r.kn}</td><td>「${U.esc(r.t)}」${r.n > 1 ? ` 외 ${r.n - 1}곡` : ''}${r.by ? ` <span class="muted">${U.esc(r.by)}</span>` : ''}</td><td>${U.esc(r.who)}</td><td>${U.esc(r.note)}</td><td style="white-space:nowrap">${r.pay ? fmtWon(r.pay) : '-'}</td></tr>`).join('')}</table>`;
}
// v383: A&R 직원의 곡 창고 — 다니는 회사의 실제 창고 (musicstaff.js anrBox). 팀장이면 옮기기 · 반환
function jobStkTab(s) {
  const X = anrBox(s); if (!X) return `<div class="empty">곡 창고가 없다.</div>`;
  const st = UI.anrSt = UI.anrSt || { flt: 'all' }, L = X.B.songs, v = me(s), ld = s.tracks.anr.seat === 2, nm = id => { const g = X.A.find(x => x.id === id); return g ? g.name : '-'; }, cnt = id => L.filter(z => z.g === id).length;
  const z0 = ld && st.mv != null ? L.find(z => z.id === st.mv) : null;
  if (z0) {
    const O = X.gs.filter(g => g.id !== z0.g).map(g => ({ id: g.id, n: g.name, w: anrMvWhy(s, X, z0, g), f: coFitWord(s, g, z0.c), c: `${cnt(g.id)} / ${STK_CAP}곡` })); if (z0.g) O.push({ id: '', n: '미배정', w: anrMvWhy(s, X, z0, null), f: '', c: `${cnt('')} / ${STK_UN}곡` });
    return `<div class="sec-h">「${U.esc(z0.title)}」 옮길 곳 <span class="n">${U.esc(z0.c)}</span></div><table class="list"><tr><th>가수</th><th>컨셉</th><th>창고</th><th></th></tr>${O.sort((a, b) => (a.w ? 1 : 0) - (b.w ? 1 : 0)).map(o => `<tr><td><b>${U.esc(o.n)}</b></td><td>${U.esc(o.f || '-')}</td><td>${o.c}</td><td>${o.w ? `<span class="muted">${U.esc(o.w)}</span>` : `<button type="button" class="btn sm" data-anrto="${U.esc(o.id)}">여기로</button>`}</td></tr>`).join('')}</table><div class="ap-row"><button type="button" class="btn sm ghost" data-anrback>← 뒤로</button></div>`;
  }
  st.mv = null; if (st.flt !== 'all' && st.flt !== '' && !X.A.some(g => g.id === st.flt)) st.flt = 'all';
  const all = st.flt === 'all', gi = id => { const i = X.A.findIndex(x => x.id === id); return i < 0 ? 99 : i; }, pill = (k, n, c) => `<button type="button" class="ap-tab${st.flt === k ? ' on' : ''}" data-anrf="${U.esc(k)}">${U.esc(n)} ${c}</button>`;
  const V = L.filter(z => all || (z.g || '') === st.flt).sort((a, b) => gi(a.g) - gi(b.g) || b.at - a.at || b.id - a.id);
  return `<div class="ap-row">${pill('all', '전체', L.length)}${X.A.map(g => pill(g.id, g.name, cnt(g.id))).join('')}${pill('', '미배정', cnt(''))}</div>` + (all ? '' : `<div class="sec-h">${st.flt ? U.esc(nm(st.flt)) : '미배정'} <span class="n">${V.length} / ${st.flt ? STK_CAP : STK_UN}곡</span></div>`)
    + (V.length ? `<table class="list"><tr><th>제목</th>${all ? '<th>가수</th>' : ''}<th>작곡가</th><th>컨셉</th><th>완성도</th><th>곡값</th><th>올린 사람</th><th>남은 기간</th>${ld ? '<th></th>' : ''}</tr>${V.map(z => `<tr><td>「${U.esc(z.title)}」</td>${all ? `<td>${U.esc(z.g ? nm(z.g) : '미배정')}</td>` : ''}<td>${U.esc(z.by || anrNm(s, z.cid) || '-')}</td><td>${U.esc(z.c)}</td><td>${U.esc(grade5(v, z.q, 'q', 'compose') || '-')}</td><td>${z.price ? fmtWon(z.price) : '-'}</td><td>${U.esc(z.up === s.me ? v.name : anrNm(s, z.up) || '-')}</td><td>${coStkLeft(s, z)}달</td>${ld ? `<td style="white-space:nowrap"><button type="button" class="btn sm" data-anrmv="${z.id}">옮기기</button> <button type="button" class="btn sm ghost" data-anrret="${z.id}">반환</button></td>` : ''}</tr>`).join('')}</table>` : `<div class="empty">곡이 없다.</div>`);
}
// v531: 작곡가의 '써 둔 곡' (cmp.js) — 곡 · 분류 · 갖고 있는 곳 · 상태 · 번 돈. 단추는 회수하기 (심사 중) · 보내기 (보류)뿐
function jobSgTab(s) {
  const L = cmpRows(s); if (!L.length) return `<div class="empty">써 둔 곡이 없다.</div>`;
  return `<table class="list sg-t"><tr><th>곡</th><th>분류</th><th>갖고 있는 곳</th><th>상태</th><th>번 돈</th><th></th></tr>${L.map(z => `<tr><td>「${U.esc(z.title)}」</td><td>${z.k == null ? '-' : z.k ? '수록' : '타이틀'}</td><td>${U.esc(cmpAt(s, z))}</td><td style="white-space:nowrap">${cmpStN(z)}</td><td style="white-space:nowrap">${z.got ? fmtWon(z.got) : '-'}</td><td style="white-space:nowrap;text-align:right">${cmpOff(s, z.u) ? '' : z.st === 'hold' ? `<button type="button" class="btn sm" data-sgput="${z.u}">보내기</button>` : cmpCan(s, z) ? `<button type="button" class="btn sm ghost" data-sghold="${z.u}">회수하기</button>` : ''}</td></tr>`).join('')}</table>`;
}
function anrStkDo(r) { if (r && r.err) { toast(r.err); return; } if (r) addLog(S, r, 'career'); if (UI.anrSt) UI.anrSt.mv = null; save(S); renderPanel(); }
// 탈퇴 · 그만두기 (v163: 정보 탭 맨 아래). 누르면 정말 할지 한 번 묻는다
function jobQuitHTML(s, id) {
  const c = CAREERS[id], Q = (c.actions ? c.actions(s, s.tracks[id]) : []).filter(a => a.danger);
  return Q.length ? `<div class="sec-h">🚪 탈퇴 · 그만두기</div>` + Q.map(a => actRow(a.confirm ? a : Object.assign({}, a, { confirm: `'${a.t}' — 정말 할까요?\n되돌릴 수 없어요.` }))).join('') : '';
}
// v245: 그룹 탭 맨 아래 — 그 팀에서 한 번 하는 일 (밴드의 멤버 구하기: c.grpActs · 묶음 이름 c.grpActsH). 행동 탭에는 매달 하는 일만 둔다 (사용자 규칙)
function jobGrpActsHTML(s, id) {
  // v252: 줄에 sec이 있으면 그 줄은 제 이름의 묶음으로 따로 보인다 (밴드의 '멤버 내보내기')
  const c = CAREERS[id], A = c.grpActs ? c.grpActs(s, s.tracks[id]) || [] : [], M = A.filter(a => !a.sec);
  return (M.length ? `<div class="sec-h">${U.esc(c.grpActsH || '할 수 있는 일')}</div>` + M.map(actRow).join('') : '') + A.filter(a => a.sec).map(a => `<div class="sec-h">${U.esc(a.sec)}</div>` + actRow(a)).join('');
}
// 행동 탭: 자동 활동(할 일) → 선택 활동(골라서 하는 일) → 그 밖에 할 수 있는 일
function jobActTab(s, id) {
  const c = CAREERS[id], t = s.tracks[id];
  let h = '';
  // 따로 창이 있는 직업 (회사 대표 → 회사 창)
  if (c.panel) h += `<button class="btn primary" style="margin:var(--sp-1) 0 var(--sp-2)" data-panel="${c.panel}">${U.esc(c.panelN || '창 열기')}</button>`;
  if (c.act) h += jobTaskHTML(s, id);
  const A = c.actions ? c.actions(s, t) : [], other = A.filter(a => !a.danger);
  if (other.length) h += `<div class="sec-h">할 수 있는 일</div>` + other.map(actRow).join('');
  h += jobAutoApplyHTML(s, id); // v238
  return h || `<div class="empty">지금 할 수 있는 일이 없다.</div>`;
}
// 자동 활동 (v162): 지금 하는 것 하나만, 이름과 내용만 보인다 (고정 일정 · 시기 설명은 빼고)
function effTxt(x) { return Array.isArray(x.eff) ? x.eff.map(([k, v]) => `${k} ${v}`).join(' · ') : (x.eff || ''); }
function autoActN(n) { n = String(n || ''); return n.includes('활동') ? n.replace('활동', '자동 활동') : `자동 활동 · ${n}`; }
function actNowRow(x) { return `<div class="act lrow"><div><div class="a-t">${U.esc(`${x.ic || ''} ${autoActN(x.n)}`)}</div><div class="lr-eff">${U.esc(effTxt(x))}</div></div></div>`; }
const ACT_NONE = `<div class="lnote">지금 하는 자동 활동이 없다</div>`;
function jobTaskHTML(s, id) {
  const c = CAREERS[id], n = jobSlots(s, id), cur = jobTask(s, id), f = jobForced(s, id), t = s.tracks[id];
  if (c.auto && !f) return jobAutoHTML(s, id, n);
  const head = '';
  if (f) {
    // 회사 · 촬영이 정한 일: 시기에 따라 바뀌는 직업(아이돌)은 지금 시기의 것 하나
    const AL = c.autoList ? c.autoList(s, t) : null, x = AL ? AL.find(x => x.on) : cur && jobTasks(id).find(y => y.id === cur.id);
    return head + (x ? actNowRow(x) : ACT_NONE) + jobPicksHTML(s, id, true);
  }
  // 할 일이 하나뿐이면 저절로 한다 (v118 UI B4)
  const V = jobTasks(id).filter(x => !x.show || x.show(s));
  if (V.length === 1) return head + (n ? actNowRow(V[0]) : ACT_NONE) + jobPicksHTML(s, id, n > 0);
  // 할 일을 고르는 직업: 고르는 목록 (안 골랐으면 경고만)
  let h = head + (n && !cur ? `<div class="lnote bad">할 일을 고르지 않으면 평가가 크게 떨어진다</div>` : '');
  for (const x of V) {
    const on = !!cur && cur.id === x.id;
    h += actRow({ t: `${x.ic} ${x.n}`, tag: on ? '하는 중' : '', eff: effTxt(x), ok: n > 0 || on, why: '일정에 빈 칸이 없다', btn: on ? '그만하기' : '하기', run: s => { s.jobDo = s.jobDo || {}; if (on) { delete s.jobDo[id]; return `${josa(x.n, '을를')} 그만했다.`; } s.jobDo[id] = x.id; return ''; } });
  }
  return h + jobPicksHTML(s, id, !!cur && n > 0);
}
// 골라서 하는 일 (v117: 밴드 · 아이돌 그룹의 팀 활동). 그 직업 일을 하고 있을 때만 고를 수 있다
// 골라서 한 일은 직업마다 언제 했는지 적어 둔다. 고를 수 있는 일이 있는데 석 달 넘게 하나도 안 했으면 그 직업 배너에 레드닷 (v118 UI B4)
function pickWrap(id, a) { if (!a.run) return a; const r = a.run; return Object.assign({}, a, { run: s => { (s.pickT = s.pickT || {})[id] = s.t; return r(s); } }); }
// v159 켜 두는 일(sw): 하나도 안 켜 뒀을 때, 또는 고를 수 있는 것이 바뀌었을 때(새로 켤 수 있게 됨 · 막힘 · 이름이 바뀜)만 레드닷. 직업 창을 열면 본 것으로 친다
// v213: 직업 배너의 빨간 점과 같은 조건 (직업 창 '행동' 탭 머리에도 띄운다)
function jobDot(s, id) { const c = CAREERS[id]; return !!c && !!c.act && ((!!jobSlots(s, id) && !jobTask(s, id)) || pickDue(s, id)); }
// 선택 활동 줄: 새로 할 수 있게 된 것(켜 두는 일)과 석 달 넘게 안 해서 점이 뜬 것(한 번 하는 일)에 점. 창을 닫을 때까지 남는다 (UI.pickNew)
function pickNewMark(s, id, P) {
  const N = UI.pickNew = UI.pickNew || {}, M = N[id] = N[id] || {}, old = (s.pickSig || {})[id], W = P.filter(a => a.sw), on = !!jobN(s, id);
  if (old != null) { const O = new Set(old.split('|').map(x => x.replace(/:[01]$/, ''))); for (const a of P) if (a.sw && a.ok && !O.has(`${a.t}:1`)) M[a.t] = 1; }
  for (const a of W) if (a.on) delete M[a.t];
  if (W.length) (s.pickSig = s.pickSig || {})[id] = pickSig(P);
  const none = W.length > 0 && !W.some(a => a.on), last = (s.pickT || {})[id], due3 = last == null || s.t - last >= 3;
  return a => on && a.ok && (a.sw ? !a.on && (none || M[a.t]) : due3) ? { emo: '<i class="rdot in"></i>' + (a.emo ? ' ' + a.emo : '') } : {};
}
function pickSig(P) { return P.filter(a => a.sw).map(a => `${a.t}:${a.ok ? 1 : 0}:${a.on ? 1 : 0}`).join('|'); }
function pickDue(s, id) {
  const c = CAREERS[id]; if (!c.picks || !jobN(s, id)) return false;
  let P = []; try { P = c.picks(s, s.tracks[id]) || []; } catch (e) { }
  const W = P.filter(a => a.sw);
  if (W.length) {
    if (!W.some(a => a.on) && W.some(a => a.ok)) return true;
    const S0 = s.pickSig = s.pickSig || {}, sg = pickSig(P);
    if (S0[id] == null) S0[id] = sg; // 예전 세이브: 지금 것을 본 것으로 친다
    if (S0[id] !== sg) return true;
  }
  const last = (s.pickT || {})[id];
  return P.some(a => a.ok && !a.sw) && (last == null || s.t - last >= 3);
}
// sec: 그 줄 위에 붙이는 작은 안내 (v157 아이돌: '켜 두면 매달 꾸준히 한다')
function jobPicksHTML(s, id, on) {
  const c = CAREERS[id], P = c.picks ? c.picks(s, s.tracks[id]) : [];
  const nw = pickNewMark(s, id, P);
  return P.length ? `<div class="sec-h">🖐️ 선택 활동</div>` + P.map(a => (a.sec ? `<div class="lnote">${U.esc(a.sec)}</div>` : '') + actRow(Object.assign({}, pickWrap(id, a), nw(a), on ? {} : { ok: false, why: '일정에 이 일을 넣어야 할 수 있다' }))).join('') : '';
}
// 직업 활동 두 갈래 (7-4단계부터): 칸만 넣어 두면 자동으로 하는 일 + 칸을 넣은 채로 골라서 하는 일 (c.picks)
function jobAutoHTML(s, id, n) {
  const c = CAREERS[id], t = s.tracks[id];
  // 지금 하는 자동 활동 하나만 (일정에 칸이 없으면 없음)
  const x = n ? (c.autoList ? c.autoList(s, t) : []).find(x => x.tag !== false) : null;
  let h = x ? actNowRow(x) : ACT_NONE;
  const P = c.picks ? c.picks(s, t) : [];
  const nw = pickNewMark(s, id, P);
  if (P.length) h += `<div class="sec-h">🖐️ 선택 활동</div>` + P.map(a => (a.sec ? `<div class="lnote">${U.esc(a.sec)}</div>` : '') + actRow(Object.assign({}, pickWrap(id, a), nw(a), n ? {} : { ok: false, why: '일정에 빈 칸이 없다' }))).join('');
  return h;
}
function pfAwardsHTML(s) { return s.awards.length ? `<div class="sec-h">🏆 받은 상 (${s.awards.length})</div><table class="list"><tr><th>해</th><th>상</th></tr>${s.awards.slice().reverse().map(a => `<tr><td>${a.y}</td><td>${U.esc(a.n)}</td></tr>`).join('')}</table>` : ''; }
// 프로필의 작품 탭: 종류별 편수, 그리고 작품마다 해·종류·제목·성적·수입 (수입은 그 작품으로 들어온 돈을 모두 더한 것)
// ───── 곡 발매 결과 카드 (v118 UI C1) · 정산서 (C2) ─────
// 카드와 정산서는 작은 창(#pop)으로 띄운다. 결과 창 · 작품 탭 · 요약 창 · 재정 창에서 같은 모양
function songCardHTML(c) {
  const fans = (c.fans || []).filter(([, v]) => v).map(([n, v]) => `<span class="${v >= 0 ? 'pos' : 'neg'}">${U.esc(n)} ${sgnFans(v)}</span>`).join(' · ');
  return `<div class="scard"><div class="sc-top"><span class="sc-t">${c.top != null ? U.esc(c.t) : `「${U.esc(c.t)}」`}</span><span class="sc-by">${U.esc(c.by || '')}</span></div>${c.c ? `<div class="sc-c">'${U.esc(c.c)}' 컨셉${c.y ? ` · ${c.y}년` : ''}</div>` : ''}`
    + (c.top != null ? `<div class="sc-peak${c.tp > 0 ? ' ev-g' : c.tp < 0 ? ' ev-b' : ''}">${U.esc(c.top)}</div>` : `<div class="sc-peak${c.peak ? '' : ' out'}">${c.peak ? `최고 ${c.peak}위` : '차트 100위 밖'}${c.wins ? ` · 음악방송 1위 ${c.wins}회` : ''}</div>`)
    + (fans || c.pay != null ? `<div class="sc-fans">${[fans, c.pay != null ? `<span class="sc-pay">정산 ${fmtWonP(c.pay, c.px > 0 ? c.px : PX)}</span>` : ''].filter(Boolean).join(' · ')}</div>` : '')
    + (c.lines && c.lines.length ? `<div class="sc-h">${U.esc(c.lh || '듣는 사람 반응')}</div>${c.lines.map(x => `<div class="sc-l">${evCol(U.esc(x))}</div>`).join('')}` : '')
    + (c.cmp ? `<div class="sc-cmp${/낫다/.test(c.cmp) ? ' ev-g' : /아쉽다/.test(c.cmp) ? ' ev-b' : ''}">${U.esc(c.cmp)}</div>` : '') + (c.bill ? billBtnHTML(c.bill) : '') + (c.live ? liveBtnHTML(c.live) : '') + `</div>`;
}
// ───── 결과 기사 (v172 시안 · v173 손봄) ─────
// 곡 · 앨범 결과 창을 인터넷 기사처럼 보여 준다. 실제로 얻은 것(팬 · 정산 · 수익)은 창이 뜰 때 토스트로 하나씩 띄운다
// 사건이 news(s, d)로 재료를 준다: { who 기사 속 이름('그룹 ○○'), what 무엇이 나왔나('새 앨범 타이틀곡'), kind 'debut'면 신인 기사, t 제목, c 컨셉, peak, wins,
//   show 음악방송에 나가는 직업인지, albums 앨범 판매량, by 곡을 쓴 사람 한 문장, ag 소속사(관계자 한마디), end 마지막 문단, pl 사진(무대 장면), mk 제작 과정, ts 토스트 [[아이콘, 글, 'g'|'b'|'']], after 기사 아래 html }
// v173: 기사는 사실만 적는다 (반응 · 저번과 비교는 댓글로). 댓글은 따옴표 없이 커뮤니티 말투
// v174 작품 기사 (드라마 · 영화 · 애니 · 남의 무대): heads 제목 후보, body(pick) 문단, sec 분류('방송' · '영화' · '애니'), cap 사진 설명, live · bill 버튼.
//   heads가 있으면 차트 토스트 없이 ts만 띄우고, 카드 반응 줄이 없으면 영상 댓글(plioComments)을 댓글로 쓴다
// 매체 · 기자 이름은 임시로 붙였다 (사용자가 정하면 여기만 바꾸면 된다)
const NEWS_OUT = ['팝콘일보', '스테이지K', '엔터픽', '데일리스타랩'];
const NEWS_SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '한'], NEWS_GIV = ['수진', '민호', '지은', '현우', '서연', '도윤', '하늘', '태희', '유진', '성민', '예린', '준서'];
function newsQ(t, p) { return p ? josa(`'${t}'`, p) : `'${t}'`; }
// 작품 기사 (v174): 성적 글('최고 시청률 12.3%' · '관객 120만 명' · 'OTT 주간 순위 20위 밖')을 문장으로, 점수로 토스트 색
//   v335: cmp — 같은 때 나온 경쟁작을 말하는 문장 (market.js mktVResult의 line. 있으면 이어 붙인다)
function newsOut(res, cmp) { return (/밖$/.test(res) ? res.replace(/\s*(\S+) 밖$/, ' $1 안에는 들지 못했다') : `${josa(res, '을를')} 기록했다`) + (cmp ? `. ${cmp}` : ''); }
function newsTone(sc) { return sc >= 65 ? 'g' : sc < 45 ? 'b' : ''; }
// 작품 기사의 등급 오름 토스트
function newsUp(what, n) { return ['🏅', `${what} 등급 ↑ · ${n}`, 'g']; }
// v251: 차트 성적은 회사 규모에 맞춰 본다 (music.js chartGrade — 3 대성공 · 2 성공 · 1 무난 · 0 아쉬움). 기사 제목 · 소속사 한마디 · 순위 토스트 색이 같은 컷을 쓴다
//   N.tier: 회사 규모 (없으면 소형 · 인디로 본다). 데뷔곡(N.kind === 'debut')은 한 단계 너그럽게
// v272: 주 단위 차트를 쓰는 곡(N.wk1 = 'idol' · 'solo' · 'band')은 첫 주 속 순위(N.hx — 100위 아래까지 이어 센 순위)와 그 직업의 컷 표로 본다 (music.js chartGradeWk · CHART_CUT_WK). 차트 밖이어도 그 회사 규모에서는 무난한 성적일 수 있다
//   속 순위가 없는 창(v271 때 준비된 창)은 보이는 순위로 본다
// v276: 주 단위 음악방송을 쓰는 곡(N.ww — 내 아이돌 그룹 · 솔로)은 기사에 첫 주의 1위만 들어온다 (예전엔 활동 내내 한 횟수). 첫 주에 두 번이면 예전의 '세 번'처럼 대성공으로 쳐 준다 — 그래야 기사 등급 비율이 예전과 같다
//   재 본 것(자동 플레이 · 같은 곡을 두 식으로): 중형 아이돌의 대성공 기사가 예전 44% → 첫 주 세 번 기준이면 38% · 두 번 기준이면 43%, 대형 아이돌 71% → 56% · 68%
// v278: 내 회사 곡 · 프로젝트 앨범 곡의 기사(N.gc — company.js co_res · project.js proj_res)는 첫 주가 100위 밖이면 '무난'까지만 (8주 뒤 흥행 등급과 같은 규칙 — music.js chartHit)
function newsGrade(N) {
  const w = N.ww && N.wins >= 2 ? Math.max(3, N.wins) : N.wins, g = N.wk1 ? chartGradeWk(N.hx != null ? N.hx : N.peak, N.tier, N.kind === 'debut', w, N.wk1) : chartGrade(N.peak, N.tier, N.kind === 'debut', w);
  return N.gc && !N.peak ? Math.min(g, 1) : g;
}
function newsHead(N, pick) {
  const A = N.who, T = N.t, pk = N.peak, w = N.wins, g = newsGrade(N);
  // 차트에 든 데뷔곡에는 '아쉬운 성적'을 붙이지 않는다 (무난 아래는 모두 '첫발')
  if (N.kind === 'debut') return pick(pk && g >= 3 ? [`신인 ${A}, 데뷔곡 ${newsQ(T, '으로')} 차트 ${pk}위${w ? '…음악방송 1위까지' : ''}`, `'괴물 신인' ${A} 떴다…데뷔곡 ${newsQ(T)} 차트 ${pk}위`]
    : pk && g >= 2 ? [`신인 ${A}, 데뷔곡 ${newsQ(T, '으로')} 차트 ${pk}위${w ? '…음악방송 1위까지' : ''}`, `신인 ${A}, 데뷔곡 ${newsQ(T)} 차트 ${pk}위로 순조로운 출발`]
    : pk ? [`신인 ${A} 데뷔…${newsQ(T)} 차트 ${pk}위로 첫발`, `${A}, 데뷔곡 ${newsQ(T, '으로')} 첫인사…차트 ${pk}위`]
    : N.wk1 && g >= 2 ? [`신인 ${A} 데뷔…${newsQ(T)}${w ? ' 음악방송 1위' : ', 차트 100위 문턱까지'}`, `신인 ${A}, 데뷔곡 ${newsQ(T, '으로')} 눈도장…차트 진입은 아직`]
    : [`신인 ${A} 데뷔…${newsQ(T)} 차트 진입은 다음 기회로`, `${A}, 데뷔곡 ${newsQ(T)} 발표…아직은 조용한 출발`]);
  if (pk && g >= 3) return pick([`${A}, ${newsQ(T, '으로')} 음원 차트 ${pk === 1 ? '정상' : `${pk}위`}${w >= 2 ? `…음악방송 ${w}관왕` : w ? '…음악방송 1위' : ''}`, `${A} ${newsQ(T)} 돌풍…차트 ${pk}위${w >= 2 ? ` · 음방 ${w}관왕` : w ? ' · 음방 1위' : ''}`]);
  if (pk && g >= 2) return pick([`${A} ${newsQ(T, '이가')} 차트 ${pk}위로 순항${w ? `…음방 1위 ${w}회` : ''}`, `${A}, ${newsQ(T, '으로')} 차트 ${pk}위${w ? ` · 음방 1위 ${w}회` : ''}`]);
  if (pk && g >= 1) return pick([`${A} ${newsQ(T)}, 차트 ${pk}위로 출발`, `${A} ${newsQ(T)} 차트 ${pk}위…무난한 성적`]);
  if (pk) return pick([`${A} ${newsQ(T)} 차트 ${pk}위…아쉬운 성적`, `${A}, ${newsQ(T, '으로')} 차트 ${pk}위에 그쳐`]);
  // v272: 차트 밖이어도 그 회사 규모에서 무난한 성적이면(주 단위 차트를 쓰는 곡) '진입 실패'라고 하지 않는다. 음악방송 1위를 했으면 그것을 앞세운다
  if (N.wk1 && g >= 2 && w) return pick([`${A} ${newsQ(T)}, 음악방송 1위…음원 차트는 100위 밖`, `${A}, ${newsQ(T, '으로')} 음악방송 1위${w >= 2 ? ` ${w}회` : ''}…음원은 아직 조용`]);
  if (N.wk1 && g >= 1) return pick([`${A} ${newsQ(T)} 발매…차트 진입은 아직`, `${A}, ${newsQ(T, '으로')} 활동 시작…차트 100위에는 못 미쳐`]);
  return pick([`${A} ${newsQ(T)}, 차트 100위 진입 실패`, `${A} 새 ${N.unit || '곡'} ${newsQ(T)}…차트에선 안 보여`]);
}
// 소속사 관계자 한마디 (성적에 따라). v251: 그 회사의 컷으로 본다 — 대성공 · 성공 · 무난 · 아쉬움
function newsAgQ(N, pick) {
  const g = newsGrade(N), x = g >= 3 ? pick(['팬분들의 사랑 덕분이다. 더 좋은 무대로 보답하겠다', `기대 이상의 반응에 ${N.solo ? '본인도' : '멤버들도'} 놀라고 있다`])
    : g >= 2 ? pick(['좋게 들어 주셔서 감사하다. 남은 활동도 열심히 하겠다', '준비한 만큼 좋은 결과가 나와 기쁘다'])
    : g >= 1 ? pick(['조금씩 더 많은 분들께 닿고 있다', '찾아 들어 주시는 분들께 감사하다. 꾸준히 활동하겠다'])
    : pick(['아쉽지만 다음 앨범을 더 단단히 준비하겠다', '숫자보다 음악을 봐 주셨으면 한다']);
  return `${N.agW || '소속사'} ${N.ag} 관계자는 "${x}"라고 전했다.`;
}
// 본문: 성적 → 곡 소개(컨셉 · 작곡 · 유행) → 앞으로의 활동 · 소속사 한마디. 사실만
function newsBody(N, pick, ht) {
  const A = N.who, T = N.t, pk = N.peak, w = N.wins, P = [];
  // v271: 주 단위 차트를 쓰는 곡(N.wk1 — 내 아이돌 그룹 · 솔로 · 밴드)은 발매 첫 주 순위다 ('최고'는 8주 뒤 최종 성적 창에서)
  let p = pk ? `${A}의 ${N.what} ${newsQ(T, '이가')} 발매 첫 ${N.mo ? '달' : '주'} 음원 차트 ${N.wk1 ? '' : '최고 '}${pk}위에 올랐다.` : N.wk1 ? `${A}의 ${N.what} ${newsQ(T, '이가')} 나왔지만 발매 첫 주 음원 차트 100위 안에는 들지 못했다.` : `${A}의 ${N.what} ${newsQ(T, '이가')} 나왔지만 음원 차트 100위 안에는 들지 못했다.`;
  // v276: 주 단위 음악방송을 쓰는 곡(N.ww — 내 아이돌 그룹 · 솔로)의 1위 횟수는 발매 첫 주 것이다 (둘째 주부터의 1위는 달마다 — 큰일이면 주차별 기사로)
  if (w) p += ` ${N.ww ? '같은 주 ' : ''}음악방송에서는 ${w}번 1위에 올랐다.`; else if (N.show && pk && pk <= 20) p += ' 음악방송 1위는 아쉽게 놓쳤다.';
  if (N.bs) p += ` ${N.bs}`; // v374: 수록곡 차트 (줄세우기 · 전곡 차트인)
  if (N.albums) p += ` 앨범은 ${N.albums.toLocaleString()}장이 팔렸다.`;
  if (N.cn) p += ` ${N.cn}`; // v223: 순위가 그렇게 나온 까닭 한 줄 (팬덤 · 입소문 · 같은 때 나온 곡)
  P.push(p);
  p = [N.c ? `이번 곡은 '${N.c}' 컨셉으로 꾸몄다.` : '', N.by || '', ht && N.c ? `이 곡이 크게 뜨면서 '${N.c}' 컨셉이 새 유행으로 떠올랐다.` : N.c && N.c === N.tr0 ? '요즘 유행하는 컨셉을 발 빠르게 택했다.' : ''].filter(Boolean).join(' ');
  if (p) P.push(p);
  const e = [N.end || '', N.ag ? newsAgQ(N, pick) : ''].filter(Boolean).join(' ');
  if (e) P.push(e);
  return P;
}
// ───── v276: 주차별 기사 (music.js chart_news) — 큰일이 있던 달에 그 곡의 기사 하나 ─────
// N: music.js chartNewsN이 준 재료 { who, t, e 곡 기록, nw 큰일 { fw 뒤늦게 음악방송 첫 1위를 한 주 · cr N관왕 단계 · c1 차트 1위에 처음 오름 · run 연속 1위 주 수 · wm 이달의 1위 횟수 · ms1 처음 해 본 1위 }, bz 큰 변동, main 제목으로 세울 일, wn 지금까지 음악방송 1위 횟수, show 방송 이름 }
// 사실만 적는다 (순위 · 1위 횟수 · 까닭 · 관계자 말). 사람들 반응은 댓글에
function chartNewsHead(N) {
  const A = N.who, T = N.t, nw = N.nw || {}, bz = N.bz, wn = N.wn, k1 = N.e.wk.indexOf(1) + 1;
  if (N.main === 'cr') return [`${A}, ${newsQ(T, '으로')} 음악방송 ${wn}관왕`, `${A} ${newsQ(T)} 음악방송 ${wn}관왕…1위 트로피 ${wn}개째`];
  if (N.main === 'c1') return [`${A} ${newsQ(T)}, 발매 ${k1}주 차에 음원 차트 1위`, `${A}, ${newsQ(T, '으로')} 음원 차트 정상에 올라`];
  if (N.main === 'fw') return nw.ms1 ? [`${A}, 데뷔 후 첫 음악방송 1위…${newsQ(T, '으로')} 트로피`, `${A}, ${newsQ(T, '으로')} 데뷔 후 첫 음악방송 1위`] : [`${A} ${newsQ(T)}, 발매 ${nw.fw + 1}주 차에 음악방송 1위`, `${A}, ${newsQ(T, '으로')} 뒤늦게 음악방송 1위`];
  if (N.main === 'run') return [`${A} ${newsQ(T)}, 음원 차트 ${nw.run}주 연속 1위`, `${A} ${newsQ(T)} ${nw.run}주째 음원 차트 정상`];
  if (N.main === 's') return [`${A} ${newsQ(T)}, 음원 차트 ${bz.r1}위로 급상승`, `${A} ${newsQ(T)}, 화제 속 음원 차트 ${chartBzMove(bz)}`];
  return [`${A} ${newsQ(T)} 입소문 타고 음원 차트 ${bz.r1}위`, `${A} ${newsQ(T)}, 뒤늦게 입소문…음원 차트 ${chartBzMove(bz)}`];
}
function chartNewsBody(N, pick) {
  const A = N.who, T = N.t, e = N.e, nw = N.nw || {}, bz = N.bz, wn = N.wn, W = e.wk, n = W.length, last = W[n - 1], best = e.best, P = [], p = [];
  const it = () => p.length ? '이 곡은' : `${A}의 ${newsQ(T, '은는')}`;
  if (nw.fw != null) p.push(`${josa(A, '이가')} ${newsQ(T, '으로')} 음악방송 '${N.show}'에서 1위에 올랐다. 발매 ${nw.fw + 1}주 차에 받은 ${nw.ms1 ? '데뷔 후 첫' : '이 곡의 첫'} 1위 트로피다.`);
  if (nw.cr) p.push(nw.fw != null ? `그 뒤로도 1위를 더해 발매 한 달 만에 ${wn}관왕이 됐다.` : `${A}의 ${newsQ(T, '이가')} 음악방송에서 ${wn}번째 1위 트로피를 받았다. 발매 한 달 만에 ${wn}관왕이다.`);
  // v283: 음악방송 1위는 같은 시기에 활동한 곡끼리 겨룬다 — 같이 1위를 다툰 업계 가수를 한 줄 (music.js showWeek의 rv)
  if ((nw.fw != null || nw.cr) && Array.isArray(nw.rv) && nw.rv.length) p.push(`같은 시기에 활동한 ${josa(nw.rv.join(' · ') + (nw.rv.length > 1 ? ' 등' : ''), '과와')} 1위를 다퉜다.`);
  if (nw.c1) p.push(`${it()} 발매 ${W.indexOf(1) + 1}주 차에 음원 차트 1위에 올랐다. ${W[0] ? `첫 주 순위는 ${W[0]}위였다.` : '첫 주에는 100위 안에 들지 못했다.'}`);
  if (nw.run) p.push(`${it()} 음원 차트에서 ${nw.run}주 연속 1위를 지키고 있다.`);
  // 큰 변동(입소문 · 화제)은 문단을 따로 — 제목으로 세운 일이 큰 변동이면 그 문단이 앞에 온다. 곡 이름은 기사 안의 다른 곳처럼 작은따옴표로
  const bzP = bz ? `${chartBzWhy(e, bz).split(`「${T}」`).join(`'${T}'`)} 음원 차트 순위는 ${bz.r0 ? `${bz.r0}위에서` : '100위 밖에서'} ${bz.r1}위까지 올랐다.` : '';
  if (p.length && bzP && (N.main === 'w' || N.main === 's')) P.push(bzP, p.join(' ')); else P.push(p.join(' '), bzP);
  let q = `발매 ${n}주 차인 지금 음원 차트 순위는 ${last ? `${last}위` : '100위 밖'}${best && best !== last ? `이고, 최고 순위는 ${best}위다` : last ? '다' : '이다'}.`;
  if (wn > 0 && !nw.cr && nw.fw == null) q += ` 음악방송에서는 지금까지 ${wn}번 1위에 올랐다.`;
  for (const v of N.bv || []) q += ` 같은 앨범에 실린 ${newsQ(v.t)}도 입소문을 타고 ${v.r}위까지 올랐다.`; // v380: 수록곡 역주행 (켄고 검수)
  P.push(q);
  const say = pick(['팬분들이 만들어 준 결과다. 남은 활동도 좋은 무대로 보답하겠다', '많은 분들이 찾아 들어 주셔서 감사하다', `예상하지 못한 반응에 ${N.solo ? '본인도' : '멤버들도'} 놀라고 있다`]);
  // v280: 곁가지 곡(e.sd — OST · 피처링 · 연주 앨범 · 버츄얼 아이돌 곡)은 음악방송 활동이 없으니 '남은 활동 기간' 문장을 뺀다
  P.push([n < 8 && !e.sd ? `${josa(A, '은는')} 남은 활동 기간에도 ${N.job === 'band' ? '공연을' : '방송과 무대를'} 이어 간다.` : '', N.ag ? `${N.agW || '소속사'} ${N.ag} 관계자는 "${say}"라고 전했다.` : ''].filter(Boolean).join(' '));
  return P.filter(Boolean);
}
// ───── 기사 댓글 말투 (v173): 반응 줄을 커뮤니티 말투로 (~음 · ~함 · ~듯). 따옴표는 쓰지 않는다 ─────
// 아는 말은 손으로 쓴 말 중 하나, 모르는 말(파트 이름이 들어간 밴드 반응 등)은 끝을 바꿔 쓴다 (cmEnd)
const CM_TONE = {
  '각 그룹 에이스가 모인 무대답다': ['각 그룹 에이스만 모아 놓은 거 티 남', '에이스끼리 모이니까 다르긴 하네'],
  '각자 따로 노는 느낌이다': ['다들 각자 따로 노는 느낌임', '합이 하나도 안 맞는 듯'],
  '고음에서 자꾸 흔들린다': ['고음에서 자꾸 흔들림', '고음 불안한 거 나만 들림?'],
  '곡이 조금 밋밋하다': ['곡이 좀 밋밋함', '노래가 너무 무난한 듯'],
  '그래도 남은 팬들은 끝까지 들어 준다': ['그래도 남은 팬들은 끝까지 들어 줌', '난 끝까지 들을 거임'],
  '급하게 모인 티가 난다': ['급하게 모은 티 남', '연습 기간 짧았던 거 티 나는 듯'],
  '기다리던 팬들이 바로 반응했다': ['기다린 보람 있음ㅠㅠ', '나오자마자 바로 달려옴'],
  '기존 팬들도 고개를 갸웃한다': ['팬인데도 이번 건 좀 갸웃함', '기존 팬들도 반응 애매한 듯'],
  '기타 솔로에서 환호가 터졌다': ['기타 솔로에서 소름 돋음', '기타 솔로 파트 무한 반복 중'],
  '기타 톤이 아직 거칠다': ['기타 톤 아직 좀 거침', '기타 소리 좀만 다듬었으면'],
  '나오자마자 팬들이 여기저기 퍼 날랐다': ['나오자마자 여기저기 다 퍼짐', '타임라인이 이 노래로 도배됨 ㅋㅋ'],
  '노래 실력이 확실하다': ['노래는 진짜 잘함', '라이브 들어 보면 실력 확실함'],
  '노래가 곡을 다 못 받쳐 준다': ['곡은 좋은데 노래가 못 받쳐 주는 듯', '노래가 곡을 못 따라감'],
  '노래는 좋은데 무대가 심심하다': ['노래는 좋은데 무대가 좀 심심함', '노래만 듣고 무대는 안 보게 됨'],
  '춤이 노래를 못 따라간다': ['춤이 노래를 못 따라감', '노래는 되는데 춤이 아쉬움'],
  '랩은 좋은데 무대가 심심하다': ['랩은 좋은데 무대가 좀 심심함', '랩만 듣고 무대는 안 보게 됨'],
  '무대 위 몸짓이 어색하다': ['무대에서 몸짓이 좀 어색함', '무대 매너는 더 다듬어야 할 듯'],
  '춤은 좋은데 라이브가 불안하다': ['춤은 좋은데 라이브가 불안함', '춤만 보고 노래는 안 듣게 됨'],
  '라이브가 춤을 못 따라간다': ['라이브가 춤을 못 따라감', '춤은 되는데 라이브가 아쉬움'],
  '노래가 귀에 쏙 들어온다': ['노래 귀에 쏙쏙 들어옴', '한 번 듣고 바로 저장함'],
  '눈에 확 들어오는 멤버가 없다': ['눈에 확 들어오는 멤버가 없음', '누가 누군지 모르겠음'],
  '눈에 확 띄는 멤버가 없다': ['딱 눈에 띄는 멤버가 없음', '멤버 구분이 잘 안 됨'],
  '눈을 뗄 수 없는 멤버가 있다': ['한 명 눈을 못 떼겠음', '센터 누구임? 입덕함'],
  '늘 하던 컨셉이라 뻔하다': ['맨날 하던 컨셉이라 뻔함', '또 이 컨셉임?'],
  '다들 비슷한 노래만 낼 때 혼자 튄다': ['다들 비슷한 노래 낼 때 혼자 튐', '요즘 노래들이랑 확실히 다름'],
  '동선이 자꾸 엉킨다': ['동선 자꾸 엉킴', '무대에서 서로 부딪힐 뻔한 거 봄?'],
  '드럼 템포가 흔들린다': ['드럼 템포 흔들림', '드럼 박자 좀 불안한 듯'],
  '드럼이 무대를 끌고 간다': ['드럼이 무대 다 끌고 감', '드럼 치는 사람 누구임 미쳤음'],
  '들어 볼 사람한테까지 닿지를 않는다': ['팬 말고는 아무도 모르는 듯', '노래 나온 줄도 몰랐음'],
  '라이브가 아직 불안하다': ['라이브 아직 불안함', '라이브는 좀 더 연습해야 할 듯'],
  '라이브가 안정적이다': ['라이브 안정적임', '라이브 듣고 놀람 음원인 줄'],
  '라이브가 조금 불안하다': ['라이브가 좀 불안함', '음방 라이브 조마조마했음'],
  '랩이 귀에 꽂힌다': ['랩 귀에 꽂힘', '랩 파트만 계속 돌려 봄'],
  '랩이 박자를 못 탄다': ['랩이 박자를 못 탐', '랩 파트 좀 어색한 듯'],
  '랩이 조금 어설프다': ['랩이 좀 어설픔', '랩은 아직 아닌 듯'],
  '메인보컬 목소리가 시원하게 뻗는다': ['메보 고음 시원하게 뻗음', '메보 목소리 미쳤음'],
  '멘트 치는 게 자연스럽다': ['멘트 자연스러움', '말도 잘하네 호감임'],
  '멘트할 때 얼어 있다': ['멘트할 때 완전 얼어 있음 ㅋㅋ', '긴장한 거 다 보임'],
  '멜로디가 귀에 착 감긴다': ['멜로디 귀에 착 감김', '멜로디 미쳤음 계속 생각남'],
  '멤버끼리 아직 어색하다': ['멤버끼리 아직 어색함', '서로 아직 서먹한 듯'],
  '멤버들 얼굴이 화면을 꽉 채운다': ['멤버들 얼굴이 화면을 꽉 채움', '비주얼 그룹 맞네'],
  '목소리가 곡을 꽉 채운다': ['목소리가 곡을 꽉 채움', '목소리 하나로 끝남'],
  '무대 장악력이 대단하다': ['무대 장악력 미쳤음', '무대 위에서 사람이 달라짐'],
  '무대가 아직 덜 여물었다': ['무대가 아직 덜 여문 듯', '무대는 좀 더 다듬어야 할 듯'],
  '무대에 서니 얼굴이 산다': ['무대에 서니까 얼굴이 삶', '무대 체질인 듯'],
  '무대에서 존재감이 약하다': ['무대에서 존재감이 약함', '무대에서 잘 안 보임'],
  '베이스가 바닥을 단단히 받친다': ['베이스가 바닥 단단히 받쳐 줌', '베이스 소리 좋음'],
  '베이스가 자꾸 박자를 놓친다': ['베이스 자꾸 박자 놓침', '베이스 박자 왜 저럼'],
  '보컬이 시원하게 뻗는다': ['보컬 시원하게 뻗음', '보컬 목소리 좋음'],
  '보컬이 연주에 묻힌다': ['보컬이 연주에 묻힘', '노래가 잘 안 들림'],
  '보컬이 곡을 꽉 채운다': ['보컬이 곡을 꽉 채움', '보컬 하나로 끝남'],
  '보컬 목소리가 귀에 확 들어온다': ['보컬 목소리 귀에 확 들어옴', '보컬 목소리 좋음'],
  '보컬을 살린 편곡이 귀에 쏙 들어온다': ['보컬 살린 편곡 좋음', '편곡이 보컬을 잘 살림'],
  '요즘 감성으로 잘 다듬었다': ['요즘 감성으로 잘 뽑았음', '편곡 세련됨'],
  '역시 이 밴드다운 소리다': ['역시 이 밴드다운 소리임', '이 밴드는 이 소리지'],
  '보컬만 덩그러니 남은 느낌이다': ['보컬만 덩그러니 남은 느낌임', '편곡이 너무 비어 있음'],
  '유행 따라가다 이 밴드 색이 흐려졌다': ['유행 따라가다 밴드 색 다 흐려진 듯', '이 밴드 원래 이런 느낌 아니었는데'],
  '늘 듣던 그 소리라 좀 지루하다': ['늘 듣던 소리라 좀 지루함', '또 그 소리네'],
  '비슷한 컨셉이 이어져 조금 익숙하다': ['비슷한 컨셉 계속해서 좀 익숙함', '저번이랑 비슷한 느낌임'],
  '데뷔한 지 오래돼 새로움이 덜하다': ['오래 봐서 그런지 새롭지는 않음', '이제 좀 익숙함'],
  '또 같은 분위기라 질린다': ['또 이 분위기임? 좀 질림', '맨날 똑같아서 질림'],
  '이번에도 똑같은 느낌이다': ['이번에도 똑같은 느낌임', '지난 곡이랑 구분이 안 됨'],
  '같은 분위기인데도 여전히 좋다': ['같은 분위기인데도 여전히 좋음', '이 분위기는 못 참지'],
  '비주얼 멤버한테 눈이 간다': ['비주얼 멤버한테 자꾸 눈이 감', '얼굴 천재 한 명 있음'],
  '빠지는 파트 없이 고르다': ['빠지는 파트 없이 고름', '다 잘함 구멍이 없음'],
  '서로 숨소리까지 맞춘 느낌이다': ['숨소리까지 맞춘 느낌임', '합 미쳤음'],
  '아직 아는 사람이 적다': ['아직 아는 사람이 별로 없음', '이 노래 아는 사람?'],
  '어디서 나왔는지 모르는 사람이 많다': ['나온 줄도 모르는 사람 많음', '홍보 좀 해 주지'],
  '어디서 들어 본 듯한 곡이다': ['어디서 들어 본 노래 같음', '이거 그 노래랑 비슷하지 않음?'],
  '역시 이 그룹다운 컨셉이다': ['역시 이 그룹다운 컨셉임', '이 그룹은 이 컨셉이지'],
  '연주가 아직 덜 여물었다': ['연주가 아직 덜 여문 듯', '연주는 좀 더 맞춰야 할 듯'],
  '연주가 전체적으로 아직 서툴다': ['연주가 전체적으로 아직 서툰 듯', '연주 좀 아쉬움'],
  '연주가 탄탄하다': ['연주 탄탄함', '라이브로 들으니까 더 좋음'],
  '오래 봐도 질리지 않는다': ['계속 봐도 안 질림', '무한 반복 중'],
  '요즘 듣는 노래랑 결이 맞는다': ['요즘 듣는 노래랑 결이 맞음', '딱 요즘 노래임'],
  '요즘 듣는 노래랑은 결이 다르다': ['요즘 노래랑은 결이 다름', '요즘 이런 노래 잘 안 듣는 듯'],
  '요즘 이런 노래가 없었는데 신선하다': ['요즘 이런 노래 없었는데 신선함', '신선해서 좋음'],
  '처음 듣는 느낌인데 자꾸 생각난다': ['처음 듣는 느낌인데 자꾸 생각남', '중독성 미쳤음'],
  '처음 모인 멤버들인데 합이 좋다': ['처음 모였는데 합이 좋음', '프로젝트 그룹 치고 합 괜찮음'],
  '춤선이 시원하다': ['춤선 시원함', '춤 진짜 잘 춤'],
  '춤이 아직 따로 논다': ['춤이 아직 따로 노는 듯', '안무 합이 안 맞음'],
  '칼군무가 딱딱 맞는다': ['칼군무 딱딱 맞음', '군무 소름 돋음'],
  '컨셉이 안 맞는 것 같다': ['컨셉이 안 맞는 듯', '이 컨셉은 좀 아닌 듯'],
  '컨셉이 잘 어울린다': ['컨셉 찰떡임', '컨셉 진짜 잘 어울림'],
  '팬들 반응도 예전 같지 않다': ['팬들 반응도 예전 같지 않음', '요즘 좀 식은 듯'],
  '퍼포먼스가 눈을 못 떼게 한다': ['퍼포먼스 눈을 못 떼겠음', '무대 미쳤음 직캠 계속 봄'],
  '플로우가 살아 있다': ['플로우 살아 있음', '랩 플로우 좋음'],
  '합이 조금 어긋난다': ['합이 좀 어긋남', '합이 아직 덜 맞는 듯'],
  '합이 착착 맞는다': ['합이 착착 맞음', '합 좋음'],
  '합주가 귀에 착 붙는다': ['합주가 귀에 착 붙음', '밴드 사운드 좋음'],
  '홍보가 제대로 됐다': ['홍보 제대로 함', '홍보 열심히 하더라', '광고 많이 보이더라', '요즘 어딜 가나 이 노래 나옴'], // v228: '어딜 가나'는 넷에 한 번만
  '후렴이 하루 종일 맴돈다': ['후렴이 하루 종일 맴돎', '후렴 중독됨 ㅋㅋ'],
  // v251: 곡 · 앨범의 완성도 단계 댓글 (music.js SQ_SAY · SQ_ALB · SQ_FAN)
  '이걸 왜 냈는지 모르겠다': ['이걸 왜 냈는지 모르겠음', '이게 최선이었나 싶음'],
  '한 번 듣고 껐다': ['한 번 듣고 끔', '1절도 다 못 듣고 끔'],
  '준비가 덜 된 채로 나왔다': ['준비 덜 된 채로 나온 느낌임', '연습이 덜 된 게 다 보임'],
  '다음에는 제대로 준비해서 나왔으면 한다': ['다음엔 제대로 준비해서 나오길', '다음 곡은 시간 좀 들였으면 함'],
  '기대에는 못 미친다': ['기대에는 좀 못 미침', '기대를 너무 했나 봄'],
  '듣다가 중간에 넘기게 된다': ['듣다가 중간에 넘김', '끝까지 듣기가 좀 힘듦'],
  '뭔가 하나가 빠진 느낌이다': ['뭔가 하나 빠진 느낌임', '듣고 나면 좀 허전함'],
  '공들인 티가 잘 안 난다': ['공들인 티가 잘 안 남', '급하게 낸 느낌임'],
  '무난하게 들을 만하다': ['무난하게 들을 만함', '그냥저냥 들을 만함'],
  '나쁘지는 않은데 기억에 남지는 않는다': ['나쁘진 않은데 기억엔 안 남음', '듣고 나면 뭐였는지 잘 모르겠음'],
  '몇 번 듣고 말 것 같다': ['몇 번 듣고 말 듯', '플리에 넣을지는 고민됨'],
  '딱 평범한 곡이다': ['딱 평범함', '좋지도 나쁘지도 않음'],
  '곡이 잘 뽑혔다': ['곡 잘 뽑혔음', '이번 곡 잘 나왔네'],
  '들을수록 좋아진다': ['들을수록 좋아짐', '처음엔 몰랐는데 계속 듣게 됨'],
  '기대한 만큼 나왔다': ['기대한 만큼은 나왔음', '믿고 듣는 이유가 있음'],
  '출근길에 계속 듣게 된다': ['출근길 플리에 바로 넣음', '요즘 출근길에 이것만 들음'],
  '올해 들은 노래 중에 제일 좋다': ['올해 들은 노래 중에 제일 좋음', '올해의 노래 벌써 나옴'],
  '처음부터 끝까지 흠잡을 데가 없다': ['처음부터 끝까지 흠잡을 데가 없음', '버릴 구간이 하나도 없음'],
  '몇 년 뒤에도 찾아 들을 곡이다': ['몇 년 뒤에도 찾아 들을 듯', '이건 두고두고 들을 노래임'],
  '이 곡으로 완전히 다시 봤다': ['이 노래로 완전히 다시 봄', '솔직히 이 정도일 줄 몰랐음'],
  '한 번 틀면 멈출 수가 없다': ['한 번 틀면 못 끔', '하루 종일 이것만 듣는 중'],
  '앨범을 끝까지 듣기가 힘들다': ['앨범 끝까지 듣기 힘듦', '수록곡 듣다가 포기함'],
  '수록곡은 손이 안 간다': ['수록곡은 손이 안 감', '타이틀 말고는 안 듣게 됨'],
  '타이틀곡만 몇 번 들었다': ['타이틀만 몇 번 들음', '수록곡은 아직 안 들어 봄'],
  '수록곡도 들을 만하다': ['수록곡도 괜찮음', '수록곡 중에 숨은 명곡 있음'],
  '수록곡까지 버릴 곡이 없다': ['수록곡까지 버릴 곡이 없음', '앨범 통으로 돌리는 중'],
  '팬들도 이번에는 편을 못 든다': ['팬인데 이번엔 편을 못 들겠음', '팬들도 이번엔 할 말이 없는 듯'],
  '이름값만 믿고 낸 곡 같다': ['이름값만 믿고 낸 듯', '팬 많다고 대충 낸 느낌임'],
  '팬인데도 이번 곡은 아쉽다': ['팬인데도 이번 건 좀 아쉬움', '팬이지만 이번 곡은 잘 모르겠음'],
  '팬이라서 더 아쉽다': ['팬이라서 더 아쉬움', '더 잘할 수 있는 거 아니까 아쉬움'],
};
// 모르는 말: 끝의 '~다'를 커뮤니티 말투 끝(~음 · ~함 · ~임)으로 바꾼다
function cmEnd(x) {
  x = String(x).trim().replace(/\.$/, '').replace(/조금/g, '좀');
  if (!/다$/.test(x)) return x;
  const b = x.slice(0, -1), last = b.slice(-1), c = last.charCodeAt(0) - 0xAC00;
  if (last === '는') return b.slice(0, -1) + '음';
  if (last === '하') return b.slice(0, -1) + '함';
  if (last === '이') return b.slice(0, -1) + '임';
  if (c < 0 || c >= 11172) return x;
  const jong = c % 28;
  // v256: ㅂ 불규칙은 ㅂ을 빼고 '움' (아쉽다 → 아쉬움, 새롭다 → 새로움 · 좁다 · 잡다 같은 규칙 활용은 그대로 '음')
  if (jong === 17 && !'좁잡입뽑씹업접집굽'.includes(last)) return b.slice(0, -1) + String.fromCharCode(0xAC00 + c - 17) + '움';
  // v256: ㄹ 줄기는 ㄻ 받침 (겉돈다 → 겉돎, 논다 → 놂, 만든다 → 만듦, 연다 → 엶 · 산다 · 안다 · 운다는 뜻이 둘이라 그대로)
  if (jong === 4 && '돈논든연'.includes(last)) return b.slice(0, -1) + String.fromCharCode(0xAC00 + c - 4 + 10);
  if (jong === 8) return b.slice(0, -1) + String.fromCharCode(0xAC00 + c - 8 + 10); // v260: ㄹ 줄기도 ㄻ 받침 (힘들다 → 힘듦, 길다 → 긺, 멀다 → 멂 — 예전엔 '힘들음')
  if (jong === 4 || jong === 0) return b.slice(0, -1) + String.fromCharCode(0xAC00 + c - jong + 16); // ㄴ다 · 받침 없음 → ㅁ 받침 (감긴다 → 감김, 다르다 → 다름)
  return b + '음';
}
function cmSay(x, R) {
  // 쓴소리(반응 + '솔직히 실망이다')처럼 두 문장이면 문장마다 바꾼다
  return String(x).split(/\.\s+/).map(y => { const L = CM_TONE[y]; return L ? L[Math.floor(R() * L.length)] : cmEnd(y); }).join(' ');
}
// 지난 곡과 비교 (예전 기사 본문에 있던 말 · v173부터 댓글로)
function cmCmp(c, R) {
  const pk = a => a[Math.floor(R() * a.length)];
  return /낫다/.test(c) ? [pk(['저번보다 이번 게 나음', '저번보다 훨씬 좋아진 듯']), '\u0005'] : /아쉽다/.test(c) ? [pk(['저번 게 더 나았던 듯', '저번 노래가 더 좋았음']), '\u0006'] : [pk(['저번이랑 비슷한 느낌임', '저번이랑 크게 다르진 않은 듯']), ''];
}
// v374: 수록곡 차트 댓글 (co_res 기사 N.bsc — [종류, 곡 제목])
const NW_BSC = { line: ['수록곡까지 줄세운 거 실화냐', '이번 앨범 버릴 곡이 없음', '타이틀만 듣지 말고 수록곡도 들어 봐'], all: ['전곡 차트인 ㄷㄷ', '앨범 통째로 다 좋음'], one: ['「{t}」 타이틀보다 좋은데?', '수록곡 「{t}」 무한 반복 중'] };
function newsHTML(s, d, N) {
  if (!d.nseed) d.nseed = U.int(1, 2e9);
  const R = liveRng(d.nseed), pick = a => a[Math.floor(R() * a.length)], c = d.card, pad = n => String(n).padStart(2, '0');
  // 이 곡이 유행을 바꿨으면 '유행을 바꾼 곡' 소식이 뒤에 줄 서 있다 (그때는 이미 유행이 이 컨셉으로 바뀌어 있다)
  const ht = (s.queue || []).some(q => q.id === 'trend_hit' && q.d && q.d.title === N.t) || (s.pending && s.pending.id === 'trend_hit');
  const out = N.out || pick(NEWS_OUT), rep = pick(NEWS_SUR) + pick(NEWS_GIV);
  const date = `${calY(s)}.${pad(calM(s) + 1)}.${pad(1 + Math.floor(R() * 28))} ${pad(7 + Math.floor(R() * 15))}:${pad(Math.floor(R() * 60))}`;
  N.tr0 = s.trend; const head = N.heads ? pick(N.heads) : newsHead(N, pick), body = N.body ? (typeof N.body === 'function' ? N.body(pick) : N.body).filter(Boolean) : newsBody(N, pick, ht);
  const sc = N.sc != null ? N.sc : N.peak ? U.clamp(92 - N.peak * 0.3, 55, 92) : 45;
  const ph = N.pl && typeof plioThumbHTML === 'function' ? `<figure class="nw-ph">${plioThumbHTML(N.pl, hashN('pl' + N.pl.t) % 360)}<figcaption>${U.esc(N.cap || `${N.who}의 ${newsQ(N.t)} 무대`)}</figcaption></figure>` : '';
  // 댓글: 카드의 반응 줄 + 지난 곡과 비교. 분위기(성적이 좋았나)와 맞는 말이 위(베스트)로 가고, 분위기와 다른 말에는 싫어요가 많이 붙는다
  // v251: 댓글 창의 분위기는 곡 · 앨범의 완성도 단계(card.tq — music.js songTier)를 따른다. 좋음 · 명반이면 칭찬이 위로, 아쉬움 · 혹평이면 쓴소리가 위로. 무난이거나 단계가 없는 창(예전 세이브 · 작품 기사)은 예전처럼 순위로 본다
  const tq = c && c.tq != null ? c.tq : null;
  const tot = Math.round(Math.pow(10, 1.2 + sc / 30) * (0.7 + 0.6 * R())), mood = tq != null && tq >= 3 ? '\u0005' : tq != null && tq <= 1 ? '\u0006' : (N.peak && N.peak <= 30) || N.wins > 0 ? '\u0005' : '\u0006', used = {};
  const nick = () => { for (let i = 0; i < 12; i++) { const x = pick(PL_NICK); if (!used[x]) { used[x] = 1; return x; } } return '익명'; };
  // 한 창에 같은 댓글이 두 번 나오지 않게 한다 (다른 반응 줄이 같은 말투 글로 바뀔 수 있다 — 겹치면 다시 고르고, 그래도 겹치면 뺀다)
  const seenC = new Set(), uniq = f => { for (let i = 0; i < 6; i++) { const x = f(); if (!seenC.has(x[0])) { seenC.add(x[0]); return x; } } return null; };
  const L = ((c && c.lines) || []).map(x => uniq(() => [cmSay(evPlain(x).replace(/^"|"$/g, ''), R), x[0] === '\u0005' || x[0] === '\u0006' ? x[0] : ''])).filter(Boolean);
  if (c && c.cmp) { const x = uniq(() => cmCmp(c.cmp, R)); if (x) L.push(x); }
  if (N.bsc && NW_BSC[N.bsc[0]]) { const x = pick(NW_BSC[N.bsc[0]]).replace('{t}', N.bsc[1] || ''); if (!seenC.has(x)) { seenC.add(x); L.push([x, '\u0005']); } } // v374: 수록곡 차트 (줄세우기 · 전곡 차트인 · 수록곡 호평)
  // v276: 사건이 댓글을 직접 준 기사(N.cms — 주차별 기사, music.js chart_news): 커뮤니티 말투 글을 그대로 쓴다
  if (!L.length && N.cms) for (const x of N.cms) if (!seenC.has(x)) { seenC.add(x); L.push([x, '\u0005']); }
  // 작품(드라마 · 영화 · 애니 · 남의 무대, v174): 카드 반응 줄이 없으면 영상 댓글(plioComments)을 그대로 쓴다. 분위기와 다른 의견(\u0007)에 싫어요가 붙는다
  if (!L.length && N.pl && typeof plioComments === 'function') plioComments(N.pl).slice(0, 5).forEach(x => L.push([x.x, x.dn > x.up * 0.3 ? '\u0007' : '']));
  const rk = m => m === mood ? 0 : m ? 2 : 1;
  let up = tot * (0.25 + 0.3 * R());
  const cm = L.sort((a, b) => rk(a[1]) - rk(b[1])).map(([x, m], i) => { const u = Math.max(1, Math.round(up)), dn = Math.round(u * (m && m !== mood ? 0.3 + 0.5 * R() : 0.02 + 0.08 * R())); up *= 0.3 + 0.4 * R(); return `<div class="nw-c"><div class="nw-c-top"><b>${U.esc(nick())}</b>${i === 0 ? '<span class="nw-best">BEST</span>' : ''}<em>${1 + Math.floor(R() * 23)}시간 전</em></div><div class="nw-c-x${m === '\u0005' ? ' ev-g' : m === '\u0006' ? ' ev-b' : ''}">${U.esc(x)}</div><div class="nw-c-up">👍 ${plN(u)}<span>👎 ${plN(dn)}</span></div></div>`; }).join('');
  return `<article class="news"><div class="nw-top"><span class="nw-logo">${U.esc(out)}</span><span class="nw-sec">${U.esc(N.sec0 || '연예')} › ${U.esc(N.sec || '가요')}</span></div>`
    + `<h3 class="nw-h">${U.esc(head)}</h3><div class="nw-by">${U.esc(rep)} 기자 · 입력 ${date}</div>${ph}`
    + `<div class="nw-b">${body.map(p => `<p>${U.esc(p)}</p>`).join('')}</div>`
    + (cm ? `<div class="nw-cm"><div class="nw-cm-h">댓글 <b>${plN(tot)}</b></div><div class="nw-cl">${cm}</div></div>` : '') + `</article>`;
}
// 토스트로 띄울 성과: 순위 · 음악방송 1위, 그다음 사건이 준 것 (팬 · 정산 · 수익)
function newsToasts(N) {
  if (N.heads) return (N.ts || []).filter(Boolean); // 작품 기사(v174): 사건이 준 것만
  // v251: 순위 토스트 색도 그 회사의 컷으로 (성공부터 초록, 무난은 색 없음, 아쉬움은 빨강)
  const gr = newsGrade(N), T = [N.peak ?['🎵', `음원 차트 ${N.wk1 ? '첫 주' : '최고'} ${N.peak}위`, gr >= 2 ? 'g' : gr >= 1 ? '' : 'b'] : ['🎵', `음원 차트 ${N.wk1 ? '첫 주 ' : ''}100위 밖`, N.wk1 && gr >= 2 ? 'g' : N.wk1 && gr >= 1 ? '' : 'b']]; // v271: N.wk1 — 주 단위 차트를 쓰는 곡은 첫 주 순위 · v272: 차트 밖이어도 그 회사 규모에서 무난하면 빨갛게 칠하지 않는다
  if (N.wins) T.push(['🏆', `${N.ww ? '첫 주 ' : ''}음악방송 1위 ${N.wins}회`, 'g']);
  return T.concat((N.ts || []).filter(Boolean));
}
// 결과 창 본문: 기사 + 그 아래 버튼 한 줄 (제작 과정 · 무대 다시 보기 · 성과 다시 보기 · 정산서) + 덧붙이는 글
function newsEvHTML(s, d, N) {
  const c = d.card || {}, mk = N.mk || c.mk, lv = N.live || c.live, bl = N.bill || c.bill;
  const bns = [mk && typeof albStepsHTML === 'function' ? popBtnHTML('🎼 제작 과정', albStepsHTML(mk)) : '', lv ? liveBtnHTML(lv) : '', `<button class="lv-re" data-rtoast="${rtKey(newsToasts(N))}">📊 성과 다시 보기</button>`, bl ? billBtnHTML(bl) : ''].filter(Boolean).join('');
  return newsHTML(s, d, N) + `<div class="co-last nw-bns">${bns}</div>` + (N.after || '');
}
// ───── 성과 토스트 (v172 · v176): 큰 알림이 한 줄씩 차례로 쌓였다가 몇 초 뒤 사라진다 ─────
// v176 · v229: 줄 서 있는 창 가운데 마지막 창을 넘기면 카드만 내리고 어두운 배경(창이 떠 있을 때와 같은 밝기)은 그대로 둔 채, 화면 한가운데에 띄운다.
//   마지막 알림이 사라지면 어두운 화면도 걷히고 다음 일(패널 열기 · 진행 등, done)로 이어 간다
// v230: 화면을 누르거나 스페이스바 · 엔터를 누르면 지금 떠 있는 줄만 넘어가고 남은 줄이 바로 이어서 뜬다 (rtSkip). 남은 줄이 없을 때 누르면 닫힌다. Esc는 남은 줄까지 한꺼번에 닫는다 (rtClose)
//   띄울 줄은 UI.rtQ에 줄 세워 두고 rtPump가 하나씩 꺼내 띄운다 (예전에는 줄마다 시간을 미리 걸어 두어서, 넘기면 남은 줄을 못 봤다)
// 한꺼번에 RT_MAX개까지만 보이고, 넘치면 오래된 것부터 먼저 사라진다
const RT_GAP = 700, RT_STAY = 6500, RT_MAX = () => window.innerWidth <= 760 ? 4 : 6;
function rtKey(L) { UI.rtMap = UI.rtMap || {}; const k = UI.rtN = (UI.rtN || 0) + 1; UI.rtMap[k] = L; delete UI.rtMap[k - 200]; return k; }
function rtOut(e) { if (e.classList.contains('out')) return; e.classList.add('out'); UI.rtT.push(setTimeout(() => e.remove(), 400)); }
function rtOn() { const o = $('#rtov'); return !!o && !o.classList.contains('hidden'); }
// add: 이미 떠 있는 토스트를 지우지 않고 뒤에 이어 붙인다 (모아 둔 토스트 줄). 없으면 지우고 새로 (성과 다시 보기). done: 다 끝나면 할 일
// v209: 가운데 큰 토스트도 잘된 일(g) · 안된 일(b)만. 둘 다 아닌 줄은 띄우지 않고, 머리 줄(h)은 그 아래 띄울 줄이 있을 때만
function rtKeep(L) { const out = []; let h = null; for (const x of L || []) { if (!x) continue; if (x[2] === 'h') { h = x; continue; } if (x[2] !== 'g' && x[2] !== 'b') continue; if (h) { out.push(h); h = null; } out.push(x); } return out; }
function resToast(L, add, done, all) {
  if (!all) L = rtKeep(L);
  if (!L.length) { if (done) { if (rtOn()) (UI.rtDone = UI.rtDone || []).push(done); else { try { done(); } catch (e) { console.error('토스트 다음 일 오류', e); } } } return; }
  let ov = $('#rtov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'rtov'; ov.className = 'overlay rt-ov hidden'; ov.innerHTML = '<div id="rtoast" class="rtoast"></div>';
    ov.addEventListener('click', e => { e.stopPropagation(); rtSkip(); });
    document.body.appendChild(ov);
  }
  const box = $('#rtoast'); popYM(); // v364: 날짜 (켄고 검수)
  if (!add || !UI.rtT || !rtOn()) { (UI.rtT || []).forEach(clearTimeout); clearTimeout(UI.rtP); clearTimeout(UI.rtFin); UI.rtT = []; UI.rtQ = []; UI.rtP = 0; UI.rtFast = 0; box.innerHTML = ''; UI.rtCnt = 0; UI.rt0 = Date.now(); }
  if (done) (UI.rtDone = UI.rtDone || []).push(done);
  ov.classList.remove('hidden');
  // 상자 높이를 미리 잡아 둔다: 알림이 하나씩 늘어나도 위치가 흔들리지 않게 (한가운데 기준)
  const n = Math.min(UI.rtCnt += L.length, RT_MAX()); box.style.minHeight = `calc(${n} * var(--rt-h) + ${n - 1} * 10px)`;
  (UI.rtQ = UI.rtQ || []).push(...L);
  if (!UI.rtP) rtPump(300);
}
// 줄 하나를 띄운다 (넘치면 오래된 줄부터 내린다)
function rtShow1() {
  const box = $('#rtoast'), x = (UI.rtQ || []).shift(); if (!x) return;
  const live = [...box.children].filter(c => !c.classList.contains('out'));
  live.slice(0, Math.max(0, live.length - RT_MAX() + 1)).forEach(rtOut);
  const e = document.createElement('div'); e.className = 'rt-i' + (x[2] ? ' ' + x[2] : ''); e.innerHTML = `<i>${x[0]}</i><span>${U.esc(x[1])}</span>`; box.appendChild(e);
  UI.rtT.push(setTimeout(() => rtOut(e), RT_STAY));
}
// 다음 줄까지 기다릴 시간: 보통은 RT_GAP. 눌러서 넘긴 뒤에는 한 화면(RT_MAX줄)을 빠르게 채우고, 그 줄들을 읽을 만큼 쉰 뒤 이어 간다
function rtGap() { if (UI.rtFast > 0) return --UI.rtFast ? 110 : RT_GAP * RT_MAX(); return RT_GAP; }
// wait 뒤에 다음 줄을 띄우고 이어 간다. 띄울 줄이 없으면 마지막 알림이 사라질 때 어두운 화면을 걷는다
function rtPump(wait) {
  clearTimeout(UI.rtP); clearTimeout(UI.rtFin);
  if (!UI.rtQ || !UI.rtQ.length) { UI.rtP = 0; UI.rtFast = 0; UI.rtFin = setTimeout(rtFinish, RT_STAY + 450); return; }
  UI.rtP = setTimeout(() => { rtShow1(); rtPump(rtGap()); }, wait);
}
function rtFinish() {
  clearTimeout(UI.rtFin); clearTimeout(UI.rtP); (UI.rtT || []).forEach(clearTimeout); UI.rtT = []; UI.rtQ = []; UI.rtP = 0; UI.rtFast = 0;
  const ov = $('#rtov'); if (ov) { ov.classList.add('hidden'); $('#rtoast').innerHTML = ''; }
  const D = UI.rtDone || []; UI.rtDone = [];
  D.forEach(f => { try { f(); } catch (e) { console.error('토스트 다음 일 오류', e); } });
}
// 눌러서 넘기기: 막 뜬 참(0.6초 안)에 누른 것은 결과 창을 넘기던 손이 한 번 더 누른 것으로 보고 넘기지 않는다
// v230: 띄울 줄이 남았으면 지금 떠 있는 줄만 치우고 다음 줄들을 바로 띄운다 (한 화면씩). 남은 줄이 없으면 닫는다. 한 화면이 다 채워지기 전에 또 누른 것은 한 번으로 본다 (채운 줄을 읽기도 전에 넘어가지 않게)
function rtSkip() {
  const now = Date.now(); if (now - (UI.rt0 || 0) <= 600 || now - (UI.rtS || 0) <= 110 * (RT_MAX() - 1) + 150) return;
  if (!UI.rtQ || !UI.rtQ.length) { rtFinish(); return; }
  UI.rtS = now; [...$('#rtoast').children].forEach(e => e.remove());
  UI.rtFast = RT_MAX(); rtShow1(); rtPump(rtGap());
}
// 남은 줄까지 한꺼번에 닫기 (Esc)
function rtClose() { if (Date.now() - (UI.rt0 || 0) > 600) rtFinish(); }
function billKey(b) { UI.billMap = UI.billMap || {}; const k = UI.billN = (UI.billN || 0) + 1; UI.billMap[k] = b; delete UI.billMap[k - 400]; return k; }
function billBtnHTML(b) { return `<button class="bill-bn" data-bill="${billKey(b)}">🧾 정산서<span class="bb-t">${U.esc(b.t || '')}</span></button>`; }
function billHTML(b) {
  return `<div class="bill"><div class="bill-h">🧾 ${U.esc(b.t || '정산서')}</div><table>${b.rows.map(r => r === '-' ? '<tr class="sep"><td colspan="2"></td></tr>' : `<tr${r[2] ? ' class="tot"' : ''}><td>${U.esc(r[0])}</td><td>${r[1] < 0 ? '− ' : ''}${fmtBill(r[1], b.px)}</td></tr>`).join('')}</table>${b.note ? `<div class="bill-note">${U.esc(b.note)}</div>` : ''}</div>`;
}
// cls: 큰 팝업(라이브온 · 커뮤니티)은 실시간 창과 같은 크기 · 같은 어두운 바탕 ('live-card pf-card')
function popOpen(h, cls) { const c = $('#pop-card'); c.className = 'mcard pop-card' + (cls ? ' ' + cls : '') + (g2DarkOn() ? ' cw' : ''); /* v370: 방 창에서 뜬 작은 창은 어둡게 */ c.innerHTML = `<button class="m-close" data-popclose>✕</button>` + h; deIc(c); $('#pop').classList.remove('hidden'); UI.plioOpen = null; }
function popClose() { $('#pop').classList.add('hidden'); UI.plioOpen = null; }
// 요약 창의 발매 줄: 그 곡의 카드 번호 (없으면 -1). 내 회사 그룹 앨범(v119)은 'co|그룹 id|제목'
// v271: 음원 차트 줄(달마다 · 최종 성적)을 눌러도 그 곡 카드가 뜬다
// v278: co_chart_wk — 달마다 남는 회사 음원 차트 줄 (company.js coChartMonth)
const SONG_EVS = new Set(['band_relres', 'solo_relres', 'idol_cbres', 'co_res', 'chart_fin', 'chart_wk', 'co_chart_wk']);
function songIdx(s, x) {
  if (!SONG_EVS.has(x.e)) return -1;
  const T = [...(x.x || '').matchAll(/「([^」]+)」/g)].map(m => m[1]);
  if (!T.length) return -1;
  // v278: 달마다 남는 회사 음원 차트 줄 — 줄에 적힌 곡 가운데 카드가 있는 첫 곡
  if (x.e === 'co_chart_wk') { for (const g of coCardGroups(s)) { const a = (g.disc || []).slice().reverse().find(a => a.card && T.includes(a.title)); if (a) return `co|${g.id}|${a.title}`; } return -1; }
  if (x.e === 'co_res') { const g = coCardGroups(s).find(g => T.includes(g.name)); return g && g.disc.some(a => a.card && T.includes(a.title)) ? `co|${g.id}|${g.disc.slice().reverse().find(a => a.card && T.includes(a.title)).title}` : -1; }
  for (let i = s.works.length - 1; i >= 0; i--) if (s.works[i].card && s.works[i].card.t === T[0]) return i;
  return -1;
}
function coCardGroups(s) { const t = s.tracks && s.tracks.agency; return t && t.groups ? t.groups : []; }
// 카드 찾기: 작품 번호 또는 'co|그룹 id|제목'
function songCardAt(s, k) {
  if (String(k).startsWith('co|')) { const [, gid, ...r] = String(k).split('|'), title = r.join('|'), g = coCardGroups(s).find(g => g.id === gid); const a = g && g.disc.slice().reverse().find(a => waCard(a) && a.title === title); return a ? (a.mk && a.card && !a.card.mk ? Object.assign({}, a.card, { mk: a.mk }) : waCard(a)) : null; } // v374: 실린 곡 기록 (수록곡 최고 순위 · 음원 몫)은 앨범 줄의 mk에
  const w = s.works[+k]; return w && w.card ? w.card : null;
}
function pfWorksTab(s) {
  if (!s.works.length) return `<div class="empty">아직 세상에 나온 작품이 없다.</div>` + pfAwardsHTML(s);
  const cnt = {};
  for (const w of s.works) cnt[w.type] = (cnt[w.type] || 0) + 1;
  return `<div class="chips" style="margin:2px 0 var(--sp-3)">${Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="chip">${U.esc(k)} ${v}</span>`).join('')}</div>`
    + `<table class="list"><tr><th>해</th><th>종류</th><th>제목</th><th>성적</th><th>수입</th></tr>${s.works.map((w, i) => [w, i]).reverse().map(([w, i]) => `<tr${w.card ? ` class="has-card" data-song="${i}"` : ''}><td>${w.y}</td><td>${U.esc(w.type)}</td><td>「${U.esc(w.title)}」${w.card ? ' 🎧' : ''}</td><td>${w.sz && typeof albSz === 'function' ? `[${U.esc(albSz(w.sz).name)}${w.ff ? ' · 첫 정규' : ''}${w.cl ? ' · 명반' : ''}${w.card && albSideIn(w.card.mk) ? ` · 수록 ${albSideIn(w.card.mk)}곡 차트인` : ''}] ` : ''}${U.esc(w.note || '')}</td><td style="white-space:nowrap">${w.pay ? fmtWonY(s, w.pay, w.y) : '-'}</td></tr>`).join('')}</table>` + pfAwardsHTML(s);
}
function homeNow(s) {
  const r = REGION_BY[s.region], hm = s.home, where = `${s.place}`;
  if (agDorm(s)) return { ic: '🏢', k: '기획사 숙소', n: '기획사 숙소', d: '집세가 들지 않는다' };
  const dsc = meSchDorm(s); if (dsc) return { ic: '🏫', k: '학교 기숙사', n: `${dsc.n} 기숙사`, d: `${srRg(dsc.rg)} · 졸업할 때까지` }; // v433 (schdm.js)
  if (hm.mode === 'parents') return { ic: '👪', k: '본가', n: `${where} 본가`, d: age(s) >= 19 ? `부모님 집 · 매달 생활비 ${fmtWon(homeBase(s) * 1e4)}과 번 돈의 15%를 보탠다${homeFeeNote(s)}` : '부모님 집' };
  const t = hm.type || 'monthly', z = homeSize(hm), nm = homeName(t, z), mc = homeMonthly(s.region, t, z), eq = ` · 장비 ${SIZE_EQ[z]}개까지 · ${SIZE_REST_N[z]}`;
  if (t === 'monthly') return { ic: '🔑', k: '월세', n: `${where} ${nm}`, d: `보증금 ${fmtWon(hm.deposit || 0)} · 매달 월세·생활비 ${fmtWon(mc * 1e4)}${eq}` };
  if (t === 'jeonse') return { ic: '📄', k: '전세', n: `${where} ${nm}`, d: `전세금 ${fmtWon(hm.deposit || 0)}${hm.loan ? ` (남은 대출 ${fmtWon(hm.loan)})` : ''} · 월세 없음 · 매달 관리비·생활비 ${fmtWon(mc * 1e4)}${hm.loan ? ' + 대출 상환' : ''}${eq}` };
  return { ic: '🏠', k: '매매 (내 집)', n: `${where} ${nm}`, d: `지금 집값 ${fmtWon(hm.value || 0)}${hm.loan ? ` (남은 대출 ${fmtWon(hm.loan)})` : ''} · 매달 관리비·생활비 ${fmtWon(mc * 1e4)}${hm.loan ? ' + 대출 상환' : ''}${eq}` };
}
// 생활: 오른쪽 아래 칸에는 네 묶음(집·지속 관리·장비 설치·기타)의 짧은 요약만 보이고, 누르면 그 묶음의 창이 뜬다 (진행 중인 일과 같은 방식)
// 휴대폰의 생활 버튼 창도 같은 요약 목록을 보여 준다
const LIFE_SECS = [['home', '🏠', '집'], ['subs', '🥗', '지속 관리'], ['equip', '🎛️', '장비 설치'], ['etc', '💉', '기타']];
// 묶음마다 요약: main 굵게 한 줄, sub 작게 한 줄
function lifeSecSum(s, k) {
  if (k === 'home') {
    const hn = homeNow(s), r = REGION_BY[s.region], hm = s.home, t = hm.type || 'monthly';
    const cost = isDorm(s) ? (agDorm(s) ? '집세 없음' : '방학에는 본가') : hm.mode === 'parents' ? (age(s) >= 19 ? `생활비 월 ${fmtWon(homeBase(s) * 1e4)} + 번 돈의 15%${homeFeeNote(s)}` : '부모님 집') : t === 'monthly' ? `월세·생활비 월 ${fmtWon(r.rent * 1e4)}` : `관리비·생활비 월 ${fmtWon(Math.round(r.rent * (t === 'jeonse' ? 0.55 : 0.45)) * 1e4)}${hm.loan ? ' + 대출 상환' : ''}`;
    const owe = (hm.loan || 0) + Math.max(0, s.debt) + (s.sibLoan ? s.sibLoan.left : 0) + (s.friendLoan ? s.friendLoan.left : 0);
    return { main: hn.n, sub: cost + (owe ? ` · 갚을 돈 ${fmtWon(owe)}` : '') };
  }
  if (k === 'subs') {
    const on = Object.keys(SUBS).filter(id => !SUBS[id].kids && s.subs && s.subs[id]);
    const kidC = subCost(s, 'kidedu'), total = on.reduce((a, id) => a + subCost(s, id), 0) + kidC;
    const names = on.map(id => SUBS[id].n.replace(/ \(.*\)$/, '')).concat(kidC ? ['자녀 교육비'] : []);
    return names.length ? { main: `${names.length}가지 이용 중 · 월 ${fmtWon(total * 1e4)}`, sub: names.join(' · ') } : { main: '이용 중인 관리 없음', sub: '식단 · PT · 피부과 · 상담 등' };
  }
  if (k === 'equip') {
    const have = Object.keys(EQUIP).filter(id => eqLv(s, id));
    const can = Object.keys(EQUIP).filter(id => !eqLv(s, id) && (EQUIP[id].slot ? age(s) >= EQUIP[id].min : EQUIP[id].k.some(x => has(me(s), x) || homeKids(s).some(c => has(c, x))))).length;
    if (have.length) return { main: `${have.length}개 들여놓음 · 유지비 월 ${fmtWon(have.reduce((a, id) => a + eqUp(id, eqLv(s, id)), 0) * 1e4)}`, sub: have.map(id => EQUIP[id].slot ? EQUIP[id].n : `${EQUIP[id].n} ${eqLv(s, id)}단계`).join(' · ') };
    return { main: '들여놓은 장비 없음', sub: can ? `들일 수 있는 장비 ${can}개` : '배운 특기에 맞는 장비가 아직 없다' };
  }
  const L = etcCats(s), surg = Object.keys(SURGERY).filter(id => !s.flags[id] && age(s) >= SURGERY[id].min).length;
  const trip = s.cd.trip > s.t ? `여행은 ${s.cd.trip - s.t}개월 뒤에 다시` : '여행 다녀올 수 있음';
  return { main: etcDesc(s), sub: [L.includes('rest') ? trip : '', L.includes('surgery') ? `받을 수 있는 시술 ${surg}가지` : ''].filter(Boolean).join(' · ') || '할 수 있는 게 생기면 하나씩 늘어난다' };
}
function lifeTilesHTML(s) {
  return `<div class="trks life-tiles">` + LIFE_SECS.map(([k, ic, n]) => { const x = lifeSecSum(s, k); return `<div class="trk ltile${ltLock(s, k) ? ' chainlk' : ''}"${ltLock(s, k) ? '' : ` data-lifesec="${k}"`}>${ltDot(s, k)}<b>${ic} ${n}</b><div class="lt-main">${U.esc(x.main)}</div><div class="st">${U.esc(x.sub)}</div></div>`; }).join('') + `</div>`;
}
// 묶음 창의 내용
function lifeSecBody(s, k) {
  const r = REGION_BY[s.region], A = lifeActs(s);
  const rowsOf = f => A.filter(f).map(actRow).join('');
  const sec = (key, title, note, row) => { const rows = A.filter(a => a.sec === key); if (!rows.length) return ''; return `<div class="sec-h">${title}</div>${note ? `<div class="lnote">${note}</div>` : ''}${rows.map(row || actRow).join('')}`; };
  let h = '';
  if (k === 'home') {
    const hn = homeNow(s);
    h += `<div class="home-now big"><span class="hn-ic">${hn.ic}</span><div><div class="hn-k">지금 사는 곳 · ${hn.k}</div><div class="hn-n">${U.esc(hn.n)}</div><div class="hn-d">${U.esc(hn.d)}</div>${houseAsset(s) ? `<div class="hn-a">${houseLabel(s)} <b>${fmtWon(houseAsset(s))}</b> · ${houseNote(s)}</div>` : ''}</div></div>`;
    h += `<div class="lnote">${r.d}. 서울에 가까울수록 오디션·섭외 기회가 많다.${typeof coOn === 'function' && coOn(s) && !coT(s).hire ? ` 회사(${REGION_BY[coLocR(s, coT(s))].n})까지 ${coDistTxt(coDist(s, coT(s)))}.` : ''}</div>`;
    h += sec('loan', '💳 대출 · 빚', '');
    h += sec('invest', '💹 내 돈 굴리기', ''); // v257
    if (age(s) < 19) h += `<div class="sec-h">🏠 이사</div><div class="lnote">성인이 되면(19세) 혼자 나가 살 집을 구할 수 있다.</div>`;
    else {
      h += `<div class="sec-h">🏠 이사</div><div class="lnote">이사하면 지금 집의 보증금·전세금·집값은 돌려받는다</div>`;
      // 월세·전세·매매는 분류(접었다 펴는 칸)로. 처음에는 접혀 있고, 지금 이사할 수 있는 집 수를 보여 준다
      UI.homeOpen = UI.homeOpen || {};
      for (const [ty, title] of [['monthly', '🔑 월세'], ['jeonse', '📄 전세'], ['own', '🏠 매매 (집 사기)']]) {
        const items = A.filter(a => a.sec === 'home' && a.homeType === ty);
        if (!items.length) continue;
        const okN = items.filter(a => a.ok).length, open = !!UI.homeOpen[ty];
        h += `<div class="ap-cat"><button class="ap-cat-h ap-tog" data-homecat="${ty}" data-open="${open ? 1 : 0}">${open ? '▾' : '▸'} ${title}<span class="hint">${okN ? `지금 이사 가능 ${okN}곳` : '지금 이사할 수 있는 곳은 없다'}</span></button>${open ? items.map(actRow).join('') : ''}</div>`;
      }
      const par = rowsOf(a => a.sec === 'home' && a.homeType === 'parents');
      if (par) h += `<div class="home-sub"><div class="home-sub-h">👪 본가</div>${par}</div>`;
    }
  }
  if (k === 'subs') h += A.filter(a => a.sec === 'subs').map(actRow).join('') || '<div class="empty">지금 할 수 있는 관리가 없다.</div>';
  if (k === 'equip') {
    const ag = dormAg(s);
    h += `<div class="lnote">집에 들인 장비 <b>${eqHomeIds(s).length}/${eqCap(s)}개</b> (${s.home.mode === 'parents' || !s.home.type ? '본가' : homeName(s.home.type, homeSize(s.home))}) · 연습실·합주실 대여와 어학 인강은 자리를 차지하지 않는다${homeKids(s).length ? ' · 자녀도 장비의 영향을 받는다.' : ''}</div>`;
    if (ag) h += `<div class="lnote">지금은 ${ag.n} 숙소에 산다. 보컬·작곡·악기·댄스·연기·예능·어학은 기획사 연습실 장비(${ag.eq || 1}단계 · 상승률 +${eqPct(ag.eq || 1)}%)로 연습하고, 집에 들인 장비는 쓰지 못한다.</div>`;
    // 들여놓은 장비는 들여온 순서대로, 그 아래에 아직 안 들인 장비 (v130). 매달 나가는 유지비도 위에 적는다
    const ord = eqOrder(s).map(id => EQUIP[id].n), oi = a => a.lv ? (ord.indexOf(a.t) < 0 ? 99 : ord.indexOf(a.t)) : 100, em = eqMonthly(s);
    if (ord.length) h += `<div class="lnote">장비 유지비 <b>월 ${fmtWon(em.mine * 1e4)}</b>${em.fam ? ` · 부모님이 내 주시는 유지비 월 ${fmtWon(em.fam * 1e4)}` : ''}</div>`;
    h += A.filter(a => a.sec === 'equip').sort((a, b) => oi(a) - oi(b)).map(actRow).join('') || '<div class="empty">배운 특기에 맞는 장비가 아직 없다.</div>';
  }
  if (k === 'etc') h += (sec('learn', '📚 특기 배우기', '') + sec('surgery', '💉 시술 (평생 한 번)', '') + sec('rest', '✈️ 쉬기', '', lifeAutoRow)) || '<div class="empty">지금 할 수 있는 게 없다. 새로 할 수 있는 게 생기면 기타 칸에 빨간 점이 뜬다.</div>';
  return h;
}
// 생활 창 맨 위: 지금 가진 돈 (턴제 실험 6차)
function lifeCashHTML(s) { return `<div class="life-cash">💰 가진 돈 <b class="${s.money < 0 ? 'neg' : ''}">${fmtWon(s.money)}</b>${s.debt > 0 ? ` <span class="hint">· 빚 ${fmtWon(s.debt)}</span>` : ''}</div>`; }
function panelLife() { UI.lifeFrom = 'panel'; return `<h2>🏠 생활</h2>` + lifeCashHTML(S) + lifeTilesHTML(S); }
// 장비 칸 (v118 UI B2): 들일 수 있기 전(독립 전 · 나이)이고 가진 장비도 없으면 사슬로 잠근다
// 특기를 배워 새로 들일 수 있는 장비가 생기면 오른쪽 위에 레드닷 (장비 창을 열면 꺼진다)
function eqCanIds(s) { return Object.keys(EQUIP).filter(id => !eqLv(s, id) && (EQUIP[id].slot ? age(s) >= EQUIP[id].min : EQUIP[id].k.some(x => has(me(s), x) || homeKids(s).some(c => has(c, x))))); }
function ltLock(s, k) { return k === 'equip' && !Object.keys(EQUIP).some(id => eqLv(s, id)) && !!eqBuyWhy(s) && !dormAg(s); }
// v163: 한 번이라도 가졌던 장비는 본 것으로 친다. 예전에는 독립하면서 부모님 집에 두고 온 장비가 '새로 들일 수 있는 장비'로 다시 잡혀서, 창은 그대로인데 레드닷이 떴다
function ltDot(s, k) {
  if (k === 'etc') { const L = etcCats(s); if (!s.etcSeen) s.etcSeen = L.slice(); return L.some(x => !s.etcSeen.includes(x)) ? '<span class="rdot"></span>' : ''; }
  if (k !== 'equip' || ltLock(s, k)) return '';
  const L = eqCanIds(s); if (!s.eqSeen) s.eqSeen = L.slice();
  for (const id of Object.keys(s.equip || {})) if (eqLv(s, id) && !s.eqSeen.includes(id)) s.eqSeen.push(id);
  return L.some(id => !s.eqSeen.includes(id)) ? '<span class="rdot"></span>' : '';
}
// 기타 칸 (v183): 배너 설명에는 지금 할 수 있는 묶음만 (etcCats, life.js). 새 묶음이 생기면 설명에 붙고 레드닷, 기타 창을 열면 꺼진다
const ETC_N = { learn: '특기 배우기', surgery: '시술', rest: '여행' };
function etcDesc(s) { const L = etcCats(s); return L.length ? L.map(k => ETC_N[k]).join(' · ') : '아직 할 수 있는 게 없다'; }
function panelLifeSec() {
  if (UI.lifeSec === 'equip' && S) S.eqSeen = [...new Set((S.eqSeen || []).concat(eqCanIds(S)))];
  if (UI.lifeSec === 'etc' && S) { S.etcSeen = [...new Set((S.etcSeen || []).concat(etcCats(S)))]; }
  const k = UI.lifeSec || 'home', d = LIFE_SECS.find(x => x[0] === k) || LIFE_SECS[0];
  return `${UI.lifeFrom === 'panel' ? '<button class="btn sm ghost back-btn" data-panel="life">← 생활</button>' : ''}<h2>${d[1]} ${d[2]}</h2>` + lifeCashHTML(S) + lifeSecBody(S, k);
}
// 생활 박스 (UI 개편 시안): 장비 · 집 / 지속 관리 · 기타 네 배너를 사분면으로. 배너에는 짧은 설명만, 누르면 그 묶음 창
const LIFE_Q = [['equip', '🎛️', '장비', '연습 장비 들이기 · 업그레이드'], ['home', '🏠', '집', '이사 · 대출'], ['subs', '🥗', '지속 관리', '식단 · PT · 피부과 · 상담 등'], ['etc', '💉', '기타', '특기 배우기 · 시술 · 여행']];
// ───── 재정 창: 오른쪽 재정 박스를 누르면 뜬다. 지난달(기본) / 최근 1년 / 연도별 ─────
function moneyTable(items) {
  const rows = Object.entries(items || {}).filter(([, v]) => Math.abs(v) >= 1);
  const inc = rows.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), exp = rows.filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  const sum = a => a.reduce((x, [, v]) => x + v, 0);
  return { inc, exp, iSum: sum(inc), eSum: -sum(exp) };
}
function panelMoney() {
  const s = S, tab = UI.monTab || 'm', hist = s.monHist || [];
  let items = {}, fam = 0, loan = 0, when = '';
  if (tab === 'm') { const lm = s.lastMon || { items: {} }; items = lm.items || {}; fam = lm.familyPaid || 0; loan = lm.loanPaid || 0; when = '지난달'; }
  else { for (const m of hist) { for (const [k, v] of Object.entries(m.items || {})) items[k] = (items[k] || 0) + v; fam += m.fam || 0; loan += m.loan || 0; } when = hist.length >= 12 ? '최근 1년' : `최근 ${Math.max(1, hist.length)}개월`; }
  if (items['학자금 대출']) { items = Object.assign({}, items); loan += -items['학자금 대출']; delete items['학자금 대출']; }
  const T = moneyTable(items), net = T.iSum - T.eSum;
  // 탭: 1개월 · 1년(최근 12달) · 연도별(올해와 작년, 예전 기록 창에 있던 표)
  let h = `<div class="pn-head"><h2>💰 재정</h2><div class="seg">${[['m', '1개월'], ['y', '1년'], ['cal', '연도별']].map(([k, n]) => `<button class="ap-tab ${tab === k ? 'on' : ''}" data-montab="${k}">${n}</button>`).join('')}</div></div>`;
  if (tab === 'cal') h += yearNetHTML(s) + (incomeTable(`${calY(s)}년 (올해)`, s.yinc) + incomeTable(`${s.lastYincY || calY(s) - 1}년 (작년)`, s.lastYinc, econPy(s, s.lastYincY || calY(s) - 1)) || '<div class="empty">아직 기록이 없다.</div>');
  else {
    h += `<div class="mon-when">${when}</div>`;
    h += `<div class="mon-sum"><div><div class="ms-k">들어온 돈</div><div class="ms-v pos">+${fmtWon(T.iSum)}</div></div><div><div class="ms-k">나간 돈</div><div class="ms-v neg">${Math.round(T.eSum) ? '-' : ''}${fmtWon(T.eSum)}</div></div><div><div class="ms-k">남은 돈</div><div class="ms-v ${net >= 0 ? 'pos' : 'neg'}">${net >= 0 ? '+' : '-'}${fmtWon(Math.abs(net))}</div></div></div>`;
    // 정산서가 있는 수입 줄은 누르면 정산서 (v118 UI C2)
    const list = (arr, cls) => arr.length ? arr.map(([k, v]) => `<div class="mon-row${v > 0 && (s.bills || {})[k] ? ' has-bill' : ''}"${v > 0 && (s.bills || {})[k] ? ` data-bill="${billKey(s.bills[k])}"` : ''}><span>${U.esc(k)}${v > 0 && (s.bills || {})[k] ? ' 🧾' : ''}</span><b class="${cls}">${v > 0 ? '+' : '-'}${fmtWon(Math.abs(v))}</b></div>`).join('') : '<div class="hint">없음</div>';
    h += `<div class="two-col"><div><div class="sec-h">수입</div>${list(T.inc, 'pos')}</div><div><div class="sec-h">지출</div>${list(T.exp, 'neg')}</div></div>`;
    if (fam) h += `<div class="lnote" style="margin-top:var(--sp-2)">가족이 대 준 돈 ${fmtWon(fam)} (${famPaidWhat(s)})</div>`;
    if (loan) h += `<div class="lnote" style="margin-top:var(--sp-2)">학자금 대출로 낸 등록금 ${fmtWon(loan)} (현금이 나가지 않고 빚이 그만큼 늘었다)</div>`;
  }
  // 지금 상황과 빌리기·갚기
  const owe = [['빚', s.debt], ['주택·전세 대출', s.home.loan || 0], [`${s.sibLoan && s.sibLoan.name || '형제자매'}에게 빌린 돈`, s.sibLoan ? s.sibLoan.left : 0], [s.friendLoan ? `${s.friendLoan.name}에게 빌린 돈` : '', s.friendLoan ? s.friendLoan.left : 0]].filter(([, v]) => v > 0);
  // 지금 가진 것: 현금, 집에 든 내 돈, 빚, 매달 들어오는 돈, 지금까지 번 돈, 맨 아래 총자산
  const ha = houseAsset(s), roy = s.catalog.reduce((a, c) => a + c.m, 0), sp = partner(s);
  h += `<div class="sec-h">지금</div><div class="mon-row"><span>현금</span><b>${fmtWon(s.money)}</b></div>`;
  // v257: 내 돈이 지금 어디에 들어 있는지 (통장이 생긴 뒤부터)
  if (age(s) >= ECON.invAge || s.flags.bankbook) h += `<div class="mon-row"><span>내 돈 굴리기 <span class="hint">올해 물가 ${econPct(econOf(s).pi)} · 예금 금리 ${econPct(econDepRate(s))}</span></span><b>${econInv(s) === 'stock' ? '주식' : '예금'}</b></div>`;
  if (ha) h += `<div class="mon-row"><span>${houseLabel(s)} <span class="hint">${houseNote(s)}</span></span><b>${fmtWon(ha)}</b></div>`;
  h += owe.map(([k, v]) => `<div class="mon-row"><span>${k}</span><b class="neg">${fmtWon(v)}</b></div>`).join('');
  // v259: 실제 정산을 받는 배우자(같은 밴드 멤버 등)는 최근 1년에 실제로 번 돈의 한 달 평균으로
  if (isSpouse(sp)) h += `<div class="mon-row"><span>배우자 수입 <span class="hint">${ernReal(s, sp) ? '세금을 뗀 최근 1년 한 달 평균 벌이' : '월급'} ${fmtWon(spouseNet(s, sp))} 중 절반을 집에 보탠다</span></span><b class="pos">매달 약 ${fmtWon(spousePay(s, sp))}</b></div>`;
  if (roy) h += `<div class="mon-row"><span>저작권료·음원 수익 <span class="hint">조금씩 줄어든다</span></span><b class="pos">매달 약 ${fmtWon(roy)}</b></div>`;
  h += `<div class="mon-row"><span>지금까지 업계에서 번 돈</span><b>${fmtWon(s.earned)}</b></div>`;
  const shv = shMine(s); h += shMineL(s).filter(x => x[2]).map(x => `<div class="mon-row"><span>「${U.esc(x[0])}」 주식 <span class="hint">${shNT(x[1])}</span></span><b>${fmtWon(x[2])}</b></div>`).join(''); // v488 · v491
  h += `<div class="mon-row total"><span>총자산 (집${shv ? ' · 주식' : ''} 포함)</span><b>${fmtWon(s.money + ha + shv)}</b></div>`;
  h += txPanel(s); // v504 (tax.js)
  const LA = lifeActs(s), L = LA.filter(a => a.sec === 'loan'), IV = LA.filter(a => a.sec === 'invest');
  if (L.length) h += `<div class="sec-h">💳 갚기 · 빌리기</div>` + L.map(actRow).join('');
  if (IV.length) h += `<div class="sec-h">💹 내 돈 굴리기</div>` + IV.map(actRow).join(''); // v257
  return h;
}
// 연예계 은퇴 (v163): 메뉴의 '이 인생을 그만두고 새로 시작'을 대신한다. 성인이 된 뒤에 할 수 있고, 누르면 정말 할지 한 번 묻는다
function retireBtnHTML(s) {
  if (!s || s.ended) return '';
  const ok = age(s) >= 19;
  return `<button class="btn danger" id="m-retire"${ok ? '' : ' disabled'}>🌙 연예계 은퇴${ok ? '' : ' (성인이 된 뒤에)'}</button>`;
}
function panelMenu() {
  return `<h2>메뉴</h2><div class="choices">
    <button class="btn" id="m-copycode">세이브 코드 복사하기 (다른 기기로 옮길 때)</button>
    <button class="btn" data-panel="pastecode">세이브 코드 붙여넣기</button>
    <button class="btn" id="m-export">세이브 파일로 내보내기 (PC에서만)</button>
    <button class="btn" id="m-import">세이브 파일 불러오기</button>
    ${BAK.length || UNDO ? `<button class="btn" data-panel="bak">백업에서 되돌리기</button>` : ''}
    <button class="btn" data-endprev>인생 결산 창 미리 보기</button>
    <div class="lv-set"><span>인생 기록 글자</span><button class="btn sm" data-logsize="-1"${logSize() <= LOG_MIN ? ' disabled' : ''}>가−</button><b class="ls-v">${logSize()}</b><button class="btn sm" data-logsize="1"${logSize() >= LOG_MAX ? ' disabled' : ''}>가+</button></div>
    <div class="lv-set"><span>실시간 창</span>${LIVE_MODES.map(([k, n]) => `<button class="btn sm${liveMode() === k ? ' primary' : ''}" data-livemode="${k}">${n}</button>`).join('')}</div>
    <button class="btn" data-panel="help">도움말</button>
    <button class="btn" id="m-title">첫 화면으로 (자동 저장됨)</button>
    ${retireBtnHTML(S)}
  </div><p class="hint">키보드: 스페이스바 진행</p>`;
}
function panelHall() {
  const h = getHall();
  let x = `<h2>지난 인생들</h2>`;
  if (!h.length) return x + `<div class="muted">아직 끝난 인생이 없다.</div>`;
  // 결산 창과 같은 모양의 작은 카드 (v150): 무대 그림 위에 이름 · 칭호, 아래에 숫자 셋
  x += `<div class="hall-list">` + h.map(e => `<div class="hall-c"><div class="hall-top"><div class="hall-n">${U.esc(e.name)}</div>${e.title ? `<div class="hall-t">${U.esc(e.title)}</div>` : ''}<div class="hall-y">${e.by}년생 · ${e.kind === 'handoff' ? `${e.retireAge}세에 아이에게 넘김` : `${e.retireAge}세 ${e.kind === 'fail' ? '꿈을 접음' : '은퇴'} · ${e.deathAge}세에 떠남`}${e.gen > 1 ? ` · ${e.gen}대째` : ''}</div></div>`
    + `<div class="hall-nums"><div><b>${fmtFans(e.peakFans || 0)}</b><span>가장 많을 때 팬</span></div><div><b>${endWon(e.earned || 0, e.px || 1)}</b><span>번 돈</span></div><div><b>${e.awards || 0}개</b><span>받은 상</span></div></div></div>`).join('') + `</div>`;
  return x;
}
function panelHelp() {
  return `<h2>도움말</h2>
  <div class="sec-h">특기/재능</div><div class="ms">재능은 태어날 때 정해지고 거의 안 변해요. 특기는 살면서 만나는 선택지로 처음 배우고, 그다음부터 일정에서 연습하거나 학원에 다니며 레벨을 올려요. 오래 안 하면 천천히 떨어져요. 3년 동안 연습하지도 않고 하는 일에서 쓰지도 않은 특기는 사라져요 (학업 · 외국어는 남아요). 사라진 특기는 다시 배울 수 있고 1레벨부터 시작해요. 특기마다 숨은 한계(잠재력)가 있어서, 그 근처에 가면 잘 안 늘어요.</div>
  <div class="sec-h">일정</div><div class="ms">초등학교에 들어가면 '일정' 칸에서 매달 할 일을 정해요. 고등학교 졸업 전에는 학원비를 부모님이 내 줘요.</div>
  <div class="sec-h">직업</div><div class="ms">백과사전 진로 탭에서 직업과 시작하는 법(지원할 수 있는 나이 · 필요한 특기)을 알아볼 수 있어요. 아티스트(앞에 서는 일)와 스태프(뒤에서 만드는 일), 회사 경영으로 나뉘어 있어요.</div>
  <div class="sec-h">생활</div><div class="ms">백과사전 생활 탭에서 생활 네 칸(장비 · 집 · 지속 관리 · 기타)에 무엇이 언제 생기는지 알아볼 수 있어요.</div>`;
}

// ───── 세이브 코드 (기기 사이에 옮기기) ─────
function saveCode() { return 'CL4:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function loadCode(code) {
  try {
    code = String(code).trim();
    const j = code.startsWith('CL4:') ? decodeURIComponent(escape(atob(code.slice(4)))) : code;
    const s = JSON.parse(j);
    if (!s || s.v !== 4) return '이 버전의 세이브 코드가 아니에요';
    // v293: 세이브 파일 내용을 붙여 넣었으면 함께 온 보관함 묶음을 받는다 (켄고 검수)
    arcIn(s);
    keepUndo().then(ok => { if (!ok) { toast('지금 저장을 \'되돌리기 바로 전\'으로 남기지 못해서 멈췄어요. 메뉴에서 세이브 파일로 먼저 받아 두세요.', 'pt'); return; } S = migrate(s); save(S); closePanel(); showGame(); toast('불러왔어요'); });
    return '';
  } catch (e) { return '코드를 읽지 못했어요. 처음부터 끝까지 빠짐없이 붙여넣었는지 확인해 주세요'; }
}
function copyCode() {
  const code = saveCode();
  // v293: 보관함으로 옮긴 오래된 기록은 세이브 코드에 들어가지 않는다 (세이브 파일에는 들어간다)
  const arc = S && S.w && Array.isArray(S.w.ar) && S.w.ar.some(k => !(S.w.aq && S.w.aq[k]));
  const done = () => toast('세이브 코드를 복사했어요. 다른 기기의 메뉴 → 세이브 코드 붙여넣기에 넣으면 돼요' + (arc ? '. 오래된 세계 기록(보관함)은 세이브 파일로만 옮겨져요' : ''));
  const fallback = () => { UI.overlay = 'pastecode'; UI.showCode = code; renderPanel(); $('#panel').classList.remove('hidden'); const t = $('#code-box'); if (t) { t.focus(); t.select(); } };
  try { navigator.clipboard.writeText(code).then(done, fallback); } catch (e) { fallback(); }
}
function panelPasteCode() {
  if (UI.showCode) { const c = UI.showCode; UI.showCode = null; return `<h2>세이브 코드</h2><p class="p-intro">복사가 막혀 있어서 코드를 직접 보여 드려요. 아래 칸을 길게 눌러 전체 선택한 뒤 복사해 주세요.</p><textarea id="code-box" class="search" style="height:160px" readonly>${U.esc(c)}</textarea>`; }
  return `<h2>세이브 코드 붙여넣기</h2><p class="p-intro">다른 기기에서 "세이브 코드 복사하기"로 복사한 코드를 아래 칸에 붙여넣고 불러오기를 눌러요. 지금 하던 인생은 불러온 인생으로 바뀌어요.</p><textarea id="code-in" class="search" style="height:160px" placeholder="CL4:로 시작하는 코드"></textarea><div class="choices"><button class="btn primary" id="m-loadcode">불러오기</button></div><div class="why" id="code-err"></div>`;
}

// ───── 백업 (v288) ─────
// 나이마다 그 나이가 됐을 때의 저장 (game.js bakPlan — 인생 둘까지 · 인생마다 다섯 나이) · 되돌리기 바로 전의 저장 하나 (keepUndo)
function panel_bak() {
  let h = `<h2>백업에서 되돌리기</h2><p class="p-intro">나이마다 그 나이가 됐을 때의 저장을 남겨 둬요. 되돌리면 지금 하던 진행은 '되돌리기 바로 전'으로 남아요.</p>`;
  if (!BAK.length && !UNDO) return h + `<div class="muted">아직 백업이 없어요.</div>`;
  if (UNDO) h += `<div class="sec-h">되돌리기 바로 전</div><div class="choices"><button class="btn" data-bakload="__undo|0">${U.esc(UNDO.n)} · ${UNDO.a}세 (${UNDO.y}년 ${UNDO.m}월)</button></div>`;
  const ids = []; for (const e of BAK) if (!ids.includes(e.id)) ids.push(e.id);
  for (const id of ids) {
    // 지금 흐름부터 나이가 높은 차례, 되돌리기 전 흐름은 아래에
    const L = BAK.filter(e => e.id === id).sort((p, q) => (p.st ? 1 : 0) - (q.st ? 1 : 0) || q.a - p.a);
    h += `<div class="sec-h">${U.esc(L[0].n)}</div><div class="choices">` + L.map(e => `<button class="btn" data-bakload="${U.esc(e.id)}|${e.a}">${e.a}세가 됐을 때 (${e.y}년 ${e.m}월)${e.st ? ' · 되돌리기 전 흐름' : ''}</button>`).join('') + `</div>`;
  }
  return h;
}
function bakAsk(id, a) {
  const e = id === '__undo' ? UNDO : BAK.find(x => x.id === id && x.a === a); if (!e) return;
  // 첫 화면에서는 S가 없으므로 이어하기 저장을 본다
  const c = S || loadSave(), cur = c && !c.ended ? `\n지금 하던 인생(${me(c).name} · ${age(c)}세)은 '되돌리기 바로 전'으로 남겨 둬요.` : '';
  const q = id === '__undo' ? `되돌리기 바로 전(${e.n} · ${e.a}세)으로 돌아갈까요?` : `${e.n} ${e.a}세가 됐을 때로 되돌릴까요?`;
  // '되돌리기 바로 전'은 하나뿐이라 이미 있으면 바뀐다고 알린다
  const was = cur && UNDO && id !== '__undo' ? ` 지금 있는 '되돌리기 바로 전'(${UNDO.n} · ${UNDO.a}세)은 이것으로 바뀌어요.` : '';
  askConfirm(q + cur + was, () => bakLoad(id, a).then(async j => {
    if (!j) { toast('백업을 읽지 못했어요'); return; }
    if (!await keepUndo()) { toast('지금 저장을 \'되돌리기 바로 전\'으로 남기지 못해서 멈췄어요. 메뉴에서 세이브 파일로 먼저 받아 두세요.', 'pt'); return; }
    S = migrate(JSON.parse(j)); save(S); closeAll(); UI.speed = 1; UI.lastSpeed = 1; showGame(); toast('백업으로 되돌렸어요');
  }).catch(() => toast('백업을 읽지 못했어요')));
}
// 저장이 안 될 때 (game.js saveFail): 지금까지 한 것을 파일이나 코드로 받게 한다
function saveFailUI() {
  UI.onConfirm = null;
  $('#ccard').className = 'mcard dw dw-q';
  $('#ccard').innerHTML = `<div class="dw-b"><div class="dw-in"><div class="m-text">${nl('저장하지 못했어요.\n브라우저 저장 공간이 모자라거나 막혀 있어요. 지금까지 한 것을 세이브 파일이나 세이브 코드로 받아 두세요.\n받아 둔 것은 첫 화면의 세이브 파일 불러오기 · 세이브 코드 붙여넣기로 이어 할 수 있어요.')}</div></div></div><div class="hw-b"><button type="button" class="hw-bt no" data-savefail="0">닫기</button><span class="hw-m"><button type="button" class="hw-bt md" data-savefail="code">세이브 코드 복사하기</button></span><button type="button" class="hw-bt go" data-savefail="file">파일로 받기<small>PC에서</small></button></div>`;
  $('#confirm').classList.remove('hidden');
}

// ───── 세이브 파일 ─────
// v293: 보관함 묶음도 함께 넣는다 (_arc — 불러오면 본 저장의 '아직 다 쓰지 못한 묶음'으로 들어가 다시 보관함에 쓴다 · arcIn)
//   본 저장은 누른 순간의 것을 먼저 글로 떠 둔다 (읽는 사이에 저장이 돌아 본 저장에서 빠진 묶음이 어디에도 없게 되지 않게). 제때(DB_WAIT) 못 읽었거나 못 읽은 묶음이 있으면 알린다 (켄고 검수)
let EXPORTING = false;
async function exportSave() {
  if (EXPORTING || !S) return;
  EXPORTING = true;
  try {
    const j = JSON.stringify(S), nm = `연예인으로살아가기_${me(S).name}_${age(S)}세.json`, skip = new Set(Object.keys((S.w && S.w.aq) || {}));
    const need = S.w && Array.isArray(S.w.ar) ? S.w.ar.filter(k => !skip.has(k)).length : 0;
    let A = null, miss = 0;
    if (need) {
      toast('세이브 파일을 담는 중이에요');
      let r = null; try { r = await Promise.race([arcAll(S, skip), new Promise(ok => setTimeout(() => ok(null), DB_WAIT))]); } catch (e) { r = null; }
      if (r) { A = r.o; miss = r.miss; } else miss = need;
    }
    const blob = new Blob([A ? j.slice(0, -1) + ',"_arc":' + JSON.stringify(A) + '}' : j], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nm;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    if (miss) toast(`세이브 파일에 오래된 세계 기록 ${miss}묶음을 넣지 못했어요. 지금 인생의 기록은 다 들어 있어요`, 'pt');
  } finally { EXPORTING = false; }
}
function importSave(file) {
  const r = new FileReader();
  r.onload = () => { try { const s = JSON.parse(r.result); if (!s || s.v !== 4) { toast('이 버전의 세이브 파일이 아니에요'); return; } arcIn(s); keepUndo().then(ok => { if (!ok) { toast('지금 저장을 \'되돌리기 바로 전\'으로 남기지 못해서 멈췄어요. 메뉴에서 세이브 파일로 먼저 받아 두세요.', 'pt'); return; } S = migrate(s); save(S); showGame(); toast('불러왔어요'); }); } catch (e) { toast('파일을 읽지 못했어요'); } };
  r.readAsText(file);
}
// 인생 기록 글자 크기 (메뉴의 가− · 가+ 한 줄, v183)
const LOG_MIN = 13, LOG_MAX = 20;
function logSize() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--log-size')) || 14; }
function setLogSize(d) {
  const v = U.clamp(logSize() + d, LOG_MIN, LOG_MAX);
  document.documentElement.style.setProperty('--log-size', v + 'px');
  try { localStorage.setItem('celebLife.logSize', v); } catch (e) { }
}

// ───── 버튼 처리 ─────
document.addEventListener('click', e => {
  // 캐릭터 배너 · 정보 버튼 (v177): 누르면 그 사람 정보 창 (표 줄 고르기보다 먼저)
  const pi = e.target.closest('[data-pinfo]');
  if (pi) { e.preventDefault(); e.stopImmediatePropagation(); pinfoOpen(pi.dataset.pinfo); return; }
  { const cu = e.target.closest('[data-cu]'); if (cu) { cuPick1(cu.dataset.cu, cu.dataset.id); return; } } // v402: 커리큘럼 (curri.js)
  { const pv = e.target.closest('[data-pv]'); if (pv) { if (!pv.disabled) pvPick(pv.dataset.pv, pv.dataset.id); return; } } // v397: 활동 방침 (policy.js)
  { const cb = e.target.closest('[data-cbp]'); if (cb) { if (!cb.disabled) cbPick(cb.dataset.cbp, cb.dataset.id); return; } } // v396: 활동 계획표 (cbplan.js)
  { const rv = e.target.closest('[data-rv]'); if (rv) { if (!rv.disabled) rvPick(rv.dataset.rv, rv.dataset.id, rv.dataset.v); return; } } // v400: 업무 평가 (review.js)
  // v271: 달을 넘기다 음원 차트 점을 그리는 중에 화면을 누르면 남은 점을 바로 다 그린다 (스페이스바와 같다 — 휴대폰에서도 넘길 수 있게)
  if (UI.turn && UI.turn.cz && e.target.closest('#turn')) { chartAnimSkip(); return; }
  // 표 (v131): 칸 이름을 누르면 정렬, 줄을 누르면 고르기 (체크 칸이 있으면 체크)
  const tt0 = e.target.closest('[data-ttab]');
  if (tt0 && UI.tblT) { UI.tblTab = tt0.dataset.ttab; document.querySelectorAll('[data-ttab]').forEach(b => b.classList.toggle('on', b === tt0)); evTblFlt(); return; }
  const tp0 = e.target.closest('[data-tpre]');
  if (tp0 && UI.tblT && UI.tblT.presets) { const ids = UI.tblT.presets[+tp0.dataset.tpre].ids; document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => { const cb = tr.querySelector('input[type=checkbox]'); if (!cb) return; cb.checked = ids.includes(cb.dataset.k); tr.classList.toggle('sel', cb.checked); }); formSum(); return; }
  // v203: 표 아래 '전체 해제' — 체크를 모두 푼다
  // v209: 전체 선택 (찾기로 가린 줄은 빼고)
  if (e.target.closest('[data-tall]')) { document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => { if (tr.style.display === 'none' || tr.hidden) return; const cb = tr.querySelector('input[type=checkbox]'); if (cb && !cb.disabled) { cb.checked = true; tr.classList.add('sel'); } }); formSum(); return; }
  if (e.target.closest('[data-tclear]')) { document.querySelectorAll('#ev-tbl tbody tr').forEach(tr => { const cb = tr.querySelector('input[type=checkbox]'); if (cb && !cb.disabled) { cb.checked = false; tr.classList.remove('sel'); } const rd = tr.querySelector('input[type=radio]'); if (rd) rd.checked = false; }); formSum(); return; }
  const th0 = e.target.closest('#ev-tbl thead [data-tsort]');
  if (th0) { evTblSort(th0.dataset.tsort); return; }
  if (e.target.closest('#ev-tbl select')) return; // v383: 줄의 고르는 칸은 체크를 건드리지 않는다
  const row0 = e.target.closest('#ev-tbl tbody tr');
  if (row0) {
    if (UI.tblT && UI.tblT._hw && (row0.querySelector('input[type=checkbox]') || !row0.classList.contains('off'))) hwPick(+row0.dataset.ti); // v419: 오른쪽에 그 사람
    if (row0.classList.contains('off')) return;
    const cb = row0.querySelector('input[type=checkbox]');
    // 타이틀 동그라미를 찍으면 그 줄도 체크된다. 체크를 풀면 동그라미도 풀린다
    if (cb) { const rd = row0.querySelector('input[type=radio]'); if (rd && e.target === rd) cb.checked = true; else if (e.target !== cb) cb.checked = !cb.checked; if (rd && !cb.checked) rd.checked = false; row0.classList.toggle('sel', cb.checked); formSum(); return; }
    document.querySelectorAll('#ev-tbl tr.sel').forEach(x => x.classList.remove('sel')); row0.classList.add('sel');
    const go = $('#mcard [data-tgo]'); if (go) { go.disabled = false; go.dataset.choice = row0.dataset.trow; }
    return;
  }
  const t = e.target.closest('button, [data-pick], [data-cat], [data-grp], [data-apg], [data-trk], [data-job], [data-panel], [data-lifesec], [data-moneycard], [data-song], [data-bill], input[type=checkbox]');
  // 실시간 창 (12-1): 결과 바로 보기 · 다시 보기
  if (t && t.dataset.liveskip != null) { liveClose(); return; }
  if (t && t.dataset.live) { const sp = (UI.liveMap || {})[t.dataset.live]; if (sp) liveOpen(sp, null); return; }
  if (t && t.dataset.livemode) { liveSetMode(t.dataset.livemode); renderPanel(); return; }
  // 곡 결과 카드 · 정산서 작은 창 (v118 UI C1 · C2)
  if (t && t.dataset.popclose != null) { popClose(); return; }
  // v329: 이번 주 차트 (market.js)
  if (t && t.dataset.mkchart != null && S && typeof mktChartHTML === 'function') { popOpen(mktChartHTML(S), 'mkc-card'); return; }
  // v330: 차트의 업계 곡 → 그 가수 · 팀 카드
  if (t && t.dataset.mkn && S && typeof mktNHTML === 'function') { popOpen(mktNHTML(S, t.dataset.mkn), 'mkc-card'); return; }
  // v340: 구독자 순위표 (market.js mktBChartHTML — 탭 0 버튜버 · 1 전체 라이브온, 처음은 내 쪽) → 줄을 누르면 그 사람 카드 (← 순위표로 그 탭에 돌아온다)
  if (t && t.dataset.mkbchart != null && S && typeof mktBChartHTML === 'function') { UI.mkbTab = t.dataset.mkbchart === '' ? null : +t.dataset.mkbchart; popOpen(mktBChartHTML(S, UI.mkbTab), 'mkc-card'); return; }
  if (t && t.dataset.mkbp && S && typeof mktBPHTML === 'function') { popOpen(mktBPHTML(S, t.dataset.mkbp, UI.mkbTab), 'mkc-card'); return; }
  if (t && t.dataset.plio) { plioToggle(+t.dataset.plio); return; }
  if (t && t.dataset.commnow != null) { const sp = commNow(S); if (!UI.cmNow.key || !(UI.plioMap || {})[UI.cmNow.key]) UI.cmNow.key = plioKey(sp); plioToggle(UI.cmNow.key); return; }
  if (t && t.dataset.rtoast) { const L = (UI.rtMap || {})[t.dataset.rtoast]; if (L) resToast(L, false, null, true); return; }
  if (t && t.dataset.bill) { const b = (UI.billMap || {})[t.dataset.bill]; if (b) popOpen(billHTML(b)); return; }
  if (t && t.dataset.song != null && S) { const c = songCardAt(S, t.dataset.song); if (c) popOpen(songCardHTML(c) + (c.mk && typeof albStepsHTML === 'function' ? albStepsHTML(c.mk) : '')); return; }
  if (!t) return;
  if (t.dataset.wonadd) { wonAdd(t.dataset.wk, +t.dataset.wonadd); return; }
  if (t.dataset.numadd) { numAdd(t.dataset.nk, t.dataset.numadd); return; }
  // 이어할 인생이 있으면 먼저 묻는다 (v116 버그 2: 확인 없이 덮어써서 진행 중인 인생이 사라졌다)
  // v288: 저장을 다 읽기 전에는 첫 화면 버튼을 막는다 (이어하기가 아직 안 보일 때 새 인생으로 덮지 않게)
  if (!STORE_READY && ['btn-new', 'btn-continue', 'btn-import-title', 'btn-code-title', 'btn-bak-title'].includes(t.id)) { toast('저장을 불러오는 중이에요'); return; }
  // 큰 저장소를 못 열었는데 이어할 저장이 안 보이면, 새로 시작하기 전에 한 번 더 묻는다 (새로 고치면 하던 인생이 보일 수 있어서)
  if (t.id === 'btn-new' && STORE_OLD && !loadSave() && !UI.oldAsked) { UI.oldAsked = true; askConfirm('브라우저의 큰 저장소를 열지 못했어요.\n하던 인생이 있었다면 새로 고쳐 보세요. 그래도 새 인생을 시작할까요?', showBirth); return; }
  if (t.id === 'btn-new') { const sv = loadSave(); if (sv && !sv.ended) { askConfirm(`진행 중인 인생(${sv.people[sv.me].name} · ${age(sv)}세)이 있어요.\n새로 시작하면 이 인생은 지워져요. 계속할까요?`, showBirth); return; } return showBirth(); }
  if (t.id === 'btn-reroll') { S = newLife(); renderBirth(); return; }
  if (t.id === 'btn-born') { startLife(S); save(S); UI.speed = 1; UI.lastSpeed = 1; showGame(); return; }
  if (t.id === 'btn-continue') { S = loadSave(); if (S) showGame(); return; }
  if (t.id === 'btn-hall') return openPanel('hall');
  if (t.id === 'btn-bak-title') { UI.overlay = 'bak'; renderPanel(); $('#panel').classList.remove('hidden'); return; }
  if (t.dataset.bakload) { const i = t.dataset.bakload.lastIndexOf('|'); bakAsk(t.dataset.bakload.slice(0, i), +t.dataset.bakload.slice(i + 1)); return; }
  if (t.dataset.savefail != null) { $('#confirm').classList.add('hidden'); if (!S) return; if (t.dataset.savefail === 'file') exportSave(); else if (t.dataset.savefail === 'code') copyCode(); return; }
  if (t.id === 'btn-code-title') { UI.overlay = 'pastecode'; renderPanel(); $('#panel').classList.remove('hidden'); return; }
  if (t.id === 'btn-import-title' || t.id === 'm-import') { $('#file-input').click(); return; }
  if (t.id === 'm-export') return exportSave();
  if (t.id === 'm-copycode') return copyCode();
  if (t.id === 'm-loadcode') { const err = loadCode($('#code-in').value); if (err) $('#code-err').textContent = err; return; }
  if (t.id === 'm-title') { save(S); closePanel(); showTitle(); return; }
  if (t.id === 'm-retire') { if (!S || S.ended || age(S) < 19) return; const fail = !S.everSuccess; askConfirm(`정말 연예계를 은퇴할까요?\n이번 인생이 여기서 정리됩니다.`, () => { closePanel(); endLife(S, fail ? 'fail' : 'retire', ''); save(S); render(); showEnding(); }); return; }
  if (t.id === 'm-newlife') { askConfirm('지금 인생을 그만두고 새로 태어날까요?\n지금 세이브는 지워져요.', () => { clearSave(); closeAll(); showBirth(); }); return; }
  if (t.id === 'btn-ending') return showEnding();
  if (t.id === 'btn-newlife2' || t.id === 'end-new') { clearSave(); closeAll(); showBirth(); return; }
  if (t.id === 'end-title') { closeAll(); showTitle(); return; }
  if (t.dataset.endclose != null) { $('#modal').classList.add('hidden'); UI.endPrev = null; return; }
  // 메뉴의 결산 창 미리 보기
  if (t.dataset.endprev != null) { closePanel(); showEnding(true); return; }
  if (t.dataset.confirm != null) { $('#confirm').classList.add('hidden'); const f = UI.onConfirm; UI.onConfirm = null; if (t.dataset.confirm === '1' && f) f(); return; }
  // 특기 그만두기 (v101 · v102 이름 바뀜): 지금 하는 직업의 대표 특기는 못 그만둔다. 다시 배우면 1레벨부터
  if (t.dataset.pop) { const hh = (UI.popMap || {})[t.dataset.pop]; if (hh) popOpen(hh); return; }
  if (t.dataset.skdropmode != null) { UI.skDrop = !UI.skDrop; renderPanel(); return; }
  if (t.dataset.skdrop) {
    const k = t.dataset.skdrop, why = skKeepWhy(S, k), n = SKILLS[k].n;
    if (why) { toast(why); return; }
    askConfirm(`${josa(n, '을를')} 그만둘까요?\n\n${lvi(me(S), k)}레벨이 모두 사라지고, 다시 배우면 1레벨부터예요.${SKILL_TWIN[k] && has(me(S), SKILL_TWIN[k]) ? ` 함께 배우는 ${SKILLS[SKILL_TWIN[k]].n} ${lvi(me(S), SKILL_TWIN[k])}레벨도 같이 사라져요.` : ''}`, () => { dropSkill(S, k); save(S); render(); if (UI.overlay === 'skills') renderPanel(); });
    return;
  }
  if (t.id === 'btn-go') { turnGo(turnMax(S)); return; }
  if (t.dataset.turnok != null) { turnClose(); return; }
  // v202: 요약 창 두 장 (특별한 일 · 결산표)
  if (t.dataset.panel) { UI.apjFrom = null; UI.dictFrom = null; UI.apCard = null; if (UI.apF) UI.apF.dd = false; if (t.dataset.panel === 'group' && !UI.overlay) UI.grpTab = 'home'; if (t.dataset.cofx) { UI.coF = t.dataset.cofx; UI.coTab = 'home'; UI.coGrp = null; } if (t.dataset.panel !== 'help' || !UI.overlay) openPanel(t.dataset.panel); else { UI.overlay = 'help'; renderPanel(); } return; }
  if (t.dataset.close != null) return closePanel();
  if (t.dataset.logsize) { setLogSize(+t.dataset.logsize); if (UI.overlay === 'menu') renderPanel(); return; }
  if (t.dataset.min != null) { UI.minimized = true; showEvent(); return; }

  if (t.dataset.choice != null) {
    // 되돌릴 수 없는 선택(자녀 인생으로 넘어가기 등)은 한 번 더 묻는다 (v130)
    const cc = S.pending ? evChoices(S)[+t.dataset.choice] : null;
    if (cc && cc.confirm && UI.cfOk !== S.pending) { const pd = S.pending; askConfirm(cc.confirm, () => { UI.cfOk = pd; t.click(); UI.cfOk = null; }); return; }
    const pre = resPre(S), ci = +t.dataset.choice; try { choose(S, ci); } catch (e) { console.error('선택 오류', S.pending && S.pending.id, e); S.pending = null; toast('선택을 처리하지 못해 건너뛰었어요'); } if (!resAfter(pre, ci)) afterChoice(); return; }
  if (t.dataset.resok != null) { resOk(); return; }
  if (t.dataset.submit != null) { const vals = formVals(); const pre = resPre(S), err = submitForm(S, vals); if (err) { $('#form-err').textContent = err; errTip(t, err); return; } if (!resAfter(pre, -1)) afterChoice(); return; }
  if (t.dataset.fbtn != null) { if (t.disabled) return; const pre = resPre(S); fbtnRun(S, +t.dataset.fbtn); if (!resAfter(pre, -1)) afterChoice(); return; }
  if (t.dataset.cancel != null) { cancelForm(S); afterChoice(); return; }
  // 창을 내려 둔 채 패널 버튼으로 새 창(자본금 꺼내기 등)을 열면 그 창은 바로 보여 준다. 내려 둔 창은 대기열에 돌아가 있다가 새 창을 마치면 다시 뜬다 (v116 버그 1)
  //   v411: 교사로 일하는 동안 CEO가 없는 분야가 생기면 (다음 CEO를 정할 때까지)
  if (S && !S.army && tcOn(S) && coOn(S) && !jobTags(S, 'agency').has('ceoall') && coArmyLock(t)) { toast('교사로 일하는 동안에는 회사를 직접 운영할 수 없다'); return; }
  if (S && S.army && typeof coArmyLock === 'function' && coArmyLock(t)) { toast('군 복무 중이라 회사 일을 할 수 없다'); return; } // v360: 회사는 보기만
  if (t.dataset.act != null) { const a = UI.acts[+t.dataset.act]; if (!a || !a.ok) return; if (a.ui) { a.ui(); return; } const go = () => { const L0 = S.log[S.log.length - 1], p0 = S.pending, jf0 = totalFans(S), jfJ = UI.overlay === 'job' && CAREERS[UI.jobId] ? UI.jobId : null; CH_RAND = 0; const r = a.run(S); UI.actUnc = CH_RAND > 0; jfAdd(S, jfJ, totalFans(S) - jf0); applyLocks(S); if (S.pending && S.pending !== p0) UI.minimized = false; if (r) { addLog(S, r, 'ev'); if (!UI.overlay) toast(r); } actAuto(S); save(S); actDone(L0, a.t, () => { if (UI.overlay === 'company' || UI.overlay === 'group') S.uiOpen = UI.overlay; }); }; if (a.confirm) askConfirm(a.confirm, go); else go(); return; }
  // 오른쪽 생활 카드의 버튼과 탭
  if (t.dataset.lact != null) { const a = (UI.lacts || [])[+t.dataset.lact]; if (!a || !a.ok) return; const go = () => { const L0 = S.log[S.log.length - 1], p0 = S.pending; CH_RAND = 0; const r = a.run(S); UI.actUnc = CH_RAND > 0; applyLocks(S); if (S.pending && S.pending !== p0) UI.minimized = false; if (r) { addLog(S, r, 'ev'); if (!UI.overlay) toast(r); } actAuto(S); save(S); actDone(L0, a.t); }; if (a.confirm) askConfirm(a.confirm, go); else go(); return; }
  // 오른쪽 생활 칸의 묶음을 누르면 그 묶음 창이 뜬다 (휴대폰 생활 창에서 누르면 그 창이 바뀐다)
  if (t.dataset.lifesec) { UI.lifeSec = t.dataset.lifesec; if (UI.overlay !== 'life') UI.lifeFrom = 'card'; if (UI.overlay) { UI.overlay = 'lifesec'; renderPanel(); } else openPanel('lifesec'); return; }
  // 재정 박스를 누르면 재정 창, 창 안의 1개월·1년·연도별 탭
  if (t.dataset.moneycard != null) { UI.monTab = 'm'; openPanel('money'); return; }
  if (t.dataset.montab) { UI.monTab = t.dataset.montab; renderPanel(); return; }
  if (t.dataset.npc) return npcOp(t.dataset.npc, t.dataset.op);
  if (t.dataset.meet) { if (meetWhy(S, t.dataset.meet)) return; meetStart(S, t.dataset.meet); save(S); if (S.pending) { closePanel(); showEvent(); stopLoop(); } return; }
  if (t.dataset.heir) { const ns = continueAs(S, t.dataset.heir); S = ns; save(S); closeAll(); UI.speed = 1; UI.lastSpeed = 1; showGame(); toast(`${me(S).name}의 인생이 시작됐어요`); return; }
  if (t.dataset.pick != null) { UI.pickSlot = +t.dataset.pick; UI.pickQ = ''; openPanel('pick'); return; }
  if (t.dataset.pickact) { const sl = S.slots[UI.pickSlot]; if (t.dataset.pickact.startsWith('c_')) return; lesKeep(S, sl); sl.act = t.dataset.pickact; lesBack(S, sl); delete sl.dflt; save(S); closePanel(); return; }
  if (t.dataset.les != null) { const sl = S.slots[+t.dataset.les]; sl.lesson = t.checked; delete sl.dflt; if (sl.lesson) sl.payer = !graduated(S) && familyCanPay(S, +t.dataset.les) ? 'family' : 'me'; save(S); nxRender(); return; }
  if (t.dataset.payer != null) { const sl = S.slots[+t.dataset.payer]; sl.payer = t.dataset.v; save(S); nxRender(); return; }
  if (t.dataset.leslv != null) { const i = +t.dataset.leslv, sl = S.slots[i]; sl.lesLv = +t.dataset.v; if (sl.payer === 'family' && !familyCanPay(S, i)) sl.payer = 'me'; save(S); nxRender(); return; }
  // 백과사전 트리: 큰 분류(artist)는 처음 펼침 값이 UI.openGroups에, 하위 분류(artist:music)는 값이 없으면 펼침 (v196)
  if (t.dataset.grp) { const k = t.dataset.grp, cur = k.includes(':') ? UI.openGroups[k] !== false : !!UI.openGroups[k]; UI.openGroups[k] = !cur; renderPanel(); return; }
  if (t.dataset.rectab) { UI.recTab = t.dataset.rectab; renderPanel(); return; }
  if (t.dataset.gojob) { goApplyJob(t.dataset.gojob); return; }
  if (t.dataset.dictback != null) { dictBack(); return; }
  // v248: 구직활동의 '📚 지원 조건 보기' → 백과사전 진로 탭, '← 구직활동'으로 돌아온다
  if (t.dataset.apdict != null) { UI.dictFrom = 'applyjob'; UI.dictTab = 'career'; UI.apjFrom = null; UI.overlay = 'career'; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.dictfromback != null) { UI.dictFrom = null; UI.overlay = 'applyjob'; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.dicttab) { UI.dictTab = t.dataset.dicttab; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.pftab) { if (t.dataset.pftab === 'rec' && !UI.overlay) UI.recTab = 'career'; UI.pfTab = t.dataset.pftab; if (UI.overlay) { UI.overlay = 'profile'; renderPanel(); } else openPanel('profile'); return; }
  if (t.dataset.cotab) { UI.coTab = t.dataset.cotab; renderPanel(); return; }
  if (t.dataset.grptab) { UI.grpTab = t.dataset.grptab; renderPanel(); return; }
  if (t.dataset.cogrp) { UI.coGrp = t.dataset.cogrp; renderPanel(); return; }
  if (t.dataset.fam != null) { openPanel('family'); return; }
  if (t.dataset.love != null) { openPanel('love'); return; }
  // v239: 역할 배지 — 다른 역할이면 그 역할 화면으로 바꾸고, 이미 보고 있는 역할이면 그 직업 창을 연다
  if (t.dataset.g2a != null) { const x = (UI.g2acts || [])[+t.dataset.g2a]; if (x) g2ActRun(x); return; }
  // v242: 대표 화면 — 사옥 탭 · 방 · 빈 칸 · 이번 달 회사 일 · 소속 그룹 · 사옥 카드, 방 창(할 일 · 옮기기 · 데려오기), 증축 창(크기 · 들일 방)
  if (t.dataset.bld) { UI.bld = t.dataset.bld; render(); return; }
  if (t.dataset.broom) { g2RoomOpen(UI.bld, t.dataset.broom); return; }
  if (t.dataset.bcell) { const [fl, x] = t.dataset.bcell.split(',').map(Number); g2BuildOpen(UI.bld, fl, x); return; }
  if (t.dataset.btodo != null) { g2TodoGo(+t.dataset.btodo); return; }
  if (t.dataset.bgrp) { g2GrpGo(t.dataset.bgrp); return; }
  if (t.dataset.cbld) { if (!S || !coOn(S)) return; UI.coF = t.dataset.cbld; UI.coTab = 'room'; UI.coGrp = null; openPanel('company'); return; }
  if (t.dataset.cract != null) { g2CrAct(+t.dataset.cract); return; }
  if (t.dataset.crmv) { if (UI.cr) { UI.cr.mv = t.dataset.crmv; UI.cr.br = false; renderPanel(); } return; }
  // v384: 팀이 맡은 그룹 · 작품 · 팀장 고르기
  if (t.dataset.twclose != null) { if (UI.cr) { UI.cr.tw = null; renderPanel(); } return; }
  if (t.dataset.twback != null || t.dataset.twoth != null) { if (UI.cr && UI.cr.tw) { UI.cr.tw.oth = t.dataset.twoth != null ? 1 : 0; renderPanel(); } return; }
  if (t.dataset.twto) { g2TwDo('to', t.dataset.twto); return; }
  if (t.dataset.twhd) { g2TwDo('hd', t.dataset.twhd); return; }
  if (t.dataset.twfd) { g2TwDo('fd', t.dataset.twfd); return; }
  // v371: 곡 창고 (A&R 사무실 방 창) · 컴백 기획 창의 곡 창고 보기
  if (t.dataset.stkf != null) { if (UI.cr && UI.cr.stk) { UI.cr.stk.flt = t.dataset.stkf; renderPanel(); } return; }
  if (t.dataset.stkmv) { if (UI.cr && UI.cr.stk) { UI.cr.stk.mv = +t.dataset.stkmv; renderPanel(); } return; }
  if (t.dataset.stkback != null) { if (UI.cr && UI.cr.stk) { UI.cr.stk.mv = null; renderPanel(); } return; }
  if (t.dataset.stkclose != null) { if (UI.cr) { UI.cr.stk = null; renderPanel(); } return; }
  if (t.dataset.stkto != null) { if (UI.cr && UI.cr.stk) g2StkDo('mv', UI.cr.stk.mv, t.dataset.stkto); return; }
  if (t.dataset.stkret) { if (UI.cr && UI.cr.stk) g2StkDo('ret', +t.dataset.stkret); return; }
  if (t.dataset.stkopen != null) { const p = S && S.pending, ev = p && EVENTS[p.id], h = $('#mcard input[data-k="stk"]'); if (ev && ev.stkPop) popOpen(ev.stkPop(S, p.d, String(h ? h.value : '').split(',').filter(Boolean), stkCap()), 'stk-card'); return; }
  if (t.dataset.crbr != null) { if (UI.cr) { UI.cr.br = true; UI.cr.mv = null; renderPanel(); } return; }
  if (t.dataset.crback != null) { if (UI.cr) { UI.cr.mv = null; UI.cr.br = false; renderPanel(); } return; }
  if (t.dataset.crto) { if (UI.cr) g2SeatDo(UI.cr.mv, t.dataset.crto); return; }
  if (t.dataset.crin) { if (UI.cr) g2SeatDo(t.dataset.crin, UI.cr.rid); return; }
  if (t.dataset.cbw) { const c = UI.cb, n = +t.dataset.cbw; if (!c) return; if (n > c.e - c.a + 1) { toast(`이 자리에는 빈 칸이 ${c.e - c.a + 1}칸만 이어져 있다`); return; } c.w = n; renderPanel(); return; }
  if (t.dataset.cbk) { g2BuildDo(t.dataset.cbk); return; }
  if (t.dataset.cblv) { const c = UI.cb; if (c && c.lvk) g2BuildDo(c.lvk, undefined, c.lvk === 'lab' ? c.tf : undefined, +t.dataset.cblv); return; }
  if (t.dataset.cbtf) { const c = UI.cb; if (c) c.tf = t.dataset.cbtf; renderPanel(); return; } // v477
  if (t.dataset.cbt != null) { g2TeamDo(t.dataset.cbt); return; }
  if (t.dataset.g2why != null) { toast(t.dataset.g2why || '지금은 할 수 없다'); return; }
  if (t.dataset.role) { if (UI.role !== t.dataset.role) { UI.role = t.dataset.role; render(); return; } UI.jobId = t.dataset.role; UI.jobFrom = ''; UI.jobTab = t.dataset.role === 'none' ? 'apply' : 'act'; openPanel('job'); return; }
  if (t.dataset.job) { UI.jobId = t.dataset.job; UI.jobFrom = t.dataset.from || ''; UI.jobTab = t.dataset.jt || (t.dataset.job === 'none' ? 'apply' : 'act'); openPanel('job'); return; } // v238: 무직 배너는 지원 탭부터
  if (t.dataset.jobtab) { UI.jobTab = t.dataset.jobtab; if (UI.anrSt) UI.anrSt.mv = null; renderPanel(); return; }
  // v383: A&R 직원의 곡 창고 탭
  if (t.dataset.anrf != null) { (UI.anrSt = UI.anrSt || {}).flt = t.dataset.anrf; renderPanel(); return; }
  if (t.dataset.anrmv) { (UI.anrSt = UI.anrSt || { flt: 'all' }).mv = +t.dataset.anrmv; renderPanel(); return; }
  if (t.dataset.anrback != null) { if (UI.anrSt) UI.anrSt.mv = null; renderPanel(); return; }
  if (t.dataset.anrto != null) { if (UI.anrSt && UI.anrSt.mv != null) anrStkDo(anrStkMove(S, UI.anrSt.mv, t.dataset.anrto)); return; }
  if (t.dataset.sghold) { anrStkDo(cmpHold(S, +t.dataset.sghold)); return; }
  if (t.dataset.sgput) { anrStkDo(cmpPut(S, +t.dataset.sgput)); return; }
  if (t.dataset.anrret) { const X = anrBox(S), z = X && X.B.songs.find(y => y.id === +t.dataset.anrret); if (z) askConfirm(`${josa(`「${z.title}」`, '을를')} 작곡가에게 돌려보낼까요?`, () => anrStkDo(anrStkRet(S, z.id))); return; }
  if (t.dataset.cof) { UI.coF = t.dataset.cof; UI.coTab = 'home'; UI.coGrp = null; if (UI.overlay) { UI.overlay = 'company'; renderPanel(); } else openPanel('company'); return; }
  // v198: 회사 이름 바꾸기 (회사 창 제목 옆 ✏️) · 사옥 이름 짓기 (메인 화면 사옥 상자 옆 ✏️). 사옥 상자 · 회사 창을 누른 것으로 치지 않는다
  if (t.dataset.coren != null || t.dataset.bldren != null) { if (!S || !coOn(S)) return; const L0 = S.log[S.log.length - 1]; if (t.dataset.coren != null) fireEvent(S, 'co_rename', { f: t.dataset.coren }); else fireEvent(S, 'co_bld_name', { b: t.dataset.bldren }); UI.minimized = false; save(S); actDone(L0, '이름', () => { if (UI.overlay === 'company' || UI.overlay === 'group') S.uiOpen = UI.overlay; }); return; }
  if (t.dataset.cotake) { if (!S.pending) fireEvent(S, 'co_take_own', {}); UI.minimized = false; save(S); showEvent(); return; } // v491
  if (t.dataset.cofound) { if (S.pending) { UI.minimized = false; showEvent(); return; } fireEvent(S, 'co_new', { sub: t.dataset.cofound === 'sub' }); UI.minimized = false; save(S); showEvent(); return; }
  if (t.dataset.soon != null) { openPanel('soon'); return; }
  // v363: 구직활동 (회사 검색창처럼) — 직업 목록 · 직업 · 회사 종류 탭 · 크기 · 지금 지원 가능 · 회사 창 열기 · 돌아가기 · 회사 창 탭
  if (t.dataset.apdd != null) { apF().dd = !apF().dd; renderPanel(); return; }
  if (t.dataset.apjob != null) { const F = apF(); F.job = t.dataset.apjob; F.dd = false; F.ty = ''; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.apty) { apF().ty = t.dataset.apty; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.apszf != null) { apF().sz = t.dataset.apszf; renderPanel(); return; }
  if (t.dataset.apnow != null) { apF().now = !apF().now; renderPanel(); return; }
  // v365: 장래희망 고르기 (사건 창 hs_wish — 고르는 중인 것은 그 창의 d · 장래희망 창 — UI.gwSel)
  if (t.dataset.gwj != null || t.dataset.gwt != null) {
    const ev = S && S.pending && S.pending.id === 'hs_wish' && t.closest('#mcard') ? S.pending.d : null;
    if (ev) { if (t.dataset.gwj != null) ev.sel = guideToggle(ev.sel || [], t.dataset.gwj); else ev.tab = t.dataset.gwt; showEvent(); return; }
    if (!Array.isArray(UI.gwSel)) UI.gwSel = guidePreset(S).slice();
    if (t.dataset.gwj != null) guideToggle(UI.gwSel, t.dataset.gwj); else UI.gwTab = t.dataset.gwt; renderPanel(); return;
  }
  if (t.dataset.gwopen != null) { guideWishOpen(t.dataset.gwopen); return; }
  if (t.dataset.gwok != null || t.dataset.gwno != null) {
    if (t.dataset.gwok != null) { guideSetWish(S, UI.gwSel || []); save(S); }
    const fr = UI.gwFrom, re = UI.gwRe; UI.gwSel = null; UI.gwFrom = ''; UI.gwRe = null;
    if (re && !S.ended) { closePanel(); fireEvent(S, re.id, re.k ? { k: re.k } : {}); UI.minimized = false; render(); if (S.pending) showEvent(); return; } // 고3 진로 점검 · 취직 창에서 왔으면 바뀐 장래희망으로 그 창을 다시
    if (fr) openPanel(fr); else closePanel(); render(); return;
  }
  if (t.dataset.gwclr != null) { UI.gwSel = []; renderPanel(); return; }
  if (t.dataset.gwgo) {
    const id = t.dataset.gwgo, F = apF(), X = apItems(S).filter(x => x[0].trk === id), x = X.find(x => apOk(S, x[0])) || X[0];
    if (!x) { toast(guideWhy(S, id) || `지금 지원할 수 있는 ${guideNm(id)} 자리가 없다`); return; }
    Object.assign(F, { job: x[0].g || '기타', ty: x[1].tab, q: '', sz: '', now: false, dd: false }); UI.apCard = null; renderPanel(); return;
  }
  if (t.dataset.gwjob != null) { closePanel(); fireEvent(S, 'guide_job', { k: 'me' }); UI.minimized = false; showEvent(); return; } // 내려 둔 창이 있어도 보이게 (켄고 검수) // 떠 있던 창은 줄 맨 앞으로 (fireEvent — 다른 창 단추와 같게)
  if (t.dataset.gwon != null) { guideSt(S).off = false; renderPanel(); return; }
  if (t.dataset.apco) { UI.apY = $('#pcard').scrollTop; UI.apCard = t.dataset.apco; UI.apCt = 'h'; renderPanel(); $('#pcard').scrollTop = 0; return; }
  if (t.dataset.apback != null) { UI.apCard = null; renderPanel(); const y = UI.apY || 0; $('#pcard').scrollTop = y; requestAnimationFrame(() => { $('#pcard').scrollTop = y; }); return; }
  if (t.dataset.apct) { UI.apCt = t.dataset.apct; renderPanel(); return; }
  if (t.dataset.tsec) { UI.tsec = UI.tsec || {}; UI.tsec[t.dataset.tsec] = t.dataset.open !== '1'; renderPanel(); return; }
  if (t.dataset.homecat) { UI.homeOpen[t.dataset.homecat] = t.dataset.open !== '1'; renderPanel(); return; }
  if (t.dataset.pall != null) { UI.pplTab = t.dataset.pall; renderPanel(); return; }
  if (t.dataset.pgrp) { UI.pplOpen[t.dataset.pgrp] = t.dataset.open !== '1'; renderPanel(); return; }
  if (t.dataset.trk) { UI.trk = t.dataset.trk; openPanel('trk'); return; }
  if (t.dataset.myprof != null) { UI.skTab = 'tal'; UI.skFrom = null; if (UI.overlay) { UI.overlay = 'skills'; renderPanel(); } else openPanel('skills'); return; }
  if (t.dataset.skback != null) { UI.skFrom = null; UI.overlay = 'applyjob'; renderPanel(); return; }
  if (t.dataset.tstab) { UI.skTab = t.dataset.tstab; UI.skFrom = t.dataset.skfrom || (UI.overlay === 'skills' ? UI.skFrom : null); if (UI.overlay) { UI.overlay = 'skills'; renderPanel(); } else openPanel('skills'); return; }
  if (t.dataset.kid) { UI.kid = t.dataset.kid; if (UI.overlay) { UI.overlay = 'kid'; renderPanel(); } else openPanel('kid'); return; }
});
document.addEventListener('input', e => { if (e.target.id === 'tbl-q') evTblFilter(e.target.value); if (e.target.id === 'pick-q') { UI.pickQ = e.target.value; renderPanel(); } if (e.target.dataset && e.target.dataset.won != null) wonEq(e.target); if (e.target.dataset && e.target.dataset.numr) numSlide(e.target); if (e.target.dataset && e.target.dataset.num != null) numSet(e.target.dataset.k, numVal(e.target.value), 't'); });
document.addEventListener('compositionend', e => { if (UI.enterComp && e.target.matches && e.target.matches('#mcard input[data-k]')) { UI.enterComp = false; setTimeout(formEnter, 0); } });
// 자녀 교육비: 고른 아이의 단계 버튼을 보여 준다
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.stkc != null) { stkSync(); return; }
  if (e.target.dataset && e.target.dataset.cus) { cuPick1(e.target.dataset.cus, e.target.dataset.id, e.target.value); return; } // v402: 커리큘럼 (curri.js)
  if (e.target.dataset && e.target.dataset.pvs) { pvPick('v', e.target.dataset.id, e.target.value); return; } // v397: 활동 방침 (policy.js)
  if (e.target.dataset && e.target.dataset.cbs) { cbPick(e.target.dataset.cbs, e.target.dataset.id, e.target.value); return; } // v396: 활동 계획표 (cbplan.js)
  { const D = e.target.dataset || {}; for (const k of ['codvg', 'codvr', 'codvh']) if (D[k] != null) { dvPick(k.slice(4), D[k], e.target.value); return; } } // v394: 본부 탭 (lead.js)
  if (e.target.dataset && e.target.dataset.cofd != null) { coFdPick(e.target.dataset.cofd, e.target.value); return; } // v386: 캐스팅 디렉터 담당 분야
  if (e.target.classList && e.target.classList.contains('tbl-sel') && UI.tblT) { const r = UI.tblT.rows[+(e.target.closest('tr') || { dataset: {} }).dataset.ti], c = r && r.cells[e.target.dataset.col]; if (c) c[0] = e.target.selectedOptions[0].textContent; } // v383: 고른 값으로 정렬되게
  // v373: 곡 선정 회의에서 앨범 규모를 바꾸면 편곡 · 작사 외주비 값도 그 규모 값으로 바꾼다 (data-fees)
  if (e.target.dataset && e.target.dataset.k === 'size' && e.target.type === 'radio') document.querySelectorAll('#mcard [data-fees]').forEach(el => { try { const F = JSON.parse(el.dataset.fees); if (F[e.target.value]) el.textContent = F[e.target.value]; } catch (x) { } }); /* v373: 곡 선정 회의에서 규모를 바꾸면 편곡 · 작사 외주비도 그 규모 값으로 */ if (e.target.dataset && e.target.dataset.tflt != null) { UI.tblF = Object.assign(UI.tblF || {}, { [e.target.dataset.tflt]: e.target.value }); evTblFlt(); return; } if (e.target.closest && e.target.closest('#mcard')) formSum(); if (e.target.dataset && e.target.dataset.kidedu != null) { UI.kidEdu = e.target.value; if (UI.overlay) renderPanel(); } });
$('#file-input').addEventListener('change', e => { const f = e.target.files[0]; if (f) importSave(f); e.target.value = ''; });
// ESC: 맨 위에 떠 있는 창부터 하나씩 닫는다 (확인 창 → 패널 → 사건 창은 잠시 내리기 → 인생 결산은 기록 보기로)
function escClose() {
  if (liveOn()) { liveClose(); return true; }
  if (!$('#pop').classList.contains('hidden')) { popClose(); return true; }
  if (UI.turn) { if (UI.turn.why) turnClose(''); return true; }
  if (!$('#confirm').classList.contains('hidden')) { $('#confirm').classList.add('hidden'); UI.onConfirm = null; return true; }
  // v191: 뒤로 가기 버튼이 있는 창은 ESC가 '뒤로'다 (창 밖을 누르면 예전처럼 닫힌다 · 내려간다)
  if (!$('#panel').classList.contains('hidden')) { const bk = escBackBtn('#panel'); if (bk) bk.click(); else closePanel(); return true; }
  if (!$('#modal').classList.contains('hidden')) {
    if (UI.res) { resOk(); return true; }
    if (S && S.ended && !S.pending) { $('#modal').classList.add('hidden'); return true; }
    if (S && S.pending) { const bk = escBackBtn('#mcard'); if (bk) { bk.click(); return true; } UI.minimized = true; showEvent(); return true; }
  }
  return typeof nxEsc === 'function' && nxEsc();
}
function escBackBtn(sel) { return [...document.querySelectorAll(`${sel} button`)].find(b => !b.disabled && b.offsetParent !== null && (b.classList.contains('back-btn') || /^\s*←\s*뒤로/.test(b.textContent))) || null; }
// PC에서만: 떠 있는 창의 바깥(어두운 부분)을 누르면 ESC처럼 닫힌다 (휴대폰은 잘못 눌리기 쉬워서 빼 둔다)
const FINE_POINTER = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
let downOnOverlay = null;
document.addEventListener('mousedown', e => { downOnOverlay = e.target.classList && e.target.classList.contains('overlay') ? e.target : null; });
document.addEventListener('click', e => {
  if (!FINE_POINTER || !downOnOverlay || e.target !== downOnOverlay) return;
  const id = e.target.id;
  downOnOverlay = null;
  if (id === 'pop') { popClose(); return; }
  if (id === 'confirm') { $('#confirm').classList.add('hidden'); UI.onConfirm = null; return; }
  if (id === 'panel') { closePanel(); return; }
  if (id === 'modal') {
    if (UI.res) { resOk(); return; }
    if (S && S.ended && !S.pending) { $('#modal').classList.add('hidden'); return; }
    if (S && S.pending) { UI.minimized = true; showEvent(); }
  }
});
document.addEventListener('keydown', e => {
  // 성과 토스트가 떠 있으면 (v176): 스페이스바 · 엔터 = 떠 있는 줄만 넘기기 (v230), Esc = 모두 닫기. 다른 키는 막는다 (뒤의 진행 버튼이 눌리지 않게)
  if (rtOn()) { if (['Space', 'Enter', 'NumpadEnter', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) (e.code === 'Escape' ? rtClose() : rtSkip()); } return; }
  // v234 · v235: 떠 있는 고른 결과 토스트는 스페이스바 · 엔터로 넘긴다 (뒤의 진행 버튼이 같이 눌리지 않게 먼저 받는다). Esc는 바로 닫는다
  if (['Space', 'Enter', 'NumpadEnter', 'Escape'].includes(e.code) && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && ctOn()) { e.preventDefault(); if (!e.repeat) ctSkip(e.code === 'Escape'); return; }
  if (e.key === 'Escape' || e.code === 'Escape') { if (escClose()) e.preventDefault(); return; }
  // 실시간 창이 떠 있으면 스페이스바 · 엔터 = 결과 바로 보기 (뒤의 창보다 먼저)
  if (liveOn() && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) liveClose(); return; }
  if (UI.res && (e.code === 'Space' || e.key === 'Enter') && !$('#modal').classList.contains('hidden')) { e.preventDefault(); if (!e.repeat && Date.now() - (UI.enterT || 0) > 400) resOk(); return; }
  // 고를 것이 하나뿐인 창(확인 · 알겠어요)과 작은 창(정산서 · 카드)은 스페이스바로 넘긴다 (v123). 입력 칸에서는 안 먹는다
  if (e.code === 'Space' && !(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && $('#confirm').classList.contains('hidden')) {
    if (!$('#pop').classList.contains('hidden')) { e.preventDefault(); if (!e.repeat) popClose(); return; }
    // 표로 고르는 창 (v132): 스페이스바 = 확인 (체크하는 표) · 고른 것으로 정하기 (하나 고르는 표, 줄을 골랐을 때만)
    if (!$('#modal').classList.contains('hidden') && !UI.res && $('#ev-tbl')) { const b = $('#mcard [data-submit]') || $('#mcard [data-tgo]:not([disabled])'); e.preventDefault(); if (b && b.dataset.tgo != null && UI.tblT && UI.tblT._hw && !UI.hwT) return; /* v419: 처음부터 골라져 있는 사람을 스페이스바로 뽑지 않게 — 줄을 눌러 고른 뒤에만 */ if (b && !e.repeat && Date.now() - (UI.enterT || 0) > 400) { UI.enterT = Date.now(); b.click(); } return; }
    if (!$('#modal').classList.contains('hidden') && !UI.res) {
      const B = $('#ev-tbl') ? [] : [...document.querySelectorAll('#mcard [data-choice]')].filter(b => b.offsetParent !== null);
      if (B.length === 1 && !B[0].disabled && !document.querySelector('#mcard input, #mcard textarea')) { e.preventDefault(); if (!e.repeat && Date.now() - (UI.enterT || 0) > 400) B[0].click(); return; }
    }
  }
  if ((e.key === 'Enter' || e.keyCode === 229) && e.target.matches && e.target.matches('#mcard input[data-k]')) {
    if (e.isComposing || e.keyCode === 229) { if (e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') UI.enterComp = true; return; }
    e.preventDefault(); formEnter(); return;
  }
  if (!S || $('#game-screen').classList.contains('hidden') || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (UI.turn) { if (UI.turn.why) turnClose(''); else if (UI.turn.cz && !e.repeat) chartAnimSkip(); return; } // v271: 음원 차트 점을 그리는 중이면 남은 점을 바로 다 그린다
    if (!$('#modal').classList.contains('hidden') || !$('#confirm').classList.contains('hidden')) return;
    turnGo(turnMax(S));
  }
});
(function init() { try { const v = localStorage.getItem('celebLife.logSize'); if (v) document.documentElement.style.setProperty('--log-size', v + 'px'); } catch (e) { } storeInit().catch(e => console.warn('[저장] 열지 못했다', e)).finally(() => { if (!STORE_READY) { STORE_READY = true; storeFlush(); } showTitle(); }); })();
// 확인이 안 되는 까닭 (v177): 창 아래 작은 빨간 글씨만으로는 잘 안 보여서, 누른 버튼 바로 위에 잠깐 떴다가 사라지는 알림으로도 띄운다
function errTip(btn, msg) {
  document.querySelectorAll('.err-tip').forEach(e => e.remove());
  const r = btn.getBoundingClientRect(), e = document.createElement('div');
  e.className = 'err-tip'; e.textContent = msg; document.body.appendChild(e);
  const w = e.offsetWidth, x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2));
  e.style.left = x + 'px'; e.style.top = Math.max(8, r.top - e.offsetHeight - 10) + 'px';
  setTimeout(() => e.classList.add('out'), 2400); setTimeout(() => e.remove(), 2800);
}
// ───── 캐릭터 배너 · 정보 창 (v177) ─────
// 인간관계 창 밖(회사 창 · 직업 창 · 사건 창의 표 등)에 나오는 사람은 배너로 보여 주고, 누르면 그 사람의 프로필과 모든 특기(성장성)를 작은 창에 띄운다
// 특기 레벨은 다른 창과 같은 눈으로 본다: 회사 사람 · 가까운 사람은 정확히, 그 밖의 사람은 범위로. 성장성은 회사 사람이면 회사 눈(스카우트 직원), 아니면 내가 볼 수 있을 때만
function pAvHTML(x, big) { return `<span class="pav ${x.g === '여' ? 'f' : 'm'}${big ? ' big' : ''}">${U.esc(String(x.name || '?').trim().charAt(0))}</span>`; }
function pbnHTML(x, txt, sub) { return `<button type="button" class="pbn" data-pinfo="${x.id}">${pAvHTML(x)}<span class="pbn-b"><b>${U.esc(txt || x.name)}</b>${sub ? `<span class="pbn-s">${potH(U.esc(sub))}</span>` : ''}</span><span class="pbn-go">정보 ›</span></button>`; }
function pchipHTML(x, lab) { return `<button type="button" class="pchip" data-pinfo="${x.id}">${pAvHTML(x)}<span>${U.esc(lab || x.name)}</span></button>`; }
function piCo(s) { return typeof coOn === 'function' && coOn(s) ? coT(s) : null; }
// 소속 · 하는 일
function piOrg(s, x) {
  const t = piCo(s);
  if (t) {
    for (const f of coFields(t)) { const C = coCeo(t, f); if (C && C.id === x.id) return `「${coFName(t, f)}」 CEO`; }
    if (x.co && x.co.role && x.co.role !== 'cand') {
      const f = x.co.f || (x.co.kind ? coFOfKind(x.co.kind) : coMainF(t)), cn = t.f[f] ? coFName(t, f) : t.name, g = t.groups.find(g => (g.members || []).includes(x.id));
      if (g && g.solo) return `「${cn}」 · ${coGrpKN(g)}${g.name !== x.name ? ` 「${g.name}」` : ''}`;
      if (g) return `「${cn}」 · ${g.kind === 'band' ? '밴드' : g.kind === 'vt' ? '기수' : '그룹'} 「${g.name}」${g.pos && g.pos[x.id] ? ` ${g.pos[x.id]}` : ''}`;
      if (x.co.role === 'tr') return `「${cn}」 ${coKindN(x.co.kind)} 연습생`;
      if (x.co.role === 'staff') return `「${cn}」 ${x.co.job === 'trainer' ? trFieldN(x.co.k) : CO_JOBS[x.co.job] || '스태프'}`;
      if (x.yt) return `「${cn}」 소속 크리에이터`;
      return `「${cn}」 소속`;
    }
  }
  if (x.co && x.co.role === 'cand') return x.co.job === 'ceo' ? 'CEO 후보' : x.co.job ? `${x.co.job === 'trainer' && x.co.k ? trFieldN(x.co.k) : CO_JOBS[x.co.job] || '스태프'} 지원자` : `${coKindN(x.co.kind)} 오디션 지원자`;
  const ig = (s.tracks.idol || {}).g; if (ig && (ig.members || []).includes(x.id)) return `그룹 「${ig.name}」 · 같은 그룹`;
  const bd = (s.tracks.band || {}).b; if (bd && (bd.members || []).includes(x.id)) return `밴드 「${bd.name}」 · 같은 밴드`;
  return kidOrg(s, x) /* v475 */ || x.metOrg || '';
}
// 특기 하나를 어떻게 보나: { t: 레벨 글자, lo, hi, pot: 성장성 글자 ('?' · '?0' = 볼 눈이 없다, '' = 내 것이라 숨김) }
function piSkView(s, x, k) {
  const co = !!(x.co && piCo(s)), f = co ? x.co.f || (x.co.kind ? coFOfKind(x.co.kind) : undefined) : undefined;
  const v = co ? (typeof coRvV === 'function' && coRvV(s, x, k)) || coViewer(s, 'cast', k, x.co.job ? undefined : f) : typeof scEye === 'function' && scEye(s, x.id, k) /* v451: 조사한 사람 */ || me(s), // v417: 스태프는 스태프 표와 같은 눈 (coStPot)
    exact = x.id === s.me || seeExact(s, x) || (co && (x.co.role !== 'cand' || !!x.co.job));
  const L = lvi(x, k), r = exact ? [L, L] : lvRange(v, x, k);
  return { t: r[0] === r[1] ? String(r[0]) : `${r[0]}~${r[1]}`, lo: r[0], hi: r[1], pot: x.id === s.me ? '' : potSpec(v, x, k, exact) };
}
function pinfoHTML(s, x) {
  const t = piCo(s), co = !!(x.co && t && x.co.kind), org = piOrg(s, x);
  const R = [['나이', x.alive === false ? `향년 ${pAge(s, x)}세${x.dy ? ` (${x.dy}년)` : ''}` : `${pAge(s, x)}세`], ['소속', org || '-']];
  if (x.rel && x.rel !== '업계' && x.id !== s.me) { R.push(['관계', `${x.rel} · 친밀도 ${Math.round(x.aff)}`]); const tg = x.alive === false ? '' : nearTag(s, x); if (tg) R.push(['지금', tg]); if (x.met && x.met !== '가족') R.push(['만난 곳', x.met]); if (x.married) R.push(['결혼', '기혼']); } // v442
  R.push(['성격', (TRAIT_BY[x.trait] ? TRAIT_BY[x.trait].n : '-') + (drvHint(s, x) ? ' · ' + drvHint(s, x) : '')], ['인상', x.look || '-']);
  { const kr = kidRec(s, x.id), h = kr ? kr.hs : kidOwn(x) ? x.hs : null; R.push(...kidRow(kr)); if (h) R.push(['학교', srHsLine(s, h)]); R.push(...unRow(s, x)); } // v463 (kid.js) · v464 대학
  if (x.id !== s.me && typeof ernReal === 'function' && ernReal(s, x)) R.push(['최근 1년 번 돈', fmtWon(ern12(s, x))]); // v259: 실제 정산 · 월급을 받는 사람만 (person.js p.ern)
  if (co) R.push([x.co.kind === 'vt' ? '목소리' : '외모', talentWord(x.co.kind === 'vt' ? x.tal.voice : x.tal.looks)], ['스타성', grade5((typeof coRvV === 'function' && coRvV(s, x, null)) || coViewer(s, 'cast', null), x.tal.star, 'pot')]);
  // v192: 아이돌 · 밴드 멤버면 그룹이 낸 앨범 수 · 팬 충성도
  { const cg = co && x.co.gid && typeof coGroup === 'function' ? coGroup(s, x.co.gid) : null, it = s.tracks.idol, mg = it && it.g && (it.g.members || []).includes(x.id) ? it.g : null;
    if (cg && cg.kind !== 'vt' && cg.debuted) R.push(['그룹', `「${cg.name}」 · 낸 앨범 ${cg.cbCount || 0}장${cg.proj ? '' : ` · 팬 충성도 ${loyTxt(cg)}`}`]);
    else if (mg) R.push(['그룹', `「${mg.name}」 · 낸 앨범 ${it.cbCount || 0}장 · 팬 충성도 ${loyTxt(mg)}`]); }
  if (x.yt) R.push(['채널', `「${x.yt.ch}」 · 구독자 ${fmtFans(x.yt.subs || 0)}`]);
  else if ((x.fame || 0) >= 100) R.push(['팬', fmtFans(x.fame)]);
  const ks = learnedSkills(x).map(k => [k, piSkView(s, x, k)]).sort((a, b) => (b[1].lo + b[1].hi) - (a[1].lo + a[1].hi));
  const sk = ks.length ? ks.map(([k, v]) => `<div class="pi-sk"><span class="pi-n">${U.esc(SKILLS[k].n)}</span><span class="pi-bar"><i style="left:0;width:${v.lo}%"></i>${v.hi > v.lo ? `<i class="rg" style="left:${v.lo}%;width:${v.hi - v.lo}%"></i>` : ''}</span><span class="pi-lv">${v.t}</span>${v.pot && v.pot[0] !== '?' ? potBars(v.pot) : ''}</div>`).join('') + [...new Set(ks.map(q => q[1].pot).filter(q => q && q[0] === '?'))].map(potBars).join('') : '<div class="muted">특기 없음</div>';
  return `<div class="pinfo"><div class="pi-h">${pAvHTML(x, true)}<div><div class="pi-name">${U.esc(x.name)} <span class="gchip ${x.g === '여' ? 'f' : 'm'}">${x.g === '여' ? '여성' : '남성'}</span></div><div class="pi-sub">${U.esc(milTxt(S, x.id) /* v461 */ || x.job || '')}${x.soul ? ' · <span class="soul-hint">어딘가 낯익은 얼굴</span>' : ''}</div></div></div>`
    + infoTable(R) + `<div class="sec-h">특기 <span class="n">${ks.length}개 · 레벨 높은 순</span></div><div class="pi-sks">${sk}</div>`
    + (kidOwn(x) ? srPSecs(s, x.id) : '') /* v463 */ + `</div>`; // v417: 별 풀이는 백과사전에 (company.js POT_DD)
}
function pinfoOpen(id) { const x = S && S.people[id]; if (!x) return; popOpen(pinfoHTML(S, x), 'pinfo-card'); }
