'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Video, Play, Zap } from 'lucide-react'

export default function StartVideoPage() {
  const router = useRouter()

  useEffect(() => {
    // Auto-redirect to marketing video after 2 seconds
    const timer = setTimeout(() => {
      router.push('/marketing-video')
    }, 2000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary/20 shadow-2xl">
        <CardContent className="pt-12 pb-12 text-center space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="relative h-20 w-20 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse" />
              <Video className="h-10 w-10 text-primary relative z-10" />
            </div>
          </div>

          {/* Text */}
          <div>
            <h1 className="text-3xl font-bold mb-2">Ready to Record?</h1>
            <p className="text-muted-foreground">
              Starting your marketing video in a moment...
            </p>
          </div>

          {/* Loading Indicator */}
          <div className="flex gap-1 justify-center">
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
          </div>

          {/* Manual Links */}
          <div className="space-y-3 pt-4">
            <Link href="/marketing-video" className="block">
              <Button className="w-full h-11 gap-2 text-base">
                <Play className="h-5 w-5" />
                Start Marketing Video
              </Button>
            </Link>

            <Link href="/demo" className="block">
              <Button variant="outline" className="w-full h-11 gap-2 text-base">
                <Video className="h-5 w-5" />
                Start Demo Recording
              </Button>
            </Link>

            <Link href="/analytics" className="block">
              <Button variant="ghost" className="w-full h-11 gap-2 text-base">
                <Zap className="h-5 w-5" />
                View Analytics
              </Button>
            </Link>
          </div>

          {/* Footer */}
          <p className="text-xs text-muted-foreground pt-4">
            No login required • Saves to your browser • Download as MP4
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
