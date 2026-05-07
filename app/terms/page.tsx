import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { Briefcase } from 'lucide-react'

export const metadata = {
  title: 'Terms of Service - Attachment Hub',
  description: 'Read our terms of service to understand the rules and conditions for using Attachment Hub.',
}

export default function TermsPage() {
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
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h1 className="text-4xl font-bold text-foreground mb-2">Terms of Service</h1>
            <p className="text-muted-foreground mb-8">Last updated: May 2026</p>

            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing and using Attachment Hub, you accept and agree to be bound by the terms 
                  and provision of this agreement. If you do not agree to abide by the above, 
                  please do not use this service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">2. Use License</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Permission is granted to temporarily download one copy of the materials (information 
                  or software) from Attachment Hub for personal, non-commercial transitory viewing only. 
                  This is the grant of a license, not a transfer of title, and under this license you may not:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Modify or copy the materials</li>
                  <li>Use the materials for any commercial purpose or for any public display</li>
                  <li>Attempt to decompile or reverse engineer any software contained on the platform</li>
                  <li>Remove any copyright or other proprietary notations from the materials</li>
                  <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Engage in any conduct that violates others' rights or violates the law</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">3. Disclaimer</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The materials on Attachment Hub are provided on an 'as is' basis. Attachment Hub 
                  makes no warranties, expressed or implied, and hereby disclaims and negates all other 
                  warranties including, without limitation, implied warranties or conditions of 
                  merchantability, fitness for a particular purpose, or non-infringement of intellectual 
                  property or other violation of rights.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">4. Limitations</h2>
                <p className="text-muted-foreground leading-relaxed">
                  In no event shall Attachment Hub or its suppliers be liable for any damages 
                  (including, without limitation, damages for loss of data or profit, or due to business 
                  interruption) arising out of the use or inability to use the materials on Attachment Hub, 
                  even if we or our authorized representative has been notified orally or in writing of 
                  the possibility of such damage.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">5. Accuracy of Materials</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The materials appearing on Attachment Hub could include technical, typographical, 
                  or photographic errors. Attachment Hub does not warrant that any of the materials on 
                  the platform are accurate, complete, or current. Attachment Hub may make changes to 
                  the materials contained on the platform at any time without notice.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">6. Links</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Attachment Hub has not reviewed all of the sites linked to its website and is not 
                  responsible for the contents of any such linked site. The inclusion of any link does 
                  not imply endorsement by Attachment Hub of the site. Use of any such linked website 
                  is at the user's own risk.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">7. Modifications</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Attachment Hub may revise these terms of service for the website at any time 
                  without notice. By using this website, you are agreeing to be bound by the then 
                  current version of these terms of service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">8. Governing Law</h2>
                <p className="text-muted-foreground leading-relaxed">
                  These terms and conditions are governed by and construed in accordance with the 
                  laws of the applicable jurisdiction, and you irrevocably submit to the exclusive 
                  jurisdiction of the courts in that location.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">9. User Responsibilities</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">You agree to:</p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Provide accurate, truthful, and complete information in your profile</li>
                  <li>Maintain the confidentiality of your account credentials</li>
                  <li>Be responsible for all activity that occurs under your account</li>
                  <li>Not engage in any harmful, offensive, or illegal conduct</li>
                  <li>Respect the intellectual property rights of others</li>
                  <li>Not spam, harass, or abuse other users</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">10. Account Termination</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Attachment Hub reserves the right to terminate or suspend your account and access 
                  to the platform at any time, for any reason, including but not limited to violation 
                  of these terms of service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">11. Intellectual Property</h2>
                <p className="text-muted-foreground leading-relaxed">
                  All content on Attachment Hub, including text, graphics, logos, images, and 
                  software, is the property of Attachment Hub or its suppliers and is protected 
                  by international copyright laws.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">12. Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  If you have any questions about these Terms of Service, please contact us at{' '}
                  <Link href="mailto:support@attachmenthub.com" className="text-primary hover:underline">
                    support@attachmenthub.com
                  </Link>
                </p>
              </section>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12 mt-12">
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
