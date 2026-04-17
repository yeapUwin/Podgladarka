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
    eyebrow: 'Aktywna karta Chrome',
    intro:
      'Przechwytuj wywołania API z aktywnej karty Chrome. Nasłuch zaczyna się dopiero po kliknięciu „Rozpocznij nasłuch”.',
    panelTitle: 'Sterowanie sesją',
    statusPrefix: 'Stan:',
    start: 'Rozpocznij nasłuch',
    stop: 'Zatrzymaj nasłuch',
    openViewer: 'Otwórz podgląd',
    debuggerNote:
      'Chrome pokaże ostrzeżenie o uprawnieniu debuggera, ponieważ rozszerzenie odczytuje żądania i odpowiedzi tylko z wybranej karty.',
    unexpectedStatus: 'Nie udało się odczytać stanu rozszerzenia.',
  },
  viewer: {
    eyebrow: 'Konsola analityczna',
    title: 'Ruch API',
    searchLabel: 'Szukaj przechwyconych wywołań',
    searchPlaceholder: 'Szukaj endpointu, pola JSON, payloadu...',
    filtersLabel: 'Filtry wywołań',
    allCalls: 'Wszystkie',
    importantOnly: 'Tylko ważne',
    settingsButton: 'Ustawienia widoku',
    importantSettingsShort: 'Ustawienia',
    settingsTitle: 'Ustawienia widoku',
    settingsBody: 'Dopasuj filtr ważnych wywołań i motyw interfejsu.',
    importantSettingsTitle: 'Filtr Ważne',
    importantSettingsBody: 'Wybierz, które wywołania mają trafiać do szybkiego widoku.',
    importantSettingJson: 'JSON',
    importantSettingErrors: 'Błędy',
    importantSettingPost: 'POST',
    importantSettingPut: 'PUT',
    importantSettingPatch: 'PATCH',
    importantSettingDelete: 'DELETE',
    themeTitle: 'Motyw',
    themeBody: 'Ustaw wygląd aplikacji dla tej przeglądarki.',
    themeLight: 'Jasny',
    themeDark: 'Ciemny',
    themeSystem: 'System',
    importantSettingsLoadingTitle: 'Ładowanie filtra Ważne',
    importantSettingsLoadingBody: 'Przygotowuję zapisane ustawienia, żeby pokazać poprawny widok wywołań.',
    clearView: 'Wyczyść widok',
    clearViewHint: 'Czyści aktualną listę bez zatrzymywania nasłuchu.',
    sessionReady: 'Uruchom nasłuch, aby zobaczyć nową sesję.',
    sessionCountZero: 'Brak zarejestrowanych wywołań w tej sesji.',
    sessionCountSingle: '1 wywołanie w tej sesji',
    sessionCountMany: 'wywołań w tej sesji',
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

export function formatSessionSummary(requestCount: number | null) {
  if (requestCount === null) {
    return appCopy.viewer.sessionReady;
  }

  if (requestCount === 0) {
    return appCopy.viewer.sessionCountZero;
  }

  if (requestCount === 1) {
    return appCopy.viewer.sessionCountSingle;
  }

  return `${requestCount} ${appCopy.viewer.sessionCountMany}`;
}
