# Decisiones técnicas y artísticas de la versión 3.0

**Los Tesoros Perdidos del Arrecife** · Mar Abierto · PUCE, sede Manabí

El criterio principal de diseño es que la escena explique sus propias reglas. Si una tabla tapa la llave, al rodear la tabla debe verse la llave y al pulsar sobre la madera debe conservarse el contador. Esta relación entre forma, visibilidad e interacción se usa para evaluar las decisiones siguientes. Las alternativas describen posibilidades de diseño. Solo se atribuyen mediciones a la solución implementada.

## 1. Mantener una escena común

Las dos aplicaciones leen [settings.json](../shared/settings.json) para los límites de cámara, las luces, los tiempos y el catálogo. [reef.json](../shared/reef.json) conserva mallas, materiales, nodos y las relaciones entre grupos. El generador parte de semillas fijas, valida índices, atributos, orientación de caras y referencias, y escribe también la textura de arena. La semilla controla la geometría. El audio web puede variar entre reproducciones.

**Ventaja.** Una sola corrección de posición sirve a las dos versiones. El JSON permite rastrear el nombre de un grupo hasta su pivote y sus hijos sin herramientas de modelado.

**Coste y alternativa.** El texto ocupa más espacio y exige análisis al arrancar. Un formato binario como glTF reduciría el trabajo de transferencia en algunos escenarios, pero introduciría otra etapa de exportación e importación y habría que acordar cómo representar los metadatos de la partida.

**Mantenimiento.** Tras editar los [generadores](../shared/generar.mjs), ejecutar `node shared/generar.mjs` desde la raíz. Distribuir juntos el JSON y [sand.png](../assets/sand.png). Si cambia el diseño de una pieza, actualizar también las [miniaturas](../assets/miniaturas.py) y volver a comprobar la accesibilidad.

## 2. Construir la dificultad con objetos sólidos

El sendero central conserva una dirección de lectura clara. Los corales enmarcan la brújula. La estrella de la moneda comparte motivo con el gallardete. El casco, las cajas, los barriles y los tablones forman un refugio abierto por un lado. En el fondo, una roca interrumpe la línea de visión hacia el cofre. El tono cálido de la gruta señala la región que conviene explorar sin marcar la pieza.

**Ventaja.** El usuario puede deducir una acción al observar la composición. Para investigar una cavidad lateral conviene trasladar el objetivo y luego girar. La llave y el cofre se pueden registrar en cualquier orden.

**Coste y alternativa.** Una secuencia de desbloqueos sería sencilla de programar y limitaría los recorridos. Al conservar la libertad de orden, mover un solo soporte puede anular un escondite o dejarlo inaccesible. [smoke.py](../pyopengl/smoke.py) y [reef.test.js](../threejs/src/tests/reef.test.js) repiten el arrastre de 105 píxeles a la derecha y 25 hacia abajo y buscan zonas de clic de 9 × 9 en el visor de 936 × 594.

**Alcance.** El barrido discreto de cámaras es una prueba de regresión. Deja sin cubrir las posiciones intermedias, otras relaciones de aspecto y parte del ciclo de los objetos móviles. La comodidad con personas que desconocen la escena requeriría una prueba de uso.

## 3. Usar una cámara orbital con traslación del objetivo

[Camera](../pyopengl/camera.py) y [ReefCamera](../threejs/src/camera.js) convierten giro, elevación y distancia en la posición del observador. WASD desplaza el objetivo en el plano horizontal de la vista. La rueda cambia la distancia mediante un factor exponencial. Para acotar saltos tras una interrupción, el desplazamiento manual procesa hasta 0,1 segundos por cuadro.

**Ventaja.** El objetivo sigue en el centro durante el giro. Los límites de elevación y distancia mantienen una vista recuperable. Sobre zonas altas, una rampa eleva el ojo a medida que se acerca a la huella de la formación. Sobre la cadena montañosa exterior, el mínimo también depende de la distancia radial al centro, con pendiente 0,98 a partir de un radio de 23 y un máximo de 9,8 para esa corrección. La tecla C devuelve el encuadre inicial y conserva el progreso.

**Coste y alternativa.** Los límites rectangulares simplifican el cálculo. Una colisión exacta con triángulos seguiría mejor cada saliente y exigiría resolver choques, deslizamiento y posibles encierros. La protección actual cubre las formaciones principales. Una planta o un pez todavía puede cruzar el encuadre. Si se desplaza el mástil o la bóveda, revisar `rockZones`.

## 4. Seleccionar con el mecanismo de cada plataforma

| Paso | PyOpenGL | Three.js |
| --- | --- | --- |
| Consulta | Dibuja los sólidos en una pasada de identificación al pulsar. | Convierte el puntero a coordenadas normalizadas y lanza un rayo desde la cámara. |
| Oclusión | El búfer de profundidad conserva el fragmento más cercano. Los sólidos ordinarios escriben cero. | Se recorre la lista de intersecciones por distancia y se acepta la primera visible, incluso si es una roca. |
| Identidad | La tapa y la valva heredan el ID del grupo raíz. | Cada malla recibe el ID de su ancestro si pertenece a un tesoro. |
| Resultado | Se lee el canal rojo en el píxel, invirtiendo la fila de pygame. | El primer sólido devuelve su ID o un resultado vacío. |

