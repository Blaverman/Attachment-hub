'use client'

import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Building2, 
  Calendar,
  Bookmark,
  CheckCircle,
  GraduationCap
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Opportunity } from '@/lib/types'

interface OpportunityCardProps {
  opportunity: Opportunity
  matchScore?: number
  showApplyButton?: boolean
  showEditButton?: boolean
  isSaved?: boolean
  hasApplied?: boolean
  onSave?: () => void
}

export function OpportunityCard({
  opportunity,
  matchScore,
  showApplyButton = true,
  showEditButton = false,
  isSaved = false,
  hasApplied = false,
  onSave,
}: OpportunityCardProps) {
  const locationText = [opportunity.city, opportunity.country].filter(Boolean).join(', ')

  const compensationText = opportunity.compensationType === 'paid' 
    ? `${opportunity.compensationCurrency} ${opportunity.compensationAmount?.toLocaleString()}`
    : opportunity.compensationType === 'stipend'
    ? 'Stipend'
    : 'Unpaid'

  return (
    <Card className="group transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Link 
                href={`/opportunities/${opportunity.id}`}
                className="text-lg font-semibold text-foreground hover:text-primary transition-colors truncate"
              >
                {opportunity.title}
              </Link>
              {opportunity.employer?.verified && (
                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{opportunity.employer?.companyName || 'Company'}</span>
            </div>
          </div>
          {matchScore !== undefined && (
            <div className="flex-shrink-0">
              <Badge 
                variant={matchScore >= 80 ? 'default' : matchScore >= 60 ? 'secondary' : 'outline'}
                className="text-xs"
              >
                {matchScore}% Match
              </Badge>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {opportunity.description}
        </p>

        <div className="flex flex-wrap gap-3 text-sm">
          {locationText && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{locationText}</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-muted-foreground">
            <Badge variant="outline" className="font-normal capitalize">
              {opportunity.locationType}
            </Badge>
          </div>
          {opportunity.durationMonths && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{opportunity.durationMonths} months</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>{compensationText}</span>
          </div>
          {opportunity.minGpa && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <GraduationCap className="h-4 w-4" />
              <span>Min GPA: {opportunity.minGpa}</span>
            </div>
          )}
        </div>

        {opportunity.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {opportunity.requiredSkills.slice(0, 5).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {opportunity.requiredSkills.length > 5 && (
              <Badge variant="secondary" className="text-xs">
                +{opportunity.requiredSkills.length - 5} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {opportunity.applicationDeadline 
                ? `Deadline: ${new Date(opportunity.applicationDeadline).toLocaleDateString()}`
                : `Posted ${formatDistanceToNow(new Date(opportunity.createdAt))} ago`
              }
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onSave && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.preventDefault()
                  onSave()
                }}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              </Button>
            )}
            {showEditButton && (
              <Link href={`/employer/opportunities/${opportunity.id}/edit`}>
                <Button variant="outline" size="sm">Edit</Button>
              </Link>
            )}
            {showApplyButton && (
              hasApplied ? (
                <Badge variant="secondary">Applied</Badge>
              ) : (
                <Link href={`/opportunities/${opportunity.id}/apply`}>
                  <Button size="sm">Apply Now</Button>
                </Link>
              )
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
