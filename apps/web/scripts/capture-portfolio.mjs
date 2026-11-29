/* Capture portfolio screenshots with stable, representative forecast fixtures.
 * Run from the repository root with: pnpm portfolio:screenshots
 */
import { spawn } from "node:child_process"
import { setTimeout as delay } from "node:timers/promises"
import { chromium } from "@playwright/test"
import path from "node:path"
import fs from "node:fs/promises"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "../../..")
const webDir = path.join(root, "apps/web")
const outputDir = path.join(root, "docs/assets/portfolio")
const port = 3127
const origin = `http://127.0.0.1:${port}`

function currentLocalStamp(date, offsetHours = 1) {
  return new Date(date.getTime() + offsetHours * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16)
}

function fixture(condition) {
  const now = new Date()
  const localNow = currentLocalStamp(now)
  const localDate = localNow.slice(0, 10)
  const rainy = condition === "rain"
  const temperature = rainy ? 27 : 32
  const hourly = Array.from({ length: 24 }, (_, index) => {
    const hour = new Date(now.getTime() + index * 60 * 60 * 1000)
    const time = currentLocalStamp(hour)
    const isWet = rainy && index >= 2 && index <= 5
    return {
      time,
      temperature: temperature + Math.round(Math.sin(index / 3) * 2),
      feelsLike: temperature + 3,
      precipitationProbability: isWet ? 78 - (index % 3) * 10 : rainy ? 24 : 5,
      precipitation: isWet ? 1.8 : 0,
      weatherCode: isWet ? 61 : rainy ? 3 : 1,
      condition: isWet ? "rain" : rainy ? "partly-cloudy" : "clear",
      windSpeed: rainy ? 12 : 8
    }
  })
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${localDate}T12:00:00Z`)
    date.setUTCDate(date.getUTCDate() + index)
    const isoDate = date.toISOString().slice(0, 10)
    const rainyDay = rainy && index < 3
    return {
      date: isoDate,
      weatherCode: rainyDay ? 61 : 1,
      condition: rainyDay ? "rain" : "clear",
      temperatureMax: temperature + 3 + (index % 2),
      temperatureMin: temperature - 5,
      precipitationProbabilityMax: rainyDay ? 72 - index * 8 : 10 + index * 4,
      sunrise: `${isoDate}T06:20`,
      sunset: `${isoDate}T18:10`
    }
  })

  return {
    weather: {
      location: { latitude: 9.0579, longitude: 7.4951, timezone: "Africa/Lagos" },
      current: {
        time: localNow,
        temperature,
        feelsLike: temperature + (rainy ? 2 : 3),
        humidity: rainy ? 82 : 58,
        windSpeed: rainy ? 14 : 8,
        precipitation: rainy ? 1.2 : 0,
        precipitationProbability: rainy ? 65 : 5,
        uvIndex: rainy ? 3 : 8,
        weatherCode: rainy ? 61 : 1,
        condition: rainy ? "rain" : "clear"
      },
      hourly,
      daily,
      updatedAt: now.toISOString()
    },
    insights: rainy
      ? {
          summary: "Periods of rain are likely today. Plan outdoor time around the drier gaps.",
          scores: { comfort: 61, outdoor: 38, rainRisk: 82 },
          highlights: ["Humidity is elevated in the current conditions.", "Carry an umbrella; rain is likely in the next few hours."]
        }
      : {
          summary: "Bright, warm conditions are expected. Stay hydrated and plan around the midday sun.",
          scores: { comfort: 75, outdoor: 72, rainRisk: 8 },
          highlights: ["Warm conditions with comfortable humidity.", "Rain is unlikely in the immediate forecast."]
        }
  }
}

async function waitForServer(child) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (child.exitCode !== null) throw new Error("Next.js exited before becoming ready.")
    try {
      const response = await fetch(origin)
      if (response.ok) return
    } catch {}
    await delay(1000)
  }
  throw new Error("Timed out waiting for the local Next.js server.")
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true })
  const server = spawn(process.execPath, [
    path.join(webDir, "node_modules/next/dist/bin/next"),
    "dev", "--webpack", "--hostname", "127.0.0.1", "--port", String(port)
  ], { cwd: webDir, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_API_URL: "https://portfolio-fixture.invalid" } })

  let browser
  try {
    await waitForServer(server)
    const launchOptions = { headless: true }
    if (process.env.PORTFOLIO_CHROME_PATH) {
      launchOptions.executablePath = process.env.PORTFOLIO_CHROME_PATH
    } else if (process.platform === "win32") {
      launchOptions.executablePath = path.join(
        process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
        "Microsoft/Edge/Application/msedge.exe"
      )
    }
    browser = await chromium.launch(launchOptions)

    for (const scenario of ["rain", "sunny"]) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
      await context.grantPermissions(["geolocation"], { origin })
      await context.setGeolocation({ latitude: 9.0579, longitude: 7.4951 })
      const page = await context.newPage()
      await page.addInitScript(() => {
        localStorage.setItem("weather-location", JSON.stringify({
          id: 1, name: "Abuja", country: "Nigeria", countryCode: "NG",
          latitude: 9.0579, longitude: 7.4951, timezone: "Africa/Lagos"
        }))
        localStorage.setItem("weather-temperature-unit", "C")
      })
      const weatherFixture = fixture(scenario === "rain" ? "rain" : "sunny")
      await page.route("**/weather?**", route => route.fulfill({ json: weatherFixture.weather }))
      await page.route("**/weather/insights?**", route => route.fulfill({ json: weatherFixture.insights }))
      await page.route("**/location/search?**", route => route.fulfill({
        json: { query: "Abuja", count: 1, results: [{ id: 1, name: "Abuja", country: "Nigeria", countryCode: "NG", latitude: 9.0579, longitude: 7.4951, timezone: "Africa/Lagos" }] }
      }))

      await page.goto(origin, { waitUntil: "networkidle" })
      await page.getByText("LIVE CONDITIONS").waitFor({ state: "visible", timeout: 30000 })
      await page.addStyleTag({ content: "nextjs-portal, .nextjs-portal { display: none !important; }" })
      if (scenario === "rain") {
        await page.screenshot({ path: path.join(outputDir, "weather-universe-rain-overview.png") })
      }
      await page.screenshot({ path: path.join(outputDir, `weather-universe-${scenario}-desktop.png`), fullPage: true })

      if (scenario === "rain") {
        const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
        await mobileContext.grantPermissions(["geolocation"], { origin })
        await mobileContext.setGeolocation({ latitude: 9.0579, longitude: 7.4951 })
        const mobilePage = await mobileContext.newPage()
        await mobilePage.addInitScript(() => {
          localStorage.setItem("weather-location", JSON.stringify({
            id: 1, name: "Abuja", country: "Nigeria", countryCode: "NG",
            latitude: 9.0579, longitude: 7.4951, timezone: "Africa/Lagos"
          }))
          localStorage.setItem("weather-temperature-unit", "C")
        })
        await mobilePage.route("**/weather?**", route => route.fulfill({ json: weatherFixture.weather }))
        await mobilePage.route("**/weather/insights?**", route => route.fulfill({ json: weatherFixture.insights }))
        await mobilePage.goto(origin, { waitUntil: "networkidle" })
        await mobilePage.getByText("LIVE CONDITIONS").waitFor({ state: "visible", timeout: 30000 })
        await mobilePage.addStyleTag({ content: "nextjs-portal, .nextjs-portal { display: none !important; }" })
        await mobilePage.screenshot({ path: path.join(outputDir, "weather-universe-rain-mobile.png"), fullPage: true })
        await mobileContext.close()
      }
      await context.close()
    }
    console.log(`Portfolio screenshots saved to ${outputDir}`)
  } finally {
    await browser?.close()
    server.kill()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
