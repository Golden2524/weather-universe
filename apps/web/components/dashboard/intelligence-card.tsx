import { Card } from "@/components/ui/card"

interface IntelligenceCardProps {
  label: string
  score: number
  description: string
  interpretation?: "quality" | "risk"
}

export function IntelligenceCard({
  label,
  score,
  description,
  interpretation = "quality"
}: IntelligenceCardProps) {
  const isRisk = interpretation === "risk"
  const status = isRisk
    ? score >= 60
      ? "High Risk"
      : score >= 30
        ? "Moderate Risk"
        : "Low Risk"
    : score >= 75
      ? "Excellent"
      : score >= 50
        ? "Moderate"
        : "Challenging"
  const statusColor = isRisk
    ? score >= 60
      ? "text-rose-200"
      : score >= 30
        ? "text-amber-200"
        : "text-emerald-200"
    : "text-blue-300"

  return (
    <Card className="p-5 sm:p-6">
      <p className="text-sm font-medium text-white/50">
        {label}
      </p>

      <div className="mt-5 flex items-end justify-between gap-4">
        <p className="text-5xl font-semibold tracking-tight">
          {score}<span className="sr-only"> out of 100</span>
        </p>

        <p className={`pb-2 text-sm ${statusColor}`}>
          {status}
        </p>
      </div>

      <div role="meter" aria-label={`${label} score`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-200 transition-all"
          style={{
            width: `${score}%`
          }}
        />
      </div>

      <p className="mt-4 text-sm leading-6 text-white/50">
        {description}
      </p>
    </Card>
  )
}
