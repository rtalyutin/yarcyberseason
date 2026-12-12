// Run the actual legacy routes against the packaged data, without any production credentials or network readers.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const load = (root, name) => import(pathToFileURL(join(root, name)).href);
export const previousAuth = { login: 'local-fixture', password: 'isolated-test-only' };
export async function legacyServer(oldApi, origin, moduleEnv = {}, now) {
  const { startYcsCaptainRuntime } = await load(oldApi, 'dist/ycs-captain/runtime.js');
  const { startStartupHttpListener } = await load(oldApi, 'dist/startup-http.js');
  const { createOrganizerHandler, createOrganizerDataSource } = await load(
    oldApi,
    'ycs-dota/backend/organizer-api.mjs',
  );
  const { createCaptainHandler } = await load(oldApi, 'ycs-dota/backend/captain-api.mjs');
  const env = {
    ...moduleEnv,
    YCS_CAPTAIN_ENABLED: 'true',
    YCS_CAPTAIN_BOT_ID: '12345',
    YCS_CAPTAIN_ENCRYPTION_KEY: '12'.repeat(32),
    AWS_ACCESS_KEY_ID: 'isolated',
    AWS_SECRET_ACCESS_KEY: 'isolated',
    YCS_ORGS_ALLOWED_ORIGIN: origin,
    YCS_ORGS_LOGIN: previousAuth.login,
    YCS_ORGS_PASSWORD: previousAuth.password,
  };
  const getData = createOrganizerDataSource({
    fetcher: async () => new Response(null, { status: 404 }),
    lceService: { read: async () => null },
  });
  const runtime = await startYcsCaptainRuntime({
    env,
    ...(now ? { now } : {}),
    loadDependencies: async () => ({
      createCaptainService: () => ({
        captain: async () => null,
        organizer: async () => ({ revision: 0, bindings: [], teams: [], matches: [] }),
        cleanup: async () => null,
      }),
      createCaptainHandler,
      createOrganizerHandler: (options) => {
        if (options.ycsApi?.table) throw Error('A price-only deployment changed the organizer source');
        return createOrganizerHandler({ ...options, getData });
      },
      startCaptainCleanupWorker: () => ({ state: { status: 'idle' }, stop: async () => {} }),
    }),
  });
  const listener = await startStartupHttpListener(4174, undefined, runtime.apiRoute);
  return {
    close: async () => {
      await listener.close();
      await runtime.stop();
    },
  };
}
