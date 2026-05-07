import { NextResponse } from 'next/server'
import { getCurrentUser, changePassword } from '@/lib/auth'
import { errorResponse, validationErrorResponse } from '@/lib/api-error-handler'
import { z } from 'zod'

const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required')
    .max(128, 'Password is invalid'),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string().min(1, 'Confirm password is required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword'],
})

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return errorResponse('Not authenticated', 401)
    }

    const body = await request.json()
    const result = changePasswordSchema.safeParse(body)

    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { currentPassword, newPassword } = result.data

    const success = await changePassword(user.id, currentPassword, newPassword)

    if (!success) {
      return errorResponse('Current password is incorrect', 400)
    }

    return NextResponse.json({
      message: 'Password changed successfully',
    })
  } catch (error) {
    console.error('Change password error:', error)
    return errorResponse('Failed to change password', 500)
  }
}
