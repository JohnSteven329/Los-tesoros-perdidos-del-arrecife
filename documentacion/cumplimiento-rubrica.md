# Matriz de cumplimiento del proyecto final

**Los Tesoros Perdidos del Arrecife** · Versión 3.0 · PUCE, sede Manabí

La referencia es el documento docente `Proyecto Final Victor.pdf`, de tres páginas. La página 1 establece objetivos y requisitos gráficos. En la página 2 continúan los criterios de comparación y figuran los entregables y la modalidad. El cronograma se presenta como sugerencia y las ideas de la página 3 admiten propuestas propias. La expedición es un paisaje natural animado.

**Cumplido** indica que se dispone de implementación o material y de una comprobación identificable. **Parcial** indica que hay evidencia para una parte del requisito. **Pendiente** indica una acción aún sin ejecutar o sin verificar. La pauta carece de ponderaciones numéricas. Esta revisión no asigna una calificación.

Los archivos de código se indican desde la raíz. Los enlaces a informes, pruebas y figuras permiten inspeccionar las evidencias sin depender del repositorio remoto.

## 1. Objetivos del documento docente

| Objetivo de la p. 1 | Implementación y archivos | Evidencia y comprobación | Estado |
| --- | --- | --- | --- |
| Aplicar transformaciones, cámara, iluminación, materiales y renderizado | `pyopengl/transforms.py`, `pyopengl/shaders/reef.*`, `threejs/src/world.js`, `threejs/src/water.js` | [Informe, apartados 2 a 6](informe-tecnico.md). Se proyectó el objetivo y se contrastaron luces, malla y normales. | Cumplido |
| Desarrollar dos escenas completas | `pyopengl/main.py` y `threejs/src/main.js` consumen `shared/reef.json` y `shared/settings.json`. | [Escritorio](arrecife-escritorio.png) y [web](arrecife-web.png). Se ejecutaron ambas rutas hasta 5/5 y se reiniciaron. | Cumplido |
| Comparar rendimiento, facilidad de uso y capacidad gráfica | `pyopengl/main.py`, `threejs/src/benchmark.js` y los apartados 11 y 12 del informe | [Comparativa](comparativa.md). Se cotejaron operaciones de programación, controles y tres mediciones por motor. La facilidad de uso se analiza de forma cualitativa. | Cumplido |
| Fomentar creatividad, interacción y comprensión | Modelos propios en `shared/`, mallas, luces y normales explorables en ambos motores | [Naufragio](capturas/naufragio.png), [modo de líneas](capturas/malla.png) y [normales](capturas/normales.png). Los cambios se activaron y revirtieron. | Cumplido |

## 2. Requisitos gráficos y plataformas

