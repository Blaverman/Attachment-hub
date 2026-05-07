'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Building2, 
  Calendar,
  Clock,
  Star,
  FileText,
  Video,
  User
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import type { Application } from '@/lib/types'

interface ApplicationCardProps {
  application: Application
  variant?: 'student' | 'employer'
  viewType?: 'student' | 'employer'
  onStatusChange?: (status: string) => void
}

const statusConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  pending: { label: 'Pending Review', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  reviewed: { label: 'Under Review', color: 'text-blue-700', bgColor: 'bg-blue-100' },
  shortlisted: { label: 'Shortlisted', color: 'text-purple-700', bgColor: 'bg-purple-100' },
  interview_scheduled: { label: 'Interview Scheduled', color: 'text-indigo-700', bgColor: 'bg-indigo-100' },
  interviewed: { label: 'Interviewed', color: 'text-cyan-700', bgColor: 'bg-cyan-100' },
  selected: { label: 'Selected', color: 'text-green-700', bgColor: 'bg-green-100' },
  waitlisted: { label: 'Waitlisted', color: 'text-orange-700', bgColor: 'bg-orange-100' },
  rejected: { label: 'Not Selected', color: 'text-red-700', bgColor: 'bg-red-100' },
  withdrawn: { label: 'Withdrawn', color: 'text-gray-700', bgColor: 'bg-gray-100' },
}

export function ApplicationCard({
  application,
  variant,
  viewType = 'student',
  onStatusChange,
}: ApplicationCardProps) {
  const effectiveVariant = variant || viewType
  const status = statusConfig[application.status] || statusConfig.pending

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {effectiveVariant === 'student' ? (
              <>
                <Link 
                  href={`/applications/${application.id}`}
                  className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                >
                  {application.opportunity?.title || 'Opportunity'}
                </Link>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                  <Building2 className="h-4 w-4" />
                  <span>{application.opportunity?.employer?.companyName || 'Company'}</span>
                </div>
              </>
            ) : (
              <>
                <Link 
                  href={`/employer/applications/${application.id}`}
                  className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                >
                  {application.student?.firstName} {application.student?.lastName}
                </Link>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                  <User className="h-4 w-4" />
                  <span>{application.student?.university || 'University'}</span>
                </div>
              </>
            )}
          </div>
          <Badge className={`${status.bgColor} ${status.color} border-0`}>
            {status.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        {/* Match Score */}
        {application.matchScore !== undefined && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Star className="h-4 w-4" />
                Match Score
              </span>
              <span className="text-sm font-medium">{Math.round(application.matchScore * 100)}%</span>
            </div>
            <Progress value={application.matchScore * 100} className="h-2" />
          </div>
        )}

        {/* Student Info (for employer view) */}
        {effectiveVariant === 'employer' && application.student && (
          <div className="flex flex-wrap gap-3 text-sm mb-4">
            {application.student.gpa && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>GPA: {application.student.gpa}</span>
              </div>
            )}
          </div>
        )}

        {/* Interview Info */}
        {application.interviewDate && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted mb-4">
            <Video className="h-4 w-4 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">Interview Scheduled</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(application.interviewDate), 'PPP p')}
                {application.interviewType && ` - ${application.interviewType.replace('_', ' ')}`}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Applied {formatDistanceToNow(new Date(application.createdAt))} ago</span>
          </div>

          <div className="flex items-center gap-2">
            {effectiveVariant === 'employer' && onStatusChange && (
              <>
                {application.status === 'pending' && (
                  <Button size="sm" variant="outline" onClick={() => onStatusChange('shortlisted')}>
                    Shortlist
                  </Button>
                )}
                {(application.status === 'shortlisted' || application.status === 'reviewed') && (
                  <Button size="sm" onClick={() => onStatusChange('interview_scheduled')}>
                    Schedule Interview
                  </Button>
                )}
              </>
            )}
            <Link href={effectiveVariant === 'student' ? `/applications/${application.id}` : `/employer/applications/${application.id}`}>
              <Button variant="ghost" size="sm">View Details</Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
