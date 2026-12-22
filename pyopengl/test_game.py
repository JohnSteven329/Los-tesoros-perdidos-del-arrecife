"""Ejecutar desde la raíz con python -m unittest discover -s pyopengl."""

import unittest

import numpy as np

from animation import AnimatedGroups
from camera import Camera
from game import Game, MODES, clock_text
from interaction import Pointer
from scene import read_json


class ExpeditionTests(unittest.TestCase):
    def setUp(self):
        self.settings = read_json("settings.json")
        self.game = Game(self.settings)

    def test_discovery_pause_and_reset(self):
        game = self.game
        self.assertFalse(game.discover(None))
        for key in game.names:
            self.assertTrue(game.discover(key))
            self.assertFalse(game.discover(key))
        self.assertTrue(game.won)
        self.assertFalse(game.show_victory)
        game.paused = True
        game.advance(self.settings["animation"]["discoverySeconds"])
        self.assertEqual(game.water_time, 0)
        self.assertTrue(game.show_victory)
        game.reset()
        self.assertFalse(game.won)
        self.assertFalse(game.paused)
        self.assertEqual(game.fps.frames, 0)

    def test_expedition_clock_and_free_exploration(self):
        game = self.game
        game.advance(105.4)
        self.assertEqual(clock_text(game.elapsed), "01:45")
        game.paused = True
        for key in reversed(game.names):
            game.discover(key)
            game.advance(1)
        self.assertFalse(game.show_victory)
        game.advance(1)
        self.assertTrue(game.show_victory)
        game.continue_exploring()
        self.assertFalse(game.show_victory or game.paused)
        self.assertTrue(game.won)
        game.advance(2)
        self.assertEqual(game.water_time, 107.4)
        self.assertEqual(game.elapsed, 105.4)
        game.reset()
        self.assertEqual(game.elapsed, 0)
        self.assertFalse(game.exploring)

    def test_progressive_hints_skip_discoveries(self):
        game = self.game
        pending = list(game.names)[1:]
        game.discover("compass")
        for i in (0, 1, 1):
            for key in pending:
                self.assertEqual(game.hint(), key)
                self.assertIn(game.catalog[key]["hints"][i], game.message)
        for key in pending:
            game.discover(key)
        self.assertIsNone(game.hint())
        self.assertEqual(game.hints_used, 12)
        game.reset()
        self.assertEqual(game.hints_used, 0)
        self.assertEqual(game.hint(), "compass")

    def test_laboratory_is_reversible_while_paused(self):
        game = self.game
        game.discover("coin")
        game.paused, game.light = True, 1
        self.assertEqual(set(MODES), {f"f{i}" for i in range(1, 7)})
        for key in MODES:
            game.toggle_mode(key)
        self.assertEqual(game.tech, set(MODES))
        for key in MODES:
            game.toggle_mode(key)
        self.assertFalse(game.tech)
        self.assertEqual((game.paused, game.light, list(game.found)), (True, 1, ["coin"]))

    def test_discovery_transform(self):
        config = self.settings["animation"]
        groups = AnimatedGroups({"coin": {"type": "treasure", "position": [1, 2, 3]}}, config)
        start = groups.frame(self.game)["coin"]
        self.game.discover("coin")
        self.game.advance(config["discoverySeconds"] / 2)
        middle = groups.frame(self.game)["coin"]
        self.assertAlmostEqual(middle[1, 3], 2 + config["discoveryLift"], places=5)
        self.assertAlmostEqual(middle[0, 0], -(1 + config["discoveryGrowth"]))
        self.game.advance(config["discoverySeconds"] / 2)
        self.assertNotIn("coin", groups.frame(self.game))
        self.game.reset()
        np.testing.assert_allclose(groups.frame(self.game)["coin"], start)

    def test_animation_delta_and_pause(self):
        defaults = {"position": [0, 1, 0], "phase": .5}
        animated = AnimatedGroups({g: {**defaults, "type": g} for g in ["fish", "bubble", "plant"]},
                                  self.settings["animation"])
        start = animated.frame(self.game)
        for _ in range(10):
            self.game.advance(.1)
        end = animated.frame(self.game)
        other = Game(self.settings)
        other.advance(1)
        for key in ["fish", "bubble", "plant"]:
            self.assertFalse(np.allclose(start[key], end[key]))
            np.testing.assert_allclose(end[key], animated.frame(other)[key])
        self.game.paused = True
        self.game.advance(.25)
        for key in end:
            np.testing.assert_allclose(end[key], animated.frame(self.game)[key])

    def test_projection_limits_and_drag(self):
        camera = Camera(self.settings["camera"])
        pointer = Pointer()
        pointer.press((10, 10), True)
        pointer.motion((12, 10), camera)
        self.assertTrue(pointer.release((12, 10)))
        pointer.press((10, 10), True)
        pointer.motion((48, 32), camera)
        self.assertFalse(pointer.release((48, 32)))
        self.assertNotEqual(camera.yaw, self.settings["camera"]["yaw"])
        for sign in [-1, 1]:
            camera.orbit(10, sign * 2000)
            camera.zoom(sign * 100)
            camera.pan(sign, sign, 100)
            config = self.settings["camera"]
            for value, bounds in [(camera.pitch, "pitchRange"), (camera.distance, "distanceRange"),
                                  (camera.target[0], "targetXRange"), (camera.target[2], "targetZRange")]:
                self.assertTrue(config[bounds][0] <= value <= config[bounds][1])
            self.assertGreater(camera.eye[1], 0)
            projected = camera.view_projection(1280, 720) @ np.append(camera.target, 1.)
            np.testing.assert_allclose(projected[:2], 0, atol=1e-5)

    def test_orbit_above_cave(self):
        camera = Camera(self.settings["camera"])
        start = camera.eye
        camera.pan(1, 0, 2 / camera.config["panSpeed"])
        camera.orbit(628, 59)
        camera.zoom(10)
        self.assertGreater(camera.eye[1], 5.57 + camera.config["near"])
        camera.reset()
        np.testing.assert_allclose(camera.eye, start)

    def test_clearance_at_outer_ridge(self):
        camera = Camera(self.settings["camera"])
        camera.target[:] = [8, 2, -7.55]
        camera.yaw, camera.pitch, camera.distance = 2.328, .12, 25
        self.assertGreater(camera.eye[1], 6.1 + camera.config["near"])

    def test_fps_uses_total_frames_over_time(self):
        for dt in [.01, .02, .02, .05]:
            self.game.advance(dt)
        self.assertAlmostEqual(self.game.fps.average, 40.)


if __name__ == "__main__":
    unittest.main()
