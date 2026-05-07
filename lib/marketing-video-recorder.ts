// Marketing video recorder with voiceover support
export interface MarketingVideo {
  id: string
  title: string
  description: string
  duration: number
  timestamp: string
  size: number
  format: 'mp4' | 'webm'
}

export class MarketingVideoRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private recordedChunks: Blob[] = []
  private isRecording = false
  private startTime: number = 0
  private audioContext: AudioContext | null = null
  private audioStream: MediaStream | null = null

  async startRecording(): Promise<boolean> {
    try {
      // Get display stream for screen recording
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
          displaySurface: 'monitor',
        },
        audio: false,
      } as any)

      // Try to get audio stream (optional)
      let audioTrack: MediaStreamAudioTrack | null = null
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        })
        audioTrack = audioStream.getAudioTracks()[0]
      } catch (error) {
        console.log('Audio not available, recording video only')
      }

      // Combine video and audio streams
      const combinedStream = new MediaStream()
      displayStream.getVideoTracks().forEach((track) => {
        combinedStream.addTrack(track)
      })
      if (audioTrack) {
        combinedStream.addTrack(audioTrack)
      }

      // Create media recorder
      const mimeType = this.getSupportedMimeType()
      this.mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 5000000, // 5 Mbps for better quality
      })

      this.recordedChunks = []
      this.startTime = Date.now()
      this.isRecording = true

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data)
        }
      }

      this.mediaRecorder.start()
      return true
    } catch (error) {
      console.error('Error starting recording:', error)
      return false
    }
  }

  stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(null)
        return
      }

      this.mediaRecorder.onstop = () => {
        this.isRecording = false
        const blob = new Blob(this.recordedChunks, {
          type: 'video/mp4',
        })
        resolve(blob)
      }

      this.mediaRecorder.stop()
      this.mediaRecorder.stream.getTracks().forEach((track) => track.stop())
    })
  }

  downloadVideo(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  saveMarketingVideo(
    blob: Blob,
    title: string,
    description: string,
  ): MarketingVideo {
    const duration = Date.now() - this.startTime
    const video: MarketingVideo = {
      id: `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      duration,
      timestamp: new Date().toISOString(),
      size: blob.size,
      format: 'mp4',
    }

    // Save to localStorage
    const videos = this.getMarketingVideos()
    videos.push(video)
    localStorage.setItem('marketing_videos', JSON.stringify(videos))

    return video
  }

  getMarketingVideos(): MarketingVideo[] {
    try {
      const data = localStorage.getItem('marketing_videos')
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  deleteMarketingVideo(videoId: string): void {
    const videos = this.getMarketingVideos()
    const filtered = videos.filter((v) => v.id !== videoId)
    localStorage.setItem('marketing_videos', JSON.stringify(filtered))
  }

  private getSupportedMimeType(): string {
    const types = [
      'video/mp4;codecs=h264',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ]

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type
      }
    }

    return 'video/webm'
  }

  isRecordingActive(): boolean {
    return this.isRecording
  }
}

export const marketingVideoRecorder = new MarketingVideoRecorder()
