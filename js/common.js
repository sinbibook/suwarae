/* ============================================================
   common.js — 전 페이지 공통 스크립트
   원본 luxjay.co.kr /js/custom.js 의 UI 동작을 옮긴 것.
   (대조: gioiapoolvilla.co.kr — 두 파일은 완전히 같다)

   - PC 상단 메뉴(#hd_lnb) hover 로 `.depth_box` + `.hd_lnb_bg` 동시 열기
   - 모바일 사이드 메뉴(.aside) 열고 닫기 + `.depth_list` 아코디언
   - 히어로 슬라이더 재생/일시정지 버튼

   ⚠️ 원본에는 스크롤 헤더 반전이 없다. `.header` 는 히어로 위에 absolute 로
      떠 있고 스크롤하면 그대로 위로 흘러간다. scroll 핸들러를 만들지 말 것.

   ⚠️ 원본에는 AOS·textillate 같은 등장 애니메이션이 없다(전 페이지 확인).
      다른 템플릿의 TextMove / Reveal 은 가져오지 않았다.

   헤더·푸터는 header-footer-loader.js 가 fetch 로 주입하고, 객실·시설 메뉴는
   매퍼가 나중에 만든다. 그래서 동적으로 생기는 요소는 전부 이벤트 위임으로 잡는다.
   ============================================================ */

$(function () {
  // ── PC 상단 메뉴 ───────────────────────────────────────
  // 원본은 `#hd_lnb` 위에 마우스가 올라가면 **모든** `.depth_box` 를 한꺼번에
  // 펼치고 뒤에 `.hd_lnb_bg`(반투명 띠)를 깐다. 항목별로 따로 열리지 않는다.
  //
  // ⚠️ 원본은 mouseover/mouseout 을 쓴다. 자식 요소를 오갈 때마다 계속 켜졌다
  //    꺼졌다 하지만, 세 셀렉터가 모두 같은 핸들러를 갖고 있어 결과적으로
  //    메뉴 영역 안에 있는 동안은 계속 열린 상태가 된다. 위임으로 옮기면서
  //    mouseenter/mouseleave 로 바꾸면 그 동작이 그대로 재현된다.
  $(document).on('mouseenter', '#hd_lnb, .hd_lnb_bg', function () {
    $('.depth_box, .hd_lnb_bg').addClass('on');
  });
  $(document).on('mouseleave', '#hd_lnb, .hd_lnb_bg', function () {
    $('.depth_box, .hd_lnb_bg').removeClass('on');
  });

  // ── 모바일 사이드 메뉴 아코디언 ────────────────────────
  // `.aside .depth1`(제목 div)을 누르면 바로 다음 `.depth_list` 만 열고
  // 나머지는 닫는다. `.depth_list` 는 CSS 에서 display:none 이 기본이다.
  $(document).on('click', '.aside .depth1', function () {
    var $me = $(this);
    $('.aside .depth1').not($me).removeClass('on');
    $('.aside .depth_list').not($me.next()).slideUp();
    $me.toggleClass('on').next().slideToggle();
  });

  // ── 사이드 메뉴 열고 닫기 ──────────────────────────────
  // 원본은 `.aside` 와 함께 `.btn_menu`(햄버거→X) `.btn_reserve` 에도 `.on` 을
  // 붙이고, 열린 동안 배경 스크롤을 잠근다. 닫기 버튼은 따로 없다 —
  // `.header`(z-index:10)가 패널(z-index:9) 위라 같은 햄버거를 다시 누른다.
  $(document).on('click', '.btn_menu', function (e) {
    e.preventDefault();
    var open = !$('.aside').hasClass('on');
    $('.aside, .btn_menu, .btn_reserve').toggleClass('on', open);
    $('html, body').css({
      overflow: open ? 'hidden' : 'auto',
      height: open ? '100%' : 'auto'
    });
    if (open) {
      $('.aside').on('touchmove.aside', function (ev) {
        ev.preventDefault();
      });
    } else {
      $('.aside').off('touchmove.aside');
    }
  });

  // ── 히어로 재생 / 일시정지 ─────────────────────────────
  // 원본은 두 버튼을 번갈아 show/hide 한다(둘 다 `.visual_control` 안).
  // 히어로 Swiper 는 pages/index.js 가 TplSwiper 로 만들고 인스턴스를 남긴다.
  function visualSwiper() {
    return window.TplSwiper && window.TplSwiper.instances
      ? window.TplSwiper.instances.visual
      : null;
  }

  $(document).on('click', '.swiper-pause', function () {
    var sw = visualSwiper();
    if (sw && sw.autoplay) sw.autoplay.stop();
    $(this).hide();
    $('.swiper-start').css({ display: 'inline-block' });
    return false;
  });

  $(document).on('click', '.swiper-start', function () {
    var sw = visualSwiper();
    if (sw && sw.autoplay) sw.autoplay.start();
    $(this).hide();
    $('.swiper-pause').css({ display: 'inline-block' });
    return false;
  });
});

