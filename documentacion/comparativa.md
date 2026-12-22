# Comparativa técnica y guía del informe

Las dos aplicaciones leen el mismo arrecife. Esto permite atribuir diferencias observables al motor, a los materiales y al método de interacción manteniendo fijas las piezas, su posición y el recorrido de los peces.

## Qué cambió en la segunda versión

| Primera entrega | Segunda entrega |
| --- | --- |
| ![Vista inicial anterior en PyOpenGL](arrecife-v1.png) | ![Vista inicial actual en PyOpenGL](arrecife-escritorio.png) |

Las capturas de escritorio usan una ventana de 1280 × 760. En la [vista inicial de Three.js](arrecife-web.png) se reconoce el mismo recorrido. Las repisas con coral enmarcan la arena clara, las piedras marcan el sendero y las siluetas lejanas se funden con la niebla. En `shared/generar.mjs` el color de cada vértice del suelo depende de su distancia al sendero y de la huella de las rocas. Así se oscurece la arena junto a las bases sin calcular sombras en cada cuadro.

La brújula enseña a seleccionar. La perla destaca sobre la concha rosa y la estrella de la moneda ayuda a distinguirla de las piedras. Una roca con coral tapa la llave. En la gruta, el contrafuerte derecho oculta el cofre. Las dos piezas están en el campo visual inicial, detrás de triángulos sólidos. El orden de recogida queda abierto.

| Luz solar | Luz lunar |
| --- | --- |
| ![Bóveda y sendero de día](cueva-solar.png) | ![El mismo encuadre con luz lunar](cueva-lunar.png) |

En las dos vistas de PyOpenGL, la cámara y el instante de la animación son iguales. La bóveda une perfiles de roca con triángulos. La luz puntual se mantiene dentro de la entrada y su intensidad disminuye con la distancia. Al cambiar la luz ambiental y la dirección de la luz principal con **L**, el reflejo cálido en la arena y el cofre sigue guiando la vista hacia el interior.

### Recorrido corto para la exposición

1. Pulsa **R** y **P**. Intenta recoger la llave a través de la roca con esponjas lilas de la derecha. El marcador sigue en 0/5. Pulsa la brújula y observa la marca inmediata en el cuaderno y la rosa de los vientos en el reverso durante el giro.
2. Desde el centro del visor, arrastra unos 130 píxeles hacia la derecha y 85 hacia abajo. Acércate con la rueda. Busca la argolla por el lado de la roca que da al sendero. Sube un poco más la cámara si la cubre un pez.
3. Pulsa **C**, arrastra unos 150 píxeles a la derecha, esta vez en horizontal, y acércate a la entrada. Alterna **L** para mostrar la luz en el interior y pulsa el cofre. La posición exacta del ratón puede variar con el zoom.
4. Vuelve con **C** y comprueba que sigues en pausa, con la última iluminación y los hallazgos registrados. Recoge las dos piezas que quedan. **R** inicia otra partida.

La cámara usa las zonas altas definidas en `shared/settings.json`. Al acercarse a una zona, la altura mínima aumenta de forma gradual según la distancia horizontal hasta sus bordes. Esta aproximación evita que el observador entre en la bóveda al girar por detrás. Alguna rama o pez puede cruzar el encuadre. Si se mueven las grandes formaciones, hay que revisar esas zonas.

## Resultado observado en Windows

El 22 de diciembre de 2026 se alternaron tres ejecuciones de escritorio y tres de navegador en el mismo equipo, con un solo motor activo en cada medición. Se usó Windows 11, AMD Ryzen 7 9700X, NVIDIA GeForce RTX 5070, controlador 621.47, plan de energía equilibrado y pantalla principal a 200 Hz. Cada ejecución mantuvo la cámara inicial, luz solar, cuatro peces en movimiento, los cinco tesoros pendientes y un búfer 3D de **936 × 594**. Se descartaron cinco segundos de calentamiento antes de medir 30 segundos.

| Motor | Muestra | Cuadros | Tiempo medido | FPS medios |
| --- | ---: | ---: | ---: | ---: |
| PyOpenGL | 1 | 3610 | 30,007 s | 120,30 |
| Three.js | 1 | 6000 | 30,0001 s | 200,00 |
| PyOpenGL | 2 | 2475 | 30,001 s | 82,50 |
| Three.js | 2 | 6000 | 30,0004 s | 200,00 |
| PyOpenGL | 3 | 4468 | 30,006 s | 148,90 |
| Three.js | 3 | 6000 | 30,0004 s | 200,00 |

**Escritorio.** La mediana fue de **120,30 FPS** y el intervalo observado fue de 82,50 a 148,90 FPS. Se usaron Python 3.12.14, pygame 2.6.1, NumPy 2.5.5, PyOpenGL 3.1.9 y OpenGL 3.3 en una ventana SDL oculta. Se solicitó sincronización vertical y se llamó a `Clock.tick(144)`. La tercera muestra superó ese objetivo y se conservó tal como la informó la aplicación.

