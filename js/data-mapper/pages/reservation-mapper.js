(function (global) {
  'use strict';

  function ReservationMapper() {
    BaseDataMapper.call(this);
  }
  ReservationMapper.prototype = Object.create(BaseDataMapper.prototype);
  ReservationMapper.prototype.constructor = ReservationMapper;

  // 섹션 배정 — pages.reservation.sections[0] 은 `hero` + `about` 이다.
  //   hero   → `.sub_wide_visual` (`Reservation` / 한 줄 설명)
  //   about  → `Information` 블록 (제목 + 본문)
  //
  // ⚠️ `.sub_title`(`이용안내` / `예약시 참고하실 내용을 안내해 드립니다.`)은
  //    원본 장식 문구라 마크업에 하드코딩돼 있다. 받을 블록이 없다.
  // ⚠️ `Refund Information` 은 `property.refundSettings.customerRefundNotice` 에서 온다.
  //    환불 규정은 계약 정보라 페이지 문구 블록에 두지 않는다.
  ReservationMapper.prototype.getSection = function () {
    var page = this.getPages().reservation;
    return (page && page.sections && page.sections[0]) || {};
  };

  ReservationMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapInfo();
    this.mapRefund();

    if (typeof window.initReservation === 'function') window.initReservation();
  };

  ReservationMapper.prototype.mapPropertyNames = function () {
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

  ReservationMapper.prototype.setCopySlot = function (selector, value, asHtml) {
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

  // MAPPER: hero → `.sub_wide_visual`
  ReservationMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var name = this.getPropertyName();

    this.setCopySlot(
      '[data-reservation-hero-title]',
      this.firstText(hero.title, 'Reservation'),
      true
    );
    this.setCopySlot(
      '[data-reservation-hero-description]',
      this.firstText(hero.description, name ? name + ' 이용안내입니다.' : '이용안내입니다.'),
      true
    );

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';
    if (!url) {
      var fallback = this.getPropertyImagesByCategory('thumbnail').concat(
        this.getPropertyImagesByCategory('exterior')
      );
      url = fallback.length ? fallback[0].url : '';
    }
    document.querySelectorAll('[data-reservation-hero-bg]').forEach(function (el) {
      self.setBackground(el, url, '객실 이미지');
    });
  };

  // MAPPER: about → `Information` 블록
  //
  // 본문은 `about.description` 1순위, 없으면 `property.usageGuide`.
  // ⚠️ 본문이 비면 제목만 남으므로 블록째 숨긴다.
  ReservationMapper.prototype.mapInfo = function () {
    var about = this.getSection().about || {};
    var text = this.firstText(
      about.description,
      this.stripChannelBlocks(this.getProperty().usageGuide)
    );

    document.querySelectorAll('[data-reservation-info-section]').forEach(function (el) {
      el.style.display = text ? '' : 'none';
    });
    this.setCopySlot(
      '[data-reservation-info-title]',
      text ? this.firstText(about.title, 'Information') : ''
    );
    this.setCopySlot('[data-reservation-info-text]', text, true);
  };

  // MAPPER: property.refundSettings.customerRefundNotice → `Refund Information` 블록
  ReservationMapper.prototype.mapRefund = function () {
    var settings = this.getProperty().refundSettings || {};
    var text = this.cleanText(settings.customerRefundNotice);

    document.querySelectorAll('[data-reservation-refund-section]').forEach(function (el) {
      el.style.display = text ? '' : 'none';
    });
    this.setCopySlot('[data-reservation-refund-text]', text, true);
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new ReservationMapper().initialize();
  });

  global.ReservationMapper = ReservationMapper;
})(window);
