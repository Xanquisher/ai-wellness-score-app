# AI Daily Wellness Score

A small web page that asks you three quick questions about sleep, stress and energy, then shows a wellness score from 0 to 100, a one-line summary and one tip you can do right now.

## Table of contents

1. [Overview](#1-overview)
2. [What you will learn](#2-what-you-will-learn)
3. [How it works](#3-how-it-works)
4. [Prerequisites](#4-prerequisites)
5. [Quick start](#5-quick-start)
6. [Project layout](#6-project-layout)
7. [Key terms in plain words](#7-key-terms-in-plain-words)
8. [Limits of this project](#8-limits-of-this-project)
9. [License](#9-license)

## 1. Overview

You pick one answer for each of three questions:

- How did you sleep?
- How stressed are you?
- How is your energy right now?

The page then shows a score, a short friendly sentence about your state and one small thing to try straight away, such as a short walk or a glass of water.

The wording comes from the Claude AI model. To keep running costs close to zero, the answers are written **once in advance**, not for each visitor.

> This is general wellness information only. It is not medical advice.

## 2. What you will learn

- How a simple web page sends answers to a **serverless function** (a small piece of code that runs only when asked)
- How to use an AI model from Node.js with the Anthropic API
- A cost-saving trick: generate all possible AI answers once, save them in a file, and read from the file afterwards
- How to deploy a small site and keep a secret key out of the code

## 3. How it works

```mermaid
flowchart LR
    V["Visitor answers<br/>3 questions"] --> P["Web page<br/>index.html"]
    P --> F["Serverless function<br/>api/score.js"]
    F --> R[("responses.json<br/>27 ready-made answers")]
    F -. "only if the file is missing" .-> C["Claude API"]
    G["generate-responses.js<br/>run once"] --> C
    G --> R
```

1. The page (`index.html` and `style.css`) collects the three answers.
2. The function in `api/score.js` looks the combination up in a saved file, `responses.json`. With three choices for each of three questions there are only 27 combinations, so all of them can be prepared ahead of time.
3. The script `generate-responses.js` builds that file once by asking Claude for each of the 27 combinations.
4. If the file is missing, the function falls back to asking Claude live.

## 4. Prerequisites

| You need | Why |
|---|---|
| Node.js and npm | Run the scripts |
| An Anthropic API key | Needed once to generate the answers (about one US cent in total) |
| A Vercel account (optional) | To put the site on the internet |
| Git | Downloads this project |

## 5. Quick start

```bash
git clone https://github.com/Xanquisher/ai-wellness-score-app.git
cd ai-wellness-score-app
npm install
```

Create a `.env` file by copying `.env.example`, and put your key in it. On Windows you can instead set it for the session:

```bash
set ANTHROPIC_API_KEY=your_key
```

Generate the ready-made answers once:

```bash
node generate-responses.js
```

To publish it, deploy with Vercel (a `vercel.json` file is included) and add `ANTHROPIC_API_KEY` under **Environment Variables** in the Vercel project settings. Never put the key in the code.

## 6. Project layout

| File | What it does |
|---|---|
| `index.html`, `style.css` | The web page and its look |
| `api/score.js` | The serverless function that returns the score |
| `generate-responses.js` | Builds `responses.json` once |
| `package.json` | The one dependency, the Anthropic library |
| `vercel.json` | Settings for deploying on Vercel |
| `.env.example` | A template showing which secret you need |

## 7. Key terms in plain words

| Term | What it means |
|---|---|
| **Serverless function** | A small program that runs only when someone asks for it, so you do not manage a server. |
| **Vercel** | A service that hosts web pages and serverless functions. |
| **Anthropic API / Claude** | The service and AI model that wrote the answers. |
| **API key** | A secret password that lets a program use a service. Keep it out of your code. |
| **Environment variable** | A setting kept outside the code, often used for secrets. |
| **Cold start** | The first request after a function has been idle. The function loads the answers file once here and reuses it. |

## 8. Limits of this project

- The score is a simple lookup from three answers. It is **not a medical measure**.
- Only 27 different answers exist, because they are prepared in advance.
- There is no user account, no history and no database.

## 9. License

MIT. See [LICENSE](LICENSE).
