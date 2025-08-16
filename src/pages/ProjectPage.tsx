import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'

const ProjectPage = () => {
  const { id } = useParams()

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold mb-4">Project {id}</h1>
          <p className="text-xl text-slate-600 dark:text-slate-300">
            Project details and management
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default ProjectPage
