# Arquitectura inicial

## Estado actual

La PWA está en apps/web. La interfaz en src/app.jsx llama a las funciones de incidencias de src/domain/reports.js. Esas funciones crean reportes y validan las transiciones de la demo sin depender de React, el navegador o una base de datos. Los adaptadores de src/adapters contienen los datos ficticios y la persistencia en el navegador. Vite genera el manifiesto y el service worker.

## Arquitectura propuesta para el piloto

Usaremos un monolito modular para la API Node.js. Dentro de cada módulo, el dominio contiene las reglas institucionales, la capa de aplicación coordina los casos de uso, y los adaptadores implementan HTTP y persistencia. La composición de la API conectará los adaptadores con los casos de uso. La PWA consumirá la API por HTTPS. PostgreSQL guardará registros y relaciones, y el almacenamiento institucional guardará archivos vinculados a esos registros.

| Módulo | Responsabilidad |
| --- | --- |
| Identidad y acceso | Usuarios, autorización por operación y alcance según el perfil. |
| Espacios | Edificios, espacios e identificadores de QR. |
| Inspecciones | Listas de verificación, respuestas e historial por espacio. |
| Incidencias y acciones | Reportes, asignación, transiciones, acciones correctivas y cierre. |
| Evidencias | Metadatos, vínculos a registros y acceso autorizado a archivos. |
| Indicadores | Consultas que agreguen registros y permitan reproducir las mediciones del piloto. |

Primer recorrido para implementar tras validar las reglas con el Instituto. El QR identifica un espacio, la API valida identidad y permisos, y el caso de uso registra la incidencia. Las operaciones de seguimiento conservarán quién hizo cada cambio y cuándo. El sistema mantendrá juntas la actualización del estado y su entrada de historial.

## Decisiones por validar

- Identidad institucional, perfiles, estados, responsables y evidencia requerida.
- Infraestructura para PostgreSQL, archivos, respaldos y HTTPS.
- Uso sin conexión en el piloto. La demo guarda datos de prueba localmente. Cualquier cola de cambios institucionales requiere definir qué operaciones se permiten, qué información puede quedar en el dispositivo y cómo se resuelven duplicados o conflictos al reconectar.
- Formatos de inspección, muestra e indicadores del piloto según el diagnóstico.

Referencia institucional. Proyecto interno SIGI-ITSFCP, objetivos, metodología y resultados esperados (§§ 8, 12 y 14).
