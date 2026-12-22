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
