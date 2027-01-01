import { useParams } from 'react-router-dom'

export default function PitchDetails() {
  const { id } = useParams()
  return (
    <div className="container mx-auto py-20">
      <h1 className="text-4xl font-bold mb-4">Pitch Details</h1>
      <p className="text-brand-text">Pitch ID: {id}</p>
    </div>
  )
}
