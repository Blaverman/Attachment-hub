import { NextResponse } from 'next/server'
import { createPasswordResetToken } from '@/lib/auth'
import { errorResponse, validationErrorResponse } from '@/lib/api-error-handler'
import { z } from 'zod'

const forgotPasswordSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email address')
    .trim()
    .toLowerCase(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = forgotPasswordSchema.safeParse(body)

    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { email } = result.data

    // Generate reset token (returns null if user doesn't exist)
    // We don't reveal if user exists for security
    const resetToken = await createPasswordResetToken(email)

    // Always return success to prevent email enumeration attacks
    return NextResponse.json({
      message: 'If an account with this email exists, a password reset link has been sent.',
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    return errorResponse('Failed to process forgot password request', 500)
  }
}
