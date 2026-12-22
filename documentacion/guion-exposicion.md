# Guion de exposición de Los Tesoros Perdidos del Arrecife

**Duración prevista de 12 minutos**

John Steven Lopez Velez presenta los primeros seis minutos. Samuel Andres Vega Mendoza presenta los seis siguientes. Las preguntas quedan para después del cierre.

[Presentación editable con notas](presentacion.pptx) · [Preguntas para ensayar](preguntas-defensa.md) · [Resultados y condiciones de medición](comparativa.md)

## Antes de empezar

1. Desde la raíz, abrir el escritorio con `.\.venv\Scripts\python.exe pyopengl/main.py`. En otra terminal usar `npm.cmd --prefix threejs run dev` y abrir la dirección local que indique Vite. Para la demostración interactiva, usar la dirección normal sin el parámetro de medición.
2. Dejar las aplicaciones y las diapositivas abiertas. En VS Code fijar las pestañas de [geometría](../shared/generar.mjs), [vértices](../pyopengl/shaders/reef.vert), [animación](../pyopengl/animation.py), [selección web](../threejs/src/world.js) y [selección nativa](../pyopengl/renderer.py). Marcar los fragmentos indicados abajo y ampliar la letra.
3. Comprobar el foco antes de pulsar una tecla de función. En la web, hacer clic en arena despejada dentro del visor. El menú **Modo técnico** ofrece los mismos controles. En escritorio se accede también desde **Laboratorio**. Si el teclado del portátil reserva las teclas de función, usar el menú.
4. Ensayar el giro de la llave y el del cofre. Las cifras de desplazamiento son referencias para el ratón. La rueda depende del dispositivo. Guiarse por la caja de madera, la argolla y la entrada iluminada. Con **C** se recupera la cámara inicial y se mantienen los hallazgos. **R** inicia una partida nueva.

## John, de 00:00 a 06:00

### 00:00 a 00:35. Diapositiva 1. La pregunta de partida

**En pantalla.** Dejar la portada. Señalar la luz de la cueva y después la caja del naufragio.

> Buenos días. Somos John Steven Lopez Velez y Samuel Andres Vega Mendoza. ¿Dónde esconderían un cofre si el jugador ya puede mirar hacia la cueva desde el primer instante? En nuestra expedición hay cinco tesoros. El jugador puede empezar por cualquiera, pero necesita buscar un ángulo desde el que alcance la pieza con el ratón. Vamos a mostrar cómo resolvemos esa búsqueda en dos entornos gráficos.

### 00:35 a 01:35. Diapositiva 2. Una escena para dos entornos

**En pantalla.** Comparar los dos visores. Pasar a pygame y pulsar **R** y **P**. Hacer clic en el frente de madera de la caja situada a la derecha del sendero. Mantener visible el 0/5.

> Los corales enmarcan la brújula. El sendero claro pasa junto a la moneda. A la izquierda, una concha destaca entre las algas. Al fondo se distinguen el naufragio y la entrada de la cueva. Las cinco regiones pertenecen a un solo espacio. El clic sobre la caja falla porque hay madera delante de la llave.
>
> El generador deja las mallas y las posiciones en el mismo archivo para los dos motores. La cámara y los tiempos también son comunes. En Python controlamos directamente los búferes y los shaders. En JavaScript usamos los grupos y materiales que ofrece Three.js.

**Código de apoyo.** Mostrar `locations` y `random(80452)` en [generar.mjs](../shared/generar.mjs). Basta con identificar una posición y la semilla. Evitar abrir el JSON completo durante la charla.

### 01:35 a 02:35. Diapositiva 3. Triángulos y normales

**En pantalla.** Con la cámara fija y el juego pausado, activar **F1**, señalar las diagonales del suelo y volver a pulsar **F1**. Activar **F6**, señalar el plano verde de arena y restaurar con **F6**.

> La malla de arena está formada por celdas. Cada celda necesita cuatro vértices y dos triángulos. Podemos compartir los vértices que tienen los mismos atributos. El VBO almacena esos datos, el EBO guarda los índices y el VAO indica cómo leerlos. En toda la escena, 185 mallas sirven para colocar 374 nodos.
>
> Cada normal indica hacia dónde apunta una superficie. F6 representa sus componentes X, Y y Z mediante rojo, verde y azul. El verde intenso del suelo indica que la normal apunta principalmente hacia arriba.

