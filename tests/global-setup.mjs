import { startServer } from '../app/server.mjs';

export default async function globalSetup() {
  const server = await startServer();

  return async () => {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  };
}
