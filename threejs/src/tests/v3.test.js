import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { animateGroups } from '../animation.js';
import { ReefCamera, bindControls } from '../camera.js';
import { SearchGame } from '../game.js';
import { defaults, instrumentMaterials, modes } from '../laboratory.js';
import { createWater } from '../water.js';
import { buildReef, pickTreasure } from '../world.js';

const cargar = nombre => JSON.parse(readFileSync(new URL(`../../../shared/${nombre}.json`, import.meta.url)));
const config = cargar('settings'), datos = cargar('reef');
const partida = () => new SearchGame(config.treasures, config.animation.discoverySeconds);

function escena() {
  const mundo = buildReef(datos);
  const juego = partida();
  function cuadro(delta = 0) {
    juego.advance(delta);
    animateGroups(mundo.groups, juego, config.animation);
    mundo.reef.updateMatrixWorld(true);
  }
  cuadro();
  return { mundo, juego, cuadro, objeto: id => mundo.groups.get(id).object };
}

test('las pistas se reparten entre pendientes y se reinician con la expedición', () => {
  const juego = partida();
  const [primera, ...resto] = config.treasures;
  assert.equal(juego.hint(), primera.hints[0]);
  juego.discover(primera.id);
  for (const nivel of [0, 1, 1]) {
    for (const pieza of resto) assert.equal(juego.hint(), pieza.hints[nivel]);
  }
  for (const pieza of resto) juego.discover(pieza.id);
  assert.equal(juego.hint(), null);
  assert.equal(juego.hintsUsed, 1 + 3 * resto.length);
  juego.reset();
  assert.equal(juego.hintsUsed, 0);
  assert.equal(juego.hint(), primera.hints[0]);
});

test('la pausa detiene el cronómetro y la exploración libre conserva el tiempo final', () => {
  const juego = partida();
  juego.advance(5);
  juego.paused = true;
  juego.advance(10);
  assert.equal(juego.elapsed, 5);
  juego.paused = false;
  juego.advance(2);
  for (const { id } of [...config.treasures].reverse()) juego.discover(id);
  juego.advance(juego.duration / 2);
  assert.equal(juego.takeVictory(), false);
  juego.advance(juego.duration / 2);
  assert.equal(juego.takeVictory(), true);
  const agua = juego.time;
  juego.advance(30);
  assert.equal(juego.time, agua + 30);
  assert.equal(juego.elapsed, 7);
  assert.equal(juego.takeVictory(), false);
  assert.equal(juego.found.size, 5);
  juego.reset();
  assert.equal(juego.elapsed, 0);
  assert.equal(juego.victoryShown, false);
});

test('las aletas, colas, patas y pinzas giran sobre pivotes locales de cuerpos en movimiento', () => {
  const { cuadro, objeto, juego } = escena();
  const articulaciones = [
    ['pez1', 'pez1Cola'], ['pez1', 'pez1Aleta1'], ['pez1', 'pez1Aleta-1'],
    ['alevin0', 'alevin0Cola'], ['alevin0', 'alevin0Aleta1'],
    ['cangrejo', 'pata-1_0'], ['pata-1_0', 'pata-1_0Rodilla'],
    ['cangrejo', 'pinza1'], ['pinza1', 'pinza1Dedo'],
  ];
  assert.equal(objeto('alevin0').parent, objeto('banco'));
  const inicio = articulaciones.map(([, id]) => objeto(id).quaternion.clone());
  const pez = objeto('pez1');
  cuadro(.29);
  const posicion = pez.position.clone();
  cuadro(.01);
  const frente = new THREE.Vector3(1, 0, 0).applyQuaternion(pez.quaternion);
  cuadro(.01);
  assert.ok(pez.position.clone().sub(posicion).normalize().dot(frente) > .999);
  for (const [i, [padre, id]] of articulaciones.entries()) {
    const pieza = objeto(id);
    assert.equal(pieza.parent, objeto(padre));
    const pivote = new THREE.Vector3(...datos.groups[id].position).applyMatrix4(objeto(padre).matrixWorld);
    assert.ok(pieza.getWorldPosition(new THREE.Vector3()).distanceTo(pivote) < 1e-6, id);
    assert.ok(pieza.quaternion.angleTo(inicio[i]) > .001, id);
  }
  juego.paused = true;
  const pausa = articulaciones.map(([, id]) => objeto(id).matrixWorld.clone());
  cuadro(3);
  articulaciones.forEach(([, id], i) => assert.ok(objeto(id).matrixWorld.equals(pausa[i]), id));
});

