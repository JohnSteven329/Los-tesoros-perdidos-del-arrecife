import './style.css';
import config from '../../shared/settings.json';
import { icon } from './icons.js';
import { modes } from './laboratory.js';

const pictures = import.meta.glob('../../assets/miniaturas/*.png', { eager:true, query:'?url', import:'default' });
const byId = (id) => document.getElementById(id);
const button = action => document.querySelector(`[data-action="${action}"]`);
const picture = id => pictures['../../assets/miniaturas/' + id + '.png'];
const pad = n => String(Math.floor(n)).padStart(2, '0');
const duration = seconds => `${pad(seconds / 60)}:${pad(seconds % 60)}`;
const formatFps = value => value > 0 && Number.isFinite(value) ? Math.round(value) : '—';
const activated = value => value ? 'Sí' : 'No';

function pressed(action, value, title, symbol) {
  const btn = button(action);
  btn.setAttribute('aria-pressed', String(value));
  btn.setAttribute('aria-label', title);
  btn.title = title;
  if (symbol) btn.innerHTML = icon(symbol);
}

export function createUI(actions) {
  const list = byId('treasure-list'), dialog = byId('dialog');
  const notice = byId('notice'), frame = byId('viewport');
  const tools = byId('toolbox'), metrics = byId('metrics');
  const rows = new Map();
  let timer, previousState = '', fatal = false;
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  if (matchMedia('(pointer: coarse)').matches) {
    const gestures = [
      ['Un dedo', 'Girar cámara'], ['Pellizcar', 'Acercar y alejar'],
      ['Dos dedos', 'Desplazar cámara'], ['Un toque', 'Recoger tesoro']
    ];
    document.querySelectorAll('.controls li').forEach((item, i) => {
      item.querySelector('b').textContent = gestures[i][0];
      item.querySelector('small').textContent = gestures[i][1];
    });
    document.querySelector('.controls .keys').textContent = '↔';
  }
  for (const piece of config.treasures) {
    const { id, name } = piece;
    const item = document.createElement('li'), row = document.createElement('button');
    row.dataset.treasure = id;
    row.className = 'specimen';
    row.innerHTML = '<span class="thumb"><img alt=""></span><span><b></b><small>Por descubrir</small></span><span class="radio" aria-hidden="true"></span>';
    row.querySelector('img').src = picture(id);
    row.querySelector('b').textContent = name;
    row.addEventListener('click', () => entry(piece));
    item.append(row);
    list.append(item);
    rows.set(id, row);
  }
  for (const [code, { label }] of Object.entries(modes)) {
    const control = document.createElement('button');
    control.dataset.mode = code;
    control.setAttribute('aria-keyshortcuts', code);
    control.innerHTML = `<kbd>${code}</kbd> ${label}<span aria-hidden="true"></span>`;
    control.addEventListener('click', () => actions.mode(code));
    tools.append(control);
  }
  function openTools(show) {
    tools.hidden = !show;
    button('tools').setAttribute('aria-expanded', String(show));
    if (show) notice.hidden = true;
  }
  document.addEventListener('pointerdown', event => {
    if (!tools.hidden && !event.target.closest('#toolbox, [data-action="tools"]')) openTools(false);
  });
  function showNotice(text, duration = text === config.welcome ? 6500 : 3600) {
    clearTimeout(timer);
    notice.querySelector('span').textContent = text;
    notice.hidden = false;
    timer = setTimeout(() => { notice.hidden = true; }, duration);
  }
  function showDialog(html) {
    openTools(false);
    byId('dialog-content').innerHTML = html;
    // En pantalla completa, el diálogo debe pertenecer al subárbol visible.
    const parent = document.fullscreenElement ?? document.body;
    if (dialog.parentElement !== parent) parent.append(dialog);
    if (!dialog.open) dialog.showModal();
    else dialog.querySelector('[autofocus]')?.focus();
  }
  function entry(piece) {
    showDialog(`<div class="eyebrow gold">${icon('book')} CUADERNO DE CAMPO</div>
      <img class="entry-image" src="${picture(piece.id)}" alt="">
      <h2 id="dialog-title">${piece.name}</h2>
      <p>${piece.description}</p><blockquote>${piece.story}</blockquote>
      <button class="dialog-action" data-action="continue" autofocus>Volver al arrecife</button>`);
  }
  function guide() {
    showDialog(`<div class="eyebrow gold">${icon('book')} GUÍA DE CAMPO</div>
      <h2 id="dialog-title">Cómo explorar</h2>
      <p>Rodea las rocas y cambia el ángulo de la cámara hasta ver cada tesoro. Haz clic en la parte visible para registrarlo.</p>
      <dl>
        <dt><kbd>Arrastrar</kbd></dt><dd>Girar alrededor del arrecife</dd>
        <dt><kbd>Rueda</kbd></dt><dd>Acercar o alejar. En una pantalla táctil, usa dos dedos.</dd>
        <dt><kbd>W A S D</kbd></dt><dd>Desplazar la cámara</dd>
        <dt><kbd>C</kbd></dt><dd>Volver a la vista inicial y conservar los hallazgos</dd>
        <dt><kbd>P</kbd> <kbd>L</kbd></dt><dd>Pausar el agua y el reloj o cambiar la iluminación</dd>
        <dt><kbd>H</kbd> <kbd>T</kbd></dt><dd>Pedir una pista u ocultar el cronómetro</dd>
        <dt><kbd>M</kbd></dt><dd>Activar o silenciar el sonido</dd>
        <dt><kbd>F1</kbd> – <kbd>F6</kbd></dt><dd>Con el foco en la escena, alternar los controles del menú Modo técnico</dd>
        <dt><kbd>R</kbd></dt><dd>Reiniciar la búsqueda y la media de FPS</dd>
        <dt><kbd>Esc</kbd></dt><dd>Cerrar la guía o salir del visor ampliado</dd>
      </dl>
      <p>Abre las fichas de los tesoros recuperados en el cuaderno. Puedes seguir buscando en pausa.</p>
      <p class="credits">Pontificia Universidad Católica del Ecuador, sede Manabí<br>John Steven Lopez Velez y Samuel Andres Vega Mendoza<br>Docente · Ing. Victor Hugo Alonzo Palacios</p>
      <button class="dialog-action" data-action="continue" autofocus>Volver al arrecife</button>`);
  }
  function expanded() { return Boolean(document.fullscreenElement || frame.classList.contains('expanded')); }
  function updateExpand() {
    const button = document.querySelector('[data-action="expand"]');
    button.innerHTML = icon(expanded() ? 'shrink' : 'expand');
    button.title = expanded() ? 'Reducir visor' : 'Ampliar visor';
    button.setAttribute('aria-label', button.title);
  }
  async function expand() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (frame.classList.contains('expanded')) frame.classList.remove('expanded');
    else {
      try { await frame.requestFullscreen(); }
      catch { frame.classList.add('expanded'); }
    }
    updateExpand();
  }
  function escape() {
    if (dialog.open) { dialog.close(); return; }
    if (!tools.hidden) { openTools(false); button('tools').focus(); return; }
    if (expanded()) { void expand(); return; }
    guide();
  }
  document.addEventListener('fullscreenchange', updateExpand);
  document.addEventListener('click', e => {
    const action = e.target.closest?.('[data-action]')?.dataset.action;
    if (!action) return;
    switch (action) {
      case 'guide': guide(); break;
      case 'continue': dialog.close(); break;
      case 'explore': dialog.close(); actions.explore(); break;
      case 'expand': void expand(); break;
      case 'tools': openTools(tools.hidden); break;
      case 'dismiss':
        notice.hidden = true;
        byId('reef').focus({ preventScroll: true });
        break;
      case 'reset': actions.reset(); showNotice('Búsqueda reiniciada. Los cinco tesoros te esperan.'); break;
      case 'home': case 'pause': case 'light': case 'audio': case 'timer': case 'hint': actions[action](); break;
    }
  });
  return {
    update(game, meter, options, showTimer, audio) {
      const { found, paused, light } = game;
      byId('fps').textContent = formatFps(meter.fps);
      byId('avg').textContent = formatFps(meter.average);
      byId('timer').textContent = duration(game.elapsed);
      const state = [[...found], paused, light, ...Object.values(options), showTimer, audio].join('|');
      if (state === previousState) return;
      previousState = state;
      for (const control of tools.children) {
        const active = options[modes[control.dataset.mode].key];
        control.setAttribute('aria-pressed', String(active));
      }
      metrics.hidden = !options.stats;
      byId('timer').hidden = !showTimer;
      button('hint').hidden = game.complete;
      pressed('timer', showTimer, showTimer ? 'Ocultar cronómetro (T)' : 'Mostrar cronómetro (T)');
      pressed('audio', audio, audio ? 'Silenciar sonido (M)' : 'Activar sonido (M)', audio ? 'sound' : 'mute');
      for (const [id, row] of rows) {
        const yes = found.has(id);
        row.disabled = !yes;
        row.title = yes ? 'Abrir ficha' : 'Descubre esta pieza para abrir la ficha';
        row.classList.toggle('found', yes);
        row.querySelector('small').textContent = yes ? 'Encontrado' : 'Por descubrir';
        row.querySelector('.radio').innerHTML = yes ? icon('check') : '';
      }
      byId('count').textContent = found.size;
      byId('journal-note').textContent = found.size ? 'Toca una pieza recuperada para leer su historia.' : 'Encuentra un tesoro para abrir su ficha.';
      byId('view-progress').textContent = `${found.size} / ${rows.size}`;
      document.querySelectorAll('.segments i').forEach((el, i) => el.classList.toggle('found', i < found.size));
      byId('live-label').textContent = paused ? 'EN PAUSA' : game.complete ? 'EXPLORACIÓN LIBRE' : 'EN DIRECTO';
      pressed('pause', paused, paused ? 'Reanudar animaciones (P)' : 'Pausar animaciones (P)', paused ? 'play' : 'pause');
      pressed('light', Boolean(light), 'Cambiar iluminación (L)', light ? 'moon' : 'sun');
      byId('light-name').textContent = config.lights[light].name;
      byId('light-name').previousElementSibling.innerHTML = icon(light ? 'moon' : 'sun');
    },
    metrics(game, meter, world, rig, render, options) {
      const eye = rig.camera.position;
      const ms = meter.average ? (1000 / meter.average).toFixed(2) : '—';
      const submitted = options.wire ? `${render.lines} líneas` : `${render.triangles} triángulos`;
      metrics.innerHTML = `<b>Three.js · WebGL 2</b>
        <span>${formatFps(meter.fps)} FPS · Media ${formatFps(meter.average)} · ${ms} ms</span>
        <span>${world.meshes} mallas · ${world.triangles} triángulos</span>
        <span>Envío · ${submitted}</span>
        <span>XYZ · ${eye.toArray().map(v => v.toFixed(1)).join(' / ')}</span>
        <span>Distancia ${eye.distanceTo(rig.target).toFixed(1)} · ${config.lights[game.light].name}</span>
        <span>Texturas ${activated(options.texture)} · Malla ${activated(options.wire)}</span>
        <span>Luces ${activated(options.lighting)} · Puntual ${activated(options.cave)}</span>
        <span>Normales ${activated(options.normals)}${options.normals ? ' · XYZ → RGB' : ''}</span>`;
    },
    notify: showNotice,
    victory(game) {
      notice.hidden = true;
      showDialog(`<div class="eyebrow gold">${icon('check')} 5 / 5 TESOROS</div>
        <h2 id="dialog-title">Expedición completada</h2>
        <div class="collection">${config.treasures.map(piece => `<img src="${picture(piece.id)}" alt="${piece.name}">`).join('')}</div>
        <p>${config.victory}</p>
        <p class="summary">Tiempo ${duration(game.elapsed)} · Pistas utilizadas ${game.hintsUsed}</p>
        <div class="finish">
          <button class="dialog-action" data-action="explore" autofocus>Seguir explorando</button>
          <button class="secondary" data-action="reset">${icon('reset')} Reiniciar</button>
        </div>`);
    },
    reset() { if (dialog.open) dialog.close(); openTools(false); notice.hidden = true; },
    error(text) {
      fatal = true;
      notice.hidden = true;
      byId('render-error').textContent = text;
      byId('render-error').hidden = false;
      byId('live-label').textContent = 'SIN SEÑAL';
      document.querySelectorAll('#viewport button,.reset-btn').forEach(button => { button.disabled = true; });
    },
    blocked: () => fatal || dialog.open,
    escape,
  };
}
