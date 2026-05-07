'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  ExternalLink,
  Loader2,
  Edit,
  CheckCircle
} from 'lucide-react'
import type { EmployerProfile } from '@/lib/types'
import { useAuth } from '@/components/auth-provider'

export default function EmployerProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<EmployerProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/employers/profile')
        if (res.ok) {
          const data = await res.json()
          setProfile(data.profile)
        }
      } catch (error) {
        console.error('Failed to fetch employer profile:', error)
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
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-4">Setup Company Profile</h2>
        <p className="text-muted-foreground mb-6">
          You haven&apos;t set up your company profile yet. Complete it to start posting opportunities.
        </p>
        <Link href="/employer/profile/setup">
          <Button>Setup Profile</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Company Profile</h1>
        <Link href="/employer/profile/edit">
          <Button className="gap-2">
            <Edit className="h-4 w-4" />
            Edit Profile
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {/* Company Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="h-24 w-24 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {profile.companyLogoUrl ? (
                    <img 
                      src={profile.companyLogoUrl} 
                      alt={profile.companyName}
                      className="h-24 w-24 rounded-lg object-cover"
                    />
                  ) : (
                    <Building2 className="h-10 w-10 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold">{profile.companyName}</h2>
                    {profile.verified && (
                      <Badge className="bg-green-600">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  {profile.industry && (
                    <Badge variant="secondary" className="mb-2">{profile.industry}</Badge>
                  )}
                  {profile.description && (
                    <p className="text-muted-foreground text-sm mt-2 max-w-lg">
                      {profile.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.foundedYear && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Founded</p>
                  <p className="text-lg font-semibold">{profile.foundedYear}</p>
                </div>
              )}
              {profile.companySize && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Company Size</p>
                  <p className="text-lg font-semibold">{profile.companySize} employees</p>
                </div>
              )}
              {profile.industry && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Industry</p>
                  <p className="text-lg font-semibold">{profile.industry}</p>
                </div>
              )}
              {(profile.headquartersCity || profile.headquartersCountry) && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Headquarters</p>
                  <div className="flex items-center gap-1 text-lg font-semibold">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {[profile.headquartersCity, profile.headquartersCountry].filter(Boolean).join(', ')}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.contactPersonName && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Contact Person</span>
                <span className="text-sm">{profile.contactPersonName}</span>
              </div>
            )}
            {profile.contactPersonTitle && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Title</span>
                <span className="text-sm">{profile.contactPersonTitle}</span>
              </div>
            )}
            {profile.contactPhone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${profile.contactPhone}`} className="text-sm hover:underline">
                  {profile.contactPhone}
                </a>
              </div>
            )}
            {user?.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${user.email}`} className="text-sm hover:underline">
                  {user.email}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Links & Web Presence */}
        {(profile.website || profile.linkedinUrl) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Web Presence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    {profile.website}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              {profile.linkedinUrl && (
                <div className="flex items-center gap-2">
                  <Linkedin className="h-4 w-4 text-muted-foreground" />
                  <a 
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    LinkedIn Profile
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Company Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Created</span>
              <span>{new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Last Updated</span>
              <span>{new Date(profile.updatedAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Status</span>
              <Badge variant={profile.verified ? "default" : "secondary"}>
                {profile.verified ? 'Verified' : 'Pending Verification'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
