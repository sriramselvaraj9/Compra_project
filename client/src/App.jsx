import { useState, useRef, useEffect } from 'react'
import ChatWindow from './components/ChatWindow'
import ChatInput from './components/ChatInput'
import WireframePreview from './components/WireframePreview'
import JSONViewer from './components/JSONViewer'
import initialLayout from './data/initialLayout.json'
import './App.css'

export default function App() {
  const [layout, setLayout] = useState(initialLayout)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I can help you transform this design layout. Try asking me to:\n• "Convert this to 9:16"\n• "Make the headline smaller"\n• "Move the discount badge to the top left"\n• "Change the discount badge color to blue"',
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(`session-${Date.now()}`)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (userMessage) => {
    // Add user message
    const newMessages = [
      ...messages,
      { role: 'user', content: userMessage },
    ]
    setMessages(newMessages)
    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          layout,
          sessionId,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setLayout(data.updatedLayout)
        setMessages([
          ...newMessages,
          { role: 'assistant', content: data.assistantMessage },
        ])
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: `Error: ${data.error || 'Something went wrong'}`,
          },
        ])
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Error: Could not reach the server. Make sure it's running on port 5000.`,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setLayout(initialLayout)
    setMessages([
      {
        role: 'assistant',
        content: 'Layout reset to initial state. What would you like to change?',
      },
    ])
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <h1>Chat-Based Layout Agent</h1>
        <p>Transform your design layout using natural language</p>
      </div>

      <div className="app-layout">
        <div className="left-panel">
          <div className="chat-section">
            <ChatWindow messages={messages} messagesEndRef={messagesEndRef} />
            <ChatInput
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          </div>
        </div>

        <div className="right-panel">
          <div className="preview-section">
            <h3>Wireframe Preview</h3>
            <WireframePreview layout={layout} />
          </div>

          <div className="json-section">
            <div className="json-header">
              <h3>Layout JSON</h3>
              <button
                onClick={handleReset}
                className="reset-button"
                title="Reset to initial layout"
              >
                ↻ Reset
              </button>
            </div>
            <JSONViewer layout={layout} />
          </div>
        </div>
      </div>
    </div>
  )
}
