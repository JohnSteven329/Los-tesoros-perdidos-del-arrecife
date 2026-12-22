# Comparativa técnica · versión 3.0

La pregunta de la comparación es cuánto trabajo asume cada implementación y con qué cadencia presenta la misma expedición. [PyOpenGL](arrecife-escritorio.png) y [Three.js](arrecife-web.png) leen las mismas posiciones, mallas, materiales, controles de cámara y parámetros de animación. El tamaño visible de las interfaces puede variar. Por eso los dos modos de medición fijan el área **interna de dibujo**.

## Mediciones del 22 de diciembre de 2026

Se alternaron tres lanzamientos independientes de cada aplicación en un único equipo. Cada tanda usó luz solar, cámara inicial, cinco tesoros pendientes, fauna y efectos activos, audio y modos técnicos apagados, visor de **936 × 594**, calentamiento de **5 s** y muestra de **30 s**. Se excluyeron el arranque y la grabación del video.

- **Equipo** · Windows 11, AMD Ryzen 7 9700X, GeForce RTX 5070, controlador NVIDIA 621.47, plan Equilibrado y pantalla principal a 200 Hz.
- **Escritorio** · Python 3.12.14, pygame 2.6.1, PyOpenGL 3.1.9, NumPy 2.5.5 y OpenGL 3.3 Core. Ventana SDL oculta de 1280 × 760, sincronización vertical solicitada y objetivo de 144 FPS.
- **Web** · Compilación de producción de Vite, Three.js 0.180.0, Chrome 159.0.8154.113 sin ventana visible, WebGL 2 mediante ANGLE y Direct3D 11 sobre la misma RTX 5070. Ventana de 1440 × 900 y relación de píxeles 1. Se inició un navegador nuevo para cada muestra.

| Orden | Motor | Cuadros | Tiempo (s) | FPS medios | ms/cuadro |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | PyOpenGL | 4620 | 30,005 | 153,97 | 6,495 |
| 2 | Three.js | 6000 | 30,0002 | 199,999 | 5,000 |
| 3 | PyOpenGL | 4624 | 30,000 | 154,13 | 6,488 |
| 4 | Three.js | 6000 | 30,0001 | 199,999 | 5,000 |
| 5 | PyOpenGL | 4592 | 30,004 | 153,05 | 6,534 |
| 6 | Three.js | 6000 | 30,0006 | 199,996 | 5,000 |

| Motor | Mediana de las tres medias | Intervalo de medias | ms/cuadro de la corrida mediana | ms/cuadro agrupando los tres ensayos |
| --- | ---: | ---: | ---: | ---: |
| PyOpenGL | **153,97 FPS** | 153,05–154,13 | 6,49 | 6,51 |
| Three.js | **200,00 FPS** | 199,996–199,999 | 5,00 | 5,00 |

Se calcula la media de cada ejecución dividiendo el número de cuadros por la duración observada. La mediana es la segunda media al ordenarlas. En escritorio corresponde a la primera corrida, con 30 005 ms / 4620 ≈ 6,4946 ms por cuadro. La última columna divide la suma de milisegundos entre la suma de cuadros, sin redondeos intermedios. El intervalo expresa el mínimo y máximo **entre las tres medias**. No permite deducir los peores tiempos individuales ni los percentiles de latencia.

### Interpretación

En [el bucle de pygame](../pyopengl/main.py) se solicita vsync y se llama a `Clock.tick(144)`. La precisión del temporizador y la presentación en ventana oculta afectan al resultado. Los tres valores medidos superaron 144 y se conservaron tal como se observaron. El programa termina la muestra tras sincronizar el trabajo de GL.

En [el bucle web](../threejs/src/main.js) el navegador programa los cuadros con `requestAnimationFrame`. La cadencia coincidió con los 200 Hz del monitor al redondear. El antialiasing, el modelo de iluminación, la composición del cuaderno y la presentación de cada motor son distintos. Estas mediciones caracterizan el programa completo en esta máquina. Para comparar coste puro en GPU harían falta consultas temporales específicas y controlar la presentación. Tres repeticiones en una sola máquina tampoco establecen un rendimiento mínimo para otros equipos.

## Qué comparar

