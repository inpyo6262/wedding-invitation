/* ============================================================
   모바일 청첩장 - 메인 스크립트
   config.js 의 CONFIG 값을 읽어 화면을 그립니다.
   ============================================================ */
(function () {
  /* js 가 살아 있다는 표시. 이게 없으면 css 가 모든 내용을 그냥 보여줍니다. */
  document.documentElement.classList.add('js');

  'use strict';

  var C = window.CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  var esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  /* ---------- 날짜 유틸 ---------- */
  var DOW_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var DOW_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  var dParts = (C.wedding.date || '2026-01-01').split('-').map(Number);
  var tParts = (C.wedding.time || '12:00').split(':').map(Number);
  var WD = new Date(dParts[0], dParts[1] - 1, dParts[2], tParts[0], tParts[1], 0);

  function ampmKo(h, m) {
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12; if (hh === 0) hh = 12;
    return ap + ' ' + hh + '시' + (m ? ' ' + m + '분' : '');
  }
  var DATE_KO = WD.getFullYear() + '년 ' + (WD.getMonth() + 1) + '월 ' + WD.getDate() + '일';
  var DOW_FULL = DOW_KO[WD.getDay()] + '요일';
  var TIME_KO = ampmKo(WD.getHours(), WD.getMinutes());
  var DATE_DOT = WD.getFullYear() + '.' + String(WD.getMonth() + 1).padStart(2, '0') + '.' + String(WD.getDate()).padStart(2, '0');
  var PLACE = C.wedding.venue + (C.wedding.hall ? ' ' + C.wedding.hall : '');

  /* ---------- 토스트 ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }

  function copyText(text, msg) {
    var done = function () { toast(msg || '복사되었습니다'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { legacy(); });
    } else { legacy(); }
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('복사에 실패했습니다'); }
      document.body.removeChild(ta);
    }
  }
  window.__copyText = copyText;
  window.__toast = toast;

  /* ---------- 이미지 로드 실패 처리 ---------- */
  function setImg(img, src) {
    img.addEventListener('error', function () { img.classList.add('is-missing'); });
    img.addEventListener('load', function () {
      img.classList.remove('is-missing');
      img.classList.add('is-loaded');
    });
    img.src = src;
  }

  /* ============================================================
     1. 인트로 / 메타
     ============================================================ */
  function renderHead() {
    var title = C.groom.name + ' ♥ ' + C.bride.name + ' 결혼합니다';
    document.title = title;
    $('ogTitle').content = title;
    var desc = DATE_KO + ' ' + DOW_FULL + ' ' + TIME_KO + ' · ' + PLACE;
    $('ogDesc').content = desc;
    document.querySelector('meta[name="description"]').content = desc;
    if (C.kakao.shareImage) $('ogImage').content = C.kakao.shareImage;

    $('introScript').textContent = C.greeting.eyebrow || 'Invite you';
    $('introSub').textContent = C.greeting.subtitle || '';
  }

  /* ============================================================
     2. 메인 사진
     ============================================================ */
  /* 사진은 첫 칸, 글씨는 그 아래 인트로 칸에 들어갑니다 */
  function renderHero() {
    setImg($('mainPhoto'), C.photos.main);
    $('heroNames').innerHTML = esc(C.groom.name) + ' &nbsp;·&nbsp; ' + esc(C.bride.name);
    $('heroWhen').innerHTML = DATE_DOT + ' ' + DOW_EN[WD.getDay()] + ' &nbsp;·&nbsp; ' + TIME_KO;
    $('heroWhere').textContent = PLACE;
  }

  /* ============================================================
     3. 인사말 + 혼주
     ============================================================ */
  function renderGreeting() {
    var body = $('greetingBody');
    var lines = C.greeting.body || [];

    if (C.greeting.acrostic) {
      /* 삼행시 — 각 줄 첫 글자를 강조하고 왼쪽으로 정렬합니다 */
      body.classList.add('is-acrostic');
      body.innerHTML = lines.filter(function (l) { return l !== ''; }).map(function (line) {
        return '<span class="gl"><b class="ac">' + esc(line.charAt(0)) + '</b>' +
          '<span class="gt">' + esc(line.slice(1)) + '</span></span>';
      }).join('');
    } else {
      body.innerHTML = lines.map(function (line) {
        return line === '' ? '<span class="sp"></span>' : esc(line);
      }).join('<br>').replace(/<br><span class="sp"><\/span><br>/g, '<span class="sp"></span>');
    }

    var wrap = $('family');
    [C.groom, C.bride].forEach(function (p) {
      var pa = [];
      if (p.father && p.father.name) pa.push((p.father.late ? '故 ' : '') + p.father.name);
      if (p.mother && p.mother.name) pa.push((p.mother.late ? '故 ' : '') + p.mother.name);
      var row = el('div', 'family__row');
      var left = pa.length
        ? esc(pa.join(' · ')) + '<span class="family__rel">의 ' + esc(p.relation || '') + '</span>'
        : '';
      row.innerHTML =
        '<span class="family__parents">' + left + '</span>' +
        '<span class="family__name">' + esc(p.name) + '</span>';
      wrap.appendChild(row);
    });
  }

  /* ============================================================
     3-1. 연락처 모달
     ============================================================ */
  function renderContact() {
    var wrap = $('contactList');
    [['신랑측', C.groom], ['신부측', C.bride]].forEach(function (pair) {
      var label = pair[0], p = pair[1];
      var people = [
        { who: label === '신랑측' ? '신랑' : '신부', name: p.name, phone: p.phone },
        { who: '아버지', name: p.father && p.father.name, phone: p.father && p.father.phone },
        { who: '어머니', name: p.mother && p.mother.name, phone: p.mother && p.mother.phone }
      ].filter(function (x) { return x.phone; });
      if (!people.length) return;

      var g = el('div', 'contact__grp');
      g.appendChild(el('p', 'contact__ttl', esc(label)));
      people.forEach(function (x) {
        var row = el('div', 'contact__row');
        row.innerHTML =
          '<span class="contact__who"><em>' + esc(x.who) + '</em>' + esc(x.name || '') + '</span>' +
          '<span class="contact__acts">' +
            '<a href="tel:' + esc(x.phone) + '" aria-label="전화">📞</a>' +
            '<a href="sms:' + esc(x.phone) + '" aria-label="문자">✉️</a>' +
          '</span>';
        g.appendChild(row);
      });
      wrap.appendChild(g);
    });
  }

  /* ============================================================
     4. 날짜 · 캘린더 · 디데이
     ============================================================ */
  function renderDate() {
    $('dateLine1').textContent = DATE_KO + ' ' + DOW_FULL;
    $('dateLine2').textContent = TIME_KO + ' · ' + PLACE;

    /* 캘린더 */
    var y = WD.getFullYear(), m = WD.getMonth(), day = WD.getDate();
    var first = new Date(y, m, 1).getDay();
    var last = new Date(y, m + 1, 0).getDate();

    var cal = $('calendar');
    cal.appendChild(el('p', 'cal__month', MONTH_EN[m] + ' ' + y));

    var grid = el('div', 'cal__grid');
    DOW_KO.forEach(function (d, i) {
      grid.appendChild(el('div', 'cal__dow' + (i === 0 ? ' sun' : ''), d));
    });
    for (var i = 0; i < first; i++) grid.appendChild(el('div', 'cal__day', ''));
    for (var d = 1; d <= last; d++) {
      var dow = (first + d - 1) % 7;
      var cls = 'cal__day' + (dow === 0 ? ' sun' : '') + (d === day ? ' is-wed' : '');
      grid.appendChild(el('div', cls, '<span>' + d + '</span>'));
    }
    cal.appendChild(grid);

    /* 디데이 */
    $('ddayNames').innerHTML = esc(C.groom.name) + '<span class="heart">♥</span>' + esc(C.bride.name);

    function tick() {
      var now = new Date();
      var diff = WD - now;
      var future = diff > 0;
      var ms = Math.abs(diff);
      var dd = Math.floor(ms / 86400000);
      var hh = Math.floor(ms / 3600000) % 24;
      var mm = Math.floor(ms / 60000) % 60;
      var ss = Math.floor(ms / 1000) % 60;

      var today = new Date(); today.setHours(0, 0, 0, 0);
      var wdDay = new Date(WD); wdDay.setHours(0, 0, 0, 0);
      var dayGap = Math.round((wdDay - today) / 86400000);

      $('ddayLabel').textContent = dayGap === 0 ? 'Wedding Day'
        : (dayGap > 0 ? 'D-' + dayGap : 'Since Wedding Day');

      $('ddayCount').innerHTML =
        '<b>' + dd + '</b>일 <b>' + String(hh).padStart(2, '0') + '</b>시간 ' +
        '<b>' + String(mm).padStart(2, '0') + '</b>분 <b>' + String(ss).padStart(2, '0') + '</b>초' +
        (future ? ' 남았습니다' : ' 지났습니다');
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ============================================================
     5. 갤러리 + 라이트박스
     ============================================================ */
  var galSrcs = [];
  var lbIdx = 0;

  /* ============================================================
     5. 우리의 타임라인
     ------------------------------------------------------------
     한 칸(li)이 1년입니다. 사진이 아직 없으면 .ph 가 빈 액자를
     그려주므로, 사진을 나중에 넣어도 자리가 흔들리지 않습니다.
     ============================================================ */
  function renderStory() {
    var st = C.story || {};
    var items = st.items || [];
    var sec = $('storySec');
    if (!sec) return;
    if (st.enabled === false || !items.length) { sec.hidden = true; return; }
    sec.hidden = false;

    $('storyScript').textContent = st.title || 'our story';
    var sub = $('storySub');
    if (st.sub) { sub.textContent = st.sub; } else { sub.hidden = true; }

    var box = $('story');
    items.forEach(function (it) {
      /* 칸마다 reveal 을 붙입니다. 칸이 열 개라 섹션 하나로 묶으면
         아래쪽 칸들이 화면 밖에서 나타났다 끝나버립니다. */
      var li = el('li', 'tl__item reveal');

      /* 사진 쪽 — 동그란 사진 아래에 연도를 적습니다 */
      var side1 = el('div', 'tl__side tl__side--pic');
      var pic = el('div', 'tl__pic');
      var ph = el('div', 'tl__photo ph');
      if (it.photo) {
        var img = new Image();
        img.alt = (it.year || '') + ' ' + (it.text || '');
        img.loading = 'lazy';
        setImg(img, it.photo);
        ph.appendChild(img);
      }
      pic.appendChild(ph);
      pic.appendChild(el('p', 'tl__year', esc(it.year || '')));
      side1.appendChild(pic);

      /* 글 쪽 */
      var side2 = el('div', 'tl__side tl__side--text');
      /* config 의 text 안에 | 를 넣으면 그 자리에서 줄을 바꿉니다.
         없으면 칸 폭에 맞춰 저절로 나뉩니다. */
      side2.appendChild(el('p', 'tl__text',
        esc(it.text || '').split('|').join('<br>')));

      li.appendChild(side1);
      li.appendChild(side2);
      box.appendChild(li);
    });

    /* 세로선을 첫 점부터 마지막 점까지로 잘라 맞춥니다.
       칸 높이가 화면 폭에 따라 달라지므로 폭이 바뀌면 다시 잽니다. */
    function fitLine() {
      var f = box.firstElementChild, l = box.lastElementChild;
      if (!f || !l) return;
      box.style.setProperty('--tl-top', (f.offsetTop + f.offsetHeight / 2) + 'px');
      box.style.setProperty('--tl-bottom',
        (box.offsetHeight - (l.offsetTop + l.offsetHeight / 2)) + 'px');
    }
    fitLine();
    window.addEventListener('resize', fitLine);
  }

  function renderGallery() {
    var n = C.photos.galleryCount || 0;
    var wrap = $('gallery');
    var VISIBLE = 9;
    for (var i = 1; i <= n; i++) {
      var src = C.photos.galleryPath + i + C.photos.galleryExt;
      /* 격자에는 작은 사진을 씁니다. 12장을 한꺼번에 띄우므로
         여기서 큰 사진을 쓰면 첫 로딩이 몇 배로 무거워집니다. */
      var thumb = (C.photos.thumbPath || C.photos.galleryPath) + i + C.photos.galleryExt;
      galSrcs.push(src);
      var cell = el('button', 'gal__cell' + (i > VISIBLE ? ' is-hidden' : ''));
      cell.type = 'button';
      cell.setAttribute('aria-label', '사진 ' + i + ' 크게 보기');
      cell.setAttribute('data-n', i);
      var img = new Image();
      img.alt = '웨딩 사진 ' + i;
      img.loading = 'lazy';
      setImg(img, thumb);
      cell.appendChild(img);
      if (!(C.protect && C.protect.noLightbox)) {
        (function (idx) {
          cell.addEventListener('click', function () { openLb(idx); });
        })(i - 1);
      } else {
        cell.removeAttribute('aria-label');
        cell.disabled = true;
      }
      wrap.appendChild(cell);
    }

    var btn = $('galToggle');
    if (n <= VISIBLE) { btn.hidden = true; return; }
    var open = false;
    btn.addEventListener('click', function () {
      open = !open;
      wrap.querySelectorAll('.gal__cell').forEach(function (c, i) {
        if (i >= VISIBLE) c.classList.toggle('is-hidden', !open);
      });
      btn.textContent = open ? '접기' : '사진 더보기';
      if (!open) document.querySelector('.sec--gallery').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function openLb(i) {
    lbIdx = i;
    var lb = $('lightbox');
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    paintLb();
  }
  function closeLb() {
    $('lightbox').hidden = true;
    document.body.style.overflow = '';
  }
  function paintLb() {
    $('lbImg').src = galSrcs[lbIdx];
    $('lbCount').textContent = (lbIdx + 1) + ' / ' + galSrcs.length;
  }
  function moveLb(step) {
    lbIdx = (lbIdx + step + galSrcs.length) % galSrcs.length;
    paintLb();
  }

  function bindLightbox() {
    $('lbPrev').addEventListener('click', function () { moveLb(-1); });
    $('lbNext').addEventListener('click', function () { moveLb(1); });
    document.addEventListener('keydown', function (e) {
      if ($('lightbox').hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') moveLb(-1);
      if (e.key === 'ArrowRight') moveLb(1);
    });
    var sx = 0;
    var stage = document.querySelector('.lb__stage');
    stage.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) moveLb(dx < 0 ? 1 : -1);
    }, { passive: true });
    $('lightbox').addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close') || e.target.classList.contains('lb__stage')) closeLb();
    });
  }

  /* ============================================================
     6. 오시는 길
     ============================================================ */
  function renderLocation() {
    var w = C.wedding;
    $('locVenue').textContent = w.venue;
    $('locHall').textContent = w.hall;
    $('locWhen').textContent = DATE_KO + ' ' + DOW_FULL + ' ' + TIME_KO;

    $('addrRoad').textContent = w.addressRoad || '';
    if (w.addressJibun) $('addrJibun').textContent = w.addressJibun;
    else $('jibunRow').hidden = true;

    if (w.tel) {
      var a = $('venueTel');
      a.textContent = w.tel;
      a.href = 'tel:' + w.tel;
    } else { $('telRow').hidden = true; }

    $('mapPhText').innerHTML = esc(w.venue) + '<br>' + esc(w.addressRoad || '');

    /* 지도 앱 버튼 — 세 곳 모두 searchName 으로 검색합니다 */
    var q = encodeURIComponent(w.searchName || w.venue || '');
    var btns = [
      { t: '카카오맵',   u: 'https://map.kakao.com/link/search/' + q },
      { t: '네이버지도', u: 'https://map.naver.com/p/search/' + q },
      { t: '티맵',       u: 'tmap://search?name=' + q }
    ];
    var bw = $('mapBtns');
    btns.forEach(function (b) {
      var a = el('a', 'chip', esc(b.t));
      a.href = b.u;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.textDecoration = 'none';
      bw.appendChild(a);
    });

    /* 교통편 — 줄이 많아서 눌러야 펼쳐집니다 */
    var tw = $('transport');
    (w.transport || []).forEach(function (t) {
      var item = el('div', 'transport__item');
      item.innerHTML =
        '<button class="transport__head" type="button" aria-expanded="false">' +
          '<span class="ico">' + esc(t.icon || '') + '</span>' +
          '<span class="transport__title">' + esc(t.title) + '</span>' +
          '<span class="arw">▼</span>' +
        '</button>' +
        '<div class="transport__body"><ul class="transport__list">' +
        (t.lines || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') +
        '</ul></div>';
      var head = item.querySelector('.transport__head');
      head.addEventListener('click', function () {
        var open = item.classList.toggle('open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      tw.appendChild(item);
    });

    /* 카카오맵 (키가 있을 때만) */
    if (C.kakao.mapKey && w.lat && w.lng) loadKakaoMap();
  }

  function loadKakaoMap() {
    var s = document.createElement('script');
    s.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + C.kakao.mapKey + '&autoload=false';
    s.onload = function () {
      window.kakao.maps.load(function () {
        var pos = new kakao.maps.LatLng(C.wedding.lat, C.wedding.lng);
        $('mapPh').remove();
        var map = new kakao.maps.Map($('map'), { center: pos, level: C.wedding.mapLevel || 4 });
        new kakao.maps.Marker({ map: map, position: pos });
        map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
      });
    };
    document.head.appendChild(s);
  }

  /* ============================================================
     7. 안내 사항 (탭 · 좌우로 쓸어넘기기)
     ============================================================ */
  function renderInfo() {
    var cfg = C.info || {};
    /* 여기 적힌 탭은 내용이 없어도 전부 나옵니다.
       탭을 없애려면 config 의 info.tabs 에서 지우세요. */
    var tabs = (cfg.tabs || []).filter(function (t) { return t.label; });
    if (!tabs.length) return;

    $('secInfo').hidden = false;
    if (cfg.title) $('infoTitle').textContent = cfg.title;

    var tabWrap = $('infoTabs');
    var paneWrap = $('infoPanes');
    var dotWrap = $('infoDots');
    var btns = [];
    var dots = [];

    /* 탭이 하나뿐이면 탭 막대와 점은 필요 없습니다 */
    var single = tabs.length === 1;
    if (single) { tabWrap.hidden = true; dotWrap.hidden = true; }

    tabs.forEach(function (t, i) {
      if (!single) {
        var b = el('button', 'tab', esc(t.label || ''));
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        b.addEventListener('click', function () { go(i); });
        tabWrap.appendChild(b);
        btns.push(b);

        var d = el('span', 'dot' + (i === 0 ? ' on' : ''));
        dotWrap.appendChild(d);
        dots.push(d);
      }

      var pane = el('div', 'pane');
      var html = '';
      if (t.image) {
        html += '<figure class="pane__photo ph"><img alt="' + esc(t.label || '') + '"></figure>';
      }
      if (t.lines && t.lines.length) {
        html += '<ul class="pane__list">' +
          t.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') +
          '</ul>';
      } else {
        html += '<p class="pane__empty">준비 중입니다.</p>';
      }
      pane.innerHTML = html;
      if (t.image) setImg(pane.querySelector('img'), t.image);
      paneWrap.appendChild(pane);
    });

    if (single) return;

    function mark(i) {
      btns.forEach(function (b, n) { b.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      dots.forEach(function (d, n) { d.classList.toggle('on', n === i); });
    }
    function go(i) {
      paneWrap.scrollTo({ left: paneWrap.clientWidth * i, behavior: 'smooth' });
      mark(i);
    }

    /* 손가락으로 넘겼을 때도 탭이 따라오도록 */
    var tick;
    paneWrap.addEventListener('scroll', function () {
      clearTimeout(tick);
      tick = setTimeout(function () {
        var w = paneWrap.clientWidth;
        if (!w) return;
        mark(Math.round(paneWrap.scrollLeft / w));
      }, 70);
    }, { passive: true });
  }

  /* ============================================================
     8. 우리의 스냅 (하객 사진)
     ============================================================ */
  function renderSnap() {
    var s = C.snap || {};
    if (!s.enabled) return;
    $('secSnap').hidden = false;

    if (s.title) $('snapTitle').textContent = s.title;
    $('snapDesc').textContent = s.desc || '';
    $('snapNotice').textContent = s.notice || '';
    $('snapHeading').textContent = s.heading || '';
    $('snapPrize').textContent = s.prize || '';
    $('snapFoot').textContent = s.footnote || '';

    if (s.photo) {
      $('snapPhoto').hidden = false;
      setImg($('snapImg'), s.photo);
    }

    $('snapList').innerHTML = (s.lines || [])
      .map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');

    var btn = $('snapBtn');
    if (s.uploadUrl) {
      btn.textContent = s.uploadLabel || '사진 올리기';
      btn.addEventListener('click', function () {
        window.open(s.uploadUrl, '_blank', 'noopener');
      });
    } else {
      btn.textContent = '준비 중입니다';
      btn.disabled = true;
    }
  }

  /* ============================================================
     7. 마음 전하실 곳
     ============================================================ */
  function renderAccounts() {
    var wrap = $('accounts');

    /* 계좌도 화환 링크도 없으면 섹션 자체를 숨깁니다 */
    var hasAccount = [C.groom, C.bride].some(function (p) {
      return (p.accounts || []).some(function (a) { return a.number; });
    });
    var hasWreath = !!(C.groom.wreathUrl || C.bride.wreathUrl);
    if (!hasAccount && !hasWreath) {
      $('secAcc').hidden = true;
      return;
    }
    if (!hasAccount) {
      document.querySelector('.acc__desc').hidden = true;
      document.querySelector('#secAcc .title').textContent = '축하 화환 보내기';
    }
    /* 양쪽 칸은 항상 만듭니다. 아직 계좌가 없으면 '준비 중'으로 둡니다. */
    [['신랑측', C.groom], ['신부측', C.bride]].forEach(function (pair) {
      var label = pair[0], p = pair[1];
      var list = (p.accounts || []).filter(function (a) { return a.number; });

      var g = el('div', 'acc__group');
      var btn = el('button', 'acc__btn',
        '<span>' + esc(label) + ' 마음 전하실 곳</span><span class="arw">▼</span>');
      btn.type = 'button';

      var body = el('div', 'acc__body');
      var inner = el('div', 'acc__inner');
      body.appendChild(inner);

      /* 계좌번호는 버튼을 누르기 전까지 아예 만들지 않습니다.
         css 가 어떤 이유로든 말을 안 듣더라도 번호가 미리 보이지 않도록. */
      var built = false;
      function buildOnce() {
        if (built) return;
        built = true;

        if (!list.length) {
          inner.appendChild(el('p', 'acc__empty', '준비 중입니다.'));
          return;
        }

        list.forEach(function (a) {
          var item = el('div', 'acc__item');
          var full = a.bank + ' ' + a.number;   /* 화면 표시용 — 복사는 번호만 */
          item.innerHTML =
            '<p class="acc__role">' + esc(a.label || '') + '</p>' +
            '<p class="acc__num"><span class="txt">' + esc(full) + '</span>' +
            '<button class="copy" type="button">복사</button></p>' +
            (a.kakaopay ? '<a class="acc__kakao" href="' + esc(a.kakaopay) + '" target="_blank" rel="noopener">카카오페이로 송금</a>' : '');
          item.querySelector('.copy').addEventListener('click', function () {
            copyText(a.number, '계좌번호가 복사되었습니다');
          });
          inner.appendChild(item);
        });
      }

      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        buildOnce();
        var isOpen = g.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      g.appendChild(btn);
      g.appendChild(body);
      wrap.appendChild(g);
    });

    /* 화환 */
    var ww = $('wreath');
    [['신랑측 화환 보내기', C.groom.wreathUrl], ['신부측 화환 보내기', C.bride.wreathUrl]]
      .filter(function (x) { return x[1]; })
      .forEach(function (x) {
        var a = el('a', 'chip', esc(x[0]));
        a.href = x[1]; a.target = '_blank'; a.rel = 'noopener';
        a.style.textDecoration = 'none';
        ww.appendChild(a);
      });
  }

  /* ============================================================
     9. 푸터 · 공유
     ============================================================ */
  /* ============================================================
     배경색 — 한 칸 건너 한 칸
     ============================================================ */
  function paintSections() {
    /* css 의 nth-child 로는 안 됩니다. 내용이 없어 숨긴 구역도
       숫자를 세어버려서, 색이 두 번 연달아 나오거나 건너뜁니다.
       그래서 다 그린 뒤에 '보이는 것만' 세어서 정합니다. */
    var secs = [].slice.call(document.querySelectorAll('.page .sec'))
      .filter(function (s) { return !s.hidden; });
    var i = 0;
    secs.forEach(function (s) {
      /* 인트로와 인사말은 한 장으로 봅니다. 색을 같이 가져가야
         사진 바로 아래부터 인사말까지가 한 페이지로 읽힙니다. */
      var sameAsPrev = s.classList.contains('sec--greeting');
      if (!sameAsPrev) i++;
      /* 첫 칸은 흰색입니다. 그 다음부터 한 칸 건너 한 칸 색이 깔립니다. */
      s.classList.toggle('tint', i % 2 === 0);
    });
  }

  function renderFooter() {
    $('footNames').textContent = (C.groom.nameEn || C.groom.name) + ' & ' + (C.bride.nameEn || C.bride.name);
    $('footWhere').textContent = PLACE;
    $('footWhen').textContent = DATE_DOT + ' ' + DOW_EN[WD.getDay()] + ' ' +
      String(WD.getHours()).padStart(2, '0') + ':' + String(WD.getMinutes()).padStart(2, '0');
  }

  function shareText() {
    return C.groom.name + ' ♥ ' + C.bride.name + ' 결혼합니다\n' +
      DATE_KO + ' ' + DOW_FULL + ' ' + TIME_KO + '\n' + PLACE;
  }

  function bindShare() {
    $('shareLink').addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: document.title, text: shareText(), url: location.href })
          .catch(function () { copyText(location.href, '링크가 복사되었습니다'); });
      } else {
        copyText(location.href, '링크가 복사되었습니다');
      }
    });

    var kBtn = $('shareKakao');
    if (!C.kakao.jsKey) {
      kBtn.hidden = true;
      return;
    }
    var s = document.createElement('script');
    s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js';
    s.integrity = 'sha384-TiCUE00h649CAMonG018J2ujOgDKW/kVWlChEuu4jK2vxfAAD0eZxzCKakxg55G4';
    s.crossOrigin = 'anonymous';
    s.onload = function () {
      if (!window.Kakao.isInitialized()) window.Kakao.init(C.kakao.jsKey);
    };
    document.head.appendChild(s);

    kBtn.addEventListener('click', function () {
      if (!window.Kakao || !window.Kakao.isInitialized()) {
        toast('카카오 준비 중 — 링크를 복사했습니다');
        copyText(location.href, '링크가 복사되었습니다');
        return;
      }
      /* 버튼이 가리키는 주소는 카카오에 등록된 우리 도메인이어야 합니다.
         map.kakao.com 같은 남의 주소를 넣으면 카카오가 거절합니다.
         그래서 '위치 보기' 도 우리 청첩장을 열되, #location 을 붙여
         오시는 길 칸으로 바로 내려가게 합니다. */
      var base = location.origin + location.pathname;
      var here = { mobileWebUrl: base, webUrl: base };
      var map = { mobileWebUrl: base + '#location', webUrl: base + '#location' };
      /* 카카오가 거절하면 아무 일도 안 일어나서, 누른 사람은 버튼이
         고장 난 줄 압니다. 이유를 화면에 띄워 무엇이 문제인지 보이게 합니다. */
      try {
        /* 템플릿 번호가 있으면 그쪽을 씁니다. 코드가 직접 만든 카드는
           버튼이 '받는 사람'에게만 보이고 보낸 사람에게는 안 보입니다.
           템플릿에서는 '보낸 사람 버튼'을 따로 정할 수 있습니다. */
        if (C.kakao.templateId) {
          var byTpl = window.Kakao.Share.sendCustom({
            templateId: Number(C.kakao.templateId),
            templateArgs: {
              /* 템플릿에서 ${…} 로 쓰면 아래 값이 들어갑니다.
                 템플릿에 글을 직접 적어두셨다면 이건 그냥 무시됩니다. */
              title: C.groom.name + ' ♥ ' + C.bride.name + ' 결혼합니다',
              description: DATE_KO + ' ' + DOW_FULL + ' ' + TIME_KO + '\n' + PLACE,
              path: location.pathname
            }
          });
          if (byTpl && byTpl.catch) byTpl.catch(kakaoFailed);
          return;
        }
        var sent = window.Kakao.Share.sendDefault({
          objectType: 'feed',
          content: {
            title: C.groom.name + ' ♥ ' + C.bride.name + ' 결혼합니다',
            description: DATE_KO + ' ' + DOW_FULL + ' ' + TIME_KO + '\n' + PLACE,
            imageUrl: C.kakao.shareImage || (location.origin + location.pathname.replace(/\/$/, '') + '/' + C.photos.main),
            /* 사진의 가로·세로를 같이 알려줍니다. 안 알려주면 카카오가
               가로로 긴 카드라고 짐작하고 위아래를 잘라 버립니다.
               알려주면 세로로 긴 사진도 그대로 통째로 보여줍니다. */
            imageWidth: C.kakao.shareImageWidth || undefined,
            imageHeight: C.kakao.shareImageHeight || undefined,
            link: here
          },
          buttons: [
            { title: '청첩장 보기', link: here },
            { title: '위치 보기', link: map }
          ]
        });
        if (sent && sent.catch) sent.catch(kakaoFailed);
      } catch (e) {
        kakaoFailed(e);
      }
    });

    function kakaoFailed(e) {
      /* 알림은 한 줄만 보입니다. 뒤에 뜨는 '복사했습니다' 가 이유를
         덮어버리므로, 둘을 한 문장으로 합쳐서 넘깁니다. */
      var why = (e && (e.msg || e.message)) || '알 수 없는 이유';
      copyText(location.href, '카톡 공유 실패(' + why + ') — 링크를 복사했습니다');
    }
  }

  /* ============================================================
     공통 바인딩
     ============================================================ */
  function bindModals() {
    function open(id) { $(id).hidden = false; document.body.style.overflow = 'hidden'; }
    function close(m) { m.hidden = true; document.body.style.overflow = ''; }
    window.__openModal = open;
    window.__closeModal = function (id) { close($(id)); };

    document.querySelectorAll('.modal').forEach(function (m) {
      m.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close')) close(m);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('.modal:not([hidden])').forEach(close);
    });

    $('btnContact').addEventListener('click', function () { open('mContact'); });
  }

  function bindCopyButtons() {
    document.querySelectorAll('[data-copy-target]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = $(b.getAttribute('data-copy-target'));
        copyText(t.textContent.trim(), '주소가 복사되었습니다');
      });
    });
  }

  /* 카카오톡의 '위치 보기' 로 들어오면 주소 끝에 #location 이 붙어 옵니다.
     브라우저가 알아서 내려가긴 하는데, 그 시점엔 사진이 아직 안 떠서
     위쪽 길이가 짧습니다. 그래서 엉뚱한 자리에 섭니다.
     사진까지 다 뜬 뒤에 한 번 더 내려가 줍니다. */
  function openHash() {
    var id = (window.location.hash || '').slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    /* 이 자리에서 새로고침하면 브라우저가 '아까 보던 데'로 되돌려 놓습니다.
       그게 우리 스크롤보다 늦게 와서 맨 위로 튕깁니다. 그것만 끕니다.
       주소에 # 이 없는 보통 방문은 건드리지 않습니다. */
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    function go() { target.scrollIntoView({ block: 'start' }); }
    go();
    window.addEventListener('load', function () { setTimeout(go, 150); });
  }

  function bindReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (i) { i.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ============================================================
     사진 보호
     ------------------------------------------------------------
     완벽한 차단은 불가능합니다. 화면 캡처와 주소 직접 입력은
     어떤 방법으로도 막을 수 없습니다. 여기서 하는 일은
     '길게 눌렀더니 저장됐다' 같은 실수를 줄이는 정도입니다.
     ============================================================ */
  function bindProtect() {
    var pr = C.protect || {};

    if (pr.noSave) {
      document.documentElement.classList.add('no-save');
      /* 길게 누르기 / 오른쪽 클릭 */
      document.addEventListener('contextmenu', function (e) {
        /* 지도는 그대로 두고 우리 사진에만 겁니다 */
        if (e.target && e.target.tagName === 'IMG' && !e.target.closest('#map')) {
          e.preventDefault();
        }
      });
      /* 끌어다 놓기로 빼내기 */
      document.addEventListener('dragstart', function (e) {
        if (e.target && e.target.tagName === 'IMG') e.preventDefault();
      });
    }

    if (pr.noZoom) {
      document.documentElement.classList.add('no-zoom');
      /* 아이폰 사파리는 meta 태그를 무시하므로 손가락 동작을 직접 막습니다 */
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
        document.addEventListener(ev, function (e) { e.preventDefault(); });
      });
      /* 두 손가락으로 벌리는 동작 */
      document.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches.length > 1) e.preventDefault();
      }, { passive: false });
      /* 두 번 눌러 확대되는 동작은 css 의 touch-action 으로 막습니다.
         js 로 막으면 버튼을 연달아 누를 때 두 번째가 안 먹힙니다. */
    }
  }

  /* ---------- 시작 ----------
     한 군데가 터져도 나머지는 그려지도록 따로따로 실행합니다.
     예전 html 이 브라우저에 캐시된 채로 새 js 가 실행되면
     js 가 찾는 요소가 없어서 터질 수 있는데, 그때 화면 전체가
     하얗게 비어버리는 일을 막습니다. */
  function step(name, fn) {
    try { fn(); }
    catch (e) {
      if (window.console && console.error) console.error('[' + name + ']', e);
    }
  }

  step('머리말', renderHead);
  step('메인 사진', renderHero);
  step('인사말', renderGreeting);
  step('연락처', renderContact);
  step('날짜', renderDate);
  step('타임라인', renderStory);
  step('갤러리', renderGallery);
  step('사진 확대', bindLightbox);
  step('오시는 길', renderLocation);
  step('안내 사항', renderInfo);
  step('우리의 스냅', renderSnap);
  step('마음 전하실 곳', renderAccounts);
  step('푸터', renderFooter);
  /* 어느 구역이 숨겨졌는지 다 정해진 뒤에 색을 깔아야 합니다 */
  step('배경색', paintSections);
  step('모달', bindModals);
  step('복사 버튼', bindCopyButtons);
  step('공유', bindShare);
  step('사진 보호', bindProtect);

  /* 이것만은 반드시 실행되어야 합니다.
     안 하면 모든 섹션이 opacity:0 인 채로 남아 흰 화면이 됩니다. */
  step('나타나기', bindReveal);
  /* 나타나기 다음이어야 합니다. 그래야 내려간 칸이 바로 보입니다. */
  step('주소 뒤 #위치', openHash);
})();
