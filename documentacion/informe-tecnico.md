# Los Tesoros Perdidos del Arrecife

**Informe técnico · Versión 3.0**

Pontificia Universidad Católica del Ecuador, sede Manabí<br>
Programación de Gráficos por Computadora

**Integrantes**<br>
John Steven Lopez Velez<br>
Samuel Andres Vega Mendoza

**Docente**<br>
Ing. Victor Hugo Alonzo Palacios

![El jardín, el sendero y el naufragio en la vista inicial de PyOpenGL](capturas/inicio.png)

## 01. Una escena para explorar

### Introducción y problema

En el arrecife, una llave descansa entre una caja y el casco de un barco. Al desplazar la cámara, la argolla aparece en el hueco bajo unas tablas. Esa acción plantea una pregunta de gráficos por computadora. ¿Cómo conseguir que el objeto que el jugador puede recoger coincida con la superficie que realmente ve?

La segunda versión permitía exponer las cinco piezas con un arrastre de 105 píxeles a la derecha y 25 hacia abajo en un visor de 936 × 594. El reto consiste en mantener la libertad de búsqueda y dar al jugador motivos para cambiar de punto de vista. Para ello se reorganizaron los obstáculos y se compararon dos métodos de selección.

### Objetivos

El objetivo general es construir y evaluar una misma escena tridimensional interactiva en Python con PyOpenGL y en JavaScript con Three.js. Los objetivos específicos son relacionar matrices e iluminación con cambios visibles, comprobar la accesibilidad de cada objeto y comparar la complejidad, el aprendizaje, la interacción, la portabilidad y la cadencia de ambas aplicaciones.

### Diseño conceptual

![La brújula junto al sendero y la concha](capturas/jardin.png) ![Costado, vela, cajas y barriles del naufragio](capturas/naufragio.png)

*Figura 1. El jardín introduce el clic. El mástil y la vela orientan al jugador hacia el cargamento, donde conviene buscar una abertura lateral.*

| Región | Hallazgo | Indicio ambiental |
| --- | --- | --- |
| Jardín de coral | Brújula antigua | Aguja roja sobre una esfera verde junto a las esponjas. |
| Sendero de arena | Moneda dorada | Una estrella en relieve entre piedras bajas. |
| Bosque de algas | Perla brillante | Una concha rosada se entreabre junto a los tallos. |
| Naufragio | Llave dorada | La carga y los tablones dejan una abertura lateral. |
| Cueva | Cofre del tesoro | Una luz cálida alcanza el suelo detrás de la roca. |

## 02. Arquitectura y modelado geométrico

### Una sola descripción del arrecife

`shared/settings.json` reúne cámara, luces, animaciones y catálogo. `shared/generar.mjs` distribuye la escena con una semilla fija y escribe `shared/reef.json`. Cada nodo enlaza una malla y un material. Un grupo añade un sistema de coordenadas local y puede depender de otro grupo. Ambos motores leen estos datos al iniciar.

`shared/geometria.mjs` ofrece cajas, elipsoides, tubos y perfiles. Un pez surge al unir anillos de distinto radio. El casco sigue varias filas de tablas sobre cuadernas curvas. La cueva enlaza perfiles irregulares para formar entrada, bóveda y lomo. Para apoyar las colonias en la roca se interpola la altura de los triángulos mediante coordenadas baricéntricas.

![Estructura triangular del terreno y de las colonias en modo de líneas](capturas/malla.png)

*Figura 2. F1 revela la triangulación y el mayor espaciado de la retícula en los bordes del fondo.*

### Qué se cuenta

Cada terna de índices define un triángulo [1, 2]. La escena contiene **185 mallas fuente, 374 nodos y 173 grupos**. Las mallas suman 183 472 triángulos. Al sumar los triángulos de todos los nodos, incluidas las repeticiones, se obtienen **196 134**, incluidos 5 580 de efectos que permanecen ocultos al inicio. La segunda versión contaba 75 mallas, 125 nodos y 166 587 triángulos contando repeticiones.

El total del archivo difiere del envío de un cuadro. Una malla puede estar inactiva, salir del encuadre o dibujarse en más de una pasada. Además, la prueba de profundidad puede descartar sus fragmentos.

