# Threshold: Activation Energy Reducer

Threshold is a first-of-its-kind tool that takes tasks people are avoiding and reduces them to a microscopically small first action (a "Zero Moment"), then pre-builds the environment to do it. It is not a task manager. It handles ONLY the doorway.

## The Concept

Many tasks are avoided because of an invisible friction. Threshold identifies the *type* of friction using AI and tailors the Zero Moment specifically for it:
1. **EMOTIONAL**: Task has interpersonal weight. Moment = a factual first sentence.
2. **COMPLEXITY**: Task feels too large. Moment = the single first micro-step.
3. **MISSING INFO**: User doesn't know where to start. Moment = a specific search query.
4. **UNCERTAIN OUTCOME**: Fear of the result. Moment = a rehearsal action.
5. **PURE INERTIA**: Just haven't started. Moment = a 2-minute timer.

## Why this is different
Productivity tools focus on organization. Threshold focuses strictly on *initiation*. It uses the Anthropic Claude API to analyze your avoidance psychologically and constructs an environment so small that the activation energy required is virtually zero.

## Tech Stack
- Frontend: React + Vite + TailwindCSS (v4)
- Backend: Node.js + Express
- Database: SQLite (better-sqlite3)
- AI: Anthropic Claude API (`claude-3-5-sonnet-20241022`)
- Voice: Web Speech API

## Setup

1. Clone or clone-and-download the repository.
2. Run `npm install` at the root directory. This will install dependencies for both `server` and `client`.
3. Create a `.env` file in the root based on `.env.example` and add your `ANTHROPIC_API_KEY`:
   \`\`\`env
   ANTHROPIC_API_KEY=your_key_here
   PORT=3001
   NODE_ENV=development
   \`\`\`
4. Start the application:
   \`\`\`bash
   npm run dev
   \`\`\`
   This will start both the Express backend and Vite frontend concurrently.

## Usage
Simply access the frontend via the provided Vite address (typically http://localhost:5173). You can use voice input or typed text to describe what you're putting off.
