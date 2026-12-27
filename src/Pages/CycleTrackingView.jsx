import { useEffect, useMemo, useState } from "react"

import "../CycleTracking.css"
import { localeFor, translate } from "../i18n.js"

const settingsKey = "agendaday-cycle-settings"

const periodsKey = "agendaday-cycle-periods"

const periodEndsKey = "agendaday-cycle-ends"

const logsKey = "agendaday-cycle-logs"

const legacySymptomsKey = "agendaday-cycle-symptoms"

const legacyNoteKey = "agendaday-cycle-note"

const symptoms = [
  { label: "Cramps", icon: "💢" },
  { label: "Headache", icon: "🤕" },
  { label: "Fatigue", icon: "🥱" },
  { label: "Bloating", icon: "🎈" },
  { label: "Energy", icon: "⚡" },
  { label: "Mood", icon: "🎭" },
  { label: "Sleep", icon: "🌙" },
  { label: "Skin", icon: "✨" },
]

const moods = [
  { label: "Calm", icon: "😌" },

  { label: "Focused", icon: "🎯" },

  { label: "Happy", icon: "😊" },

  { label: "Tired", icon: "😴" },

  { label: "Sensitive", icon: "🥺" },

  { label: "Irritable", icon: "😤" },
]

const energyLevels = [
  { label: "Low", icon: "🪫" },

  { label: "Medium", icon: "🔋" },

  { label: "High", icon: "⚡" },
]

function IntimacyIcon({ isProtected }) {
  return isProtected ? (
    <svg
      className="cycle-heart-protected"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="cycle-protection-shield"
        d="M12 2.5 20 5.6v5.1c0 5-3.3 8.6-8 10.8-4.7-2.2-8-5.8-8-10.8V5.6L12 2.5Z"
      />
      <path
        className="cycle-protection-heart"
        d="M12 16.6s-4.1-2.3-4.1-5.1a2.4 2.4 0 0 1 4.1-1.7 2.4 2.4 0 0 1 4.1 1.7c0 2.8-4.1 5.1-4.1 5.1Z"
      />
    </svg>
  ) : (
    <svg
      className="cycle-heart-broken"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 20s-7.5-4.4-9.2-9c-1.1-3.1.9-6.2 4.1-6.2 2.5 0 4 2 5.1 4.6 1.1-2.6 2.6-4.6 5.1-4.6 3.2 0 5.2 3.1 4.1 6.2C19.5 15.6 12 20 12 20Z" />
      <path
        className="cycle-heart-crack"
        d="m11 5.6 2.1 4-2.2 2 2.2 2.1-1.8 2.5"
      />
    </svg>
  )
}

function localDateKey(date) {
  return [
    date.getFullYear(),

    String(date.getMonth() + 1).padStart(2, "0"),

    String(date.getDate()).padStart(2, "0"),
  ].join("-")
}

function dateFromKey(date) {
  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day)
}

function daysBetween(startDate, endDate) {
  return Math.round(
    (dateFromKey(endDate).getTime() - dateFromKey(startDate).getTime()) /
      86400000,
  )
}

function readStoredValue(key, fallback, isValid) {
  try {
    const stored = localStorage.getItem(key)

    if (!stored) return fallback

    const value = JSON.parse(stored)

    if (isValid(value)) return value

    console.error(`Stored value for ${key} has an invalid format.`)
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error)
  }

  return fallback
}

function isCycleSettings(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.lastPeriodStart === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.lastPeriodStart) &&
    Number.isInteger(value.cycleLength) &&
    value.cycleLength >= 15 &&
    value.cycleLength <= 60 &&
    Number.isInteger(value.periodLength) &&
    value.periodLength >= 1 &&
    value.periodLength <= 15
  )
}

function isPeriodStarts(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date),
    )
  )
}

function isPeriodEndDates(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([startDate, endDate]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(startDate) &&
        typeof endDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(endDate) &&
        endDate >= startDate,
    )
  )
}

function isCycleLog(value) {
  return (
    value &&
    typeof value === "object" &&
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    typeof value.mood === "string" &&
    typeof value.energy === "string" &&
    Array.isArray(value.symptoms) &&
    value.symptoms.every((symptom) => typeof symptom === "string") &&
    typeof value.note === "string" &&
    (value.intimacy === null ||
      (value.intimacy &&
        typeof value.intimacy.protected === "boolean" &&
        (value.intimacy.orgasm === null ||
          typeof value.intimacy.orgasm === "boolean")))
  )
}

function loadCycleLogs() {
  const logs = readStoredValue(
    logsKey,

    [],

    (value) => Array.isArray(value) && value.every(isCycleLog),
  )

  const today = localDateKey(new Date())

  const legacySymptoms = readStoredValue(
    legacySymptomsKey,

    [],

    (value) =>
      Array.isArray(value) && value.every((item) => typeof item === "string"),
  ).filter((item) => item !== "None")

  const legacyNote = readStoredValue(
    legacyNoteKey,

    "",

    (value) => typeof value === "string",
  )

  if (
    !logs.some((log) => log.date === today) &&
    (legacySymptoms.length > 0 || legacyNote)
  ) {
    return [
      {
        id: `legacy-${today}`,

        date: today,

        mood: "",

        energy: "",

        symptoms: legacySymptoms,

        note: legacyNote,

        intimacy: null,
      },

      ...logs,
    ]
  }

  return logs
}

function addDays(date, amount) {
  const result = new Date(date)

  result.setDate(result.getDate() + amount)

  return result
}

