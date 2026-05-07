'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCard } from '@/components/stats-card'
import { OpportunityCard } from '@/components/opportunity-card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  FileText, 
  Briefcase, 
  Star,
  TrendingUp,
  Loader2,
  ArrowRight,
  MessageSquare,
  Search
} from 'lucide-react'
import type { Opportunity, StudentProfile } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

interface StudentStats {
  totalApplications: number
  shortlisted: number
  interviews: number
  offers: number
  avgMatchScore: number
}

interface RecommendedOpportunity extends Opportunity {
  matchScore: number
}

export default function StudentDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<StudentStats | null>(null)
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [recommendedOpportunities, setRecommendedOpportunities] = useState<RecommendedOpportunity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, profileRes, opportunitiesRes] = await Promise.all([
          fetch('/api/analytics?type=overview'),
          fetch('/api/students/profile'),
          fetch('/api/opportunities?status=active&limit=5'),
        ])

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json()
          setStats(analyticsData.overview)
        }

        if (profileRes.ok) {
          const profileData = await profileRes.json()
          setProfile(profileData.profile)
        }

        if (opportunitiesRes.ok) {
          const oppData = await opportunitiesRes.json()
          // Add mock match scores for display
          const withScores = oppData.opportunities.map((opp: Opportunity) => ({
            ...opp,
            matchScore: Math.floor(Math.random() * 30) + 70, // 70-100 for demo
          }))
          setRecommendedOpportunities(withScores)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const profileCompletion = profile ? calculateProfileCompletion(profile) : 0

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back{profile?.firstName ? `, ${profile.firstName}` : ''}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your applications and discover new opportunities
          </p>
        </div>
        <Link href="/opportunities">
          <Button className="gap-2">
            <Search className="h-4 w-4" />
            Browse Opportunities
          </Button>
        </Link>
      </div>

      {/* Profile Completion Banner */}
      {profileCompletion < 100 && (
        <Card className="mb-8 border-primary/50 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold">Complete Your Profile</h3>
                  <Badge variant="secondary">{profileCompletion}% Complete</Badge>
                </div>
                <Progress value={profileCompletion} className="h-2 max-w-md" />
                <p className="text-sm text-muted-foreground mt-2">
                  A complete profile increases your chances of getting matched with employers
                </p>
              </div>
              <Link href="/profile">
                <Button variant="outline" size="sm">Complete Profile</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Applications Sent"
          value={stats?.totalApplications || 0}
          description="Total applications submitted"
          icon={FileText}
        />
        <StatsCard
          title="Shortlisted"
          value={stats?.shortlisted || 0}
          description="Under consideration"
          icon={Star}
        />
        <StatsCard
          title="Interviews"
          value={stats?.interviews || 0}
          description="Scheduled interviews"
          icon={Briefcase}
        />
        <StatsCard
          title="Match Score"
          value={`${stats?.avgMatchScore || 0}%`}
          description="Average match rate"
          icon={TrendingUp}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Find Opportunities</CardTitle>
            <CardDescription>Browse and apply to internships</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/opportunities">
              <Button className="w-full gap-2">
                <Search className="h-4 w-4" />
                Search Opportunities
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">My Applications</CardTitle>
            <CardDescription>
              {stats?.totalApplications ? `${stats.totalApplications} applications` : 'No applications yet'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/applications">
              <Button variant="outline" className="w-full gap-2">
                <FileText className="h-4 w-4" />
                View Applications
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Career Chat</CardTitle>
            <CardDescription>Get AI-powered career advice</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/chat">
              <Button variant="outline" className="w-full gap-2">
                <MessageSquare className="h-4 w-4" />
                Start Chat
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Opportunities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recommended For You</CardTitle>
            <CardDescription>Opportunities matched to your profile</CardDescription>
          </div>
          <Link href="/opportunities">
            <Button variant="ghost" size="sm" className="gap-1">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recommendedOpportunities.length > 0 ? (
            <div className="space-y-4">
              {recommendedOpportunities.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  matchScore={opportunity.matchScore}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No opportunities yet</h3>
              <p className="text-muted-foreground mb-4">
                Complete your profile to get personalized recommendations
              </p>
              <Link href="/profile">
                <Button>Complete Profile</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function calculateProfileCompletion(profile: StudentProfile): number {
  const fields = [
    profile.firstName,
    profile.lastName,
    profile.phone,
    profile.city,
    profile.country,
    profile.bio,
    profile.university,
    profile.degree,
    profile.fieldOfStudy,
    profile.graduationYear,
    profile.gpa,
    profile.skills?.length > 0,
    profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl,
  ]
  
  const completed = fields.filter(Boolean).length
  return Math.round((completed / fields.length) * 100)
}
