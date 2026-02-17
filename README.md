# Math & Physics Tutor - Mastra Application

An intelligent tutoring system built with Mastra that provides personalized math and physics tutoring for 9th-10th grade students. The system features curriculum-based progression, mastery tracking, and adaptive learning.

## Features

- 🤖 **AI-Powered Tutoring**: Pluggable LLM provider + model (Groq is the default)
- 📚 **Curriculum-Based Learning**: Structured math and physics curricula for grades 8-11
- 📊 **Mastery Tracking**: Tracks student progress and topic mastery
- 🎯 **Adaptive Progression**: Automatically recommends next topics based on prerequisites
- 💬 **Multiple Interfaces**: 
  - Web UI with chat interface
  - Interactive CLI
  - Mastra Studio integration
  - REST API for custom integrations
- 🔄 **State Management**: Persistent student profiles and progress tracking

## Prerequisites

- **Node.js**: >= 22.13.0
- **npm**: >= 10.0.0
- **LLM API Key (any supported provider)**:
  - **Default:** **Groq** via `GROQ_API_KEY` ([get key](https://console.groq.com/)). Free tier has rate limits.
  - **Google Gemini:** Supported in code via `LLM_PROVIDER=google` and `GOOGLE_GENERATIVE_AI_API_KEY`, but **current Mastra has a known incompatibility** (the model is rejected by both `generate()` and `generateLegacy()`). If you see errors about "stream()" or "generateLegacy", use **Groq** for now. See [Troubleshooting](#google-gemini-mastra-errors) below.

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd adaptive-tutor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your LLM provider API key.
   
   **Default (Groq):** Set `GROQ_API_KEY`. Optionally set `LLM_PROVIDER=groq` (default).
   
   **To use Google Gemini instead (e.g. when hitting Groq rate limits):** Set `LLM_PROVIDER=google` and `GOOGLE_GENERATIVE_AI_API_KEY` (get a key at [Google AI Studio](https://aistudio.google.com/apikey)).

## Usage

### Option 1: Web UI (Recommended)

Start the web interface with a chat UI:

```bash
npm run ui
```

Then open your browser to `http://localhost:3001`

**Diagnostic-first flow (placement):** Run the same server with `npm run diag`, then open `http://localhost:3001/diagnostic.html` to run a short placement diagnostic (up to 5 questions) before starting the tutor. When the diagnostic finishes, you continue in the same session with the tutor.

## Notes on LLM Calls (Rate Limits)

Some user questions may invoke **tools** (e.g. `solveMath`, `explainTool`, `checkAnswer`). Each tool can trigger additional LLM calls under the hood.

### `checkAnswer`: 1-call vs 2-call design

- **Current default (optimized)**: `checkAnswer` uses **one** LLM call (a combined prompt that solves and evaluates) to reduce rate-limit pressure.
- **Alternative (design-pure)**: a **two-agent** approach (Solver + Checker) is kept in commented code in `src/mastra/tools/check-answer.ts`. This can be preferable for separation-of-concerns, but it costs an extra LLM call per check.

## Changing the Model / Provider

The app uses a single shared LLM chosen by env so you can switch providers without code changes.

- **Use Google Gemini (free tier):** Set `LLM_PROVIDER=google` and `GOOGLE_GENERATIVE_AI_API_KEY` (get a key at [Google AI Studio](https://aistudio.google.com/)). Useful when Groq rate limits are hit.
- **Default:** `LLM_PROVIDER=groq` (or unset) with `GROQ_API_KEY`.

To change the model id (e.g. to a different Gemini or Groq model), edit the provider block in [src/mastra/llm.ts](src/mastra/llm.ts).

### Option 2: Interactive CLI

Run the interactive command-line interface:

```bash
npm run app
```

Type your questions and press Enter. Type `exit` or `quit` to end the session.

### Option 3: Demo Mode

Run with predefined example interactions:

```bash
npm run app:demo
```

### Option 4: Mastra Studio

Use Mastra's interactive development interface:

```bash
npm run dev
```

**Note**: Mastra Studio provides direct agent interaction but doesn't use the controller-based flow with mastery tracking.

### Option 5: REST API

Start the API server:

```bash
# Development (with hot reload)
npm run dev:api

# Production
npm run build:api
npm run start:api
```

The API will be available at `http://localhost:3000`

#### API Endpoints

- `POST /api/tutor` - Main tutor interaction
- `POST /api/tutor/check-answer` - Check student answers
- `GET /api/tutor/profile/:threadId` - Get student profile
- `GET /health` - Health check

## Project Structure

```
adaptive-tutor/
├── src/
│   ├── app.ts                    # Application entry point (CLI)
│   ├── controllers/
│   │   └── tutor-controller.ts  # Core orchestration logic
│   ├── curriculum/
│   │   ├── math.ts              # Math curriculum (grades 8-11)
│   │   ├── physics.ts           # Physics curriculum (grades 8-11)
│   │   ├── mastery.ts           # Mastery tracking functions
│   │   ├── progression.ts        # Topic progression logic
│   │   └── types.ts             # Shared curriculum types
│   ├── mastra/
│   │   ├── agents/              # AI agents (tutor, solver, checker, explainer)
│   │   ├── tools/               # Agent tools
│   │   ├── memory/              # Student profile management
│   │   └── index.ts             # Mastra configuration
│   ├── services/
│   │   └── tutor-service.ts     # Service layer (for API)
│   ├── web-ui/
│   │   ├── server.ts            # Web UI server
│   │   └── public/
│   │       └── index.html       # Chat interface
│   ├── api/
│   │   └── server.ts            # REST API server
│   └── examples/                # Usage examples
├── docs/                        # Documentation
├── .env.example                 # Environment variables template
└── package.json
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Mastra Studio (interactive UI) |
| `npm run app` | Run interactive CLI application |
| `npm run app:demo` | Run demo mode with example interactions |
| `npm run ui` | Start web UI server (port 3001) |
| `npm run diag` | Start web UI server for diagnostic-first flow (then open /diagnostic.html) |
| `npm run dev:api` | Start API server with hot reload |
| `npm run build:api` | Build API server for production |
| `npm run start:api` | Start production API server |
| `npm run build` | Build Mastra application |
| `npm run start` | Start Mastra application |

## Architecture

The application uses a layered architecture:

1. **Entry Point** (`app.ts` or `web-ui/server.ts`)
   - Receives user input
   - Manages student state
   - Calls controller

2. **Controller** (`tutor-controller.ts`)
   - Orchestrates the learning flow
   - Calls AI agent
   - Updates mastery tracking
   - Handles topic progression

3. **Curriculum Modules**
   - `math.ts` & `physics.ts`: Topic definitions with prerequisites
   - `mastery.ts`: Mastery score calculation and tracking
   - `progression.ts`: Next topic recommendation logic

4. **Mastra Agents**
   - `subjectTutorAgent`: Main tutoring agent
   - `solverAgent`: Solves problems
   - `checkerAgent`: Evaluates answers
   - `explainerAgent`: Explains concepts

## Curriculum

### Math Topics (8th-11th Grade)
- **8th Grade**: Foundations (integers, fractions, basic algebra)
- **9th Grade**: Linear equations, systems, quadratics, polynomials
- **10th Grade**: Advanced quadratics, trigonometry, sequences
- **11th Grade**: Advanced functions, logarithms, conic sections, matrices

### Physics Topics (8th-11th Grade)
- **8th Grade**: Motion basics, forces, energy, simple machines
- **9th Grade**: Kinematics, Newton's laws, momentum, waves
- **10th Grade**: Circular motion, thermodynamics, electricity, magnetism
- **11th Grade**: Rotational motion, optics, modern physics

## How It Works

1. **Student asks a question** → Entry point receives input
2. **Controller orchestrates** → Calls AI agent with student context
3. **Agent responds** → Provides explanation or solution
4. **Mastery tracking** → Records attempt and calculates mastery score
5. **Progression logic** → Recommends next topic if current is mastered
6. **State updated** → Student profile saved with new progress

## Configuration

### Environment Variables

- `GROQ_API_KEY` (required): Your Groq API key
- `PORT` (optional): Server port (default: 3000 for API, 3001 for UI)
- `NODE_ENV` (optional): Environment (development/production)

### Grade Levels

Currently supports grades 9-10 for student profiles, but curriculum includes topics for grades 8-11 to accommodate students ahead or behind.

## Development

### Adding New Topics

Edit `src/curriculum/math.ts` or `src/curriculum/physics.ts`:

```typescript
{
  id: "topic-id",
  label: "Topic Name",
  gradeLevel: 9,
  prerequisites: ["prerequisite-topic-id"],
  masteryThreshold: 0.75,
}
```

### Extending the Controller

The controller in `src/controllers/tutor-controller.ts` can be extended to:
- Add custom assessment logic
- Integrate with external systems
- Add new progression rules

## Troubleshooting

### Google Gemini / Mastra errors
If you use `LLM_PROVIDER=google` and see:
- **"not compatible with stream()"** or **"V2 models are not supported for generateLegacy"**

then the current Mastra version does not support Google Gemini (the model is classified differently in different code paths). **Use Groq instead:** set `LLM_PROVIDER=groq` (or leave it unset) and `GROQ_API_KEY`. Check for updates to `@mastra/core` and `@ai-sdk/google` for future Gemini support.

### "Groq API key is missing"
- Make sure `.env` file exists with `GROQ_API_KEY` set
- Verify the key is valid at [Groq Console](https://console.groq.com/)

### "tsx: command not found"
- Run `npm install` to ensure all dependencies are installed

### Port already in use
- Change the port in `.env` or the server file
- Kill the process using the port: `lsof -ti:3001 | xargs kill`

## Documentation

- [Architecture Overview](./docs/entry-point-architecture.md)
- [Curriculum Integration](./docs/curriculum-integration.md)
- [LangChain Integration](./docs/langchain-integration.md)

## License

ISC

## Contributing

Contributions welcome! Please ensure:
- Code follows existing naming conventions (camelCase for functions, PascalCase for types)
- No hardcoded secrets or API keys
- Professional language in comments and strings

## Support

For issues or questions, please open an issue in the repository.
