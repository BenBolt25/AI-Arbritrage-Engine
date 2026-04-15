export type SystemMode = 'OFF' | 'SHADOW' | 'DEMO_EXECUTION' | 'LIVE_READY';

export type HealthStatus = 'healthy' | 'degraded' | 'down';

export interface ServiceHealth {
  service: 'control-plane' | 'api' | 'execution-worker';
  status: HealthStatus;
  timestamp: string;
  version: string;
}
