'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatsCard } from '@/components/stats-card'
import { 
  Briefcase, 
  FileText, 
  Users, 
  TrendingUp,
  Loader2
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

interface AnalyticsData {
  overview: {
    activeOpportunities: number
    totalOpportunities: number
    positionsFilled: number
    totalApplications: number
    shortlisted: number
    selected: number
  }
  charts: {
    recentApplications: { date: string; count: number }[]
    applicationsByOpportunity: { title: string; count: number }[]
  }
}

const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function EmployerAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const overview = data?.overview || {
    activeOpportunities: 0,
    totalOpportunities: 0,
    positionsFilled: 0,
    totalApplications: 0,
    shortlisted: 0,
    selected: 0,
  }

  const applicationStatusData = [
    { name: 'Pending', value: overview.totalApplications - overview.shortlisted - overview.selected },
    { name: 'Shortlisted', value: overview.shortlisted },
    { name: 'Selected', value: overview.selected },
  ].filter(d => d.value > 0)

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Track your recruitment performance and insights
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Active Opportunities"
          value={overview.activeOpportunities}
          description={`${overview.totalOpportunities} total posted`}
          icon={Briefcase}
        />
        <StatsCard
          title="Total Applications"
          value={overview.totalApplications}
          description="Received applications"
          icon={FileText}
        />
        <StatsCard
          title="Shortlisted"
          value={overview.shortlisted}
          description="Candidates in review"
          icon={Users}
        />
        <StatsCard
          title="Placements"
          value={overview.selected}
          description="Successful hires"
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Applications Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Applications Over Time</CardTitle>
            <CardDescription>Daily applications received in the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.charts.recentApplications && data.charts.recentApplications.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.charts.recentApplications}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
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

        {/* Application Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
            <CardDescription>Distribution of application statuses</CardDescription>
          </CardHeader>
          <CardContent>
            {applicationStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={applicationStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {applicationStatusData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No applications yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Applications by Opportunity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Applications by Opportunity</CardTitle>
            <CardDescription>Number of applications per opportunity</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.charts.applicationsByOpportunity && data.charts.applicationsByOpportunity.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.charts.applicationsByOpportunity} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis 
                    dataKey="title" 
                    type="category" 
                    width={200} 
                    className="text-xs"
                    tickFormatter={(value) => {
                      if (!value) return 'Untitled'
                      const str = String(value).trim()
                      return str.length > 30 ? str.substring(0, 30) + '...' : str
                    }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--background)', 
                      border: '1px solid var(--border)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No opportunities posted yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
