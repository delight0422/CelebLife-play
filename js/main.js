// main.js — 새 메인 화면 (v418~, 사용자 2026-12-24 새 화면 시안): 위 탭 (나 + 회사마다) · 작업바 · 왼쪽 메뉴 · 메뉴 창 하나 · 건물 ('나'는 집, 회사는 사옥)
//   시스템은 그대로 두고 그리기만 한다. ui.js render()가 부른다. 가운데 창들 (#modal · #panel · #pop …)은 ui.js 그대로
//   상태: UI.side 'me' | 회사 분야 · UI.np 열린 메뉴 (없으면 null) · UI.jo 펼친 직업 · UI.rm 열린 방 메뉴 · UI.pk 옮기는 중
//   누르기: data-nx="할 일:값" (이 파일 맨 아래). 게임의 일은 되도록 ui.js가 이미 처리하는 data-* 단추를 그대로 쓴다
const NX_W = 1440, NX_H = 810, NX_PHONE = 760, NX_KMIN = .75;
const NX_CITY = '<path d="M0 470h70V900h-70zM70 390h80V900h-80zM150 520h60V900h-60zM210 330h90V900h-90zM300 560h80V900h-80zM380 430h90V900h-90zM470 360h90V900h-90zM560 560h90V900h-90zM650 400h110V900h-110zM760 500h100V900h-100zM860 340h90V900h-90zM950 520h110V900h-110zM1060 410h100V900h-100zM1160 560h80V900h-80zM1240 370h90V900h-90zM1330 480h110V900h-110z" fill="#d79a78"></path><path d="M18 484h12v14h-12zM18 512h12v14h-12zM18 540h12v14h-12zM40 540h12v14h-12zM40 568h12v14h-12zM40 596h12v14h-12zM18 652h12v14h-12zM40 652h12v14h-12zM40 680h12v14h-12zM18 708h12v14h-12zM40 708h12v14h-12zM18 736h12v14h-12zM40 736h12v14h-12zM18 764h12v14h-12zM82 404h12v14h-12zM104 404h12v14h-12zM104 432h12v14h-12zM126 432h12v14h-12zM82 460h12v14h-12zM104 460h12v14h-12zM126 460h12v14h-12zM82 488h12v14h-12zM104 488h12v14h-12zM104 516h12v14h-12zM126 516h12v14h-12zM82 544h12v14h-12zM104 544h12v14h-12zM126 544h12v14h-12zM82 572h12v14h-12zM104 572h12v14h-12zM126 572h12v14h-12zM82 600h12v14h-12zM104 600h12v14h-12zM126 600h12v14h-12zM82 628h12v14h-12zM104 628h12v14h-12zM126 628h12v14h-12zM82 656h12v14h-12zM104 656h12v14h-12zM82 684h12v14h-12zM104 684h12v14h-12zM163 534h12v14h-12zM163 562h12v14h-12zM185 562h12v14h-12zM163 590h12v14h-12zM185 590h12v14h-12zM163 618h12v14h-12zM185 618h12v14h-12zM163 646h12v14h-12zM185 646h12v14h-12zM163 674h12v14h-12zM185 674h12v14h-12zM163 702h12v14h-12zM185 702h12v14h-12zM163 730h12v14h-12zM163 758h12v14h-12zM185 758h12v14h-12zM163 786h12v14h-12zM185 786h12v14h-12zM163 814h12v14h-12zM185 814h12v14h-12zM227 344h12v14h-12zM271 344h12v14h-12zM227 372h12v14h-12zM227 400h12v14h-12zM271 400h12v14h-12zM227 428h12v14h-12zM249 428h12v14h-12zM227 456h12v14h-12zM249 456h12v14h-12zM271 456h12v14h-12zM227 484h12v14h-12zM249 484h12v14h-12zM271 484h12v14h-12zM227 512h12v14h-12zM249 512h12v14h-12zM271 512h12v14h-12zM227 540h12v14h-12zM271 540h12v14h-12zM227 568h12v14h-12zM249 568h12v14h-12zM271 568h12v14h-12zM227 596h12v14h-12zM249 596h12v14h-12zM227 624h12v14h-12zM249 624h12v14h-12zM271 624h12v14h-12zM312 574h12v14h-12zM334 574h12v14h-12zM356 574h12v14h-12zM312 602h12v14h-12zM334 602h12v14h-12zM312 630h12v14h-12zM334 630h12v14h-12zM356 630h12v14h-12zM312 658h12v14h-12zM334 658h12v14h-12zM356 658h12v14h-12zM334 686h12v14h-12zM334 714h12v14h-12zM356 714h12v14h-12zM312 742h12v14h-12zM356 770h12v14h-12zM334 798h12v14h-12zM356 798h12v14h-12zM334 826h12v14h-12zM356 826h12v14h-12zM312 854h12v14h-12zM356 854h12v14h-12zM397 444h12v14h-12zM419 444h12v14h-12zM397 472h12v14h-12zM419 500h12v14h-12zM397 528h12v14h-12zM419 528h12v14h-12zM397 556h12v14h-12zM397 584h12v14h-12zM419 584h12v14h-12zM419 612h12v14h-12zM419 640h12v14h-12zM397 668h12v14h-12zM419 668h12v14h-12zM397 696h12v14h-12zM419 696h12v14h-12zM397 724h12v14h-12zM419 724h12v14h-12zM1412 494h12v14h-12zM1412 522h12v14h-12zM1412 550h12v14h-12zM1412 578h12v14h-12zM1412 606h12v14h-12zM1412 634h12v14h-12zM1412 662h12v14h-12zM1412 690h12v14h-12zM1412 718h12v14h-12zM1412 746h12v14h-12zM1412 774h12v14h-12z" fill="#c98863"></path><path d="M40 484h12v14h-12zM40 512h12v14h-12zM18 568h12v14h-12zM18 596h12v14h-12zM18 624h12v14h-12zM40 624h12v14h-12zM18 680h12v14h-12zM40 764h12v14h-12zM126 404h12v14h-12zM82 432h12v14h-12zM126 488h12v14h-12zM82 516h12v14h-12zM126 656h12v14h-12zM126 684h12v14h-12zM185 534h12v14h-12zM185 730h12v14h-12zM249 344h12v14h-12zM249 372h12v14h-12zM271 372h12v14h-12zM249 400h12v14h-12zM271 428h12v14h-12zM249 540h12v14h-12zM271 596h12v14h-12zM356 602h12v14h-12zM312 686h12v14h-12zM356 686h12v14h-12zM312 714h12v14h-12zM334 742h12v14h-12zM356 742h12v14h-12zM312 770h12v14h-12zM334 770h12v14h-12zM312 798h12v14h-12zM312 826h12v14h-12zM334 854h12v14h-12zM419 472h12v14h-12zM397 500h12v14h-12zM419 556h12v14h-12zM397 612h12v14h-12zM397 640h12v14h-12z" fill="#f4d29c"></path><path d="M0 640h60V900h-60zM60 560h80V900h-80zM140 680h80V900h-80zM220 600h110V900h-110zM330 700h100V900h-100zM430 590h110V900h-110zM540 690h140V900h-140zM680 610h120V900h-120zM800 700h130V900h-130zM930 580h110V900h-110zM1040 680h130V900h-130zM1170 600h120V900h-120zM1290 690h80V900h-80zM1370 620h70V900h-70z" fill="#8f8389"></path><path d="M13 654h12v14h-12zM35 654h12v14h-12zM13 682h12v14h-12zM35 710h12v14h-12zM13 738h12v14h-12zM35 738h12v14h-12zM13 766h12v14h-12zM35 766h12v14h-12zM13 794h12v14h-12zM35 794h12v14h-12zM13 822h12v14h-12zM35 822h12v14h-12zM13 850h12v14h-12zM35 850h12v14h-12zM94 574h12v14h-12zM116 574h12v14h-12zM72 602h12v14h-12zM94 602h12v14h-12zM116 602h12v14h-12zM72 630h12v14h-12zM94 630h12v14h-12zM72 658h12v14h-12zM94 658h12v14h-12zM116 658h12v14h-12zM72 686h12v14h-12zM94 686h12v14h-12zM72 714h12v14h-12zM94 714h12v14h-12zM116 714h12v14h-12zM72 742h12v14h-12zM94 742h12v14h-12zM116 742h12v14h-12zM72 770h12v14h-12zM94 770h12v14h-12zM116 798h12v14h-12zM72 826h12v14h-12zM116 826h12v14h-12zM72 854h12v14h-12zM94 854h12v14h-12zM116 854h12v14h-12zM152 694h12v14h-12zM152 722h12v14h-12zM174 722h12v14h-12zM196 722h12v14h-12zM152 750h12v14h-12zM174 750h12v14h-12zM196 750h12v14h-12zM152 778h12v14h-12zM174 778h12v14h-12zM196 778h12v14h-12zM152 806h12v14h-12zM174 806h12v14h-12zM196 806h12v14h-12zM152 834h12v14h-12zM174 834h12v14h-12zM152 862h12v14h-12zM174 862h12v14h-12zM196 862h12v14h-12zM236 614h12v14h-12zM258 614h12v14h-12zM280 614h12v14h-12zM302 614h12v14h-12zM236 642h12v14h-12zM258 642h12v14h-12zM280 642h12v14h-12zM236 670h12v14h-12zM302 670h12v14h-12zM258 698h12v14h-12zM280 698h12v14h-12zM302 698h12v14h-12zM236 726h12v14h-12zM258 726h12v14h-12zM280 726h12v14h-12zM302 726h12v14h-12zM258 754h12v14h-12zM280 754h12v14h-12zM302 754h12v14h-12zM236 782h12v14h-12zM258 782h12v14h-12zM280 782h12v14h-12zM302 782h12v14h-12zM236 810h12v14h-12zM258 810h12v14h-12zM280 810h12v14h-12zM302 810h12v14h-12zM236 838h12v14h-12zM258 838h12v14h-12zM280 838h12v14h-12zM302 838h12v14h-12zM352 714h12v14h-12zM374 714h12v14h-12zM396 714h12v14h-12zM352 742h12v14h-12zM374 742h12v14h-12zM396 742h12v14h-12zM352 770h12v14h-12zM374 770h12v14h-12zM396 770h12v14h-12zM396 798h12v14h-12zM374 826h12v14h-12zM352 854h12v14h-12zM374 854h12v14h-12zM396 854h12v14h-12zM1410 662h12v14h-12zM1410 690h12v14h-12zM1410 746h12v14h-12zM1410 774h12v14h-12zM1410 802h12v14h-12zM1410 830h12v14h-12zM1410 858h12v14h-12z" fill="#7e7279"></path><path d="M35 682h12v14h-12zM13 710h12v14h-12zM72 574h12v14h-12zM116 630h12v14h-12zM116 686h12v14h-12zM116 770h12v14h-12zM72 798h12v14h-12zM94 798h12v14h-12zM94 826h12v14h-12zM174 694h12v14h-12zM196 694h12v14h-12zM196 834h12v14h-12zM302 642h12v14h-12zM258 670h12v14h-12zM280 670h12v14h-12zM236 698h12v14h-12zM236 754h12v14h-12zM352 798h12v14h-12zM374 798h12v14h-12zM352 826h12v14h-12zM396 826h12v14h-12zM1410 634h12v14h-12zM1410 718h12v14h-12z" fill="#f0c07a"></path>';
// 선 그림 (24×24)
const NX_I = {
  info: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.6-6 8-6s8 2 8 6', job: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 0 1 0 6.500M18 14.500c2.500.800 4 2.600 4 5.500',
  skill: 'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.200-5.400-2.900L6.600 20l1-6.200L3.200 9.500l6.100-.900z', work: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  co: 'M4 21V4h10v17M14 9h6v12M2 21h20M7 8h4M7 12h4M7 16h4M17 13h0M17 17h0', staff: 'M4 5h16v15H4zM9 5V3h6v2M12 13a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8 17c0-2 2-3 4-3s4 1 4 3',
  tr: 'M12 21v-9M12 12c0-4 3-6 8-6 0 4-3 6-8 6M12 14c0-3-2.500-5-7-5 0 3.500 2.500 5 7 5', room: 'M3 11l9-8 9 8M5 9.500V21h14V9.500M10 21v-6h4v6', money: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M7.500 9l2 6 2.500-6 2.500 6 2-6M7 12h10',
  mic: 'M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4M5 11a7 7 0 0 0 14 0M12 18v3', film: 'M3 9h18v11H3zM3 9l1.500-5 17 2.500L21 9M8 4.600L7 9M14 5.500L13 9', tv: 'M3 4h18v12H3zM9 20h6M12 16v4M9 9v1M15 9v1M9.500 12.500c1.500 1 3.500 1 5 0', doc: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  dict: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 21h16', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.5 16.5L21 21', menu: 'M4 6h16M4 12h16M4 18h16', plus: 'M12 5v14M5 12h14', go: 'M9 5l7 7-7 7', up: 'M6 15l6-6 6 6', dn: 'M6 9l6 6 6-6',
  call: 'M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2', date: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M12 18.500l-2.800-2.700a1.700 1.700 0 0 1 2.800-1.900 1.700 1.700 0 0 1 2.800 1.900z', move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3', set: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4',
};
// 회사 종류마다 탭 그림
const NX_CI = {
  label: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', music: NX_I.mic, vidol: NX_I.tv,
  mcn: 'M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M12 13.500V21M8 16a5.500 5.500 0 0 1 0-8M16 8a5.500 5.500 0 0 1 0 8M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14', video: NX_I.film, anime: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4M5 15l4 4',
  sf: 'M10.500 3.500a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15.500 15.500L21 21M10.500 8a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600M7.500 14c.8-1.500 5.200-1.500 6 0',
};
function nxSvg(d, c) { return `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ''}><path d="${d}"></path></svg>`; }
const NX_LOCK = '<svg viewBox="0 0 15 17" aria-label="고정"><path d="M4 8 V5 a3.500 3.500 0 0 1 7 0 V8" fill="none" stroke="#ffd15c" stroke-width="2.200"></path><rect x="1" y="7.500" width="13" height="9" rx="1.500" fill="#ffd15c"></rect><rect x="6.500" y="10.500" width="2" height="3.500" fill="#5a4310"></rect></svg>';
const NX_ROOF = {
  me: '<path d="M-14 72 L64 4 H936 L1014 72Z" fill="#b0694a"></path><path d="M34 30 H966 M12 50 H988" stroke="#94543a" stroke-width="3"></path><path d="M-14 72 L-4 62 H1004 L1014 72Z" fill="#6f4a3a"></path>',
  co: '<path d="M0 0 H1000 V72 H0Z" fill="#dca67a"></path><path d="M0 0 H1000 V7 H0Z" fill="#9c613f"></path><path d="M20 20 H112 V62 H20Z M126 20 H218 V62 H126Z M232 20 H324 V62 H232Z M676 20 H768 V62 H676Z M782 20 H874 V62 H782Z M888 20 H980 V62 H888Z" fill="#9c613f"></path><path d="M24 24 H108 V58 H24Z M130 24 H214 V58 H130Z M236 24 H320 V58 H236Z M680 24 H764 V58 H680Z M786 24 H870 V58 H786Z M892 24 H976 V58 H892Z" fill="#d8ae96"></path><path d="M24 24 H60 L40 58 H24Z M236 24 H280 L250 58 H236Z M786 24 H826 L806 58 H786Z" fill="#edc88e"></path>',
};