| Aspecto | PyOpenGL y pygame | Three.js y Vite |
| --- | --- | --- |
| Geometría y cámara | NumPy compone las matrices de modelo, vista y proyección. Un VAO describe los atributos del VBO y un búfer de índices define los triángulos. | Cada malla usa `BufferGeometry`. Una jerarquía de `Group` y `Mesh` aplica las transformaciones, y `PerspectiveCamera` calcula la proyección. |
| Selección | Se dibuja cada ID en un búfer de un canal y los demás sólidos escriben cero. La profundidad decide qué fragmento se lee en el píxel del clic. | `Raycaster` lanza un rayo desde la cámara por el puntero. La primera intersección con geometría sólida visible decide el resultado. |
| Dificultad de implementación | Hay que mantener formatos de vértices, ubicaciones de uniformes, shaders, orden de transparencias y coordenadas de la ventana. | La biblioteca resuelve esas operaciones habituales. Hay que sincronizar tamaños CSS y de dibujo, eventos del puntero y estado de los diálogos. |
| Material e iluminación | El shader combina iluminación ambiental, difusa y especular, atenuación de la luz puntual, textura sRGB y niebla. | `MeshStandardMaterial` utiliza rugosidad y metalicidad. Luces ambiental, direccional y puntual iluminan la misma geometría. |
| Diferencias gráficas | El fondo y los haces se calculan en un triángulo de pantalla. El shader de las superficies añade un reflejo ondulante. | Una bóveda, haces translúcidos y partículas suspendidas refuerzan la profundidad. Las siluetas y la arena proceden de los mismos recursos que en escritorio. |
| Interacción | Ratón y teclado dentro de una ventana SDL. El cuaderno se dibuja con pygame y se compone como textura. | Ratón, teclado y gestos táctiles. El cuaderno HTML se adapta al ancho, y el visor puede ampliarse a pantalla completa. |
| Portabilidad | Requiere un intérprete compatible, los paquetes nativos y un controlador OpenGL 3.3 Core. La ejecución se verificó en Windows. | El navegador necesita WebGL 2. Node.js y npm sirven para desarrollo y compilación. La carpeta `dist` se puede servir desde un servidor HTTP local. |

La dificultad indicada describe operaciones que se programaron en esta entrega. Para evaluar la facilidad **de uso**, pide a cada participante que encuentre un tesoro parcialmente oculto, cambie la luz y reinicie en ambas versiones. Alterna el orden y registra tiempo, clics fallidos y si necesitó ayuda. El conocimiento de las posiciones en la segunda partida puede acortar los tiempos.

### Complejidad y aprendizaje

Se contaron las líneas no vacías, incluidos los comentarios. En escritorio se sumaron los `.py` de ejecución y los shaders `.vert` y `.frag` de `pyopengl/`, excluyendo `test_*.py` y `smoke.py`. Para la web se incluyeron `threejs/index.html` y los archivos JS y CSS de `threejs/src/` sin la carpeta de pruebas. Los seis generadores de `shared/` se cuentan una sola vez.

| Alcance | Referencia 2.0 | Versión 3.0 |
| --- | ---: | ---: |
| Python y GLSL | 884 | 1315 |
| JavaScript, HTML y CSS | 1011 | 1469 |
| Generación compartida | 765 | 1099 |
| Mallas / nodos | 75 / 125 | 185 / 374 |
| Triángulos fuente | 163 287 | 183 472 |
| Triángulos al contar cada nodo | 166 587 | 196 134 |

Las 185 mallas almacenan índices y vértices. Los 374 nodos incluyen instancias que reutilizan esas mallas. Hay 173 grupos para las transformaciones. Los 196 134 triángulos incluyen 5580 reservados para efectos que empiezan inactivos. **F5** permite contrastar el total de la escena con lo enviado para dibujar. En Three.js el envío incorpora también la ambientación y depende del descarte por cámara. Al activar F1 en la web, la unidad del envío pasa a líneas.

El recuento muestra volumen de código, no horas de trabajo ni dificultad cognitiva. En PyOpenGL hace falta aprender a preparar atributos y matrices antes de dibujar el primer modelo. Three.js facilita esa primera vista, aunque mantener controles táctiles, diálogo modal, área CSS y resolución física coordinados añade trabajo. Una medición de tiempos de aprendizaje requeriría participantes y una tarea común.

## Protocolo de FPS

