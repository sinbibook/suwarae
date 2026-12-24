(function (global) {
  'use strict';

  // 원본 `.main_special .bnr_li` 는 3칸 고정 레이아웃이다
  // (`width:calc(33.3% - 16.666px)` + `li + li {margin-left:25px}`).
  var SPECIAL_CARD_COUNT = 3;
  // 원본 `.main_about1 .bnr_li` 는 4칸 고정이다 (`width:calc(25% - 30px)`).
  var ABOUT_CARD_COUNT = 4;

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  // ── 랜딩 진입 판단 ─────────────────────────────────────────
  // index.html 진입을 landing.html 로 돌려야 하면 true. 쿼리 파라미터 없이 "어디서 왔는지(referrer)" 로 가른다.
  //   - 어드민 프리뷰 iframe → false (운영자가 "홈" 탭을 직접 볼 수 있어야 한다)
  //   - pages.landing.sections[0].enabled !== true → false (명시적으로 켠 경우만. 어드민 저장 시
  //     undefined 는 JSON 에서 키째 빠지므로, 누락을 '켜짐' 으로 보면 랜딩을 안 쓰는 숙소가 튕긴다)
  //   - 같은 사이트 안에서 넘어옴 → false (헤더/푸터 로고, 랜딩의 자기 자신 카드)
  //   - 랜딩 카드에 등록된 연결 숙소 도메인에서 넘어옴 → false (그 숙소 랜딩의 카드를 눌러 온 경우)
  //   - 그 외(주소 직접 입력·즐겨찾기·검색/외부 링크) → true
  function shouldEnterLanding(landingPage) {
    if (window.top !== window.self) return false;

    var section = landingPage && landingPage.sections && landingPage.sections[0];
    if (!section || section.enabled !== true) return false;

    return !isFromSameSite() && !isFromAdminPreview() && !isFromLinkedProperty(section);
  }

  function getReferrerUrl() {
    try {
      return document.referrer ? new URL(document.referrer) : null;
    } catch (e) {
      return null;
    }
  }

  function isFromSameSite() {
    var ref = getReferrerUrl();
    return !!ref && ref.origin === window.location.origin;
  }

  // 어드민 미리보기 사이트(템플릿 미리보기)의 랜딩 카드를 눌러 온 경우.
  // 미리보기에서도 카드는 실제 사이트 랜딩처럼 그 숙소 홈으로 가야 하므로 랜딩을 건너뛴다.
  function isFromAdminPreview() {
    var ref = getReferrerUrl();
    return !!ref && normalizeHost(ref.host) === 'sinbibook.github.io';
  }

  // 크로스 도메인 referrer 는 브라우저 기본 정책상 origin 만 오므로 호스트로만 비교한다 (www. 유무는 무시).
  function isFromLinkedProperty(section) {
    var ref = getReferrerUrl();
    if (!ref) return false;

    var refHost = normalizeHost(ref.host);
    return ((section && section.about) || []).some(function (card) {
      var domain = card && typeof card.domain === 'string' ? card.domain.trim() : '';
      if (!domain) return false;
      try {
        var url = new URL(/^https?:\/\//i.test(domain) ? domain : 'https://' + domain);
        return normalizeHost(url.host) === refHost;
      } catch (e) {
        return false;
      }
    });
  }

  // 랜딩으로 이동을 시작했으면 true. location.replace 는 즉시 페이지를 떠나지 않으므로,
  // 그 사이 다른 매핑(헤더 등)이 끝나며 부르는 __tplReveal 이 index 를 잠깐 드러내지 않게 막는 데 쓴다.
  var leavingToLanding = false;

  function goToLanding() {
    leavingToLanding = true;
    window.location.replace('landing.html');
  }

  function normalizeHost(host) {
    return String(host || '')
      .toLowerCase()
      .replace(/^www\./, '');
  }

  function IndexMapper() {
    BaseDataMapper.call(this);
  }
  IndexMapper.prototype = Object.create(BaseDataMapper.prototype);
  IndexMapper.prototype.constructor = IndexMapper;

  IndexMapper.prototype.mapPage = function () {
    if (this.maybeRedirectToLanding()) return;

    this.mapPropertyNames();
    this.mapSignatureVideo();
    this.mapHero();
    this.mapAbout();
    this.mapRooms();
    this.mapLandscape();
    this.mapSpecial();

    if (typeof window.initIndexSwipers === 'function') window.initIndexSwipers();
  };

  // 루트 가드: 랜딩 진입 대상이면 index.html 진입을 landing.html 로 되돌린다 (판단은 shouldEnterLanding).
  IndexMapper.prototype.maybeRedirectToLanding = function () {
    if (!shouldEnterLanding(this.getPages().landing)) return false;

    goToLanding();
    return true;
  };

  // 섹션 배정 — pages.index.sections[0] 의 블록 5개가 원본 섹션 5개와 1:1 이다.
  //
  //   hero      → .main_visual   (풀높이 슬라이더 + 가운데 2줄)
  //   essence   → .main_about1   (About Pension — 원형 사진 4장)
  //   signature → .main_room     (Room Preview — 제목 2줄, 카드는 roomtypes[])
  //   gallery   → .main_fixed    (외경 밴드 — 고정 배경 1장 + 제목 2줄)
  //   closing   → .main_special  (Special Preview — 제목 2줄 + 우측 원형 사진)
  //
  // ⚠️ 부대시설 카드 3장은 `closing.images` 가 아니라 `property.facilities[]` 에서 온다.
  //    헤더 SPECIAL 서브메뉴 / facility.html 과 같은 소스·같은 순서여야 한다.
  IndexMapper.prototype.getSection = function () {
    var page = this.getPages().index;
    return (page && page.sections && page.sections[0]) || {};
  };

  IndexMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 블록의 isSelected 이미지 목록
  IndexMapper.prototype.blockImages = function (key) {
    var block = this.getSection()[key] || {};
    return this.getSelectedImages(block.images || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 값이 없으면 요소째 숨긴다. 빈 <h3>/<p> 를 남기면 원본 여백(title_box 는
  // 위아래 100px 이 넘는다) 때문에 문구 없는 빈 띠가 들어간다.
  IndexMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero → .main_visual
  //
  // 원본 문구는 `Welcome to LUXJAY` / 영문 한 줄 설명이다.
  // 제목이 비면 `Welcome to {영문 숙소명}` 으로 떨어뜨린다.
  //
  // ⚠️ 비어도 `.visual_txt` 를 숨기지 않는다. 화면 정중앙 고정이라 줄이 사라져도
  //    레이아웃이 흔들리지 않고, 사진만 남는 것이 원본에서도 정상 상태다.
  IndexMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var nameEn = this.getPropertyNameEn();

    this.setCopySlot(
      '[data-index-hero-title]',
      this.firstText(hero.title, nameEn ? 'Welcome to ' + nameEn : this.getPropertyName()),
      true
    );
    this.setCopySlot('[data-index-hero-description]', this.cleanText(hero.description), true);

    var wrapper = document.querySelector('[data-index-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    // hero 블록이 비면 숙소 대표 사진으로 폴백한다.
    // 히어로가 통째로 빈 화면이 되는 것보다 낫다.
    var urls = this.blockImages('hero').map(function (img) {
      return img.url;
    });

    if (!urls.length) {
      urls = this.getPropertyImagesByCategory('thumbnail')
        .concat(this.getPropertyImagesByCategory('exterior'))
        .map(function (img) {
          return img.url;
        })
        .filter(Boolean);
    }

    // 원본 슬라이드는 내용 없는 배경 <div> 다. 한 장도 없으면
    // 매핑 위치 안내용 placeholder 슬라이드를 한 장 세운다.
    if (!urls.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'Hero Image');
      wrapper.appendChild(empty);
      return;
    }

    urls.forEach(function (url) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      self.setBackground(slide, url, 'Hero Image');
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: essence → .main_about1 (About Pension)
  //
  // 원형 사진 4장은 전부 소개 페이지(main.html)로 간다 — 원본과 같다.
  // 사진이 4장보다 적으면 있는 만큼만 만든다(빈 원을 세우지 않는다).
  // 한 장도 없으면 placeholder 4장을 세워 매핑 위치를 보여 준다.
  //
  // ⚠️ `.over` 는 hover 시 카드 뒤에서 떠오르는 장식 이미지다. 데이터가 아니다.
  IndexMapper.prototype.mapAbout = function () {
    var self = this;

    this.setCopySlot(
      '[data-index-about-title]',
      this.firstText(this.getSection().essence && this.getSection().essence.title, 'About Pension'),
      true
    );
    this.setCopySlot(
      '[data-index-about-description]',
      this.cleanText(this.getSection().essence && this.getSection().essence.description),
      true
    );

    var list = document.querySelector('[data-index-about-list]');
    if (!list) return;
    list.innerHTML = '';

    var images = this.blockImages('essence').slice(0, ABOUT_CARD_COUNT);
    var count = images.length || ABOUT_CARD_COUNT;

    for (var i = 0; i < count; i++) {
      var li = document.createElement('li');

      var link = document.createElement('a');
      link.className = 'link';
      link.href = './main.html';
      li.appendChild(link);

      var imgBox = document.createElement('div');
      imgBox.className = 'img_box';
      self.setBackground(imgBox, images[i] && images[i].url, '소개 이미지');
      li.appendChild(imgBox);

      var over = document.createElement('div');
      over.className = 'over';
      over.style.background = "url('images/common/main_about_bg02.png') no-repeat 100% 100%";
      over.style.backgroundSize = 'cover';
      li.appendChild(over);

      list.appendChild(li);
    }
  };

  // MAPPER: signature → `.vimeoWrap` (히어로 **위** 영상 밴드)
  //
  // ⚠️ **히어로가 아니라 `signature` 블록이다.** signature 의 문구는 아래 `.main_room` 이 쓰고
  //    영상만 히어로 위 밴드로 간다. KIDS1 · KIDS2 · F 가 같은 `.vimeoWrap` 을 같은 블록으로 처리한다.
  // ⚠️ **`mediaType` 은 image/video 택일이라 게이트로 쓴다.**
  //    `'video'` 가 아니면 `videos[]` 에 값이 남아 있어도 노출하지 않는다.
  // ⚠️ 영상이 없으면 `.vimeoWrap` 째 숨긴다. `<video>` 만 비워 두면 브라우저가
  //    빈 플레이어 박스(컨트롤 바)를 그려서 히어로 위에 검은 띠가 남는다.
  IndexMapper.prototype.mapSignatureVideo = function () {
    var signature = this.getSection().signature || {};
    var url =
      signature.mediaType === 'video' ? this.getFirstSelectedImage(signature.videos || []) : '';

    document.querySelectorAll('[data-index-hero-video-wrap]').forEach(function (wrap) {
      wrap.style.display = url ? '' : 'none';
    });

    document.querySelectorAll('[data-index-hero-video]').forEach(function (video) {
      if (!url) {
        video.removeAttribute('src');
        return;
      }
      if (video.getAttribute('src') === url) return; // 재실행 시 재생이 리셋되지 않도록
      video.src = url;
      // preload="none" 인 채로 autoplay 만 걸면 재생이 시작되지 않는 브라우저가 있다
      video.setAttribute('preload', 'metadata');
    });
  };

  // MAPPER: signature + customFields.roomtypes[] → .main_room (Room Preview)
  //
  // 제목이 비면 원본 문구(`Room Preview`)로 떨어진다 — 제목 없는 목록이 되는 것을 막는다.
  IndexMapper.prototype.mapRooms = function () {
    var signature = this.getSection().signature || {};

    // 원본 제목은 `Room <br>Preview` 라 줄바꿈을 살린다
    this.setCopySlot(
      '[data-index-room-title]',
      this.firstText(signature.title, 'Room\nPreview'),
      true
    );
    this.setCopySlot('[data-index-room-description]', this.cleanText(signature.description), true);

    this.renderRoomSlides('[data-index-room-list]');
  };

  // MAPPER: gallery → .main_fixed (외경 밴드)
  //
  // 배경은 `background-attachment:fixed` 라 스크롤하면 사진이 제자리에 머문다.
  // 사진이 없으면 숙소 외경 → 대표 사진 순으로 폴백한다.
  // 제목·설명이 둘 다 비면 섹션째 숨긴다(사진만 남은 660px 띠가 된다).
  IndexMapper.prototype.mapLandscape = function () {
    var gallery = this.getSection().gallery || {};
    var nameEn = this.getPropertyNameEn();

    var title = this.firstText(gallery.title, nameEn ? nameEn + ' Landscape' : '');
    var description = this.cleanText(gallery.description);

    this.setCopySlot('[data-index-landscape-title]', title, true);
    this.setCopySlot('[data-index-landscape-description]', description, true);

    var images = this.blockImages('gallery');
    var url = images.length ? images[0].url : '';
    if (!url) {
      var fallback = this.getPropertyImagesByCategory('exterior').concat(
        this.getPropertyImagesByCategory('thumbnail')
      );
      url = fallback.length ? fallback[0].url : '';
    }

    document.querySelectorAll('[data-index-landscape-bg]').forEach(function (el) {
      if (url) {
        // 원본은 `no-repeat 100% 0 / 100% auto` + fixed 다. setBackground 의
        // cover/center 로 덮으면 시차 효과가 죽으므로 여기서 직접 지정한다.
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

    document.querySelectorAll('[data-index-landscape-section]').forEach(function (el) {
      el.style.display = title || description ? '' : 'none';
    });
  };

  // MAPPER: closing + property.facilities[] → .main_special (Special Preview)
  //
  // ⚠️ 카드는 원본이 고른 시설(사진에 special_card:N 마커 사본이 있는 시설)이 1순위다 —
  //    순서는 N(원본 카드 칸)이다. 원본 카드 순서는 SPECIAL 메뉴(displayOrder) 순서와 다르다.
  //    마커가 하나도 없으면 `facilities[]` 앞 3개다.
  //    마커 시설이 3개 미만이면 빈 칸을 displayOrder 순 나머지 시설로 채운다(KIDS3 79223a5 와 같다).
  //    시설을 하나도 등록하지 않으면 섹션째 숨긴다 —
  //    헤더 SPECIAL 메뉴도 같은 조건으로 사라진다(header-footer-mapper.mapSpecialMenu).
  IndexMapper.prototype.mapSpecial = function () {
    var self = this;
    var closing = this.getSection().closing || {};
    var all = this.getFacilities();
    var cardSlot = function (facility) {
      var card = self.pickMarkedPhotos(facility.images, 'special_card')[0];
      return card ? self.getPhotoMark(card, 'special_card')[1] : -1;
    };
    var picked = all
      .filter(function (facility) {
        return cardSlot(facility) >= 0;
      })
      .sort(function (a, b) {
        return cardSlot(a) - cardSlot(b);
      });
    // 마커 시설이 3개가 안 되면(직원이 카드 시설을 지우거나 합치고 사진을 새로 올린 경우 —
    // gioiapoolvilla 2026-12-07 '반려견 개별 운동장' 을 부대시설에 합침 → 2칸만 남음)
    // 나머지 칸은 displayOrder 순 다른 시설로 채운다.
    var rest = all.filter(function (facility) {
      return picked.indexOf(facility) === -1;
    });
    var facilities = picked.concat(rest).slice(0, SPECIAL_CARD_COUNT);

    document.querySelectorAll('[data-index-special-section]').forEach(function (el) {
      el.style.display = facilities.length ? '' : 'none';
    });
    if (!facilities.length) return;

    this.setCopySlot(
      '[data-index-special-title]',
      this.firstText(closing.title, 'Special Preview'),
      true
    );
    this.setCopySlot('[data-index-special-description]', this.cleanText(closing.description), true);

    var list = document.querySelector('[data-index-special-list]');
    if (list) {
      list.innerHTML = '';
      facilities.forEach(function (facility) {
        // 원본 카드 컷(special_card) → 마커 아닌 시설 사진 첫 장
        var card = self.pickMarkedPhotos(facility.images, 'special_card');
        var images = card.length
          ? card
          : self.getSelectedImages(facility.images || []).filter(function (img) {
              return img && img.url && !self.isMarkedPhoto(img);
            });

        var li = document.createElement('li');

        var link = document.createElement('a');
        link.className = 'link';
        link.href = './facility.html?id=' + facility.id;
        link.title = facility.name || '';
        li.appendChild(link);

        // 원본 구조는 `.img_box > div`(배경) 다. 안쪽 div 가 hover 시 1.05 배로 커진다.
        var imgBox = document.createElement('div');
        imgBox.className = 'img_box';
        var img = document.createElement('div');
        self.setBackground(img, images.length ? images[0].url : '', '시설 이미지');
        imgBox.appendChild(img);
        li.appendChild(imgBox);

        var h4 = document.createElement('h4');
        h4.textContent = facility.name || '';
        li.appendChild(h4);

        list.appendChild(li);
      });
    }

    // 우측 큰 원형 사진 — closing.images[0], 없으면 첫 시설 사진으로 폴백
    var closingImages = this.blockImages('closing');
    var bannerUrl = closingImages.length ? closingImages[0].url : '';
    if (!bannerUrl) {
      var first = this.getSelectedImages(facilities[0].images || []).filter(function (img) {
        return img && img.url && !self.isMarkedPhoto(img);
      });
      bannerUrl = first.length ? first[0].url : '';
    }
    document.querySelectorAll('[data-index-special-image]').forEach(function (el) {
      self.setBackground(el, bannerUrl, '시설 이미지');
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new IndexMapper().initialize();
  });

  // 조기 랜딩 가드 — 매핑을 기다리지 않고 이 스크립트가 로드되자마자 랜딩 여부부터 판단한다.
  //   standalone 에서는 preview-handler 가 어드민 데이터를 2초 기다린 뒤에야 index 를 매핑하는데,
  //   그 사이 헤더 매핑이 렌더 게이트를 먼저 풀어 매핑 전 index(히어로 < > 화살표 등)가 보였다가
  //   랜딩으로 넘어갔다. 판단이 끝날 때까지 __tplReveal 을 붙잡아 둔다.
  //   - 랜딩 진입 대상(shouldEnterLanding) → 화면을 풀지 않고 곧장 landing.html. 이동 판단 뒤에 헤더 매핑이
  //     끝나며 노출을 요청해도 무시한다 (판단 = 노출 허용으로 보면 페이지를 떠나기 직전 index 가 비친다)
  //   - 그 외 → 붙잡아 둔 노출을 그대로 진행 (기존과 같은 화면. JSON 한 번 더 읽는 시간만큼 늦게 뜰 수 있다)
  //   - 네트워크 실패/지연 대비 3초 뒤에는 무조건 판단을 끝낸다 (head 의 렌더 게이트 타임아웃과 같은 값)
  //   iframe(어드민 프리뷰)·내부 이동은 JSON 을 읽기 전에 바로 건너뛴다 (어차피 랜딩으로 안 보낸다).
  (function earlyLandingGate() {
    if (window.top !== window.self) return;
    if (isFromSameSite() || isFromAdminPreview()) return;

    var reveal = window.__tplReveal;
    var decided = false;
    var pending = false;

    function finish() {
      if (decided) return;
      decided = true;
      if (pending && reveal) reveal();
    }

    window.__tplReveal = function () {
      if (leavingToLanding) return; // 랜딩으로 떠나는 중 — 노출하지 않는다
      if (decided) {
        if (reveal) reveal();
      } else {
        pending = true;
      }
    };

    setTimeout(function () {
      pending = true;
      finish();
    }, 3000);

    fetch('standard-template-data.json?t=' + Date.now())
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        var customFields =
          (data && data.homepage && data.homepage.customFields) ||
          (data && data.customFields) ||
          {};
        var landing = customFields.pages && customFields.pages.landing;
        if (!decided && shouldEnterLanding(landing)) {
          decided = true;
          goToLanding(); // 노출하지 않고 이동한다 (이후 들어오는 노출 요청은 무시)
          return;
        }
        finish();
      })
      .catch(finish);
  })();

  global.IndexMapper = IndexMapper;
})(window);
