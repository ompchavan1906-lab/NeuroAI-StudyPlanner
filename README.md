# NeuroAI — Study Planner & Focus Analysis System

A single-page study planner and focus tracker built with HTML, CSS, and vanilla JavaScript. The project includes a Gemini-powered study-plan generator through a small Node.js/Express backend.

## Features

- **AI Study Plan Generator** — create a personalized plan from subject, time available, learning level, goal, and weak areas using the Gemini API.
- **Task Manager** — add study tasks, set priority, and track completion.
- **Pomodoro Focus Timer** — run focus sessions with breaks.
- **Focus Analytics** — view study-session and productivity summaries.
- **Local persistence** — tasks and session data are saved in browser LocalStorage.
- **NeuroBot visual** — cursor-following robot animation.
- Responsive futuristic interface with animated starfield.

## Tech Stack

- HTML5, CSS3
- Vanilla JavaScript (ES6+)
- Node.js 18+ and Express
- Google Gemini Developer API (AI plan generation)
- LocalStorage, Canvas API, Web Notifications API

## Run locally

1. Install **Node.js 18 or newer**.
2. Clone or download this repository and open its folder in VS Code.
3. Open a terminal in the project folder and install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env`.
5. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey) and place it in `.env`:

   ```env
   GEMINI_API_KEY=your_actual_api_key
   GEMINI_MODEL=gemini-3.8-flash
   PORT=3000
   ```

6. Start the application:

   ```bash
   npm start
   ```

7. Open [http://localhost:3000](http://localhost:3000).

**Security:** Never commit your real `.env` file or expose the Gemini API key in browser-side JavaScript. The key is read by the server. `.env` is excluded by `.gitignore`.

## Project structure

```
NeuroAI-StudyPlanner/
├── index.html       # Frontend app (HTML, CSS, browser JavaScript)
├── server.js        # Express backend and Gemini API endpoint
├── package.json     # Node dependencies and scripts
├── .env.example    # Environment variable template (no real key)
├── .gitignore
└── README.md
```

## AI usage and limits

The study-plan generator sends the entered study details to the Gemini API from the backend. Gemini API free-tier availability and quotas depend on the selected model, region, and current Google AI Studio terms. The app does not guarantee unlimited free requests.

## Project status

This is an academic portfolio project. AI study-plan generation requires a configured API key and an internet connection. Other planner features run in the browser.

## Author

**Om Chavan** — B.Tech Computer Science & Engineering
