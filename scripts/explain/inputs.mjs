import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import spring from '../../src/data/mvp/dota2-main-2026.json' with { type: 'json' };
import { DOTA_RESULTS_URL, applyDotaSnapshot, validateDotaSnapshot } from '../../src/lib/dota-results.js';
import { validateMvpSnapshot } from '../../src/lib/dota-mvp.js';
import { dotaMvpUrl } from '../../src/lib/dota-mvp-client.js';
import { autumn, ExplainError, requireInput } from './options.mjs';

const limit = 16 * 1024 * 1024;
const defaultPeer = fileURLToPath(new URL('../../../Tg-mcp/', import.meta.url));

export const digest = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
export const sourceFile = (id) =>
  'src/data/tournaments/' + (id === 'cs2-august-2026' ? 'current-cs2-2026' : id) + '.json';

async function readJson(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    requireInput(size <= limit, 'too_large', 'Размер снимка превышает 16 МиБ.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function readFile(path) {
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    requireInput(stat.isFile() && stat.size <= limit, 'invalid_file', 'Нужен обычный файл до 16 МиБ.');
    return await readJson(file.createReadStream({ autoClose: false }));
  } finally {
    await file.close();
  }
}

export async function readPackage(api, tournament) {
  const root = join(api || defaultPeer, 'ycs-dota');
  const file = sourceFile(tournament.id);
  try {
    const data = await readFile(join(root, file));
    if (data?.id !== tournament.id || !Array.isArray(data.stages)) return { state: 'invalid' };
    return { state: 'available', data, sha256: digest(data) };
  } catch (error) {
    if (error.code !== 'ENOENT') return { state: 'invalid' };
    try {
      const manifest = await readFile(join(root, 'captain-manifest.json'));
      if (manifest.files && !Object.hasOwn(manifest.files, file)) return { state: 'not_applicable' };
      return { state: 'missing' };
    } catch {
      return { state: 'unavailable' };
    }
  }
}

async function readPublic(url, fetcher) {
  try {
    const response = await fetcher(url, {
      method: 'GET',
      redirect: 'error',
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status !== 200 || !response.body) {
      await response.body?.cancel();
      return { state: response.status === 404 ? 'missing' : 'unavailable', http: response.status };
    }
    return { state: 'available', data: await readJson(response.body) };
  } catch (error) {
    return {
      state: error instanceof SyntaxError || error instanceof ExplainError ? 'invalid' : 'unavailable',
    };
  }
}

async function snapshot(tournament, kind, options, fetcher) {
  const results = kind === 'results';
  const origin = options.published ? 'published' : options[kind] ? 'file' : 'bundled';
  try {
    let data;
    if (origin === 'published') {
      // Only public results and public MVP. No URL, headers or credentials from the command line.
      const resource = await readPublic(results ? DOTA_RESULTS_URL : dotaMvpUrl(autumn), fetcher);
      if (resource.state !== 'available') return { origin, ...resource };
      data = resource.data;
    } else if (origin === 'file') {
      data = await readFile(options[kind]);
    } else if (!results && tournament.id === spring.tournamentId) {
      data = spring;
    } else {
      return { state: 'not_requested' };
    }
    if (results) validateDotaSnapshot(data, tournament);
    else validateMvpSnapshot(data, tournament);
    return {
      state: 'available',
      origin,
      revision: data.revision,
      updatedAt: new Date(data.updatedAt).toISOString(),
      sha256: digest(data),
      data,
    };
  } catch (error) {
    if (origin === 'published') return { origin, state: 'invalid' };
    if (error instanceof ExplainError) throw error;
    if (error.code === 'ENOENT') throw new ExplainError('missing_' + kind, 'Файл снимка не найден.');
    throw new ExplainError(
      'invalid_' + kind,
      results ? 'Снимок результатов не прошёл проверку.' : 'Снимок MVP не прошёл проверку.',
    );
  }
}

// Different revision sequences. Never merge metadata or use an invalid response as an empty result.
export async function loadInputs(baseline, options, fetcher = globalThis.fetch) {
  const [results, mvp, peer] = await Promise.all([
    snapshot(baseline, 'results', options, fetcher),
    snapshot(baseline, 'mvp', options, fetcher),
    readPackage(options.api, baseline),
  ]);
  const tournament = results.data ? applyDotaSnapshot(baseline, results.data) : baseline;
  return { baseline, tournament, results, mvp, peer };
}
