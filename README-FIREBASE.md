# Firebase 1.1 — habilitación segura

Proyecto academia-lau. Netlify: https://esco-lau.netlify.app/

1. Authentication > Sign-in method: Email/Password (no Anonymous). Crear manualmente un usuario adulto con email real y contraseña fuerte en Authentication > Users. No hay registro público en la app. Activar protección contra enumeración de correos si está disponible.
2. Authentication > Settings > Authorized domains: agregar esco-lau.netlify.app (sin https).
3. Firestore Database > Create database: modo producción. Elegir región según necesidades. En Rules publicar el contenido completo de firestore.rules **antes de activar la sincronización**. Alternativamente, desde una terminal autenticada: npx firebase-tools deploy --only firestore:rules --project academia-lau (verificar proyecto).
4. Abrir sitio, panel de adultos, iniciar sesión, pulsar Activar sincronización únicamente después de publicar reglas. Para compartir progreso entre dispositivos, iniciar sesión con la misma cuenta adulta y activar sincronización en cada uno.
5. Si había progreso invitado: usar Importar avance de invitado (solo tras confirmar). No se importa automáticamente.
6. Comprobar: cuenta A escribe su progreso; cuenta B no puede leerlo; sin sesión las lecturas y escrituras deben fallar. Probar en dos dispositivos con la misma cuenta, una sesión offline y posterior sincronización. Las reglas aún no se han desplegado desde GitHub.

## Datos
Cada intento y sesión es un documento separado bajo users/{uid}; los identificadores son estables y la sincronización fusiona registros sin duplicarlos. Ajustes y palabras personalizadas usan la última modificación explícita sincronizada; no son colaborativos en tiempo real. El panel indica el resultado de la última sincronización. Se sincroniza al completar/terminar una misión, cambiar ajustes, iniciar sesión si ya se activó en ese dispositivo, recuperar conexión o pulsar Sincronizar. La descarga lee el historial de la cuenta en cada sincronización (optimizar paginación si crece). No se almacena audio, fotos, diagnóstico ni contraseñas en Firestore. El modo invitado sigue funcionando localmente. La caché de una cuenta está separada por UID, pero localStorage no está cifrado; usar dispositivos de confianza. Cerrar sesión vuelve al invitado. No borra la nube. Para eliminación completa, borrar las subcolecciones del UID desde Firebase Console y las copias locales antes de volver a conectar otros dispositivos. Eliminar una cuenta de Authentication no elimina automáticamente sus datos.

La configuración web del SDK es pública por diseño; las reglas y la autenticación protegen la base. No incluir claves de servicio ni contraseñas. Netlify puede ser público; el modo invitado no tiene acceso al historial de otras cuentas.