// 첫 화면에는 가운데 건물이 가려지지 않으므로 창문을 더 그린다 (NX_CITY에는 양쪽 끝에만 있다)
function nxWins(city) {
  return city.replace(/<path d="((?:M\d+ \d+h\d+V900h-\d+z)+)" fill="[^"]*"><\/path>/g, (m, d) => {
    const back = m.includes('#d79a78'), O = ['', '']; let k = back ? 3 : 8;
    for (const b of d.matchAll(/M(\d+) (\d+)h(\d+)V/g)) { const x = +b[1], y = +b[2], w = +b[3]; if (x < 330 || x > 1290) continue; const n = Math.floor((w - 14) / 22), x0 = x + (w - n * 22 + 10) / 2; for (let r = y + 14; r < (back ? 760 : 880); r += 28) for (let c = 0; c < n; c++) { k = (k * 73 + 41) % 1009; O[k % 4 ? 0 : 1] += `M${x0 + c * 22} ${r}h12v14h-12z`; } }
    return m + `<path d="${O[0]}" fill="${back ? '#c98863' : '#7e7279'}"></path><path d="${O[1]}" fill="${back ? '#f4d29c' : '#f0c07a'}"></path>`;
  });
}
// 하늘 · 건물 배경 (메인 화면 · v421: 첫 화면 · 태어나기 화면도)
function nxSky(id, c) { return `<svg class="nx-sky${c ? ' ' + c : ''}" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf9ec"></stop><stop offset=".45" stop-color="#efcdb4"></stop><stop offset=".8" stop-color="#d8a08a"></stop><stop offset="1" stop-color="#a98a8c"></stop></linearGradient></defs><rect width="1440" height="900" fill="url(#${id})"></rect>${c ? nxWins(NX_CITY) : NX_CITY}</svg>`; }
for (const q of ['title', 'birth']) { const el = document.getElementById(q + '-screen'); if (el && !el.querySelector('.nx-sky')) el.insertAdjacentHTML('afterbegin', nxSky('nx-sk-' + q, 'st')); }
// ───── 뼈대 ─────
function nxInit() {
  const el = $('#nx'); if (!el) return null;
  if (el._ok) return el;
  el._ok = 1; $('#game-screen').classList.add('nx-gs');
  el.innerHTML = nxSky('nx-sk')
    + `<div id="nx-stage" class="nx-stage"></div>`
    + `<header class="nx-top"><div class="nx-tabs" id="nx-tabs"></div><div class="nx-bar" id="nx-bar"></div><div class="nx-gob"><div class="nx-date" id="t-date"><b class="dt-y"></b><span class="nx-br"><i></i></span></div><button type="button" class="nx-run" id="btn-go">진행</button></div></header>`
    + `<nav class="nx-rail" id="nx-rail" aria-label="메뉴"></nav><section class="nx-panel hidden" id="nx-panel"></section><div id="nx-hint"></div>`;
  return el;
}
// 큰 화면에서는 글자까지 같이 커지고 작은 화면에서는 줄어든다. 뼈대 크기를 거꾸로 나눠 잡아 빈 띠가 없다. 휴대폰 폭은 배율 1
function nxFit() {
  const W = window.innerWidth, H = window.innerHeight, k = W <= NX_PHONE ? 1 : Math.max(NX_KMIN, Math.min(W / NX_W, H / NX_H)), el = $('#nx');
  if (el) { el.style.width = `${(W / k).toFixed(2)}px`; el.style.height = `${(H / k).toFixed(2)}px`; el.style.transform = k === 1 ? '' : `scale(${k.toFixed(4)})`; el.style.setProperty('--nxk', k.toFixed(4)); }
  document.documentElement.style.setProperty('--wk', W <= 1150 ? '1' : Math.max(1, k).toFixed(4)); // 창의 배율 (style.css — 작은 화면에서 창 글자까지 줄이지는 않는다)
  document.documentElement.style.setProperty('--g2k', W <= 1150 ? '1' : Math.min(W / 1600, H / 900).toFixed(4)); // 회사 창 (.g2w)의 배율
}
function nxPhone() { return window.innerWidth <= NX_PHONE; }
window.addEventListener('resize', nxFit); nxFit(); // 첫 화면에서 여는 창 (지난 인생들 · 백업)에도 배율이 있게
function nxPaint() { if (typeof chLoad !== 'function') return; chLoad(); if (CH.ok) document.querySelectorAll('#nx canvas.lv-chc').forEach(c => { if (c._k !== c.dataset.ch) { c._k = c.dataset.ch; chPaint(c); } }); }
function nxRender() {
  const s = S, el = s && nxInit(); if (!el) return;
  nxFit(); scLoad(); UI.nxa = [];
  if (UI.nxS !== s) Object.assign(UI, { nxS: s, side: 'me', np: nxPhone() ? null : age(s) < G2_APPLY_AGE ? 'info' : 'job', jo: null, rm: null, pk: null }); // 다른 인생을 열었다
  if (UI.side !== 'me' && !(coOn(s) && coT(s).f[UI.side])) { UI.side = 'me'; UI.np = nxPhone() ? null : 'job'; UI.rm = UI.pk = null; }
  if (UI.pk && (UI.side === 'me' || s.ended)) UI.pk = null;
  nxRole(s);
  el.className = `nx ${UI.side === 'me' ? 'nx-me' : 'nx-co'}${UI.pk ? ' nx-pk' : ''}${s.ended ? ' nx-end' : ''}`;
  for (const f of [nxTabs, nxBar, nxDate, nxRail, nxStage, nxPanel, nxHint]) { try { f(s); } catch (e) { console.error('화면 그리기 오류', f.name, e); (UI.drawErr = UI.drawErr || []).push(`${f.name}: ${e.message}`); } }
  nxPaint();
}
// 창들 (인간관계 등)이 보는 '지금 역할': 회사 화면이면 회사 대표, 아니면 펼친 직업 (없으면 첫 직업)
function nxRole(s) { const J = g2Jobs(s); UI.role = UI.side !== 'me' ? 'agency' : J.includes(UI.jo) ? UI.jo : J.find(x => x !== 'agency') || J[0] || 'none'; }
function nxAs(id, f) { const r = UI.role; UI.role = id; try { return f(); } finally { UI.role = r; } }

