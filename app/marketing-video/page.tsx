'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Briefcase,
  Users,
  Zap,
  BarChart3,
  CheckCircle,
  Star,
  ArrowRight,
  Play,
  Square,
  Download,
} from 'lucide-react'
import { toast } from 'sonner'
import { marketingVideoRecorder, MarketingVideo } from '@/lib/marketing-video-recorder'

export default function MarketingVideoPage() {
  const [isRecording, setIsRecording] = useState(false)
  const [videos, setVideos] = useState<MarketingVideo[]>([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const slides = [
    {
      title: 'Attachment Hub',
      subtitle: 'Connect Students with Opportunities',
      description:
        'The AI-powered internship and attachment platform designed to bridge the gap between talented students and innovative employers.',
      icon: Briefcase,
    },
    {
      title: 'Smart Matching',
      subtitle: 'Find the Perfect Fit',
      description:
        'Our advanced AI algorithm matches students with opportunities based on skills, interests, and career goals. Discover roles tailored just for you.',
      icon: Zap,
    },
    {
      title: 'For Students',
      subtitle: 'Launch Your Career',
      description:
        'Browse thousands of internship opportunities, apply instantly, track your applications, and connect with mentors through our Career Chat feature.',
      icon: Users,
    },
    {
      title: 'For Employers',
      subtitle: 'Find Top Talent',
      description:
        'Post opportunities, review qualified applications, track analytics, and build relationships with the next generation of professionals.',
      icon: BarChart3,
    },
    {
      title: 'Key Features',
      subtitle: 'Everything You Need',
      description: 'Advanced search, real-time notifications, portfolio showcasing, analytics dashboard, and secure messaging.',
      features: true,
    },
    {
      title: 'Join Thousands',
      subtitle: 'Start Your Journey Today',
      description: 'Join thousands of students and employers already using Attachment Hub to build their future.',
      cta: true,
    },
  ]

  useEffect(() => {
    loadVideos()
  }, [])

  useEffect(() => {
    if (isRecording && currentSlide < slides.length - 1) {
      const timer = setTimeout(() => {
        setCurrentSlide((prev) => prev + 1)
      }, 4000) // 4 seconds per slide
      return () => clearTimeout(timer)
    } else if (isRecording && currentSlide === slides.length - 1) {
      const timer = setTimeout(() => {
        stopRecording()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [isRecording, currentSlide])

  const loadVideos = () => {
    const stored = marketingVideoRecorder.getMarketingVideos()
    setVideos(stored)
  }

  const startRecording = async () => {
    try {
      const success = await marketingVideoRecorder.startRecording()
      if (!success) {
        toast.error('Failed to start recording')
        return
      }
      setIsRecording(true)
      setCurrentSlide(0)
      toast.success('Recording started - Share your screen in the dialog')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Recording failed')
    }
  }

  const stopRecording = async () => {
    try {
      setIsRecording(false)
      const blob = await marketingVideoRecorder.stopRecording()

      if (blob) {
        const video = marketingVideoRecorder.saveMarketingVideo(
          blob,
          'Attachment Hub Marketing Video',
          'Promotional video showcasing Attachment Hub features and benefits',
        )

        // Auto-download
        const filename = `AttachmentHub-Marketing-${new Date().toISOString().split('T')[0]}.mp4`
        marketingVideoRecorder.downloadVideo(blob, filename)

        loadVideos()
        toast.success('Video recorded and saved! Download started.')
        setCurrentSlide(0)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to stop recording')
    }
  }

  const downloadVideo = (videoId: string) => {
    const video = videos.find((v) => v.id === videoId)
    if (video) {
      // In a real app, you'd fetch the blob from storage
      toast.info('Video is ready for download from your browser history')
    }
  }

  const deleteVideo = (videoId: string) => {
    marketingVideoRecorder.deleteMarketingVideo(videoId)
    loadVideos()
    toast.success('Video deleted')
  }

  const currentSlideData = slides[currentSlide]
  const SlideIcon = currentSlideData.icon

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}m ${secs}s`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 to-background">
      {/* Recording Controls */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Marketing Video</h1>
          <div className="flex gap-2">
            {!isRecording ? (
              <Button onClick={startRecording} size="lg" className="gap-2">
                <Play className="h-4 w-4" />
                Record Marketing Video
              </Button>
            ) : (
              <Button onClick={stopRecording} size="lg" variant="destructive" className="gap-2 animate-pulse">
                <Square className="h-4 w-4" />
                Stop Recording ({currentSlide + 1}/{slides.length})
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Presentation Slides */}
        <div className="mb-12">
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border-2 border-primary/20 p-12 min-h-[500px] flex flex-col justify-center items-center text-center">
            {SlideIcon && <SlideIcon className="h-24 w-24 mx-auto mb-6 text-primary" />}

            <h2 className="text-5xl font-bold mb-4">{currentSlideData.title}</h2>
            <h3 className="text-2xl text-primary mb-6">{currentSlideData.subtitle}</h3>

            {currentSlideData.features ? (
              <div className="grid md:grid-cols-2 gap-4 max-w-2xl mt-8">
                {[
                  'AI-Powered Matching',
                  'Real-Time Analytics',
                  'Secure Messaging',
                  'Portfolio Builder',
                  'Application Tracking',
                  'Career Mentorship',
                ].map((feature) => (
                  <div key={feature} className="flex items-center gap-2 bg-white/50 dark:bg-slate-900/50 p-3 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            ) : currentSlideData.cta ? (
              <div className="flex gap-4 mt-8">
                <Button size="lg" className="gap-2">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline">
                  Learn More
                </Button>
              </div>
            ) : (
              <p className="text-xl text-muted-foreground max-w-2xl mb-8">{currentSlideData.description}</p>
            )}

            <div className="mt-12 flex gap-2">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentSlide ? 'w-8 bg-primary' : 'w-2 bg-primary/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Saved Videos */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold mb-6">Recorded Videos</h2>

          {videos.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  No videos recorded yet. Start recording above to create your first marketing video!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {videos.map((video) => (
                <Card key={video.id} className="overflow-hidden">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                          <Star className="h-5 w-5 text-yellow-500" />
                          {video.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-3">{video.description}</p>
                        <div className="grid sm:grid-cols-3 gap-3 text-sm">
                          <p>
                            <span className="font-medium">Date:</span>{' '}
                            {new Date(video.timestamp).toLocaleString()}
                          </p>
                          <p>
                            <span className="font-medium">Duration:</span> {formatDuration(video.duration)}
                          </p>
                          <p>
                            <span className="font-medium">Size:</span> {formatFileSize(video.size)}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => downloadVideo(video.id)}
                          size="sm"
                          className="gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                        <Button
                          onClick={() => deleteVideo(video.id)}
                          size="sm"
                          variant="destructive"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <Card className="mt-12 bg-blue-50 dark:bg-blue-950 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-3 text-blue-900 dark:text-blue-100">Recording Tips</h3>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>✓ Choose a quiet environment for better audio quality</li>
              <li>✓ Ensure good lighting and screen visibility</li>
              <li>✓ Record at full screen for best results</li>
              <li>✓ Each slide displays for 4 seconds automatically</li>
              <li>✓ Video metadata is saved to localStorage</li>
              <li>✓ Videos are downloaded as MP4 files</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
