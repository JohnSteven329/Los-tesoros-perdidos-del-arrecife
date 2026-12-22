import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { buildReef, pickTreasure } from '../world.js';
import { ReefCamera } from '../camera.js';
import { SearchGame } from '../game.js';
import { animateGroups } from '../animation.js';

const viewport = { width: 936, height: 594 };

function loadShared(name) {
  return JSON.parse(readFileSync(new URL(`../../../shared/${name}.json`, import.meta.url)));
}

function createCamera(config) {
  const rig = new ReefCamera(config);
  rig.camera.aspect = viewport.width / viewport.height;
  rig.camera.updateProjectionMatrix();
  return rig;
}

// Las muestras se derivan de la geometría para no fijar coordenadas de pantalla.
function samples(group) {
  const points = [];
  const vertex = new THREE.Vector3();
  group.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry;
    points.push(geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    const index = geometry.index, attribute = geometry.getAttribute('position');
    const stride = 3 * Math.max(1, Math.floor(index.count / (3 * 12)));
    for (let i = 0; i < index.count; i += stride) {
      const point = new THREE.Vector3();
      for (let j = i; j < i + 3; j++) point.add(vertex.fromBufferAttribute(attribute, index.getX(j)));
      points.push(point.divideScalar(3).applyMatrix4(mesh.matrixWorld));
    }
  });
  return points;
}

test('la llave y el cofre están detrás de sólidos fijos al empezar', () => {
  const config = loadShared('settings');
  const game = new SearchGame(config.treasures, config.animation.discoverySeconds);
  const world = buildReef(loadShared('reef'));
  animateGroups(world.groups, game, config.animation);
  world.reef.updateMatrixWorld(true);
  const { camera } = createCamera(config.camera);
  const ray = new THREE.Raycaster();
  const scenery = world.solids.filter(mesh => mesh.parent === world.reef);
  for (const id of ['key', 'chest']) {
    const name = game.names.get(id);
    const group = world.groups.get(id).object;
    let blocked = 0;
    for (const point of samples(group)) {
      const screen = point.project(camera);
      assert.ok(Math.max(Math.abs(screen.x), Math.abs(screen.y), Math.abs(screen.z)) < 1,
        `${name} quedó fuera del encuadre inicial`);
      ray.setFromCamera(screen, camera);
      const [piece] = ray.intersectObject(group, true);
      if (!piece) continue;
      const [cover] = ray.intersectObjects(scenery, false);
      assert.ok(cover && cover.distance < piece.distance, `Se ve ${name} desde la cámara inicial`);
      if (!blocked) {
        const hit = pickTreasure(ray, world);
        assert.equal(hit, null, `Un clic atravesó el sólido delante de ${name}`);
        assert.equal(game.discover(hit), false);
        assert.equal(game.found.size, 0);
      }
      blocked++;
    }
    assert.ok(blocked > 0, `Falta la geometría de ${name} en la proyección inicial`);
  }
});

test('regresión v2: el arrastre de 105 × 25 no revela la llave bajo la cubierta', () => {
  const cfg = loadShared('settings');
  const world = buildReef(loadShared('reef'));
  const game = new SearchGame(cfg.treasures, cfg.animation.discoverySeconds);
  animateGroups(world.groups, game, cfg.animation);
  world.reef.updateMatrixWorld(true);
  const rig = createCamera(cfg.camera);
  rig.rotate(105, 25);
  const ray = new THREE.Raycaster();
  const points = samples(world.groups.get('key').object);
  assert.ok(points.length > 0);
  for (const point of points) {
    ray.setFromCamera(point.project(rig.camera), rig.camera);
    assert.notEqual(pickTreasure(ray, world), 'key');
  }
});

function findAccessibleClick(id, world, rig) {
  const ray = new THREE.Raycaster();
  const group = world.groups.get(id).object;
  const points = samples(group);
  const camera = rig.camera;
  // Probar primero el centro y los extremos, luego completar los 9 × 9 píxeles.
  const offsets = [0, -4, 4, -3, -2, -1, 1, 2, 3];
  function findClick() {
    for (const point of points) {
      const projected = point.clone().project(camera);
      if (Math.abs(projected.z) >= 1) continue;
      const centerX = Math.floor((projected.x + 1) * viewport.width / 2) + .5;
      const centerY = Math.floor((projected.y + 1) * viewport.height / 2) + .5;
      const clear = offsets.every(dy => offsets.every(dx => {
        const x = 2 * (centerX + dx) / viewport.width - 1;
        const y = 2 * (centerY + dy) / viewport.height - 1;
        if (Math.abs(x) >= 1 || Math.abs(y) >= 1) return false;
        ray.setFromCamera({ x, y }, camera);
        return pickTreasure(ray, world) === id;
      }));
      if (clear) return true;
    }
    return false;
  }
  rig.reset();
  if (id === 'compass') return findClick();
  // Los puntos de observación se obtienen usando sólo los mismos movimientos que en el juego.
  rig.pan(group.position.x - rig.target.x, rig.target.z - group.position.z);
  rig.dolly(Math.exp(-10 * rig.config.zoomFactor));
  const speed = rig.config.rotateSpeed;
  for (const pitch of [.25, .6, .9]) {
    for (const yaw of [0, -.55, .55, -1, 1, 1.5]) {
      rig.rotate((rig.yaw - yaw) / speed, (pitch - rig.pitch) / speed);
      if (findClick()) return true;
    }
  }
  return false;
}

test('brújula al inicio y cinco zonas de clic amplias en el arrecife real', (t) => {
  const config = loadShared('settings');
  const world = buildReef(loadShared('reef'));
  const rig = createCamera(config.camera);
  const game = new SearchGame(config.treasures, config.animation.discoverySeconds);
  for (const { id, name } of config.treasures) {
    animateGroups(world.groups, game, config.animation);
    world.reef.updateMatrixWorld(true);
    assert.ok(findAccessibleClick(id, world, rig), `Falta una zona de clic cómoda para ${name}`);
    assert.ok(game.discover(id));
    t.diagnostic(`Clic en ${name} desde (${rig.camera.position.toArray().map(v => v.toFixed(1)).join(', ')}).`);
    game.advance(game.duration);
  }
  assert.ok(game.takeVictory());
});
