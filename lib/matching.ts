import type { StudentProfile, Opportunity } from './types'

// Matching weights
const WEIGHTS = {
  skills: 0.40,
  gpa: 0.30,
  location: 0.20,
  experience: 0.10,
}

interface MatchResult {
  overallScore: number
  skillsScore: number
  gpaScore: number
  locationScore: number
  experienceScore: number
  matchedSkills: string[]
  missingSkills: string[]
}

// Calculate match score between a student and an opportunity
export function calculateMatchScore(
  student: StudentProfile,
  opportunity: Opportunity
): MatchResult {
  const skillsResult = calculateSkillsMatch(student.skills, opportunity.requiredSkills, opportunity.preferredSkills)
  const gpaScore = calculateGpaScore(student.gpa, opportunity.minGpa)
  const locationScore = calculateLocationScore(student, opportunity)
  const experienceScore = calculateExperienceScore(student.workExperience?.length || 0)

  const overallScore = 
    skillsResult.score * WEIGHTS.skills +
    gpaScore * WEIGHTS.gpa +
    locationScore * WEIGHTS.location +
    experienceScore * WEIGHTS.experience

  return {
    overallScore: Math.round(overallScore * 100) / 100,
    skillsScore: Math.round(skillsResult.score * 100) / 100,
    gpaScore: Math.round(gpaScore * 100) / 100,
    locationScore: Math.round(locationScore * 100) / 100,
    experienceScore: Math.round(experienceScore * 100) / 100,
    matchedSkills: skillsResult.matched,
    missingSkills: skillsResult.missing,
  }
}

// Calculate skills match score
function calculateSkillsMatch(
  studentSkills: string[],
  requiredSkills: string[],
  preferredSkills: string[]
): { score: number; matched: string[]; missing: string[] } {
  const normalizedStudentSkills = studentSkills.map(s => s.toLowerCase().trim())
  const normalizedRequired = requiredSkills.map(s => s.toLowerCase().trim())
  const normalizedPreferred = preferredSkills.map(s => s.toLowerCase().trim())

  const matchedRequired = normalizedRequired.filter(skill => 
    normalizedStudentSkills.some(s => s.includes(skill) || skill.includes(s))
  )
  const matchedPreferred = normalizedPreferred.filter(skill =>
    normalizedStudentSkills.some(s => s.includes(skill) || skill.includes(s))
  )

  const missingRequired = normalizedRequired.filter(skill => 
    !normalizedStudentSkills.some(s => s.includes(skill) || skill.includes(s))
  )

  // Required skills are worth more than preferred
  const requiredWeight = 0.7
  const preferredWeight = 0.3

  let score = 0
  if (normalizedRequired.length > 0) {
    score += (matchedRequired.length / normalizedRequired.length) * requiredWeight
  } else {
    score += requiredWeight // Full score if no required skills specified
  }

  if (normalizedPreferred.length > 0) {
    score += (matchedPreferred.length / normalizedPreferred.length) * preferredWeight
  } else {
    score += preferredWeight // Full score if no preferred skills specified
  }

  return {
    score,
    matched: [...matchedRequired, ...matchedPreferred],
    missing: missingRequired,
  }
}

// Calculate GPA score
function calculateGpaScore(studentGpa?: number, minGpa?: number): number {
  if (!minGpa) return 1 // No GPA requirement, full score
  if (!studentGpa) return 0.5 // No GPA provided, partial score

  if (studentGpa >= minGpa) {
    // Above minimum, scale based on how much above
    const excess = studentGpa - minGpa
    const maxExcess = 4 - minGpa
    return 0.8 + (excess / maxExcess) * 0.2
  } else {
    // Below minimum, scale based on how close
    return (studentGpa / minGpa) * 0.7
  }
}

// Calculate location preference score
function calculateLocationScore(student: StudentProfile, opportunity: Opportunity): number {
  // Remote opportunities always score high for location
  if (opportunity.locationType === 'remote') return 1

  // Check if student has location preferences
  if (!student.preferredLocations || student.preferredLocations.length === 0) {
    return 0.8 // Neutral if no preferences
  }

  const opportunityLocation = [opportunity.city, opportunity.country]
    .filter(Boolean)
    .map(l => l?.toLowerCase())

  const studentLocations = student.preferredLocations.map(l => l.toLowerCase())

  // Check for location match
  const hasMatch = opportunityLocation.some(loc => 
    studentLocations.some(sl => loc?.includes(sl) || sl.includes(loc || ''))
  )

  return hasMatch ? 1 : 0.5
}

// Calculate experience score based on work history
function calculateExperienceScore(experienceCount: number): number {
  if (experienceCount >= 3) return 1
  if (experienceCount === 2) return 0.9
  if (experienceCount === 1) return 0.7
  return 0.5 // No experience but still eligible
}

// Generate GPA-based rating (out of 5 stars)
export function calculateGpaRating(gpa?: number): number {
  if (!gpa) return 2.5
  // Convert 4.0 scale to 5 stars
  return Math.min(5, (gpa / 4) * 5)
}

// Sort opportunities by match score for a student
export function sortByMatchScore(
  opportunities: Opportunity[],
  student: StudentProfile
): Array<Opportunity & { matchResult: MatchResult }> {
  return opportunities
    .map(opp => ({
      ...opp,
      matchResult: calculateMatchScore(student, opp),
    }))
    .sort((a, b) => b.matchResult.overallScore - a.matchResult.overallScore)
}

// Get recommended opportunities (score > 0.6)
export function getRecommendedOpportunities(
  opportunities: Opportunity[],
  student: StudentProfile,
  limit: number = 10
): Array<Opportunity & { matchResult: MatchResult }> {
  return sortByMatchScore(opportunities, student)
    .filter(opp => opp.matchResult.overallScore >= 0.6)
    .slice(0, limit)
}

// Rank applications by match score for shortlisting
export function rankApplicationsForShortlist(
  applications: Array<{ student: StudentProfile; applicationId: string }>,
  opportunity: Opportunity
): Array<{ applicationId: string; matchResult: MatchResult }> {
  return applications
    .map(app => ({
      applicationId: app.applicationId,
      matchResult: calculateMatchScore(app.student, opportunity),
    }))
    .sort((a, b) => b.matchResult.overallScore - a.matchResult.overallScore)
}
