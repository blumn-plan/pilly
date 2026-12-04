// 건강기능식품·영양제 공공 DB (샘플)
// 출처: 식품의약품안전처 "건강기능식품 품목정보" 포맷 기준
// 샘플 40종. 실데이터로 확장: scripts/build_supplement_db.mjs
// 성분 = 기능성 원료, 용량 단위·주의사항은 식약처 고시 범위.

const SUPPLEMENT_DB = [
  // --- 종합 비타민·미네랄 ---
  { id:'multi_adult', name:'종합비타민 (성인용 일반)', brand:'일반', category:'종합영양제',
    ingredients:[
      {name:'비타민 A', amount:'700~1,000µg'}, {name:'비타민 C', amount:'100~500mg'},
      {name:'비타민 D', amount:'400~1,000IU'}, {name:'비타민 E', amount:'10~15mg'},
      {name:'비타민 B 복합', amount:'일일 권장량'}, {name:'아연', amount:'8~12mg'},
      {name:'셀렌', amount:'55µg'}, {name:'마그네슘', amount:'100~400mg'}
    ],
    recommended_dose:'1일 1회 식후', cautions:['임산부·수유부는 비타민A 상한 3,000µg 주의'],
    keywords:['종합비타민','멀티비타민','multivitamin','centrum','센트룸'] },
  { id:'multi_senior', name:'시니어 종합비타민 (50대+)', brand:'일반', category:'종합영양제',
    ingredients:[
      {name:'비타민 D', amount:'1,000~2,000IU'}, {name:'비타민 B12', amount:'25µg'},
      {name:'칼슘', amount:'500mg'}, {name:'마그네슘', amount:'200mg'}
    ],
    recommended_dose:'1일 1회 식후', cautions:['골다공증약·갑상선 호르몬제와 4시간 간격'],
    keywords:['시니어','실버','senior','50대','60대'] },
  { id:'multi_prenatal', name:'임산부 종합비타민 (엽산 포함)', brand:'일반', category:'종합영양제',
    ingredients:[
      {name:'엽산', amount:'400~800µg'}, {name:'철분', amount:'27mg'},
      {name:'비타민 D', amount:'600IU'}, {name:'DHA', amount:'200mg'}
    ],
    recommended_dose:'1일 1회 식후', cautions:['임신 계획·수유 중 복용. 비타민 A는 레티놀 형태 피하기'],
    keywords:['임산부','prenatal','엽산','임신'] },

  // --- 비타민 단일 ---
  { id:'vitd_1000', name:'비타민 D3 1,000IU', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 D3 (콜레칼시페롤)', amount:'1,000IU (25µg)'}],
    recommended_dose:'1일 1회 식후', cautions:['지용성, 지방 포함 식사와 함께. 상한 4,000IU'],
    keywords:['비타민 D','vitamin D','D3','콜레칼시페롤'] },
  { id:'vitd_2000', name:'비타민 D3 2,000IU', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 D3', amount:'2,000IU (50µg)'}],
    recommended_dose:'1일 1회 식후', cautions:['장기 복용 시 혈중 25(OH)D 모니터링'],
    keywords:['비타민 D','D3','2000'] },
  { id:'vitd_5000', name:'비타민 D3 5,000IU (고용량)', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 D3', amount:'5,000IU (125µg)'}],
    recommended_dose:'혈액검사 결과에 따라, 보통 주 1~2회', cautions:['상한 4,000IU 초과 — 반드시 의사 상담'],
    keywords:['비타민 D','고용량','5000'] },
  { id:'vitd_drops_oral', name:'비타민 D 드롭스 (액상)', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 D3', amount:'1방울 400~1,000IU'}],
    recommended_dose:'식후 혀 아래 1~2방울', cautions:['정확한 방울 수 지키기, 지용성'],
    keywords:['비타민 D','드롭스','액상','drops'] },
  { id:'vitc_500', name:'비타민 C 500mg', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 C', amount:'500mg'}],
    recommended_dose:'1일 1~2회 식후', cautions:['수용성, 공복 시 위장 자극 가능'],
    keywords:['비타민 C','vitamin C','아스코르브산'] },
  { id:'vitc_1000', name:'비타민 C 1,000mg', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 C', amount:'1,000mg'}],
    recommended_dose:'1일 1회 식후', cautions:['고용량 장기 복용 시 신장결석 위험 일부 보고'],
    keywords:['비타민 C','고용량','1000'] },
  { id:'vitb_complex', name:'비타민 B 컴플렉스', brand:'일반', category:'비타민',
    ingredients:[
      {name:'비타민 B1', amount:'1.2mg'}, {name:'비타민 B2', amount:'1.4mg'},
      {name:'비타민 B6', amount:'1.5mg'}, {name:'비타민 B12', amount:'2.4µg'},
      {name:'엽산', amount:'400µg'}, {name:'니아신', amount:'15mg'}
    ],
    recommended_dose:'1일 1회 아침 식후', cautions:['소변 노란색 변화 정상. 파킨슨병 환자는 B6 고용량 주의'],
    keywords:['비타민 B','B complex','B 컴플렉스','B군'] },
  { id:'vite_400', name:'비타민 E 400IU', brand:'일반', category:'비타민',
    ingredients:[{name:'비타민 E (d-알파토코페롤)', amount:'400IU'}],
    recommended_dose:'1일 1회 식후', cautions:['항응고제 복용 중이면 100IU 이하로 제한'],
    keywords:['비타민 E','vitamin E','토코페롤'] },

  // --- 미네랄 단일 ---
  { id:'mag_250', name:'마그네슘 250mg', brand:'일반', category:'미네랄',
    ingredients:[{name:'마그네슘 (산화·구연산·글리시네이트)', amount:'250mg'}],
    recommended_dose:'1일 1~2회 식후 또는 취침 전', cautions:['설사 발생 시 용량 감량. 신부전 환자 주의'],
    keywords:['마그네슘','magnesium','글리시네이트','구연산'] },
  { id:'calcium_500', name:'칼슘 500mg (+ 비타민 D)', brand:'일반', category:'미네랄',
    ingredients:[{name:'칼슘', amount:'500mg'}, {name:'비타민 D', amount:'400IU'}],
    recommended_dose:'1일 2회 식후', cautions:['갑상선·골다공증·항생제와 4시간 간격'],
    keywords:['칼슘','calcium','D','골다공증'] },
  { id:'zinc_15', name:'아연 15mg', brand:'일반', category:'미네랄',
    ingredients:[{name:'아연 (글루콘산·피콜리네이트)', amount:'15mg'}],
    recommended_dose:'1일 1회 식후', cautions:['상한 35mg, 장기 고용량 시 구리 결핍'],
    keywords:['아연','zinc'] },
  { id:'iron_18', name:'철분 18mg', brand:'일반', category:'미네랄',
    ingredients:[{name:'철분 (글리시네이트·푸마르산)', amount:'18mg'}],
    recommended_dose:'1일 1회 공복 (위장 자극 시 식후)', cautions:['비타민 C와 함께 흡수 상승. 변 검은색 정상'],
    keywords:['철분','iron','빈혈'] },
  { id:'selenium_55', name:'셀렌 55µg', brand:'일반', category:'미네랄',
    ingredients:[{name:'셀렌', amount:'55µg'}],
    recommended_dose:'1일 1회 식후', cautions:['상한 400µg. 종합비타민과 중복 체크'],
    keywords:['셀렌','셀레늄','selenium'] },

  // --- 오메가·지방산 ---
  { id:'omega3_1000', name:'오메가-3 1,000mg (EPA 180/DHA 120)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'EPA', amount:'180mg'}, {name:'DHA', amount:'120mg'}],
    recommended_dose:'1일 1~2회 식후', cautions:['항응고제 복용 시 출혈 위험. 수술 전 2주 중단 권장'],
    keywords:['오메가3','omega3','EPA','DHA','피쉬오일'] },
  { id:'omega3_2000', name:'오메가-3 2,000mg (고함량)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'EPA', amount:'500mg'}, {name:'DHA', amount:'300mg'}],
    recommended_dose:'1일 1회 식후', cautions:['저녁 식후 권장. 트림 생선내 시 냉동 보관'],
    keywords:['오메가3','고함량','omega3'] },

  // --- 눈 건강 ---
  { id:'lutein_20', name:'루테인 20mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'루테인', amount:'20mg'}, {name:'지아잔틴', amount:'4mg'}],
    recommended_dose:'1일 1회 식후', cautions:['지용성, 지방 포함 식사와 함께'],
    keywords:['루테인','lutein','눈','지아잔틴'] },

  // --- 간 건강 ---
  { id:'milk_thistle', name:'밀크씨슬 (실리마린 130mg)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'실리마린', amount:'130mg'}],
    recommended_dose:'1일 1회 식후', cautions:['간 보호. 스타틴·항응고제 복용 중 상담'],
    keywords:['밀크씨슬','실리마린','milk thistle','간'] },

  // --- 혈당 관리 ---
  { id:'banaba_ext', name:'바나바잎 추출물', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'바나바잎 추출물 (코로솔산)', amount:'8~32mg'}],
    recommended_dose:'1일 1~3회 식전', cautions:['혈당강하제와 병용 시 저혈당 주의'],
    keywords:['바나바','banaba','혈당','코로솔산'] },
  { id:'ala_300', name:'알파리포산 300mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'알파리포산', amount:'300mg'}],
    recommended_dose:'1일 1~2회 공복 또는 식후', cautions:['인슐린·메트포르민과 저혈당 주의'],
    keywords:['알파리포산','alpha lipoic','ALA'] },

  // --- 체지방 ---
  { id:'garcinia_1000', name:'가르시니아 1,000mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'가르시니아 캄보지아 추출물 (HCA)', amount:'1,000mg'}],
    recommended_dose:'1일 2~3회 식전 30분', cautions:['SSRI 복용 중 세로토닌 증후군 사례 보고'],
    keywords:['가르시니아','garcinia','HCA','체지방'] },
  { id:'carnitine_500', name:'L-카르니틴 500mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'L-카르니틴', amount:'500mg'}],
    recommended_dose:'1일 2회 운동 1시간 전', cautions:['갑상선 기능 저하증이면 상담'],
    keywords:['카르니틴','carnitine','L-카르니틴'] },

  // --- 장 건강 ---
  { id:'probio_100', name:'프로바이오틱스 100억 CFU', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'유산균 (락토바실러스·비피도박테리움)', amount:'100억 CFU'}],
    recommended_dose:'1일 1회 공복 또는 식후', cautions:['뜨거운 물 X. 항생제와 2~3시간 간격'],
    keywords:['프로바이오틱스','유산균','probiotic','lactobacillus'] },
  { id:'probio_500', name:'프로바이오틱스 500억 CFU (고함량)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'다균주 유산균', amount:'500억 CFU'}],
    recommended_dose:'1일 1회 공복', cautions:['면역저하 환자는 상담 후'],
    keywords:['프로바이오틱스','고함량','500억'] },

  // --- 관절 ---
  { id:'gluco_1500', name:'글루코사민 1,500mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'글루코사민 (염산염·황산염)', amount:'1,500mg'}],
    recommended_dose:'1일 1회 식후', cautions:['와파린 복용 중 상담. 갑각류 알레르기 주의'],
    keywords:['글루코사민','glucosamine','관절'] },

  // --- 수면·휴식 ---
  { id:'melatonin_3', name:'멜라토닌 3mg', brand:'일반 (해외직구)', category:'기능성 원료',
    ingredients:[{name:'멜라토닌', amount:'3mg'}],
    recommended_dose:'취침 30~60분 전', cautions:['한국은 의사 처방 필요. 벤조·면역억제제와 상담'],
    keywords:['멜라토닌','melatonin','수면'] },

  // --- 한방·생약 ---
  { id:'red_ginseng', name:'홍삼 정 (6년근)', brand:'일반', category:'한방/생약',
    ingredients:[{name:'진세노사이드', amount:'Rg1+Rb1+Rg3 3~80mg'}],
    recommended_dose:'1일 1~3g 미지근한 물', cautions:['와파린·MAOI와 상호작용. 저녁 늦게는 각성 가능'],
    keywords:['홍삼','ginseng','진세노사이드','panax'] },
  { id:'green_tea_ext', name:'녹차추출물 (카테킨)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'카테킨', amount:'300mg'}, {name:'카페인', amount:'30~60mg'}],
    recommended_dose:'1일 1~2회 식후 (오후 2시 이전)', cautions:['카페인 함유, 수면 영향'],
    keywords:['녹차','카테킨','green tea','catechin','EGCG'] },
  { id:'st_johns_300', name:'세인트존스워트 300mg', brand:'일반 (해외직구)', category:'한방/생약',
    ingredients:[{name:'하이페리신', amount:'0.3%'}],
    recommended_dose:'1일 1~3회 식후', cautions:['항우울제·피임약·와파린과 금기. 반드시 의사 상담'],
    keywords:['세인트존스워트','st johns','하이페리신','성요한초'] },
  { id:'ginkgo_120', name:'은행잎 추출물 120mg', brand:'일반', category:'한방/생약',
    ingredients:[{name:'은행잎 추출물 (플라보노이드)', amount:'120mg'}],
    recommended_dose:'1일 1~2회 식후', cautions:['항응고제와 출혈 위험. 수술 전 2주 중단'],
    keywords:['은행잎','ginkgo','기넥신','혈행'] },
  { id:'garlic_supp', name:'마늘 추출물 보충제', brand:'일반', category:'한방/생약',
    ingredients:[{name:'마늘 추출물 (알리신)', amount:'600~1,200mg'}],
    recommended_dose:'1일 1~2회 식후', cautions:['항응고제와 출혈 위험'],
    keywords:['마늘','garlic','알리신'] },

  // --- 피부·미용 ---
  { id:'collagen_5000', name:'저분자 콜라겐 펩타이드 5,000mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'저분자 콜라겐 펩타이드', amount:'5,000mg'}, {name:'비타민 C', amount:'100mg'}],
    recommended_dose:'1일 1회 저녁 식후 또는 공복', cautions:['어류·돈피 유래 — 알레르기 확인'],
    keywords:['콜라겐','collagen','저분자'] },

  // --- 항산화·활력 ---
  { id:'coq10_100', name:'코엔자임 Q10 100mg', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'코엔자임 Q10 (유비퀴논)', amount:'100mg'}],
    recommended_dose:'1일 1회 식후', cautions:['지용성, 혈압약과 상담'],
    keywords:['코엔자임','coq10','유비퀴논','ubiquinone'] },
  { id:'coq10_200', name:'코엔자임 Q10 200mg (유비퀴놀)', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'유비퀴놀 (환원형 Q10)', amount:'200mg'}],
    recommended_dose:'1일 1회 식후', cautions:['흡수율 높음. 와파린과 상담'],
    keywords:['유비퀴놀','ubiquinol','coq10','고흡수'] },

  // --- 식이섬유 ---
  { id:'inulin_3g', name:'돼지감자 이눌린 3g', brand:'일반', category:'기능성 원료',
    ingredients:[{name:'이눌린', amount:'3g'}],
    recommended_dose:'1일 1~2회 식전 물에 타서', cautions:['장 민감 시 설사·가스'],
    keywords:['이눌린','inulin','돼지감자','식이섬유'] },

  // --- 간 보조 ---
  { id:'udca_150', name:'UDCA 150mg', brand:'일반 (OTC)', category:'기타가공품',
    ingredients:[{name:'우르소데옥시콜산', amount:'150mg'}],
    recommended_dose:'1일 3회 식후', cautions:['담석 환자는 상담 후'],
    keywords:['UDCA','우르소','우루사'] }
];

