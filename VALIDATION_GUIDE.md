# Input Validation Guide

This document describes how to implement comprehensive input validation throughout the AttachmentHub project.

## Overview

The project implements multi-layer validation:
- **Schema Validation** (Backend): Zod schemas validate all input data
- **Type Validation** (Backend): Strict type checking for integers, booleans, enums
- **Field-Level Validation** (Frontend): Real-time validation as users type
- **Form Submission Validation** (Frontend): Complete form validation before submit
- **API Error Handling** (Backend): Standardized error responses with detailed field-level errors

## Backend Validation

### Using Zod Schemas

All schemas are defined in `lib/validations.ts` with strict validation rules:

```typescript
// Example: Opportunity schema with strict validation
export const opportunitySchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(255, 'Title must be less than 255 characters')
    .trim(),
  durationMonths: z.number()
    .int('Duration must be a whole number')
    .min(1, 'Duration must be at least 1 month')
    .max(24, 'Duration must be less than 24 months')
    .optional(),
  compensationAmount: z.number()
    .positive('Compensation amount must be greater than 0')
    .finite('Compensation amount must be a valid number')
    .optional(),
  minGpa: z.number()
    .min(0, 'Minimum GPA must be at least 0')
    .max(4, 'Minimum GPA must be 4 or less')
    .multipleOf(0.01, 'GPA must have at most 2 decimal places')
    .optional(),
})
```

### API Error Handling

Use the error handler utilities in `lib/api-error-handler.ts`:

```typescript
import { validationErrorResponse, errorResponse } from '@/lib/api-error-handler'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = opportunitySchema.safeParse(body)
    
    // Returns detailed field-level errors
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const data = result.data
    // Process data...

    return NextResponse.json({ message: 'Success', data })
  } catch (error) {
    console.error('Error:', error)
    return errorResponse('Operation failed', 500)
  }
}
```

Response format with validation errors:
```json
{
  "error": "Validation failed",
  "details": {
    "title": "Title is required",
    "durationMonths": "Duration must be at least 1 month",
    "compensationAmount": "Compensation amount must be a valid number"
  }
}
```

## Frontend Validation

### Field-Level Validation Hook

Use `useFormValidation` hook for real-time validation:

```typescript
import { useFormValidation } from '@/hooks/use-form-validation'
import { opportunitySchema } from '@/lib/validations'

function OpportunityForm() {
  const { errors, touched, validateField, setFieldTouched, getFieldError } = 
    useFormValidation({ schema: opportunitySchema })

  return (
    <div>
      <Input
        value={formData.title}
        onChange={(e) => {
          setFormData({ ...formData, title: e.target.value })
          validateField('title', e.target.value)
        }}
        onBlur={() => setFieldTouched('title', true)}
        error={getFieldError('title')}
      />
    </div>
  )
}
```

### Form Submission Validation

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  // Full form validation
  const isValid = validate({
    ...formData,
    durationMonths: formData.durationMonths ? parseInt(formData.durationMonths) : undefined,
    compensationAmount: formData.compensationAmount ? parseFloat(formData.compensationAmount) : undefined,
    positionsAvailable: parseInt(formData.positionsAvailable) || 1,
  })

  if (!isValid) {
    return // Errors are already set
  }

  // Submit to API
  const res = await fetch('/api/opportunities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  })

  const data = await res.json()

  if (!res.ok) {
    // Handle validation errors from API
    if (data.details) {
      Object.entries(data.details).forEach(([field, message]) => {
        toast.error(`${field}: ${message}`)
      })
    } else {
      toast.error(data.error || 'Failed to submit')
    }
    return
  }

  toast.success('Submitted successfully!')
}
```

## Input Type Validation Examples

### Integer Validation
```typescript
// Schema validation
durationMonths: z.number()
  .int('Must be a whole number')
  .min(1)
  .max(24)

// Input element
<Input
  type="number"
  value={formData.durationMonths}
  onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
/>
```

### Float/Decimal Validation
```typescript
// Schema validation
minGpa: z.number()
  .min(0)
  .max(4)
  .multipleOf(0.01, 'Must have at most 2 decimal places')

// Input element
<Input
  type="number"
  step="0.01"
  min="0"
  max="4"
  value={formData.minGpa}
  onChange={(e) => setFormData({ ...formData, minGpa: e.target.value })}
/>
```

### Enum Validation
```typescript
// Schema validation
locationType: z.enum(['onsite', 'remote', 'hybrid'], {
  errorMap: () => ({ message: 'Invalid location type' })
})

