(function (global) {
  'use strict';

  // 원본 `.view_bnr` 는 4칸 고정 레이아웃이다
  // (`width:calc(25% - 16.5px)` + `li + li {margin-left:22px}`).
  var VIEW_CARD_COUNT = 4;
  // 원본 `.about_bnr .img_box` 는 2열 × 2줄(사진 4장)이다. 3장 이상이면 둘째 줄로 넘어간다.
  // 예전엔 2장까지만 그려, 직원이 4장 올린 블록도 앞 2장만 보였다(dangdangi.kr 2026-12-08).
  var ABOUT_IMAGE_COUNT = 4;

  function MainMapper() {
    BaseDataMapper.call(this);
  }
  MainMapper.prototype = Object.create(BaseDataMapper.prototype);
  MainMapper.prototype.constructor = MainMapper;

  MainMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapAboutBlocks();
    this.mapViewImages();
    this.mapBanner();

    if (typeof window.initMainSwipers === 'function') window.initMainSwipers();
  };

  // 섹션 배정 — pages.main.sections[0] 은 `hero` + `about[]` 둘뿐이다.
  //
  //   hero.images       → 히어로 슬라이더 (원본 view.html 의 외경 사진)
  //   hero.title/desc   → `.sub_title` (`About Pension` / 한 줄 설명)
  //   about[]           → `.about_bnr` 블록 반복
  //   about[1] (2번째 블록) → 외경 영역(`.sub_title` + `.view_bnr` 4칸) (2026-12-08)
  //
  // ⚠️ 히어로 **문구**(`About` / `사랑하는 반려견을 위해~`)는 여기서 오지 않는다.
  //    원본 장식 문구라 마크업에 하드코딩돼 있다 (사용자 결정 2026-09-14).
  //    `hero.title/description` 은 그 아래 `.sub_title` 이 가져간다.
  MainMapper.prototype.getSection = function () {
    var page = this.getPages().main;
    return (page && page.sections && page.sections[0]) || {};
  };

  MainMapper.prototype.mapPropertyNames = function () {
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();
    document.querySelectorAll('[data-property-name-en]').forEach(function (el) {
      el.textContent = nameEn;
    });
    document.querySelectorAll('[data-property-name]').forEach(function (el) {
      el.textContent = name;
    });
    this.applyPropertyCaptions();
  };

  MainMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 값이 없으면 요소째 숨긴다. `.sub_title` 은 위아래 여백이 88/86px 이라
  // 빈 제목을 남기면 문구 없는 띠가 들어간다.
  MainMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // 숙소 외경 사진. `.view_bnr` 와 하단 배너가 같은 소스를 쓴다.
  MainMapper.prototype.exteriorImages = function () {
    var list = this.getPropertyImagesByCategory('exterior');
    if (!list.length) list = this.getPropertyImagesByCategory('thumbnail');
    if (!list.length) list = this.getPropertyImagesByCategory('commonArea');
    return list.filter(function (img) {
      return img && img.url;
    });
  };

  // MAPPER: hero → 히어로 슬라이더 + `.sub_title`
  //
  // 사진은 외경(`hero.images`)이고, 비면 숙소 외경 → 대표 사진으로 폴백한다.
  MainMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};

    this.setCopySlot('[data-main-title]', this.firstText(hero.title, 'About Pension'), true);
    this.setCopySlot('[data-main-description]', this.cleanText(hero.description), true);

    var wrapper = document.querySelector('[data-main-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    var urls = this.blockImages(hero).map(function (img) {
      return img.url;
    });
    if (!urls.length) {
      urls = this.exteriorImages().map(function (img) {
        return img.url;
      });
    }

    if (!urls.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '외경 이미지');
      wrapper.appendChild(empty);
      return;
    }

    urls.forEach(function (url) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, url, '외경 이미지');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: about[] → `.about_bnr` 블록 반복
  //
  // 블록 하나 = `dl.txt_box`(dt 제목 + dd 본문) + `ul.img_box`(원형 사진 최대 4장, 2열).
  // 항목 수 제한이 없다 — 업주가 블록을 추가하면 그만큼 늘어난다.
  //
  // ⚠️ `.ico01`(장식 강아지)은 **첫 블록에만** 붙인다. 원본에 `.about_bnr` 가 하나뿐이라
  //    장식도 하나다. 블록마다 붙이면 같은 그림이 반복돼 지저분해진다.
  // ⚠️ 사진이 없는 블록은 `ul.img_box` 를 만들지 않는다. 빈 `ul` 이 47.1% 폭을 먹어
  //    글 칸이 반쪽으로 줄어든다.
  MainMapper.prototype.mapAboutBlocks = function () {
    var self = this;
    var host = document.querySelector('[data-main-about-list]');
    if (!host) return;
    host.innerHTML = '';

    var landscape = this.getLandscapeBlock();
    var blocks = (this.getSection().about || []).filter(function (b) {
      return (
        b &&
        b !== landscape &&
        (self.cleanText(b.title) || self.cleanText(b.description) || (b.images || []).length)
      );
    });
    if (!blocks.length) {
      host.style.display = 'none';
      return;
    }
    host.style.display = '';

    blocks.forEach(function (block, index) {
      var wrap = document.createElement('div');
      wrap.className = 'about_bnr inner';

      // 장식 아이콘 — 첫 블록에만
      if (index === 0) {
        var ico = document.createElement('div');
        ico.className = 'ico01';
        ico.style.background = "url('images/common/ico_title01.png') no-repeat 100% 100%";
        ico.style.backgroundSize = 'cover';
        wrap.appendChild(ico);
      }

      var dl = document.createElement('dl');
      dl.className = 'txt_box';
      var title = self.cleanText(block.title);
      var description = self.cleanText(block.description);
      if (title) {
        var dt = document.createElement('dt');
        dt.textContent = title;
        dl.appendChild(dt);
      }
      if (description) {
        var dd = document.createElement('dd');
        dd.innerHTML = self.nl2br(description);
        dl.appendChild(dd);
      }
      wrap.appendChild(dl);

      var images = self.blockImages(block).slice(0, ABOUT_IMAGE_COUNT);
      if (images.length) {
        var ul = document.createElement('ul');
        ul.className = 'img_box';
        images.forEach(function (image) {
          var li = document.createElement('li');
          var img = document.createElement('div');
          img.className = 'img';
          self.setBackground(img, image.url, '소개 이미지');
          li.appendChild(img);
          ul.appendChild(li);
        });
        wrap.appendChild(ul);
      }

      host.appendChild(wrap);
    });
  };

  // 소개 2번째 블록 = 외경 영역 (2026-12-08 요청)
  //
  // 소개 1번째 블록은 지금처럼 `.about_bnr`, 2번째 블록은 제목과 상관없이 「제목 + 문구 + 원형 사진 4장」
  // 외경 영역으로 그린다. 3번째 이후 블록은 다시 `.about_bnr` 로 1번째 블록 아래에 붙는다.
  // 크롤러는 about[1] 을 제목 `Landscape` + 원본 `.view_bnr` 4장으로 넣는다.
  // ⚠️ 처음엔 제목이 Landscape 인 블록만 골랐다(7a9c548). 직원이 2번째 블록을 다른 제목으로 만들면
  //    소개 칸에 그대로 남아 「2번째 블록 = Landscape」 요청과 달라 위치 기준으로 바꿨다.
  //    그래서 12-08 이전 임포트분(about[1] 이 About Pet Pension 같은 글 블록)도 사이트 배포하면
  //    그 블록이 외경 영역으로 옮겨 간다.
  MainMapper.prototype.getLandscapeBlock = function () {
    var b = (this.getSection().about || [])[1];
    if (!b) return null;
    var hasContent = this.cleanText(b.title) || this.cleanText(b.description) || this.blockImages(b).length;
    return hasContent ? b : null;
  };

  // MAPPER: Landscape 블록 / property.images[0].exterior → `.view_bnr` (원형 사진 4장)
  //
  // Landscape 블록(getLandscapeBlock)의 제목 · 본문 · 사진이 1순위.
  // 블록이 없거나 사진이 없으면 원본 view.html 이 고른 4칸(view_card:N), 없으면 외경 앞에서부터.
  // ⚠️ 4칸 고정 레이아웃이라 5장 이상은 잘라내고, 4장이 안 되면 있는 만큼만 만든다.
  //    한 장도 없으면 placeholder 4칸을 세워 매핑 위치를 보여 준다.
  MainMapper.prototype.mapViewImages = function () {
    var self = this;
    var list = document.querySelector('[data-main-view-list]');
    if (!list) return;
    list.innerHTML = '';

    var landscape = this.getLandscapeBlock();
    if (landscape) {
      var title = this.cleanText(landscape.title) || 'Landscape';
      var description = this.cleanText(landscape.description);
      document.querySelectorAll('[data-main-view-title]').forEach(function (el) {
        el.textContent = title;
      });
      if (description) {
        document.querySelectorAll('[data-main-view-description]').forEach(function (el) {
          el.innerHTML = self.nl2br(description);
        });
      }
    }

    // 마커가 4개가 안 되면(직원이 외경을 정리하며 사본을 지운 경우, baileypoolvilla 2026-12-08)
    // 같은 외경 묶음의 다른 사진으로 4칸을 채운다.
    var marked = this.getMarkedExterior('view_card');
    var fallback = marked.length
      ? this.fillPhotos(marked, this.getMarkedExteriorSet('view_card'), VIEW_CARD_COUNT)
      : this.exteriorImages().slice(0, VIEW_CARD_COUNT);

    // 소개 2번째 블록 사진이 1순위. 4장이 안 되면 위 외경 사진으로 4칸을 채운다 —
    // 「Landscape + 사진 4장」 구조로 고정 (2026-12-08 요청)
    var own = landscape ? this.blockImages(landscape) : [];
    var images = own.length ? this.fillPhotos(own, fallback, VIEW_CARD_COUNT) : fallback;
    var count = images.length || VIEW_CARD_COUNT;

    for (var i = 0; i < count; i++) {
      var li = document.createElement('li');
      self.setBackground(li, images[i] && images[i].url, '외경 이미지');
      list.appendChild(li);
    }
  };

  // MAPPER: property.nameEn + property.images[0].exterior → 하단 고정 배너
  //
  // 제목은 `{영문 숙소명} Landscape`, 아랫줄은 마크업에 하드코딩된 원본 문구다.
  // 배경은 `.view_bnr` 가 쓰지 않은 다음 사진을 골라 같은 그림이 두 번 나오지 않게 한다.
  MainMapper.prototype.mapBanner = function () {
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();
    var label = nameEn || name;

    this.setCopySlot('[data-main-banner-title]', label ? label + ' Landscape' : 'Landscape');

    // 원본이 고른 배경(view_banner)이 1순위.
    // 없으면 `.view_bnr` 가 앞 4장을 쓰므로 5번째를 우선 고르고, 없으면 첫 장으로 돌아간다
    var images = this.exteriorImages();
    var picked = this.getMarkedExterior('view_banner')[0] || images[VIEW_CARD_COUNT] || images[0];
    var url = picked && picked.url;

    document.querySelectorAll('[data-main-banner-bg]').forEach(function (el) {
      if (url) {
        // 원본은 `no-repeat 100% 0 / 100% auto` + fixed 다. setBackground 의 cover/center 로
        // 덮으면 시차 효과가 죽으므로 여기서 직접 지정한다 (index `.main_fixed` 와 같다).
        el.style.backgroundImage = 'url(' + url + ')';
        el.style.backgroundRepeat = 'no-repeat';
        el.style.backgroundPosition = '100% 0';
        el.style.backgroundSize = '100% auto';
        el.style.backgroundAttachment = 'fixed';
        el.classList.remove('empty-image-placeholder');
      } else {
        ImageHelpers.applyBackgroundPlaceholder(el, '외경 이미지');
      }
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new MainMapper().initialize();
  });

  global.MainMapper = MainMapper;
})(window);
