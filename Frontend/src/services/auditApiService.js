import api from '@/config/api'

export const auditApiService = {
  async getAuditLogs() {
    const res = await api.get('/audit-logs')
    return res.data
  },
}
