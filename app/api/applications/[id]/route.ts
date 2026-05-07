import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { queryOne, execute } from '@/lib/db'
import { applicationStatusSchema } from '@/lib/validations'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params

    const application = await queryOne<{
      id: string
      opportunity_id: string
      student_id: string
      cover_letter: string | null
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
      created_at: Date
      updated_at: Date
      // Opportunity
      opp_title: string
      opp_description: string
      opp_company_name: string
      opp_city: string | null
      opp_country: string | null
      // Student
      student_first_name: string
      student_last_name: string
      student_email: string
      student_gpa: number | null
      student_university: string | null
      student_skills: string | null
      student_resume_url: string | null
      student_user_id: string
      // Employer user
      employer_user_id: string
    }>(
      `SELECT a.*,
        o.title as opp_title, o.description as opp_description,
        o.city as opp_city, o.country as opp_country,
        ep.company_name as opp_company_name, ep.user_id as employer_user_id,
        sp.first_name as student_first_name, sp.last_name as student_last_name,
        sp.gpa as student_gpa, sp.university as student_university,
        sp.skills as student_skills, sp.resume_url as student_resume_url,
        sp.user_id as student_user_id,
        u.email as student_email
      FROM applications a
      JOIN opportunities o ON a.opportunity_id = o.id
      JOIN employer_profiles ep ON o.employer_id = ep.id
      JOIN student_profiles sp ON a.student_id = sp.id
      JOIN users u ON sp.user_id = u.id
      WHERE a.id = ?`,
      [id]
    )

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    // Check authorization
    const isStudent = user.id === application.student_user_id
    const isEmployer = user.id === application.employer_user_id

    if (!isStudent && !isEmployer && user.role !== 'admin') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    return NextResponse.json({
      application: {
        id: application.id,
        opportunityId: application.opportunity_id,
        studentId: application.student_id,
        coverLetter: application.cover_letter,
        additionalDocuments: application.additional_documents ? JSON.parse(application.additional_documents) : [],
        answers: application.answers ? JSON.parse(application.answers) : {},
        status: application.status,
        matchScore: application.match_score,
        gpaScore: application.gpa_score,
        skillsScore: application.skills_score,
        experienceScore: application.experience_score,
        employerNotes: isEmployer ? application.employer_notes : undefined,
        interviewDate: application.interview_date,
        interviewType: application.interview_type,
        interviewLink: application.interview_link,
        offerLetterUrl: application.offer_letter_url,
        createdAt: application.created_at,
        updatedAt: application.updated_at,
        opportunity: {
          title: application.opp_title,
          description: application.opp_description,
          city: application.opp_city,
          country: application.opp_country,
          employer: {
            companyName: application.opp_company_name,
          },
        },
        student: {
          firstName: application.student_first_name,
          lastName: application.student_last_name,
          email: application.student_email,
          gpa: application.student_gpa,
          university: application.student_university,
          skills: application.student_skills ? JSON.parse(application.student_skills) : [],
          resumeUrl: application.student_resume_url,
        },
      },
    })
  } catch (error) {
    console.error('Get application error:', error)
    return NextResponse.json({ error: 'Failed to get application' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params

    // Get application with employer info
    const application = await queryOne<{
      id: string
      student_user_id: string
      employer_user_id: string
      status: string
    }>(
      `SELECT a.id, a.status, sp.user_id as student_user_id, ep.user_id as employer_user_id
       FROM applications a
       JOIN opportunities o ON a.opportunity_id = o.id
       JOIN employer_profiles ep ON o.employer_id = ep.id
       JOIN student_profiles sp ON a.student_id = sp.id
       WHERE a.id = ?`,
      [id]
    )

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    const body = await request.json()

    // Student can only withdraw
    if (user.id === application.student_user_id) {
      if (body.status !== 'withdrawn') {
        return NextResponse.json(
          { error: 'Students can only withdraw applications' },
          { status: 403 }
        )
      }

      await execute(
        'UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['withdrawn', id]
      )

      return NextResponse.json({ message: 'Application withdrawn' })
    }

    // Employer can update status
    if (user.id === application.employer_user_id || user.role === 'admin') {
      const result = applicationStatusSchema.safeParse(body)
      if (!result.success) {
        return NextResponse.json(
          { error: result.error.errors[0].message },
          { status: 400 }
        )
      }

      const data = result.data
      const updates: string[] = ['status = ?', 'updated_at = CURRENT_TIMESTAMP']
      const values: unknown[] = [data.status]

      if (data.employerNotes !== undefined) {
        updates.push('employer_notes = ?')
        values.push(data.employerNotes)
      }

      if (data.interviewDate) {
        updates.push('interview_date = ?')
        values.push(data.interviewDate)
      }

      if (data.interviewType) {
        updates.push('interview_type = ?')
        values.push(data.interviewType)
      }

      if (data.interviewLink !== undefined) {
        updates.push('interview_link = ?')
        values.push(data.interviewLink || null)
      }

      if (data.rejectionReason) {
        updates.push('rejection_reason = ?')
        values.push(data.rejectionReason)
      }

      if (data.status === 'selected') {
        updates.push('offer_extended_at = CURRENT_TIMESTAMP')
      }

      values.push(id)

      await execute(
        `UPDATE applications SET ${updates.join(', ')} WHERE id = ?`,
        values
      )

      return NextResponse.json({ message: 'Application updated' })
    }

    return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
  } catch (error) {
    console.error('Update application error:', error)
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
  }
}
