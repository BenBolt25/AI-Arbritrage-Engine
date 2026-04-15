import { db } from './client';
import {
  costModels,
  riskEnvelopes,
  strategies,
  strategyVersions,
  symbolMappings,
  users,
  venueConnections,
} from './schema';

async function seed() {
  const [owner] = await db
    .insert(users)
    .values({
      email: 'owner@example.com',
      displayName: 'Owner User',
      role: 'owner',
    })
    .onConflictDoNothing()
    .returning();

  const ownerId = owner?.id;

  const [ctraderVenue] = await db
    .insert(venueConnections)
    .values({
      venueType: 'ctrader',
      name: 'cTrader Demo',
      environment: 'demo',
      status: 'configured',
      authRequired: true,
      metadata: { broker: 'set-me-later' },
    })
    .returning();

  await db.insert(venueConnections).values({
    venueType: 'binance',
    name: 'Binance Public Market Data',
    environment: 'public',
    status: 'configured',
    websocketUrl: 'wss://data-stream.binance.vision',
    restUrl: 'https://data-api.binance.vision',
    authRequired: false,
    metadata: { symbols: ['BTCUSDT'] },
  });

  const [strategy] = await db
    .insert(strategies)
    .values({
      strategyKey: 'rv_binance_btcusd_v1',
      name: 'Relative Value BTCUSD v1',
      description: 'Compare cTrader BTCUSD to Binance BTCUSDT spot reference.',
      status: 'draft',
      mode: 'SHADOW',
      isEnabled: false,
      createdByUserId: ownerId,
    })
    .returning();

  await db.insert(strategyVersions).values({
    strategyId: strategy.id,
    version: 1,
    configJson: {
      referenceVenue: 'binance',
      executionVenue: 'ctrader',
      sidePolicy: 'both',
    },
    notes: 'Initial shadow-mode configuration',
    createdByUserId: ownerId,
  });

  const [riskEnvelope] = await db
    .insert(riskEnvelopes)
    .values({
      name: 'Default Shadow Envelope',
      mode: 'SHADOW',
      maxDailyLoss: '250.00',
      maxOpenPositions: 1,
      maxTotalNotional: '1000.00',
      maxOrdersPerMinute: 2,
      maxConsecutiveLosses: 2,
      cooldownAfterLossMinutes: 15,
      minEdgeBps: '3.0000',
      maxOpportunityAgeMs: 250,
      maxSlippageBps: '5.0000',
      isActive: true,
      notes: 'Starter risk guardrails for demo and shadow mode.',
    })
    .returning();

  const [mapping] = await db
    .insert(symbolMappings)
    .values({
      internalInstrumentId: 'btc_usd_primary',
      ctraderSymbol: 'BTCUSD',
      ctraderAssetClass: 'crypto_cfd',
      externalVenue: 'binance',
      externalSymbol: 'BTCUSDT',
      referenceType: 'spot',
      quoteCurrency: 'USD',
      contractMultiplier: '1',
      conversionRule: 'treat_usdt_as_usd_proxy',
      spreadNormalizationRule: 'mid_to_mid',
      fairValueFormulaType: 'direct_reference',
      basisAdjustmentBps: '0.0000',
      status: 'active',
      notes: 'Initial BTC mapping using Binance as external reference.',
    })
    .returning();

  await db.insert(costModels).values({
    symbolMappingId: mapping.id,
    strategyId: strategy.id,
    commissionBps: '0.0000',
    expectedSpreadCostBps: '1.5000',
    expectedSlippageBps: '1.0000',
    latencyPenaltyBps: '0.5000',
    uncertaintyBufferBps: '0.5000',
    minTradeSize: '0.01000000',
    stepSize: '0.01000000',
    isActive: true,
  });

  console.log('Seed complete', {
    ownerId,
    ctraderVenueId: ctraderVenue.id,
    strategyId: strategy.id,
    riskEnvelopeId: riskEnvelope.id,
    symbolMappingId: mapping.id,
  });
}

seed()
  .catch((error) => {
    console.error('Seed failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    process.exit();
  });
