import Phaser from 'phaser';
import { STAT_KEYS, type StatName } from './game/content';
import { GardenScene } from './game/GardenScene';
import { ageForTurn, advanceLife, applyChoice, careerPotential, createLife, type Gender, type LifeState } from './game/simulation';
import './style.css';

const CHILD_BABY_SRC = new URL('./assets/child-baby.gif', import.meta.url).href;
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
          ${renderGrowingChild()}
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

function renderGrowingChild(): string {
  return `
    <figure class="growth-illustration">
      <span class="growth-orbit orbit-one" aria-hidden="true"></span>
      <span class="growth-orbit orbit-two" aria-hidden="true"></span>
      <span class="growth-spark spark-one" aria-hidden="true">✦</span>
      <span class="growth-spark spark-two" aria-hidden="true">✿</span>
      <img class="child-art" src="${CHILD_BABY_SRC}" alt="성장하는 아기 애니메이션" />
      <figcaption>함께 자라는 중</figcaption>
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
