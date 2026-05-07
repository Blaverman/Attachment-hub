import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne, execute } from '@/lib/db'
import { applicationSchema } from '@/lib/validations'
import { calculateMatchScore } from '@/lib/matching'
import { v4 as uuidv4 } from 'uuid'
import type { Application, StudentProfile, Opportunity } from '@/lib/types'

interface ApplicationRow {
  id: string
  opportunity_id: string
  student_id: string
  cover_letter: string | null
  cv_url: string | null
  additional_documents: string | null
  answers: string | null
  status: string
  match_score: number | null
  gpa_score: number | null
  skills_score: number | null
  experience_score: number | null
  employer_notes: string | null
  interview_date: Date | null
  interview_type: string | null
  interview_link: string | null
  offer_letter_url: string | null
  offer_extended_at: Date | null
  offer_accepted_at: Date | null
  offer_rejected_at: Date | null
  rejection_reason: string | null
  created_at: Date
  updated_at: Date
  // Joined opportunity fields
  opp_title?: string
  opp_company_name?: string
  opp_status?: string
  // Joined student fields
  student_first_name?: string
  student_last_name?: string
  student_gpa?: number
  student_university?: string
}

function mapRowToApplication(row: ApplicationRow): Application {
  const application: Application = {
    id: row.id,
    opportunityId: row.opportunity_id,
    studentId: row.student_id,
    coverLetter: row.cover_letter || undefined,
    cvUrl: row.cv_url || undefined,
    additionalDocuments: row.additional_documents ? JSON.parse(row.additional_documents) : [],
    answers: row.answers ? JSON.parse(row.answers) : {},
    status: row.status as Application['status'],
    matchScore: row.match_score || undefined,
    gpaScore: row.gpa_score || undefined,
    skillsScore: row.skills_score || undefined,
    experienceScore: row.experience_score || undefined,
    employerNotes: row.employer_notes || undefined,
    interviewDate: row.interview_date || undefined,
    interviewType: row.interview_type as Application['interviewType'],
    interviewLink: row.interview_link || undefined,
    offerLetterUrl: row.offer_letter_url || undefined,
    offerExtendedAt: row.offer_extended_at || undefined,
    offerAcceptedAt: row.offer_accepted_at || undefined,
    offerRejectedAt: row.offer_rejected_at || undefined,
    rejectionReason: row.rejection_reason || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }

  if (row.opp_title) {
    application.opportunity = {
      id: row.opportunity_id,
      title: row.opp_title,
      status: row.opp_status as Opportunity['status'],
      employer: row.opp_company_name ? {
        companyName: row.opp_company_name,
      } : undefined,
    } as Opportunity
  }

  if (row.student_first_name) {
    application.student = {
      id: row.student_id,
      firstName: row.student_first_name,
      lastName: row.student_last_name || '',
      gpa: row.student_gpa,
      university: row.student_university,
    } as StudentProfile
  }

  return application
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const opportunityId = searchParams.get('opportunityId')
    const status = searchParams.get('status')

    let sql: string
    const params: unknown[] = []

    if (user.role === 'student') {
      // Get student profile
      const student = await queryOne<{ id: string }>(
        'SELECT id FROM student_profiles WHERE user_id = ?',
        [user.id]
      )

      if (!student) {
        return NextResponse.json({ applications: [] })
      }

      sql = `
        SELECT a.*, 
          o.title as opp_title, o.status as opp_status,
          ep.company_name as opp_company_name
        FROM applications a
        JOIN opportunities o ON a.opportunity_id = o.id
        JOIN employer_profiles ep ON o.employer_id = ep.id
        WHERE a.student_id = ?
      `
      params.push(student.id)

      if (status) {
        sql += ' AND a.status = ?'
        params.push(status)
      }

      sql += ' ORDER BY a.created_at DESC'
    } else if (user.role === 'employer') {
      // Get employer profile
      const employer = await queryOne<{ id: string }>(
        'SELECT id FROM employer_profiles WHERE user_id = ?',
        [user.id]
      )

      if (!employer) {
        return NextResponse.json({ applications: [] })
      }

      sql = `
        SELECT a.*,
          o.title as opp_title, o.status as opp_status,
          sp.first_name as student_first_name, sp.last_name as student_last_name,
          sp.gpa as student_gpa, sp.university as student_university
        FROM applications a
        JOIN opportunities o ON a.opportunity_id = o.id
        JOIN student_profiles sp ON a.student_id = sp.id
        WHERE o.employer_id = ?
      `
      params.push(employer.id)

      if (opportunityId) {
        sql += ' AND a.opportunity_id = ?'
        params.push(opportunityId)
      }

      if (status) {
        sql += ' AND a.status = ?'
        params.push(status)
      }

      sql += ' ORDER BY a.match_score DESC, a.created_at DESC'
    } else {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const rows = await query<ApplicationRow[]>(sql, params)
    const applications = rows.map(mapRowToApplication)

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('Get applications error:', error)
    return NextResponse.json({ error: 'Failed to get applications' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    if (user.role !== 'student') {
      return NextResponse.json({ error: 'Only students can apply' }, { status: 403 })
    }

    // Get student profile
    const student = await queryOne<StudentProfile & { id: string; skills: string; work_experience: string; preferred_locations: string }>(
      `SELECT * FROM student_profiles WHERE user_id = ?`,
      [user.id]
    )

    if (!student) {
      return NextResponse.json(
        { error: 'Please complete your profile before applying' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { opportunityId, ...applicationData } = body

    if (!opportunityId) {
      return NextResponse.json({ error: 'Opportunity ID is required' }, { status: 400 })
    }

    const result = applicationSchema.safeParse(applicationData)
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    // Check if opportunity exists and is active
    const opportunity = await queryOne<Opportunity & { required_skills: string; preferred_skills: string }>(
      'SELECT * FROM opportunities WHERE id = ? AND status = ?',
      [opportunityId, 'active']
    )

    if (!opportunity) {
      return NextResponse.json(
        { error: 'Opportunity not found or not accepting applications' },
        { status: 404 }
      )
    }

    // Check if already applied
    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM applications WHERE opportunity_id = ? AND student_id = ?',
      [opportunityId, student.id]
    )

    if (existing) {
      return NextResponse.json(
        { error: 'You have already applied to this opportunity' },
        { status: 409 }
      )
    }

    // Validate industry and field of study matching
    const fieldOfStudy = (student as any).fieldOfStudy || (student as any).field_of_study
    if (opportunity.industry && fieldOfStudy) {
      const studentFieldOfStudy = (fieldOfStudy || '').toLowerCase().trim()
      const opportunityIndustry = (opportunity.industry || '').toLowerCase().trim()
      
      // Check for basic matching - this is a simple check, can be enhanced
      const industryKeywords = opportunityIndustry.split(/\s+|,/)
      const fieldKeywords = studentFieldOfStudy.split(/\s+|,/)
      
      const hasMatch = industryKeywords.some((keyword: string) => 
        fieldKeywords.some((field: string) => field.includes(keyword) || keyword.includes(field))
      )

      if (!hasMatch) {
        return NextResponse.json(
          { error: `Your field of study (${fieldOfStudy}) does not match this opportunity's industry requirements (${opportunity.industry})` },
          { status: 400 }
        )
      }
    }

    // Calculate match score
    const studentProfile: StudentProfile = {
      ...student,
      skills: typeof student.skills === 'string' ? JSON.parse(student.skills) : student.skills || [],
      workExperience: typeof student.work_experience === 'string' ? JSON.parse(student.work_experience) : [],
      preferredLocations: typeof student.preferred_locations === 'string' ? JSON.parse(student.preferred_locations) : [],
    } as StudentProfile

    const opp: Opportunity = {
      ...opportunity,
      requiredSkills: typeof opportunity.required_skills === 'string' ? JSON.parse(opportunity.required_skills) : [],
      preferredSkills: typeof opportunity.preferred_skills === 'string' ? JSON.parse(opportunity.preferred_skills) : [],
    } as Opportunity

    const matchResult = calculateMatchScore(studentProfile, opp)

    const data = result.data
    const id = uuidv4()

    // Auto-approve if match score meets threshold (75% or higher)
    const AUTO_APPROVE_THRESHOLD = 0.75
    const autoApproved = matchResult.overallScore >= AUTO_APPROVE_THRESHOLD
    const initialStatus = autoApproved ? 'shortlisted' : 'pending'

    // Try to insert with cv_url - if column doesn't exist, it will fail gracefully and insert without it
    try {
      await execute(
        `INSERT INTO applications (
          id, opportunity_id, student_id, cover_letter, cv_url, additional_documents,
          answers, status, match_score, gpa_score, skills_score, experience_score
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          opportunityId,
          student.id,
          data.coverLetter || null,
          data.cvUrl || null,
          JSON.stringify(data.additionalDocuments),
          JSON.stringify(data.answers),
          initialStatus,
          matchResult.overallScore,
          matchResult.gpaScore,
          matchResult.skillsScore,
          matchResult.experienceScore,
        ]
      )
    } catch (dbError: any) {
      // If cv_url column doesn't exist, insert without it
      if (dbError.message && dbError.message.includes('cv_url')) {
        await execute(
          `INSERT INTO applications (
            id, opportunity_id, student_id, cover_letter, additional_documents,
            answers, status, match_score, gpa_score, skills_score, experience_score
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            opportunityId,
            student.id,
            data.coverLetter || null,
            JSON.stringify(data.additionalDocuments),
            JSON.stringify(data.answers),
            initialStatus,
            matchResult.overallScore,
            matchResult.gpaScore,
            matchResult.skillsScore,
            matchResult.experienceScore,
          ]
        )
      } else {
        throw dbError
      }
    }

    return NextResponse.json({
      message: autoApproved 
        ? 'Application submitted and automatically approved due to excellent match!' 
        : 'Application submitted successfully',
      applicationId: id,
      matchScore: matchResult.overallScore,
      autoApproved,
      status: initialStatus,
    })
  } catch (error) {
    console.error('Submit application error:', error)
    return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 })
  }
}