**Fragmento.** Mostrar la línea de [`sandFloor`](../shared/generar.mjs) que reúne dos ternas de índices. Señalar que ambos triángulos comparten los vértices `b` y `c`.

```js
data.indices.push(a,c,b,b,c,d);
```

### 02:35 a 03:55. Diapositiva 4. Del modelo al visor

**En pantalla.** Mantener **D** un instante para desplazar el objetivo hacia el barco. Arrastrar para girar, acercar con la rueda y volver con **C**. Mostrar [`reef.vert`](../pyopengl/shaders/reef.vert).

```glsl
vec4 position = uModel * vec4(aPosition, 1.);
```

Al final de la misma función aparece la segunda operación.

```glsl
gl_Position = uVP * position;
```

> Si partimos de una esquina de una tabla, la matriz de modelo aplica escala y rotación y la coloca en el mundo. La matriz de vista expresa ese punto desde la cámara. La proyección lo lleva al espacio de recorte. En nuestro código, uVP ya contiene proyección por vista, así que el producto completo se lee de derecha a izquierda.
>
> Tras el recorte y la división por w, una tabla más lejana ocupa menos pantalla. El campo vertical es de 47 grados. La rueda cambia la distancia al objetivo. La cámara eleva el ojo al acercarse a las formaciones principales para evitar entrar en ellas.

Si se pide la composición en CPU, abrir [`Camera.view_projection`](../pyopengl/camera.py) y [`perspective` y `look_at`](../pyopengl/transforms.py).

### 03:55 a 05:05. Diapositiva 5. Movimiento local

**En pantalla.** Pulsar **P** para reanudar. Señalar la cola de un pez y el avance lateral del cangrejo. Volver a pausar. Recoger la brújula y repetir el clic durante el giro. El marcador debe conservar el 1/5.

> El pez sigue una trayectoria elíptica. Su tangente determina hacia dónde mira. El cuerpo desplaza la cola y esta puede oscilar alrededor de su unión con el pez. Las patas del cangrejo heredan el desplazamiento del cuerpo y alternan el apoyo sobre la arena.
>
> Las oscilaciones dependen de los segundos transcurridos. Si cambian los FPS, cambia el número de muestras del movimiento. Al pausar, detenemos la fauna y el cronómetro. El efecto de un hallazgo usa su propio tiempo y puede terminar. Repetir el clic no suma una entrada.

**Fragmento.** En [`AnimatedGroups.frame`](../pyopengl/animation.py), mostrar la rama `tail` y la composición al final del bucle.

```python
local = model(p, r, s)
matrices[name] = matrices[parent] @ local if parent else local
```

### 05:05 a 06:00. Diapositiva 6. Textura frente a iluminación

**En pantalla.** Pulsar **F2** y observar el sendero. Restaurar con **F2** antes de alternar **F3**. Dejar la iluminación activa al final.

> La arena usa coordenadas UV calculadas a partir de X y Z para repetir una textura propia. Cuando la quitamos desaparece el grano. El relieve permanece porque pertenece a la malla. El oscurecimiento junto a las rocas se precalcula en el color de los vértices y permanece fijo.
>
> Al desactivar la iluminación se pierde parte del volumen que percibimos en la madera. El reflejo de un material depende también del observador y de la rugosidad. Samuel va a aislar una sola fuente de luz dentro de la cueva.

Si el docente pide el cálculo, señalar `texture(uSand, vUV)` y `max(dot(N, L), 0.)` en [`reef.frag`](../pyopengl/shaders/reef.frag).

## Samuel, de 06:00 a 12:00

### 06:00 a 07:05. Diapositiva 7. La cueva como experimento de luz

**En pantalla.** Cambiar a Three.js. Dar foco al visor, pulsar **R** y **P**. Desde la vista inicial, arrastrar unos 135 píxeles a la derecha, sin cambiar la altura, y acercar la cueva con la rueda. Pulsar **L**. Sin mover la cámara, apagar y encender la puntual con **F4**. Volver al modo solar con **L**.

