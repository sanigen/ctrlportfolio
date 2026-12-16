# SIM HYEONSEOK — Compositing Artist

컴포지팅과 모션 그래픽 포트폴리오입니다. 기존 ChatGPT Site의 최신 소스를 GitHub에서 관리할 수 있는 정적 사이트로 옮겼습니다.

## 파일 구성

- `index.html`: 페이지 구조, 스타일, 한국어·영어·일본어 콘텐츠와 화면 동작
- `cases.js`: 작품 상세 정보
- `video-loader.js`: 영상 다운로드, 재생 준비, 취소와 재시도 처리
- `metal-arm-*.js`, `metal-arm-case.css`: 기계 팔 제작 과정과 인터랙티브 3D 뷰어
- `process-toc.js`, `process-toc.css`: 제작 과정 목차
- `assets/`: 영상, 이미지, 폰트와 다운로드용 Nuke 스크립트
- `tests/video-loader.test.cjs`: 기존 영상 로더 회귀 테스트
- `.nojekyll`: GitHub Pages에서 파일을 그대로 제공하도록 설정

## 로컬 실행

저장소 루트에서 실행한 뒤 `http://localhost:3000`을 엽니다.

```sh
python3 -m http.server 3000
```

별도 빌드나 패키지 설치는 필요하지 않습니다.

## 테스트

Node.js 18 이상에서 실행합니다.

```sh
node --test tests/video-loader.test.cjs
```

## GitHub Pages 설정

저장소의 **Settings → Pages → Build and deployment**에서 다음을 선택합니다.

1. Source: **Deploy from a branch**
2. Branch: **main**
3. Folder: **/ (root)**
4. **Save**

GitHub Free에서는 공개 저장소가 필요합니다. 비공개 저장소의 Pages 제공 여부는 GitHub 요금제에 따라 다릅니다. 홈페이지 공개와 저장소 소스 공개는 별도 설정입니다.

Pages가 설정되면 `main`에 올린 변경 사항이 자동 배포됩니다. 공개 주소는 Pages 설정 화면에 표시되는 URL을 확인합니다. 새 주소의 화면, 영상, 상세 페이지를 확인한 뒤 기존 링크를 교체합니다.

## 이전 기록

- 원본: https://sim-hyeonseok-portfolio.ctrl2324.chatgpt.site
- 원본 소스 커밋: `86ab6f5` (갱신 시점의 최신 소스 HEAD)
- HTML·JavaScript·영상·이미지·폰트는 원본 파일을 그대로 보존했습니다.
- 기존 ChatGPT 배포 설정과 과거 작업 경로에 의존하는 변환 스크립트는 가져오지 않았습니다.
- 원본 사이트의 편집과 이 저장소의 편집은 자동으로 동기화되지 않습니다.
- 콘텐츠와 미디어의 권리는 원저작자에게 있습니다. 오픈 소스 라이선스를 부여하지 않습니다.
