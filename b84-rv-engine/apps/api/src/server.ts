import Fastify from 'fastify';
import { env } from '@b84/config';
import type { ServiceHealth } from '@b84/shared-types';

const app = Fastify({ logger: true });

app.get('/health', async (): Promise<ServiceHealth> => {
  return {
    service: 'api',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.0.1',
  };
});

app.get('/ready', async () => {
  return { ready: true };
});

const start = async () => {
  try {
    await app.listen({ port: env.apiPort, host: '0.0.0.0' });
    app.log.info(`API listening on ${env.apiPort}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