## 03. Del modelo a la pantalla

### Transformaciones tridimensionales

Con vectores columna, cada vértice local p se transforma hasta alcanzar el espacio de recorte [3].

> p (recorte) = P × V × M × (x, y, z, 1)

La matriz de modelo M aplica escala, rotación y traslación al objeto. La vista V expresa su posición respecto del ojo. La proyección P lleva el punto al espacio de recorte. Tras recortar y dividir por la componente homogénea w, el visor transforma las coordenadas normalizadas en posiciones de pantalla. En perspectiva, dos objetos del mismo tamaño ocupan áreas distintas si están a diferente profundidad.

Para una articulación, la matriz mundial resulta de multiplicar la matriz del padre por la matriz local del hijo [4]. La cola de un pez gira sobre su unión con el cuerpo. Si se rotara directamente alrededor del origen mundial, describiría un arco alejado del pez.

### Cámara y proyección

| Parámetro | Valor compartido | Efecto en la vista |
| --- | --- | --- |
| Objetivo inicial | (0, 2, 0) | La órbita conserva el centro de interés. |
| Distancia orbital | 18 al inicio, de 5 a 25 | La rueda modifica el radio. |
| Elevación | 0,215 rad al inicio | Sus límites son 0,12 y 1,08 rad. |
| Campo vertical | 47° | La relación ancho/alto ajusta el eje horizontal. |
| Planos de recorte | 0,12 y 130 | Acotan el intervalo proyectado en profundidad. |

La órbita usa el seno y el coseno del giro y la elevación. Cada píxel de arrastre equivale a 0,005 rad. Por eso el gesto de 105 × 25 desde el inicio produce un giro de −0,525 rad y una elevación de 0,340 rad. WASD traslada el objetivo según el rumbo. Huellas rectangulares protegen la bóveda y el mástil y una rampa radial eleva la cámara sobre la cresta exterior.

### Comprobación matemática

En `pyopengl/transforms.py`, `look_at` construye una base ortonormal y `perspective` calcula la proyección. En `threejs/src/camera.js`, `PerspectiveCamera` recibe los mismos parámetros [5]. La prueba de Python proyecta el objetivo y comprueba que sus componentes horizontales y verticales queden en el centro. Con C se recupera la órbita inicial conservando los hallazgos.

## 04. Normales, materiales y texturas

Una normal N representa la orientación de una superficie. Para un triángulo se obtiene normalizando el producto vectorial de dos aristas no paralelas. Cuando hay escala no uniforme, la normal se transforma con la inversa transpuesta de la parte lineal de la matriz de modelo y se vuelve a normalizar [6]. Para las hojas de doble cara, el shader nativo invierte el signo en el reverso de la superficie.

![La dirección de las normales se codifica en color](capturas/normales.png) ![El color de los materiales al retirar el cálculo de luz](capturas/sin-luz.png)

*Figura 3. F6 codifica XYZ como RGB mediante 0,5 × (N + 1). La arena apunta hacia arriba y se ve verde. F3 muestra los colores de superficie sin el cálculo de iluminación.*

### Textura y coordenadas UV

`shared/arena.mjs` genera un PNG periódico de 384 × 384 con grano, ondulaciones y un patrón de líneas claras. El suelo usa u = x / 6,6 y v = z / 6,6. Al repetirse, el mapa cubre el fondo sin necesitar una imagen del tamaño de la escena. El color de cada vértice aclara el sendero y oscurece el bosque.

![El patrón animado permanece al retirar la textura de arena](capturas/sin-texturas.png) ![Vista normal con la textura de arena activa](capturas/inicio.png)

*Figura 4. Al desactivar el mapa con F2 desaparece el grano. Las bandas luminosas permanecen porque el shader las calcula en coordenadas del mundo.*

La madera combina tonos por tabla y vetas triangulares. El metal envejecido alterna hierro y pátina. El oro tiene una rugosidad de 0,31 y una metalicidad de 0,28. La perla combina rugosidad 0,13 con emisión azulada para sugerir nácar. Estos valores dan una apariencia estilizada y no proceden de mediciones de materiales.

## 05. La iluminación de la gruta

