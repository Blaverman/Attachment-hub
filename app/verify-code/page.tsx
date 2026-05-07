'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Briefcase, Loader2, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { toast } from 'sonner'

function VerifyCodeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')

  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [timeLeft, setTimeLeft] = useState(15 * 60) // 15 minutes in seconds
  const [codeExpired, setCodeExpired] = useState(false)
  const [devCode, setDevCode] = useState<string | null>(null)

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      setCodeExpired(true)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email) {
      toast.error('Email not found. Please register again.')
      return
    }

    if (!code) {
      setError('Please enter the verification code')
      return
    }

    if (code.length !== 6 || !/^\d+$/.test(code)) {
      setError('Code must be 6 digits')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Verification failed')
      }

      toast.success('Email verified successfully!')
      
      // Redirect to profile setup or dashboard based on role
      if (data.user.role === 'student') {
        router.push('/profile/setup?newUser=true')
      } else if (data.user.role === 'employer') {
        router.push('/employer/profile?newUser=true')
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Verification failed'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleResendCode = async () => {
    if (!email) {
      toast.error('Email not found. Please register again.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to resend code')
      }

      toast.success('Verification code sent to your email')
      setTimeLeft(15 * 60) // Reset timer
      setCodeExpired(false)
      setCode('')
      setError('')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to resend code')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Briefcase className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold">Attachment Hub</span>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Verify Your Email</CardTitle>
            <CardDescription>
              Enter the 6-digit code sent to{' '}
              <span className="font-semibold text-foreground">{email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Timer Display */}
              <div className="flex items-center justify-center gap-2 p-3 bg-primary/10 rounded-lg">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  Code expires in: <span className="text-primary">{formatTime(timeLeft)}</span>
                </span>
              </div>

              {/* Code Input */}
              <div className="space-y-2">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                    setCode(value)
                  }}
                  maxLength={6}
                  disabled={loading || codeExpired}
                  className={`text-center text-2xl tracking-widest ${
                    error ? 'border-destructive' : ''
                  }`}
                />
                {error && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading || codeExpired || code.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Verify Code
                  </>
                )}
              </Button>

              {/* Resend Code Link */}
              <div className="text-center">
                {codeExpired ? (
                  <div className="text-sm text-destructive mb-2">
                    Your code has expired. Please request a new one.
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground">
                    Didn't receive the code?
                  </div>
                )}
                <Button
                  type="button"
                  variant="link"
                  className="p-0 h-auto"
                  onClick={handleResendCode}
                  disabled={loading || (!codeExpired && timeLeft > 30)}
                >
                  {codeExpired ? 'Request new code' : 'Resend code'}
                </Button>
              </div>

              {/* Back to Register */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  <Link href="/register" className="text-primary hover:underline">
                    Back to registration
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyCodePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <VerifyCodeContent />
    </Suspense>
  )
}
