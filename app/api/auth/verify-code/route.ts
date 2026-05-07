import { NextResponse } from 'next/server'
import { verifyCode, setAuthCookie, createToken } from '@/lib/auth'
import { errorResponse } from '@/lib/api-error-handler'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
      return errorResponse('Email and verification code are required', 400)
    }

    if (code.length !== 6 || !/^\d+$/.test(code)) {
      return errorResponse('Verification code must be 6 digits', 400)
    }

    // Verify the code
    const { success, user } = await verifyCode(email, code)

    if (!success || !user) {
      return errorResponse('Email verification failed', 400)
    }

    // Create auth token
    const token = await createToken(user)

    // Set auth cookie
    await setAuthCookie(token)

    return NextResponse.json({
      message: 'Email verified successfully!',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Verification error:', error)

    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return errorResponse('User not found', 404)
      }
      if (error.message.includes('expired')) {
        return errorResponse(error.message, 400)
      }
      if (error.message.includes('Invalid')) {
        return errorResponse(error.message, 400)
      }
      return errorResponse(error.message, 400)
    }

    return errorResponse('Verification failed. Please try again.', 500)
  }
}
