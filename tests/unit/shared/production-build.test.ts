import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { syncProductionBuild } from '../../../scripts/sync-production-build.mjs';

const tempDirs: string[] = [];

async function createTempDir(prefix: string) {
  const directory = await mkdtemp(join(tmpdir(), prefix));
  tempDirs.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe('syncProductionBuild', () => {
  it('copies the generated extension to the production folder and removes stale files', async () => {
    const workspaceRoot = await createTempDir('api-traffic-viewer-');
    const sourceDir = join(workspaceRoot, '.output', 'chrome-mv3');
    const targetDir = join(workspaceRoot, 'Produkcja', 'chrome-mv3');

    await mkdir(sourceDir, { recursive: true });
    await mkdir(targetDir, { recursive: true });
    await writeFile(join(sourceDir, 'manifest.json'), '{"manifest_version":3}');
    await writeFile(join(sourceDir, 'popup.html'), '<html>popup</html>');
    await writeFile(join(targetDir, 'stale.txt'), 'old build');

    await syncProductionBuild({ sourceDir, targetDir });

    await expect(readFile(join(targetDir, 'manifest.json'), 'utf8')).resolves.toContain('"manifest_version":3');
    await expect(readFile(join(targetDir, 'popup.html'), 'utf8')).resolves.toContain('popup');
    await expect(readFile(join(targetDir, 'stale.txt'), 'utf8')).rejects.toThrow();
  });
});
