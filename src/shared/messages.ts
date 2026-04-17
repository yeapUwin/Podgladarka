export type ExtensionMessage =
  | { type: 'capture/start'; tabId: number }
  | { type: 'capture/stop' }
  | { type: 'capture/status' }
  | { type: 'viewer/open' }
  | { type: 'viewer/clear' };
