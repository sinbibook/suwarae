(function (global) {
  'use strict';

  // 목록 뒤에 깔리는 장식 — 원본이 홀/짝으로 번갈아 쓴다
  var BG_ODD = 'images/common/special_img_bg.png';
  var BG_EVEN = 'images/common/travel_img_bg.png';

  function NearbyAttractionsMapper() {
    BaseDataMapper.call(this);
  }
  NearbyAttractionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  NearbyAttractionsMapper.prototype.constructor = NearbyAttractionsMapper;

  // 섹션 배정 — pages.nearbyAttractions.sections[0] 은 `hero` + `about[]` 이다.
  //   hero            → `.sub_wide_visual` + `.sub_title`
  //   about[]         → `.travel_list li` (여행지 하나 = 블록 하나)
  NearbyAttractionsMapper.prototype.getSection = function () {
    var page = this.getPages().nearbyAttractions;
    return (page && page.sections && page.sections[0]) || null;
  };

  NearbyAttractionsMapper.prototype.mapPage = function () {
    var section = this.getSection();

    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더 TRAVEL 대메뉴도 header-footer-mapper 가 같은 기준으로 숨긴다.
    if (!section || section.enabled === false) {
      // ⚠️ `?from=` 을 남긴다. 프리뷰에서 업주가 다시 「노출」로 바꾸면
      //    `js/pages/not-found.js` 가 이 값을 보고 원래 페이지로 되돌린다.
      window.location.href = '404.html?from=nearby-attractions';
      return;
    }

    this.mapPropertyNames();
    this.mapHero();
    this.mapList();

    if (typeof window.initNearbyAttractions === 'function') window.initNearbyAttractions();
  };

  NearbyAttractionsMapper.prototype.mapPropertyNames = function () {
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

  NearbyAttractionsMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  NearbyAttractionsMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero → 히어로 + `.sub_title`
  //
  // ⚠️ 원본은 히어로와 `.sub_title` 의 제목이 **둘 다 `Travel`** 이다.
  //    받을 필드가 하나뿐이라 같은 값을 양쪽에 넣는다(원본과 같은 결과).
  //    설명은 서로 다른데, `.sub_title` 쪽은 숙소명이 들어가므로 매퍼가 만든다.
  NearbyAttractionsMapper.prototype.mapHero = function () {
    var self = this;
    var section = this.getSection() || {};
    var hero = section.hero || {};
    var name = this.getPropertyName();

    var title = this.firstText(hero.title, 'Travel');
    this.setCopySlot('[data-travel-hero-title]', title, true);
    this.setCopySlot('[data-travel-title]', title, true);
    this.setCopySlot('[data-travel-hero-description]', this.cleanText(hero.description), true);
    this.setCopySlot(
      '[data-travel-subtitle]',
      name ? name + '의 아름다운 여행지를 소개합니다.' : '주변 여행지를 소개합니다.'
    );

    var images = this.blockImages(hero);
    var url = images.length ? images[0].url : '';
    if (!url) {
      var fallback = this.getPropertyImagesByCategory('surrounding')
        .concat(this.getPropertyImagesByCategory('exterior'))
        .concat(this.getPropertyImagesByCategory('thumbnail'));
      url = fallback.length ? fallback[0].url : '';
    }
    document.querySelectorAll('[data-travel-hero-bg]').forEach(function (el) {
      self.setBackground(el, url, '주변 여행지 이미지');
    });
  };

  // MAPPER: about[] → `.travel_list li`
  //
  // 블록 하나 = 원형 사진 + 이름 + 본문. 항목 수 제한이 없다.
  //
  // ⚠️ 번호(`01.`)는 `h4:before` 의 CSS counter 다 — 마크업에 넣지 않는다.
  // ⚠️ 짝수 항목은 CSS(`nth-of-type(even)`)가 좌우를 뒤집는다. 마크업은 동일하다.
  // ⚠️ 본문은 **빈 줄 기준 첫 문단이 `.cont`, 나머지가 `.info`** 다.
  //    원본이 설명과 출처·거리를 두 단락으로 나눠 두는데, `about` 블록에는 필드가
  //    하나뿐이라 문단으로 가른다(타이포는 둘이 같고 위 여백만 다르다).
  NearbyAttractionsMapper.prototype.mapList = function () {
    var self = this;
    var host = document.querySelector('[data-travel-list]');
    if (!host) return;
    host.innerHTML = '';

    var blocks = ((this.getSection() || {}).about || []).filter(function (b) {
      return b && (self.cleanText(b.title) || self.cleanText(b.description));
    });
    if (!blocks.length) {
      host.style.display = 'none';
      return;
    }
    host.style.display = '';

    blocks.forEach(function (block, index) {
      var li = document.createElement('li');

      var imgBox = document.createElement('div');
      imgBox.className = 'img_box';
      var img = document.createElement('div');
      img.className = 'img';
      var images = self.blockImages(block);
      self.setBackground(img, images.length ? images[0].url : '', '여행지 이미지');
      imgBox.appendChild(img);

      var bg = document.createElement('div');
      bg.className = 'bg';
      bg.style.background =
        "url('" + (index % 2 === 0 ? BG_ODD : BG_EVEN) + "') no-repeat 100% 100%";
      bg.style.backgroundSize = 'cover';
      imgBox.appendChild(bg);
      li.appendChild(imgBox);

      var txtBox = document.createElement('div');
      txtBox.className = 'txt_box';

      var h4 = document.createElement('h4');
      h4.textContent = self.cleanText(block.title);
      txtBox.appendChild(h4);

      var paragraphs = String(self.cleanText(block.description) || '')
        .split(/\n\s*\n/)
        .map(function (t) {
          return t.trim();
        })
        .filter(Boolean);

      if (paragraphs.length) {
        var cont = document.createElement('p');
        cont.className = 'cont';
        cont.innerHTML = self.nl2br(paragraphs[0]);
        txtBox.appendChild(cont);
      }
      if (paragraphs.length > 1) {
        var info = document.createElement('p');
        info.className = 'info';
        info.innerHTML = self.nl2br(paragraphs.slice(1).join('\n'));
        txtBox.appendChild(info);
      }

      li.appendChild(txtBox);
      host.appendChild(li);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new NearbyAttractionsMapper().initialize();
  });

  global.NearbyAttractionsMapper = NearbyAttractionsMapper;
})(window);