test('con la valva en su cierre máximo se puede recoger la perla en pausa en 9 × 9 píxeles', () => {
  const { juego, mundo, objeto, cuadro } = escena();
  const perla = objeto('pearl'), valva = objeto('valva');
  const abierta = valva.rotation.x;
  cuadro(Math.PI / config.animation.shellSpeed);
  assert.ok(valva.rotation.x > abierta);
  const cierre = valva.matrixWorld.clone();
  juego.paused = true;
  cuadro(3);
  assert.ok(valva.matrixWorld.equals(cierre));
  const rig = new ReefCamera(config.camera);
  const { camera } = rig;
  camera.aspect = 936 / 594;
  camera.updateProjectionMatrix();
  rig.pan(perla.position.x - rig.target.x, rig.target.z - perla.position.z);
  rig.dolly(Math.exp(-10 * config.camera.zoomFactor));
  const centro = perla.position.clone().project(camera);
  assert.ok(Math.abs(centro.z) < 1);
  const x = Math.floor((centro.x + 1) * 936 / 2) + .5;
  const y = Math.floor((centro.y + 1) * 594 / 2) + .5;
  const rayo = new THREE.Raycaster();
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const punto = { x: 2 * (x + i) / 936 - 1, y: 2 * (y + j) / 594 - 1 };
    assert.ok(Math.max(Math.abs(punto.x), Math.abs(punto.y)) < 1);
    rayo.setFromCamera(punto, camera);
    assert.equal(pickTreasure(rayo, mundo), 'pearl', `Desplazamiento (${i}, ${j})`);
  }
  assert.ok(juego.discover(pickTreasure(rayo, mundo)));
  cuadro(juego.duration);
  assert.notEqual(pickTreasure(rayo, mundo), 'pearl');
  juego.reset();
  cuadro();
  assert.equal(valva.rotation.x, abierta);
  assert.equal(pickTreasure(rayo, mundo), 'pearl');
});

test('el cofre abre antes del giro y sus efectos terminan incluso en pausa', () => {
  const { juego, mundo, objeto, cuadro } = escena();
  const cofre = objeto('chest'), tapa = objeto('tapa');
  const escenaMarina = new THREE.Scene(), camara = new ReefCamera(config.camera).camera;
  const agua = createWater(escenaMarina, 1);
  const destello = escenaMarina.children.find(luz => luz.isPointLight && luz.intensity === 0);
  const destellos = [...mundo.groups.values()].filter(({ spec }) => spec.type === 'burst');
  const activos = () => destellos.filter(({ object }) => object.visible);
  const orientacion = cofre.rotation.y;
  assert.equal(activos().length, 0);
  assert.equal(tapa.parent, cofre);
  assert.ok(tapa.children.length && tapa.children.every(malla => malla.userData.treasure === 'chest'));
  juego.paused = true;
  assert.ok(juego.discover('chest'));
  cuadro(.4 * juego.duration);
  agua.update(juego, camara, mundo.groups);
  assert.ok(destello.intensity > 0 && destello.position.distanceTo(cofre.position) < 1);
  assert.equal(cofre.rotation.y, orientacion);
  assert.ok(tapa.rotation.x < -Math.PI / 2);
  assert.deepEqual(tapa.position.toArray(), datos.groups.tapa.position);
  assert.ok(activos().length > 0);
  for (const { object, spec } of activos()) {
    assert.equal(spec.ref, 'chest');
    assert.ok(object.children.every(malla => !mundo.solids.includes(malla)));
  }
  cuadro(.3 * juego.duration);
  assert.notEqual(cofre.rotation.y, orientacion);
  cuadro(.4 * juego.duration);
  agua.update(juego, camara, mundo.groups);
  assert.equal(destello.intensity, 0);
  assert.equal(cofre.visible, false);
  assert.equal(activos().length, 0);
  juego.reset();
  cuadro();
  assert.equal(cofre.visible, true);
  assert.equal(cofre.rotation.y, orientacion);
  assert.ok(tapa.rotation.x === 0);
  assert.equal(activos().length, 0);
});

