import { NextResponse } from 'next/server'
import { getCurrentUser, refreshAuthToken, setAuthCookie } from '@/lib/auth'
import { queryOne, execute } from '@/lib/db'
import { employerProfileSchema } from '@/lib/validations'
import { v4 as uuidv4 } from 'uuid'
import type { EmployerProfile } from '@/lib/types'

interface EmployerProfileRow {
  id: string
  user_id: string
  company_name: string
  company_logo_url: string | null
  industry: string | null
  company_size: string | null
  founded_year: number | null
  website: string | null
  description: string | null
  headquarters_city: string | null
  headquarters_country: string | null
  contact_person_name: string | null
  contact_person_title: string | null
  contact_phone: string | null
  linkedin_url: string | null
  verified: boolean
  created_at: Date
  updated_at: Date
}

function mapRowToProfile(row: EmployerProfileRow): EmployerProfile {
  return {
    id: row.id,
    userId: row.user_id,
    companyName: row.company_name,
    companyLogoUrl: row.company_logo_url || undefined,
    industry: row.industry || undefined,
    companySize: row.company_size as EmployerProfile['companySize'],
    foundedYear: row.founded_year || undefined,
    website: row.website || undefined,
    description: row.description || undefined,
    headquartersCity: row.headquarters_city || undefined,
    headquartersCountry: row.headquarters_country || undefined,
    contactPersonName: row.contact_person_name || undefined,
    contactPersonTitle: row.contact_person_title || undefined,
    contactPhone: row.contact_phone || undefined,
    linkedinUrl: row.linkedin_url || undefined,
    verified: row.verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'employer') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const profile = await queryOne<EmployerProfileRow>(
      'SELECT * FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ profile: null })
    }

    return NextResponse.json({ profile: mapRowToProfile(profile) })
  } catch (error) {
    console.error('Get employer profile error:', error)
    return NextResponse.json({ error: 'Failed to get profile' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'employer') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const body = await request.json()
    const result = employerProfileSchema.safeParse(body)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = result.data

    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (existing) {
      return NextResponse.json(
        { error: 'Profile already exists. Use PUT to update.' },
        { status: 409 }
      )
    }

    const id = uuidv4()
    
    await execute(
      `INSERT INTO employer_profiles (
        id, user_id, company_name, industry, company_size, founded_year,
        website, description, headquarters_city, headquarters_country,
        contact_person_name, contact_person_title, contact_phone, linkedin_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        data.companyName,
        data.industry || null,
        data.companySize || null,
        data.foundedYear || null,
        data.website || null,
        data.description || null,
        data.headquartersCity || null,
        data.headquartersCountry || null,
        data.contactPersonName || null,
        data.contactPersonTitle || null,
        data.contactPhone || null,
        data.linkedinUrl || null,
      ]
    )

    // Refresh auth token with profile ID
    const newToken = await refreshAuthToken()
    if (newToken) {
      await setAuthCookie(newToken)
    }

    const profile = await queryOne<EmployerProfileRow>(
      'SELECT * FROM employer_profiles WHERE id = ?',
      [id]
    )

    return NextResponse.json({
      message: 'Profile created successfully',
      profile: profile ? mapRowToProfile(profile) : null,
    })
  } catch (error) {
    console.error('Create employer profile error:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'employer') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const body = await request.json()
    const result = employerProfileSchema.safeParse(body)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = result.data

    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!existing) {
      return NextResponse.json(
        { error: 'Profile not found. Use POST to create.' },
        { status: 404 }
      )
    }

    await execute(
      `UPDATE employer_profiles SET
        company_name = ?, industry = ?, company_size = ?, founded_year = ?,
        website = ?, description = ?, headquarters_city = ?, headquarters_country = ?,
        contact_person_name = ?, contact_person_title = ?, contact_phone = ?,
        linkedin_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?`,
      [
        data.companyName,
        data.industry || null,
        data.companySize || null,
        data.foundedYear || null,
        data.website || null,
        data.description || null,
        data.headquartersCity || null,
        data.headquartersCountry || null,
        data.contactPersonName || null,
        data.contactPersonTitle || null,
        data.contactPhone || null,
        data.linkedinUrl || null,
        user.id,
      ]
    )

    const profile = await queryOne<EmployerProfileRow>(
      'SELECT * FROM employer_profiles WHERE user_id = ?',
      [user.id]
    )

    return NextResponse.json({
      message: 'Profile updated successfully',
      profile: profile ? mapRowToProfile(profile) : null,
    })
  } catch (error) {
    console.error('Update employer profile error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