// ───── 값 ─────
// 짧은 돈 (탭): 1억부터는 억만. 물가 지수를 곱한다 (fmtWon과 같은 값)
function nxWon(v) { v = Math.round(v * PX); const a = Math.abs(v), g = v < 0 ? '-' : ''; return a >= 1e8 ? `${g}${Math.floor(a / 1e8).toLocaleString('ko-KR')}억` : a >= 1e4 ? `${g}${Math.floor(a / 1e4).toLocaleString('ko-KR')}만` : `${g}${a.toLocaleString('ko-KR')}원`; }
function nxSgn(v) { return `${v >= 0 ? '+' : '-'}${fmtWon(Math.abs(Math.round(v)))}`; }
function nxPlain(h) { return evPlain(String(h || '')).replace(/\u0005[^\u0006]*\u0006/g, '').replace(/[\u0001-\u0007]/g, '').trim(); }
// 이름 앞의 그림 글자를 뗀다 (새 화면은 선 그림과 글만)
function nxNm(t) { const m = /^[^\w가-힣「『(+]+\s+(.+)$/.exec(String(t || '')); return m ? m[1] : String(t || ''); }
function nxDot(n, c) { return n ? `<span class="nx-dot${c ? ' ' + c : ''}">${n}</span>` : ''; }
function nxRow(k, v, c, at) { return at ? `<button type="button" class="nx-row nx-rwb" ${at}><span>${k}</span><b${c ? ` class="${c}"` : ''}>${v}</b></button>` : `<div class="nx-row"><span>${k}</span><b${c ? ` class="${c}"` : ''}>${v}</b></div>`; }
function nxBr(v, c) { return `<span class="nx-br"><i${c ? ` class="${c}"` : ''} style="width:${U.clamp(Math.round(v), 0, 100)}%"></i></span>`; }
function nxImg(k) { return `style="background-image:url('img/${k}.webp')"`; }
// 사람 그림: 회사 · 사람 메뉴 · 방이 모두 같은 열쇠라 어디서 봐도 같은 얼굴
function nxChar(s, x, o) { return typeof liveChar !== 'function' ? '' : x.id === s.me ? g2Me(x, o) : liveChar('co/' + x.id, hashN('hue' + x.id) % 360, 'co/' + x.id, Object.assign({ sx: x.g === '여' ? 'f' : 'm' }, o)); }
function nxAgeK(a) { return a < 4 ? .42 : a < 8 ? .52 : a < 13 ? .66 : a < 17 ? .82 : a < 20 ? .93 : 1; } // 그림이 어른 몸 하나뿐이라 어릴 때는 작게

// ───── 위: 탭 · 작업바 · 날짜 ─────
function nxTabs(s) {
  const p = me(s), t = coOn(s) ? coT(s) : null, n = nxMeDots(s);
  const tab = (k, ic, t1, t2, v, d) => `<button type="button" class="nx-tab${UI.side === k ? ' nx-on' : ''}" data-nx="side:${k}"><span class="nx-ico">${ic}${nxDot(d)}</span><span class="nx-tx"><span class="nx-t1">${U.esc(t1)}</span><span class="nx-t2">${U.esc(t2)}</span></span><span class="nx-mn${v < 0 ? ' nx-mng' : ''}">${nxWon(v)}</span></button>`;
  let h = tab('me', `<span class="nx-face"><span class="nx-sp">${nxChar(s, p, { up: 2 })}</span></span>`, '나', p.name, s.money, n);
  if (t) for (const f of coFields(t)) h += tab(f, nxSvg(NX_CI[f] || NX_I.co), CO_FIELDS[f].n, coFName(t, f), coM(t, f), nxCoDots(s, t, f));
  // 회사 설립: 어른부터. 남의 회사 대표 · 세울 분야가 없을 때는 없다. 못 세우면 눌렀을 때 까닭
  if (!s.ended && (t ? !t.hire && coSubLeft(t).length : age(s) >= G2_CO_AGE)) {
    const w = t ? coSubWhy(s, t) : coFoundWhy(s);
    h += `<button type="button" class="nx-tab nx-add" aria-label="회사 설립" ${w ? `data-g2why="${U.esc(w)}"` : `data-cofound="${t ? 'sub' : 'new'}"`}>${nxSvg(NX_I.plus)}<span class="nx-tx">회사 설립</span></button>`;
  }
  h += shTakeTab(s); // v491: 내가 가장 많은 주주인 회사의 대표로 (shtop.js)
  // v436: 학교 설립 — 업계나 교직에서 15년을 일했으면 (schow.js)
  if (!s.ended && typeof soWhy === 'function' && schOn(s) && !soMine(s).length && soExpOk(s) && age(s) >= SO.age) { const w = soWhy(s); h += `<button type="button" class="nx-tab nx-add" aria-label="학교 설립" ${w ? `data-g2why="${U.esc(w)}"` : 'data-sonew="1"'}>${nxSvg(NX_I.plus)}<span class="nx-tx">학교 설립</span></button>`; }
  $('#nx-tabs').classList.toggle('nx-many', !!t && coFields(t).length > 3); // 탭이 다섯 개부터: 고른 탭만 넓게, 나머지는 회사 종류 · 돈 두 줄
  g2Set('#nx-tabs', h);
}
function nxBar(s) {
  const num = (k, v, o) => { o = o || {}; const b = `<small>${k}</small><b${o.c ? ` class="${o.c}"` : ''}>${v}</b>`, c = `nx-num${o.hid ? ' nx-hid' : ''}`; return o.at ? `<button type="button" class="${c}" ${o.at}>${b}</button>` : `<div class="${c}">${b}</div>`; };
  const ft = (n, d, at) => `<button type="button" class="nx-ft" aria-label="${n}" title="${n}" ${at}>${nxSvg(d)}</button>`;
  let h = '';
  if (UI.side === 'me') {
    const v = Math.round(s.stress), lm = s.lastMon || { inc: 0, exp: 0 }, net = Math.round((lm.inc || 0) - (lm.exp || 0));
    h += `<div class="nx-st"><span class="nx-bat"><span><i style="height:${Math.max(12, U.clamp(v, 0, 100))}%;background:${v >= 70 ? '#f0486e' : v >= 40 ? '#ffd15c' : '#4fdc98'}"></i></span></span><span class="nx-num"><small>스트레스</small><b>${v}</b></span></div>`
      + num('팬', fmtFans(totalFans(s)), { hid: 1 }) + num('인지도', U.esc(fameWord(s.fame || 0)), { hid: 1 }) + num('평판', U.esc(repWord(s.rep)), { hid: 1 }) + num('지난달', nxSgn(net).replace(/ 원$/, ''), { at: 'data-moneycard' });
  } else h += nxCoNums(s).map(([k, v, o]) => num(k, v, o)).join('');
  h += `<span class="nx-sps"></span><span class="nx-fts">${ft('백과사전', NX_I.dict, 'data-panel="career"')}${ft('검색', NX_I.find, 'data-panel="search"')}${ft('메뉴', NX_I.menu, 'data-panel="menu"')}</span>`
    + `<button type="button" class="nx-ft nx-more${UI.rm === 'more' ? ' nx-on' : ''}" aria-label="더 보기" data-nx="rm:more">${nxSvg(NX_I.menu)}</button>${UI.rm === 'more' ? `<div class="nx-menu nx-mm"><button type="button" data-panel="career"><span>백과사전</span></button><button type="button" data-panel="search"><span>검색</span></button><button type="button" data-panel="menu"><span>메뉴</span></button></div>` : ''}`;
  g2Set('#nx-bar', h);
}
function nxDate(s) {
  const el = $('#t-date'), m = calM(s) + 1; if (!el) return;
  el.querySelector('.dt-y').textContent = `${calY(s)}년 ${m}월`;
  const i = el.querySelector('i'); i.classList.toggle('reset', !UI.dateM || m < UI.dateM); i.style.width = `${(m / 12 * 100).toFixed(2)}%`; UI.dateM = m;
}

// ───── 왼쪽 메뉴 ─────
function nxRail(s) {
  const L = UI.side === 'me' ? [['info', '내 정보'], ['job', '직업', nxMeDots(s)], ['people', '사람', pplDot(s) ? '!' : 0], ['skill', '특기/재능'], ['work', '작품']] : nxCoRail(s);
  g2Set('#nx-rail', L.map(([k, n, d, ic]) => `<button type="button" class="nx-rb${UI.np === k ? ' nx-on' : ''}" data-nx="np:${k}">${nxSvg(NX_I[ic || k])}<span>${n}</span>${nxDot(d, d === '!' ? 'nx-mk' : '')}</button>`).join(''));
}
function nxPanel(s) {
  const el = $('#nx-panel'); if (!el) return;
  el.classList.toggle('hidden', !UI.np); $('#nx-stage').classList.toggle('nx-wide', !UI.np);
  if (!UI.np) { el._h = null; el.innerHTML = ''; return; }
  const F = UI.side === 'me' ? { info: nxPInfo, job: nxPJob, people: nxPPeople, skill: nxPSkill, work: nxPWork } : nxCoPanels(), f = F[UI.np]; if (!f) { UI.np = null; return nxPanel(s); }
  UI.g2acts = [];
  const [t, h] = f(s), k = UI.side + UI.np, b0 = el.querySelector('.nx-pb'), y = b0 && el._k === k ? b0.scrollTop : 0; el._k = k;
  g2Set('#nx-panel', `<div class="nx-ph"><span>${t}</span><button type="button" class="nx-x" aria-label="닫기" data-nx="np:">×</button></div><div class="nx-pb">${h}</div>`);
  const b = el.querySelector('.nx-pb'); if (b && b.scrollTop !== y) b.scrollTop = y;
}
function nxHint(s) { g2Set('#nx-hint', UI.pk ? `<div class="nx-hint"><span>${U.esc(nxPkT(s))}</span><button type="button" data-nx="pk:">취소</button></div>` : ''); }

// ───── 내 정보 ─────
function nxPInfo(s) {
  const p = me(s), sc = schoolLine(s), gf = TALENTS_SHOWN.filter(t => (p.tal[t.id] || 0) >= 70).map(t => t.n), R = [];
  const cos = nxAs(UI.role, () => g2Cos(s));
  let h = `<div class="nx-card nx-idc"><span class="nx-sp" style="height:${Math.round(250 * nxAgeK(age(s)))}px">${nxChar(s, p, Object.assign({ up: 2 }, cos))}</span><div><b>${U.esc(p.name)}</b><span>${age(s)}세</span><span class="nx-idj">${idLabel(s).split(' · ').map(x => `<span>${U.esc(x)}</span>`).join('')}</span></div></div>`;
  if (sc && sc[1]) R.push(nxRow('학교', U.esc(sc[1])));
  if (gf.length) R.push(nxRow('뛰어난 재능', U.esc(gf.join(' · '))));
  R.push(nxRow('팬', fmtFans(totalFans(s))), nxRow('인지도', U.esc(fameWord(s.fame || 0))), nxRow('평판', U.esc(repWord(s.rep))), nxRow('스트레스', `${Math.round(s.stress)} / 100`));
  if (s.preg) R.push(nxRow(pregMe(s) ? '임신 중' : `${U.esc((partner(s) || { name: '배우자' }).name)} 임신 중`, s.preg.left > 0 ? `${ymLater(s, s.preg.left)} 출산` : '곧 출산'));
  if (matPost(s)) R.push(nxRow('산후조리 중', `${matEndM(s)}월까지`));
  if (s.scandal && (s.scandal.resp || s.scandal.seen)) R.push(nxRow(U.esc(SC[s.scandal.id].n), s.scandal.resp ? '여론을 지켜보는 중' : '대응을 기다리는 중', 'nx-neg', 'data-trk="scandal"'));
  if (s.hiatus) R.push(nxRow('자숙', `${s.hiatus.left}개월 남음`, 'nx-neg', 'data-trk="hiatus"'));
  h += `<div>${R.join('')}</div><div class="nx-g3">${[['프로필', 'data-pftab="born"'], ['가족', 'data-pftab="fam"'], ['기록', 'data-pftab="rec"']].map(([n, at]) => `<button type="button" class="nx-bt nx-nt" ${at}>${n}</button>`).join('')}</div>`;
  return ['내 정보', h];
}

// ───── 직업 ─────
// 카드의 평가 하나 (기획 4절): 직업 창 정보 줄(c.info)에 있는 값을 그대로 쓴다
// 직업 카드 오른쪽 위의 평가 하나 (기획 v417~422 4절): 인기로 하는 일은 그 일로 모은 팬 (없으면 등급), 나머지는 아래 차례로 처음 있는 것
const NX_FANJ = ['idol', 'band', 'solo', 'player', 'dancer', 'actor', 'variety', 'model', 'voice'];
const NX_RATE = [['구독자', '구독자'], ['독자', '독자'], ['SNS 팔로워', '팔로워'], ['업무 평가', '업무 평가'], ['강의 평가', '강의 평가'], ['연구·작품 실적', '실적'], ['학년 말 평가', '평가'], ['호봉', ''], ['업계 평판', '평판'], ['평판', '평판']];
function nxRate(s, id) {
  const t = s.tracks[id], R = jobInfoRows(s, id), v = k => { const r = R.find(x => x[0] === k), x = r ? nxPlain(String(r[1])).split(/ \(| · /)[0].trim() : ''; return x && x !== '-' && !/아직|없/.test(x) ? x : ''; };
  if (id === 'agency') { const c = coOn(s) ? coT(s) : null; return c ? `평판 ${Math.round((c.f[coMainF(c)] || {}).rep || 0)}` : ''; }
  if (id === 'idol' && t.st === 'trainee') return t.rank ? `평가 ${t.rank}위` : '';
  if (typeof t.subs === 'number') return `구독자 ${fmtFans(t.subs)}`;
  if ((id === 'webtoon' || id === 'webnovel') && t.w && !v('독자')) return `독자 ${fmtFans(t.w.readers)}`;
  const gf = jobGroupFans(s, id), jf = Math.round((s.jf || {})[id] || 0), fan = gf != null ? gf : jf;
  if (NX_FANJ.includes(id)) return fan > 0 ? `팬 ${fmtFans(fan)}` : v('등급') || v('자리') || (gf != null ? `팬 ${fmtFans(0)}` : '');
  for (const [k, n] of NX_RATE) { const x = v(k); if (x) return n ? `${n} ${x}` : x; }
  return POP_JOBS.includes(id) && jf > 0 ? `팬 ${fmtFans(jf)}` : v('등급') || v('자리');
}
// 골라서 하는 일: L 줄들 · on 지금 할 수 있나 · sw 켜 두는 것이 있나 · n 켠 수 · need 켤 수 있는 수 (둘까지 켜는 직업만) · nw 새로 켤 수 있게 된 것
const NX_TWO = ['idol', 'solo', 'band', 'agency'];
function nxPicks(s, id) {
  const c = CAREERS[id], t = s.tracks[id]; let P = []; try { P = c.picks ? c.picks(s, t) || [] : []; } catch (e) { }
  const N = jobSlots(s, id), V = jobTasks(id).filter(x => !x.show || x.show(s)), on = !c.act ? true : jobForced(s, id) ? true : c.auto || V.length === 1 ? N > 0 : !!jobTask(s, id) && N > 0;
  const W = P.filter(a => a.sw), n = W.filter(a => a.on).length, need = NX_TWO.includes(id) && on ? Math.min(2, n + W.filter(a => !a.on && a.ok).length) : n;
  const old = (s.pickSig || {})[id], O = old != null ? new Set(old.split('|').map(x => x.replace(/:[01]$/, ''))) : null, M = (UI.pickNew || {})[id] || {}, last = (s.pickT || {})[id];
  const nw = a => on && !!a.ok && (a.sw ? !a.on && (!!M[a.t] || (!!O && !O.has(`${a.t}:1`))) : last == null || s.t - last >= 3);
  return { L: P, W, on, n, need, warn: n < need, nw, sw: W.length > 0 };
}
// 빨간 점: 내려 둔 창 · 새로 지원할 수 있는 곳 · 할 일 미정 · 빈 파트 · 새로 켤 수 있게 된 선택 활동
function nxPendJob(s) { if (!s.pending || !UI.minimized) return null; const p = s.pending; try { return evJobOf(s, p.id, p.d) || ''; } catch (e) { return ''; } }
function nxJobDots(s, id) {
  const c = CAREERS[id], t = s.tracks[id]; let n = nxPendJob(s) === id ? 1 : 0;
  n += aaFresh(s, id).length; if (c.act && jobSlots(s, id) && !jobTask(s, id)) n++;
  try { if (c.grpDot && c.grpDot(s, t)) n++; } catch (e) { }
  const P = nxPicks(s, id); return n + (P.sw ? P.L.filter(P.nw).length : P.L.some(P.nw) ? 1 : 0);
}
function nxNoJob(s) { return !g2Jobs(s).length; }
function nxMeDots(s) {
  let n = 0; const pj = nxPendJob(s), J = g2Jobs(s); for (const id of J) n += nxJobDots(s, id);
  if (pj != null && !J.includes(pj)) n++;
  if (!J.length) n += aaFresh(s, 'none').length;
  if (typeof meSchOpen === 'function' && meSchOpen(s) && !s.edu.app.ok) n++;
  return n;
}
function nxPendRow(s) { const p = s.pending, ev = EVENTS[p.id]; let t = ''; try { t = typeof ev.title === 'function' ? ev.title(s, p.d) : ev.title; } catch (e) { } return `<button type="button" class="nx-of" data-nx="ev:"><span class="nx-dot">!</span><span><b>${U.esc(nxPlain(t) || '선택 대기중')}</b><small>${U.esc(nxPlain(evCat(ev, s, p.d) || ''))}</small></span>${nxSvg(NX_I.go)}</button>`; }
function nxPJob(s) {
  const J = g2Jobs(s), pj = nxPendJob(s); let h = '';
  if (age(s) >= G2_APPLY_AGE && !s.ended) h += `<button type="button" class="nx-bt nx-go" data-panel="applyjob">구직활동</button>`;
  if (typeof meSchOpen === 'function' && meSchOpen(s) && !s.ended) { const a = s.edu.app; h += `<div class="nx-card"><button type="button" class="nx-of nx-pln" data-panel="hsapp">${a.ok ? '' : '<span class="nx-dot">!</span>'}<span><b>고등학교 지원서</b><small>${a.ok ? '냈다' : meSchL(a).length ? `${meSchL(a).length}곳 적음` : '아직 비어 있음'} · 11월 입시</small></span>${nxSvg(NX_I.go)}</button></div>`; }
  if (pj != null && !J.includes(pj)) h += `<div class="nx-card">${nxPendRow(s)}</div>`;
  const W = s.queue.map(q => waitLine(s, q)).filter(Boolean); if (W.length) h += `<div class="nx-card nx-wl">${W.map(w => nxRow(U.esc(w), '결과 대기 중')).join('')}</div>`;
  const ms = typeof meSchNow === 'function' ? meSchNow(s) : null, sl = schoolLine(s);
  if (ms) h += nxCardB({ bg: 'bg/classroom', n: ms.sc.n, r: `${ms.g}학년`, L: [[ms.D.d.n, sl ? sl[1] : '']], dot: J.length || s.ended ? 0 : aaFresh(s, 'none').length, at: s.ended ? '' : 'data-job="school" data-jt="sch"' });
  for (const id of J) h += nxJobCard(s, id);
  if (!J.length && !ms) { const nj = noJobLabel(s); if (nj) { const n = aaList(s, 'none').filter(a => applyOKNow(s, a)).length, f = aaFresh(s, 'none').length; h += nxCardB({ bg: nj[1] === '학생' ? 'bg/classroom' : 'sc/street', n: nj[1], r: '', dot: f, L: [['지원할 수 있는 곳', `${n}곳`]], at: s.ended ? '' : 'data-job="none"' }); } else h += `<div class="nx-none">아직 할 수 있는 일이 없다</div>`; }
  return ['직업', h];
}
// 그림 있는 카드 하나 (누르면 창)
function nxCardB(o) { return `<div class="nx-card"><button type="button" class="nx-jh" ${o.at}><span class="nx-pic" ${nxImg(o.bg)}></span>${nxDot(o.dot)}<span class="nx-jt"><b><span>${U.esc(o.n)}</span><span>${U.esc(o.r || '')}</span></b>${(o.L || []).map(([a, b]) => `<span class="nx-jl"><span>${U.esc(a)}</span><span>${U.esc(b)}</span></span>`).join('')}</span>${nxSvg(NX_I.go, 'nx-cv')}</button></div>`; }
function nxJobCard(s, id) {
  const c = CAREERS[id], t = s.tracks[id], open = UI.jo === id, P = nxPicks(s, id), N = g2Now(s, id), d = nxJobDots(s, id), L = [], lk = s.ended;
  const task = c.act ? jobTask(s, id) : null, V = c.act ? jobTasks(id).filter(x => !x.show || x.show(s)) : [], forced = c.act ? jobForced(s, id) : 0, many = !!c.act && !c.auto && !forced && V.length > 1;
  if (N[0]) L.push(`<span class="nx-jl"><span>${U.esc(N[0].k)}</span><span>${U.esc(N[0].big)}</span></span>`);
  else { const o = jobFacts(s, id).find(r => r[0] === '소속'); if (o && id !== 'agency') L.push(`<span class="nx-jl"><span>소속</span><span>${U.esc(o[1])}</span></span>`); }
  if (c.act && !jobSlots(s, id)) L.push('<span class="nx-jl nx-neg"><span>일정</span><span>빈 칸이 없어 쉰다</span></span>');
  else if (c.act && !task) L.push('<span class="nx-jl nx-neg"><span>할 일</span><span>미정</span></span>');
  if (P.sw) L.push(`<span class="nx-jl"><span>선택 활동${P.warn && !open ? '<i class="nx-exi">!</i>' : ''}</span><span>${U.esc(P.W.filter(a => a.on).map(a => nxNm(a.t)).join(' · ') || '없음')}</span></span>`);
  let h = `<div class="nx-card${open ? ' nx-op' : ''}"><button type="button" class="nx-jh" data-nx="jo:${id}" aria-expanded="${open}"><span class="nx-pic" ${nxImg(nxScene(s, id))}></span>${nxDot(d)}<span class="nx-jt"><b><span>${U.esc(jobName(id))}</span><span>${U.esc(nxRate(s, id))}</span></b>${L.join('')}</span>${nxSvg(open ? NX_I.up : NX_I.dn, 'nx-cv')}</button>`;
  if (!open) return h + '</div>';
  h += '<div class="nx-jo">';
  if (nxPendJob(s) === id) h += nxPendRow(s);
  const F = aaFresh(s, id); if (F.length && !lk) h += `<button type="button" class="nx-of" data-job="${id}" data-jt="apply"><span class="nx-dot">${F.length}</span><span><b>${U.esc(F[0].n)}${F.length > 1 ? ` 외 ${F.length - 1}곳` : ''}</b><small>새로 지원할 수 있다</small></span>${nxSvg(NX_I.go)}</button>`;
  const G = UI.g2acts, act = (a, o) => { const i = G.push({ a, role: id, n: nxNm(a.t), nq: 1 }) - 1, off = lk || !a.ok, sub = nxPlain(off && a.why ? a.why : [a.price ? (typeof a.price === 'number' ? fmtWon(a.price) : a.price) : '', a.eff ? effTxt(a) : '', a.h || '', a.note || ''].filter(Boolean).join(' · ')); return `<button type="button" class="nx-wy${o.on ? ' nx-on' : ''}${off ? ' nx-off' : ''}" data-g2a="${i}"${o.sw ? ` aria-pressed="${!!o.on}"` : ''}>${o.dot ? '<span class="nx-dot nx-dt">!</span>' : ''}<span><b>${U.esc(nxNm(a.t))}</b>${sub ? `<small>${U.esc(sub)}</small>` : ''}</span>${o.sw ? '<i class="nx-tg"></i>' : nxSvg(NX_I.go)}</button>`; };
  const hd = (n, r) => `<div class="nx-wt"><span>${n}</span><span>${r || ''}</span></div>`;
  if (many) h += hd('할 일') + V.map(x => { const on = !!task && task.id === x.id; return act({ t: x.n, eff: x.eff, ok: jobSlots(s, id) > 0 || on, why: '일정에 빈 칸이 없다', run: s => { s.jobDo = s.jobDo || {}; if (on) { delete s.jobDo[id]; return `${josa(x.n, '을를')} 그만했다.`; } s.jobDo[id] = x.id; return ''; } }, { sw: 1, on }); }).join('');
  if (P.L.length) {
    const nw = {}; P.L.forEach((a, i) => { nw[i] = P.nw(a); }); if (!lk) pickNewMark(s, id, P.L); // 펼치면 본 것으로 친다 (메뉴를 닫을 때까지 점은 남는다 — UI.pickNew)
    h += hd(`선택 활동${P.warn ? '<i class="nx-exi">!</i>' : ''}`, P.sw && NX_TWO.includes(id) ? `${P.n} / 2` : '') + P.L.map((a, i) => act(Object.assign({}, pickWrap(id, a), P.on ? {} : { ok: false, why: '일정에 이 일을 넣어야 할 수 있다' }), { sw: a.sw, on: a.sw && a.on, dot: nw[i] })).join('');
  }
  const A = []; try { if (!lk && c.grpNeed && c.grpNeed(s, t)) A.push(`<button type="button" class="nx-wy" data-job="${id}" data-jt="grp">${c.grpDot && c.grpDot(s, t) ? '<span class="nx-dot nx-dt">!</span>' : ''}<span><b>${U.esc(nxNm(c.grpActsH || '할 수 있는 일'))}</b></span>${nxSvg(NX_I.go)}</button>`); } catch (e) { }
  try { for (const a of c.actions ? c.actions(s, t) : []) if (a && !a.danger) A.push(act(a, {})); } catch (e) { }
  if (A.length) h += hd('할 수 있는 일') + A.join('');
  const R = jobFacts(s, id).filter(r => !(id === 'agency' && r[0] === '소속')); if (N[1]) R.unshift([N[1].k, N[1].big]);
  if (R.length) h += `<div class="nx-jr">${R.map(([k, v]) => nxRow(U.esc(k), U.esc(v))).join('')}</div>`;
  const T = jobTabD(s, id).tabs.filter(x => x[0] !== 'act'); if (!lk) h += `<div class="nx-jb">${T.map(([k, n]) => `<button type="button" class="nx-bt nx-nt" data-job="${id}" data-jt="${k}">${U.esc(nxNm(n))}</button>`).join('')}</div>`;
  return h + '</div></div>';
}

// ───── 사람 ─────
const NX_PPL = 14;
function nxPPeople(s) {
  const L = people(s, n => (n.rel !== '업계' || coMine(s, n)) && !n.hidden), G = n => PPL_TOP.findIndex(x => x[0] === pplTop(n)), M = nearMap(s);
  L.sort((a, b) => (pplTop(b) === 'fam') - (pplTop(a) === 'fam') || (pplTop(a) === 'fam' ? REL_ORDER.indexOf(a.rel) - REL_ORDER.indexOf(b.rel) : 0) || b.aff - a.aff || G(a) - G(b));
  const card = n => {
    const dt = canDate(s, n), kid = n.rel === '자녀', off = dt && calledThisHalf(s, n), par = isParent(n), tg = nearTag(s, n, M);
    const bt = kid ? `<button type="button" class="nx-mv" data-kid="${n.id}">${nxSvg(NX_I.info)}능력</button>` : dt ? `<button type="button" class="nx-mv${off ? ' nx-off' : ''}" data-npc="${n.id}" data-op="date"${off || s.ended ? ' disabled' : ''}>${nxSvg(NX_I.date)}데이트</button>` : '';
    return `<div class="nx-card nx-pc nx-ps${bt ? '' : ' nx-pc0'}"><span class="nx-sp" style="height:${Math.round(190 * nxAgeK(pAge(s, n)))}px">${nxChar(s, n)}</span><button type="button" class="nx-nf" data-pinfo="${n.id}"><b>${U.esc(par ? n.rel : n.name)}</b><small>${U.esc(par ? n.name : `${n.rel} · ${n.job}`)}</small><small>친밀도 ${Math.round(n.aff)}${tg ? ` · ${tg}` : ''}</small>${nxBr(n.aff)}</button>${bt}</div>`;
  };
  return ['사람', (s.ended ? '' : `<button type="button" class="nx-bt nx-nt" data-panel="people">인간관계 모두 보기</button>`) + (L.length ? L.slice(0, NX_PPL).map(card).join('') : '<div class="nx-none">아직 가까운 사람이 없다</div>')];
}

// ───── 특기/재능 (박스 둘: 위 특기 · 아래 재능) ─────
function nxPSkill(s) {
  const p = me(s), ks = learnedSkills(p).sort((a, b) => p.sk[b].lv - p.sk[a].lv), P0 = s.skPrev || null, drop = ks.some(k => !SK_FREE.includes(k)); if (!drop) UI.skDrop = false;
  const row = k => { const x = p.sk[k], L = lvi(p, k), was = P0 ? P0[k] : undefined, d = was == null ? 0 : L - was, ls = skLoseTag(s, p, k), dec = s.t - x.last > 6; return `<div><div class="nx-kr"><span>${U.esc(SKILLS[k].n)}${typeof meSchM === 'function' && meSchM(s, k) ? ' <small>학교 수업</small>' : ''}${ls ? ` <small class="nx-neg">${ls}</small>` : ''}</span><b>${d > 0 ? `<i class="nx-pos">+${d}</i> ` : P0 && was == null ? '<i class="nx-pos">새로</i> ' : ''}${L}레벨${dec ? '<i class="nx-neg">↓</i>' : ''}</b></div>${nxBr(x.lv)}${UI.skDrop && !SK_FREE.includes(k) ? `<button type="button" class="nx-drop" data-skdrop="${k}">그만두기</button>` : ''}</div>`; };
  let h = `<div class="nx-bx"><div class="nx-bh">특기</div>${ks.length ? `<div class="nx-b1">${ks.map(row).join('')}</div>` : '<div class="nx-none">아직 배운 특기가 없다</div>'}${drop && !s.ended ? `<button type="button" class="nx-drop nx-dm" data-nx="skd:">${UI.skDrop ? '그만두기 닫기' : '특기 그만두기'}</button>` : ''}</div>`;
  const T = talSorted(p); h += `<div class="nx-bx"><div class="nx-bh">재능</div><div class="nx-b2" style="grid-template-rows:repeat(${Math.ceil(T.length / 2)},auto)">${T.map(t => `<div><div class="nx-kr"><span>${t.n} <small>${talentWord(p.tal[t.id])}</small></span><b>${p.tal[t.id]}</b></div>${nxBr(p.tal[t.id], 'nx-au')}</div>`).join('')}</div></div>`;
  return ['특기/재능', h];
}

// ───── 작품 ─────
function nxPWork(s) {
  const tv = s.trendTV || {}, up = upcomingWorks(s), sec = (n, b) => b ? `<div class="nx-bx"><div class="nx-bh">${n}</div><div class="nx-b0">${b}</div></div>` : '';
  let h = sec('요즘 유행', [['음악', s.trend], ['드라마', tv.drama], ['예능', tv.show], ['인터넷 방송', tv.yt]].map(([k, v]) => nxRow(k, U.esc(v || '-'))).join(''));
  h += sec('맡은 작품', s.projects.map((w, i) => { const T = WORK_TYPES[w.type]; return nxRow(U.esc(T.n), U.esc(nxPlain(T.status(s, w))), '', `data-trk="w:${i}"`); }).join('') + ((s.brands || []).length ? nxRow('광고 모델', U.esc(s.brands.map(x => BRAND_BY[x.id].n).join(' · ')), '', 'data-trk="brands"') : ''));
  h += sec('공개 예정', up.map(w => `<div class="nx-wk"><b>「${U.esc(w.title)}」</b><small>${U.esc(nxPlain(w.what))}</small><small>${U.esc(w.when)}</small></div>`).join(''));
  const W = []; for (let i = s.works.length - 1; i >= 0 && W.length < 12; i--) { const w = s.works[i], b = `<span><b>「${U.esc(w.title)}」</b><small>${w.y}년 · ${U.esc(w.type)}</small></span><b>${U.esc(g2WkNote(w) || '')}</b>`; W.push(w.card ? `<button type="button" class="nx-wk nx-wkb" data-song="${i}">${b}</button>` : `<div class="nx-wk nx-wkb">${b}</div>`); }
  h += sec('나온 작품', W.join('')); if (W.length) h += `<button type="button" class="nx-bt nx-nt" data-pftab="rec">기록 모두 보기</button>`;
  return ['작품', h];
}

// ───── 가운데: '나'의 집 건물 ─────
// 일정 칸 · 직업 카드의 장면 그림
const NX_JBG = { agency: 'sc/meeting', prof: 'bg/classroom', tutor: 'bg/classroom', composer: 'sc/studio', lyricist: 'sc/studio', producer: 'sc/studio', voice: 'sc/studio', director: 'sc/meeting', editor: 'sc/meeting', adir: 'sc/meeting', animator: 'sc/meeting' };
const NX_KBG = { study: 'bg/classroom', edu: 'bg/classroom', compose: 'sc/studio', lyric: 'sc/studio', keyboard: 'sc/jamroom', guitar: 'sc/jamroom', bass: 'sc/jamroom', drum: 'sc/jamroom', piano: 'st/solohall', violin: 'st/solohall', vocal: 'sc/practice', rap: 'sc/practice', dance: 'sc/practice', acting: 'sc/practice', variety: 'sc/practice', script: 'bg/classroom', jp: 'bg/classroom', en: 'bg/classroom', scout: 'sc/meeting', biz: 'sc/meeting', pers: 'sc/meeting', direct: 'sc/studio', edit: 'sc/studio' };
function nxHome(s) { return 'bg/' + homeBgKey(s); }
function nxScene(s, id) { const k = nxAs(id, () => g2SceneKey(s)); return /^bg\/(?!classroom)/.test(k) && NX_JBG[id] ? NX_JBG[id] : k; }
function nxActBg(s, sl) { const a = actInfo(sl.act); return a.skill ? NX_KBG[a.skill] || nxHome(s) : sl.act === 'play' || sl.act === 'job' ? 'sc/street' : sl.act === 'proj' ? 'sc/van' : nxHome(s); }
// 그 직업 방에 함께 있는 사람: 밴드 · 그룹의 실제 멤버
function nxMates(s, id) {
  const t = s.tracks[id];
  try {
    if (id === 'band' && t.b) return bandMembers(s, t).slice(0, 4).map(x => nxChar(s, x, { inst: liveInst(partN((t.b.part || {})[x.id])) }));
    if (id === 'idol' && t.g) return idMem(s, t).slice(0, 4).map(x => nxChar(s, x, { cos: t.promo > 0 ? '' : 'practice' }));
  } catch (e) { }
  return [];
}
function nxWho(c, k) { return `<span class="nx-who"${k && k !== 1 ? ` style="height:${Math.round(k * 100)}%"` : ''}>${c}</span>`; }
function nxRoomH(o) {
  return `<div class="nx-rm${o.cls || ''}" style="grid-column:span ${o.w || 1}"><button type="button" class="nx-rp" ${o.at || 'tabindex="-1"'} aria-label="${U.esc(o.n)}"><span class="nx-pic" ${o.bg ? nxImg(o.bg) : ''}></span><span class="nx-ppl${o.tight ? ' nx-tight' : ''}">${o.ppl.join('')}</span><span class="nx-lb"${o.ls ? ` style="${o.ls}"` : ''}>${o.lock ? NX_LOCK : ''}<span>${U.esc(o.n)}</span></span>${o.band ? `<span class="nx-mb"><b>${U.esc(o.band)}</b><small>${U.esc(o.eff || '')}</small></span>` : ''}${o.dot ? '<span class="nx-dot nx-al">!</span>' : ''}</button>${o.menu ? `<div class="nx-menu${o.mc || ''}">${o.menu}</div>` : ''}</div>`;
}
function nxMi(n, at, o) { o = o || {}; return `<button type="button" class="${o.on ? 'nx-hot' : ''}"${o.off ? ' disabled' : ''} ${at}><span>${U.esc(n)}</span>${o.dot ? '<span class="nx-dot">!</span>' : `<small>${U.esc(o.s || '')}</small>`}</button>`; }
function nxStage(s) {
  if (UI.side !== 'me') return nxCoStage(s);
  const p = me(s), ak = nxAgeK(age(s)), G = []; // 같은 까닭으로 묶인 이웃 칸은 한 방으로
  s.slots.forEach((sl, i) => { const g = G[G.length - 1]; if (g && sl.lock && g.sl.lock === sl.lock && g.sl.act === sl.act) g.w++; else G.push({ sl, i, w: 1 }); });
  const effs = E => typeof E === 'string' ? nxPlain(E) : (E || []).map(([n, v]) => v ? `${n} ${v}` : n).join('  ').replace(/<[^>]*>/g, '');
  const rooms = G.map(({ sl, i, w }, gi) => {
    const a = actInfo(sl.act), fj = fixedJob(sl) || (sl.act.startsWith('c_') && CAREERS[sl.act.slice(2)] ? sl.act.slice(2) : null), o = { w, ppl: [], n: a.n }, mk = 'm' + i, meC = c => nxWho(g2Me(p, Object.assign({ up: 2 }, c)), ak);
    if (fj && trackOn(s, fj)) {
      const x = jobTask(s, fj), M = nxMates(s, fj), h = Math.floor(M.length / 2), cos = nxAs(fj, () => g2Cos(s)); if (fj === 'agency' && !cos.cos) cos.cos = 'mature';
      return nxRoomH(Object.assign(o, { n: jobName(fj), lock: !!sl.lock, bg: nxScene(s, fj), ppl: M.slice(0, h).map(c => nxWho(c)).concat(meC(cos), M.slice(h).map(c => nxWho(c))), tight: M.length > 1, band: x ? x.n : '', eff: x ? effs(x.eff) : '', at: `data-nx="toj:${fj}"` }));
    }
    if (sl.lock) return nxRoomH(Object.assign(o, { lock: 1, bg: nxActBg(s, sl), ppl: [meC()], band: lockWhy(s, sl.lock) || a.n, eff: '', at: s.army ? 'data-trk="army"' : s.ill && sl.lock === 'sick' ? 'data-trk="ill"' : '' }));
    const les = a.les && lesOK(p, a.skill, 2), tw = a.skill && skCapNear(p, a.skill), ll = lesLv(sl), pay = v => fmtWon(lesCost(p, a.skill, v) * 1e4).replace(/ 원$/, '');
    if (les && !lesOK(p, a.skill, 1)) sl.lesLv = 2; if (les && sl.lesson) sl.payer = !graduated(s) && familyCanPay(s, i) ? 'family' : 'me'; // 레슨비를 가족이 내줄 수 있으면 처음부터 가족으로
    let m = ''; if (UI.rm === mk) m = nxMi('일정 바꾸기', `data-pick="${i}"`) + (les ? nxMi(a.les.n, `data-nx="les:${i}"`, { on: sl.lesson, s: sl.lesson ? '다니는 중' : '' }) + (sl.lesson ? nxMi('일반 학원', `data-leslv="${i}" data-v="1"`, { on: ll === 1, off: !lesOK(p, a.skill, 1), s: `월 ${pay(1)}` }) + nxMi('명문 학원', `data-leslv="${i}" data-v="2"`, { on: ll === 2, s: `월 ${pay(2)}` }) : '') : '');
    const poor = les && sl.lesson && sl.payer !== 'family' && s.money < lesCost(p, a.skill, ll) * 1e4;
    return nxRoomH(Object.assign(o, { n: a.skill ? `${SKILLS[a.skill].n} ${lvi(p, a.skill)}레벨` : a.n, bg: nxActBg(s, sl), ppl: [meC(a.skill ? { cos: ['dance', 'act', 'vocal', 'rap', 'model'].includes(a.skill) ? 'practice' : '', inst: BAND_PARTS.some(b => b[0] === a.skill) ? liveInst(partN(a.skill)) : '' } : null)],
      band: a.skill ? `${a.n}${les && sl.lesson ? ` · ${ll === 2 ? '명문' : '일반'} 학원` : ''}` : effs(a.eff), eff: poor ? '학원비가 모자라다' : !a.skill ? '' : tw ? '더 이상 잘 오르지 않는다' : effs(a.eff), at: s.ended ? '' : `data-nx="rm:${mk}"`, menu: m, mc: gi === G.length - 1 && gi ? ' nx-rt' : '' }));
  });
  // 집: 같이 사는 식구
  const F = []; { const sp = partner(s); if (isSpouse(sp)) F.push(sp); for (const k of homeKids(s)) F.push(k); if (withParents(s)) for (const x of [mom(s), dad(s)]) if (x && x.alive) F.push(x); }
  const ego = typeof commNow === 'function' && age(s) >= 7, hd = LIFE_Q.some(([k]) => !!ltDot(s, k)), nn = s.slots.length;
  const hm = UI.rm === 'home' ? [['equip', '장비'], ['subs', '지속 관리'], ['home', '이사 · 대출']].map(([k, n]) => { const lk = ltLock(s, k); return nxMi(n, lk ? '' : `data-lifesec="${k}"`, { off: lk, dot: !!ltDot(s, k), s: lk ? '아직' : '' }); }).join('') + (ego ? nxMi('에고서칭', 'data-commnow') : '') + nxMi('기타', 'data-lifesec="etc"', { dot: !!ltDot(s, 'etc') }) : '';
  const home = nxRoomH({ w: Math.max(1, nn), n: '집', bg: nxHome(s), ppl: [nxWho(g2Me(p, { up: 2 }), ak)].concat(F.slice(0, 6).map(x => nxWho(nxChar(s, x), nxAgeK(pAge(s, x))))), band: '생활', eff: s.preg ? (s.preg.left > 0 ? `${ymLater(s, s.preg.left)} 출산 예정` : '곧 출산') : '장비 · 지속 관리', at: s.ended ? '' : 'data-nx="rm:home"', menu: hm, dot: hd });
  // 줄 아래 한 줄: 밀려난 일정 · 어린 시절 경고
  const ov = (s.slotOver || []).filter(e => !e.dflt), kb = typeof kidBusy === 'function' && kidBusy(s);
  const note = kb ? (!s.wandered && (s.busyM || 0) >= WANDER_WARN ? '마음이 지쳐 간다 · 놀기나 쉬기를 한 칸 넣자' : '놀 틈이 없다') : ov.length ? `밀려난 일정: ${ov.map(e => actInfo(e.act).n).join(' · ')}` : '';
  const fl = (n, h, k) => `<div class="nx-fl"><div class="nx-fn">${n}</div><div class="nx-cells" style="--n:${k}">${h}</div></div>`;
  g2Set('#nx-stage', `<div class="nx-roof"><svg viewBox="0 0 1000 72" preserveAspectRatio="none" aria-hidden="true">${NX_ROOF.me}</svg><div class="nx-sign">${U.esc(p.name)}</div></div><div class="nx-bld">${nn ? fl('일정', rooms.join(''), nn) + (s.ill && !s.slots.some(x => x.lock === 'sick') ? `<div class="nx-note"><button type="button" data-trk="ill">${U.esc(s.ill.n)} · ${s.ill.wander ? '끝날 때까지' : '회복까지'} ${s.ill.left}개월</button></div>` : '') + (note ? `<div class="nx-note">${U.esc(note)}</div>` : '') + fl('언제든', home, nn) : fl('집', home, 1)}</div><div class="nx-gnd"></div>`);
}
// ───── 회사 ─────
// 회사마다 탭 하나 (UI.side = 분야). 건물은 그 회사가 든 사옥. 규칙 · 데이터는 company.js '사옥 · 방' 블록 그대로 (coBldView · coRoomActs · coRoomMgmt · coBuildList · coSeatTargets)
//   방을 누르면 그 방에서 할 일 메뉴 (UI.rm) · 빈 방을 누르면 '방' 메뉴 · 카드의 '옮기기'와 '방' 메뉴의 '짓기'는 갈 수 있는 자리만 밝힌다 (UI.pk)
const NX_THIRD = { music: '아티스트', vidol: '아티스트', label: '아티스트', mcn: '크리에이터', video: '작품', anime: '작품', sf: '의뢰' }, NX_TIC = { music: 'mic', vidol: 'mic', label: 'mic', mcn: 'tv', video: 'film', anime: 'film', sf: 'doc' };
// 팀 색 24가지와 처음 색을 주는 차례 (서로 멀리 떨어진 색부터)
const NX_PAL = '#e8616e #f08a5d #f3b04f #f2d35f #c9d15c #8fc866 #55b97f #3fb5a3 #56c2d6 #5aa6e0 #5f86d8 #7d7fd6 #a37bd4 #c878c8 #e87fb0 #c98a6b #a5764f #8a7f78 #8e3b46 #a85a24 #4f6b35 #1f6f68 #2f4b7c #4a4340'.split(' ');
const NX_PALO = [6, 2, 14, 9, 13, 0, 7, 16, 3, 22, 1, 20, 12, 8, 18, 4, 10, 15, 21, 5, 19, 11, 17, 23];
// 방 그림: [그림, 덧붙이는 모양]. 사무실은 한 그림을 세 가지로 잘라 쓴다 (v422: 사무실 · 대표실 · 로비 제 그림)
const NX_RBG = { lobby: ['sc/lobby', 'transform:scale(1.16);transform-origin:0 45%', ''], ceo: ['sc/ceo'], meet: ['sc/meeting', 'transform:scaleX(-1)'], work: ['sc/studio'], edit: ['sc/studio', 'transform:scaleX(-1)'], game: ['sc/studio'], lab: ['sc/lab', 'transform:scale(1.18);transform-origin:0 45%', ''], wait: ['sc/waiting'], prac: ['sc/practice'], dance: ['sc/practice', 'transform:scaleX(-1)'], vocal: ['sc/practice', 'transform:scale(1.33);transform-origin:20% 60%', ''], show: ['sc/auditorium'], band: ['sc/jamroom'] };
//   두 칸부터는 덜 당긴다 (셋째 값). 방 짓기 카드(w 0)는 그림이 제 칸을 넘으면 글을 가리니 당기지 않는다. 크기는 늘 방을 덮게 두고 transform으로 당긴다 — background-size를 높이로 주면 넓은 방에서 그림이 옆으로 되풀이된다
const NX_OBG = ['transform:translateX(-8%) scale(-1.16,1.16)', 'transform:scale(1.4);transform-origin:0 50%', 'transform:scale(1.4);transform-origin:100% 40%'], NX_OBW = ['transform:translateX(-7.5%) scale(-1.15,1.15);background-position:50% 62%', 'transform:translateX(7.5%) scale(1.15);background-position:50% 62%'];
function nxRbg(k, i, w) { i = i || 0; const b = k === 'office' ? ['sc/office', NX_OBG[i % 3], w === 0 ? '' : NX_OBW[i % 2]] : NX_RBG[k] || NX_RBG.prac; return `style="background-image:url('img/${b[0]}.webp');${((w === 0 || w > 1) && b[2] != null ? b[2] : b[1]) || ''}"`; }
// 바탕색에 맞춰 글자는 검정이나 흰색
function nxInk(h) { const l = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)), L = .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; return 1.05 / (L + .05) > (L + .05) / .072 ? '#ffffff' : '#2f2724'; }
// 팀 방의 색 (R.col — 플레이어가 고른다). 처음 색은 그 그룹의 다른 팀 방과 겹치지 않게 한 번 정해 적어 둔다
function nxCols(t) { const L = []; for (const b of coBlds(t)) { const B = coBldB(t, b); if (B) for (const R of B.rooms) if (R.k === 'office' && R.team) L.push(R); } const used = new Set(L.map(R => R.col).filter(Boolean)); for (const R of L) if (!R.col) { R.col = NX_PAL[NX_PALO.find(i => !used.has(NX_PAL[i])) ?? NX_PALO[L.indexOf(R) % 24]]; used.add(R.col); } }
function nxPaintR(R) { return R && R.k === 'office' && R.team && R.col ? `background:${R.col};color:${nxInk(R.col)}` : ''; }
function nxCoRO(s, t, f) { return !!coCeo(t, f) || coAway(s) || !!s.ended; } // 보기만 하는 회사 (CEO가 맡음 · 군 복무 · 교사)
// 그 회사의 이번 달 일 (같이 쓰는 사옥이면 이름이 든 회사로, 모르면 사옥 주인 회사로)
function nxTodo(s, t, f) {
  const D = g2CeoData(s), b = coBld(t, f), fs = coBldFs(t, b);
  return D.todo.map((x, i) => ({ x, i })).filter(({ x }) => { if (x.b !== b) return false; if (fs.length < 2) return true; const g = x.gid && coGroup(s, x.gid), w = g ? coGF(g) : fs.find(y => x.n.includes(coFName(t, y)) || x.n.startsWith(CO_FIELDS[y].n)); return w ? w === f : f === b; });
}
function nxPendF(s, t) { if (nxPendJob(s) !== 'agency') return null; const d = s.pending.d || {}; return d.f && t.f[d.f] ? d.f : coMainF(t); }
function nxCoDots(s, t, f) { return nxTodo(s, t, f).length + (nxPendF(s, t) === f ? 1 : 0); }
function nxThirdN(s, t, f) { return f === 'mcn' ? `${(t.crs || []).length}명` : f === 'video' ? `${(t.vw || []).length + (t.vdone || []).length}편` : f === 'anime' ? `${(t.aw || []).length + (t.adone || []).length}편` : f === 'sf' ? `${sfQs(s, SFK).length}건` : `${t.groups.filter(g => coGF(g) === f).length}팀`; }
function nxCoNet(t, f) { return Object.entries((t.f[f] || {}).lastL || {}).reduce((a, [k, v]) => a + (CO_CAP_IO.includes(k) ? 0 : v), 0); }
function nxCoNums(s) { const t = coT(s), f = UI.side; return [['회사 평판', `${Math.round(t.f[f].rep)}`, { hid: 1 }], [NX_THIRD[f], nxThirdN(s, t, f), { hid: 1 }], ['스태프', `${coStaffOfF(s, f).length}명`, { hid: 1 }], ['지난달', nxSgn(nxCoNet(t, f)).replace(/ 원$/, ''), { at: 'data-nx="np:money"' }]]; }
function nxCoRail(s) { const t = coT(s), f = UI.side; return [['co', '회사', nxTodo(s, t, f).length], ['staff', '스태프', nxPendF(s, t) === f ? 1 : 0]].concat(coTrFields(t).includes(f) ? [['tr', '연습생']] : [], [['third', NX_THIRD[f], 0, NX_TIC[f]], ['room', '방'], ['money', '돈']]); }
function nxCoPanels() { return { co: nxPCo, staff: nxPStaff, tr: nxPTr, third: nxPThird, room: nxPRoom, money: nxPMoney }; }

