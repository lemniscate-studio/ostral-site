#!/usr/bin/env node
// Envoi différentiel de dist/ vers la zone Bunny Storage (tâche 3, spec §2 et §10, INFRA-02).
// Repris du site Lemniscate (même hébergement). Bunny ne liste pas les empreintes de façon fiable :
// la zone garde son propre manifeste (.deploy-manifest.json : chemin → SHA-256).
// Ordre : ressources, puis pages HTML, puis suppression des fichiers absents du build, puis manifeste.
// Une page en ligne ne référence ainsi jamais une ressource absente. La purge est faite par le workflow.
// Usage : node scripts/bunny-deploy.mjs dist [--dry-run]
// Env : BUNNY_STORAGE_ZONE, BUNNY_STORAGE_PASSWORD (jamais affiché),
//       BUNNY_STORAGE_ENDPOINT (nom d'hôte de la région, storage.bunnycdn.com par défaut),
//       BUNNY_STORAGE_URL (facultatif : URL de base complète, pour tester contre une imitation locale).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const MANIFEST = '.deploy-manifest.json';
const PARALLEL = 6;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex').toUpperCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 60 s par requête ; 3 nouvelles tentatives (1, 2 puis 4 s) sur erreur réseau ou 5xx, jamais sur 4xx.
const request = async (url, init, accept) => {
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
    } catch (e) {
      if (attempt >= 3) throw new Error(`${init.method} ${url} : ${e.message}`, { cause: e });
      await sleep(1000 * 2 ** attempt);
      continue;
    }
    if (accept.includes(res.status)) return res;
    if (res.status >= 500 && attempt < 3) {
      await sleep(1000 * 2 ** attempt);
      continue;
    }
    const hint =
      res.status === 401
        ? ' : mot de passe refusé (BUNNY_STORAGE_PASSWORD) ou mauvaise région (BUNNY_STORAGE_ENDPOINT)'
        : '';
    throw new Error(`HTTP ${res.status} ${init.method} ${url}${hint}`);
  }
};

// n tâches à la fois.
const pool = async (items, fn) => {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      while (queue.length) await fn(queue.shift());
    }),
  );
};

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const dir = args.find((a) => !a.startsWith('--'));
  const { BUNNY_STORAGE_ZONE: zone, BUNNY_STORAGE_PASSWORD: password } = process.env;
  if (!dir || !zone || !password) {
    console.error(
      'usage : BUNNY_STORAGE_ZONE=… BUNNY_STORAGE_PASSWORD=… bunny-deploy.mjs <dossier> [--dry-run]',
    );
    process.exit(2);
  }
  const host = (process.env.BUNNY_STORAGE_ENDPOINT || 'storage.bunnycdn.com').replace(
    /^https?:\/\//,
    '',
  );
  const base =
    (process.env.BUNNY_STORAGE_URL || `https://${host}`).replace(/\/+$/, '') + `/${zone}`;
  const headers = { AccessKey: password };

  // 1. Inventaire local. Un build vide ne doit jamais vider la zone.
  const root = resolve(dir);
  const walk = (d) =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)],
    );
  const local = new Map(
    walk(root).map((f) => [
      relative(root, f).replaceAll('\\', '/'),
      { file: f, hash: sha256(readFileSync(f)) },
    ]),
  );
  if (!local.has('index.html')) throw new Error(`index.html absent de ${dir} : build incomplet`);

  // 2. Manifeste précédent.
  const res = await request(`${base}/${MANIFEST}`, { method: 'GET', headers }, [200, 404]);
  let previous = {};
  if (res.status === 404) console.log('Aucun manifeste précédent : envoi complet.');
  else previous = await res.json();

  // 3. Inventaire distant, récursif.
  const list = async (path) => {
    const entries = await (
      await request(`${base}/${path}`, { method: 'GET', headers }, [200])
    ).json();
    const nested = await Promise.all(
      entries.map((e) =>
        e.IsDirectory ? list(`${path}${e.ObjectName}/`) : [`${path}${e.ObjectName}`],
      ),
    );
    return nested.flat();
  };
  const remote = new Set((await list('')).filter((p) => p !== MANIFEST));

  // 4. Différences.
  const toSend = [...local]
    .filter(([p, { hash }]) => previous[p] !== hash || !remote.has(p))
    .map(([p]) => p);
  const orphans = [...remote].filter((p) => !local.has(p));

  // 5. Bilan.
  console.log(
    `${local.size} fichiers construits · ${toSend.length} à envoyer · ${orphans.length} à supprimer`,
  );
  if (dryRun) {
    for (const p of toSend) console.log(`  + ${p}`);
    for (const p of orphans) console.log(`  - ${p}`);
    return;
  }

  // 6. Envoi : ressources, puis pages HTML.
  const put = (p) => {
    const { file, hash } = local.get(p);
    return request(
      `${base}/${p}`,
      {
        method: 'PUT',
        headers: {
          ...headers,
          Checksum: hash,
          'Content-Type': TYPES[extname(p)] ?? 'application/octet-stream',
        },
        body: readFileSync(file),
      },
      [201],
    );
  };
  await pool(
    toSend.filter((p) => !p.endsWith('.html')),
    put,
  );
  await pool(
    toSend.filter((p) => p.endsWith('.html')),
    put,
  );

  // 7. Fichiers absents du nouveau build.
  await pool(orphans, (p) => request(`${base}/${p}`, { method: 'DELETE', headers }, [200, 404]));

  // 8. Nouveau manifeste.
  const manifest = JSON.stringify(Object.fromEntries([...local].map(([p, { hash }]) => [p, hash])));
  await request(
    `${base}/${MANIFEST}`,
    { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: manifest },
    [201],
  );
  console.log('ok zone à jour');
}

main().catch((e) => {
  console.error(`ÉCHEC ${e.message}`);
  process.exit(1);
});
