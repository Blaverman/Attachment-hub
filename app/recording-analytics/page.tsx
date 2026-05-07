'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Briefcase, Video, BarChart3, ArrowRight } from 'lucide-react'

export default function AnalyticsHubPage() {
  const features = [
    {
      icon: Video,
      title: 'Demo Recording',
      description: 'Automatically record automated walkthroughs of your platform features',
      link: '/demo',
      color: 'bg-blue-50 border-blue-200 dark:bg-blue-950',
    },
    {
      icon: Video,
      title: 'Marketing Video',
      description: 'Create professional marketing videos with automatic slide transitions',
      link: '/marketing-video',
      color: 'bg-purple-50 border-purple-200 dark:bg-purple-950',
    },
    {
      icon: BarChart3,
      title: 'Navigation Analytics',
      description: 'Track and analyze all user navigations throughout the project in real-time',
      link: '/analytics',
      color: 'bg-green-50 border-green-200 dark:bg-green-950',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Recording & Analytics Hub</h1>
          <p className="text-xl text-muted-foreground">
            Record demos, create marketing videos, and analyze all user navigations in localStorage
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Link key={feature.link} href={feature.link}>
                <Card className={`h-full cursor-pointer hover:shadow-lg transition-all border-2 ${feature.color}`}>
                  <CardHeader>
                    <Icon className="h-8 w-8 text-primary mb-3" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <CardDescription className="text-base">{feature.description}</CardDescription>
                    <Button className="w-full gap-2">
                      Open
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* How It Works */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-2xl">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <span className="text-lg font-bold text-primary">1</span>
                </div>
                <h3 className="font-semibold mb-2">Create Content</h3>
                <p className="text-sm text-muted-foreground">
                  Record demos or marketing videos with automatic navigation through your app
                </p>
              </div>

              <div className="text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <span className="text-lg font-bold text-primary">2</span>
                </div>
                <h3 className="font-semibold mb-2">Save to Storage</h3>
                <p className="text-sm text-muted-foreground">
                  Metadata stored in localStorage, videos downloaded as MP4 files to your computer
                </p>
              </div>

              <div className="text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <span className="text-lg font-bold text-primary">3</span>
                </div>
                <h3 className="font-semibold mb-2">Analyze & Share</h3>
                <p className="text-sm text-muted-foreground">
                  View analytics, track user navigations, and download reports in JSON format
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Storage Info */}
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100">Storage & Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
            <div>
              <h4 className="font-semibold mb-2">📱 localStorage Structure:</h4>
              <ul className="space-y-1 ml-4">
                <li>• <code className="font-mono">screen_recordings</code> - Demo video metadata</li>
                <li>• <code className="font-mono">marketing_videos</code> - Marketing video metadata</li>
                <li>• <code className="font-mono">navigation_events</code> - All page navigation events</li>
                <li>• <code className="font-mono">navigation_sessions</code> - User session data</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">🎯 What Gets Tracked:</h4>
              <ul className="space-y-1 ml-4">
                <li>• Every page navigation (path, timestamp, duration)</li>
                <li>• User sessions (start/end time, pages visited)</li>
                <li>• User role (student, employer, admin)</li>
                <li>• Time spent on each page</li>
                <li>• Most visited pages</li>
                <li>• User role distribution</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">📊 Export & Download:</h4>
              <ul className="space-y-1 ml-4">
                <li>• Download JSON reports with full analytics</li>
                <li>• Download individual session data</li>
                <li>• Video files saved as MP4</li>
                <li>• Clear all data when needed</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