![Entrada de la cueva con luz solar](capturas/solar.png) ![La misma entrada con luz lunar](capturas/lunar.png)

*Figura 5. Con L cambia la luz ambiental, la dirección principal y el color del agua. La iluminación local conserva la entrada como referencia cálida.*

### Tres contribuciones permanentes

La luz ambiental rellena las caras en sombra. La direccional proporciona una dirección L común y destaca las caras orientadas hacia la superficie. La puntual parte de x = 1,73, y = 1,73, z = −5,43 y pierde intensidad al aumentar la distancia d. En el shader nativo, con N y L unitarios, la contribución difusa direccional se pondera por max(0, N · L). Para la lámpara, se recalcula la dirección por fragmento y se divide el término difuso por max(d², 0,6).

Three.js usa una luz puntual con exponente 2 y alcance 24. La biblioteca suaviza la caída cerca de ese límite [7]. Los cristales incluyen emisión propia. Durante un hallazgo se añade un destello transitorio localizado sobre la pieza.

![Cueva lunar sin la lámpara](capturas/sin-foco.png) ![Cueva lunar con la lámpara](capturas/lunar.png)

*Figura 6. Con la misma cámara y luz lunar, F4 aísla la lámpara. Sin ella, las puntas de los cristales siguen visibles, pero la arena y el cofre pierden luz.*

### Profundidad y sombras de contacto

La niebla reduce el contraste con la distancia. El gradiente de agua y los haces sugieren luz procedente de la superficie. El generador oscurece los vértices de la arena bajo huellas elípticas de rocas y carga. Estas sombras de contacto permanecen fijas. Las cáusticas animadas combinan ondas que favorecen las caras orientadas hacia arriba. Ambas técnicas aproximan efectos ópticos con cálculos sencillos.

## 06. Movimiento y jerarquías

![Peces articulados y tallos junto a la perla](capturas/bosque.png)

*Figura 7. La posición de un pez se calcula en el mundo. La cola y las aletas se orientan en el sistema local del cuerpo. Las algas se articulan desde la raíz.*

### Peces y formación del banco

En el plano horizontal, el desplazamiento de cada pez grande sigue (a sen θ, b cos θ). Su tangente (a cos θ, −b sen θ) determina el rumbo. La altura oscila con sen(2θ). Una pequeña variación de θ evita una velocidad angular constante. La cola rota en su pivote con amplitud de 0,58 rad y las dos aletas oscilan en sentidos opuestos.

Cuatro peces recorren trayectorias individuales. Un grupo adicional mueve seis alevines con posiciones relativas y fases distintas. La separación resulta de la formación definida en `shared/fauna.mjs`. El banco sigue una ruta prefijada.

### Cangrejo, algas y burbujas

El generador muestrea 13 apoyos a lo largo de la ruta del cangrejo. La ley de los cosenos da los ángulos entre segmentos de cada pata. En ejecución se interpolan las posturas, se alternan los apoyos y se introducen descansos en los extremos. Las pinzas también tienen pivotes locales.

Las algas altas encadenan tres segmentos. Una corriente de frecuencia modulada produce un movimiento mayor en las puntas y deja la raíz fija. Las burbujas ascienden, se agrandan y vuelven a su origen. En ambos motores el avance depende de segundos transcurridos, de modo que una frecuencia de cuadros mayor produce más muestras de la trayectoria.

## 07. Selección y prueba de profundidad

### Una misma regla de visibilidad

El primer sólido visible determina el resultado. Si es madera o roca, la búsqueda termina sin registrar un objeto. Si pertenece a un tesoro, todas sus piezas remiten al mismo identificador. Las burbujas y los destellos tienen una función visual y se excluyen de la selección.

![La llave aparece en la abertura lateral junto al casco](capturas/llave.png) ![La entrada oblicua revela el arcón en la gruta](capturas/cueva.png)

*Figura 8. Los dos escondites requieren líneas de visión distintas. El jugador puede abrir el cofre antes de encontrar la llave.*

### PyOpenGL y la lectura de un píxel

