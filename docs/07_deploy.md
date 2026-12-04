# 07. 배포 가이드 — PWA 공개

> 작성일: 2026-12-04
> 비용: **0원**. 도메인 쓸 거면 연 12,000원 정도만.
> 추천: **Cloudflare Pages** (가장 간단, 무료, HTTPS 자동, 커스텀 도메인 지원, 트래픽 무제한)

---

## 1. 배포 전 체크리스트

- [ ] [index.html](../index.html) 더블클릭으로 로컬 작동 확인
- [ ] 모바일 폰에서 로컬 서버 접속 테스트 (아래 §4)
- [ ] `icon.svg` 확인 — 더 예쁜 아이콘 원하면 교체
- [ ] 면책 고지(주의사항 탭 하단) 최신 확인
- [ ] [data.js](../data.js) 상호작용 DB 20쌍 이상 확인

---

## 2. 방법 A — Cloudflare Pages (추천)

### 준비
- GitHub 계정 (무료)
- Cloudflare 계정 (무료, 신용카드 X)

### 절차
1. **GitHub 저장소 만들기**
   - github.com → New repository → `pilly` (Public 또는 Private 둘 다 OK)
2. **로컬 폴더 git 초기화 + 푸시**
   ```bash
   cd c:/정상민/건강관리
   git init
   git add .
   git commit -m "init: Pilly MVP"
   git branch -M main
   git remote add origin https://github.com/<나>/pilly.git
   git push -u origin main
   ```
3. **Cloudflare Pages 연결**
   - dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git
   - GitHub 로그인 → `pilly` 선택
   - Build 설정:
     - Build command: (비움)
     - Build output directory: `/`
   - Save and Deploy
4. **배포 완료**
   - 2~3분 후 `https://pilly-xxx.pages.dev` 자동 발급
   - HTTPS·CDN·HTTP/3 전부 자동
5. **커스텀 도메인 (선택)**
   - 가비아·네임칩에서 도메인 구매 (연 12,000원~)
   - Cloudflare Pages → Custom domains → Add → DNS 자동 설정 안내 따라하기
   - 10분 내 적용

### Git 푸시만 하면 자동 재배포
- 이후엔 `git push`만 하면 Cloudflare가 자동 빌드·배포
- PR 올리면 미리보기 URL 자동 생성 (스테이징 효과)

---

## 3. 방법 B — GitHub Pages (더 간단)

### 절차
1. GitHub 저장소 만들기 (Public **필수** — Private은 유료 Pro 필요)
2. 파일 푸시
3. Settings → Pages → Source → `main` branch, `/root`
4. 2~3분 후 `https://<나>.github.io/pilly/` 접근

### 한계
- 커스텀 도메인은 되지만 설정 번거로움
- Private 저장소는 유료
- **Service Worker 캐싱이 하위 경로에서 깨질 수 있음** — 서브패스 `/pilly/` 때문
  - 수정: `index.html`의 `sw.register('./sw.js')` 와 manifest `start_url: './'` 는 상대경로라 OK
  - `manifest.webmanifest`의 `start_url: "./"` 그대로면 문제없음

---

## 4. 모바일 로컬 테스트 (배포 전 리허설)

### Windows
```bash
cd c:/정상민/건강관리
python -m http.server 8080
```
- 같은 Wi-Fi에서 폰 브라우저 → `http://<PC_IP>:8080` 접속
- PC IP는 `ipconfig` 로 확인 (예: 192.168.0.12)

### 알림·PWA 설치는 HTTPS 필요
- 로컬 HTTP에서는 Notification 권한, Service Worker 모두 작동 제한
- **진짜 테스트는 Cloudflare Pages 배포 후** `https://` URL 로

### Chrome DevTools 모바일 에뮬레이션
- F12 → Toggle device toolbar → iPhone 선택
- 스토리지·네트워크 디버깅 편리

---

## 5. AdSense 신청 (수익화 1단계)

### 승인 조건 (경험칙)
- 도메인 소유 + HTTPS (Cloudflare Pages 통과)
- 콘텐츠 최소 10페이지 수준 — 현재 info 탭만으로는 **부족**
  - 보강: 영양제·건강 가이드 블로그 섹션 5~10편 추가 (Phase 2)
- 개인정보처리방침 페이지 (`privacy.html`) **필수**
- 의료 콘텐츠는 승인 까다로움 → 면책 고지 상세화 + "일반 정보 제공" 명시

### 승인 후
- adsense.google.com → Ads → By ad unit → 디스플레이 광고
- 발급된 `<script>` 를 `index.html` `</body>` 직전 삽입
- 배치: 하단 탭바 위에 카드형 1개만 (양보 불가 §5 접근성 유지)

---

## 6. 분석 도구 (옵션)

### 추천: Plausible (유료, 월 9$ 부담되면 패스) or **Umami 자체 호스팅 (무료)**
- Google Analytics는 쿠키 배너 필요 → 개인정보 수집 0건 원칙에 어긋남
- Plausible·Umami는 **쿠키 없음**, 개인정보 수집 없음

### Umami on Cloudflare Workers (완전 무료 세팅)
- github.com/umami-software/umami → deploy to Vercel
- 무료 티어로 월 10만 PV 처리 가능

---

## 7. 모니터링 (매일 1분)

| 지표 | 확인처 | 기준 |
|---|---|---|
| 접속 수 | Cloudflare Analytics | 일간 추이 |
| 설치 수 (PWA) | Umami 커스텀 이벤트 | — |
| 광고 수익 | AdSense 대시보드 | 월 단위 |
| 에러 | 브라우저 콘솔 (사용자 제보) | 0건 목표 |

Cloudflare Pages는 기본 Analytics 포함 (방문수·요청수·국가별).

---

## 8. 롤백 (문제 생기면)

- Cloudflare Pages → Deployments → 이전 배포 → "Rollback" 1클릭
- 또는 `git revert HEAD && git push`

---

## 9. 지금 당장 할 일 (D+1)

1. GitHub 저장소 만들고 푸시
2. Cloudflare Pages 연결
3. `https://pilly-xxx.pages.dev` 받아서 폰에 설치 (홈 화면에 추가)
4. 공유 링크 생성 → 다른 폰에서 열어보기 (실전 UX 검증)
5. 지인 3명에게 링크 공유 → 피드백 받기

도메인·AdSense는 그 다음 주에.