// 영양제 fuzzy 검색
function findSimilarSupplements(query, limit = 5) {
  const q = (query || '').toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/[\s,./]+/).filter(Boolean);
  const scored = SUPPLEMENT_DB.map(s => {
    const ingNames = (s.ingredients || []).map(i => i.name).join(' ');
    const hay = (s.name + ' ' + (s.keywords||[]).join(' ') + ' ' + ingNames + ' ' + s.category).toLowerCase();
    let score = 0;
    if (hay.includes(q)) score += q.length * 3;
    tokens.forEach(t => { if (t.length >= 1 && hay.includes(t)) score += t.length; });
    return { s, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score);
  return scored.slice(0, limit).map(x => x.s);
}

// AI 프롬프트 주입용 요약
function supplementDbSnippet(matches) {
  if (!matches || !matches.length) return '';
  const lines = matches.map(s => {
    const ings = (s.ingredients || []).map(i => `${i.name} ${i.amount}`).join(' / ');
    const caut = (s.cautions || []).join('; ');
    return `- ${s.name}${s.brand ? ` (${s.brand})` : ''}\n  성분: ${ings}\n  권장: ${s.recommended_dose || '-'}\n  주의: ${caut || '특이사항 없음'}`;
  }).join('\n');
  return `\n\n참고 — 공공 건강기능식품 DB 유사 제품:\n${lines}\n(위 수치는 공공데이터 기반. 실제 라벨 우선.)`;
}
