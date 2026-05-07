'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Video, Square, Download, Trash2, Clock, MapPin } from 'lucide-react'
import { toast } from 'sonner'
import { screenRecorder, ScreenRecorder } from '@/lib/screen-recorder'

interface Recording {
  id: string
  startTime: number
  duration: number
  userRole: string
  paths: string[]
  timestamp: string
}

export default function DemoPage() {
  const router = useRouter()
  const [isRecording, setIsRecording] = useState(false)
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [isNavigating, setIsNavigating] = useState(false)
  const navigationTimeout = useRef<NodeJS.Timeout>()

  const demoFlows = {
    student: [
      '/dashboard',
      '/opportunities',
      '/opportunities/1',
      '/applications',
      '/profile',
      '/chat',
    ],
    employer: [
      '/employer/dashboard',
      '/employer/opportunities',
      '/employer/applications',
      '/employer/analytics',
      '/employer/profile',
    ],
    public: [
      '/',
      '/login',
      '/register',
    ],
  }

  const loadRecordings = () => {
    const stored = ScreenRecorder.getRecordings()
    setRecordings(stored)
  }

  const startRecording = async (flowType: 'student' | 'employer' | 'public') => {
    try {
      const success = await screenRecorder.startRecording(flowType)
      if (!success) {
        toast.error('Failed to start recording')
        return
      }

      setIsRecording(true)
      toast.success('Recording started - Share your screen in the dialog')

      // Start automated navigation after a short delay
      setTimeout(() => {
        navigateFlow(flowType)
      }, 2000)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Recording failed')
    }
  }

  const navigateFlow = async (flowType: 'student' | 'employer' | 'public') => {
    const flow = demoFlows[flowType]
    setIsNavigating(true)

    // Navigate through each page with delay
    for (let i = 0; i < flow.length; i++) {
      await new Promise((resolve) => {
        navigationTimeout.current = setTimeout(() => {
          screenRecorder.trackNavigation(flow[i])
          router.push(flow[i])
          resolve(null)
        }, 3000) // 3 seconds per page
      })
    }

    setIsNavigating(false)

    // Stop recording after navigation completes
    await new Promise((resolve) => {
      navigationTimeout.current = setTimeout(async () => {
        await screenRecorder.stopRecording()
        setIsRecording(false)
        loadRecordings()
        toast.success('Recording complete! Ready to download.')
        resolve(null)
      }, 2000)
    })
  }

  const stopRecording = async () => {
    if (navigationTimeout.current) {
      clearTimeout(navigationTimeout.current)
    }
    await screenRecorder.stopRecording()
    setIsRecording(false)
    setIsNavigating(false)
    loadRecordings()
    toast.success('Recording stopped')
  }

  const downloadRecording = (recordingId: string) => {
    const recording = recordings.find((r) => r.id === recordingId)
    if (recording) {
      const filename = `AttachmentHub-Demo-${recording.userRole}-${new Date(recording.timestamp).toISOString().split('T')[0]}.mp4`
      screenRecorder.downloadVideo(filename)
      toast.success('Video downloading...')
    }
  }

  const deleteRecording = (recordingId: string) => {
    ScreenRecorder.clearRecording(recordingId)
    loadRecordings()
    toast.success('Recording deleted')
  }

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}m ${secs}s`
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
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Video className="h-8 w-8" />
              Demo Recording
            </h1>
            <p className="text-muted-foreground mt-1">
              Record automated walkthroughs of the platform
            </p>
          </div>
        </div>

        {/* Recording Status */}
        {isRecording && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardContent className="pt-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 bg-red-600 rounded-full animate-pulse" />
                <div>
                  <p className="font-medium text-red-900">
                    {isNavigating ? 'Navigating...' : 'Recording...'}
                  </p>
                  <p className="text-sm text-red-700">
                    {isNavigating
                      ? 'Automatically walking through the app'
                      : 'Waiting for navigation to start'}
                  </p>
                </div>
              </div>
              <Button
                onClick={stopRecording}
                variant="destructive"
                size="sm"
              >
                <Square className="mr-2 h-4 w-4" />
                Stop Recording
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Recording Options */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {Object.entries(demoFlows).map(([type, _]) => (
            <Card key={type}>
              <CardHeader>
                <CardTitle className="capitalize">{type} Demo</CardTitle>
                <CardDescription>
                  {type === 'student'
                    ? 'Record student portal flow'
                    : type === 'employer'
                      ? 'Record employer portal flow'
                      : 'Record public pages'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => startRecording(type as 'student' | 'employer' | 'public')}
                  disabled={isRecording}
                  className="w-full"
                >
                  <Video className="mr-2 h-4 w-4" />
                  Record {type === 'public' ? 'Flow' : 'Portal'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recorded Videos */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Recorded Demos</h2>
          {recordings.length === 0 ? (
            <Card>
              <CardContent className="pt-8 text-center text-muted-foreground">
                <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recordings yet. Start recording a demo above!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {recordings.map((recording) => (
                <Card key={recording.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                          <Video className="h-4 w-4" />
                          {recording.userRole.charAt(0).toUpperCase() + recording.userRole.slice(1)}{' '}
                          Demo Recording
                        </h3>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {new Date(recording.timestamp).toLocaleString()}
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            Duration: {formatDuration(recording.duration)}
                          </p>
                          {recording.paths.length > 0 && (
                            <p className="flex items-center gap-2">
                              <Video className="h-4 w-4" />
                              Pages visited: {recording.paths.length}
                            </p>
                          )}
                        </div>
                        {recording.paths.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {recording.paths.map((path, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {path}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => downloadRecording(recording.id)}
                          size="sm"
                          variant="default"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                        <Button
                          onClick={() => deleteRecording(recording.id)}
                          size="sm"
                          variant="destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">How it works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              ✓ Click a demo type above to start recording
            </p>
            <p>
              ✓ Allow screen sharing when prompted by your browser
            </p>
            <p>
              ✓ The app will automatically navigate through key features
            </p>
            <p>
              ✓ Recording metadata is saved to localStorage for tracking
            </p>
            <p>
              ✓ Download the video file to your computer (MP4 format)
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
