function dateOffset(days) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const demoClients = [
  { id: "demo-client-1", name: "Camille Laurent" },
  { id: "demo-client-2", name: "Alex Martin" },
  { id: "demo-client-3", name: "Morgan Taylor" },
  { id: "demo-client-4", name: "Jordan Lee" },
  { id: "demo-client-5", name: "Sam Rivera" },
  { id: "demo-client-6", name: "Charlie Bernard" },
]

export function getDemoClients() {
  return demoClients.map((client) => ({
    ...client,
    phone: "",
    email: "",
    notes: "Demo profile (fictional data)",
  }))
}

export function getDemoAppointments() {
  return [
    ["Consultation", "Camille Laurent", 0, "09:00", 30, "violet"],
    ["Facial treatment", "Alex Martin", 1, "10:30", 60, "blue"],
    ["Relaxing massage", "Morgan Taylor", 2, "13:00", 60, "orange"],
    ["Manicure", "Jordan Lee", 3, "11:00", 45, "violet"],
    ["Facial treatment", "Sam Rivera", 4, "14:30", 60, "blue"],
    ["Consultation", "Charlie Bernard", 5, "09:30", 30, "orange"],
  ].map(([title, client, dayOffset, time, duration, color], index) => ({
    id: `demo-appointment-${index + 1}`,
    title,
    client,
    date: dateOffset(dayOffset),
    time,
    duration,
    color,
    status: "scheduled",
    reminder: "none",
  }))
}

export function getDemoServices() {
  return [
    {
      id: "demo-service-1",
      name: "Consultation",
      duration: "30",
      price: 25,
      currency: "EUR",
      color: "#6d55d9",
      active: true,
    },
    {
      id: "demo-service-2",
      name: "Facial treatment",
      duration: "60",
      price: 65,
      currency: "EUR",
      color: "#4678d5",
      active: true,
    },
    {
      id: "demo-service-3",
      name: "Relaxing massage",
      duration: "60",
      price: 75,
      currency: "EUR",
      color: "#de8b38",
      active: true,
    },
    {
      id: "demo-service-4",
      name: "Manicure",
      duration: "45",
      price: 40,
      currency: "EUR",
      color: "#a84d87",
      active: true,
    },
  ]
}
