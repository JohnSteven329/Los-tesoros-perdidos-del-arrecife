"""Sonidos originales. El dispositivo de salida sólo se abre al pulsar M."""

import numpy as np
import pygame


def synthesize(rate):
    """Genera ondas mono normalizadas. El número de muestras depende del mezclador."""
    def times(length):
        return np.arange(round(length * rate)) / rate

    def chime(notes, gap=.115):
        wave = np.zeros(len(times(len(notes) * gap + .64)))
        t = times(.62)
        # Ataque breve y apagado progresivo de la fundamental y un armónico.
        envelope = np.minimum(t * 90, 1.) * np.exp(-10 * t)
        for i, frequency in enumerate(notes):
            phase = 2 * np.pi * frequency * t
            offset = round(i * gap * rate)
            wave[offset:offset + len(t)] += envelope * (np.sin(phase) + .21 * np.sin(2 * phase))
        return wave * .13

    t = times(8)
    rng = np.random.default_rng(73)
    # Ruido de baja frecuencia con variación lenta para la corriente.
    current = np.interp(t, np.linspace(0, 8, 1900), rng.uniform(-1, 1, 1900))
    current *= .034 * (1 - np.cos(t * np.pi * .25))
    # Un barrido ascendente corto imita cada burbuja.
    for start in (.6, .86, 3.5, 5.82, 5.94, 6.26):
        local = times(.18)
        phase = 2 * np.pi * (rng.uniform(250, 500) * local + 710 * local**2)
        i = round(start * rate)
        current[i:i + len(local)] += .038 * np.sin(phase) * np.sin(np.pi * local / .18)**2
    return {
        "water": current, "find": chime([660, 988]),
        "chest": chime([165, 247, 494, 740, 988], .145),
        "victory": chime([392, 494, 587, 784, 988, 1175, 1568], .15),
    }


class Soundscape:
    def __init__(self):
        self.effects = {}
        self.ambient = None

    def toggle(self, game):
        if game.sound:
            pygame.mixer.stop()
            game.sound = False
            return
        try:
            if not self.effects:
                pygame.mixer.init(frequency=22050, size=-16, channels=1)
                rate, _, channels = pygame.mixer.get_init()
                for key, wave in synthesize(rate).items():
                    pcm = np.rint(wave * 32767).astype(np.int16)
                    if channels > 1:
                        pcm = np.repeat(pcm[:, None], channels, axis=1)
                    self.effects[key] = pygame.sndarray.make_sound(pcm)
            self.ambient = self.effects["water"].play(loops=-1)
            game.sound = self.ambient is not None
            self.pause(game)
        except (pygame.error, ValueError):
            self.effects.clear()
            game.notify("Audio no disponible en este equipo.")

    def pause(self, game):
        if game.sound:
            self.ambient.pause() if game.paused else self.ambient.unpause()

    def play(self, game, key):
        if game.sound:
            self.effects[key].play()
