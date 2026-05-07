'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Loader2, X, Plus } from 'lucide-react'
import { toast } from 'sonner'
import type { Opportunity } from '@/lib/types'

const INDUSTRIES = [
  'Technology',
  'Finance',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Consulting',
  'Media & Entertainment',
  'Hospitality',
  'Real Estate',
  'Agriculture',
  'Energy',
  'Transportation',
  'Telecommunications',
  'Other',
]

export default function EditOpportunityPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [preferredSkillInput, setPreferredSkillInput] = useState('')
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    industry: '',
    locationType: 'onsite' as 'onsite' | 'remote' | 'hybrid',
    city: '',
    country: '',
    durationMonths: '',
    startDate: '',
    endDate: '',
    compensationType: 'unpaid' as 'paid' | 'unpaid' | 'stipend',
    compensationAmount: '',
    compensationCurrency: 'USD',
    positionsAvailable: '1',
    requiredSkills: [] as string[],
    preferredSkills: [] as string[],
    minGpa: '',
    requiredEducationLevel: 'any' as 'high_school' | 'undergraduate' | 'graduate' | 'any',
    applicationDeadline: '',
    status: 'draft' as 'draft' | 'active',
  })

  // Fetch opportunity data on mount
  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        const res = await fetch(`/api/opportunities/${id}`)
        if (!res.ok) {
          throw new Error('Failed to fetch opportunity')
        }
        const data = await res.json()
        const opportunity: Opportunity = data.opportunity

        // Pre-populate form with existing data
        setFormData({
          title: opportunity.title,
          description: opportunity.description,
          requirements: opportunity.requirements || '',
          responsibilities: opportunity.responsibilities || '',
          industry: opportunity.industry || '',
          locationType: opportunity.locationType,
          city: opportunity.city || '',
          country: opportunity.country || '',
          durationMonths: opportunity.durationMonths?.toString() || '',
          startDate: opportunity.startDate || '',
          endDate: opportunity.endDate || '',
          compensationType: opportunity.compensationType,
          compensationAmount: opportunity.compensationAmount?.toString() || '',
          compensationCurrency: opportunity.compensationCurrency,
          positionsAvailable: opportunity.positionsAvailable?.toString() || '1',
          requiredSkills: opportunity.requiredSkills || [],
          preferredSkills: opportunity.preferredSkills || [],
          minGpa: opportunity.minGpa?.toString() || '',
          requiredEducationLevel: opportunity.requiredEducationLevel,
          applicationDeadline: opportunity.applicationDeadline || '',
          status: opportunity.status,
        })
      } catch (error) {
        console.error('Failed to fetch opportunity:', error)
        toast.error('Failed to load opportunity')
        router.push('/employer/opportunities')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchOpportunity()
    }
  }, [id, router])

  const addSkill = (type: 'required' | 'preferred') => {
    const input = type === 'required' ? skillInput : preferredSkillInput
    const skills = type === 'required' ? formData.requiredSkills : formData.preferredSkills
    
    if (input.trim() && !skills.includes(input.trim())) {
      setFormData({
        ...formData,
        [type === 'required' ? 'requiredSkills' : 'preferredSkills']: [...skills, input.trim()],
      })
      if (type === 'required') {
        setSkillInput('')
      } else {
        setPreferredSkillInput('')
      }
    }
  }

  const removeSkill = (skill: string, type: 'required' | 'preferred') => {
    const skills = type === 'required' ? formData.requiredSkills : formData.preferredSkills
    setFormData({
      ...formData,
      [type === 'required' ? 'requiredSkills' : 'preferredSkills']: skills.filter((s) => s !== skill),
    })
  }

  const handleSubmit = async (e: React.FormEvent, publish: boolean = false) => {
    e.preventDefault()

    if (!formData.title) {
      toast.error('Title is required')
      return
    }

    if (formData.description.length < 50) {
      toast.error('Description must be at least 50 characters')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch(`/api/opportunities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          durationMonths: formData.durationMonths ? parseInt(formData.durationMonths) : undefined,
          compensationAmount: formData.compensationAmount ? parseFloat(formData.compensationAmount) : undefined,
          positionsAvailable: parseInt(formData.positionsAvailable) || 1,
          minGpa: formData.minGpa ? parseFloat(formData.minGpa) : undefined,
          status: publish ? 'active' : formData.status,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update opportunity')
      }

      toast.success(publish ? 'Opportunity published!' : 'Opportunity updated')
      router.push('/employer/opportunities')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update opportunity')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto max-w-3xl py-8 px-4 flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/employer/opportunities">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Edit Opportunity</h1>
          <p className="text-muted-foreground">Update the details of your internship listing</p>
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-8">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Provide the essential details about this opportunity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Software Engineering Intern"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the role, what the intern will be working on, and what they'll learn..."
                rows={6}
                required
              />
              <p className="text-xs text-muted-foreground">Minimum 50 characters</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select
                  value={formData.industry}
                  onValueChange={(value) => setFormData({ ...formData, industry: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requiredEducationLevel">Education Level</Label>
                <Select
                  value={formData.requiredEducationLevel}
                  onValueChange={(value) => setFormData({ ...formData, requiredEducationLevel: value as typeof formData.requiredEducationLevel })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Level</SelectItem>
                    <SelectItem value="high_school">High School</SelectItem>
                    <SelectItem value="undergraduate">Undergraduate</SelectItem>
                    <SelectItem value="graduate">Graduate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location & Duration */}
        <Card>
          <CardHeader>
            <CardTitle>Location & Duration</CardTitle>
            <CardDescription>Where and how long will this internship be?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Location Type</Label>
                <Select
                  value={formData.locationType}
                  onValueChange={(value) => setFormData({ ...formData, locationType: value as typeof formData.locationType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="onsite">On-site</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g., New York"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="e.g., United States"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="durationMonths">Duration (months)</Label>
                <Input
                  id="durationMonths"
                  type="number"
                  min="1"
                  max="24"
                  value={formData.durationMonths}
                  onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
                  placeholder="e.g., 3"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="applicationDeadline">Application Deadline</Label>
                <Input
                  id="applicationDeadline"
                  type="date"
                  value={formData.applicationDeadline}
                  onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compensation */}
        <Card>
          <CardHeader>
            <CardTitle>Compensation</CardTitle>
            <CardDescription>Specify the compensation for this position</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Compensation Type</Label>
                <Select
                  value={formData.compensationType}
                  onValueChange={(value) => setFormData({ ...formData, compensationType: value as typeof formData.compensationType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="stipend">Stipend</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.compensationType !== 'unpaid' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="compensationAmount">Amount</Label>
                    <Input
                      id="compensationAmount"
                      type="number"
                      min="0"
                      value={formData.compensationAmount}
                      onChange={(e) => setFormData({ ...formData, compensationAmount: e.target.value })}
                      placeholder="e.g., 2000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select
                      value={formData.compensationCurrency}
                      onValueChange={(value) => setFormData({ ...formData, compensationCurrency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="ZIG">ZIG</SelectItem>
                        <SelectItem value="ZWG">ZWG</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="positionsAvailable">Positions Available</Label>
                <Input
                  id="positionsAvailable"
                  type="number"
                  min="1"
                  value={formData.positionsAvailable}
                  onChange={(e) => setFormData({ ...formData, positionsAvailable: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minGpa">Minimum GPA (optional)</Label>
                <Input
                  id="minGpa"
                  type="number"
                  min="0"
                  max="4"
                  step="0.1"
                  value={formData.minGpa}
                  onChange={(e) => setFormData({ ...formData, minGpa: e.target.value })}
                  placeholder="e.g., 3.0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Required Skills</CardTitle>
            <CardDescription>Add skills that candidates must have</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a required skill"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSkill('required')
                  }
                }}
              />
              <Button type="button" onClick={() => addSkill('required')} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.requiredSkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1">
                    {skill}
                    <button 
                      type="button" 
                      onClick={() => removeSkill(skill, 'required')}
                      aria-label={`Remove ${skill} skill`}
                      title={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Preferred Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Preferred Skills (Optional)</CardTitle>
            <CardDescription>Add skills that are nice to have</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={preferredSkillInput}
                onChange={(e) => setPreferredSkillInput(e.target.value)}
                placeholder="Add a preferred skill"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSkill('preferred')
                  }
                }}
              />
              <Button type="button" onClick={() => addSkill('preferred')} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.preferredSkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.preferredSkills.map((skill) => (
                  <Badge key={skill} variant="outline" className="gap-1">
                    {skill}
                    <button 
                      type="button" 
                      onClick={() => removeSkill(skill, 'preferred')}
                      aria-label={`Remove ${skill} skill`}
                      title={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Requirements & Responsibilities */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Details</CardTitle>
            <CardDescription>Provide more information about the role</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="requirements">Requirements</Label>
              <Textarea
                id="requirements"
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                placeholder="List any specific requirements for this position..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="responsibilities">Responsibilities</Label>
              <Textarea
                id="responsibilities"
                value={formData.responsibilities}
                onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                placeholder="List the key responsibilities for this role..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={(e) => handleSubmit(e, false)}
            disabled={submitting}
            className="flex-1"
          >
            Save Changes
          </Button>
          <Button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={submitting}
            className="flex-1"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save & Publish'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
