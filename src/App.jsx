import { useEffect, useState } from "react"
import ClientsView from "./Pages/ClientsView.jsx"
import CycleTrackingView from "./Pages/CycleTrackingView.jsx"
import ServicesView from "./Pages/ServicesView.jsx"
import SettingsView, {
  accentColors,
  languageOptions,
  themeOptions,
} from "./Pages/SettingsView.jsx"
import StatsView from "./Pages/StatsView.jsx"
import { getDemoAppointments } from "./demoData.js"
import { localeFor, translate } from "./i18n.js"

const paths = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.09A1.7 1.7 0 0 0 9 19.36a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.63 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.09A1.7 1.7 0 0 0 4.64 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.63a1.7 1.7 0 0 0 1.03-1.56V3h4v.09A1.7 1.7 0 0 0 15 4.64a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.37 9a1.7 1.7 0 0 0 1.56 1.03H21v4h-.09A1.7 1.7 0 0 0 19.4 15Z" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
  ),
  droplet: <path d="M12 2S5 9.2 5 15a7 7 0 0 0 14 0c0-5.8-7-13-7-13Z" />,
}

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

const nav = [
  ["home", "Overview"],
  ["calendar", "Calendar"],
  ["heart", "Cycle Tracking"],
  ["users", "Clients"],
  ["briefcase", "Services"],
  ["chart", "Statistics"],
]

const calendarHours = Array.from({ length: 11 }, (_, index) => index + 8)

function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function addDays(date, amount) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function startOfWeek(date) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7))
  return result
}

function loadStoredValue(key, fallback, isValid) {
  try {
    const stored = localStorage.getItem(key)
    if (!stored) return fallback
    const value = JSON.parse(stored)
    if (isValid(value)) return value
    console.error(`Stored value for ${key} has an invalid format.`)
    return fallback
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error)
    return fallback
  }
}

function isAppointment(value) {
  if (!value || typeof value !== "object") return false
  const appointment = value
  return (
    typeof appointment.id === "string" &&
    typeof appointment.title === "string" &&
    typeof appointment.client === "string" &&
    typeof appointment.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(appointment.date) &&
    typeof appointment.time === "string" &&
    /^\d{2}:\d{2}$/.test(appointment.time) &&
    typeof appointment.duration === "number" &&
    (appointment.color === "violet" ||
      appointment.color === "blue" ||
      appointment.color === "orange") &&
    (appointment.status === undefined ||
      ["scheduled", "completed", "postponed", "cancelled"].includes(
        appointment.status,
      )) &&
    (appointment.reminder === undefined ||
      [
        "none",
        "15",
        "30",
        "60",
        "120",
        "180",
        "360",
        "720",
        "1440",
        "2880",
        "4320",
      ].includes(appointment.reminder))
  )
}

