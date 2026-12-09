# AI Daily Wellness Score

A small web app: answer 3 quick questions (sleep, stress, energy) and get a wellness score from 0 to 100, a one-line summary and one tip you can do right now.

## How it works
- The page (`index.html`, `style.css`) collects the three answers.
- `api/score.js` is a serverless function (Vercel). It looks up the answer in a pre-generated file, `responses.json`, so normal use costs nothing.
- `generate-responses.js` builds that file once by asking Claude (Anthropic API) for all 27 possible answer combinations. If the file is missing, the function falls back to calling Claude live.

## Run it
```bash
npm install
set ANTHROPIC_API_KEY=your_key      # copy .env.example to .env for local work
node generate-responses.js          # one-time, about one cent
```
Deploy with Vercel (`vercel.json` is included) and add `ANTHROPIC_API_KEY` under Environment Variables.

## What I learned
Serverless functions, pre-generating AI output to keep running cost near zero, and calling the Anthropic API from Node.

## Notes
General wellness information only, not medical advice.
