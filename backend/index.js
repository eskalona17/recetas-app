import { app, PORT } from './src/app.js';

const server = app.listen(PORT, () => {
  console.log(`Backend de recetas escuchando en puerto ${PORT}`);
});

export { server };
