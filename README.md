# AgendaDay

AgendaDay is a small web app for planning appointments and keeping track of clients. It also includes service management, statistics, and menstrual cycle tracking.

The interface is available in English, French, Spanish, Portuguese, German, Arabic, Chinese, Hindi, Finnish, and Danish. Choose a language in Settings; the selection is saved in the current browser.

## What you can do

- **Calendar:** View appointments by day, week, or month. Add, edit, and update appointments.
- **Reminders:** Set a browser notification for an appointment. Allow notifications in your browser and keep the app open to receive them.
- **Clients:** Save contact details and private notes. See a client's appointments.
- **Services:** Save services with their duration and price.
- **Statistics:** See appointment counts, booked time, and other summaries.
- **Settings:** Choose the application language, change your display name and default calendar view, choose from six full app themes, and select any accent color from the spectrum or custom color picker.
- **Cycle tracking:** Record periods and daily notes. The cycle and fertile-window dates are estimates, not medical advice.

## Before you start

Install:

- **Node.js 20.19 or newer**, or **Node.js 22.12 or newer**
- **pnpm**

## Run the app on your computer

If you do not have the project files yet, open this repository on GitHub, click **Code**, and copy its HTTPS URL. Then run:

```bash
git clone https://github.com/your-username/your-repository.git
cd your-repository
```

Replace the example URL and folder name with the ones for this repository. If you already have the project folder, open a terminal in that folder instead.

Install the project's packages:

```bash
pnpm install
```

Start the app:

```bash
pnpm dev
```

Open the address printed in the terminal. The default port is `8443`.

## Useful commands

| Command | What it does |
| --- | --- |
| `pnpm install` | Downloads the packages the app needs |
| `pnpm dev` | Starts the app for local development |
| `pnpm build` | Creates the production files in `dist/` |
| `pnpm preview` | Opens a local preview of the production files |
| `pnpm format` | Formats the project files |

## How the app saves data

The app saves appointments, clients, services, profile details, and cycle-tracking data in your browser's `localStorage`. This is storage on your current browser and device. The app has no server or REST API, so your data is not shared or synced with another device. Clearing this browser's site data may delete it.

On a fresh browser, AgendaDay starts with six fictional appointments, six sample clients, and four sample services so the hosted app is ready to demonstrate. These records are saved in that browser's local storage; changes made in one browser are not shared with another.

Cycle-tracking notes and client information can be sensitive. Be careful when using the app on a shared device.

## Project files

```text
public/                  Images and other public files
src/
  Pages/
    ClientsView.jsx      Client list and details
    CycleTrackingView.jsx Cycle tracking
    ServicesView.jsx     Service management
    SettingsView.jsx     Profile and app settings
    StatsView.jsx        Statistics
  App.jsx                Main app and calendar
  CycleTracking.css      Cycle tracking styles
  index.css              General styles
  main.jsx               Starts the React app
index.html               Web page entry point
package.json             Project packages and commands
vite.config.js           Vite configuration
```

## How it is built

- **React** builds the user interface from reusable components.
- **Vite** runs the development server and creates the production build.
- **JavaScript** contains the application logic.
- **CSS** controls the appearance.
