# LAUTI HERO
Academia de superhéroes — prototipo de aprendizaje personalizado en español.

## Netlify
- Branch: main
- Build command: npm run build
- Publish directory: dist
- Node 20+
- Firebase SDK y esbuild se instalan automáticamente con npm. No requiere variables de entorno. Ver README-FIREBASE.md antes de habilitar la nube.

## Local
`npm test` comprueba las reglas básicas del motor. `npm run dev` sirve la aplicación en http://localhost:5173. `npm run build` genera dist.

## Alcance
Evaluación exploratoria (no diagnóstica), asociación palabra-imagen, letras, sílabas, cantidades, trazado y comprensión. Ayudas graduadas, repaso y pausas configurables. Las actividades no dependen de pronunciación ni tienen límite de respuesta. Dos temas de héroes originales, inspirados en arácnidos y fuerza; sin recursos de franquicias de terceros. La voz usa SpeechSynthesis del navegador, preferentemente es-AR; disponibilidad y pronunciación dependen del dispositivo. Se priorizan audios reales en una etapa posterior. No usar la voz sintética para evaluar fonemas aislados.

El almacenamiento local no es una cuenta autenticada ni un cifrado. No contiene información personal preconfigurada. Evitar introducir información sensible en dispositivos compartidos; se puede borrar o exportar el progreso desde el panel. La app es complementaria a la enseñanza acompañada; no es una intervención validada. Los resultados de trazado y actividades con ayuda no equivalen a dominio. El motor usa reglas heurísticas, no IA generativa.

## Firebase 1.1
Configuración web integrada, acceso con correo y contraseña, modo invitado separado, sincronización explícita y reglas privadas incluidas. Las reglas deben publicarse manualmente antes de activar la sincronización. Consultar [README-FIREBASE.md](README-FIREBASE.md).

## Pruebas manuales
Probar en Android/iOS: selección de héroe, audio tras tocar, evaluación, misiones con ayuda, pausa y reanudación, trazado con dedo, persistencia tras recargar, exportación, instalación PWA y funcionamiento offline después de una primera visita. Confirmar que no hay errores de consola. Probar la experiencia con un adulto y ajustar duración y dificultad.

## V1.2 — experiencia infantil
Inicio con Jugar, Elegir juego y Elegir héroe. Misiones iniciales con dos opciones; evaluación con tres; pausas cada tres ejercicios; consignas cortas, controles grandes, apoyo visual ante fallo de audio y trazos conservados al pausar. La voz prioriza es-AR y otras variantes latinoamericanas; selección y velocidad locales por dispositivo, no requieren cambiar reglas de Firestore. Probar la voz del sistema en el dispositivo real, algunas voces no están disponibles offline. El panel adulto conserva la evaluación inicial y la configuración.

## V1.3
Full-body original comic heroes in missions and feedback. One-minute animated break, gentle motion, respects reduced motion, no forced breathing or automatic return. No manual answer-revealing help button; guidance only after two errors or audio unavailability. Existing data and rules remain compatible.

## Optional AI voice pack
`npm run voice:generate` previews the count only. With your own API key in the terminal environment, explicitly run `npm run voice:generate -- --generate`. It creates generic MP3 files and a manifest; commit only these generated files after reviewing pronunciation. No child data, custom words, microphone, or runtime API requests. No charge on each replay. The app uses the system voice when a clip is missing. The script's legacy Speech API model is deprecated and scheduled to shut down January 6, 2027; migrate generation to the recommended realtime replacement before that date. Existing audio files remain usable. Do not set a key in GitHub or send it in chat. Generation has not been run or validated against a real account. AI-generated voice disclosure is in adult panel.

## V2.0 — motor por competencias
El mapa usa los nuevos intentos versionados, conserva los anteriores en el historial y exige al menos 10 intentos evaluables, 3 días, 90% sin ayuda, diversidad de contenidos y una variante superada después de al menos 24 horas. Los niveles son independientes; trazado no se califica automáticamente. El repaso usa 1, 3, 7, 14, 30 días por ítem. Las variaciones de formato no demuestran por sí mismas decodificación de palabras nuevas ni generalización fuera de la app. El plan prioriza repaso, aprendizaje y exploración, según disponibilidad, no cuotas rígidas. Guías automáticas después de errores, sin botón de ayuda. Se conservan las pausas de 60 s y Firebase. **Publicar firestore.rules 2.0 antes de sincronizar**: añade metadatos opcionales de intentos (version, modo, selecciones incorrectas); acepta registros anteriores. Sin reglas nuevas los intentos nuevos quedan locales y la sincronización informa permiso denegado. Los datos anteriores no se modifican ni borran. Los criterios son heurísticos y deben revisarse con profesionales. No se utiliza IA generativa para evaluar.

## V2.0.1 — Azure Speech
Voces argentinas Elena y Tomás, síntesis en build, respaldo del dispositivo y descarga offline. Configuración en [README-AZURE.md](README-AZURE.md). No se modifica Firebase.

## V2.0.2 — tablet y orientación
Distribución vertical y horizontal según viewport CSS, sin detección por marca. Inicio en dos columnas y personaje lateral en horizontal; respuestas táctiles, pausa en dos columnas y escritura redimensionada con ResizeObserver, DPR y coordenadas normalizadas. No se bloquea el zoom ni el desplazamiento vertical. Se mantiene historial, reglas y voz. Verificación manual pendiente: 768×1024, 1024×768, 800×1280, 1280×800, 390×844; girar durante trazado y pausa, comprobar botones y audio. No borrar almacenamiento del sitio para actualizar.

## V2.0.3 — panel familiar y continuidad
Checkpoint local dentro del mismo registro de invitado o UID, guardado junto con intentos y estado exacto de ejercicio (opciones, errores, piezas y trazos). Continuar en inicio; guardar y salir desde pausa. No sincroniza la misión abierta a otro dispositivo, sí el historial existente. Panel con resumen, competencias, historial, entrenamiento, voz y cuenta. Preferencia de área por dispositivo. Sin cambios de Firestore. Pruebas reales de recarga, cierre y reapertura pendientes.
