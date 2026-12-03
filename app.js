import { initialState, chooseFull, shortenWindow, chooseUpdate, restoreOriginal } from './engine.js';

const phases = {
  ready: {
    label: 'Awaiting choice', title: 'Full index rebuild', text: 'Rebuild the full search index from the archive. It needs 24 minutes of uninterrupted time.',
    note: 'Smaller update available in 8 minutes', button: 'Choose full rebuild', apply: chooseFull,
  },
  full: {
    label: 'Plan fits', title: 'Full index rebuild', text: 'The full rebuild fits the original window. See what happens when maintenance has to finish earlier.',
    button: 'Shorten to 10 minutes', apply: shortenWindow,
  },
  ghost: {
    label: 'Ghost decision', title: 'Full index rebuild', text: 'The original plan depended on a longer window. The smaller update can refresh recent entries in 8 minutes.',
    button: 'Choose smaller update', apply: chooseUpdate,
  },
  update: {
    label: 'Plan fits', title: 'Smaller index update', text: 'Refresh recent entries now. The full index rebuild is deferred until a longer window opens.',
    button: 'Restore original branch', apply: restoreOriginal,
  },
  restored: {
    label: 'Restored', title: 'Full index rebuild', text: 'The original window and its decision are back together. Inspect the smaller update in branch history.',
  },
};

let state = initialState();
let inspected = null;
const byId = id => document.getElementById(id);
const choiceName = choice => choice === 'full' ? 'Full index rebuild' : 'Smaller index update';
const required = choice => choice === 'update' ? 8 : 24;
const activeBranch = () => state.phase === 'full' || state.phase === 'restored' ? 'original' : state.phase === 'update' ? 'alternative' : null;
const branchName = id => id === 'original' ? 'Original branch' : 'Alternative branch';

function drawDial() {
  const canvas = byId('dial');
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = 350, height = 252, cx = 175, cy = 136;
  const ratio = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const point = (angle, radius) => [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  function line(a, b, color, weight = 1) {
    context.beginPath();
    context.moveTo(...a);
    context.lineTo(...b);
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }
  function arc(radius, start, end, color, weight = 1) {
    context.beginPath();
    context.arc(cx, cy, radius, start, end);
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }
  const start = 0.75 * Math.PI, sweep = 1.5 * Math.PI;
  for (const radius of [68, 90, 106]) arc(radius, 0, 2 * Math.PI, '#6d6775', 0.55);
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    line(point(angle, 89), point(angle, i % 5 === 0 ? 83 : 86), '#988f9f', 0.7);
  }
  arc(99, start, start + sweep, '#5b5661', 6);
  const end = start + sweep * state.windowMinutes / 30;
  arc(99, start, end, '#d6bded', 6);
  for (let i = 0; i <= 30; i++) {
    const angle = start + sweep * i / 30;
    line(point(angle, 109), point(angle, i % 5 === 0 ? 117 : 112), '#afa5b6', i % 5 === 0 ? 1.25 : 0.6);
  }
  for (const n of [0, 10, 20, 30]) {
    const p = point(start + sweep * n / 30, 130);
    context.fillStyle = '#cec5d2';
    context.font = '11px Barlow, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(String(n), ...p);
  }
  const tip = point(end, 99);
  context.beginPath();
  context.arc(...tip, 5, 0, 2 * Math.PI);
  context.fillStyle = '#fff2d2';
  context.fill();
  line([cx - 4, cy + 95], [cx + 4, cy + 95], '#c1a5cc');
  line([cx, cy + 91], [cx, cy + 99], '#c1a5cc');
}

