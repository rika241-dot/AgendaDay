import { useEffect, useMemo, useState } from "react"

const storageKey = "agendaday-clients"

const emptyClient = { name: "", phone: "", email: "", notes: "" }

function loadClients() {
  try {
    const stored = localStorage.getItem(storageKey)

    if (!stored) return []

    const clients = JSON.parse(stored)

    if (
      Array.isArray(clients) &&
      clients.every(
        (client) =>
          client &&
          (typeof client.id === "string" || typeof client.id === "number") &&
          typeof client.name === "string" &&
          typeof client.phone === "string" &&
          typeof client.email === "string" &&
          typeof client.notes === "string",
      )
    ) {
      return clients
    }

    console.error("Stored clients have an invalid format.")
  } catch (error) {
    console.error("Could not read clients from local storage.", error)
  }

  return []
}

function formatAppointmentDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "None"

  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",

    day: "numeric",

    year: "numeric",
  })
}

export default function ClientsView({
  appointments = [],
  setAppointments = () => {},
  onManageReminders = () => {},
  onAddAppointment = () => {},
  onEditAppointment = () => {},
}) {
  const [searchTerm, setSearchTerm] = useState("")

  const [selectedClient, setSelectedClient] = useState(null)

  const [clients, setClients] = useState(loadClients)

  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const [newClient, setNewClient] = useState(emptyClient)

  const [editingClientId, setEditingClientId] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(clients))
    } catch (error) {
      console.error("Could not save clients to local storage.", error)
    }
  }, [clients])

  const clientsWithAppointments = useMemo(() => {
    const today = new Date()

    today.setHours(0, 0, 0, 0)

    const todayKey = [
      today.getFullYear(),

      String(today.getMonth() + 1).padStart(2, "0"),

      String(today.getDate()).padStart(2, "0"),
    ].join("-")

    return clients.map((client) => {
      const clientAppointments = appointments.filter(
        (appointment) =>
          appointment.client?.trim().toLowerCase() ===
          client.name.trim().toLowerCase(),
      )

      const nextAppointment = clientAppointments

        .filter((appointment) => appointment.date >= todayKey)

        .sort((first, second) =>
          `${first.date} ${first.time}`.localeCompare(
            `${second.date} ${second.time}`,
          ),
        )[0]

      return {
        ...client,

        visits: clientAppointments.length,

        nextAppointment: nextAppointment
          ? `${formatAppointmentDate(nextAppointment.date)} · ${nextAppointment.time}`
          : "None",
      }
    })
  }, [appointments, clients])

  const filteredClients = clientsWithAppointments.filter((client) => {
    const query = searchTerm.trim().toLowerCase()

    return (
      client.name.toLowerCase().includes(query) ||
      client.phone.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
    )
  })

  function handleCreateClient(event) {
    event.preventDefault()

    const name = newClient.name.trim()

    if (!name) return

    if (editingClientId) {
      const oldClient = clients.find((client) => client.id === editingClientId)
      setClients((current) =>
        current.map((client) =>
          client.id === editingClientId
            ? {
                ...client,
                name,
                phone: newClient.phone.trim(),
                email: newClient.email.trim(),
                notes: newClient.notes.trim(),
              }
            : client,
        ),
      )
      if (oldClient?.name !== name) {
        setAppointments((current) =>
          current.map((appointment) =>
            appointment.client?.trim().toLowerCase() ===
            oldClient.name.trim().toLowerCase()
              ? { ...appointment, client: name }
              : appointment,
          ),
        )
      }
      setEditingClientId(null)
      setNewClient(emptyClient)
      setIsAddModalOpen(false)
      setSelectedClient(null)
      return
    }

    const created = {
      ...newClient,

      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,

      name,

      phone: newClient.phone.trim(),

      email: newClient.email.trim(),

      notes: newClient.notes.trim(),
    }

    setClients((current) => [created, ...current])

    setNewClient(emptyClient)

    setIsAddModalOpen(false)
  }

  function openEditClient(client) {
    setEditingClientId(client.id)
    setNewClient({
      name: client.name,
      phone: client.phone,
      email: client.email,
      notes: client.notes,
    })
    setSelectedClient(null)
    setIsAddModalOpen(true)
  }

  function deleteClient(client) {
    setClients((current) => current.filter((item) => item.id !== client.id))
    setAppointments((current) =>
      current.filter(
        (appointment) =>
          appointment.client?.trim().toLowerCase() !==
          client.name.trim().toLowerCase(),
      ),
    )
    setSelectedClient(null)
  }

  function updateAppointmentStatus(appointmentId, status) {
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, status }
          : appointment,
      ),
    )
  }

  function addClientAppointment() {
    setSelectedClient(null)
    onAddAppointment(selectedClient)
  }

  function editClientAppointment(appointment) {
    setSelectedClient(null)
    onEditAppointment(appointment)
  }

  const selectedAppointments = selectedClient
    ? appointments
        .filter(
          (appointment) =>
            appointment.client?.trim().toLowerCase() ===
            selectedClient.name.trim().toLowerCase(),
        )
        .sort((first, second) =>
          `${first.date} ${first.time}`.localeCompare(
            `${second.date} ${second.time}`,
          ),
        )
    : []

  return (
    <section className="management-page">
      <header className="management-heading">
        <div>
          <button
            type="button"
            className="reminder-trigger"
            onClick={onManageReminders}
          >
            Reminders
          </button>
          <h1>Clients</h1>
          <p>
            {clients.length} registered client{clients.length === 1 ? "" : "s"}.
          </p>
        </div>
        <button
          type="button"
          className="management-primary"
          onClick={() => {
            setEditingClientId(null)
            setNewClient(emptyClient)
            setIsAddModalOpen(true)
          }}
        >
          + New client
        </button>
      </header>

      <div className="client-toolbar">
        <label className="client-search">
          <span className="visually-hidden">Search clients</span>
          <input
            type="search"
            placeholder="Search by name, phone, or email"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
      </div>

      <div className="management-card client-table-wrap">
        {filteredClients.length === 0 ? (
          <p className="management-empty">
            {searchTerm
              ? "No clients match your search."
              : "No clients registered yet."}
          </p>
        ) : (
          <table className="client-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Contact</th>
                <th scope="col">Visits</th>
                <th scope="col">Next appointment</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>
                    <span>{client.phone || "—"}</span>
                    <small>{client.email || "—"}</small>
                  </td>
                  <td>{client.visits}</td>
                  <td>{client.nextAppointment}</td>
                  <td>
                    <button
                      type="button"
                      className="management-text-button"
                      onClick={() => setSelectedClient(client)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isAddModalOpen && (
        <div
          className="management-overlay"
          role="presentation"
          onMouseDown={() => {
            setIsAddModalOpen(false)
            setEditingClientId(null)
          }}
        >
          <section
            className="management-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-client-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <h2 id="new-client-title">
                {editingClientId ? "Edit client" : "New client"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setIsAddModalOpen(false)
                  setEditingClientId(null)
                }}
              >
                ×
              </button>
            </header>
            <form className="client-form" onSubmit={handleCreateClient}>
              <label>
                <span>Full name</span>
                <input
                  type="text"
                  autoFocus
                  maxLength={100}
                  required
                  value={newClient.name}
                  onChange={(event) =>
                    setNewClient((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                <span>Phone</span>
                <input
                  type="tel"
                  value={newClient.phone}
                  onChange={(event) =>
                    setNewClient((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                <span>Email</span>
                <input
                  type="email"
                  value={newClient.email}
                  onChange={(event) =>
                    setNewClient((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                <span>Private notes</span>
                <textarea
                  rows="3"
                  value={newClient.notes}
                  onChange={(event) =>
                    setNewClient((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                />
              </label>
              <footer>
                <button
                  type="button"
                  className="management-secondary"
                  onClick={() => {
                    setIsAddModalOpen(false)
                    setEditingClientId(null)
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="management-primary">
                  {editingClientId ? "Save changes" : "Save client"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {selectedClient && (
        <div
          className="management-overlay"
          role="presentation"
          onMouseDown={() => setSelectedClient(null)}
        >
          <section
            className="management-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-details-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <h2 id="client-details-title">{selectedClient.name}</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedClient(null)}
              >
                ×
              </button>
            </header>
            <dl className="client-details">
              <div>
                <dt>Phone</dt>
                <dd>{selectedClient.phone || "—"}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{selectedClient.email || "—"}</dd>
              </div>
              <div>
                <dt>Total appointments</dt>
                <dd>{selectedClient.visits}</dd>
              </div>
              <div>
                <dt>Next appointment</dt>
                <dd>{selectedClient.nextAppointment}</dd>
              </div>
              <div>
                <dt>Private notes</dt>
                <dd>{selectedClient.notes || "No notes."}</dd>
              </div>
            </dl>
            <div className="client-appointments">
              <div className="client-appointments-heading">
                <h3>Appointments</h3>
                <button
                  type="button"
                  className="management-text-button"
                  onClick={addClientAppointment}
                >
                  + Add appointment
                </button>
              </div>
              {selectedAppointments.length === 0 ? (
                <p className="client-appointment-empty">No appointments recorded.</p>
              ) : (
                selectedAppointments.map((appointment) => (
                  <article
                    className="client-appointment"
                    key={appointment.id}
                  >
                    <div>
                      <strong>{appointment.title}</strong>
                      <span>
                        {formatAppointmentDate(appointment.date)} · {appointment.time}
                      </span>
                    </div>
                    <select
                      aria-label={`Status for ${appointment.title}`}
                      value={appointment.status ?? "scheduled"}
                      onChange={(event) =>
                        updateAppointmentStatus(
                          appointment.id,
                          event.target.value,
                        )
                      }
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Service rendered</option>
                      <option value="postponed">Postponed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      type="button"
                      className="management-text-button"
                      onClick={() => editClientAppointment(appointment)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="management-danger-text"
                      onClick={() => {
                        setAppointments((current) =>
                          current.filter(
                            (item) => item.id !== appointment.id,
                          ),
                        )
                      }}
                    >
                      Delete
                    </button>
                  </article>
                ))
              )}
            </div>
            <footer>
              <button
                type="button"
                className="management-secondary"
                onClick={() => openEditClient(selectedClient)}
              >
                Edit client
              </button>
              <button
                type="button"
                className="management-danger"
                onClick={() => deleteClient(selectedClient)}
              >
                Delete client
              </button>
              <button
                type="button"
                className="management-secondary"
                onClick={() => setSelectedClient(null)}
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  )
}
