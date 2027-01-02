import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminTransactions() {
  const columns = [
    { key: 'reference', label: 'Reference', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'amount', label: 'Amount (NGN)', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Success' ? 'bg-green-100 text-green-700' :
        'bg-red-100 text-red-700'
      }`}>{status}</span>
    )},
    { key: 'timestamp', label: 'Timestamp', sortable: true },
  ]

  const data = [
    { reference: 'PAY-001', type: 'Booking', amount: '₦20,000', status: 'Success', timestamp: '2024-01-20 14:30' },
    { reference: 'PAY-002', type: 'Ticket', amount: '₦5,000', status: 'Success', timestamp: '2024-01-20 15:00' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Transaction Management</h1>
      <p className="text-sm text-gray-500 mb-4">Simulated transactions only - not real payments</p>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
