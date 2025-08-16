# Caching Server-Side Requests for Playwright Tests

Example of speeding up [Playwright](https://playwright.dev/) tests by caching server-side API requests in a [Next.js](https://nextjs.org/) app.

## How it works

- The page `app/page.tsx` is implemented as a React Server Component that fetches data from the external API `https://httpbin.org/delay/1`. The data comes with a 1-second delay to emulate a heavy page load. In non-production environments, the page injects the raw API response into the output HTML, so tests can read and cache it.

- The first test loads the page, extracts the response, and caches it using the [`@vitalets/global-cache`](https://github.com/vitalets/global-cache) package. Subsequent tests read this response from the cache and set up a server-side mock via [`request-mocking-protocol`](https://github.com/vitalets/request-mocking-protocol).

- As a result, only the first test waits for the real API, and subsequent tests run much faster.

## Project structure

```
app/
  layout.tsx         # Root layout, sets up global fetch interceptor for server-side request mocking
  page.tsx           # Heavy page, fetches external data on server with 2 seconds delay
test/
  fixtures.ts        # Playwright fixture for mocking server-side requests
  heavy-page.spec.ts # 3 tests for heavy page
  load-with-cache.ts # Helper function for loading page with server-side cache        
```

## How to run

1. Clone the repo:
   ```
   git clone https://github.com/vitalets/server-side-caching-playwright.git
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Install Playwright browsers:
   ```
   npx playwright install chromium
   ```   

4. Run tests:
   ```
   npm test
   ```

## Results

### Without Caching

Without caching, each test waits for server-side request to finish and takes **~2s** to run: 
```
Running 3 tests using 1 worker

  ✓  1 test/heavy-page.spec.ts:5:5 › heavy-page test 1 (1.7s)
Navigating without cache: /
  ✓  2 test/heavy-page.spec.ts:11:5 › heavy-page test 2 (2.5s)
Navigating without cache: /
  ✓  3 test/heavy-page.spec.ts:17:5 › heavy-page test 3 (2.4s)
Navigating without cache: /
```

### With Caching

With server-side caching, only the first test waits for real API hit.
Once page is loaded, data response is extracted from the HTML and cached for subsequent tests.
Tests 2 and 3 provide cached response to the server (via RMP), and take **~500ms** instead of **2s**:

```
Running 3 tests using 1 worker

  ✓  1 test/heavy-page.spec.ts:5:5 › heavy-page test 1 (2.0s)
Navigating without cache: /
  ✓  2 test/heavy-page.spec.ts:11:5 › heavy-page test 2 (477ms)
Navigating with cache: /
  ✓  3 test/heavy-page.spec.ts:17:5 › heavy-page test 3 (462ms)
Navigating with cache: /
```

### With Persistent Caching

Cached response can be stored on the filesystem and reused even in subsequent test runs.
To enable it, you can just add `{ ttl: '1 hour' }` to the `globalCache.get()` call:

```diff
- const data = await globalCache.get('data-response', async () => {
+ const data = await globalCache.get('data-response', { ttl: '1 hour' }, async () => {
```

After the first run, a new file will be created:
```
.global-cache
 └── data-response.json
```

On the subsequent test runs, all 3 tests take **~500ms** to finish:

```
Running 3 tests using 1 worker

  ✓  1 test/heavy-page.spec.ts:5:5 › heavy-page test 1 (653ms)
Navigating with cache: /
  ✓  2 test/heavy-page.spec.ts:11:5 › heavy-page test 2 (477ms)
Navigating with cache: /
  ✓  3 test/heavy-page.spec.ts:17:5 › heavy-page test 3 (465ms)
Navigating with cache: /
```

If you run these tests after `1 hour`, the cache will be updated from the actual response and cached for 1 hour more.