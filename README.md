# MorphIQ

**An interface that rearranges itself around what you want to do.**

You type a goal, like *"why did payments fail today?"*, and the app rebuilds its own screen for that job. It is **not a chatbot**: it doesn't answer in text, it reorganises real, working screens.

Built for the **SNH "Build. Break. Innovate." hackathon**, Track 2 (Web Development), challenge **WebMorph: Interfaces That Reconfigure Around User Intent**.

![Overview](docs/overview.png)

## What problem does it solve?

Most dashboards show everyone the same 20 widgets, whatever they are trying to do. If you are fixing a failed payment, you have to hunt for the right ones. MorphIQ changes the screen to fit the task, so the most useful parts come first.

## See it in action

### Transactions: "why did payments fail today?"
Failed payments, reasons, logs and a resolve button come first. A step bar shows where you are.

![Transactions](docs/transactions.png)

### Sales: "sales report for last month"
It understands "last month", presets the period, and shows revenue, trends and a product ranking you can export.

![Sales](docs/sales.png)

### Monitoring: "urgent server errors"
The word *urgent* moves alerts, details and error logs to the top.

![Monitoring](docs/monitoring.png)

## What it can do

- **Understands your goal** with an AI model that runs inside your browser, plus keyword rules as a backup
- **Spots urgency and time words** like *urgent*, *today*, *last month*
- **Builds the screen from approved parts** and checks it before showing it
- **Shows a step bar** that follows what you are doing
- **Explains itself** with a "Why am I seeing this?" note on every section
- **Learns from you**: move sections up or down, give 👍/👎, or pick what you need first. It remembers
- **Saves your preferences** in a small Node.js and SQLite backend, and still works if the server is off
- **Uses your own data**: upload sales or transactions as CSV files
- **Easy on the eyes**: light and dark themes, larger text, reduced motion, and a compact phone view

## How it works

```mermaid
flowchart LR
  A["You type a goal"] --> B["Intent detection (keywords and AI model)"]
  B --> C["Priority engine"]
  C --> D["Layout plan and validator"]
  D --> E["Adaptive workspace"]
  E -->|"reorder and feedback"| F["Saved in the browser"]
  F -->|"sync"| G["Express API"]
  G --> H[("SQLite database")]
```

1. **Intent detection** works out which task you mean (Transactions, Sales or Monitoring), whether it is urgent, and which time period you mention.
2. **The priority engine** scores each section. Urgent requests boost the most important ones.
3. **The layout plan** puts the sections in order, and a **validator** removes anything that does not belong.
4. **The workspace** shows the sections, the steps and the controls for that task.
5. **Your feedback** is saved, so your next visit starts the way you like it.

## Run it on your computer

You need **Node.js 22.13 or newer** (check with `node -v`) and Git.

```bash
git clone https://github.com/D1yaMO/MorphIQ.git
cd MorphIQ
npm install
```

Start it with **two terminals** in the project folder:

```bash
npm run server    # terminal 1: the backend on http://localhost:3001
npm run dev       # terminal 2: the app on http://localhost:5173
```

Open **http://localhost:5173**.

- The AI model downloads the first time you use it, so you need internet once. Until it is ready, keyword matching is used.
- A yellow SQLite "experimental" warning in the server terminal is normal.
- You can run `npm run dev` alone. Everything still works, and preferences are saved only in your browser.

**To stop:** press `Ctrl + C` in each terminal.

If a port is still busy (Windows PowerShell): `Stop-Process -Name node`

## Things to try

| Type this | What changes |
|---|---|
| `why did payments fail today?` | Transactions workspace with failed payments first |
| `urgent server errors` | Monitoring with alerts and logs moved to the top |
| `sales report for last month` | Sales with the period already set |
| `the website is very slow` | The AI model picks Monitoring even without keywords |

## Use your own data

Open **Use your own data** in the top bar, download a template, fill it in and upload it.

- Sales columns: `date, product, orders, revenue`
- Transactions columns: `id, customer, amount, status, reason (optional), date`
- Dates look like `2026-12-05`. Files must be under 1 MB and 5000 rows
- Your files stay in your browser and are not sent to the server
- Templates are in `public/templates/`

## Themes and phones

| Light | Dark |
|---|---|
| ![Light theme](docs/overview.png) | ![Dark theme](docs/dark-theme.png) |

| Phone (light) | Phone (dark) |
|---|---|
| ![Phone light](docs/phone-light.png) | ![Phone dark](docs/phone-dark.png) |

## Built with

React, Vite, JavaScript, CSS, Recharts, Lucide React, Transformers.js (all-MiniLM-L6-v2), Node.js, Express and SQLite.

## Project structure

```
public/        logo and CSV templates
server/        Express API and SQLite database setup
src/
  components/  Sidebar, Header, input, overview, renderer, feedback, data panel
  engines/     intent detection, AI model, component registry, priority and layout engines
  widgets/     the sections for Transactions, Sales and Monitoring
  data/        sample data
  utils/       storage, API client, CSV reader
```

## Honest limits

- **Monitoring data is simulated.** Sales and transactions are sample data unless you upload a CSV
- The AI model only chooses the workspace. Urgency and timeframe come from keyword rules
- "Mark resolved" and "Acknowledge" are simulated and are not sent anywhere
- There is **no login**. Preferences are separated per browser by a random ID, so this is **not ready for real business data**
- It runs locally and is not deployed
- "This month" means the latest month in the data

## Future work

Login and access control, hosting, live data connections, monitoring data import, more task types and a guided tour.

## Check the code

```bash
npm run lint
npm run build
```