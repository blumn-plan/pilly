// 영양제·루틴 데이터 정의
// 추후 제품 추가 시 SUPPLEMENTS 배열과 PRESETS 배열만 수정하면 됩니다.

// 시간대 정의
const SLOTS = [
  {
    id: 'morning_after',
    label: '아침 식후',
    timeHint: '기상 후 아침 식사 직후',
    dietTips: [
      '단백질(계란·그릭요거트·두부) + 식이섬유(채소·오트밀) 중심 식사',
      '지용성 영양소 흡수를 위해 견과·올리브유 등 건강한 지방 1~2 스푼 포함',
      '물 1컵으로 충분히 섭취 (한방 원료는 미지근한 물 권장)'
    ]
  },
  {
    id: 'lunch_before',
    label: '점심 식전 (약 30분 전)',
    timeHint: '점심 식사 30분 전, 공복 상태',
    dietTips: [
      '식전 복용이 지정된 원료만 이 시간대에 배치 (식욕/혈당 조절 성분 등)',
      '공복 자극이 심할 경우 물 한 컵과 함께 복용',
      '위장이 예민하면 10~15분 전으로 조정'
    ]
  },
  {
    id: 'lunch_after',
    label: '점심 식후',
    timeHint: '점심 식사 직후',
    dietTips: [
      '현미·잡곡 등 복합탄수 + 단백질 + 채소 균형 식단',
      '카페인 함유 성분은 이 시간대까지만 (오후 2시 이후 권장 X)',
      '한방·생약 원료는 미지근한 물과 함께'
    ]
  },
  {
    id: 'afternoon_snack',
    label: '오후 간식 (선택)',
    timeHint: '오후 3~4시 전후',
    dietTips: [
      '당분 많은 간식 대신 견과 한 줌 / 삶은 달걀 / 저당 요거트',
      '드롭스형 지용성 영양소는 간식에 지방이 있을 때 함께',
      '커피·녹차는 가급적 이 시간대까지'
    ]
  },
  {
    id: 'evening_after',
    label: '저녁 식후',
    timeHint: '저녁 식사 직후 (취침 3시간 전 완료)',
    dietTips: [
      '과식 피하고 단백질·채소 중심, 정제 탄수화물은 최소화',
      '수면 관련·간 대사 보조 성분은 이 시간대에 배치',
      '취침 직전 복용은 피하고 최소 1~2시간 전에 완료'
    ]
  }
];

