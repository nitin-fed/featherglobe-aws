import { useEffect, useState } from 'react'
import ChatWindow from './components/ChatWindow'
import CreateUserForm from './components/CreateUserForm'
import UserList from './components/UserList'
import './App.css'

function App() {
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    if (!showCreate) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowCreate(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showCreate])

  return (
    <main>
      <header className="page-header">
        <h1>Users</h1>
        <button type="button" className="add-user-button" onClick={() => setShowCreate(true)}>
          Add user
        </button>
      </header>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Close"
              onClick={() => setShowCreate(false)}
            >
              ×
            </button>
            <CreateUserForm />
          </div>
        </div>
      )}

      <UserList />
      <ChatWindow />
    </main>
  )
}

export default App
