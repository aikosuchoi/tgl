# 아동 표정 오버레이 가이드

7세 아동 캐릭터를 기준으로 몸 이미지는 유지하고 얼굴 표정만 교체하기 위한 작업 문서다. 전신 바탕과 얼굴 표정 오버레이 시안을 분리해 두었으며, 합성 미리보기로 정렬을 확인했다.

## 기준 이미지

| 용도 | 파일 |
| --- | --- |
| 기본 7세 캐릭터 | [`child-school-age-pixel.png`](../src/assets/child-school-age-pixel.png) |
| 표정 없는 몸 바탕 | [`child-school-age-body-blank.png`](../src/assets/child-school-age-body-blank.png) |
| 중립 표정 오버레이 | [`child-school-age-face-neutral.png`](../src/assets/child-school-age-face-neutral.png) |
| 밝은 표정 오버레이 | [`child-school-age-face-bright.png`](../src/assets/child-school-age-face-bright.png) |
| 걱정 표정 오버레이 | [`child-school-age-face-worried.png`](../src/assets/child-school-age-face-worried.png) |
| 피곤한 표정 오버레이 | [`child-school-age-face-tired.png`](../src/assets/child-school-age-face-tired.png) |
| 밝은 표정 참고 | [`child-school-age-bright.png`](../src/assets/child-school-age-bright.png) |
| 걱정 표정 참고 | [`child-school-age-worried.png`](../src/assets/child-school-age-worried.png) |
| 피곤한 표정 참고 | [`child-school-age-tired.png`](../src/assets/child-school-age-tired.png) |

기준 이미지와 표정 참고 이미지는 모두 **887 × 1774px**, 세로 1:2 캔버스다. 픽셀 좌표의 원점 `(0, 0)`은 캔버스 왼쪽 위다.

## 표정 배치 좌표

아래 값은 기준 PNG에서 표정을 겹쳐 그리기 위한 기준 영역이다. 얼굴 윤곽과 머리카락까지 덮지 않도록 표정 픽셀만 이 영역 안에 둔다.

| 요소 | 기준 영역 또는 중심 좌표 | 캔버스 대비 위치 |
| --- | --- | --- |
| 표정 전체 안전 영역 | `x: 380–635`, `y: 400–605` | `x: 42.8–71.6%`, `y: 22.5–34.1%` |
| 왼쪽 눈·눈썹 | 중심 약 `(432, 470)` | `(48.7%, 26.5%)` |
| 오른쪽 눈·눈썹 | 중심 약 `(580, 470)` | `(65.4%, 26.5%)` |
| 코 | 중심 약 `(535, 540)` | `(60.3%, 30.4%)` |
| 입 | 중심 약 `(520, 575)` | `(58.6%, 32.4%)` |
| 왼쪽 볼 색 | 중심 약 `(430, 560)` | `(48.5%, 31.6%)` |
| 오른쪽 볼 색 | 중심 약 `(605, 560)` | `(68.2%, 31.6%)` |

좌표는 현재 기본 이미지에 맞춘 시작점이다. 새 표정의 눈썹 각도·눈꺼풀·입 모양은 바꿔도 되지만, 요소 중심과 전체 안전 영역은 유지한다.

생성된 네 오버레이는 바탕과 같은 캔버스에 맞춰져 있으며, 표정 픽셀을 안전 영역 안에서 공통 위치로 배치했다. 렌더링 시 바탕과 오버레이를 `(0, 0)` 기준으로 포개면 된다. 표정 픽셀의 외곽은 각 표정에 따라 조금씩 다르므로, 위 좌표는 얼굴 안의 배치 기준이다.

밝은 표정의 합성 미리보기: [`child-expression-overlay-preview.png`](child-expression-overlay-preview.png)

## 오버레이 파일 규칙

- 몸 레이어는 얼굴 피부·머리·귀·머리카락을 유지하고 눈썹·눈·코·입·볼 색만 비운다.
- 각 표정 레이어는 몸 이미지와 동일한 **887 × 1774px** 캔버스를 사용한다. 표정이 없는 모든 픽셀은 완전 투명으로 둔다.
- 추천 파일명은 `child-school-age-face-neutral.png`, `child-school-age-face-bright.png`, `child-school-age-face-worried.png`, `child-school-age-face-tired.png`다.
- 렌더링할 때 몸과 표정 레이어를 같은 크기·위치·배율로 겹친다. 오버레이만 별도로 자르거나 확대하지 않는다.
- 픽셀 클러스터 크기와 가장자리 단계를 유지한다. 부드러운 안티앨리어싱·에어브러시 음영은 넣지 않는다.

## 적용 방법과 다음 단계

1. `child-school-age-body-blank.png`를 먼저 표시한다.
2. 그 위에 선택한 `child-school-age-face-*.png`를 같은 크기·위치·배율로 표시한다.
3. 표정 키(중립·밝음·걱정·피곤함)에 따라 얼굴 오버레이만 교체한다.
4. 위치가 확정되면 다른 나이 단계에도 해당 단계 얼굴 비율에 맞춘 별도 좌표를 기록한다.

현재 웹 화면은 전신 이미지 한 장만 표시한다. 레이어 리소스와 합성 가능성은 확인했지만, 게임 코드의 표정 전환은 아직 연결되지 않았다. 이 시안은 원본의 픽셀풍을 따라간 출발점으로, 확대 시 픽셀 클러스터와 경계가 균일한지 아트 검수가 더 필요하다.

**아트 품질 상태: 초안.** 피부 음영의 부드러운 그라데이션과 일부 경계의 안티앨리어싱이 프로젝트의 엄격한 도트 기준에 완전히 맞지 않는다. 최종 리소스로 쓰기 전 픽셀 경계와 음영을 정리한다.