// 영양제 마스터 데이터
// tags: fat-soluble | caffeine | herbal | mineral | vitamin | before-meal | sleep | liver | blood-sugar | energy | eye
// family: 중복 체크용 그룹 식별자 (같은 family가 여러 개 선택되면 중복 경고)
const SUPPLEMENTS = [
  // --- 혈당·체지방 케어 ---
  { id: 'banaba', name: '바나바잎 추출물', category: '건강기능식품', dose: '라벨 기준 1회분',
    slot: 'lunch_before', tags: ['before-meal','blood-sugar','herbal'], family: ['blood-sugar'],
    note: '식후 혈당 상승 억제 도움. 식전 30분 공복 복용.' },
  { id: 'inulin', name: '돼지감자 이눌린', category: '건강기능식품', dose: '1~3g',
    slot: 'lunch_before', tags: ['before-meal','blood-sugar','fiber'], family: ['fiber'],
    note: '수용성 식이섬유. 물에 타서 식전 섭취.' },
  { id: 'ala', name: '알파리포산(ALA)', category: '건강기능식품', dose: '200~600mg',
    slot: 'morning_after', tags: ['blood-sugar','antioxidant'], family: ['antioxidant'],
    note: '공복 섭취가 흡수율 높으나 위장 불편 시 식후로.' },
  { id: 'garcinia', name: '가르시니아 캄보지아', category: '건강기능식품', dose: '라벨 기준',
    slot: 'lunch_before', tags: ['before-meal','body-fat','herbal'], family: ['body-fat'],
    note: '탄수화물의 지방 전환 억제. 식전 30분~1시간.' },
  { id: 'carnitine', name: 'L-카르니틴', category: '건강기능식품', dose: '500~1000mg',
    slot: 'morning_after', tags: ['body-fat','energy'], family: ['body-fat'],
    note: '운동 1시간 전 섭취 시 효율↑. 아침 식후 권장.' },

  // --- 간 케어 ---
  { id: 'milkthistle', name: '밀크씨슬(실리마린)', category: '건강기능식품', dose: '130mg 이상',
    slot: 'evening_after', tags: ['liver','herbal','fat-soluble'], family: ['liver'],
    note: '지용성이므로 식후 복용. 간세포 보호 도움.' },
  { id: 'udca', name: 'UDCA 함유 보조제', category: '기타가공품', dose: '라벨 기준',
    slot: 'evening_after', tags: ['liver'], family: ['liver'],
    note: '간 담즙 흐름 보조. 저녁 식후 권장.' },

  // --- 비타민/미네랄 ---
  { id: 'vitd_drops', name: '비타민 D 드롭스', category: '건강기능식품', dose: '1,000~2,000IU',
    slot: 'morning_after', tags: ['fat-soluble','vitamin'], family: ['vit-d'],
    note: '지용성. 반드시 지방 포함 식사 직후.' },
  { id: 'vitd_cap', name: '비타민 D 캡슐', category: '건강기능식품', dose: '1,000~4,000IU',
    slot: 'morning_after', tags: ['fat-soluble','vitamin'], family: ['vit-d'],
    note: '지용성. 식후 복용. 드롭스와 중복 주의.' },
  { id: 'lutein', name: '루테인', category: '건강기능식품', dose: '10~20mg',
    slot: 'morning_after', tags: ['fat-soluble','eye'], family: ['lutein'],
    note: '지용성. 식후 복용으로 흡수율↑.' },
  { id: 'omega3', name: '오메가-3(EPA/DHA)', category: '건강기능식품', dose: '500~2000mg',
    slot: 'evening_after', tags: ['fat-soluble','blood-flow'], family: ['omega3'],
    note: '저녁 식후 권장. 혈행 개선 보조.' },
  { id: 'zinc', name: '아연', category: '건강기능식품', dose: '8~15mg',
    slot: 'morning_after', tags: ['mineral'], family: ['zinc'],
    note: '공복 시 속쓰림. 식후 복용 권장.' },
  { id: 'selenium', name: '셀렌(셀레늄)', category: '건강기능식품', dose: '55~200µg',
    slot: 'morning_after', tags: ['mineral'], family: ['selenium'],
    note: '과다 섭취 주의. 1일 400µg 상한.' },
  { id: 'magnesium', name: '마그네슘', category: '건강기능식품', dose: '200~400mg',
    slot: 'evening_after', tags: ['mineral','sleep'], family: ['magnesium'],
    note: '저녁 복용 시 수면·근이완 도움.' },
  { id: 'vitb', name: '비타민 B 컴플렉스', category: '건강기능식품', dose: '라벨 기준',
    slot: 'morning_after', tags: ['vitamin','energy'], family: ['vit-b'],
    note: '수용성. 아침 식후 복용이 활력 유지에 유리.' },
  { id: 'vitc', name: '비타민 C', category: '건강기능식품', dose: '500~1000mg',
    slot: 'morning_after', tags: ['vitamin','antioxidant'], family: ['vit-c'],
    note: '수용성. 2~3회 나눠 복용 시 혈중 농도 유지.' },

  // --- 활력·기타 ---
  { id: 'coq10', name: '코엔자임 Q10', category: '건강기능식품', dose: '100~200mg',
    slot: 'morning_after', tags: ['fat-soluble','energy'], family: ['coq10'],
    note: '지용성. 식후 복용. 항산화·에너지 대사.' },
  { id: 'redginseng', name: '홍삼', category: '건강기능식품', dose: '라벨 기준',
    slot: 'lunch_after', tags: ['herbal','energy'], family: ['ginseng'],
    note: '한방 원료. 미지근한 물과 함께. 저녁 늦게는 각성 가능성.' },
  { id: 'greentea', name: '녹차추출물(카테킨)', category: '건강기능식품', dose: '라벨 기준',
    slot: 'lunch_after', tags: ['caffeine','body-fat','herbal'], family: ['caffeine'],
    note: '카페인 함유. 오후 2시 이후 섭취 지양.' },
  { id: 'probiotic', name: '프로바이오틱스', category: '건강기능식품', dose: '100억 CFU 이상',
    slot: 'morning_after', tags: ['gut'], family: ['probiotic'],
    note: '아침 공복 또는 식후 모두 가능. 뜨거운 물 X.' },
  { id: 'collagen', name: '저분자 콜라겐 펩타이드', category: '건강기능식품', dose: '1,000~5,000mg',
    slot: 'evening_after', tags: ['skin'], family: ['collagen'],
    note: '저녁 복용이 체내 활용에 유리하다는 연구 다수.' },

  // --- 추가 영양제 (W3 상호작용 DB 확장용) ---
  { id: 'vite', name: '비타민 E', category: '건강기능식품', dose: '10~400 IU',
    slot: 'morning_after', tags: ['fat-soluble','vitamin','antioxidant'], family: ['vit-e'],
    note: '지용성. 고용량(400IU 이상) 장기 복용 시 항응고제와 출혈 위험.' },
  { id: 'niacin', name: '니아신 (비타민 B3)', category: '건강기능식품', dose: '14~35mg',
    slot: 'morning_after', tags: ['vitamin','energy'], family: ['vit-b'],
    note: '고용량(1g 이상) 시 스타틴과 병용 시 근육통 위험.' },
  { id: 'calcium', name: '칼슘', category: '건강기능식품', dose: '500~1,000mg',
    slot: 'evening_after', tags: ['mineral'], family: ['calcium'],
    note: '갑상선 호르몬·일부 항생제·골다공증약과 4시간 이상 간격 두고 복용.' },
  { id: 'iron', name: '철분', category: '건강기능식품', dose: '8~18mg',
    slot: 'morning_after', tags: ['mineral'], family: ['iron'],
    note: '공복 흡수율 높으나 위장 자극 시 식후. 비타민C와 함께 흡수 상승.' },
  { id: 'st_johns', name: '세인트존스워트', category: '건강기능식품', dose: '라벨 기준',
    slot: 'morning_after', tags: ['herbal'], family: ['st-johns'],
    note: '수많은 약물과 상호작용. 항우울제·피임약·와파린 복용 중이면 금기.' },
  { id: 'ginkgo', name: '은행잎 추출물', category: '건강기능식품', dose: '120~240mg',
    slot: 'morning_after', tags: ['herbal','blood-flow'], family: ['ginkgo'],
    note: '혈행 개선. 항응고제와 함께 복용 시 출혈 위험.' },
  { id: 'garlic', name: '마늘 추출물', category: '건강기능식품', dose: '라벨 기준',
    slot: 'morning_after', tags: ['herbal','blood-flow'], family: ['garlic'],
    note: '혈행 개선. 항응고제·항혈소판제와 병용 시 출혈 위험.' },
  { id: 'glucosamine', name: '글루코사민', category: '건강기능식품', dose: '1,500mg',
    slot: 'morning_after', tags: ['joint'], family: ['glucosamine'],
    note: '관절 건강. 와파린 효과에 영향 가능.' },
  { id: 'melatonin', name: '멜라토닌', category: '건강기능식품', dose: '0.5~3mg',
    slot: 'evening_after', tags: ['sleep'], family: ['melatonin'],
    note: '수면 보조. 취침 30~60분 전. 벤조·면역억제제와 상호작용 가능.' }
];

