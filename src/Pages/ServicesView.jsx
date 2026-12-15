import { useEffect, useState } from "react"
import { localeFor, translate } from "../i18n.js"
import { getDemoServices } from "../demoData.js"

const storageKey = "agendaday-services"

const fallbackCurrencies =
  "AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BOV BRL BSD BTN BWP BYN BZD CAD CDF CHE CHF CHW CLF CLP CNY COP COU CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MXV MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD USN UYI UYU UZS VED VES VND VUV WST XAF XAG XAU XBA XBB XBC XBD XCD XCG XDR XOF XPD XPF XPT XSU XTS XUA YER ZAR ZMW ZWG".split(
    " ",
  )

const currencies =
  typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("currency")
    : fallbackCurrencies
const emptyService = {
  name: "",
  duration: "30",
  price: "",
  currency: "EUR",
  color: "#6d55d9",
}

function loadServices() {
  try {
    const stored = localStorage.getItem(storageKey)

    if (!stored) return getDemoServices()

    const services = JSON.parse(stored)

    if (
      Array.isArray(services) &&
      services.every(
        (service) =>
          service &&
          (typeof service.id === "string" || typeof service.id === "number") &&
          typeof service.name === "string" &&
          typeof service.duration === "string" &&
          typeof service.price === "number" &&
          (service.currency === undefined ||
            currencies.includes(service.currency)) &&
          typeof service.color === "string" &&
          typeof service.active === "boolean",
      )
    ) {
      return services
    }

    console.error("Stored services have an invalid format.")
  } catch (error) {
    console.error("Could not read services from local storage.", error)
  }

  return []
}

