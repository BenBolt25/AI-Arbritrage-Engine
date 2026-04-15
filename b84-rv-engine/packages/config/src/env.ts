function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function intFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid integer env var: ${name}`);
  }
  return parsed;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  appName: process.env.APP_NAME ?? 'b84-rv-engine',
  logLevel: process.env.LOG_LEVEL ?? 'info',

  controlPlanePort: intFromEnv('CONTROL_PLANE_PORT', 3100),
  apiPort: intFromEnv('API_PORT', 4100),
  workerHealthPort: intFromEnv('WORKER_HEALTH_PORT', 4110),

  publicApiBaseUrl: required('PUBLIC_API_BASE_URL', 'http://localhost:4100'),
};