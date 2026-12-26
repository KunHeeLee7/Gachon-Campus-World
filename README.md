# Gachon Campus World

가천대학교 글로벌캠퍼스를 걸어 다니는 브라우저용 3D 공간입니다.

**가천대학교가 만들거나 승인한 서비스가 아닌 개인 프로젝트입니다.** 건물 모양과 실내에는 추정한 부분이 많으므로 길 안내나 시설 확인에 쓰지 마세요.

![화면](preview.jpg)

## 실행

- 웹: https://kunheelee7.github.io/Gachon-Campus-World/
- 내려받기: `Gachon.html`을 Chrome 또는 Edge에서 엽니다. 서버나 인터넷 연결이 필요 없습니다.
- 수정: 소스 JS를 고친 뒤 `node build.cjs`를 실행하면 `Gachon.html`이 다시 만들어집니다. `index.html`은 웹 서버에서 열어야 합니다.

지도(M)에서 그래픽 품질을 자동, 성능 우선, 균형, 고화질 중에서 선택할 수 있습니다. 웹에서는 가까운 건물의 실내와 스타덤광장의 세부 모델을 필요할 때 불러옵니다. 네트워크가 느리면 문이 열릴 때까지 잠시 기다려 주세요.

원본 모델 또는 재질 변경 후에는 Node.js 18 이상과 sharp가 설치된 환경에서 `node build-web.cjs`로 웹 자산을 갱신합니다. 오프라인 파일은 `node build.cjs`로 갱신합니다.

## 조작

- WASD로 이동, 마우스 드래그 또는 방향키로 시선 이동, Shift로 달리기, Space로 점프
- M으로 지도를 열어 건물을 고르고, W로 정면 출입구를 통과합니다.
- V로 항공 시점 전환, R로 잔디광장 복귀
- 휴대폰에서는 왼쪽 패드와 화면 드래그를 사용합니다.

## 정확도

가천관, 비전타워, AI도서관, 중앙도서관, 반도체대학, 공과대학1·2, 바이오나노연구원, 한의과대학과 두 광장은 공개된 자료를 보고 형태를 맞췄습니다. 치수, 가구 수, 보이지 않는 면과 상당수 실내 배치는 추정입니다. AI공학관과 학생회관은 로비와 중정으로 가는 길을 구분했습니다. 법과대학, 예술·체육대학 1·2, 대학원, 글로벌센터, 교육대학원, 제1·3학생생활관도 현관과 내부를 건물별로 수정했습니다. 확인하지 못한 층과 연결 통로는 생략했습니다. 스타덤광장 둘레의 유리 건물과 큰 계단, 데크도 공개 사진과 로드뷰를 참고했습니다. 이름 없는 다른 건물은 외관도 공통 구조입니다. 이 공개판에는 학교 사진과 위성사진이 들어 있지 않으며, 외벽 재질은 코드로 그린 것입니다.

## 출처와 라이선스

- `campus.js`, 그리고 `world.js`의 공과대학2, 바이오나노연구원, 한의과대학 윤곽: [OpenStreetMap](https://www.openstreetmap.org/copyright) © OpenStreetMap contributors에서 가공한 데이터이며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따릅니다.
- `elevation.js`: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 N37E127 구간을 추린 값입니다. [표고 자료 출처](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- `three.min.js`: [Three.js](https://threejs.org/) r160, MIT 라이선스(`THREE-LICENSE.txt`)
- `surfaces.png`, `sky.png`: 생성한 재질과 하늘 이미지
- 학교 이름과 건물 이름은 장소를 가리키기 위해서만 썼습니다. 관련 권리는 각 소유자에게 있습니다.
- 그 밖의 코드와 모델에는 아직 별도의 이용 허락을 정하지 않았습니다.