// 할 일 한 줄 (회사 창 actRow 모양의 a) → 누르면 하는 단추. 고를 것이 여럿이면 줄도 여럿 (첫째는 하기, 나머지는 자동 켜기 같은 것)
function nxReg(x, t, why, at) { return UI.nxa.push(Object.assign({ x, t, why: why || '' }, at)) - 1; }
function nxActL(a, at) {
  const n = nxNm(a.t);
  if (!a.opts) return [{ i: nxReg(a, n, a.why, at), n, a, ok: !!a.ok, why: a.why, sw: !!a.sw, on: !!a.on, now: !!a.now, danger: a.danger }];
  return a.opts.filter(o => !o.sel).map((o, k) => { const au = /^🔁/.test(o.btn || ''), n1 = k === 0 || /^하기$/.test(o.btn || '') ? n : `${n} · ${au ? '자동' : nxNm(o.btn)}`; return { i: nxReg(o, n1, o.why || a.why, at), n: n1, a: k ? {} : a, ok: !!o.ok, why: o.why || a.why, sw: au, on: au && !!o.on, now: k === 0 && !!a.now }; });
}
function nxWy(r) { const sub = nxPlain(!r.ok && r.why ? r.why : r.a.sub != null ? r.a.sub : [r.a.price, r.a.eff, g2ActShort(r.a.h)].filter(x => typeof x === 'string' && x).join(' · ')); return `<button type="button" class="nx-wy${r.ok ? '' : ' nx-off'}${r.sw && r.on ? ' nx-on' : ''}" data-nx="cra:${r.i}">${r.now ? '<span class="nx-dot nx-dt">!</span>' : ''}<span><b>${U.esc(r.n)}</b>${sub ? `<small>${U.esc(sub)}</small>` : ''}</span>${r.sw ? '<i class="nx-tg"></i>' : nxSvg(NX_I.go)}</button>`; }
function nxWys(A) { const L = A.filter(Boolean).flatMap(a => nxActL(a)); return L.length ? `<div class="nx-card nx-wyc">${L.map(nxWy).join('')}</div>` : ''; }
function nxActDo(i) {
  const c = (UI.nxa || [])[i], s = S; if (!c || !s || s.ended) return;
  if (s.pending) { UI.minimized = false; showEvent(); return; }
  if (coAway(s)) { toast(s.army ? '군 복무 중이라 회사 일을 할 수 없다' : '교사로 일하는 동안에는 회사를 직접 운영할 수 없다'); return; }
  const a = c.x; if (!a.ok) { toast(nxPlain(c.why) || '지금은 할 수 없다'); return; }
  UI.rm = null;
  if (a.ui) { if (c.rid) g2RoomOpen(c.b, c.rid); a.ui(); return; }
  const go = () => {
    const L0 = S.log[S.log.length - 1], p0 = S.pending;
    CH_RAND = 0; const r = a.run(S); UI.actUnc = CH_RAND > 0;
    applyLocks(S); if (S.pending && S.pending !== p0) UI.minimized = false;
    if (r) addLog(S, r, 'ev');
    actAuto(S); save(S); UI.ceoD = null; actDone(L0, c.t);
    if (!S.pending && !S.ended && !UI.overlay) { const L = logsAfter(S, L0); if (L.length) ctoastShow({ title: c.t, L, all: true }); }
  };
  if (a.confirm) askConfirm(a.confirm, go); else { go(); nxRender(); }
}

