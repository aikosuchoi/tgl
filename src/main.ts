import Phaser from 'phaser';
import { STAT_KEYS, type StatName } from './game/content';
import { GardenScene } from './game/GardenScene';
import { ageForTurn, advanceLife, applyChoice, careerPotential, createLife, type Gender, type LifeState } from './game/simulation';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
const garden = document.querySelector<HTMLElement>('#garden');

if (!app || !garden) throw new Error('게임 화면을 초기화할 수 없습니다.');

new Phaser.Game({
  type: Phaser.AUTO,
  parent: garden,
  backgroundColor: 'rgba(0,0,0,0)',
  transparent: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 1200,
    height: 240,
    expandParent: false,
  },
  render: { antialias: true },
  scene: [GardenScene],
});

let screen: 'title' | 'gender' | 'game' | 'summary' = 'title';
let chosenGender: Gender | null = null;
let life: LifeState | null = null;

function render(): void {
  if (!app) return;
  if (screen === 'title') app.innerHTML = renderTitle();
  else if (screen === 'gender') app.innerHTML = renderGender();
  else if (screen === 'summary' && life) app.innerHTML = renderSummary(life);
  else if (life) app.innerHTML = renderGame(life);
  bindActions();
}

function renderTitle(): string {
  return `
    <header class="brand-row"><span class="brand-mark" aria-hidden="true">✿</span><span>작은 하루, 긴 이야기</span><span class="prototype-pill">12턴 데모</span></header>
    <section class="title-panel panel">
      <div class="eyebrow"><span class="eyebrow-dot"></span> 매달의 선택이 모여 한 사람의 이야기가 돼요</div>
      <h1>작은 하루,<br><span>긴 이야기</span></h1>
      <p class="title-copy">처음 만나는 세상에서 열두 번의 선택을 해보세요.<br>저마다 다른 마음과 가능성이 자라납니다.</p>
      <button class="button button-primary button-large" data-action="begin">새로운 하루 시작하기 <span aria-hidden="true">→</span></button>
      <p class="fine-print">12개월 동안 이어지는 짧은 인생 시뮬레이션</p>
    </section>
    <footer class="footer-note"><span>✦</span> 차분히 읽고, 마음이 가는 쪽을 골라보세요</footer>
  `;
}

function renderGender(): string {
  return `
    <header class="brand-row"><span class="brand-mark" aria-hidden="true">✿</span><span>새로운 인생</span><span class="step-pill">시작 · 0개월</span></header>
    <section class="setup-panel panel">
      <div class="section-icon" aria-hidden="true">☁</div>
      <p class="eyebrow centered">이야기를 시작하기 전에</p>
      <h1 class="setup-title">어떤 아이로<br>만나볼까요?</h1>
      <p class="muted-copy">선택은 이야기의 호칭에만 반영되고,<br>능력치에는 영향을 주지 않아요.</p>
      <div class="gender-options" role="group" aria-label="성별 선택">
        <button class="gender-card ${chosenGender === '남자' ? 'is-selected' : ''}" data-action="gender" data-gender="남자" aria-pressed="${chosenGender === '남자'}"><span class="gender-icon boy" aria-hidden="true">◉</span><span>남자아이</span></button>
        <button class="gender-card ${chosenGender === '여자' ? 'is-selected' : ''}" data-action="gender" data-gender="여자" aria-pressed="${chosenGender === '여자'}"><span class="gender-icon girl" aria-hidden="true">✿</span><span>여자아이</span></button>
      </div>
      <button class="button button-primary button-large setup-confirm" data-action="confirm-gender" ${chosenGender ? '' : 'disabled'}>이 아이의 이야기 시작하기 <span aria-hidden="true">→</span></button>
      <button class="text-button" data-action="title">처음으로</button>
    </section>
  `;
}

