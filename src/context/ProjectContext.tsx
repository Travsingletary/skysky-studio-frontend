import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'

interface Scene {
  id: string
  title: string
  content: string
  location?: string
  timeOfDay?: string
  characters?: string[]
}

interface Character {
  name: string
  role: string
  description: string
}

interface ScriptAnalysis {
  scenes: Scene[]
  characters: Character[]
  metadata: {
    total_scenes: number
    total_characters: number
    estimated_duration_minutes: number
  }
}

interface Shot {
  id: number
  scene: string
  shotType: string
  description: string
  cameraAngle: string
  lighting: string
  duration: number
  characters: string[]
  location: string
  timeOfDay: string
}

interface Agent {
  id: string
  name: string
  status: 'idle' | 'working' | 'error' | 'offline'
  currentTask?: string
  progress?: number
  lastSeen: Date
  capabilities: string[]
}

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: Date
  read: boolean
  actionUrl?: string
}

interface ProjectContextType {
  scriptContent: string
  setScriptContent: (content: string) => void
  analysis: ScriptAnalysis | null
  setAnalysis: (analysis: ScriptAnalysis | null) => void
  shots: Shot[]
  setShots: (shots: Shot[]) => void
  selectedStyle: string
  setSelectedStyle: (style: string) => void
  generateShotsFromAnalysis: () => void
  isGeneratingShots: boolean
  // Agent management
  agents: Agent[]
  notifications: Notification[]
  socket: Socket | null
  isConnected: boolean
  // Agent actions
  startAgent: (agentId: string, task: string) => void
  stopAgent: (agentId: string) => void
  restartAgent: (agentId: string) => void
  // Notification actions
  markNotificationAsRead: (notificationId: string) => void
  clearAllNotifications: () => void
  // Remote access
  enableRemoteAccess: () => void
  disableRemoteAccess: () => void
  isRemoteAccessEnabled: boolean
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export const useProject = () => {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider')
  }
  return context
}

interface ProjectProviderProps {
  children: ReactNode
}

