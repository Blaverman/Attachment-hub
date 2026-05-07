import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { query, queryOne } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'overview'

    if (user.role === 'admin') {
      return getAdminAnalytics(type)
    } else if (user.role === 'employer') {
      return getEmployerAnalytics(user.id, type)
    } else if (user.role === 'student') {
      return getStudentAnalytics(user.id, type)
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Failed to get analytics' }, { status: 500 })
  }
}

async function getAdminAnalytics(type: string) {
  if (type === 'overview') {
    const [
      totalStudents,
      totalEmployers,
      totalOpportunities,
      totalApplications,
      placementStats,
      monthlyApplications,
      topIndustries,
    ] = await Promise.all([
      queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = ?', ['student']),
      queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = ?', ['employer']),
      queryOne<{ count: number }>('SELECT COUNT(*) as count FROM opportunities'),
      queryOne<{ count: number }>('SELECT COUNT(*) as count FROM applications'),
      queryOne<{ selected: number; total: number }>(
        `SELECT 
          SUM(CASE WHEN status = 'selected' THEN 1 ELSE 0 END) as selected,
          COUNT(*) as total
         FROM applications`
      ),
      query<{ month: string; count: number }[]>(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count
         FROM applications
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
         GROUP BY month
         ORDER BY month`
      ),
      query<{ industry: string; count: number }[]>(
        `SELECT industry, COUNT(*) as count
         FROM opportunities
         WHERE industry IS NOT NULL
         GROUP BY industry
         ORDER BY count DESC
         LIMIT 10`
      ),
    ])

    const placementRate = placementStats?.total 
      ? ((placementStats.selected || 0) / placementStats.total) * 100 
      : 0

    return NextResponse.json({
      overview: {
        totalStudents: totalStudents?.count || 0,
        totalEmployers: totalEmployers?.count || 0,
        totalOpportunities: totalOpportunities?.count || 0,
        totalApplications: totalApplications?.count || 0,
        placementRate: Math.round(placementRate * 10) / 10,
      },
      charts: {
        monthlyApplications,
        topIndustries,
      },
    })
  }

  if (type === 'applications') {
    const statusDistribution = await query<{ status: string; count: number }[]>(
      `SELECT status, COUNT(*) as count FROM applications GROUP BY status`
    )

    const avgMatchScore = await queryOne<{ avg: number }>(
      'SELECT AVG(match_score) as avg FROM applications WHERE match_score IS NOT NULL'
    )

    return NextResponse.json({
      statusDistribution,
      avgMatchScore: Math.round((avgMatchScore?.avg || 0) * 100) / 100,
    })
  }

  return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 })
}

async function getEmployerAnalytics(userId: string, type: string) {
  const employer = await queryOne<{ id: string }>(
    'SELECT id FROM employer_profiles WHERE user_id = ?',
    [userId]
  )

  if (!employer) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  if (type === 'overview') {
    const [
      opportunityStats,
      applicationStats,
      recentApplications,
      applicationsByOpportunity,
    ] = await Promise.all([
      queryOne<{ active: number; total: number; filled: number }>(
        `SELECT 
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
          SUM(CASE WHEN status = 'filled' THEN 1 ELSE 0 END) as filled,
          COUNT(*) as total
         FROM opportunities WHERE employer_id = ?`,
        [employer.id]
      ),
      queryOne<{ total: number; shortlisted: number; selected: number }>(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN a.status = 'shortlisted' THEN 1 ELSE 0 END) as shortlisted,
          SUM(CASE WHEN a.status = 'selected' THEN 1 ELSE 0 END) as selected
         FROM applications a
         JOIN opportunities o ON a.opportunity_id = o.id
         WHERE o.employer_id = ?`,
        [employer.id]
      ),
      query<{ date: string; count: number }[]>(
        `SELECT DATE(a.created_at) as date, COUNT(*) as count
         FROM applications a
         JOIN opportunities o ON a.opportunity_id = o.id
         WHERE o.employer_id = ? AND a.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
         GROUP BY date
         ORDER BY date`,
        [employer.id]
      ),
      query<{ title: string; count: number }[]>(
        `SELECT o.title, COUNT(a.id) as count
         FROM opportunities o
         LEFT JOIN applications a ON o.id = a.opportunity_id
         WHERE o.employer_id = ? AND o.title IS NOT NULL
         GROUP BY o.id, o.title
         ORDER BY count DESC
         LIMIT 10`,
        [employer.id]
      ),
    ])

    return NextResponse.json({
      overview: {
        activeOpportunities: opportunityStats?.active || 0,
        totalOpportunities: opportunityStats?.total || 0,
        positionsFilled: opportunityStats?.filled || 0,
        totalApplications: applicationStats?.total || 0,
        shortlisted: applicationStats?.shortlisted || 0,
        selected: applicationStats?.selected || 0,
      },
      charts: {
        recentApplications,
        applicationsByOpportunity,
      },
    })
  }

  return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 })
}

async function getStudentAnalytics(userId: string, type: string) {
  const student = await queryOne<{ id: string }>(
    'SELECT id FROM student_profiles WHERE user_id = ?',
    [userId]
  )

  if (!student) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  if (type === 'overview') {
    const [
      applicationStats,
      statusBreakdown,
      avgMatchScore,
    ] = await Promise.all([
      queryOne<{ total: number; shortlisted: number; interviews: number; offers: number }>(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status IN ('shortlisted', 'interview_scheduled', 'interviewed', 'selected', 'waitlisted') THEN 1 ELSE 0 END) as shortlisted,
          SUM(CASE WHEN status IN ('interview_scheduled', 'interviewed') THEN 1 ELSE 0 END) as interviews,
          SUM(CASE WHEN status = 'selected' THEN 1 ELSE 0 END) as offers
         FROM applications WHERE student_id = ?`,
        [student.id]
      ),
      query<{ status: string; count: number }[]>(
        `SELECT status, COUNT(*) as count FROM applications WHERE student_id = ? GROUP BY status`,
        [student.id]
      ),
      queryOne<{ avg: number }>(
        'SELECT AVG(match_score) as avg FROM applications WHERE student_id = ? AND match_score IS NOT NULL',
        [student.id]
      ),
    ])

    return NextResponse.json({
      overview: {
        totalApplications: applicationStats?.total || 0,
        shortlisted: applicationStats?.shortlisted || 0,
        interviews: applicationStats?.interviews || 0,
        offers: applicationStats?.offers || 0,
        avgMatchScore: Math.round((avgMatchScore?.avg || 0) * 100),
      },
      charts: {
        statusBreakdown,
      },
    })
  }

  return NextResponse.json({ error: 'Invalid analytics type' }, { status: 400 })
}
