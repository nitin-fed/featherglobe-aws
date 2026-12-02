import ChatWindow from './components/ChatWindow'
import CreateUserForm from './components/CreateUserForm'
import UserList from './components/UserList'
import './App.css'

function App() {
  return (
    <main>
      <h1>Users</h1>
      <CreateUserForm />
      <UserList />
      <ChatWindow />
    </main>
  )
}

export default App
