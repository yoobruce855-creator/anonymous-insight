# Anonymous Insight - 웹 배포 가이드

## 🚀 빠른 배포 (GitHub Pages)

### 1단계: GitHub 저장소 생성

1. [GitHub](https://github.com)에 로그인
2. 새 저장소 생성 (New Repository)
   - Repository name: `anonymous-insight`
   - Public 선택
   - "Add a README file" 체크 해제
   - Create repository 클릭

### 2단계: 파일 업로드

다음 파일들을 GitHub 저장소에 업로드:

```
anonymous-insight/
├── index.html
├── index.css
├── app-demo.js
└── README.md
```

**업로드 방법 (웹 인터페이스):**

1. GitHub 저장소 페이지에서 "Add file" → "Upload files" 클릭
2. 위 4개 파일을 드래그 앤 드롭
3. Commit message: "Initial commit - Anonymous Insight demo"
4. "Commit changes" 클릭

### 3단계: GitHub Pages 활성화

1. 저장소 Settings 탭 클릭
2. 왼쪽 메뉴에서 "Pages" 클릭
3. Source: "Deploy from a branch" 선택
4. Branch: "main" 선택, 폴더: "/ (root)" 선택
5. Save 클릭

### 4단계: 배포 완료!

약 1-2분 후 다음 주소에서 접속 가능:
```
https://[your-username].github.io/anonymous-insight/
```

---

## 🌐 다른 호스팅 옵션

### Netlify (추천)

**장점:**
- 무료
- 자동 HTTPS
- 드래그 앤 드롭으로 간단 배포
- 커스텀 도메인 지원

**배포 방법:**

1. [Netlify](https://www.netlify.com/) 가입
2. "Add new site" → "Deploy manually" 클릭
3. 프로젝트 폴더 전체를 드래그 앤 드롭
4. 배포 완료! (즉시 URL 제공)

### Vercel

**장점:**
- 무료
- 빠른 배포
- 자동 HTTPS
- GitHub 연동 가능

**배포 방법:**

1. [Vercel](https://vercel.com/) 가입
2. "Add New Project" 클릭
3. GitHub 저장소 연결 또는 파일 업로드
4. Deploy 클릭

### Cloudflare Pages

**장점:**
- 무료
- 빠른 CDN
- 무제한 대역폭

**배포 방법:**

1. [Cloudflare Pages](https://pages.cloudflare.com/) 가입
2. "Create a project" 클릭
3. GitHub 연결 또는 직접 업로드
4. Deploy 클릭

---

## 📝 배포 전 체크리스트

- [x] `index.html` - 메인 HTML 파일
- [x] `index.css` - 스타일시트
- [x] `app-demo.js` - 데모 버전 JavaScript
- [x] `README.md` - 프로젝트 설명

---

## 🔧 커스텀 도메인 설정 (선택사항)

### GitHub Pages

1. 도메인 구매 (예: Namecheap, GoDaddy)
2. DNS 설정:
   ```
   Type: A
   Name: @
   Value: 185.199.108.153
   Value: 185.199.109.153
   Value: 185.199.110.153
   Value: 185.199.111.153
   
   Type: CNAME
   Name: www
   Value: [your-username].github.io
   ```
3. GitHub 저장소 Settings → Pages → Custom domain에 도메인 입력
4. "Enforce HTTPS" 체크

---

## 📊 배포 후 모니터링

### Google Analytics 추가 (선택사항)

`index.html`의 `</head>` 태그 직전에 추가:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 🚨 문제 해결

### 페이지가 로드되지 않음
- GitHub Pages가 활성화되었는지 확인
- 1-2분 대기 후 다시 시도
- 브라우저 캐시 삭제 (Ctrl + Shift + R)

### CSS가 적용되지 않음
- 파일 이름이 정확한지 확인 (`index.css`)
- 대소문자 구분 확인

### JavaScript가 작동하지 않음
- 브라우저 콘솔(F12) 확인
- `app-demo.js` 파일이 업로드되었는지 확인

---

## 🎯 다음 단계

### 실제 Firebase 백엔드로 업그레이드

현재는 localStorage를 사용하는 데모 버전입니다. 실제 서비스를 위해서는:

1. Firebase 프로젝트 생성
2. `index.html`에서 스크립트 변경:
   ```html
   <!-- 현재 (데모) -->
   <script src="app-demo.js"></script>
   
   <!-- 변경 후 (실제 Firebase) -->
   <script src="firebase-service.js"></script>
   <script src="app.js"></script>
   ```
3. `firebase-service.js`에 Firebase 설정 추가
4. Firebase Hosting으로 재배포

자세한 내용은 `README.md` 참조

---

## 📞 지원

문제가 발생하면:
1. 브라우저 콘솔(F12) 확인
2. GitHub Issues에 문의
3. 이메일 문의

---

**축하합니다! 🎉 Anonymous Insight가 이제 웹에서 실행됩니다!**
