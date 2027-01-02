import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminBookings() {
  const columns = [
    { key: 'reference', label: 'Reference', sortable: true },
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'pitch', label: 'Pitch', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'amount', label: 'Amount (NGN)', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (status) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        status === 'Confirmed' ? 'bg-green-100 text-green-700' :
        status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
        'bg-red-100 text-red-700'
      }`}>{status}</span>
    )},
  ]

  const data = [
    { reference: 'BKG-001', customer: 'John Doe', pitch: 'Palm Arena', date: '2024-02-01', amount: '₦20,000', status: 'Confirmed' },
    { reference: 'BKG-002', customer: 'Jane Smith', pitch: 'Greenfield Turf', date: '2024-02-02', amount: '₦15,000', status: 'Pending' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Booking Management</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
