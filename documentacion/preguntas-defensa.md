# Preguntas para la defensa de Los Tesoros Perdidos del Arrecife

**Programación de Gráficos por Computadora, PUCE, sede Manabí**

John Steven Lopez Velez y Samuel Andres Vega Mendoza

Cada respuesta se puede comprobar en el código enlazado. Para ensayar en pareja, uno puede formular la pregunta y el otro mostrar el efecto en pantalla antes de abrir el archivo.

## Escena y geometría

### 1. ¿Qué convierte la escena en un problema de gráficos 3D?

La posición de la cámara determina qué parte de cada pieza queda a la vista. Al rodear el naufragio cambia el orden en profundidad de la madera y la llave. El jugador descubre un ángulo desde el que el primer sólido que toca es el tesoro. Los cinco objetos están en el mismo espacio y se pueden recoger en cualquier orden.

Véanse [las ubicaciones y la cueva](../shared/generar.mjs) y [la estructura del casco](../shared/naufragio.mjs).

### 2. ¿Cómo se conserva el mismo arrecife en dos lenguajes?

El generador usa una semilla fija para las variaciones y guarda la geometría en `reef.json`. Los dos motores leen las mismas posiciones, mallas, materiales y relaciones entre grupos. Otro archivo contiene los límites de cámara, luces, tesoros y tiempos. La implementación de cada motor decide cómo dibujar esos datos.

Véanse [la semilla y el generador](../shared/generar.mjs), [la configuración](../shared/settings.json), [la carga en Python](../pyopengl/scene.py) y [la construcción en JavaScript](../threejs/src/world.js).

### 3. ¿Cómo se obtiene un modelo complejo a partir de formas básicas?

El barril reúne perfiles circulares de distintos radios y aros de hierro. Para las cajas se combinan prismas y listones diagonales. En la cueva se conectan perfiles irregulares para formar una bóveda. El contorno de cada componente ayuda a reconocerlo incluso al desactivar las texturas.

Véanse [`rings`, `tube` y `cuboid`](../shared/geometria.mjs), [`barrel` y `crate`](../shared/naufragio.mjs) y [`cave`](../shared/generar.mjs).

### 4. ¿Por qué usar índices si todos los triángulos tienen tres vértices?

Varios triángulos pueden reutilizar posición, normal y demás atributos. En la arena, dos triángulos forman una celda con cuatro vértices y seis índices. En una arista dura hacen falta dos normales diferentes aunque coincidan las posiciones. **F1** permite localizar las diagonales que dividen cada celda.

Véanse [`sandFloor`](../shared/generar.mjs) y [`Geometry`](../shared/geometria.mjs).

### 5. ¿Qué contienen el VAO, el VBO y el EBO?

El VBO almacena los atributos de los vértices. El VAO registra cómo leerlos, incluidos el tamaño, el paso y el desplazamiento de cada atributo, además del enlace al EBO. El EBO contiene los índices que usa `glDrawElements`. En la web, `BufferGeometry` reúne atributos e índices mediante una API de mayor nivel.

Véanse [`Renderer.__init__` y `draw_batch`](../pyopengl/renderer.py) y [`buildReef`](../threejs/src/world.js).

### 6. ¿Por qué hay más nodos que mallas?

Una malla describe geometría reutilizable. Un nodo coloca una copia con su material y transformación. En este arrecife, 374 nodos utilizan 185 mallas. Sumar una vez los índices de cada malla y dividir entre tres da 183 472 triángulos. Repetir la suma por nodo da 196 134. El total por nodo incluye los efectos que pueden estar ocultos.

Véanse [las mallas de las burbujas y la validación](../shared/generar.mjs), [el recurso generado](../shared/reef.json) y [la suma por nodo](../threejs/src/world.js).

### 7. ¿En qué se ahorra trabajo por fotograma?

El generador reúne geometría por material y grupo. Python prepara lotes que comparten transformación, transparencia y condición de sólido. Three.js reutiliza geometrías y materiales. Dos peces pueden compartir datos de vértices y mantener poses distintas. Esa reutilización, por sí sola, no demuestra que ambos salgan en una sola llamada de dibujo.

