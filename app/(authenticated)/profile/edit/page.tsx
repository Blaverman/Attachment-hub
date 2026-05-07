'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Loader2, X, Plus, GraduationCap, User, Briefcase, CheckCircle, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/components/auth-provider'
import { ZIMBABWE_INSTITUTIONS } from '@/institutions'
import { COUNTRY_CODES } from '@/country-codes'
import type { StudentProfile } from '@/lib/types'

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

export default function EditProfilePage() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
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
    certifications: [] as { name: string; issuer: string; issueDate: string; expiryDate?: string; credentialUrl?: string }[],
    workExperience: [] as { title: string; company: string; location?: string; startDate: string; endDate?: string; current: boolean; description?: string }[],
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    resumeUrl: '',
    availabilityStatus: 'available',
    preferredLocations: [] as string[],
    preferredIndustries: [] as string[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Fetch existing profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/students/profile')
        if (res.ok) {
          const data = await res.json()
          const profile: StudentProfile = data.profile

          if (profile) {
            // Extract phone code and number if phone is stored as combined format
            let phoneCode = '+263'
            let phoneNumber = profile.phone || ''
            if (profile.phone) {
              const matched = profile.phone.match(/^(\+\d+)(.*?)$/)
              if (matched) {
                phoneCode = matched[1]
                phoneNumber = matched[2]
              }
            }

            setFormData({
              firstName: profile.firstName,
              lastName: profile.lastName,
              phoneCode: phoneCode,
              phone: phoneNumber,
              dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
              gender: profile.gender || '',
              address: profile.address || '',
              city: profile.city || '',
              country: profile.country || '',
              bio: profile.bio || '',
              university: profile.university || '',
              degree: profile.degree || '',
              fieldOfStudy: profile.fieldOfStudy || '',
              graduationYear: profile.graduationYear?.toString() || '',
              gpa: profile.gpa?.toString() || '',
              skills: profile.skills || [],
              languages: profile.languages || [],
              certifications: profile.certifications || [],
              workExperience: profile.workExperience || [],
              portfolioUrl: profile.portfolioUrl || '',
              linkedinUrl: profile.linkedinUrl || '',
              githubUrl: profile.githubUrl || '',
              resumeUrl: profile.resumeUrl || '',
              availabilityStatus: profile.availabilityStatus || 'available',
              preferredLocations: profile.preferredLocations || [],
              preferredIndustries: profile.preferredIndustries || [],
            })
          }
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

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
        // Skip Work & Skills and Additional Info steps if degree is Bachelor's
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
      // Skip Work & Skills and Additional Info steps when going back if degree is Bachelor's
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
    setSubmitting(true)

    try {
      const submitData = {
        ...formData,
        phone: formData.phoneCode + formData.phone,
        graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : null,
        gpa: formData.gpa ? parseFloat(formData.gpa) : null,
      }

      const res = await fetch('/api/students/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile')
      }

      await refreshUser()
      toast.success('Profile updated successfully!')
      router.push('/profile')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="mb-8">
        <Button variant="ghost" size="sm" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold mb-2">Edit Your Profile</h1>
        <p className="text-muted-foreground">
          Update your information to keep your profile current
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
              <s.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step].title}</CardTitle>
          <CardDescription>
            Step {step + 1} of {STEPS.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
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
                    <Label htmlFor="graduationYear">Graduation Year *</Label>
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
                    <Label htmlFor="gpa">GPA</Label>
                    <Input
                      id="gpa"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      placeholder="e.g., 3.8"
                      value={formData.gpa}
                      onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Step 3: Work & Skills */}
            {step === 2 && (
              <>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="skillInput">Skills *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="skillInput"
                        placeholder="Add a skill..."
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(skillInput))}
                      />
                      <Button type="button" onClick={() => addSkill(skillInput)} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {errors.skills && <p className="text-sm text-destructive">{errors.skills}</p>}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            className="ml-1 hover:bg-destructive/80"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Suggestions: {SKILL_SUGGESTIONS.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => {
                            setSkillInput(skill)
                            addSkill(skill)
                          }}
                          className="mr-2 text-primary hover:underline"
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="languageInput">Languages</Label>
                    <div className="flex gap-2">
                      <Input
                        id="languageInput"
                        placeholder="Add a language..."
                        value={languageInput}
                        onChange={(e) => setLanguageInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage(languageInput))}
                      />
                      <Button type="button" onClick={() => addLanguage(languageInput)} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.languages.map((lang) => (
                        <Badge key={lang} variant="secondary">
                          {lang}
                          <button
                            type="button"
                            onClick={() => removeLanguage(lang)}
                            className="ml-1 hover:bg-destructive/80"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Suggestions: {LANGUAGE_SUGGESTIONS.map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => {
                            setLanguageInput(lang)
                            addLanguage(lang)
                          }}
                          className="mr-2 text-primary hover:underline"
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formData.degree !== 'bachelor' && (
                    <>
                  {/* Work Experience */}
                  <div className="space-y-4 border-t pt-4">
                    <h3 className="font-semibold">Work Experience</h3>
                    {formData.workExperience.length > 0 && (
                      <div className="space-y-2">
                        {formData.workExperience.map((exp, i) => (
                          <div key={i} className="p-3 border rounded-lg flex justify-between items-start">
                            <div>
                              <p className="font-medium">{exp.title}</p>
                              <p className="text-sm text-muted-foreground">{exp.company}</p>
                              <p className="text-sm text-muted-foreground">
                                {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => removeWorkExperience(i)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="border rounded-lg p-4 space-y-3">
                      <Input
                        placeholder="Job Title"
                        value={currentWorkExperience.title}
                        onChange={(e) =>
                          setCurrentWorkExperience({ ...currentWorkExperience, title: e.target.value })
                        }
                      />
                      <Input
                        placeholder="Company"
                        value={currentWorkExperience.company}
                        onChange={(e) =>
                          setCurrentWorkExperience({ ...currentWorkExperience, company: e.target.value })
                        }
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="date"
                          placeholder="Start Date"
                          value={currentWorkExperience.startDate}
                          onChange={(e) =>
                            setCurrentWorkExperience({
                              ...currentWorkExperience,
                              startDate: e.target.value,
                            })
                          }
                        />
                        <Input
                          type="date"
                          placeholder="End Date"
                          value={currentWorkExperience.endDate}
                          onChange={(e) =>
                            setCurrentWorkExperience({
                              ...currentWorkExperience,
                              endDate: e.target.value,
                            })
                          }
                          disabled={currentWorkExperience.current}
                        />
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={currentWorkExperience.current}
                          onChange={(e) =>
                            setCurrentWorkExperience({
                              ...currentWorkExperience,
                              current: e.target.checked,
                            })
                          }
                        />
                        <span className="text-sm">I currently work here</span>
                      </label>
                      <Button
                        type="button"
                        onClick={addWorkExperience}
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Work Experience
                      </Button>
                    </div>
                  </div>
                    </>
                  )}
                </div>
              </>
            )}

            {/* Step 4: Additional Info */}
            {step === 3 && formData.degree !== 'bachelor' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="portfolioUrl">Portfolio URL</Label>
                    <Input
                      id="portfolioUrl"
                      type="url"
                      placeholder="https://example.com/portfolio"
                      value={formData.portfolioUrl}
                      onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                    <Input
                      id="linkedinUrl"
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="githubUrl">GitHub URL</Label>
                    <Input
                      id="githubUrl"
                      type="url"
                      placeholder="https://github.com/username"
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resumeUrl">Resume URL</Label>
                    <Input
                      id="resumeUrl"
                      type="url"
                      placeholder="https://example.com/resume.pdf"
                      value={formData.resumeUrl}
                      onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="availabilityStatus">Availability Status</Label>
                  <Select
                    value={formData.availabilityStatus}
                    onValueChange={(value) => setFormData({ ...formData, availabilityStatus: value })}
                  >
                    <SelectTrigger id="availabilityStatus">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="not_available">Not Available</SelectItem>
                      <SelectItem value="open_to_offers">Open to Offers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="locationInput">Preferred Locations</Label>
                  <div className="flex gap-2">
                    <Input
                      id="locationInput"
                      placeholder="Add a preferred location..."
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation(locationInput))}
                    />
                    <Button type="button" onClick={() => addLocation(locationInput)} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.preferredLocations.map((loc) => (
                      <Badge key={loc} variant="secondary">
                        {loc}
                        <button
                          type="button"
                          onClick={() => removeLocation(loc)}
                          className="ml-1 hover:bg-destructive/80"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industryInput">Preferred Industries</Label>
                  <div className="flex gap-2">
                    <Input
                      id="industryInput"
                      placeholder="Add a preferred industry..."
                      value={industryInput}
                      onChange={(e) => setIndustryInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIndustry(industryInput))}
                    />
                    <Button type="button" onClick={() => addIndustry(industryInput)} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.preferredIndustries.map((ind) => (
                      <Badge key={ind} variant="secondary">
                        {ind}
                        <button
                          type="button"
                          onClick={() => removeIndustry(ind)}
                          className="ml-1 hover:bg-destructive/80"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Suggestions: {INDUSTRY_SUGGESTIONS.map((ind) => (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => {
                          setIndustryInput(ind)
                          addIndustry(ind)
                        }}
                        className="mr-2 text-primary hover:underline"
                      >
                        {ind}
                      </button>
                    ))}
                  </div>
                </div>

                {formData.degree !== 'bachelor' && (
                  <>
                {/* Certifications */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="font-semibold">Certifications</h3>
                  {formData.certifications.length > 0 && (
                    <div className="space-y-2">
                      {formData.certifications.map((cert, i) => (
                        <div key={i} className="p-3 border rounded-lg flex justify-between items-start">
                          <div>
                            <p className="font-medium">{cert.name}</p>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                            <p className="text-sm text-muted-foreground">{cert.issueDate}</p>
                          </div>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeCertification(i)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="border rounded-lg p-4 space-y-3">
                    <Input
                      placeholder="Certification Name"
                      value={currentCertification.name}
                      onChange={(e) =>
                        setCurrentCertification({ ...currentCertification, name: e.target.value })
                      }
                    />
                    <Input
                      placeholder="Issuing Organization"
                      value={currentCertification.issuer}
                      onChange={(e) =>
                        setCurrentCertification({ ...currentCertification, issuer: e.target.value })
                      }
                    />
                    <Input
                      type="date"
                      placeholder="Issue Date"
                      value={currentCertification.issueDate}
                      onChange={(e) =>
                        setCurrentCertification({
                          ...currentCertification,
                          issueDate: e.target.value,
                        })
                      }
                    />
                    <Input
                      placeholder="Credential URL"
                      value={currentCertification.credentialUrl}
                      onChange={(e) =>
                        setCurrentCertification({
                          ...currentCertification,
                          credentialUrl: e.target.value,
                        })
                      }
                    />
                    <Button
                      type="button"
                      onClick={addCertification}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Certification
                    </Button>
                  </div>
                </div>
                  </>
                )}
              </>
            )}

            {/* Navigation */}
            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={step === 0 || submitting}
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="ml-auto"
              >
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {step === STEPS.length - 1
                  ? submitting
                    ? 'Updating...'
                    : 'Update Profile'
                  : 'Next'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
