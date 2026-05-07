import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ThemeToggle } from '@/components/theme-toggle'
import { 
  Briefcase, 
  Target, 
  Users, 
  Lightbulb,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

export const metadata = {
  title: 'About Attachment Hub - Our Mission & Values',
  description: 'Learn about Attachment Hub, our mission to connect students with internship opportunities, and our commitment to career growth.',
}

export default function AboutPage() {
  const team = [
    {
      name: 'Our Mission',
      description: 'To bridge the gap between talented students and forward-thinking companies by providing AI-powered matching, streamlined applications, and career guidance.',
      icon: Target,
    },
    {
      name: 'Our Vision',
      description: 'To create a world where every student can find the perfect internship opportunity that accelerates their career growth and development.',
      icon: Lightbulb,
    },
    {
      name: 'Our Values',
      description: 'We believe in transparency, accessibility, and excellence. We empower students and support employers in finding the right fit.',
      icon: Users,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Attachment Hub</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
                About <span className="text-primary">Attachment Hub</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed text-balance">
                Empowering students and employers to connect, collaborate, and grow together.
              </p>
            </div>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-3xl font-bold text-foreground">Our Core Values</h2>
              <p className="mt-4 text-muted-foreground">
                The principles that guide everything we do
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {team.map((value, index) => {
                const Icon = value.icon
                return (
                  <Card key={index} className="border-2 hover:border-primary/50 transition-colors">
                    <CardContent className="pt-8">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-6">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold mb-3">{value.name}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {value.description}
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 md:grid-cols-2 items-center">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-6">Our Story</h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Attachment Hub was founded with a simple observation: connecting students with 
                  meaningful internship opportunities shouldn't be complicated. We saw talented 
                  students struggling to find roles that matched their skills, and employers 
                  spending countless hours sorting through applications.
                </p>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  We built Attachment Hub to solve this problem using advanced AI matching 
                  algorithms, streamlined applications, and personalized career guidance. Today, 
                  we're proud to have connected thousands of students with life-changing 
                  internship experiences.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Our platform is trusted by students across universities and employers ranging 
                  from startups to Fortune 500 companies. We're committed to continuously improving 
                  our platform to help more students launch successful careers.
                </p>
              </div>

              <div className="grid gap-4">
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-8">
                    <div className="text-4xl font-bold text-primary mb-2">5,000+</div>
                    <p className="text-sm text-muted-foreground">Active Students</p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-8">
                    <div className="text-4xl font-bold text-primary mb-2">500+</div>
                    <p className="text-sm text-muted-foreground">Partner Companies</p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-8">
                    <div className="text-4xl font-bold text-primary mb-2">2,000+</div>
                    <p className="text-sm text-muted-foreground">Successful Placements</p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-8">
                    <div className="text-4xl font-bold text-primary mb-2">85%</div>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-3xl font-bold text-foreground">Why Choose Attachment Hub?</h2>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-primary mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">AI-Powered Matching</h3>
                  <p className="text-sm text-muted-foreground">
                    Our intelligent algorithm matches your skills and interests with the perfect opportunities.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-primary mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Career Guidance</h3>
                  <p className="text-sm text-muted-foreground">
                    Get personalized advice from our AI assistant on resumes, interviews, and career development.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-primary mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Streamlined Process</h3>
                  <p className="text-sm text-muted-foreground">
                    One profile, multiple applications, and centralized tracking of all your opportunities.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-primary mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Expert Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Our team is dedicated to helping both students and employers succeed on the platform.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="py-12 text-center">
                <h2 className="text-3xl font-bold mb-4">Join Our Community Today</h2>
                <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
                  Start your journey with Attachment Hub and discover opportunities that match your potential.
                </p>
                <Link href="/register">
                  <Button size="lg" variant="secondary" className="gap-2">
                    Get Started
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Briefcase className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">Attachment Hub</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Attachment Hub. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