Un ejemplo concreto son las hojas. Antes tenían superficies superpuestas. Al conservar una sola superficie de doble cara se eliminaron 11 864 triángulos fuente del prototipo 3.0. El shader nativo usa `gl_FrontFacing` para invertir la normal del reverso. Para saber cuánto cambia la cadencia habría que medir las dos variantes en las mismas condiciones.

Véanse [`batch` y `grass`](../shared/generar.mjs), [`pack_scene`](../pyopengl/scene.py), [las normales de la vegetación](../pyopengl/shaders/reef.frag), [los mapas de geometrías y materiales](../threejs/src/world.js) y [los cambios de esta versión](cambios-v3.md).

## Transformaciones, cámara y animación

### 8. ¿Cómo llega un vértice a la pantalla?

Con vectores columna, `p_clip = P · V · M · p_local`. Se lee de derecha a izquierda. La matriz de modelo coloca el vértice en el mundo, la de vista lo expresa respecto de la cámara y la proyección lo lleva al espacio de recorte. Tras recortar y dividir por la componente homogénea `w`, el visor convierte las coordenadas normalizadas en posiciones de pantalla.

Véanse [`model`, `look_at` y `perspective`](../pyopengl/transforms.py), [`view_projection`](../pyopengl/camera.py) y [`reef.vert`](../pyopengl/shaders/reef.vert).

### 9. ¿Por qué importa el orden de las transformaciones?

Si se gira una tabla alrededor de su origen local y luego se coloca en el barco, conserva su punto de anclaje. Si primero se traslada y después se aplica una rotación respecto del origen mundial, la tabla puede describir una órbita. Aquí el modelo aplica escala local, rotación y traslación. Para una articulación se antepone la matriz del padre.

Véanse [`model`](../pyopengl/transforms.py) y [el producto de matrices en `frame`](../pyopengl/animation.py).

### 10. ¿Qué hace que una pieza lejana parezca pequeña?

La matriz de perspectiva hace que `w` dependa de la profundidad en coordenadas de cámara. Al dividir por `w`, el mismo ancho ocupa menos pantalla a mayor distancia. El ángulo vertical es de 47°. Al redimensionar, cambia la relación ancho/alto para conservar las proporciones. La rueda modifica la distancia de la cámara.

Véanse [`camera`](../shared/settings.json), [`perspective`](../pyopengl/transforms.py) y [`resize`](../threejs/src/main.js).

### 11. ¿Cómo se construye una cámara orbital y qué límites tiene?

Se calcula el ojo a partir del punto de interés, la distancia y dos ángulos. Arrastrar cambia los ángulos y WASD traslada el punto de interés según el rumbo. La distancia nominal se acota entre 5 y 25 unidades. Sobre las formaciones grandes se eleva el ojo de forma gradual. Una rampa radial protege también las crestas exteriores. Es una aproximación por zonas y alguna rama puede cruzar el encuadre.

Véanse [`Camera.eye`](../pyopengl/camera.py), [`ReefCamera.apply`](../threejs/src/camera.js) y [`rockZones` y `ridge`](../shared/settings.json).

### 12. ¿Cómo se consigue que la cola acompañe al pez mientras oscila?

Se sitúa su pivote en la unión con el cuerpo. La cola gira localmente según un seno y hereda la matriz del pez. Si el pez cambia de rumbo, también cambia la orientación mundial del eje de la cola. En Three.js, añadir el grupo hijo al padre produce esa composición.

Véanse [`swimmer`](../shared/fauna.mjs), [el caso `tail` en Python](../pyopengl/animation.py), [el montaje de la jerarquía web](../threejs/src/world.js) y [la prueba de pivotes en coordenadas locales](../pyopengl/test_v3.py).

### 13. ¿Cómo sabe el pez hacia dónde mirar? ¿Cómo se mueve el banco?

La derivada de la trayectoria elíptica da la tangente. `atan2` usa sus componentes para obtener el rumbo y la inclinación. En el banco, un líder desplaza al conjunto y cada miembro añade un desfase. Es una formación animada, sin un sistema autónomo de evasión de vecinos.

