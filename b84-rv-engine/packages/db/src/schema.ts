import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', [
  'owner',
  'admin',
  'risk_admin',
  'operator',
  'viewer',
]);

export const systemModeEnum = pgEnum('system_mode', [
  'OFF',
  'SHADOW',
  'DEMO_EXECUTION',
  'LIVE_READY',
]);

export const venueTypeEnum = pgEnum('venue_type', [
  'ctrader',
  'binance',
  'bybit',
  'okx',
  'internal',
]);

export const strategyStatusEnum = pgEnum('strategy_status', [
  'draft',
  'active',
  'paused',
  'disabled',
]);

export const riskDecisionEnum = pgEnum('risk_decision', [
  'approve',
  'reject',
  'throttle',
  'halt',
]);

export const alertSeverityEnum = pgEnum('alert_severity', [
  'info',
  'warning',
  'critical',
]);

export const mappingStatusEnum = pgEnum('mapping_status', [
  'active',
  'disabled',
  'test_only',
]);

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  role: userRoleEnum('role').notNull().default('viewer'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  emailUnique: uniqueIndex('users_email_unique').on(table.email),
}));

export const venueConnections = pgTable('venue_connections', {
  id: uuid('id').defaultRandom().primaryKey(),
  venueType: venueTypeEnum('venue_type').notNull(),
  name: varchar('name', { length: 128 }).notNull(),
  environment: varchar('environment', { length: 32 }).notNull().default('demo'),
  status: varchar('status', { length: 32 }).notNull().default('unknown'),
  websocketUrl: text('websocket_url'),
  restUrl: text('rest_url'),
  authRequired: boolean('auth_required').notNull().default(false),
  metadata: jsonb('metadata').notNull().default({}),
  lastHeartbeatAt: timestamp('last_heartbeat_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const strategies = pgTable('strategies', {
  id: uuid('id').defaultRandom().primaryKey(),
  strategyKey: varchar('strategy_key', { length: 64 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  status: strategyStatusEnum('status').notNull().default('draft'),
  mode: systemModeEnum('mode').notNull().default('OFF'),
  isEnabled: boolean('is_enabled').notNull().default(false),
  createdByUserId: uuid('created_by_user_id').references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  strategyKeyUnique: uniqueIndex('strategies_strategy_key_unique').on(table.strategyKey),
}));

export const strategyVersions = pgTable('strategy_versions', {
  id: uuid('id').defaultRandom().primaryKey(),
  strategyId: uuid('strategy_id').notNull().references(() => strategies.id, { onDelete: 'cascade' }),
  version: integer('version').notNull(),
  configJson: jsonb('config_json').notNull().default({}),
  notes: text('notes'),
  createdByUserId: uuid('created_by_user_id').references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  strategyVersionUnique: uniqueIndex('strategy_versions_strategy_version_unique').on(
    table.strategyId,
    table.version,
  ),
}));

export const riskEnvelopes = pgTable('risk_envelopes', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  mode: systemModeEnum('mode').notNull().default('SHADOW'),
  maxDailyLoss: numeric('max_daily_loss', { precision: 18, scale: 2 }).notNull().default('0'),
  maxOpenPositions: integer('max_open_positions').notNull().default(0),
  maxTotalNotional: numeric('max_total_notional', { precision: 18, scale: 2 }).notNull().default('0'),
  maxOrdersPerMinute: integer('max_orders_per_minute').notNull().default(0),
  maxConsecutiveLosses: integer('max_consecutive_losses').notNull().default(0),
  cooldownAfterLossMinutes: integer('cooldown_after_loss_minutes').notNull().default(0),
  minEdgeBps: numeric('min_edge_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  maxOpportunityAgeMs: integer('max_opportunity_age_ms').notNull().default(0),
  maxSlippageBps: numeric('max_slippage_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  isActive: boolean('is_active').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const symbolMappings = pgTable('symbol_mappings', {
  id: uuid('id').defaultRandom().primaryKey(),
  internalInstrumentId: varchar('internal_instrument_id', { length: 128 }).notNull(),
  ctraderSymbol: varchar('ctrader_symbol', { length: 64 }).notNull(),
  ctraderAssetClass: varchar('ctrader_asset_class', { length: 64 }).notNull().default('crypto_cfd'),
  externalVenue: venueTypeEnum('external_venue').notNull(),
  externalSymbol: varchar('external_symbol', { length: 64 }).notNull(),
  referenceType: varchar('reference_type', { length: 32 }).notNull().default('spot'),
  quoteCurrency: varchar('quote_currency', { length: 16 }).notNull(),
  contractMultiplier: numeric('contract_multiplier', { precision: 18, scale: 8 }).notNull().default('1'),
  conversionRule: varchar('conversion_rule', { length: 128 }).notNull().default('none'),
  spreadNormalizationRule: varchar('spread_normalization_rule', { length: 128 }).notNull().default('none'),
  fairValueFormulaType: varchar('fair_value_formula_type', { length: 64 }).notNull().default('direct_reference'),
  basisAdjustmentBps: numeric('basis_adjustment_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  status: mappingStatusEnum('status').notNull().default('active'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  instrumentUnique: uniqueIndex('symbol_mappings_instrument_unique').on(
    table.internalInstrumentId,
    table.ctraderSymbol,
    table.externalVenue,
    table.externalSymbol,
  ),
}));

export const costModels = pgTable('cost_models', {
  id: uuid('id').defaultRandom().primaryKey(),
  symbolMappingId: uuid('symbol_mapping_id').references(() => symbolMappings.id, { onDelete: 'cascade' }),
  strategyId: uuid('strategy_id').references(() => strategies.id, { onDelete: 'cascade' }),
  commissionBps: numeric('commission_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  expectedSpreadCostBps: numeric('expected_spread_cost_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  expectedSlippageBps: numeric('expected_slippage_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  latencyPenaltyBps: numeric('latency_penalty_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  uncertaintyBufferBps: numeric('uncertainty_buffer_bps', { precision: 10, scale: 4 }).notNull().default('0'),
  minTradeSize: numeric('min_trade_size', { precision: 18, scale: 8 }).notNull().default('0'),
  stepSize: numeric('step_size', { precision: 18, scale: 8 }).notNull().default('0.0001'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const marketSnapshots = pgTable('market_snapshots', {
  id: uuid('id').defaultRandom().primaryKey(),
  venue: venueTypeEnum('venue').notNull(),
  symbol: varchar('symbol', { length: 64 }).notNull(),
  bid: numeric('bid', { precision: 18, scale: 8 }),
  ask: numeric('ask', { precision: 18, scale: 8 }),
  mid: numeric('mid', { precision: 18, scale: 8 }),
  eventTimestamp: timestamp('event_timestamp', { withTimezone: true }).notNull(),
  receiveTimestamp: timestamp('receive_timestamp', { withTimezone: true }).notNull().defaultNow(),
  latencyMs: integer('latency_ms'),
  sourceType: varchar('source_type', { length: 32 }).notNull().default('tick'),
  qualityFlag: varchar('quality_flag', { length: 32 }).notNull().default('ok'),
  payload: jsonb('payload').notNull().default({}),
}, (table) => ({
  marketSnapshotSymbolIdx: index('market_snapshots_symbol_idx').on(table.venue, table.symbol, table.eventTimestamp),
}));

export const opportunities = pgTable('opportunities', {
  id: uuid('id').defaultRandom().primaryKey(),
  strategyId: uuid('strategy_id').references(() => strategies.id),
  symbolMappingId: uuid('symbol_mapping_id').references(() => symbolMappings.id),
  ctraderBid: numeric('ctrader_bid', { precision: 18, scale: 8 }),
  ctraderAsk: numeric('ctrader_ask', { precision: 18, scale: 8 }),
  referenceBid: numeric('reference_bid', { precision: 18, scale: 8 }),
  referenceAsk: numeric('reference_ask', { precision: 18, scale: 8 }),
  fairValueMid: numeric('fair_value_mid', { precision: 18, scale: 8 }),
  grossEdgeBps: numeric('gross_edge_bps', { precision: 10, scale: 4 }),
  netEdgeBps: numeric('net_edge_bps', { precision: 10, scale: 4 }),
  opportunityAgeMs: integer('opportunity_age_ms'),
  confidenceFlag: varchar('confidence_flag', { length: 32 }).notNull().default('unknown'),
  status: varchar('status', { length: 32 }).notNull().default('detected'),
  detectedAt: timestamp('detected_at', { withTimezone: true }).notNull().defaultNow(),
  payload: jsonb('payload').notNull().default({}),
});

export const orderIntents = pgTable('order_intents', {
  id: uuid('id').defaultRandom().primaryKey(),
  opportunityId: uuid('opportunity_id').references(() => opportunities.id),
  strategyId: uuid('strategy_id').references(() => strategies.id),
  riskEnvelopeId: uuid('risk_envelope_id').references(() => riskEnvelopes.id),
  symbolMappingId: uuid('symbol_mapping_id').references(() => symbolMappings.id),
  mode: systemModeEnum('mode').notNull(),
  side: varchar('side', { length: 8 }).notNull(),
  size: numeric('size', { precision: 18, scale: 8 }).notNull(),
  expectedEntryPrice: numeric('expected_entry_price', { precision: 18, scale: 8 }),
  expectedEdgeBps: numeric('expected_edge_bps', { precision: 10, scale: 4 }),
  maxSlippageAllowedBps: numeric('max_slippage_allowed_bps', { precision: 10, scale: 4 }),
  status: varchar('status', { length: 32 }).notNull().default('created'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  payload: jsonb('payload').notNull().default({}),
});

export const riskDecisions = pgTable('risk_decisions', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderIntentId: uuid('order_intent_id').references(() => orderIntents.id, { onDelete: 'cascade' }),
  strategyId: uuid('strategy_id').references(() => strategies.id),
  riskEnvelopeId: uuid('risk_envelope_id').references(() => riskEnvelopes.id),
  decision: riskDecisionEnum('decision').notNull(),
  reasons: jsonb('reasons').notNull().default([]),
  evaluatedLimitsSnapshot: jsonb('evaluated_limits_snapshot').notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const brokerOrders = pgTable('broker_orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderIntentId: uuid('order_intent_id').references(() => orderIntents.id),
  venueConnectionId: uuid('venue_connection_id').references(() => venueConnections.id),
  externalOrderId: varchar('external_order_id', { length: 128 }),
  status: varchar('status', { length: 32 }).notNull().default('pending'),
  side: varchar('side', { length: 8 }).notNull(),
  size: numeric('size', { precision: 18, scale: 8 }).notNull(),
  submittedPrice: numeric('submitted_price', { precision: 18, scale: 8 }),
  ackPayload: jsonb('ack_payload').notNull().default({}),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const executions = pgTable('executions', {
  id: uuid('id').defaultRandom().primaryKey(),
  brokerOrderId: uuid('broker_order_id').references(() => brokerOrders.id, { onDelete: 'cascade' }),
  fillPrice: numeric('fill_price', { precision: 18, scale: 8 }).notNull(),
  fillSize: numeric('fill_size', { precision: 18, scale: 8 }).notNull(),
  fees: numeric('fees', { precision: 18, scale: 8 }).notNull().default('0'),
  slippageBps: numeric('slippage_bps', { precision: 10, scale: 4 }),
  executedAt: timestamp('executed_at', { withTimezone: true }).notNull().defaultNow(),
  payload: jsonb('payload').notNull().default({}),
});

export const positions = pgTable('positions', {
  id: uuid('id').defaultRandom().primaryKey(),
  strategyId: uuid('strategy_id').references(() => strategies.id),
  symbolMappingId: uuid('symbol_mapping_id').references(() => symbolMappings.id),
  brokerOrderId: uuid('broker_order_id').references(() => brokerOrders.id),
  side: varchar('side', { length: 8 }).notNull(),
  quantity: numeric('quantity', { precision: 18, scale: 8 }).notNull().default('0'),
  averageEntryPrice: numeric('average_entry_price', { precision: 18, scale: 8 }).notNull().default('0'),
  markPrice: numeric('mark_price', { precision: 18, scale: 8 }).notNull().default('0'),
  realizedPnl: numeric('realized_pnl', { precision: 18, scale: 8 }).notNull().default('0'),
  unrealizedPnl: numeric('unrealized_pnl', { precision: 18, scale: 8 }).notNull().default('0'),
  status: varchar('status', { length: 32 }).notNull().default('open'),
  openedAt: timestamp('opened_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const pnlDaily = pgTable('pnl_daily', {
  id: uuid('id').defaultRandom().primaryKey(),
  tradeDate: timestamp('trade_date', { withTimezone: true }).notNull(),
  strategyId: uuid('strategy_id').references(() => strategies.id),
  realizedPnl: numeric('realized_pnl', { precision: 18, scale: 8 }).notNull().default('0'),
  unrealizedPnl: numeric('unrealized_pnl', { precision: 18, scale: 8 }).notNull().default('0'),
  grossPnl: numeric('gross_pnl', { precision: 18, scale: 8 }).notNull().default('0'),
  fees: numeric('fees', { precision: 18, scale: 8 }).notNull().default('0'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  pnlDailyStrategyDateUnique: uniqueIndex('pnl_daily_strategy_date_unique').on(
    table.tradeDate,
    table.strategyId,
  ),
}));

export const alerts = pgTable('alerts', {
  id: uuid('id').defaultRandom().primaryKey(),
  severity: alertSeverityEnum('severity').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  symbol: varchar('symbol', { length: 64 }),
  acknowledgedAt: timestamp('acknowledged_at', { withTimezone: true }),
  acknowledgedByUserId: uuid('acknowledged_by_user_id').references(() => users.id),
  payload: jsonb('payload').notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const auditEvents = pgTable('audit_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  actorUserId: uuid('actor_user_id').references(() => users.id),
  actorType: varchar('actor_type', { length: 32 }).notNull().default('user'),
  eventType: varchar('event_type', { length: 64 }).notNull(),
  entityType: varchar('entity_type', { length: 64 }).notNull(),
  entityId: uuid('entity_id'),
  payload: jsonb('payload').notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  auditEventsTypeIdx: index('audit_events_type_idx').on(table.eventType, table.createdAt),
}));

export const systemHealth = pgTable('system_health', {
  id: uuid('id').defaultRandom().primaryKey(),
  serviceName: varchar('service_name', { length: 64 }).notNull(),
  status: varchar('status', { length: 32 }).notNull(),
  latencyMs: integer('latency_ms'),
  details: jsonb('details').notNull().default({}),
  checkedAt: timestamp('checked_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  healthServiceIdx: index('system_health_service_idx').on(table.serviceName, table.checkedAt),
}));

export const modeHistory = pgTable('mode_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  mode: systemModeEnum('mode').notNull(),
  changedByUserId: uuid('changed_by_user_id').references(() => users.id),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
