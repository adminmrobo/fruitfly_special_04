# 실제 초파리와 우리가 그린 뉴런 · 초파리 특별편 4

![표지](assets/img/cover_04.webp)

초파리의 실제 신경 회로와 컴퓨터 속 신경망 모델에게 같은 일을 시켜 놓고, **시간 · 값을 정하는 법 · 연결 · 몸** 네 가지로 비교하는 해설 페이지입니다.

글 · 안상선 ([www.ahnboat.xyz](https://www.ahnboat.xyz)) · (주)M-Robo 대표

**페이지:** https://adminmrobo.github.io/fruitfly_special_04/ (GitHub Pages를 켠 뒤 열립니다: Settings → Pages → Branch `main`, `/ (root)`)

## 내용

| 단계 | 묻는 것 | 직접 해 보기 |
|---|---|---|
| **3차원 비교** | 걷는 초파리와 눈 회로 모델은 같은 무늬 앞에서 무엇이 같고 다른가 | 네 장면 전환, 무늬 방향, 끌어서 돌려 보기 |
| 1 | 진짜 뉴런은 어떻게 생겼고 신호를 어떻게 처리하나. 언제 왔는지가 왜 중요한가 | 실제 뉴런 위에서 번지는 전압, 가중합 계산판, 두 신호의 간격, 전압 오르내림 |
| 2 | 초파리 뇌는 얼마나 큰가 | 눈금 바꿔 비교하기 |
| 3 | 움직임을 보고 몸을 돌리는 회로와 모델 | 줄무늬 통 속의 초파리, AI 판단 코너 |
| 4 | 무엇을 재고 무엇을 배우나 | 배선을 아는 학습과 모르는 학습(브라우저에서 실제로 계산) |
| 5 | 걷기 시작하면 뇌도 달라지나 | 신호의 길 100몫, 걷는 뇌와 모델 |
| 대결 | 답을 맞힌 두 모델, 진짜 회로를 더 닮은 쪽은 | 새 회로 다섯 개로 겨루기 |

끝에 지식 색인과 온톨로지·서지 꾸러미(ZIP)가 있습니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `index.html` | 완성 페이지(파일 하나로 동작). 직접 고치지 말고 아래 원본을 고쳐 다시 조립합니다 |
| `src/` | 본문 · 모양 · 동작 · 용어 원본 |
| `kg/` | 지식 그래프 · 참고문헌 · 페이지 정보와 만드는 스크립트 |
| `assets/img/` | 표지 · 장면 그림 7장과 공유용 그림 |
| `assets/fly3d.json` · `assets/eye3d.json` | 3차원 장면 자료(몸 모형과 걸음 기록, 뇌세포 위치 / 모델의 배선과 활동) |
| `tools/make3d/` | 위 두 자료를 만든 스크립트(모델 학습 포함). 경로는 작업 환경에 맞게 고쳐 씁니다 |
| `docs/images/jobs.jsonl` | 그림 7장의 요청문과 설명 |
| `기획안.md` | 기획안 |

```
python3 kg/make_kg.py && python3 build.py
```

그림을 바꿀 때는 `assets/img/`의 같은 이름 파일을 바꾸고 다시 조립합니다.

## 읽을 때 주의

전압 모형, 줄무늬 통, 배선 학습 실험은 원리를 보이기 위한 설명용 모형입니다. 논문의 모델을 다시 돌린 결과가 아닙니다. 연구의 수치와 출처는 페이지 바닥글에 있습니다.

연구실 캐릭터의 이름과 그림은 저작권자의 허락 없이 사용할 수 없습니다.

### 3차원 장면의 자료와 한계

| 자료 | 출처 | 사용 조건 |
|---|---|---|
| 초파리 몸 모형, 걸음 기록 | [NeuroMechFly / FlyGym](https://github.com/NeLy-EPFL/flygym) | Apache-2.0 |
| 시각 회로의 연결과 시냅스 수 | [flyvis](https://github.com/TuragaLab/flyvis) | MIT |
| 뉴런 하나의 모양과 시냅스 자리 | hemibrain DA1 후각 신경세포(Scheffer 외, 2020), [navis](https://github.com/navis-org/navis)의 예시 자료 | 논문은 CC BY 4.0. 출처 표기 |
| 신경세포 위치 | [FlyWire annotations](https://github.com/flyconnectome/flywire_annotations) | 저장소에 사용 조건 파일이 보이지 않음. 안내대로 Schlegel 외(2024), Dorkenwald 외(2024)를 인용 |

- 오른쪽 모델은 논문의 모델이 아니라, 같은 연결 자료로 작게 다시 학습한 것입니다(91기둥, 세포 5,759개).
- ① 단계의 실제 뉴런은 모양과 시냅스 자리가 실제 자료이고, 전압은 같은 종류의 세포에서 구한 전기 성질(Gouwens & Wilson, 2009)로 계산합니다. 문턱 −45mV와 쏘는 모양은 이 페이지에서 정했습니다.
- 왼쪽 뇌의 밝기와 몸이 도는 빠르기는 연구 결과의 방향만 옮긴 도식입니다. 한 마리에서 잰 기록이 아닙니다.

## 이어서 보기

- [초파리 특별편 1~3](https://adminmrobo.github.io/AI_Model_Review_Fruit_fly_special/)
- [뉴럴링크와 동물의 뇌](https://adminmrobo.github.io/neuralink_animal_brain_ai/)
