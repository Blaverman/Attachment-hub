'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  Star,
  ExternalLink,
  Linkedin,
  Github,
  Globe,
  Loader2,
  Edit
} from 'lucide-react'
import type { StudentProfile } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

export default function StudentProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/students/profile')
        if (res.ok) {
          const data = await res.json()
          setProfile(data.profile)
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl text-center">
        <h2 className="text-2xl font-bold mb-4">Complete Your Profile</h2>
        <p className="text-muted-foreground mb-6">
          You haven&apos;t set up your profile yet. Complete it to start applying for opportunities.
        </p>
        <Link href="/profile/setup">
          <Button>Setup Profile</Button>
        </Link>
      </div>
    )
  }

  const profileCompletion = calculateProfileCompletion(profile)

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <Link href="/profile/edit">
          <Button className="gap-2">
            <Edit className="h-4 w-4" />
            Edit Profile
          </Button>
        </Link>
      </div>

      {/* Profile Completion */}
      {profileCompletion < 100 && (
        <Card className="mb-6 border-primary/50">
          <CardContent className="py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium">Profile Completion</span>
                  <Badge variant="secondary">{profileCompletion}%</Badge>
                </div>
                <Progress value={profileCompletion} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">
                    {profile.firstName[0]}{profile.lastName[0]}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    {profile.firstName} {profile.lastName}
                  </h2>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {user?.email}
                  </div>
                </div>
              </div>

              {profile.bio && (
                <div className="pt-4 border-t">
                  <p className="text-muted-foreground">{profile.bio}</p>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 pt-4 border-t">
                {profile.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {profile.phone}
                  </div>
                )}
                {(profile.city || profile.country) && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {[profile.city, profile.country].filter(Boolean).join(', ')}
                  </div>
                )}
                {profile.gender && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Gender:</span> {profile.gender.replace('_', ' ')}
                  </div>
                )}
                {profile.dateOfBirth && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">DOB:</span> {new Date(profile.dateOfBirth).toLocaleDateString()}
                  </div>
                )}
                {profile.address && (
                  <div className="text-sm col-span-2">
                    <span className="text-muted-foreground">Address:</span> {profile.address}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.university ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold">{profile.university}</h3>
                    <p className="text-muted-foreground">
                      {profile.degree} in {profile.fieldOfStudy}
                    </p>
                    {profile.graduationYear && (
                      <p className="text-sm text-muted-foreground">
                        Expected graduation: {profile.graduationYear}
                      </p>
                    )}
                  </div>
                  {profile.gpa && (
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-primary" />
                      <span className="font-medium">GPA: {profile.gpa}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No education information added</p>
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Skills
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No skills added</p>
              )}
            </CardContent>
          </Card>

          {/* Languages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Languages
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.languages && profile.languages.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((language) => (
                    <Badge key={language} variant="secondary">
                      {language}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No languages added</p>
              )}
            </CardContent>
          </Card>

          {/* Certifications */}
          {profile.certifications && profile.certifications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Certifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profile.certifications.map((cert, index) => (
                    <div key={index} className="border-l-2 border-primary pl-4">
                      <h4 className="font-semibold">{cert.name}</h4>
                      <p className="text-muted-foreground text-sm">{cert.issuer}</p>
                      <p className="text-sm text-muted-foreground">
                        Issued: {cert.issueDate} {cert.expiryDate && `| Expires: ${cert.expiryDate}`}
                      </p>
                      {cert.credentialUrl && (
                        <a 
                          href={cert.credentialUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
                        >
                          View Credential <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Work Experience */}
          {profile.workExperience && profile.workExperience.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Work Experience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profile.workExperience.map((exp, index) => (
                    <div key={index} className="border-l-2 border-primary pl-4">
                      <h4 className="font-semibold">{exp.title}</h4>
                      <p className="text-muted-foreground">{exp.company}</p>
                      <p className="text-sm text-muted-foreground">
                        {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                      </p>
                      {exp.description && (
                        <p className="text-sm mt-2">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Availability Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Availability</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge 
                variant={profile.availabilityStatus === 'available' ? 'default' : 'secondary'}
                className="capitalize"
              >
                {profile.availabilityStatus?.replace('_', ' ')}
              </Badge>
            </CardContent>
          </Card>

          {/* Links */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.resumeUrl && (
                <a 
                  href={profile.resumeUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Briefcase className="h-4 w-4" />
                  Resume
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {profile.linkedinUrl && (
                <a 
                  href={profile.linkedinUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {profile.githubUrl && (
                <a 
                  href={profile.githubUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {profile.portfolioUrl && (
                <a 
                  href={profile.portfolioUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Globe className="h-4 w-4" />
                  Portfolio
                  <ExternalLink className="h-3 w-3 ml-auto" />
                </a>
              )}
              {!profile.resumeUrl && !profile.linkedinUrl && !profile.githubUrl && !profile.portfolioUrl && (
                <p className="text-sm text-muted-foreground">No links added</p>
              )}
            </CardContent>
          </Card>

          {/* Preferred Industries */}
          {profile.preferredIndustries && profile.preferredIndustries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preferred Industries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.preferredIndustries.map((industry) => (
                    <Badge key={industry} variant="outline">
                      {industry}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Preferred Locations */}
          {profile.preferredLocations && profile.preferredLocations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preferred Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.preferredLocations.map((location) => (
                    <Badge key={location} variant="outline">
                      {location}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function calculateProfileCompletion(profile: StudentProfile): number {
  const fields = [
    profile.firstName,
    profile.lastName,
    profile.phone,
    profile.city,
    profile.country,
    profile.bio,
    profile.university,
    profile.degree,
    profile.fieldOfStudy,
    profile.graduationYear,
    profile.gpa,
    profile.skills?.length > 0,
    profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl,
  ]
  
  const completed = fields.filter(Boolean).length
  return Math.round((completed / fields.length) * 100)
}
