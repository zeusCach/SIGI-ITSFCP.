import { createApp } from "./app.js";


const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número entero entre 1 y 65535.');
}

const app = createApp();

app.listen(port, () => {
  console.log(`SIGI API disponible en http://localhost:${port}`);
});