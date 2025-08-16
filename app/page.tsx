import { Suspense } from 'react';

type HeavyDataResponse = {
  headers: Record<string, string>;
};

export default async function Page() {
  return (
    <>
      <h2>Heavy page</h2>
      <p>
        This page takes at least <b>1 second</b> to load.
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <DataFetchingComponent />
      </Suspense>
    </>
  );
}

async function DataFetchingComponent() {
  // Heavy data load with 1 second delay
  const res = await fetch('https://httpbin.org/delay/1');
  const data: HeavyDataResponse = await res.json();

  return (
    <>
      <ul>
        {Object.entries(data.headers).map(([key, value]) => (
          <li key={key}>
            {key}: {value}
          </li>
        ))}
      </ul>
      {/* Embed raw response in non-production environments for testing purposes */}
      {process.env.NODE_ENV !== 'production' && (
        <script id="data-response" type="application/json">
          {JSON.stringify(data)}
        </script>
      )}
    </>
  );
}
