# Los Tesoros Perdidos del Arrecife · 3.0

Una expedición submarina en 3D para encontrar una brújula antigua, una llave dorada, un cofre, una perla y una moneda. Gira alrededor de las rocas, acércate a las colonias de coral y pulsa en la parte visible de cada pieza para anotarla en tu cuaderno de campo.

En **Mar Abierto 3.0** un cangrejo recorre el jardín de coral. El sendero de arena conduce al bosque de algas, al naufragio y a una gruta de cristales. Puedes recuperar las cinco piezas en cualquier orden. Mira cómo se abre la concha y rodea la carga del barco para encontrar la llave. El resplandor de la cueva guía hasta el cofre, cuya tapa gira sobre su bisagra al recogerlo.

[Ver el video de 3 min 25 s](documentacion/demostracion.mp4) · [Informe técnico](documentacion/informe-tecnico.pdf) · [Presentación editable](documentacion/presentacion.pptx) · [Cambios frente a la versión 2](documentacion/cambios-v3.md)

![La expedición y el cuaderno de campo en Three.js](documentacion/arrecife-web.png)

| Proyecto académico | |
| --- | --- |
| Asignatura | Programación de Gráficos por Computadora |
| Universidad | Pontificia Universidad Católica del Ecuador, sede Manabí |
| Integrantes | John Steven Lopez Velez y Samuel Andres Vega Mendoza |
| Docente | Ing. Victor Hugo Alonzo Palacios |

## Ejecutar en Windows

En VS Code, abre la carpeta que contiene este README y elige **Terminal → Nueva terminal** con PowerShell. La primera instalación necesita conexión para descargar dependencias. Después, los modelos, las texturas, las miniaturas y las fuentes se cargan desde el equipo.

Si ya instalaste las dependencias, ejecuta desde la raíz el comando de la versión que prefieras.

| Versión | Comando |
| --- | --- |
| Escritorio | `.\.venv\Scripts\python.exe pyopengl/main.py` |
| Navegador | `npm.cmd --prefix threejs run dev`. Abre la dirección local que imprime Vite. |

### Escritorio · Python, pygame y PyOpenGL