Al hacer clic, `Renderer.select` dibuja los sólidos con sus matrices actuales en un búfer de selección. Cada tesoro escribe su ID en el canal rojo y los demás sólidos escriben cero. Con la prueba de profundidad activa, el fragmento más cercano conserva el valor del píxel [1]. Al leerlo con `glReadPixels` se invierte la fila porque el origen vertical de pygame está arriba.

Este búfer usa R8 y profundidad de 24 bits, sin multimuestreo. Mezclar en un borde el ID 4 de la perla con el 0 de una roca podría dar el ID 2 de la llave. La imagen visible puede conservar el suavizado sin mezclar los códigos.

### Three.js y la primera intersección

El navegador resta la posición del lienzo y normaliza el puntero al intervalo de −1 a 1. El rayo se limita a los planos de recorte de la cámara. `Raycaster` construye un rayo desde la cámara y devuelve las intersecciones ordenadas por distancia [8]. `pickTreasure` comprueba la visibilidad de cada objeto y sus ancestros. El primer sólido visible decide el resultado, incluso si carece de ID.

### Integridad del contador

La tapa y la concha móvil heredan la identidad de sus grupos. El diccionario de Python y el conjunto de JavaScript rechazan registros repetidos. Al activar F1 cambia el modo de dibujo y se conservan las superficies sólidas para seleccionar.

## 08. Interacción y hallazgos

### Tres tiempos de la expedición

El reloj ambiental anima agua, vegetación y fauna. P detiene ese reloj y el cronómetro del recorrido. El tercer tiempo mide el avance individual de cada hallazgo y sigue activo durante la pausa. Así se puede examinar una valva inmóvil, registrar la pieza y ver su animación completa.

![El giro de la tapa descubre el contenido del cofre](capturas/apertura.png) ![Resultado de la búsqueda al recuperar las cinco piezas](capturas/victoria.png)

*Figura 9. La tapa del cofre gira sobre su bisagra en PyOpenGL. La partida web del vídeo terminó con cinco hallazgos, 51 segundos de exploración activa y una pista. La pausa detuvo el cronómetro y permitió seguir seleccionando.*

### Cómo se abre el cofre

Durante 1,55 segundos, el avance normalizado u recorre el intervalo de 0 a 1. La pieza sube hasta 0,43 unidades y su escala aumenta hasta un 35 % mediante sen(πu). La tapa gira −1,84 rad alrededor del eje X local durante el primer 32 % del efecto. El giro del conjunto comienza al 46 %, para que el contenido se vea de frente. Después, el objeto deja de dibujarse.

### Cuaderno y controles

| Acción | Entrada | Comportamiento |
| --- | --- | --- |
| Explorar | Arrastre, rueda, WASD | Órbita, distancia y desplazamiento del objetivo. |
| Recoger | Clic o toque | Añade una ficha con miniatura, descripción y relato. |
| Consultar | H, T | Ofrece una pista de una pieza pendiente u oculta el reloj. |
| Escuchar | M o botón | Activa o silencia el ambiente y los efectos sintetizados. |
| Comparar | P, L, F1 a F6 | Pausa el ambiente, alterna luces y aísla técnicas gráficas. |
| Volver | C, R | C centra la cámara. R inicia una nueva expedición. |

El tiempo de exploración se cierra al registrar la quinta pieza. Continuar conserva el cuaderno, el tiempo final y el número de pistas. El orden de los hallazgos es libre.

## 09. Implementación en PyOpenGL

![Ventana de escritorio con la interfaz del cuaderno en pygame](arrecife-escritorio.png)

*Figura 10. El visor, el cuaderno y los controles comparten ventana. La interfaz se dibuja al final.*

### De los datos al dibujo

`pyopengl/main.py` solicita un contexto OpenGL 3.3 Core con doble búfer. NumPy prepara los atributos y transforma las piezas locales en `scene.py`. Los lotes agrupan índices que comparten transformación, transparencia y condición de sólido.

El VBO almacena posiciones, normales, colores, UV, parámetros de superficie y emisión. El EBO guarda los índices. El VAO describe cómo interpretar esos atributos [1]. `renderer.py` sube los datos estáticos y llama a `glDrawElements` para los lotes activos.

### Sombreado y composición

