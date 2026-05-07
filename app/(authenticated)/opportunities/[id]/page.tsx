'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Building2, 
  Calendar,
  GraduationCap,
  CheckCircle,
  ArrowLeft,
  Loader2,
  Share2,
  Bookmark,
  ExternalLink
} from 'lucide-react'
import { toast } from 'sonner'
import type { Opportunity } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

export default function OpportunityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        const res = await fetch(`/api/opportunities/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setOpportunity(data.opportunity)
          setHasApplied(data.hasApplied || false)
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

  const handleShare = async () => {
    try {
      await navigator.share({
        title: opportunity?.title,
        text: `Check out this internship: ${opportunity?.title}`,
        url: window.location.href,
      })
    } catch {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!opportunity) {
    return null
  }

  const locationText = [opportunity.city, opportunity.country].filter(Boolean).join(', ')
  const compensationText = opportunity.compensationType === 'paid' 
    ? `${opportunity.compensationCurrency} ${opportunity.compensationAmount?.toLocaleString()}`
    : opportunity.compensationType === 'stipend'
    ? 'Stipend provided'
    : 'Unpaid opportunity'

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 gap-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Opportunities
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-2xl">{opportunity.title}</CardTitle>
                    {opportunity.employer?.verified && (
                      <CheckCircle className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <CardDescription className="flex items-center gap-2 text-base">
                    <Building2 className="h-4 w-4" />
                    {opportunity.employer?.companyName}
                  </CardDescription>
                </div>
                <Badge variant={opportunity.status === 'active' ? 'default' : 'secondary'}>
                  {opportunity.status}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                {locationText && (
                  <Badge variant="outline" className="gap-1">
                    <MapPin className="h-3 w-3" />
                    {locationText}
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1 capitalize">
                  {opportunity.locationType}
                </Badge>
                {opportunity.durationMonths && (
                  <Badge variant="outline" className="gap-1">
                    <Clock className="h-3 w-3" />
                    {opportunity.durationMonths} months
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1">
                  <DollarSign className="h-3 w-3" />
                  {compensationText}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {opportunity.description}
                </p>
              </div>

              {opportunity.responsibilities && (
                <div>
                  <h3 className="font-semibold mb-2">Responsibilities</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {opportunity.responsibilities}
                  </p>
                </div>
              )}

              {opportunity.requirements && (
                <div>
                  <h3 className="font-semibold mb-2">Requirements</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {opportunity.requirements}
                  </p>
                </div>
              )}

              <Separator />

              {/* Skills */}
              {(opportunity.requiredSkills.length > 0 || opportunity.preferredSkills.length > 0) && (
                <div>
                  <h3 className="font-semibold mb-3">Skills</h3>
                  {opportunity.requiredSkills.length > 0 && (
                    <div className="mb-3">
                      <p className="text-sm text-muted-foreground mb-2">Required:</p>
                      <div className="flex flex-wrap gap-2">
                        {opportunity.requiredSkills.map((skill) => (
                          <Badge key={skill} variant="default">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {opportunity.preferredSkills.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Preferred:</p>
                      <div className="flex flex-wrap gap-2">
                        {opportunity.preferredSkills.map((skill) => (
                          <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Apply Card */}
          <Card>
            <CardContent className="pt-6">
              {user?.role === 'student' && (
                <>
                  {hasApplied ? (
                    <div className="text-center">
                      <CheckCircle className="h-12 w-12 mx-auto text-green-600 mb-2" />
                      <p className="font-medium text-green-600">Already Applied</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Track your application in My Applications
                      </p>
                      <Link href="/applications">
                        <Button variant="outline" className="w-full mt-4">
                          View Application
                        </Button>
                      </Link>
                    </div>
                  ) : opportunity.status === 'active' ? (
                    <Link href={`/opportunities/${opportunity.id}/apply`}>
                      <Button className="w-full" size="lg">
                        Apply Now
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full" size="lg" disabled>
                      Applications Closed
                    </Button>
                  )}
                </>
              )}

              <div className="flex gap-2 mt-4">
                <Button variant="outline" className="flex-1 gap-2" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
                <Button variant="outline" className="flex-1 gap-2">
                  <Bookmark className="h-4 w-4" />
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {opportunity.applicationDeadline && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Deadline</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(opportunity.applicationDeadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {opportunity.minGpa && (
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Minimum GPA</p>
                    <p className="text-sm text-muted-foreground">{opportunity.minGpa}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Positions</p>
                  <p className="text-sm text-muted-foreground">
                    {opportunity.positionsAvailable - opportunity.positionsFilled} of {opportunity.positionsAvailable} available
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Card */}
          {opportunity.employer && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Company</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">{opportunity.employer.companyName}</p>
                    {opportunity.employer.industry && (
                      <p className="text-sm text-muted-foreground">{opportunity.employer.industry}</p>
                    )}
                  </div>
                </div>

                {opportunity.employer.description && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {opportunity.employer.description}
                  </p>
                )}

                {opportunity.employer.website && (
                  <a
                    href={opportunity.employer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Visit Website
                  </a>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