// ───── 회사 · 돈 ─────
function nxPCo(s) {
  const t = coT(s), f = UI.side, F = t.f[f], b = coBld(t, f), V = g2CeoData(s).V[b], C = coCeo(t, f), ro = nxCoRO(s, t, f), W = nxTodo(s, t, f), tabs = coTabs(t, f), T = k => tabs.some(x => x[0] === k);
  let h = nxPendF(s, t) === f ? `<div class="nx-card">${nxPendRow(s)}</div>` : '';
  h += `<div class="nx-card"><span class="nx-pic" style="height:104px;background-image:url('img/sc/lobby.webp');background-position:50% 30%"></span><div class="nx-cot"><b>${U.esc(coFName(t, f))}</b><span>${U.esc(`${TIER_N[F.tier]} ${CO_TYPE_N[f]}`)}</span></div></div>`;
  if (W.length) h += `<div class="nx-card nx-wyc"><div class="nx-wt"><span>이번 달 회사 일</span><span>${W.length}건</span></div>${W.map(({ x, i }) => `<button type="button" class="nx-wy" data-nx="todo:${i}"><span><b>${U.esc(nxNm(x.n))}</b><small>${U.esc(x.at)}</small></span>${nxSvg(NX_I.go)}</button>`).join('')}</div>`;
  h += `<div>${[nxRow('회사 평판', `${Math.round(F.rep)}`), C ? nxRow('CEO', U.esc(ceoName(s, t, f))) : '', nxRow('입지', U.esc(REGION_BY[coLocR(s, t)].n)), V ? nxRow('사옥', `${V.sizeN} ${V.fl}층`) + nxRow('빈 방', `${V.free}칸`) + nxRow('매달 임대료', fmtWon(V.rent)) + nxRow('매달 방 유지비', fmtWon(V.up)) : ''].join('')}</div>`;
  const B = []; if (!t.hire && !s.ended) B.push(['회사 이름', `data-coren="${f}"`], ['사옥 이름', `data-bldren="${b}"`]);
  if (!t.hire && !ro && !coCeo(t, b)) B.push(['사옥 이사', `data-nx="cra:${nxReg({ ok: true, run: s => { fireEvent(s, 'co_bld_move', { b }); return ''; } }, '사옥 이사')}"`]);
  for (const [k, n] of [['sh', '주주'], ['res', `연구${coRsDot(s, t, f) ? '<i class="rdot in"></i>' : ''}`], ['ceo', t.hire ? '내 계약' : 'CEO'], ['dv', '본부'], ['edu', '스태프 교육'], ['auto', '자동']]) if (T(k)) B.push([n, `data-nx="cot:${k}"`]);
  B.push(['회사 정보', 'data-nx="cot:home"']); if (coIsGrp(t)) B.push(['그룹 전체', 'data-panel="group"']);
  return ['회사', h + `<div class="nx-g3">${B.map(([n, at]) => `<button type="button" class="nx-bt nx-nt" ${at}>${n}</button>`).join('')}</div>`];
}
function nxPMoney(s) {
  const t = coT(s), f = UI.side, F = t.f[f], L = Object.entries(F.lastL || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1]), main = f === coMainF(t);
  return ['돈', (main && !t.hire && !s.ended ? nxWys(coMoneyActs(s, t)) : coIsGrp(t) ? '<button type="button" class="nx-bt nx-nt" data-panel="group">그룹 창에서 출자 · 배당</button>' : '')
    + `<div>${nxRow((F.money || 0) < 0 ? '빚' : '자본금', fmtWon(Math.abs(F.money || 0)), (F.money || 0) < 0 ? 'nx-neg' : '')}${nxRow('매달 꼭 나가는 돈', fmtWon(coFixed(s, t, f)))}</div>`
    + `<div><b class="nx-lh">지난달</b>${L.length ? L.map(([k, v]) => nxRow(U.esc(k), nxSgn(v).replace(/ 원$/, ''), v > 0 ? 'nx-pos' : 'nx-neg')).join('') : '<div class="nx-none">아직 없음</div>'}</div><button type="button" class="nx-bt nx-nt" data-nx="cot:fin">재정 모두 보기</button>`];
}