> La luz ambiental mantiene legibles las caras en sombra. La direccional resalta las que apuntan hacia la superficie. Al pasar a la noche cambia todo el ambiente. Para estudiar la puntual mantenemos ese ambiente fijo y apagamos solo la fuente de la cueva.
>
> Miren la arena frente al cofre. Pierde el reflejo cálido, mientras los cristales mantienen su color emisivo. El aporte de la puntual disminuye con la distancia. Three.js utiliza un exponente de decaimiento de dos y limita su alcance.

**Código de apoyo.** Abrir [`createWater`](../threejs/src/water.js) en la creación de `PointLight` y en la asignación de `cave.intensity`. No confundir esta luz con el destello breve de cada hallazgo.

### 07:05 a 08:40. Diapositiva 8. Qué recibe el clic

**En pantalla.** Pulsar **C** y hacer clic en la madera. Repetir el antiguo arrastre de 105 píxeles a la derecha y 25 hacia abajo. La llave continúa tapada. Volver con **C**, rodear el barco por el costado y señalar la argolla sin pulsarla. Volver con **C** y recoger brújula, moneda y perla. Si se desea mostrar una pista, pulsar **H** una sola vez.

> En PyOpenGL se dibuja una segunda pasada cuando pulsamos. Cada tesoro escribe su identificador y los demás sólidos escriben cero. La prueba de profundidad conserva el valor más cercano. Un búfer independiente sin multimuestreo evita que el borde entre dos objetos mezcle sus códigos.
>
> En Three.js convertimos el puntero en un rayo desde la cámara. Recorremos las intersecciones por distancia. Si lo primero que aparece es madera, la función devuelve un resultado vacío. Al rodearla, el rayo ya puede alcanzar la llave.

**Fragmento.** Mostrar [`pickTreasure`](../threejs/src/world.js). Detenerse en el `return` dentro del bucle. Compararlo con la lectura de un píxel mediante `glReadPixels` en [`Renderer.select`](../pyopengl/renderer.py).

```js
const hits = raycaster.intersectObjects(world.solids, false);
for (const { object } of hits) {
  if (!visible(object)) continue;
  return object.userData.treasure ?? null;
}
```

### 08:40 a 09:35. Diapositiva 9. Abrir el cofre antes de la llave

**En pantalla.** Recuperar la cámara con **C**, girar a la derecha y acercarse a la cueva. Pulsar la cerradura. Dejar que el público vea las monedas antes del giro. Comprobar el 4/5 y la llave pendiente.

> La llave todavía figura como pendiente. La regla de búsqueda permite abrir primero el cofre. La tapa es hija del grupo del cofre y su origen está en la bisagra posterior. Gira sobre el eje X y después empieza el giro del conjunto. La tapa y la base comparten un ID. Pulsar cualquiera de ellas registra un único tesoro.

Mostrar el grupo `tapa` en [`makeTreasure`](../shared/modelos.mjs) o el caso `lid` en [`animateGroups`](../threejs/src/animation.js). El giro de la tapa ocupa el primer 32 % del efecto de 1,55 s. El conjunto empieza a girar al 46 %.

### 09:35 a 10:30. Diapositiva 10. Accesibilidad y victoria

**En pantalla.** Volver con **C**, arrastrar unos 294 píxeles a la izquierda, acercar tres pasos y pulsar el metal de la llave bajo las tablas. Esperar la victoria. Seleccionar **Seguir explorando**, abrir la ficha de la brújula y cerrarla.

> Las pruebas de ambos motores buscan un cuadrado continuo de nueve por nueve píxeles por tesoro. Así, un pequeño error alrededor del centro sigue dando un clic válido. En los 648 encuadres de la prueba nativa aparecieron como máximo cuatro tesoros a la vez. Es una muestra de posiciones y deja ángulos intermedios sin estudiar.
>
> Al alcanzar cinco identificadores distintos, el cronómetro queda detenido. La pantalla final espera a que termine el último efecto. Al seguir explorando, el cuaderno permanece completo.

La evidencia está en [`click_center` y el barrido de cámara](../pyopengl/smoke.py) y [`findAccessibleClick`](../threejs/src/tests/reef.test.js).

