import { defineConfig } from 'wxt';
import { appCopy } from './src/shared/copy';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: appCopy.manifest.name,
    description: appCopy.manifest.description,
    permissions: ['activeTab', 'debugger', 'storage'],
    action: {
      default_title: appCopy.manifest.actionTitle,
    },
  },
});
