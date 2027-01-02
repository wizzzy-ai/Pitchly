import { Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/Home'
import Pitches from '../pages/Pitches'
import PitchDetails from '../pages/PitchDetails'
import Matches from '../pages/Matches'
import MatchDetails from '../pages/MatchDetails'
import NotFound from '../pages/NotFound'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Account from '../pages/Account'
import ProtectedRoute from '../components/auth/ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pitches" element={<Pitches />} />
      <Route path="/pitches/:id" element={<PitchDetails />} />
      <Route path="/matches" element={<Matches />} />
      <Route path="/matches/:id" element={<MatchDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