// ───── 스태프 · 연습생 · 아티스트 카드 ─────
// 사람 카드: 이름을 누르면 사람 정보 · 이름줄은 지금 방 (팀 방이면 팀 색 — 누르면 색 고르기) · 오른쪽은 옮기기
function nxPcard(s, t, x, o) {
  const R = o.R, on = UI.pk && UI.pk.key === o.key, col = nxPaintR(R), at = o.st != null ? o.st : R ? coRoomName(t, o.b, R) + (R.k === 'lobby' ? ' · 임시 자리' : '') : o.key ? '자리 없음' : '';
  const sd = [o.mg ? `<button type="button" class="nx-mv" ${o.mg}>${nxSvg(NX_I.set)}관리</button>` : '', o.key && !o.ro ? `<button type="button" class="nx-mv${on ? ' nx-on' : ''}" data-nx="mv:${o.key}">${nxSvg(NX_I.move)}${on ? '고르는 중' : '옮기기'}</button>` : ''].filter(Boolean);
  return `<div class="nx-card nx-pc${sd.length ? '' : ' nx-pc0'}"><span class="nx-sp">${nxChar(s, x, o.ch)}</span><button type="button" class="nx-nf" ${o.at || `data-pinfo="${x.id}"`}><b>${U.esc(o.n || x.name)}</b><small>${U.esc(o.job)}</small>${o.k ? `<small>${U.esc(o.k[0])} ${o.k[1]}</small>${nxBr(o.k[1])}` : o.s2 ? `<small>${U.esc(o.s2)}</small>` : ''}</button>${at ? `<${col && !o.ro ? `button type="button" data-nx="pal:${R.id}"` : 'span'} class="nx-bd${col ? '' : R && R.k !== 'lobby' || o.busy ? ' nx-v' : ' nx-n'}" style="${col}">${U.esc(at)}</${col && !o.ro ? 'button' : 'span'}>` : ''}${sd.length ? `<span class="nx-mvs">${sd.join('')}</span>` : ''}</div>`;
}
const NX_CARDS = 40;
function nxPStaff(s) {
  const t = coT(s), f = UI.side, b = coBld(t, f), ro = nxCoRO(s, t, f), L = coStaffOfF(s, f), pd = nxPendF(s, t) === f, ord = x => x.co.hdv ? -1 : CO_TEAM_ORD.indexOf(coTeamOf(x.co.job)), H = new Set();
  for (const j of CO_TEAM_ORD) if ((CO_NEW_JOBS[f] || []).includes(j)) for (const y of coTms(s, t, f, j)) if (y.H) H.add(y.H.id);
  let h = pd ? `<div class="nx-card">${nxPendRow(s)}</div>` : '';
  if (!ro) h += `<button type="button" class="nx-bt nx-go" data-nx="hl:1" aria-expanded="${!!UI.hl}">채용</button>${UI.hl ? nxWys(coStaffActs(s, t, f).map(a => a.who ? Object.assign({}, a, { t: `${CO_JOBS[a.job]} 바꾸기`, opts: a.opts.slice(0, 1) }) : /뽑기$/.test(a.t) ? a : Object.assign({}, a, { t: `${a.t} 뽑기`, h: '' }))) : ''}`;
  h += L.slice().sort((a, c) => ord(a) - ord(c) || (H.has(c.id) ? 1 : 0) - (H.has(a.id) ? 1 : 0)).slice(0, NX_CARDS).map(x => {
    const k = coStKs(x).slice().sort((a, c) => lv(x, c) - lv(x, a))[0], R = x.co.hdv ? null : coRoomById(t, b, coSeatOf(x));
    return nxPcard(s, t, x, { b, R, key: x.co.hdv ? '' : 'p:' + x.id, ro, ch: { cos: 'mature' }, job: coStaffN(x) + (H.has(x.id) ? ' · 팀장' : ''), k: k ? [SKILLS[k].n, lvi(x, k)] : null });
  }).join('');
  return [`스태프 ${L.length}명`, h + `<button type="button" class="nx-bt nx-nt" data-nx="cot:staff">스태프 관리</button>`];
}
function nxPTr(s) {
  const t = coT(s), f = UI.side, b = coBld(t, f), ro = nxCoRO(s, t, f), L = coTrainees(s, null, f);
  return [`연습생 ${L.length}명`, (ro ? '' : nxWys([coAudAct(s, t, f, false)].concat(coTrActs(s, t, f)))) + L.slice(0, NX_CARDS).map(x => { const k = coTopSk(x); return nxPcard(s, t, x, { b, R: coRoomById(t, b, coSeatOf(x)), key: 'p:' + x.id, ro, ch: { cos: 'practice' }, job: `${coKindN(x.co.kind)} · ${pAge(s, x)}세${x.co.worry ? ' · 고민 중' : ''}`, k: k ? [SKILLS[k].n, lvi(x, k)] : null }); }).join('') + `<button type="button" class="nx-bt nx-nt" data-nx="cot:tr">연습생 관리</button>`];
}
function nxGrpSt(s, g) { return g.proj ? '프로젝트 그룹' : coCbBusy(s, g) ? (!g.debuted && !(g.rel > s.t) && !(g.alb && g.alb.five) ? '데뷔 준비 중' : coAlbStage(s, g)) : g.promo > 0 ? `앨범 활동 · ${g.promo}개월 남음` : g.debuted ? '쉬는 중' : '데뷔 준비 중'; }
function nxGrpCos(g) { return (typeof CH_COS !== 'undefined' && CH_COS[g.sig]) || ''; }
function nxPThird(s) {
  const t = coT(s), f = UI.side, b = coBld(t, f), ro = nxCoRO(s, t, f), n = NX_THIRD[f], none = '<div class="nx-none">아직 없음</div>'; let h = '';
  if (f === 'mcn') { const L = coCrs(s).slice().sort((a, c) => c.yt.subs - a.yt.subs); h = (ro ? '' : nxWys(coCrActs(s, t))) + (L.map(x => nxPcard(s, t, x, { n: mcnCrName(x), job: x.name, s2: `구독자 ${fmtFans(x.yt.subs)}`, st: x.co.left > 0 ? `계약 ${x.co.left}개월 남음` : '' })).join('') || none) + '<button type="button" class="nx-bt nx-nt" data-nx="cot:cr">크리에이터 관리</button>'; return [`${n} ${L.length}명`, h]; }
  if (f === 'video' || f === 'anime') {
    const an = f === 'anime', W = (an ? t.aw : t.vw) || [], D = ((an ? t.adone : t.vdone) || []).slice().reverse(), K = an ? A_KIND : V_KIND, ST = an ? A_STAGE : V_STAGE, tb = an ? 'aw' : 'vw', w = (an ? coAWhy : coVWhy)(s, t);
    h = (ro ? '' : nxWys([{ t: an ? '애니 기획' : '작품 기획', ok: !w, why: w, sub: '', run: s => { fireEvent(s, an ? 'co_aplan' : 'co_vplan', {}); return ''; } }]))
      + (W.length ? `<div class="nx-bx"><div class="nx-bh">만드는 중</div><div class="nx-b0">${W.map(p => `<span class="nx-wk"><b>「${U.esc(p.title)}」</b><small>${U.esc(`${(K[p.kind] || {}).n || ''} · ${ST[p.stage]}${p.stage === 'shelf' ? '' : ` · ${coPjRelN(p, K)}`}`)}</small></span>`).join('')}</div></div>` : '')
      + (D.length ? `<div class="nx-bx"><div class="nx-bh">만든 작품</div><div class="nx-b0">${D.slice(0, 12).map(p => `<span class="nx-wk"><b>「${U.esc(p.title)}」</b><small>${U.esc([`${p.y}년`, (K[p.kind] || {}).n, p.res].filter(Boolean).join(' · '))}</small></span>`).join('')}</div></div>` : '') + (W.length || D.length ? '' : none);
    return [`${n} ${W.length + D.length}편`, h + `<button type="button" class="nx-bt nx-nt" data-nx="cot:${tb}">작품 관리</button>`];
  }
  if (f === 'sf') { const Q = sfQs(s, SFK).slice().sort((a, c) => a.due - c.due); return [`${n} ${Q.length}건`, (Q.length ? `<div class="nx-bx"><div class="nx-b0">${Q.map(q => `<span class="nx-wk"><b>${U.esc(hfCoN(q.k))}</b><small>${U.esc(sfSeatN(q))}</small></span>`).join('')}</div></div>` : none) + '<button type="button" class="nx-bt nx-nt" data-nx="cot:sf">의뢰 관리</button>']; }
  const G = t.groups.filter(g => coGF(g) === f), myB = ownCo(s, 'band') && f === ownCoF(s, 'band') ? s.tracks.band : null, A = ro ? [] : f === 'label' ? lbTabActs(s, t).filter(a => a && !a.who) : f === 'music' ? [coProjAct(s, t)] : [];
  h = nxWys(A);
  if (myB && myB.b) h += nxPcard(s, t, me(s), { at: 'data-nx="grp:mine"', n: myB.b.name, job: '내 밴드', s2: `팬 ${fmtFans(myB.b.f || 0)}`, mg: 'data-nx="grp:mine"' });
  h += G.map(g => { const x = coP(s, g.members)[0]; return x ? nxPcard(s, t, x, { at: `data-nx="grp:${g.id}"`, n: g.name, job: `${g.lf ? lbKindN(g) : coKindN(g.kind)}${g.members.length > 1 ? ` · ${coP(s, g.members).length}명` : ''}`, s2: g.kind === 'vt' ? `구독자 ${fmtFans(coVSubs(s, g))}` : `팬 ${fmtFans(coGFans(g))}`, st: nxGrpSt(s, g), busy: coCbBusy(s, g) || g.promo > 0, b, R: null, key: g.lf || g.proj ? '' : 'g:' + g.id, ro, ch: { cos: nxGrpCos(g) }, mg: `data-nx="grp:${g.id}"` }) : ''; }).join('');
  return [`${n} ${G.length + (myB ? 1 : 0)}팀`, h + (G.length || myB ? '' : none) + (t.past.some(x => coGF(x) === f) ? '<button type="button" class="nx-bt nx-nt" data-nx="grp:past">지난 아티스트</button>' : '')];
}