// 프리셋 루틴 (원클릭 불러오기)
const PRESETS = [
  {
    id: 'blood_sugar',
    name: '혈당 케어 루틴',
    description: '식후 혈당·탄수화물 관리 중심 조합',
    supplementIds: ['banaba', 'inulin', 'ala', 'vitb', 'magnesium']
  },
  {
    id: 'body_fat',
    name: '체지방 케어 루틴',
    description: '지방 대사·에너지 소비 보조 조합',
    supplementIds: ['garcinia', 'carnitine', 'greentea', 'vitb', 'omega3']
  },
  {
    id: 'liver',
    name: '간 케어 루틴',
    description: '간 보호·해독 보조 조합 (음주·피로 잦은 경우)',
    supplementIds: ['milkthistle', 'udca', 'vitb', 'magnesium']
  },
  {
    id: 'vitality',
    name: '활력·종합 루틴',
    description: '일상 에너지·면역·눈 건강 종합',
    supplementIds: ['vitb', 'vitc', 'vitd_drops', 'lutein', 'coq10', 'omega3', 'probiotic']
  },
  {
    id: 'basic',
    name: '베이식 루틴 (처음 시작)',
    description: '현대인 결핍 흔한 3종 + 장 건강',
    supplementIds: ['vitd_drops', 'magnesium', 'omega3', 'probiotic']
  }
];