`reef.vert` transforma las posiciones y normales. `reef.frag` combina color lineal, términos difusos y un brillo especular basado en el semivector entre luz y observador. La rugosidad controla la concentración del reflejo y la metalicidad influye en su tinte. Al final se incorpora niebla y se convierte el resultado a sRGB.

El fondo se calcula sobre un triángulo de pantalla. Los sólidos escriben profundidad. Los lotes transparentes se ordenan de atrás hacia delante y se mezclan sin escribir profundidad. Finalmente, pygame aporta la textura de interfaz. El programa reutiliza esa textura mientras su contenido permanece estable.

## 10. Implementación en Three.js

![Versión web de la expedición con controles en el visor y fichas HTML](arrecife-web.png)

*Figura 11. El visor web puede ampliarse sin perder el progreso. El cuaderno se adapta al ancho disponible.*

### Grafo de escena y materiales

`threejs/src/world.js` crea un `BufferGeometry` por malla fuente, conserva sus atributos e índices y reutiliza materiales [2]. Los objetos `Group` representan pivotes y los `Mesh` asocian geometría con superficie. Las matrices de los padres se propagan a sus hijos [4].

`MeshStandardMaterial` combina rugosidad y metalicidad en un modelo de iluminación físicamente basado [9]. `laboratory.js` incorpora las cáusticas y las opciones de diagnóstico al shader. `water.js` añade una bóveda centrada en la cámara, haces translúcidos y partículas. Las aproximaciones diferentes explican parte de las variaciones de brillo entre motores.

### Lienzo y entorno web

Vite empaqueta los recursos locales. El navegador carga el JSON y la textura, ajusta la relación de aspecto al tamaño del visor y renderiza mediante WebGL 2. En uso normal, la relación de píxeles se limita a 1,5. En la medición se fija en 1.

Los eventos de puntero distinguen un toque de un arrastre. Con dos dedos se modifica la distancia y se desplaza el objetivo. El visor con foco admite F1 a F6 y también ofrece controles en pantalla. El cuaderno y los diálogos utilizan HTML y CSS.

## 11. Comparativa técnica

### Complejidad y curva de aprendizaje

La diferencia más clara aparece al cambiar una articulación. En Python hay que componer sus matrices y enviar cada transformación al shader. En Three.js se asigna el padre y se actualiza la rotación local. En los dos casos sigue siendo necesario elegir bien el pivote y el eje.

| Criterio | PyOpenGL y pygame | Three.js y Vite |
| --- | --- | --- |
| Responsabilidad | Formato de atributos, búferes, programas GLSL, matrices, profundidad y composición. | Nodos, materiales y luces de la biblioteca. El código integra eventos, lienzo y estado del documento. |
| Aprendizaje | Exige entender espacios de coordenadas y estados de OpenGL para depurar el primer cuadro. | Facilita obtener la primera vista. Ajustar los shaders exige conocer el flujo interno del material. |
| Capacidad gráfica | Control explícito del sombreado y de la pasada de identificación. | Modelo de materiales, jerarquía y cálculo de intersecciones incluidos en la biblioteca. |
| Interactividad | Ventana SDL, teclado, rueda, ratón y controles dibujados con pygame. | Ratón, teclado, gestos táctiles, guía y visor ampliado. |
| Portabilidad | Requiere Python, bibliotecas instaladas y un controlador compatible con OpenGL 3.3 Core. | La compilación requiere Node.js. La entrega web se sirve por HTTP local en un navegador con WebGL 2. |

### Volumen de código

El recuento de líneas no vacías, incluidos los comentarios, da **1 315** para Python y GLSL, **1 469** para JavaScript, HTML y CSS y **1 099** para los seis generadores comunes. Se excluyen pruebas, `smoke.py`, configuración, dependencias y recursos generados. El volumen incluye el trabajo de interfaz y ayuda a delimitar qué se mantuvo en cada plataforma.

La curva de aprendizaje se infiere de las operaciones necesarias en el código. Para medirla haría falta registrar el tiempo y la ayuda que requieren estudiantes al completar tareas equivalentes. De igual modo, las diferencias de controles describen posibilidades de interacción y no establecen una preferencia de los jugadores.

### Cómo interpretar F5

