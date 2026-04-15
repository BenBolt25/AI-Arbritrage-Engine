import type { SystemMode } from '@b84/shared-types';

const mode: SystemMode = 'SHADOW';

export function App() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h1>B84 Relative-Value Engine</h1>
      <p>Control plane booted successfully.</p>
      <p>Mode: {mode}</p>
      <p>Milestone 0 complete when UI, API, and worker are all alive.</p>
    </main>
  );
}
