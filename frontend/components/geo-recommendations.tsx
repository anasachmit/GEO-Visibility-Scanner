"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, ChevronRight, Zap, FileText, Link, MessageSquare } from "lucide-react"

export interface Recommendation {
  title: string
  description: string
  priority: "high" | "medium" | "low"
  category: "content" | "technical" | "engagement" | "authority"
  impact: string
}

interface GeoRecommendationsProps {
  recommendations: Recommendation[]
}

export function GeoRecommendations({ recommendations }: GeoRecommendationsProps) {
  const getPriorityBadge = (priority: Recommendation["priority"]) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30">High Priority</Badge>
      case "medium":
        return <Badge className="bg-chart-3/20 text-chart-3 border-chart-3/30">Medium</Badge>
      case "low":
        return <Badge className="bg-primary/20 text-primary border-primary/30">Low</Badge>
    }
  }

  const getCategoryIcon = (category: Recommendation["category"]) => {
    switch (category) {
      case "content":
        return <FileText className="h-4 w-4" />
      case "technical":
        return <Zap className="h-4 w-4" />
      case "engagement":
        return <MessageSquare className="h-4 w-4" />
      case "authority":
        return <Link className="h-4 w-4" />
    }
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" />
          GEO Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className="group p-4 rounded-lg bg-secondary/30 border border-border/50 hover:bg-secondary/50 hover:border-primary/30 transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary text-primary">
                  {getCategoryIcon(rec.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-foreground">{rec.title}</h4>
                    {getPriorityBadge(rec.priority)}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {rec.description}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                    <span>Expected impact:</span>
                    <span className="font-medium">{rec.impact}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
