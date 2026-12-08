/* ============================================================
   모바일 청첩장 설정 파일
   ------------------------------------------------------------
   이 파일의 값만 고치면 청첩장 내용이 전부 바뀝니다.
   값을 비워두면("") 해당 항목/버튼은 자동으로 숨겨집니다.
   ============================================================ */

const CONFIG = {
  /* ---------- 1. 신랑 ---------- */
  groom: {
    name: '홍인표',
    nameEn: 'Inpyo',
    relation: '아들',
    phone: '010-2777-6262',
    father: { name: '홍태훈', phone: '010-6886-5900', late: false }, // late:true 면 '故'
    mother: { name: '유필순', phone: '010-3480-6262', late: false },
    // 계좌는 여러 개 넣을 수 있습니다. number 가 비어 있으면 그 줄은 표시되지 않습니다.
    // label 에 이미 이름이 들어가므로 예금주는 따로 표시하지 않습니다.
    accounts: [
      { label: '신랑 홍인표',   bank: '국민', number: '865102-04-085363', kakaopay: '' },
      { label: '아버지 홍태훈', bank: '농협', number: '312-01090404-61', kakaopay: '' },
      { label: '어머니 유필순', bank: '국민', number: '402601-04-027400', kakaopay: '' }
    ],
    wreathUrl: '' // 화환 보내기 링크 (없으면 '')
  },

  /* ---------- 2. 신부 ---------- */
  bride: {
    name: '황주은',
    nameEn: 'Jueun',
    relation: '딸',
    phone: '010-7938-0604',
    father: { name: '황동한', phone: '010-2784-1691', late: false },
    mother: { name: '김혜란', phone: '010-7510-9285', late: false },
    accounts: [
      { label: '신부 황주은',   bank: '하나', number: '391-911493-88907', kakaopay: '' },
      { label: '아버지 황동한', bank: '', number: '', kakaopay: '' },
      { label: '어머니 김혜란', bank: '', number: '', kakaopay: '' }
    ],
    wreathUrl: ''
  },

  /* ---------- 3. 예식 ---------- */
  wedding: {
    date: '2027-03-13',        // YYYY-MM-DD (토요일)
    time: '12:30',             // 24시간 표기 HH:MM
    venue: '아벤티움 서울',
    hall: '3층 단독홀',
    tel: '',                   // 비우면 주소 아래 '전화' 줄이 사라집니다
    // 지도 앱 버튼이 검색할 말 (비우면 venue 로 검색)
    searchName: '채플웨딩홀 아벤티움',
    addressRoad: '서울특별시 중구 청파로 464 브라운스톤서울 3층',
    addressJibun: '중구 중림동 355',
    lat: 37.560983,            // 지도 표시용 — 카카오맵에 등록된 '채플웨딩홀 아벤티움' 좌표
    lng: 126.968151,
    mapLevel: 6,               // 지도 기본 축척 (4=100m, 5=250m, 6=500m, 7=1km)
    // 눌러야 펼쳐집니다. 적은 순서대로 나옵니다.
    transport: [
      {
        icon: '🚗', title: '주차 안내',
        lines: [
          '본관 주차장 — 브라운스톤서울 (중구 청파로 464)',
          '별관 주차장 — 서소문공원 (중구 칠패로 5)',
          '별관을 이용하시면 더 여유롭게 주차하실 수 있습니다'
        ]
      },
      {
        icon: '🚇', title: '지하철',
        lines: [
          '2·5호선 충정로역 4번 출구 — 도보 5분',
          '출구 방향으로 70m 직진 후 횡단보도 건너편 브라운스톤서울 3층',
          '1·4호선·공항철도 서울역 15번 출구 — 도보 15분',
          '“서울역 서부광장” 방향으로 나오신 후 한국경제신문사 방향 맞은편'
        ]
      },
      {
        icon: '🚌', title: '버스',
        lines: [
          '한국경제신문사 하차 — 마을 서대문06 / 간선 370, 603 / 지선 7011, 7013A, 7013B, 7017 / 공항 6015',
          '종근당·충정로역 하차 — 간선 172, 472, 603 / 지선 7011, 7013A, 7013B, 7017',
          '서울역 서부 하차 — 간선 173, 261, 262, 463, 503, 604 / 지선 7021, 7024',
          '경찰청·동북아역사재단 하차 — 간선 103, 150, 701, 704, 708, 709, 742, 750A, 750B, 752'
        ]
      }
    ]
  },

  /* ---------- 4. 인사말 ---------- */
  greeting: {
    eyebrow: 'Invite you',
    subtitle: '소중한 당신을 초대합니다.',
    // acrostic: true 면 각 줄 첫 글자가 강조됩니다 (인 · 표 · 주 · 은)
    acrostic: true,
    body: [
      '인도하시는 하나님의 손길 안에서',
      '표현할 수 없는 기쁨으로 만난 두 사람이',
      '주님 앞에 언약을 맺습니다',
      '은혜로 세워질 가정의 시작을 함께 축복해주세요'
    ]
  },

  /* ---------- 5. 사진 ---------- */
  photos: {
    main: 'images/main.jpg',              // 메인 사진 (잘리지 않고 그대로 나옵니다)
    galleryPath: 'images/gallery/',       // 눌러서 크게 볼 때 쓰는 사진
    thumbPath: 'images/gallery/thumb/',   // 격자에 쓰는 작은 사진 (비우면 큰 사진을 씁니다)
    galleryExt: '.jpg',
    galleryCount: 12
  },

  /* ---------- 6. 우리의 타임라인 ---------- */
  // 캘린더 바로 아래에 나옵니다.
  // 사진은 images/_raw/timeline/ 에 01.jpg 02.jpg … 로 넣고
  // python tools/photos.py 를 돌리면 아래 photo 가 저절로 채워집니다.
  // photo 가 비어 있으면 사진 자리만 잡아둡니다. (빈 액자로 보입니다)
  // items 를 전부 지우거나 enabled 를 false 로 두면 이 칸은 나오지 않습니다.
  story: {
    enabled: true,
    title: 'our story',          // 영문 제목 — 대문자 이탤릭으로 나옵니다
    sub: '우리의 10년',
    // text 안의 | 는 '여기서 줄을 바꿔라' 는 뜻입니다. 빼면 칸 폭에 맞춰 저절로 나뉩니다.
    items: [
      { year: '2017.03', text: '대학 선후배로 처음 만난 우리',                          photo: 'images/timeline/01.jpg' },
      { year: '2020.09', text: '선후배에서 연인으로!',                                 photo: 'images/timeline/02.jpg' },
      { year: '2021.09', text: '첫 번째 기념일',                                      photo: 'images/timeline/03.jpg' },
      { year: '2022.02', text: '함께 대학 졸업',                                      photo: 'images/timeline/04.jpg' },
      { year: '2022.09', text: '각자의 꿈을 향해,|대학원 입학',                        photo: '' },
      { year: '2023.09', text: '서울-포항 눈물의 장거리 연애',                          photo: '' },
      { year: '2024.09', text: '장거리 연애 베테랑',                                   photo: 'images/timeline/07.jpg' },
      { year: '2025.09', text: '프로포즈',                                            photo: 'images/timeline/08.jpg' },
      { year: '2027.03', text: '처음 만난 그 해|봄으로부터 10년,|드디어 결혼합니다!',    photo: 'images/timeline/09.jpg' }
    ]
  },

  /* ---------- 7. 우리의 스냅 (하객 사진) ---------- */
  // uploadUrl 이 비어 있으면 버튼이 '준비 중'으로 표시됩니다.
  snap: {
    enabled: true,
    title: '우리의 스냅',
    desc: '신랑·신부의 행복한 순간을 담아주세요',
    photo: '',                      // 이 섹션에 쓸 사진 (비우면 사진 없이 표시)
    notice: '예식 당일부터 사진 및 영상 업로드가 가능합니다.',
    heading: '저희의 스냅 작가님이 되어주세요 📸',
    lines: [
      '행복한 신랑 · 신부 사진',
      '신랑 · 신부 뒷모습',
      '가족 · 친구들과 함께한 순간',
      '여러분들의 사진'
    ],
    prize: '',                      // 한 줄 더 넣고 싶을 때 쓰세요 (비우면 안 나옵니다)
    footnote: '올려주신 사진은 신랑 신부만 볼 수 있습니다.',
    uploadUrl: '',                  // 사진 받을 주소
    uploadLabel: '사진 · 영상 올리기'
  },

  /* ---------- 8. 안내 사항 (탭 · 좌우로 넘기기) ---------- */
  // 여기 적은 탭은 내용이 없어도 전부 나옵니다. (내용이 없으면 '준비 중입니다')
  // 탭을 없애려면 이 목록에서 통째로 지우세요.
  info: {
    title: '안내 사항',
    tabs: [
      { label: 'ATM 위치', image: '', lines: [
        '본 건물 1층 이마트24 편의점 내',
        '맞은편 한국경제신문사 건물 1층 우리은행 ATM'
      ] },
      { label: '대절버스', image: '', lines: [] },
      { label: '포토부스', image: '', lines: [] }
    ]
  },

  /* ---------- 9. 사진 보호 ---------- */
  // 완벽한 차단은 불가능합니다. 캡처와 주소 직접 입력은 어떤 방법으로도 못 막습니다.
  // '실수로 저장되는 일'과 '무심코 확대하는 일'을 줄이는 정도로 생각하세요.
  protect: {
    noZoom: true,      // 손가락으로 벌려서 확대 / 두 번 눌러 확대 막기
    noSave: true,      // 길게 눌러 저장 / 오른쪽 클릭 / 끌어다 놓기 막기
    noLightbox: false  // true 면 갤러리 사진을 눌러도 크게 안 열립니다
  },

  /* ---------- 10. 배경음악 (사용 안 함) ---------- */
  bgm: {
    enabled: false,
    src: 'assets/bgm.mp3'
  },

  /* ---------- 11. 카카오 (선택) ---------- */
  kakao: {
    jsKey: '5aed5c4fb377d084285e8fd03d3f3ca1',     // 카카오 JavaScript 키 → 넣으면 카카오톡 공유 활성화
    mapKey: '5aed5c4fb377d084285e8fd03d3f3ca1',    // 카카오맵 JavaScript 키 → 넣으면 실제 지도 표시
    // 카카오 개발자 사이트에서 만든 '메시지 템플릿' 번호.
    // 비워두면 코드가 직접 만든 카드로 보냅니다. 이 경우 버튼이
    // 보낸 사람(나)에게는 안 보입니다. 번호를 넣으면 템플릿 쪽이
    // 쓰이고, 거기서 '보낸 사람 버튼'까지 정할 수 있습니다.
    // 만드는 법: 개발자 사이트 > 도구 > 메시지 템플릿 > 새 템플릿
    templateId: '',
    // 공유 썸네일 (1200x630 가로 이미지) — index.html 의 og:image 와 같은 값이어야 합니다
    // 뒤의 ?v= 는 '새 사진'이라는 표시입니다. 카카오는 한 번 가져간
    // 사진을 주소 단위로 오래 쥐고 있어서, 사진만 바꿔 올리면 옛날
    // 것이 계속 나옵니다. 사진을 고칠 때마다 이 숫자를 올려주세요.
    shareImage: 'https://inpyo6262.github.io/wedding-invitation/images/share.jpg?v=3',
    // 위 사진의 가로·세로 크기입니다. 이걸 알려줘야 카카오가 세로로 긴
    // 사진을 안 자르고 그대로 보여줍니다. tools/photos.py 를 돌리면
    // 화면에 'share.jpg  1200x1600' 처럼 찍히는데, 그 숫자를 적으세요.
    shareImageWidth: 1200,
    shareImageHeight: 1600
  },

  /* ---------- 12. Firebase ---------- */
  // 방명록을 없앤 뒤로 지금은 아무 데서도 쓰지 않습니다.
  // 나중에 하객 사진 받기를 붙일 때 쓰려고 남겨둡니다.
  // 이 키들은 웹에 공개되는 값이며, 실제 보안은 firestore.rules 가 담당합니다.
  firebase: {
    apiKey: 'AIzaSyDbZph_XP3-xHgWiC9j9AMJ5wUVjBeVCR4',
    authDomain: 'inpyo-f9105.firebaseapp.com',
    projectId: 'inpyo-f9105',
    storageBucket: 'inpyo-f9105.firebasestorage.app',
    messagingSenderId: '901781141982',
    appId: '1:901781141982:web:45c16d294f8f6f0579454f'
  }
};

/* 전역 노출 */
window.CONFIG = CONFIG;
