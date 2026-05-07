import { NextResponse } from 'next/server'
import { queryOne, execute } from '@/lib/db'
import { errorResponse } from '@/lib/api-error-handler'

// Generate 6-digit verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Send verification code via email
async function sendVerificationCodeEmail(email: string, code: string): Promise<void> {
  // For development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n📧 EMAIL VERIFICATION CODE FOR: ${email}`)
    console.log(`🔐 CODE: ${code}`)
    console.log(`⏰ Valid for 15 minutes\n`)
  }

  // In production, integrate with email service (SendGrid, AWS SES, Nodemailer, etc.)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return errorResponse('Email is required', 400)
    }

    // Find user by email
    const user = await queryOne<{ id: string }>(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (!user) {
      return errorResponse('User not found', 404)
    }

    // Generate new code
    const verificationCode = generateVerificationCode()
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    // Update verification code
    await execute(
      'UPDATE users SET verification_token = ?, verification_expires = ? WHERE id = ?',
      [verificationCode, verificationExpires, user.id]
    )

    // Send email
    await sendVerificationCodeEmail(email, verificationCode)

    return NextResponse.json({
      message: 'Verification code sent to your email',
      success: true,
    })
  } catch (error) {
    console.error('Resend code error:', error)

    if (error instanceof Error) {
      return errorResponse(error.message, 400)
    }

    return errorResponse('Failed to resend verification code', 500)
  }
}
