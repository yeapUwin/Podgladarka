# API Traffic Viewer

Chrome MV3 extension for capturing API traffic from the active tab and reviewing it in a dedicated viewer.

## Local Development

1. Install Node.js 20 or newer.
2. Install dependencies:

```bash
npm install
```

3. Start WXT development mode:

```bash
npm run dev
```

4. Load the unpacked extension from `.output/chrome-mv3` in Chrome.

## Production Build

Build the extension:

```bash
npm run build
```

Load the generated unpacked extension from `.output/chrome-mv3` in Chrome.

## Chrome Debugger Permission

The extension uses the Chrome Debugger API to read request and response bodies from the selected tab. Chrome shows a debugger warning the first time capture starts. Approve that warning for the extension to work.

## Manual QA Checklist

1. Open the popup and confirm the default state is `idle`.
2. Start capture on an active tab and confirm the popup status becomes `recording`.
3. Trigger a few API requests and open the viewer.
4. Confirm the viewer shows request rows, the default `Important only` filter, and readable request details.
5. Stop capture and confirm the popup status becomes `stopped`.
6. Reload Chrome or reopen the viewer after an interrupted session and confirm the viewer shows the capture interrupted state.
7. Verify request badges appear for `Truncated`, `Binary`, or `Error` records when those flags are present.

## Development

Run unit tests:

```bash
npm run test:unit
```

Run a production build:

```bash
npm run build
```
