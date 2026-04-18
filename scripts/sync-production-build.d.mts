export function getProductionBuildPaths(rootDir?: string): {
  sourceDir: string;
  targetDir: string;
};

export function syncProductionBuild(paths?: {
  sourceDir: string;
  targetDir: string;
}): Promise<void>;
