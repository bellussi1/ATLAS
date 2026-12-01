// Input-addressed skip for `content:build`: the compiler is deterministic, so when every input byte
// and every output byte match the last stamp, rebuilding would rewrite identical files.
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

/**
 * Everything the compiler can read: content data, the TS modules it imports and script code.
 * `scripts/` holds gigabytes of ingestion raws the compiler never reads, so only code counts there.
 */
const INPUT_ROOTS = ['content', 'scripts', 'src', 'package-lock.json'];
const CODE_ONLY_ROOTS = new Set(['scripts']);
const CODE_FILE = /\.(?:mjs|cjs|js|ts)$/;
const IGNORED_DIRECTORIES = new Set(['node_modules', '.git']);

export const STAMP_PATH = 'generated/content-build-stamp.json';

async function listFiles(root, path) {
  const info = await stat(join(root, path)).catch(() => null);
  if (!info) return [];
  if (info.isFile()) return [path];
  const entries = await readdir(join(root, path), { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((entry) => !(entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)))
      .map((entry) => listFiles(root, join(path, entry.name))),
  );
  return nested.flat();
}

async function digestFile(path) {
  return createHash('sha256')
    .update(await readFile(path))
    .digest('hex');
}

/** sha256 over node version + sorted (path, sha256) of every input file. */
export async function inputDigest(root) {
  const files = (
    await Promise.all(
      INPUT_ROOTS.map(async (path) =>
        (await listFiles(root, path)).filter(
          (file) => !CODE_ONLY_ROOTS.has(path) || CODE_FILE.test(file),
        ),
      ),
    )
  )
    .flat()
    .map((path) => relative(root, join(root, path)).split(sep).join('/'))
    .sort();
  const hash = createHash('sha256').update(`node ${process.version}\n`);
  const digests = await Promise.all(files.map((file) => digestFile(join(root, file))));
  files.forEach((file, index) => hash.update(`${file}\0${digests[index]}\n`));
  return hash.digest('hex');
}

function manifestArtifacts(value, found = []) {
  if (Array.isArray(value)) value.forEach((item) => manifestArtifacts(item, found));
  else if (value && typeof value === 'object') {
    if (typeof value.file === 'string' && typeof value.bytes === 'number') found.push(value);
    Object.values(value).forEach((item) => manifestArtifacts(item, found));
  }
  return found;
}

async function outputDigests(root, outputs) {
  const entries = await Promise.all(
    outputs.map(async (path) => [path, await digestFile(join(root, path)).catch(() => null)]),
  );
  return Object.fromEntries(entries);
}

/** True when the stamp matches the inputs and every output, including manifest artifacts, is intact. */
export async function isFresh(root, digest, outputs) {
  const stamp = await readFile(join(root, STAMP_PATH), 'utf8')
    .then(JSON.parse)
    .catch(() => null);
  if (!stamp || stamp.inputs !== digest) return false;
  const current = await outputDigests(root, outputs);
  if (JSON.stringify(current) !== JSON.stringify(stamp.outputs)) return false;
  if (Object.values(current).some((value) => value === null)) return false;
  const manifest = JSON.parse(await readFile(join(root, stamp.manifestPath), 'utf8'));
  const directory = join(root, stamp.manifestPath, '..');
  const sizes = await Promise.all(
    manifestArtifacts(manifest).map(({ file, bytes }) =>
      stat(join(directory, file)).then(
        (info) => info.size === bytes,
        () => false,
      ),
    ),
  );
  return sizes.every(Boolean);
}

export async function writeStamp(root, digest, outputs, manifestPath) {
  const stamp = { inputs: digest, manifestPath, outputs: await outputDigests(root, outputs) };
  await writeFile(join(root, STAMP_PATH), `${JSON.stringify(stamp, null, 2)}\n`);
}
