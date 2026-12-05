MorphIQ

An intent-adaptive workspace, built for Track 2 (WebMorph).

Type what you want to accomplish, and the application rearranges its own interface for that task. It is not a chatbot.

Workspaces
Workspace	Example request	What you can do
Transactions	"money didn't go through"	Filter, search, inspect logs, mark resolved
Sales	"sales report for last month"	Filter, change chart, rank products, export CSV
Monitoring	"urgent server errors"	Inspect alerts and logs, acknowledge, resolve
Features
Intent detection with an in-browser embedding model (all-MiniLM-L6-v2) and keyword fallback
Urgency and timeframe detection using keyword rules
Priority-based layout built from an approved component registry
Section reordering and feedback, saved in the browser
Overview dashboard, step highlighting and "Why am I seeing this?" notes
Light and dark themes, larger text, reduced motion, compact phone view
Recent tasks and a "Clear my data" button
How it works
User request
Intent: AI model withkeyword fallback
Context: urgency andtimeframe rules
Priority engine
UI plan and validator
Component registry
Saved preferences
Adaptive workspace
Reorder and feedback
Run locally

Requires Node.js.

bash
git clone https://github.com/D1yaMO/morphiq.git
cd morphiq
npm install
npm run dev

Open http://localhost:5173. The AI model is downloaded on first use, so an internet connection is needed. Until it is ready, keyword matching is used.

Tech stack

React, Vite, JavaScript, CSS, Recharts, Lucide React, Transformers.js

Limitations
All business data is simulated, and server history is scaled sample data
The AI model only decides which workspace to open
Preferences are stored in this browser only
There is no login or backend, so it is not ready for real business data
Future work

CSV upload, live data integrations, more task domains, user accounts and richer personalization.