Usa Python 3.12 de 64 bits y un controlador con OpenGL 3.3 Core o superior. El entorno virtual queda dentro del proyecto.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r pyopengl/requirements.txt
.\.venv\Scripts\python.exe pyopengl/main.py
```

Si tu instalación expone `python`, puedes usar `python -m venv .venv` después de comprobar la versión con `python --version`. La ventana admite cambios de tamaño. Para fijar su tamaño inicial, añade por ejemplo `--width 1280 --height 760`.

### Navegador · JavaScript, Three.js y Vite

Usa Node.js 22.12 o superior, npm y un navegador con WebGL 2. Desde la raíz del proyecto ejecuta lo siguiente.

```powershell
npm.cmd --prefix threejs ci
npm.cmd --prefix threejs run dev
```

Abre la dirección local que imprime Vite. Para detener el servidor usa **Ctrl+C** en esa terminal. En macOS o Linux usa `npm` en lugar de `npm.cmd`. El comando `ci` instala las versiones del archivo de bloqueo.

## Controles

| Entrada | Acción |
| --- | --- |
| Arrastrar con el botón izquierdo | Girar alrededor del punto de interés |
| Rueda | Acercar y alejar |
| W / S | Avanzar o retroceder respecto de la vista |
| A / D | Desplazarse lateralmente |
| Clic izquierdo | Recoger un tesoro visible |
| C | Volver al encuadre inicial conservando los hallazgos, la iluminación, la pausa y la media de FPS |
| P | Pausar o reanudar peces, plantas, burbujas y efectos del agua |
| L | Alternar entre luz solar y lunar |
| H | Pedir una pista sobre una pieza pendiente. Las siguientes rondas dan más detalles |
| T | Mostrar u ocultar el cronómetro. La partida no tiene límite de tiempo |
| M | Activar o silenciar el ambiente y los efectos originales. El audio empieza apagado |
| R | Nueva partida. Restablece cámara, luz, reloj, animaciones, hallazgos, pistas, modos y FPS. Conserva la preferencia de audio |
| Esc | Cerrar la ficha o el panel. En escritorio también permite salir. En web abre o cierra la guía y sale del visor ampliado |
| Clic en una pieza registrada | Leer su descripción e historia en el cuaderno |

En una pantalla táctil, gira con un dedo, desplázate o cambia el zoom con dos dedos y toca para recoger. El botón **Centrar cámara** equivale a **C**. En el visor web ampliado y en móvil el contador permanece a la vista.

Con **P** se detienen el ambiente y el cronómetro. La cámara, la selección y los efectos de hallazgo siguen activos. Cada pieza se registra una vez y se eleva, gira y crece durante 1,55 s. El reloj se detiene al recoger la quinta pieza. La pantalla final muestra la colección, el tiempo y las pistas. Elige **Seguir explorando** para conservar los hallazgos o **Reiniciar** para otra partida.

## Laboratorio gráfico

Usa **Laboratorio** en escritorio o **Modo técnico** en la web. Para emplear las teclas de función en el navegador, pulsa primero una zona vacía del visor. En algunos portátiles hace falta mantener Fn. Repite la tecla para restaurar la opción sin perder la vista ni el progreso.

| Tecla | Qué observar |
| --- | --- |
| F1 | Aristas de los triángulos. La selección sigue usando superficies sólidas |
| F2 | Desactiva la textura repetida de la arena. Permanecen los colores de vértice |
| F3 | Elimina el sombreado de las superficies para ver su color base |
| F4 | Apaga solo la luz puntual de la gruta. Prueba con **L** en modo lunar y la escena pausada |
| F5 | FPS recientes y medios, milisegundos por cuadro, geometría, posición de cámara y estados |
| F6 | Normales en color. X, Y y Z se convierten en rojo, verde y azul mediante `0,5 × N + 0,5` |

![Ventana de PyOpenGL con el cuaderno y el laboratorio](documentacion/arrecife-escritorio.png)

| Luz lunar | Misma vista con F4 | Orientación de las superficies |
| --- | --- | --- |
| ![Luz dorada en la gruta](documentacion/capturas/lunar.png) | ![Gruta sin luz puntual](documentacion/capturas/sin-foco.png) | ![Normales en RGB](documentacion/capturas/normales.png) |

## Organización

| Ruta | Contenido |
| --- | --- |
| `shared/settings.json` | Cámara, controles, luces, animaciones y catálogo de tesoros |
| `shared/reef.json` | Mallas, normales, índices, materiales, posiciones y grupos de la escena común |
| `shared/*.mjs` | Generadores deterministas de geometría, arena, modelos, fauna y naufragio |
| `assets/` | Textura repetible de arena y miniaturas de los modelos |
| `pyopengl/` | Aplicación SDL/pygame, matrices, shaders GLSL y pruebas |
| `threejs/` | Aplicación WebGL, cuaderno HTML/CSS, controles y pruebas |
| `documentacion/` | Informe, matriz de cumplimiento, capturas, mediciones, presentación, guiones y video |

Los recursos generados están incluidos. Para modificar la geometría edita los generadores y ejecuta `node shared/generar.mjs` desde la raíz. Entrega `shared/reef.json` y `assets/sand.png` junto a los generadores. Si cambia un tesoro, instala Pillow con `.\.venv\Scripts\python.exe -m pip install Pillow` y regenera las miniaturas con `.\.venv\Scripts\python.exe assets/miniaturas.py`. Pillow solo se necesita para esa tarea.

## Verificar una entrega

Desde la raíz, con las dependencias instaladas, ejecuta lo siguiente.

```powershell
.\.venv\Scripts\python.exe -m compileall -q pyopengl
.\.venv\Scripts\python.exe -m unittest discover -s pyopengl -p "test_*.py"
.\.venv\Scripts\python.exe pyopengl/main.py --smoke
npm.cmd --prefix threejs test
npm.cmd --prefix threejs run build
```

La prueba `--smoke` crea una ventana OpenGL oculta, comprueba píxeles renderizados y utiliza la ruta de selección de la partida. Para guardar el primer fotograma añade `--capture arrecife.png`. Las pruebas web lanzan rayos contra las mallas reales. Ambos motores comprueban que la llave y el cofre queden tapados al inicio y que, explorando, las cinco piezas tengan una zona de clic continua. Para inspeccionar la compilación de `threejs/dist/`, ejecuta `npm.cmd --prefix threejs run preview`.

En la [comparativa técnica](documentacion/comparativa.md) están las seis mediciones, el protocolo y sus límites. Para revisar la entrega consulta la [matriz de la rúbrica](documentacion/cumplimiento-rubrica.md), el [informe en Markdown](documentacion/informe-tecnico.md) y las [decisiones técnicas](documentacion/decisiones-tecnicas.md). Para la defensa utiliza el [guion de exposición](documentacion/guion-exposicion.md), las [preguntas](documentacion/preguntas-defensa.md) y el [guion del video](documentacion/guion-video.md).

## Solución de problemas

| Síntoma | Qué comprobar |
| --- | --- |
| Windows no reconoce `py` o abre Microsoft Store | Comprueba el ejecutable de Python 3.12 con `python --version`. Usa su ruta para crear el entorno virtual. |
| El entorno virtual apunta a un Python que ya no existe | Con Python 3.12 disponible, ejecuta `py -3.12 -m venv --upgrade .venv` y repite la instalación de los paquetes de escritorio. |
| `ModuleNotFoundError` al iniciar | Repite la instalación y el arranque con el mismo `.venv\Scripts\python.exe`. |
| PowerShell bloquea `npm.ps1` o la activación | Los comandos de esta guía invocan `npm.cmd` y el ejecutable del entorno virtual directamente. |
| Falla la creación del contexto GL o WebGL | Comprueba el controlador de la GPU y la aceleración gráfica del navegador. Prueba desde una sesión de escritorio con acceso a GPU. |
| Faltan modelos o texturas | Comprueba que la descarga conserve juntas las carpetas `shared`, `assets`, `pyopengl` y `threejs`. Abre la web mediante la dirección de Vite. |
| El clic no recoge una pieza | Gira o acércate hasta ver un fragmento del tesoro. El objeto sólido más cercano tapa lo que queda detrás. Suelta el botón sin arrastrar. |
| Una rama cruza la cámara | Pulsa C para recuperar la vista inicial. R también borra la partida. |
| El sonido está apagado | Pulsa M dentro del juego. Si el dispositivo no está disponible puedes seguir jugando en silencio. |
| F1 o F5 activa el navegador | Usa los botones de Modo técnico o devuelve el foco al visor. |
| La media parece limitada por el monitor | Revisa el refresco, la sincronización vertical y el tamaño del búfer. Usa el protocolo de comparación para registrar las condiciones. |

Los modelos, la arena, los iconos y las miniaturas se construyeron para este proyecto. Las fuentes Barlow, Barlow Condensed e IBM Plex Mono se distribuyen bajo SIL OFL. Los avisos de las fuentes y de Three.js acompañan la versión web en `threejs/public/licencias/`.
