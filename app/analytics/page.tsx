'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  BarChart3,
  Download,
  Trash2,
  Eye,
  Calendar,
  MapPin,
  Clock,
  Users,
  Activity,
} from 'lucide-react'
import { toast } from 'sonner'
import { navigationAnalytics, NavigationSession, NavigationEvent } from '@/lib/navigation-analytics'

interface Analytics {
  totalSessions: number
  totalNavigations: number
  totalDuration: number
  averageSessionDuration: number
  mostVisitedPaths: Array<{ path: string; count: number }>
  userRoles: { [role: string]: number }
}

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [sessions, setSessions] = useState<NavigationSession[]>([])
  const [events, setEvents] = useState<NavigationEvent[]>([])
  const [selectedSession, setSelectedSession] = useState<NavigationSession | null>(null)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = () => {
    const analyticsData = navigationAnalytics.getProjectAnalytics()
    const sessionsData = navigationAnalytics.getSessions()
    const eventsData = navigationAnalytics.getNavigationEvents()

    setAnalytics(analyticsData)
    setSessions(sessionsData.sort((a, b) => b.startTime_ms - a.startTime_ms))
    setEvents(eventsData.sort((a, b) => b.timestamp_ms - a.timestamp_ms))
  }

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}m ${secs}s`
  }

  const formatTime = (timestamp: string): string => {
    return new Date(timestamp).toLocaleTimeString()
  }

  const formatDate = (timestamp: string): string => {
    return new Date(timestamp).toLocaleDateString()
  }

  const exportAnalytics = () => {
    navigationAnalytics.downloadAnalyticsReport()
    toast.success('Analytics report downloaded!')
  }

  const clearAnalytics = () => {
    if (window.confirm('Are you sure you want to clear all analytics? This cannot be undone.')) {
      navigationAnalytics.clearAnalytics()
      loadAnalytics()
      toast.success('Analytics cleared')
    }
  }

  const downloadSessionData = (session: NavigationSession) => {
    const json = JSON.stringify(session, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `session-${session.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">Loading analytics...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <BarChart3 className="h-8 w-8" />
              Navigation Analytics
            </h1>
            <p className="text-muted-foreground mt-1">
              Track and analyze all user navigations throughout the project
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportAnalytics} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
            <Button onClick={clearAnalytics} variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Sessions</p>
                  <p className="text-3xl font-bold">{analytics.totalSessions}</p>
                </div>
                <Activity className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Navigations</p>
                  <p className="text-3xl font-bold">{analytics.totalNavigations}</p>
                </div>
                <MapPin className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Duration</p>
                  <p className="text-3xl font-bold">{formatDuration(analytics.totalDuration)}</p>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Session</p>
                  <p className="text-3xl font-bold">{formatDuration(analytics.averageSessionDuration)}</p>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <Tabs defaultValue="overview" className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="paths">Popular Paths</TabsTrigger>
            <TabsTrigger value="users">User Roles</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Project Overview</CardTitle>
                <CardDescription>High-level statistics about user navigation patterns</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Key Metrics</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Average Pages per Session</p>
                      <p className="text-2xl font-bold">
                        {analytics.totalSessions > 0
                          ? (analytics.totalNavigations / analytics.totalSessions).toFixed(1)
                          : 0}
                      </p>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Unique Paths</p>
                      <p className="text-2xl font-bold">{analytics.mostVisitedPaths.length}</p>
                    </div>
                  </div>
                </div>

                {Object.keys(analytics.userRoles).length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">User Roles</h3>
                    <div className="space-y-2">
                      {Object.entries(analytics.userRoles).map(([role, count]) => (
                        <div key={role} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <span className="capitalize font-medium">{role}</span>
                          <span className="text-lg font-bold">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <CardTitle>Sessions</CardTitle>
                <CardDescription>All recorded user sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sessions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No sessions recorded yet</p>
                  ) : (
                    sessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedSession(session)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">
                                {formatDate(session.startTime)} {formatTime(session.startTime)}
                              </span>
                              {session.userRole && (
                                <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded capitalize">
                                  {session.userRole}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>Pages: {session.totalPages}</span>
                              <span>Duration: {formatDuration(session.duration || 0)}</span>
                              {session.endTime && <span>Ended: {formatTime(session.endTime)}</span>}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              downloadSessionData(session)
                            }}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="paths">
            <Card>
              <CardHeader>
                <CardTitle>Most Visited Paths</CardTitle>
                <CardDescription>Top pages visited throughout the project</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.mostVisitedPaths.map((item, idx) => (
                    <div key={item.path} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-lg font-bold text-primary">#{idx + 1}</span>
                        <code className="text-sm font-mono">{item.path}</code>
                      </div>
                      <span className="text-lg font-bold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Roles Activity</CardTitle>
                <CardDescription>Navigation distribution by user role</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(analytics.userRoles).map(([role, count]) => {
                    const percentage =
                      analytics.totalSessions > 0
                        ? ((count / analytics.totalSessions) * 100).toFixed(1)
                        : 0
                    return (
                      <div key={role}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="capitalize font-medium">{role}</span>
                          <span className="text-sm text-muted-foreground">
                            {count} sessions ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                          <div
                            style={{ width: `${Math.max(percentage, 2)}%` }}
                            className="bg-primary h-2 rounded-full transition-all"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Session Details */}
        {selectedSession && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Session Details</CardTitle>
                  <CardDescription>{selectedSession.id}</CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedSession(null)}
                >
                  Close
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Started</p>
                    <p className="font-semibold">{formatTime(selectedSession.startTime)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-semibold">{formatDuration(selectedSession.duration || 0)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pages Visited</p>
                    <p className="font-semibold">{selectedSession.totalPages}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">User Role</p>
                    <p className="font-semibold capitalize">{selectedSession.userRole || 'Unknown'}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Navigation Path</h4>
                  <div className="bg-background rounded-lg p-4 max-h-64 overflow-y-auto">
                    <ol className="space-y-2">
                      {selectedSession.events.map((event, idx) => (
                        <li key={event.id} className="text-sm">
                          <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                          <code className="font-mono bg-muted px-2 py-1 rounded">{event.path}</code>
                          {event.duration && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              ({formatDuration(event.duration)})
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
