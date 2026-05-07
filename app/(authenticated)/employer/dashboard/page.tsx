'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCard } from '@/components/stats-card'
import { OpportunityCard } from '@/components/opportunity-card'
import { 
  Briefcase, 
  FileText, 
  Users, 
  TrendingUp,
  Plus,
  Loader2,
  ArrowRight
} from 'lucide-react'
import type { Opportunity } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

interface DashboardStats {
  activeOpportunities: number
  totalOpportunities: number
  positionsFilled: number
  totalApplications: number
  shortlisted: number
  selected: number
}

export default function EmployerDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOpportunities, setRecentOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, opportunitiesRes] = await Promise.all([
          fetch('/api/analytics?type=overview'),
          fetch('/api/opportunities?employerId=' + user?.profileId + '&status=all&limit=3'),
        ])

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json()
          setStats(analyticsData.overview)
        }

        if (opportunitiesRes.ok) {
          const opportunitiesData = await opportunitiesRes.json()
          setRecentOpportunities(opportunitiesData.opportunities)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user?.profileId) {
      fetchData()
    } else {
      setLoading(false)
    }
  }, [user?.profileId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Employer Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your opportunities and review applications
          </p>
        </div>
        <Link href="/employer/opportunities/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Post New Opportunity
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Active Opportunities"
          value={stats?.activeOpportunities || 0}
          description={`${stats?.totalOpportunities || 0} total posted`}
          icon={Briefcase}
        />
        <StatsCard
          title="Total Applications"
          value={stats?.totalApplications || 0}
          description="Received applications"
          icon={FileText}
        />
        <StatsCard
          title="Shortlisted"
          value={stats?.shortlisted || 0}
          description="Candidates in review"
          icon={Users}
        />
        <StatsCard
          title="Positions Filled"
          value={stats?.selected || 0}
          description="Successful placements"
          icon={TrendingUp}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Post Opportunity</CardTitle>
            <CardDescription>Create a new internship listing</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer/opportunities/new">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Create Listing
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Review Applications</CardTitle>
            <CardDescription>
              {stats?.totalApplications ? `${stats.totalApplications} pending review` : 'No applications yet'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer/applications">
              <Button variant="outline" className="w-full gap-2">
                <FileText className="h-4 w-4" />
                View Applications
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Analytics</CardTitle>
            <CardDescription>Track your recruiting performance</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer/analytics">
              <Button variant="outline" className="w-full gap-2">
                <TrendingUp className="h-4 w-4" />
                View Analytics
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Opportunities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Opportunities</CardTitle>
            <CardDescription>Your latest posted opportunities</CardDescription>
          </div>
          <Link href="/employer/opportunities">
            <Button variant="ghost" size="sm" className="gap-1">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentOpportunities.length > 0 ? (
            <div className="space-y-4">
              {recentOpportunities.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  showApplyButton={false}
                  showEditButton={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No opportunities yet</h3>
              <p className="text-muted-foreground mb-4">
                Post your first internship opportunity to start receiving applications
              </p>
              <Link href="/employer/opportunities/new">
                <Button>Post Your First Opportunity</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
