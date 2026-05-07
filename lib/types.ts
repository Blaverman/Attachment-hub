// User Types
export type UserRole = 'student' | 'employer' | 'admin'

export interface User {
  id: string
  email: string
  role: UserRole
  emailVerified: boolean
  twoFactorEnabled: boolean
  twoFactorOtp?: string
  twoFactorOtpExpiry?: Date
  createdAt: Date
  updatedAt: Date
}

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  profileId?: string
  twoFactorEnabled?: boolean
}

// Student Profile Types
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say'
export type AvailabilityStatus = 'available' | 'not_available' | 'open_to_offers'

export interface StudentProfile {
  id: string
  userId: string
  firstName: string
  lastName: string
  phone?: string
  dateOfBirth?: Date
  gender?: Gender
  address?: string
  city?: string
  country?: string
  profileImageUrl?: string
  bio?: string
  university?: string
  degree?: string
  fieldOfStudy?: string
  graduationYear?: number
  gpa?: number
  skills: string[]
  languages: string[]
  certifications: Certification[]
  workExperience: WorkExperience[]
  portfolioUrl?: string
  linkedinUrl?: string
  githubUrl?: string
  resumeUrl?: string
  availabilityStatus: AvailabilityStatus
  preferredLocations: string[]
  preferredIndustries: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Certification {
  name: string
  issuer: string
  issueDate: string
  expiryDate?: string
  credentialUrl?: string
}

export interface WorkExperience {
  title: string
  company: string
  location?: string
  startDate: string
  endDate?: string
  current: boolean
  description?: string
}

// Employer Profile Types
export type CompanySize = '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+'

export interface EmployerProfile {
  id: string
  userId: string
  companyName: string
  companyLogoUrl?: string
  industry?: string
  companySize?: CompanySize
  foundedYear?: number
  website?: string
  description?: string
  headquartersCity?: string
  headquartersCountry?: string
  contactPersonName?: string
  contactPersonTitle?: string
  contactPhone?: string
  linkedinUrl?: string
  verified: boolean
  createdAt: Date
  updatedAt: Date
}

// Opportunity Types
export type LocationType = 'onsite' | 'remote' | 'hybrid'
export type CompensationType = 'paid' | 'unpaid' | 'stipend'
export type EducationLevel = 'high_school' | 'undergraduate' | 'graduate' | 'any'
export type OpportunityStatus = 'draft' | 'active' | 'paused' | 'closed' | 'filled'

export interface Opportunity {
  id: string
  employerId: string
  title: string
  description: string
  requirements?: string
  responsibilities?: string
  industry?: string
  locationType: LocationType
  city?: string
  country?: string
  durationMonths?: number
  startDate?: Date
  endDate?: Date
  compensationType: CompensationType
  compensationAmount?: number
  compensationCurrency: string
  positionsAvailable: number
  positionsFilled: number
  requiredSkills: string[]
  preferredSkills: string[]
  minGpa?: number
  requiredEducationLevel: EducationLevel
  applicationDeadline?: Date
  status: OpportunityStatus
  viewsCount: number
  createdAt: Date
  updatedAt: Date
  // Joined fields
  employer?: EmployerProfile
}

// Application Types
export type ApplicationStatus = 
  | 'pending' 
  | 'reviewed' 
  | 'shortlisted' 
  | 'interview_scheduled' 
  | 'interviewed' 
  | 'selected' 
  | 'waitlisted' 
  | 'rejected' 
  | 'withdrawn'

export type InterviewType = 'in_person' | 'video' | 'phone'

export interface Application {
  id: string
  opportunityId: string
  studentId: string
  coverLetter?: string
  cvUrl?: string
  additionalDocuments: string[]
  answers: Record<string, string>
  status: ApplicationStatus
  matchScore?: number
  gpaScore?: number
  skillsScore?: number
  experienceScore?: number
  employerNotes?: string
  interviewDate?: Date
  interviewType?: InterviewType
  interviewLink?: string
  offerLetterUrl?: string
  offerExtendedAt?: Date
  offerAcceptedAt?: Date
  offerRejectedAt?: Date
  rejectionReason?: string
  createdAt: Date
  updatedAt: Date
  // Joined fields
  opportunity?: Opportunity
  student?: StudentProfile
}

// Notification Types
export type NotificationType = 
  | 'application_received' 
  | 'application_status' 
  | 'interview_scheduled' 
  | 'offer_received' 
  | 'new_opportunity' 
  | 'message' 
  | 'system'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  link?: string
  readStatus: boolean
  createdAt: Date
}

// Chat Types
export interface ChatMessage {
  id: string
  userId: string
  role: 'user' | 'assistant'
  content: string
  createdAt: Date
}

// Analytics Types
export interface AnalyticsEvent {
  id: string
  eventType: string
  userId?: string
  opportunityId?: string
  applicationId?: string
  metadata?: Record<string, unknown>
  createdAt: Date
}

// Dashboard Statistics
export interface StudentDashboardStats {
  applicationsCount: number
  shortlistedCount: number
  interviewsCount: number
  savedOpportunitiesCount: number
  matchScore: number
}

export interface EmployerDashboardStats {
  activeOpportunitiesCount: number
  totalApplicationsCount: number
  shortlistedCount: number
  positionsFilled: number
  averageMatchScore: number
}

export interface AdminDashboardStats {
  totalStudents: number
  totalEmployers: number
  totalOpportunities: number
  totalApplications: number
  placementRate: number
  activeUsersThisMonth: number
}

// Filter Types
export interface OpportunityFilters {
  search?: string
  industry?: string
  locationType?: LocationType
  city?: string
  country?: string
  compensationType?: CompensationType
  minGpa?: number
  skills?: string[]
  status?: OpportunityStatus
}

export interface ApplicationFilters {
  status?: ApplicationStatus
  opportunityId?: string
  studentId?: string
  minMatchScore?: number
}
