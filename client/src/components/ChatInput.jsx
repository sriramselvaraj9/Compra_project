import { useState } from 'react'

export default function ChatInput({ onSendMessage, isLoading }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="chat-input-container">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask me to transform the layout..."
        disabled={isLoading}
        className="chat-input"
      />
      <button
        type="submit"
        disabled={isLoading || !input.trim()}
        className="send-button"
      >
        {isLoading ? <span className="loading-spinner"></span> : '→'}
      </button>
    </form>
  )
}

const styles = `
.chat-input-container {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  border-radius: 0 0 0.5rem 0.5rem;
}

.chat-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;
}

.chat-input:focus {
  border-color: #3b82f6;
}

.chat-input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.send-button {
  padding: 0.75rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.send-button:hover:not(:disabled) {
  background: #2563eb;
}

.send-button:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}
`

if (typeof window !== 'undefined' && !document.querySelector('style[data-chat-input]')) {
  const styleEl = document.createElement('style')
  styleEl.setAttribute('data-chat-input', 'true')
  styleEl.textContent = styles
  document.head.appendChild(styleEl)
}
