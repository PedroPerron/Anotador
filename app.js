'use strict';

const $ = selector => document.querySelector(selector);
const sides = [...document.querySelectorAll('.side')];
const settings = $('#settings');
const form = settings.querySelector('form');
const names = ['Nos', 'Ellos'];
const key = 'truco.v1.' + new URL('.', location.href).pathname;
const clamp = (score, goal) => Math.min(goal, Math.max(0, score));

function normalize(scores, goal) {
  return names.map((_, i) => clamp(Math.trunc(scores[i]) || 0, goal));
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      const goal = [9, 15, 18, 30].includes(saved.goal) ? saved.goal : 30;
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
  const split = goal === 18 || goal === 30;
  const half = split ? goal / 2 : goal;
  const rows = Math.ceil(half / 5);
  $('#board').classList.toggle('short', !split);
  $('.field').style.setProperty('--rows', split ? rows * 2 : 6);
  sides.forEach((side, i) => {
    $('.teams').children[i].setAttribute('aria-label', names[i] + ', ' + scores[i] + (scores[i] === 1 ? ' punto' : ' puntos'));
    side.querySelectorAll('button').forEach(button => {
      const plus = button.dataset.step === '1';
      button.disabled = plus ? scores[i] === goal : scores[i] === 0;
      button.setAttribute('aria-label', (plus ? 'Sumar a ' : 'Restar a ') + names[i]);
    });
    groups[i].forEach((group, j) => {
      const svg = group[0].ownerSVGElement;
      svg.style.display = j < rows * (split ? 2 : 1) ? '' : 'none';
      group.forEach((stick, k) => {
        // A 18, el décimo punto empieza un grupo nuevo debajo de la línea.
        const inHalf = (j % rows) * 5 + k + 1;
        const point = Math.floor(j / rows) * half + inHalf;
        const visible = inHalf <= half && point <= scores[i];
        stick.style.display = visible ? '' : 'none';
        stick.classList.toggle('add', visible && i === addedTeam && point === scores[i]);
      });
    });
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
  $('#shareStatus').textContent = '';
  form.elements.goal.value = state.goal;
  settings.showModal();
};

$('#share').onclick = async () => {
  const url = 'https://pedroperron.github.io/Anotador/';
  const status = $('#shareStatus');
  status.textContent = '';
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = 'Enlace copiado';
  } catch {
    status.textContent = url;
  }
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