function OverviewView({
  appointments,
  onEditAppointment,
  onOpenCalendar,
  onOpenStatistics,
  language,
}) {
  const t = (text) => translate(text, language)
  const today = new Date()
  const todayKey = dateKey(today)
  const currentTime = `${String(today.getHours()).padStart(2, "0")}:${String(today.getMinutes()).padStart(2, "0")}`
  const statuses = {
    scheduled: 0,
    completed: 0,
    postponed: 0,
    cancelled: 0,
  }
  const clients = new Set()
  const appointmentTypes = new Map()
  let bookedMinutes = 0

  appointments.forEach((appointment) => {
    const status = Object.hasOwn(statuses, appointment.status)
      ? appointment.status
      : "scheduled"
    statuses[status] += 1
    bookedMinutes += Number(appointment.duration) || 0

    const client = appointment.client?.trim()
    if (client) clients.add(client.toLowerCase())

    const type = appointment.title?.trim() || t("Untitled appointment")
    appointmentTypes.set(type, (appointmentTypes.get(type) || 0) + 1)
  })

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        appointment.status !== "cancelled" &&
        (appointment.date > todayKey ||
          (appointment.date === todayKey && appointment.time >= currentTime)),
    )
    .sort((first, second) =>
      `${first.date} ${first.time}`.localeCompare(
        `${second.date} ${second.time}`,
      ),
    )
    .slice(0, 5)

  const mostCommonTypes = [...appointmentTypes.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((first, second) => second.count - first.count)
    .slice(0, 5)
  const maxTypeCount = Math.max(1, ...mostCommonTypes.map((item) => item.count))
  const statusLabels = [
    ["scheduled", t("Scheduled")],
    ["completed", t("Service rendered")],
    ["postponed", t("Postponed")],
    ["cancelled", t("Cancelled")],
  ]
  const formatDate = (date) => {
    const [year, month, day] = date.split("-").map(Number)
    return new Date(year, month - 1, day).toLocaleDateString(localeFor(language), {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <section className="management-page overview-page">
      <header className="management-heading">
        <div>
          <h1>{t("Overview")}</h1>
          <p>{t("Summary of your calendar and all-time activity.")}</p>
        </div>
        <div className="overview-actions">
          <button
            type="button"
            className="management-secondary"
            onClick={onOpenCalendar}
          >
            {t("Open calendar")}
          </button>
          <button
            type="button"
            className="management-primary"
            onClick={onOpenStatistics}
          >
            {t("View statistics")}
          </button>
        </div>
      </header>

      <div className="overview-kpis">
        <article className="management-card overview-kpi">
          <span>{t("Total appointments")}</span>
          <strong>{appointments.length}</strong>
          <small>{t("All recorded appointments")}</small>
        </article>
        <article className="management-card overview-kpi">
          <span>{t("Upcoming")}</span>
          <strong>
            {
              appointments.filter(
                (appointment) =>
                  appointment.status !== "cancelled" &&
                  (appointment.date > todayKey ||
                    (appointment.date === todayKey &&
                      appointment.time >= currentTime)),
              ).length
            }
          </strong>
          <small>{t("Not cancelled")}</small>
        </article>
        <article className="management-card overview-kpi">
          <span>{t("Service rendered")}</span>
          <strong>{statuses.completed}</strong>
          <small>{t("Completed appointments")}</small>
        </article>
        <article className="management-card overview-kpi">
          <span>{t("Unique clients")}</span>
          <strong>{clients.size}</strong>
          <small>{t("Based on appointment records")}</small>
        </article>
        <article className="management-card overview-kpi">
          <span>{t("Time booked")}</span>
          <strong>
            {Math.floor(bookedMinutes / 60)}{t("h")} {bookedMinutes % 60}{t("min")}
          </strong>
          <small>{t("All recorded appointments")}</small>
        </article>
      </div>

      <div className="overview-panels">
        <article className="management-card overview-panel">
          <h2>{t("Appointment status")}</h2>
          {appointments.length === 0 ? (
            <p className="management-empty">{t("No activity recorded yet.")}</p>
          ) : (
            <div className="overview-status-list">
              {statusLabels.map(([status, label]) => (
                <div className="overview-status-row" key={status}>
                  <span>{label}</span>
                  <strong>{statuses[status]}</strong>
                  <div className="overview-progress">
                    <span
                      className={`overview-progress-${status}`}
                      style={{
                        width: `${(statuses[status] / appointments.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
        <article className="management-card overview-panel">
          <h2>{t("Most active appointment types")}</h2>
          {mostCommonTypes.length === 0 ? (
            <p className="management-empty">{t("No activity recorded yet.")}</p>
          ) : (
            <div className="overview-type-list">
              {mostCommonTypes.map((item) => (
                <div className="overview-type-row" key={item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.count}{" "}
                      {t(item.count === 1 ? "appointment" : "appointments")}
                    </span>
                  </div>
                  <div className="overview-progress">
                    <span
                      style={{
                        width: `${(item.count / maxTypeCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      <article className="management-card overview-upcoming">
        <header>
          <div>
            <h2>{t("Upcoming appointments")}</h2>
            <p>{t("Your next scheduled activity")}</p>
          </div>
          <button
            type="button"
            className="management-text-button"
            onClick={onOpenCalendar}
          >
            {t("Calendar")}
          </button>
        </header>
        {upcomingAppointments.length === 0 ? (
          <p className="management-empty">{t("No upcoming appointments.")}</p>
        ) : (
          <div className="overview-upcoming-list">
            {upcomingAppointments.map((appointment) => (
              <button
                type="button"
                className="overview-upcoming-item"
                key={appointment.id}
                onClick={() => onEditAppointment(appointment)}
              >
                <span className="overview-upcoming-date">
                  {formatDate(appointment.date)} · {appointment.time}
                </span>
                <strong>{appointment.title}</strong>
                <span>{appointment.client || t("No client")}</span>
                <small>
                  {statusLabels.find(
                    ([status]) =>
                      status === (appointment.status ?? "scheduled"),
                  )?.[1] ?? t("Scheduled")}
                </small>
              </button>
            ))}
          </div>
        )}
      </article>
    </section>
  )
}

export default function App() {
  const [active, setActive] = useState("Calendar")
  const [language, setLanguage] = useState(() =>
    loadStoredValue("agendaday-language", "en", (value) =>
      languageOptions.some((option) => option.id === value),
    ),
  )
  const [view, setView] = useState(() =>
    loadStoredValue("agendaday-calendar-view", "Week", (value) =>
      ["Day", "Week", "Month"].includes(value),
    ),
  )
  const [theme, setTheme] = useState(() =>
    loadStoredValue("agendaday-theme", "light", (value) =>
      themeOptions.some((option) => option.id === value),
    ),
  )
  const [accentColor, setAccentColor] = useState(() => {
    const savedAccent = loadStoredValue(
      "agendaday-accent-color",
      accentColors[0].value,
      (value) =>
        (typeof value === "string" && /^#[\da-f]{6}$/i.test(value)) ||
        accentColors.some((color) => color.id === value),
    )

    return (
      accentColors.find((color) => color.id === savedAccent)?.value ??
      savedAccent
    )
  })
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [appointments, setAppointments] = useState(() =>
    loadStoredValue(
      "agendaday-appointments",
      getDemoAppointments(),
      (value) => Array.isArray(value) && value.every(isAppointment),
    ),
  )
  const [profileName, setProfileName] = useState(() =>
    loadStoredValue(
      "agendaday-profile-name",
      "",
      (value) => typeof value === "string",
    ),
  )
  const [notice, setNotice] = useState("")
  const [profileOpen, setProfileOpen] = useState(false)
  const [remindersOpen, setRemindersOpen] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  )
  const [appointmentOpen, setAppointmentOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [newAppointmentClient, setNewAppointmentClient] = useState("")
  const [newAppointmentTitle, setNewAppointmentTitle] = useState("")
  const [newAppointmentTime, setNewAppointmentTime] = useState("09:00")
  const t = (text) => translate(text, language)

  useEffect(() => {
    if (!notice) return

    const timeout = setTimeout(() => setNotice(""), 3000)
    return () => clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    try {
      localStorage.setItem("agendaday-language", JSON.stringify(language))
    } catch (error) {
      console.error("Could not save the language preference.", error)
      setNotice(t("Could not save your language preference on this device."))
    }
  }, [language])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr"
  }, [language])

  useEffect(() => {
    try {
      localStorage.setItem("agendaday-calendar-view", JSON.stringify(view))
    } catch (error) {
      console.error("Could not save the calendar view to local storage.", error)
      setNotice(t("Could not save your calendar settings on this device."))
    }
  }, [view])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.setProperty("--color-primary", accentColor)

    try {
      localStorage.setItem("agendaday-theme", JSON.stringify(theme))
      localStorage.setItem(
        "agendaday-accent-color",
        JSON.stringify(accentColor),
      )
    } catch (error) {
      console.error(
        "Could not save appearance settings to local storage.",
        error,
      )
      setNotice(t("Could not save your appearance settings on this device."))
    }
  }, [theme, accentColor])

  useEffect(() => {
    try {
      localStorage.setItem(
        "agendaday-appointments",
        JSON.stringify(appointments),
      )
    } catch (error) {
      console.error("Could not save appointments to local storage.", error)
      setNotice(t("Could not save appointments on this device."))
    }
  }, [appointments])

  useEffect(() => {
    try {
      localStorage.setItem(
        "agendaday-profile-name",
        JSON.stringify(profileName),
      )
    } catch (error) {
      console.error("Could not save the profile name to local storage.", error)
      setNotice(t("Could not save your profile on this device."))
    }
  }, [profileName])

  useEffect(() => {
    if (notificationPermission !== "granted") {
      return
    }

    const timers = appointments
      .filter(
        (appointment) =>
          appointment.status !== "cancelled" &&
          appointment.reminder &&
          appointment.reminder !== "none",
      )
      .map((appointment) => {
        const appointmentDate = new Date(
          `${appointment.date}T${appointment.time}:00`,
        )
        const delay =
          appointmentDate.getTime() -
          Number(appointment.reminder) * 60 * 1000 -
          Date.now()

        if (delay < 0 || delay > 2147483647) return null

        return setTimeout(() => {
          new Notification(t("AgendaDay reminder"), {
            body: `${appointment.title} ${t("with")} ${appointment.client || t("client")} ${t("at")} ${appointment.time}`,
          })
        }, delay)
      })
      .filter(Boolean)

    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [appointments, notificationPermission, language])

  const today = new Date()
  const weekStart = startOfWeek(selectedDate)
  const monthStart = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    1,
  )
  const monthGridStart = startOfWeek(monthStart)
  const monthGridEnd = startOfWeek(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0),
  )
  const monthGridLength =
    Math.round((monthGridEnd.getTime() - monthGridStart.getTime()) / 86400000) +
    7
  const visibleDates =
    view === "Day"
      ? [selectedDate]
      : view === "Week"
        ? Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
        : []
  const visibleAppointments = appointments.filter((appointment) => {
    if (view === "Month") {
      return (
        appointment.date.slice(0, 7) ===
        `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}`
      )
    }
    return visibleDates.some((date) => dateKey(date) === appointment.date)
  })
  const currentTime = `${String(today.getHours()).padStart(2, "0")}:${String(today.getMinutes()).padStart(2, "0")}`
  const reminderAppointments = appointments
    .filter(
      (appointment) =>
        appointment.status !== "cancelled" &&
        (appointment.date > dateKey(today) ||
          (appointment.date === dateKey(today) &&
            appointment.time >= currentTime)),
    )
    .sort((first, second) =>
      `${first.date} ${first.time}`.localeCompare(
        `${second.date} ${second.time}`,
      ),
    )
  const uniqueClients = new Set(
    visibleAppointments
      .map((appointment) => appointment.client.trim())
      .filter(Boolean),
  ).size
  const bookedMinutes = visibleAppointments.reduce(
    (total, appointment) => total + appointment.duration,
    0,
  )
  const dateLabel =
    view === "Month"
      ? selectedDate.toLocaleDateString(localeFor(language), {
          month: "long",
          year: "numeric",
        })
      : view === "Day"
        ? selectedDate.toLocaleDateString(localeFor(language), {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })
        : `${weekStart.toLocaleDateString(localeFor(language), { month: "short", day: "numeric" })}–${addDays(weekStart, 6).toLocaleDateString(localeFor(language), { month: "short", day: "numeric", year: "numeric" })}`
  const greeting =
    today.getHours() < 12
      ? t("Good morning")
      : today.getHours() < 18
        ? t("Good afternoon")
        : t("Good evening")

  const navigateDate = (direction) => {
    if (view === "Month") {
      setSelectedDate(
        new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth() + direction,
          1,
        ),
      )
    } else {
      setSelectedDate(
        addDays(selectedDate, view === "Week" ? 7 * direction : direction),
      )
    }
  }

  const openNewAppointment = (
    date = selectedDate,
    client = "",
    title = "",
    time = "09:00",
  ) => {
    setEditingAppointment(null)
    setNewAppointmentClient(client)
    setNewAppointmentTitle(title)
    setNewAppointmentTime(time)
    setSelectedDate(date)
    setAppointmentOpen(true)
  }

  const requestNotificationPermission = () => {
    if (typeof Notification === "undefined") {
      setNotificationPermission("unsupported")
      setNotice(t("Browser notifications are not supported."))
      return
    }

    if (Notification.permission !== "default") {
      setNotificationPermission(Notification.permission)
      if (Notification.permission === "denied") {
        setNotice(
          t("Allow notifications in your browser settings to receive reminders."),
        )
      }
      return
    }

    void Notification.requestPermission()
      .then((permission) => {
        setNotificationPermission(permission)
        if (permission !== "granted") {
          setNotice(
            t("Allow notifications in your browser settings to receive reminders."),
          )
        }
      })
      .catch((error) => {
        console.error("Could not request notification permission.", error)
        setNotice(t("Could not enable browser notifications."))
      })
  }

  const saveAppointment = (formData) => {
    const appointment = {
      id:
        editingAppointment?.id ??
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      title: String(formData.get("title")).trim(),
      client: String(formData.get("client")).trim(),
      date: String(formData.get("date")),
      time: String(formData.get("time")),
      duration: Number(formData.get("duration")),
      color: formData.get("color"),
      status: String(formData.get("status") || "scheduled"),
      reminder: String(formData.get("reminder") || "none"),
    }
    if (appointment.reminder !== "none") requestNotificationPermission()
    setAppointments((current) =>
      editingAppointment
        ? current.map((item) =>
            item.id === editingAppointment.id ? appointment : item,
          )
        : [...current, appointment],
    )
    setSelectedDate(new Date(`${appointment.date}T12:00:00`))
    setNotice(
      t(editingAppointment ? "Appointment updated." : "Appointment added."),
    )
    setAppointmentOpen(false)
    setEditingAppointment(null)
  }

  const deleteAppointment = () => {
    if (!editingAppointment) return
    setAppointments((current) =>
      current.filter((item) => item.id !== editingAppointment.id),
    )
    setNotice(t("Appointment deleted."))
    setAppointmentOpen(false)
    setEditingAppointment(null)
  }

  const updateAppointmentReminder = (appointmentId, reminder) => {
    if (reminder !== "none") requestNotificationPermission()

    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, reminder }
          : appointment,
      ),
    )
  }

  return (
    <div className="app-shell">
      <main>
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">
              <Icon name="calendar" size={21} />
            </span>
            <span>
              Agenda<span>Day</span>
            </span>
          </div>
          <div className="header-actions">
            <button
              className="login-button"
              onClick={() => setProfileOpen(true)}
            >
              <Icon name="users" size={17} />
              {profileName || t("Set up profile")}
            </button>
            <button
              className="primary-button"
              onClick={() => openNewAppointment()}
            >
              <Icon name="plus" size={18} />
              {t("New appointment")}
            </button>
          </div>
        </header>
        <nav className="workspace-nav" aria-label={t("Workspace")}>
          <span className="workspace-label">{t("WORKSPACE")}</span>
          <div className="workspace-links">
            {nav.map(([icon, label]) => (
              <button
                key={label}
                type="button"
                className={active === label ? "nav-item active" : "nav-item"}
                onClick={() => setActive(label)}
                aria-current={active === label ? "page" : undefined}
              >
                <Icon name={icon} />
                <span>{t(label)}</span>
                {label === "Calendar" && <b>{appointments.length}</b>}
              </button>
            ))}
            <button
              type="button"
              className={
                active === "Settings"
                  ? "nav-item settings-mobile-link active"
                  : "nav-item settings-mobile-link"
              }
              onClick={() => setActive("Settings")}
              aria-current={active === "Settings" ? "page" : undefined}
            >
              <Icon name="settings" />
              <span>{t("Settings")}</span>
            </button>
          </div>
          <button
            type="button"
            className={
              active === "Settings"
                ? "nav-item settings-link active"
                : "nav-item settings-link"
            }
            onClick={() => setActive("Settings")}
            aria-current={active === "Settings" ? "page" : undefined}
          >
            <Icon name="settings" />
            <span>{t("Settings")}</span>
          </button>
        </nav>

        <div className="content">
          {active === "Overview" ? (
            <OverviewView
              appointments={appointments}
              language={language}
              onEditAppointment={(appointment) => {
                setEditingAppointment(appointment)
                setNewAppointmentClient("")
                setNewAppointmentTitle("")
                setAppointmentOpen(true)
              }}
              onOpenCalendar={() => setActive("Calendar")}
              onOpenStatistics={() => setActive("Statistics")}
            />
          ) : active === "Cycle Tracking" ? (
            <CycleTrackingView language={language} />
          ) : active === "Clients" ? (
            <ClientsView
              language={language}
              appointments={appointments}
              setAppointments={setAppointments}
              onManageReminders={() => setRemindersOpen(true)}
              onAddAppointment={(client) =>
                openNewAppointment(selectedDate, client.name)
              }
              onEditAppointment={(appointment) => {
                setEditingAppointment(appointment)
                setNewAppointmentClient("")
                setAppointmentOpen(true)
              }}
            />
          ) : active === "Services" ? (
            <ServicesView
              language={language}
              appointments={appointments}
              setAppointments={setAppointments}
              onManageReminders={() => setRemindersOpen(true)}
              onAddAppointment={(service) =>
                openNewAppointment(selectedDate, "", service.name)
              }
              onEditAppointment={(appointment) => {
                setEditingAppointment(appointment)
                setNewAppointmentClient("")
                setNewAppointmentTitle("")
                setAppointmentOpen(true)
              }}
            />
          ) : active === "Statistics" ? (
            <StatsView appointments={appointments} language={language} />
          ) : active === "Settings" ? (
            <SettingsView
              language={language}
              onLanguageChange={setLanguage}
              profileName={profileName}
              onProfileNameChange={setProfileName}
              calendarView={view}
              onCalendarViewChange={setView}
              theme={theme}
              onThemeChange={setTheme}
              accentColor={accentColor}
              onAccentColorChange={setAccentColor}
              notificationPermission={notificationPermission}
              onRequestNotifications={requestNotificationPermission}
              onManageReminders={() => setRemindersOpen(true)}
            />
          ) : (
            <>
              <section className="page-heading">
                <div>
                  <button
                    type="button"
                    className="reminder-trigger"
                    onClick={() => setRemindersOpen(true)}
                  >
                    <Icon name="bell" size={16} />
                    {t("Reminders")}
                  </button>
                  <p>
                    {selectedDate
                      .toLocaleDateString(localeFor(language), {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })
                      .toUpperCase()}
                  </p>
                  <h1>
                    {greeting}
                    {profileName ? `, ${profileName}` : ""}
                  </h1>
                  <span>
                    {view === "Day"
                      ? t("Here’s your schedule for this day.")
                      : view === "Month"
                        ? t("Here’s your schedule for this month.")
                        : t("Here’s your schedule for this week.")}
                  </span>
                </div>
                <div className="date-controls">
                  <button
                    className="today"
                    onClick={() => setSelectedDate(new Date())}
                  >
                    {t("Today")}
                  </button>
                  <div>
                    <button
                      aria-label={`${t("Previous")} ${t(view)}`}
                      onClick={() => navigateDate(-1)}
                    >
                      <Icon name="chevron-left" size={17} />
                    </button>
                    <button
                      aria-label={`${t("Next")} ${t(view)}`}
                      onClick={() => navigateDate(1)}
                    >
                      <Icon name="chevron-right" size={17} />
                    </button>
                  </div>
                  <strong>{dateLabel}</strong>
                </div>
              </section>

              <section className="stats">
                <article>
                  <div className="stat-icon purple">
                    <Icon name="calendar" />
                  </div>
                  <div>
                    <span>{t("Appointments")}</span>
                    <strong>{visibleAppointments.length}</strong>
                    <small>
                      {view === "Day"
                        ? t("selected day")
                        : view === "Month"
                          ? t("this month")
                          : t("this week")}
                    </small>
                  </div>
                </article>
                <article>
                  <div className="stat-icon green">
                    <Icon name="clock" />
                  </div>
                  <div>
                    <span>{t("Time booked")}</span>
                    <strong>
                      {Math.floor(bookedMinutes / 60)}{t("h")} {bookedMinutes % 60}{t("min")}
                    </strong>
                    <small>{t("based on appointments")}</small>
                  </div>
                </article>
                <article>
                  <div className="stat-icon orange">
                    <Icon name="users" />
                  </div>
                  <div>
                    <span>{t("Clients")}</span>
                    <strong>{uniqueClients}</strong>
                    <small>
                      {view === "Day"
                        ? t("on selected day")
                        : view === "Month"
                          ? t("this month")
                          : t("this week")}
                    </small>
                  </div>
                </article>
              </section>

              <section className="calendar-card">
                <div className="calendar-toolbar">
                  <div className="view-tabs">
                    {["Day", "Week", "Month"].map((item) => (
                      <button
                        key={item}
                        className={view === item ? "active" : ""}
                        onClick={() => setView(item)}
                      >
                        {t(item)}
                      </button>
                    ))}
                  </div>
                  <div className="legend">
                    <span>
                      <i className="dot purple-dot"></i>{t("Coaching")}
                    </span>
                    <span>
                      <i className="dot blue-dot"></i>{t("Consultation")}
                    </span>
                    <span>
                      <i className="dot orange-dot"></i>{t("Other")}
                    </span>
                  </div>
                </div>

                {view === "Month" ? (
                  <div className="month-calendar">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                      (day) => (
                        <div className="month-weekday" key={day}>
                          {t(day)}
                        </div>
                      ),
                    )}
                    {Array.from({ length: monthGridLength }, (_, index) => {
                      const date = addDays(monthGridStart, index)
                      const key = dateKey(date)
                      const dayAppointments = appointments.filter(
                        (item) => item.date === key,
                      )
                      return (
                        <div
                          className={`month-day${
                            date.getMonth() !== selectedDate.getMonth()
                              ? " outside-month"
                              : ""
                          }${key === dateKey(today) ? " today-day" : ""}`}
                          key={key}
                        >
                          <button
                            className="month-date"
                            onClick={() => {
                              setSelectedDate(date)
                              setView("Day")
                            }}
                          >
                            {date.getDate()}
                          </button>
                          {dayAppointments.slice(0, 3).map((appointment) => (
                            <button
                              className={`month-event ${appointment.color} appointment-${appointment.status ?? "scheduled"}`}
                              key={appointment.id}
                              onClick={() => {
                                setEditingAppointment(appointment)
                                setAppointmentOpen(true)
                              }}
                            >
                              {appointment.time} {appointment.title}
                            </button>
                          ))}
                          {dayAppointments.length > 3 && (
                            <button
                              type="button"
                              className="month-more"
                              onClick={() => {
                                setSelectedDate(date)
                                setView("Day")
                              }}
                            >
                              +{dayAppointments.length - 3} {t("more")}
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="calendar-scroll">
                    <div
                      className="calendar-head"
                      style={{
                        gridTemplateColumns: `var(--calendar-time-column, 62px) repeat(${visibleDates.length}, minmax(0, 1fr))`,
                      }}
                    >
                      <div className="timezone">
                        {Intl.DateTimeFormat().resolvedOptions().timeZone}
                      </div>
                      {visibleDates.map((date) => {
                        const key = dateKey(date)
                        return (
                          <button
                            type="button"
                            className={
                              key === dateKey(today) ? "day today-day" : "day"
                            }
                            aria-label={`${t("Show appointments for")} ${date.toLocaleDateString(localeFor(language), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`}
                            onClick={() => {
                              setSelectedDate(date)
                              setView("Day")
                            }}
                            key={key}
                          >
                            <span>
                              {date.toLocaleDateString(localeFor(language), {
                                weekday: "short",
                              })}
                            </span>
                            <strong>{date.getDate()}</strong>
                          </button>
                        )
                      })}
                    </div>
                    <div className="calendar-body">
                      <div className="times">
                        {calendarHours.map((hour) => (
                          <span key={hour}>
                            {String(hour).padStart(2, "0")}:00
                          </span>
                        ))}
                      </div>
                      <div
                        className="grid"
                        style={{
                          gridTemplateColumns: `repeat(${visibleDates.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {visibleDates.map((date) => (
                          <button
                            type="button"
                            className={
                              dateKey(date) === dateKey(today)
                                ? "column today-column"
                                : "column"
                            }
                            aria-label={`${t("Add appointment on")} ${date.toLocaleDateString(localeFor(language), { weekday: "long", month: "long", day: "numeric" })}. ${t("Choose the time by clicking a slot.")}`}
                            onClick={(event) => {
                              const bounds =
                                event.currentTarget.getBoundingClientRect()
                              const minutesFromStart =
                                event.detail === 0
                                  ? 60
                                  : Math.max(
                                      0,
                                      Math.min(645, event.clientY - bounds.top),
                                    )
                              const snappedMinutes =
                                Math.floor(minutesFromStart / 15) * 15
                              const totalMinutes = 8 * 60 + snappedMinutes
                              const time = `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`
                              openNewAppointment(date, "", "", time)
                            }}
                            key={dateKey(date)}
                          />
                        ))}
                        {visibleDates.some(
                          (date) => dateKey(date) === dateKey(today),
                        ) &&
                          today.getHours() >= 8 &&
                          today.getHours() < 19 && (
                            <div
                              className="current-line"
                              style={{
                                top:
                                  (today.getHours() - 8) * 60 +
                                  today.getMinutes(),
                              }}
                            >
                              <span>
                                {today.toLocaleTimeString(localeFor(language), {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          )}
                        {visibleAppointments.map((appointment) => {
                          const dayIndex = visibleDates.findIndex(
                            (date) => dateKey(date) === appointment.date,
                          )
                          const [hour, minute] = appointment.time
                            .split(":")
                            .map(Number)
                          return (
                            <button
                              key={appointment.id}
                              className={`event ${appointment.color} appointment-${appointment.status ?? "scheduled"}`}
                              style={{
                                left: `calc(${dayIndex} * (100% / ${visibleDates.length}) + 5px)`,
                                top: hour * 60 + minute - 8 * 60,
                                height: appointment.duration,
                                width: `calc(100% / ${visibleDates.length} - 10px)`,
                              }}
                              onClick={() => {
                                setEditingAppointment(appointment)
                                setAppointmentOpen(true)
                              }}
                            >
                              <strong>
                                {appointment.time} · {appointment.title}
                              </strong>
                              <span>{appointment.client}</span>
                            </button>
                          )
                        })}
                        {visibleAppointments.length === 0 && (
                          <div className="empty-calendar">
                            <strong>
                              {t("No appointments")}{" "}
                              {t(view === "Day" ? "on this day" : "this week")}
                            </strong>
                            <span>{t("Add an appointment to get started.")}</span>
                            <button onClick={() => openNewAppointment()}>
                              {t("Add appointment")}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
      {remindersOpen && (
        <div
          className="management-overlay"
          role="presentation"
          onMouseDown={() => setRemindersOpen(false)}
        >
          <section
            className="management-dialog reminder-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reminders-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <h2 id="reminders-title">{t("Appointment reminders")}</h2>
                <p>{t("Choose when to be notified before an appointment.")}</p>
              </div>
              <button
                type="button"
                aria-label={t("Close")}
                onClick={() => setRemindersOpen(false)}
              >
                ×
              </button>
            </header>
            {reminderAppointments.length === 0 ? (
              <p className="reminder-empty">
                {t("No upcoming appointments to remind you about.")}
              </p>
            ) : (
              <div className="reminder-list">
                {reminderAppointments.map((appointment) => (
                  <label className="reminder-item" key={appointment.id}>
                    <span>
                      <strong>{appointment.title}</strong>
                      <small>
                        {new Date(
                          `${appointment.date}T12:00:00`,
                        ).toLocaleDateString(localeFor(language), {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}{" "}
                        · {appointment.time}
                        {appointment.client ? ` · ${appointment.client}` : ""}
                      </small>
                    </span>
                    <select
                      aria-label={`${t("Reminder for")} ${appointment.title}`}
                      value={appointment.reminder ?? "none"}
                      onChange={(event) =>
                        updateAppointmentReminder(
                          appointment.id,
                          event.target.value,
                        )
                      }
                    >
                      <option value="none">{t("No reminder")}</option>
                      <option value="15">{t("15 minutes before")}</option>
                      <option value="30">{t("30 minutes before")}</option>
                      <option value="60">{t("1 hour before")}</option>
                      <option value="120">{t("2 hours before")}</option>
                      <option value="180">{t("3 hours before")}</option>
                      <option value="360">{t("6 hours before")}</option>
                      <option value="720">{t("12 hours before")}</option>
                      <option value="1440">{t("1 day before")}</option>
                      <option value="2880">{t("2 days before")}</option>
                      <option value="4320">{t("3 days before")}</option>
                    </select>
                  </label>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
      {profileOpen && (
        <div
          className="login-overlay"
          role="presentation"
          onMouseDown={() => setProfileOpen(false)}
        >
          <section
            className="login-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setProfileOpen(false)}
              aria-label={t("Close")}
            >
              ×
            </button>
            <span className="login-logo">
              <Icon name="calendar" size={22} />
            </span>
            <p>{t("YOUR PROFILE")}</p>
            <h2 id="profile-title">{t("Your name")}</h2>
            <div className="login-subtitle">
              {t("Your name appears in your calendar greeting.")}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                const formData = new FormData(event.currentTarget)
                const name = String(formData.get("name")).trim()
                setProfileName(name)
                setProfileOpen(false)
                setNotice(t("Profile saved."))
              }}
            >
              <label>
                <span>{t("Display name")}</span>
                <input
                  name="name"
                  type="text"
                  placeholder={t("Your name")}
                  defaultValue={profileName}
                  required
                  autoFocus
                  maxLength={60}
                />
              </label>
              <button className="login-submit" type="submit">
                {t("Save profile")} <Icon name="chevron-right" size={17} />
              </button>
            </form>
            <small className="secure-copy">
              {t("Your profile is saved on this device.")}
            </small>
          </section>
        </div>
      )}
      {appointmentOpen && (
        <div
          className="login-overlay"
          role="presentation"
          onMouseDown={() => setAppointmentOpen(false)}
        >
          <section
            className="login-modal appointment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setAppointmentOpen(false)}
              aria-label={t("Close")}
            >
              ×
            </button>
            <span className="login-logo">
              <Icon name="calendar" size={22} />
            </span>
            <p>{t("YOUR CALENDAR")}</p>
            <h2 id="appointment-title">
              {t(editingAppointment ? "Edit appointment" : "New appointment")}
            </h2>
            <div className="login-subtitle">
              {t("Add the details to place it on your calendar.")}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                saveAppointment(new FormData(event.currentTarget))
              }}
            >
              <label>
                <span>{t("Appointment")}</span>
                <input
                  name="title"
                  type="text"
                  placeholder={t("e.g. Consultation")}
                  defaultValue={
                    editingAppointment?.title ?? newAppointmentTitle
                  }
                  required
                  maxLength={80}
                  autoFocus
                />
              </label>
              <label>
                <span>{t("Client")}</span>
                <input
                  name="client"
                  type="text"
                  placeholder={t("Client name")}
                  defaultValue={
                    editingAppointment?.client ?? newAppointmentClient
                  }
                  maxLength={80}
                />
              </label>
              <div className="appointment-fields">
                <label>
                  <span>{t("Date")}</span>
                  <input
                    name="date"
                    type="date"
                    defaultValue={
                      editingAppointment?.date ?? dateKey(selectedDate)
                    }
                    required
                  />
                </label>
                <label>
                  <span>{t("Time")}</span>
                  <input
                    name="time"
                    type="time"
                    min="08:00"
                    max="18:59"
                    defaultValue={
                      editingAppointment?.time ?? newAppointmentTime
                    }
                    required
                  />
                </label>
              </div>
              <div className="appointment-fields">
                <label>
                  <span>{t("Duration")}</span>
                  <select
                    name="duration"
                    defaultValue={editingAppointment?.duration ?? 60}
                  >
                    <option value="30">{t("30 minutes")}</option>
                    <option value="60">{t("1 hour")}</option>
                    <option value="90">{t("1 hour 30 minutes")}</option>
                    <option value="120">{t("2 hours")}</option>
                  </select>
                </label>
                <label>
                  <span>{t("Category")}</span>
                  <select
                    name="color"
                    defaultValue={editingAppointment?.color ?? "violet"}
                  >
                    <option value="violet">{t("Coaching")}</option>
                    <option value="blue">{t("Consultation")}</option>
                    <option value="orange">{t("Other")}</option>
                  </select>
                </label>
              </div>
              <button className="login-submit" type="submit">
                {t(editingAppointment ? "Save changes" : "Add appointment")}
                <Icon name="chevron-right" size={17} />
              </button>
              {editingAppointment && (
                <button
                  className="delete-appointment"
                  type="button"
                  onClick={deleteAppointment}
                >
                  {t("Delete appointment")}
                </button>
              )}
            </form>
          </section>
        </div>
      )}
      <div className={notice ? "toast show" : "toast"} role="status">
        <span>
          <Icon name="check" size={16} />
        </span>
        {notice}
      </div>
    </div>
  )
}
