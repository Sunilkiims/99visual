import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isProductionSite } from '../lib/environment';

const env = (e: Record<string, string>) => e as unknown as NodeJS.ProcessEnv;

test('Hostinger / any Node host: production build is the live site', () => {
  assert.equal(isProductionSite(env({ NODE_ENV: 'production' })), true);
});

test('local next dev is not the live site', () => {
  assert.equal(isProductionSite(env({ NODE_ENV: 'development' })), false);
});

test('Vercel previews stay off, Vercel production stays on', () => {
  assert.equal(isProductionSite(env({ NODE_ENV: 'production', VERCEL_ENV: 'preview' })), false);
  assert.equal(isProductionSite(env({ NODE_ENV: 'production', VERCEL_ENV: 'production' })), true);
});

test('SITE_ENV overrides everything', () => {
  assert.equal(isProductionSite(env({ NODE_ENV: 'production', SITE_ENV: 'staging' })), false);
  assert.equal(isProductionSite(env({ NODE_ENV: 'development', SITE_ENV: 'production' })), true);
});
