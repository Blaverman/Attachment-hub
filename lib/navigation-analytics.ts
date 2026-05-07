// Global navigation analytics tracker
export interface NavigationEvent {
  id: string
  path: string
  timestamp: string
  timestamp_ms: number
  userRole?: string
  duration?: number // time spent on page
  referrer?: string
  sessionId: string
}

export interface NavigationSession {
  id: string
  startTime: string
  startTime_ms: number
  endTime?: string
  endTime_ms?: number
  userRole?: string
  totalPages: number
  events: NavigationEvent[]
  duration?: number // total session duration
}

export class NavigationAnalytics {
  private currentSessionId: string = this.generateSessionId()
  private navigationHistory: NavigationEvent[] = []
  private currentPath: string = ''
  private pageEnteredTime: number = Date.now()
  private isTrackingEnabled: boolean = true

  constructor() {
    this.initializeSession()
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private initializeSession(): void {
    const sessions = this.getSessions()
    const newSession: NavigationSession = {
      id: this.currentSessionId,
      startTime: new Date().toISOString(),
      startTime_ms: Date.now(),
      totalPages: 0,
      events: [],
    }
    sessions.push(newSession)
    localStorage.setItem('navigation_sessions', JSON.stringify(sessions))
  }

  trackNavigation(path: string, userRole?: string): void {
    if (!this.isTrackingEnabled) return

    const now = Date.now()

    // Save previous page duration if not first page
    if (this.currentPath) {
      const duration = now - this.pageEnteredTime
      this.updateLastEventDuration(duration)
    }

    const event: NavigationEvent = {
      id: `nav_${now}_${Math.random().toString(36).substr(2, 9)}`,
      path,
      timestamp: new Date().toISOString(),
      timestamp_ms: now,
      userRole,
      referrer: this.currentPath || undefined,
      sessionId: this.currentSessionId,
    }

    this.navigationHistory.push(event)
    this.currentPath = path
    this.pageEnteredTime = now

    // Update session
    this.updateSession(event)

    // Auto-save to localStorage
    this.saveNavigationEvent(event)
  }

  endSession(): void {
    const now = Date.now()
    const duration = now - this.pageEnteredTime

    // Update last event duration
    if (this.navigationHistory.length > 0) {
      this.updateLastEventDuration(duration)
    }

    // Mark session as ended
    const sessions = this.getSessions()
    const sessionIndex = sessions.findIndex((s) => s.id === this.currentSessionId)

    if (sessionIndex !== -1) {
      sessions[sessionIndex].endTime = new Date().toISOString()
      sessions[sessionIndex].endTime_ms = now
      sessions[sessionIndex].duration = now - sessions[sessionIndex].startTime_ms
      localStorage.setItem('navigation_sessions', JSON.stringify(sessions))
    }
  }

  private updateLastEventDuration(duration: number): void {
    if (this.navigationHistory.length === 0) return
    const lastEvent = this.navigationHistory[this.navigationHistory.length - 1]
    lastEvent.duration = duration
  }

  private updateSession(event: NavigationEvent): void {
    const sessions = this.getSessions()
    const sessionIndex = sessions.findIndex((s) => s.id === this.currentSessionId)

    if (sessionIndex !== -1) {
      sessions[sessionIndex].events.push({
        ...event,
      })
      sessions[sessionIndex].totalPages = sessions[sessionIndex].events.length
      if (event.userRole) {
        sessions[sessionIndex].userRole = event.userRole
      }
      localStorage.setItem('navigation_sessions', JSON.stringify(sessions))
    }
  }

  private saveNavigationEvent(event: NavigationEvent): void {
    const events = this.getNavigationEvents()
    events.push(event)

    // Limit stored events to last 1000 to avoid localStorage bloat
    if (events.length > 1000) {
      events.splice(0, events.length - 1000)
    }

    localStorage.setItem('navigation_events', JSON.stringify(events))
  }

  getNavigationEvents(): NavigationEvent[] {
    try {
      const data = localStorage.getItem('navigation_events')
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  getSessions(): NavigationSession[] {
    try {
      const data = localStorage.getItem('navigation_sessions')
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  getCurrentSession(): NavigationSession | undefined {
    const sessions = this.getSessions()
    return sessions.find((s) => s.id === this.currentSessionId)
  }

  getSessionAnalytics(sessionId: string): {
    totalPages: number
    totalDuration: number
    averageTimePerPage: number
    mostVisited: string
    paths: string[]
  } | null {
    const sessions = this.getSessions()
    const session = sessions.find((s) => s.id === sessionId)

    if (!session) return null

    const paths = session.events.map((e) => e.path)
    const mostVisited = this.findMostFrequent(paths)
    const totalDuration = session.duration || 0
    const averageTimePerPage = session.totalPages > 0 ? totalDuration / session.totalPages : 0

    return {
      totalPages: session.totalPages,
      totalDuration,
      averageTimePerPage,
      mostVisited,
      paths,
    }
  }

  getProjectAnalytics(): {
    totalSessions: number
    totalNavigations: number
    totalDuration: number
    averageSessionDuration: number
    mostVisitedPaths: Array<{ path: string; count: number }>
    userRoles: { [role: string]: number }
  } {
    const sessions = this.getSessions()
    const events = this.getNavigationEvents()

    const totalDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0)
    const averageSessionDuration =
      sessions.length > 0 ? totalDuration / sessions.length : 0

    // Count path visits
    const pathCounts: { [path: string]: number } = {}
    events.forEach((event) => {
      pathCounts[event.path] = (pathCounts[event.path] || 0) + 1
    })

    const mostVisitedPaths = Object.entries(pathCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Count user roles
    const userRoles: { [role: string]: number } = {}
    sessions.forEach((session) => {
      if (session.userRole) {
        userRoles[session.userRole] = (userRoles[session.userRole] || 0) + 1
      }
    })

    return {
      totalSessions: sessions.length,
      totalNavigations: events.length,
      totalDuration,
      averageSessionDuration,
      mostVisitedPaths,
      userRoles,
    }
  }

  exportAnalyticsAsJSON(): string {
    return JSON.stringify(
      {
        sessions: this.getSessions(),
        events: this.getNavigationEvents(),
        analytics: this.getProjectAnalytics(),
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    )
  }

  downloadAnalyticsReport(): void {
    const json = this.exportAnalyticsAsJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `navigation-analytics-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  clearAnalytics(): void {
    localStorage.removeItem('navigation_events')
    localStorage.removeItem('navigation_sessions')
    this.navigationHistory = []
    this.currentPath = ''
    this.currentSessionId = this.generateSessionId()
    this.initializeSession()
  }

  private findMostFrequent(arr: string[]): string {
    const counts: { [key: string]: number } = {}
    arr.forEach((item) => {
      counts[item] = (counts[item] || 0) + 1
    })
    return Object.keys(counts).reduce((a, b) => (counts[a] > counts[b] ? a : b), '')
  }

  setTrackingEnabled(enabled: boolean): void {
    this.isTrackingEnabled = enabled
  }

  isTrackingActive(): boolean {
    return this.isTrackingEnabled
  }
}

export const navigationAnalytics = new NavigationAnalytics()
