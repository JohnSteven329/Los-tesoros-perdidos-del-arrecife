"""Animación de grupos y articulaciones en coordenadas locales."""

import math

import numpy as np

from transforms import model


def ease(value):
    """Aceleración suave y reposo en ambos extremos."""
    s = max(0, min(value, 1))
    return s * s * (3 - 2 * s)


def pose(poses, stride):
    """Interpola altura y apoyo de las patas sobre el perfil de arena generado."""
    p = (stride + 1) * .5 * (len(poses) - 1)
    k = min(int(p), len(poses) - 2)
    return poses[k] + (p - k) * (poses[k + 1] - poses[k])


class AnimatedGroups:
    def __init__(self, groups, config):
        self.groups = groups
        self.config = config
        self.base = {}
        # El generador escribe primero el cuerpo y después sus articulaciones.
        for name, spec in groups.items():
            if "parent" in spec and spec["parent"] not in self.base:
                raise ValueError(f"Falta el grupo padre antes de {name}")
            self.base[name] = model(spec["position"], spec.get("rotation", (0, 0, 0)), spec.get("scale", (1, 1, 1)))

    def frame(self, game):
        matrices = {"": np.eye(4, dtype=np.float32)}
        t, c = game.water_time, self.config
        # Un breve descanso del cangrejo en los extremos de su recorrido.
        step = max(-1, min(1, 1.24 * math.sin(t * c["crabSpeed"])))
        stride = step * (1.5 - .5 * step * step)
        moving = 1 - step * step
        for name, group in self.groups.items():
            parent = group.get("parent")
            if parent and parent not in matrices:
                continue  # Ocultar también los hijos de un tesoro ya recogido.
            kind = group["type"]
            if kind == "treasure" and name not in game.found:
                matrices[name] = self.base[name]
                continue
            if kind == "burst" and group["ref"] not in game.found:
                continue
            phase = group.get("phase", 0)
            p = list(group["position"])
            r = list(group.get("rotation", (0, 0, 0)))
            s = group.get("scale", (1, 1, 1))
            if kind == "fish":
                base = phase + t * c["fishSpeed"]
                angle = base + .14 * (math.sin(base) - math.sin(phase))
                dx, dz = c["fishX"] * group.get("range", 1), c["fishZ"]
                p[0] += dx * math.sin(angle)
                p[1] += c["fishY"] * math.sin(2 * angle)
                p[2] += dz * math.cos(angle)
                # La derivada de la trayectoria determina el rumbo y la inclinación.
                vx, vz = dx * math.cos(angle), -dz * math.sin(angle)
                r[1] += math.atan2(-vz, vx)
                r[2] = math.atan2(2 * c["fishY"] * math.cos(2 * angle), math.hypot(vx, vz))
            elif kind == "schoolFish":
                p[1] += .065 * math.sin(phase + 1.8 * t)
                r[1] = .13 * math.sin(phase + 1.21 * t)
            elif kind == "tail":
                r[1] = c["tailAngle"] * math.sin(phase + t * c["tailSpeed"] * group["rate"])
            elif kind == "fin":
                r[0] = -group["side"] * (.73 + .37 * math.cos(phase + t * c["tailSpeed"] * group["rate"] * .71))
            elif kind == "crab":
                p[0] += group["range"] * stride
                p[1] = pose(group["poses"], stride)
            elif kind in ("leg", "knee"):
                swing = math.sin(phase + 15 * stride)
                bend = .34 * max(0, swing) if kind == "leg" else .16 * math.cos(phase + 15 * stride)
                r[2] = pose(group["poses"], stride) + group["side"] * moving * bend
            elif kind == "claw":
                r[2] = group["side"] * (.06 + .13 * math.sin(3.5 * t + group["side"]))
            elif kind == "pincer":
                r[2] = -group["side"] * (.18 + .19 * math.cos(3.3 * t + group["side"]))
            elif kind == "bubble":
                height = c["bubbleHeight"]
                progress = ((phase + t * c["bubbleSpeed"]) % height) / height
                p[1] += progress * height
                s = np.multiply(s, 1 + c["bubbleGrowth"] * progress)
            elif kind == "plant":
                # La modulación varía la frecuencia sin acumular desfase entre eslabones.
                wave = phase + t * c["plantSpeed"] + .16 * math.sin(.59*t + phase) * math.sin(.31*t)
                bend = c["plantAngle"] * group.get("bend", 1)
                r[0] += bend * .33 * math.cos(wave)
                r[2] += bend * math.sin(wave)
            elif kind == "valve":
                closing = .5 - .5 * math.cos(t * c["shellSpeed"])
                r[0] += .56 * closing * closing
            elif kind == "lid":
                elapsed = game.time - game.found.get(parent, game.time)
                r[0] = -1.84 * ease(elapsed / c["discoverySeconds"] / .32)
            elif kind == "treasure":
                u = (game.time - game.found[name]) / c["discoverySeconds"]
                if u >= 1:
                    continue
                pulse = math.sin(math.pi * u)
                p[1] += c["discoveryLift"] * pulse
                # Retrasar el giro para mostrar el interior del cofre de frente.
                turn = ease((u - .46) / .54) if name == "chest" else u
                r[1] += math.tau * turn
                s = np.multiply(s, 1 + c["discoveryGrowth"] * pulse)
            elif kind == "burst":
                elapsed = game.time - game.found[group["ref"]]
                u = (elapsed / c["discoverySeconds"] - group["delay"]) / (1 - group["delay"])
                if not 0 < u < 1:
                    continue
                radius = .94 * u * (2 - u)
                p[0] += radius * math.cos(phase)
                p[1] += .12 + 1.8 * u
                p[2] += radius * math.sin(phase)
                r[1] = phase + 2.6 * u
                s = [1.25 * math.sin(math.pi * u)] * 3
            local = model(p, r, s)
            matrices[name] = matrices[parent] @ local if parent else local
        return matrices
