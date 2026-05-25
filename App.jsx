import React, { useMemo, useState } from 'react'
import { Menu, Plus, Send, Sparkles, Bot, User, Search, Moon, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import sources from './data/sources.json'

function shortText(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function findBestAnswer(prompt) {
  const q = prompt.toLowerCase()
  const allText = sources.map(s => `${s.name}\n${shortText(s.preview)}`).join('\n\n')
  const lowered = allText.toLowerCase()

  const matched = sources.find(s => {
    const t = `${s.name}\n${shortText(s.preview)}`.toLowerCase()
    return q.split(/\s+/).filter(Boolean).some(word => word.length > 3 && t.includes(word))
  })

  if (matched) {
    const text = shortText(matched.preview)
    return `Aku nemu data yang paling nyambung dari ${matched.name}:\n\n${text.slice(0, 900)}${text.length > 900 ? '\n\n...' : ''}`
  }

  if (q.includes('halo') || q.includes('hai')) {
    return "Halo, saya B'RIXnL. Mau bahas apa hari ini?"
  }

  if (q.includes('fitur') || q.includes('bisa apa')) {
    return "Website ini punya UI chat ala Gemini, sidebar chat, pencarian data JSON, quick prompt, dark mode, dan bisa deploy langsung ke Vercel."
  }

  if (lowered.includes('response') || lowered.includes('result')) {
    return "Aku sudah membaca kumpulan JSON lokal. Coba tanya pakai kata kunci dari file kamu, misalnya playstore, tiktok, wink, copilot, atau rid."
  }

  return "Ini mode demo lokal. Pertanyaan kamu sudah masuk, tapi belum disambungkan ke API AI asli. Kamu bisa tambah API di bagian handleSend pada App.jsx."
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [input, setInput] = useState('')
  const [activeChat, setActiveChat] = useState('Chat baru')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Halo Ridho 👋\nSaya Gemini by B'RIXnL. File JSON kamu sudah dicampur ke project ini dan bisa dicari dari chat."
    }
  ])

  const dataNames = useMemo(() => sources.map(s => s.name), [])

  function newChat() {
    setActiveChat('Chat baru')
    setMessages([
      {
        role: 'assistant',
        text: "Chat baru siap. Tanya apa saja dari data JSON kamu."
      }
    ])
  }

  function handleSend(promptOverride) {
    const prompt = (promptOverride ?? input).trim()
    if (!prompt) return

    setMessages(prev => [
      ...prev,
      { role: 'user', text: prompt },
      { role: 'assistant', text: findBestAnswer(prompt) }
    ])
    setInput('')
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${sidebarOpen ? '' : 'closed'}`}>
        <div className="sideTop">
          <button className="iconBtn" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle sidebar">
            {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
          </button>
          {sidebarOpen && <div className="brand">Gemini</div>}
        </div>

        {sidebarOpen && (
          <>
            <button className="newChat" onClick={newChat}>
              <Plus size={18} />
              Chat baru
            </button>

            <div className="historyTitle">Recent</div>
            <button className="history active" onClick={() => setActiveChat('Chat baru')}>{activeChat}</button>
            <button className="history" onClick={() => handleSend('fitur website ini')}>Fitur website</button>
            <button className="history" onClick={() => handleSend('data json')}>Data JSON</button>

            <div className="dataBox">
              <div className="dataTitle">File masuk</div>
              {dataNames.map((name) => (
                <div className="dataItem" key={name}>{name}</div>
              ))}
            </div>
          </>
        )}
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topLeft">
            <button className="mobileMenu" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={21} />
            </button>
            <div>
              <h1>Gemini</h1>
              <p>B'RIXnL local JSON assistant</p>
            </div>
          </div>
          <div className="pill">
            <Moon size={16} />
            Dark
          </div>
        </header>

        <section className="hero">
          <div className="gradientText">Halo, Ridho</div>
          <h2>Ada yang bisa B'RIXnL bantu?</h2>

          <div className="cards">
            <button onClick={() => handleSend('ringkas semua file json')}>
              <Sparkles size={19} />
              Ringkas file JSON
            </button>
            <button onClick={() => handleSend('playstore')}>
              <Search size={19} />
              Cari Playstore
            </button>
            <button onClick={() => handleSend('tiktok')}>
              <Search size={19} />
              Cek TikTok
            </button>
            <button onClick={() => handleSend('wink')}>
              <Search size={19} />
              Cek Wink
            </button>
          </div>
        </section>

        <section className="chatPanel">
          {messages.map((msg, index) => (
            <div className={`messageRow ${msg.role}`} key={index}>
              <div className="avatar">
                {msg.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <pre className="bubble">{msg.text}</pre>
            </div>
          ))}
        </section>

        <div className="composerWrap">
          <div className="composer">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Masukkan prompt di sini"
              rows={1}
            />
            <button onClick={() => handleSend()} title="Kirim">
              <Send size={20} />
            </button>
          </div>
          <p className="note">Demo frontend siap Vercel. Untuk AI asli, sambungkan API sendiri di App.jsx.</p>
        </div>
      </main>
    </div>
  )
}
