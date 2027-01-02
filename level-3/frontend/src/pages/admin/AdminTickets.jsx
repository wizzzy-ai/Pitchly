import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminTickets() {
  const columns = [
    { key: 'ticketRef', label: 'Ticket Reference', sortable: true },
    { key: 'match', label: 'Match', sortable: true },
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Valid' ? 'bg-green-100 text-green-700' :
        status === 'Checked In' ? 'bg-blue-100 text-blue-700' :
        'bg-red-100 text-red-700'
      }`}>{status}</span>
    )},
  ]

  const data = [
    { ticketRef: 'TKT-001', match: 'Lagos City vs Abuja United', customer: 'John Doe', category: 'VIP', status: 'Valid' },
    { ticketRef: 'TKT-002', match: 'Dolphins vs Warriors', customer: 'Jane Smith', category: 'Regular', status: 'Checked In' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Ticket Management</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
