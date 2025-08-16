import { useState, useEffect } from 'react'
import { motion, PanInfo } from 'framer-motion'
import { 
  Bot, 
  Play, 
  Pause, 
  RefreshCw, 
  Settings,
  Wifi,
  WifiOff,
  Bell,
  Smartphone,
  ChevronUp,
  ChevronDown,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'
import { useProject } from '../context/ProjectContext'
import notificationService from '../services/NotificationService'
import { AnimatePresence } from 'framer-motion'
import React from 'react'

interface MobileAgentControlsProps {
  isVisible: boolean
  onToggle: () => void
}

const MobileAgentControls = ({ isVisible, onToggle }: MobileAgentControlsProps) => {
  const {
    agents,
    isConnected,
    isRemoteAccessEnabled,
    startAgent,
    stopAgent,
    restartAgent,
    enableRemoteAccess,
    disableRemoteAccess
  } = useProject()

  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // Mock agents for demonstration
  const mockAgents = [
    {
      id: 'agent-1',
      name: 'Script Analyzer',
      status: 'working' as const,
      currentTask: 'Analyzing scene 3 of 8',
      progress: 75
    },
    {
      id: 'agent-2',
      name: 'Shot Generator',
      status: 'idle' as const,
      currentTask: undefined,
      progress: undefined
    },
    {
      id: 'agent-3',
      name: 'Image Generator',
      status: 'error' as const,
      currentTask: 'Generating shot 5',
      progress: 45
    }
  ]

  const displayAgents = agents.length > 0 ? agents : mockAgents

  useEffect(() => {
    // Check notification permission on mount
    setIsNotificationEnabled(notificationService.isNotificationEnabled())
  }, [])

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

  const handleNotificationToggle = async () => {
    if (isNotificationEnabled) {
      await notificationService.unsubscribeFromPushNotifications()
      setIsNotificationEnabled(false)
    } else {
      const success = await notificationService.requestPermissionWithMessage()
      if (success) {
        await notificationService.subscribeToPushNotifications()
        setIsNotificationEnabled(true)
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'bg-green-500'
      case 'idle': return 'bg-blue-500'
      case 'error': return 'bg-red-500'
      case 'offline': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working': return CheckCircle
      case 'idle': return Clock
      case 'error': return AlertCircle
      case 'offline': return WifiOff
      default: return Clock
    }
  }

  const handleDragEnd = (event: any, info: PanInfo) => {
    if (info.offset.y > 100) {
      onToggle()
    }
  }

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: isVisible ? 0 : '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shadow-2xl"
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.1}
      onDragEnd={handleDragEnd}
    >
      {/* Drag Handle */}
      <div className="flex justify-center pt-2 pb-1">
        <div className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" />
      </div>

      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone size={20} className="text-blue-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Mobile Agent Controls
            </h3>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Connection Status */}
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            
            {/* Settings Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-gray-200 dark:border-gray-700"
          >
            <div className="px-4 py-3 space-y-3">
              {/* Remote Access Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isRemoteAccessEnabled ? <Wifi size={16} /> : <WifiOff size={16} />}
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Remote Access
                  </span>
                </div>
                <button
                  onClick={() => isRemoteAccessEnabled ? disableRemoteAccess() : enableRemoteAccess()}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isRemoteAccessEnabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isRemoteAccessEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Notifications Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={16} />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Push Notifications
                  </span>
                </div>
                <button
                  onClick={handleNotificationToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isNotificationEnabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isNotificationEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Agents Grid */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {displayAgents.map((agent) => (
            <motion.div
              key={agent.id}
              whileTap={{ scale: 0.95 }}
              className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700"
            >
              {/* Agent Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(agent.status)}`} />
                  <span className="text-xs font-medium text-gray-900 dark:text-white truncate">
                    {agent.name}
                  </span>
                </div>
                {React.createElement(getStatusIcon(agent.status), { size: 12, className: 'text-gray-500' })}
              </div>

              {/* Progress Bar */}
              {agent.progress !== undefined && (
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>{agent.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                    <div 
                      className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                      style={{ width: `${agent.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Current Task */}
              {agent.currentTask && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 truncate">
                  {agent.currentTask}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex gap-1">
                {agent.status === 'idle' && (
                  <button
                    onClick={() => handleAgentAction(agent.id, 'start')}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded transition-colors"
                  >
                    <Play size={10} />
                    Start
                  </button>
                )}
                
                {agent.status === 'working' && (
                  <button
                    onClick={() => handleAgentAction(agent.id, 'stop')}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded transition-colors"
                  >
                    <Pause size={10} />
                    Stop
                  </button>
                )}
                
                {(agent.status === 'error' || agent.status === 'offline') && (
                  <button
                    onClick={() => handleAgentAction(agent.id, 'restart')}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition-colors"
                  >
                    <RefreshCw size={10} />
                    Restart
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <button
            onClick={() => displayAgents.forEach(agent => handleAgentAction(agent.id, 'start'))}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors"
          >
            <Play size={14} />
            Start All
          </button>
          
          <button
            onClick={() => displayAgents.forEach(agent => handleAgentAction(agent.id, 'stop'))}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
          >
            <Pause size={14} />
            Stop All
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default MobileAgentControls