function renderGame(state: LifeState): string {
  const progress = Math.round((state.turn / 12) * 100);
  const age = ageForTurn(state.turn);
  const growthStage = growthStageForTurn(state.turn);

  return `
    <header class="brand-row"><span class="brand-mark" aria-hidden="true">✿</span><span>작은 하루, 긴 이야기</span><span class="prototype-pill">12개월의 성장</span></header>
    <section class="game-panel panel">
      <div class="game-topline">
        <div><span class="eyebrow">${state.gender}아이의 성장 기록</span><h1 class="age-heading">${age}</h1></div>
        <div class="turn-count"><strong>${String(state.turn).padStart(2, '0')}</strong><span>/ 12개월</span></div>
      </div>
      <div class="progress-track" role="progressbar" aria-label="전체 진행도" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${state.turn}"><span style="width:${progress}%"></span></div>
      <div class="game-layout">
        <div class="growth-row">
          <aside class="stats-panel stats-panel-left" aria-label="현재 능력치, 첫 네 가지">
            <div class="stats-heading"><h2>자라는 마음</h2><span>능력치</span></div>
            <div class="stat-list">${STAT_KEYS.slice(0, 4).map((name) => renderStat(name, state.stats[name])).join('')}</div>
          </aside>
          ${renderGrowingChild(growthStage)}
          <aside class="stats-panel stats-panel-right" aria-label="현재 능력치, 나머지 네 가지">
            <div class="stats-heading"><h2>마음의 빛깔</h2><span>능력치</span></div>
            <div class="stat-list">${STAT_KEYS.slice(4).map((name) => renderStat(name, state.stats[name])).join('')}</div>
          </aside>
        </div>
        <section class="event-column" aria-live="polite">
          ${state.phase === 'event' ? renderEvent(state) : renderTurnResult(state)}
        </section>
      </div>
      <p class="game-caption"><span aria-hidden="true">✦</span> 선택은 바로 능력치에 반영돼요. 새 인생은 언제든 다시 시작할 수 있어요.</p>
    </section>
  `;
}

function growthStageForTurn(turn: number): 0 | 1 | 2 {
  if (turn <= 4) return 0;
  if (turn <= 8) return 1;
  return 2;
}

function renderGrowingChild(stage: 0 | 1 | 2): string {
  const stages = [
    { label: '포근한 시작', description: '누워서 세상을 바라보는 아기' },
    { label: '호기심이 쑥쑥', description: '스스로 앉아 주변을 살피는 아기' },
    { label: '첫걸음 연습', description: '두 팔을 벌리고 첫걸음을 내딛는 아이' },
  ];
  const current = stages[stage];

  return `
    <figure class="growth-illustration growth-stage-${stage}" role="img" aria-label="${current.description}">
      <span class="growth-orbit orbit-one" aria-hidden="true"></span>
      <span class="growth-orbit orbit-two" aria-hidden="true"></span>
      <span class="growth-spark spark-one" aria-hidden="true">✦</span>
      <span class="growth-spark spark-two" aria-hidden="true">✿</span>
      <svg class="child-art" viewBox="0 0 280 220" aria-hidden="true" focusable="false">
        <ellipse cx="140" cy="197" rx="93" ry="13" fill="#0b1220" opacity=".34" />
        <path d="M52 183c19-23 42-35 88-35s69 12 88 35v14H52z" fill="#8ed8ef" stroke="#0b1220" stroke-width="5" stroke-linejoin="round" />
        <path d="M70 182c22-10 42-14 70-14s48 4 70 14" fill="none" stroke="#bdeafa" stroke-width="4" stroke-linecap="round" />
        <g class="child-pose pose-lying">
          <path d="M112 143c-10-7-22-8-34-2-10 5-15 14-9 20 7 6 20 2 32-4l13-6z" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M163 142c12-7 23-8 34-2 9 5 14 14 8 20-7 6-20 2-31-4l-14-6z" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M113 119c-2-16 8-27 27-27s30 12 28 29l-4 29c-1 11-11 18-25 18s-24-7-25-18z" fill="#ffd06f" stroke="#0b1220" stroke-width="5" />
          <path d="M133 158c-13 10-20 18-17 24 4 7 17 5 30-3l12-7" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M151 159c12 7 21 14 18 21-3 7-15 8-27 1l-12-7" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <circle cx="139" cy="93" r="34" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" />
          <path d="M107 91c-4-22 7-40 27-43 17-3 33 6 38 22-11 2-19-2-24-10-7 11-20 17-41 17z" fill="#533c38" stroke="#0b1220" stroke-width="5" stroke-linejoin="round" />
          <path d="M125 98v2m29-2v2" stroke="#182337" stroke-width="5" stroke-linecap="round" />
          <path d="M133 110c4 4 9 4 13 0" fill="none" stroke="#9d5361" stroke-width="3" stroke-linecap="round" />
          <circle cx="115" cy="108" r="5" fill="#f28e9b" opacity=".8" /><circle cx="162" cy="108" r="5" fill="#f28e9b" opacity=".8" />
        </g>
        <g class="child-pose pose-sitting">
          <path d="M112 160c-16 9-29 17-27 25 2 8 18 8 32 0l25-13" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M166 160c15 8 26 16 24 24-2 8-18 8-31 0l-24-13" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M112 119c-2-16 8-27 27-27s30 12 28 29l-4 32c-1 12-11 19-25 19s-24-7-25-19z" fill="#ffd06f" stroke="#0b1220" stroke-width="5" />
          <path d="M115 155c-12 13-23 21-20 27 4 7 17 5 29-3l16-11m23-13c12 13 23 21 20 27-4 7-17 5-29-3l-16-11" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <circle cx="139" cy="91" r="34" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" />
          <path d="M107 89c-4-22 7-40 27-43 17-3 33 6 38 22-11 2-19-2-24-10-7 11-20 17-41 17z" fill="#533c38" stroke="#0b1220" stroke-width="5" stroke-linejoin="round" />
          <path d="M125 96v2m29-2v2" stroke="#182337" stroke-width="5" stroke-linecap="round" />
          <path d="M132 108c5 6 11 6 16 0" fill="none" stroke="#9d5361" stroke-width="3" stroke-linecap="round" />
          <circle cx="115" cy="106" r="5" fill="#f28e9b" opacity=".8" /><circle cx="162" cy="106" r="5" fill="#f28e9b" opacity=".8" />
        </g>
        <g class="child-pose pose-walking">
          <path d="M124 151c-9 10-19 21-17 28 2 6 13 7 22 1l14-17m15-13c6 12 13 24 20 25 7 1 11-8 6-17l-11-21" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M119 112c-2-16 8-25 22-25s25 10 23 27l-4 30c-1 10-9 16-20 16s-19-6-20-16z" fill="#ffd06f" stroke="#0b1220" stroke-width="5" />
          <path d="M122 119c-13-9-27-14-31-8-5 7 7 19 21 22m53-15c13-9 27-14 31-8 5 7-7 19-21 22" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <path d="M133 152c-2 12-4 22 0 27 4 5 14 4 17-2l4-18" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" stroke-linecap="round" />
          <circle cx="140" cy="81" r="34" fill="#f7c6a0" stroke="#0b1220" stroke-width="5" />
          <path d="M108 78c-4-22 7-40 27-43 17-3 33 6 38 22-11 2-19-2-24-10-7 11-20 17-41 17z" fill="#533c38" stroke="#0b1220" stroke-width="5" stroke-linejoin="round" />
          <path d="M126 83v2m29-2v2" stroke="#182337" stroke-width="5" stroke-linecap="round" />
          <path d="M132 95c5 6 11 6 16 0" fill="none" stroke="#9d5361" stroke-width="3" stroke-linecap="round" />
          <circle cx="116" cy="93" r="5" fill="#f28e9b" opacity=".8" /><circle cx="163" cy="93" r="5" fill="#f28e9b" opacity=".8" />
        </g>
      </svg>
      <figcaption><span>${current.label}</span><small>${String(stage * 4 + 1).padStart(2, '0')}–${String(stage * 4 + 4).padStart(2, '0')}개월</small></figcaption>
    </figure>
  `;
}

