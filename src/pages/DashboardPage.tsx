import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Play, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Download,
  Share2,
  Edit3,
  Trash2,
  Eye
} from 'lucide-react'

const DashboardPage = () => {
  const projects = [
    {
      id: 1,
      title: "The Adventure Begins",
      status: "completed",
      progress: 100,
      duration: "3:45",
      scenes: 8,
      characters: 4,
      createdAt: "2024-01-15",
      thumbnail: "https://via.placeholder.com/300x200/0ea5e9/ffffff?text=Adventure"
    },
    {
      id: 2,
      title: "Mystery in the City",
      status: "generating",
      progress: 65,
      duration: "2:30",
      scenes: 6,
      characters: 3,
      createdAt: "2024-01-14",
      thumbnail: "https://via.placeholder.com/300x200/d946ef/ffffff?text=Mystery"
    },
    {
      id: 3,
      title: "Love Story",
      status: "draft",
      progress: 0,
      duration: "4:15",
      scenes: 10,
      characters: 5,
      createdAt: "2024-01-13",
      thumbnail: "https://via.placeholder.com/300x200/eab308/ffffff?text=Love"
    }
  ]

  const stats = [
    { label: "Total Projects", value: "12", icon: Play, color: "primary" },
    { label: "Completed", value: "8", icon: CheckCircle, color: "green" },
    { label: "In Progress", value: "3", icon: Clock, color: "yellow" },
    { label: "Draft", value: "1", icon: Edit3, color: "gray" }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'generating': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
      case 'draft': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle
      case 'generating': return Clock
      case 'draft': return Edit3
      default: return AlertCircle
    }
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
              <p className="text-xl text-slate-600 dark:text-slate-300">
                Welcome back! Here's an overview of your projects
              </p>
            </div>
            <Link to="/upload" className="btn-primary mt-4 md:mt-0 inline-flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              New Project
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
                  <p className="text-3xl font-bold gradient-text">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Recent Projects</h2>
            <Link to="/projects" className="text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="card overflow-hidden group hover:scale-105"
              >
                {/* Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br from-primary-500 to-secondary-500">
                  <img 
                    src={project.thumbnail} 
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                  
                  {/* Status Badge */}
                  <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                    <div className="flex items-center space-x-1">
                      {(() => {
                        const Icon = getStatusIcon(project.status)
                        return <Icon className="w-3 h-3" />
                      })()}
                      <span className="capitalize">{project.status}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {project.status === 'generating' && (
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-white mt-1">{project.progress}% complete</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex space-x-2">
                      <button className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
                        <Eye className="w-4 h-4 text-white" />
                      </button>
                      <button className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
                        <Edit3 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-slate-500 dark:text-slate-400">Duration</p>
                      <p className="font-medium">{project.duration}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400">Scenes</p>
                      <p className="font-medium">{project.scenes}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400">Characters</p>
                      <p className="font-medium">{project.characters}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400">Created</p>
                      <p className="font-medium">{new Date(project.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    {project.status === 'completed' ? (
                      <>
                        <button className="flex-1 btn-primary py-2 text-sm">
                          <Play className="w-4 h-4 mr-1" />
                          Play
                        </button>
                        <button className="btn-outline py-2 px-3">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="btn-outline py-2 px-3">
                          <Share2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : project.status === 'generating' ? (
                      <button className="flex-1 btn-outline py-2 text-sm">
                        <Clock className="w-4 h-4 mr-1" />
                        Generating...
                      </button>
                    ) : (
                      <button className="flex-1 btn-primary py-2 text-sm">
                        <Edit3 className="w-4 h-4 mr-1" />
                        Continue
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <h2 className="text-2xl font-semibold mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Link to="/upload" className="card p-6 text-center hover:scale-105 transition-transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Plus className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Create New Project</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Start a new video project from scratch
              </p>
            </Link>

            <Link to="/templates" className="card p-6 text-center hover:scale-105 transition-transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Play className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Use Template</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Choose from pre-made video templates
              </p>
            </Link>

            <Link to="/analytics" className="card p-6 text-center hover:scale-105 transition-transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-accent-500 to-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Eye className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">View Analytics</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Check your project performance
              </p>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default DashboardPage
