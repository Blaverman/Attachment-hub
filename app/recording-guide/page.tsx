'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Play, Download, BarChart3, ArrowRight } from 'lucide-react'

export default function RecordingGuidePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
              <Video className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Demo Recording</h1>
          <p className="text-xl text-muted-foreground">
            Create and manage video walkthroughs of your platform features
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <Play className="h-6 w-6 text-primary mb-2" />
              <CardTitle>Record Demos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Automatically record walkthroughs of student, employer, and public portals
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Download className="h-6 w-6 text-primary mb-2" />
              <CardTitle>Download Videos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Export recordings as MP4 files for sharing and presentations
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-6 w-6 text-primary mb-2" />
              <CardTitle>Track Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                View recording duration, pages visited, and recording history
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-2xl">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Start Recording</h3>
                <p className="text-muted-foreground">
                  Choose a demo type (student, employer, or public) and click record
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">Share Your Screen</h3>
                <p className="text-muted-foreground">
                  Approve the screen sharing request in your browser
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Automatic Navigation</h3>
                <p className="text-muted-foreground">
                  The app automatically navigates through key pages (3 seconds each)
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                4
              </div>
              <div>
                <h3 className="font-semibold mb-1">Download & Share</h3>
                <p className="text-muted-foreground">
                  Download the MP4 video file and share with stakeholders
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>Everything you need for demo videos</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>Three pre-built demo flows (student, employer, public)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>Automatic page navigation (customizable timing)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>Recording metadata stored in localStorage</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>MP4 video format with cursor tracking</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>View recording history and statistics</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>Delete old recordings to manage storage</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/demo" className="block">
            <Button className="w-full h-12 text-lg">
              <Play className="mr-2 h-5 w-5" />
              Create Demo Recording
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/recordings" className="block">
            <Button variant="outline" className="w-full h-12 text-lg">
              <BarChart3 className="mr-2 h-5 w-5" />
              View Recordings
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Technical Details */}
        <Card className="mt-12 bg-slate-50 dark:bg-slate-900/50">
          <CardHeader>
            <CardTitle>Technical Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              <strong>Storage:</strong> Recording metadata is stored in your browser's localStorage (up to 5-10MB depending on browser). Videos are downloaded as files to your computer.
            </p>
            <p>
              <strong>Supported Browsers:</strong> Chrome, Edge, Firefox (Safari has limited screen recording support)
            </p>
            <p>
              <strong>Video Format:</strong> MP4 (H.264) with adaptive fallback to WebM
            </p>
            <p>
              <strong>Data Stored:</strong> Recording ID, timestamp, duration, user role, navigation paths
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
