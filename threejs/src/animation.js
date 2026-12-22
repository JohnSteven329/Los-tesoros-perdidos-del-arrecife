// Tiempo normalizado de apertura y de giro con velocidad nula en los extremos.
function ease(value) {
  const s = Math.max(0, Math.min(value, 1));
  return s * s * (3 - 2 * s);
}

// El perfil del suelo se muestrea en el generador. El cangrejo interpola
// altura y ángulos de apoyo con el mismo avance para no flotar sobre la arena.
function pose(poses, stride) {
  const p = (stride + 1) * .5 * (poses.length - 1);
  const k = Math.min(Math.floor(p), poses.length - 2);
  return poses[k] + (p - k) * (poses[k + 1] - poses[k]);
}

/** Three.js compone las matrices de los padres con las transformaciones locales. */
export function animateGroups(groups, game, cfg) {
  const t = game.time;
  // El recorte produce un breve descanso al llegar a cada extremo del recorrido.
  const step = Math.max(-1, Math.min(1, 1.24 * Math.sin(t * cfg.crabSpeed)));
  const stride = step * (1.5 - .5 * step * step);
  const moving = 1 - step * step;
  for (const [id, { object, spec }] of groups) {
    const [x, y, z] = spec.position;
    const phase = spec.phase ?? 0;
    const rotation = spec.rotation ?? [0, 0, 0];
    const scale = spec.scale ?? [1, 1, 1];
    switch (spec.type) {
      case 'fish': {
        const base = phase + t * cfg.fishSpeed;
        const angle = base + .14 * (Math.sin(base) - Math.sin(phase));
        const dx = cfg.fishX * (spec.range ?? 1), dz = cfg.fishZ;
        object.position.set(x + dx * Math.sin(angle), y + cfg.fishY * Math.sin(2 * angle), z + dz * Math.cos(angle));
        // Orientación tangente a la elipse, incluido el pequeño ascenso vertical.
        const vx = dx * Math.cos(angle), vz = -dz * Math.sin(angle);
        object.rotation.y = rotation[1] + Math.atan2(-vz, vx);
        object.rotation.z = Math.atan2(2 * cfg.fishY * Math.cos(2 * angle), Math.hypot(vx, vz));
        break;
      }
      case 'schoolFish':
        object.position.y = y + .065 * Math.sin(phase + t * 1.8);
        object.rotation.y = .13 * Math.sin(phase + t * 1.21);
        break;
      case 'tail':
        object.rotation.y = cfg.tailAngle * Math.sin(phase + t * cfg.tailSpeed * spec.rate);
        break;
      case 'fin':
        object.rotation.x = -spec.side * (.73 + .37 * Math.cos(phase + t * cfg.tailSpeed * spec.rate * .71));
        break;
      case 'crab':
        object.position.set(x + spec.range * stride, pose(spec.poses, stride), z);
        break;
      case 'leg':
      case 'knee': {
        const swing = Math.sin(phase + 15 * stride);
        const bend = spec.type === 'leg' ? .34 * Math.max(0, swing) : .16 * Math.cos(phase + 15 * stride);
        object.rotation.z = pose(spec.poses, stride) + spec.side * moving * bend;
        break;
      }
      case 'claw':
        object.rotation.z = spec.side * (.06 + .13 * Math.sin(3.5 * t + spec.side));
        break;
      case 'pincer':
        object.rotation.z = -spec.side * (.18 + .19 * Math.cos(3.3 * t + spec.side));
        break;
      case 'bubble': {
        const u = ((phase + t * cfg.bubbleSpeed) % cfg.bubbleHeight) / cfg.bubbleHeight;
        object.position.y = y + u * cfg.bubbleHeight;
        object.scale.fromArray(scale).multiplyScalar(1 + cfg.bubbleGrowth * u);
        break;
      }
      case 'plant': {
        // Una variación acotada de frecuencia conserva el retardo entre los segmentos.
        const wave = phase + t * cfg.plantSpeed + .16 * Math.sin(.59*t + phase) * Math.sin(.31*t);
        const bend = cfg.plantAngle * (spec.bend ?? 1);
        object.rotation.x = rotation[0] + bend * .33 * Math.cos(wave);
        object.rotation.z = rotation[2] + bend * Math.sin(wave);
        break;
      }
      case 'valve': {
        // La concha se entrecierra y deja la perla accesible incluso al pausar.
        const closing = .5 - .5 * Math.cos(t * cfg.shellSpeed);
        object.rotation.x = rotation[0] + .56 * closing * closing;
        break;
      }
      case 'lid': {
        const elapsed = game.discoveries.get(spec.parent) ?? 0;
        object.rotation.x = -1.84 * ease(elapsed / cfg.discoverySeconds / .32);
        break;
      }
      case 'treasure': {
        const elapsed = game.discoveries.get(id);
        const u = elapsed === undefined ? 0 : elapsed / cfg.discoverySeconds;
        const pulse = Math.sin(Math.PI * u);
        object.visible = !game.found.has(id) || elapsed !== undefined;
        object.position.y = y + cfg.discoveryLift * pulse;
        // Primero se abre la tapa. El interior se ve de frente antes del giro.
        const turn = id === 'chest' ? ease((u - .46) / .54) : u;
        object.rotation.y = rotation[1] + Math.PI * 2 * turn;
        object.scale.fromArray(scale).multiplyScalar(1 + cfg.discoveryGrowth * pulse);
        break;
      }
      case 'burst': {
        const elapsed = game.discoveries.get(spec.ref) ?? 0;
        const u = (elapsed / cfg.discoverySeconds - spec.delay) / (1 - spec.delay);
        object.visible = u > 0 && u < 1;
        if (!object.visible) break;
        const radius = .94 * u * (2 - u);
        object.position.set(x + radius * Math.cos(phase), y + .12 + 1.8 * u, z + radius * Math.sin(phase));
        object.rotation.y = phase + 2.6 * u;
        object.scale.setScalar(1.25 * Math.sin(Math.PI * u));
        break;
      }
    }
  }
}
