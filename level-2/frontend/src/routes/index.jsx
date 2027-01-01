import { Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/Home'
import Pitches from '../pages/Pitches'
import PitchDetails from '../pages/PitchDetails'
import Matches from '../pages/Matches'
import MatchDetails from '../pages/MatchDetails'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pitches" element={<Pitches />} />
      <Route path="/pitches/:id" element={<PitchDetails />} />
      <Route path="/matches" element={<Matches />} />
      <Route path="/matches/:id" element={<MatchDetails />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
