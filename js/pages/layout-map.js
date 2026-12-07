/* ============================================================
   layout-map.js — 객실 목록(원본 room.html 목록) 페이지 초기화

   ⚠️ **히어로는 슬라이더가 아니다.** 원본이 `.visual_box` 에 배경 한 장을 박는다.
      `.swiper-container` 자체가 없으므로 초기화하지 말 것.

   원본 custom.js 에서 이 페이지에 실제로 도는 Swiper 는 2개다.
     - `.sld_list_lnb`       객실 탭 (slidesPerView:'auto')
     - `.main_room`          객실 카드 슬라이더 (index 와 같은 옵션)

   매퍼가 탭·카드를 동적으로 만든 뒤 호출되므로 window.initLayoutMap 으로 내보내고,
   매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initLayoutMap() {
    // ── 객실 탭 ─────────────────────────────────────────────
    // 원본 custom.js 의 swiper5 그대로. 탭이 화면 폭을 넘으면 좌우로 민다.
    // ⚠️ 원본은 pagination 을 `.swiper-pagination` 으로 주는데 이 페이지에는 그 요소가
    //    없다(아래 `.main_room` 것이 잡히면 안 되므로 아예 주지 않는다).
    TplSwiper.init('layoutmap-tabs', '.sub_cate_wrap .sld_list_lnb', {
      slidesPerView: 'auto',
      initialSlide: 0,
      spaceBetween: 0,
      roundLengths: true
    });

    // ── 객실 카드 ───────────────────────────────────────────
    // index 와 같은 1열 슬라이더다.
    TplSwiper.initRoomList('layoutmap-room', '.main_room .swiper-container');
  }

  global.initLayoutMap = initLayoutMap;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['layoutmap-room']) initLayoutMap();
    }, 3000);
  });
})(window);