// ───── 방 짓기 ─────
function nxPRoom(s) {
  const t = coT(s), f = UI.side, b = coBld(t, f), B = coBldB(t, b), ro = nxCoRO(s, t, f) || !!coCeo(t, b), w = UI.bw || 1, V = g2CeoData(s).V[b];
  if (!B) return ['방', '<div class="nx-none">사옥이 없다</div>'];
  let h = `<div>${nxRow('빈 방', `${V.free}칸`)}${nxRow('자본금', fmtWon(coM(t, b)))}</div>`;
  if (ro) return ['방', h];
  h += `<div class="nx-seg">${[1, 2, 3].map(n => `<button type="button" class="${n === w ? 'nx-on' : ''}" data-nx="bw:${n}">${n}칸</button>`).join('')}</div>`;
  h += coBuildList(s, t, b, w).filter(o => o.k !== 'lobby').map(o => {
    const on = UI.pk && UI.pk.kind === 'room' && UI.pk.k === o.k, eff = nxPlain(o.eff);
    return `<div class="nx-card nx-rk${on ? ' nx-op' : ''}${o.ok ? '' : ' nx-dm0'}"><span class="nx-pic" ${nxRbg(o.k, 0, 0)}></span><div><span><b>${U.esc(o.n)}</b><small>${fmtWon(o.price)}${o.sp ? '~' : ''} · 매달 ${fmtWon(o.up)}</small><small>${U.esc([o.sz, eff].filter(Boolean).join(' · '))}</small></span><button type="button" class="nx-bt nx-nt${o.ok ? '' : ' nx-off'}" data-nx="bk:${o.k}" ${o.ok ? '' : `data-w="${U.esc(o.why)}"`}>${on ? '고르는 중' : '짓기'}</button></div></div>`;
  }).join('');
  return ['방 짓기', h];
}
function nxPkT(s) { const p = UI.pk; if (!p) return ''; if (p.kind === 'room') return `${coRK(p.k).n} 지을 곳`; const u = coUnitByKey(s, p.key); return u ? `${coUnitName(u)} 자리` : ''; }
// 그 빈 칸이 들어가게 방을 놓을 자리 (없으면 -1)
function nxSpot(B, fl, x, w) { for (let a = x; a > x - w; a--) if (a >= 0 && coCellsFree(B, fl, a, w)) return a; return -1; }