export const ProjectProvider = ({ children }: ProjectProviderProps) => {
  const [scriptContent, setScriptContent] = useState('')
  const [analysis, setAnalysis] = useState<ScriptAnalysis | null>(null)
  const [shots, setShots] = useState<Shot[]>([])
  const [selectedStyle, setSelectedStyle] = useState('realistic')
  const [isGeneratingShots, setIsGeneratingShots] = useState(false)
  
  // Agent and notification state
  const [agents, setAgents] = useState<Agent[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isRemoteAccessEnabled, setIsRemoteAccessEnabled] = useState(false)

  // Initialize WebSocket connection
  useEffect(() => {
    const newSocket = io('http://localhost:8000', {
      transports: ['websocket', 'polling'],
      autoConnect: false
    })

    newSocket.on('connect', () => {
      setIsConnected(true)
      toast.success('Connected to agent server')
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
      toast.error('Disconnected from agent server')
    })

    newSocket.on('agent_update', (data: { agents: Agent[] }) => {
      setAgents(data.agents)
    })

    newSocket.on('notification', (data: Notification) => {
      const newNotification = {
        ...data,
        id: Date.now().toString(),
        timestamp: new Date(),
        read: false
      }
      setNotifications(prev => [newNotification, ...prev])
      
      // Show toast notification
      toast(data.message, {
        icon: data.type === 'success' ? '✅' : data.type === 'error' ? '❌' : 'ℹ️',
        duration: 5000
      })
      
      // Send Slack notification
      if (slackService.isSlackEnabled()) {
        slackService.sendSystemNotification(
          data.title,
          data.message,
          data.type
        )
      }
    })

    newSocket.on('task_complete', (data: { agentId: string, task: string, result: any }) => {
      toast.success(`Agent ${data.agentId} completed task: ${data.task}`)
      
      // Send Slack notification for task completion
      if (slackService.isSlackEnabled()) {
        const agent = agents.find(a => a.id === data.agentId)
        if (agent) {
          slackService.sendTaskCompletionNotification(agent, data.task, data.result)
        }
      }
    })

    newSocket.on('agent_error', (data: { agentId: string, error: string }) => {
      toast.error(`Agent ${data.agentId} error: ${data.error}`)
      
      // Send Slack notification for agent errors
      if (slackService.isSlackEnabled()) {
        const agent = agents.find(a => a.id === data.agentId)
        if (agent) {
          slackService.sendAgentErrorNotification(agent, data.error)
        }
      }
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [agents])

  // Connect to WebSocket when remote access is enabled
  useEffect(() => {
    if (isRemoteAccessEnabled && socket) {
      socket.connect()
    } else if (!isRemoteAccessEnabled && socket) {
      socket.disconnect()
    }
  }, [isRemoteAccessEnabled, socket])

  const generateShotsFromAnalysis = async () => {
    if (!analysis) {
      console.log('No analysis available for shot generation')
      return
    }

    console.log('Starting shot generation with analysis:', analysis)
    setIsGeneratingShots(true)
    
    try {
      // Simulate API call for shot generation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const generatedShots: Shot[] = []
      let shotId = 1

      console.log('Processing scenes:', analysis.scenes)

      analysis.scenes.forEach((scene, sceneIndex) => {
        // Generate multiple shots per scene based on content
        const sceneShots = generateShotsForScene(scene, shotId, sceneIndex)
        console.log(`Generated ${sceneShots.length} shots for scene ${scene.title}:`, sceneShots)
        generatedShots.push(...sceneShots)
        shotId += sceneShots.length
      })

      console.log('Total generated shots:', generatedShots)
      setShots(generatedShots)
      toast.success(`Generated ${generatedShots.length} shots from ${analysis.scenes.length} scenes`)
    } catch (error) {
      console.error('Failed to generate shots:', error)
      toast.error('Failed to generate shots')
    } finally {
      setIsGeneratingShots(false)
    }
  }

  const generateShotsForScene = (scene: Scene, startId: number, sceneIndex: number): Shot[] => {
    const shots: Shot[] = []
    let shotId = startId

    // Extract location and time from scene content or use defaults
    const location = scene.location || 'Unknown Location'
    const timeOfDay = scene.timeOfDay || 'Day'
    const characters = scene.characters || analysis?.characters.map(c => c.name) || []

    // Analyze scene content for better shot descriptions
    const sceneContent = scene.content.toLowerCase()
    const isActionScene = sceneContent.includes('run') || sceneContent.includes('fight') || sceneContent.includes('chase') || sceneContent.includes('action')
    const isDialogueScene = sceneContent.includes('say') || sceneContent.includes('talk') || sceneContent.includes('speak') || sceneContent.includes('conversation')
    const isEmotionalScene = sceneContent.includes('cry') || sceneContent.includes('laugh') || sceneContent.includes('angry') || sceneContent.includes('sad') || sceneContent.includes('happy')

    // Generate establishing shot for each scene
    shots.push({
      id: shotId++,
      scene: scene.title,
      shotType: "Establishing Shot",
      description: `Wide establishing shot of ${location} during ${timeOfDay.toLowerCase()}`,
      cameraAngle: "Eye Level",
      lighting: timeOfDay === 'Night' ? 'Low Key' : timeOfDay === 'Dawn' || timeOfDay === 'Dusk' ? 'Golden Hour' : 'Natural Daylight',
      duration: 3.0,
      characters: [],
      location,
      timeOfDay
    })

    // Generate character shots if characters are present
    if (characters.length > 0) {
      characters.forEach(character => {
        // Medium shot for character introduction
        shots.push({
          id: shotId++,
          scene: scene.title,
          shotType: "Medium Shot",
          description: `Medium shot of ${character} in ${location}`,
          cameraAngle: "Eye Level",
          lighting: timeOfDay === 'Night' ? 'Low Key' : timeOfDay === 'Dawn' || timeOfDay === 'Dusk' ? 'Golden Hour' : 'Natural Daylight',
          duration: 4.0,
          characters: [character],
          location,
          timeOfDay
        })

        // Close up for emotional moments or dialogue
        if (isEmotionalScene || isDialogueScene) {
          shots.push({
            id: shotId++,
            scene: scene.title,
            shotType: "Close Up",
            description: `Close-up of ${character}'s face showing emotion`,
            cameraAngle: "Eye Level",
            lighting: timeOfDay === 'Night' ? 'Low Key' : timeOfDay === 'Dawn' || timeOfDay === 'Dusk' ? 'Golden Hour' : 'Natural Daylight',
            duration: 2.0,
            characters: [character],
            location,
            timeOfDay
          })
        }
      })
    }

    // Add action shots for action scenes
    if (isActionScene) {
      shots.push({
        id: shotId++,
        scene: scene.title,
        shotType: "Wide Shot",
        description: `Dynamic wide shot capturing action in ${location}`,
        cameraAngle: "Low Angle",
        lighting: timeOfDay === 'Night' ? 'Low Key' : 'Natural Daylight',
        duration: 5.0,
        characters: characters,
        location,
        timeOfDay
      })
    }

    // Add a wide shot for scene context
    shots.push({
      id: shotId++,
      scene: scene.title,
      shotType: "Wide Shot",
      description: `Wide shot showing the full scene in ${location}`,
      cameraAngle: "Eye Level",
      lighting: timeOfDay === 'Night' ? 'Low Key' : timeOfDay === 'Dawn' || timeOfDay === 'Dusk' ? 'Golden Hour' : 'Natural Daylight',
      duration: 3.5,
      characters: characters,
      location,
      timeOfDay
    })

    return shots
  }

  const startAgent = (agentId: string, task: string) => {
    if (socket && isConnected) {
      socket.emit('start_agent', { agentId, task })
      toast.success(`Starting agent ${agentId} on task: ${task}`)
      
      // Send Slack notification for agent start
      if (slackService.isSlackEnabled()) {
        const agent = agents.find(a => a.id === agentId)
        if (agent) {
          slackService.sendSystemNotification(
            'Agent Started',
            `${agent.name} started task: ${task}`,
            'info'
          )
        }
      }
    } else {
      toast.error('Not connected to agent server')
    }
  }

  const stopAgent = (agentId: string) => {
    if (socket && isConnected) {
      socket.emit('stop_agent', { agentId })
      toast.success(`Stopping agent ${agentId}`)
      
      // Send Slack notification for agent stop
      if (slackService.isSlackEnabled()) {
        const agent = agents.find(a => a.id === agentId)
        if (agent) {
          slackService.sendSystemNotification(
            'Agent Stopped',
            `${agent.name} has been stopped`,
            'warning'
          )
        }
      }
    } else {
      toast.error('Not connected to agent server')
    }
  }

  const restartAgent = (agentId: string) => {
    if (socket && isConnected) {
      socket.emit('restart_agent', { agentId })
      toast.success(`Restarting agent ${agentId}`)
      
      // Send Slack notification for agent restart
      if (slackService.isSlackEnabled()) {
        const agent = agents.find(a => a.id === agentId)
        if (agent) {
          slackService.sendSystemNotification(
            'Agent Restarted',
            `${agent.name} has been restarted`,
            'info'
          )
        }
      }
    } else {
      toast.error('Not connected to agent server')
    }
  }

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    )
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  const enableRemoteAccess = () => {
    setIsRemoteAccessEnabled(true)
    toast.success('Remote access enabled')
    
    // Send Slack notification for remote access enabled
    if (slackService.isSlackEnabled()) {
      slackService.sendSystemNotification(
        'Remote Access Enabled',
        'Agent remote management is now active',
        'success'
      )
    }
  }

  const disableRemoteAccess = () => {
    setIsRemoteAccessEnabled(false)
    toast.success('Remote access disabled')
    
    // Send Slack notification for remote access disabled
    if (slackService.isSlackEnabled()) {
      slackService.sendSystemNotification(
        'Remote Access Disabled',
        'Agent remote management is now inactive',
        'warning'
      )
    }
  }

  const value: ProjectContextType = {
    scriptContent,
    setScriptContent,
    analysis,
    setAnalysis,
    shots,
    setShots,
    selectedStyle,
    setSelectedStyle,
    generateShotsFromAnalysis,
    isGeneratingShots,
    agents,
    notifications,
    socket,
    isConnected,
    startAgent,
    stopAgent,
    restartAgent,
    markNotificationAsRead,
    clearAllNotifications,
    enableRemoteAccess,
    disableRemoteAccess,
    isRemoteAccessEnabled
  }

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  )
}
