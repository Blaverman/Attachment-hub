import { streamText, convertToModelMessages } from 'ai'
import { createGroq } from '@ai-sdk/groq'
import { getCurrentUser } from '@/lib/auth'
import { queryOne } from '@/lib/db'

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
})

const SYSTEM_PROMPT = `You are an AI career assistant for Attachment Hub, a platform connecting students with internship and attachment opportunities. Your role is to help students with:

1. **Resume and CV Tips**: Provide advice on writing effective resumes, highlighting skills, and formatting.

2. **Interview Preparation**: Offer tips for common interview questions, behavioral interviews, and technical interviews.

3. **Career Guidance**: Help students understand different career paths, industries, and what employers look for.

4. **Application Tips**: Advise on writing cover letters, tailoring applications, and standing out.

5. **Skill Development**: Suggest skills to learn, certifications to pursue, and ways to build experience.

6. **Industry Insights**: Provide information about different industries, job markets, and trends.

Be encouraging, professional, and supportive. Provide specific, actionable advice when possible. If asked about something outside career guidance, politely redirect to career-related topics.

Keep responses concise but helpful. Use bullet points and formatting for clarity when appropriate.`

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return new Response('Not authenticated', { status: 401 })
    }

    const { messages } = await request.json()

    // Get student profile for personalization if available
    let studentContext = ''
    if (user.role === 'student') {
      const profile = await queryOne<{
        first_name: string
        field_of_study: string | null
        university: string | null
        skills: string | null
        gpa: number | null
      }>(
        'SELECT first_name, field_of_study, university, skills, gpa FROM student_profiles WHERE user_id = ?',
        [user.id]
      )

      if (profile) {
        const skills = profile.skills ? JSON.parse(profile.skills) : []
        studentContext = `

Student Context:
- Name: ${profile.first_name}
- Field of Study: ${profile.field_of_study || 'Not specified'}
- University: ${profile.university || 'Not specified'}
- Skills: ${skills.length > 0 ? skills.join(', ') : 'Not specified'}
- GPA: ${profile.gpa || 'Not specified'}

Use this context to provide personalized advice when relevant.`
      }
    }

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: SYSTEM_PROMPT + studentContext,
      messages: await convertToModelMessages(messages),
      maxOutputTokens: 1000,
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error('Chat error:', error)
    return new Response('Failed to process chat', { status: 500 })
  }
}
