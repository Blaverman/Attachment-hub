'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { OpportunityCard } from '@/components/opportunity-card'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Loader2, 
  SlidersHorizontal,
  X,
  Briefcase
} from 'lucide-react'
import type { Opportunity } from '@/lib/types'

const INDUSTRIES = [
  'Technology',
  'Finance',
  'Healthcare',
  'Education',
  'Marketing',
  'Engineering',
  'Media',
  'Consulting',
  'Retail',
  'Manufacturing',
]

const LOCATION_TYPES = [
  { value: 'onsite', label: 'On-site' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
]

const COMPENSATION_TYPES = [
  { value: 'paid', label: 'Paid' },
  { value: 'stipend', label: 'Stipend' },
  { value: 'unpaid', label: 'Unpaid' },
]

interface Filters {
  search: string
  industry: string
  locationType: string
  compensationType: string
  city: string
}

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    industry: '',
    locationType: '',
    compensationType: '',
    city: '',
  })
  const [appliedFilters, setAppliedFilters] = useState<Filters>(filters)
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
    hasMore: false,
  })

  const fetchOpportunities = useCallback(async (newOffset = 0) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        status: 'active',
        limit: pagination.limit.toString(),
        offset: newOffset.toString(),
      })

      if (appliedFilters.search) params.append('search', appliedFilters.search)
      if (appliedFilters.industry) params.append('industry', appliedFilters.industry)
      if (appliedFilters.locationType) params.append('locationType', appliedFilters.locationType)
      if (appliedFilters.city) params.append('city', appliedFilters.city)

      const res = await fetch(`/api/opportunities?${params}`)
      if (res.ok) {
        const data = await res.json()
        if (newOffset === 0) {
          setOpportunities(data.opportunities)
        } else {
          setOpportunities(prev => [...prev, ...data.opportunities])
        }
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Failed to fetch opportunities:', error)
    } finally {
      setLoading(false)
    }
  }, [appliedFilters, pagination.limit])

  useEffect(() => {
    fetchOpportunities(0)
  }, [fetchOpportunities])

  const handleSearch = () => {
    setAppliedFilters(filters)
  }

  const clearFilters = () => {
    const empty = {
      search: '',
      industry: '',
      locationType: '',
      compensationType: '',
      city: '',
    }
    setFilters(empty)
    setAppliedFilters(empty)
  }

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length

  const loadMore = () => {
    if (pagination.hasMore) {
      fetchOpportunities(pagination.offset + pagination.limit)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Opportunities</h1>
        <p className="text-muted-foreground mt-1">
          Discover internships and attachments that match your skills
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search opportunities..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
              <Button onClick={handleSearch}>Search</Button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Industry</label>
                  <Select
                    value={filters.industry}
                    onValueChange={(value) => setFilters({ ...filters, industry: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All industries" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All industries</SelectItem>
                      {INDUSTRIES.map((industry) => (
                        <SelectItem key={industry} value={industry}>
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Location Type</label>
                  <Select
                    value={filters.locationType}
                    onValueChange={(value) => setFilters({ ...filters, locationType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All types</SelectItem>
                      {LOCATION_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Compensation</label>
                  <Select
                    value={filters.compensationType}
                    onValueChange={(value) => setFilters({ ...filters, compensationType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All types</SelectItem>
                      {COMPENSATION_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">City</label>
                  <Input
                    placeholder="Enter city..."
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  />
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Active filters:</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-7 text-xs gap-1"
                  >
                    <X className="h-3 w-3" />
                    Clear all
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {loading && opportunities.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : opportunities.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            Showing {opportunities.length} of {pagination.total} opportunities
          </p>
          <div className="space-y-4">
            {opportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                matchScore={Math.floor(Math.random() * 30) + 70}
              />
            ))}
          </div>

          {pagination.hasMore && (
            <div className="mt-8 text-center">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load More'
                )}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No opportunities found</h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your filters or search terms
          </p>
          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
