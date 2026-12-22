"""Cuaderno y controles de la expedición, compuestos sobre OpenGL como textura RGBA."""

import math
import os
from pathlib import Path

import pygame

from game import MODES, clock_text
from scene import ROOT


INK = (9, 23, 29)
PANEL = (16, 37, 43)
TILE = (26, 51, 57)
MINT = (150, 237, 211)
WHITE = (240, 246, 237)
MUTED = (163, 191, 196)
BRASS = (244, 198, 119)
EDGE = (49, 77, 82)


class Hud:
    def __init__(self):
        self.fonts = {}
        self.pictures = {}
        for name in ("compass", "key", "chest", "pearl", "coin"):
            picture = pygame.image.load(str(ROOT / "assets" / "miniaturas" / f"{name}.png"))
            for size in (28, 36, 52):
                self.pictures[name, size] = pygame.transform.smoothscale(picture, (size, size))
        self.buttons = {}
        self.stats = {}

    def layout(self, size):
        w, h = size
        self.size = size
        self.compact = w < 830 or h < 560
        margin = 12 if self.compact else 24
        top = 78 if self.compact else 106
        side = min(272, max(244, round(w * .225)))
        if self.compact:
            self.view = pygame.Rect(margin, top, max(1, w - 2*margin), max(1, h - top - 100))
            self.panel = pygame.Rect(margin, self.view.bottom + 6, self.view.w, 78)
        else:
            self.view = pygame.Rect(margin, top, w - 3*margin - side, h - top - 60)
            self.panel = pygame.Rect(self.view.right + margin, top, side, self.view.height)
        self.last_state = None

    def font(self, size, style):
        key = (size, style)
        if key not in self.fonts:
            names = {"display": "arialnb", "italic": "arialnbi", "mono": "consola",
                     "bold": "segoeuib", "sans": "segoeui"}
            path = Path(os.getenv("WINDIR", "")) / "Fonts" / (names[style] + ".ttf")
            if path.is_file():
                self.fonts[key] = pygame.font.Font(str(path), size)
            else:
                family = "DejaVu Sans Mono" if style == "mono" else "DejaVu Sans Condensed,Arial"
                self.fonts[key] = pygame.font.SysFont(family, size, style in ("bold", "display", "italic"),
                                                      style == "italic")
        return self.fonts[key]

    def label(self, text, x, y, size=15, color=WHITE, style="sans", align="midleft"):
        image = self.font(size, style).render(text, True, color)
        r = image.get_rect(**{align: (x, y)})
        self.surface.blit(image, r)
        return r

    def lines(self, text, width, size):
        font = self.font(size, "sans")
        lines = [""]
        for word in text.split():
            candidate = f"{lines[-1]} {word}".strip()
            if font.size(candidate)[0] > width:
                lines.append(word)
            else:
                lines[-1] = candidate
        return lines

    def picture(self, name, x, y, size):
        image = self.pictures[name, size]
        self.surface.blit(image, image.get_rect(center=(x, y)))

    def card(self, rect, color=PANEL, border=EDGE, radius=7):
        pygame.draw.rect(self.surface, color, rect, border_radius=radius)
        pygame.draw.rect(self.surface, border, rect, 1, border_radius=radius)

    def button(self, key, text, r, active=False, shortcut=None, size=14):
        self.buttons[key] = r
        self.card(r, TILE if active else PANEL, MINT if active else EDGE, 5)
        if shortcut:
            self.label(shortcut, r.x+10, r.centery, size, MINT, "mono")
            self.label(text, r.x+24, r.centery-1, size, WHITE, "bold")
        else:
            self.label(text, r.centerx, r.centery-1, size, MINT if active else WHITE, "bold", "center")

    def header(self, game):
        x, right = self.view.left, self.panel.right
        y = 20 if self.compact else 25
        # Rosa de los vientos y aguja bicolor.
        cx = x + 14
        pygame.draw.circle(self.surface, MINT, (cx, y), 13, 1)
        for dx, dy in ((0, 1), (0, -1), (-1, 0), (1, 0)):
            pygame.draw.line(self.surface, MINT, (cx+11*dx, y+11*dy), (cx+15*dx, y+15*dy))
        for sign, tone in [(1, MINT), (-1, BRASS)]:
            pygame.draw.polygon(self.surface, tone, [(cx+6*sign, y-9*sign), (cx+3, y+2), (cx-3, y-2)])
        self.label("MAR ABIERTO", x+39, y, 20, WHITE, "display")
        fps = game.fps
        text = f"{fps.current:.0f} FPS  ·  Media {fps.average:.0f}" if fps.current else "— FPS  ·  Media —"
        self.label(text, right, y, 13, MINT, "mono", "midright")
        self.label(game.settings["lights"][game.light]["name"], right-157, y, 14, BRASS, "bold", "midright")
        clock = clock_text(game.elapsed) if game.clock_visible else "Reloj"
        self.button("clock", clock, pygame.Rect(right-329, y-13, 82, 26), False, "T", 13)
        if self.compact:
            if game.paused and self.size[0] > 600:
                self.label("EN PAUSA", right-348, y, 13, MINT, "mono", "midright")
            return
        pygame.draw.line(self.surface, EDGE, (x, 49), (right, 49))
        a = self.label("Los tesoros perdidos", x, 76, 36, WHITE, "display")
        title = self.label(" del arrecife", a.right, 76, 36, MINT, "italic")
        status = "EN PAUSA" if game.paused else "EXPLORACIÓN LIBRE" if game.exploring else "EN DIRECTO"
        if game.tech:
            status = "  ·  ".join(MODES[k] for k in sorted(game.tech))
            if self.font(14, "mono").size(status)[0] > right - title.right - 45:
                status = "   ".join(sorted(game.tech)).upper()
        mark = self.label(status, right, 77, 14, MINT, "mono", "midright")
        pygame.draw.circle(self.surface, MINT, (mark.left-12, 77), 3)

    def controls(self, game):
        y = 39 if self.compact else self.view.bottom + 12
        x, right = self.view.left, self.panel.right
        small = self.size[0] < 980
        size = 13 if small else 14
        gap = 6 if small else 10
        actions = [
            ("pause", "P", "Seguir" if game.paused else "Pausa", game.paused),
            ("light", "L", "Luz" if small else "Cambiar luz", game.light == 1),
            ("home", "C", "Centro" if small else "Centrar cámara", False),
            ("reset", "R", "Inicio" if small else "Reiniciar", False),
            ("hint", "H", "Pista" if small else "Pedir pista", False),
            ("sound", "M", "Audio" if small else "Sonido", game.sound),
            ("tech", None, "Gráficos" if small else "Laboratorio   F1 – F6", game.tech),
        ]
        for key, shortcut, text, active in actions:
            if key == "hint" and game.won:
                continue
            width = self.font(size, "bold").size(text)[0] + (34 if shortcut else 22)
            self.button(key, text, pygame.Rect(x, y, width, 31), active, shortcut, size)
            x += width + gap
        if x + 70 < right:
            self.label("Esc  Salir", right, y+15, 13, MUTED, "mono", "midright")

    def collection(self, game):
        r, surf = self.panel, self.surface
        self.card(r)
        count = f"{len(game.found)} / {len(game.names)}"
        if self.compact:
            self.label("Cuaderno de campo", r.x+14, r.y+13, 14, WHITE, "bold")
            self.label(count, r.right-15, r.y+14, 15, MINT, "mono", "midright")
            row = r.w // len(game.names)
        else:
            x, right = r.x+17, r.right-17
            self.label("REGISTRO DE HALLAZGOS", x, r.y+23, 12, BRASS, "mono")
            self.label("Cuaderno de campo", x, r.y+52, 26, WHITE, "display")
            self.label("Tesoros encontrados", x, r.y+86, 14, MUTED)
            self.label(count, right, r.y+86, 17, MINT, "mono", "midright")
            step = (r.w-29) // len(game.names)
            for i in range(len(game.names)):
                tone = MINT if i < len(game.found) else EDGE
                pygame.draw.rect(surf, tone, (x+i*step, r.y+102, step-5, 4), border_radius=2)
            row = min(83, max(51, (r.h-265)//5))
        for i, (key, name) in enumerate(game.names.items()):
            found = key in game.found
            if self.compact:
                area = pygame.Rect(r.x+i*row, r.y+25, row, 53)
                self.picture(key, area.centerx, area.y+14, 28)
                self.label(name.split()[0], area.centerx, area.y+40, 13, MINT if found else MUTED,
                           "bold" if found else "sans", "center")
                cx, cy = area.centerx+23, area.y+14
            else:
                area = pygame.Rect(x, r.y+121+i*row, right-x, row)
                cx, cy = right-9, area.centery
                self.card(pygame.Rect(x, cy-20, 42, 40), TILE, MINT if found else EDGE, 6)
                self.picture(key, x+21, cy, 36)
                self.label(name, x+53, cy-10, 15, WHITE, "bold")
                self.label("Leer ficha  ›" if found else "Por descubrir", x+53, cy+11, 13, MINT if found else MUTED)
                pygame.draw.line(surf, EDGE, area.bottomleft, area.bottomright)
                if not found:
                    pygame.draw.circle(surf, EDGE, (cx, cy), 7, 1)
            if found:
                self.buttons["entry:"+key] = area
                pygame.draw.circle(surf, MINT, (cx, cy), 7)
                pygame.draw.lines(surf, INK, False, [(cx-4,cy), (cx-1,cy+3), (cx+4,cy-3)], 2)
        if not self.compact and area.bottom + 133 < r.bottom:
            self.label("CONTROLES DE INMERSIÓN", x, area.bottom+22, 12, BRASS, "mono")
            for i, (keys, action) in enumerate([("Arrastrar", "Girar la cámara"), ("Rueda", "Acercar o alejar"),
                                                 ("W A S D", "Desplazarse"), ("Clic", "Recoger tesoro")]):
                y = area.bottom + 46 + i * 23
                self.label(keys, x, y, 14, MINT, "mono")
                self.label(action, x+92, y, 14, MUTED)

    def set_stats(self, renderer, camera):
        self.stats = {
            "Mallas": renderer.mesh_count, "Triángulos": renderer.triangles,
            "Enviados a GL": renderer.submitted, "Distancia": f"{math.dist(camera.eye, camera.target):.2f}",
            "XYZ": "  ".join(f"{v:.1f}" for v in camera.eye),
        }

    def metrics(self, game):
        fps = game.fps
        rows = [
            f"PyOpenGL   {fps.current:.0f} FPS   Media {fps.average:.0f}",
            f"Tiempo medio    {1000/fps.average:.2f} ms" if fps.average else "Tiempo medio    —",
            *(f"{k:<14}{v}" for k, v in self.stats.items()),
            game.settings["lights"][game.light]["name"] + ("   Cueva no" if "f4" in game.tech else "   Cueva sí"),
            "Malla " + ("sí" if "f1" in game.tech else "no") + ("   Sin textura" if "f2" in game.tech else "   Con textura"),
            ("Sin iluminación" if "f3" in game.tech else "Iluminación") + ("    Normales" if "f6" in game.tech else ""),
        ]
        columns = 2 if self.compact else 1
        height = (len(rows)+columns-1)//columns
        box = pygame.Rect(self.view.x+10, self.view.y+10, 246 * columns, height*18+16)
        self.card(box, (*INK, 229))
        for i, row in enumerate(rows):
            self.label(row, box.x+10+246*(i//height), box.y+17+18*(i%height), 13, MINT, "mono")
        return box

    def notice(self, msg, below=False):
        size = 14 if self.compact else 15
        width = min(484, self.view.w - 50)
        lines = self.lines(msg, width, size)
        width = max(self.font(size, "sans").size(line)[0] for line in lines)
        box = pygame.Rect(self.view.x+12, self.view.top+12, width+28, len(lines)*21+16)
        if below:
            box.bottom = self.view.bottom - 12
        self.card(box, (*INK, 235))
        pygame.draw.line(self.surface, BRASS, (box.left+2, box.y+8), (box.left+2, box.bottom-8), 2)
        for i, line in enumerate(lines):
            self.label(line, box.x+14, box.y+18+i*21, size)

    def dialog(self, game):
        # La fila seleccionada se abre sólo tras un hallazgo. Las fichas son opcionales.
        self.buttons.clear()
        self.surface.fill((*INK, 124), self.view)
        r = pygame.Rect(0, 0, min(482, self.view.w-16), 226)
        r.center = self.view.center
        self.card(r, PANEL, MINT)
        x, y = r.x+18, r.y+21
        if game.show_victory:
            self.label("EXPEDICIÓN COMPLETADA     ·     5 / 5", x, y, 14, BRASS, "mono")
            for i, key in enumerate(game.names):
                self.picture(key, r.centerx-136+i*68, y+37, 52)
            for i, line in enumerate(self.lines(game.settings["victory"], r.w-36, 16)):
                self.label(line, r.centerx, y+78+i*22, 16, WHITE, "sans", "center")
            info = f"Tiempo  {clock_text(game.elapsed)}      Pistas utilizadas  {game.hints_used}"
            self.label(info, r.centerx, y+129, 15, MINT, "mono", "center")
            w = (r.w - 46)//2
            self.button("reset", "R   Reiniciar", pygame.Rect(x, y+154, w, 34))
            self.button("continue", "Seguir explorando", pygame.Rect(x+w+10, y+154, w, 34), True)
            return
        self.button("close", "Cerrar", pygame.Rect(r.right-92, r.y+13, 76, 29), size=13)
        if game.technical_panel:
            self.label("LABORATORIO GRÁFICO", x, y+5, 15, BRASS, "mono")
            w = (r.w-46)//2
            for i, (key, label) in enumerate(MODES.items()):
                rect = pygame.Rect(x+(i%2)*(w+10), y+35+43*(i//2), w, 36)
                self.button(key, f"{key.upper()}   {label}", rect, key in game.tech, size=13)
            self.label("Pulsa de nuevo para restaurar cada opción.", x, r.bottom-22, 14, MUTED)
        elif game.entry in game.found:
            spec = game.catalog[game.entry]
            self.label("CUADERNO DE CAMPO", x, y+5, 14, BRASS, "mono")
            self.picture(game.entry, x+24, y+55, 52)
            self.label(spec["name"], x+64, y+54, 25, WHITE, "display")
            for i, line in enumerate(self.lines(spec["description"], r.w-36, 15)):
                self.label(line, x, y+97+i*21, 15)
            for i, line in enumerate(self.lines(spec["story"], r.w-36, 15)):
                self.label(line, x, y+149+i*21, 15, MINT)

    def render(self, game):
        # Reutiliza la textura del HUD entre cambios de estado y muestras de FPS.
        msg = game.message if game.time < game.message_until else ""
        state = (self.size, tuple(game.found), game.light, game.paused, msg, game.show_victory,
                 int(game.fps.seconds * 2), int(game.elapsed), game.clock_visible, game.exploring,
                 game.entry, game.technical_panel, frozenset(game.tech), game.sound)
        if state == self.last_state:
            return None
        self.last_state = state
        self.surface = pygame.Surface(self.size, pygame.SRCALPHA)
        self.surface.fill(INK)
        self.surface.fill((0, 0, 0, 0), self.view)
        self.buttons.clear()
        self.header(game)
        self.collection(game)
        self.controls(game)
        if game.modal:
            self.dialog(game)
        else:
            if "f5" in game.tech:
                self.metrics(game)
            if msg:
                self.notice(msg, below="f5" in game.tech)
            elif self.compact and game.tech and "f5" not in game.tech:
                self.notice("  ·  ".join(MODES[k] for k in sorted(game.tech)))
        return self.surface
