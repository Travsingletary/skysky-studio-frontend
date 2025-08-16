import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Sparkles, 
  Zap, 
  Film, 
  Wand2, 
  Play, 
  ArrowRight,
  Star,
  Users,
  Clock,
  Award
} from 'lucide-react'

const HomePage = () => {
  const features = [
    {
      icon: Wand2,
      title: "AI-Powered Script Analysis",
      description: "Intelligent parsing and scene extraction from any script format"
    },
    {
      icon: Film,
      title: "Professional Shot Lists",
      description: "Generate detailed shot breakdowns with camera angles and lighting"
    },
    {
      icon: Sparkles,
      title: "Stunning Visual Generation",
      description: "Create high-quality images using multiple AI models"
    },
    {
      icon: Play,
      title: "Seamless Video Compilation",
      description: "Transform images into professional videos with transitions"
    }
  ]

  const stats = [
    { icon: Users, value: "10K+", label: "Happy Creators" },
    { icon: Clock, value: "5min", label: "Average Generation" },
    { icon: Star, value: "4.9/5", label: "User Rating" },
    { icon: Award, value: "50+", label: "Awards Won" }
  ]

  return (
    <div className="pt-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 px-4 py-2 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                  AI-Powered Video Generation
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                Transform Scripts into
                <span className="block gradient-text">Stunning Videos</span>
              </h1>
              
              <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
                Upload your script and watch as AI creates professional videos with custom characters, 
                scenes, and voice narration in minutes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/upload" className="btn-primary text-lg px-8 py-4">
                  <Zap className="w-5 h-5 mr-2" />
                  Start Creating
                </Link>
                <button className="btn-outline text-lg px-8 py-4">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-primary-400/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-secondary-400/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-accent-400/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-slate-600 dark:text-slate-400">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Our AI-powered platform transforms your creative vision into reality in just a few simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                className="card p-6 text-center group hover:scale-105"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="card-glass p-12 text-center max-w-4xl mx-auto"
          >
            <h2 className="text-4xl font-bold mb-4">Ready to Create Your First Video?</h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
              Join thousands of creators who are already using SkySky Studio to bring their stories to life
            </p>
            <Link to="/upload" className="btn-primary text-lg px-8 py-4 inline-flex items-center">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
