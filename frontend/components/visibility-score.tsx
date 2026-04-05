"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface VisibilityScoreProps {
  score: number
  previousScore?: number
}

export function VisibilityScore({ score, previousScore }: VisibilityScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  
  useEffect(() => {
    const duration = 1500
    const startTime = Date.now()
    
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      setAnimatedScore(Math.round(score * easeOut))
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    animate()
  }, [score])

  const getScoreColor = (value: number) => {
    if (value >= 70) return "text-primary"
    if (value >= 40) return "text-chart-3"
    return "text-destructive"
  }

  const getScoreLabel = (value: number) => {
    if (value >= 80) return "Excellent"
    if (value >= 60) return "Good"
    if (value >= 40) return "Average"
    if (value >= 20) return "Low"
    return "Critical"
  }

  const getTrendIcon = () => {
    if (!previousScore) return null
    const diff = score - previousScore
    if (diff > 0) return <TrendingUp className="h-4 w-4 text-primary" />
    if (diff < 0) return <TrendingDown className="h-4 w-4 text-destructive" />
    return <Minus className="h-4 w-4 text-muted-foreground" />
  }

  const circumference = 2 * Math.PI * 60
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          Visibility Score
          {getTrendIcon()}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-6">
        <div className="relative h-40 w-40">
          <svg className="h-40 w-40 -rotate-90 transform">
            <circle
              cx="80"
              cy="80"
              r="60"
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              className="text-secondary"
            />
            <circle
              cx="80"
              cy="80"
              r="60"
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              className={getScoreColor(animatedScore)}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transition: "stroke-dashoffset 0.1s ease-out",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${getScoreColor(animatedScore)}`}>
              {animatedScore}
            </span>
            <span className="text-sm text-muted-foreground">out of 100</span>
          </div>
        </div>
        <div className="mt-4 text-center">
          <span className={`text-lg font-semibold ${getScoreColor(score)}`}>
            {getScoreLabel(score)}
          </span>
          <p className="text-sm text-muted-foreground mt-1">
            AI platform visibility rating
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