**Ventaja.** El código nativo aprovecha la profundidad de la GPU y el web aprovecha [Raycaster](https://threejs.org/docs/pages/Raycaster.html). Ambos excluyen burbujas y destellos de la consulta y mantienen la misma regla con F1. La interfaz convierte la fila del ratón nativo mediante `alto - 1 - y`. En la web, con el origen en la esquina superior izquierda del lienzo, se usan `2x/ancho - 1` y `1 - 2y/alto`. La función de registro rechaza identificadores desconocidos o repetidos.

**Coste y alternativa.** [Leer un píxel](../pyopengl/renderer.py) puede sincronizar CPU y GPU y [cruzar el rayo con triángulos](../threejs/src/world.js) consume CPU. Limitar la operación al clic evita repetirla continuamente. Una caja envolvente como único criterio incluiría los huecos vacíos entre las partes del modelo.

**Caso crítico.** En un borde, promediar muestras de los códigos 4 y 0 puede producir el código 2. Por eso la pasada nativa usa un canal R8, profundidad de 24 bits y una sola muestra por píxel. El suavizado de la imagen visible es independiente.

## 5. Separar los relojes de la partida

Los estados de [Python](../pyopengl/game.py) y [JavaScript](../threejs/src/game.js) acumulan segundos transcurridos. El tiempo del agua gobierna la fauna, la vegetación y las cáusticas. El cronómetro acumula exploración activa hasta el quinto registro. Cada hallazgo conserva su propio avance, incluso con el arrecife en pausa.

**Ventaja.** P permite examinar una postura y seguir recogiendo objetos. Un hallazgo válido actualiza el cuaderno de inmediato. El efecto termina al cabo de 1,55 s y solo entonces puede aparecer la victoria. Continuar conserva 5/5 y el tiempo final. R restablece la búsqueda.

**Coste y alternativa.** Un único reloj detenido al pausar congelaría la apertura del cofre si se pulsara en ese estado. Separar los tiempos exige probar la transición final en pausa y comprobar que el cronómetro no vuelve a correr al continuar.

## 6. Animar partes desde pivotes locales

[fauna.mjs](../shared/fauna.mjs) sitúa la cola cerca del extremo estrecho del cuerpo. Una trayectoria elíptica con variación de velocidad y una oscilación vertical determina la posición del pez. Su derivada orienta el cuerpo. La cola y las aletas reciben oscilaciones propias. Un padre común desplaza a los seis alevines del banco y cada hijo añade su fase.

Para el cangrejo, el generador muestrea 13 posiciones sobre el suelo y calcula el apoyo de dos segmentos por pata mediante la ley de los cosenos. Durante la partida, las articulaciones interpolan esos ángulos y alternan la elevación. El movimiento lateral se detiene brevemente en cada extremo. En las algas altas, tres segmentos encadenados acumulan flexión y desfase desde una raíz fija. La frecuencia se modula con una onda acotada para evitar que los eslabones se desfasen progresivamente.

**Ventaja.** El mismo producto de matrices explica una cola, una rodilla, la valva y la bisagra de la tapa. Los archivos [animation.py](../pyopengl/animation.py) y [animation.js](../threejs/src/animation.js) permiten comparar la multiplicación explícita con la herencia de objetos.

**Coste y alternativa.** Una malla con esqueleto suavizaría las articulaciones, y un banco con comportamiento autónomo reaccionaría al entorno. Los grupos rígidos conservan la estética facetada y los recorridos reproducibles. Las patas interpoladas admiten pequeños desajustes entre muestras. El banco sigue una formación prefijada.

## 7. Combinar textura, color y geometría

La [arena](../shared/arena.mjs) repite un PNG periódico de 384 × 384. Sus UV proceden del plano horizontal. Los colores por vértice aclaran la ruta y oscurecen la zona de algas. El [naufragio](../shared/naufragio.mjs) usa tablones con tonos variables, vetas triangulares, huecos y franjas de pátina. Los grabados de la [moneda y la brújula](../shared/modelos.mjs) son relieves.

**Ventaja.** El grano de arena resulta barato de repetir y las siluetas mantienen volumen al girar. Desactivar la textura con F2 permite reconocer qué detalles dependen de la imagen. La veta de la madera permanece porque pertenece al modelo.

**Coste y alternativa.** Un atlas de imágenes separaría el desgaste del modelado y exigiría desplegar UV en el resto de las superficies. El patrón geométrico consume triángulos y su detalle queda limitado por la subdivisión escogida.

## 8. Dar profundidad sin simular todo el transporte de luz

El [shader nativo](../pyopengl/shaders/reef.frag) combina relleno ambiental, respuesta difusa, brillo especular con semivector, emisión y atenuación de la lámpara. En la web, [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) aporta un modelo de rugosidad y metalicidad. [laboratory.js](../threejs/src/laboratory.js) añade el patrón animado y las vistas de diagnóstico. La niebla, el gradiente del agua y los haces reducen el contraste lejano.

**Ventaja.** El brillo de la cueva orienta aun con luz lunar. Las cáusticas siguen la posición mundial de la superficie y favorecen caras orientadas hacia arriba. El suelo recibe sombras de contacto precalculadas a partir de huellas elípticas. Para cada vértice se conserva el oscurecimiento más intenso de las huellas próximas.

**Coste y alternativa.** Los mapas de sombras exigirían otras pasadas y ajustes de resolución y sesgo. Las huellas permanecen fijas al alternar la luz y carecen de la silueta de los peces en movimiento. Las cáusticas son una aproximación mediante ondas. La perla combina color, emisión y rugosidad baja para sugerir nácar. Los dos motores pueden diferir en reflejos, alcance luminoso y niebla.

## 9. Facilitar experimentos de una variable

Con la imagen en pausa y sin un hallazgo en curso, pulsar una sola función, observar el efecto y pulsarla de nuevo. El menú alternativo permite repetir las pruebas sin atajos. En la web conviene enfocar primero el visor.

| Control | Pregunta que resuelve | Límite de la interpretación |
| --- | --- | --- |
| F1 | ¿Dónde están las aristas de los triángulos? | El escritorio usa una pasada sólida para ocultar aristas posteriores. La web usa el modo de líneas del material. |
| F2 | ¿Qué detalle aporta la textura de arena? | Quedan el color por vértice, el relieve y las ondas luminosas. |
| F3 | ¿Cómo cambia la superficie al retirar la iluminación? | El fondo y la niebla siguen formando parte de la imagen. |
| F4 | ¿Hasta dónde influye la lámpara de la gruta? | Conservar F3 desactivado y distinguir la emisión de los cristales de la luz que reciben los vecinos. |
| F5 | ¿Qué carga se ha enviado a dibujar? | Ambos calculan los milisegundos como 1 000 dividido por los FPS medios. En F1 la web cuenta líneas y el escritorio suma los triángulos de sus pasadas. No mide tiempo exclusivo de GPU. |
| F6 | ¿Hacia dónde apunta cada normal? | El RGB codifica la dirección mundial mediante 0,5 × (N + 1). Los colores sustituyen el sombreado. |

**Alternativa.** Una línea por normal convertiría las colonias densas en una nube de trazos. El mapa de color mantiene las siluetas. Con F6, una cara orientada hacia arriba produce un canal verde alto y dos canales intermedios.

## 10. Reutilizar datos y medir el bucle completo

Los generadores agrupan la decoración estática y reutilizan geometrías para los peces, las burbujas y los efectos. [scene.py](../pyopengl/scene.py) precalcula transformaciones locales y agrupa índices por transformación, transparencia y solidez. La web conserva geometrías y materiales en mapas. Los datos estáticos se preparan durante la carga.

Las hojas se dibujan por las dos caras con una sola superficie. Duplicar la cara posterior podía introducir diagonales cruzadas. En GLSL, `gl_FrontFacing` indica si corresponde invertir la normal. En Three.js se utiliza `DoubleSide`. Tras regenerar, las 185 mallas suman 183 472 triángulos y los 374 nodos suman 196 134 contando repeticiones.

**Ventaja.** Es posible animar grupos pequeños sin reconstruir el fondo en cada cuadro. Las copias comparten definición en el archivo común. En Python, el empaquetado expande cada nodo en el VBO. En web, varias mallas pueden referenciar el mismo objeto de geometría.

**Coste y alternativa.** Esta reutilización es distinta de la instanciación por hardware. Usar instanciación para un número mayor de copias podría reducir llamadas, con el coste de gestionar las matrices y la identidad de las instancias. Primero conviene medir si el cuello de botella está en las llamadas, los fragmentos, la lógica o la presentación.

**Interpretación.** La [comparativa](comparativa.md) emplea tiempo real y total de cuadros. La sincronización vertical solicitada en SDL y la planificación del navegador condicionan la cifra. Las medias de la aplicación completa tienen un alcance distinto al de una consulta de tiempo de GPU.

## 11. Mantener autónomos el cuaderno y el sonido

El cuaderno conserva miniatura y estado y desbloquea la ficha narrativa al encontrar cada pieza. Las pistas priorizan los objetos pendientes con menos ayudas y dejan la posición exacta al jugador. Las tecnologías propias de cada plataforma permiten adaptar los controles al tamaño disponible.

**Ventaja.** El [mezclador de escritorio](../pyopengl/soundscape.py) sintetiza ondas con NumPy. [Web Audio](../threejs/src/audio.js) combina ruido filtrado y osciladores. M o el botón activan el sonido tras una acción del usuario. Un error al abrir la salida deja disponible el recorrido visual.

**Coste y alternativa.** Una grabación compartida uniformaría el timbre y requeriría distribuir más recursos. Las dos síntesis comunican los mismos acontecimientos mediante sonidos diferentes. Las pistas, el cuaderno y la pantalla de victoria siguen aportando información al jugar en silencio.
