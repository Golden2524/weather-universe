import {
  formatTemperature,
  type TemperatureUnit
} from "@/lib/temperature"

import { WeatherIcon } from "./weather-icon"

interface DailyForecastItem {
  date: string
  condition: string
  temperatureMax: number
  temperatureMin: number
  precipitationProbabilityMax: number
}

interface DailyForecastProps {
  days: DailyForecastItem[]
  temperatureUnit: TemperatureUnit
  timezone: string
}

export function DailyForecast({
  days,
  temperatureUnit,
  timezone
}: DailyForecastProps) {
  const forecastDays = days
    .filter(
      (day) =>
        day.date &&
        day.condition &&
        Number.isFinite(day.temperatureMax) &&
        Number.isFinite(day.temperatureMin)
    )
    .slice(0, 7)

  return (
    <section aria-labelledby="daily-forecast-title">
      <div className="mb-4">
        <p className="text-[11px] font-semibold tracking-[.2em] text-amber-100">
          7-DAY FORECAST
        </p>

        <h2 id="daily-forecast-title" className="mt-1 text-2xl font-semibold tracking-tight">
          The week ahead
        </h2>
      </div>

      <div
        role="region"
        aria-label="7-day forecast. Scroll horizontally to view each day."
        tabIndex={0}
        className="flex snap-x gap-3 overflow-x-auto pb-3 focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-amber-200 [scrollbar-color:rgba(255,255,255,.35)_transparent] [scrollbar-width:thin]"
      >
        {forecastDays.map((day) => {
          const date = new Date(`${day.date}T12:00:00Z`)
          const weekday = date.toLocaleDateString(undefined, {
            weekday: "short",
            timeZone: timezone
          })

          return (
            <article
              key={day.date}
              className="min-w-[144px] snap-start rounded-3xl border border-white/[0.09] bg-[#111a26]/80 p-4 transition hover:border-amber-200/25 hover:bg-white/[0.07]"
            >
              <p className="text-sm font-medium text-white">{weekday}</p>
              <p className="mt-1 text-xs text-white/65">
                <time dateTime={day.date}>
                  {date.toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    timeZone: timezone
                  })}
                </time>
              </p>

              <WeatherIcon
                condition={day.condition}
                className="mt-4 h-6 w-6 text-amber-100"
              />
              <span className="sr-only">{day.condition.replace(/-/g, " ")}</span>

              <p className="mt-4 text-3xl font-semibold">
                <span className="sr-only">High </span>
                {formatTemperature(day.temperatureMax, temperatureUnit)}
              </p>
              <p className="mt-1 text-sm text-white/65">
                Low {formatTemperature(day.temperatureMin, temperatureUnit)}
              </p>

              <p className="mt-3 text-xs text-sky-100">
                {Math.round(day.precipitationProbabilityMax)}% rain
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