// ───── 사옥 ─────
const NX_EMP = '<span class="nx-emp"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 176 H300 V200 H0Z" fill="#5a534e"></path><path d="M40 30 H108 V104 H40Z M192 30 H260 V104 H192Z" fill="#8a837b"></path><path d="M74 30 V104 M226 30 V104 M40 67 H108 M192 67 H260" stroke="#6a635d" stroke-width="4"></path><path d="M132 178 L150 124 H160 L178 178 M139 158 H171 M144 142 H166" stroke="#4a4440" stroke-width="5" fill="none"></path><path d="M212 178 V150 H252 V178Z M52 178 V158 H80 V178Z" fill="#a5764f"></path><path d="M212 160 H252 M52 166 H80" stroke="#8a5f3e" stroke-width="3"></path></svg></span>';
// 방에 서는 사람들: 자리에 앉은 스태프 · 연습생은 이름표, 그룹은 가운데 사람 위에 그룹 이름. 방 너비에 들어가는 만큼만 세우고 남으면 +N
function nxRoomPpl(s, V, R, w, meIn, own) {
  const P = [], nm = n => `<span class="nx-nm"><span>${U.esc(n)}</span></span>`; let tight = false;
  if (meIn) P.push([g2Me(me(s), { cos: 'mature' }), own ? '나' : '']);
  for (const u of R.units) {
    if (u.grp) { const M = coP(s, u.u.members), c = nxGrpCos(u.u); if (M.length > 2) tight = true; M.forEach((x, i) => P.push([nxChar(s, x, { cos: c }), own && i === Math.floor((M.length - 1) / 2) ? u.u.name : ''])); }
    else { const c = u.u.co || {}; P.push([nxChar(s, u.u, { cos: c.job ? 'mature' : c.kind === 'cr' ? '' : 'practice' }), own ? u.u.name : '']); }
  }
  const ph = nxPhone(), fh = ph ? 132 : (570 - 14 * (V.fl - 1)) / V.fl, cw = fh * (V.fl > 4 ? .54 : .6) * .49, W = (ph ? 165 : 224) * w + 12 * (w - 1) - 16, step = tight ? Math.max(10, cw - 26) : cw + 2, fit = Math.max(1, Math.floor((W - (tight ? 26 : 0)) / step)), n = Math.min(P.length, fit), nmOK = tight || n * 58 <= W, sp = !tight && nmOK && n > 1 && P.some(x => x[1]); // 이름표가 겹치지 않게 사람 사이를 벌린다
  return { ppl: P.slice(0, n).map(([c, m]) => `<span class="nx-who">${c}${m && nmOK ? nm(m) : ''}</span>`), more: P.length - n, tight, sp };
}
function nxRoomMenu(s, t, f, b, R, ro) {
  const at = { b, rid: R.id };
  if (UI.pal === R.id && R.team && !ro) return `<div class="nx-pt">${U.esc(coTeamN(t, b, R.team, R.tf, R))} 색</div><div class="nx-pl">${NX_PAL.map(c => `<button type="button" class="${R.col === c ? 'nx-on' : ''}" style="background:${c}" aria-label="${c}" data-nx="col:${R.id},${c}"></button>`).join('')}</div>`;
  let A = []; try { A = coRoomActs(s, t, b, R) || []; } catch (e) { console.error('방 할 일 오류', R.k, e); }
  // 대표가 꾸준히 하는 일 (선택 활동)은 '나' 화면의 직업 카드에서만 켜고 끈다
  let L = (ro ? [] : A.filter(a => !a.sw && !a.wid)).concat(ro || coCeo(t, b) ? [] : g2MgmtRows(s, t, b, R)).flatMap(a => nxActL(a, at)); L.sort((x, y) => (y.now ? 1 : 0) - (x.now ? 1 : 0) || (y.ok ? 1 : 0) - (x.ok ? 1 : 0)); // 지금 할 일 → 할 수 있는 일 → 아직 못 하는 일
  const sub = r => { const x = r.sw ? (r.on ? '켜짐' : '꺼짐') : String(r.a.sub != null ? r.a.sub : g2ActShort(r.a.h)).split(' · ').find(z => z.length <= 12) || ''; return nxPlain(x); };
  let h = L.map(r => `<button type="button" class="${r.now ? 'nx-hot' : ''}${r.ok ? '' : ' nx-mo'}" data-nx="cra:${r.i}"><span>${U.esc(r.n)}</span><small>${U.esc(r.ok ? sub(r) : g2WhyShort(r.why))}</small></button>`).join('');
  if (R.team && R.k === 'office' && !ro) h += nxMi('팀 색', `data-nx="pal:${R.id}"`);
  if (!ro && coRoomCap(R)) h += nxMi('인원 추가', `data-nx="br:${R.id}"`);
  return h;
}
function nxCoStage(s) {
  const t = coT(s), f = UI.side, b = coBld(t, f); UI.bld = b;
  const D = g2CeoData(s), V = D.V[b], B = coBldB(t, b); nxCols(t);
  if (!V) { g2Set('#nx-stage', ''); return; }
  const ro = nxCoRO(s, t, f), rob = ro || !!coCeo(t, b), pk = UI.pk, m = coMainF(t), RM = Object.fromEntries(V.rooms.map(R => [R.id, R])), meR = b === m && !coAway(s) ? V.rooms.find(R => R.k === 'ceo') || V.rooms.find(R => R.k === 'lobby') : null;
  const u = pk && pk.kind === 'who' ? coUnitByKey(s, pk.key) : null; if (pk && pk.kind === 'who' && !u) UI.pk = null;
  const T = u ? Object.fromEntries(coSeatTargets(s, t, u).map(o => [o.R.id, o])) : null, multi = V.fs.length > 1; let of = 0, h = '';
  for (let fl = V.fl - 1; fl >= 0; fl--) {
    let c = '';
    for (let x = 0; x < CO_BLD_W; x++) {
      const id = V.grid[fl][x], up = V.fl > 1 && fl < V.fl / 2 ? ' nx-up' : '';
      if (!id) {
        const can = pk && pk.kind === 'room' && nxSpot(B, fl, x, pk.w) >= 0;
        c += `<div class="nx-rm${pk ? (can ? ' nx-can' : ' nx-dim') : ''}"><button type="button" class="nx-rp" aria-label="빈 방" ${can ? `data-nx="put:${fl},${x}"` : pk || rob ? 'tabindex="-1"' : 'data-nx="opn:room"'}>${NX_EMP}${pk || rob ? '' : '<span class="nx-plus">방 짓기</span>'}${can ? '<span class="nx-fit">여기에 짓기</span>' : ''}</button></div>`; continue;
      }
      const RV = RM[id]; if (!RV || RV.x !== x) continue;
      const R = B.rooms.find(z => z.id === id), uf = RV.units.map(z => coUnitF(t, z.u)), oth = multi && (R.tf && (R.team || R.k === 'lab') ? R.tf !== f : uf.length > 0 && uf.every(z => z !== f)) ? ((R.team || R.k === 'lab') && R.tf) || uf[0] : null;
      const o = T && T[id], fit = o && o.ok ? (R.k === 'lobby' ? '임시 자리' : `빈자리 ${o.cap - o.n}명`) : '', P = nxRoomPpl(s, V, RV, RV.w, !!meR && meR.id === id, !oth), open = UI.rm === id && !pk && !oth;
      const mn = open ? nxRoomMenu(s, t, f, b, R, ro) : '', hot = D.hot[id] && !pk && !oth && !ro, nm = oth ? `${coFName(t, oth)} ${coRK(R.k).n}` : R.team ? coTeamN(t, b, R.team, multi ? null : R.tf, R) : RV.name;
      c += `<div class="nx-rm${pk ? (fit ? ' nx-can' : ' nx-dim') : oth ? ' nx-oth' : ''}" style="grid-column:span ${RV.w}"><button type="button" class="nx-rp" aria-label="${U.esc(nm)}" ${fit ? `data-nx="seat:${id}"` : pk ? 'tabindex="-1"' : oth ? `data-nx="side:${oth}"` : `data-nx="rm:${id}"`}><span class="nx-pic" ${nxRbg(R.k, R.k === 'office' ? of++ : 0, RV.w)}></span><span class="nx-ppl${P.tight ? ' nx-tight' : P.sp ? ' nx-spc' : ''}">${P.ppl.join('')}</span><span class="nx-lb" style="${oth ? '' : nxPaintR(R)}"><span>${U.esc(nm)}</span></span>${P.more > 0 ? `<span class="nx-moren">+${P.more}명</span>` : ''}${hot ? '<span class="nx-dot nx-al">!</span>' : ''}${fit ? `<span class="nx-fit">${fit}</span>` : ''}</button>${mn ? `<div class="nx-menu${up}${x + RV.w > 2 ? ' nx-rt' : ''}${UI.pal === id ? ' nx-pw' : ''}">${mn}</div>` : ''}</div>`;
    }
    h += `<div class="nx-fl"><div class="nx-fn">${fl + 1}F</div><div class="nx-cells">${c}</div></div>`;
  }
  g2Set('#nx-stage', `<div class="nx-roof"><svg viewBox="0 0 1000 72" preserveAspectRatio="none" aria-hidden="true">${NX_ROOF.co}</svg><div class="nx-sign">${U.esc((t.bldN && t.bldN[b]) || coFName(t, f))}</div></div><div class="nx-bld${V.fl > 4 ? ' nx-low' : ''}">${h}</div><div class="nx-gnd"></div>`);
}
// 회사 쪽 누르기 (main_z의 처리기가 넘긴다)
function nxCoClick(k, v, el) {
  const s = S; if (!coOn(s)) return false;
  const t = coT(s), f = UI.side, b = UI.side === 'me' ? null : coBld(t, f), no = () => { if (!coAway(s)) return false; toast(s.army ? '군 복무 중이라 회사 일을 할 수 없다' : '교사로 일하는 동안에는 회사를 직접 운영할 수 없다'); return true; };
  if (k === 'cra') { nxActDo(+v); return true; }
  if (k === 'opn') { nxSet({ np: v, rm: null, pal: null }); return true; }
  if (k === 'cot') { UI.coF = f; UI.coTab = v; UI.coGrp = null; UI.rm = null; openPanel('company'); return true; }
  if (k === 'grp') { UI.coF = f; UI.coTab = 'grp'; UI.coGrp = v; openPanel('company'); return true; }
  if (k === 'todo') { const x = g2CeoData(s).todo[+v]; if (!x) return true; if (x.gid) { UI.coF = coGF(coGroup(s, x.gid)); UI.coTab = 'grp'; UI.coGrp = x.gid; openPanel('company'); } else if (x.build) nxSet({ np: 'room' }); else if (x.rid && x.br) g2RoomOpen(x.b, x.rid, { br: 1 }); else if (x.rid) nxSet({ rm: x.rid, pal: null, np: nxPhone() ? null : UI.np }); return true; }
  if (k === 'hl') { nxSet({ hl: !UI.hl }); return true; }
  if (k === 'bw') { nxSet({ bw: +v, pk: null }); return true; }
  if (k === 'bk') { if (no()) return true; if (el.dataset.w) { toast(el.dataset.w); return true; } nxSet({ pk: UI.pk && UI.pk.k === v ? null : { kind: 'room', k: v, w: coRK(v).fix ? 1 : UI.bw || 1 }, rm: null, np: nxPhone() ? null : UI.np }); return true; }
  if (k === 'mv') { if (no()) return true; nxSet({ pk: UI.pk && UI.pk.key === v ? null : { kind: 'who', key: v }, rm: null, np: nxPhone() ? null : UI.np }); return true; }
  if (k === 'pk') { nxSet({ pk: null }); return true; }
  if ((k === 'pal' || k === 'col') && nxCoRO(s, t, f)) { no(); return true; }
  if (k === 'pal') { nxSet({ rm: v, pal: v, pk: null, np: nxPhone() ? null : UI.np }); return true; }
  if (k === 'col') { const [id, c] = v.split(','), R = coRoomById(t, b, id); if (R && NX_PAL.includes(c)) { R.col = c; save(s); } nxRender(); return true; }
  if (k === 'br') { if (!no()) { UI.rm = null; g2RoomOpen(b, v, { br: 1 }); } return true; }
  if (k === 'seat') {
    const u = UI.pk && coUnitByKey(s, UI.pk.key), R = coRoomById(t, b, v), w = !u || !R ? '갈 수 없다' : coCeo(t, b) ? 'CEO가 맡고 있다' : coUnitB(t, u) !== b ? '다른 사옥에 있다' : coSeatWhy(s, t, u, R); if (no()) return true; if (w) { toast(w); return true; }
    const r = coSeatMove(s, t, u, R); save(s); UI.pk = null; UI.ceoD = null; if (r) toast(r); render(); return true;
  }
  if (k === 'put') {
    const p = UI.pk, [fl, x] = v.split(',').map(Number), B = coBldB(t, b); if (!p || p.kind !== 'room' || no()) return true;
    const a = nxSpot(B, fl, x, p.w); if (a < 0) return true;
    UI.bld = b; UI.pk = null; UI.cb = { b, fl, x: a, a, e: a + p.w - 1, w: p.w }; // 증축 창(ui.js)과 같은 자리 데이터 — 사무실은 팀, 특기 연습실은 등급을 그 창에서 이어 고른다
    if (p.k === 'office') UI.cb.office = 1; else if (coRLv(p.k)) { UI.cb.lvk = p.k; UI.cb.tf = f; } else { g2BuildDo(p.k); return true; }
    nxRender(); openPanel('cobuild'); return true;
  }
  return false;
}


// ───── 누르기 ─────
function nxSet(o) { Object.assign(UI, o); nxRender(); }
document.addEventListener('click', e => {
  if (!S) return;
  const t = e.target.closest('[data-nx]');
  if (!t) { if (UI.rm && !e.target.closest('.nx-menu [data-les], .nx-menu [data-leslv]') && !document.querySelector('.overlay:not(.hidden)')) nxSet({ rm: null }); else if (UI.rm && document.querySelector('.overlay:not(.hidden)')) UI.rm = null; return; }
  const [k, v] = [t.dataset.nx.slice(0, t.dataset.nx.indexOf(':')), t.dataset.nx.slice(t.dataset.nx.indexOf(':') + 1)], s = S;
  if (k === 'side') { if (v === UI.side) return nxSet({ rm: null }); return nxSet({ side: v, np: nxPhone() ? null : v === 'me' ? 'job' : 'staff', rm: null, pk: null }); }
  if (k === 'np') { if (UI.np === 'job' && v !== 'job') { UI.pickNew = null; UI.jo = null; } return nxSet({ np: v && v !== UI.np ? v : null, rm: null, pk: null }); }
  if (k === 'jo') { UI.pickNew = null; return nxSet({ jo: UI.jo === v ? null : v, rm: null }); }
  if (k === 'toj') { UI.pickNew = null; nxSet({ np: 'job', jo: v, rm: null }); const c = document.querySelector('#nx-panel .nx-op'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); return; }
  if (k === 'rm') return nxSet({ rm: UI.rm === v ? null : v });
  if (k === 'ev') { UI.minimized = false; showEvent(); return; }
  if (k === 'skd') return nxSet({ skDrop: !UI.skDrop });
  if (k === 'les') { const sl = s.slots[+v]; if (!sl) return; sl.lesson = !sl.lesson; delete sl.dflt; if (sl.lesson) sl.payer = !graduated(s) && familyCanPay(s, +v) ? 'family' : 'me'; save(s); return nxRender(); }
  if (nxCoClick(k, v, t)) return;
});
// ESC (ui.js escClose가 닫을 창이 없을 때): 열린 방 메뉴 → 옮기는 중 → 메뉴 창
function nxEsc() { if (!S) return false; if (UI.rm) { nxSet({ rm: null }); return true; } if (UI.pk) { nxSet({ pk: null }); return true; } if (UI.np) { UI.pickNew = null; nxSet({ np: null, jo: null }); return true; } return false; }
