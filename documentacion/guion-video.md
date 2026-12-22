# Guion de la demostración · 3 min 25 s

[Reproducir la entrega](demostracion.mp4) · [Ver la comparación de rendimiento](comparativa.md)

El montaje presenta el programa nativo de **00:00 a 01:45** y una partida web de **01:45 a 03:25**. Los rótulos permiten seguir la demostración con el sonido silenciado. El texto de las dos tablas sirve para una presentación en directo o para grabar voces propias. El MP4 contiene el ambiente y los efectos de la expedición, sin locución.

## John · escritorio y construcción

| Tiempo | Qué mostrar | Narración sugerida |
| --- | --- | --- |
| 00:00–00:07 | Ventana completa de pygame y cámara inicial | «Somos John y Samuel. Programamos la misma búsqueda submarina en PyOpenGL y Three.js. Hay cinco tesoros y podemos elegir el orden». |
| 00:07–00:11 | Pulsar la brújula y señalar el registro | «La profundidad decide qué sólido ocupa el píxel del clic. La brújula queda registrada una vez». |
| 00:11–00:20 | Mostrar F5, ocultar el panel y cambiar la luz con L | «El panel distingue la geometría de la escena de la que dibujamos. Al pasar a luz lunar cambian el ambiente y la dirección de la luz principal». |
| 00:20–00:28 | Acercarse por la arena y girar ligeramente | «Tomamos los vértices del modelo, los situamos en el mundo y los vemos desde una cámara en perspectiva. El coral cercano se desplaza más en pantalla». |
| 00:28–00:36 | Bajar la vista hasta el cangrejo | «El cuerpo arrastra a las patas, pero cada articulación tiene su propia rotación. El cangrejo sigue la altura de la arena y hace breves pausas». |
| 00:36–00:44 | Desplazarse hacia la vegetación y observar los peces | «Las raíces quedan fijas y las puntas acumulan varias rotaciones. Cada pez se orienta según su trayectoria y mueve las aletas y la cola». |
| 00:44–00:51 | Acercarse a la perla y esperar el cierre de la concha | «La valva gira sobre el borde. Comprobamos que incluso en su punto más bajo queda una zona seleccionable de la perla». |
| 00:51–00:59 | Plano general del naufragio desde el sendero | «Generamos el barco con tablas, cuadernas, cabos y un mástil roto. La carga conserva la pista del siguiente hallazgo». |
| 00:59–01:06 | Pasar a la derecha del barco y acercarse a las cajas | «Desde aquí aparece la llave. Al principio una tabla bloqueaba la vista. Cambiamos la cámara y dejamos la geometría en su sitio». |
| 01:06–01:15 | Mantener la vista del sendero. Desactivar la textura con F2, restaurar y probar F3 | «Las coordenadas UV repiten la arena. Al retirar la textura queda el color de vértice. Al apagar la iluminación también se pierde el relieve que sugiere el sombreado». |
| 01:15–01:26 | F1, restaurar, F6 y volver al color natural | «Estas aristas corresponden a triángulos indexados. El color de cada normal representa sus tres componentes. La orientación de la superficie determina cómo recibe la luz». |
| 01:26–01:37 | Pausar el encuadre de la cueva. L y después F4 | «La luz ambiental rellena las sombras. Al cambiar la luz direccional, el interior sigue dorado. Apagamos el foco y vemos qué parte del color procede de los cristales». |
| 01:37–01:45 | Restaurar el foco, acercarse y seleccionar el cofre | «La tapa y la base comparten el movimiento general del cofre. Una rotación adicional sobre la bisagra deja a la vista las monedas». |

## Samuel · navegador y partida completa

| Tiempo | Qué mostrar | Narración sugerida |
| --- | --- | --- |
| 01:45–01:55 | Vista inicial de Three.js y Guía de campo | «La versión web reconstruye el mismo arrecife con Three.js. Ambas leen el catálogo y las mallas locales. La interfaz web añade controles táctiles y un visor ampliable». |
| 01:55–02:00 | Cerrar la guía. Pulsar M y pedir una pista con H | «El sonido es opcional. Las pistas orientan al jugador sin señalar directamente los escondites». |
| 02:00–02:05 | P y dos clics sobre la madera y la roca | «La pausa detiene el reloj. Ninguno de estos clics atraviesa un obstáculo». |
| 02:05–02:11 | Abrir el menú técnico y activar F5 | «Los botones permiten explicar estas funciones en un navegador que reserve las teclas de función. El panel muestra la cámara y la cadencia actual». |
| 02:11–02:22 | Pulsar la brújula y abrir su ficha | «En escritorio leímos un identificador. Aquí lanzamos un rayo desde la cámara y tomamos el primer sólido. La misma regla desbloquea la historia de la brújula». |
| 02:22–02:33 | Cerrar la ficha. Seleccionar la moneda y después la perla | «La estrella distingue la moneda de las piedras. La perla es la tercera pieza. Incluso en pausa vemos el efecto de hallazgo porque usa un reloj independiente». |
| 02:33–02:47 | Reanudar. Arrastrar unos 294 px a la izquierda, acercar tres pasos y pulsar la llave | «Para ver el lateral del barco orbitamos en sentido contrario al arrastre. La argolla sobresale junto a la caja. El contador llega a cuatro». |
| 02:47–02:57 | C, arrastre de 134 px hacia la derecha, acercamiento progresivo y L | «C recupera el punto de vista inicial. Conservamos los cuatro hallazgos y buscamos ahora el ángulo opuesto, donde la luz señala la entrada de la gruta». |
| 02:57–03:08 | F4 dos veces y F6 dos veces | «Al retirar y restaurar el foco comprobamos su alcance. Los colores de la normal identifican las caras de la roca con la misma convención que en PyOpenGL». |
| 03:08–03:16 | Clic en el cofre, apertura, victoria y resumen | «Elegimos dejar el cofre para el final. También podríamos haberlo abierto primero. El resumen muestra las cinco piezas, el tiempo activo y las pistas utilizadas». |
| 03:16–03:25 | Seguir explorando, centrar, reiniciar y mostrar los créditos | «Podemos conservar la colección y explorar o comenzar de nuevo. La comparación muestra dos formas de resolver la misma escena, desde los búferes de OpenGL hasta el grafo de Three.js». |

## Cómo se obtuvo el archivo

- El inicio muestra la ventana SDL renderizada por el programa. El recorrido de detalle usa el mismo renderizador OpenGL, la animación y el selector reales, con posiciones de cámara programadas y pasos de 1/24 s. Se ocultó la interfaz en esos planos y se pausó el ambiente en la comparación de luces.
- La partida web se capturó en Chrome con eventos de teclado, rueda y puntero sobre la compilación de producción. El aro claro señala la posición del ratón durante la grabación. Los cinco clics válidos, el resumen, la continuación y el reinicio se produjeron en la aplicación.
- La banda sonora se mezcló al montar el video a partir de la síntesis original de [soundscape.py](../pyopengl/soundscape.py). Incluye agua, burbujas, señales de hallazgo, apertura y victoria. Los efectos de la partida se sincronizaron con los eventos de captura.
- Se verificó la decodificación completa del MP4. Dura 205 s, con imagen H.264 a 1280 × 720 y 24 fotogramas por segundo y audio AAC mono a 44,1 kHz. Los FPS de la comparativa se midieron en ejecuciones independientes sin grabación.
