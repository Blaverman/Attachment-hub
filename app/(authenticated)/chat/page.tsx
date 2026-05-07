'use client'

import { useRef, useEffect, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Send, 
  Bot, 
  User,
  Loader2,
  Sparkles,
  FileText,
  MessageSquare,
  Lightbulb
} from 'lucide-react'

const SUGGESTED_PROMPTS = [
  { icon: FileText, text: 'How can I improve my resume?' },
  { icon: MessageSquare, text: 'Tips for virtual interviews' },
  { icon: Lightbulb, text: 'What skills should I learn?' },
  { icon: Sparkles, text: 'How to write a cover letter?' },
]

export default function ChatPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [fallbackInput, setFallbackInput] = useState('')

  const chatHook = useChat({
    api: '/api/chat',
  })

  const { messages, handleSubmit: submitMessage, status } = chatHook
  const input = chatHook.input ?? fallbackInput
  const setInput = chatHook.setInput ?? setFallbackInput
  
  const isLoading = status === 'in_progress'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input && input.trim() && !isLoading) {
      submitMessage(e)
      if (typeof setInput === 'function') {
        setInput('')
      }
    }
  }

  const handleSuggestion = (text: string) => {
    if (typeof setInput === 'function') {
      setInput(text)
    }
    inputRef.current?.focus()
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" />
          Career Chat Assistant
        </h1>
        <p className="text-muted-foreground mt-1">
          Get personalized career advice, interview tips, and resume help
        </p>
      </div>

      <Card className="h-[600px] flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Bot className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">Career Assistant</CardTitle>
              <CardDescription>AI-powered career guidance</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Bot className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">How can I help you today?</h3>
                <p className="text-muted-foreground text-sm mb-6 max-w-md">
                  I can help with resume tips, interview preparation, career advice, 
                  and finding the right opportunities for you.
                </p>
                <div className="grid gap-2 sm:grid-cols-2 w-full max-w-md">
                  {SUGGESTED_PROMPTS.map((prompt, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="justify-start gap-2 h-auto py-3 text-left"
                      onClick={() => handleSuggestion(prompt.text)}
                    >
                      <prompt.icon className="h-4 w-4 flex-shrink-0 text-primary" />
                      <span className="text-sm">{prompt.text}</span>
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => {
                  const isUser = message.role === 'user'
                  const text = typeof message.content === 'string' ? message.content : ''

                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                    >
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className={isUser ? 'bg-secondary' : 'bg-primary text-primary-foreground'}>
                          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          isUser 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{text}</p>
                      </div>
                    </div>
                  )
                })}
                {isLoading && (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg px-4 py-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <div className="p-4 border-t">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                ref={inputRef}
                placeholder="Ask me anything about your career..."
                value={input || ''}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                className="flex-1"
              />
              <Button type="submit" disabled={!input || !input.trim() || isLoading}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Powered by AI. Advice is for guidance only.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
