# Del arrecife 2.0 a Mar Abierto 3.0

La referencia es el commit `6eb1093`. Las dos imágenes de la izquierda se capturaron antes de modificar los motores. La columna derecha muestra la versión 3.0 desde su cámara inicial. Las posiciones de los peces varían con el instante de captura.

| Motor | Versión 2.0 | Versión 3.0 |
| --- | --- | --- |
| PyOpenGL · ventana 1280 × 760 | ![Escritorio 2](escritorio-v2.png) | ![Escritorio 3](arrecife-escritorio.png) |
| Three.js · página en ventana 1440 × 900 | ![Web 2](web-v2.png) | ![Web 3](arrecife-web.png) |

## Un recorrido con cinco referencias visuales

En la primera vista, el coral enmarca la arena clara y las piedras conducen hasta el fondo. El bosque de algas y el barco se distinguen a ambos lados. El primer clic puede hacerse sobre la brújula. Las demás piezas tienen referencias que se reconocen al girar y acercarse.

| Jardín de coral y sendero | Bosque de algas | Naufragio |
| --- | --- | --- |
| ![Cangrejo y brújula](capturas/jardin.png) | ![Hojas articuladas y concha](capturas/bosque.png) | ![Mástil, casco, ancla y carga](capturas/naufragio.png) |

El cambio principal de dificultad se puede repetir. Con el visor de 936 × 594 y la vista inicial, un arrastre de 105 píxeles hacia la derecha y 25 hacia abajo dejaba las cinco piezas accesibles en la versión 2. La llave quedó ahora debajo de la pasarela del barco y la entrada de la cueva se estrechó con un saliente de piedra. El giro anterior deja oculta la llave. La profundidad y el primer cruce con geometría sólida deciden el clic.

| Carga vista de lado | Acceso a la gruta | Bisagra en acción |
| --- | --- | --- |
| ![Llave de latón](capturas/llave.png) | ![Cofre y cristales](capturas/cueva.png) | ![Interior del cofre](capturas/apertura.png) |

Para reproducirlo se puede pulsar **C**, arrastrar en horizontal unos 294 px a la izquierda y acercarse tres pasos de rueda para ver la llave. Para el cofre se parte de **C**, se arrastra unos 134 px a la derecha y se acerca la cámara cinco pasos. Los valores describen el visor de referencia con ratón. El tamaño de la rueda y el panel táctil pueden variar. La llave no es requisito para abrir el cofre.

## Qué cambia en el programa

| Área | Versión 2.0 | Versión 3.0 y ubicación |
| --- | --- | --- |
| Construcción | 75 mallas y 125 nodos | 185 mallas y 374 nodos. `shared/naufragio.mjs` y `shared/fauna.mjs` separan la construcción del barco y de los animales |
| Movimiento | Peces rígidos, plantas que oscilan y burbujas | Orientación tangente, colas, aletas, banco, cangrejo con pausas, segmentos de algas y valva. Ver `pyopengl/animation.py` y `threejs/src/animation.js` |
| Cámara | Límites sobre las rocas principales | Zonas del barco y de la cueva, más una rampa sobre la cresta del fondo en `shared/settings.json` |
| Materiales | Arena con UV y sombras de contacto | Desgaste en la madera y el metal, color por vértice, cáusticas, partículas, cristales y destellos. Las sombras de contacto se calculan al generar el terreno |
| Selección | Profundidad e ID en escritorio, rayos en la web | Se mantienen ambos métodos. Una pieza articulada y sus hijos comparten un ID y la misma regla de oclusión |
| Registro | Lista de miniaturas y estado | Fichas desbloqueables, pistas progresivas, tiempo de búsqueda y continuación libre después de ganar |
| Hallazgo | Giro, elevación y escala durante 0,85 s | Efecto de 1,55 s con partículas, iluminación localizada y bisagra en el cofre. El contador cambia en el clic válido |
| Explicación | Cambiar el día y la noche, ver FPS | Seis controles para revelar la malla, textura, iluminación, foco, cifras y normales. También se pueden usar en pausa |
| Sonido | Sin ambiente interactivo | Corriente, burbujas y señales de hallazgo, cofre y victoria generadas localmente. M habilita el sonido |
| Verificación | 6 pruebas de Python y 9 de JavaScript, además de la comprobación gráfica | 14 de Python y 18 de JavaScript, prueba gráfica ampliada y partidas de verificación con eventos de entrada |

## Decisiones verificadas

- El barrido de **648 encuadres** mostró como máximo cuatro ID simultáneos. La prueba exige además que cada tesoro tenga una zona de al menos 9 × 9 píxeles en una vista alcanzable. El barrido es discreto y no cubre todas las cámaras matemáticamente posibles.
- Al mover la cámara hasta la cresta exterior, la altura mínima crece gradualmente. Se añadió un caso de prueba con radio orbital 25, inclinación 0,12 y objetivo desplazado, en los dos motores.
- Las hojas curvadas tenían dos triangulaciones superpuestas. Se eliminó el reverso redundante y se orienta la normal hacia la cara visible. La corrección ahorra 11 864 triángulos fuente frente al prototipo de la versión 3. También se separaron el latón y el panel interior de la tapa para evitar parpadeos.
- Durante la comprobación se completó la búsqueda en pausa. Al elegir **Seguir explorando**, ambas versiones reanudan el ambiente y mantienen el tiempo final.

| F1 · aristas | F6 · normales | Registro de un hallazgo | Cierre de la búsqueda |
| --- | --- | --- | --- |
| ![Aristas](capturas/malla.png) | ![Normales](capturas/normales.png) | ![Ficha](capturas/cuaderno.png) | ![Victoria](capturas/victoria.png) |

La [comparativa](comparativa.md) documenta el protocolo, los resultados y las limitaciones. El [video](demostracion.mp4) muestra ambos programas en ejecución. Los estados correspondientes a la primera versión y a la cueva de la segunda se conservan como archivo histórico en [vista 1.0](arrecife-v1.png), [cueva solar 2.0](cueva-solar.png) y [cueva lunar 2.0](cueva-lunar.png).
