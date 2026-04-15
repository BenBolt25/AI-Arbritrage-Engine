import Fastify from 'fastify';
import { env } from '@b84/config';
import type { ServiceHealth } from '@b84/shared-types';

const app = Fastify({ logger: true });

app.get('/health', async (): Promise<ServiceHealth> => {
  return {
    service: 'execution-worker',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.0.1',
  };
});

const heartbeat = () => {
  app.log.info({
    msg: 'worker-heartbeat',
    timestamp: new Date().toISOString(),
  });
};

setInterval(heartbeat, 5000);

const start = async () => {
  try {
    await app.listen({ port: env.workerHealthPort, host: '0.0.0.0' });
    app.log.info(`Worker health server listening on ${env.workerHealthPort}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
