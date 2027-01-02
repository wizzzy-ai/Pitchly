import { BrowserRouter } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Routes from './routes'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { NotificationProvider } from './context/NotificationContext'
import Toast from './components/notifications/Toast'

export default function App() {
  return <BrowserRouter><AuthProvider><SocketProvider><NotificationProvider><div className="page-shell"><Navbar /><main><Routes /></main><Footer /><Toast /></div></NotificationProvider></SocketProvider></AuthProvider></BrowserRouter>
}
