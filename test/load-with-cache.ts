/**
 * Helper function to load a page with server-side request caching.
 */
import { Page } from '@playwright/test';
import { MockClient } from 'request-mocking-protocol';
import { globalCache } from '@vitalets/global-cache';

export async function loadWithCache(page: Page, url: string, mockServerRequest: MockClient) {
  let navigated = false;

  // Get server-side response from cache OR load the page and extract the response from HTML.
  const data = await globalCache.get('data-response', { ttl: '1h' }, async () => {
    console.log('Navigating without cache:', url);
    await page.goto(url);

    const responseContainer = page.locator('#data-response');
    await responseContainer.waitFor({ state: 'attached' });
    const data = await responseContainer.textContent();
    if (!data) throw new Error('Data response is not found in HTML');
    navigated = true;

    return JSON.parse(data);
  });

  // If cache is used, set server-side mock and navigate the page.
  if (!navigated) {
    console.log('Navigating with cache:', url);
    await mockServerRequest.GET('https://httpbin.org/delay/*', { body: data });
    await page.goto(url);
  }
}
