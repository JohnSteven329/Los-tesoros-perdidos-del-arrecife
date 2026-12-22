"""Reglas de búsqueda y temporizadores independientes del renderizador."""


MODES = {
    "f1": "Malla de alambre", "f2": "Sin texturas", "f3": "Sin iluminación",
    "f4": "Luz de cueva apagada", "f5": "Estadísticas", "f6": "Normales",
}


def clock_text(seconds):
    minutes, remainder = divmod(int(seconds), 60)
    return f"{minutes:02d}:{remainder:02d}"


class FrameRate:
    def __init__(self):
        self.reset()

    def reset(self):
        self.frames = self.sample_frames = 0
        self.seconds = self.sample_seconds = self.current = 0.0

    def tick(self, elapsed):
        if elapsed <= 0:
            return
        self.frames += 1
        self.sample_frames += 1
        self.seconds += elapsed
        self.sample_seconds += elapsed
        if self.sample_seconds >= .5:
            self.current = self.sample_frames / self.sample_seconds
            self.sample_frames = self.sample_seconds = 0

    @property
    def average(self):
        return self.frames / self.seconds if self.seconds else 0


class Game:
    def __init__(self, settings):
        self.settings = settings
        self.catalog = {t["id"]: t for t in settings["treasures"]}
        self.names = {key: t["name"] for key, t in self.catalog.items()}
        self.sound = False
        self.reset()

    def reset(self):
        self.paused = False
        self.light = 0
        # time sigue los efectos de hallazgo, water_time la fauna y elapsed la expedición.
        self.time = self.water_time = self.elapsed = 0.0
        self.clock_visible = True
        self.exploring = False
        self.hints_used = 0
        self.hint_count = dict.fromkeys(self.names, 0)
        self.found = {}
        self.tech = set()
        self.technical_panel = False
        self.entry = None
        self.notify(self.settings["welcome"], 6)
        self.fps = FrameRate()

    def advance(self, dt):
        self.time += dt
        if not self.paused:
            self.water_time += dt
            if not self.won:
                self.elapsed += dt
        self.fps.tick(dt)

    def notify(self, text, duration=2.5):
        self.message = text
        self.message_until = self.time + duration

    def hint(self):
        # Da una primera pista por pieza pendiente antes de ofrecer las más precisas.
        pending = [k for k in self.names if k not in self.found]
        if not pending:
            return None
        key = min(pending, key=self.hint_count.get)
        hints = self.catalog[key]["hints"]
        index = min(self.hint_count[key], len(hints) - 1)
        self.hint_count[key] += 1
        self.hints_used += 1
        self.notify(f"{self.names[key]}  ·  {hints[index]}", 7)
        return key

    def toggle_mode(self, key):
        if key not in MODES:
            return
        self.tech.symmetric_difference_update({key})
        self.notify(f"{key.upper()}  ·  {MODES[key] if key in self.tech else 'Vista restaurada'}", 1.6)

    def discover(self, treasure):
        if treasure not in self.names or treasure in self.found:
            return False
        self.found[treasure] = self.time
        self.notify(f"Has encontrado un tesoro · {self.names[treasure]}", 3)
        return True

    def continue_exploring(self):
        if self.show_victory:
            self.exploring = True
            self.paused = False
            self.notify("Exploración libre  ·  Pulsa R para volver a jugar.")

    @property
    def won(self):
        return len(self.found) == len(self.names)

    @property
    def modal(self):
        return self.entry is not None or self.technical_panel or self.show_victory

    @property
    def show_victory(self):
        duration = self.settings["animation"]["discoverySeconds"]
        return self.won and not self.exploring and self.time - max(self.found.values()) >= duration
