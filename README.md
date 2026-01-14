# FolioAI

A minimal UX evaluation product that takes a single screen as input and returns a structured, read-only critique based on usability heuristics.

## Features

- Upload screenshots (PNG/JPG) for UX analysis
- Role-aware feedback (Designer, PM, Engineer)
- Structured critique covering:
  - Clarity of Action
  - Readability
  - Cognitive Load
  - Accessibility
- Clear scores and detailed analysis

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

3. Run the development server:
```bash
npm run dev
```

## Deployment

### Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variable `VITE_OPENAI_API_KEY` in Vercel project settings
4. Deploy!

## Tech Stack

- React
- Vite
- Tailwind CSS
- React Router
- OpenAI API (GPT-4o Vision)