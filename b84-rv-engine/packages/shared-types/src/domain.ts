import { z } from 'zod';

export const systemModeSchema = z.enum([
  'OFF',
  'SHADOW',
  'DEMO_EXECUTION',
  'LIVE_READY',
]);
export type SystemMode = z.infer<typeof systemModeSchema>;

export const healthStatusSchema = z.enum(['healthy', 'degraded', 'down']);
export type HealthStatus = z.infer<typeof healthStatusSchema>;

export const userRoleSchema = z.enum([
  'owner',
  'admin',
  'risk_admin',
  'operator',
  'viewer',
]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const venueTypeSchema = z.enum([
  'ctrader',
  'binance',
  'bybit',
  'okx',
  'internal',
]);
export type VenueType = z.infer<typeof venueTypeSchema>;

export const strategyStatusSchema = z.enum(['draft', 'active', 'paused', 'disabled']);
export type StrategyStatus = z.infer<typeof strategyStatusSchema>;

export const riskDecisionSchema = z.enum(['approve', 'reject', 'throttle', 'halt']);
export type RiskDecision = z.infer<typeof riskDecisionSchema>;

export const alertSeveritySchema = z.enum(['info', 'warning', 'critical']);
export type AlertSeverity = z.infer<typeof alertSeveritySchema>;

export const serviceHealthSchema = z.object({
  service: z.enum(['control-plane', 'api', 'execution-worker']),
  status: healthStatusSchema,
  timestamp: z.string().datetime(),
  version: z.string(),
});
export type ServiceHealth = z.infer<typeof serviceHealthSchema>;

export const strategySchema = z.object({
  id: z.string().uuid(),
  strategyKey: z.string().min(1),
  name: z.string().min(1),
  status: strategyStatusSchema,
  mode: systemModeSchema,
  description: z.string().nullable().optional(),
});
export type Strategy = z.infer<typeof strategySchema>;

export const riskEnvelopeSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  mode: systemModeSchema,
  maxDailyLoss: z.string(),
  maxOpenPositions: z.number().int().nonnegative(),
  maxTotalNotional: z.string(),
  minEdgeBps: z.string(),
  maxOpportunityAgeMs: z.number().int().positive(),
  isActive: z.boolean(),
});
export type RiskEnvelope = z.infer<typeof riskEnvelopeSchema>;

export const symbolMappingSchema = z.object({
  id: z.string().uuid(),
  internalInstrumentId: z.string().min(1),
  ctraderSymbol: z.string().min(1),
  externalVenue: venueTypeSchema,
  externalSymbol: z.string().min(1),
  quoteCurrency: z.string().min(1),
  status: z.enum(['active', 'disabled', 'test_only']),
});
export type SymbolMapping = z.infer<typeof symbolMappingSchema>;