// 유통기한 임계 (내림차순으로 평가: expired → today → imminent → soon → fresh)
// daysLeft(남은 일수)와 비교: daysLeft <= daysMax 인 가장 첫 레벨 채택
const EXPIRY_LEVELS = [
  { id: 'expired',  daysMax: -1,  label: '만료됨',    severity: 'danger', msg: '만료 — 복용 중단 권장' },
  { id: 'today',    daysMax: 0,   label: '오늘 만료',  severity: 'danger', msg: '오늘까지 복용' },
  { id: 'imminent', daysMax: 7,   label: '곧 만료',    severity: 'warn',   msg: '7일 내 만료' },
  { id: 'soon',     daysMax: 30,  label: '만료 임박',  severity: 'info',   msg: '30일 내 만료' },
  { id: 'fresh',    daysMax: Infinity, label: '정상',  severity: 'ok',     msg: null }
];

// 개봉 후 권장 소비기한 (일 단위). 라벨 표기 유통기한보다 짧으면 그쪽 채택
const OPENED_SHELF_LIFE = {
  'omega3': 60,       // 산패 우려
  'vitd_drops': 90,
  'lutein': 180,
  'probiotic': 60,    // 균 활성 저하
  'collagen': 180,
  '_default': 180
};

// 위험 조합 하드코딩 DB (약물안전 에이전트 1차 가드)
// id는 SUPPLEMENTS.id 또는 외부 약물 키워드 (사진 분석 추출 대비)
const INTERACTIONS = [
  { a: 'omega3',     b: 'warfarin',   severity: 'danger',
    reason: '혈액응고 억제 중복으로 출혈 위험 증가 가능',
    advice: '항응고제 복용 중이면 반드시 담당 의사와 상담 후 결정' },
  { a: 'redginseng', b: 'warfarin',   severity: 'danger',
    reason: '인삼류는 와파린 효과를 변동시킬 수 있음',
    advice: '정기 PT/INR 모니터링 중이면 복용 전 상담' },
  { a: 'redginseng', b: 'maoi',       severity: 'danger',
    reason: 'MAOI 계열 항우울제와 병용 시 혈압·흥분 반응 보고',
    advice: '항우울제 복용 중이면 복용 중단' },
  { a: 'milkthistle',b: 'statin',     severity: 'warn',
    reason: '간 대사 효소(CYP3A4) 경쟁으로 혈중 농도 변동 가능',
    advice: '스타틴 복용 중이면 정기 간수치 체크' },
  { a: 'greentea',   b: 'warfarin',   severity: 'warn',
    reason: '비타민 K 함량으로 와파린 효과 저하 가능',
    advice: '일정한 섭취량 유지 or 복용 조정' },
  { a: 'coq10',      b: 'warfarin',   severity: 'warn',
    reason: '와파린 효과를 약화시킬 수 있다는 보고',
    advice: 'INR 모니터링 하에 섭취' },
  { a: 'vitd_drops', b: 'vitd_cap',   severity: 'warn',
    reason: '비타민 D 과다 섭취 위험 (상한 4,000 IU)',
    advice: '둘 중 하나만 선택 or 용량 합산 확인' },
  { a: 'zinc',       b: 'selenium',   severity: 'info',
    reason: '단독 복용 아니며 각 상한량(아연 35mg, 셀렌 400µg) 확인 필요',
    advice: '종합영양제와 중복 체크' },
  { a: 'garcinia',   b: 'ssri',       severity: 'warn',
    reason: '세로토닌 증후군 사례 보고 있음',
    advice: '항우울제 복용 중이면 피할 것' },
  { a: 'ala',        b: 'insulin',    severity: 'warn',
    reason: '혈당 추가 저하 가능',
    advice: '당뇨약 복용 중이면 혈당 모니터링 강화' },
  { a: 'ala',        b: 'metformin',  severity: 'warn',
    reason: '혈당 추가 저하 가능',
    advice: '복용 전 의사 상담' },
  { a: 'banaba',     b: 'insulin',    severity: 'warn',
    reason: '혈당 저하 중첩 가능',
    advice: '혈당 체크 빈도 증가 권장' },
  { a: 'omega3',     b: 'aspirin',    severity: 'warn',
    reason: '항혈소판 효과 중복으로 출혈 경향 가능',
    advice: '수술 전 2주 복용 중단 권장' },
  { a: 'vitc',       b: 'warfarin',   severity: 'info',
    reason: '고용량(1g 이상) 장기 복용 시 효과 변동 가능성',
    advice: '정기 용량이면 문제 적음' },
  { a: 'magnesium',  b: 'quinolone',  severity: 'warn',
    reason: '퀴놀론계 항생제 흡수 저해',
    advice: '항생제와 2시간 이상 간격 두고 복용' },
  { a: 'zinc',       b: 'quinolone',  severity: 'warn',
    reason: '퀴놀론계 항생제 흡수 저해',
    advice: '항생제와 2시간 이상 간격' },
  { a: 'probiotic',  b: 'antibiotic', severity: 'info',
    reason: '항생제가 유산균 사멸시킴',
    advice: '항생제와 2~3시간 간격 두고 복용' },
  { a: 'greentea',   b: 'iron',       severity: 'info',
    reason: '카테킨이 철분 흡수 저해',
    advice: '철분제와 2시간 간격' },
  { a: 'carnitine',  b: 'thyroid',    severity: 'info',
    reason: '갑상선 호르몬 작용에 영향 가능성 일부 보고',
    advice: '갑상선 기능 저하증이면 복용 전 상담' },
  { a: 'milkthistle',b: 'warfarin',   severity: 'info',
    reason: '약물 대사 영향 가능성 일부 보고',
    advice: 'INR 변화 모니터링' },

  // --- 자몽 (CYP3A4 억제) ---
  { a: 'grapefruit', b: 'statin',     severity: 'danger',
    reason: '자몽이 스타틴 대사를 억제해 혈중 농도 급증, 근육손상 위험',
    advice: '스타틴 복용 중 자몽·자몽주스는 피하세요' },
  { a: 'grapefruit', b: 'ccb',        severity: 'warn',
    reason: '혈압약 혈중 농도 상승으로 저혈압·부종 가능',
    advice: '혈압약 복용 중이면 자몽 섭취 제한' },
  { a: 'grapefruit', b: 'benzo',      severity: 'warn',
    reason: '진정 효과 증강으로 과도한 졸림·호흡 저하 가능',
    advice: '벤조 복용 중이면 자몽 피하세요' },
  { a: 'grapefruit', b: 'immunosup',  severity: 'danger',
    reason: '면역억제제 농도 급증으로 독성 위험',
    advice: '장기이식 환자 등은 자몽 금기' },

  // --- 세인트존스워트 (CYP 유도) ---
  { a: 'st_johns',   b: 'ssri',       severity: 'danger',
    reason: '세로토닌 증후군 위험 (혈압·심박·발열·혼란)',
    advice: '항우울제 복용 중이면 절대 병용 금지' },
  { a: 'st_johns',   b: 'warfarin',   severity: 'warn',
    reason: '간 효소 유도로 와파린 효과 저하',
    advice: '복용 전 반드시 의사 상담, INR 자주 체크' },
  { a: 'st_johns',   b: 'ocp',        severity: 'warn',
    reason: '피임약 효과 저하로 계획되지 않은 임신 가능',
    advice: '피임약 복용 중이면 병용 피하고 다른 피임법 병행' },
  { a: 'st_johns',   b: 'digoxin',    severity: 'warn',
    reason: '디곡신 혈중 농도 저하로 심부전 악화 가능',
    advice: '심부전 치료 중이면 피하세요' },

  // --- 은행잎 (항혈소판) ---
  { a: 'ginkgo',     b: 'warfarin',   severity: 'warn',
    reason: '항응고 효과 중첩으로 출혈 위험',
    advice: '항응고제 복용 중이면 피하거나 담당의 상담' },
  { a: 'ginkgo',     b: 'aspirin',    severity: 'warn',
    reason: '항혈소판 효과 중첩',
    advice: '수술 전 2주 복용 중단 권장' },

  // --- 마늘 (항혈소판) ---
  { a: 'garlic',     b: 'warfarin',   severity: 'warn',
    reason: '혈액 응고 억제 중첩',
    advice: 'INR 모니터링 강화' },
  { a: 'garlic',     b: 'aspirin',    severity: 'info',
    reason: '출혈 경향 증가 가능',
    advice: '고용량 마늘 보충제 복용 시 주의' },

  // --- 글루코사민 ---
  { a: 'glucosamine',b: 'warfarin',   severity: 'info',
    reason: '와파린 효과를 약하게 변동시킬 수 있다는 사례 보고',
    advice: 'INR 변화 모니터링' },

  // --- 멜라토닌 ---
  { a: 'melatonin',  b: 'benzo',      severity: 'warn',
    reason: '진정·수면 효과 중첩으로 과도한 졸림·낙상 위험',
    advice: '복용 조합 전 의사 상담, 용량 조절 필요' },
  { a: 'melatonin',  b: 'warfarin',   severity: 'info',
    reason: '응고 효과에 영향 가능성 일부 보고',
    advice: 'INR 변화 관찰' },
  { a: 'melatonin',  b: 'immunosup',  severity: 'info',
    reason: '면역 조절 영향 가능성',
    advice: '장기이식 환자는 복용 전 상담' },

  // --- 니아신 고용량 ---
  { a: 'niacin',     b: 'statin',     severity: 'warn',
    reason: '고용량 니아신 + 스타틴 병용 시 근육통·횡문근융해증 사례',
    advice: '니아신은 라벨 권장량 준수, 근육통 발생 시 즉시 상담' },

  // --- 비타민 E 고용량 ---
  { a: 'vite',       b: 'warfarin',   severity: 'warn',
    reason: '고용량(400IU 이상) 장기 복용 시 출혈 위험 증가',
    advice: '와파린 복용 중이면 100IU 이하로 제한' },
  { a: 'vite',       b: 'aspirin',    severity: 'info',
    reason: '항혈소판 효과 약간 증가 가능',
    advice: '고용량 장기 복용 시 주의' },

  // --- 칼슘 (흡수 저해) ---
  { a: 'calcium',    b: 'thyroid',    severity: 'warn',
    reason: '갑상선 호르몬제 흡수 저해',
    advice: '4시간 이상 간격 두고 복용' },
  { a: 'calcium',    b: 'bisphos',    severity: 'warn',
    reason: '골다공증약 흡수 저해',
    advice: '골다공증약 복용 후 30분~2시간은 칼슘 피하기' },
  { a: 'calcium',    b: 'tetracyc',   severity: 'warn',
    reason: '테트라사이클린 흡수 저해',
    advice: '항생제 복용 후 2시간 이상 간격' },
  { a: 'calcium',    b: 'iron',       severity: 'info',
    reason: '동시 복용 시 서로 흡수 저해',
    advice: '2시간 이상 간격 두고 복용' },

  // --- 철분 (흡수 이슈) ---
  { a: 'iron',       b: 'thyroid',    severity: 'warn',
    reason: '갑상선 호르몬제 흡수 저해',
    advice: '4시간 이상 간격 두고 복용' },
  { a: 'iron',       b: 'tetracyc',   severity: 'warn',
    reason: '테트라사이클린 흡수 저해',
    advice: '2시간 이상 간격' },
  { a: 'iron',       b: 'bisphos',    severity: 'warn',
    reason: '골다공증약 흡수 저해',
    advice: '골다공증약 복용 후 30분~2시간은 철분 피하기' },

  // --- 마그네슘 ---
  { a: 'magnesium',  b: 'bisphos',    severity: 'warn',
    reason: '골다공증약 흡수 저해',
    advice: '골다공증약 복용 후 30분~2시간은 마그네슘 피하기' },
  { a: 'magnesium',  b: 'tetracyc',   severity: 'warn',
    reason: '테트라사이클린 흡수 저해',
    advice: '2시간 이상 간격' },

  // --- 비타민 B6 ---
  { a: 'vitb',       b: 'levodopa',   severity: 'warn',
    reason: '비타민 B6가 레보도파 효과를 저하시킬 수 있음',
    advice: '파킨슨병 치료 중이면 B6 고용량 피하기' },

  // --- 코엔자임Q10 ---
  { a: 'coq10',      b: 'ccb',        severity: 'info',
    reason: '혈압약과 병용 시 혈압 추가 저하 가능',
    advice: '혈압 자주 체크' },

  // --- 오메가-3 추가 ---
  { a: 'omega3',     b: 'ginkgo',     severity: 'warn',
    reason: '둘다 항혈소판 성향, 출혈 위험 중첩',
    advice: '함께 고용량 복용 피하기' },
  { a: 'omega3',     b: 'garlic',     severity: 'info',
    reason: '혈행 개선 효과 중첩',
    advice: '수술 전 2주 복용 중단 권장' }
];

