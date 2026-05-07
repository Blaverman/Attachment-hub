import { NextResponse } from 'next/server'
import { getCurrentUser, refreshAuthToken, setAuthCookie } from '@/lib/auth'
import { query, queryOne, execute } from '@/lib/db'
import { studentProfileSchema } from '@/lib/validations'
import { v4 as uuidv4 } from 'uuid'
import type { StudentProfile } from '@/lib/types'

interface StudentProfileRow {
  id: string
  user_id: string
  first_name: string
  last_name: string
  phone: string | null
  date_of_birth: Date | null
  gender: string | null
  address: string | null
  city: string | null
  country: string | null
  profile_image_url: string | null
  bio: string | null
  university: string | null
  degree: string | null
  field_of_study: string | null
  graduation_year: number | null
  gpa: number | null
  skills: string | null
  languages: string | null
  certifications: string | null
  work_experience: string | null
  portfolio_url: string | null
  linkedin_url: string | null
  github_url: string | null
  resume_url: string | null
  availability_status: string
  preferred_locations: string | null
  preferred_industries: string | null
  created_at: Date
  updated_at: Date
}

function mapRowToProfile(row: StudentProfileRow): StudentProfile {
  return {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone || undefined,
    dateOfBirth: row.date_of_birth || undefined,
    gender: row.gender as StudentProfile['gender'],
    address: row.address || undefined,
    city: row.city || undefined,
    country: row.country || undefined,
    profileImageUrl: row.profile_image_url || undefined,
    bio: row.bio || undefined,
    university: row.university || undefined,
    degree: row.degree || undefined,
    fieldOfStudy: row.field_of_study || undefined,
    graduationYear: row.graduation_year || undefined,
    gpa: row.gpa || undefined,
    skills: row.skills ? JSON.parse(row.skills) : [],
    languages: row.languages ? JSON.parse(row.languages) : [],
    certifications: row.certifications ? JSON.parse(row.certifications) : [],
    workExperience: row.work_experience ? JSON.parse(row.work_experience) : [],
    portfolioUrl: row.portfolio_url || undefined,
    linkedinUrl: row.linkedin_url || undefined,
    githubUrl: row.github_url || undefined,
    resumeUrl: row.resume_url || undefined,
    availabilityStatus: row.availability_status as StudentProfile['availabilityStatus'],
    preferredLocations: row.preferred_locations ? JSON.parse(row.preferred_locations) : [],
    preferredIndustries: row.preferred_industries ? JSON.parse(row.preferred_industries) : [],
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

    if (user.role !== 'student') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const profile = await queryOne<StudentProfileRow>(
      'SELECT * FROM student_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!profile) {
      return NextResponse.json({ profile: null })
    }

    return NextResponse.json({ profile: mapRowToProfile(profile) })
  } catch (error) {
    console.error('Get student profile error:', error)
    return NextResponse.json({ error: 'Failed to get profile' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'student') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const body = await request.json()
    const result = studentProfileSchema.safeParse(body)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = result.data

    // Check if profile already exists
    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM student_profiles WHERE user_id = ?',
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
      `INSERT INTO student_profiles (
        id, user_id, first_name, last_name, phone, date_of_birth, gender,
        address, city, country, bio, university, degree, field_of_study,
        graduation_year, gpa, skills, languages, certifications, work_experience,
        portfolio_url, linkedin_url, github_url, availability_status,
        preferred_locations, preferred_industries
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        data.firstName,
        data.lastName,
        data.phone || null,
        data.dateOfBirth || null,
        data.gender || null,
        data.address || null,
        data.city || null,
        data.country || null,
        data.bio || null,
        data.university || null,
        data.degree || null,
        data.fieldOfStudy || null,
        data.graduationYear || null,
        data.gpa || null,
        JSON.stringify(data.skills),
        JSON.stringify(data.languages),
        JSON.stringify(data.certifications),
        JSON.stringify(data.workExperience),
        data.portfolioUrl || null,
        data.linkedinUrl || null,
        data.githubUrl || null,
        data.availabilityStatus,
        JSON.stringify(data.preferredLocations),
        JSON.stringify(data.preferredIndustries),
      ]
    )

    // Refresh auth token with profile ID
    const newToken = await refreshAuthToken()
    if (newToken) {
      await setAuthCookie(newToken)
    }

    const profile = await queryOne<StudentProfileRow>(
      'SELECT * FROM student_profiles WHERE id = ?',
      [id]
    )

    return NextResponse.json({
      message: 'Profile created successfully',
      profile: profile ? mapRowToProfile(profile) : null,
    })
  } catch (error) {
    console.error('Create student profile error:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'student') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const body = await request.json()
    const result = studentProfileSchema.safeParse(body)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const data = result.data

    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM student_profiles WHERE user_id = ?',
      [user.id]
    )

    if (!existing) {
      return NextResponse.json(
        { error: 'Profile not found. Use POST to create.' },
        { status: 404 }
      )
    }

    await execute(
      `UPDATE student_profiles SET
        first_name = ?, last_name = ?, phone = ?, date_of_birth = ?, gender = ?,
        address = ?, city = ?, country = ?, bio = ?, university = ?, degree = ?,
        field_of_study = ?, graduation_year = ?, gpa = ?, skills = ?, languages = ?,
        certifications = ?, work_experience = ?, portfolio_url = ?, linkedin_url = ?,
        github_url = ?, availability_status = ?, preferred_locations = ?,
        preferred_industries = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?`,
      [
        data.firstName,
        data.lastName,
        data.phone || null,
        data.dateOfBirth || null,
        data.gender || null,
        data.address || null,
        data.city || null,
        data.country || null,
        data.bio || null,
        data.university || null,
        data.degree || null,
        data.fieldOfStudy || null,
        data.graduationYear || null,
        data.gpa || null,
        JSON.stringify(data.skills),
        JSON.stringify(data.languages),
        JSON.stringify(data.certifications),
        JSON.stringify(data.workExperience),
        data.portfolioUrl || null,
        data.linkedinUrl || null,
        data.githubUrl || null,
        data.availabilityStatus,
        JSON.stringify(data.preferredLocations),
        JSON.stringify(data.preferredIndustries),
        user.id,
      ]
    )

    const profile = await queryOne<StudentProfileRow>(
      'SELECT * FROM student_profiles WHERE user_id = ?',
      [user.id]
    )

    return NextResponse.json({
      message: 'Profile updated successfully',
      profile: profile ? mapRowToProfile(profile) : null,
    })
  } catch (error) {
    console.error('Update student profile error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
