(function (global) {
  'use strict';

  // 원본 `.room_bnr` 는 고정 레이아웃이다 — 큰 원 1장 + 작은 원 4장(2×2).
  var BANNER_SUB_COUNT = 4;

  function RoomMapper() {
    BaseDataMapper.call(this);
  }
  RoomMapper.prototype = Object.create(BaseDataMapper.prototype);
  RoomMapper.prototype.constructor = RoomMapper;

  RoomMapper.prototype.mapPage = function () {
    var rt = this.getCurrentRoomtype();

    // 객실이 하나도 없으면 상세가 성립하지 않는다 → 목록으로 보낸다.
    if (!rt) {
      window.location.href = 'layout-map.html';
      return;
    }

    this.mapPropertyNames();
    this.mapHero(rt);
    this.renderRoomTabs('[data-room-tabs]', rt.id);
    this.mapRoomInfo(rt);
    this.mapBanner(rt);
    this.mapFloorplan(rt);
    this.mapLandscape();
    this.renderRoomSlides('[data-room-other-slides]');

    if (typeof window.initRoomSwipers === 'function') window.initRoomSwipers();
  };

  RoomMapper.prototype.mapPropertyNames = function () {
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

  // URL 의 `?room_id=` 로 객실을 고른다.
  //
  // ⚠️ 그룹(`groupName`)이 있으면 헤더 메뉴·객실 카드는 **그룹의 첫 객실**로 링크한다.
  //    하지만 상세 자체는 **들어온 객실 그대로** 보여준다 — 탭에서 그룹의 두 번째 객실을
  //    눌렀는데 첫 객실로 튕기면 그 객실에 영영 도달할 수 없다.
  //    (`getRoomMenuItems` 의 대표 객실 정규화를 여기서는 쓰지 않는 이유다)
  RoomMapper.prototype.getRoomIdFromUrl = function () {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get('room_id') || params.get('id') || '';
    } catch (e) {
      return '';
    }
  };

  RoomMapper.prototype.getCurrentRoomtype = function () {
    var roomtypes = this.getRoomtypes();
    if (!roomtypes.length) return null;

    var id = this.getRoomIdFromUrl();
    if (id) {
      var found = roomtypes.filter(function (rt) {
        return String(rt.id) === String(id);
      })[0];
      if (found) return found;
    }
    return roomtypes[0];
  };

  // `pages.room[]` 에서 이 객실의 블록을 찾는다 (id 매칭).
  RoomMapper.prototype.getSection = function (rt) {
    var pages = this.getPages().room || [];
    var entry = pages.filter(function (p) {
      return rt && String(p.id) === String(rt.id);
    })[0];
    return (entry && entry.sections && entry.sections[0]) || {};
  };

  RoomMapper.prototype.blockImages = function (block) {
    return this.getSelectedImages((block && block.images) || []).filter(function (img) {
      return img && img.url;
    });
  };

  RoomMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // 객실 사진 pool — 히어로 / 배너가 같이 쓴다.
  //   interior → thumbnail → exterior 순, URL 중복 제거.
  //   원본 히어로는 객실 사진(interior)을 처음부터 돈다 — 목록 카드 컷(thumbnail)이 맨 앞에 서면 첫 장이 달라진다.
  // ⚠️ 평면도 · 마커 사본(room_bnr:N)은 섞이지 않는다 (`getRoomtypeImages` 가 거른다).
  RoomMapper.prototype.getRoomImages = function (rt) {
    var self = this;
    var seen = {};
    var pool = [];
    ['roomtype_interior', 'roomtype_thumbnail', 'roomtype_exterior'].forEach(function (category) {
      self.getRoomtypeImages(rt, category).forEach(function (img) {
        if (!img || !img.url || seen[img.url]) return;
        seen[img.url] = true;
        pool.push(img);
      });
    });
    return pool;
  };

  // MAPPER: 현재 객실 사진 → 히어로 슬라이더
  //
  // ⚠️ `pages.room[].hero.images` 가 있으면 그것을 우선 쓴다(업주가 고른 순서).
  //    비면 객실 사진 전체로 떨어진다 — 원본이 객실 사진을 전부 도는 구조다.
  RoomMapper.prototype.mapHero = function (rt) {
    var self = this;
    var wrapper = document.querySelector('[data-room-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    var section = this.getSection(rt);
    var urls = this.blockImages(section.hero).map(function (img) {
      return img.url;
    });
    if (!urls.length) {
      urls = this.getRoomImages(rt).map(function (img) {
        return img.url;
      });
    }

    if (!urls.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '객실 이미지');
      wrapper.appendChild(empty);
      return;
    }

    urls.forEach(function (url) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, url, '객실 이미지');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: 객실명 / 구조 / 인원 / 평형 / 집기품목 → `.sub_title` + 표
  //
  // ⚠️ 제목은 **객실명**이다. 그룹명이 아니다 — 그룹명은 헤더 메뉴·객실 카드에서만 쓴다.
  // ⚠️ `[data-room-name]` 등은 PC/모바일 표에 중복으로 있다. querySelectorAll 로 전부 채운다.
  RoomMapper.prototype.mapRoomInfo = function (rt) {
    var room = this.findRoomById(rt.id);
    var name = this.getRoomtypeName(rt);
    var structure = this.formatRoomStructure(room);

    this.setCopySlot('[data-room-name]', name);
    this.setCopySlot('[data-room-structure]', structure);

    var base = room && room.baseOccupancy;
    var max = room && room.maxOccupancy;
    this.setCopySlot('[data-room-base-occupancy]', base ? String(base) : '');
    this.setCopySlot('[data-room-max-occupancy]', max ? String(max) : '');

    // 평형 — 원본 표기는 `90.00평` 이다
    // ⚠️ 배포 데이터(rooms[])에는 `sizePyeong` 이 오지 않고 `size`(㎡)만 온다 — 다른 템플릿이
    //    「sizePyeong 미전송 대비」로 ㎡ 를 환산하는 이유다. PET 만 sizePyeong 을 읽어 평형 칸이
    //    늘 비었다(강릉 수와래 2026-12-07). 평 값이 있으면 그대로, 없으면 ㎡ ÷ 3.305785.
    var pyeongNum = null;
    if (room && room.sizePyeong !== null && room.sizePyeong !== undefined && room.sizePyeong !== '') {
      pyeongNum = Number(room.sizePyeong);
    } else if (room && Number(room.size)) {
      pyeongNum = Number(room.size) / 3.305785;
    }
    this.setCopySlot(
      '[data-room-size]',
      pyeongNum !== null && !isNaN(pyeongNum) ? pyeongNum.toFixed(2) + '평' : ''
    );

    // 집기품목 — 없으면 `집기품목 :` 만 남는 빈 줄이 되므로 `<li>` 째 숨긴다
    var amenities = (room && room.amenities) || [];
    var text = amenities
      .filter(function (a) {
        return a && String(a).trim();
      })
      .join(', ');
    document.querySelectorAll('[data-room-amenities]').forEach(function (el) {
      el.textContent = text;
    });
    document.querySelectorAll('[data-room-amenities-wrap]').forEach(function (el) {
      el.style.display = text ? '' : 'none';
    });
  };

  // MAPPER: gallery.images → `.room_bnr` (큰 원 1장 + 작은 원 4장)
  //
  // 원본은 이 5칸에 **손으로 고른 사진**을 넣는다(객실 사진 순서와 무관하다).
  // 그래서 `pages.room[].gallery.images` → 원본이 고른 5칸의 마커 사본(room_bnr:N) → 객실 사진 pool 순으로 쓴다.
  //
  // ⚠️ 고정 레이아웃이라 5장을 넘기면 잘라내고, 모자라면 있는 만큼만 만든다
  //    (빈 원을 세우지 않는다). 한 장도 없으면 placeholder 로 자리를 보여 준다.
  RoomMapper.prototype.mapBanner = function (rt) {
    var self = this;
    var section = this.getSection(rt);

    var picks = this.blockImages(section.gallery);
    if (!picks.length) picks = this.pickMarkedPhotos(rt.images, 'room_bnr');
    if (!picks.length) picks = this.getRoomImages(rt);

    // 큰 원 — 고른 목록의 첫 장
    var main = picks[0];
    document.querySelectorAll('[data-room-banner-main]').forEach(function (el) {
      self.setBackground(el, main && main.url, '객실 이미지');
    });

    var list = document.querySelector('[data-room-banner-list]');
    if (!list) return;
    list.innerHTML = '';

    var subs = picks.slice(1, 1 + BANNER_SUB_COUNT);
    // 한 장도 없으면 placeholder 4칸을 세워 매핑 위치를 보여 준다
    var count = subs.length || BANNER_SUB_COUNT;

    for (var i = 0; i < count; i++) {
      var li = document.createElement('li');
      self.setBackground(li, subs[i] && subs[i].url, '객실 이미지');
      list.appendChild(li);
    }
  };

  // MAPPER: roomtype_floorplan 계열 카테고리 → 객실 평면도
  //
  // ⚠️ 없으면 **제목까지 통째로 숨긴다**(`[data-room-floorplan-section]`).
  //    배치도(layout-map)는 반대로 placeholder 를 세운다 — 그쪽은 페이지의 본론이다.
  // ⚠️ **객실당 한 장만** 둔다. 일반 객실 사진으로 폴백하지 않는다 —
  //    평면도 자리에 인테리어 사진이 들어가면 잘못된 정보다.
  RoomMapper.prototype.mapFloorplan = function (rt) {
    var image = this.getRoomFloorplanImage(rt);
    var host = document.querySelector('[data-room-floorplan]');
    var section = document.querySelector('[data-room-floorplan-section]');

    if (!image || !image.url) {
      if (section) section.style.display = 'none';
      if (host) host.innerHTML = '';
      return;
    }
    if (section) section.style.display = '';
    if (!host) return;

    host.innerHTML = '';
    var img = document.createElement('img');
    var name = this.getRoomtypeName(rt);
    ImageHelpers.setImage(img, image.url, (name ? name + ' ' : '') + '평면도');
    host.appendChild(img);
  };

  // MAPPER: 외경 밴드 — main.html / index 와 같은 규격
  RoomMapper.prototype.mapLandscape = function () {
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();
    var label = nameEn || name;

    this.setCopySlot('[data-room-landscape-title]', label ? label + ' Landscape' : 'Landscape');

    // 원본이 고른 배경(view_banner — index · main 과 같은 컷)이 1순위
    var images = this.getMarkedExterior('view_banner');
    if (!images.length) {
      images = this.getPropertyImagesByCategory('exterior').concat(
        this.getPropertyImagesByCategory('thumbnail')
      );
    }
    var url = images.length ? images[0].url : '';

    document.querySelectorAll('[data-room-banner-bg]').forEach(function (el) {
      if (url) {
        // 원본은 `no-repeat 100% 0 / 100% auto` + fixed 다 (index `.main_fixed` 와 같다)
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

    document.querySelectorAll('[data-room-banner-section]').forEach(function (el) {
      el.style.display = url ? '' : 'none';
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new RoomMapper().initialize();
  });

  global.RoomMapper = RoomMapper;
})(window);