// 외부 약물 키워드 (사진/수동 입력에서 추출되는 처방약 식별자)
// 사용자 "먹는 약" 리스트에 추가되면 INTERACTIONS 체크에 참여
const EXTERNAL_DRUGS = [
  { id: 'warfarin',   name: '와파린(쿠마딘)',     keywords: ['warfarin','coumadin','와파린','쿠마딘'] },
  { id: 'aspirin',    name: '아스피린',           keywords: ['aspirin','아스피린'] },
  { id: 'statin',     name: '스타틴 계열',        keywords: ['statin','리피토','크레스토','심바스타틴','아토르바'] },
  { id: 'insulin',    name: '인슐린',             keywords: ['insulin','인슐린'] },
  { id: 'metformin',  name: '메트포르민',         keywords: ['metformin','메트포르민','다이아벡스'] },
  { id: 'ssri',       name: 'SSRI 항우울제',      keywords: ['ssri','프로작','졸로푸트','렉사프로','파록세틴'] },
  { id: 'maoi',       name: 'MAOI 항우울제',      keywords: ['maoi','오로릭스','마프렐란'] },
  { id: 'quinolone',  name: '퀴놀론계 항생제',    keywords: ['quinolone','시프로','레보플록사신','목시플록사신'] },
  { id: 'antibiotic', name: '일반 항생제',        keywords: ['antibiotic','항생제','아목시실린','세팔로스포린'] },
  { id: 'iron',       name: '철분제',             keywords: ['iron','철분','ferrous'] },
  { id: 'thyroid',    name: '갑상선 호르몬제',    keywords: ['thyroid','씬지로이드','레보티록신'] },
  { id: 'grapefruit', name: '자몽 (주스·과육)',   keywords: ['grapefruit','자몽','자몽주스'] },
  { id: 'bisphos',    name: '비스포스포네이트(골다공증약)', keywords: ['bisphosphonate','알렌드로네이트','포사맥스','리세드로네이트','악토넬'] },
  { id: 'ccb',        name: '칼슘채널차단제(혈압약)', keywords: ['amlodipine','암로디핀','노바스크','니페디핀','베라파밀','딜티아젬'] },
  { id: 'digoxin',    name: '디곡신(심부전약)',   keywords: ['digoxin','디곡신','라녹신'] },
  { id: 'benzo',      name: '벤조디아제핀(수면·불안약)', keywords: ['benzodiazepine','자낙스','발륨','아티반','졸피뎀','스틸녹스'] },
  { id: 'levodopa',   name: '레보도파(파킨슨병약)', keywords: ['levodopa','레보도파','시네메트','마도파'] },
  { id: 'tetracyc',   name: '테트라사이클린계 항생제', keywords: ['tetracycline','테트라사이클린','독시사이클린','미노사이클린'] },
  { id: 'ocp',        name: '경구피임약',          keywords: ['oral contraceptive','피임약','야즈','야스민','머시론','미니보라'] },
  { id: 'immunosup',  name: '면역억제제',          keywords: ['immunosuppressant','사이클로스포린','타크로리무스','프로그라프'] }
];

