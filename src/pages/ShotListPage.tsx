import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  Camera, 
  Edit3, 
  Plus, 
  Trash2, 
  Eye,
  Settings,
  ArrowRight,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { useProject } from '../context/ProjectContext'
import toast from 'react-hot-toast'

const ShotListPage = () => {
  const navigate = useNavigate()
  const { shots, setShots, analysis, setAnalysis, generateShotsFromAnalysis } = useProject()
  const [selectedShot, setSelectedShot] = useState(null)
  const [isEditing, setIsEditing] = useState(false)

  // Debug logging
  console.log('ShotListPage - shots:', shots)
  console.log('ShotListPage - analysis:', analysis)

  const shotTypes = [
    "Establishing Shot",
    "Wide Shot", 
    "Medium Shot",
    "Close Up",
    "Extreme Close Up",
    "Over the Shoulder",
    "Point of View",
    "Low Angle",
    "High Angle"
  ]

  const cameraAngles = [
    "Eye Level",
    "Low Angle",
    "High Angle",
    "Dutch Angle",
    "Bird's Eye View",
    "Worm's Eye View"
  ]

  const lightingOptions = [
    "Natural Daylight",
    "Golden Hour",
    "Blue Hour",
    "Artificial Lighting",
    "Low Key",
    "High Key",
    "Rim Lighting"
  ]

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
            <h1 className="text-3xl font-bold mb-4">No Shot List Available</h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
              You need to upload and analyze a script first to generate a shot list.
            </p>
            <div className="space-y-4">
              <button 
                onClick={() => navigate('/upload')}
                className="btn-primary text-lg px-8 py-4"
              >
                Upload Script
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              
              <button 
                onClick={() => {
                  // Test with sample data
                  const testAnalysis = {
                    scenes: [
                      {
                        id: 'test_1',
                        title: 'Test Scene 1',
                        content: 'A test scene with JOHN and SARAH talking in a coffee shop',
                        location: 'Coffee Shop',
                        timeOfDay: 'Morning',
                        characters: ['JOHN', 'SARAH']
                      }
                    ],
                    characters: [
                      { name: 'JOHN', role: 'protagonist', description: 'Main character' },
                      { name: 'SARAH', role: 'supporting', description: 'Supporting character' }
                    ],
                    metadata: {
                      total_scenes: 1,
                      total_characters: 2,
                      estimated_duration_minutes: 2
                    }
                  }
                  
                  // Set analysis and generate shots
                  setAnalysis(testAnalysis)
                  setTimeout(() => generateShotsFromAnalysis(), 100)
                }}
                className="btn-outline text-lg px-8 py-4"
              >
                Test Shot Generation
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
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Shot List</h1>
              <p className="text-xl text-slate-600 dark:text-slate-300">
                Review and customize your AI-generated shot list
                {analysis && (
                  <span className="block text-sm text-slate-500">
                    Based on {analysis.metadata.total_scenes} scenes with {analysis.metadata.total_characters} characters
                  </span>
                )}
              </p>
            </div>
            <div className="flex space-x-3 mt-4 md:mt-0">
              <button className="btn-outline">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </button>
              <button 
                className="btn-primary"
                onClick={() => navigate('/generation')}
              >
                Generate Images
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Shot List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Shots ({shots.length})</h2>
                <button className="btn-outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Shot
                </button>
              </div>

              <div className="space-y-4">
                {shots.map((shot, index) => (
                  <motion.div
                    key={shot.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                      selectedShot?.id === shot.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'
                    }`}
                    onClick={() => setSelectedShot(shot)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold">{shot.shotType}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{shot.scene}</p>
                          </div>
                        </div>
                        
                        <p className="text-slate-600 dark:text-slate-300 mb-3">{shot.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Camera</p>
                            <p className="font-medium">{shot.cameraAngle}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Lighting</p>
                            <p className="font-medium">{shot.lighting}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Duration</p>
                            <p className="font-medium">{shot.duration}s</p>
                          </div>
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Characters</p>
                            <p className="font-medium">{shot.characters.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2 ml-4">
                        <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Shot Details Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="card p-6 sticky top-24">
              <h2 className="text-2xl font-semibold mb-6">Shot Details</h2>
              
              {selectedShot ? (
                <div className="space-y-6">
                  {/* Shot Preview */}
                  <div className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl p-4 text-white">
                    <div className="flex items-center space-x-3 mb-3">
                      <Camera className="w-6 h-6" />
                      <div>
                        <h3 className="font-semibold">{selectedShot.shotType}</h3>
                        <p className="text-sm opacity-90">{selectedShot.scene}</p>
                      </div>
                    </div>
                    <p className="text-sm opacity-90">{selectedShot.description}</p>
                  </div>

                  {/* Shot Settings */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Shot Type</label>
                      <select className="input-field">
                        {shotTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Camera Angle</label>
                      <select className="input-field">
                        {cameraAngles.map(angle => (
                          <option key={angle} value={angle}>{angle}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Lighting</label>
                      <select className="input-field">
                        {lightingOptions.map(lighting => (
                          <option key={lighting} value={lighting}>{lighting}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Duration (seconds)</label>
                      <input 
                        type="number" 
                        className="input-field"
                        value={selectedShot.duration}
                        min="0.5"
                        max="10"
                        step="0.5"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Description</label>
                      <textarea 
                        className="input-field h-24 resize-none"
                        value={selectedShot.description}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <button className="flex-1 btn-primary">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Save Changes
                    </button>
                    <button className="btn-outline">
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <Camera className="w-12 h-12 mx-auto mb-4" />
                  <p>Select a shot to edit details</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Ready to Generate Images?</h3>
                <p className="text-slate-600 dark:text-slate-400">
                  Your shot list is complete. Generate stunning images for each shot.
                </p>
              </div>
              <button className="btn-primary text-lg px-8 py-4">
                Generate Images
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default ShotListPage
