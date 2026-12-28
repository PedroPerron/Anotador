'use strict';

const $ = selector => document.querySelector(selector);
const sides = [...document.querySelectorAll('.side')];
const settings = $('#settings');
const form = settings.querySelector('form');
const names = ['Nos', 'Ellos'];
const key = 'truco.v1.' + new URL('.', location.href).pathname;
const clamp = (score, goal) => Math.min(goal, Math.max(0, score));

function normalize(scores, goal) {
  const points = names.map((_, i) => clamp(Math.trunc(scores[i]) || 0, goal));
  if (points.every(value => value === goal)) {
    return points.map((_, i) => scores[i] > scores[1 - i] ? goal : goal - 1);
  }
  return points;
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      const goal = saved.goal === 15 ? 15 : 30;
      return { goal, scores: normalize(saved.scores, goal) };
    }
  } catch (error) {
    console.warn(error);
  }
  return { goal: 30, scores: [0, 0] };
}

const state = load();

// Cada grupo conserva sus cinco fósforos para animar solo el último agregado.
const groups = sides.map(side => Array.from({ length: 6 }, () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  const sticks = $('#square').cloneNode(true);
  sticks.removeAttribute('id');
  svg.append(sticks);
  side.querySelector('.matches').append(svg);
  return [...sticks.children].map(stick => {
    const wrapper = document.createElementNS(svg.namespaceURI, 'g');
    sticks.append(wrapper);
    wrapper.append(stick);
    return wrapper;
  });
}));

function render(addedTeam) {
  const { goal, scores } = state;
  $('#board').classList.toggle('short', goal === 15);
  sides.forEach((side, i) => {
    $('.teams').children[i].setAttribute('aria-label', names[i] + ', ' + scores[i] + ' puntos');
    side.querySelectorAll('button').forEach(button => {
      const plus = button.dataset.step === '1';
      button.disabled = plus ? scores.includes(goal) : scores[i] === 0;
      button.setAttribute('aria-label', (plus ? 'Sumar a ' : 'Restar a ') + names[i]);
    });
    groups[i].forEach((group, j) => group.forEach((stick, k) => {
      const point = j * 5 + k + 1;
      stick.style.display = point <= scores[i] ? '' : 'none';
      stick.classList.toggle('add', i === addedTeam && point === scores[i]);
    }));
  });
}

function save(addedTeam) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (error) {
    console.warn(error);
  }
  render(addedTeam);
}

sides.forEach((side, i) => {
  side.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      const step = Number(button.dataset.step);
      state.scores[i] = clamp(state.scores[i] + step, state.goal);
      save(step > 0 ? i : undefined);
      navigator.vibrate?.(10);
    };
  });
});

$('#menu').onclick = () => {
  form.elements.goal.value = state.goal;
  settings.showModal();
};

form.onsubmit = event => {
  event.preventDefault();
  state.goal = Number(form.elements.goal.value);
  state.scores = normalize(state.scores, state.goal);
  settings.close();
  save();
};

$('#reset').onclick = () => {
  state.scores = [0, 0];
  save();
};
$('.cancel').onclick = () => settings.close();

render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
}