function renderStat(name: StatName, value: number): string {
  return `<div class="stat-row"><div class="stat-label"><span>${name}</span><strong>${value}</strong></div><div class="stat-track"><span class="stat-fill fill-${statClass(name)}" style="width:${value}%"></span></div></div>`;
}

function renderEvent(state: LifeState): string {
  return `
    <div class="event-card">
      <div class="event-kicker"><span class="event-sparkle">✦</span> 오늘의 순간 <span class="event-kicker-line"></span></div>
      <h2>${state.event.title}</h2>
      <p>${state.event.description}</p>
    </div>
    <div class="choice-heading"><span>어떻게 함께할까요?</span><span class="choice-hint">하나를 골라주세요</span></div>
    <div class="choice-list">
      ${state.event.choices.map((choice, index) => `
        <button class="choice-card" data-action="choose" data-choice="${index}">
          <span class="choice-index">${index === 0 ? 'A' : 'B'}</span>
          <span class="choice-main"><span class="choice-label">${choice.label}</span><span class="choice-changes">${formatChanges(choice.changes)}</span></span>
          <span class="choice-arrow" aria-hidden="true">↗</span>
        </button>`).join('')}
    </div>
  `;
}

function renderTurnResult(state: LifeState): string {
  const choice = state.event.choices[state.lastChoice ?? 0];
  return `
    <div class="result-card turn-result">
      <div class="result-seal" aria-hidden="true">✓</div>
      <p class="eyebrow centered">선택이 마음에 새겨졌어요</p>
      <h2>${choice.label}</h2>
      <p class="result-changes">${formatChanges(state.lastChanges ?? {})}</p>
      <div class="result-divider"></div>
      <p class="muted-copy">작은 경험이 모여 조금씩 자라고 있어요.</p>
      <button class="button button-primary next-button" data-action="next">${state.turn === 12 ? '인생 결산 보기' : '다음 달로'} <span aria-hidden="true">→</span></button>
    </div>
  `;
}

