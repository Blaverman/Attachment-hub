import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ThemeToggle } from '@/components/theme-toggle'
import { 
  Briefcase, 
  Mail,
  MessageSquare,
  Phone,
  MapPin,
  ArrowRight
} from 'lucide-react'

export const metadata = {
  title: 'Contact Us - Attachment Hub',
  description: 'Get in touch with Attachment Hub. We\'d love to hear from you with questions, feedback, or partnership inquiries.',
}

export default function ContactPage() {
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
                Get in Touch
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed text-balance">
                We'd love to hear from you. Whether you have a question, feedback, or partnership 
                inquiry, feel free to reach out.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Methods */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-3 mb-16">
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Email</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Send us an email and we'll respond as soon as possible.
                  </p>
                  <Link href="mailto:support@attachmenthub.com" className="text-primary hover:underline text-sm font-medium">
                    support@attachmenthub.com
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Chat Support</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Available for live chat support during business hours.
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Start Chat
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Visit Us</h3>
                  <p className="text-sm text-muted-foreground">
                    123 Tech Street<br />
                    Innovation Hub, City<br />
                    Country, ZIP Code
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="mx-auto max-w-2xl">
              <Card>
                <CardContent className="pt-8">
                  <h2 className="text-2xl font-bold text-foreground mb-6">Send us a Message</h2>
                  
                  <form className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          First Name
                        </label>
                        <Input 
                          type="text"
                          placeholder="John"
                          className="bg-background"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Last Name
                        </label>
                        <Input 
                          type="text"
                          placeholder="Doe"
                          className="bg-background"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Email
                      </label>
                      <Input 
                        type="email"
                        placeholder="john@example.com"
                        className="bg-background"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Subject
                      </label>
                      <Input 
                        type="text"
                        placeholder="How can we help?"
                        className="bg-background"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Message
                      </label>
                      <Textarea 
                        placeholder="Your message here..."
                        rows={5}
                        className="bg-background resize-none"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full gap-2">
                      Send Message
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-muted/30 py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">Frequently Asked Questions</h2>
              <p className="text-muted-foreground">
                Find answers to common questions about Attachment Hub
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  How do I create an account?
                </h3>
                <p className="text-muted-foreground">
                  Click "Get Started" on the homepage and choose your role (Student or Employer). 
                  Fill in your details and verify your email to get started.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  What's the difference between Student and Employer accounts?
                </h3>
                <p className="text-muted-foreground">
                  Student accounts allow you to search and apply for internship opportunities. 
                  Employer accounts enable companies to post opportunities and review applications.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  How does the AI matching work?
                </h3>
                <p className="text-muted-foreground">
                  Our algorithm analyzes your skills, education, field of study, and preferences 
                  to match you with the most relevant opportunities that align with your career goals.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Can I apply to multiple opportunities?
                </h3>
                <p className="text-muted-foreground">
                  Yes! You can apply to multiple opportunities. Track all your applications in 
                  your dashboard and manage your status in one place.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Is there support for international students?
                </h3>
                <p className="text-muted-foreground">
                  Yes, Attachment Hub supports students and opportunities from around the world. 
                  We have partners in multiple countries and regions.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  How can I get help with my resume?
                </h3>
                <p className="text-muted-foreground">
                  Use our Career Chat Assistant to get personalized resume tips, advice on formatting, 
                  and suggestions on how to highlight your skills effectively.
                </p>
              </div>
            </div>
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
