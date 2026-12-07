/* ============================================================
   index.js — 메인 페이지 슬라이더 초기화
   원본 luxjay.co.kr /js/custom.js 의 Swiper 중 index 에서 실제로 도는 2개다.

   ⚠️ 원본 custom.js 는 Swiper 를 6개 만들지만 index 에서 살아 있는 것은
      `.main_visual` 과 `.main_room` 둘뿐이다.
      - `.main_about .swiper-container` → index 의 클래스는 `.main_about1` 이라
        셀렉터가 맞지 않는다(원형 사진 4장은 CSS inline-block 배치다).
      - `.main_special .swiper-container` → index 마크업에 swiper-container 가 없다.
      둘 다 초기화하면 안 된다.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initIndexSwipers 로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initIndexSwipers() {
    // ── 히어로 ──────────────────────────────────────────────
    // 기본 slide 전환 + `01 / 14` 분수 페이지네이션.
    // 재생·정지 버튼은 js/common.js 가 이 인스턴스를 찾아 제어한다
    // (그래서 키를 'visual' 로 고정한다).
    TplSwiper.initVisual('visual');

    // ── 객실 미리보기 ───────────────────────────────────────
    // 1열 슬라이더. 화살표는 `.main_room .swiper-container > .arw` 안에 있다.
    TplSwiper.initRoomList('index-room', '.main_room .swiper-container');
  }

  global.initIndexSwipers = initIndexSwipers;

  // 매퍼가 돌지 않는 경우(데이터 로드 실패 등)에도 마크업이 있으면 초기화한다
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances.visual) initIndexSwipers();
    }, 3000);
  });
})(window);
