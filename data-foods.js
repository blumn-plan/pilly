// 가공식품 영양 DB (샘플)
// 출처: 식품의약품안전처 공공데이터포털 "전국통합식품영양성분정보 표준데이터" 포맷 기준
// 현재는 대표 50종 샘플. 실데이터로 확장하려면 scripts/build_food_db.mjs 참조.
// 모든 수치는 100g 기준 (serving_g로 1회 섭취량 참고치 병기).

const FOOD_DB = [
  // === 과자 ===
  { id:'oreo', name:'오레오 오리지널', brand:'동서식품', category:'과자',
    serving_g:33, kcal:480, carb_g:68, sugar_g:38, protein_g:5, fat_g:20, sat_fat_g:8, sodium_mg:420,
    keywords:['오레오','oreo','쿠키','초코'] },
  { id:'choco_pie', name:'초코파이', brand:'오리온', category:'과자',
    serving_g:35, kcal:450, carb_g:63, sugar_g:40, protein_g:5, fat_g:19, sat_fat_g:9, sodium_mg:200,
    keywords:['초코파이','choco','마시멜로'] },
  { id:'kkobuk_chip', name:'꼬북칩 콘스프맛', brand:'오리온', category:'과자',
    serving_g:65, kcal:520, carb_g:60, sugar_g:7, protein_g:6, fat_g:28, sat_fat_g:14, sodium_mg:650,
    keywords:['꼬북칩','콘스프','과자','스낵'] },
  { id:'homerun_ball', name:'홈런볼', brand:'해태', category:'과자',
    serving_g:46, kcal:530, carb_g:60, sugar_g:28, protein_g:6, fat_g:28, sat_fat_g:13, sodium_mg:350,
    keywords:['홈런볼','크림볼','과자'] },
  { id:'kuaker', name:'꿀꽈배기', brand:'해태', category:'과자',
    serving_g:90, kcal:490, carb_g:64, sugar_g:18, protein_g:5, fat_g:23, sat_fat_g:11, sodium_mg:450,
    keywords:['꿀꽈배기','과자','꿀맛'] },
  { id:'saewookkang', name:'새우깡', brand:'농심', category:'과자',
    serving_g:90, kcal:500, carb_g:60, sugar_g:5, protein_g:7, fat_g:25, sat_fat_g:11, sodium_mg:720,
    keywords:['새우깡','스낵','과자'] },
  { id:'pretzel', name:'빼빼로 오리지널', brand:'롯데', category:'과자',
    serving_g:46, kcal:510, carb_g:65, sugar_g:30, protein_g:7, fat_g:24, sat_fat_g:14, sodium_mg:280,
    keywords:['빼빼로','pepero','초코'] },
  { id:'market_o', name:'마켓오 리얼브라우니', brand:'오리온', category:'과자',
    serving_g:20, kcal:460, carb_g:55, sugar_g:35, protein_g:5, fat_g:24, sat_fat_g:13, sodium_mg:180,
    keywords:['브라우니','marketo','초코'] },
  { id:'kancho', name:'칸쵸', brand:'롯데', category:'과자',
    serving_g:54, kcal:490, carb_g:65, sugar_g:30, protein_g:6, fat_g:22, sat_fat_g:11, sodium_mg:300,
    keywords:['칸쵸','과자','비스킷'] },
  { id:'crown_sand', name:'크라운 산도', brand:'크라운', category:'과자',
    serving_g:34, kcal:480, carb_g:67, sugar_g:28, protein_g:5, fat_g:21, sat_fat_g:10, sodium_mg:330,
    keywords:['산도','sando','샌드'] },

  // === 라면·즉석식품 ===
  { id:'shin_ramen', name:'신라면', brand:'농심', category:'라면',
    serving_g:120, kcal:500, carb_g:79, sugar_g:4, protein_g:11, fat_g:17, sat_fat_g:9, sodium_mg:1790,
    keywords:['신라면','라면','봉지라면'] },
  { id:'jin_ramen', name:'진라면 매운맛', brand:'오뚜기', category:'라면',
    serving_g:120, kcal:505, carb_g:78, sugar_g:4, protein_g:10, fat_g:17, sat_fat_g:9, sodium_mg:1820,
    keywords:['진라면','라면'] },
  { id:'jjapaghetti', name:'짜파게티', brand:'농심', category:'라면',
    serving_g:140, kcal:560, carb_g:84, sugar_g:11, protein_g:11, fat_g:20, sat_fat_g:10, sodium_mg:1300,
    keywords:['짜파게티','짜장','라면'] },
  { id:'buldak', name:'불닭볶음면 오리지널', brand:'삼양', category:'라면',
    serving_g:140, kcal:530, carb_g:80, sugar_g:7, protein_g:11, fat_g:16, sat_fat_g:8, sodium_mg:1790,
    keywords:['불닭','buldak','매운라면','볶음면'] },
  { id:'cup_noodle', name:'육개장 사발면', brand:'농심', category:'라면',
    serving_g:86, kcal:395, carb_g:62, sugar_g:4, protein_g:8, fat_g:14, sat_fat_g:7, sodium_mg:1550,
    keywords:['사발면','컵라면','육개장'] },
  { id:'instant_rice', name:'햇반', brand:'CJ', category:'즉석식품',
    serving_g:210, kcal:310, carb_g:69, sugar_g:0, protein_g:6, fat_g:1, sat_fat_g:0, sodium_mg:0,
    keywords:['햇반','즉석밥','밥'] },
  { id:'samgak', name:'삼각김밥 참치마요', brand:'편의점', category:'즉석식품',
    serving_g:110, kcal:220, carb_g:30, sugar_g:2, protein_g:5, fat_g:8, sat_fat_g:2, sodium_mg:450,
    keywords:['삼각김밥','참치마요','편의점'] },
  { id:'gimbap', name:'일반 김밥', brand:'분식', category:'즉석식품',
    serving_g:230, kcal:320, carb_g:50, sugar_g:4, protein_g:8, fat_g:9, sat_fat_g:2, sodium_mg:700,
    keywords:['김밥','분식'] },
  { id:'tteokbokki', name:'떡볶이 1인분', brand:'분식', category:'즉석식품',
    serving_g:300, kcal:450, carb_g:85, sugar_g:18, protein_g:8, fat_g:8, sat_fat_g:2, sodium_mg:1300,
    keywords:['떡볶이','분식','매운'] },
  { id:'mandu', name:'비비고 왕교자', brand:'CJ', category:'즉석식품',
    serving_g:100, kcal:230, carb_g:25, sugar_g:1, protein_g:8, fat_g:11, sat_fat_g:3, sodium_mg:480,
    keywords:['만두','왕교자','비비고'] },

  // === 음료 ===
  { id:'coke', name:'코카콜라', brand:'코카콜라', category:'음료',
    serving_g:100, kcal:42, carb_g:11, sugar_g:11, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:5,
    keywords:['콜라','coke','코카콜라','탄산'] },
  { id:'coke_zero', name:'코카콜라 제로', brand:'코카콜라', category:'음료',
    serving_g:100, kcal:0, carb_g:0, sugar_g:0, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:10,
    keywords:['제로콜라','zero','코카콜라 제로'] },
  { id:'cider', name:'칠성사이다', brand:'롯데칠성', category:'음료',
    serving_g:100, kcal:45, carb_g:11, sugar_g:11, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:0,
    keywords:['사이다','cider','탄산'] },
  { id:'fanta', name:'환타 오렌지', brand:'코카콜라', category:'음료',
    serving_g:100, kcal:48, carb_g:12, sugar_g:12, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:5,
    keywords:['환타','fanta','오렌지'] },
  { id:'milkis', name:'밀키스', brand:'롯데칠성', category:'음료',
    serving_g:100, kcal:46, carb_g:11, sugar_g:11, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:12,
    keywords:['밀키스','milkis','우유탄산'] },
  { id:'bongbong', name:'봉봉 포도주스', brand:'해태', category:'음료',
    serving_g:100, kcal:50, carb_g:12, sugar_g:11, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:15,
    keywords:['봉봉','포도주스','주스'] },
  { id:'barley_tea', name:'보리차 (무가당)', brand:'일반', category:'음료',
    serving_g:100, kcal:0, carb_g:0, sugar_g:0, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:0,
    keywords:['보리차','tea','무가당'] },
  { id:'green_tea_bottle', name:'녹차 (무가당 페트)', brand:'일반', category:'음료',
    serving_g:100, kcal:0, carb_g:0, sugar_g:0, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:0,
    keywords:['녹차','green tea'] },
  { id:'americano', name:'아메리카노 (톨, 1잔)', brand:'카페', category:'음료',
    serving_g:355, kcal:5, carb_g:1, sugar_g:0, protein_g:0, fat_g:0, sat_fat_g:0, sodium_mg:10,
    keywords:['아메리카노','커피','americano'] },
  { id:'latte', name:'카페라테 (톨, 1잔)', brand:'카페', category:'음료',
    serving_g:355, kcal:150, carb_g:15, sugar_g:14, protein_g:8, fat_g:6, sat_fat_g:4, sodium_mg:120,
    keywords:['라테','카페라테','latte','우유'] },
  { id:'frappuccino', name:'자바칩 프라푸치노 (톨)', brand:'스타벅스', category:'음료',
    serving_g:355, kcal:380, carb_g:55, sugar_g:48, protein_g:6, fat_g:15, sat_fat_g:9, sodium_mg:200,
    keywords:['프라푸치노','자바칩','스타벅스','frappuccino'] },

  // === 초콜릿·캔디·아이스크림 ===
  { id:'ghana', name:'가나초콜릿', brand:'롯데', category:'초콜릿',
    serving_g:34, kcal:570, carb_g:55, sugar_g:52, protein_g:7, fat_g:35, sat_fat_g:21, sodium_mg:65,
    keywords:['가나','초콜릿','chocolate'] },
  { id:'kitkat', name:'킷캣 밀크', brand:'네슬레', category:'초콜릿',
    serving_g:42, kcal:520, carb_g:60, sugar_g:48, protein_g:7, fat_g:27, sat_fat_g:16, sodium_mg:85,
    keywords:['킷캣','kitkat','웨하스'] },
  { id:'snickers', name:'스니커즈', brand:'마스', category:'초콜릿',
    serving_g:50, kcal:490, carb_g:60, sugar_g:50, protein_g:9, fat_g:24, sat_fat_g:9, sodium_mg:220,
    keywords:['스니커즈','snickers','땅콩초코'] },
  { id:'melona', name:'메로나', brand:'빙그레', category:'아이스크림',
    serving_g:70, kcal:170, carb_g:36, sugar_g:30, protein_g:2, fat_g:2, sat_fat_g:2, sodium_mg:60,
    keywords:['메로나','melona','아이스크림','멜론'] },
  { id:'bbibbig', name:'빠삐코', brand:'롯데', category:'아이스크림',
    serving_g:95, kcal:120, carb_g:22, sugar_g:17, protein_g:2, fat_g:3, sat_fat_g:2, sodium_mg:45,
    keywords:['빠삐코','아이스크림','초코'] },
  { id:'haagen_vanilla', name:'하겐다즈 바닐라 미니컵', brand:'하겐다즈', category:'아이스크림',
    serving_g:100, kcal:260, carb_g:22, sugar_g:21, protein_g:5, fat_g:17, sat_fat_g:11, sodium_mg:65,
    keywords:['하겐다즈','haagen','바닐라','아이스크림'] },

  // === 빵·베이커리 ===
  { id:'mega_coffee_cake', name:'소보로빵', brand:'일반 베이커리', category:'빵',
    serving_g:80, kcal:370, carb_g:53, sugar_g:12, protein_g:7, fat_g:14, sat_fat_g:5, sodium_mg:340,
    keywords:['소보로','빵'] },
  { id:'danbatppang', name:'단팥빵', brand:'일반 베이커리', category:'빵',
    serving_g:90, kcal:280, carb_g:52, sugar_g:22, protein_g:7, fat_g:5, sat_fat_g:2, sodium_mg:220,
    keywords:['단팥빵','단팥','빵'] },
  { id:'croissant', name:'크루아상', brand:'일반 베이커리', category:'빵',
    serving_g:60, kcal:270, carb_g:30, sugar_g:5, protein_g:5, fat_g:14, sat_fat_g:8, sodium_mg:330,
    keywords:['크루아상','croissant','버터'] },
  { id:'bagel', name:'플레인 베이글', brand:'일반 베이커리', category:'빵',
    serving_g:100, kcal:250, carb_g:50, sugar_g:5, protein_g:9, fat_g:2, sat_fat_g:0, sodium_mg:430,
    keywords:['베이글','bagel'] },
  { id:'donut_glazed', name:'글레이즈드 도넛', brand:'던킨', category:'빵',
    serving_g:55, kcal:260, carb_g:30, sugar_g:14, protein_g:3, fat_g:14, sat_fat_g:6, sodium_mg:270,
    keywords:['도넛','donut','던킨','글레이즈드'] },

  // === 치킨·버거·피자 ===
  { id:'chicken_fried', name:'후라이드 치킨 1조각 (90g)', brand:'일반', category:'치킨',
    serving_g:90, kcal:260, carb_g:12, sugar_g:0, protein_g:22, fat_g:14, sat_fat_g:4, sodium_mg:500,
    keywords:['치킨','후라이드','닭'] },
  { id:'chicken_yangnyeom', name:'양념치킨 1조각 (100g)', brand:'일반', category:'치킨',
    serving_g:100, kcal:320, carb_g:22, sugar_g:14, protein_g:20, fat_g:17, sat_fat_g:5, sodium_mg:700,
    keywords:['양념치킨','치킨','매운'] },
  { id:'bigmac', name:'빅맥', brand:'맥도날드', category:'버거',
    serving_g:214, kcal:530, carb_g:46, sugar_g:9, protein_g:26, fat_g:28, sat_fat_g:10, sodium_mg:950,
    keywords:['빅맥','bigmac','버거','맥도날드'] },
  { id:'cheese_burger', name:'치즈버거', brand:'맥도날드', category:'버거',
    serving_g:115, kcal:300, carb_g:33, sugar_g:7, protein_g:15, fat_g:13, sat_fat_g:6, sodium_mg:720,
    keywords:['치즈버거','burger'] },
  { id:'pizza_slice', name:'페퍼로니 피자 1조각', brand:'일반', category:'피자',
    serving_g:120, kcal:310, carb_g:34, sugar_g:4, protein_g:13, fat_g:14, sat_fat_g:6, sodium_mg:700,
    keywords:['피자','pizza','페퍼로니'] }
];

