'use strict';
// 공통 도구: 난수, 숫자 표시, 조사 붙이기

const U = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  fl: (a, b) => a + Math.random() * (b - a),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  chance: p => Math.random() < p,
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  normal(mean = 0, sd = 1) {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  },
  wpick(list, wf) {
    const ws = list.map(wf);
    let x = Math.random() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < list.length; i++) { x -= ws[i]; if (x <= 0) return list[i]; }
    return list[list.length - 1];
  },
  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },
  sig: x => 1 / (1 + Math.exp(-x)),
  // 번호 (사람 · 가수 · 곡 …): 여덟 글자. v493: 정해진 난수 (npc.js npcSeeded) 안에서는 그 열쇠의 둘째 해시 (k2)를 섞는다
  //   예전에는 일곱 글자라 200년 치 번호 40만 개 가운데 29개가 겹쳤고, 정해진 난수 안에서는 난수가 32비트라 661개가 겹쳤다 (두 사람이 한 번호를 쓰면 명단 · 보관함 · 가족이 섞인다). 난수를 쓰는 수는 그대로 한 번
  k2: null,
  uid: () => {
    const a = Math.random(), k = U.k2; if (k == null) return a.toString(36).slice(2, 10);
    const x = Math.floor(a * 4294967296), mix = (v, m) => { v = Math.imul(v ^ v >>> 16, m); v = Math.imul(v ^ v >>> 13, 0xC2B2AE35); return (v ^ v >>> 16) >>> 0; };
    return ((mix(x ^ k, 0x85EBCA6B) * 1048576 + (mix(x + k | 0, 0x9E3779B1) >>> 12)) / 4503599627370496).toString(36).padEnd(10, '0').slice(2, 10);
  },
  // 표준정규분포 누적확률
  phi(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  },
  esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
};

// v257: 물가 — 게임 안의 돈은 모두 '기준 해의 돈'(실질)으로 셈하고, 화면에는 지금 물가 지수(PX)를 곱한 금액을 보여 준다
//   PX는 지금 진행 중인 인생의 s.econ.P (game.js econSync가 tick · 불러오기 · 새 인생 · 자녀로 이어 하기 때 맞춘다)
//   fmtWon(n): 지금 돈으로 · fmtWonP(n, p): 물가 지수 p를 곱해서 (지난 해 기록은 그해 지수로 — game.js fmtWonY) · fmtWonR(n): 곱하지 않고 그대로 (개발 보고서 · 이미 명목인 금액)
let PX = 1;
function fmtWonP(n, p) {
  if (p === 1 || !(p > 0)) return fmtWonR(n);
  const v = n * p;
  // 1억 원부터는 만 원 아래를 보여 주지 않으니, 곱하다 생긴 1원 차이로 '1억 4,999만 원'이 되지 않게 만 원에서 반올림한다
  return fmtWonR(Math.abs(v) >= 1e8 ? Math.round(v / 1e4) * 1e4 : v);
}
function fmtWon(n) { return fmtWonP(n, PX); }
function fmtWonR(n) {
  const neg = n < 0;
  n = Math.abs(Math.round(n));
  let s;
  if (n >= 1e8) {
    const e = Math.floor(n / 1e8), m = Math.floor((n % 1e8) / 1e4);
    s = e.toLocaleString() + '억' + (m ? ' ' + m.toLocaleString() + '만' : '') + ' 원';
  } else if (n >= 1e4) {
    const m = n / 1e4;
    s = (m >= 100 ? Math.round(m).toLocaleString() : (Math.round(m * 10) / 10).toLocaleString()) + '만 원';
  } else s = n.toLocaleString() + '원';
  return (neg ? '-' : '') + s;
}

function fmtFans(n) {
  n = Math.round(n);
  if (n < 1e4) return n.toLocaleString() + '명';
  if (n < 1e8) {
    const m = n / 1e4;
    return (m >= 100 ? Math.round(m).toLocaleString() : (Math.round(m * 10) / 10).toLocaleString()) + '만 명';
  }
  return (Math.round(n / 1e7) / 10).toLocaleString() + '억 명';
}

function fmtPct(p) { return Math.round(U.clamp(p, 0, 1) * 100) + '%'; }

function chanceWord(p) {
  if (p >= 0.9) return '거의 확실';
  if (p >= 0.65) return '높은 편';
  if (p >= 0.4) return '반반쯤';
  if (p >= 0.15) return '낮은 편';
  return '매우 낮음';
}

function sgn(n) { return (n > 0 ? '+' : '') + n; }

// 받침에 맞춰 조사를 붙인다. t: '이가' '은는' '을를' '과와' '으로' '이'(이에요/예요 앞)
function josa(word, t) {
  word = String(word);
  // 「제목」, 이름 (일본) 처럼 끝에 붙은 괄호·따옴표는 빼고 받침을 본다
  const base = word.replace(/\s*\([^)]*\)\s*$/, '').replace(/[」』'"\]\)\s]+$/, '') || word;
  const ch = base.charCodeAt(base.length - 1);
  let has = false, rieul = false;
  if (ch >= 0xAC00 && ch <= 0xD7A3) { const j = (ch - 0xAC00) % 28; has = j > 0; rieul = j === 8; }
  else {
    // v258: 영어 낱말은 읽는 소리로 — 끝이 l · le · m · n · ng · ck, 모음 + me · ne, 모음 뒤 c · p면 받침 (Kingdom이 · Rock이 · Pop이 · Game이 · Purple이),
    //   oo · ou 뒤 p는 '우프'라 받침 없음 (HYPERLOOP가), r은 받침 없음 (Mirror가 · Star가). l · le로 끝나면 ㄹ 받침이라 '으로' 대신 '로' (Girl로)
    //   대문자 세 글자 이하나 모음이 없는 대문자 줄임말(BTS · SM · VIP)은 알파벳 이름으로 읽어 L(엘) · M(엠) · N(엔) · R(알)만 받침, L · R은 ㄹ 받침
    const w = (base.match(/[A-Za-z]+$/) || [''])[0];
    // 숫자: 영어 이름 뒤의 숫자는 영어로 읽는다 (LUMEN 7 = 세븐 → 이 · 으로, Song 1 = 원). 그 밖은 한국어로 (2061 = 이천육십일 → 이 · 로)
    if (!w) { if (/[A-Za-z]/.test(base)) { has = /[1789]$/.test(base); rieul = false; } else { has = /[136780]$/.test(base); rieul = /[178]$/.test(base); } }
    else if (w === w.toUpperCase() && (w.length <= 3 || /^[A-Z][^AEIOU]+$/.test(w))) { has = /[LMNR]$/.test(w); rieul = /[LR]$/.test(w); }
    else { has = /(l|le|m|n|ng|ck|ook)$/i.test(w) || /[aeiou][mn]e$/i.test(w) || /[^aeiou][aeiou]t$/i.test(w) || /(tt|iot|cuit)$/i.test(w) || (/[aeiou][cp]$/i.test(w) && !/(oo|ou)p$/i.test(w)); rieul = /(l|le)$/i.test(w); } // 짧은 모음 + t는 ㅅ 받침 (Comet이 · Robot이 · Scott이 · Riot이 · Circuit이), ook은 ㄱ (Storybook이). 모음이 첫 글자뿐인 대문자는 줄임말 (ASMR이)
  }
  const m = {
    '이가': has ? '이' : '가', '은는': has ? '은' : '는', '을를': has ? '을' : '를',
    '과와': has ? '과' : '와', '으로': (has && !rieul) ? '으로' : '로', '이': has ? '이' : '',
    '아야': has ? '아' : '야',
  };
  return word + m[t];
}
