import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  Sparkles, 
  Download, 
  Play, 
  Pause, 
  RefreshCw,
  CheckCircle,
  Clock,
  Image as ImageIcon,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import { useProject } from '../context/ProjectContext'
import toast from 'react-hot-toast'

const GenerationPage = () => {
  const navigate = useNavigate()
  const { shots, analysis } = useProject()
  const [generationStatus, setGenerationStatus] = useState('generating')
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  const [generatedImages, setGeneratedImages] = useState<any[]>([])



  const getRandomColor = () => {
    const colors = ['0ea5e9', 'd946ef', 'eab308', '10b981', 'f59e0b', '8b5cf6', 'ef4444', '06b6d4']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // Initialize generated images from shots
  useEffect(() => {
    if (shots && shots.length > 0) {
      const images = shots.map((shot, index) => ({
        id: shot.id,
        shotType: shot.shotType,
        description: shot.description,
        scene: shot.scene,
        location: shot.location,
        timeOfDay: shot.timeOfDay,
        characters: shot.characters,
        imageUrl: `https://via.placeholder.com/400x300/${getRandomColor()}/ffffff?text=Shot+${shot.id}`,
        status: index === 0 ? 'generating' : index < 3 ? 'completed' : 'pending'
      }))
      setGeneratedImages(images)
      setCurrentStep(`Generating images for shot 1 of ${shots.length}`)
    }
  }, [shots])

  const regenerateImage = (imageId: number) => {
    setGeneratedImages(prev => 
      prev.map(img => 
        img.id === imageId 
          ? { ...img, status: 'generating', imageUrl: `https://via.placeholder.com/400x300/${getRandomColor()}/ffffff?text=Shot+${img.id}+Regen` }
          : img
      )
    )
    toast.success('Regenerating image...')
  }

  useEffect(() => {
    if (generatedImages.length === 0) return

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setGenerationStatus('completed')
          return 100
        }
        
        // Update current step based on progress
        const completedShots = Math.floor((prev / 100) * generatedImages.length)
        const currentShotIndex = Math.min(completedShots, generatedImages.length - 1)
        setCurrentStep(`Generating images for shot ${currentShotIndex + 1} of ${generatedImages.length}`)
        
        return prev + Math.random() * 3
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [generatedImages.length])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle
      case 'generating': return RefreshCw
      case 'pending': return Clock
      default: return Clock
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'generating': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20'
      case 'pending': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  // Check if shots are available
  if (!shots || shots.length === 0) {
    return (
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <AlertCircle className="w-16 h-16 mx-auto mb-6 text-slate-400" />
            <h1 className="text-3xl font-bold mb-4">No Shots Available</h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
              You need to generate a shot list first before creating images.
            </p>
            <div className="space-y-4">
              <button 
                onClick={() => navigate('/shot-list')}
                className="btn-primary text-lg px-8 py-4"
              >
                Go to Shot List
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button 
                onClick={() => navigate('/upload')}
                className="btn-outline text-lg px-8 py-4"
              >
                Upload Script
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Generating Your Video</h1>
            <p className="text-xl text-slate-600 dark:text-slate-300">
              AI is creating stunning images for your script
              {analysis && (
                <span className="block text-sm text-slate-500 mt-2">
                  Based on {analysis.metadata.total_scenes} scenes with {analysis.metadata.total_characters} characters
                </span>
              )}
            </p>

          </div>
        </motion.div>

        {/* Progress Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-8 mb-8"
        >
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
              {generationStatus === 'completed' ? (
                <CheckCircle className="w-10 h-10 text-white" />
              ) : (
                <RefreshCw className="w-10 h-10 text-white animate-spin" />
              )}
            </div>
            <h2 className="text-2xl font-semibold mb-2">
              {generationStatus === 'completed' ? 'Generation Complete!' : 'Generating Images...'}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">{currentStep}</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="progress-bar">
              <motion.div 
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-primary-600">{generatedImages.length}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Total Shots</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {generatedImages.filter(img => img.status === 'completed').length}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {generatedImages.filter(img => img.status === 'generating').length}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Generating</div>
            </div>
          </div>
        </motion.div>

        {/* Generated Images Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-semibold mb-6">Generated Images</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {generatedImages.map((image, index) => {
              const StatusIcon = getStatusIcon(image.status)
              
              return (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="card overflow-hidden group"
                >
                  {/* Image */}
                  <div className="relative h-48 bg-gradient-to-br from-primary-500 to-secondary-500">
                    <img 
                      src={image.imageUrl} 
                      alt={image.description}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                    
                    {/* Status Badge */}
                    <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(image.status)}`}>
                      <div className="flex items-center space-x-1">
                        <StatusIcon className="w-3 h-3" />
                        <span className="capitalize">{image.status}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {image.status === 'completed' && (
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex space-x-2">
                          <button className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
                            <Download className="w-4 h-4 text-white" />
                          </button>
                          <button className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
                            <Play className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold mb-1">{image.shotType}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      {image.description}
                    </p>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                      <div className="flex items-center justify-between">
                        <span>Scene: {image.scene}</span>
                        <span>{image.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Time: {image.timeOfDay}</span>
                        <span>{image.characters.length} characters</span>
                      </div>
                    </div>
                    
                    {image.status === 'completed' ? (
                      <div className="flex space-x-2">
                        <button className="flex-1 btn-primary py-2 text-sm">
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </button>
                        <button 
                          onClick={() => regenerateImage(image.id)}
                          className="btn-outline py-2 px-3"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                    ) : image.status === 'generating' ? (
                      <div className="flex items-center justify-center py-2 text-blue-600">
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center py-2 text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        Pending
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center"
        >
          {generationStatus === 'completed' ? (
            <div className="space-y-4">
              <button className="btn-primary text-lg px-8 py-4">
                <Play className="w-5 h-5 mr-2" />
                Create Video
              </button>
              <div className="flex justify-center space-x-4">
                <button className="btn-outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download All Images
                </button>
                <button 
                  onClick={() => {
                    setGeneratedImages(prev => 
                      prev.map(img => ({
                        ...img,
                        status: 'generating',
                        imageUrl: `https://via.placeholder.com/400x300/${getRandomColor()}/ffffff?text=Shot+${img.id}+Regen`
                      }))
                    )
                    setProgress(0)
                    setGenerationStatus('generating')
                    toast.success('Regenerating all images...')
                  }}
                  className="btn-outline"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate All
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <button className="btn-outline text-lg px-8 py-4">
                <Pause className="w-5 h-5 mr-2" />
                Pause Generation
              </button>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Generation will continue automatically
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default GenerationPage
