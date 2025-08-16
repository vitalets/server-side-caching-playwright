# Caching Server-Side Requests for Playwright Tests

Example of caching server-side requests in [Next.js](https://nextjs.org/) to speed up [Playwright](https://playwright.dev/) tests. 

## Details

The example contains the following parts:

* `app/page.ts` - 

## How to run

1. Clone the repo:
   ```
   tbd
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

Without caching, each test waits for server-side request to finish during page load and takes **~2s** to run: 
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
Tests 2 nad 3 provide cached response to the server (via RMP), and take **~500ms** instead of **2s**:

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

If you run these tests after `1 hour`, the cache will be updated from the actual response and cache dfor 1 hour more.