function formatAppointmentDate(date, language) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    return translate("No date", language)

  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(localeFor(language), {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatPrice(price, currency = "EUR", language) {
  return new Intl.NumberFormat(localeFor(language), {
    style: "currency",
    currency,
  }).format(price)
}

export default function ServicesView({
  appointments = [],
  setAppointments = () => {},
  onManageReminders = () => {},
  onAddAppointment = () => {},
  onEditAppointment = () => {},
  language = "en",
}) {
  const t = (text) => translate(text, language)
  const currencyNames =
    typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames([localeFor(language)], { type: "currency" })
      : null
  const [services, setServices] = useState(loadServices)

  const [isAdding, setIsAdding] = useState(false)

  const [newService, setNewService] = useState(emptyService)

  const [editingServiceId, setEditingServiceId] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(services))
    } catch (error) {
      console.error("Could not save services to local storage.", error)
    }
  }, [services])

  function handleAddService(event) {
    event.preventDefault()

    const name = newService.name.trim()

    const price = Number(newService.price)

    if (!name || !Number.isFinite(price) || price < 0) return

    if (editingServiceId) {
      const oldService = services.find(
        (service) => service.id === editingServiceId,
      )
      setServices((current) =>
        current.map((service) =>
          service.id === editingServiceId
            ? { ...service, ...newService, name, price }
            : service,
        ),
      )
      if (oldService?.name !== name) {
        setAppointments((current) =>
          current.map((appointment) =>
            appointment.title?.trim().toLowerCase() ===
            oldService.name.trim().toLowerCase()
              ? { ...appointment, title: name }
              : appointment,
          ),
        )
      }
      setEditingServiceId(null)
      setNewService(emptyService)
      setIsAdding(false)
      return
    }

    setServices((current) => [
      ...current,

      {
        ...newService,

        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,

        name,

        price,

        active: true,
      },
    ])

    setNewService(emptyService)

    setIsAdding(false)
  }

  function toggleService(id) {
    setServices((current) =>
      current.map((service) =>
        service.id === id ? { ...service, active: !service.active } : service,
      ),
    )
  }

  function editService(service) {
    setEditingServiceId(service.id)
    setNewService({
      name: service.name,
      duration: service.duration,
      price: String(service.price),
      currency: service.currency ?? "EUR",
      color: service.color,
    })
    setIsAdding(true)
  }

  function deleteService(id) {
    setServices((current) => current.filter((service) => service.id !== id))
  }

  return (
    <section className="management-page">
      <header className="management-heading">
        <div>
          <button
            type="button"
            className="reminder-trigger"
            onClick={onManageReminders}
          >
            {t("Reminders")}
          </button>
          <h1>{t("Services")}</h1>
          <p>{t("Manage your services, durations, and pricing.")}</p>
        </div>
        <button
          type="button"
          className="management-primary"
          onClick={() => {
            if (isAdding) {
              setEditingServiceId(null)
              setNewService(emptyService)
            } else {
              setEditingServiceId(null)
              setNewService(emptyService)
            }
            setIsAdding((current) => !current)
          }}
        >
          {isAdding ? t("Cancel") : `+ ${t("New service")}`}
        </button>
      </header>

      {isAdding && (
        <form
          className="management-card service-form"
          onSubmit={handleAddService}
        >
          <label>
            <span>{t("Service name")}</span>
            <input
              type="text"
              value={newService.name}
              onChange={(event) =>
                setNewService((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder={t("Service name")}
              maxLength={80}
              required
            />
          </label>
          <label>
            <span>{t("Duration")}</span>
            <select
              value={newService.duration}
              onChange={(event) =>
                setNewService((current) => ({
                  ...current,
                  duration: event.target.value,
                }))
              }
            >
              <option value="15">{t("15 minutes")}</option>
              <option value="30">{t("30 minutes")}</option>
              <option value="45">{t("45 minutes")}</option>
              <option value="60">{t("60 minutes")}</option>
              <option value="90">{t("90 minutes")}</option>
              <option value="120">{t("2 hours")}</option>
            </select>
          </label>
          <label>
            <span>{t("Price")}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={newService.price}
              onChange={(event) =>
                setNewService((current) => ({
                  ...current,
                  price: event.target.value,
                }))
              }
              placeholder="0.00"
              required
            />
          </label>
          <label>
            <span>{t("Currency")}</span>
            <select
              value={newService.currency}
              onChange={(event) =>
                setNewService((current) => ({
                  ...current,
                  currency: event.target.value,
                }))
              }
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currencyNames?.of(currency) ?? currency} ({currency})
                </option>
              ))}
            </select>
          </label>
          <label className="service-color-field">
            <span>{t("Color")}</span>
            <input
              type="color"
              value={newService.color}
              onChange={(event) =>
                setNewService((current) => ({
                  ...current,
                  color: event.target.value,
                }))
              }
            />
          </label>
          <button type="submit" className="management-primary">
            {t("Save service")}
          </button>
        </form>
      )}

      {services.length === 0 ? (
        <div className="management-card management-empty">
          {t("No services configured yet. Add one to get started.")}
        </div>
      ) : (
        <div className="service-list">
          {services.map((service) => {
            const serviceAppointments = appointments
              .filter(
                (appointment) =>
                  appointment.title?.trim().toLowerCase() ===
                  service.name.trim().toLowerCase(),
              )
              .sort((first, second) =>
                `${first.date} ${first.time}`.localeCompare(
                  `${second.date} ${second.time}`,
                ),
              )

            return (
              <article
                className={`management-card service-item${
                  service.active ? "" : " inactive"
                }`}
                key={service.id}
              >
                <div className="service-item-heading">
                  <span
                    className="service-color"
                    style={{ backgroundColor: service.color }}
                  />
                  <div className="service-copy">
                    <h2>{service.name}</h2>
                    <p>
                      {service.duration} {t("min")} ·{" "}
                      {formatPrice(
                        service.price,
                        service.currency ?? "EUR",
                        language,
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={
                      service.active
                        ? "service-status active"
                        : "service-status"
                    }
                    aria-pressed={service.active}
                    onClick={() => toggleService(service.id)}
                  >
                    {t(service.active ? "Active" : "Inactive")}
                  </button>
                </div>
                <div className="service-actions">
                  <button
                    type="button"
                    className="management-primary"
                    onClick={() => onAddAppointment(service)}
                  >
                    + {t("Add appointment")}
                  </button>
                  <button
                    type="button"
                    className="management-text-button"
                    onClick={() => editService(service)}
                  >
                    {t("Edit")}
                  </button>
                  <button
                    type="button"
                    className="management-danger-text"
                    onClick={() => deleteService(service.id)}
                  >
                    {t("Delete")}
                  </button>
                </div>
                <div className="service-appointments">
                  <h3>{t("Appointments")}</h3>
                  {serviceAppointments.length === 0 ? (
                    <p>{t("No appointment dates recorded.")}</p>
                  ) : (
                    serviceAppointments.map((appointment) => (
                      <div
                        className="service-appointment"
                        key={appointment.id}
                      >
                        <div>
                          <strong>{appointment.client || t("No client")}</strong>
                          <span>
                            {formatAppointmentDate(appointment.date, language)} ·{" "}
                            {appointment.time}
                          </span>
                        </div>
                        <select
                          aria-label={`${t("Status for")} ${appointment.title}`}
                          value={appointment.status ?? "scheduled"}
                          onChange={(event) =>
                            setAppointments((current) =>
                              current.map((item) =>
                                item.id === appointment.id
                                  ? { ...item, status: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        >
                          <option value="scheduled">{t("Scheduled")}</option>
                          <option value="completed">{t("Service rendered")}</option>
                          <option value="postponed">{t("Postponed")}</option>
                          <option value="cancelled">{t("Cancelled")}</option>
                        </select>
                        <button
                          type="button"
                          className="management-text-button"
                          onClick={() => onEditAppointment(appointment)}
                        >
                          {t("Edit")}
                        </button>
                        <button
                          type="button"
                          className="management-danger-text"
                          onClick={() =>
                            setAppointments((current) =>
                              current.filter(
                                (item) => item.id !== appointment.id,
                              ),
                            )
                          }
                        >
                          {t("Delete")}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
