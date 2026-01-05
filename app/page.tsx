'use client'

import { useState, useRef, useEffect } from 'react'
import { FiSend, FiArrowUp, FiLoader } from 'react-icons/fi'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

// Simple markdown-like parser
const renderMarkdownText = (text: string) => {
  // Split by paragraphs
  const paragraphs = text.split('\n\n').filter(p => p.trim())

  return paragraphs.map((para, idx) => {
    // Check for bullet points
    if (para.trim().startsWith('- ') || para.trim().startsWith('* ')) {
      const items = para.split('\n').filter(line => line.trim().startsWith('- ') || line.trim().startsWith('* '))
      return (
        <ul key={idx} className="m-0 mb-2 ml-4 text-sm space-y-1">
          {items.map((item, i) => (
            <li key={i} className="m-0 text-sm">
              {item.replace(/^[\-\*]\s+/, '')}
            </li>
          ))}
        </ul>
      )
    }

    // Check for numbered list
    if (/^\d+\.\s/.test(para.trim())) {
      const items = para.split('\n').filter(line => /^\d+\.\s/.test(line.trim()))
      return (
        <ol key={idx} className="m-0 mb-2 ml-4 text-sm space-y-1">
          {items.map((item, i) => (
            <li key={i} className="m-0 text-sm">
              {item.replace(/^\d+\.\s+/, '')}
            </li>
          ))}
        </ol>
      )
    }

    // Regular paragraph with inline formatting
    return (
      <p key={idx} className="m-0 mb-2 text-sm leading-relaxed whitespace-pre-wrap">
        {para}
      </p>
    )
  })
}

interface TypingIndicatorProps {
  isVisible: boolean
}

const TypingIndicator = ({ isVisible }: TypingIndicatorProps) => {
  if (!isVisible) return null

  return (
    <div className="flex items-center space-x-2 p-4">
      <div className="flex space-x-2">
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

interface MessageComponentProps {
  message: Message
}

const MessageComponent = ({ message }: MessageComponentProps) => {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-xs lg:max-w-2xl ${
          isUser
            ? 'bg-blue-600 text-white rounded-lg rounded-tr-none'
            : 'bg-gray-200 text-gray-900 rounded-lg rounded-tl-none'
        } px-4 py-3 shadow-sm`}
      >
        <div className="text-sm">
          {isUser ? (
            <p className="m-0">{message.content}</p>
          ) : (
            <div>{renderMarkdownText(message.content)}</div>
          )}
        </div>
        <p className="text-xs mt-2 opacity-70">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}

interface WelcomeCardProps {
  onSuggestedQuestion: (question: string) => void
  isLoading: boolean
}

const WelcomeCard = ({ onSuggestedQuestion, isLoading }: WelcomeCardProps) => {
  const suggestedQuestions = [
    "What's your experience?",
    "Tell me about your skills",
    "What's your education background?",
    "What projects have you worked on?"
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-br from-blue-50 to-gray-50 border border-blue-100 rounded-lg p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 mb-3">Welcome!</h2>
        <p className="text-gray-700 mb-6 leading-relaxed">
          Hi! I'm here to answer questions about the resume. Ask me anything about experience, skills, education, or background!
        </p>

        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-600 mb-4">Try asking:</p>
          {suggestedQuestions.map((question, index) => (
            <button
              key={index}
              onClick={() => onSuggestedQuestion(question)}
              disabled={isLoading}
              className="w-full text-left p-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

interface InputAreaProps {
  onSendMessage: (message: string) => void
  isLoading: boolean
}

const InputArea = ({ onSendMessage, isLoading }: InputAreaProps) => {
  const [input, setInput] = useState('')

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about my resume..."
            disabled={isLoading}
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
            rows={1}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-3 flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors h-[50px] w-[50px]"
            aria-label="Send message"
          >
            {isLoading ? (
              <FiLoader className="w-5 h-5 animate-spin" />
            ) : (
              <FiSend className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

interface HeaderProps {
  name: string
  title: string
}

const Header = ({ name, title }: HeaderProps) => {
  return (
    <header className="bg-gradient-to-r from-gray-900 to-gray-800 text-white border-b border-gray-700 sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-2">{name}</h1>
        <p className="text-gray-300 text-sm">{title}</p>
      </div>
    </header>
  )
}

interface ChatContainerProps {
  messages: Message[]
  isLoading: boolean
}

const ChatContainer = ({ messages, isLoading }: ChatContainerProps) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages, isLoading])

  return (
    <div
      ref={scrollAreaRef}
      className="flex-1 overflow-y-auto p-4 max-w-2xl mx-auto w-full"
    >
      {messages.map((message) => (
        <MessageComponent key={message.id} message={message} />
      ))}
      <TypingIndicator isVisible={isLoading} />
    </div>
  )
}

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [agentId, setAgentId] = useState('')

  // Load agent ID from environment on mount
  useEffect(() => {
    const id = process.env.NEXT_PUBLIC_AGENT_ID || ''
    setAgentId(id)
  }, [])

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          agent_id: agentId || 'resume-chat-agent',
        }),
      })

      const data = await response.json()

      let assistantContent = ''

      // Handle both JSON response and plain text response
      if (data.response) {
        if (typeof data.response === 'string') {
          assistantContent = data.response
        } else if (typeof data.response === 'object') {
          // If it's an object with a message field, use that
          if (data.response.message) {
            assistantContent = data.response.message
          } else if (data.response.response) {
            assistantContent = data.response.response
          } else {
            // Otherwise convert to string for display
            assistantContent = JSON.stringify(data.response, null, 2)
          }
        }
      } else if (data.raw_response) {
        assistantContent = data.raw_response
      } else {
        assistantContent = 'No response received from the agent.'
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error sending message:', error)

      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question)
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <Header name="Resume Chat Assistant" title="Ask me anything about this resume" />

      <ChatContainer messages={messages} isLoading={isLoading} />

      {messages.length === 0 && !isLoading && (
        <div className="flex-none">
          <WelcomeCard
            onSuggestedQuestion={handleSuggestedQuestion}
            isLoading={isLoading}
          />
        </div>
      )}

      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  )
}
