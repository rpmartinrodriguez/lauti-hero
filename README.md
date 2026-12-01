# LAUTI HERO
Academia de superhéroes — prototipo de aprendizaje personalizado en español.

## Netlify
- Branch: main
- Build command: npm run build
- Publish directory: dist
- Node 20+
- No variables de entorno ni dependencias externas en v1.

## Local
`npm test` comprueba las reglas básicas del motor. `npm run dev` sirve la aplicación en http://localhost:5173. `npm run build` genera dist.

## Alcance
Evaluación exploratoria (no diagnóstica), asociación palabra-imagen, letras, sílabas, cantidades, trazado y comprensión. Ayudas graduadas, repaso y pausas configurables. Las actividades no dependen de pronunciación ni tienen límite de respuesta. Dos temas de héroes originales, inspirados en arácnidos y fuerza; sin recursos de franquicias de terceros. La voz usa SpeechSynthesis del navegador, preferentemente es-AR; disponibilidad y pronunciación dependen del dispositivo. Se priorizan audios reales en una etapa posterior. No usar la voz sintética para evaluar fonemas aislados.

El almacenamiento local no es una cuenta autenticada ni un cifrado. No contiene información personal preconfigurada. Evitar introducir información sensible en dispositivos compartidos; se puede borrar o exportar el progreso desde el panel. La app es complementaria a la enseñanza acompañada; no es una intervención validada. Los resultados de trazado y actividades con ayuda no equivalen a dominio. El motor usa reglas heurísticas, no IA generativa.

## Firebase (pendiente)
El módulo store.js concentra persistencia. Antes de sincronizar se requiere autenticación de adultos, reglas por UID, consentimiento, políticas de retención y borrado. No activar acceso anónimo a datos de menores. No incluir secretos en el repositorio. La configuración web de Firebase no reemplaza reglas de seguridad. El sitio Netlify puede ser público aunque el repositorio sea privado.

## Pruebas manuales
Probar en Android/iOS: selección de héroe, audio tras tocar, evaluación, misiones con ayuda, pausa y reanudación, trazado con dedo, persistencia tras recargar, exportación, instalación PWA y funcionamiento offline después de una primera visita. Confirmar que no hay errores de consola. Probar la experiencia con un adulto y ajustar duración y dificultad.
