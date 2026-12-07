/* ============================================================
   room.js — 객실 상세 페이지 초기화

   원본 custom.js 에서 이 페이지에 실제로 도는 Swiper 는 3개다.
     - `.sub_wide_visual`   객실 사진 히어로 (loop + 2.5초 자동재생)
     - `.sld_list_lnb`      객실 탭 (slidesPerView:'auto')
     - `.main_room`         다른 객실 카드 슬라이더

   매퍼가 슬라이드·탭을 동적으로 만든 뒤 호출되므로 window.initRoomSwipers 로 내보내고,
   매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initRoomSwipers() {
    // ── 히어로 ──────────────────────────────────────────────
    // 원본 custom.js 의 swiper6 그대로. main.html 히어로와 같은 옵션이다.
    TplSwiper.init('room-hero', '.sub_wide_visual .swiper-container', {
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

    // ── 객실 탭 ─────────────────────────────────────────────
    // layout-map 과 같은 옵션. 탭이 화면 폭을 넘으면 드래그로 민다.
    TplSwiper.init('room-tabs', '.sub_cate_wrap .sld_list_lnb', {
      slidesPerView: 'auto',
      initialSlide: 0,
      spaceBetween: 0,
      roundLengths: true
    });

    // ── 다른 객실 ───────────────────────────────────────────
    TplSwiper.initRoomList('room-other', '.main_room .swiper-container');
  }

  global.initRoomSwipers = initRoomSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['room-hero']) initRoomSwipers();
    }, 3000);
  });
})(window);
