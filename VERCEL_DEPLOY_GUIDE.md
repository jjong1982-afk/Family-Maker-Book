# 온가족 메이커북 (Family Maker Book) — GitHub · Vercel 배포 전환 가이드

AI Studio에서 매번 퍼블리시/언퍼블리시를 반복하지 않고, **`parksuna278@gmail.com`**의 GitHub 저장소와 **`jjong1982@gmail.com`**의 Vercel 자동 배포로 전환하기 위한 절차입니다.
기존 Cloud Firestore 데이터베이스와 Google 로그인 설정(`firebase-applet-config.json`)은 그대로 유지되므로 등록된 앱 정보·스크린샷·비공개 `/apps` 데이터는 유실되지 않습니다.

---

## 1. GitHub 저장소 연결 (`parksuna278@gmail.com`)

1. `parksuna278@gmail.com`으로 GitHub에 로그인 후 새 저장소(`family-maker-book`)를 생성하거나 AI Studio 상단의 **GitHub sync**로 연결합니다.
2. 프로젝트 코드를 내려받은 폴더에서 아래 명령으로 원격 저장소에 올립니다.

```bash
git init
git add .
git commit -m "Initial commit: Family Maker Book"
git branch -M main
git remote add origin https://github.com/<본인GitHub아이디>/family-maker-book.git
git push -u origin main
```

---

## 2. Vercel 프로젝트 생성 및 자동 배포 (`jjong1982@gmail.com`)

1. `jjong1982@gmail.com`으로 [Vercel](https://vercel.com)에 로그인합니다.
2. **Add New → Project**에서 방금 올린 `family-maker-book` GitHub 저장소를 **Import**합니다.
3. 설정값을 확인합니다 (`vercel.json`에 의해 자동 인식됩니다):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Deploy**를 클릭하면 `https://family-maker-book.vercel.app` (또는 지정한 프로젝트명 `.vercel.app`) 주소로 즉시 배포됩니다.
5. 이후 코드를 수정하고 `git push`만 하면 AI Studio 퍼블리시/언퍼블리시 없이 자동으로 새 버전이 반영됩니다.

---

## 3. Firebase Google 로그인 도메인 승인 (최초 1회 필수)

새 Vercel 도메인에서도 **통합 관리 콘솔 Google 로그인**이 작동하도록 승인 도메인에 추가해야 합니다.

1. **`parksuna278@gmail.com`** 계정으로 [Firebase Console](https://console.firebase.google.com/project/ai-studio-applet-webapp-e8181/authentication/settings)에 접속합니다 (`projectId: ai-studio-applet-webapp-e8181`).
2. **Authentication → Settings → Authorized domains (승인된 도메인)** 탭으로 이동합니다.
3. **Add domain**을 눌러 정확한 Vercel 도메인 `family-maker-book.vercel.app`을 추가합니다 (`https://` 제외, 와일드카드 `*` 사용 불가).
4. 이제 `https://family-maker-book.vercel.app/`에서도 `jjong1982@gmail.com` 계정으로 통합 관리 콘솔 로그인 및 `/apps` · `/showcase` 실시간 동기화가 동일하게 동작합니다.
