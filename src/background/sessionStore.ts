import type { CaptureRecord, SessionSnapshot } from '../shared/capture';

type SessionAction =
  | { type: 'session/started'; sessionId: string; tabId: number; startedAt: number }
  | { type: 'session/request-recorded'; record: CaptureRecord }
  | { type: 'session/stopped'; stoppedAt: number }
  | { type: 'session/cleared' }
  | { type: 'session/error'; message: string };

export function createEmptySession(): SessionSnapshot {
  return {
    sessionId: '',
    tabId: null,
    startedAt: null,
    stoppedAt: null,
    state: 'idle',
    errorMessage: '',
    requests: [],
  };
}

export function sessionReducer(state: SessionSnapshot, action: SessionAction): SessionSnapshot {
  switch (action.type) {
    case 'session/started':
      return {
        sessionId: action.sessionId,
        tabId: action.tabId,
        startedAt: action.startedAt,
        stoppedAt: null,
        state: 'recording',
        errorMessage: '',
        requests: [],
      };
    case 'session/request-recorded':
      return {
        ...state,
        requests: [...state.requests, action.record].sort((a, b) => b.startedAt - a.startedAt),
      };
    case 'session/stopped':
      return {
        ...state,
        stoppedAt: action.stoppedAt,
        state: 'stopped',
      };
    case 'session/cleared':
      return {
        ...state,
        requests: [],
      };
    case 'session/error':
      return {
        ...state,
        state: 'error',
        errorMessage: action.message,
      };
  }
}