function renderHistory() {
  const history = byId('history');
  history.replaceChildren();
  byId('branch-count').textContent = state.history.length === 1 ? '1 saved branch' : state.history.length + ' saved branches';
  if (!state.history.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.innerHTML = '<span class="track-dot" aria-hidden="true"></span>Your first decision will appear here.';
    history.append(empty);
    return;
  }
  for (const entry of state.history) {
    const row = document.createElement('div');
    const open = inspected === entry.id;
    const active = activeBranch() === entry.id;
    row.className = 'history-entry' + (active ? ' active' : '');
    const button = document.createElement('button');
    button.className = 'history-row';
    button.id = 'inspect-' + entry.id;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-controls', 'detail-' + entry.id);
    button.innerHTML = '<span class="track-dot" aria-hidden="true"></span><span class="branch-name"></span><span class="branch-plan"></span><span class="branch-window"></span><span class="branch-state"></span><span class="expand" aria-hidden="true"></span>';
    button.querySelector('.branch-name').textContent = branchName(entry.id);
    button.querySelector('.branch-plan').textContent = choiceName(entry.choice);
    button.querySelector('.branch-window').textContent = entry.windowMinutes + '-minute window';
    button.querySelector('.branch-state').textContent = active ? 'Active' : 'Saved';
    button.querySelector('.expand').textContent = open ? '−' : '+';
    button.addEventListener('click', () => {
      inspected = open ? null : entry.id;
      renderHistory();
      byId('inspect-' + entry.id).focus({ preventScroll: true });
    });
    const detail = document.createElement('p');
    detail.id = 'detail-' + entry.id;
    detail.className = 'branch-detail';
    detail.hidden = !open;
    const duration = required(entry.choice);
    const deferred = entry.deferred.length ? 'Deferred work: ' + entry.deferred.join(', ') + '.' : 'No work deferred.';
    detail.textContent = duration + ' minutes needed, ' + entry.windowMinutes + ' available. ' + (entry.windowMinutes - duration) + ' minutes to spare. ' + deferred;
    row.append(button, detail);
    history.append(row);
  }
}

function render(announce = false) {
  const phase = phases[state.phase];
  document.body.dataset.phase = state.phase;
  byId('minutes').textContent = state.windowMinutes;
  const caption = state.windowMinutes === 30 ? 'Original maintenance window' : 'Shortened maintenance window';
  byId('dial-caption').textContent = caption;
  byId('window-description').textContent = caption + ' is ' + state.windowMinutes + ' minutes.';
  byId('phase-tag').textContent = phase.label;
  const need = required(state.choice);
  const spare = state.windowMinutes - need;
  const result = state.phase === 'ready' ? phase.note : spare < 0 ? need + ' minutes needed, ' + state.windowMinutes + ' available.' : spare + ' minutes to spare';
  const content = byId('decision-content');
  content.innerHTML = '<h2 id="plan-title" tabindex="-1"></h2><p class="explanation"></p><p class="result"></p>';
  byId('plan-title').textContent = phase.title;
  content.querySelector('.explanation').textContent = phase.text;
  content.querySelector('.result').textContent = result;
  if (phase.button) {
    const go = document.createElement('button');
    go.className = 'primary';
    go.innerHTML = '<span></span><span aria-hidden="true">→</span>';
    go.firstElementChild.textContent = phase.button;
    go.addEventListener('click', () => {
      state = phase.apply(state);
      inspected = null;
      render(true);
      byId('plan-title').focus({ preventScroll: true });
    });
    content.append(go);
  }
  const backup = byId('backup');
  backup.innerHTML = '<span class="backup-circle" aria-hidden="true">✓</span><span>Backup check</span><strong></strong>';
  backup.querySelector('strong').textContent = state.backupValid ? 'Completed · valid' : 'Unverified';
  byId('reset').hidden = state.phase === 'ready';
  renderHistory();
  drawDial();
  if (announce) {
    const sentence = result.endsWith('.') ? result : result + '.';
    byId('announcement').textContent = phase.label + '. ' + sentence + ' ' + caption + ', ' + state.windowMinutes + ' minutes.';
  }
}

byId('reset').addEventListener('click', () => {
  state = initialState();
  inspected = null;
  render(true);
  document.querySelector('.primary').focus();
});
render();
document.fonts.ready.then(drawDial);