test('F4 aísla la luz de la cueva y los materiales recuperan el estado inicial', () => {
  const escenaMarina = new THREE.Scene();
  const agua = createWater(escenaMarina, 1);
  const material = new THREE.MeshStandardMaterial();
  const laboratorio = instrumentMaterials([material]);
  const shader = { ...THREE.ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader);
  const { showMap, showLight, showNormals } = shader.uniforms;
  const estado = () => [material.wireframe, showMap.value, showLight.value, showNormals.value];
  const opciones = defaults();
  function aplicar() {
    agua.setLight(config.lights[1], 1, opciones);
    laboratorio.apply(opciones, 1);
  }
  function alternar(tecla) {
    const { key } = modes[tecla];
    opciones[key] = !opciones[key];
    aplicar();
  }
  aplicar();
  const cueva = escenaMarina.children.find(luz => luz.isPointLight && luz.intensity > 0);
  const otras = escenaMarina.children.filter(luz => luz.isAmbientLight || luz.isDirectionalLight);
  const intensidades = otras.map(luz => luz.intensity);
  assert.deepEqual(estado(), [false, true, true, false]);
  alternar('F4');
  assert.equal(cueva.intensity, 0);
  assert.deepEqual(otras.map(luz => luz.intensity), intensidades);
  for (const tecla of ['F1', 'F2', 'F3', 'F6']) alternar(tecla);
  assert.deepEqual(estado(), [true, false, false, true]);
  for (const tecla of ['F1', 'F2', 'F3', 'F4', 'F6']) alternar(tecla);
  assert.deepEqual(estado(), [false, true, true, false]);
  assert.equal(cueva.intensity, config.lights[1].pointIntensity);
});

test('una pinza no recoge piezas y F1–F6 solo se capturan con el foco en el visor', t => {
  // Eventos de Node para probar los controles sin navegador ni contexto WebGL.
  globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const visor = Object.assign(new EventTarget(), {
    clientHeight: 594, setPointerCapture() {},
    focus() { document.activeElement = visor; },
    parentElement: { contains: elemento => elemento === visor },
  });
  const rig = new ReefCamera(config.camera);
  const teclas = [], clics = [];
  bindControls(visor, rig, {
    blocked: () => false, mode: tecla => teclas.push(tecla), pick: (x, y) => clics.push([x, y]),
  });
  function tecla(code, extras = {}) {
    const evento = Object.assign(new Event('keydown', { cancelable: true }), { code, ...extras });
    window.dispatchEvent(evento);
    return evento.defaultPrevented;
  }
  function dedo(tipo, pointerId, clientX) {
    visor.dispatchEvent(Object.assign(new Event('pointer' + tipo), { button: 0, pointerId, clientX, clientY: 100 }));
  }
  assert.ok(!tecla('F1') && !tecla('F5'));
  dedo('down', 1, 100);
  dedo('down', 2, 200);
  dedo('move', 2, 300);
  dedo('up', 2, 300);
  dedo('up', 1, 100);
  assert.ok(rig.distance < config.camera.distance);
  assert.notEqual(rig.target.x, config.camera.target[0]);
  assert.deepEqual(clics, []);
  dedo('down', 3, 150);
  dedo('up', 3, 150);
  assert.deepEqual(clics, [[150, 100]]);
  assert.ok(!tecla('F4', { altKey: true }) && !tecla('KeyR', { ctrlKey: true }));
  const atajos = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
  for (const codigo of atajos) assert.ok(tecla(codigo));
  assert.deepEqual(teclas, atajos);
});
