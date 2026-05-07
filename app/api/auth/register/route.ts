import { NextResponse } from 'next/server'
import { registerUser } from '@/lib/auth'
import { registerSchema } from '@/lib/validations'
import { validationErrorResponse, errorResponse, successResponse } from '@/lib/api-error-handler'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Validate input with detailed error messages
    const result = registerSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { email, password, role } = result.data

    // Register user
    const { user, requiresVerification } = await registerUser({
      email,
      password,
      role,
    })

    return NextResponse.json({
      message: 'Registration successful. Please enter the verification code sent to your email.',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      requiresVerification,
      // Development mode: show the code needs to be checked
      ...(process.env.NODE_ENV === 'development' && { 
        note: 'Check console for verification code (development only)' 
      }),
    })
  } catch (error) {
    console.error('Registration error:', error)
    
    if (error instanceof Error) {
      if (error.message.includes('already exists')) {
        return errorResponse('An account with this email already exists', 409)
      }
      if (error.message.includes('validation')) {
        return errorResponse(error.message, 400)
      }
    }

    return errorResponse('Registration failed. Please try again.', 500)
  }
}
