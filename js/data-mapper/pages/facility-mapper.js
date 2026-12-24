(function (global) {
  'use strict';

  // 원본 두 번째 `.special_bnr` 의 `ul.img_box` 는 2칸 고정이다
  // (`width:calc(50% - 11px)` + `li + li {margin-left:22px}`).
  var SUB_IMAGE_COUNT = 2;

  function FacilityMapper() {
    BaseDataMapper.call(this);
  }
  FacilityMapper.prototype = Object.create(BaseDataMapper.prototype);
  FacilityMapper.prototype.constructor = FacilityMapper;

  // 원본 `special1~8.html` 은 시설마다 한 장씩 있는 **상세** 페이지다.
  // 내용은 `property.facilities[]` 가 원천이고, 문구는 `pages.facility[]` 가 1순위다.
  //
  //   facilities[i].images      → 히어로 슬라이드 / 본문 사진
  //   pages.facility[i].hero    → `.sub_title` (영문 시설명 / 한 줄 설명)
  //   pages.facility[i].about   → 첫 번째 `.special_bnr` (Information)
  //   ...about.images[1~2] → 두 번째 `.special_bnr` (원형 사진 2장, Notice 글 칸 없음)
  FacilityMapper.prototype.mapPage = function () {
    var facility = this.getCurrentFacility();

    // 시설을 하나도 등록하지 않으면 이 페이지가 성립하지 않는다 → 404.
    // 헤더 SPECIAL 메뉴도 header-footer-mapper 가 같은 기준으로 숨긴다.
    if (!facility) {
      window.location.href = '404.html';
      return;
    }

    this.mapPropertyNames();
    this.mapHero(facility);
    this.renderFacilityTabs(facility);
    this.mapInfo(facility);
    this.mapNotice(facility);

    if (typeof window.initFacilitySwipers === 'function') window.initFacilitySwipers();
  };

  FacilityMapper.prototype.mapPropertyNames = function () {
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

  // URL 의 `?id=` 로 시설을 고른다. 없거나 못 찾으면 첫 시설.
  FacilityMapper.prototype.getFacilityIdFromUrl = function () {
    try {
      return new URLSearchParams(window.location.search).get('id') || '';
    } catch (e) {
      return '';
    }
  };

  FacilityMapper.prototype.getCurrentFacility = function () {
    // getFacilities() 는 displayOrder 순 — 헤더 서브메뉴 / index 카드와 같은 순서
    var facilities = this.getFacilities();
    if (!facilities.length) return null;

    var id = this.getFacilityIdFromUrl();
    if (id) {
      var found = facilities.filter(function (f) {
        return String(f.id) === String(id);
      })[0];
      if (found) return found;
    }
    return facilities[0];
  };

  // `pages.facility[]` 에서 이 시설의 블록을 찾는다 (id 매칭).
  FacilityMapper.prototype.getSection = function (facility) {
    var pages = this.getPages().facility || [];
    var entry = pages.filter(function (p) {
      return facility && String(p.id) === String(facility.id);
    })[0];
    return (entry && entry.sections && entry.sections[0]) || {};
  };

  FacilityMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 시설 사진 — 히어로 / 본문이 같이 쓴다
  // 원본이 고른 컷의 마커 사본(special_card / special_gallery)은 뺀다 — 그 자리에서만 읽는다.
  FacilityMapper.prototype.facilityImages = function (facility) {
    var self = this;
    return this.getSelectedImages((facility && facility.images) || []).filter(function (img) {
      return img && img.url && !self.isMarkedPhoto(img);
    });
  };

  FacilityMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: facilities[i].images → 히어로 슬라이더 + `.sub_title`
  //
  // 제목은 **영문 시설명**이다(`Pet Playground`). 없으면 한글 시설명으로 떨어진다.
  FacilityMapper.prototype.mapHero = function (facility) {
    var self = this;
    var section = this.getSection(facility);
    var hero = section.hero || {};

    this.setCopySlot(
      '[data-facility-title]',
      this.firstText(hero.title, facility.nameEn, facility.name),
      true
    );
    this.setCopySlot('[data-facility-subtitle]', this.cleanText(hero.description), true);

    var wrapper = document.querySelector('[data-facility-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    var urls = this.blockImages(hero).map(function (img) {
      return img.url;
    });
    if (!urls.length) {
      urls = this.facilityImages(facility).map(function (img) {
        return img.url;
      });
    }

    if (!urls.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '시설 이미지');
      wrapper.appendChild(empty);
      return;
    }

    urls.forEach(function (url) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, url, '시설 이미지');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: property.facilities[] → 시설 탭
  //
  // ⚠️ 객실 탭과 달리 목록 링크(첫 칸)가 없다. 시설은 목록 페이지가 따로 없고 상세만 있다.
  //    그래서 `base-mapper.renderRoomTabs` 를 쓰지 않고 여기서 직접 만든다.
  FacilityMapper.prototype.renderFacilityTabs = function (current) {
    var facilities = this.getFacilities();
    var currentId = current && String(current.id);

    document.querySelectorAll('[data-facility-tabs]').forEach(function (container) {
      container.innerHTML = '';
      facilities.forEach(function (f) {
        if (!f.name || !String(f.name).trim()) return;
        var li = document.createElement('li');
        li.className = 'swiper-slide';
        if (currentId && String(f.id) === currentId) li.classList.add('on');
        var a = document.createElement('a');
        a.href = './facility.html?id=' + f.id;
        a.textContent = f.name;
        a.title = f.name; // 탭 폭이 좁으면 잘리므로 전체 문구를 툴팁으로 남긴다
        li.appendChild(a);
        container.appendChild(li);
      });
    });
  };

  // 본문 사진 3장 — [0] 큰 원(블록1), [1][2] 작은 원 2개(블록2).
  //
  // ⚠️ 원본은 이 3칸에 **손으로 고른 사진**을 넣는다. 시설 사진 순서와 무관하고
  //    시설마다 제각각이다 (`반려견동반` main=4번 subs=3,2번 / `야외수영장` main=2번 subs=1,3번).
  //    그래서 `about.images` 를 **순서 그대로** 1순위로 쓰고, 비면 크롤러가 남긴 원본 3칸의
  //    마커 사본(special_gallery:N) → 시설 사진 순서로 떨어진다.
  FacilityMapper.prototype.bodyImages = function (facility) {
    var picks = this.blockImages(this.getSection(facility).about);
    if (picks.length) return picks;
    // 원본 3칸 마커가 3개가 안 되면(편의 및 주변 시설처럼 원본 칸이 비었거나 직원이 사진을 바꾼 경우)
    // 남은 시설 사진으로 3칸을 채운다 — 아래 작은 원이 1개만 나오지 않게 (baileypoolvilla 2026-12-08).
    var images = (facility && facility.images) || [];
    picks = this.pickMarkedPhotos(images, 'special_gallery');
    if (picks.length) return this.fillPhotos(picks, this.getSelectedImages(images), 1 + SUB_IMAGE_COUNT);
    return this.facilityImages(facility);
  };

  // MAPPER: about → 첫 번째 `.special_bnr` (Information)
  //
  // 본문 = 시설 설명 + 한 줄 띄고 + 시설 이용안내(블록정보 값, `facilities[i].usageGuide`).
  //   설명은 `about.description`(컨텐츠설정) 1순위, 없으면 `facilities[i].description`.
  // ⚠️ 2026-12-07 이력: 수와래 요청으로 블록정보(usageGuide)만 보여주게 했다가(3ad1975),
  //    같은 날 「시설설명 + 이용안내 함께」 요청으로 A · B · H · I · J · KIDS1 과 같은 방식으로 바꿨다.
  // ⚠️ 설명과 이용안내가 같은 글이거나 한쪽이 다른 쪽을 품으면(수와래 애견동반) 한 번만 보여준다.
  // 사진은 `about.images[0]`.
  FacilityMapper.prototype.mapInfo = function (facility) {
    var self = this;
    var about = this.getSection(facility).about || {};

    this.setCopySlot('[data-facility-info-title]', this.firstText(about.title, 'Information'));
    this.setCopySlot(
      '[data-facility-info-text]',
      this.joinBodyGuide(
        this.firstText(about.description, facility.description),
        this.cleanText(facility.usageGuide)
      ),
      true
    );

    var picks = this.bodyImages(facility);
    var url = picks.length ? picks[0].url : '';

    document.querySelectorAll('[data-facility-main-image]').forEach(function (el) {
      self.setBackground(el, url, '시설 이미지');
    });
  };

  // 설명 + 이용안내 잇기 — 같은 글(공백 차이 무시)이거나 한쪽이 다른 쪽을 품으면 긴 쪽 하나만.
  FacilityMapper.prototype.joinBodyGuide = function (body, guide) {
    body = body || '';
    guide = guide || '';
    if (!body || !guide) return body || guide;
    var norm = function (v) {
      return String(v).replace(/\s+/g, '');
    };
    var b = norm(body);
    var g = norm(guide);
    if (b.indexOf(g) !== -1) return body;
    if (g.indexOf(b) !== -1) return guide;
    return body + '\n\n' + guide;
  };

  // MAPPER: 두 번째 `.special_bnr` — 원형 사진 2장만 (Notice 글 칸은 2026-12-07 삭제)
  //
  // ⚠️ 사진이 한 장도 없으면 블록째 숨긴다 — 빈 원 2개만 남지 않게.
  // ⚠️ 사진은 첫 블록이 쓴 장을 빼고 이어서 2장 집는다(같은 사진이 두 번 나오지 않게).
  FacilityMapper.prototype.mapNotice = function (facility) {
    var self = this;

    // 큰 원([0]) 다음 2장. `about.images` 가 원본 선택 순서를 그대로 담고 있다.
    var picks = this.bodyImages(facility).slice(1, 1 + SUB_IMAGE_COUNT);

    document.querySelectorAll('[data-facility-notice-section]').forEach(function (el) {
      el.style.display = picks.length ? '' : 'none';
    });

    var list = document.querySelector('[data-facility-sub-images]');
    if (!list) return;
    list.innerHTML = '';

    picks.forEach(function (pick) {
      var li = document.createElement('li');
      self.setBackground(li, pick.url, '시설 이미지');
      list.appendChild(li);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new FacilityMapper().initialize();
  });

  global.FacilityMapper = FacilityMapper;
})(window);
