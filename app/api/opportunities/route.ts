import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne, execute } from '@/lib/db'
import { opportunitySchema } from '@/lib/validations'
import { validationErrorResponse, errorResponse } from '@/lib/api-error-handler'
import { v4 as uuidv4 } from 'uuid'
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
  // Joined employer fields
  company_name?: string
  company_logo_url?: string
  employer_industry?: string
  headquarters_city?: string
  headquarters_country?: string
  verified?: boolean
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
      userId: '',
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'active'
    const industry = searchParams.get('industry')
    const locationType = searchParams.get('locationType')
    const city = searchParams.get('city')
    const search = searchParams.get('search')
    const employerId = searchParams.get('employerId')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    let sql = `
      SELECT o.*, 
        ep.company_name, ep.company_logo_url, ep.industry as employer_industry,
        ep.headquarters_city, ep.headquarters_country, ep.verified
      FROM opportunities o
      JOIN employer_profiles ep ON o.employer_id = ep.id
      WHERE 1=1
    `
    const params: unknown[] = []

    if (status && status !== 'all') {
      sql += ' AND o.status = ?'
      params.push(status)
    }

    if (employerId) {
      sql += ' AND o.employer_id = ?'
      params.push(employerId)
    }

    if (industry) {
      sql += ' AND o.industry = ?'
      params.push(industry)
    }

    if (locationType) {
      sql += ' AND o.location_type = ?'
      params.push(locationType)
    }

    if (city) {
      sql += ' AND o.city LIKE ?'
      params.push(`%${city}%`)
    }

    if (search) {
      sql += ' AND (o.title LIKE ? OR o.description LIKE ? OR ep.company_name LIKE ?)'
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const rows = await query<OpportunityRow[]>(sql, params)
    const opportunities = rows.map(mapRowToOpportunity)

    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM opportunities o WHERE 1=1'
    const countParams: unknown[] = []

    if (status && status !== 'all') {
      countSql += ' AND o.status = ?'
      countParams.push(status)
    }

    if (employerId) {
      countSql += ' AND o.employer_id = ?'
      countParams.push(employerId)
    }

    const countResult = await queryOne<{ total: number }>(countSql, countParams)
    const total = countResult?.total || 0

    return NextResponse.json({
      opportunities,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('Get opportunities error:', error)
    return NextResponse.json({ error: 'Failed to get opportunities' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Not authenticated', 401)
    }

    if (user.role !== 'employer') {
      return errorResponse('Only employers can create opportunities', 403)
    }

    // Get employer profile
    const employer = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!employer) {
      return errorResponse('Please complete your company profile first', 400)
    }

    const body = await request.json()
    const result = opportunitySchema.safeParse(body)
    
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const data = result.data
    const id = uuidv4()

    await execute(
      `INSERT INTO opportunities (
        id, employer_id, title, description, requirements, responsibilities,
        industry, location_type, city, country, duration_months, start_date,
        end_date, compensation_type, compensation_amount, compensation_currency,
        positions_available, required_skills, preferred_skills, min_gpa,
        required_education_level, application_deadline, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        employer.id,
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
      message: 'Opportunity created successfully',
      opportunity: row ? mapRowToOpportunity(row) : null,
    })
  } catch (error) {
    console.error('Create opportunity error:', error)
    return errorResponse('Failed to create opportunity', 500)
  }
}