function renderSummary(state: LifeState): string {
  const potentials = careerPotential(state.stats);
  const best = potentials[0];
  const tied = potentials[1] && best.score - potentials[1].score <= 1.5 ? potentials[1] : null;
  const topCareers = tied ? `${best.career.name} · ${tied.career.name}` : best.career.name;
  const history = state.history.map((record) => `<li><span class="history-month">${String(record.turn).padStart(2, '0')}월</span><span class="history-event">${record.eventTitle}<small>${record.choiceLabel}</small></span><span class="history-change">${formatChanges(record.changes)}</span></li>`).join('');
  const ranked = potentials.slice(0, 3).map(({ career, score }, index) => `<li class="career-row"><span class="career-rank">0${index + 1}</span><strong>${career.name}</strong><span class="career-score">${score.toFixed(1)}<small>점</small></span></li>`).join('');

  return `
    <header class="brand-row"><span class="brand-mark" aria-hidden="true">✿</span><span>작은 하루, 긴 이야기</span><span class="step-pill">첫 번째 결산</span></header>
    <section class="summary-panel panel">
      <div class="summary-header">
        <div class="result-seal large-seal" aria-hidden="true">✦</div>
        <p class="eyebrow centered">열두 달의 이야기가 모였어요</p>
        <h1>앞으로 피어날<br><span>가능성</span></h1>
        <p class="muted-copy">${state.gender}아이의 작은 선택들이 이런 마음을 키웠어요.</p>
      </div>
      <div class="summary-grid">
        <section class="summary-card career-card"><div class="summary-label">가장 반짝이는 가능성</div><h2>${topCareers}</h2><p>지금까지의 능력치를 바탕으로 살펴본 미래 직업 잠재성이에요.</p><ol class="career-list">${ranked}</ol></section>
        <section class="summary-card final-stats"><div class="summary-label">열두 달 뒤의 마음</div><div class="stat-list">${STAT_KEYS.map((name) => renderStat(name, state.stats[name])).join('')}</div></section>
      </div>
      <details class="history-details"><summary>지나온 순간 돌아보기 <span>12개월</span></summary><ol class="history-list">${history}</ol></details>
      <div class="summary-actions"><button class="button button-primary button-large" data-action="new-life">새 인생 시작하기 <span aria-hidden="true">↻</span></button><button class="text-button" data-action="title">처음 화면으로</button></div>
      <p class="demo-disclaimer">직업은 데모용 잠재성 결과예요. 실제 진로를 예측하지 않아요.</p>
    </section>
  `;
}

function formatChanges(changes: Partial<Record<StatName, number>>): string {
  return Object.entries(changes)
    .filter(([, amount]) => amount !== undefined && amount !== 0)
    .map(([name, amount]) => `<span class="change-item">${name} <b>${(amount ?? 0) > 0 ? '+' : ''}${amount}</b></span>`)
    .join('<span class="change-separator">·</span>');
}

function statClass(name: StatName): string {
  return name === '체력' || name === '근력' ? 'mint' : name === '지능' || name === '평정심' ? 'blue' : name === '외모' || name === '기품' ? 'rose' : 'gold';
}

function bindActions(): void {
  app?.querySelectorAll<HTMLElement>('[data-action]').forEach((element) => {
    element.addEventListener('click', () => {
      const action = element.dataset.action;
      if (action === 'begin') {
        chosenGender = null;
        screen = 'gender';
      } else if (action === 'gender') {
        chosenGender = element.dataset.gender as Gender;
      } else if (action === 'confirm-gender' && chosenGender) {
        life = createLife(chosenGender);
        screen = 'game';
      } else if (action === 'choose' && life?.phase === 'event') {
        life = applyChoice(life, Number(element.dataset.choice));
      } else if (action === 'next' && life?.phase === 'result') {
        if (life.turn === 12) screen = 'summary';
        else life = advanceLife(life);
      } else if (action === 'new-life') {
        chosenGender = null;
        screen = 'gender';
        life = null;
      } else if (action === 'title') {
        screen = 'title';
        life = null;
        chosenGender = null;
      }
      render();
    });
  });
}

render();
