import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function getProductionBuildPaths(rootDir = process.cwd()) {
  return {
    sourceDir: resolve(rootDir, '.output', 'chrome-mv3'),
    targetDir: resolve(rootDir, 'Produkcja', 'chrome-mv3'),
  };
}

export async function syncProductionBuild({
  sourceDir,
  targetDir,
} = getProductionBuildPaths()) {
  await stat(sourceDir);
  await rm(targetDir, { recursive: true, force: true });
  await mkdir(dirname(targetDir), { recursive: true });
  await cp(sourceDir, targetDir, { recursive: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await syncProductionBuild();
}
