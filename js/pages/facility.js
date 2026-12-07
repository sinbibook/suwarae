/* ============================================================
   facility.js — 부대시설 상세(원본 special1~8.html) 초기화

   원본 custom.js 에서 이 페이지에 도는 Swiper 는 2개다.
     - `.sub_wide_visual`   시설 사진 히어로
     - `.sld_list_lnb`      시설 탭 (slidesPerView:'auto')

   `.main_room` 은 이 페이지에 없다 — 원본 special 페이지는 객실 슬라이더를 달지 않는다.
   ============================================================ */

(function (global) {
  'use strict';

  function initFacilitySwipers() {
    // 원본 custom.js 의 swiper6 그대로 (main / room 히어로와 같은 옵션)
    TplSwiper.init('facility-hero', '.sub_wide_visual .swiper-container', {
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
      lockHide: '.sub_wide_visual .arw'
    });

    // 시설 탭 — layout-map / room 과 같은 옵션. 넘치면 드래그로 민다.
    TplSwiper.init('facility-tabs', '.sub_cate_wrap .sld_list_lnb', {
      slidesPerView: 'auto',
      initialSlide: 0,
      spaceBetween: 0,
      roundLengths: true
    });
  }

  global.initFacilitySwipers = initFacilitySwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['facility-hero']) initFacilitySwipers();
    }, 3000);
  });
})(window);
