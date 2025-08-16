import { useState } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { 
  Upload, 
  FileText, 
  Sparkles, 
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useProject } from '../context/ProjectContext'

const ScriptUploadPage = () => {
  const navigate = useNavigate()
  const { 
    scriptContent, 
    setScriptContent, 
    analysis, 
    setAnalysis, 
    selectedStyle, 
    setSelectedStyle,
    generateShotsFromAnalysis,
    isGeneratingShots
  } = useProject()
  
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (file) {
        // Simulate file reading
        const reader = new FileReader()
        reader.onload = (e) => {
          setScriptContent(e.target?.result as string)
          toast.success('Script uploaded successfully!')
        }
        reader.readAsText(file)
      }
    }
  })

  const styles = [
    { id: 'realistic', name: 'Realistic', description: 'Photorealistic scenes' },
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-like quality' },
    { id: 'anime', name: 'Anime', description: 'Japanese animation style' },
    { id: 'artistic', name: 'Artistic', description: 'Creative interpretations' },
    { id: 'cartoon', name: 'Cartoon', description: 'Animated style' }
  ]

  const analyzeScriptContent = (content: string) => {
    const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    const scenes: any[] = []
    const characters = new Set<string>()
    let currentScene: any = null
    let sceneId = 1

    // Common scene indicators
    const sceneIndicators = ['SCENE', 'INT.', 'EXT.', 'FADE IN', 'CUT TO', 'DISSOLVE TO']
    const characterIndicators = ['CHARACTER:', 'CAST:', 'ACTOR:', 'ROLE:']
    
    // Common locations and times
    const locations = ['OFFICE', 'HOME', 'STREET', 'PARK', 'RESTAURANT', 'COFFEE SHOP', 'MALL', 'HOSPITAL', 'SCHOOL', 'AIRPORT']
    const times = ['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT', 'DAWN', 'DUSK', 'DAY', 'NIGHT']

    lines.forEach((line, index) => {
      const upperLine = line.toUpperCase()
      
      // Check if this is a scene header
      const isSceneHeader = sceneIndicators.some(indicator => upperLine.includes(indicator)) ||
                           (upperLine.includes('.') && locations.some(loc => upperLine.includes(loc)))
      
      if (isSceneHeader) {
        // Save previous scene if exists
        if (currentScene) {
          scenes.push(currentScene)
        }
        
        // Extract location and time from scene header
        let location = 'Unknown Location'
        let timeOfDay = 'Day'
        
        locations.forEach(loc => {
          if (upperLine.includes(loc)) {
            location = loc.charAt(0) + loc.slice(1).toLowerCase()
          }
        })
        
        times.forEach(time => {
          if (upperLine.includes(time)) {
            timeOfDay = time.charAt(0) + time.slice(1).toLowerCase()
          }
        })
        
        currentScene = {
          id: `scene_${sceneId++}`,
          title: line.length > 50 ? line.substring(0, 50) + '...' : line,
          content: line,
          location,
          timeOfDay,
          characters: []
        }
      } else if (currentScene) {
        // Add content to current scene
        currentScene.content += '\n' + line
        
        // Look for character names (usually in ALL CAPS or followed by dialogue)
        const words = line.split(' ')
        words.forEach(word => {
          const cleanWord = word.replace(/[^a-zA-Z]/g, '')
          if (cleanWord.length > 2 && cleanWord === cleanWord.toUpperCase() && 
              !characterIndicators.some(indicator => word.includes(indicator))) {
            characters.add(cleanWord)
            if (!currentScene.characters.includes(cleanWord)) {
              currentScene.characters.push(cleanWord)
            }
          }
        })
      }
    })
    
    // Add the last scene
    if (currentScene) {
      scenes.push(currentScene)
    }
    
    // If no scenes found, create a default scene
    if (scenes.length === 0) {
      scenes.push({
        id: 'scene_1',
        title: 'Main Scene',
        content: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
        location: 'Unknown Location',
        timeOfDay: 'Day',
        characters: []
      })
    }
    
    // Create character objects
    const characterArray = Array.from(characters).map((name, index) => ({
      name,
      role: index === 0 ? 'protagonist' : 'supporting',
      description: `${name} is a character in the script`
    }))
    
    return {
      scenes,
      characters: characterArray,
      metadata: {
        total_scenes: scenes.length,
        total_characters: characterArray.length,
        estimated_duration_minutes: Math.max(1, Math.ceil(scenes.length * 1.5))
      }
    }
  }

  const handleAnalyze = async () => {
    if (!scriptContent.trim()) {
      toast.error('Please upload or enter a script first')
      return
    }

    setIsAnalyzing(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Analyze the actual script content
      const analysis = analyzeScriptContent(scriptContent)
      
      setAnalysis(analysis)
      toast.success('Script analyzed successfully!')
    } catch (error) {
      toast.error('Failed to analyze script')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleGenerateShots = async () => {
    if (!analysis) {
      toast.error('Please analyze a script first')
      return
    }

    await generateShotsFromAnalysis()
    toast.success('Shot list generated successfully!')
    navigate('/shot-list')
  }

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-4">Upload Your Script</h1>
          <p className="text-xl text-slate-600 dark:text-slate-300">
            Upload your script and let AI analyze it to create stunning videos
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="card p-6">
              <h2 className="text-2xl font-semibold mb-6">Script Upload</h2>
              
              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                  isDragActive 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
                    : 'border-slate-300 dark:border-slate-600 hover:border-primary-400'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className="text-lg font-medium mb-2">
                  {isDragActive ? 'Drop your script here' : 'Drag & drop your script'}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  Supports .txt, .pdf, .docx files
                </p>
              </div>

              {/* Manual Input */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">Or paste your script directly:</label>
                  <button
                    onClick={() => {
                      const sampleScript = `SCENE 1 - INT. COFFEE SHOP - MORNING

JOHN enters the coffee shop, looking around nervously. He spots SARAH sitting at a corner table.

JOHN
(approaching)
Hi, Sarah. Thanks for meeting me.

SARAH
(smiling)
Of course. I was curious about your message.

JOHN
I need to tell you something important.

SCENE 2 - EXT. CITY PARK - AFTERNOON

JOHN and SARAH walk through the park, deep in conversation.

SARAH
(stops walking)
Wait, are you serious?

JOHN
I've never been more serious about anything in my life.

SARAH
(emotional)
I don't know what to say...`

                      setScriptContent(sampleScript)
                      toast.success('Sample script loaded!')
                    }}
                    className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    Load Sample Script
                  </button>
                </div>
                <textarea
                  value={scriptContent}
                  onChange={(e) => setScriptContent(e.target.value)}
                  placeholder="Paste your script content here..."
                  className="input-field h-32 resize-none"
                />
              </div>

              {/* Style Selection */}
              <div className="mt-6">
                <label className="block text-sm font-medium mb-3">Choose Visual Style:</label>
                <div className="grid grid-cols-2 gap-3">
                  {styles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 text-left ${
                        selectedStyle === style.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'
                      }`}
                    >
                      <div className="font-medium">{style.name}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {style.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !scriptContent.trim()}
                className="btn-primary w-full mt-6 flex items-center justify-center"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze Script
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Analysis Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="card p-6">
              <h2 className="text-2xl font-semibold mb-6">Analysis Results</h2>
              
              {isAnalyzing ? (
                <div className="text-center py-12">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary-500" />
                  <p className="text-lg font-medium mb-2">Analyzing your script...</p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Extracting scenes, characters, and generating shot suggestions
                  </p>
                </div>
              ) : analysis ? (
                <div className="space-y-6">
                  {/* Summary */}
                  <div className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl p-4">
                    <h3 className="font-semibold mb-2">Script Summary</h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-primary-600">{analysis.metadata.total_scenes}</div>
                        <div className="text-sm text-slate-600">Scenes</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-secondary-600">{analysis.metadata.total_characters}</div>
                        <div className="text-sm text-slate-600">Characters</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-accent-600">{analysis.metadata.estimated_duration_minutes}m</div>
                        <div className="text-sm text-slate-600">Duration</div>
                      </div>
                    </div>
                  </div>

                  {/* Scenes */}
                  <div>
                    <h3 className="font-semibold mb-3">Scenes Detected</h3>
                    <div className="space-y-3">
                      {analysis.scenes.map((scene, index) => (
                        <div key={scene.id} className="flex items-start space-x-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                          <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{scene.title}</div>
                            <div className="text-sm text-slate-600 dark:text-slate-400">
                              {scene.content.substring(0, 100)}...
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Characters */}
                  <div>
                    <h3 className="font-semibold mb-3">Characters Found</h3>
                    <div className="space-y-2">
                      {analysis.characters.map((character) => (
                        <div key={character.name} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                          <div>
                            <div className="font-medium">{character.name}</div>
                            <div className="text-sm text-slate-600 dark:text-slate-400">
                              {character.role} • {character.description}
                            </div>
                          </div>
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Next Step */}
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-green-700 dark:text-green-400">
                          Ready for Shot Generation
                        </h3>
                        <p className="text-sm text-green-600 dark:text-green-300">
                          Your script has been analyzed successfully
                        </p>
                      </div>
                      <button 
                        className="btn-primary"
                        onClick={handleGenerateShots}
                        disabled={isGeneratingShots}
                      >
                        {isGeneratingShots ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            Generate Shot List
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-4" />
                  <p>Upload a script to see analysis results</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default ScriptUploadPage