| Requisito de la p. 1 | Implementación y archivos | Evidencia y prueba realizada | Estado |
| --- | --- | --- | --- |
| Varias formas básicas | `shared/geometria.mjs` crea cajas, elipsoides y tubos. | [Jardín](capturas/jardin.png). El generador verifica atributos, índices y referencias. | Cumplido |
| Modelos complejos | `shared/naufragio.mjs`, `shared/modelos.mjs`, `shared/fauna.mjs` y `shared/generar.mjs` construyen casco, cofre, peces y cueva. | [Casco y carga](capturas/naufragio.png) y [cofre abierto](capturas/apertura.png). Se comprobó la jerarquía de la tapa y la selección. | Cumplido |
| Luz ambiental | `uAmbient` en `pyopengl/shaders/reef.frag` y `AmbientLight` en `threejs/src/water.js` | Se cotejaron los dos ajustes de `shared/settings.json`, la vista [solar](capturas/solar.png) y la [lunar](capturas/lunar.png). La prueba web comprueba que F4 conserve la luz ambiental. | Cumplido |
| Luz direccional | `uSunDir` y producto escalar en `reef.frag`, `DirectionalLight` en `water.js` | Se cambió de luz con L. Al activar F3 se retiró el sombreado de superficies. [Sin iluminación](capturas/sin-luz.png). | Cumplido |
| Luz puntual | Término atenuado `lamp` en `reef.frag` y `PointLight` en `water.js` | F4 apaga la lámpara sin mover la cámara. [Encendida](capturas/lunar.png) y [apagada](capturas/sin-foco.png). La prueba web conserva las demás intensidades. | Cumplido |
| Texturas | `shared/arena.mjs` genera `assets/sand.png`. `sandFloor` en `shared/generar.mjs` calcula UV. | Se alternó F2 en ambas versiones. Comparar la arena [con textura](capturas/inicio.png) y [sin textura](capturas/sin-texturas.png). | Cumplido |
| Materiales | `shared/generar.mjs`, `pyopengl/scene.py` y `threejs/src/world.js` definen y aplican color, emisión, rugosidad, metalicidad y opacidad. | Se inspeccionaron el [metal de la llave](capturas/llave.png), la madera, la [perla](capturas/bosque.png) y los minerales de la gruta. | Cumplido |
| Traslación animada | `pyopengl/animation.py` y `threejs/src/animation.js` trasladan peces, burbujas y tesoros. | Los ensayos comparan posiciones antes y después del avance temporal, orientación tangente y quietud al pausar. | Cumplido |
| Rotación animada | Los mismos módulos giran colas, aletas, patas, tapa y objetos al descubrirlos. | [Pruebas nativas de articulaciones](../pyopengl/test_v3.py) y [pruebas web](../threejs/src/tests/v3.test.js) verifican pivotes y ángulos relativos. | Cumplido |
| Escalado animado | La elevación y el crecimiento de un hallazgo se calculan con una función sinusoidal. | [Python](../pyopengl/test_game.py) y [JavaScript](../threejs/src/tests/game.test.js) comprueban la escala a mitad del efecto, la retirada y el reinicio. | Cumplido |
| Cámara interactiva con teclado y ratón | `pyopengl/camera.py`, `pyopengl/interaction.py` y `threejs/src/camera.js` | Se probaron WASD, arrastre, rueda, centrado y límites de órbita y desplazamiento. Pruebas de altura mínima sobre la bóveda y la cresta exterior en ambos motores. | Cumplido |
| Python, PyOpenGL y pygame con control directo | `pyopengl/main.py`, `renderer.py`, `scene.py`, `transforms.py` y `shaders/` | Se ejecutó la prueba gráfica [smoke.py](../pyopengl/smoke.py) con contexto OpenGL, VAO, VBO, EBO y GLSL. Se leyeron píxeles y se comprobó el error final de GL. | Cumplido |
| JavaScript con Three.js | `threejs/index.html`, `src/main.js`, `src/world.js` y `src/camera.js` | Pruebas en Node.js, compilación de Vite y ejecución en Chrome del producto compilado con WebGL 2. [Interfaz web](arrecife-web.png). | Cumplido |

## 3. Comparación técnica de las páginas 1 y 2

| Criterio | Archivo y método | Resultado documentado | Estado |
| --- | --- | --- | --- |
| Complejidad del código | [Informe, apartado 11](informe-tecnico.md). Recuento de líneas no vacías y revisión de responsabilidades. | Se separan los dos programas de los generadores comunes. La cantidad de líneas se interpreta junto a los conceptos que exige cada motor. | Cumplido |
| Curva de aprendizaje | [Decisiones técnicas](decisiones-tecnicas.md) y [comparativa](comparativa.md). Revisión del trabajo necesario para crear una malla, mover un hijo y depurar el dibujo. | Se identifican operaciones explícitas y abstracciones de biblioteca. Sin estimaciones inventadas de horas de estudio. | Cumplido |
| Rendimiento en FPS | `pyopengl/main.py --benchmark 30` y `threejs/src/benchmark.js` mediante `?benchmark=30` | [Protocolo y resultados](comparativa.md). Tres corridas independientes de 30 s por plataforma, 5 s previos de calentamiento y visor de 936 × 594. | Cumplido |
| Posibilidades de interacción | `pyopengl/main.py` y `threejs/src/camera.js` | Entradas de teclado y ratón en ambas aplicaciones. Pinza y toque simulados en Chrome. | Cumplido |
| Portabilidad | [Guía de ejecución](../README.md), `pyopengl/requirements.txt`, `threejs/package.json` y archivo de bloqueo | Ejecución local de escritorio y navegador en Windows. En Chrome se bloquearon las solicitudes externas. No se extrapola a otros sistemas. | Cumplido |