Véanse [`makeFish`](../shared/fauna.mjs) y [los casos `fish` y `schoolFish`](../threejs/src/animation.js).

### 14. ¿Por qué el cangrejo no atraviesa la arena al desplazarse?

El generador muestrea el terreno y precalcula poses de apoyo. Para las patas aplica la ley del coseno al problema de dos segmentos. Durante la marcha se interpolan la altura y los ángulos entre muestras. La oscilación de las patas disminuye en las pausas laterales. Si se cambia el relieve, hay que regenerar esas poses.

Véanse [`legPoses` y `makeCrab`](../shared/fauna.mjs) y [`pose` y `frame`](../pyopengl/animation.py).

### 15. ¿Qué mantiene las raíces de las algas en su sitio?

Las algas altas tienen tres segmentos enlazados. El primero rota alrededor de la raíz y los demás heredan ese movimiento con desfases locales. La punta acumula más desplazamiento que la base. Las matas sencillas oscilan como una unidad.

Véanse [`seaweed` y `grass`](../shared/generar.mjs) y [el caso `plant`](../threejs/src/animation.js).

### 16. ¿Por qué se usa el tiempo delta?

El tiempo transcurrido entre cuadros permite definir velocidades por segundo. Diez avances de 0,1 s deben producir la misma pose que uno de 1 s. Para impedir saltos de cámara tras una interrupción, el desplazamiento manual usa como máximo 0,1 s por actualización. Ese límite se aplica por separado del reloj ambiental.

Véanse [`test_animation_delta_and_pause`](../pyopengl/test_game.py), [el bucle de pygame](../pyopengl/main.py) y [`frame` en la web](../threejs/src/main.js).

### 17. ¿Cómo se puede ganar mientras el arrecife está en pausa?

**P** congela la fauna, el agua y el cronómetro. El control de cámara y la selección siguen disponibles. Las animaciones de hallazgo usan tiempo independiente, por lo que terminan incluso en pausa. La valva animada pertenece al grupo de la perla, así que pulsar una parte visible de la concha también registra el tesoro.

Véanse [`Game.advance`](../pyopengl/game.py), [`SearchGame.advance`](../threejs/src/game.js), [la jerarquía de `valva`](../shared/modelos.mjs) y [la prueba de selección en el cierre máximo de la concha](../threejs/src/tests/v3.test.js).

## Luz, color y materiales

### 18. ¿Qué aporta cada una de las tres luces?

La ambiental proporciona un nivel de iluminación general. La direccional diferencia las caras orientadas hacia la superficie de las que miran en sentido opuesto. La puntual concentra luz cálida en la cueva. Para distinguirla, conviene pausar, dejar **F3** en su estado inicial y alternar **F4** sin mover la cámara.

Véanse [los dos ambientes](../shared/settings.json), [`reef.frag`](../pyopengl/shaders/reef.frag) y [`createWater`](../threejs/src/water.js).

### 19. ¿Por qué las normales se transforman con la inversa transpuesta?

Una escala desigual puede romper la perpendicularidad si se transforma la normal igual que una tangente. Con la inversa transpuesta de la parte lineal, el producto escalar entre la normal transformada y la tangente transformada sigue siendo cero. Después de interpolar, el shader vuelve a normalizar el vector.

Véanse [las normales de cada nodo](../pyopengl/scene.py), [el shader de vértices](../pyopengl/shaders/reef.vert) y [el de fragmentos](../pyopengl/shaders/reef.frag).

### 20. ¿Qué indica el color de F6?

Cada componente de la normal mundial pasa del intervalo de −1 a 1 al intervalo de 0 a 1 mediante `0,5 · N + 0,5`. X controla rojo, Y verde y Z azul. Una cara horizontal con normal hacia arriba recibe aproximadamente `(0,5, 1, 0,5)`. El color permite reconocer caras invertidas y cambios bruscos de orientación.

Véanse [`uNormals`](../pyopengl/shaders/reef.frag) y [`showNormals`](../threejs/src/laboratory.js).

### 21. ¿Qué diferencia hay entre reflexión difusa y especular?

