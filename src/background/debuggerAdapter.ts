import { decodeDebuggerBody } from '../shared/json';

export async function attachDebugger(tabId: number) {
  await chrome.debugger.attach({ tabId }, '1.3');
  await chrome.debugger.sendCommand({ tabId }, 'Network.enable');
}

export async function detachDebugger(tabId: number) {
  await chrome.debugger.detach({ tabId });
}

export async function getRequestPostData(tabId: number, requestId: string) {
  try {
    const result = await chrome.debugger.sendCommand(
      { tabId },
      'Network.getRequestPostData',
      { requestId },
    );
    return result.postData ?? '';
  } catch {
    return '';
  }
}

export async function getResponseBody(tabId: number, requestId: string) {
  try {
    const result = await chrome.debugger.sendCommand(
      { tabId },
      'Network.getResponseBody',
      { requestId },
    );
    return decodeDebuggerBody(result.body ?? '', Boolean(result.base64Encoded));
  } catch {
    return '';
  }
}
