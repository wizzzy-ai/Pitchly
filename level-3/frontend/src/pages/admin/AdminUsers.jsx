import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminUsers() {
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
      }`}>{status}</span>
    )},
    { key: 'joined', label: 'Joined', sortable: true },
  ]

  const data = [
    { name: 'John Doe', email: 'john@example.com', role: 'USER', status: 'Active', joined: '2024-01-15' },
    { name: 'Jane Smith', email: 'jane@example.com', role: 'PITCH_OWNER', status: 'Active', joined: '2024-01-10' },
    { name: 'Bob Johnson', email: 'bob@example.com', role: 'USER', status: 'Suspended', joined: '2024-01-05' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">User Management</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
