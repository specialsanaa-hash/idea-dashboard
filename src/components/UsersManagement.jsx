import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Plus, Eye, Edit, Trash2, Search, Filter, MoreHorizontal, User } from 'lucide-react'
import apiService from '../services/api'

function UsersManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')

  useEffect(() => {
    fetchUsers()
  }, [searchTerm, filterRole])

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        search: searchTerm,
        role: filterRole === 'all' ? '' : filterRole,
      }
      const response = await apiService.getUsers(params)
      setUsers(response.results)
    } catch (err) {
      setError('فشل في تحميل المستخدمين.')
      console.error('Error fetching users:', err)
    } finally {
      setLoading(false)
    }
  }

  const getRoleBadge = (roleName) => {
    let variant = 'secondary'
    if (roleName === 'Admin') variant = 'destructive'
    if (roleName === 'Manager') variant = 'default'
    if (roleName === 'Editor') variant = 'outline'
    return <Badge variant={variant}>{roleName}</Badge>
  }

  if (loading) return <div className="p-6">جاري تحميل المستخدمين...</div>
  if (error) return <div className="p-6 text-red-500">خطأ: {error}</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">إدارة المستخدمين</h2>
        <Button style={{ backgroundColor: 'var(--idea-olive)' }}>
          <Plus className="w-4 h-4 ml-2" />
          مستخدم جديد
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="البحث عن مستخدم..."
                className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="p-2 border border-gray-300 rounded-lg bg-white"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">جميع الأدوار</option>
              <option value="Admin">مدير</option>
              <option value="Manager">مدير مشروع</option>
              <option value="Editor">محرر</option>
              <option value="Client">عميل</option>
            </select>
          </div>

          {users.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">لا يوجد مستخدمون</h3>
              <p className="text-gray-600">ابدأ بإنشاء مستخدم جديد.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <div key={user.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{user.first_name} {user.last_name}</h4>
                    {getRoleBadge(user.role?.name)}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">البريد الإلكتروني: {user.email}</p>
                  <p className="text-sm text-gray-600 mb-3">الهاتف: {user.phone || 'غير متوفر'}</p>
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                    <span>تاريخ الانضمام: {new Date(user.date_joined).toLocaleDateString('ar-EG')}</span>
                    <div className="flex items-center space-x-1 space-x-reverse">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default UsersManagement

