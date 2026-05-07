'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Loader2, X, Plus, GraduationCap, User, Briefcase, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/components/auth-provider'
import { COUNTRY_CODES } from '@/country-codes'
import { ZIMBABWE_INSTITUTIONS } from '@/institutions'

const STEPS = [
  { id: 'personal', title: 'Personal Info', icon: User },
  { id: 'education', title: 'Education', icon: GraduationCap },
  { id: 'experience', title: 'Work & Skills', icon: Briefcase },
  { id: 'additional', title: 'Additional Info', icon: User },
]

const SKILL_SUGGESTIONS = [
  'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'Git',
  'HTML/CSS', 'TypeScript', 'C++', 'Data Analysis', 'Machine Learning',
  'Project Management', 'Communication', 'Problem Solving', 'Teamwork'
]

const LANGUAGE_SUGGESTIONS = [
  'English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese',
  'Portuguese', 'Russian', 'Hindi', 'Arabic', 'Swahili', 'Zulu'
]

const INDUSTRY_SUGGESTIONS = [
  'Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing',
  'Energy', 'Telecommunications', 'Media', 'Hospitality', 'Transportation'
]

export default function StudentProfileSetupPage() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [languageInput, setLanguageInput] = useState('')
  const [locationInput, setLocationInput] = useState('')
  const [industryInput, setIndustryInput] = useState('')
  const [currentCertification, setCurrentCertification] = useState({ name: '', issuer: '', issueDate: '', expiryDate: '', credentialUrl: '' })
  const [currentWorkExperience, setCurrentWorkExperience] = useState({ title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: '' })

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneCode: '+263',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    country: '',
    bio: '',
    university: '',
    degree: '',
    fieldOfStudy: '',
    graduationYear: '',
    gpa: '',
    skills: [] as string[],
    languages: [] as string[],
    certifications: [] as { name: string; issuer: string; issueDate: string; expiryDate: string; credentialUrl: string }[],
    workExperience: [] as { title: string; company: string; location: string; startDate: string; endDate: string; current: boolean; description: string }[],
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    resumeUrl: '',
    availabilityStatus: 'available',
    preferredLocations: [] as string[],
    preferredIndustries: [] as string[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateStep = () => {
    const newErrors: Record<string, string> = {}

    if (step === 0) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
      if (!formData.gender) newErrors.gender = 'Gender is required'
      if (!formData.phone.trim()) newErrors.phone = 'Phone is required'
    }

    if (step === 1) {
      if (!formData.university.trim()) newErrors.university = 'University is required'
      if (!formData.degree.trim()) newErrors.degree = 'Degree is required'
      if (!formData.fieldOfStudy.trim()) newErrors.fieldOfStudy = 'Field of study is required'
      if (!formData.graduationYear) newErrors.graduationYear = 'Graduation year is required'
    }

    if (step === 2) {
      if (formData.skills.length === 0) newErrors.skills = 'Add at least one skill'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep()) {
      if (step < STEPS.length - 1) {
        let nextStep = step + 1
        // Skip Work & Skills and Certifications steps if degree is Bachelor's
        if (formData.degree === 'bachelor') {
          if (step === 1) {
            // From Education, go directly to submit instead of Work & Skills
            handleSubmit()
            return
          }
        }
        setStep(nextStep)
      } else {
        handleSubmit()
      }
    }
  }

  const handleBack = () => {
    if (step > 0) {
      let prevStep = step - 1
      // Skip Work & Skills and Certifications steps when going back if degree is Bachelor's
      if (formData.degree === 'bachelor' && step === 2) {
        prevStep = 0 // Go back to Personal Info from Work & Skills if Bachelor's
      }
      setStep(prevStep)
    }
  }

  const addSkill = (skill: string) => {
    const trimmed = skill.trim()
    if (trimmed && !formData.skills.includes(trimmed)) {
      setFormData({ ...formData, skills: [...formData.skills, trimmed] })
    }
    setSkillInput('')
  }

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) })
  }

  const addLanguage = (language: string) => {
    const trimmed = language.trim()
    if (trimmed && !formData.languages.includes(trimmed)) {
      setFormData({ ...formData, languages: [...formData.languages, trimmed] })
    }
    setLanguageInput('')
  }

  const removeLanguage = (language: string) => {
    setFormData({ ...formData, languages: formData.languages.filter(l => l !== language) })
  }

  const addLocation = (location: string) => {
    const trimmed = location.trim()
    if (trimmed && !formData.preferredLocations.includes(trimmed)) {
      setFormData({ ...formData, preferredLocations: [...formData.preferredLocations, trimmed] })
    }
    setLocationInput('')
  }

  const removeLocation = (location: string) => {
    setFormData({ ...formData, preferredLocations: formData.preferredLocations.filter(l => l !== location) })
  }

  const addIndustry = (industry: string) => {
    const trimmed = industry.trim()
    if (trimmed && !formData.preferredIndustries.includes(trimmed)) {
      setFormData({ ...formData, preferredIndustries: [...formData.preferredIndustries, trimmed] })
    }
    setIndustryInput('')
  }

  const removeIndustry = (industry: string) => {
    setFormData({ ...formData, preferredIndustries: formData.preferredIndustries.filter(i => i !== industry) })
  }

  const addCertification = () => {
    if (currentCertification.name && currentCertification.issuer && currentCertification.issueDate) {
      setFormData({ ...formData, certifications: [...formData.certifications, currentCertification] })
      setCurrentCertification({ name: '', issuer: '', issueDate: '', expiryDate: '', credentialUrl: '' })
    } else {
      toast.error('Please fill in all required certification fields')
    }
  }

  const removeCertification = (index: number) => {
    setFormData({ ...formData, certifications: formData.certifications.filter((_, i) => i !== index) })
  }

  const addWorkExperience = () => {
    if (currentWorkExperience.title && currentWorkExperience.company && currentWorkExperience.startDate) {
      setFormData({ ...formData, workExperience: [...formData.workExperience, currentWorkExperience] })
      setCurrentWorkExperience({ title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: '' })
    } else {
      toast.error('Please fill in all required work experience fields')
    }
  }

  const removeWorkExperience = (index: number) => {
    setFormData({ ...formData, workExperience: formData.workExperience.filter((_, i) => i !== index) })
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      // Convert string values to numbers
      const submitData = {
        ...formData,
        graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : null,
        gpa: formData.gpa ? parseFloat(formData.gpa) : null,
      }

      const res = await fetch('/api/students/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create profile')
      }

      await refreshUser()
      toast.success('Profile created successfully!')
      router.push('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">Complete Your Profile</h1>
        <p className="text-muted-foreground">
          Tell us about yourself to get matched with the best opportunities
        </p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between mt-4">
          {STEPS.map((s, i) => (
            <div
              key={s.id}
              className={`flex items-center gap-2 text-sm ${
                i <= step ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                i < step ? 'bg-primary border-primary text-primary-foreground' :
                i === step ? 'border-primary text-primary' : 'border-muted'
              }`}>
                {i < step ? <CheckCircle className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </div>
              <span className="hidden sm:inline">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step].title}</CardTitle>
          <CardDescription>
            {step === 0 && 'Your basic personal information'}
            {step === 1 && 'Your educational background'}
            {step === 2 && 'Your work experience and skills'}
            {step === 3 && 'Additional info and preferences'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Personal Info */}
          {step === 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className={errors.firstName ? 'border-destructive' : ''}
                  />
                  {errors.firstName && <p className="text-sm text-destructive">{errors.firstName}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className={errors.lastName ? 'border-destructive' : ''}
                  />
                  {errors.lastName && <p className="text-sm text-destructive">{errors.lastName}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="phoneCode">Country Code *</Label>
                  <Select
                    value={formData.phoneCode}
                    onValueChange={(value) => setFormData({ ...formData, phoneCode: value })}
                  >
                    <SelectTrigger id="phoneCode" className={errors.phoneCode ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select code" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_CODES.map((code) => (
                        <SelectItem key={code.value} value={code.value}>
                          {code.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.phoneCode && <p className="text-sm text-destructive">{errors.phoneCode}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={errors.phone ? 'border-destructive' : ''}
                    placeholder="e.g., 712345678"
                  />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) => setFormData({ ...formData, gender: value })}
                  >
                    <SelectTrigger className={errors.gender ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && <p className="text-sm text-destructive">{errors.gender}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Street address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell employers about yourself..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                />
              </div>
            </>
          )}

          {/* Step 2: Education */}
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="university">University/College (Zimbabwe) *</Label>
                <Select
                  value={formData.university}
                  onValueChange={(value) => setFormData({ ...formData, university: value })}
                >
                  <SelectTrigger id="university" className={errors.university ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select your institution" />
                  </SelectTrigger>
                  <SelectContent>
                    {ZIMBABWE_INSTITUTIONS.map((inst) => (
                      <SelectItem key={inst.value} value={inst.value}>
                        {inst.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.university && <p className="text-sm text-destructive">{errors.university}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="degree">Degree *</Label>
                  <Select
                    value={formData.degree}
                    onValueChange={(value) => setFormData({ ...formData, degree: value })}
                  >
                    <SelectTrigger className={errors.degree ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select degree" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bachelor">Bachelor&apos;s Degree</SelectItem>
                      <SelectItem value="master">Master&apos;s Degree</SelectItem>
                      <SelectItem value="phd">Ph.D.</SelectItem>
                      <SelectItem value="diploma">Diploma</SelectItem>
                      <SelectItem value="certificate">Certificate</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.degree && <p className="text-sm text-destructive">{errors.degree}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fieldOfStudy">Field of Study *</Label>
                  <Input
                    id="fieldOfStudy"
                    placeholder="e.g., Computer Science"
                    value={formData.fieldOfStudy}
                    onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
                    className={errors.fieldOfStudy ? 'border-destructive' : ''}
                  />
                  {errors.fieldOfStudy && <p className="text-sm text-destructive">{errors.fieldOfStudy}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="graduationYear">Expected Graduation Year *</Label>
                  <Select
                    value={formData.graduationYear}
                    onValueChange={(value) => setFormData({ ...formData, graduationYear: value })}
                  >
                    <SelectTrigger className={errors.graduationYear ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 8 }, (_, i) => new Date().getFullYear() + i - 2).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.graduationYear && <p className="text-sm text-destructive">{errors.graduationYear}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gpa">GPA (out of 4.0)</Label>
                  <Input
                    id="gpa"
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    placeholder="e.g., 3.50"
                    value={formData.gpa}
                    onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          {/* Step 3: Work Experience & Skills */}
          {step === 2 && (
            <>
              {/* Work Experience Section - Only show for non-bachelor degrees */}
              {formData.degree !== 'bachelor' && (
                <>
                  <div className="space-y-4 border-b pb-6">
                    <h3 className="font-semibold">Work Experience</h3>
                    
                    {formData.workExperience.length > 0 && (
                      <div className="space-y-3">
                        {formData.workExperience.map((exp, idx) => (
                          <Card key={idx} className="bg-muted/50">
                            <CardContent className="pt-4">
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <p className="font-medium">{exp.title}</p>
                                  <p className="text-sm text-muted-foreground">{exp.company} {exp.location && `• ${exp.location}`}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {exp.startDate} {exp.endDate && `- ${exp.endDate}`} {exp.current && '(Current)'}
                                  </p>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeWorkExperience(idx)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    <div className="space-y-3 border-t pt-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="workTitle">Job Title *</Label>
                          <Input
                            id="workTitle"
                            placeholder="e.g., Software Engineer"
                            value={currentWorkExperience.title}
                            onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, title: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="workCompany">Company Name *</Label>
                          <Input
                            id="workCompany"
                            placeholder="e.g., Tech Corp"
                            value={currentWorkExperience.company}
                            onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, company: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="workStartDate">Start Date *</Label>
                          <Input
                            id="workStartDate"
                            type="date"
                            value={currentWorkExperience.startDate}
                            onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, startDate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="workEndDate">End Date</Label>
                          <Input
                            id="workEndDate"
                            type="date"
                            value={currentWorkExperience.endDate}
                            onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, endDate: e.target.value })}
                            disabled={currentWorkExperience.current}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="workCurrent"
                          title="Currently working here"
                          checked={currentWorkExperience.current}
                          onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, current: e.target.checked, endDate: '' })}
                        />
                        <Label htmlFor="workCurrent" className="font-normal">Currently working here</Label>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="workLocation">Location</Label>
                        <Input
                          id="workLocation"
                          placeholder="e.g., New York, NY"
                          value={currentWorkExperience.location}
                          onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, location: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="workDescription">Description</Label>
                        <Textarea
                          id="workDescription"
                          placeholder="Describe your responsibilities and achievements..."
                          value={currentWorkExperience.description}
                          onChange={(e) => setCurrentWorkExperience({ ...currentWorkExperience, description: e.target.value })}
                          rows={3}
                        />
                      </div>

                      <Button type="button" onClick={addWorkExperience} className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Work Experience
                      </Button>
                    </div>
                  </div>
                </>
              )}

                  {/* Certifications Section */}
                  {formData.degree !== 'bachelor' && (
                    <>
                  <div className="space-y-4 border-b pb-6">
                    <h3 className="font-semibold">Certifications</h3>
                    
                    {formData.certifications.length > 0 && (
                      <div className="space-y-3">
                        {formData.certifications.map((cert, idx) => (
                          <Card key={idx} className="bg-muted/50">
                            <CardContent className="pt-4">
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <p className="font-medium">{cert.name}</p>
                                  <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Issued: {cert.issueDate} {cert.expiryDate && `• Expires: ${cert.expiryDate}`}
                                  </p>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeCertification(idx)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                  </div>
                )}

                <div className="space-y-3 border-t pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="certName">Certification Name *</Label>
                      <Input
                        id="certName"
                        placeholder="e.g., AWS Solutions Architect"
                        value={currentCertification.name}
                        onChange={(e) => setCurrentCertification({ ...currentCertification, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="certIssuer">Issuer *</Label>
                      <Input
                        id="certIssuer"
                        placeholder="e.g., Amazon Web Services"
                        value={currentCertification.issuer}
                        onChange={(e) => setCurrentCertification({ ...currentCertification, issuer: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="certIssueDate">Issue Date *</Label>
                      <Input
                        id="certIssueDate"
                        type="date"
                        value={currentCertification.issueDate}
                        onChange={(e) => setCurrentCertification({ ...currentCertification, issueDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="certExpiryDate">Expiry Date (optional)</Label>
                      <Input
                        id="certExpiryDate"
                        type="date"
                        value={currentCertification.expiryDate}
                        onChange={(e) => setCurrentCertification({ ...currentCertification, expiryDate: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="certCredentialUrl">Credential URL</Label>
                    <Input
                      id="certCredentialUrl"
                      type="url"
                      placeholder="https://..."
                      value={currentCertification.credentialUrl}
                      onChange={(e) => setCurrentCertification({ ...currentCertification, credentialUrl: e.target.value })}
                    />
                  </div>

                  <Button type="button" onClick={addCertification} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Certification
                  </Button>
                </div>
              </div>
                </>
              )}

              {/* Info message for bachelor students */}
              {formData.degree === 'bachelor' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    Great! For bachelor's students, we'll skip work experience and certifications. Just add your skills to complete your profile.
                  </p>
                </div>
              )}

              {/* Skills Section */}
              <div className="space-y-4">
                <h3 className="font-semibold">Skills *</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill..."
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSkill(skillInput)
                      }
                    }}
                  />
                  <Button type="button" onClick={() => addSkill(skillInput)} disabled={!skillInput.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {errors.skills && <p className="text-sm text-destructive">{errors.skills}</p>}

                {formData.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="gap-1">
                        {skill}
                        <button aria-label={`Remove ${skill}`} onClick={() => removeSkill(skill)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-3">
                  <p className="text-sm text-muted-foreground mb-2">Suggestions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_SUGGESTIONS.filter(s => !formData.skills.includes(s)).slice(0, 6).map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="cursor-pointer hover:bg-secondary"
                        onClick={() => addSkill(skill)}
                      >
                        + {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Step 4: Additional Information */}
          {step === 3 && (
            <>
              {/* Languages Section */}
              <div className="space-y-4 border-b pb-6">
                <h3 className="font-semibold">Languages</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a language..."
                    value={languageInput}
                    onChange={(e) => setLanguageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addLanguage(languageInput)
                      }
                    }}
                  />
                  <Button type="button" onClick={() => addLanguage(languageInput)} disabled={!languageInput.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {formData.languages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.languages.map((lang) => (
                      <Badge key={lang} variant="secondary" className="gap-1">
                        {lang}
                        <button aria-label={`Remove ${lang}`} onClick={() => removeLanguage(lang)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-3">
                  <p className="text-sm text-muted-foreground mb-2">Suggestions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGE_SUGGESTIONS.filter(l => !formData.languages.includes(l)).slice(0, 6).map((lang) => (
                      <Badge
                        key={lang}
                        variant="outline"
                        className="cursor-pointer hover:bg-secondary"
                        onClick={() => addLanguage(lang)}
                      >
                        + {lang}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* URLs Section */}
              <div className="space-y-4 border-b pb-6">
                <h3 className="font-semibold">Professional Links</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                    <Input
                      id="linkedinUrl"
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="githubUrl">GitHub URL</Label>
                    <Input
                      id="githubUrl"
                      type="url"
                      placeholder="https://github.com/..."
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="portfolioUrl">Portfolio URL</Label>
                    <Input
                      id="portfolioUrl"
                      type="url"
                      placeholder="https://..."
                      value={formData.portfolioUrl}
                      onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resumeUrl">Resume URL</Label>
                    <Input
                      id="resumeUrl"
                      type="url"
                      placeholder="https://..."
                      value={formData.resumeUrl}
                      onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Availability & Preferences */}
              <div className="space-y-4">
                <h3 className="font-semibold">Availability & Preferences</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="availabilityStatus">Availability Status</Label>
                  <Select
                    value={formData.availabilityStatus}
                    onValueChange={(value) => setFormData({ ...formData, availabilityStatus: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available for opportunities</SelectItem>
                      <SelectItem value="open_to_offers">Open to offers</SelectItem>
                      <SelectItem value="not_available">Not available</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Preferred Locations */}
                <div className="space-y-2">
                  <Label>Preferred Locations</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a location..."
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addLocation(locationInput)
                        }
                      }}
                    />
                    <Button type="button" onClick={() => addLocation(locationInput)} disabled={!locationInput.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {formData.preferredLocations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.preferredLocations.map((loc) => (
                        <Badge key={loc} variant="secondary" className="gap-1">
                          {loc}
                          <button aria-label={`Remove ${loc}`} onClick={() => removeLocation(loc)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Preferred Industries */}
                <div className="space-y-2">
                  <Label>Preferred Industries</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add an industry..."
                      value={industryInput}
                      onChange={(e) => setIndustryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addIndustry(industryInput)
                        }
                      }}
                    />
                    <Button type="button" onClick={() => addIndustry(industryInput)} disabled={!industryInput.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {formData.preferredIndustries.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.preferredIndustries.map((ind) => (
                        <Badge key={ind} variant="secondary" className="gap-1">
                          {ind}
                          <button aria-label={`Remove ${ind}`} onClick={() => removeIndustry(ind)}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="mt-3">
                    <p className="text-sm text-muted-foreground mb-2">Suggestions:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {INDUSTRY_SUGGESTIONS.filter(i => !formData.preferredIndustries.includes(i)).slice(0, 6).map((ind) => (
                        <Badge
                          key={ind}
                          variant="outline"
                          className="cursor-pointer hover:bg-secondary"
                          onClick={() => addIndustry(ind)}
                        >
                          + {ind}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={step === 0}
            >
              Back
            </Button>
            <Button onClick={handleNext} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Profile...
                </>
              ) : step === STEPS.length - 1 ? (
                'Complete Setup'
              ) : (
                'Next'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
