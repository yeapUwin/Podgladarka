import { appCopy } from '../../shared/copy';
import type { ImportantFilterSettingKey, ImportantFilterSettings } from '../../shared/search';
import type { ThemePreference } from '../../shared/theme';

type ImportantFilterSettingsProps = {
  isOpen: boolean;
  settings: ImportantFilterSettings;
  themePreference: ThemePreference;
  onToggleOpen: () => void;
  onSettingChange: (key: ImportantFilterSettingKey, enabled: boolean) => void;
  onThemeChange: (preference: ThemePreference) => void;
};

const settingEntries: Array<{ key: ImportantFilterSettingKey; label: string }> = [
  { key: 'json', label: appCopy.viewer.importantSettingJson },
  { key: 'errors', label: appCopy.viewer.importantSettingErrors },
  { key: 'post', label: appCopy.viewer.importantSettingPost },
  { key: 'put', label: appCopy.viewer.importantSettingPut },
  { key: 'patch', label: appCopy.viewer.importantSettingPatch },
  { key: 'delete', label: appCopy.viewer.importantSettingDelete },
];

function SettingsIcon() {
  return (
    <svg
      className="viewer-settings-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10.6 3.4a1 1 0 0 1 1.8 0l.63 1.33a7.97 7.97 0 0 1 1.67.69l1.4-.46a1 1 0 0 1 1.25.57l.88 1.72a1 1 0 0 1-.28 1.28l-1.08.97c.06.49.06.98 0 1.47l1.08.97a1 1 0 0 1 .28 1.28l-.88 1.72a1 1 0 0 1-1.25.57l-1.4-.46a7.97 7.97 0 0 1-1.67.69l-.63 1.33a1 1 0 0 1-1.8 0l-.63-1.33a7.97 7.97 0 0 1-1.67-.69l-1.4.46a1 1 0 0 1-1.25-.57l-.88-1.72a1 1 0 0 1 .28-1.28l1.08-.97a6.4 6.4 0 0 1 0-1.47l-1.08-.97a1 1 0 0 1-.28-1.28l.88-1.72a1 1 0 0 1 1.25-.57l1.4.46a7.97 7.97 0 0 1 1.67-.69L10.6 3.4Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="3.2" fill="#f8fafc" />
    </svg>
  );
}

export function ImportantFilterSettings({
  isOpen,
  settings,
  themePreference,
  onToggleOpen,
  onSettingChange,
  onThemeChange,
}: ImportantFilterSettingsProps) {
  return (
    <div className="viewer-settings-shell">
      <button
        type="button"
        className={isOpen ? 'viewer-filter viewer-filter-active viewer-settings-toggle' : 'viewer-filter viewer-settings-toggle'}
        aria-label={appCopy.viewer.settingsButton}
        aria-expanded={isOpen}
        aria-controls="viewer-settings-panel"
        onClick={onToggleOpen}
      >
        <SettingsIcon />
        <span>{appCopy.viewer.importantSettingsShort}</span>
      </button>
      {isOpen ? (
        <section
          id="viewer-settings-panel"
          className="viewer-settings-panel"
          aria-label={appCopy.viewer.settingsTitle}
        >
          <div className="viewer-settings-heading">
            <h2>{appCopy.viewer.settingsTitle}</h2>
            <p>{appCopy.viewer.settingsBody}</p>
          </div>
          <section className="viewer-settings-section" aria-label={appCopy.viewer.importantSettingsTitle}>
            <div className="viewer-settings-section-copy">
              <h3>{appCopy.viewer.importantSettingsTitle}</h3>
              <p>{appCopy.viewer.importantSettingsBody}</p>
            </div>
            <div className="viewer-settings-options">
              {settingEntries.map((entry) => (
                <label key={entry.key} className="viewer-settings-option">
                  <input
                    type="checkbox"
                    checked={settings[entry.key]}
                    onChange={(event) => onSettingChange(entry.key, event.target.checked)}
                  />
                  <span>{entry.label}</span>
                </label>
              ))}
            </div>
          </section>
          <section className="viewer-settings-section" aria-label={appCopy.viewer.themeTitle}>
            <div className="viewer-settings-section-copy">
              <h3>{appCopy.viewer.themeTitle}</h3>
              <p>{appCopy.viewer.themeBody}</p>
            </div>
            <div className="viewer-theme-switcher" role="group" aria-label={appCopy.viewer.themeTitle}>
              <button
                type="button"
                className={themePreference === 'light' ? 'viewer-theme-option viewer-theme-option-active' : 'viewer-theme-option'}
                aria-pressed={themePreference === 'light'}
                onClick={() => onThemeChange('light')}
              >
                {appCopy.viewer.themeLight}
              </button>
              <button
                type="button"
                className={themePreference === 'dark' ? 'viewer-theme-option viewer-theme-option-active' : 'viewer-theme-option'}
                aria-pressed={themePreference === 'dark'}
                onClick={() => onThemeChange('dark')}
              >
                {appCopy.viewer.themeDark}
              </button>
              <button
                type="button"
                className={themePreference === 'system' ? 'viewer-theme-option viewer-theme-option-active' : 'viewer-theme-option'}
                aria-pressed={themePreference === 'system'}
                onClick={() => onThemeChange('system')}
              >
                {appCopy.viewer.themeSystem}
              </button>
            </div>
          </section>
        </section>
      ) : null}
    </div>
  );
}