// 간단 fuzzy 검색 — 토큰 포함 점수
function findSimilarFoods(query, limit = 5) {
  const q = (query || '').toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/[\s,./]+/).filter(Boolean);
  const scored = FOOD_DB.map(f => {
    const hay = (f.name + ' ' + (f.keywords||[]).join(' ') + ' ' + (f.brand||'') + ' ' + f.category).toLowerCase();
    let score = 0;
    if (hay.includes(q)) score += q.length * 3;
    tokens.forEach(t => { if (t.length >= 1 && hay.includes(t)) score += t.length; });
    return { f, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score);
  return scored.slice(0, limit).map(x => x.f);
}

// AI 프롬프트에 주입할 요약 라인 생성
function foodDbSnippet(matches) {
  if (!matches || !matches.length) return '';
  const lines = matches.map(f =>
    `- ${f.name}${f.brand ? ` (${f.brand})` : ''}: 100g당 ${f.kcal}kcal · 당 ${f.sugar_g}g · 나트륨 ${f.sodium_mg}mg · 지방 ${f.fat_g}g (1회 섭취 참고 ${f.serving_g}g)`
  ).join('\n');
  return `\n\n참고 — 공공 영양 DB 유사 제품:\n${lines}\n(위 수치는 공공데이터 기반 100g 기준 추정. 실제 라벨 우선.)`;
}
