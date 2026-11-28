# Weather Universe — portfolio case study

## Project overview

Weather Universe is a full-stack weather dashboard built to turn raw forecast data into an at-a-glance, location-aware daily briefing. The UI changes its atmosphere to match the current weather, while the forecast and planning tools help people decide what to do and when.

**Live project:** [Weather Universe](https://weather-universe-web-ew28.vercel.app)  
**Source:** [Golden2524/weather-universe](https://github.com/Golden2524/weather-universe)

## Product highlights

- Live conditions, a 12-hour forecast, and a vertically stacked 7-day forecast.
- Rain, storm, sun, warmth, cloud, and cool condition-aware dashboard treatments, including animated rain and sun effects that respect reduced-motion preferences.
- Weather intelligence cards for comfort, outdoor suitability, and rain risk, with risk scores labeled as risk.
- A planner that ranks two-hour windows for walking, running, and cycling from forecast temperature, rain, wind, and conditions.
- City search, optional browser geolocation, Celsius/Fahrenheit switching, saved preferences, refresh, and responsive layouts.
- An optional AI weather assistant grounded in forecast context.

## Engineering notes

The app is a pnpm/Turborepo monorepo. The Next.js and React frontend calls a Fastify API; shared TypeScript packages hold weather data contracts and forecast calculations. The API normalizes Open-Meteo data, caches responses with a stale-data fallback, deduplicates concurrent provider requests, validates input, applies rate limits, and can connect to Redis for shared caching and rate limiting. The frontend is hosted on Vercel and the API on Render.

Quality workflows cover unit and API integration tests, lint, type checks, builds, mocked browser journeys, and production smoke checks. See [testing documentation](../../TESTING.md), [architecture](../ARCHITECTURE.md), and the [API reference](../API.md).

## Portfolio screenshot notes

The images in this case study were captured from the actual dashboard UI using deterministic representative Abuja weather responses. They demonstrate the rain and sun visual states and mobile layout; the fixture values are for presentation and are not live readings. Run `pnpm portfolio:screenshots` to recreate them.

## LinkedIn case study draft

> **I built Weather Universe from scratch: a full-stack weather dashboard that helps people decide what to do with the forecast.**
>
> Instead of stopping at a temperature and an icon, the dashboard adapts its visual atmosphere to the conditions and turns the forecast into useful choices:
>
> 🌧️ Rain-aware visuals and clear rain-risk scoring  
> ☀️ Sunny and warm weather presentation  
> 🏃 A planner that ranks two-hour windows for walking, running, and cycling  
> 📍 City search, optional device location, and saved preferences  
> 📅 Hourly and 7-day forecasts, with a responsive mobile layout  
> ✨ An optional AI assistant for questions grounded in the forecast
>
> Under the hood, it’s a TypeScript monorepo with a Next.js frontend, Fastify API, shared weather calculations, caching and stale-data fallback, request validation, and Redis-backed shared rate limits. It’s deployed on Vercel and Render, with CI checks and production smoke coverage.
>
> Building it taught me to connect data accuracy, resilience, interface feedback, and deployment decisions into one product—not just a collection of screens.
>
> **Live demo:** https://weather-universe-web-ew28.vercel.app  
> **GitHub:** https://github.com/Golden2524/weather-universe
>
> #FullStackDevelopment #TypeScript #NextJS #Fastify #WeatherApp #WebDevelopment

### Before posting

- Confirm the live demo loads current weather and intelligence data. The screenshot fixtures are representative visuals, not production telemetry.
- Replace or keep the live and source URLs above as desired; no personal claims or performance metrics are added to the draft.
- Upload `weather-universe-rain-desktop.png`, `weather-universe-sunny-desktop.png`, and `weather-universe-rain-mobile.png` as the LinkedIn carousel/gallery images.
