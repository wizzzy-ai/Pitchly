import { BrowserRouter } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Routes from './routes'
import { AuthProvider } from './context/AuthContext'

export default function App() {
  return <BrowserRouter><AuthProvider><div className="page-shell"><Navbar /><main><Routes /></main><Footer /></div></AuthProvider></BrowserRouter>
}
