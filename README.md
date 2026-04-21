# RateMap AI — Premium AI Location Intelligence

A production-grade demo of an AI-powered location rating system built for a client presentation.

## Features
- Live Google Maps with custom dark-styled tiles
- Color-coded AI rating markers (green/yellow/red)
- Glassmorphism info cards with animated score bars
- Collapsible sidebar with search + rating filter
- Full detail modal with rating breakdown
- Dark/light mode toggle
- Smooth map fly-to animations

## Tech Stack
- React 18 + Vite
- @react-google-maps/api
- Google Maps JavaScript API
- DM Sans + DM Mono (Google Fonts)

## Getting Started

1. Clone the repo:
   ```bash
   git clone https://github.com/saimadeel894-boop/Premium-AI-location-rating-map-demo.git
   cd Premium-AI-location-rating-map-demo
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your environment:
   ```bash
   cp .env.example .env
   # Add your Google Maps API key to .env
   ```

4. Run locally:
   ```bash
   npm run dev
   ```

## Deploy to Vercel

1. Push to GitHub (already done)
2. Go to [vercel.com](https://vercel.com) → Import this repository
3. Add environment variable: `VITE_GOOGLE_MAPS_API_KEY`
4. Deploy — done in 60 seconds

## API Key Security
- The key is stored in `.env` (gitignored)
- Restrict your key in Google Cloud Console to your domain + Maps JS API only
- Never commit `.env` to version control
