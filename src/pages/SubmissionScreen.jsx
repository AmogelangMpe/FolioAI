import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'

function SubmissionScreen() {
  const [selectedRole, setSelectedRole] = useState('Designer')
  const [selectedFile, setSelectedFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const navigate = useNavigate()

  const roles = ['Designer', 'PM', 'Engineer']

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg') {
        setSelectedFile(file)
      }
    }
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleReview = () => {
    if (selectedFile) {
      // Store file and role in sessionStorage for results page
      const reader = new FileReader()
      reader.onloadend = () => {
        sessionStorage.setItem('uploadedImage', reader.result)
        sessionStorage.setItem('selectedRole', selectedRole)
        navigate('/results')
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <div className="relative">
        {/* History Link */}
        <div className="absolute top-6 right-6 flex items-center gap-2 text-white cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/history')}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 16C6.69 16 4 13.31 4 10C4 6.69 6.69 4 10 4C13.31 4 16 6.69 16 10C16 13.31 13.31 16 10 16Z" fill="currentColor"/>
            <path d="M10.5 6V10.25L13.5 12.5L12.75 13.75L9 11V6H10.5Z" fill="currentColor"/>
          </svg>
          <span className="text-sm font-medium">History</span>
        </div>

        {/* Logo and Title */}
        <div className="pt-12 pb-8 flex flex-col items-center">
          <Logo />
          <h1 className="text-4xl font-serif text-white mt-4">FolioAI</h1>
          <p className="text-white/80 text-sm mt-2 font-sans">Upload a screen and get structured UX feedback</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-6 pb-12">
        {/* Role Selection */}
        <div className="mb-8 text-center">
          <p className="text-white text-sm mb-4 font-sans">I am a:</p>
          <div className="flex gap-3 justify-center">
            {roles.map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`px-6 py-2.5 rounded-lg font-sans text-sm font-medium transition-all ${
                  selectedRole === role
                    ? 'bg-gray-700/80 text-white'
                    : 'bg-gray-800/30 text-white hover:bg-gray-800/50'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* File Upload Area */}
        <div
          className={`bg-gray-800 rounded-xl p-12 border-2 border-dashed transition-all ${
            dragActive ? 'border-blue-400 bg-gray-750' : 'border-gray-700'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleFileInput}
            className="hidden"
          />
          <div className="flex flex-col items-center text-center">
            {/* Upload Icon - upward arrow from horizontal line */}
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
              <path d="M24 32V16" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M18 22L24 16L30 22" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 28H40" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            
            <p className="text-white font-bold text-lg mb-1 font-sans">Drop your PNG or JPG</p>
            <p className="text-white text-lg mb-1 font-sans">here</p>
            <p className="text-gray-400 text-sm mt-2 font-sans">or click to browse</p>
            
            {selectedFile && (
              <p className="text-blue-400 text-sm mt-4 font-sans">{selectedFile.name}</p>
            )}
          </div>
        </div>

        {/* Feedback Description */}
        <p className="text-white/70 text-sm text-center mt-6 font-sans">
          You'll receive a short UX critique covering clarity, readability, and cognitive load.
        </p>

        {/* Review Button */}
        <button
          onClick={handleReview}
          disabled={!selectedFile}
          className={`w-full mt-6 py-3 rounded-lg font-sans text-white font-medium transition-all ${
            selectedFile
              ? 'bg-gray-800 hover:bg-gray-700 cursor-pointer'
              : 'bg-gray-800/50 cursor-not-allowed opacity-50'
          }`}
        >
          Review screen
        </button>
      </div>

      {/* Footer Disclaimer */}
      <div className="text-center pb-6">
        <p className="text-white/50 text-xs font-sans">FolioAI can make mistakes. Check important info.</p>
      </div>
    </div>
  )
}

export default SubmissionScreen