/* ============================================================
   main.js — 펜션소개 페이지 슬라이더 초기화
   원본 luxjay.co.kr /js/custom.js 의 `.sub_wide_visual` Swiper 하나다.

   ⚠️ 원본 about.html 에는 슬라이더가 없다(배경 한 장). 이 페이지는 외경 사진을
      쓰기로 해서 view.html 쪽 구조를 가져왔고, 그래서 `.sub_wide_visual` 초기화가 필요하다.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initMainSwipers 로 내보내고,
   매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initMainSwipers() {
    // 원본 custom.js 의 swiper6 그대로 — loop + 2.5초 자동재생, 화살표만 있다.
    // 히어로에 `.visual_control`(정지·재생 + 분수 페이지네이션)이 없는 것이 index 와 다르다.
    TplSwiper.init('main-hero', '.sub_wide_visual .swiper-container', {
      slidesPerView: 1,
      spaceBetween: 0,
      loop: true,
      roundLengths: true,
      followFinger: true,
      initialSlide: 0,
      autoplay: { delay: 2500, disableOnInteraction: false },
      navigation: {
        nextEl: '.sub_wide_visual .swiper-button-next',
        prevEl: '.sub_wide_visual .swiper-button-prev'
      },
      // 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다 (원본에 없는 템플릿 추가분)
      lockHide: '.sub_wide_visual .arw'
    });
  }

  global.initMainSwipers = initMainSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['main-hero']) initMainSwipers();
    }, 3000);
  });
})(window);
