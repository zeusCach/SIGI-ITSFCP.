# Hito 1 · Bitácora de implementación

## Punto de partida

La PWA utiliza datos de demostración. La rama feature/api-base parte de feature/arquitectura-inicial para conservar la interfaz mientras se integra la arquitectura en develop.

## Paso 1 · API HTTP mínima

Objetivo: crear una API Node.js con TypeScript y Express que permita comprobar que el servidor responde. Separar la creación de la aplicación del arranque facilita probarla sin abrir un puerto.

Estado: pendiente de implementación conjunta y verificación.

Verificación prevista: ejecutar el servidor en desarrollo, consultar GET /health y compilar TypeScript.

## Próximos pasos

Configurar PostgreSQL y Prisma, crear migraciones para edificios y espacios, implementar la consulta de espacios con separación entre aplicación y persistencia, y conectar la PWA. Incorporar pruebas y automatización conforme avance cada cambio.

### Resultado del paso 1

Se implementaron apps/api/src/app.ts y server.ts con Express y TypeScript. La aplicación define GET /health y el servidor valida PORT antes de escuchar. La separación permite probar las rutas sin iniciar el servidor de producción.

Se verificó la compilación con npm run build, el arranque mediante tsx y la respuesta HTTP 200 con el JSON esperado. También se verificó la ruta sobre el JavaScript compilado. Se retiraron los campos main y scripts.test generados por npm init porque todavía no representan un punto de entrada ni una suite de pruebas.

Siguiente paso. Configurar PostgreSQL y Prisma para persistir edificios y espacios. El acceso institucional y la autenticación siguen pendientes.

### Base de datos · estructura inicial

Se añadieron la configuración de Prisma 7 y los modelos Building y Space. La relación vincula cada espacio con un edificio y el código identifica al espacio de forma única. Se excluyen del repositorio las credenciales y el cliente generado.

Se validó el esquema, se generó el cliente y se compiló la API. El archivo .env local contiene un marcador que debe sustituirse por la conexión de desarrollo. La migración y la conexión con PostgreSQL quedan pendientes de verificación en la base local.

### Integración PostgreSQL y Prisma

Se creó el adaptador de conexión en src/infrastructure/database/prisma.ts. El servidor carga DATABASE_URL, comprueba la conexión con SELECT 1 y libera el cliente al cerrar. La ruta GET /spaces utiliza una interfaz de repositorio y el adaptador Prisma consulta espacios junto con su edificio.

Se generó la migración inicial desde el esquema y se añadió el archivo SQL al repositorio. Los comandos de desarrollo y compilación generan el cliente Prisma antes de ejecutar el código.

Se verificaron el esquema, la generación del cliente, la compilación y las rutas HTTP con un repositorio simulado. El servicio PostgreSQL local está activo, pero la conexión configurada devolvió 28P01. La migración todavía no se ha aplicado y la consulta real queda pendiente.

Para completar la verificación local, configurar la credencial del rol sigi_app en apps/api/.env y ejecutar desde apps/api npm run migrate:deploy. Después iniciar npm run dev y consultar /spaces. Una base sin registros devolverá una lista vacía. La PWA sigue utilizando datos de demostración hasta el paso de conexión con la API.

### Inventario React conectado a la API

Se verificó la conexión local a sigi_dev y Prisma confirmó que no había migraciones pendientes. La PWA consulta /api/spaces mediante un adaptador HTTP. Vite redirige la solicitud a la API durante desarrollo y vista previa. El código del espacio conserva los identificadores de los QR de demostración.

La interfaz muestra estados de carga, error y base vacía. Las incidencias e inspecciones continúan en almacenamiento local de demostración. La API requiere un proxy inverso equivalente al desplegarse.

Se comprobaron las compilaciones y una solicitud real a través de Vite, Express, Prisma y PostgreSQL. La base contenía cero espacios durante la prueba. Se añadió npm run seed en apps/api para crear ejemplos locales de forma idempotente. Su ejecución es opcional y escribe registros en la base configurada.

### Módulo de incidencias · registro, seguimiento e historial

Se agregaron las categorías QUALITY, SAFETY, ENVIRONMENT y ENERGY, así como los estados OPEN, IN_PROGRESS y RESOLVED. Cada incidencia apunta a un espacio y tiene historial persistente de cambios. La creación registra el estado inicial junto con el reporte. La asignación y la resolución usan transacciones con el registro de historial.

La API expone GET /incidents, POST /incidents, PATCH /incidents/:id/assign y PATCH /incidents/:id/resolve. Valida los campos de entrada, requiere descripción de resolución y devuelve errores HTTP adecuados. La PWA consume estas rutas, presenta las incidencias almacenadas en PostgreSQL y muestra el historial al abrir un reporte.

Verificación: migración aplicada en sigi_dev, compilación de API y PWA correctas. Se comprobó por HTTP la creación, asignación y resolución contra PostgreSQL. La incidencia de prueba se eliminó después de verificar el historial de tres eventos.

Límites de esta entrega: no hay autenticación ni identidad de la persona que realiza cambios. El responsable se guarda como texto. La evidencia adjunta todavía no se almacena. Las inspecciones siguen en almacenamiento local de demostración.
