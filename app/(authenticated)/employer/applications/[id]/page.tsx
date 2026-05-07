'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  ArrowLeft,
  Loader2,
  User,
  GraduationCap,
  Star,
  FileText,
  Calendar,
  ExternalLink,
  CheckCircle,
  XCircle,
  Video
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import type { Application } from '@/lib/types'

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

export default function EmployerApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [notes, setNotes] = useState('')
  const [interviewDate, setInterviewDate] = useState('')
  const [interviewTime, setInterviewTime] = useState('')
  const [interviewType, setInterviewType] = useState('video')
  const [interviewLink, setInterviewLink] = useState('')
  const [showInterviewDialog, setShowInterviewDialog] = useState(false)

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const res = await fetch(`/api/applications/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setApplication(data.application)
          setNotes(data.application.employerNotes || '')
        } else {
          router.push('/employer/applications')
        }
      } catch {
        router.push('/employer/applications')
      } finally {
        setLoading(false)
      }
    }

    fetchApplication()
  }, [params.id, router])

  const updateStatus = async (newStatus: string, additionalData: Record<string, unknown> = {}) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/applications/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, employerNotes: notes, ...additionalData }),
      })

      if (res.ok) {
        toast.success(`Application ${newStatus === 'selected' ? 'approved' : newStatus}`)
        setApplication(prev => prev ? { ...prev, status: newStatus } : null)
        setShowInterviewDialog(false)
      } else {
        throw new Error('Failed to update')
      }
    } catch {
      toast.error('Failed to update application')
    } finally {
      setUpdating(false)
    }
  }

  const scheduleInterview = () => {
    if (!interviewDate || !interviewTime) {
      toast.error('Please select date and time')
      return
    }

    const dateTime = new Date(`${interviewDate}T${interviewTime}`)
    updateStatus('interview_scheduled', {
      interviewDate: dateTime.toISOString(),
      interviewType,
      interviewLink,
    })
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
  const student = application.student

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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Candidate Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                    <User className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">
                      {student?.firstName} {student?.lastName}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {student?.email}
                    </CardDescription>
                    {student?.university && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <GraduationCap className="h-4 w-4" />
                        {student.university}
                      </div>
                    )}
                  </div>
                </div>
                <Badge className={`${status.bgColor} ${status.color} border-0`}>
                  {status.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {student?.gpa && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                    <Star className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">GPA</p>
                      <p className="text-lg font-bold">{student.gpa}</p>
                    </div>
                  </div>
                )}
                {application.matchScore !== undefined && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                    <Star className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Match Score</p>
                      <p className="text-lg font-bold">{Math.round(application.matchScore * 100)}%</p>
                    </div>
                  </div>
                )}
              </div>

              {student?.skills && student.skills.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {student.skills.map((skill: string) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {student?.resumeUrl && (
                <div className="mt-4">
                  <a href={student.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="gap-2">
                      <FileText className="h-4 w-4" />
                      View Resume
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cover Letter */}
          {application.coverLetter && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cover Letter</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {application.coverLetter}
                </p>
              </CardContent>
            </Card>
          )}

          {/* CV Download */}
          {application.cvUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Curriculum Vitae</CardTitle>
              </CardHeader>
              <CardContent>
                <a href={application.cvUrl} target="_blank" rel="noopener noreferrer" download>
                  <Button className="gap-2">
                    <FileText className="h-4 w-4" />
                    Download CV
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          )}

          {/* Match Score Breakdown */}
          {application.matchScore !== undefined && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Match Score Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Skills Match (40%)</span>
                      <span className="font-medium">{Math.round((application.skillsScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.skillsScore || 0) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>GPA Score (30%)</span>
                      <span className="font-medium">{Math.round((application.gpaScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.gpaScore || 0) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Experience (10%)</span>
                      <span className="font-medium">{Math.round((application.experienceScore || 0) * 100)}%</span>
                    </div>
                    <Progress value={(application.experienceScore || 0) * 100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Internal Notes</CardTitle>
              <CardDescription>Only visible to your team</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add notes about this candidate..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
              <Button 
                className="mt-3" 
                variant="outline"
                onClick={() => updateStatus(application.status as any)}
                disabled={updating}
              >
                {updating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Save Notes
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {application.status === 'pending' && (
                <>
                  <Button 
                    className="w-full" 
                    onClick={() => updateStatus('shortlisted')}
                    disabled={updating}
                  >
                    <Star className="mr-2 h-4 w-4" />
                    Shortlist
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => updateStatus('reviewed')}
                    disabled={updating}
                  >
                    Mark as Reviewed
                  </Button>
                </>
              )}

              {['reviewed', 'shortlisted'].includes(application.status) && (
                <>
                  <Dialog open={showInterviewDialog} onOpenChange={setShowInterviewDialog}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule Interview
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Schedule Interview</DialogTitle>
                        <DialogDescription>
                          Set up an interview with {student?.firstName} {student?.lastName}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Date</Label>
                            <Input
                              type="date"
                              value={interviewDate}
                              onChange={(e) => setInterviewDate(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Time</Label>
                            <Input
                              type="time"
                              value={interviewTime}
                              onChange={(e) => setInterviewTime(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Interview Type</Label>
                          <Select value={interviewType} onValueChange={setInterviewType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="video">Video Call</SelectItem>
                              <SelectItem value="phone">Phone Call</SelectItem>
                              <SelectItem value="in_person">In Person</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Meeting Link (optional)</Label>
                          <Input
                            placeholder="https://zoom.us/..."
                            value={interviewLink}
                            onChange={(e) => setInterviewLink(e.target.value)}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowInterviewDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={scheduleInterview} disabled={updating}>
                          {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Schedule
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  {application.status === 'shortlisted' && (
                    <Button 
                      variant="outline" 
                      className="w-full text-destructive hover:text-destructive"
                      onClick={() => updateStatus('rejected')}
                      disabled={updating}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                  )}
                </>
              )}

              {application.status === 'interview_scheduled' && (
                <>
                  <Button 
                    className="w-full"
                    onClick={() => updateStatus('interviewed')}
                    disabled={updating}
                  >
                    <Video className="mr-2 h-4 w-4" />
                    Mark Interviewed
                  </Button>
                </>
              )}

              {application.status === 'interviewed' && (
                <>
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={() => updateStatus('selected')}
                    disabled={updating}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Select Candidate
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => updateStatus('waitlisted')}
                    disabled={updating}
                  >
                    Add to Waitlist
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full text-destructive hover:text-destructive"
                    onClick={() => updateStatus('rejected')}
                    disabled={updating}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-medium">Applied</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(application.createdAt), 'PPP')}
                    </p>
                  </div>
                </div>
                {application.interviewDate && (
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-medium">Interview</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(application.interviewDate), 'PPP p')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