En escritorio la parte difusa usa `max(dot(N, L), 0)`. Al girar la cara, cambia la cantidad de luz incidente. El brillo especular también depende de la dirección de observación y la rugosidad. Three.js usa `MeshStandardMaterial`, por lo que el oro y la perla pueden mostrar reflejos distintos entre motores.

Véanse [`lambert` y `shine`](../pyopengl/shaders/reef.frag), [las propiedades de la paleta](../shared/generar.mjs) y [los materiales web](../threejs/src/world.js).

### 22. ¿Por qué la luz de la cueva pierde fuerza con la distancia?

En el shader de escritorio, la contribución difusa de la puntual se divide por el cuadrado de la distancia, con un mínimo de 0,6 en el denominador. Así se limita el valor junto a la fuente. En Three.js, la luz de la cueva usa exponente de decaimiento 2 y alcance 24. **L** cambia el ambiente completo. **F4** aísla la puntual.

Véanse [`toLamp` y `lamp`](../pyopengl/shaders/reef.frag) y [`cave`](../threejs/src/water.js).

### 23. ¿Qué debería cambiar al pulsar F2 y F3?

**F2** permite distinguir el grano de la textura repetida sobre la arena. Las coordenadas UV indican qué punto de la imagen muestrear y los colores por vértice siguen activos. **F3** devuelve las superficies a su color base, con la textura si sigue habilitada. La niebla puede seguir mezclando el color con el del agua.

Véanse [la textura procedural](../shared/arena.mjs), [las UV de `sandFloor`](../shared/generar.mjs), [el shader nativo](../pyopengl/shaders/reef.frag) y [`instrumentMaterials`](../threejs/src/laboratory.js).

### 24. ¿Cómo se simulan las cáusticas y las sombras de contacto?

Las cáusticas combinan ondas en coordenadas de mundo, resaltan franjas estrechas y dan más peso a las caras orientadas hacia arriba. Las sombras de contacto oscurecen previamente los vértices de arena próximos a huellas de objetos. Esta solución cuesta poco en cada cuadro, pero las huellas permanecen fijas y los peces no proyectan sombras dinámicas.

Véanse [`caustic`](../pyopengl/shaders/reef.frag), [la versión web](../threejs/src/laboratory.js) y [`footprints` en el terreno](../shared/generar.mjs).

### 25. ¿Por qué las burbujas transparentes requieren otro tratamiento?

Al dibujar los sólidos se conserva la profundidad. Las burbujas mezclan su color con el fondo, respetan la profundidad previa y no la sobrescriben. En escritorio, los lotes transparentes se ordenan de lejos a cerca por su centro. Si dos superficies transparentes se cruzan, ese orden aproximado puede producir errores locales.

Véanse [`translucent` en el renderizador](../pyopengl/renderer.py) y [`transparent` y `depthWrite`](../threejs/src/world.js).

## Selección, reglas y verificación

### 26. ¿Por qué la prueba de profundidad resulta esencial para un clic?

En escritorio se dibuja una pasada auxiliar. Un tesoro escribe su ID y los demás sólidos escriben cero. Si delante del cofre hay una roca, la prueba de profundidad conserva el fragmento de la roca. Al leer ese píxel se obtiene cero. Dibujar únicamente los tesoros permitiría recogerlos a través de las paredes.

Véanse [`draw` y `select`](../pyopengl/renderer.py) y [la comparación de máscaras en `verify`](../pyopengl/smoke.py).

### 27. ¿Por qué la selección en OpenGL usa un búfer R8 sin multimuestreo?

Los ID son etiquetas discretas. En un borde, promediar muestras del ID 4 y del fondo 0 podría producir 2, que corresponde a otra pieza. Un canal de ocho bits basta para los cinco códigos más el fondo. Se conserva una profundidad de 24 bits y se separa esta pasada del suavizado visual.

Véanse [`bind_picking`](../pyopengl/renderer.py) y [la salida de selección](../pyopengl/shaders/reef.frag).

### 28. ¿Cómo convierte Three.js un clic en una selección?

