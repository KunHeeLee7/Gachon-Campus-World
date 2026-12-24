# Gachon Campus World

가천대학교 글로벌캠퍼스를 걸어 다니는 브라우저용 3D 공간입니다.

**가천대학교가 만들거나 승인한 서비스가 아닌 개인 프로젝트입니다.** 건물 모양과 실내에는 추정한 부분이 많으므로 길 안내나 시설 확인에 쓰지 마세요.

![화면](preview.jpg)

## 실행

- 웹: https://kunheelee7.github.io/Gachon-Campus-World/
- 내려받기: `Gachon.html`을 Chrome 또는 Edge에서 엽니다. 서버나 인터넷 연결이 필요 없습니다.
- 수정: 소스 JS를 고친 뒤 `node build.cjs`를 실행하면 `Gachon.html`이 다시 만들어집니다. `index.html`은 웹 서버에서 열어야 합니다.

## 조작

- WASD로 이동, 마우스 드래그 또는 방향키로 시선 이동, Shift로 달리기, Space로 점프
- M으로 지도를 열어 건물을 고르고, W로 정면 출입구를 통과합니다.
- V로 항공 시점 전환, R로 잔디광장 복귀
- 휴대폰에서는 왼쪽 패드와 화면 드래그를 사용합니다.

## 정확도

가천관, 비전타워, AI도서관, 중앙도서관, 반도체대학, 공과대학1·2와 두 광장은 공개된 자료를 보고 형태를 맞췄습니다. 치수, 가구 수, 보이지 않는 면과 상당수 실내 배치는 추정입니다. 나머지 건물은 공통 구조를 씁니다. 이 공개판에는 학교 사진과 위성사진이 들어 있지 않으며, 외벽 재질은 코드로 그린 것입니다.

## 출처와 라이선스

- `campus.js`, 그리고 `world.js`의 일부 건물 윤곽: [OpenStreetMap](https://www.openstreetmap.org/copyright) © OpenStreetMap contributors에서 가공한 데이터이며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따릅니다.
- 공과대학2의 윤곽(`world.js`, `tech.js`)은 OpenStreetMap이 아니라 위성사진(Esri World Imagery)을 보고 손으로 딴 근사치입니다. 위성사진 자체는 들어 있지 않습니다.
- `elevation.js`: [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 N37E127 구간을 추린 값입니다. [표고 자료 출처](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- `three.min.js`: [Three.js](https://threejs.org/) r160, MIT 라이선스(`THREE-LICENSE.txt`)
- `surfaces.png`, `sky.png`: 생성한 재질과 하늘 이미지
- 학교 이름과 건물 이름은 장소를 가리키기 위해서만 썼습니다. 관련 권리는 각 소유자에게 있습니다.
- 그 밖의 코드와 모델에는 아직 별도의 이용 허락을 정하지 않았습니다.
