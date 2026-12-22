# 우리집 학원 매니저 · 배포용 PWA 패키지

이 폴더를 **Vercel** 또는 **GitHub → Vercel**에 그대로 올리면 즉시 iPhone/Android 홈 화면에 설치 가능한 PWA 웹앱으로 동작합니다.

## 파일 구성
- `index.html`: 앱 본체 (다자녀 전환, 고정/단발 분리, 캡처 인라인 수정·불확실 표시, 보강 드래그 매트릭스, 회신 문구 생성, 오늘 가족 공유, 플로팅 `+`·실행 취소)
- `manifest.json`: 홈 화면 설치(PWA) 설정
- `sw.js`: 오프라인 셸 캐시 서비스 워커
- `icon-192.png`, `icon-512.png`: 앱 아이콘
- `api/parse-notice.js`: Vercel Serverless Function (이미지 메모리 분석 후 즉시 폐기, DB 미저장)
- `vercel.json`: 라우팅 및 서비스 워커 캐시 헤더

## 5분 배포 방법 (Vercel)
1. 이 폴더를 GitHub 저장소에 올립니다.
2. [Vercel](https://vercel.com) → `Add New Project` → 저장소 선택 → `Deploy`.
3. **(선택) 실제 AI 사진 인식 켜기**
   - [Google AI Studio](https://aistudio.google.com)에서 API 키 발급.
   - Vercel 프로젝트 → `Settings` → `Environment Variables`에 아래 추가:
     - `GEMINI_API_KEY`: 발급받은 키
     - `GEMINI_MODEL` (선택): 기본값 `gemini-2.5-flash-lite`
   - `Redeploy` 하면 실제 카톡·LINE·WhatsApp 캡처 사진이 자동 분석됩니다.
   - 키를 넣지 않아도 앱은 정상 작동하며 로컬 시뮬레이션 모드로 자동 전환됩니다.

## 실사용 테스트 팁
- iPhone(Safari): 링크 열기 → 공유 버튼 → **홈 화면에 추가**
- Android(Chrome): 링크 열기 → 메뉴(`⋮`) → **홈 화면에 추가 / 앱 설치**

## 다음 확장 단계
- 부부·조부모 실시간 동기화 & 로그인 필요 시 **Supabase** (무료 티어 → 월 $25) 연결.
- 유료화 시 웹 결제(**토스페이먼츠/포트원** 또는 **Stripe/Lemon Squeezy**) 연동.
