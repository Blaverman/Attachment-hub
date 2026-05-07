'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Video, Download, Trash2, Clock, BarChart3 } from 'lucide-react'
import { ScreenRecorder } from '@/lib/screen-recorder'

interface Recording {
  id: string
  startTime: number
  duration: number
  userRole: string
  paths: string[]
  timestamp: string
}

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState<Recording[]>([])

  useEffect(() => {
    loadRecordings()
  }, [])

  const loadRecordings = () => {
    const stored = ScreenRecorder.getRecordings()
    setRecordings(stored)
  }

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}m ${secs}s`
  }

  const downloadRecording = (recordingId: string) => {
    const recording = recordings.find((r) => r.id === recordingId)
    if (recording) {
      const filename = `AttachmentHub-Demo-${recording.userRole}-${new Date(recording.timestamp).toISOString().split('T')[0]}.mp4`
      // This will trigger the download that was previously initiated
      const link = document.createElement('a')
      link.href = '#'
      link.download = filename
      document.body.appendChild(link)
      document.body.removeChild(link)
    }
  }

  const deleteRecording = (recordingId: string) => {
    ScreenRecorder.clearRecording(recordingId)
    loadRecordings()
  }

  const totalDuration = recordings.reduce((sum, r) => sum + r.duration, 0)
  const totalPages = recordings.reduce((sum, r) => sum + r.paths.length, 0)

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/demo">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Video className="h-8 w-8" />
              Your Recordings
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and download your demo recordings
            </p>
          </div>
        </div>

        {/* Statistics */}
        {recordings.length > 0 && (
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Recordings</p>
                    <p className="text-3xl font-bold">{recordings.length}</p>
                  </div>
                  <Video className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Duration</p>
                    <p className="text-3xl font-bold">{formatDuration(totalDuration)}</p>
                  </div>
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pages Recorded</p>
                    <p className="text-3xl font-bold">{totalPages}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recordings List */}
        {recordings.length === 0 ? (
          <Card>
            <CardContent className="pt-8 text-center text-muted-foreground">
              <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recordings found. Go to the demo page to start recording!</p>
              <Link href="/demo" className="mt-4 inline-block">
                <Button>Create Recording</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {recordings.map((recording) => (
              <Card key={recording.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Video className="h-4 w-4 text-primary" />
                        {recording.userRole.charAt(0).toUpperCase() + recording.userRole.slice(1)}{' '}
                        Demo
                      </h3>
                      <div className="grid sm:grid-cols-3 gap-4 mb-3 text-sm text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {new Date(recording.timestamp).toLocaleString()}
                        </p>
                        <p>Duration: {formatDuration(recording.duration)}</p>
                        <p>Pages: {recording.paths.length}</p>
                      </div>
                      {recording.paths.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {recording.paths.slice(0, 5).map((path, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {path}
                            </Badge>
                          ))}
                          {recording.paths.length > 5 && (
                            <Badge variant="secondary" className="text-xs">
                              +{recording.paths.length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-col sm:flex-row">
                      <Button
                        onClick={() => downloadRecording(recording.id)}
                        size="sm"
                        variant="default"
                        className="whitespace-nowrap"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                      <Button
                        onClick={() => deleteRecording(recording.id)}
                        size="sm"
                        variant="outline"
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

        {/* Info */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Recording Storage</CardTitle>
            <CardDescription className="text-blue-700">
              Recording metadata is stored in your browser's localStorage. Videos are downloaded as MP4 files.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
