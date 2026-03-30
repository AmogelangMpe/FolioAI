import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'

function HistoryScreen() {
  const navigate = useNavigate()

  // Mock history data - in production, this would come from storage/API
  const historyItems = []

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <div className="relative">
        <div className="absolute top-6 left-6">
          <button
            onClick={() => navigate('/')}
            className="text-white/70 hover:text-white transition-colors flex items-center gap-2 font-sans text-sm"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
        </div>

        <div className="pt-12 pb-8 flex flex-col items-center">
          <Logo />
          <h1 className="text-4xl font-serif text-white mt-4">FolioAI</h1>
          <p className="text-white/80 text-sm mt-2 font-sans">History</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        {historyItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-white/70 font-sans">No history yet. Analyze your first portfolio to get started.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 px-6 py-3 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-all font-sans"
            >
              Analyze a Portfolio
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {historyItems.map((item, index) => (
              <div key={index} className="bg-gray-800/50 rounded-xl p-6">
                {/* History item content */}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Disclaimer */}
      <div className="text-center pb-6">
        <p className="text-white/50 text-xs font-sans">FolioAI can make mistakes. Check important info.</p>
      </div>
    </div>
  )
}

export default HistoryScreen