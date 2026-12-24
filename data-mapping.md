# Data Mapping 정의서 — t-template-PET

`standard-template-data.json` 기준 HTML의 `data-*` 속성 매핑 정의.

원본 디자인: [luxjay.co.kr](https://luxjay.co.kr/) (정본) / 동일 계열 대조: [gioiapoolvilla.co.kr](https://gioiapoolvilla.co.kr/)

두 사이트는 같은 트립일레븐 원본의 **완전히 동일한 스킨**이다.
`index` 마크업은 클래스 구성·순서가 한 글자도 다르지 않고 `custom.js` 도 같다.
⚠️ **두 원본 사이에 브랜드 색 차이는 없다.** 처음엔 있다고 봤는데 오판이었다 —
색 집합을 비교하면 gioia 의 색은 luxjay 의 **부분집합**이고, luxjay 에만 있는 블루 계열
(`#7396b6` / `#88a8c5` / `#c2cfda` / `#7296b4` / `#eaf5ff`)은 전부 **서브 테이블 구간**
(`.table_default`, 698줄 이후)에 있다. gioia CSS 에는 그 구간이 통째로 없다(1338줄 vs 1452줄).
**1~675줄(공통/레이아웃/상단/하단/메인) 안에서는 색이 한 글자도 다르지 않다.**

갈리는 것은 데이터와 마크업 변형뿐이다 — 객실 10실(luxjay) / 3실(gioia), 시설 8개 / 9개,
그리고 아래 「푸터 알약 버튼」.

**CSS 정본은 luxjay**(서브 구간까지 있는 상위집합), **푸터 마크업 정본은 gioia** 다.
애견 펜션이라 장식 아이콘(강아지·하트·꽃)이 스킨 전반에 깔려 있다.

## 베이스 선정

원본의 특징 셀렉터를 기존 템플릿 `styles/`·`common/` 에 grep 해 적중률을 비교했다.

| 템플릿 | 공통 셀렉터 | 비고                                                                       |
| ------ | ----------- | -------------------------------------------------------------------------- |
| **F**  | **98**      | `.header .hd_lnb` / `.aside .aisde_inner` / `.visual .visual_control` 일치 |
| J      | 72          |                                                                            |
| K      | 47          | PC LNB 마크업 자체가 없다(aside 하나뿐)                                    |

마크업이 가장 가까운 것은 **F**(dawonhill)지만 F 는 인프라가 낡았고(`cleanText` 없음,
locomotive-scroll 잔재) 원본에는 locomotive 가 없다. 그래서

- **인프라는 t-template-K** 에서 가져왔다 — 매퍼 9종 / `preview-handler` / `image-helpers` /
  `popup` / `kakao-maps-sdk` / `header-footer-loader` / 린트 설정 / 플로팅 버튼 규격.
- **PC LNB 의 `data-*` 규약은 F** 를 따랐다(`data-rooms-submenu` / `data-special-submenu`).
- **디자인(CSS·마크업·UI 스크립트)은 한 줄도 가져오지 않았다.** 전부 luxjay 원본 이식이다.

### 원본과 다르게 간 것

- **`view.html`(외경보기) 전용 페이지를 만들지 않았다.** 템플릿 페이지 파일명은 9개로 고정이고
  외경 전용 슬롯이 없다. index 의 `.main_fixed`(외경 밴드)는 `main.html` 로 링크하고,
  ABOUT 서브메뉴에서도 「외경보기」를 뺐다. 사진은 `pages.index.gallery` 가 받는다.
- **`LOCATION` 대메뉴를 살렸다.** 원본에 `traffic.html` 이 실제로 있어(K 와 달리 404 가 아니다)
  `directions.html` 로 1:1 대응된다.
- **푸터 「실시간 달력」 링크를 `tripPropertyId` 에서 유도한다.** 원본은 URL 에 하드코딩돼
  있는데(`/partner/item/3821/calendar_list/`) 그 숫자가 상담하기 `tid` 와 같은 값이다.
  백오피스에 별도 필드가 없으므로 같은 값을 쓰고, 값이 없으면 링크만 숨긴다.
- **푸터 알약 버튼은 gioia 를 따랐다.** 아래 「푸터 알약 버튼」 참고.
- **로고가 `<img>` 다.** 원본은 배경이미지 `<a>` 한 장이다. 템플릿은 로고 파일을 고정 저장하지
  않으므로 이미지 → 숙소명 텍스트 → placeholder 3단 폴백이 필요하다.

## 진행 현황

| 구분   | 파일                                                                                      | 상태                        |
| ------ | ----------------------------------------------------------------------------------------- | --------------------------- |
| 공통   | `styles/theme.css` (토큰 5개)                                                             | **임시** — 맨 마지막에 확정 |
| 공통   | `styles/reset.css` (원본 reset + GmarketSans `@font-face`)                                | 완료                        |
| 공통   | `styles/style.css` 공통/레이아웃/상단/하단/메인                                           | 완료                        |
| 공통   | `styles/style.css` 서브 — 공통·about·view·객실탭·room 목록/상세·`.table_*`·`.special_bnr` | 완료                        |
| 공통   | `styles/popup.css`                                                                        | 공통본 그대로               |
| 공통   | `fonts/GmarketSansTTF*.woff2\|woff` (3 weight)                                            | 완료                        |
| 공통   | `images/common/` 장식 PNG 47종                                                            | 완료                        |
| 공통   | `js/` 인프라                                                                              | K 복사본 + PET 대응         |
| 공통   | `common/header.html` + `common/footer.html` + 매퍼                                        | 완료                        |
| 공통   | `js/common.js` (원본 `custom.js` UI 동작 + `TplSwiper`)                                   | 완료                        |
| 페이지 | `index.html` + 매퍼 + `pages/index.js`                                                    | 완료                        |
| 페이지 | `main.html` — 원본 `about.html` + `view.html` **합본**                                    | 완료                        |
| 페이지 | `layout-map.html` — 원본 `room.html` 목록                                                 | 완료                        |
| 페이지 | `room.html` — 원본 `room.html?room_id=`                                                   | 완료                        |
| 페이지 | `facility.html` — 원본 `special1~8.html`                                                  | 완료                        |
| 페이지 | `reservation.html` — 원본 `reservation.html`                                              | 완료                        |
| 페이지 | `nearby-attractions.html` — 원본 `travel.html`                                            | 완료                        |
| 페이지 | `directions.html` — 원본 `traffic.html`                                                   | 완료                        |
| 페이지 | `404.html`                                                                                | 공통본 그대로 사용          |

⚠️ **K 에서 가져온 파일은 모두 PET 원본 기준으로 교체됐다.** 남은 K 흔적이 보이면
이 진행표와 각 페이지 절의 매핑표를 정답으로 삼는다.

**전 페이지 이식 완료.** `styles/theme.css` 확정과 죽은 코드 정리, JSON 플레이스홀더 원복이 남았다.

---

## 원본 페이지 → 템플릿 파일명

| 원본 (luxjay.co.kr)      | 템플릿                    | 데이터 소스                                  |
| ------------------------ | ------------------------- | -------------------------------------------- |
| `index.html`             | `index.html`              | `pages.index.sections[0]`                    |
| `about.html`             | `main.html`               | `pages.main.sections[0]`                     |
| `view.html` (외경보기)   | `main.html` **에 흡수**   | `property.images[0].exterior`                |
| `room.html` 목록         | `layout-map.html`         | `pages.layoutMap.sections[0]`                |
| `room.html?room_id=`     | `room.html?room_id=`      | `pages.room[]` + `roomtypes[]` + `rooms[]`   |
| `special1~8.html` (상세) | `facility.html?id=`       | `property.facilities[]`                      |
| `reservation.html`       | `reservation.html`        | `pages.reservation.sections[0]` + `property` |
| `travel.html`            | `nearby-attractions.html` | `pages.nearbyAttractions.sections[0]`        |
| `traffic.html`           | `directions.html`         | `pages.directions.sections[0]` + `property`  |
| —                        | `404.html`                | 공통본                                       |

원본 메뉴는 `ABOUT / ROOMS / SPECIAL / RESERVE / TRAVEL / LOCATION` 6개다.
원본 객실 id 참고 — luxjay: `32150~32159` (10실) / gioia: `22988~22990` (3실).

⚠️ **원본 `special*.html` 은 시설마다 한 장씩 있는 상세 페이지다**(K 의 `special.html` 목록 한 장과 다르다).
그래서 `facility.html?id=` 상세 구조가 원본과 그대로 맞는다.

---

## 공통 — 헤더 / 푸터

`common/header.html` · `common/footer.html` 을 `js/header-footer-loader.js` 가 `#header-wrap` /
`#footer-wrap` 에 주입하고, 주입이 끝나면 `headerFooterLoaded` 이벤트로 `header-footer-mapper.js` 가 돈다.

### 헤더

| `data-*`                              | 소스                                          | 대상                                                    |
| ------------------------------------- | --------------------------------------------- | ------------------------------------------------------- |
| `data-logo-image`                     | `homepage.images[0].logo[isSelected].url`     | `.header .logo img`                                     |
| `data-property-name-en`               | `customFields.property.nameEn`                | 로고 텍스트 폴백 (`.logo_text`)                         |
| `data-property-name`                  | `property.name`                               | 로고 부제 폴백 (`.logo_sub`)                            |
| `data-booking-link`                   | `property.realtimeBookingId`                  | RESERVE 대메뉴 / 예약하기 / `.btn_reserve`              |
| `data-rooms-submenu`                  | `customFields.roomtypes[].name`               | ROOMS 서브 (PC `.depth_box` + aside `.depth_list` 동시) |
| `data-special-submenu`                | `property.facilities[].name`                  | SPECIAL 서브                                            |
| `data-special-menu`                   | `property.facilities[].length`                | 시설 0개면 SPECIAL 대메뉴째 숨김                        |
| `data-travel-menu`                    | `pages.nearbyAttractions.sections[0].enabled` | TRAVEL 대메뉴 표시/숨김                                 |
| `data-menu-id="layout-map"`           | `pages.layoutMap.sections[0].enabled`         | 「미리보기」 항목 표시/숨김                             |
| `data-rooms-link`                     | `pages.layoutMap.sections[0].enabled`         | ROOMS 대메뉴 href (꺼지면 첫 객실 상세)                 |
| `data-homepage-socialLinks-blog`      | `homepage.socialLinks.blog`                   | 네이버 버튼 `.hd_social` (값 없으면 숨김)               |
| `data-homepage-socialLinks-instagram` | `homepage.socialLinks.instagram`              | 인스타그램 버튼 `.hd_social` (값 없으면 숨김)           |

⚠️ **PC 와 모바일이 같은 `data-*` 를 쓴다.** 매퍼가 `querySelectorAll` 로 돌므로 F 처럼
`-mobile` 접미 변형을 만들 필요가 없다.

⚠️ **aside 는 `<li>` 구조가 아니다.** `.depth1`(제목 `div`) + `.depth_list`(항목 `ul`) 를
번갈아 늘어놓은 평면 구조이고, 제목을 누르면 `slideToggle` 로 열린다.

⚠️ **`.hd_lnb` hover 는 항목별로 열리지 않는다.** 원본은 `#hd_lnb` 에 마우스가 들어오면
**모든** `.depth_box` 를 한꺼번에 펼치고 뒤에 `.hd_lnb_bg`(반투명 띠)를 깐다.

⚠️ **PC 로고는 `position:absolute` 다.** 1023px 이하에서 `position:static` 으로 돌아가고
햄버거(`.btn_menu`)가 좌측 absolute 로 들어온다.

#### 네이버 · 인스타그램 버튼 (`homepage.socialLinks`)

원본(luxjay · gioiapoolvilla) 헤더에는 없다 — 템플릿 추가분이다. 어드민 **blog** 칸(네이버 플레이스 주소)
→ 네이버 N 로고, **instagram** 칸 → 인스타그램 로고(`images/n_logo.png` / `images/insta_logo.png`, 컬러 —
자체 배경이 있어 히어로 사진 위에서도 보인다).

- 마크업은 `.hd_inner` 안 `.hd_social` 한 벌(PC·모바일 겸용), `<a style="display: none">` 로 시작하고
  `mapSocialLinks()` 가 값이 있을 때만 `href`(+`target=_blank rel=noopener`)를 넣고 보인다.
  `null`·빈 문자열·공백·키 없음 → 숨김. 매퍼는 `facebook / instagram / blog / youtube` 4종을 처리하고
  PET 헤더 마크업은 blog·instagram 두 개다.
- **PC(≥1024)**: 예약 알약 바로 왼쪽 — `right: calc(9.375em + 16px)`(font-size 를 알약과 같은 16/14/12px
  단계로 둬 알약 폭이 바뀌어도 12–16px 간격 유지). 아이콘 높이 30 / 28(≤1280) / 26(≤1200).
- **모바일(≤1023)**: 햄버거 바로 오른쪽 — `left: 44px`(≤860 39px, ≤640 30px). 아이콘 26 / 24(≤640) /
  20(≤359, 가운데 로고 박스와 붙지 않게). aside(전체메뉴)에는 넣지 않았다 — 헤더가 aside 위에 남아 열린
  상태에서도 X 옆에 보인다.
- 헤더에 버튼이 하나라도 보이면 루트에 `data-social="on"`(아니면 `"off"`). 메뉴가 가운데 정렬이라
  **소셜이 있을 때만** 메뉴를 로고~소셜 사이 가운데로 옮긴다 — 1451–1650 `.hd_inner` 폭을 ≤1450 규칙
  (`100% - 100px`)으로, `.hd_lnb` padding-right 80px(≤1650) / 120px(≤1280) / 106px(≤1200),
  ≤1100 메뉴 좌우 여백 2em → 1.6em. `.header *` 의 `transition: all` 때문에 보정 대상은
  transition 을 색·투명도로 한정했다.
- 어드민 프리뷰 `section_update` 의 `section === 'socialLinks'` 는 `pages[page].sections[0]` 이 아니라
  `homepage.socialLinks` 에 반영하고 헤더 버튼만 다시 매핑한다(landing 게이트는 헤더가 없어 건너뜀).

### 푸터

| `data-*`                                       | 소스                                                | 대상                                        |
| ---------------------------------------------- | --------------------------------------------------- | ------------------------------------------- |
| `data-logo-image`                              | `homepage.images[0].logo`                           | `.ft_logo img`                              |
| `data-footer-property-name`                    | `property.name`                                     | `.info` 1행                                 |
| `data-footer-address`                          | `property.address` → `businessInfo.businessAddress` | `.info` 2행                                 |
| `data-footer-representative`                   | `businessInfo.representativeName`                   | `.info` 3행                                 |
| `data-footer-business-number`                  | `businessInfo.businessNumber`                       | `.info` 4행                                 |
| `data-ybs-button` / `data-ybs-wrap`            | `property.ybsId`                                    | YBS 알약 (없으면 `<p>` 째 숨김)             |
| `data-calendar-link` / `data-calendar-wrap`    | `property.tripPropertyId`                           | 「실시간 달력」 알약 (없으면 `<p>` 째 숨김) |
| `data-footer-phone-link` / `data-footer-phone` | `property.contactPhone[]`                           | `.tel`                                      |
| `data-consult-button`                          | `property.tripPropertyId` + `partnerType`           | `#talk_custom_button`                       |

⚠️ **값이 없는 `.info` 줄은 `<p>` 째 숨긴다.** 원본 CSS 가 `p + p + p:before` 로 세로 구분선을
그리기 때문에 빈 `<p>` 를 남기면 구분선만 뜬다.

#### 푸터 하단 링크 줄 (`.info` YBS + `.calendar`)

**사용자 지시로 luxjay UI 를 따른다**(2026-09-14). 두 원본이 유일하게 마크업이 갈리는 자리다.

|                  | luxjay (채택)                                            | gioia                                 |
| ---------------- | -------------------------------------------------------- | ------------------------------------- |
| YBS              | `.info` 안 `<p><a>` — **흰 평문 링크**, 앞에 세로 구분선 | `.info` 안 `<p class="privacy">` 알약 |
| 실시간 달력      | `.calendar` 안 흰 평문 링크 + `                          | ` 구분선                              | **없음** |
| 개인정보처리방침 | `.calendar` 안 `<a class="privacy">` — **흰 알약 1개**   | `.info` 안 알약                       |

⚠️ **luxjay 구조에서 `.privacy` 는 `<a>` 자기 자신**이라 글자색 `#1e7900`(초록)이 그대로 먹는다.
gioia 처럼 `<p class="privacy"><a>` 로 감싸면 `reset.css` 의 `a {color:#666}`(타입 셀렉터)가
상속을 이겨 **회색**이 된다. 알약 글자가 초록으로 나오는 건 luxjay 구조일 때뿐이다.

⚠️ **전역 `p>a` 를 푸터 스코프로 좁혔다.** 원본은 글자색 규칙을
`.footer_wrap .info_box .info p, p>a` 로 묶어 놨는데, 뒤의 `p>a` 는 스코프가 없어
**페이지 전역의 모든 `<p><a>`** 를 흰 글자로 만든다. YBS 링크를 흰색으로 만들려던 것이므로
같은 효과를 내는 `.info p > a` 로 좁혔다(`reset.css` 의 `a {color:#666}` 를 이겨야 한다).

⚠️ **`|` 구분선을 링크 밖으로 뺐다.** 원본은
`실시간 달력&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;` 로 링크 텍스트 안에 넣어 둬서 구분선까지
클릭된다. `<span class="bar">` 로 분리하고 `[data-calendar-wrap]` 로 함께 묶어,
`tripPropertyId` 가 없으면 구분선까지 같이 숨긴다.

⚠️ **`.info .privacy` 모바일 규칙 4개(1280/860/640/479)는 뺐다.** luxjay 마크업에서
`.privacy` 는 `.calendar` 안에 있어 이 셀렉터가 아무것도 매칭하지 않는다 — 원본에서도
죽어 있는 코드다(gioia 계열에서 넘어온 잔해). 살리면 `position:absolute; right:0; top:80px`
가 걸리는데, 알약이 2개 이상이면 전부 같은 좌표에 겹친다(gioia 의 실제 버그).

⚠️ `.privacy:before {display:none}` 은 `p + p + p:before` 세로 구분선이 알약에 붙지 않게 한다.

⚠️ **`.body_bg` 는 footer.html 이 갖고 있다.** `#wrap` 기준 absolute + `z-index:-1` 이라
`#footer-wrap`(static div) 안에 있어도 `#wrap` 을 기준으로 깔린다.

### 공통 이미지 (`images/common/`)

원본 `/assets/images/common/` 에서 받은 **스킨 장식 PNG 45종**이다. 데이터가 아니라 디자인이다.

- 슬라이더 화살표 `ico_sld_prev|next` / `ico_visual_control01|02`
- 예약 버튼 `ico_btn_reserve`(마스크 원본 1장)
- 제목 장식 `ico_title01~03` / `ico_heart` `ico_heart2`
- 섹션 장식 `ico_visual_pet` `ico_room_pet` `ico_room_star` `ico_room_pet2`
  `ico_special_flower` `ico_special_pet` `ico_about_pet` `ico_view_*` `ico_travel_*`
  `ico_traffic_pet` `ico_reserve_pet` `ico_location01~03`
- 배경 `body_bg` `footer_bg` `ft_bg_m` `room_bg` `room_list_bg` `special_bg`
  `main_about_bg02` `special_img_bg` `special_img_line` `travel_img_bg`
- 전화 아이콘 `ico_call`

`logo.png` 는 받지 않았다(숙소별 데이터). `consult.png` / `talk.png` 는 전 템플릿 공통 플로팅 버튼 이미지다.

⚠️ **hover 용 흰색 아이콘 2장(`ico_hd_reserve_on.png` / `ico_btn_reserve_on.png`)과
빨강 아이콘 1장(`ico_hd_reserve.png`)은 받지 않았다.** 예약 버튼 아이콘을
CSS mask + `currentColor` 로 바꾸면서 **마스크 한 장(`ico_btn_reserve.png`)이
기본·hover 두 상태를 다 처리**하게 됐다 — 색이 다른 사본이 필요 없다.

⚠️ **이 스킨은 배경·장식 이미지를 전부 HTML 인라인 `style` 로 박는다.**
그래서 `styles/style.css` 에는 `url()` 이 **하나도 없다**. CSS 로 옮기지 말 것 — 원본 대조가 불가능해진다.

⚠️ gioia 는 luxjay 파일명의 **부분집합**을 쓴다(27종). 파일명은 전부 같다.

---

## 페이지별 매핑

### index.html

원본 섹션 5개와 `pages.index.sections[0]` 의 블록 5개가 **1:1** 로 맞는다.

⚠️ **인트로 영상 밴드(`.vimeoWrap`) — 있으면 노출, 없으면 미노출.** luxjay · gioia 에는 없지만
같은 스킨의 suwarae.kr 이 히어로 **위**에 `<video autoplay muted playsinline>` 밴드를 둔다.
`signature.videos[0]` + `mediaType === 'video'` 일 때만 연다(`data-index-hero-video-wrap` / `-video`) —
signature 의 문구는 `.main_room` 이 쓰고 영상만 여기로 온다(KIDS1 · KIDS2 · F 와 같은 규약).
마크업은 `display: none` 으로 시작한다(영상 없는 숙소에서 빈 플레이어가 깜빡이지 않게).

⚠️ suwarae 는 `.main_about1`(원형 4장) 대신 `.main_about`(링크 카드 4장)을 쓴다 — 크롤러가 카드 사진 4장을
`essence.images` 로 넣는다. view.html 상단도 슬라이더가 아니라 배경 한 장이라 main 슬라이더는 1장이 된다
(1장이면 화살표를 숨기고 넘기지 않는다).

| 원본 섹션       | 블록        | 쓰는 값                                                                    |
| --------------- | ----------- | -------------------------------------------------------------------------- |
| `.main_visual`  | `hero`      | `images` → 슬라이드 / `title` → 영문 큰 줄 / `description` → 아래 한 줄    |
| `.main_about1`  | `essence`   | `title` → `h3` / `description` → `.sub_txt` / `images` → 원형 사진 4장     |
| `.main_room`    | `signature` | `title` → `h3` / `description` → `.sub_txt` (카드는 `roomtypes[]`)         |
| `.main_fixed`   | `gallery`   | `title` → `h3` / `description` → `.sub_txt` / `images[0]` → 고정 배경      |
| `.main_special` | `closing`   | `title` → `h3` / `description` → `.sub_txt` / `images[0]` → 우측 원형 사진 |

| `data-*`                           | 소스                                     | 폴백                                                   |
| ---------------------------------- | ---------------------------------------- | ------------------------------------------------------ |
| `data-index-hero-slides`           | `hero.images[isSelected]`                | `property` thumbnail → exterior → placeholder          |
| `data-index-hero-title`            | `hero.title`                             | `Welcome to {영문 숙소명}` → 숙소명                    |
| `data-index-hero-description`      | `hero.description`                       | 없음 (비면 줄째 숨김)                                  |
| `data-index-about-title`           | `essence.title`                          | `About Pension`                                        |
| `data-index-about-description`     | `essence.description`                    | 없음                                                   |
| `data-index-about-list`            | `essence.images[isSelected]` 앞 4장      | placeholder 4칸                                        |
| `data-index-room-title`            | `signature.title`                        | `Room Preview`                                         |
| `data-index-room-description`      | `signature.description`                  | 없음                                                   |
| `data-index-room-list`             | `customFields.roomtypes[]`               | `base-mapper.renderRoomSlides`                         |
| `data-index-landscape-title`       | `gallery.title`                          | `{영문 숙소명} Landscape`                              |
| `data-index-landscape-description` | `gallery.description`                    | 없음                                                   |
| `data-index-landscape-bg`          | `gallery.images[0]`                      | `property` exterior → thumbnail → placeholder          |
| `data-index-landscape-section`     | 제목·설명 둘 다 없으면 섹션째 숨김       | —                                                      |
| `data-index-special-title`         | `closing.title`                          | `Special Preview`                                      |
| `data-index-special-description`   | `closing.description`                    | 없음                                                   |
| `data-index-special-list`          | `special_card:N` 마커가 있는 시설 (N 순) | 마커 없으면 `facilities[]` 앞 3개 · 마커 시설이 3개 미만이면 남은 칸을 displayOrder 순 시설로 채움 · 시설 없으면 섹션째 숨김 |
| `data-index-special-image`         | `closing.images[0]`                      | 첫 시설 사진 → placeholder                             |

⚠️ **부대시설 카드는 `closing.images` 가 아니라 `property.facilities[]` 에서 온다.**
헤더 SPECIAL 서브메뉴 / `facility.html` 과 같은 소스다.

⚠️ **원본 카드 3장은 원본이 고른 시설·고른 컷이다**(luxjay special2·5·7 / gioia special3·1·4 —
메뉴 순서와 다르다). 크롤러가 그 컷을 시설 사진 **사본**으로 덧붙이고 description 에
`special_card:N`(N = 카드 칸) 마커를 남긴다 → 마커 있는 시설을 N 순으로, 카드 사진은 그 마커 사본.
마커가 없으면(업주 직접 입력) 종전대로 `displayOrder` 앞 3개 + 시설 사진 첫 장.

⚠️ **`.main_about1` 은 슬라이더가 아니다.** `.swiper-container` 클래스가 붙어 있지만 원본
`custom.js` 가 잡는 셀렉터는 `.main_about`(숫자 없음)이라 매칭되지 않는다. CSS 가
`inline-block` 4열로 배치하고 홀수 번째만 30px 올린다. **초기화하면 안 된다.**

⚠️ **`.main_special` 도 슬라이더가 아니다.** index 마크업에 `.swiper-container` 자체가 없다.
원본 `custom.js` 의 `.main_special .swiper-container` 는 서브 페이지용이다.

⚠️ **index 에서 실제로 도는 Swiper 는 2개뿐이다** — `.main_visual`, `.main_room`.

⚠️ **`.main_room` 은 1열이다.** 원본이 `slidesPerView` 를 주지 않는다.
`.swiper-container` 가 화면의 67.8% 를 차지하고 카드 하나가 그 폭을 다 쓴다
(`.img_box` 오른쪽만 `border-radius:0 600px 600px 0` 반원). 2열로 바꾸면 라운드가 깨진다.

⚠️ **히어로 페이지네이션은 `type:'fraction'`** (`01 / 14` 꼴)이고 `.visual_control` 알약 안에서
정지·재생 버튼과 한 줄을 이룬다. bullet 으로 바꾸면 `.visual .paging span` CSS 가 통째로 어긋난다.

⚠️ **`.main_fixed` 배경은 `background-attachment:fixed` 다.** `setBackground()` 의
`cover`/`center` 로 덮으면 시차 효과가 죽는다 — 매퍼가 `100% 0 / 100% auto / fixed` 를 직접 지정한다.

⚠️ **`.swiper-paging`(`.main_room` 하단)은 원본 CSS 에서 `display:none` 이다.** 마크업만 남긴다.

### main.html — 원본 `about.html` + `view.html` **합본**

템플릿 페이지 파일명이 9개로 고정이라 외경 전용 슬롯이 없다. 두 페이지를 한 장으로 합치고
메뉴 이름은 **「펜션소개」** 하나만 남겼다 (사용자 결정 2026-09-14).

| #   | 영역                      | 내용                           | 소스                                                                                   |
| --- | ------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| 1   | `.sub_wide_visual.visual` | 외경 슬라이더 + 히어로 문구    | 사진 `hero.images` / **문구 하드코딩**                                                 |
| 2   | `.sub_title`              | `About Pension` / 한 줄 설명   | `hero.title` / `hero.description`                                                      |
| 3   | `.about_bnr` × N          | dt(제목) + dd(본문) + 사진 최대 4장(2열) | `about[]` **길이만큼 반복** (2번째 블록 `about[1]` 은 빼고 4·5번으로 보낸다)                  |
| 4   | `.sub_title`              | `Landscape` / 한 줄 설명       | Landscape 블록 `title` / `description` → 없으면 **하드코딩**                          |
| 5   | `.view_bnr`               | 원형 사진 4장                  | Landscape 블록 `images` → `view_card:N` 마커 → `property.images[0].exterior`          |
| 6   | `.main_fixed`             | 하단 고정 배너                 | 제목 `{nameEn} Landscape` / 사진 `view_banner` 마커 → `exterior` / 아랫줄 **하드코딩** |

| `data-*`                 | 소스                             | 폴백                                            |
| ------------------------ | -------------------------------- | ----------------------------------------------- |
| `data-main-hero-slides`  | `hero.images[isSelected]`        | exterior → thumbnail → commonArea → placeholder |
| `data-main-title`        | `hero.title`                     | `About Pension`                                 |
| `data-main-description`  | `hero.description`               | 없음 (비면 줄째 숨김)                           |
| `data-main-about-list`   | `about[]`                        | 전부 비면 영역째 숨김                           |
| `data-main-view-title`   | Landscape 블록 `title`           | `Landscape` (하드코딩)                          |
| `data-main-view-description` | Landscape 블록 `description` | 하드코딩 문구                                   |
| `data-main-view-list`    | Landscape 블록 `images` 앞 4장 → `view_card:0~3` 마커 사본 (4개 미만이면 같은 외경 묶음으로 채움) | exterior 앞 4장 → placeholder 4칸 |
| `data-main-banner-title` | `property.nameEn` + ` Landscape` | 숙소명 → `Landscape`                            |
| `data-main-banner-bg`    | `view_banner` 마커 사본          | `exterior[4]` → `exterior[0]` → placeholder     |

**Landscape 블록 (2026-12-08):** 소개 2번째 블록 `about[1]` 이다. 제목과 상관없이 `.about_bnr` 로 그리지 않고
외경 영역(4·5번)에 제목 · 문구 · 원형 사진 4장으로 보낸다. 3번째 이후 블록은 다시 `.about_bnr` 로 그린다.
크롤러는 `about[1]` 에 제목 `Landscape` + 원본 view.html `.sub_title` 문구 + `.view_bnr` 4장을 넣는다.
처음엔 제목이 Landscape 인 블록만 골랐지만(7a9c548), 「2번째 블록 = Landscape」 요청에 맞춰 위치 기준으로 바꿨다.
그래서 12-08 이전 임포트분(`about[1]` 이 글 블록)도 사이트를 배포하면 그 블록이 외경 영역으로 옮겨 간다.

⚠️ **히어로 문구는 매핑하지 않는다.** `About` / `사랑하는 반려견을 위해 준비된 특별한 공간에
오신것을 환영합니다.` 는 원본 장식 문구라 마크업에 하드코딩했다(사용자 결정).
`hero.title/description` 은 그 아래 `.sub_title` 이 가져간다 — **한 블록이 두 영역으로 갈린다.**

⚠️ **히어로 사진은 `view.html` 것이다.** 원본 `about.html` 은 슬라이더 없이 배경 한 장이지만,
외경 사진을 쓰기로 해서 `view.html` 쪽 스와이퍼 구조를 가져왔다. 그래서 `pages/main.js` 에
`.sub_wide_visual` Swiper 초기화가 필요하다(원본 custom.js 의 swiper6 옵션 그대로).
`.visual_control`(정지·재생 + 분수 페이지네이션)은 없다 — index 와 다른 점이다.

⚠️ **`.about_bnr` 는 원본이 한 덩어리다**(`dl` 안에 dt/dd 2쌍 + `ul.img_box` 사진 4장).
템플릿은 「제목 + 본문 + 사진 최대 4장(2열 × 2줄)」을 한 블록으로 보고 `about[]` 길이만큼 `.about_bnr` 를
반복 생성한다. 블록 간 여백(`.about_bnr + .about_bnr`)은 원본에 없는 템플릿 추가분이다.

⚠️ **`.ico01`(장식 강아지)은 첫 블록에만 붙인다.** 원본에 `.about_bnr` 가 하나뿐이라
장식도 하나다. 블록마다 붙이면 같은 그림이 반복된다.

⚠️ **사진이 없는 블록은 `ul.img_box` 를 만들지 않는다.** 빈 `ul` 이 47.1% 폭을 먹어
글 칸이 반쪽으로 줄어든다.

⚠️ **원본 서브 탭(`.sub_cate_wrap` — 펜션소개 / 외경보기)은 뺐다.** 한 장으로 합쳐졌으므로
탭이 자기 자신 둘로 갈리는 꼴이 된다. `.sub_cate_wrap` CSS 도 이식하지 않았다.

⚠️ **하단 배너의 `a.link` 를 뺐다.** 원본은 `view.html` 로 가는 덮개인데 이 페이지가 그
내용을 흡수했으므로 자기 자신으로 가는 링크가 된다.

⚠️ **`.view_bnr` 4칸 · 배너 배경은 원본이 고른 컷이다**(luxjay view 1·4·13·15 + 10 / gioia 4·12·8·11 + 6).
크롤러가 `property_exterior` **사본**에 `view_card:N` / `view_banner` 마커를 남긴다.
마커 사본은 일반 외경 목록(`getPropertyImagesByCategory`)에서 빠진다.

⚠️ **마커가 없으면 배너 배경은 `exterior[4]` 를 우선 고른다.** `.view_bnr` 가 앞 4장을 쓰므로 같은 사진이
한 화면에 두 번 나오지 않게 다음 장부터 집는다.

### layout-map.html — 원본 `room.html` **목록** (메뉴 「미리보기」)

⚠️ 이름은 layout-map 이지만 원본에서 이 페이지의 본론은 **배치도 한 장**이다
(`.room_bnr > img`). 그 위로 객실 탭, 아래로 객실 카드 슬라이더가 붙는다.

| #   | 영역                           | 내용                                          | 소스                                |
| --- | ------------------------------ | --------------------------------------------- | ----------------------------------- |
| 1   | `.sub_wide_visual.visual`      | 배경 **한 장** + `Rooms Preview` / 한 줄 설명 | `hero`                              |
| 2   | `.sub_cate_wrap .sld_list_lnb` | 객실 탭 (`RoomPreview` + 객실 N개)            | `customFields.roomtypes[]`          |
| 3   | `.sub_title`                   | `Room Layout` / `배치도 안내`                 | `about.title` / `about.description` |
| 4   | `.room_bnr.inner`              | 배치도 이미지                                 | `about.images`                      |
| 5   | `.main_room`                   | 객실 카드 슬라이더 (index 와 같은 마크업)     | `customFields.roomtypes[]`          |

| `data-*`                          | 소스                       | 폴백                                               |
| --------------------------------- | -------------------------- | -------------------------------------------------- |
| `data-layoutmap-hero-title`       | `hero.title`               | `Rooms Preview`                                    |
| `data-layoutmap-hero-description` | `hero.description`         | 없음 (비면 줄째 숨김)                              |
| `data-layoutmap-hero-bg`          | `hero.images[0]`           | 객실 대표사진 → exterior → thumbnail → placeholder |
| `data-room-tabs`                  | `customFields.roomtypes[]` | 첫 칸 `RoomPreview` 는 마크업 고정                 |
| `data-layoutmap-title`            | `about.title`              | `Room Layout`                                      |
| `data-layoutmap-description`      | `about.description`        | 없음                                               |
| `data-layoutmap-images`           | `about.images[isSelected]` | **placeholder** (영역을 숨기지 않는다)             |
| `data-layoutmap-room-slides`      | `customFields.roomtypes[]` | `base-mapper.renderRoomSlides`                     |

⚠️ **`sections[0].enabled === false`(또는 섹션 자체가 없음)면 `404.html?from=layout-map` 으로 보낸다.**
헤더의 「미리보기」 li 도 `header-footer-mapper.mapPageToggles` 가 같은 기준으로 숨긴다.

**대메뉴 `ROOMS`(`[data-rooms-link]`)는 이 값에 따라 이동처가 갈린다.** — `getRoomsEntryLink()`

| `layoutMap` | ROOMS 클릭 시                                     |
| ----------- | ------------------------------------------------- |
| 켜짐        | `layout-map.html` (객실 목록 · 배치도)            |
| 꺼짐        | 첫 번째 객실 상세 (헤더 객실 메뉴 첫 항목과 같음) |

꺼진 상태에서 그대로 두면 `layout-map.html` 이 404 로 튕긴다. 판정은 이 페이지의 404 기준과 같은
`base-mapper.isLayoutMapEnabled()`(섹션 없음 / `enabled:false` → 꺼짐)를 쓴다. `room.html` 의 객실 탭
첫 칸 `RoomPreview` 도 꺼져 있으면 숨긴다. 객실이 하나도 없으면 ROOMS 는 원래 href 그대로다.
`?from=` 은 **프리뷰 복귀용**이다 — 아래 「비노출 페이지의 404 복귀」 참고.

⚠️ **히어로는 슬라이더가 아니다.** 원본이 `.visual_box` 에 배경 한 장을 인라인으로 박는다.
`.swiper-container` 도 `.arw` 도 없다 — main.html 과 다른 점이다. 초기화하지 말 것.

⚠️ **배치도가 없어도 영역을 숨기지 않는다.** 이 페이지 이름이 가리키는 본 목적이라, 없다고
숨기면 객실 목록만 남아 layout-map 이 아니게 된다. placeholder 를 세워 매핑 위치를 보여 준다.
(반대로 `room.html` 의 평면도는 부가 정보라 없으면 영역째 숨긴다)

⚠️ **배치도 `<img>` 전용 CSS 가 원본에 없다.** `.inner` 폭(최대 1380px)과 `reset.css` 의
`img{max-width:100%}` 로만 선다. `.room_bnr {font-size:0}` 때문에 좌측 정렬이다 — 원본 그대로다.

⚠️ **`.room_bnr` 의 나머지 규칙은 이식하지 않았다.** `.img`(원형) + `ul`(2열)은 **객실 상세**
전용이다. 목록의 `.room_bnr` 안에는 배치도 `<img>` 한 장뿐이다.

⚠️ **`.main_room` 의 제목 2줄(`Room Preview` / 영문 한 줄)은 하드코딩이다.**
`pages.layoutMap` 은 `hero` + `about` 둘뿐이라 이 자리를 받을 블록이 없다.
index 는 같은 자리를 `signature` 로 받는다 — **두 페이지의 소스가 다르다.**

#### 객실 탭 (`.sld_list_lnb`)

`base-mapper.renderRoomTabs(selector, activeRoomtypeId)` 공용 렌더러를 쓴다.
`room.html` 상세도 같은 탭을 쓰되 현재 객실에 `.on` 을 준다.

⚠️ **`slidesPerView:'auto'` Swiper 다 — 드래그/스와이프로 좌우 스크롤한다.**
탭이 11개(미리보기 + 객실 10)에 객실명이 길어 PC 에서도 반드시 넘친다.
화살표·스크롤바 같은 시각적 힌트는 원본에 없다.

⚠️ **원본의 `pagination: {el:'.swiper-pagination'}` 는 주지 않았다.** 스코프가 없어
같은 페이지 아래쪽 `.main_room` 의 페이지네이션을 잡아간다(원본 버그).

⚠️ **`String(null)` 은 `'null'`(truthy)이다.** `renderRoomTabs` 에서 null/undefined/'' 를
모두 "활성 없음"으로 걸러야 목록 페이지의 첫 칸에 `.on` 이 남는다. 실제로 여기서 한 번 틀렸다.

### room.html — 원본 `room.html?room_id=` (객실 상세)

| #   | 영역                           | 내용                                     | 소스                                                      |
| --- | ------------------------------ | ---------------------------------------- | --------------------------------------------------------- |
| 1   | `.sub_wide_visual.visual`      | 객실 사진 슬라이더                       | `hero.images` → 객실 사진 pool                            |
| 2   | `.sub_cate_wrap .sld_list_lnb` | 객실 탭 (현재 객실 `.on`)                | `customFields.roomtypes[]`                                |
| 3   | `.sub_title`                   | 객실명 / 구조                            | `roomtypes[].name` / `rooms[]`                            |
| 4   | `.room_bnr`                    | 큰 원 1 + 작은 원 4                      | **`gallery.images`** → `room_bnr:N` 마커 → 객실 사진 pool |
| 5   | `.room_bnr.room_floor`         | 객실 평면도                              | `roomtype_floorplan` 계열 카테고리                        |
| 6   | `.table_wrap`                  | 요금표(PC/모바일) + 집기품목 + 예약 버튼 | `rooms[]` + `property.realtimeBookingId`                  |
| 7   | `.main_fixed`                  | 외경 밴드                                | `view_banner` 마커 → `property.images[0].exterior`        |
| 8   | `.main_room`                   | 다른 객실 카드                           | `customFields.roomtypes[]`                                |

| `data-*`                     | 소스                             | 비고                                 |
| ---------------------------- | -------------------------------- | ------------------------------------ |
| `data-room-hero-slides`      | `hero.images` → 객실 사진 pool   | interior → thumbnail → exterior      |
| `data-room-tabs`             | `customFields.roomtypes[]`       | 그룹이면 멤버 전개 (아래 참고)       |
| `data-room-name`             | `roomtypes[].name`               | `.sub_title` + 표 2벌에 중복         |
| `data-room-structure`        | `formatRoomStructure(rooms[])`   | `독채형/ 침대룸 거실 주방 화장실`    |
| `data-room-base-occupancy`   | `rooms[].baseOccupancy`          |                                      |
| `data-room-max-occupancy`    | `rooms[].maxOccupancy`           |                                      |
| `data-room-size`             | `rooms[].sizePyeong`             | `90.00평` 표기                       |
| `data-room-amenities`        | `rooms[].amenities`              | 없으면 `<li>` 째 숨김                |
| `data-room-banner-main/list` | `gallery.images`                 | `room_bnr:0~4` 마커 → 객실 사진 pool |
| `data-room-floorplan`        | `roomtype_floorplan` 계열        | 없으면 **제목까지 숨김**             |
| `data-room-landscape-title`  | `property.nameEn` + ` Landscape` |                                      |
| `data-room-other-slides`     | `customFields.roomtypes[]`       | `renderRoomSlides`                   |

⚠️ **상세는 URL 의 객실을 그대로 보여준다.** 헤더 메뉴는 그룹의 **첫 객실**로
링크하지만, 상세에서 대표 객실로 정규화하면 탭에서 그룹의 두 번째 객실을 눌렀을 때
첫 객실로 튕겨 그 객실에 영영 도달할 수 없다. `getRoomMenuItems` 의 정규화를 쓰지 않는다.

⚠️ **제목은 객실명이다. 그룹명이 아니다** — 그룹명은 헤더 메뉴에서만 쓴다.

⚠️ **`.room_bnr` 5칸은 원본이 손으로 고른 사진이다**(객실 사진 순서와 무관).
그래서 `gallery.images` 를 1순위로 쓴다. `standard-template-data.json` 에는 원본이
실제로 고른 5장을 객실별로 넣어 두었다.
크롤 결과는 `pages.room[]` 사진을 어드민이 미러링하지 않으므로 `roomtype_interior` **사본**에
`room_bnr:N`(N = 칸 번호, 0 = 큰 원) 마커를 남긴다 → 2순위. 마커 사본은 객실 사진 pool 에서 빠진다.

⚠️ **히어로 pool 은 interior 가 먼저다.** 원본 히어로는 객실 사진을 처음부터 돈다 —
목록 카드 컷(thumbnail)을 맨 앞에 세우면 첫 장이 달라진다(KIDS1 과 같다).

⚠️ **평면도는 luxjay 가 주석으로 꺼 뒀지만 gioia 는 열어 두었다**
(`gioiapoolvilla.co.kr/room.html?room_id=22989`). gioia 기준으로 제목(`객실 평면도`)과
이미지를 함께 두고, 평면도가 없으면 **제목까지 통째로 숨긴다**.
배치도(layout-map)는 반대로 placeholder 를 세운다 — 그쪽은 페이지의 본론이다.
**객실당 한 장만** 두고 일반 객실 사진으로 폴백하지 않는다(잘못된 정보가 된다).

⚠️ **`.table_*` 구간에서만 블루 계열이 나온다**(`#88a8c5` 상단선 / `#c2cfda` 격자 /
`#7396b6` 버튼). 푸터·알약의 초록과 다른 계열인데 두 원본이 같은 값이다.

⚠️ **표는 PC/모바일 두 벌이다**(`.price_table.for_pc` / `.for_m`, 640px 에서 갈림).
`[data-room-name]` 등이 양쪽에 중복으로 있으므로 매퍼는 `querySelectorAll` 로 전부 채운다.

⚠️ **객실이 하나도 없으면 `layout-map.html` 로 보낸다.** 상세가 성립하지 않는다.

#### 객실 그룹 (`roomtypes[].groupName`)

| 자리                                      | 그룹이 있을 때                                              |
| ----------------------------------------- | ----------------------------------------------------------- |
| 헤더 ROOMS 서브메뉴                       | **그룹명 하나**로 접힘 → 그룹의 첫 객실 상세로 이동         |
| 객실 카드(index / layout-map / room 하단) | **접지 않는다 — 항상 전체 객실**, 카드마다 자기 객실 상세로 |
| layout-map 탭                             | 그룹 단위 (헤더와 동일)                                     |
| **room 상세 탭**                          | **현재 객실이 속한 그룹의 객실 전부로 전개**                |

**그룹으로 접히는 곳은 헤더 ROOMS 메뉴와 객실 상세 탭뿐이다.**
Room Preview(미리보기) 카드는 그룹과 무관하게 **항상 전체 객실**을 깔고,
카드마다 자기 객실 상세로 연결한다 — 원본이 그렇다.

헤더·탭이 그룹명 하나로 접히면 그 경로로는 그룹 안 두 번째 객실부터 도달할 수 없다.
**탭이 그 통로다** — `base-mapper.getRoomTabItems(activeId)` 가 담당한다.
(카드에서는 어느 객실이든 바로 갈 수 있다.)

    헤더 ROOMS 서브    →  비숑 | 포메1 | 포메2 | 푸들동 | 말티동
    말티동 → 첫 객실   →  RoomPreview | 말티1 | 말티2 | 말티3 | 말티4
    객실 카드          →  비숑 | 포메1 | 포메2 | 말티1 | 말티2 | …  (전체 객실)

멤버가 1실인 그룹은 펼치지 않는다(항목이 하나뿐이라 그룹명 그대로가 낫다).
`groupName` 이 없으면 객실 하나가 항목 하나다 — 전개할 것이 없다.

⚠️ **luxjay/gioia 원본 데이터에는 `groupName` 이 없다.** 임시로 그룹을 넣어
헤더/탭/전개/`.on` 4가지 경로를 확인하고 원복했다 — 회귀 시 같은 방법으로 검증할 것.

⚠️ `isRoomMenuItemActive` 는 그룹 항목이면 **멤버 전체**를 본다. 그룹의 두 번째 객실로
들어와도 그 그룹이 활성으로 잡혀야 탭이 펼쳐진다.

### facility.html — 원본 `special1~8.html` (부대시설 상세)

⚠️ **원본이 이미 시설별 상세 페이지다.** 시설마다 `special{n}.html` 한 장씩이라
`facility.html?id=` 와 1:1 로 맞는다 — K 의 「목록 한 장을 상세로 바꿈」 같은 변형이 필요 없다.

| #   | 영역                           | 내용                                    | 소스                                   |
| --- | ------------------------------ | --------------------------------------- | -------------------------------------- |
| 1   | `.sub_wide_visual.visual`      | 시설 사진 슬라이더                      | `hero.images` → `facilities[i].images` |
| 2   | `.sub_cate_wrap .sld_list_lnb` | 시설 탭 (현재 시설 `.on`)               | `property.facilities[]`                |
| 3   | `.sub_title`                   | 영문 시설명 / 한 줄 설명                | `hero.title` / `hero.description`      |
| 4   | `.special_bnr` 1               | 원형 사진(왼쪽) + `Information`(오른쪽) | `about`                                |
| 5   | `.special_bnr` 2               | 원형 사진 2장 (Notice 글 칸 삭제)       | `about.images[1~2]`                    |

| `data-*`                     | 소스                                        | 폴백                                                             |
| ---------------------------- | ------------------------------------------- | ---------------------------------------------------------------- |
| `data-facility-hero-slides`  | `hero.images`                               | `facilities[i].images` → placeholder                             |
| `data-facility-tabs`         | `property.facilities[]` (displayOrder 순)   | —                                                                |
| `data-facility-title`        | `hero.title`                                | `facilities[i].nameEn` → `name`                                  |
| `data-facility-subtitle`     | `hero.description`                          | 없음 (비면 줄째 숨김)                                            |
| `data-facility-info-title`   | `about.title`                               | `Information`                                                    |
| `data-facility-info-text`    | 설명(`about.description` → `facilities[i].description`) + 한 줄 + 이용안내(`usageGuide`, 블록정보) | 같은 글이면 한 번만 |
| `data-facility-main-image`   | `about.images[0]`                           | `special_gallery:0` 마커 → 시설 사진 첫 장                       |
| `data-facility-sub-images`   | `about.images[1~2]`                         | `special_gallery:1~2` 마커 (3개 미만이면 남은 시설 사진으로 채움) → 시설 사진 2·3번째 (없으면 블록 숨김) |

⚠️ **`.special_bnr` 두 블록은 좌우 반전이다.** `+ .special_bnr` 선택자로 갈린다 —
1번은 사진(43.4%) 왼쪽 + 글 오른쪽, 2번은 글 왼쪽 + 사진 2장(49.6%) 오른쪽.
**블록 순서를 바꾸면 레이아웃이 뒤집힌다.**

⚠️ **시설 탭에는 목록 링크(첫 칸)가 없다.** 객실 탭의 `RoomPreview` 에 해당하는 자리가 없다 —
시설은 목록 페이지가 따로 없고 상세만 있다. 그래서 `base-mapper.renderRoomTabs` 를 쓰지 않고
`facility-mapper.renderFacilityTabs` 로 따로 만든다.

⚠️ **제목은 영문 시설명이다**(`Pet Playground`). 한글 시설명(`반려견운동장`)은 탭·헤더 메뉴에 있다.

⚠️ **Notice 글 칸은 없앴다**(2026-12-07 강릉 수와래 요청). 시설 블록정보(`usageGuide`)는 Information 본문에
시설 설명과 함께 싣고(설명 먼저 · 같은 글이면 한 번만), 두 번째 블록은 원형 사진 2장만 남는다. 사진이 없으면 두 번째 블록째 숨긴다.

⚠️ **두 번째 블록 사진은 첫 블록이 쓴 장을 뺀 다음 2장이다.** 같은 사진이 한 화면에
두 번 나오지 않게 한다.

⚠️ **본문 3칸(큰 원 1 + 작은 원 2)은 원본이 고른 컷이다**(시설 사진 순서와 무관).
크롤러가 시설 사진 **사본**에 `special_gallery:N` 마커를 남긴다 → `about.images` 다음 순위.
마커 사본(`special_gallery` · `special_card`)은 히어로 슬라이드에서 빠진다.

⚠️ **`facilities[]` 가 비면 `404.html` 로 보낸다.** 헤더 SPECIAL 대메뉴도
`header-footer-mapper.mapSpecialMenu` 가 같은 기준으로 숨긴다(확인함).

⚠️ **`.main_room`(객실 슬라이더)이 없다.** 원본 special 페이지는 객실 카드를 달지 않는다 —
room 상세와 다른 점이다.

### nearby-attractions.html — 원본 `travel.html`

| #   | 영역                      | 내용                                                  | 소스                     |
| --- | ------------------------- | ----------------------------------------------------- | ------------------------ |
| 1   | `.sub_wide_visual.visual` | 배경 **한 장** + `Travel` / 한 줄 설명                | `hero`                   |
| 2   | `.sub_title`              | `Travel` / `{숙소명}의 아름다운 여행지를 소개합니다.` | `hero.title` + 매퍼 생성 |
| 3   | `.travel_list`            | 여행지 목록 (개수 제한 없음)                          | `about[]`                |

| `data-*`                       | 소스                 | 폴백                                             |
| ------------------------------ | -------------------- | ------------------------------------------------ |
| `data-travel-hero-title`       | `hero.title`         | `Travel`                                         |
| `data-travel-hero-description` | `hero.description`   | 없음 (비면 줄째 숨김)                            |
| `data-travel-hero-bg`          | `hero.images[0]`     | surrounding → exterior → thumbnail → placeholder |
| `data-travel-title`            | `hero.title`         | 히어로와 **같은 값** (원본이 둘 다 `Travel`)     |
| `data-travel-subtitle`         | `property.name` 조합 | `주변 여행지를 소개합니다.`                      |
| `data-travel-list`             | `about[]`            | 전부 비면 영역째 숨김                            |

⚠️ **`sections[0].enabled === false` 면 `404.html` 로 보낸다.** 헤더 TRAVEL 대메뉴도
`header-footer-mapper.mapPageToggles` 가 같은 기준으로 숨긴다.
⚠️ **이 플래그의 15개 템플릿 공통 기본값은 `false`** 다. 원본에 `travel.html` 이 있어
`true` 로 켜 두었다 — 플레이스홀더 원복 시 되돌린다.

⚠️ **번호(`01.`)는 `h4:before` 의 CSS counter 다.** 마크업·데이터에 번호를 넣지 말 것.

⚠️ **짝수 항목은 CSS(`nth-of-type(even)`)가 좌우를 뒤집는다.** 마크업은 홀·짝이 동일하다.

⚠️ **본문은 빈 줄 기준으로 갈린다** — 첫 문단이 `.cont`, 나머지가 `.info`.
원본이 설명과 「자료출처·거리」를 두 단락으로 나눠 두는데 `about` 블록에는 본문 필드가
하나뿐이라 문단으로 가른다(타이포는 둘이 같고 위 여백만 다르다).

⚠️ **뒤에 깔리는 `.bg` 장식이 홀/짝으로 다르다**(홀 `special_img_bg` / 짝 `travel_img_bg`).
매퍼가 번갈아 넣는다.

⚠️ **이 페이지에는 Swiper 가 없다.** 히어로는 배경 한 장, 목록은 CSS flex 다.

---

### directions.html — 원본 `traffic.html`

| #   | 영역                      | 내용                                      | 소스                              |
| --- | ------------------------- | ----------------------------------------- | --------------------------------- |
| 1   | `.sub_wide_visual.visual` | 배경 한 장 + `Location` / 안내 문구       | `hero`                            |
| 2   | `.sub_title`              | `Location` / 같은 안내 문구               | `hero.title` + 매퍼 생성          |
| 3   | `.map_wrap .map_inner`    | 지도                                      | `property.latitude` / `longitude` |
| 4   | `.location_info`          | 주소 / 네비게이션 / 대중교통 **3줄 고정** | `property.address` + `notice`     |

| `data-*`                        | 소스                                   | 폴백                 |
| ------------------------------- | -------------------------------------- | -------------------- |
| `data-directions-hero-title`    | `hero.title`                           | `Location`           |
| `data-directions-hero-bg`       | `hero.images[0]`                       | exterior → thumbnail |
| `data-directions-address`       | `property.address` → `businessAddress` |                      |
| `data-directions-navigation`    | 같은 주소                              |                      |
| `data-directions-transit-title` | `notice.title`                         | `대중교통 이용시`    |
| `data-directions-transit`       | `notice.description`                   | 비면 **줄째 숨김**   |

⚠️ **원본 지도는 다음 「지도 퍼가기」 위젯(`root_daum_roughmap`)이다.** 마크업에 사이트별
`key`(`2ja73`)가 박혀 있어 템플릿이 쓸 수 없다. 좌표로 그리는 **Kakao SDK** 로 바꿨고
(`js/kakao-maps-sdk.js`), 위젯 높이(PC 360 / 1023↓ 400 / 860↓ 300 / 640↓ 263)는 그대로 따랐다.
좌표가 없으면 영역을 비우지 않고 placeholder 를 세운다.

⚠️ **`hero` 에 `description` 필드가 없다**(스키마상 `title` + `images` 뿐).
히어로 설명과 `.sub_title` 설명은 매퍼가 `property.name` 으로 만든다.
원본은 히어로와 `.sub_title` 제목이 **둘 다 `Location`** 이라 같은 값을 양쪽에 넣는다.

⚠️ **`.location_info` 는 3줄 고정이다.** 아이콘 3개(`ico_location01~03`)가 줄 순서에
묶여 있어 줄을 늘리거나 줄이면 아이콘 짝이 어긋난다.

⚠️ **주소 줄은 한 줄이다.** 원본은 `도로명 주소` + `지번 주소` 2줄인데 지번은 받을 필드가
없다. 라벨 없이 주소만 둔다 — `도로명 주소 :` 접두어를 붙이면 지번이 빠진 것이 더 도드라진다.

---

### reservation.html — 원본 `reservation.html` (메뉴 이름은 「이용안내」)

| #   | 영역                      | 내용                                                   | 소스                                           |
| --- | ------------------------- | ------------------------------------------------------ | ---------------------------------------------- |
| 1   | `.sub_wide_visual.visual` | 배경 한 장 + `Reservation` / 한 줄 설명                | `hero`                                         |
| 2   | `.sub_title`              | `이용안내` / `예약시 참고하실 내용을 안내해 드립니다.` | **하드코딩**                                   |
| 3   | `Information`             | 이용안내 전문                                          | `about`                                        |
| 4   | `Refund Information`      | 환불 규정                                              | `property.refundSettings.customerRefundNotice` |

| `data-*`                            | 소스                                  | 폴백                       |
| ----------------------------------- | ------------------------------------- | -------------------------- |
| `data-reservation-hero-title`       | `hero.title`                          | `Reservation`              |
| `data-reservation-hero-description` | `hero.description`                    | `{숙소명} 이용안내입니다.` |
| `data-reservation-hero-bg`          | `hero.images[0]`                      | thumbnail → exterior       |
| `data-reservation-info-title`       | `about.title`                         | `Information`              |
| `data-reservation-info-text`        | `about.description`                   | `property.usageGuide`      |
| `data-reservation-refund-text`      | `refundSettings.customerRefundNotice` | 비면 블록째 숨김           |

⚠️ **환불 규정은 페이지 문구 블록이 아니라 `property.refundSettings` 에서 온다.**
계약 정보라 업주가 페이지 편집기에서 고칠 값이 아니다.

⚠️ **`.sub_title` 은 하드코딩이다.** `pages.reservation` 은 `hero` + `about` 둘뿐이라
받을 블록이 없다.

⚠️ **원본은 `<dl>` 안에 `<dd>` 없이 텍스트를 흘려 넣는다.** `.reserve_info dd` 규칙이
있으므로 `<dd>` 로 감쌌다.

⚠️ **이 페이지에도 Swiper 가 없다.**

### 비노출 페이지의 404 복귀 (프리뷰)

`layout-map` / `nearby-attractions` 는 `sections[0].enabled === false` 면 매퍼가
`404.html?from=<page>` 로 보낸다.

⚠️ **404 로 이동하면 그 페이지의 매퍼가 사라진다.** 업주가 백오피스에서 다시 「노출」로
바꿔도 프리뷰가 404 에 갇힌다(404.html 은 header-footer 매퍼만 싣는다).
그래서 되돌아오는 경로를 따로 만들었다.

| 조각                             | 역할                                                                       |
| -------------------------------- | -------------------------------------------------------------------------- |
| 두 매퍼                          | 404 로 보낼 때 `?from=<page>` 를 남긴다                                    |
| `preview-handler.renderTemplate` | 매핑이 끝날 때마다 `previewRendered` 커스텀 이벤트를 쏜다(detail = 데이터) |
| `js/pages/not-found.js`          | 404.html 에서 그 이벤트를 듣고, `?from=` 페이지가 다시 켜졌으면 돌려보낸다 |

⚠️ **프리뷰에서만 동작한다.** 실제 배포본은 `previewRendered` 가 뜨지 않는다
(admin 데이터 없이 `loadFallbackData` 만 돌고 그 경로는 이벤트를 쏘지 않는다).
`?from=` 이 URL 에 남아 있어도 저절로 튕기지 않는다.

⚠️ **섹션이 아직 안 온 상태(`undefined`)에서는 되돌리지 않는다.** `enabled !== false` 만으로
판단하면 데이터가 덜 온 첫 렌더에서 곧바로 튕긴다 — 섹션 존재를 먼저 확인한다.

⚠️ **복구 대상은 두 페이지뿐이다**(`RECOVERABLE` 맵). `room` / `facility` 는 `?id=` 가
잘못됐을 때 목록으로 보내거나 첫 항목으로 떨어지므로 404 로 가지 않는다.

검증은 `.smoke-404.cjs` 가 한다 — 6가지 분기(비노출 유지 / 노출 전환 복귀 × 2페이지 /
복구대상 아님 / from 없음)와 조각 4개의 연결을 확인한다.
⚠️ jsdom 은 `window.location` 이 [Unforgeable] 이라 재정의할 수 없다 — 이동을 가로챌 수
없으므로 `not-found.js` 를 가짜 window 에 물려 단위로 돌린다. 리다이렉트 자체(비노출 →
404)는 headless Chrome 으로 확인한다.

---

## 테마 색상/폰트

`styles/theme.css` 토큰 5개. **백오피스가 주는 슬롯이 이 5개뿐이라 6번째를 만들지 않는다.**
(`js/preview-handler.js` 가 덮어쓰는 이름과 1:1 로 확인함)

| 토큰                | 값               | 쓰는 곳                                               |
| ------------------- | ---------------- | ----------------------------------------------------- |
| `--color-primary`   | `#f4f7ef`        | `#wrap` 배경 / `.body_bg` 바탕                        |
| `--color-secondary` | `#7396b6`        | 서브 표(상단선·격자·강조행) + 예약 버튼(테두리·hover) |
| `--font-en-main`    | `'GmarketSans'`  | 제목·라벨 전반                                        |
| `--font-ko-main`    | `'GmarketSans'`  | 원본은 한/영 제목 서체가 같다                         |
| `--font-ko-sub`     | `'Noto Sans KR'` | `reset.css` 전역 본문                                 |

### 색을 이렇게 고른 근거

⚠️ **두 원본은 색이 완전히 같다.** 공통 셀렉터 53개를 전수 대조했는데 다른 값이 **0개**다
(초기에 「브랜드 색이 갈린다」고 판단했던 것은 오판이었다 — gioia 는 luxjay 의 부분집합이고,
luxjay 에만 있는 블루는 gioia CSS 에 아예 없는 서브 테이블 구간에 있었다).
따라서 「두 사이트가 갈리는 색」을 근거로 토큰을 고를 수 없어 **역할과 사용처**로 정했다.

이 스킨의 색은 세 계열이 따로 논다.

| 계열    | 값                                                        | 쓰는 곳                 | 처리            |
| ------- | --------------------------------------------------------- | ----------------------- | --------------- |
| 🔴 빨강 | `#e60012` / `#e82c3c`                                     | 헤더 예약 버튼          | **고정**        |
| 🟢 초록 | `#61b253` / `#1e7900` / `#9ad288`                         | 푸터 구분선 · 알약 버튼 | **고정** (아래) |
| 🔵 파랑 | `#88a8c5` / `#c2cfda` / `#7396b6` / `#7296b4` / `#eaf5ff` | 서브 표 · 예약 버튼     | **secondary**   |

⚠️ **초록을 토큰으로 빼지 않았다.** 푸터 배경이 CSS 색이 아니라
`footer_bg.png` / `ft_bg_m.png` **이미지**다. 초록이 이미지에 구워져 있어서 토큰으로 묶으면
업주가 색을 바꿔도 구분선·알약만 바뀌고 배경은 초록 그대로 남아 어긋난다
(사용자 판단 2026-09-15).

⚠️ **원본은 버튼 테두리 `#7296b4` / hover `#7396b6` 로 갈라 놨는데 차이가 `(1, 0, 2)` 다.**
오타 수준이라 `--color-secondary` 하나로 통합했다.

파생은 `color-mix(in srgb, var(--color-secondary) N%, #fff)` 로 만든다. 원본과의 오차는
테두리·연한 행 배경이라 육안 구분이 안 된다(실제 렌더 비교로 확인).

| 자리                          | 원본                  | 파생                       | 오차(ΔRGB) |
| ----------------------------- | --------------------- | -------------------------- | ---------- |
| `.table_default` 상단선 2px   | `#88a8c5`             | secondary **84%** + `#fff` | 최대 3     |
| `.table_default` 격자 1px     | `#c2cfda`             | secondary **45%** + `#fff` | 최대 4     |
| `.table_default .bg` 강조행   | `#eaf5ff`             | secondary **11%** + `#fff` | 최대 8     |
| `.btn_reserve` 테두리 / hover | `#7296b4` / `#7396b6` | `var(--color-secondary)`   | 최대 2     |

### 폰트

⚠️ **원본이 쓰는 서체는 2종뿐이다** — GmarketSans(제목) + Noto Sans KR(본문).
슬롯은 3개라 `--font-en-main` 과 `--font-ko-main` 이 같은 값이 된다.
슬롯 수가 백오피스 고정이라 억지로 다른 서체를 끼우지 않고 그대로 둔다.

⚠️ **GmarketSans 는 자체 호스팅이다.** `fonts/` 에 woff2/woff 3 weight(300/400/600),
`@font-face` 는 `styles/reset.css` 맨 위에 있다. 원본 `@font-face` 는 `font-style:400` 같은
잘못된 값을 넣어 뒀는데 `normal` 로 바로잡고 weight 만 남겼다.

⚠️ **Noto Sans KR 의 원본 `@font-face` 15벌은 전부 죽어 있다.**
`//fonts.gstatic.com/ea/notosanskr/v2/...`(구글 early-access)를 5 weight × 3 포맷으로
부르는데 그 서비스가 종료돼 **404 + CORS 차단**이다 — 원본 luxjay/gioia 도 같은 콘솔
에러가 나고 본문이 시스템 폰트로 폴백된다. 죽은 `@font-face` 를 `reset.css` 에서 지우고
현행 CSS2 엔드포인트를 `theme.css` 맨 위에서 `@import` 한다.
쓰는 굵기가 100/300/400/500/600/700 이라 `wght@100..900` 가변축으로 덮는다.
⚠️ `preview-handler.applyFont` 는 **업주가 고른 폰트만** 싣는다 — 기본값 로딩은 템플릿 몫이다.

### 예약 버튼 (헤더 + 객실상세)

두 버튼은 **스타일은 공용, 크기는 각자**다 (사용자 결정 2026-09-15).

|             | 원본 헤더          | 원본 서브      | → 통일                    |
| ----------- | ------------------ | -------------- | ------------------------- |
| 기본 글자   | `#e60012` 빨강     | `#111` 검정    | **secondary**             |
| 테두리      | `#573d57` 보라     | `#7296b4`      | **secondary**             |
| hover 배경  | `#e82c3c`          | `#7396b6`      | **secondary**             |
| 글자 굵기   | normal             | `600`          | **normal**(헤더 기준)     |
| 아이콘      | 빨강 PNG `#d80000` | 검정 PNG       | **mask + `currentColor`** |
| 아이콘 높이 | 16px               | 21px           | **16px**(헤더 기준)       |
| 반응형 크기 | 작아짐(16→14→12)   | 커짐(16→18→15) | **각자 원본 유지**        |

공용 셀렉터는 `.header .btn_reserve a, .table_wrap .btn_wrap .btn_reserve` 다.
각 버튼에는 자리 잡는 속성만 남겼다(헤더=우측 고정 / 서브=가운데 정렬).

⚠️ **아이콘은 CSS mask + `currentColor`** 다. 원본은 `<a>` 마다 색이 다른 PNG 를 물렸는데
버튼 색을 토큰에 묶으면 아이콘이 따라가지 않아 어긋난다. **마스크 한 장이 두 상태를
다 처리**한다 — 기본 = secondary, hover = 흰색. `*_on.png` 흰색 아이콘은 더 이상 안 쓴다.
mask 미지원 브라우저에서는 `background-color: currentColor` 가 **색 사각형**으로 보이므로
반드시 `@supports` 안에서만 켜고 밖에 PNG 폴백을 둔다.

⚠️ **헤더는 래퍼(`.btn_reserve`)가 폭을 만들고 `<a>`(width:100%)가 채운다.**
래퍼와 `a` 의 padding/height 가 같아야 알약 크기가 맞는다 — 원본은 `3.125em` / `3em` 으로
어긋나 있어 `3em` 으로 맞췄다.

⚠️ **반응형은 통일하지 않았다.** 헤더는 좁은 상단 바라 작아지고(1280↓ 14px → 1200↓ 12px →
640↓ 12px·2.4em), 서브는 넓은 본문이라 커진다(1023↓ 18px → 860↓ 14px → 640↓ 15px).
방향이 반대라 한쪽으로 맞추면 다른 쪽이 어색해진다.

⚠️ **`reset.css` 가 `span` 을 포함한 ~80개 타입 셀렉터에 `color:#333` + 본문 서체를 박는다.**
타입 셀렉터가 부모 상속을 이기므로 제목 안에 `<span data-*>` 를 넣으면 **제목 서체를 통째로
잃는다**(실제로 `.sub_title h3` 이 GmarketSans 를 잃었다). 매핑 슬롯을 `<span>` 으로 넣는
자리마다 `font: inherit` 으로 되돌려야 한다 — `/*** 템플릿 추가분 ***/` 블록 참고.

---

## 템플릿 추가분 (원본에 없는 규칙)

`styles/style.css` 맨 아래 `/*** 템플릿 추가분 ***/` 블록. 원본 대조 시 이 블록만 빼고 보면 된다.

- 로고 3단 폴백(`.logo_text` / `.logo_sub`) — 원본은 배경이미지 `<a>` 한 장이라 이 규칙이 없다
- 푸터 `span` 상속 복원 — `reset.css` 가 `span` 에 `color:#333` + 본문 서체를 박는다
- `#talk_custom_button` 위치 — 원본은 인라인 `style` 로 박아 두었다
- `html[data-consult='off'] .ft_btn_reserve.on {bottom:6px}` — 상담 버튼이 빠질 때 예약 버튼을 바닥으로

## 죽은 코드 정리 (2026-09-15)

원본 CSS 에 있지만 **어느 마크업에도 매칭되지 않는** 규칙을 지웠다.
전부 원본 사이트에서도 죽어 있던 것들이다(원본 마크업에 해당 클래스가 0건).

| 지운 규칙                                    | 왜 죽었나                                                |
| -------------------------------------------- | -------------------------------------------------------- |
| `.aside_bg.on`                               | 원본 aside 에 배경 레이어 마크업이 없다                  |
| `.aside .btn_close` / `.aside.on .btn_close` | 원본 aside 에 닫기 버튼이 없다(햄버거 재클릭이 닫기다)   |
| `.header .hd_gnb`                            | `.hd_gnb` 요소가 원본에 없다                             |
| `.reserve_info .box` (기본 + 미디어 2벌)     | 원본 이용안내는 `<h3>` + `<dl>` 뿐, `.box` 가 없다       |
| `.table_text li.point` / `:before`           | `.point` 를 붙이는 코드가 없다(유일한 `#b00` 사용처였다) |
| `.dn` / `.ff_notokr`                         | 원본 유틸리티인데 마크업에서 쓰지 않는다                 |
| `#talk_custom_button img` 중복 1벌           | 원본 CSS 와 「템플릿 추가분」에 같은 값이 두 번 들어갔다 |

이미지 2장(`ico_hd_reserve_on.png` / `ico_btn_reserve_on.png`)도 뺐다 —
예약 버튼이 CSS mask 로 바뀌면서 hover 용 흰색 사본이 필요 없어졌다.

⚠️ **`.swiper-paging`(`.main_room` 하단 페이지네이션)은 남겨 뒀다.** 원본 CSS 가
`display:none` 으로 꺼 두지만 마크업이 실재하고 Swiper 가 참조한다 — 죽은 코드가 아니다.

---

## 원본에서 가져오지 않은 것

- **AOS · textillate 등 등장 애니메이션** — 원본 전 페이지에 없다(확인함).
  다른 템플릿의 `TextMove` / `Reveal` 도 `js/common.js` 에서 뺐다.
- **스크롤 헤더 반전** — 원본 `.header` 는 히어로 위 `absolute` 고 스크롤하면 그대로 흘러간다.
  `scroll` 핸들러를 만들지 말 것.
- **`.btn_close`(aside 닫기)** — 원본 마크업에 없다. `.header`(z-index:10)가 패널(z-index:9)
  위라 같은 햄버거를 다시 누르는 것이 원본의 닫기다.
- **원본 `custom.js` 의 Swiper 4개** — `.sld_list_lnb` / `.sub_wide_visual` / `.main_about` /
  `.main_special` 은 서브 페이지용이거나 셀렉터가 맞지 않는다. 서브 이식 때 다시 본다.

---

## 검증 방법

프로젝트 루트에서 `python3 -m http.server 8000` (이전 템플릿 서버가 물고 있으면 먼저 kill).
페이지별 jsdom 스모크 스크립트를 루트에 `.smoke-*.cjs` 로 두고 돌린다(`node_modules/jsdom`).

⚠️ **jsdom 에는 `fetch` 가 없다.** `JSDOM.fromURL` 의 `beforeParse` 에서
`window.fetch` 를 node fetch 로 채워야 로더·매퍼가 돈다.

화면 확인은 headless Chrome 으로 한다 —
`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu
--no-sandbox --virtual-time-budget=15000 --window-size=1500,2600 --screenshot=out.png URL`

⚠️ **헤드리스 스크린샷은 외부 이미지가 빈 채로 찍히는 일이 있다.**
`standard-template-data.json` 의 사진이 전부 `luxjay.co.kr` 절대경로라 CSS
`background-image` 네트워크 요청이 virtual time 안에 안 끝나면 그대로 캡처된다.
**같은 페이지를 두세 번 찍으면 어떤 회차에는 정상으로 나온다** — 실제로 reservation 히어로가
3회차에 나왔다. 비어 보이면 마크업을 고치기 전에 재시도하거나, 이미지를 로컬로 받아
같은 마크업에 물려 확인할 것(그렇게 해서 CSS 문제가 아님을 확인했다).

### `standard-template-data.json` — 현재 luxjay 실값

⚠️ **구조는 플레이스홀더와 100% 동일하고 값만 채웠다**(키 추가·삭제 없음. 유일한 예외는
`pages.facility[].sections[0].experience.benefits/features` 로, 원본에 해당 데이터가 없어 빈 배열이다).

| 위치                       | 채운 값                                                      |
| -------------------------- | ------------------------------------------------------------ |
| `property`                 | 숙소명·주소·연락처·사업자정보·이용안내 전문·환불규정         |
| `property.facilities[]`    | 8개 (원본 `special1~8.html` 순서 = 헤더 SPECIAL 메뉴 순서)   |
| `property.images[0]`       | thumbnail / surrounding / exterior / commonArea              |
| `rooms[]`                  | 10실 (기준·최대 인원, 평형, 구조, 집기품목, 사진)            |
| `homepage.seo`             | 원본 `<meta>` 값 그대로                                      |
| `customFields.roomtypes[]` | 10실 (`roomtype_thumbnail` 1장 + `roomtype_interior` 나머지) |
| `customFields.pages.*`     | 아래 「문구 매핑 1순위」 참고                                |

**이미지 URL 은 luxjay.co.kr 절대경로**(`https://luxjay.co.kr/assets/images/...`)다.

⚠️ **luxjay 에는 객실 평면도가 없다**(`/assets/images/room/{id}.png|webp` 전 객실 404).
`roomtypes[].images` 에 `category:"roomtype_floorplan"` 항목이 없어서 `room.html` 의
평면도 영역은 **숨겨진 상태가 정상**이다. gioia 에는 있다(`room/22988.png`, `22989.png`) —
영역을 확인하려면 그 URL 을 임시로 넣고 보면 된다(커밋 전 반드시 제거).
템플릿 `images/common/` 에는 스킨 장식 PNG 만 두고 콘텐츠 사진은 받지 않았다.

### 문구 매핑 1순위는 항상 `customFields.pages`

백오피스가 업주에게 열어 주는 입력칸이 `customFields.pages.{page}.sections[]` 다.
**매퍼는 이 블록을 먼저 읽고, 비었을 때만 `property` / 원본 하드코딩 문구로 떨어진다.**

| 페이지              | 채운 블록                                                                             |
| ------------------- | ------------------------------------------------------------------------------------- |
| `index`             | `hero` / `essence` / `signature` / `gallery` / `closing` 5개 전부                     |
| `main`              | `hero` + `about[0]`(펜션소개 1문단) + `about[1]`(2문단)                               |
| `layoutMap`         | `hero`(Rooms Preview) + `about`(Room Layout)                                          |
| `room[]`            | 10실 각각 `hero`(객실명 + 전체 사진) + `gallery`                                      |
| `facility[]`        | 8개 각각 `hero`(영문명) + `about`(Information) (`experience.additionalInfos` 는 안 씀) |
| `reservation`       | `hero` + `about`(이용안내 전문)                                                       |
| `nearbyAttractions` | `hero` + `about[]` 6곳 (`enabled:true` 로 켰다)                                       |
| `directions`        | `hero` + `notice`(자가용/대중교통/주차/픽업)                                          |

⚠️ `nearbyAttractions.enabled` 는 **15개 템플릿 공통 기본값이 `false`** 다.
원본에 `travel.html` 이 실제로 있어서 `true` 로 켰다 — 배포용 플레이스홀더로 원복할 때 되돌린다.

⚠️ 커밋 전 플레이스홀더 원복이 필요하면 세션 scratchpad 의
`standard-template-data.PLACEHOLDER.json` 을 쓴다.

---

## 카피라이트 (`data-copyright`)

푸터 카피라이트는 `property.tripProviderName`(Trip11 공급자명)으로 렌더한다.

`common/footer.html` 의 카피라이트 요소에 템플릿 문자열을 두고,
`header-footer-mapper.js` 의 `mapCopyright()` 가 `{provider}` 를 치환한다.

```html
<a href="http://trip11.kr/" data-copyright="COPYRIGHT©{provider}. ALL RIGHTS RESERVED.">
  COPYRIGHT©(주)트립일레븐. ALL RIGHTS RESERVED.
</a>
```

| `property.tripProviderName` | 결과                                     |
| --------------------------- | ---------------------------------------- |
| `"신비서"`                  | `COPYRIGHT©신비서. ALL RIGHTS RESERVED.` |
| `""` / 미입력               | HTML 에 적힌 기존 문구 그대로            |

- 문구 형식(대소문자, `ⓒ` 접두, `(주)` 표기)은 템플릿마다 달라서 **형식은 `data-copyright` 속성값이 갖고
  매퍼는 이름만 바꾼다**.
- 값이 없을 때(백오피스 미입력 → `""`) 는 건드리지 않으므로 기존 트립일레븐 문구가 그대로 남는다.
- `trip11.kr` 링크는 변경하지 않는다.

---

## landing.html (선택 기능 — 여러 숙소 게이트)

t-template-A 와 같은 구현이다 (상세 스키마·카드 구조는 `t-template-A/data-mapping.md` 의 landing 절).
헤더/푸터가 없는 별도 페이지이고, 카드(`pages.landing.sections[0].about[]`, 1~3장)를 그리드로 나란히 놓는다.

**루트 가드** — `IndexMapper.mapPage()` → `maybeRedirectToLanding()` → `shouldEnterLanding()`

- 어드민 프리뷰 iframe 안이면 skip
- `pages.landing.sections[0].enabled !== true` 면 skip — **명시적으로 켠 숙소만** 가로챈다.
  섹션이 없거나 `enabled` 가 false/누락이면 기존처럼 `index.html` 을 그대로 보여준다
- `document.referrer` 가 같은 origin 이면 skip (헤더/푸터 로고, 랜딩의 자기 자신 카드)
- `document.referrer` 호스트가 `about[].domain` 중 하나면 skip (연결 숙소 랜딩에서 카드로 넘어옴)
- 그 외 (주소 직접 입력·즐겨찾기·검색/외부 링크) → `location.replace('landing.html')`

`landing.html` 을 직접 열었는데 `enabled !== true` 면 `404.html` 로 보낸다.

**referrer 로 판단** — 쿼리 파라미터 없이 "랜딩을 이미 거쳤는지" 를 가른다. 그래서 헤더/푸터 로고 링크는
원래대로 `./index.html`, 랜딩 카드도 `./index.html` / `{domain}/` 로 보낸다.

- 크로스 도메인 referrer 는 브라우저 기본 정책(`strict-origin-when-cross-origin`)상 origin 만 오므로 호스트로만 비교한다 (`www.` 유무 무시).
- 연결 숙소 B 의 랜딩 `about[]` 에 A 의 도메인이 없으면, A 랜딩 → B 카드 클릭 시 B 의 랜딩이 한 번 더 뜬다.
- https → http 로 넘어가면 브라우저가 referrer 를 보내지 않아 랜딩이 다시 뜬다 (연결 숙소 도메인은 https 전제).

**카드 링크** (`landing-mapper.js` `getCardLink()`) — 전부 새 탭. 도착한 index 는 referrer 로 랜딩을 건너뛴다

| 조건                                  | 이동                |
| ------------------------------------- | ------------------- |
| `about[i].propertyId === property.id` | `./index.html`      |
| 연결 숙소 + `about[i].domain` 있음    | `{domain}/`         |
| 연결 숙소인데 `domain` 없음           | `href="#"` (비활성) |

카드 배경은 `about[i].images` 첫 장, 로고는 `hero.images[]` 중 `blockId === about[i].blockId`,
로고가 없으면 `about[i].propertyName` 텍스트, `about[i].title` 은 입력했을 때만 보인다.

## 원본이 고른 컷 표시 — `@` 원본 표시와 사본 (2026-12-01)

크롤러는 원본이 손으로 고른 컷(히어로 · 사진 칸 · SPECIAL 카드 · 배너 등)을 **원본 사진 description 에 `@{mark}` / `@{mark}:{N}`** 로 단다. 한 사진에 여러 개가 공백으로 붙을 수 있다 (예: `@special_hero @special_gallery:0 @special_card:0`).
그 사진은 일반 목록(슬라이더 · 폴백)에도 그대로 남는다. 사본을 덧붙이던 예전 방식은 백오피스 시설 · 객실 · 외경 사진에 같은 사진이 2~4번 보였다 (jejusky.kr).

- 원본 목록에 없는 컷(다른 객실 사진 · 따로 고른 배너 등)은 예전처럼 description 이 `{mark}` / `{mark}:{N}` 하나뿐인 **사본**으로 온다 — 일반 목록에서 뺀다.
- 예전 임포트분(사본)도 그대로 읽는다. 재임포트할 필요 없다.
- 표시 하나가 한 칸이다. 원본이 두 칸에 같은 사진을 고르면 한 사진에 `@special_gallery:0 @special_gallery:1` 이 붙고 두 칸 모두 그 사진이 들어간다.
