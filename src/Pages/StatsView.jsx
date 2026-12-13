import { useMemo, useState } from "react"
import { localeFor, translate } from "../i18n.js"

function parseDate(date) {
  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day)
}

function formatBookedTime(minutes, language) {
  const hours = Math.floor(minutes / 60)

  const remainingMinutes = minutes % 60

  const hourLabel = translate("h", language)
  const minuteLabel = translate("min", language)

  if (!hours) return `${remainingMinutes} ${minuteLabel}`

  return remainingMinutes
    ? `${hours} ${hourLabel} ${remainingMinutes} ${minuteLabel}`
    : `${hours} ${hourLabel}`
}

export default function StatsView({ appointments = [], language = "en" }) {
  const t = (text) => translate(text, language)
  const [period, setPeriod] = useState("month")

  const stats = useMemo(() => {
    const now = new Date()

    const year = now.getFullYear()

    const month = now.getMonth()

    const inPeriod = appointments.filter((appointment) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment.date)) return false

      const date = parseDate(appointment.date)

      return (
        date.getFullYear() === year &&
        (period === "year" || date.getMonth() === month)
      )
    })

    const buckets =
      period === "year"
        ? Array.from({ length: 12 }, (_, index) => ({
            label: new Date(year, index, 1).toLocaleDateString(localeFor(language), {
              month: "short",
            }),

            appointments: 0,
          }))
        : Array.from({ length: 5 }, (_, index) => ({
            label: `${t("Week")} ${index + 1}`,

            appointments: 0,
          }))

    const appointmentTypes = new Map()

    const clients = new Set()

    let bookedMinutes = 0
    const statusCounts = {
      scheduled: 0,
      completed: 0,
      postponed: 0,
      cancelled: 0,
    }

    inPeriod.forEach((appointment) => {
      const date = parseDate(appointment.date)

      const bucketIndex =
        period === "year"
          ? date.getMonth()
          : Math.min(4, Math.floor((date.getDate() - 1) / 7))

      buckets[bucketIndex].appointments += 1

      bookedMinutes += Number(appointment.duration) || 0

      const type = appointment.title?.trim() || "Untitled appointment"

      appointmentTypes.set(type, (appointmentTypes.get(type) || 0) + 1)

      const client = appointment.client?.trim()

      if (client) clients.add(client.toLowerCase())

      const status = ["scheduled", "completed", "postponed", "cancelled"].includes(
        appointment.status,
      )
        ? appointment.status
        : "scheduled"
      statusCounts[status] += 1
    })

    const max = Math.max(1, ...buckets.map((bucket) => bucket.appointments))

    const serviceBreakdown = [...appointmentTypes.entries()]

      .map(([name, count]) => ({
        name,

        count,

        percent: Math.round((count / inPeriod.length) * 100),
      }))

      .sort((first, second) => second.count - first.count)

    return {
      appointmentsCount: inPeriod.length,

      bookedMinutes,

      clientCount: clients.size,

      typeCount: appointmentTypes.size,
      statusCounts,

      weeklyData: buckets.map((bucket) => ({ ...bucket, max })),

      serviceBreakdown,
    }
  }, [appointments, period, language])

  const kpis = [
    { label: t("Appointments"), value: stats.appointmentsCount },

    {
      label: t("Booked time"),
      value: formatBookedTime(stats.bookedMinutes, language),
    },

    { label: t("Clients"), value: stats.clientCount },

    { label: t("Appointment types"), value: stats.typeCount },

    { label: t("Service rendered"), value: stats.statusCounts.completed },

    { label: t("Postponed"), value: stats.statusCounts.postponed },

    { label: t("Cancelled"), value: stats.statusCounts.cancelled },
  ]

  return (
    <section className="management-page stats-page">
      <header className="management-heading">
        <div>
          <h1>{t("Statistics")}</h1>
          <p>{t("Track your schedule activity and growth.")}</p>
        </div>
        <div className="period-tabs" aria-label={t("Statistics period")}>
          <button
            type="button"
            className={period === "month" ? "active" : ""}
            aria-pressed={period === "month"}
            onClick={() => setPeriod("month")}
          >
            {t("This month")}
          </button>
          <button
            type="button"
            className={period === "year" ? "active" : ""}
            aria-pressed={period === "year"}
            onClick={() => setPeriod("year")}
          >
            {t("This year")}
          </button>
        </div>
      </header>

      <div className="stats-kpis">
        {kpis.map((kpi) => (
          <article className="management-card stats-kpi" key={kpi.label}>
            <span>{kpi.label}</span>
            <strong>{kpi.value}</strong>
          </article>
        ))}
      </div>

      <div className="stats-charts">
        <article className="management-card stats-chart">
          <h2>
            {period === "year"
              ? t("Appointments per month")
              : t("Appointments per week")}
          </h2>
          {stats.appointmentsCount === 0 ? (
            <p className="management-empty">{t("No appointments for this period.")}</p>
          ) : (
            <div className="stats-bars">
              {stats.weeklyData.map((item) => (
                <div className="stats-bar-item" key={item.label}>
                  <span>{item.appointments}</span>
                  <div
                    className="stats-bar"
                    style={{
                      height: `${Math.max(4, (item.appointments / item.max) * 120)}px`,
                    }}
                  />
                  <small>{item.label}</small>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="management-card stats-chart">
          <h2>{t("Appointments by type")}</h2>
          {stats.serviceBreakdown.length === 0 ? (
            <p className="management-empty">
              {t("No appointment types for this period.")}
            </p>
          ) : (
            <div className="stats-breakdown">
              {stats.serviceBreakdown.map((item) => (
                <div className="stats-breakdown-item" key={item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.count}{" "}
                      {t(item.count === 1 ? "appointment" : "appointments")} (
                      {item.percent}%)
                    </span>
                  </div>
                  <div className="stats-progress">
                    <span style={{ width: `${item.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  )
}
