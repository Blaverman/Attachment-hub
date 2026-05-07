import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

interface ErrorResponse {
  error: string
  details?: Record<string, string>
  statusCode: number
}

/**
 * Formats validation errors from Zod into a user-friendly response
 */
export function formatValidationError(error: ZodError): Record<string, string> {
  const formatted: Record<string, string> = {}

  error.errors.forEach((err) => {
    const path = err.path.join('.')
    formatted[path] = err.message
  })

  return formatted
}

/**
 * Returns a standardized validation error response
 */
export function validationErrorResponse(
  errors: Record<string, string> | ZodError,
  statusCode: number = 400
) {
  let details: Record<string, string>

  if (errors instanceof ZodError) {
    details = formatValidationError(errors)
  } else {
    details = errors
  }

  return NextResponse.json(
    {
      error: 'Validation failed',
      details,
    },
    { status: statusCode }
  )
}

/**
 * Returns a standardized error response
 */
export function errorResponse(
  message: string,
  statusCode: number = 500,
  details?: Record<string, string>
) {
  return NextResponse.json(
    {
      error: message,
      ...(details && { details }),
    },
    { status: statusCode }
  )
}

/**
 * Returns a standardized success response
 */
export function successResponse<T>(
  data: T,
  message?: string,
  statusCode: number = 200
) {
  const response: any = { ...data }
  if (message) {
    response.message = message
  }

  return NextResponse.json(response, { status: statusCode })
}

/**
 * Handles API errors with proper logging and response
 */
export function handleApiError(
  error: unknown,
  context?: string
): NextResponse {
  // Log error for debugging
  if (error instanceof Error) {
    console.error(`[API Error${context ? ` - ${context}` : ''}] ${error.message}`)
    if (error.cause) {
      console.error('Cause:', error.cause)
    }
  } else {
    console.error(`[API Error${context ? ` - ${context}` : ''}]`, error)
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return validationErrorResponse(error)
  }

  // Handle known error messages
  if (error instanceof Error) {
    if (error.message.includes('validation')) {
      return errorResponse(error.message, 400)
    }

    if (error.message.includes('not found')) {
      return errorResponse(error.message, 404)
    }

    if (error.message.includes('not authorized') || error.message.includes('not authenticated')) {
      return errorResponse(error.message, 401)
    }

    if (error.message.includes('already exists')) {
      return errorResponse(error.message, 409)
    }

    return errorResponse(error.message, 500)
  }

  // Generic error
  return errorResponse('An unexpected error occurred', 500)
}

/**
 * Safe API wrapper that catches and formats errors
 */
export async function safeApiCall<T>(
  fn: () => Promise<T>,
  context?: string
): Promise<{ success: true; data: T } | { success: false; error: NextResponse }> {
  try {
    const data = await fn()
    return { success: true, data }
  } catch (error) {
    const errorResponse = handleApiError(error, context)
    return { success: false, error: errorResponse }
  }
}
