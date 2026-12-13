export const themeOptions = [
  { id: "light", label: "Soft light" },
  { id: "dark", label: "Midnight" },
  { id: "lavender", label: "Lavender" },
  { id: "ocean", label: "Ocean" },
  { id: "forest", label: "Forest" },
  { id: "sunset", label: "Sunset" },
]

export const accentColors = [
  { id: "violet", label: "Violet", value: "#6d55d9" },
  { id: "blue", label: "Blue", value: "#286c9c" },
  { id: "green", label: "Green", value: "#287a54" },
  { id: "rose", label: "Rose", value: "#b74e6b" },
  { id: "teal", label: "Teal", value: "#147d78" },
  { id: "orange", label: "Orange", value: "#b45b2a" },
  { id: "indigo", label: "Indigo", value: "#4856a8" },
  { id: "berry", label: "Berry", value: "#9b3d76" },
]

export const languageOptions = [
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
  { id: "es", label: "Español" },
  { id: "pt", label: "Português" },
  { id: "de", label: "Deutsch" },
  { id: "ar", label: "العربية" },
  { id: "zh", label: "中文" },
  { id: "hi", label: "हिन्दी" },
  { id: "fi", label: "Suomi" },
  { id: "da", label: "Dansk" },
]

function hueToHex(hue) {
  const saturation = 0.72
  const lightness = 0.42
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const section = hue / 60
  const secondary = chroma * (1 - Math.abs((section % 2) - 1))
  const offset = lightness - chroma / 2
  const channels =
    section < 1
      ? [chroma, secondary, 0]
      : section < 2
        ? [secondary, chroma, 0]
        : section < 3
          ? [0, chroma, secondary]
          : section < 4
            ? [0, secondary, chroma]
            : section < 5
              ? [secondary, 0, chroma]
              : [chroma, 0, secondary]

  return `#${channels
    .map((channel) =>
      Math.round((channel + offset) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

function hexToHue(hex) {
  const channels = hex
    .match(/[0-9a-f]{2}/gi)
    ?.map((channel) => parseInt(channel, 16) / 255)

  if (!channels) return 270

  const [red, green, blue] = channels
  const maximum = Math.max(red, green, blue)
  const minimum = Math.min(red, green, blue)
  const difference = maximum - minimum
  let hue = 0

  if (difference) {
    if (maximum === red) hue = ((green - blue) / difference) % 6
    else if (maximum === green) hue = (blue - red) / difference + 2
    else hue = (red - green) / difference + 4
  }

  return Math.round((hue * 60 + 360) % 360)
}

function getNotificationStatus(permission) {
  if (permission === "granted") return "Notifications are enabled."

  if (permission === "denied")
    return "Notifications are blocked in your browser settings."

  if (permission === "unsupported")
    return "Your browser does not support notifications."

  return "Notifications have not been enabled."
}

export default function SettingsView({
  profileName,

  onProfileNameChange,

  calendarView,

  onCalendarViewChange,

  theme,

  onThemeChange,

  accentColor,

  onAccentColorChange,

  language,

  onLanguageChange,

  notificationPermission,

  onRequestNotifications,

  onManageReminders,
}) {
  return (
    <section className="management-page settings-page">
      <header className="management-heading">
        <div>
          <h1>Settings</h1>
          <p>Personalize your AgendaDay experience.</p>
        </div>
      </header>

      <div className="settings-grid">
        <section className="management-card settings-card">
          <div className="settings-card-heading">
            <h2>Language</h2>
            <p>Choose your preferred language for AgendaDay.</p>
          </div>
          <label className="settings-field">
            <span>Application language</span>
            <select
              value={language}
              onChange={(event) => onLanguageChange(event.target.value)}
            >
              {languageOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <small className="settings-help">
            Your choice is saved automatically on this device.
          </small>
        </section>

        <section className="management-card settings-card">
          <div className="settings-card-heading">
            <h2>Profile</h2>
            <p>Choose the name shown in your calendar greeting.</p>
          </div>
          <label className="settings-field">
            <span>Display name</span>
            <input
              type="text"
              value={profileName}
              onChange={(event) => onProfileNameChange(event.target.value)}
              placeholder="Your name"
              maxLength={60}
            />
          </label>
          <small className="settings-help">
            Saved automatically on this device.
          </small>
        </section>

        <section className="management-card settings-card">
          <div className="settings-card-heading">
            <h2>Calendar</h2>
            <p>Choose the view shown when you open the calendar.</p>
          </div>
          <label className="settings-field">
            <span>Default calendar view</span>
            <select
              value={calendarView}
              onChange={(event) => onCalendarViewChange(event.target.value)}
            >
              <option value="Day">Day</option>
              <option value="Week">Week</option>
              <option value="Month">Month</option>
            </select>
          </label>
        </section>

        <section className="management-card settings-card">
          <div className="settings-card-heading">
            <h2>Appearance</h2>
            <p>Pick a full color theme, then choose your own accent color.</p>
          </div>
          <fieldset className="settings-choice-group">
            <legend>Theme</legend>
            <div className="settings-theme-options">
              {themeOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={
                    theme === option.id
                      ? "settings-theme-option selected"
                      : "settings-theme-option"
                  }
                  aria-pressed={theme === option.id}
                  onClick={() => onThemeChange(option.id)}
                >
                  <span
                    className={`settings-theme-preview ${option.id}`}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="settings-choice-group">
            <legend>Accent color</legend>
            <div className="settings-color-options">
              {accentColors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className={
                    accentColor.toLowerCase() === color.value
                      ? "settings-color-option selected"
                      : "settings-color-option"
                  }
                  aria-label={`${color.label} accent color`}
                  aria-pressed={accentColor.toLowerCase() === color.value}
                  title={color.label}
                  onClick={() => onAccentColorChange(color.value)}
                >
                  <span
                    className="settings-color-swatch"
                    style={{ backgroundColor: color.value }}
                    aria-hidden="true"
                  />
                  <span>{color.label}</span>
                </button>
              ))}
            </div>
            <label className="settings-spectrum">
              <span>Color spectrum</span>
              <input
                className="settings-hue-slider"
                type="range"
                min="0"
                max="359"
                step="1"
                value={hexToHue(accentColor)}
                onChange={(event) =>
                  onAccentColorChange(hueToHex(Number(event.target.value)))
                }
                aria-label="Choose an accent color from the full color spectrum"
              />
            </label>
            <label className="settings-custom-color">
              <span>Custom color</span>
              <input
                type="color"
                value={accentColor}
                onChange={(event) => onAccentColorChange(event.target.value)}
              />
              <output>{accentColor.toUpperCase()}</output>
            </label>
          </fieldset>
        </section>

        <section className="management-card settings-card">
          <div className="settings-card-heading">
            <h2>Reminders</h2>
            <p>{getNotificationStatus(notificationPermission)}</p>
          </div>
          <div className="settings-actions">
            <button
              type="button"
              className="management-secondary"
              onClick={onRequestNotifications}
              disabled={
                notificationPermission === "granted" ||
                notificationPermission === "unsupported"
              }
            >
              {notificationPermission === "granted"
                ? "Notifications enabled"
                : "Enable notifications"}
            </button>
            <button
              type="button"
              className="management-text-button"
              onClick={onManageReminders}
            >
              Manage appointment reminders
            </button>
          </div>
        </section>

        <section className="management-card settings-card settings-data-card">
          <div className="settings-card-heading">
            <h2>Your data</h2>
            <p>
              Your information is saved in this browser on this device. It is
              not synced to an online account.
            </p>
          </div>
          <p className="settings-help">
            Clearing this website&apos;s browser data may permanently remove
            your appointments, clients, services, and cycle-tracking records.
          </p>
        </section>
      </div>
    </section>
  )
}
