import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { queryOne, execute } from '@/lib/db'
import { opportunitySchema } from '@/lib/validations'
import type { Opportunity, EmployerProfile } from '@/lib/types'

interface OpportunityRow {
  id: string
  employer_id: string
  title: string
  description: string
  requirements: string | null
  responsibilities: string | null
  industry: string | null
  location_type: string
  city: string | null
  country: string | null
  duration_months: number | null
  start_date: Date | null
  end_date: Date | null
  compensation_type: string
  compensation_amount: number | null
  compensation_currency: string
  positions_available: number
  positions_filled: number
  required_skills: string | null
  preferred_skills: string | null
  min_gpa: number | null
  required_education_level: string
  application_deadline: Date | null
  status: string
  views_count: number
  created_at: Date
  updated_at: Date
  company_name?: string
  company_logo_url?: string
  employer_industry?: string
  headquarters_city?: string
  headquarters_country?: string
  verified?: boolean
  user_id?: string
}

function mapRowToOpportunity(row: OpportunityRow): Opportunity {
  const opportunity: Opportunity = {
    id: row.id,
    employerId: row.employer_id,
    title: row.title,
    description: row.description,
    requirements: row.requirements || undefined,
    responsibilities: row.responsibilities || undefined,
    industry: row.industry || undefined,
    locationType: row.location_type as Opportunity['locationType'],
    city: row.city || undefined,
    country: row.country || undefined,
    durationMonths: row.duration_months || undefined,
    startDate: row.start_date || undefined,
    endDate: row.end_date || undefined,
    compensationType: row.compensation_type as Opportunity['compensationType'],
    compensationAmount: row.compensation_amount || undefined,
    compensationCurrency: row.compensation_currency,
    positionsAvailable: row.positions_available,
    positionsFilled: row.positions_filled,
    requiredSkills: row.required_skills ? JSON.parse(row.required_skills) : [],
    preferredSkills: row.preferred_skills ? JSON.parse(row.preferred_skills) : [],
    minGpa: row.min_gpa || undefined,
    requiredEducationLevel: row.required_education_level as Opportunity['requiredEducationLevel'],
    applicationDeadline: row.application_deadline || undefined,
    status: row.status as Opportunity['status'],
    viewsCount: row.views_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }

  if (row.company_name) {
    opportunity.employer = {
      id: row.employer_id,
      userId: row.user_id || '',
      companyName: row.company_name,
      companyLogoUrl: row.company_logo_url || undefined,
      industry: row.employer_industry || undefined,
      headquartersCity: row.headquarters_city || undefined,
      headquartersCountry: row.headquarters_country || undefined,
      verified: row.verified || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as EmployerProfile
  }

  return opportunity
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const user = await getCurrentUser()

    const row = await queryOne<OpportunityRow>(
      `SELECT o.*, 
        ep.company_name, ep.company_logo_url, ep.industry as employer_industry,
        ep.headquarters_city, ep.headquarters_country, ep.verified, ep.user_id,
        ep.website, ep.description as employer_description
       FROM opportunities o
       JOIN employer_profiles ep ON o.employer_id = ep.id
       WHERE o.id = ?`,
      [id]
    )

    if (!row) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    // Check if user has already applied
    let hasApplied = false
    if (user && user.role === 'student') {
      const studentProfile = await queryOne<{ id: string }>(
        'SELECT id FROM student_profiles WHERE user_id = ?',
        [user.id]
      )
      if (studentProfile) {
        const application = await queryOne<{ id: string }>(
          'SELECT id FROM applications WHERE opportunity_id = ? AND student_id = ?',
          [id, studentProfile.id]
        )
        hasApplied = !!application
      }
    }

    // Increment view count
    await execute(
      'UPDATE opportunities SET views_count = views_count + 1 WHERE id = ?',
      [id]
    )

    return NextResponse.json({ opportunity: mapRowToOpportunity(row), hasApplied })
  } catch (error) {
    console.error('Get opportunity error:', error)
    return NextResponse.json({ error: 'Failed to get opportunity' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params

    // Verify ownership
    const existing = await queryOne<{ employer_id: string; user_id: string }>(
      `SELECT o.employer_id, ep.user_id
       FROM opportunities o
       JOIN employer_profiles ep ON o.employer_id = ep.id
       WHERE o.id = ?`,
      [id]
    )

    if (!existing) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    if (existing.user_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const body = await request.json()
    const result = opportunitySchema.safeParse(body)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = result.data

    await execute(
      `UPDATE opportunities SET
        title = ?, description = ?, requirements = ?, responsibilities = ?,
        industry = ?, location_type = ?, city = ?, country = ?,
        duration_months = ?, start_date = ?, end_date = ?,
        compensation_type = ?, compensation_amount = ?, compensation_currency = ?,
        positions_available = ?, required_skills = ?, preferred_skills = ?,
        min_gpa = ?, required_education_level = ?, application_deadline = ?,
        status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        data.title,
        data.description,
        data.requirements || null,
        data.responsibilities || null,
        data.industry || null,
        data.locationType,
        data.city || null,
        data.country || null,
        data.durationMonths || null,
        data.startDate || null,
        data.endDate || null,
        data.compensationType,
        data.compensationAmount || null,
        data.compensationCurrency,
        data.positionsAvailable,
        JSON.stringify(data.requiredSkills),
        JSON.stringify(data.preferredSkills),
        data.minGpa || null,
        data.requiredEducationLevel,
        data.applicationDeadline || null,
        data.status,
        id,
      ]
    )

    const row = await queryOne<OpportunityRow>(
      `SELECT o.*, ep.company_name, ep.company_logo_url
       FROM opportunities o
       JOIN employer_profiles ep ON o.employer_id = ep.id
       WHERE o.id = ?`,
      [id]
    )

    return NextResponse.json({
      message: 'Opportunity updated successfully',
      opportunity: row ? mapRowToOpportunity(row) : null,
    })
  } catch (error) {
    console.error('Update opportunity error:', error)
    return NextResponse.json({ error: 'Failed to update opportunity' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params

    // Verify ownership
    const existing = await queryOne<{ user_id: string }>(
      `SELECT ep.user_id
       FROM opportunities o
       JOIN employer_profiles ep ON o.employer_id = ep.id
       WHERE o.id = ?`,
      [id]
    )

    if (!existing) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    if (existing.user_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    await execute('DELETE FROM opportunities WHERE id = ?', [id])

    return NextResponse.json({ message: 'Opportunity deleted successfully' })
  } catch (error) {
    console.error('Delete opportunity error:', error)
    return NextResponse.json({ error: 'Failed to delete opportunity' }, { status: 500 })
  }
}
