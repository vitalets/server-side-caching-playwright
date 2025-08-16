import { expect } from '@playwright/test';
import { test } from './fixtures';
import { loadWithCache } from './load-with-cache';

test('heavy-page test 1', async ({ page, mockServerRequest }) => {
  // This is the first page load, will not mock server request
  await loadWithCache(page, '/', mockServerRequest);
  await expect(page.getByRole('listitem')).toContainText(['httpbin.org']);
});

test('heavy-page test 2', async ({ page, mockServerRequest }) => {
  // This page will load faster, because it uses the cached response on server
  await loadWithCache(page, '/', mockServerRequest);
  await expect(page.getByRole('listitem')).toContainText(['httpbin.org']);
});

test('heavy-page test 3', async ({ page, mockServerRequest }) => {
  // This page will load faster, because it uses the cached response on server
  await loadWithCache(page, '/', mockServerRequest);
  await expect(page.getByRole('listitem')).toContainText(['httpbin.org']);
});
