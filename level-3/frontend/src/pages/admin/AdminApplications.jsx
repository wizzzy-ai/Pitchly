import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminApplications() {
  const columns = [
    { key: 'applicant', label: 'Applicant', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'business', label: 'Business', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
        status === 'Approved' ? 'bg-green-100 text-green-700' :
        'bg-red-100 text-red-700'
      }`}>{status}</span>
    )},
    { key: 'submitted', label: 'Submitted', sortable: true },
  ]

  const data = [
    { applicant: 'John Doe', type: 'Pitch Owner', business: 'Palm Arena', status: 'Pending', submitted: '2024-01-20' },
    { applicant: 'Jane Smith', type: 'Event Organizer', business: 'Naija Sports', status: 'Pending', submitted: '2024-01-18' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Partner Applications</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
