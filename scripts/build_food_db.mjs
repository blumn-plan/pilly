#!/usr/bin/env node
/**
 * 공공데이터포털 "전국통합식품영양성분정보 표준데이터" CSV → data-foods.js 변환기
 *
 * 사용법:
 *   1. https://www.data.go.kr 에서 "식품영양성분" 검색 → CSV 다운로드
 *      (예: "식품의약품안전처_식품영양성분DB정보")
 *   2. 다운로드한 CSV를 scripts/raw/food_nutrition.csv 로 저장
 *   3. node scripts/build_food_db.mjs
 *   4. data-foods.js 가 자동 교체됨 (기존 샘플 50종 → 공공데이터 수천 종)
 *
 * CSV 컬럼명이 다를 경우 FIELD_MAP을 조정하세요.
 * 공공데이터 포맷 변경에 대비해 느슨하게 매핑합니다.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INPUT  = path.join(__dirname, 'raw', 'food_nutrition.csv');
const OUTPUT = path.join(__dirname, '..', 'data-foods.js');

// 공공데이터 CSV 컬럼명(한글) → 내부 키 매핑. 실제 CSV 확인 후 조정.
const FIELD_MAP = {
  id:        ['식품코드', 'FOOD_CD', 'FOOD_CODE'],
  name:      ['식품명', 'FOOD_NM_KR', 'DESC_KOR'],
  brand:     ['업체명', 'MAKER_NAME', 'MANUFAC'],
  category:  ['식품대분류', 'CATEGORY', 'FOOD_GROUP'],
  serving_g: ['1회섭취참고량', 'SERVING_SIZE', 'ONE_SERVING'],
  kcal:      ['에너지(kcal)', 'ENERGY_KCAL', 'CALORIE'],
  carb_g:    ['탄수화물(g)', 'CARBOHYDRATE', 'CARB'],
  sugar_g:   ['당류(g)', 'SUGAR', 'TOTAL_SUGAR'],
  protein_g: ['단백질(g)', 'PROTEIN'],
  fat_g:     ['지방(g)', 'FAT', 'TOTAL_FAT'],
  sat_fat_g: ['포화지방(g)', 'SAT_FAT', 'SATURATED_FAT'],
  sodium_mg: ['나트륨(mg)', 'SODIUM', 'NA']
};

// 유혹 체크 핵심 카테고리만 추출 (너무 커지면 번들 폭증)
const KEEP_CATEGORIES = [
  '과자', '빵', '라면', '음료', '주류', '초콜릿', '아이스크림',
  '즉석식품', '분식', '패스트푸드', '치킨', '피자', '버거',
  '유가공', '우유', '시리얼', '디저트', '스낵'
];

// --- CSV 파서 (가벼운 자체 구현. 큰따옴표·콤마 처리) ---
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i+1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\r') { /* skip */ }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else field += c;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.length > 1);
}