El panel distingue la geometría del archivo de las primitivas enviadas al dibujar. El escritorio suma lotes de la escena y puede repetir pasadas con F1. El dato web procede de `renderer.info.render` e incluye elementos del entorno [10]. Con F1, la web informa de líneas enviadas. Estos contadores no indican cuántos píxeles quedaron visibles.

## 12. Rendimiento en tiempo real

### Diseño de la medición

En cada ejecución se mantuvieron la cámara inicial, el modo solar, la animación activa, los cinco objetos pendientes y un búfer de 936 × 594. Tras cinco segundos de calentamiento, cada motor se midió tres veces durante al menos 30 segundos. Los dos procesos de medición se ejecutaron por separado.

El 22 de diciembre de 2026 se utilizó Windows 11 con AMD Ryzen 7 9700X, NVIDIA GeForce RTX 5070, controlador 621.47, plan equilibrado y pantalla de 200 Hz. Se ejecutaron Python 3.12.14 con pygame 2.6.1 y PyOpenGL 3.1.9 en una ventana oculta y Three.js 0.180.0 en Chrome 159.0.8154.113 sin ventana visible, con WebGL 2 sobre ANGLE/D3D11.

| Motor y corrida | Cuadros | Tiempo (s) | FPS medios | ms por cuadro |
| --- | ---: | ---: | ---: | ---: |
| PyOpenGL 1 | 4 620 | 30,005 | 153,97 | 6,49 |
| PyOpenGL 2 | 4 624 | 30,000 | 154,13 | 6,49 |
| PyOpenGL 3 | 4 592 | 30,004 | 153,05 | 6,53 |
| Three.js 1 | 6 000 | 30,0002 | 200,00 | 5,00 |
| Three.js 2 | 6 000 | 30,0001 | 200,00 | 5,00 |
| Three.js 3 | 6 000 | 30,0006 | 200,00 | 5,00 |

La mediana de PyOpenGL fue **153,97 FPS** (6,49 ms por cuadro), entre 153,05 y 154,13 FPS. Three.js obtuvo **200,00 FPS** (5,00 ms), entre 199,996 y 199,999 FPS a tres decimales. Ambas medianas superaron el objetivo orientativo de 60 FPS en este equipo.

### Qué miden los FPS

Los FPS medios se calculan dividiendo el número de cuadros por los segundos transcurridos. El tiempo medio por cuadro resulta de multiplicar esos segundos por 1 000 y dividir por el número de cuadros. La mediana corresponde al valor central de las tres medias ordenadas.

En escritorio, `pygame.display.flip` presenta el búfer. Las tres corridas superaron el objetivo de 144 FPS de `Clock.tick(144)`. La temporización tiene precisión limitada y solicitar sincronización vertical no garantiza su aplicación [11, 12]. En web, `requestAnimationFrame` suele seguir el refresco [13]. Las medias coincidieron, al redondear, con los 200 Hz del monitor.

Las cifras incluyen actualización, dibujo y planificación. Para comparar la carga de GPU o detectar cuadros lentos se necesitarían tiempos de GPU y duraciones individuales. El protocolo está en [comparativa.md](comparativa.md).

## 13. Verificación y conclusiones

### Dificultades y soluciones verificables

| Problema | Solución | Evidencia |
| --- | --- | --- |
| Un giro corto revelaba las cinco piezas. | La cubierta de madera tapa la llave y la roca cierra el hueco superior de la gruta. | El arrastre de 105 × 25 se repite en ambas rutas de selección. |
| El suavizado podía mezclar códigos en un borde. | La selección nativa usa un búfer independiente sin multimuestreo. | Se compara el mapa de ID con los oclusores y sin ellos. |
| Una cámara baja podía entrar en la roca. | Rampas de altura protegen las formaciones y el anillo exterior. | En ambos motores se probaron la órbita sobre la bóveda y el alejamiento hasta la cresta. |
| Las hojas presentaban superficies superpuestas. | Se conserva una sola superficie de doble cara y se corrige la orientación de la normal. | Recuento de triángulos tras regenerar y revisión de la malla y las normales. |

### Alcance de las pruebas

