// Screen recording utility for demo videos
declare global {
  interface Window {
    mediaRecorder?: MediaRecorder
  }
}

interface RecordingMetadata {
  id: string
  startTime: number
  duration: number
  userRole: string
  paths: string[]
  timestamp: string
}

export class ScreenRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private recordedChunks: Blob[] = []
  private isRecording = false
  private startTime: number = 0
  private recordingId: string = ''
  private navigationPath: string[] = []

  async startRecording(userRole: string = 'guest'): Promise<boolean> {
    try {
      this.recordingId = `recording_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      this.startTime = Date.now()
      this.navigationPath = []
      this.recordedChunks = []

      // Get screen capture stream
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
        },
        audio: false,
      } as any)

      // Create media recorder
      const mimeType = this.getSupportedMimeType()
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType,
      })

      // Collect chunks
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data)
        }
      }

      this.mediaRecorder.start()
      this.isRecording = true

      // Store initial metadata
      this.saveMetadata(userRole)

      return true
    } catch (error) {
      console.error('Error starting recording:', error)
      return false
    }
  }

  stopRecording(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve()
        return
      }

      this.mediaRecorder.onstop = () => {
        this.isRecording = false
        resolve()
      }

      this.mediaRecorder.stop()
      this.mediaRecorder.stream.getTracks().forEach((track) => track.stop())
    })
  }

  downloadVideo(filename: string = 'attachment-hub-demo.mp4'): void {
    if (this.recordedChunks.length === 0) {
      console.error('No recorded data')
      return
    }

    const blob = new Blob(this.recordedChunks, {
      type: 'video/mp4',
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    this.updateMetadata()
  }

  trackNavigation(path: string): void {
    if (this.isRecording) {
      this.navigationPath.push(path)
    }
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

  private saveMetadata(userRole: string): void {
    const metadata: RecordingMetadata = {
      id: this.recordingId,
      startTime: this.startTime,
      duration: 0,
      userRole,
      paths: [],
      timestamp: new Date().toISOString(),
    }

    const recordings = this.getRecordingsFromStorage()
    recordings.push(metadata)

    localStorage.setItem('screen_recordings', JSON.stringify(recordings))
    localStorage.setItem(`recording_${this.recordingId}`, JSON.stringify(metadata))
  }

  private updateMetadata(): void {
    const duration = Date.now() - this.startTime
    const recordings = this.getRecordingsFromStorage()

    const index = recordings.findIndex((r) => r.id === this.recordingId)
    if (index !== -1) {
      recordings[index].duration = duration
      recordings[index].paths = this.navigationPath
      localStorage.setItem('screen_recordings', JSON.stringify(recordings))
      localStorage.setItem(`recording_${this.recordingId}`, JSON.stringify(recordings[index]))
    }
  }

  private getRecordingsFromStorage(): RecordingMetadata[] {
    try {
      const data = localStorage.getItem('screen_recordings')
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  static getRecordings(): RecordingMetadata[] {
    try {
      const data = localStorage.getItem('screen_recordings')
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  static clearRecording(recordingId: string): void {
    const recordings = this.getRecordings()
    const filtered = recordings.filter((r) => r.id !== recordingId)
    localStorage.setItem('screen_recordings', JSON.stringify(filtered))
    localStorage.removeItem(`recording_${recordingId}`)
  }

  isRecordingActive(): boolean {
    return this.isRecording
  }
}

export const screenRecorder = new ScreenRecorder()