/* ============================================================
   Swiper 공용 헬퍼 (전 템플릿 공통본)
   매퍼가 슬라이드를 동적 생성한 뒤 호출되므로, 같은 컨테이너에
   이미 인스턴스가 있으면 destroy 후 재생성한다.
   ============================================================ */
window.TplSwiper = (function () {
  var instances = {};

  function init(key, selector, options) {
    var el = document.querySelector(selector);
    if (!el) return null;

    // 슬라이드가 하나도 없으면 초기화하지 않는다 (매핑 전/데이터 없음)
    var slideCount = el.querySelectorAll('.swiper-slide').length;
    if (!slideCount) return null;

    if (instances[key]) {
      try {
        instances[key].destroy(true, true);
      } catch (e) {
        /* 이미 파괴된 인스턴스 무시 */
      }
      delete instances[key];
    }

    var opts = options || {};

    // loop 는 화면에 보이는 수보다 슬라이드가 많아야 정상 동작한다.
    // 부족한 상태로 켜면 Swiper 가 레이아웃을 못 잡거나 예외를 던진다.
    var perView = Number(opts.slidesPerView) || 1;
    if (opts.loop && slideCount <= perView) {
      var relaxed = {};
      Object.keys(opts).forEach(function (k) {
        relaxed[k] = opts[k];
      });
      relaxed.loop = false;
      opts = relaxed;
    }

    // 넘길 슬라이드가 없을 때 화살표를 숨길 대상 (Swiper 옵션이 아니므로 분리해 둔다)
    var lockHide = opts.lockHide;
    if (lockHide) {
      var cleaned = {};
      Object.keys(opts).forEach(function (k) {
        if (k !== 'lockHide') cleaned[k] = opts[k];
      });
      opts = cleaned;
    }

    // 한 슬라이더가 실패해도 같은 페이지의 나머지 초기화까지 멈추면 안 된다.
    try {
      instances[key] = new Swiper(selector, opts);
    } catch (e) {
      console.error('[TplSwiper] init failed:', key, selector, e);
      return null;
    }

    if (lockHide) bindLockHide(instances[key], lockHide);
    return instances[key];
  }

  // 슬라이드가 화면에 다 들어와 넘길 게 없으면 화살표 영역을 숨긴다.
  // Swiper 의 watchOverflow(기본 on)가 그 상태를 isLocked / lock·unlock 이벤트로 알려준다.
  // 브레이크포인트마다 slidesPerView 가 달라 잠김 여부가 바뀌므로 resize 에도 다시 본다.
  function bindLockHide(swiper, selector) {
    var target = document.querySelector(selector);
    if (!target || !swiper) return;

    function sync() {
      target.style.display = swiper.isLocked ? 'none' : '';
    }

    swiper.on('lock', sync);
    swiper.on('unlock', sync);
    swiper.on('resize', sync);
    sync();
  }

  // 풀높이 히어로 슬라이더 — `.main_visual.visual`.
  // 원본 custom.js 의 `new Swiper('.main_visual .swiper-container', …)` 그대로다.
  //
  // ⚠️ fade 가 아니라 기본 slide 전환이다. 페이지네이션은 `type:'fraction'`
  //    (01 / 14 꼴)이고 `.visual_control` 안의 재생·정지 버튼과 한 줄을 이룬다.
  //    bullet 로 바꾸면 `.visual .paging span` CSS 가 통째로 어긋난다.
  function initVisual(key) {
    return init(key || 'visual', '.main_visual .swiper-container', {
      loop: true,
      roundLengths: true,
      autoplay: { delay: 2500, disableOnInteraction: false },
      pagination: {
        el: '.main_visual .swiper-pagination',
        type: 'fraction'
      },
      navigation: {
        nextEl: '.main_visual .swiper-button-next',
        prevEl: '.main_visual .swiper-button-prev'
      },
      // 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다 (원본에 없는 템플릿 추가분)
      lockHide: '.main_visual .arw'
    });
  }

  // 객실 미리보기 슬라이더 — index `.main_room`.
  //
  // ⚠️ 원본은 slidesPerView 를 주지 않는다 = 1열이다. `.main_room .swiper-container`
  //    자체가 화면의 67.8% 폭이고 카드 하나가 그 폭을 다 쓴다(`.img_box` 가
  //    오른쪽만 둥근 반원). 2열로 바꾸면 이 라운드가 깨진다.
  function initRoomList(key, selector, extra) {
    var opts = {
      initialSlide: 0,
      loop: true,
      roundLengths: true,
      autoplay: { delay: 2500, disableOnInteraction: false },
      navigation: {
        nextEl: selector + ' .swiper-button-next',
        prevEl: selector + ' .swiper-button-prev'
      },
      pagination: {
        el: selector + ' .swiper-pagination',
        clickable: true
      },
      lockHide: selector + ' .arw'
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        opts[k] = extra[k];
      });
    }
    return init(key, selector, opts);
  }

  return {
    init: init,
    initVisual: initVisual,
    initRoomList: initRoomList,
    instances: instances
  };
})();
