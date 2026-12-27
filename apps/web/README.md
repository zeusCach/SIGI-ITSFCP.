# SIGI-ITSFCP · Prototipo para revisión

Prototipo React del Sistema Integral de Gestión de aulas, laboratorios y oficinas. Retoma el alcance de los objetivos, los módulos y la evaluación piloto del proyecto interno. El inventario, los reportes, las categorías y las listas de verificación contienen datos ficticios para la revisión del diseño.

## Abrir en esta computadora

Desde este directorio, con Node.js instalado:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

Abre http://127.0.0.1:4173/. La compilación incluye el manifiesto y el service worker. Para compartir la demo por URL y probar la instalación o escanear el QR desde otro dispositivo, sirve el contenido de dist mediante HTTPS en una dirección accesible para ambos dispositivos. Los QR se generan con la dirección desde la que se abrió la app.

## Recorrido para el asesor

1. En **Resumen**, revisa qué información aparece primero y abre un reporte de ejemplo.
2. En **Espacios**, abre **Ver QR e historial** de Aula A-104. Usa **Abrir enlace del QR** para reproducir el acceso desde el celular y comprueba que el espacio aparezca seleccionado.
3. Registra un reporte, vuelve a abrirlo, asigna un área y ciérralo con una descripción de la acción y un archivo de muestra.
4. Registra una inspección breve y revisa el historial del espacio.
5. En un navegador compatible, prueba **Instalar aplicación**. Después de abrir la demo con conexión y dejar que termine la carga, prueba volver a abrirla sin conexión.

Para la revisión, interesa confirmar quién puede asignar y cerrar incidencias, qué evidencia debe pedirse al cierre y qué campos requieren las listas de inspección de cada área.

Los cambios se guardan en el navegador de cada dispositivo. La evidencia de cierre conserva el nombre del archivo como simulación. La autenticación, el almacenamiento institucional de archivos y la sincronización entre dispositivos quedan pendientes de implementación.

## Inventario conectado

Inicia la API desde apps/api con npm.cmd run dev. Desde apps/web ejecuta npm.cmd run dev. Vite redirige /api a http://127.0.0.1:3000.

Si deseas datos ficticios en tu base local de desarrollo, revisa DATABASE_URL y ejecuta npm.cmd run seed desde apps/api. El comando crea edificios y espacios de ejemplo que aún no existan. Los registros de incidencias e inspecciones de la interfaz siguen siendo locales.

Para un despliegue, configura el servidor web para redirigir /api a la API y servir la PWA mediante HTTPS.

## Incidencias

Las incidencias se guardan en PostgreSQL. La API ofrece GET /incidents, POST /incidents, PATCH /incidents/:id/assign y PATCH /incidents/:id/resolve. Las categorías HTTP de la PWA se traducen internamente a QUALITY, SAFETY, ENVIRONMENT y ENERGY.

El reporte guarda su historial de estados y notas. La interfaz muestra ese historial en los detalles. La resolución guarda la descripción de la acción realizada. La carga de archivos adjuntos todavía está pendiente. El nombre del responsable se captura como texto hasta que se implemente identidad y permisos.
