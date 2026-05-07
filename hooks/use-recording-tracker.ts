import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { screenRecorder } from '@/lib/screen-recorder'
import { navigationAnalytics } from '@/lib/navigation-analytics'
import { useAuth } from '@/components/auth-provider'

export function useRecordingTracker() {
  const pathname = usePathname()
  const { user } = useAuth()

  useEffect(() => {
    // Track navigation when pathname changes
    if (screenRecorder.isRecordingActive()) {
      screenRecorder.trackNavigation(pathname)
    }

    // Track all navigations for analytics
    navigationAnalytics.trackNavigation(pathname, user?.role)
  }, [pathname, user?.role])
}

