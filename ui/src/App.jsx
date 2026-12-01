import ChatWindow from './components/ChatWindow'
import UserList from './components/UserList'
import './App.css'

function App() {
  return (
    <main>
      <h1>Users</h1>
      <UserList />
      <ChatWindow />
    </main>
  )
}

export default App
