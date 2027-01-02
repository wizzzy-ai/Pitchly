import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminReports() {
  const columns = [
    { key: 'id', label: 'Report ID', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Open' ? 'bg-yellow-100 text-yellow-700' :
        status === 'Resolved' ? 'bg-green-100 text-green-700' :
        'bg-gray-100 text-gray-700'
      }`}>{status}</span>
    )},
    { key: 'submitted', label: 'Submitted', sortable: true },
  ]

  const data = [
    { id: 'RPT-001', category: 'Pitch Listing', subject: 'Incorrect pitch information', status: 'Open', submitted: '2024-01-20' },
    { id: 'RPT-002', category: 'Technical', subject: 'Login not working', status: 'Resolved', submitted: '2024-01-18' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Reports</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
