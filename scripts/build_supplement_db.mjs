#!/usr/bin/env node
/**
 * 공공데이터포털 "건강기능식품 품목정보" CSV → data-supplements.js 변환기
 *
 * 사용법:
 *   1. https://www.data.go.kr 에서 "건강기능식품 품목" 검색 → CSV 다운로드
 *      (예: "식품의약품안전처_건강기능식품 품목 정보")
 *   2. scripts/raw/supplement_items.csv 로 저장
 *   3. node scripts/build_supplement_db.mjs
 *   4. data-supplements.js 가 샘플 40종 → 공공데이터 수천 품목으로 자동 교체
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INPUT  = path.join(__dirname, 'raw', 'supplement_items.csv');
const OUTPUT = path.join(__dirname, '..', 'data-supplements.js');

// 공공 CSV 컬럼 → 내부 키 (여러 후보를 둠 — 공공 포맷 변경 대비)
const FIELD_MAP = {
  id:        ['품목제조번호', '품목일련번호', 'PRDLST_REPORT_NO', 'ITEM_SEQ'],
  name:      ['품목명', '제품명', 'PRDLST_NM', 'ITEM_NAME'],
  brand:     ['업소명', '제조업체명', 'BSSH_NM', 'ENTRPS'],
  category:  ['식품의유형', '유형', 'FOOD_TYPE', 'CATEGORY'],
  func_desc: ['기능성내용', '주원료', 'FUNCTIONALITY', 'MAIN_INGR'],
  dose:      ['섭취방법', '섭취량', 'INTAKE_HINT', 'DOSAGE'],
  cautions:  ['섭취시주의사항', 'CAUTION', 'WARNING']
};

// --- CSV 파서 (가벼운 자체 구현) ---
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i+1] === '"') { field += '"'; i++; }
      else if (c === '"') inQ = false;
      else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\r') { /* skip */ }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else field += c;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.length > 1);
}
function pick(headers, row, cands) {
  for (const k of cands) { const i = headers.indexOf(k); if (i >= 0) return row[i] || ''; }
  return '';
}
function slugify(s) {
  return (s || '').toString().trim().toLowerCase()
    .replace(/[^\w가-힣]+/g, '_').replace(/^_|_$/g, '').slice(0, 40)
    || ('s_' + Math.random().toString(36).slice(2, 8));
}
function splitList(s) {
  return (s || '').split(/[,·;、\|]/).map(x => x.trim()).filter(Boolean);
}

function build() {
  if (!fs.existsSync(INPUT)) {
    console.error(`✗ CSV 없음: ${INPUT}`);
    console.error('  공공데이터포털에서 CSV 다운로드 후 scripts/raw/supplement_items.csv 로 저장하세요.');
    process.exit(1);
  }
  const raw = fs.readFileSync(INPUT, 'utf8');
  const rows = parseCsv(raw);
  if (rows.length < 2) { console.error('✗ 빈 CSV'); process.exit(1); }
  const headers = rows[0].map(h => h.trim());
  console.log(`✓ CSV 로드: ${rows.length - 1} 행`);

  const items = [];
  const seen = new Set();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const name = pick(headers, row, FIELD_MAP.name).trim();
    if (!name) continue;
    const id = slugify(pick(headers, row, FIELD_MAP.id) || name + '_' + i);
    if (seen.has(id)) continue; seen.add(id);
    items.push({
      id,
      name,
      brand: pick(headers, row, FIELD_MAP.brand).trim() || '일반',
      category: pick(headers, row, FIELD_MAP.category).trim() || '건강기능식품',
      ingredients: splitList(pick(headers, row, FIELD_MAP.func_desc)).map(n => ({ name: n, amount: '-' })),
      recommended_dose: pick(headers, row, FIELD_MAP.dose).trim() || '라벨 기준',
      cautions: splitList(pick(headers, row, FIELD_MAP.cautions)),
      keywords: [name, name.replace(/\s+/g, '')]
    });
  }
  console.log(`✓ 변환: ${items.length} 품목`);

  const header = `// 건강기능식품 DB — 자동 생성 (${new Date().toISOString().slice(0,10)})
// 출처: 식품의약품안전처 공공데이터포털 "건강기능식품 품목정보"
// 재빌드: node scripts/build_supplement_db.mjs

const SUPPLEMENT_DB = ${JSON.stringify(items, null, 0)};

function findSimilarSupplements(query, limit = 5) {
  const q = (query || '').toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/[\\s,./]+/).filter(Boolean);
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
function supplementDbSnippet(matches) {
  if (!matches || !matches.length) return '';
  const lines = matches.map(s => {
    const ings = (s.ingredients || []).map(i => \`\${i.name} \${i.amount}\`).join(' / ');
    const caut = (s.cautions || []).join('; ');
    return \`- \${s.name}\${s.brand ? \` (\${s.brand})\` : ''}\\n  성분: \${ings}\\n  권장: \${s.recommended_dose || '-'}\\n  주의: \${caut || '특이사항 없음'}\`;
  }).join('\\n');
  return \`\\n\\n참고 — 공공 건강기능식품 DB 유사 제품:\\n\${lines}\\n(위 수치는 공공데이터 기반. 실제 라벨 우선.)\`;
}
`;

  fs.writeFileSync(OUTPUT, header, 'utf8');
  const kb = (fs.statSync(OUTPUT).size / 1024).toFixed(1);
  console.log(`✓ 저장: ${OUTPUT} (${kb} KB, ${items.length} 품목)`);
  if (kb > 2000) console.warn('⚠ 번들 2MB 초과 — FIELD_MAP 또는 카테고리 필터 추가 고려.');
}

build();