function pickField(headers, row, candidates) {
  for (const key of candidates) {
    const idx = headers.indexOf(key);
    if (idx >= 0) return row[idx];
  }
  return '';
}
function num(v) {
  const n = parseFloat(String(v || '').replace(/,/g, '').trim());
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : 0;
}
function slugify(s) {
  return (s || '').toString().trim().toLowerCase()
    .replace(/[^\w가-힣]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || ('f_' + Math.random().toString(36).slice(2, 8));
}

function build() {
  if (!fs.existsSync(INPUT)) {
    console.error(`✗ CSV 파일 없음: ${INPUT}`);
    console.error('  공공데이터포털에서 CSV를 받아 scripts/raw/food_nutrition.csv 로 저장하세요.');
    process.exit(1);
  }
  const raw = fs.readFileSync(INPUT, 'utf8');
  const rows = parseCsv(raw);
  if (rows.length < 2) { console.error('✗ 빈 CSV'); process.exit(1); }
  const headers = rows[0].map(h => h.trim());
  console.log(`✓ CSV 로드: ${rows.length - 1} 행, 컬럼 ${headers.length}개`);

  const items = [];
  const seen = new Set();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const name = pickField(headers, row, FIELD_MAP.name).trim();
    if (!name) continue;
    const category = pickField(headers, row, FIELD_MAP.category).trim() || '기타';
    if (KEEP_CATEGORIES.length && !KEEP_CATEGORIES.some(k => category.includes(k))) continue;
    const id = pickField(headers, row, FIELD_MAP.id) || slugify(name + '_' + i);
    if (seen.has(id)) continue; seen.add(id);
    items.push({
      id: slugify(id),
      name,
      brand: pickField(headers, row, FIELD_MAP.brand).trim() || '일반',
      category,
      serving_g: num(pickField(headers, row, FIELD_MAP.serving_g)) || 100,
      kcal:      num(pickField(headers, row, FIELD_MAP.kcal)),
      carb_g:    num(pickField(headers, row, FIELD_MAP.carb_g)),
      sugar_g:   num(pickField(headers, row, FIELD_MAP.sugar_g)),
      protein_g: num(pickField(headers, row, FIELD_MAP.protein_g)),
      fat_g:     num(pickField(headers, row, FIELD_MAP.fat_g)),
      sat_fat_g: num(pickField(headers, row, FIELD_MAP.sat_fat_g)),
      sodium_mg: num(pickField(headers, row, FIELD_MAP.sodium_mg)),
      keywords:  [name, name.replace(/\s+/g, '')].filter(Boolean)
    });
  }
  console.log(`✓ 필터링 후: ${items.length} 품목`);

  const header = `// 가공식품 영양 DB — 자동 생성 (${new Date().toISOString().slice(0,10)})
// 출처: 식품의약품안전처 공공데이터포털 "전국통합식품영양성분정보 표준데이터"
// 생성: node scripts/build_food_db.mjs
// 수동 수정 금지 — 재빌드 시 덮어씀. 수동 보강은 data-foods-custom.js 로 분리 권장.

const FOOD_DB = ${JSON.stringify(items, null, 0)};

function findSimilarFoods(query, limit = 5) {
  const q = (query || '').toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/[\\s,./]+/).filter(Boolean);
  const scored = FOOD_DB.map(f => {
    const hay = (f.name + ' ' + (f.keywords||[]).join(' ') + ' ' + (f.brand||'') + ' ' + f.category).toLowerCase();
    let score = 0;
    if (hay.includes(q)) score += q.length * 3;
    tokens.forEach(t => { if (t.length >= 1 && hay.includes(t)) score += t.length; });
    return { f, score };
  }).filter(x => x.score > 0).sort((a,b) => b.score - a.score);
  return scored.slice(0, limit).map(x => x.f);
}
function foodDbSnippet(matches) {
  if (!matches || !matches.length) return '';
  const lines = matches.map(f =>
    \`- \${f.name}\${f.brand ? \` (\${f.brand})\` : ''}: 100g당 \${f.kcal}kcal · 당 \${f.sugar_g}g · 나트륨 \${f.sodium_mg}mg · 지방 \${f.fat_g}g (1회 섭취 참고 \${f.serving_g}g)\`
  ).join('\\n');
  return \`\\n\\n참고 — 공공 영양 DB 유사 제품:\\n\${lines}\\n(위 수치는 공공데이터 기반. 실제 라벨 우선.)\`;
}
`;

  fs.writeFileSync(OUTPUT, header, 'utf8');
  const kb = (fs.statSync(OUTPUT).size / 1024).toFixed(1);
  console.log(`✓ 저장: ${OUTPUT} (${kb} KB, ${items.length} 품목)`);
  if (kb > 2000) console.warn('⚠ 번들 크기 2MB 초과 — KEEP_CATEGORIES를 좁혀서 다시 빌드 권장.');
}

build();