function formatDate(date, language) {
  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(localeFor(language), {
    month: "short",

    day: "numeric",

    year: "numeric",
  })
}

export default function CycleTrackingView({ language = "en" }) {
  const t = (text) => translate(text, language)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  const [settings, setSettings] = useState(() =>
    readStoredValue(
      settingsKey,
      null,
      (value) => value === null || isCycleSettings(value),
    ),
  )

  const [periodStarts, setPeriodStarts] = useState(() => {
    const storedStarts = readStoredValue(periodsKey, [], isPeriodStarts)
    const starts = settings?.lastPeriodStart
      ? [...storedStarts, settings.lastPeriodStart]
      : storedStarts

    return [...new Set(starts)].sort()
  })

  const [periodEndDates, setPeriodEndDates] = useState(() =>
    readStoredValue(periodEndsKey, {}, isPeriodEndDates),
  )

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const [isPeriodDialogOpen, setIsPeriodDialogOpen] = useState(false)

  const [isPeriodHistoryOpen, setIsPeriodHistoryOpen] = useState(false)

  const [periodStartInput, setPeriodStartInput] = useState(() =>
    localDateKey(today),
  )

  const [periodError, setPeriodError] = useState("")

  const [editingPeriodDate, setEditingPeriodDate] = useState("")

  const [periodDateInput, setPeriodDateInput] = useState("")

  const [periodHistoryError, setPeriodHistoryError] = useState("")

  const [periodToDelete, setPeriodToDelete] = useState("")

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  )

  const [selectedDate, setSelectedDate] = useState(() => localDateKey(today))

  const [logs, setLogs] = useState(loadCycleLogs)

  const [selectedMood, setSelectedMood] = useState("")

  const [selectedEnergy, setSelectedEnergy] = useState("")

  const [selectedSymptoms, setSelectedSymptoms] = useState([])

  const [note, setNote] = useState("")

  const [intimacyType, setIntimacyType] = useState("")

  const [hadOrgasm, setHadOrgasm] = useState(null)

  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (!settings) return

    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings))
    } catch (error) {
      console.error("Could not save cycle settings to local storage.", error)

      setNotice(t("Could not save cycle settings on this device."))
    }
  }, [settings, language])

  useEffect(() => {
    try {
      localStorage.setItem(periodsKey, JSON.stringify(periodStarts))
    } catch (error) {
      console.error("Could not save period history to local storage.", error)

      setNotice(t("Could not save period history on this device."))
    }
  }, [periodStarts, language])

  useEffect(() => {
    try {
      localStorage.setItem(periodEndsKey, JSON.stringify(periodEndDates))
    } catch (error) {
      console.error("Could not save period end dates to local storage.", error)

      setNotice(t("Could not save period history on this device."))
    }
  }, [periodEndDates, language])

  useEffect(() => {
    try {
      localStorage.setItem(logsKey, JSON.stringify(logs))
    } catch (error) {
      console.error("Could not save cycle logs to local storage.", error)

      setNotice(t("Could not save cycle logs on this device."))
    }
  }, [logs, language])

  useEffect(() => {
    if (!notice) return

    const timeout = setTimeout(() => setNotice(""), 3000)

    return () => clearTimeout(timeout)
  }, [notice])

  const selectedLog = useMemo(
    () => logs.find((log) => log.date === selectedDate),

    [logs, selectedDate],
  )

  useEffect(() => {
    setSelectedMood(selectedLog?.mood ?? "")

    setSelectedEnergy(selectedLog?.energy ?? "")

    setSelectedSymptoms(selectedLog?.symptoms ?? [])

    setNote(selectedLog?.note ?? "")

    setIntimacyType(
      selectedLog?.intimacy
        ? selectedLog.intimacy.protected
          ? "Protected"
          : "Unprotected"
        : "",
    )

    setHadOrgasm(selectedLog?.intimacy?.orgasm ?? null)
  }, [selectedDate, selectedLog])

  const completedCycles = periodStarts
    .slice(0, -1)
    .map((startDate, index) => {
      const nextStart = periodStarts[index + 1]
      const length = daysBetween(startDate, nextStart)
      const ovulationDate = addDays(dateFromKey(nextStart), -14)

      return {
        startDate,
        nextStart,
        length,
        fertileStart: localDateKey(addDays(ovulationDate, -5)),
        fertileEnd: localDateKey(ovulationDate),
      }
    })
    .filter((cycle) => cycle.length > 0)

  const recentCycleLengths = completedCycles
    .slice(-3)
    .map((cycle) => cycle.length)

  const observedCycleAverage = recentCycleLengths.length
    ? Math.round(
        recentCycleLengths.reduce((total, length) => total + length, 0) /
          recentCycleLengths.length,
      )
    : null

  const predictionCycleLength =
    settings && observedCycleAverage >= 15 && observedCycleAverage <= 60
      ? observedCycleAverage
      : (settings?.cycleLength ?? 0)

  const cycleDayForDate = (date) => {
    if (!settings) return 0

    const startDate = periodStarts.at(-1) ?? settings.lastPeriodStart
    const elapsed = daysBetween(startDate, date)

    if (elapsed < 0) return 1

    return (
      (((elapsed % predictionCycleLength) + predictionCycleLength) %
        predictionCycleLength) +
      1
    )
  }

  const cycleDay = settings ? cycleDayForDate(localDateKey(today)) : 0

  const latestPeriodStart = periodStarts.at(-1) ?? settings?.lastPeriodStart
  const elapsedSinceLatestStart = settings
    ? Math.max(0, daysBetween(latestPeriodStart, localDateKey(today)))
    : 0
  const currentCycleStart = settings
    ? localDateKey(
        addDays(
          dateFromKey(latestPeriodStart),
          Math.floor(elapsedSinceLatestStart / predictionCycleLength) *
            predictionCycleLength,
        ),
      )
    : ""
  const currentPeriodEndDate = periodEndDates[currentCycleStart]
  const isCurrentPeriodWindow =
    settings && cycleDay <= settings.periodLength
  const isCurrentPeriodEnded =
    isCurrentPeriodWindow && Boolean(currentPeriodEndDate)
  const isCurrentPeriodOngoing =
    isCurrentPeriodWindow && !isCurrentPeriodEnded

  const ovulationDay = settings ? Math.max(1, predictionCycleLength - 14) : 0

  const phase = !settings
    ? "Not configured"
    : isCurrentPeriodOngoing
      ? "Menstrual phase"
      : cycleDay < ovulationDay
        ? "Follicular phase"
        : cycleDay <= ovulationDay + 1
          ? "Ovulation"
          : "Luteal phase"

  const nextPeriodDate = settings
    ? addDays(
        today,
        predictionCycleLength - ((cycleDay - 1) % predictionCycleLength),
      )
    : null

  const ovulationDate = nextPeriodDate ? addDays(nextPeriodDate, -14) : null

  const fertileStart = ovulationDate ? addDays(ovulationDate, -5) : null

  const fertileEnd = ovulationDate

  const cycleProgress = settings ? (cycleDay / predictionCycleLength) * 100 : 0

  const cycleRingStyle = settings
    ? (() => {
        const periodEndDay = Math.min(
          settings.periodLength,
          predictionCycleLength,
        )
        const ovulationStartDay = Math.max(
          periodEndDay,
          Math.min(predictionCycleLength, ovulationDay - 1),
        )
        const ovulationEndDay = Math.max(
          ovulationStartDay,
          Math.min(predictionCycleLength, ovulationDay + 1),
        )
        const toPercent = (day) => (day / predictionCycleLength) * 100

        return {
          background: `conic-gradient(from -90deg, var(--cycle-menstrual) 0 ${toPercent(periodEndDay)}%, var(--cycle-follicular) ${toPercent(periodEndDay)}% ${toPercent(ovulationStartDay)}%, var(--cycle-ovulation) ${toPercent(ovulationStartDay)}% ${toPercent(ovulationEndDay)}%, var(--cycle-luteal) ${toPercent(ovulationEndDay)}% 100%)`,
        }
      })()
    : undefined

  const ovulationMarkerAngle = settings
    ? ((ovulationDay - 0.5) / predictionCycleLength) * 2 * Math.PI - Math.PI / 2
    : 0

  const latestCompletedCycle = completedCycles.at(-1) ?? null
  const latestCycleLastDay = latestCompletedCycle
    ? localDateKey(addDays(dateFromKey(latestCompletedCycle.nextStart), -1))
    : ""

  const year = currentMonth.getFullYear()

  const month = currentMonth.getMonth()

  const startingEmptyCells = (new Date(year, month, 1).getDay() + 6) % 7

  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1))

  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1))

  function getDayStatus(date) {
    if (!settings) return ""

    const dateKey = localDateKey(date)
    const cycleStart = periodStarts
      .filter((startDate) => startDate <= dateKey)
      .at(-1)

    if (!cycleStart) return ""

    const elapsed = daysBetween(cycleStart, dateKey)
    const nextStart = periodStarts.find((startDate) => startDate > cycleStart)
    const cycleLength = nextStart
      ? daysBetween(cycleStart, nextStart)
      : predictionCycleLength
    const cycleNumber = nextStart ? 0 : Math.floor(elapsed / cycleLength)
    const cycleDay = nextStart ? elapsed : elapsed % cycleLength

    const periodEndDate = periodEndDates[cycleStart]
    if (
      cycleDay < settings.periodLength &&
      (!periodEndDate || dateKey <= periodEndDate)
    ) {
      return "period"
    }

    const currentCycleStart = nextStart
      ? dateFromKey(cycleStart)
      : addDays(dateFromKey(cycleStart), cycleNumber * cycleLength)
    const nextCycleStart = nextStart
      ? dateFromKey(nextStart)
      : addDays(currentCycleStart, cycleLength)
    const estimatedOvulation = addDays(nextCycleStart, -14)
    const fertileStart = addDays(estimatedOvulation, -5)

    if (date >= fertileStart && date <= estimatedOvulation) return "fertile"

    return ""
  }

  function toggleSymptom(symptom) {
    setSelectedSymptoms((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom],
    )
  }

  function saveSettings(event) {
    event.preventDefault()

    const values = new FormData(event.currentTarget)
    const lastPeriodStart = String(values.get("lastPeriodStart"))
    const previousStart = periodStarts.at(-2)

    if (previousStart && lastPeriodStart <= previousStart) {
      setNotice(
        t("The latest period date must follow the previous recorded date."),
      )
      return
    }

    setSettings({
      lastPeriodStart,

      cycleLength: Number(values.get("cycleLength")),

      periodLength: Number(values.get("periodLength")),
    })

    const previousLatestStart = periodStarts.at(-1) ?? settings?.lastPeriodStart
    if (previousLatestStart !== lastPeriodStart) {
      setPeriodEndDates((current) => {
        const { [previousLatestStart]: _removedEndDate, ...remaining } = current
        return remaining
      })
    }

    setPeriodStarts((current) =>
      [...current.slice(0, -1), lastPeriodStart].sort(),
    )

    setIsSettingsOpen(false)
  }

  function savePeriod(event) {
    event.preventDefault()

    if (!settings) {
      setPeriodError(t("Set up your cycle before recording a period."))
      return
    }

    const startDate = periodStartInput
    const latestStart = periodStarts.at(-1) ?? settings.lastPeriodStart

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      startDate > localDateKey(today)
    ) {
      setPeriodError(t("Choose a valid period start date, no later than today."))
      return
    }

    if (startDate <= latestStart) {
      setPeriodError(
        t("The new period must start after the last recorded period."),
      )
      return
    }

    setPeriodStarts((current) => [...new Set([...current, startDate])].sort())
    setPeriodEndDates((current) => {
      const { [latestStart]: _previousEndDate, ...remaining } = current
      return remaining
    })
    setSettings((current) =>
      current ? { ...current, lastPeriodStart: startDate } : current,
    )

    const [startYear, startMonth] = startDate.split("-").map(Number)
    setCurrentMonth(new Date(startYear, startMonth - 1, 1))
    setSelectedDate(startDate)
    setIsPeriodDialogOpen(false)
    setPeriodError("")
    setNotice(t("Period recorded. Your previous cycle recap is updated."))
  }

  function editPeriodDate(startDate) {
    setEditingPeriodDate(startDate)
    setPeriodDateInput(startDate)
    setPeriodHistoryError("")
    setPeriodToDelete("")
  }

  function saveEditedPeriod(event) {
    event.preventDefault()

    const startDate = periodDateInput
    const periodIndex = periodStarts.indexOf(editingPeriodDate)

    if (
      periodIndex < 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      startDate > localDateKey(today)
    ) {
      setPeriodHistoryError(
        t("Choose a valid period date no later than today."),
      )
      return
    }

    const previousStart = periodStarts[periodIndex - 1]
    const nextStart = periodStarts[periodIndex + 1]

    if (
      (previousStart && startDate <= previousStart) ||
      (nextStart && startDate >= nextStart)
    ) {
      setPeriodHistoryError(
        t("The date must stay between the adjacent periods."),
      )
      return
    }

    const updatedStarts = periodStarts
      .map((date) => (date === editingPeriodDate ? startDate : date))
      .sort()

    setPeriodStarts(updatedStarts)
    setPeriodEndDates((current) => {
      const endDate = current[editingPeriodDate]
      if (!endDate) return current

      const { [editingPeriodDate]: _previousEndDate, ...remaining } = current
      if (endDate >= startDate) remaining[startDate] = endDate
      return remaining
    })
    setSettings((current) =>
      current
        ? { ...current, lastPeriodStart: updatedStarts.at(-1) }
        : current,
    )

    if (selectedDate === editingPeriodDate) setSelectedDate(startDate)

    const [startYear, startMonth] = startDate.split("-").map(Number)
    setCurrentMonth(new Date(startYear, startMonth - 1, 1))
    setEditingPeriodDate("")
    setPeriodHistoryError("")
    setNotice(t("Period date updated."))
  }

  function deletePeriodStart(startDate) {
    const updatedStarts = periodStarts.filter((date) => date !== startDate)

    setPeriodStarts(updatedStarts)
    setPeriodEndDates((current) => {
      const { [startDate]: _removedEndDate, ...remaining } = current
      return remaining
    })
    setSettings((current) =>
      current
        ? { ...current, lastPeriodStart: updatedStarts.at(-1) }
        : current,
    )
    setPeriodToDelete("")
    setPeriodHistoryError("")
    setNotice(t("Period removed."))
  }

  function markPeriodEnded() {
    if (!currentCycleStart || !isCurrentPeriodOngoing) return

    setPeriodEndDates((current) => ({
      ...current,
      [currentCycleStart]: localDateKey(today),
    }))
    setNotice(t("Period marked as ended. Your cycle phase is updated."))
  }

  function reopenPeriod() {
    if (!currentCycleStart || !isCurrentPeriodEnded) return

    setPeriodEndDates((current) => {
      const { [currentCycleStart]: _removedEndDate, ...remaining } = current
      return remaining
    })
    setNotice(t("Period marked as ongoing."))
  }

  function saveLog(event) {
    event.preventDefault()

    const entry = {
      id:
        selectedLog?.id ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,

      date: selectedDate,

      mood: selectedMood,

      energy: selectedEnergy,

      symptoms: selectedSymptoms,

      note: note.trim(),

      intimacy: intimacyType
        ? { protected: intimacyType === "Protected", orgasm: hadOrgasm }
        : null,
    }

    const hasContent =
      entry.mood ||
      entry.energy ||
      entry.symptoms.length > 0 ||
      entry.note ||
      entry.intimacy

    setLogs((current) =>
      hasContent
        ? [entry, ...current.filter((log) => log.date !== selectedDate)]
        : current.filter((log) => log.date !== selectedDate),
    )

    setNotice(t(hasContent ? "Daily log saved." : "Daily log cleared."))
  }

  function deleteLog(date) {
    setLogs((current) => current.filter((log) => log.date !== date))
  }

  const symptomCounts = new Map()

  logs.forEach((log) =>
    log.symptoms.forEach((symptom) =>
      symptomCounts.set(symptom, (symptomCounts.get(symptom) ?? 0) + 1),
    ),
  )

  const mostLoggedSymptom = [...symptomCounts.entries()].sort(
    (first, second) => second[1] - first[1],
  )[0]

  const recentLogs = [...logs]

    .sort((first, second) => second.date.localeCompare(first.date))

    .slice(0, 6)

  return (
    <section className="management-page cycle-tracking-page">
      <header className="management-heading cycle-tracking-heading">
        <div>
          <span className="cycle-kicker">{t("PERSONAL TRACKING")}</span>
          <h1>{t("My cycle")}</h1>
          <p>{t("Understand your rhythm and record how you feel.")}</p>
        </div>
        <div className="cycle-heading-actions">
          {settings && (
            <button
              type="button"
              className="management-primary"
              onClick={() => {
                setPeriodStartInput(localDateKey(today))
                setPeriodError("")
                setIsPeriodDialogOpen(true)
              }}
            >
              + {t("Log period")}
            </button>
          )}
          <button
            type="button"
            className="management-secondary"
            onClick={() => setIsSettingsOpen(true)}
          >
            {t(settings ? "Update cycle settings" : "Set up your cycle")}
          </button>
        </div>
      </header>

      {settings && nextPeriodDate && (
        <section
          className="cycle-fertility-estimate"
          aria-label={t("Fertile window estimate:")}
        >
          <strong>{t("Fertile window estimate:")}</strong>
          <span>
            {formatDate(localDateKey(fertileStart), language)} –{" "}
            {formatDate(localDateKey(fertileEnd), language)}
          </span>
          <small>
            {t("Estimate only")}.{" "}
            {t("Cycle predictions are not contraception or medical advice.")}
          </small>
        </section>
      )}

      <section className="cycle-overview">
        <article className="cycle-orbit-card">
          <div className="cycle-ring" style={cycleRingStyle}>
            {settings && (
              <span
                className="cycle-ovulation-marker"
                aria-hidden="true"
                style={{
                  "--ovulation-angle": `${ovulationMarkerAngle + Math.PI / 2}rad`,
                }}
              >
                <svg viewBox="0 0 20 20" focusable="false">
                  <circle cx="10" cy="10" r="6.5" />
                  <circle cx="10" cy="10" r="1.5" />
                </svg>
              </span>
            )}
            <div className="ring-day">
              <small>{t("DAY")}</small>
              <strong>{settings ? cycleDay : "—"}</strong>
              <span>
                {t("of")} {settings ? predictionCycleLength : "—"}
              </span>
            </div>
          </div>
          <div className="phase-copy">
            <span className="phase-pill">{t(phase)}</span>
            {settings && (isCurrentPeriodOngoing || isCurrentPeriodEnded) && (
              <div className="cycle-period-status">
                {isCurrentPeriodOngoing ? (
                  <button
                    type="button"
                    className="management-secondary"
                    onClick={markPeriodEnded}
                  >
                    {t("Mark period as ended")}
                  </button>
                ) : (
                  <>
                    <span>{t("Period ended")}</span>
                    <button
                      type="button"
                      className="management-secondary"
                      onClick={reopenPeriod}
                    >
                      {t("Mark period as ongoing")}
                    </button>
                  </>
                )}
              </div>
            )}
            <h2>{t("Your cycle, your data")}</h2>
            <p>
              {settings
                ? t("Estimates use the dates and average lengths you enter. Cycle timing can vary from month to month.")
                : t("Set up your cycle to see your estimated phases. Predictions can vary from month to month.")}
            </p>
            <div className="phase-progress">
              <span style={{ width: `${cycleProgress}%` }} />
            </div>
            <div
              className="phase-labels"
              role="list"
              aria-label={t("Cycle phase legend")}
            >
              <span role="listitem">
                <i className="phase-key phase-key-period" aria-hidden="true" />
                {t("Period")}
              </span>
              <span role="listitem">
                <i
                  className="phase-key phase-key-follicular"
                  aria-hidden="true"
                />
                {t("Follicular")}
              </span>
              <span role="listitem">
                <i
                  className="phase-key phase-key-ovulation"
                  aria-hidden="true"
                />
                {t("Ovulation")}
              </span>
              <span role="listitem">
                <i className="phase-key phase-key-luteal" aria-hidden="true" />
                {t("Luteal")}
              </span>
              {settings && (
                <span className="ovulation-key" role="listitem">
                  <i className="phase-key phase-key-egg" aria-hidden="true" />
                  {t("Estimated ovulation")}
                </span>
              )}
            </div>
          </div>
        </article>

        <article className="next-period">
          <div className="card-title">
            <span className="mini-icon coral" aria-hidden="true">
              ♥
            </span>
            <div>
              <small>{t("NEXT PERIOD")}</small>
              <strong>
                {nextPeriodDate
                  ? `${t("In")} ${predictionCycleLength - ((cycleDay - 1) % predictionCycleLength)} ${t("days")}`
                  : t("Not set")}
              </strong>
            </div>
          </div>
          {nextPeriodDate && (
            <div className="prediction-date">
              <strong>{nextPeriodDate.getDate()}</strong>
              <span>
                {nextPeriodDate

                  .toLocaleDateString(localeFor(language), { month: "short" })

                  .toUpperCase()}
                <br />
                {nextPeriodDate

                  .toLocaleDateString(localeFor(language), { weekday: "long" })

                  .toUpperCase()}
              </span>
            </div>
          )}
          <p>{t("Estimate only, based on your configured cycle.")}</p>
          <div className="accuracy">{t("Your data stays on this device")}</div>
        </article>
      </section>

      <section className="management-card cycle-history-card">
        <header className="cycle-history-header">
          <div>
            <h2>{t("Cycle history")}</h2>
            <p>{t("Completed cycles and estimated fertile windows.")}</p>
          </div>
          <div className="cycle-history-header-actions">
            <span>{completedCycles.length} {t("completed")}</span>
            {settings && (
              <button
                type="button"
                className="management-secondary"
                onClick={() => {
                  setEditingPeriodDate("")
                  setPeriodToDelete("")
                  setPeriodHistoryError("")
                  setIsPeriodHistoryOpen(true)
                }}
              >
                {t("Manage periods")}
              </button>
            )}
          </div>
        </header>
        {latestCompletedCycle ? (
          <>
            <div className="cycle-latest-summary">
              <article>
                <span>{t("Previous cycle length")}</span>
                <strong>{latestCompletedCycle.length} {t("days")}</strong>
                <small>
                  {formatDate(latestCompletedCycle.startDate, language)} –{" "}
                  {formatDate(latestCycleLastDay, language)}
                </small>
              </article>
              <article>
                <span>{t("Estimated fertile window")}</span>
                <strong>
                  {formatDate(latestCompletedCycle.fertileStart, language)} –{" "}
                  {formatDate(latestCompletedCycle.fertileEnd, language)}
                </strong>
                <small>{t("Estimated from the previous cycle length.")}</small>
              </article>
            </div>
            {completedCycles.length > 1 && (
              <div className="cycle-history-list">
                <div className="cycle-history-row cycle-history-labels">
                  <span>{t("Period started")}</span>
                  <span>{t("Cycle length")}</span>
                  <span>{t("Fertile window (estimated)")}</span>
                </div>
                {completedCycles
                  .slice(-5)
                  .reverse()
                  .map((cycle) => (
                    <div className="cycle-history-row" key={cycle.startDate}>
                      <span>{formatDate(cycle.startDate, language)}</span>
                      <strong>{cycle.length} {t("days")}</strong>
                      <span>
                        {formatDate(cycle.fertileStart, language)} –{" "}
                        {formatDate(cycle.fertileEnd, language)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </>
        ) : (
          <p className="cycle-history-empty">
            {t("Record your next period to see the completed cycle length and its estimated fertile window.")}
          </p>
        )}
      </section>

      <section className="cycle-tracking-grid">
        <article className="management-card cycle-calendar-card">
          <header className="cycle-calendar-header">
            <h2>
              {currentMonth.toLocaleDateString(localeFor(language), {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <div>
              <button
                type="button"
                aria-label={t("Previous month")}
                onClick={prevMonth}
              >
                ‹
              </button>
              <button type="button" aria-label={t("Next month")} onClick={nextMonth}>
                ›
              </button>
            </div>
          </header>
          <div className="cycle-calendar-weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <span key={day}>{t(day)}</span>
            ))}
          </div>
          <div className="cycle-calendar-days">
            {Array.from({ length: startingEmptyCells }, (_, index) => (
              <span aria-hidden="true" key={`empty-${index}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const date = new Date(year, month, index + 1)

              const dateString = localDateKey(date)

              const dayStatus = getDayStatus(date)

              const dayLog = logs.find((log) => log.date === dateString)
              const hasLog = Boolean(dayLog)

              return (
                <button
                  type="button"
                  key={dateString}
                  className={[
                    "cycle-day-button",

                    dayStatus && `cycle-day-${dayStatus}`,

                    selectedDate === dateString && "cycle-day-selected",

                    dateString === localDateKey(today) && "cycle-day-today",
                  ]

                    .filter(Boolean)

                    .join(" ")}
                  aria-pressed={selectedDate === dateString}
                  aria-label={`${date.toLocaleDateString(localeFor(language), { month: "long", day: "numeric", year: "numeric" })}${
                    hasLog ? `, ${t("log recorded")}` : ""
                  }${dayLog?.intimacy ? `, ${t("intimacy recorded")}` : ""}${
                    dayStatus ? `, ${t(dayStatus)}` : ""
                  }`}
                  onClick={() => setSelectedDate(dateString)}
                >
                  {index + 1}
                  {dayLog?.intimacy ? (
                    <span
                      className="cycle-day-intimacy-marker"
                      aria-hidden="true"
                    >
                      <IntimacyIcon isProtected={dayLog.intimacy.protected} />
                    </span>
                  ) : (
                    hasLog && <i aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>
          <div className="cycle-calendar-legend">
            <span>
              <i className="cycle-legend-period" />
              {t("Period estimate")}
            </span>
            <span>
              <i className="cycle-legend-fertile" />
              {t("Fertile window estimate")}
            </span>
            <span>
              <i className="cycle-legend-log" />
              {t("Daily log")}
            </span>
          </div>
        </article>

        <article className="management-card cycle-checkin-card">
          <header className="cycle-checkin-header">
            <div>
              <h2>{t("Daily check-in")}</h2>
              <p>{formatDate(selectedDate, language)}</p>
            </div>
            {selectedLog && (
              <button
                type="button"
                className="management-danger-text"
                onClick={() => deleteLog(selectedDate)}
              >
                {t("Delete log")}
              </button>
            )}
          </header>
          <form onSubmit={saveLog}>
            <fieldset className="cycle-field-group">
              <legend>{t("How is your mood?")}</legend>
              <div className="cycle-choice-list">
                {moods.map((mood) => (
                  <button
                    type="button"
                    key={mood.label}
                    className={selectedMood === mood.label ? "selected" : ""}
                    aria-pressed={selectedMood === mood.label}
                    onClick={() =>
                      setSelectedMood((current) =>
                        current === mood.label ? "" : mood.label,
                      )
                    }
                  >
                    <span className="cycle-choice-sticker" aria-hidden="true">
                      {mood.icon}
                    </span>
                    {t(mood.label)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="cycle-field-group">
              <legend>{t("Energy")}</legend>
              <div className="cycle-choice-list">
                {energyLevels.map((level) => (
                  <button
                    type="button"
                    key={level.label}
                    className={selectedEnergy === level.label ? "selected" : ""}
                    aria-pressed={selectedEnergy === level.label}
                    onClick={() =>
                      setSelectedEnergy((current) =>
                        current === level.label ? "" : level.label,
                      )
                    }
                  >
                    <span className="cycle-choice-sticker" aria-hidden="true">
                      {level.icon}
                    </span>
                    {t(level.label)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="cycle-field-group">
              <legend>{t("Symptoms or changes")}</legend>
              <div className="cycle-choice-list">
                {symptoms.map((symptom) => (
                  <button
                    type="button"
                    key={symptom.label}
                    className={
                      selectedSymptoms.includes(symptom.label) ? "selected" : ""
                    }
                    aria-pressed={selectedSymptoms.includes(symptom.label)}
                    onClick={() => toggleSymptom(symptom.label)}
                  >
                    <span className="cycle-choice-sticker" aria-hidden="true">
                      {symptom.icon}
                    </span>
                    {t(symptom.label)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="cycle-field-group">
              <legend>{t("Intimacy (optional)")}</legend>
              <div className="cycle-choice-list">
                {["Protected", "Unprotected"].map((type) => (
                  <button
                    type="button"
                    key={type}
                    className={intimacyType === type ? "selected" : ""}
                    aria-pressed={intimacyType === type}
                    onClick={() => {
                      setIntimacyType((current) =>
                        current === type ? "" : type,
                      )

                      if (intimacyType === type) setHadOrgasm(null)
                    }}
                  >
                    <span
                      className="cycle-choice-sticker cycle-intimacy-sticker"
                      aria-hidden="true"
                    >
                      <IntimacyIcon isProtected={type === "Protected"} />
                    </span>
                    {t(type)}
                  </button>
                ))}
              </div>
              {intimacyType && (
                <div className="cycle-orgasm">
                  <span>{t("Orgasm?")}</span>
                  {[
                    ["Yes", true],
                    ["No", false],
                  ].map(([label, value]) => (
                    <button
                      type="button"
                      key={label}
                      className={hadOrgasm === value ? "selected" : ""}
                      aria-pressed={hadOrgasm === value}
                      onClick={() => setHadOrgasm(value)}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
              )}
            </fieldset>
            <label className="cycle-note-field">
              <span>{t("Daily note")}</span>
              <textarea
                rows="3"
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t("Add a private note about your day…")}
              />
            </label>
            <button type="submit" className="management-primary cycle-save-log">
              {t("Save daily log")}
            </button>
          </form>
        </article>
      </section>

      <section className="management-card cycle-trends-card">
        <header className="cycle-trends-header">
          <div>
            <h2>{t("Your trends")}</h2>
            <p>
              {t("Select a saved day to review or edit its check-in. Trends update from your saved logs.")}
            </p>
          </div>
          <div className="cycle-trend-pills">
            <span>
              <strong>{logs.length}</strong> {t("logged days")}
            </span>
            <span>
              <strong>{mostLoggedSymptom?.[0] ? t(mostLoggedSymptom[0]) : "—"}</strong>{" "}
              {t("most logged symptom")}
            </span>
          </div>
        </header>
        {recentLogs.length === 0 ? (
          <p className="cycle-empty">
            {t("Save a daily check-in to start seeing your trends.")}
          </p>
        ) : (
          <div className="cycle-log-list">
            {recentLogs.map((log) => (
              <button
                type="button"
                className={`cycle-log-item${
                  selectedDate === log.date ? " selected" : ""
                }`}
                key={log.id}
                aria-label={`${t("Edit daily check-in for")} ${formatDate(log.date, language)}`}
                aria-pressed={selectedDate === log.date}
                onClick={() => {
                  setSelectedDate(log.date)

                  const [logYear, logMonth] = log.date.split("-").map(Number)

                  setCurrentMonth(new Date(logYear, logMonth - 1, 1))
                }}
              >
                <strong>{formatDate(log.date, language)}</strong>
                <span>{log.mood ? t(log.mood) : t("Mood not recorded")}</span>
                <span>{log.symptoms.length ? log.symptoms.map(t).join(", ") : t("No symptoms recorded")}</span>
                {log.note && (
                  <span className="cycle-log-note">{t("Daily note:")} {log.note}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {isSettingsOpen && (
        <div
          className="cycle-settings-overlay"
          role="presentation"
          onMouseDown={() => setIsSettingsOpen(false)}
        >
          <section
            className="cycle-settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cycle-settings-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="cycle-kicker">{t("PERSONAL TRACKING")}</span>
                <h2 id="cycle-settings-title">{t("Cycle settings")}</h2>
                <p>{t("Predictions are estimates and can vary.")}</p>
              </div>
              <button
                type="button"
                aria-label={t("Close")}
                onClick={() => setIsSettingsOpen(false)}
              >
                ×
              </button>
            </header>
            <form onSubmit={saveSettings}>
              <label>
                <span>{t("First day of your last period")}</span>
                <input
                  name="lastPeriodStart"
                  type="date"
                  max={localDateKey(today)}
                  defaultValue={settings?.lastPeriodStart}
                  required
                />
              </label>
              <div className="cycle-settings-fields">
                <label>
                  <span>{t("Average cycle length (days)")}</span>
                  <input
                    name="cycleLength"
                    type="number"
                    min="15"
                    max="60"
                    defaultValue={settings?.cycleLength ?? 28}
                    required
                  />
                </label>
                <label>
                  <span>{t("Period length (days)")}</span>
                  <input
                    name="periodLength"
                    type="number"
                    min="1"
                    max="15"
                    defaultValue={settings?.periodLength ?? 5}
                    required
                  />
                </label>
              </div>
              <p className="cycle-settings-privacy">
                Period history, cycle settings, and daily logs stay in this
                browser.
              </p>
              <button type="submit" className="management-primary">
                {t("Save settings")}
              </button>
              <button
                type="button"
                className="management-secondary"
                onClick={() => setIsSettingsOpen(false)}
              >
                {t("Skip for now")}
              </button>
            </form>
          </section>
        </div>
      )}

      {isPeriodHistoryOpen && (
        <div
          className="cycle-settings-overlay"
          role="presentation"
          onMouseDown={() => setIsPeriodHistoryOpen(false)}
        >
          <section
            className="cycle-settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="period-history-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="cycle-kicker">{t("Cycle Tracking")}</span>
                <h2 id="period-history-title">
                  {t("Manage your period history")}
                </h2>
                <p>
                  {t("Correct or remove a period recorded by mistake.")}
                </p>
              </div>
              <button
                type="button"
                aria-label={t("Close")}
                onClick={() => setIsPeriodHistoryOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="cycle-period-history-list">
              {[...periodStarts].reverse().map((startDate) => (
                <article className="cycle-period-history-entry" key={startDate}>
                  <div>
                    <strong>{formatDate(startDate, language)}</strong>
                    {startDate === settings?.lastPeriodStart && (
                      <small>{t("Most recent")}</small>
                    )}
                  </div>
                  {editingPeriodDate === startDate ? (
                    <form
                      className="cycle-period-edit-form"
                      onSubmit={saveEditedPeriod}
                    >
                      <label className="cycle-note-field">
                        <span>{t("Period start date")}</span>
                        <input
                          type="date"
                          value={periodDateInput}
                          max={localDateKey(today)}
                          onChange={(event) =>
                            setPeriodDateInput(event.target.value)
                          }
                          required
                        />
                      </label>
                      {periodHistoryError && (
                        <p className="cycle-form-error" role="alert">
                          {periodHistoryError}
                        </p>
                      )}
                      <div className="cycle-period-history-actions">
                        <button
                          type="submit"
                          className="management-primary"
                        >
                          {t("Save date")}
                        </button>
                        <button
                          type="button"
                          className="management-secondary"
                          onClick={() => {
                            setEditingPeriodDate("")
                            setPeriodHistoryError("")
                          }}
                        >
                          {t("Cancel")}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="cycle-period-history-actions">
                      <button
                        type="button"
                        className="management-secondary"
                        onClick={() => editPeriodDate(startDate)}
                      >
                        {t("Edit date")}
                      </button>
                      {periodStarts.length > 1 && (
                        <button
                          type="button"
                          className="management-danger"
                          onClick={() => {
                            setPeriodToDelete(startDate)
                            setPeriodHistoryError("")
                          }}
                        >
                          {t("Remove")}
                        </button>
                      )}
                    </div>
                  )}
                  {periodToDelete === startDate && (
                    <div className="cycle-period-delete-confirmation">
                      <p>{t("Remove this period from your history?")}</p>
                      <div className="cycle-period-history-actions">
                        <button
                          type="button"
                          className="management-danger"
                          onClick={() => deletePeriodStart(startDate)}
                        >
                          {t("Confirm removal")}
                        </button>
                        <button
                          type="button"
                          className="management-secondary"
                          onClick={() => setPeriodToDelete("")}
                        >
                          {t("Cancel")}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {isPeriodDialogOpen && (
        <div
          className="cycle-settings-overlay"
          role="presentation"
          onMouseDown={() => setIsPeriodDialogOpen(false)}
        >
          <section
            className="cycle-settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-period-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="cycle-kicker">{t("Cycle Tracking")}</span>
                <h2 id="new-period-title">{t("Log a new period")}</h2>
                <p>{t("Choose the first day of your period.")}</p>
              </div>
              <button
                type="button"
                aria-label={t("Close")}
                onClick={() => setIsPeriodDialogOpen(false)}
              >
                ×
              </button>
            </header>
            <form onSubmit={savePeriod}>
              <label>
                <span>{t("Period start date")}</span>
                <input
                  type="date"
                  value={periodStartInput}
                  max={localDateKey(today)}
                  onChange={(event) => setPeriodStartInput(event.target.value)}
                  required
                />
              </label>
              {periodError && (
                <p className="cycle-form-error" role="alert">
                  {periodError}
                </p>
              )}
              <p className="cycle-settings-privacy">
                This date completes the previous cycle and starts a new one.
              </p>
              <button type="submit" className="management-primary">
                Save period
              </button>
            </form>
          </section>
        </div>
      )}

      <div
        className={notice ? "cycle-notice show" : "cycle-notice"}
        role="status"
      >
        {notice}
      </div>
    </section>
  )
}
