import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { Plus, Eye, Edit, Trash2, Search, Filter, MoreHorizontal } from 'lucide-react'
import apiService from '../services/api'

function ProjectsManagement() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    fetchProjects()
  }, [searchTerm, filterStatus])

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        search: searchTerm,
        status: filterStatus === 'all' ? '' : filterStatus,
      }
      const response = await apiService.getProjects(params)
      setProjects(response.results)
    } catch (err) {
      setError('فشل في تحميل المشاريع.')
      console.error('Error fetching projects:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      planning: { label: 'التخطيط', variant: 'secondary' },
      in_progress: { label: 'قيد التنفيذ', variant: 'default' },
      review: { label: 'المراجعة', variant: 'outline' },
      completed: { label: 'مكتمل', variant: 'success' }
    }
    const config = statusConfig[status] || statusConfig.planning
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      low: { label: 'منخفض', className: 'bg-green-100 text-green-800' },
      medium: { label: 'متوسط', className: 'bg-yellow-100 text-yellow-800' },
      high: { label: 'عالي', className: 'bg-red-100 text-red-800' },
      urgent: { label: 'عاجل', className: 'bg-red-200 text-red-900' }
    }
    const config = priorityConfig[priority] || priorityConfig.medium
    return <Badge className={config.className}>{config.label}</Badge>
  }

  if (loading) return <div className="p-6">جاري تحميل المشاريع...</div>
  if (error) return <div className="p-6 text-red-500">خطأ: {error}</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">إدارة المشاريع</h2>
        <Button style={{ backgroundColor: 'var(--idea-olive)' }}>
          <Plus className="w-4 h-4 ml-2" />
          مشروع جديد
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="البحث عن مشروع..."
                className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="p-2 border border-gray-300 rounded-lg bg-white"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">جميع الحالات</option>
              <option value="planning">التخطيط</option>
              <option value="in_progress">قيد التنفيذ</option>
              <option value="review">المراجعة</option>
              <option value="completed">مكتمل</option>
            </select>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد مشاريع</h3>
              <p className="text-gray-600">ابدأ بإنشاء مشروع جديد.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                <div key={project.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{project.name}</h4>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">العميل: {project.client?.first_name} {project.client?.last_name}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>التقدم</span>
                      <span>{project.progress_percentage}%</span>
                    </div>
                    <Progress value={project.progress_percentage} className="h-2" />
                  </div>
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                    <span>تاريخ التسليم: {new Date(project.end_date).toLocaleDateString('ar-EG')}</span>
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

export default ProjectsManagement