1. Registra CPU, GPU, sistema, controlador, versión de Python, navegador y frecuencia de pantalla. Usa el mismo modo de energía y cierra otras cargas gráficas.
2. Ejecuta las versiones por separado. Conserva la vista inicial, luz solar, animaciones activas y cinco piezas pendientes. Ambos modos automáticos usan cinco segundos de calentamiento antes de contar cuadros.
3. Para escritorio, desde la raíz ejecuta el comando siguiente. Con la ventana predeterminada de 1280 × 760 el área 3D es de 936 × 594. El programa usa una ventana oculta y escribe en la terminal la resolución, los cuadros, la duración y la media.

   ```powershell
   .\.venv\Scripts\python.exe pyopengl/main.py --benchmark 30
   ```

4. Para web, compila y sirve la entrega. Abre la dirección local que imprime Vite con `/?benchmark=30` al final. Por ejemplo, si el puerto es 4173, abre `http://localhost:4173/?benchmark=30`. El búfer de dibujo es de 936 × 594 con relación de píxeles 1. Si la pestaña se oculta, el calentamiento empieza de nuevo.

   ```powershell
   npm.cmd --prefix threejs run build
   npm.cmd --prefix threejs run preview
   ```

5. Al terminar, el visor web muestra la media. El resultado detallado queda en la consola como `[Medición]` y se puede recuperar ejecutando `JSON.parse(document.querySelector('#reef').dataset.benchmarkResult)`. Recarga para repetir. Haz al menos tres corridas por motor para el informe y presenta la mediana y el intervalo observado.
6. Calcula FPS como **cuadros / segundos transcurridos**. Se mide la cadencia de la aplicación completa incluyendo actualización, renderizado y presentación. El navegador programa los cuadros con `requestAnimationFrame`. Escritorio solicita vsync y usa un objetivo de 144 FPS. Registra los límites de presentación al interpretar la medición.

Para una comparación interactiva adicional, pulsa **R** después del calentamiento, usa el mismo recorrido de cámara y anota la **media** del HUD tras un intervalo cronometrado. Indica la resolución física del visor y mantenlo visible. En el modo web normal el factor de píxeles puede llegar a 1,5. Para convertir FPS a tiempo medio por cuadro usa **1000 / FPS** milisegundos.

## Verificación funcional

- Pasaron 14 pruebas de Python, 18 de JavaScript, la compilación web y la verificación con OpenGL real. Los dos motores comprueban el giro de 105 px a la derecha y 25 px hacia abajo que exponía las cinco piezas en la versión 2. El ensayo de escritorio recorrió 4 objetivos × 3 distancias × 3 elevaciones × 18 orientaciones. Aparecieron como máximo cuatro ID entre 648 vistas. Con la cámara adecuada cada pieza admite un cuadrado continuo de 9 × 9 píxeles en el visor de referencia. También se probó la perla en pausa con la valva en su punto más bajo.
- En el búfer de selección R8 sin multimuestreo se conserva la profundidad. La comparación de máscaras con y sin los sólidos demuestra que la llave y el cofre están en el encuadre inicial pero quedan cubiertos. La web comprueba el primer impacto con los triángulos del mundo. Dos clics bloqueados mantuvieron el contador en cero en cada motor.
- Con eventos SDL se recogieron brújula, perla, moneda, llave y cofre. Con Chrome se invirtió el orden de moneda y perla. Se probaron el clic duplicado, la órbita, la rueda, el desplazamiento, P, C, L, H, T, M, F1–F6, el cuaderno, la victoria, la exploración libre y el reinicio. En pausa se comprobó el retorno al mismo fotograma del lienzo WebGL tras centrar la cámara. Los indicadores HTML quedan fuera de esa comparación.
- La compilación servida en bucle local se ejecutó bloqueando las solicitudes externas. No se detectaron errores de consola en la partida. Se comprobó el visor ampliado, la guía y una pantalla táctil emulada de 390 × 844 con pinza, centrado y toque en la brújula. El sonido se activó con el controlador de audio simulado de SDL y Web Audio en Chrome. Estas comprobaciones no acreditan la calidad en altavoces físicos, un teléfono real o una GPU integrada.
- Se revisaron las vistas de 1920 × 1080, 1366 × 768, 1280 × 760, 1024 × 768, 800 × 600 y 640 × 420, además de las de 390 × 844 y 320 × 625 en web. En pantallas estrechas la web apila el cuaderno bajo el visor y permite desplazamiento vertical.

Para repetir el recorrido véanse los [cambios y capturas](cambios-v3.md), el [guion de exposición](guion-exposicion.md) y la [matriz de cumplimiento](cumplimiento-rubrica.md). La [memoria técnica](informe-tecnico.md) contiene las referencias y el desarrollo matemático.
