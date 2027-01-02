import AdminDataTable from '../../components/admin/AdminDataTable'

export default function AdminAuditLogs() {
  const columns = [
    { key: 'admin', label: 'Administrator', sortable: true },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'target', label: 'Target', sortable: true },
    { key: 'timestamp', label: 'Timestamp', sortable: true },
  ]

  const data = [
    { admin: 'admin@pitchly.ng', action: 'Approved Application', target: 'APP-001', timestamp: '2024-01-20 10:30' },
    { admin: 'admin@pitchly.ng', action: 'Suspended User', target: 'user@example.com', timestamp: '2024-01-19 15:45' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Audit Logs</h1>
      <AdminDataTable columns={columns} data={data} />
    </div>
  )
}
