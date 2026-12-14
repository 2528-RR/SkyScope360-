import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const distRoot = resolve('dist');
const maxGzipJsBytes = 500 * 1024;
const maxStarTableBytes = 300 * 1024;

async function findFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? findFiles(path) : [path];
  }));
  return nested.flat();
}

const files = await findFiles(distRoot);
const jsFiles = files.filter((path) => extname(path) === '.js');
const gzipBytes = (await Promise.all(jsFiles.map(async (path) => gzipSync(await readFile(path)).byteLength)))
  .reduce((total, bytes) => total + bytes, 0);

if (gzipBytes > maxGzipJsBytes) {
  throw new Error(`Gzipped JavaScript is ${gzipBytes} bytes; maximum is ${maxGzipJsBytes}.`);
}
console.log(`Gzipped JavaScript: ${gzipBytes} / ${maxGzipJsBytes} bytes.`);

const starTable = resolve('public/data/stars.bin');
try {
  const { size } = await stat(starTable);
  if (size > maxStarTableBytes) {
    throw new Error(`Star table is ${size} bytes; maximum is ${maxStarTableBytes}.`);
  }
  console.log(`Star table: ${size} / ${maxStarTableBytes} bytes.`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  console.log('Star table check deferred until Phase 3 generates public/data/stars.bin.');
}
