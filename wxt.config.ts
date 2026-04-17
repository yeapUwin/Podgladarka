import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'API Traffic Viewer',
    description: 'Readable API traffic capture for analysts',
    permissions: ['activeTab', 'debugger', 'storage'],
    action: {
      default_title: 'API Traffic Viewer',
    },
  },
});
