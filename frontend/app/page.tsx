"use client"

import { useState } from "react"
import { Radar, ArrowLeft, AlertCircle } from "lucide-react"
import { ScannerForm } from "@/components/scanner-form"
import { VisibilityScore } from "@/components/visibility-score"
import { AIMentions, type AIMention } from "@/components/ai-mentions"
import { GeoRecommendations, type Recommendation } from "@/components/geo-recommendations"
import { Button } from "@/components/ui/button"

interface ScanResult {
  brandName: string
  websiteUrl: string
  score: number
  mentions: AIMention[]
  recommendations: Recommendation[]
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export default function GeoVisibilityScanner() {
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<ScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleScan = async (brandName: string, websiteUrl: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand_name: brandName, website_url: websiteUrl }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.detail || `Erreur serveur : ${response.status}`)
      }

      const data = await response.json()

      setResults({
        brandName: data.brand,
        websiteUrl: data.website,
        score: data.score,
        mentions: data.mentions,
        recommendations: data.recommendations,
      })
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("fetch")) {
        setError("Impossible de joindre le backend. Assurez-vous qu'il tourne sur http://localhost:8000")
      } else {
        setError(err instanceof Error ? err.message : "Une erreur inattendue s'est produite.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setResults(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                <Radar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">GEO Visibility Scanner</h1>
                <p className="text-xs text-muted-foreground">AI Platform Analytics</p>
              </div>
            </div>
            {results && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                New Scan
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-12">
        {!results ? (
          // Input Form View
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-3 text-balance">
                Discover Your AI Visibility
              </h2>
              <p className="text-muted-foreground text-balance">
                See how your brand appears across leading AI platforms like ChatGPT, Perplexity, and more.
              </p>
            </div>

            <ScannerForm onScan={handleScan} isLoading={isLoading} />

            {/* Error Banner */}
            {error && (
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Échec du scan</p>
                  <p className="mt-1 text-destructive/80">{error}</p>
                </div>
              </div>
            )}

            {/* Features Grid */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: "🤖", title: "AI Mentions", desc: "Track brand visibility" },
                { icon: "📊", title: "Score Analysis", desc: "Detailed metrics" },
                { icon: "💡", title: "Smart Tips", desc: "Actionable insights" },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg bg-card/30 border border-border/50 text-center"
                >
                  <div className="text-2xl mb-2">{feature.icon}</div>
                  <h3 className="font-medium text-foreground text-sm">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Results View
          <div className="space-y-6">
            {/* Brand Info Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-card/30 border border-border/50">
              <div>
                <h2 className="text-xl font-bold text-foreground">{results.brandName}</h2>
                <p className="text-sm text-muted-foreground">{results.websiteUrl}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                Scanned just now
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Score */}
              <div className="lg:col-span-1">
                <VisibilityScore score={results.score} />
              </div>

              {/* Right Column - Mentions & Recommendations */}
              <div className="lg:col-span-2 space-y-6">
                <AIMentions mentions={results.mentions} />
                <GeoRecommendations recommendations={results.recommendations} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-auto">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            GEO Visibility Scanner &mdash; Optimize your brand presence across AI platforms
          </p>
        </div>
      </footer>
    </div>
  )
}
