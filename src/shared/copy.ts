import type { SessionSnapshot, SessionState } from './capture';

export const appCopy = {
  manifest: {
    name: 'Podglądarka API',
    description: 'Czytelny podgląd ruchu API dla analityków',
    actionTitle: 'Podglądarka API',
    htmlTitle: 'Podglądarka API',
  },
  popup: {
    title: 'Podglądarka API',
    intro:
      'Przechwytuj wywołania API z aktywnej karty Chrome. Nasłuch zaczyna się dopiero po kliknięciu „Rozpocznij nasłuch”.',
    statusPrefix: 'Stan:',
    start: 'Rozpocznij nasłuch',
    stop: 'Zatrzymaj nasłuch',
    openViewer: 'Otwórz podgląd',
    debuggerNote:
      'Chrome pokaże ostrzeżenie o uprawnieniu debuggera, ponieważ rozszerzenie odczytuje żądania i odpowiedzi tylko z wybranej karty.',
    unexpectedStatus: 'Nie udało się odczytać stanu rozszerzenia.',
  },
  viewer: {
    searchLabel: 'Szukaj przechwyconych wywołań',
    searchPlaceholder: 'Szukaj endpointu, pola JSON, payloadu...',
    filtersLabel: 'Filtry wywołań',
    allCalls: 'Wszystkie',
    importantOnly: 'Tylko ważne',
    clearView: 'Wyczyść widok',
    noSessionTitle: 'Brak zapisanej sesji',
    noSessionBody: 'Uruchom nasłuch w oknie rozszerzenia i wróć tutaj.',
    interruptedTitle: 'Przechwytywanie przerwane',
    interruptedBody:
      'Rozpocznij nowy nasłuch w oknie rozszerzenia, aby kontynuować podgląd ruchu API.',
    noRequestsTitle: 'Brak zarejestrowanych wywołań API',
    noRequestsBody: 'Uruchom nasłuch i wejdź w ekran, który ma załadować requesty w tej sesji.',
    workspaceLabel: 'Obszar podglądu wywołań',
    noMatchesTitle: 'Brak wyników dla tego widoku',
    noMatchesBody: 'Wyczyść wyszukiwanie albo przełącz na wszystkie wywołania.',
  },
  requestList: {
    label: 'Przechwycone wywołania',
    emptyTitle: 'Brak wyników dla tego widoku',
    emptyBody: 'Wyczyść wyszukiwanie albo przełącz na wszystkie wywołania.',
    errorStatus: 'Błąd',
    importantBadge: 'Ważne',
    truncatedBadge: 'Obcięte',
    binaryBadge: 'Binarne',
    errorBadge: 'Błąd',
  },
  requestDetails: {
    label: 'Szczegóły wywołania',
    emptyTitle: 'Wybierz wywołanie',
    emptyBody: 'Wybierz wpis z listy, aby podejrzeć payload, odpowiedź i nagłówki.',
    flagsLabel: 'Flagi wywołania',
    unknownError: 'Błąd',
    status: 'Status',
    duration: 'Czas',
    type: 'Typ',
    tabsLabel: 'Sekcje szczegółów wywołania',
    responseTab: 'Odpowiedź',
    requestTab: 'Payload żądania',
    headersTab: 'Nagłówki',
    responseBodyTitle: 'Treść odpowiedzi',
    responseBodyEmpty: 'Brak zapisanej treści odpowiedzi.',
    requestPayloadTitle: 'Payload żądania',
    requestPayloadEmpty: 'Brak zapisanego payloadu żądania.',
    requestHeadersTitle: 'Nagłówki żądania',
    requestHeadersEmpty: 'Brak zapisanych nagłówków żądania.',
    responseHeadersTitle: 'Nagłówki odpowiedzi',
    responseHeadersEmpty: 'Brak zapisanych nagłówków odpowiedzi.',
  },
  jsonBlock: {
    empty: 'Brak danych.',
  },
  runtime: {
    debuggerDetached: 'Połączenie debuggera zostało przerwane. Rozpocznij nasłuch ponownie, aby kontynuować.',
    captureInterrupted: 'Nasłuch został przerwany. Rozpocznij go ponownie, aby kontynuować.',
    unknownBackgroundError: 'Wystąpił nieznany błąd działania rozszerzenia.',
    debuggerAlreadyAttached: 'Ta karta jest już debugowana przez inne narzędzie.',
    extensionPageBlocked: 'Nie można nasłuchiwać kart rozszerzeń Chrome.',
    missingTab: 'Nie udało się znaleźć wybranej karty.',
    debuggerNotAttached: 'Debugger nie jest już podłączony do tej karty.',
  },
} as const;

const stateLabels: Record<SessionState, string> = {
  idle: 'gotowe',
  recording: 'nasłuchiwanie',
  stopped: 'zatrzymano',
  error: 'błąd',
};

export function getSessionStateLabel(state: SessionState) {
  return stateLabels[state];
}

export function formatSessionStatus(session: Pick<SessionSnapshot, 'state' | 'errorMessage'> | null) {
  const stateLabel = session ? getSessionStateLabel(session.state) : stateLabels.idle;
  const errorSuffix = session?.errorMessage ? ` - ${session.errorMessage}` : '';

  return `${appCopy.popup.statusPrefix} ${stateLabel}${errorSuffix}`;
}

export function localizeRuntimeErrorMessage(message: string) {
  const normalized = message.trim();

  if (!normalized) {
    return appCopy.runtime.unknownBackgroundError;
  }

  if (normalized === 'Debugger detached. Start capture again to continue.') {
    return appCopy.runtime.debuggerDetached;
  }

  if (normalized === 'Capture interrupted. Start capture again to continue.') {
    return appCopy.runtime.captureInterrupted;
  }

  if (normalized === 'Unknown background runtime error.') {
    return appCopy.runtime.unknownBackgroundError;
  }

  if (/another debugger is already attached/i.test(normalized)) {
    return appCopy.runtime.debuggerAlreadyAttached;
  }

  if (/cannot access a chrome-extension:\/\//i.test(normalized)) {
    return appCopy.runtime.extensionPageBlocked;
  }

  if (/no tab with given id/i.test(normalized)) {
    return appCopy.runtime.missingTab;
  }

  if (/debugger is not attached/i.test(normalized)) {
    return appCopy.runtime.debuggerNotAttached;
  }

  return normalized;
}
