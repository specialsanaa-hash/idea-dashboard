import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import Login from './components/Login'
import ProjectsManagement from './components/ProjectsManagement'
import UsersManagement from './components/UsersManagement'
import apiService from './services/api'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { 
  BarChart3, 
  Users, 
  FolderOpen, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Settings,
  Bell,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  User,
  LogOut
} from 'lucide-react'
import './App.css'

// مكون الشريط الجانبي
function Sidebar({ activeTab, setActiveTab, onLogout, user }) {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: BarChart3 },
    { id: 'projects', label: 'المشاريع', icon: FolderOpen },
    { id: 'users', label: 'المستخدمين', icon: Users },
    { id: 'tasks', label: 'المهام', icon: CheckCircle },
    { id: 'calendar', label: 'التقويم', icon: Calendar },
    { id: 'reports', label: 'التقارير', icon: TrendingUp },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ]

  return (
    <div className="w-64 bg-white border-l border-gray-200 h-screen flex flex-col">
      {/* شعار أيديا */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{backgroundColor: 'var(--idea-olive)'}}>
            <span className="text-white font-bold text-lg">أ</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">منصة أيديا</h1>
            <p className="text-sm text-gray-500">لوحة التحكم الداخلية</p>
          </div>
        </div>
      </div>

      {/* قائمة التنقل */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 space-x-reverse px-4 py-3 rounded-lg text-right transition-colors ${
                    activeTab === item.id
                      ? 'text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === item.id ? 'var(--idea-olive)' : 'transparent'
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* معلومات المستخدم */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs text-gray-500">{user?.role?.name}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// مكون الرأس العلوي
function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <h2 className="text-2xl font-bold text-gray-900">لوحة التحكم</h2>
        </div>
        
        <div className="flex items-center space-x-4 space-x-reverse">
          {/* شريط البحث */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="البحث..."
              className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* الإشعارات */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -left-1 w-3 h-3 bg-red-500 rounded-full"></span>
          </Button>
        </div>
      </div>
    </header>
  )
}

// مكون لوحة التحكم الرئيسية
function Dashboard() {
  const [stats, setStats] = useState([
    {
      title: 'إجمالي المشاريع',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: FolderOpen,
      color: 'var(--idea-olive)'
    },
    {
      title: 'المشاريع النشطة',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: Clock,
      color: 'var(--idea-gold)'
    },
    {
      title: 'المهام المكتملة',
      value: '0',
      change: '+0%',
      changeType: 'positive',
      icon: CheckCircle,
      color: '#10B981'
    },
    {
      title: 'إجمالي الإيرادات',
      value: '₹0',
      change: '+0%',
      changeType: 'positive',
      icon: DollarSign,
      color: '#8B5CF6'
    }
  ])
  const [recentProjects, setRecentProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // تحميل إحصائيات لوحة التحكم
      const dashboardStats = await apiService.getDashboardStats()
      if (dashboardStats) {
        setStats([
          {
            title: 'إجمالي المشاريع',
            value: dashboardStats.total_projects || '0',
            change: '+12%',
            changeType: 'positive',
            icon: FolderOpen,
            color: 'var(--idea-olive)'
          },
          {
            title: 'المشاريع النشطة',
            value: dashboardStats.active_projects || '0',
            change: '+8%',
            changeType: 'positive',
            icon: Clock,
            color: 'var(--idea-gold)'
          },
          {
            title: 'المهام المكتملة',
            value: dashboardStats.completed_tasks || '0',
            change: '+23%',
            changeType: 'positive',
            icon: CheckCircle,
            color: '#10B981'
          },
          {
            title: 'إجمالي الإيرادات',
            value: `₹${dashboardStats.total_revenue || '0'}`,
            change: '+15%',
            changeType: 'positive',
            icon: DollarSign,
            color: '#8B5CF6'
          }
        ])
      }

      // تحميل المشاريع الحديثة
      const projectsResponse = await apiService.getProjects({ limit: 3, ordering: '-created_at' })
      if (projectsResponse && projectsResponse.results) {
        setRecentProjects(projectsResponse.results)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // في حالة الخطأ، استخدم البيانات التجريبية
      setRecentProjects([
        {
          id: 1,
          name: 'تطوير موقع شركة التقنية',
          client: { first_name: 'شركة', last_name: 'التقنية المتقدمة' },
          status: 'in_progress',
          progress_percentage: 75,
          end_date: '2024-01-15',
          priority: 'high'
        },
        {
          id: 2,
          name: 'تصميم هوية بصرية',
          client: { first_name: 'مؤسسة', last_name: 'الإبداع' },
          status: 'review',
          progress_percentage: 90,
          end_date: '2024-01-10',
          priority: 'medium'
        }
      ])
    } finally {
      setLoading(false)
    }
  }



    },
    {
      id: 3,
      name: 'تطبيق الجوال للتجارة',
      client: 'متجر الإلكتروني',
      status: 'planning',
      progress: 25,
      dueDate: '2024-02-01',
      priority: 'high'
    }
  ]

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

  return (
    <div className="p-6 space-y-6">
      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className={`text-sm ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change} من الشهر الماضي
                    </p>
                  </div>
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: stat.color + '20' }}
                  >
                    <Icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* المشاريع الحديثة */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>المشاريع الحديثة</CardTitle>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 ml-2" />
                عرض الكل
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProjects.map((project) => (
                <div key={project.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{project.name}</h4>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{project.client}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>التقدم</span>
                      <span>{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                    <span>تاريخ التسليم: {project.dueDate}</span>
                    <div className="flex items-center space-x-1 space-x-reverse">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* المهام العاجلة */}
        <Card>
          <CardHeader>
            <CardTitle>المهام العاجلة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { title: 'مراجعة تصميم الواجهة الرئيسية', project: 'موقع شركة التقنية', priority: 'urgent', dueDate: 'اليوم' },
                { title: 'اختبار وظائف التطبيق', project: 'تطبيق الجوال', priority: 'high', dueDate: 'غداً' },
                { title: 'إعداد تقرير التقدم الشهري', project: 'عام', priority: 'medium', dueDate: 'خلال 3 أيام' }
              ].map((task, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{task.title}</h5>
                    <p className="text-sm text-gray-600">{task.project}</p>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    {getPriorityBadge(task.priority)}
                    <span className="text-xs text-gray-500">{task.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}





// المكون الرئيسي
function App() {
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    const storedUser = apiService.getCurrentUser()
    if (storedUser) {
      setUser(storedUser)
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    apiService.logout()
    setUser(null)
  }

  // Protect routes
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!user) {
      return <Navigate to="/login" replace />
    }
    if (allowedRoles && !allowedRoles.includes(user.role.name)) {
      return <div className="flex items-center justify-center h-screen text-red-500">ليس لديك صلاحية للوصول إلى هذه الصفحة.</div>
    }
    return children
  }


  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'projects':
        return <ProjectsManagement />
      case 'users':
        return <UsersManagement />
      default:
        return (
          <div className="p-6">
            <Card>
              <CardContent className="p-6">
                <div className="text-center py-12">
                  <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">قيد التطوير</h3>
                  <p className="text-gray-600">هذا القسم قيد التطوير وسيكون متاحاً قريباً</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )
    }
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen bg-gray-50">
                <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} user={user} />
                <div className="flex-1 flex flex-col overflow-hidden">
                  <Header />
                  <main className="flex-1 overflow-y-auto">
                    {renderContent()}
                  </main>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