Se toma el rectángulo del lienzo, se normalizan las coordenadas a [−1, 1] y se invierte Y. `Raycaster` construye el rayo con la cámara vigente. Se recorren los impactos por distancia y se devuelve el ID del primer sólido visible o `null` si es decoración. Saltar una roca para buscar el siguiente tesoro rompería la oclusión.

Véanse [`pick`](../threejs/src/main.js), [`pickTreasure`](../threejs/src/world.js) y [la prueba con dos cajas](../threejs/src/tests/game.test.js).

### 29. ¿Qué evita que la malla de alambre permita hacer trampa?

**F1** cambia la forma de dibujar. En escritorio la pasada de selección sigue usando triángulos rellenos. En la web el rayo sigue comprobando las superficies de las mallas sólidas. Los huecos visuales entre aristas no abren un paso nuevo.

Véanse [la condición de `wire`](../pyopengl/renderer.py), [`instrumentMaterials`](../threejs/src/laboratory.js) y [`pickTreasure`](../threejs/src/world.js).

### 30. ¿Qué corrige el ensayo del giro de 105 por 25 píxeles?

Comprueba que el antiguo arrastre hacia la derecha y hacia abajo ya no revele la llave. En escritorio se inspecciona la máscara de ID. En la web se trazan rayos sobre muestras de la geometría. El barrido nativo combina cuatro objetivos, tres distancias, tres elevaciones y dieciocho rumbos. En esos 648 encuadres aparecieron como máximo cuatro ID a la vez. Un muestreo finito deja ángulos sin examinar.

Véanse [la regresión de Python](../pyopengl/smoke.py) y [la regresión web](../threejs/src/tests/reef.test.js).

### 31. ¿Por qué pedir una región continua de 9 × 9 píxeles?

Ochenta y un píxeles dispersos pueden formar una línea fina difícil de pulsar. Un cuadrado completo garantiza que un error de hasta cuatro píxeles en cada eje desde su centro aún alcanza la pieza en ese encuadre. La referencia es un visor de 936 × 594. Para evaluar la comodidad de jugadores reales haría falta una prueba con participantes.

Véanse [`click_center`](../pyopengl/smoke.py) y [`findAccessibleClick`](../threejs/src/tests/reef.test.js).

### 32. ¿Cómo se evita contar dos veces el cofre al pulsar su tapa y la base?

Ambas piezas heredan el ID de su grupo padre. Python guarda un diccionario por ID y JavaScript usa un conjunto de hallazgos. `discover` rechaza identificadores desconocidos o repetidos antes de iniciar efectos. El contador cambia en el primer clic válido y la pantalla final espera a que acabe la animación.

Véanse [los grupos de selección](../pyopengl/renderer.py), [la propagación del ID web](../threejs/src/world.js), [`Game.discover`](../pyopengl/game.py) y [`SearchGame.discover`](../threejs/src/game.js).

### 33. ¿Cómo se abre el cofre antes de que empiece a girar?

La tapa tiene un origen local en la bisagra trasera. En el primer 32 % del efecto, rota alrededor de X con una interpolación suave. El giro del conjunto espera hasta el 46 %. Ese intervalo deja ver las monedas y las gemas. La duración completa del hallazgo es de 1,55 s.

Véanse [la bisagra](../shared/modelos.mjs), [`discoverySeconds`](../shared/settings.json), [los casos `lid` y `treasure`](../threejs/src/animation.js) y las pruebas de apertura [en Python](../pyopengl/test_v3.py) y [en JavaScript](../threejs/src/tests/v3.test.js).

### 34. ¿Cómo se comprueba que las pistas respetan el orden libre?

Se pide una pista con **H**, se recoge una pieza distinta y se vuelve a pedir orientación. El algoritmo descarta los ID ya registrados y elige entre los pendientes con menos pistas recibidas. Primero reparte indicaciones generales y después muestra referencias más precisas. El cofre se puede recoger antes que la llave.

Véanse [`hint` en Python](../pyopengl/game.py), [`hint` en JavaScript](../threejs/src/game.js) y [la prueba de pistas progresivas](../pyopengl/test_game.py).

## Comparación y rendimiento

### 35. ¿Qué enseña cada tecnología y qué cuesta mantener?

