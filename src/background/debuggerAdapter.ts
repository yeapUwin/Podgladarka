import { decodeDebuggerBody } from '../shared/json';

type RequestPostDataResult = {
  postData?: string;
};

type ResponseBodyResult = {
  body?: string;
  base64Encoded?: boolean;
};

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
    ) as RequestPostDataResult | undefined;
    return typeof result?.postData === 'string' ? result.postData : '';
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
    ) as ResponseBodyResult | undefined;
    return decodeDebuggerBody(
      typeof result?.body === 'string' ? result.body : '',
      Boolean(result?.base64Encoded),
    );
  } catch {
    return '';
  }
}
