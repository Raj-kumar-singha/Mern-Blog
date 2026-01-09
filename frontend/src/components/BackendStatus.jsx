import { useState, useEffect } from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'
import axios from 'axios'

const BackendStatus = () => {
  const [isOnline, setIsOnline] = useState(null) // null = checking, true = online, false = offline

  useEffect(() => {
    checkBackendStatus()
    // Check every 10 seconds
    const interval = setInterval(checkBackendStatus, 10000)
    return () => clearInterval(interval)
  }, [])

  const checkBackendStatus = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
      await axios.get(`${API_BASE_URL}/health`, { timeout: 2000 })
      setIsOnline(true)
    } catch (error) {
      setIsOnline(false)
    }
  }

  if (isOnline === null || isOnline) return null

  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-4 mt-4 rounded-md shadow-sm">
      <div className="flex items-start gap-3">
        <FaExclamationTriangle className="text-red-500 text-xl flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-800 mb-1">
            Backend Server Not Running
          </p>
          <p className="text-xs text-red-700 mb-2">
            Unable to connect to the backend server at <code className="bg-red-100 px-1.5 py-0.5 rounded text-red-900">http://localhost:5000</code>
          </p>
          <div className="bg-red-100 p-2 rounded text-xs text-red-900 font-mono">
            <p className="font-semibold mb-1">To fix this:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Open a new terminal</li>
              <li>Navigate to backend: <code>cd backend</code></li>
              <li>Start the server: <code>npm run dev</code></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BackendStatus
