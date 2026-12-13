# 영아(1세 전후) 표정 오버레이 가이드

1세 전후 영아 캐릭터의 몸 이미지는 유지하고 얼굴 표정만 교체하기 위한 기준이다. 전신 캔버스 기준은 887 × 1774px이며, 각 표정 PNG도 같은 크기의 투명 캔버스다.

## 리소스

| 용도 | 파일 |
| --- | --- |
| 표정 없는 몸 바탕 | [`child-infant-body-blank.png`](../src/assets/child-infant-body-blank.png) |
| 중립 | [`child-infant-face-neutral.png`](../src/assets/child-infant-face-neutral.png) |
| 밝음 | [`child-infant-face-bright.png`](../src/assets/child-infant-face-bright.png) |
| 걱정 | [`child-infant-face-worried.png`](../src/assets/child-infant-face-worried.png) |
| 피곤함 | [`child-infant-face-tired.png`](../src/assets/child-infant-face-tired.png) |
| 4종 합성 미리보기 | [`infant-expression-overlay-preview.png`](infant-expression-overlay-preview.png) |

## 얼굴 배치

캔버스 원점은 왼쪽 위 `(0, 0)`이다. 이 시안의 얼굴 피부 영역은 대략 `x: 290–655`, `y: 480–875`이며, 표정 픽셀은 머리카락·귀·얼굴 윤곽을 침범하지 않게 안쪽에 둔다.

| 요소 | 기준 위치(대략) |
| --- | --- |
| 왼쪽 눈·눈썹 | `x: 370–430`, `y: 675–755` |
| 오른쪽 눈·눈썹 | `x: 500–570`, `y: 675–755` |
| 코 | `x: 465–510`, `y: 755–795` |
| 입 | `x: 430–535`, `y: 790–845` |
| 볼 색 | 좌 `x: 330–390`, 우 `x: 570–630`, `y: 770–820` |

표정별 픽셀 실루엣은 달라도 각 요소는 이 배치 범위 안에 유지한다. 렌더링 시 몸과 오버레이를 같은 위치·배율로 겹친다.

## 검수 기준

- 네 표정 모두 머리나 가슴으로 내려가지 않고 얼굴 안에서 읽혀야 한다.
- 영아의 큰 머리와 짧은 팔다리 비율, 중립적인 의상·인상을 유지한다.
- 눈·입의 픽셀 클러스터와 외곽이 원본의 부드러운 픽셀풍과 어울리는지 확대 검수한다.
- 현재는 합성 시안이다. 게임 내 표정 전환은 연결하지 않았다.

**아트 품질 상태: 초안.** 형태와 팔레트는 저장된 화풍을 따르지만, 부드러운 피부 그라데이션과 일부 가장자리의 안티앨리어싱은 프로젝트의 도트 기준에 완전히 맞지 않는다. 최종 리소스 확정 전에 픽셀 경계와 음영을 정리한다.
