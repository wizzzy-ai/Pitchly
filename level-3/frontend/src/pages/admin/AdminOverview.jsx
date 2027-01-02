import { useEffect, useState } from 'react'
import AdminStatCard from '../../components/admin/AdminStatCard'
import { LayoutDashboard, Users, Building2, Calendar, Ticket, DollarSign, Activity } from 'lucide-react'
import { api } from '../../services/api'

export default function AdminOverview() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5002/api/admin/stats', {
          credentials: 'include',
        })
        const data = await response.json()
        if (data.success) setStats(data.data)
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return <div className="p-6">Loading...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
        <AdminStatCard title="Total Users" value={stats?.users?.total || 0} icon={Users} color="primary-emerald" />
        <AdminStatCard title="Active Pitches" value={stats?.pitches?.active || 0} icon={Building2} color="blue" />
        <AdminStatCard title="Total Bookings" value={stats?.bookings?.total || 0} icon={Calendar} color="purple" />
        <AdminStatCard title="Tickets Issued" value={stats?.tickets?.total || 0} icon={Ticket} color="orange" />
        <AdminStatCard title="Successful Payments" value={stats?.payments?.successful || 0} icon={DollarSign} color="primary-emerald" />
        <AdminStatCard title="Upcoming Matches" value={stats?.matches?.upcoming || 0} icon={Activity} color="blue" />
      </div>
    </div>
  )
}
