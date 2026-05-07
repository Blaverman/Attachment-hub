import { NextResponse } from 'next/server'
import { resetPassword } from '@/lib/auth'
import { errorResponse, validationErrorResponse } from '@/lib/api-error-handler'
import { resetPasswordSchema } from '@/lib/validations'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = resetPasswordSchema.safeParse(body)

    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { password } = result.data
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return errorResponse('Reset token is required', 400)
    }

    const success = await resetPassword(token, password)

    if (!success) {
      return errorResponse('Invalid or expired reset token', 400)
    }

    return NextResponse.json({
      message: 'Password reset successful. You can now login with your new password.',
    })
  } catch (error) {
    console.error('Reset password error:', error)
    return errorResponse('Failed to reset password', 500)
  }
}
