import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminAttendance() {
  const columns = [
    { key: 'match', label: 'Match', sortable: true },
    { key: 'stadium', label: 'Stadium', sortable: true },
    { key: 'issued', label: 'Tickets Issued', sortable: true },
    { key: 'checkedIn', label: 'Checked In', sortable: true },
    { key: 'attendance', label: 'Attendance %', sortable: true },
  ]

  const data = [
    { match: 'Lagos City vs Abuja United', stadium: 'Lagos National Stadium', issued: 5000, checkedIn: 3500, attendance: '70%' },
    { match: 'Dolphins vs Warriors', stadium: 'Liberation Stadium', issued: 4000, checkedIn: 2800, attendance: '70%' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Attendance Management</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
