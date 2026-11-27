// Runs an Expo command for the demo build: every feature on one device, all data kept on it, with sample
// logins for every role (EXPO_PUBLIC_DATA_SOURCE=demo; see src/app/_layout.tsx).
//   npm run demo -- --web        the demo in the browser
const { spawnSync } = require('node:child_process');

const result = spawnSync('npx', ['expo', 'start', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, EXPO_PUBLIC_DATA_SOURCE: 'demo' },
});
process.exit(result.status ?? 1);
