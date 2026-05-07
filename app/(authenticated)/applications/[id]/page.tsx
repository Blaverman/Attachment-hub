'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  ArrowLeft,
  Loader2,
  Building2,
  Calendar,
  MapPin,
  Star,
  Video,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import type { Application } from '@/lib/types'

const statusConfig: Record<string, { 
  label: string
  color: string
  bgColor: string
  icon: React.ComponentType<{ className?: string }>
  description: string 
}> = {
  pending: { 
    label: 'Pending Review', 
    color: 'text-yellow-700', 
    bgColor: 'bg-yellow-100',
    icon: Clock,
    description: 'Your application is waiting to be reviewed by the employer.'
  },
  reviewed: { 
    label: 'Under Review', 
    color: 'text-blue-700', 
    bgColor: 'bg-blue-100',
    icon: FileText,
    description: 'The employer is reviewing your application.'
  },
  shortlisted: { 
    label: 'Shortlisted', 
    color: 'text-purple-700', 
    bgColor: 'bg-purple-100',
    icon: Star,
    description: 'Congratulations! You have been shortlisted for this position.'
  },
  interview_scheduled: { 
    label: 'Interview Scheduled', 
    color: 'text-indigo-700', 
    bgColor: 'bg-indigo-100',
    icon: Video,
    description: 'An interview has been scheduled. Please check the details below.'
  },
  interviewed: { 
    label: 'Interviewed', 
    color: 'text-cyan-700', 
    bgColor: 'bg-cyan-100',
    icon: CheckCircle,
    description: 'You have completed the interview. Awaiting decision.'
  },
  selected: { 
    label: 'Selected', 
    color: 'text-green-700', 
    bgColor: 'bg-green-100',
    icon: CheckCircle,
    description: 'Congratulations! You have been selected for this position!'
  },
  waitlisted: { 
    label: 'Waitlisted', 
    color: 'text-orange-700', 
    bgColor: 'bg-orange-100',
    icon: AlertCircle,
    description: 'You are on the waitlist. We will notify you if a position opens up.'
  },
  rejected: { 
    label: 'Not Selected', 
    color: 'text-red-700', 
    bgColor: 'bg-red-100',
    icon: XCircle,
    description: 'Unfortunately, your application was not selected. Keep applying!'
  },
  withdrawn: { 
    label: 'Withdrawn', 
    color: 'text-gray-700', 
    bgColor: 'bg-gray-100',
    icon: XCircle,
    description: 'You have withdrawn this application.'
  },
}

export default function StudentApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const res = await fetch(`/api/applications/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setApplication(data.application)
        } else {
          router.push('/applications')
        }
      } catch {
        router.push('/applications')
      } finally {
        setLoading(false)
      }
    }

    fetchApplication()
  }, [params.id, router])

  const handleWithdraw = async () => {
    if (!confirm('Are you sure you want to withdraw this application? This cannot be undone.')) {
      return
    }

    setWithdrawing(true)
    try {
      const res = await fetch(`/api/applications/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'withdrawn' }),
      })

      if (res.ok) {
        toast.success('Application withdrawn')
        router.push('/applications')
      } else {
        throw new Error('Failed to withdraw')
      }
    } catch {
      toast.error('Failed to withdraw application')
    } finally {
      setWithdrawing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!application) return null

  const status = statusConfig[application.status] || statusConfig.pending
  const StatusIcon = status.icon

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 gap-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </Button>

      {/* Status Banner */}
      <Card className={`mb-6 border-2 ${status.bgColor.replace('bg-', 'border-').replace('100', '200')}`}>
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <div className={`h-12 w-12 rounded-full ${status.bgColor} flex items-center justify-center`}>
              <StatusIcon className={`h-6 w-6 ${status.color}`} />
            </div>
            <div className="flex-1">
              <Badge className={`${status.bgColor} ${status.color} border-0 mb-1`}>
                {status.label}
              </Badge>
              <p className="text-sm text-muted-foreground">{status.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Opportunity Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <CardTitle>{application.opportunity?.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {application.opportunity?.employer?.companyName}
                  </CardDescription>
                  {(application.opportunity?.city || application.opportunity?.country) && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                      <MapPin className="h-4 w-4" />
                      {[application.opportunity?.city, application.opportunity?.country].filter(Boolean).join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Interview Details */}
          {application.interviewDate && (
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Video className="h-5 w-5 text-primary" />
                  Interview Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Date & Time</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(application.interviewDate), 'PPP p')}
                      </p>
                    </div>
                  </div>
                  {application.interviewType && (
                    <div className="flex items-center gap-3">
                      <Video className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Type</p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {application.interviewType.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {application.interviewLink && (
                  <div className="mt-4">
                    <a
                      href={application.interviewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button className="w-full gap-2">
                        <Video className="h-4 w-4" />
                        Join Interview
                      </Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Cover Letter */}
          {application.coverLetter && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Cover Letter</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {application.coverLetter}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Match Score */}
          {application.matchScore !== undefined && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Match Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <span className="text-4xl font-bold text-primary">
                    {Math.round(application.matchScore * 100)}%
                  </span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Skills</span>
                      <span>{Math.round((application.skillsScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.skillsScore || 0) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>GPA</span>
                      <span>{Math.round((application.gpaScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.gpaScore || 0) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Experience</span>
                      <span>{Math.round((application.experienceScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.experienceScore || 0) * 100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Application Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-medium">Applied</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(application.createdAt))} ago
                    </p>
                  </div>
                </div>
                {application.updatedAt !== application.createdAt && (
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-muted" />
                    <div>
                      <p className="text-sm font-medium">Last Updated</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(application.updatedAt))} ago
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {!['withdrawn', 'rejected', 'selected'].includes(application.status) && (
            <Card>
              <CardContent className="pt-6">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleWithdraw}
                  disabled={withdrawing}
                >
                  {withdrawing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Withdrawing...
                    </>
                  ) : (
                    'Withdraw Application'
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
