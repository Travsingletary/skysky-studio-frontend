import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bot, 
  Play, 
  Pause, 
  RefreshCw, 
  Wifi, 
  WifiOff,
  Bell,
  BellOff,
  Settings,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Smartphone,
  Monitor,
  Zap,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react'
import { useProject } from '../context/ProjectContext'
import toast from 'react-hot-toast'

const AgentsPage = () => {
  const {
    agents,
    notifications,
    isConnected,
    isRemoteAccessEnabled,
    startAgent,
    stopAgent,
    restartAgent,
    markNotificationAsRead,
    clearAllNotifications,
    enableRemoteAccess,
    disableRemoteAccess
  } = useProject()

  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showMobileControls, setShowMobileControls] = useState(false)

  // Mock agents for demonstration
  const mockAgents = [
    {
      id: 'agent-1',
      name: 'Script Analyzer',
      status: 'working' as const,
      currentTask: 'Analyzing scene 3 of 8',
      progress: 75,
      lastSeen: new Date(),
      capabilities: ['script_analysis', 'scene_extraction', 'character_identification']
    },
    {
      id: 'agent-2',
      name: 'Shot Generator',
      status: 'idle' as const,
      currentTask: undefined,
      progress: undefined,
      lastSeen: new Date(Date.now() - 300000), // 5 minutes ago
      capabilities: ['shot_generation', 'camera_angles', 'lighting_specs']
    },
    {
      id: 'agent-3',
      name: 'Image Generator',
      status: 'error' as const,
      currentTask: 'Generating shot 5',
      progress: 45,
      lastSeen: new Date(Date.now() - 60000), // 1 minute ago
      capabilities: ['image_generation', 'style_transfer', 'quality_enhancement']
    },
    {
      id: 'agent-4',
      name: 'Video Compiler',
      status: 'offline' as const,
      currentTask: undefined,
      progress: undefined,
      lastSeen: new Date(Date.now() - 1800000), // 30 minutes ago
      capabilities: ['video_compilation', 'transition_effects', 'audio_sync']
    }
  ]

  // Use mock agents if no real agents are connected
  const displayAgents = agents.length > 0 ? agents : mockAgents

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'idle': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20'
      case 'error': return 'text-red-600 bg-red-100 dark:bg-red-900/20'
      case 'offline': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working': return Activity
      case 'idle': return CheckCircle
      case 'error': return AlertCircle
      case 'offline': return WifiOff
      default: return Clock
    }
  }

  const handleAgentAction = (agentId: string, action: 'start' | 'stop' | 'restart') => {
    const agent = displayAgents.find(a => a.id === agentId)
    if (!agent) return

    switch (action) {
      case 'start':
        startAgent(agentId, 'Default task')
        break
      case 'stop':
        stopAgent(agentId)
        break
      case 'restart':
        restartAgent(agentId)
        break
    }
  }

  const unreadNotifications = notifications.filter(n => !n.read)

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Agent Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Monitor and control your AI agents remotely
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Remote Access Toggle */}
              <button
                onClick={() => isRemoteAccessEnabled ? disableRemoteAccess() : enableRemoteAccess()}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  isRemoteAccessEnabled
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
                }`}
              >
                {isRemoteAccessEnabled ? <Wifi size={16} /> : <WifiOff size={16} />}
                {isRemoteAccessEnabled ? 'Remote Enabled' : 'Remote Disabled'}
              </button>

              {/* Connection Status */}
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                isConnected 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
              }`}>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                {isConnected ? 'Connected' : 'Disconnected'}
              </div>

              {/* Notifications */}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <Bell size={20} />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadNotifications.length}
                  </span>
                )}
              </button>

              {/* Mobile Controls Toggle */}
              <button
                onClick={() => setShowMobileControls(!showMobileControls)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <Smartphone size={20} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Mobile Controls Panel */}
        <AnimatePresence>
          {showMobileControls && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="card-glass p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Mobile Remote Controls
                  </h3>
                  <div className="flex items-center gap-2">
                    <Monitor size={16} className="text-gray-500" />
                    <span className="text-sm text-gray-500">Desktop View</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {displayAgents.map(agent => (
                    <div key={agent.id} className="text-center">
                      <div className={`w-12 h-12 mx-auto mb-2 rounded-lg flex items-center justify-center ${
                        agent.status === 'working' ? 'bg-green-100 dark:bg-green-900/20' :
                        agent.status === 'idle' ? 'bg-blue-100 dark:bg-blue-900/20' :
                        agent.status === 'error' ? 'bg-red-100 dark:bg-red-900/20' :
                        'bg-gray-100 dark:bg-gray-900/20'
                      }`}>
                        <Bot size={24} className={
                          agent.status === 'working' ? 'text-green-600' :
                          agent.status === 'idle' ? 'text-blue-600' :
                          agent.status === 'error' ? 'text-red-600' :
                          'text-gray-600'
                        } />
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {agent.name}
                      </p>
                      <p className={`text-xs ${getStatusColor(agent.status)} px-2 py-1 rounded-full mt-1`}>
                        {agent.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {displayAgents.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card-glass p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedAgent(agent.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    agent.status === 'working' ? 'bg-green-100 dark:bg-green-900/20' :
                    agent.status === 'idle' ? 'bg-blue-100 dark:bg-blue-900/20' :
                    agent.status === 'error' ? 'bg-red-100 dark:bg-red-900/20' :
                    'bg-gray-100 dark:bg-gray-900/20'
                  }`}>
                    <Bot size={20} className={
                      agent.status === 'working' ? 'text-green-600' :
                      agent.status === 'idle' ? 'text-blue-600' :
                      agent.status === 'error' ? 'text-red-600' :
                      'text-gray-600'
                    } />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {agent.name}
                    </h3>
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                      {React.createElement(getStatusIcon(agent.status), { size: 12 })}
                      {agent.status}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  {agent.status === 'working' && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  )}
                  <Clock size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {Math.floor((Date.now() - agent.lastSeen.getTime()) / 60000)}m ago
                  </span>
                </div>
              </div>

              {agent.currentTask && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Current Task:
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {agent.currentTask}
                  </p>
                  {agent.progress !== undefined && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{agent.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${agent.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Capabilities:
                </p>
                <div className="flex flex-wrap gap-1">
                  {agent.capabilities.map(capability => (
                    <span 
                      key={capability}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-xs rounded-full text-gray-600 dark:text-gray-400"
                    >
                      {capability.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                {agent.status === 'idle' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAgentAction(agent.id, 'start')
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors"
                  >
                    <Play size={14} />
                    Start
                  </button>
                )}
                
                {agent.status === 'working' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAgentAction(agent.id, 'stop')
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
                  >
                    <Pause size={14} />
                    Stop
                  </button>
                )}
                
                {(agent.status === 'error' || agent.status === 'offline') && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAgentAction(agent.id, 'restart')
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors"
                  >
                    <RefreshCw size={14} />
                    Restart
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Notifications Panel */}
        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
              onClick={() => setShowNotifications(false)}
            >
              <div 
                className="card-glass p-6 w-full max-w-md max-h-96 overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Notifications
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={clearAllNotifications}
                      className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                      Clear All
                    </button>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Bell size={32} className="mx-auto mb-2 opacity-50" />
                    <p>No notifications</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notifications.map(notification => (
                      <div
                        key={notification.id}
                        className={`p-3 rounded-lg border ${
                          notification.read 
                            ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700' 
                            : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700'
                        }`}
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white">
                              {notification.title}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              {notification.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full ml-2" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AgentsPage
