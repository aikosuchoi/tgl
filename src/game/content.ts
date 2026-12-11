export const STAT_KEYS = [
  '체력',
  '근력',
  '지능',
  '기품',
  '외모',
  '도덕성',
  '감수성',
  '평정심',
] as const;

export type StatName = (typeof STAT_KEYS)[number];
export type StatChanges = Partial<Record<StatName, number>>;

export interface Choice {
  label: string;
  changes: StatChanges;
}

export interface EventCard {
  title: string;
  description: string;
  choices: [Choice, Choice];
}

export const EVENTS: EventCard[] = [
  {
    title: '익숙한 목소리',
    description: '아이가 익숙한 목소리에 귀를 기울여요.',
    choices: [
      { label: '자주 말을 건다', changes: { 감수성: 3, 평정심: 1 } },
      { label: '조용히 자장가를 들려준다', changes: { 평정심: 3, 기품: 1 } },
    ],
  },
  {
    title: '몸 놀이',
    description: '함께 바닥에 앉아 몸을 움직이며 놀아요.',
    choices: [
      { label: '짧은 놀이를 여러 번 한다', changes: { 체력: 3, 근력: 1 } },
      { label: '손을 뻗어보도록 곁에서 돕는다', changes: { 근력: 3, 체력: 1 } },
    ],
  },
  {
    title: '그림 장난감',
    description: '선명한 색과 무늬가 눈길을 끌어요.',
    choices: [
      { label: '그림 카드를 천천히 보여준다', changes: { 지능: 3, 감수성: 1 } },
      { label: '색과 질감이 다른 안전한 장난감을 고른다', changes: { 감수성: 2, 평정심: 2 } },
    ],
  },
  {
    title: '바깥 산책',
    description: '바깥 공기를 쐬며 주변을 둘러봐요.',
    choices: [
      { label: '조용한 길을 천천히 산책한다', changes: { 체력: 2, 평정심: 2 } },
      { label: '주변 풍경을 차분히 설명해준다', changes: { 기품: 2, 지능: 1 } },
    ],
  },
  {
    title: '촉감 놀이',
    description: '손에 닿는 여러 감촉에 관심을 보여요.',
    choices: [
      { label: '부드럽고 안전한 재질을 함께 살펴본다', changes: { 감수성: 3, 지능: 1 } },
      { label: '잡고 놓기 쉬운 장난감을 건넨다', changes: { 근력: 2, 평정심: 1 } },
    ],
  },
  {
    title: '식사 시간',
    description: '보호자와 함께 편안한 식사 시간을 보내요.',
    choices: [
      { label: '여유로운 속도로 식사한다', changes: { 체력: 3, 평정심: 1 } },
      { label: '숟가락이나 컵을 함께 탐색한다', changes: { 근력: 2, 지능: 1 } },
    ],
  },
  {
    title: '가족 방문',
    description: '가까운 가족이 집에 들러 인사를 나눠요.',
    choices: [
      { label: '눈높이에 맞춰 따뜻하게 인사한다', changes: { 도덕성: 3, 감수성: 1 } },
      { label: '편안하면서 단정한 옷을 골라준다', changes: { 외모: 3, 기품: 1 } },
    ],
  },
  {
    title: '안전한 탐색',
    description: '안전하게 정리된 공간에서 주변을 둘러봐요.',
    choices: [
      { label: '장난감에 다가가도록 곁에서 돕는다', changes: { 근력: 3, 지능: 1 } },
      { label: '보호자 곁에서 공간을 천천히 살펴본다', changes: { 체력: 2, 평정심: 1 } },
    ],
  },
  {
    title: '까꿍 놀이',
    description: '천이나 손 뒤에 숨긴 장난감을 찾아봐요.',
    choices: [
      { label: '표정과 목소리를 바꿔가며 놀아준다', changes: { 감수성: 2, 평정심: 2 } },
      { label: '장난감을 숨기는 위치를 조금씩 바꾼다', changes: { 지능: 3, 감수성: 1 } },
    ],
  },
  {
    title: '외출 준비',
    description: '옷을 갈아입히고 함께 외출을 준비해요.',
    choices: [
      { label: '날씨에 맞는 단정한 옷을 골라준다', changes: { 외모: 3, 기품: 1 } },
      { label: '편안하게 움직일 수 있는 옷을 고른다', changes: { 체력: 2, 근력: 1 } },
    ],
  },
  {
    title: '그림책 시간',
    description: '그림책을 펼치자 여러 그림과 이야기가 보여요.',
    choices: [
      { label: '그림 이름을 천천히 들려준다', changes: { 지능: 3, 기품: 1 } },
      { label: '그림을 보며 떠오르는 감정을 말해준다', changes: { 감수성: 2, 도덕성: 1 } },
    ],
  },
  {
    title: '잠자리 루틴',
    description: '하루가 저물고 조용히 쉴 시간이 왔어요.',
    choices: [
      { label: '익숙한 순서로 차분히 재운다', changes: { 평정심: 3, 체력: 1 } },
      { label: '보호자와 함께 돌봄 순서를 정리한다', changes: { 도덕성: 2, 기품: 1 } },
    ],
  },
];

export interface Career {
  name: string;
  weights: Partial<Record<StatName, number>>;
}

export const CAREERS: Career[] = [
  { name: '연구자', weights: { 지능: 0.5, 평정심: 0.3, 감수성: 0.2 } },
  { name: '의료인', weights: { 지능: 0.4, 도덕성: 0.4, 체력: 0.2 } },
  { name: '교사', weights: { 도덕성: 0.4, 기품: 0.3, 지능: 0.3 } },
  { name: '예술가', weights: { 감수성: 0.5, 지능: 0.3, 외모: 0.2 } },
  { name: '운동선수', weights: { 체력: 0.4, 근력: 0.4, 평정심: 0.2 } },
  { name: '디자이너', weights: { 외모: 0.4, 감수성: 0.4, 지능: 0.2 } },
  { name: '공연·방송인', weights: { 기품: 0.4, 외모: 0.35, 평정심: 0.25 } },
  { name: '요리사', weights: { 근력: 0.35, 감수성: 0.35, 지능: 0.3 } },
];
