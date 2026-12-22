"""Prueba integrada con el búfer de profundidad y las mallas de la partida."""

import math

import numpy as np


def click_center(mask, code, view, margin=4):
    """Busca un cuadrado continuo de 9 × 9 píxeles por defecto a 594 px de alto."""
    rows, cols = np.nonzero(mask == code)
    if not rows.size:
        return None
    y, x = rows.min(), cols.min()
    crop = mask[y:rows.max() + 1, x:cols.max() + 1] == code
    margin = max(1, round(view.height * margin / 594))
    side = margin * 2 + 1
    if min(crop.shape) < side:
        return None
    windows = np.lib.stride_tricks.sliding_window_view(crop, (side, side))
    centers = np.argwhere(windows.all(axis=(-2, -1)))
    if not centers.size:
        return None
    row, col = centers[len(centers) // 2] + margin
    # OpenGL cuenta las filas desde abajo y pygame desde arriba.
    return view.x + int(x + col), view.bottom - 1 - int(y + row)


def verify(pygame, gl, camera, game, groups, renderer, hud, capture):
    size, view = hud.size, hud.view
    viewport = (view.x, size[1] - view.bottom, view.width, view.height)

    def pixels(rect):
        raw = gl.glReadPixels(*rect, gl.GL_RGBA, gl.GL_UNSIGNED_BYTE)
        return np.frombuffer(raw, dtype=np.uint8).reshape(rect[3], rect[2], 4)

    def mask(only_treasures=False):
        renderer.draw(view, size[1], camera, groups.frame(game), game,
                      picking=True, treasures_only=only_treasures)
        return pixels(viewport)[:, :, 0]

    print("OpenGL", gl.glGetString(gl.GL_VERSION).decode(), "·", gl.glGetString(gl.GL_RENDERER).decode())
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    day = pixels(viewport)
    if day[:, :, :3].std(axis=(0, 1)).max() < 5:
        raise RuntimeError("El primer fotograma carece de variación de color.")
    renderer.overlay(hud.render(game), size)
    if capture:
        frame = pixels((0, 0, *size))
        image = pygame.image.frombytes(frame[::-1].tobytes(), size, "RGBA")
        pygame.image.save(image, capture)
    game.light = 1
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    if np.array_equal(day, pixels(viewport)):
        raise RuntimeError("El cambio de iluminación no modifica la imagen.")
    game.light = 0
    game.advance(.5)
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    animated = pixels(viewport)
    if np.array_equal(day, animated):
        raise RuntimeError("La imagen no cambia con el paso del tiempo.")
    game.paused = True
    game.advance(.5)
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    if not np.array_equal(animated, pixels(viewport)):
        raise RuntimeError("La imagen de la escena varía al pausar las animaciones.")
    game.reset()
    for mode in ("f1", "f2", "f3", "f4", "f6"):
        game.tech.add(mode)
        renderer.draw(view, size[1], camera, groups.frame(game), game)
        if np.array_equal(day, pixels(viewport)):
            raise RuntimeError(f"{mode.upper()} no modifica el renderizado.")
        game.tech.clear()
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    if not np.array_equal(day, pixels(viewport)):
        raise RuntimeError("Los modos técnicos no restauraron el fotograma.")

    # Las piezas están en el encuadre y solo los sólidos impiden seleccionarlas.
    visible, bare = mask(), mask(True)
    for key in ("key", "chest"):
        code = renderer.treasure_ids[key]
        point = click_center(bare, code, view, margin=2)
        if point is None or np.any(visible == code):
            raise RuntimeError(f"{game.names[key]} debe quedar en el encuadre inicial detrás de un sólido.")
        hit = renderer.select(point, view, size[1], camera, groups.frame(game), game)
        if hit is not None or game.discover(hit) or game.found:
            raise RuntimeError(f"Un clic a través de un sólido permitió recoger {game.names[key]}.")

    camera.orbit(105, 25)
    if np.any(mask() == renderer.treasure_ids["key"]):
        raise RuntimeError("El giro corto de la segunda versión vuelve a revelar la llave.")
    # Barrido de cámara en el visor de referencia. Comprobar la máscara completa
    # solo si aparecen los cinco ID mantiene rápida la prueba de regresión.
    if view.size == (936, 594):
        sampled, maximum = 0, 0
        for x, z in [(0, 0), (3, 0), (-3, -2), (1, 4)]:
            for distance in (10, 18, 25):
                for pitch in (.18, .48, .9):
                    for angle in range(-180, 180, 20):
                        camera.target[0], camera.target[2] = x, z
                        camera.distance, camera.pitch, camera.yaw = distance, pitch, math.radians(angle)
                        ids = mask()
                        counts = np.bincount(ids.ravel(), minlength=6)
                        maximum = max(maximum, np.count_nonzero(counts[1:]))
                        if min(counts[1:]) >= 81 and all(click_center(ids, k, view) for k in range(1, 6)):
                            raise RuntimeError(f"Cinco piezas accesibles desde {camera.eye}, objetivo {camera.target}.")
                        sampled += 1
        print(f"{sampled} encuadres sin cinco zonas de 9x9 simultáneas. Máximo de ID visibles: {maximum}.")
    camera.reset()

    def explore(key, code):
        camera.reset()
        if key == "compass":
            return click_center(visible, code, view)
        x, _, z = groups.groups[key]["position"]
        right, forward = x - camera.target[0], camera.target[2] - z
        camera.pan(right, forward, math.hypot(right, forward) / camera.config["panSpeed"])
        camera.zoom(10)
        speed = camera.config["rotateSpeed"]
        for pitch in (.25, .6, .9):
            for yaw in (0, -.55, .55, -1, 1, 1.5):
                camera.orbit((camera.yaw - yaw) / speed, (pitch - camera.pitch) / speed)
                point = click_center(mask(), code, view)
                if point:
                    return point
        return None

    # Con la valva en su punto más bajo se debe poder recoger la perla incluso en pausa.
    game.advance(math.pi / game.settings["animation"]["shellSpeed"])
    game.paused = True
    pearl = explore("pearl", renderer.treasure_ids["pearl"])
    if pearl is None or renderer.select(pearl, view, size[1], camera, groups.frame(game), game) != "pearl":
        raise RuntimeError("La valva impide seleccionar la perla al cerrarse.")
    game.reset()
    camera.reset()
    for key, code in renderer.treasure_ids.items():
        point = explore(key, code)
        if point is None:
            raise RuntimeError(f"No se encontró una zona de clic cómoda para {game.names[key]}.")
        hit = renderer.select(point, view, size[1], camera, groups.frame(game), game)
        if hit != key or not game.discover(hit) or game.discover(hit):
            raise RuntimeError(f"Error de selección o registro para {game.names[key]}.")
        game.advance(game.settings["animation"]["discoverySeconds"] + .01)
    if not game.won:
        raise RuntimeError(f"Tesoros sin seleccionar en el recorrido: {set(game.names) - set(game.found)}")
    if not game.show_victory or set(game.names) & groups.frame(game).keys():
        raise RuntimeError("Falló la transición a victoria.")
    renderer.draw(view, size[1], camera, groups.frame(game), game)
    renderer.overlay(hud.render(game), size)
    game.reset()
    camera.reset()
    if game.found or not set(game.names).issubset(groups.frame(game)):
        raise RuntimeError("El reinicio no recuperó todos los tesoros.")
    if gl.glGetError() != gl.GL_NO_ERROR:
        raise RuntimeError("OpenGL devolvió un error al terminar.")
    print(f"Verificados {view.width}×{view.height} píxeles, dos luces, movimiento, pausa, 5/5 selecciones, "
          "llave y cofre ocultos al inicio, rechazo de duplicados, victoria y reinicio.")
