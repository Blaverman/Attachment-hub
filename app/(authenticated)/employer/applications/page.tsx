'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ApplicationCard } from '@/components/application-card'
import { FileText, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Application, Opportunity } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

export default function EmployerApplicationsPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOpportunity, setSelectedOpportunity] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch opportunities for filter
        const oppRes = await fetch(`/api/opportunities?employerId=${user?.profileId}&status=all`)
        if (oppRes.ok) {
          const oppData = await oppRes.json()
          setOpportunities(oppData.opportunities)
        }

        // Fetch applications
        let url = '/api/applications?'
        if (selectedOpportunity !== 'all') {
          url += `opportunityId=${selectedOpportunity}&`
        }
        if (selectedStatus !== 'all') {
          url += `status=${selectedStatus}`
        }

        const appRes = await fetch(url)
        if (appRes.ok) {
          const appData = await appRes.json()
          setApplications(appData.applications)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user?.profileId) {
      fetchData()
    }
  }, [user?.profileId, selectedOpportunity, selectedStatus])

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        setApplications(applications.map(app => 
          app.id === applicationId ? { ...app, status: newStatus as Application['status'] } : app
        ))
        toast.success('Application status updated')
      } else {
        throw new Error('Failed to update status')
      }
    } catch {
      toast.error('Failed to update application status')
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Applications</h1>
        <p className="text-muted-foreground mt-1">
          Review and manage candidate applications
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Select value={selectedOpportunity} onValueChange={setSelectedOpportunity}>
                <SelectTrigger>
                  <SelectValue placeholder="All Opportunities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Opportunities</SelectItem>
                  {opportunities.map((opp) => (
                    <SelectItem key={opp.id} value={opp.id}>
                      {opp.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="shortlisted">Shortlisted</SelectItem>
                  <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                  <SelectItem value="interviewed">Interviewed</SelectItem>
                  <SelectItem value="selected">Selected</SelectItem>
                  <SelectItem value="waitlisted">Waitlisted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setSelectedOpportunity('all')
                setSelectedStatus('all')
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              variant="employer"
              onStatusChange={(status) => handleStatusChange(application.id, status)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No applications found</h3>
            <p className="text-muted-foreground text-center">
              {selectedOpportunity !== 'all' || selectedStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'Applications will appear here when candidates apply to your opportunities'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
