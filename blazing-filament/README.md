# Anonymous Insight - 익명 소셜 플랫폼

AI 기반 모더레이션을 활용한 프리미엄 익명 소셜 플랫폼입니다.

## 🚀 빠른 시작

### 1. Firebase 프로젝트 설정

1. [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
2. 프로젝트 설정에서 웹 앱 추가
3. Firebase SDK 설정 정보 복사

### 2. Firebase 설정 업데이트

`firebase-service.js` 파일을 열고 Firebase 설정을 업데이트하세요:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 3. Firebase 서비스 활성화

Firebase Console에서 다음 서비스를 활성화하세요:

- **Authentication** → 익명 로그인 활성화
- **Firestore Database** → 데이터베이스 생성 (테스트 모드로 시작)
- **Storage** → 스토리지 활성화

### 4. 보안 규칙 배포

Firebase CLI를 설치하고 로그인:

```bash
npm install -g firebase-tools
firebase login
```

프로젝트 초기화:

```bash
firebase init
```

선택 사항:
- Firestore
- Storage  
- Hosting

보안 규칙 배포:

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

### 5. 로컬 실행

브라우저에서 `index.html` 파일을 직접 열거나 로컬 서버 실행:

```bash
# Python 3
python -m http.server 8000

# Node.js (http-server 설치 필요)
npx http-server -p 8000
```

브라우저에서 `http://localhost:8000` 접속

## 📁 프로젝트 구조

```
blazing-filament/
├── index.html              # 메인 HTML 파일
├── index.css               # 스타일시트 (디자인 시스템)
├── app.js                  # 프론트엔드 로직
├── firebase-service.js     # Firebase 통합 서비스
├── firebase.json           # Firebase 설정
├── firestore.rules         # Firestore 보안 규칙
├── firestore.indexes.json  # Firestore 인덱스
├── storage.rules           # Storage 보안 규칙
├── .env.example            # 환경 변수 예시
└── README.md               # 이 파일
```

## 🎯 주요 기능

### 현재 구현된 기능

✅ 익명 인증 시스템  
✅ 실시간 포스트 피드  
✅ 카테고리별 필터링  
✅ 반응 시스템 (좋아요, 댓글, 공유)  
✅ AI 인사이트 시뮬레이션  
✅ 커뮤니티 통계  
✅ 프리미엄 다크 테마 UI  
✅ 반응형 디자인  

### 향후 구현 예정

🔲 이미지 업로드  
🔲 실제 OpenAI API 통합  
🔲 콘텐츠 모더레이션  
🔲 검색 및 해시태그  
🔲 알림 시스템  
🔲 Stripe 결제 통합  

## 🔧 개발 가이드

### Firebase 에뮬레이터 사용 (권장)

로컬 개발 시 Firebase 에뮬레이터 사용:

```bash
firebase emulators:start
```

`firebase-service.js`에서 에뮬레이터 연결:

```javascript
// 개발 환경에서만 사용
if (location.hostname === 'localhost') {
    db.useEmulator('localhost', 8080);
    auth.useEmulator('http://localhost:9099');
    storage.useEmulator('localhost', 9199);
}
```

### 데이터베이스 스키마

#### Posts Collection

```javascript
{
    content: string,           // 포스트 내용 (최대 500자)
    category: string,          // work | life | hobby | health
    userId: string,            // 익명 사용자 ID
    imageUrl: string | null,   // 이미지 URL (선택)
    reactions: {
        upvote: number,
        comment: number,
        share: number
    },
    aiInsight: string | null,  // AI 생성 인사이트
    sentiment: string | null,  // 감정 분석 결과
    isModerated: boolean,      // 모더레이션 완료 여부
    createdAt: timestamp,
    updatedAt: timestamp
}
```

#### Users Collection

```javascript
{
    sessionId: string,
    isPremium: boolean,
    premiumUntil: timestamp | null,
    postsCount: number,
    createdAt: timestamp
}
```

## 🚀 배포

### Firebase Hosting에 배포

```bash
# 빌드 (필요시)
# npm run build

# Firebase에 배포
firebase deploy --only hosting
```

배포 후 Firebase Console에서 제공하는 URL로 접속 가능합니다.

### 커스텀 도메인 설정

Firebase Console → Hosting → 도메인 추가

## 🔐 보안

### 중요 사항

- ⚠️ **절대** API 키를 GitHub에 커밋하지 마세요
- `.gitignore`에 `.env` 파일 추가
- 프로덕션 환경에서는 Firestore 규칙을 엄격하게 설정
- Cloud Functions를 사용하여 민감한 작업 처리

### 환경 변수 관리

`.env.example`을 복사하여 `.env` 파일 생성:

```bash
cp .env.example .env
```

실제 값으로 업데이트 후 `.gitignore`에 추가:

```
.env
.firebase/
node_modules/
```

## 📊 모니터링

Firebase Console에서 다음을 모니터링하세요:

- **Authentication** → 사용자 수
- **Firestore** → 읽기/쓰기 작업
- **Storage** → 저장 용량
- **Hosting** → 트래픽

## 💰 비용 관리

### Firebase 무료 티어 (Spark Plan)

- Firestore: 50K 읽기/일, 20K 쓰기/일
- Storage: 5GB
- Hosting: 10GB/월

### 비용 절감 팁

1. Firestore 쿼리 최적화
2. 이미지 압축 및 리사이징
3. 캐싱 활용
4. 불필요한 실시간 리스너 제거

## 🤝 기여

이 프로젝트는 데모 목적으로 제작되었습니다. 개선 사항이나 버그를 발견하시면 이슈를 등록해주세요.

## 📝 라이선스

MIT License

## 🔗 참고 자료

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)
- [OpenAI API](https://platform.openai.com/docs)

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. Firebase 설정이 올바른지 확인
2. 브라우저 콘솔에서 에러 메시지 확인
3. Firebase Console에서 서비스 활성화 상태 확인
4. 보안 규칙이 올바르게 배포되었는지 확인

---

**Made with ❤️ for the Anonymous Insight community**
