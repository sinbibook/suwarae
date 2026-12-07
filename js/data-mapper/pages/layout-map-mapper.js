(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function LayoutMapMapper() {
    BaseDataMapper.call(this);
  }
  LayoutMapMapper.prototype = Object.create(BaseDataMapper.prototype);
  LayoutMapMapper.prototype.constructor = LayoutMapMapper;

  // 섹션 배정 — pages.layoutMap.sections[0] 은 `hero` + `about` 둘뿐이다.
  //
  //   hero.images       → `.visual_box` 배경 (슬라이더가 아니라 한 장이다)
  //   hero.title/desc   → `.visual_txt` (`Rooms Preview` / 한 줄 설명)
  //   about.title/desc  → `.sub_title` (`Room Layout` / `배치도 안내`)
  //   about.images      → `.room_bnr` 배치도 이미지
  //
  // ⚠️ `.main_room` 의 제목 2줄(`Room Preview` / 영문 한 줄)은 받을 블록이 없어
  //    마크업에 하드코딩돼 있다. 원본 장식 문구다.
  LayoutMapMapper.prototype.getSection = function () {
    var page = this.getPages().layoutMap;
    return (page && page.sections && page.sections[0]) || null;
  };

  LayoutMapMapper.prototype.mapPage = function () {
    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더의 '미리보기' li 숨김과 대메뉴 ROOMS 이동처(첫 객실 상세)도
    // header-footer-mapper 가 같은 기준(isLayoutMapEnabled)으로 정한다.
    if (!this.isLayoutMapEnabled()) {
      // ⚠️ `?from=` 을 남긴다. 프리뷰에서 업주가 다시 「노출」로 바꾸면
      //    `js/pages/not-found.js` 가 이 값을 보고 원래 페이지로 되돌린다.
      window.location.href = '404.html?from=layout-map';
      return;
    }

    this.mapPropertyNames();
    this.mapHero();
    this.mapIntro();
    this.mapLayoutImages();
    // 객실 탭 — 목록 페이지라 활성 객실이 없다(첫 칸 `RoomPreview` 가 `.on`)
    this.renderRoomTabs('[data-room-tabs]', null);
    this.renderRoomSlides('[data-layoutmap-room-slides]');

    if (typeof window.initLayoutMap === 'function') window.initLayoutMap();
  };

  LayoutMapMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 값이 없으면 요소째 숨긴다. `.sub_title` 은 위아래 여백이 88/86px 이라
  // 빈 제목을 남기면 문구 없는 띠가 들어간다.
  LayoutMapMapper.prototype.setCopySlot = function (selector, value, asHtml) {
    var self = this;
    document.querySelectorAll(selector).forEach(function (el) {
      if (!value) {
        el.textContent = '';
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      if (asHtml) el.innerHTML = self.nl2br(value);
      else el.textContent = value;
    });
  };

  LayoutMapMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 객실 대표 사진 — 히어로 배경 폴백에 쓴다.
  LayoutMapMapper.prototype.firstRoomThumbUrl = function () {
    var self = this;
    var items = this.getRoomMenuItems();
    for (var i = 0; i < items.length; i++) {
      var url = self.getRoomThumbUrl(self.getRoomMenuRoomtype(items[i]));
      if (url) return url;
    }
    return '';
  };

  // MAPPER: hero → `.sub_wide_visual`
  //
  // ⚠️ 배경 **한 장**이다. 원본에 `.swiper-container` 가 없다.
  //    사진이 없으면 객실 대표 사진 → 숙소 외경 순으로 폴백한다.
  LayoutMapMapper.prototype.mapHero = function () {
    var hero = (this.getSection() || {}).hero || {};

    this.setCopySlot(
      '[data-layoutmap-hero-title]',
      this.firstText(hero.title, 'Rooms Preview'),
      true
    );
    this.setCopySlot('[data-layoutmap-hero-description]', this.cleanText(hero.description), true);

    var images = this.blockImages(hero);
    var url = images.length ? images[0].url : '';
    if (!url) url = this.firstRoomThumbUrl();
    if (!url) {
      var fallback = this.getPropertyImagesByCategory('exterior').concat(
        this.getPropertyImagesByCategory('thumbnail')
      );
      url = fallback.length ? fallback[0].url : '';
    }

    var self = this;
    document.querySelectorAll('[data-layoutmap-hero-bg]').forEach(function (el) {
      self.setBackground(el, url, '객실 이미지');
    });
  };

  // MAPPER: about.title / about.description → `.sub_title`
  LayoutMapMapper.prototype.mapIntro = function () {
    var about = (this.getSection() || {}).about || {};
    this.setCopySlot('[data-layoutmap-title]', this.firstText(about.title, 'Room Layout'), true);
    this.setCopySlot('[data-layoutmap-description]', this.cleanText(about.description), true);
  };

  // MAPPER: about.images → `.room_bnr` (배치도 이미지)
  //
  // ⚠️ 비어도 영역을 숨기지 않는다. 배치도는 이 페이지 이름이 가리키는 본 목적이라,
  //    없다고 숨기면 객실 목록만 남아 layout-map 이 아니게 된다.
  //    (room.html 의 평면도는 부가 정보라 반대로 영역째 숨긴다)
  //
  // ⚠️ 원본 CSS 에 배치도 `<img>` 전용 규칙이 없다. `.inner` 폭과 `reset.css` 의
  //    `img{max-width:100%}` 로만 선다.
  LayoutMapMapper.prototype.mapLayoutImages = function () {
    var self = this;
    var about = (this.getSection() || {}).about || {};
    var images = this.blockImages(about);

    var host = document.querySelector('[data-layoutmap-images]');
    if (!host) return;
    host.innerHTML = '';

    if (!images.length) {
      ImageHelpers.applyBackgroundPlaceholder(host, '배치도');
      host.style.minHeight = '320px';
      return;
    }
    host.classList.remove('empty-image-placeholder');
    host.style.backgroundImage = '';
    host.style.minHeight = '';

    var name = this.getPropertyName();
    images.forEach(function (image) {
      var img = document.createElement('img');
      var label = self.cleanText(image.description) || (name ? name + ' 배치도' : '배치도');
      // URL 이 죽어 있으면(크롤링 당시 경로가 사라진 숙소가 있다) placeholder 로 떨어뜨린다
      ImageHelpers.setImage(img, image.url, label);
      host.appendChild(img);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new LayoutMapMapper().initialize();
  });

  global.LayoutMapMapper = LayoutMapMapper;
})(window);
