# WeatherDo

![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![HuggingFace](https://img.shields.io/badge/HuggingFace-FFD21E?style=flat&logo=huggingface&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![MIT License](https://img.shields.io/badge/License-MIT-green?style=flat)

An AI-powered weather chatbot that detects your location and gives you real-time weather info and outdoor activity suggestions — all in a conversational interface.
*[link here](https://weather-do-chatbot.netlify.app/)*

## Index

- [About](#about)
- [Usage](#usage)
- [Development](#development)
- [Contribution](#contribution)
- [License](#license)

---

## About

WeatherDo is a browser-based AI agent that combines location detection, live weather data, and a large language model to answer your questions naturally. The main goal was to learn how to:

- Build an **agentic loop** — a pattern where the model keeps calling tools until it has enough data to answer
- Use the **HuggingFace Inference SDK** (`@huggingface/inference`) to call LLMs from the browser
- Define and register **tool/function calling** so an LLM can trigger real code
- Handle **multi-step tool chaining** (get location → get weather → respond)
- Work with **Vite** as a frontend build tool and understand its environment variable system (`import.meta.env`)
- Debug API migrations (e.g. `api-inference.huggingface.co` → `router.huggingface.co`)
- Understand the difference between SDK-parsed responses and raw API message history format

---

## Usage

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/your-username/weatherdo.git
   cd weatherdo
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root and add your HuggingFace token (get one free at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) — needs "Make calls to Inference Providers" permission)
   ```
   VITE_HF_TOKEN=hf_your_token_here
   ```
4. Start the dev server
   ```bash
   npm run dev
   ```
5. Open your browser at `http://localhost:5173` and start chatting

### Commands

I'm using Vite to make development faster. Here are the main scripts I use:
```
npm run dev     // Starts the project so I can see changes live.
npm run build   // Prepares the project for the real world (deployment).
npm run preview // Lets me check the build version locally.
```

---

## Development

### Pre-Requisites

- Text editor (VS Code recommended)
- Node.js v18 or higher
- A free HuggingFace account and API token
- Basic knowledge of JavaScript and async/await

### File Structure

| No | File Name | What it does |
| -- | --------- | ------------ |
| 1 | `index.html` | Main HTML shell — conversation container and input form |
| 2 | `index.js` | App entry point — sets up the HF client, agentic loop, and form handler |
| 3 | `tools.js` | Tool implementations — `getLocation` (IP-based) and `getCurrentWeather` (OpenWeatherMap) |
| 4 | `dom.js` | UI helpers — renders chat bubbles and scrolls the conversation |
| 5 | `index.css` | All styles — chat bubble layout, colors, input bar |
| 6 | `vite.config.js` | Vite configuration |
| 7 | `.env` | Your secret HuggingFace token (never committed) |
| 8 | `.gitignore` | Keeps secrets and build artifacts out of git |

### Build

When the user sends a message, `agent()` pushes it into the conversation history and enters a loop. It calls `callModel()` which sends the full history plus available tools to `Qwen2.5-72B-Instruct` via the HuggingFace SDK. If the model responds with tool calls, those tools are executed and their results are appended to the history before the next loop iteration. Once the model responds with plain text and no tool calls, the answer is rendered in the chat and the loop ends.

### From OpenAI to Free HuggingFace Agent
*Originally this learning project was made with OpenAI*

1. Replaced the OpenAI SDK and `runFunctions` (deprecated beta) with the HuggingFace Inference SDK and a manual agentic loop
2. Fixed the assistant message being pushed with `role: "system"` instead of `role: "assistant"`
3. Upgraded from Llama 3.2 3B (too small for multi-step tool chaining) to Qwen 2.5 72B
4. Fixed the SDK returning tool arguments as an object while the API history expects a JSON string
5. Strengthened the system prompt to force the model to chain `getLocation` → `getCurrentWeather` without skipping steps
---

## Contribution

1. Found a bug? Open an issue and I'll try to fix it.
2. Advice? If you have ideas for improving the AI responses or adding new tools (e.g. forecasts, UV index, air quality), let me know!

### Guideline

- Keep changes focused — one feature or fix per pull request
- Follow the existing code style (no semicolons, 4-space indent)
- Test with at least one location-based and one general query before submitting

---

## License

Feel free to use this for your own practice! **MIT** License.
