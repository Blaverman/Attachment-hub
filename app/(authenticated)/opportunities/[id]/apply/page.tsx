'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  Loader2,
  CheckCircle,
  Building2,
  Send,
  FileUp,
  X
} from 'lucide-react'
import { toast } from 'sonner'
import type { Opportunity } from '@/lib/types'

export default function ApplyPage() {
  const params = useParams()
  const router = useRouter()
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [autoApproved, setAutoApproved] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [cvFileName, setCvFileName] = useState('')

  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        const res = await fetch(`/api/opportunities/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          if (data.hasApplied) {
            toast.info('You have already applied to this opportunity')
            router.push(`/opportunities/${params.id}`)
            return
          }
          setOpportunity(data.opportunity)
        } else {
          router.push('/opportunities')
        }
      } catch {
        router.push('/opportunities')
      } finally {
        setLoading(false)
      }
    }

    fetchOpportunity()
  }, [params.id, router])

  const handleCvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a PDF or Word document (DOC/DOCX)')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB')
        return
      }

      setCvFile(file)
      setCvFileName(file.name)
    }
  }

  const handleRemoveCv = () => {
    setCvFile(null)
    setCvFileName('')
    const input = document.getElementById('cvUpload') as HTMLInputElement
    if (input) input.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      let cvUrl: string | undefined = undefined

      // Upload CV if provided
      if (cvFile) {
        const formData = new FormData()
        formData.append('file', cvFile)

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!uploadRes.ok) {
          const uploadData = await uploadRes.json()
          throw new Error(uploadData.error || 'Failed to upload CV')
        }

        const uploadData = await uploadRes.json()
        cvUrl = uploadData.url
      }

      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunityId: params.id,
          coverLetter,
          cvUrl,
          additionalDocuments: [],
          answers: {},
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application')
      }

      setSubmitted(true)
      setAutoApproved(data.autoApproved || false)
      toast.success(data.message || 'Application submitted successfully!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              autoApproved ? 'bg-green-100' : 'bg-blue-100'
            }`}>
              <CheckCircle className={`h-8 w-8 ${
                autoApproved ? 'text-green-600' : 'text-blue-600'
              }`} />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {autoApproved ? 'Congratulations! 🎉' : 'Application Submitted!'}
            </h2>
            {autoApproved && (
              <p className="text-green-700 font-medium mb-3">
                Your application has been automatically approved!
              </p>
            )}
            <p className="text-muted-foreground mb-6">
              Your application for <strong>{opportunity?.title}</strong> at{' '}
              <strong>{opportunity?.employer?.companyName}</strong> has been submitted successfully.
            </p>
            {autoApproved && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-green-800">
                  Your qualifications met the job requirements, so your application was automatically shortlisted for the next stage!
                </p>
              </div>
            )}
            <p className="text-sm text-muted-foreground mb-6">
              The employer will review your application and get back to you. 
              You can track your application status in the My Applications section.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="outline" onClick={() => router.push('/applications')}>
                View My Applications
              </Button>
              <Button onClick={() => router.push('/opportunities')}>
                Browse More Opportunities
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!opportunity) {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 gap-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
              <Building2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <CardTitle>{opportunity.title}</CardTitle>
              <CardDescription className="mt-1">
                {opportunity.employer?.companyName}
              </CardDescription>
              <div className="flex flex-wrap gap-2 mt-2">
                {opportunity.locationType && (
                  <Badge variant="outline" className="capitalize">
                    {opportunity.locationType}
                  </Badge>
                )}
                {opportunity.city && (
                  <Badge variant="outline">{opportunity.city}</Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Submit Your Application</CardTitle>
          <CardDescription>
            Your profile information will be shared with the employer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="coverLetter">Cover Letter</Label>
              <Textarea
                id="coverLetter"
                placeholder="Tell the employer why you're interested in this opportunity and what makes you a great fit..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={8}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                A good cover letter can significantly increase your chances
              </p>
            </div>

            {/* CV Upload Section */}
            <div className="space-y-2">
              <Label htmlFor="cvUpload">Attach CV (Optional)</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:bg-muted/50 transition">
                <input
                  id="cvUpload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCvFileChange}
                  className="hidden"
                  disabled={submitting}
                />
                {!cvFile ? (
                  <label htmlFor="cvUpload" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <FileUp className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Click to upload CV</p>
                        <p className="text-xs text-muted-foreground">PDF, DOC, or DOCX (Max 5MB)</p>
                      </div>
                    </div>
                  </label>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileUp className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium">{cvFileName}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveCv}
                      disabled={submitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Employers will have access to your CV and contact information
              </p>
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-medium mb-2">What happens next?</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>1. Your application will be reviewed by the employer</li>
                <li>2. If shortlisted, you may be invited for an interview</li>
                <li>3. Track your application status in My Applications</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1 gap-2" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Application
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
