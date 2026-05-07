'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCard } from '@/components/stats-card'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  Building2, 
  Briefcase, 
  FileText,
  TrendingUp,
  Loader2,
  GraduationCap
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'

interface AdminAnalytics {
  overview: {
    totalStudents: number
    totalEmployers: number
    totalOpportunities: number
    totalApplications: number
    placementRate: number
  }
  charts: {
    monthlyApplications: { month: string; count: number }[]
    topIndustries: { industry: string; count: number }[]
  }
}

const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6']

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/analytics?type=overview')
        if (res.ok) {
          const analyticsData = await res.json()
          setData(analyticsData)
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [user, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const overview = data?.overview || {
    totalStudents: 0,
    totalEmployers: 0,
    totalOpportunities: 0,
    totalApplications: 0,
    placementRate: 0,
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Platform overview and analytics
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Admin Panel
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
        <StatsCard
          title="Total Students"
          value={overview.totalStudents}
          description="Registered students"
          icon={GraduationCap}
        />
        <StatsCard
          title="Total Employers"
          value={overview.totalEmployers}
          description="Registered companies"
          icon={Building2}
        />
        <StatsCard
          title="Opportunities"
          value={overview.totalOpportunities}
          description="Posted opportunities"
          icon={Briefcase}
        />
        <StatsCard
          title="Applications"
          value={overview.totalApplications}
          description="Total applications"
          icon={FileText}
        />
        <StatsCard
          title="Placement Rate"
          value={`${overview.placementRate}%`}
          description="Success rate"
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Applications */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Applications</CardTitle>
            <CardDescription>Application trends over the past 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.charts.monthlyApplications && data.charts.monthlyApplications.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.charts.monthlyApplications}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    tickFormatter={(value) => {
                      const [year, month] = value.split('-')
                      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'short' })
                    }}
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    labelFormatter={(value) => {
                      const [year, month] = value.split('-')
                      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                    }}
                    contentStyle={{ 
                      backgroundColor: 'var(--background)', 
                      border: '1px solid var(--border)',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    dot={{ fill: '#6366f1' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Industries */}
        <Card>
          <CardHeader>
            <CardTitle>Top Industries</CardTitle>
            <CardDescription>Opportunities by industry</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.charts.topIndustries && data.charts.topIndustries.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.charts.topIndustries}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="industry"
                    label={({ industry, percent }) => `${industry} ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.charts.topIndustries.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No industries data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Industry Breakdown Bar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Opportunities by Industry</CardTitle>
            <CardDescription>Distribution of opportunities across industries</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.charts.topIndustries && data.charts.topIndustries.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.charts.topIndustries}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="industry" 
                    className="text-xs"
                    tickFormatter={(value) => value.length > 15 ? value.substring(0, 15) + '...' : value}
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--background)', 
                      border: '1px solid var(--border)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Platform Health */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
          <CardDescription>Key metrics and status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Avg. Applications/Opportunity</p>
              <p className="text-2xl font-bold">
                {overview.totalOpportunities > 0 
                  ? (overview.totalApplications / overview.totalOpportunities).toFixed(1)
                  : '0'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Student/Employer Ratio</p>
              <p className="text-2xl font-bold">
                {overview.totalEmployers > 0 
                  ? (overview.totalStudents / overview.totalEmployers).toFixed(1) + ':1'
                  : 'N/A'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Placement Rate</p>
              <p className="text-2xl font-bold text-green-600">{overview.placementRate}%</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Platform Status</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-lg font-medium">Operational</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