### 10:30 a 11:30. Diapositiva 11. Qué mide el rendimiento

**En pantalla.** Devolver el foco al visor, mostrar **F5** unos segundos y cerrarlo con la misma tecla. Volver a la tabla de la presentación. Distinguir los FPS en vivo, con la partida ya terminada, de las seis ejecuciones independientes de la tabla.

> Usamos la vista inicial con luz solar, animaciones activas y cinco piezas pendientes. En ambos motores fijamos el visor en 936 por 594 píxeles. Tras cinco segundos de calentamiento, medimos tres ejecuciones independientes de treinta segundos por motor.
>
> La mediana fue de 153,97 FPS en PyOpenGL y casi 200 FPS en Three.js. Las tres corridas de escritorio superaron el objetivo de 144 FPS de pygame. El navegador, con requestAnimationFrame, se mantuvo cerca de los 200 Hz del monitor. Estas cifras incluyen el bucle completo. Para comparar el coste de los shaders habría que medir el tiempo de GPU por separado.

**Si preguntan por el cálculo**, ordenar las tres medias de cada motor y tomar la central. En escritorio el intervalo fue de 153,05 a 154,13 FPS y en la web de 199,996 a 199,999 FPS. Conservar tres decimales en la web permite apreciar esa variación. En la ejecución mediana de escritorio, 4620 cuadros en 30,005 s equivalen a 153,97 FPS. Para los milisegundos por cuadro, usar los datos sin redondear. El cociente `30,005 × 1000 / 4620` da 6,49 ms. En la ejecución mediana web, `30,0002 × 1000 / 6000` da 5,00 ms.

Consultar [el equipo y las corridas](comparativa.md), [el bucle nativo](../pyopengl/main.py) y [`Benchmark.frame`](../threejs/src/benchmark.js). La sincronización vertical solicitada y el objetivo de `Clock.tick(144)` no garantizan una cadencia exacta.

### 11:30 a 12:00. Diapositiva 12. Cierre

**En pantalla.** Mostrar el 5/5 de la captura de la partida grabada. En ella se acumularon 51 segundos de exploración y se solicitó una pista. La demostración en vivo puede terminar con otro tiempo si se mantiene la pausa durante más tiempo. Volver brevemente al navegador y pulsar **R** para enseñar el 0/5. Cerrar con la diapositiva final.

> El clic que falló al principio y el que recuperó la llave pertenecen al mismo arrecife. Cambiamos el punto de observación. PyOpenGL resolvió la visibilidad con profundidad y Three.js con un rayo. Ambas versiones conservaron el orden libre y un único registro por pieza. El siguiente paso sería observar a jugadores que desconozcan los escondites y comprobar qué pistas les resultan útiles.

## Referencia rápida para el ensayo

Tomar como origen la esquina superior izquierda del **visor 3D de 936 × 594**. Con otro tamaño conviene usar las referencias visuales. Empezar cada giro con **C**, sin combinarlo con movimientos anteriores.

| Objetivo | Gesto desde la cámara inicial | Punto aproximado del visor |
| --- | --- | --- |
| Comprobar dos bloqueos | Pulsar la madera y la roca delante de la cueva | (735, 352) y (553, 299) |
| Brújula | Pulsar el disco verde de la izquierda | (321, 433) |
| Moneda | Buscar la estrella sobre el sendero | (447, 341) |
| Perla | Pulsar la zona clara de la concha rosada | (345, 348) |
| Cofre | Arrastrar 134 px a la derecha y acercar cinco pasos | (403, 296) |
| Llave | Arrastrar 294 px a la izquierda y acercar tres pasos | (364, 502) |

Si una notificación web tapa el clic, cerrarla y enfocar el visor. Como alternativa para ampliar la llave, desde **C** mantener **D** aproximadamente 1,5 s y después **S** unos 0,4 s. Arrastrar unos 270 px a la izquierda y acercar hasta ver la unión entre la argolla y el vástago.

**Si falla la proyección del juego**, mantener el relato con las capturas incluidas en las diapositivas. La [llave](capturas/llave.png), la [apertura](capturas/apertura.png) y la [victoria](capturas/victoria.png) documentan estados reales. El cronómetro refleja solo la exploración activa y excluye las pausas.