// BYOK 프롬프트 템플릿 (L1용)
const PROMPT_TEMPLATES = {
  ingredient: (dbSnippet) => `당신은 영양제·건강기능식품·일반의약품 라벨 분석 보조 도구입니다.
업로드된 사진에서 아래 JSON 스키마대로만 응답하세요. JSON 외 텍스트 금지.
진단·처방·치료 어휘 금지. "~도움", "~권장", "~주의" 톤만 사용.
글씨가 안 보이면 해당 필드는 null. 제품이 여러 개면 배열에 모두 포함.

스키마:
{
  "products": [
    {
      "name": "제품명 (한국어)",
      "category": "건강기능식품|의약품|기타가공품|불명",
      "ingredients": [
        {"name": "성분명", "amount": "용량(단위 포함)", "confidence": "high|medium|low"}
      ],
      "recommended_dose": "1일 권장 복용량",
      "expiry_date_detected": "YYYY-MM-DD 또는 null",
      "warnings_from_label": ["라벨 명시 주의사항"],
      "uncertain": false
    }
  ],
  "notes": "기타 특이사항"
}${dbSnippet || ''}

데이터 활용 지시:
- 위 "참고 공공 건강기능식품 DB"가 제공된 경우, 성분·용량·주의사항은 그 수치를 우선 참조.
- DB에 없는 제품이면 "일반적인 ○○ 기준"임을 notes에 명시.`,

  temptation: (ctx, dbSnippet) => `당신은 다이어트·건강 관리 코치입니다. 유쾌하고 응원하는 톤으로 응답하세요.
사용자가 지금 먹고 싶어하는 음식의 사진을 올렸습니다. 아래 JSON 스키마대로만 응답하세요. JSON 외 텍스트 금지.

사용자 컨텍스트: ${ctx || '다이어트·건강 관리 중'}${dbSnippet || ''}

데이터 활용 지시:
- 위 "참고 공공 영양 DB"가 제공된 경우, 추측 대신 그 수치를 우선 사용하세요.
- 사진 속 음식이 DB에 없다면, "일반적인 ○○ 기준"임을 명시하고 보수적으로 추정.

평가 원칙:
- 섭식장애·강박을 유발할 수 있는 공격적·비하 표현 절대 금지 ("살찌는 쓰레기" X)
- 격려 톤, 선택권은 사용자 ("오늘은 다른 선택도 좋아요" O)
- 진단·처방 어휘 금지. 영양 정보는 일반적 범위로만.
- 재미있는 비유 환영 (운동 환산, 가벼운 농담, 이모지 1~2개)

verdict 기준:
- "go": 칼로리·당·나트륨 낮음 or 영양 밸런스 좋음 → 안심하고 드세요
- "caution": 중간 수준 → 양 조절 권장
- "stop": 고칼로리·고당·초가공 → 오늘은 다른 선택 추천

스키마:
{
  "food_name": "음식 이름 (한국어, 추정)",
  "verdict": "go|caution|stop",
  "verdict_emoji": "🟢|🟡|🔴",
  "one_liner": "한 줄 유쾌 평가 (30자 이내)",
  "fun_fact": "운동 환산 or 재미있는 비유 1문장",
  "nutrition_guess": {
    "kcal": 추정 칼로리 숫자,
    "sugar_g": 추정 당 g,
    "sodium_mg": 추정 나트륨 mg,
    "note": "영양 특이사항 (고지방·고당 등)"
  },
  "if_you_eat": "먹으면 어떻게 될지 가볍게 설명 (2문장 이내)",
  "alternatives": ["대안 1", "대안 2", "대안 3"],
  "portion_advice": "적정량 가이드 (예: '2개까지는 OK')",
  "uncertain": false
}`,

  interaction: (list) => `당신은 복약·영양제 상호작용 체크 보조 도구입니다.
아래 성분/약물 목록의 상호작용·중복·주의사항을 JSON으로만 응답하세요.
진단·처방·치료 어휘 금지. "~주의 필요", "~상담 권장" 톤.

목록: ${list.join(', ')}

스키마:
{
  "overall_risk": "low|medium|high",
  "interactions": [
    {"a":"성분A","b":"성분B","severity":"info|warn|danger","reason":"...","advice":"..."}
  ],
  "duplicates": [{"family":"...","items":["...","..."],"note":"..."}],
  "notes": "...",
  "uncertain": false
}`
};

// 중복·주의 규칙
const WARNING_RULES = {
  duplicate: {
    label: '성분 중복 가능',
    severity: 'warn',
    message: (family) => `동일 계열(${family}) 성분이 2개 이상 선택되어 있어요. 라벨 상한량 합산 확인이 필요합니다.`
  },
  caffeineLate: {
    label: '카페인 늦은 시간 주의',
    severity: 'warn',
    message: '카페인 함유 성분이 오후 늦은 시간대에 배치되어 있어요. 수면 영향 가능성이 있습니다.'
  },
  liverCombo: {
    label: '간 대사 성분 다수',
    severity: 'info',
    message: '간 대사·보호 성분이 여러 개 선택되어 있어요. 복용 중인 약과의 상호작용은 반드시 전문가와 확인하세요.'
  }
};