PyOpenGL hace explícitos los atributos, las matrices, la compilación de shaders y el estado de profundidad. Three.js proporciona cámara, materiales y jerarquías, aunque hay que coordinar el tamaño CSS del visor, su búfer y los eventos del navegador. Esta diferencia describe tareas de programación. Para comparar horas de aprendizaje se necesitarían registros de tiempo.

Véanse [el renderizador nativo](../pyopengl/renderer.py), [el grafo de escena web](../threejs/src/world.js) y [la integración del navegador](../threejs/src/main.js).

### 36. ¿Cómo se distinguen un gesto táctil y un clic? ¿Qué necesita cada versión para ejecutarse?

En web, dos punteros activos cambian distancia y desplazamiento. La pinza invalida el clic al soltar. Con un puntero se aplica un umbral de cinco píxeles, como en escritorio. La versión nativa requiere Python, sus paquetes y OpenGL 3.3 Core. La web necesita WebGL 2 y se sirve por HTTP. Los recursos se cargan localmente.

Véanse [`bindControls`](../threejs/src/camera.js), [`Pointer`](../pyopengl/interaction.py), [la creación del contexto](../pyopengl/main.py) y [las instrucciones](../README.md).

### 37. ¿Qué mide F5 y por qué puede variar el número de triángulos?

El panel distingue el inventario del arrecife de lo que el motor envía a dibujar. Las piezas retiradas, los efectos y las pasadas adicionales cambian el segundo valor. En web, el contador del renderizador puede incluir geometría auxiliar. Una primitiva enviada puede quedar tapada o fuera de pantalla. La media de FPS usa cuadros acumulados divididos por segundos acumulados.

Véanse [`submitted`](../pyopengl/renderer.py), [`metrics`](../threejs/src/ui.js), [`FrameRate`](../pyopengl/game.py) y [`FrameMeter`](../threejs/src/game.js).

### 38. ¿Cómo se defiende la comparación de FPS?

Se mantienen el mismo equipo, visor interno de 936 × 594, cámara inicial, iluminación solar, animación activa y cinco piezas pendientes. Se ejecuta un motor a la vez. Tras cinco segundos de calentamiento se cuentan cuadros durante 30 s en tres ejecuciones por motor. Se comunica la mediana de las tres medias y su intervalo. Para cada ejecución, los milisegundos medios por cuadro son `1000 × segundos / cuadros`.

En el equipo de prueba, PyOpenGL registró una mediana de 153,97 FPS y Three.js de 199,999 FPS. Sus intervalos fueron de 153,05 a 154,13 FPS y de 199,996 a 199,999 FPS, respectivamente. En la ejecución mediana, el tiempo medio por cuadro fue de 6,49 ms y 5,00 ms. Se calcularon con cuadros y segundos originales para evitar el error de redondear antes de dividir.

Véanse [el modo de medición de escritorio](../pyopengl/main.py), [`Benchmark.frame`](../threejs/src/benchmark.js) y [las mediciones de la entrega](comparativa.md).

### 39. ¿El motor con más FPS tiene necesariamente un shader más rápido?

La medición incluye la actualización, el dibujo y la presentación. pygame solicita sincronización vertical y llama a `Clock.tick(144)`. El navegador programa los cuadros con `requestAnimationFrame`. El controlador y la frecuencia de refresco pueden limitar la cadencia. Para aislar el coste del shader habría que medir tiempo de GPU y mantener constantes las demás cargas.

Véanse [el bucle de pygame](../pyopengl/main.py), [el bucle web](../threejs/src/main.js) y [las condiciones de la comparación](comparativa.md).

### 40. ¿Qué ampliación demostraría mejor la calidad de la búsqueda?

Una prueba con jugadores nuevos permitiría medir cuánto tardan en localizar la llave y el cofre, cuántos clics fallan y cuántas pistas solicitan. Conviene alternar el orden de los motores para reducir la ventaja de conocer los escondites. Las pruebas geométricas actuales sirven como referencia de accesibilidad técnica.

Véanse [la búsqueda por máscaras](../pyopengl/smoke.py), [las pruebas con rayos](../threejs/src/tests/reef.test.js) y [el protocolo comparativo](comparativa.md).