## 4. Entregables y modalidad de la página 2

| Entregable | Material local | Comprobación y alcance | Estado |
| --- | --- | --- | --- |
| Vídeo demostrativo de 3 a 5 minutos | [Vídeo](demostracion.mp4) y [guion](guion-video.md) | 3 min 25 s. Capturas reales de PyOpenGL y Three.js, materiales, animaciones, iluminación y búsqueda 5/5. Se verificaron los fotogramas, la duración, el audio y la decodificación completa. | Cumplido |
| Código OpenGL | [Carpeta de escritorio](../pyopengl/) | Incluye programas, shaders, dependencias declaradas y pruebas. Se ejecutaron pruebas de lógica y dibujo. | Cumplido |
| Código Three.js | [Carpeta web](../threejs/) | Incluye fuente, configuración, bloqueo de dependencias, pruebas y licencias. Se comprobó la compilación. | Cumplido |
| Instrucciones de ejecución | [README](../README.md) | Contiene preparación de los entornos, arranque, controles y verificación. Se ejecutaron los programas desde la raíz. | Cumplido |
| Repositorio en GitHub o GitLab con la versión evaluada | [Repositorio del proyecto](https://github.com/JohnSteven329/Los-tesoros-perdidos-del-arrecife) y [entrega v3.0.0](https://github.com/JohnSteven329/Los-tesoros-perdidos-del-arrecife/tree/v3.0.0) | La etiqueta identifica la versión evaluada con el código de ambos motores, los recursos, las pruebas, las instrucciones de ejecución y los entregables académicos. | Cumplido |
| Informe con descripción de escena y técnicas | [Markdown](informe-tecnico.md) y [PDF](informe-tecnico.pdf) | Apartados 1 a 10, contrastados con generadores, shaders, selección y controles. | Cumplido |
| Capturas explicadas | [Galería](capturas/) e informe | Las figuras explican la construcción, las luces, el cambio de punto de vista, la apertura y la interfaz de cada implementación. | Cumplido |
| Comparativa dentro del informe | Apartados 11 y 12 y [registro de corridas](comparativa.md) | Las cifras se presentan con condiciones, variabilidad y límites de interpretación. | Cumplido |
| Dificultades y aprendizajes | Apartado 13 y [decisiones](decisiones-tecnicas.md) | Se vinculan el giro corto, la mezcla de ID y la cámara con soluciones comprobables. | Cumplido |
| Presentación en pareja de 10 a 15 minutos | [Guion de exposición](guion-exposicion.md) y [diapositivas](presentacion.pptx) | El material distribuye la demostración de ambas versiones y las decisiones artísticas y técnicas. La exposición ante el docente sigue pendiente. | Parcial |
| Trabajo en pareja | Portada del informe y créditos | Figuran John Steven Lopez Velez y Samuel Andres Vega Mendoza. La comprobación se limita a la composición declarada del grupo. | Cumplido |

## 5. Ampliaciones de la versión 3.0 y criterios de verificación

Los criterios siguientes profundizan en el ejercicio. El enunciado docente no impone estas teclas, la cantidad de hallazgos, el tamaño de la zona de clic ni un objetivo mínimo de FPS.

| Ampliación | Archivo y evidencia | Prueba y alcance | Estado |
| --- | --- | --- | --- |
| Cinco regiones en una escena continua | `shared/generar.mjs` y `shared/naufragio.mjs`. [Vista inicial](capturas/inicio.png). | Se inspeccionaron el jardín, el sendero, el bosque, la embarcación y la gruta. | Cumplido |
| Matrices, perspectiva y normales | `pyopengl/transforms.py`, `pyopengl/shaders/reef.vert`, `threejs/src/laboratory.js` | Se verificaron la proyección centrada y la vista F6. [Normales](capturas/normales.png). | Cumplido |
| Selección por primer sólido y registro único | `pyopengl/renderer.py`, `threejs/src/world.js` y módulos de partida | Se rechazaron clics sobre los obstáculos de llave y cofre y descubrimientos duplicados. La tapa y la valva heredan el ID. | Cumplido |
| Regresión del giro corto | [Prueba gráfica](../pyopengl/smoke.py) y [prueba de rayos](../threejs/src/tests/reef.test.js) | En 936 × 594, el giro de 105 × 25 conserva oculta la llave en el mapa nativo y en los rayos web comprobados. | Cumplido |
| Escondites diferenciados y accesibles | Mismos ensayos de selección | En 648 vistas nativas aparecieron como máximo cuatro ID a la vez. Ambos motores encontraron, mediante exploración, una zona continua de 9 × 9 para cada pieza. | Cumplido |
| Orden libre de hallazgos | Lógica de `pyopengl/game.py` y `threejs/src/game.js` | En SDL se encontró la perla antes de la moneda y en Chrome se invirtió ese orden. Los ensayos de apertura del cofre dejan la llave pendiente. | Cumplido |
| Fauna articulada, concha y apertura | `shared/fauna.mjs`, `shared/modelos.mjs` y pruebas `test_v3.py` y `v3.test.js` | Se contrastaron pivotes, orientación, pausas y destellos. En web se verificaron 81 rayos sobre la concha en su cierre máximo durante la pausa. | Cumplido |
| Modos F1 a F6 y restauración | `pyopengl/renderer.py`, `pyopengl/hud.py`, `threejs/src/laboratory.js` y `threejs/src/ui.js` | Se alternaron los seis modos en pausa. El ensayo nativo compara píxeles al restaurar. En web se verificaron el foco y los atajos con modificadores. | Cumplido |
| Reutilización y recuento de geometría | `shared/reef.json`, `pyopengl/scene.py`, `threejs/src/world.js` y F5 | El recuento de índices da 183 472 triángulos en las 185 mallas y 196 134 al sumar los 374 nodos. La última cifra incluye los efectos de hallazgo inactivos. | Cumplido |
| Cuaderno, pistas, cronómetro y victoria | [Cuaderno](capturas/cuaderno.png), [victoria](capturas/victoria.png) y los dos módulos de partida | Se alcanzó 5/5, se continuó y se reinició. La partida web grabada registró 00:51 de tiempo activo y una pista. También se completó una partida con P en pausa. | Cumplido |
| Sonido opcional | `pyopengl/soundscape.py` y `threejs/src/audio.js` | Activación y silencio en SDL con salida simulada y en Chrome sin ventana. Estos ensayos no evalúan la calidad acústica de altavoces físicos. | Cumplido |
| Interfaz adaptable y gestos | `pyopengl/hud.py`, `threejs/src/style.css` y `threejs/src/camera.js` | Se comprobaron ventanas pequeñas en escritorio y ocho tamaños web, incluidos 390 × 844 y 1920 × 1080. Toque y pinza emulados. | Cumplido |
| Comodidad con jugadores nuevos y teléfonos físicos | [Recomendaciones del informe](informe-tecnico.md) | Las pruebas de selección y la emulación táctil aportan evidencia técnica. Falta una sesión de uso con participantes y un móvil físico. | Pendiente |

## 6. Cómo reproducir la comprobación desde la raíz

Con las dependencias ya instaladas según el [README](../README.md), ejecutar en PowerShell los cuatro comandos de verificación.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s pyopengl -p "test_*.py"
.\.venv\Scripts\python.exe pyopengl/main.py --smoke
npm.cmd --prefix threejs test
npm.cmd --prefix threejs run build
```

Se superaron 14 pruebas de Python, 18 de JavaScript, la prueba gráfica nativa y la compilación web. Las pruebas unitarias examinan estado y matemáticas. La prueba nativa integrada dibuja en un contexto OpenGL. Las pruebas de Node.js calculan intersecciones y transformaciones sin abrir el navegador. La revisión en SDL y Chrome y las mediciones de rendimiento son comprobaciones adicionales. Sus condiciones y resultados se detallan en [comparativa.md](comparativa.md).
