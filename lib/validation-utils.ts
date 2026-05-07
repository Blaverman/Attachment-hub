import { z, ZodSchema } from 'zod'

/**
 * Validates data against a Zod schema and returns formatted error messages
 */
export function validateInput<T>(
  schema: ZodSchema,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data)

  if (!result.success) {
    const errors: Record<string, string> = {}
    result.error.errors.forEach((error) => {
      const path = error.path.join('.')
      errors[path] = error.message
    })
    return { success: false, errors }
  }

  return { success: true, data: result.data as T }
}

/**
 * Validates a single field and returns error message
 */
export function validateField(
  schema: ZodSchema,
  fieldName: string,
  value: unknown
): string | null {
  const result = schema.safeParse({ [fieldName]: value })

  if (!result.success) {
    const error = result.error.errors.find((e) => e.path[0] === fieldName)
    return error?.message || null
  }

  return null
}

/**
 * Sanitizes string input to prevent injection attacks
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, 5000) // Limit length
}

/**
 * Sanitizes number input
 */
export function sanitizeNumber(input: unknown): number | null {
  if (input === null || input === undefined || input === '') {
    return null
  }

  const num = Number(input)
  return isNaN(num) ? null : num
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 255
}

/**
 * Validates URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * Validates phone number (basic validation)
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[0-9\s\-\+\(\)]{7,20}$/
  return phoneRegex.test(phone)
}

/**
 * Validates date format (YYYY-MM-DD)
 */
export function isValidDate(dateString: string): boolean {
  if (!dateString) return false
  const regex = /^\d{4}-\d{2}-\d{2}$/
  if (!regex.test(dateString)) return false
  const date = new Date(dateString)
  return date instanceof Date && !isNaN(date.getTime())
}

/**
 * Validates future date
 */
export function isFutureDate(dateString: string): boolean {
  if (!isValidDate(dateString)) return false
  const date = new Date(dateString)
  return date > new Date()
}

/**
 * Validates GPA value
 */
export function isValidGPA(gpa: number): boolean {
  return gpa >= 0 && gpa <= 4 && gpa % 0.1 === 0 || gpa % 0.01 === 0
}
