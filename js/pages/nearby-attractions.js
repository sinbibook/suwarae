/* ============================================================
   nearby-attractions.js — 주변여행지(원본 travel.html) 초기화

   ⚠️ **이 페이지에는 Swiper 가 없다.** 히어로는 배경 한 장이고 목록은 CSS flex 다.
      원본 custom.js 의 어느 셀렉터도 이 페이지에 매칭되지 않는다.
      매퍼가 목록을 만든 뒤 할 일이 없으므로 초기화 훅만 비워 둔다
      (매퍼가 `window.initNearbyAttractions` 를 호출하는 규약은 다른 페이지와 맞춘다).
   ============================================================ */

(function (global) {
  'use strict';

  function initNearbyAttractions() {
    /* 초기화할 스크립트 동작이 없다 */
  }

  global.initNearbyAttractions = initNearbyAttractions;
})(window);
