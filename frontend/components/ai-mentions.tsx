"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, AlertCircle, ExternalLink } from "lucide-react"

export interface AIMention {
  platform: string
  icon: string
  status: "found" | "not_found" | "partial"
  mentions: number
  sentiment: "positive" | "neutral" | "negative"
  lastUpdated: string
  context?: string
}

interface AIMentionsProps {
  mentions: AIMention[]
}

export function AIMentions({ mentions }: AIMentionsProps) {
  const getStatusIcon = (status: AIMention["status"]) => {
    switch (status) {
      case "found":
        return <CheckCircle2 className="h-5 w-5 text-primary" />
      case "not_found":
        return <XCircle className="h-5 w-5 text-destructive" />
      case "partial":
        return <AlertCircle className="h-5 w-5 text-chart-3" />
    }
  }

  const getStatusBadge = (status: AIMention["status"]) => {
    switch (status) {
      case "found":
        return <Badge variant="default" className="bg-primary/20 text-primary border-primary/30">Found</Badge>
      case "not_found":
        return <Badge variant="destructive" className="bg-destructive/20 text-destructive border-destructive/30">Not Found</Badge>
      case "partial":
        return <Badge variant="secondary" className="bg-chart-3/20 text-chart-3 border-chart-3/30">Partial</Badge>
    }
  }

  const getSentimentColor = (sentiment: AIMention["sentiment"]) => {
    switch (sentiment) {
      case "positive":
        return "text-primary"
      case "neutral":
        return "text-muted-foreground"
      case "negative":
        return "text-destructive"
    }
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-medium text-foreground">
          AI Platform Mentions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {mentions.map((mention, index) => (
          <div
            key={index}
            className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30 border border-border/50 hover:bg-secondary/50 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-xl">
              {mention.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-foreground">{mention.platform}</h4>
                {getStatusBadge(mention.status)}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  {getStatusIcon(mention.status)}
                  <span className="text-muted-foreground">
                    {mention.mentions} mention{mention.mentions !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">Sentiment:</span>
                  <span className={`font-medium capitalize ${getSentimentColor(mention.sentiment)}`}>
                    {mention.sentiment}
                  </span>
                </div>
              </div>
              {mention.context && (
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                  {`"${mention.context}"`}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground/70">
                Last checked: {mention.lastUpdated}
              </p>
            </div>
            <button className="p-2 rounded-md hover:bg-secondary transition-colors">
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
