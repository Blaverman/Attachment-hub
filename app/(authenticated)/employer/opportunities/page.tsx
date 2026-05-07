'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OpportunityCard } from '@/components/opportunity-card'
import { Plus, Briefcase, Loader2 } from 'lucide-react'
import type { Opportunity } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

export default function EmployerOpportunitiesPage() {
  const { user } = useAuth()
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const status = activeTab === 'all' ? 'all' : activeTab
        const res = await fetch(`/api/opportunities?employerId=${user?.profileId}&status=${status}`)
        if (res.ok) {
          const data = await res.json()
          setOpportunities(data.opportunities)
        }
      } catch (error) {
        console.error('Failed to fetch opportunities:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user?.profileId) {
      setLoading(true)
      fetchOpportunities()
    }
  }, [user?.profileId, activeTab])

  const filteredOpportunities = opportunities

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Opportunities</h1>
          <p className="text-muted-foreground mt-1">
            Manage your internship listings
          </p>
        </div>
        <Link href="/employer/opportunities/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Post New Opportunity
          </Button>
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredOpportunities.length > 0 ? (
            <div className="space-y-4">
              {filteredOpportunities.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  showApplyButton={false}
                  showEditButton={true}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No opportunities found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {activeTab === 'all'
                    ? "You haven't posted any opportunities yet"
                    : `No ${activeTab} opportunities`}
                </p>
                <Link href="/employer/opportunities/new">
                  <Button>Post Your First Opportunity</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
