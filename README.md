# Pilly — 영양제·약 루틴 PWA

약·영양제를 사진 한 장으로 분석하고, 복용 스케줄·식단·유통기한까지 한 화면에서 관리하는 공용 웹앱.

**양보 불가 원칙**: 의학적 처방·진단 금지 · 상호작용 체크 누락 0건 · 서버 데이터 저장 0건 · API 키 서버 전송 0건 · 60대도 쓸 수 있는 접근성.

## 핵심 기능

- 📷 **사진 분석 3모드** (BYOK — 사용자 Gemini/ChatGPT 활용, 서비스 비용 0원)
  - 💊 성분 분석 (공공 건강기능식품 DB 참조)
  - 🧪 상호작용 체크 (현재 루틴과 비교)
  - 🍪 유혹 체크 (음식 사진 → 신호등 verdict + 영양·대안)
- 🧪 **상호작용 자동 경고** — 하드코딩 DB 52쌍 (자몽×스타틴, 세인트존스워트×SSRI 등)
- 📅 **유통기한 관리** — 5단계 배지 + 개봉 후 권장 소비기한 + 알림
- 🔗 **공유 링크** — 서버 없이 URL hash(gzip) 압축 공유 (DB-Zero)
- 💾 **JSON 백업/복원** · 🅰 **글씨 크기 3단계** · 📱 **PWA 설치 가능**

## 기술

- 바닐라 HTML/CSS/JS · 빌드 불필요 · 서버 없음
- 데이터: localStorage + URL hash fragment
- AI: 사용자 본인의 Gemini/ChatGPT 세션 (BYOK L1)
- 공공 영양 DB: 식약처 공공데이터포털 CSV (샘플 47 + 38종, 수천 종 확장 스크립트 포함)

## 로컬 실행

```bash
node scripts/serve.mjs 8787
# → http://localhost:8787/
```

또는 `index.html` 더블클릭 (일부 기능 제한).

## 문서

- [사업 계획](docs/01_business_plan.md)
- [BYOK + DB-Zero 전략](docs/02_strategy_byok_dbzero.md)
- [로드맵](docs/03_roadmap.md)
- [페르소나](docs/04_personas.md)
- [디자인·접근성 가이드](docs/05_design_accessibility.md)
- [공공데이터 파이프라인(RAG)](docs/06_public_data_pipeline.md)
- [배포 가이드](docs/07_deploy.md)
- [양보 불가 5원칙](harness/knowledge/01_five_principles.md)

## 면책

본 서비스는 일정 관리·일반 정보 제공 목적이며, 의학적 진단·처방을 대신하지 않습니다.
처방약 복용 중, 임신·수유 중, 만성질환자는 반드시 의사·약사와 상담하세요.
