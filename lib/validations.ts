import { z } from 'zod'

// Auth Schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
  role: z.enum(['student', 'employer']),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/^[a-zA-Z0-9@$!%*?&\-_]+$/, 'Password contains invalid characters'),
  confirmPassword: z.string().min(1, 'Confirm password is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const forgotPasswordSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email address')
    .trim()
    .toLowerCase(),
})

// Student Profile Schema
export const studentProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string({ required_error: 'Please select a country' }).min(1, 'Please select a country').optional(),
  bio: z.string().max(1000, 'Bio must be less than 1000 characters').optional(),
  university: z.string({ required_error: 'Please select your institution' }).min(1, 'Please select your institution').optional(),
  degree: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  graduationYear: z.number().min(1900).max(2100).optional(),
  gpa: z.number().min(0).max(4).optional(),
  skills: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  certifications: z.array(z.object({
    name: z.string(),
    issuer: z.string(),
    issueDate: z.string(),
    expiryDate: z.string().optional(),
    credentialUrl: z.string().optional(),
  })).default([]),
  workExperience: z.array(z.object({
    title: z.string(),
    company: z.string(),
    location: z.string().optional(),
    startDate: z.string(),
    endDate: z.string().optional(),
    current: z.boolean(),
    description: z.string().optional(),
  })).default([]),
  portfolioUrl: z.string().url().optional().or(z.literal('')),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  githubUrl: z.string().url().optional().or(z.literal('')),
  availabilityStatus: z.enum(['available', 'not_available', 'open_to_offers']).default('available'),
  preferredLocations: z.array(z.string()).default([]),
  preferredIndustries: z.array(z.string()).default([]),
})

// Employer Profile Schema
export const employerProfileSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(255),
  industry: z.string().optional(),
  companySize: z.enum(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']).optional(),
  foundedYear: z.number().min(1800).max(new Date().getFullYear()).optional(),
  website: z.string().url().optional().or(z.literal('')),
  description: z.string().max(2000, 'Description must be less than 2000 characters').optional(),
  headquartersCity: z.string().optional(),
  headquartersCountry: z.string().optional(),
  contactPersonName: z.string().optional(),
  contactPersonTitle: z.string().optional(),
  contactPhone: z.string().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
})

// Opportunity Schema
export const opportunitySchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  industry: z.string().optional(),
  locationType: z.enum(['onsite', 'remote', 'hybrid']).default('onsite'),
  city: z.string().optional(),
  country: z.string().optional(),
  durationMonths: z.number().min(1).max(24).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  compensationType: z.enum(['paid', 'unpaid', 'stipend']).default('unpaid'),
  compensationAmount: z.number().min(0).optional(),
  compensationCurrency: z.string().default('USD'),
  positionsAvailable: z.number().min(1).default(1),
  requiredSkills: z.array(z.string()).default([]),
  preferredSkills: z.array(z.string()).default([]),
  minGpa: z.number().min(0).max(4).optional(),
  requiredEducationLevel: z.enum(['high_school', 'undergraduate', 'graduate', 'any']).default('any'),
  applicationDeadline: z.string().optional(),
  status: z.enum(['draft', 'active', 'paused', 'closed', 'filled']).default('draft'),
})

// Application Schema
export const applicationSchema = z.object({
  coverLetter: z.string().max(5000, 'Cover letter must be less than 5000 characters').optional(),
  cvUrl: z.string().url().optional(),
  additionalDocuments: z.array(z.string()).default([]),
  answers: z.record(z.string()).default({}),
})

// Application Status Update Schema
export const applicationStatusSchema = z.object({
  status: z.enum([
    'pending',
    'reviewed',
    'shortlisted',
    'interview_scheduled',
    'interviewed',
    'selected',
    'waitlisted',
    'rejected',
    'withdrawn',
  ]),
  employerNotes: z.string().optional(),
  interviewDate: z.string().optional(),
  interviewType: z.enum(['in_person', 'video', 'phone']).optional(),
  interviewLink: z.string().url().optional().or(z.literal('')),
  rejectionReason: z.string().optional(),
})

// Search and Filter Schemas
export const opportunityFiltersSchema = z.object({
  search: z.string().optional(),
  industry: z.string().optional(),
  locationType: z.enum(['onsite', 'remote', 'hybrid']).optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  compensationType: z.enum(['paid', 'unpaid', 'stipend']).optional(),
  minGpa: z.number().min(0).max(4).optional(),
  skills: z.array(z.string()).optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type StudentProfileInput = z.infer<typeof studentProfileSchema>
export type EmployerProfileInput = z.infer<typeof employerProfileSchema>
export type OpportunityInput = z.infer<typeof opportunitySchema>
export type ApplicationInput = z.infer<typeof applicationSchema>
export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>
export type OpportunityFiltersInput = z.infer<typeof opportunityFiltersSchema>