El barrido nativo combina cuatro objetivos, tres radios, tres elevaciones y 18 giros, para un total de **648 encuadres** en 936 × 594. La prueba busca una región continua de 9 × 9 píxeles por objeto. El método web comprueba los 81 rayos de cada zona aceptada. Los recorridos de comprobación parten de la brújula visible y cambian de posición para alcanzar las piezas restantes.

En el barrido aparecieron como máximo cuatro identificadores a la vez. Cada pieza dispuso de un área de clic suficiente en alguna de las vistas exploradas. Pasaron 14 pruebas de Python, 18 de JavaScript, la prueba gráfica nativa y la compilación web. En SDL y Chrome se comprobaron dos bloqueos, cinco hallazgos, la victoria y el reinicio. El muestreo deja sin cubrir posiciones intermedias y otros instantes de la animación.

### Aprendizajes y conclusiones

La visibilidad convierte el diseño espacial en una regla comprobable. Una ubicación puede estar dentro del campo visual y quedar tapada por completo. Cambiar el punto de observación modifica qué superficie gana la consulta y conserva la libertad de elegir el orden de recogida.

La jerarquía ofrece otra conexión entre teoría y resultado. El mismo producto de matrices anima la cola de un pez y la tapa de un cofre. PyOpenGL permite seguir cada etapa hasta el píxel y Three.js facilita organizar las relaciones espaciales. Compartir geometría y reglas hace posible distinguir esas decisiones de las diferencias de presentación.

### Recomendaciones

Conviene repetir el barrido al mover la carga o la bóveda, ensayar la búsqueda con personas que desconozcan el mapa y repetir las mediciones en el equipo del aula. Para evaluar la interacción táctil se recomienda incluir un teléfono físico y registrar errores de toque y solicitudes de pista.

## 14. Referencias y materiales

### Especificaciones y documentación técnica

[1] Segal, M. y Akeley, K. (2010). [The OpenGL Graphics System, versión 3.3 Core](https://registry.khronos.org/OpenGL/specs/gl/glspec33.core.pdf). Khronos Group. Apartados 2.10 y 4.1.5 y capítulo 4 sobre lectura del búfer.

[2] Three.js. [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html). Atributos de vértice, índices y grupos de dibujo.

[3] MDN Web Docs. [WebGL model view projection](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_model_view_projection). Espacios de modelo, vista, recorte y proyección.

[4] Three.js. [Object3D](https://threejs.org/docs/pages/Object3D.html). Matrices locales y mundiales en una jerarquía.

[5] Three.js. [PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html). Campo de visión, relación de aspecto y planos de recorte.

[6] MDN Web Docs. [Lighting in WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial/Lighting_in_WebGL). Transformación de normales e iluminación direccional.

[7] Three.js. [PointLight](https://threejs.org/docs/pages/PointLight.html). Alcance y exponente de atenuación con la distancia.

[8] Three.js. [Raycaster](https://threejs.org/docs/pages/Raycaster.html). Construcción del rayo e intersecciones ordenadas por distancia.

[9] Three.js. [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html). Materiales con rugosidad y metalicidad.

[10] Three.js. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html). Estadísticas de dibujo en la propiedad `info`.

[11] pygame. [pygame.time](https://www.pygame.org/docs/ref/time.html). Regulación del bucle con `Clock.tick`.

[12] pygame. [pygame.display](https://www.pygame.org/docs/ref/display.html). Solicitud de sincronización vertical y presentación de cuadros.

[13] MDN Web Docs. [Window.requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). Programación de cuadros y marcas de tiempo del navegador.

### Fuentes primarias del proyecto

La pauta es `Proyecto Final Victor.pdf`, páginas 1 a 3. La portada y las vistas sin interfaz son capturas de PyOpenGL a 1440 × 900. La victoria de la figura 9 y la interfaz de la figura 11 corresponden a Three.js. Las mediciones proceden de las aplicaciones locales.

Los [generadores](../shared/generar.mjs) y los documentos [comparativa.md](comparativa.md), [decisiones-tecnicas.md](decisiones-tecnicas.md) y [cumplimiento-rubrica.md](cumplimiento-rubrica.md) permiten reconstruir la evidencia del informe. Los avisos de Three.js y de las tipografías locales se encuentran en [threejs/public/licencias](../threejs/public/licencias/).
