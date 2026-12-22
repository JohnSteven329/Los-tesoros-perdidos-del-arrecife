"""Regresiones de las articulaciones y efectos del arrecife real, sin contexto GL."""

import math
import unittest

import numpy as np

from animation import AnimatedGroups
from game import Game
from scene import read_json


class AnimacionArrecife(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.settings = read_json("settings.json")
        cls.config = cls.settings["animation"]
        cls.groups = read_json("reef.json")["groups"]
        cls.animacion = AnimatedGroups(cls.groups, cls.config)

    def setUp(self):
        self.game = Game(self.settings)

    def cuadro(self, delta=0):
        self.game.advance(delta)
        return self.animacion.frame(self.game)

    def comprobar_giro(self, antes, despues, padre, hijo):
        """Al descontar la matriz del padre, el pivote debe seguir en el mismo sitio."""
        self.assertEqual(self.groups[hijo]["parent"], padre)
        locales = [np.linalg.solve(m[padre], m[hijo]) for m in (antes, despues)]
        for local in locales:
            np.testing.assert_allclose(local[:3, 3], self.groups[hijo]["position"], atol=1e-5)
        self.assertFalse(np.allclose(locales[0][:3, :3], locales[1][:3, :3]), hijo)

    def test_peces_orientados_y_articulados_incluso_en_el_banco(self):
        inicio, antes = self.cuadro(), self.cuadro(.29)
        centro, despues = self.cuadro(.01), self.cuadro(.01)
        for pez in ("pez1", "banco"):
            avance = despues[pez][:3, 3] - antes[pez][:3, 3]
            frente = centro[pez][:3, 0]  # El modelo mira hacia su eje X local.
            coseno = avance @ frente / (np.linalg.norm(avance) * np.linalg.norm(frente))
            self.assertGreater(coseno, .999)
        for pez in ("pez1", "alevin0"):
            for parte in ("Cola", "Aleta1", "Aleta-1"):
                self.comprobar_giro(inicio, centro, pez, pez + parte)
        for alevin in ("alevin0", "alevin1"):
            local = np.linalg.solve(centro["banco"], centro[alevin])
            x, _, z = self.groups[alevin]["position"]
            np.testing.assert_allclose(local[[0, 2], 3], [x, z], atol=1e-5)

    def test_cangrejo_alterna_patas_y_descansa_al_final_del_recorrido(self):
        paso, siguiente = self.cuadro(.1), self.cuadro(.2)
        self.assertGreater(siguiente["cangrejo"][0, 3], paso["cangrejo"][0, 3])
        for padre, hijo in (("cangrejo", "pata-1_0"), ("pata-1_0", "pata-1_0Rodilla"),
                            ("cangrejo", "pinza1"), ("pinza1", "pinza1Dedo")):
            self.comprobar_giro(paso, siguiente, padre, hijo)

        def altura(m, i):
            return m[f"pata-1_{i}Rodilla"][1, 3] - m["cangrejo"][1, 3]

        # Cuando baja una rodilla, la contigua sube respecto al caparazón.
        self.assertGreater(altura(paso, 0), altura(siguiente, 0))
        self.assertLess(altura(paso, 1), altura(siguiente, 1))
        extremo = self.cuadro(math.pi / (2 * self.config["crabSpeed"]) - self.game.water_time)
        reposo = self.cuadro(.2)
        for pieza in ("cangrejo", "pata-1_0", "pata-1_0Rodilla"):
            np.testing.assert_allclose(extremo[pieza], reposo[pieza])

    def test_valva_en_cierre_maximo_se_congela_y_acompana_a_la_perla(self):
        inicio = self.cuadro()
        cierre = self.cuadro(math.pi / self.config["shellSpeed"])
        self.comprobar_giro(inicio, cierre, "pearl", "valva")
        self.game.paused = True
        pausa = self.cuadro(3)
        for pieza in ("valva", "pez1Cola", "alevin0Aleta1", "pata-1_0Rodilla", "pinza1Dedo"):
            np.testing.assert_allclose(pausa[pieza], cierre[pieza])
        self.assertTrue(self.game.discover("pearl"))
        mitad = self.cuadro(self.config["discoverySeconds"] / 2)
        # El agua sigue detenida mientras se eleva y gira la concha completa.
        local = np.linalg.solve(cierre["pearl"], cierre["valva"])
        np.testing.assert_allclose(mitad["valva"], mitad["pearl"] @ local, atol=1e-5)
        fin = self.cuadro(self.config["discoverySeconds"])
        self.assertTrue({"pearl", "valva"}.isdisjoint(fin))

    def test_cofre_abre_sobre_la_bisagra_antes_de_girar_y_reinicia_sin_destellos(self):
        duracion = self.config["discoverySeconds"]
        efectos = {k for k, v in self.groups.items() if v["type"] == "burst"}
        inicio = self.cuadro()
        self.assertTrue(efectos.isdisjoint(inicio))
        self.game.paused = True
        self.assertTrue(self.game.discover("chest"))  # La llave sigue pendiente.
        abierto = self.cuadro(.4 * duracion)
        self.comprobar_giro(inicio, abierto, "chest", "tapa")
        tapa = np.linalg.solve(abierto["chest"], abierto["tapa"])
        self.assertGreater(tapa[1, 2], .9)  # El borde delantero queda arriba.
        eje_inicial, eje_abierto = inicio["chest"][:3, 0], abierto["chest"][:3, 0]
        np.testing.assert_allclose(eje_inicial / np.linalg.norm(eje_inicial),
                                   eje_abierto / np.linalg.norm(eje_abierto), atol=1e-6)
        activos = efectos.intersection(abierto)
        self.assertTrue(activos)
        self.assertEqual({self.groups[k]["ref"] for k in activos}, {"chest"})
        giro = self.cuadro(.3 * duracion)
        self.assertLess(giro["chest"][:3, 0] @ eje_abierto, 0)
        for k in activos:
            self.assertGreater(giro[k][1, 3], abierto[k][1, 3])
        fin = self.cuadro(.4 * duracion)
        self.assertTrue((efectos | {"chest", "tapa"}).isdisjoint(fin))
        self.game.reset()
        reinicio = self.cuadro()
        self.assertTrue(efectos.isdisjoint(reinicio))
        for pieza in ("chest", "tapa"):
            np.testing.assert_allclose(reinicio[pieza], inicio[pieza])