**Web.** La mediana fue de **200,00 FPS**. Las tres medias redondeadas a dos decimales fueron iguales. Se usó la compilación de producción con Three.js 0.180.0 en Chrome 159.0.8154.113 sin ventana visible, WebGL 2 sobre ANGLE/D3D11 y relación de píxeles 1. El resultado coincidió con la frecuencia de pantalla.

Las cifras describen la cadencia de las aplicaciones completas en estas condiciones. La planificación de cuadros es distinta en cada motor y la variación en escritorio fue amplia. Para atribuir diferencias a la GPU haría falta medir su tiempo de ejecución. Como referencia histórica, el 19 de noviembre la primera entrega registró una muestra de 64,52 FPS en escritorio y otra de 200,00 FPS en web. El controlador y el navegador cambiaron desde entonces, lo que impide aislar el efecto de la nueva geometría.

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

Como referencia del volumen de código, escritorio tiene **884 líneas no vacías** de Python y GLSL de ejecución. La web tiene **1011** entre JS, CSS y HTML. El recuento incluye comentarios y excluye pruebas, generadores, configuración, recursos entregados y dependencias. Los cuatro generadores compartidos suman otras **765 líneas**. La escena contiene **75 mallas, 125 nodos y 166 587 triángulos** al contar cada instancia una vez. Las mallas fuente suman 163 287 triángulos porque las burbujas reutilizan dos de ellas.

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

**Pruebas incluidas.** Pasaron 6 pruebas unitarias de Python, 9 de JavaScript, la compilación de Vite y la prueba gráfica de PyOpenGL a 1280 × 760 y 640 × 420. En escritorio se compara la imagen de ID con los sólidos y sin ellos. En web se proyectan muestras de las mallas y se comprueba la primera intersección. En un visor de 936 × 594 se exige un cuadrado seleccionable de al menos 9 × 9 píxeles para cada pieza, con la brújula en la vista inicial y las demás tras explorar.

**Por qué se separó la selección del dibujo.** En la ventana con suavizado multimuestreo (MSAA), el borde de la perla podía producir valores intermedios al mezclarse su ID 4 con el 0 de una roca. En la GPU de prueba aparecieron 13 píxeles con el ID de la llave y 6 con el del cofre. Con el búfer de selección `R8` sin multimuestreo y profundidad de 24 bits, ambos recuentos iniciales bajaron a cero. Se conserva el suavizado de la imagen que ve el jugador.

**Partidas de comprobación.** Se enviaron eventos a SDL y a Chrome sobre la compilación de producción. Se probaron el arrastre, la rueda, el desplazamiento, la pausa, el cambio de luz, el centrado, dos clics bloqueados y un clic repetido. Las dos partidas llegaron a 5/5 en órdenes distintos y volvieron a 0/5 al reiniciar. En Chrome también se probaron la guía, el visor ampliado y una pantalla táctil emulada de 390 × 844 con pinza, centrado y toque en la brújula. Queda por evaluar la comodidad en un teléfono físico y con jugadores nuevos.

## Preparar la exposición

1. **Pregunta y alcance.** Explica cómo la oclusión transforma una escena de cinco objetos fijos en una búsqueda que requiere cambiar de punto de vista.
2. **Construcción.** Enseña el perfil de anillos de un pez o una esponja en `shared/`. Relaciona sus vértices, normales e índices con la silueta y el sombreado. Identifica las coordenadas UV que repiten la textura de arena.
3. **Transformaciones.** Pausa y reanuda la escena. Explica la traslación elíptica y la orientación tangente de un pez. Compara el crecimiento de una burbuja con la rotación y el escalado transitorios de un hallazgo.
4. **Luz y visibilidad.** Alterna entre sol y luna junto a la cueva. Señala el relleno ambiental, las caras orientadas al sol y el alcance localizado de la luz puntual.
5. **Selección y estado.** Intenta pulsar un tesoro oculto detrás de una roca, cambia de ángulo y recógelo. Contrasta la lectura del píxel con el cruce rayo-triángulo. Explica por qué registrar el ID una sola vez conserva el contador.
6. **Resultados.** Presenta capturas equivalentes y una tabla de corridas. Distingue los resultados medidos de las pruebas de usabilidad que aún queden por hacer. Concluye qué parte del trabajo facilita cada tecnología.

Para fundamentar la explicación de la selección web y del flujo de compilación, consulta la documentación de los proyectos. [Three.js Raycaster](https://threejs.org/docs/#api/en/core/Raycaster) · [Guía de Vite](https://vite.dev/guide/)
