import { useState, useCallback } from 'react'
import { ZodSchema } from 'zod'
import { validateInput } from '@/lib/validation-utils'

interface UseFormValidationOptions {
  schema: ZodSchema
  onSuccess?: (data: any) => void
  onError?: (errors: Record<string, string>) => void
}

export function useFormValidation<T>({
  schema,
  onSuccess,
  onError,
}: UseFormValidationOptions) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = useCallback(
    (data: unknown) => {
      const result = validateInput<T>(schema, data)

      if (!result.success) {
        setErrors(result.errors)
        onError?.(result.errors)
        return false
      }

      setErrors({})
      onSuccess?.(result.data)
      return true
    },
    [schema, onSuccess, onError]
  )

  const validateField = useCallback(
    (fieldName: string, value: unknown) => {
      // Try to validate just this field
      const partialSchema = schema instanceof Object ? 
        (schema as any).pick?.({ [fieldName]: true }) || schema 
        : schema

      const result = validateInput(partialSchema, { [fieldName]: value })

      if (!result.success) {
        setErrors((prev) => ({
          ...prev,
          [fieldName]: result.errors[fieldName] || 'Invalid input',
        }))
      } else {
        setErrors((prev) => {
          const { [fieldName]: _, ...rest } = prev
          return rest
        })
      }

      return result.success
    },
    [schema]
  )

  const setFieldTouched = useCallback((fieldName: string, isTouched: boolean) => {
    setTouched((prev) => ({
      ...prev,
      [fieldName]: isTouched,
    }))
  }, [])

  const getFieldError = useCallback(
    (fieldName: string) => {
      return touched[fieldName] ? errors[fieldName] : undefined
    },
    [errors, touched]
  )

  const clearErrors = useCallback(() => {
    setErrors({})
  }, [])

  const clearFieldError = useCallback((fieldName: string) => {
    setErrors((prev) => {
      const { [fieldName]: _, ...rest } = prev
      return rest
    })
  }, [])

  return {
    errors,
    touched,
    isSubmitting,
    setIsSubmitting,
    validate,
    validateField,
    setFieldTouched,
    getFieldError,
    clearErrors,
    clearFieldError,
  }
}
