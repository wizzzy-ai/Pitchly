import { useParams } from 'react-router-dom'

export default function MatchDetails() {
  const { id } = useParams()
  return (
    <div className="container mx-auto py-20">
      <h1 className="text-4xl font-bold mb-4">Match Details</h1>
      <p className="text-brand-text">Match ID: {id}</p>
    </div>
  )
}
