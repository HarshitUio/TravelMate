import { useState } from 'react'
import { Send, Search, MoreVertical } from 'lucide-react'
import { useTravelMate } from '../context/TravelMateContext'

export default function Chat() {
  const { currentUser, myGroups, state, sendGroupMessage, sendSOS } = useTravelMate()
  const [activeId, setActiveId] = useState(myGroups[0]?.id || null)
  const [input, setInput] = useState('')
  const active = myGroups.find((g) => g.id === activeId)
  const activePost = state.posts.find((p) => p.id === active?.postId)
  const messages = state.messages.filter((m) => m.groupId === activeId)

  const send = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    if (activeId) sendGroupMessage(activeId, input)
    setInput('')
  }

  if (!currentUser) return <div className="max-w-5xl mx-auto px-6 py-10 text-muted">Please sign in to use chat.</div>

  return (
    <div className="flex h-[calc(100vh-4rem)] max-w-5xl mx-auto border-x border-sand">
      {/* Thread list */}
      <div className="w-72 flex-shrink-0 border-r border-sand flex flex-col bg-card">
        <div className="p-4 border-b border-sand">
          <h2 className="font-display font-semibold text-charcoal mb-3">Messages</h2>
          <div className="flex items-center gap-2 bg-cream rounded-xl px-3 py-2">
            <Search size={14} className="text-muted" />
            <input placeholder="Search chats..." className="bg-transparent text-sm outline-none w-full placeholder:text-muted" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {myGroups.map((t) => {
            const p = state.posts.find((post) => post.id === t.postId)
            const last = state.messages.filter((m) => m.groupId === t.id).slice(-1)[0]
            return (
            <button
              key={t.id}
              onClick={() => setActiveId(t.id)}
              className={`w-full text-left px-4 py-3 border-b border-sand/50 transition-colors ${
                activeId === t.id ? 'bg-forest/5 border-l-2 border-l-forest' : 'hover:bg-sand'
              }`}
            >
              <div className="flex items-start justify-between mb-0.5">
                <p className="font-medium text-sm text-charcoal truncate pr-2">{p ? `${p.origin} -> ${p.destination}` : 'Group'}</p>
                <span className="text-xs text-muted flex-shrink-0">Now</span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted truncate">{last?.content || 'No messages yet'}</p>
              </div>
            </button>
          )})}
        </div>
      </div>

      {/* Chat window */}
      <div className="flex-1 flex flex-col bg-cream">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand bg-card">
          <div>
            <h3 className="font-display font-semibold text-charcoal">{activePost ? `${activePost.origin} -> ${activePost.destination}` : 'Select a group'}</h3>
            <p className="text-xs text-muted">{active?.memberIds?.length || 0} members</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg"
              onClick={async () => {
                if (!activeId) return
                await sendSOS(activeId)
                window.alert('SOS dispatched to emergency contacts.')
              }}
            >
              SOS
            </button>
            <button className="p-2 hover:bg-sand rounded-full transition-colors">
              <MoreVertical size={18} className="text-muted" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((msg) => {
            const author = state.users.find((u) => u.id === msg.senderId)
            const mine = msg.senderId === currentUser.id
            return (
            <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                {!mine && (
                  <p className="text-xs text-muted mb-1 ml-1">{author?.displayName || 'Member'}</p>
                )}
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${mine
                    ? 'bg-forest text-cream rounded-br-sm'
                    : 'bg-card text-charcoal border border-sand rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
                <p className="text-xs text-muted mt-1 mx-1">{new Date(msg.sentAt).toLocaleTimeString()}</p>
              </div>
            </div>
          )})}
        </div>

        {/* Input */}
        <form onSubmit={send} className="px-6 py-4 border-t border-sand bg-card flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message the group..."
            className="flex-1 bg-cream border border-sand rounded-xl px-4 py-2.5 text-sm outline-none focus:border-forest transition-colors"
          />
          <button
            type="submit"
            className="w-10 h-10 flex items-center justify-center bg-forest text-cream rounded-xl hover:bg-forest-light transition-colors flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  )
}