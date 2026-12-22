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
            for yaw in (0, -.55, .55, -1, 1):
                camera.orbit((camera.yaw - yaw) / speed, (pitch - camera.pitch) / speed)
                point = click_center(mask(), code, view)
                if point:
                    return point
        return None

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