// Select element
<Select value={formData.locationType} onValueChange={...}>
  <SelectContent>
    <SelectItem value="onsite">On-site</SelectItem>
    <SelectItem value="remote">Remote</SelectItem>
    <SelectItem value="hybrid">Hybrid</SelectItem>
  </SelectContent>
</Select>
```

### Date Validation
```typescript
// Schema validation
startDate: z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Use YYYY-MM-DD')

// Input element
<Input
  type="date"
  value={formData.startDate}
  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
/>
```

### Email Validation
```typescript
// Schema validation
email: z.string()
  .min(1, 'Email is required')
  .email('Invalid email address')
  .trim()

// Input element
<Input
  type="email"
  value={formData.email}
  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
/>
```

### URL Validation
```typescript
// Schema validation
website: z.string()
  .url('Invalid website URL')
  .optional()

// Input element
<Input
  type="url"
  placeholder="https://example.com"
  value={formData.website}
  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
/>
```

### String with Regex Validation
```typescript
// Schema validation
firstName: z.string()
  .regex(/^[a-zA-Z\s\-']+$/, 'First name contains invalid characters')
  .trim()

// Input element
<Input
  value={formData.firstName}
  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
  placeholder="First name"
/>
```

## Utility Functions

Use validation utilities from `lib/validation-utils.ts`:

```typescript
import {
  isValidEmail,
  isValidUrl,
  isValidPhone,
  isValidDate,
  isFutureDate,
  isValidGPA,
  sanitizeString,
  sanitizeNumber,
} from '@/lib/validation-utils'

// Validate email
if (!isValidEmail(email)) {
  setError('email', 'Invalid email address')
}

// Validate URL
if (website && !isValidUrl(website)) {
  setError('website', 'Invalid URL')
}

// Validate phone
if (phone && !isValidPhone(phone)) {
  setError('phone', 'Invalid phone number')
}

// Validate date
if (!isValidDate(startDate)) {
  setError('startDate', 'Invalid date format')
}

// Validate future date
if (!isFutureDate(deadline)) {
  setError('deadline', 'Deadline must be in the future')
}

// Validate GPA
if (!isValidGPA(gpa)) {
  setError('gpa', 'Invalid GPA value')
}

// Sanitize inputs
const cleanString = sanitizeString(userInput)
const cleanNumber = sanitizeNumber(userInput)
```

## Best Practices

1. **Always validate on backend** - Never trust frontend validation alone
2. **Provide clear error messages** - Help users understand what went wrong
3. **Validate data types** - Use Zod's type validation (int, float, etc.)
4. **Set reasonable limits** - Max length, max value, min value constraints
5. **Use enums for fixed values** - Prevent invalid enum values
6. **Sanitize user input** - Remove dangerous characters and trim whitespace
7. **Handle validation errors gracefully** - Show toast notifications to users
8. **Log errors for debugging** - Helps identify issues in production
9. **Test validation** - Write tests for edge cases and invalid inputs
10. **Keep schemas in sync** - Update schemas when adding new fields

## Common Validation Errors

### "must be a whole number"
- **Cause**: Sending float when integer expected
- **Fix**: Use `parseInt()` before sending, validate with `z.number().int()`
- **Example**: `z.number().int('Must be whole number')`

### "must be a valid number"
- **Cause**: Sending string or NaN
- **Fix**: Parse with `parseFloat()`, validate with `z.number().finite()`
- **Example**: `parseFloat(input) || 0`

### "Invalid enum value"
- **Cause**: Sending value not in enum list
- **Fix**: Use Select/Dropdown to restrict choices
- **Example**: `z.enum(['active', 'inactive'])`

### "Invalid date format"
- **Cause**: Date string doesn't match required format
- **Fix**: Use HTML `<input type="date">` or validate format
- **Example**: `z.string().regex(/^\d{4}-\d{2}-\d{2}$/)`

### "Passwords don't match"
- **Cause**: Password and confirm password are different
- **Fix**: Use schema `.refine()` to compare fields
- **Example**: `.refine((data) => data.password === data.confirmPassword)`

## Testing Validation

```typescript
// Test invalid input
test('should reject invalid email', () => {
  const result = registerSchema.safeParse({
    email: 'invalid-email',
    password: 'ValidPass123',
    confirmPassword: 'ValidPass123',
    role: 'student',
  })
  expect(result.success).toBe(false)
})

// Test type coercion
test('should convert string to number', () => {
  const result = opportunitySchema.safeParse({
    title: 'Test',
    description: 'Valid description text here',
    durationMonths: '12', // String instead of number
  })
  expect(result.success).toBe(true)
  expect(result.data.durationMonths).toBe(12)
})
```
