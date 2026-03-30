import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'

function SubmissionScreen() {
  const [selectedRole, setSelectedRole] = useState('Designer')
  const [portfolioLink, setPortfolioLink] = useState('')
  const navigate = useNavigate()

  const roles = ['Designer', 'PM', 'Engineer']

  const normalizeUrl = (url) => {
    const trimmed = url.trim()
    if (!trimmed) return ''
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }

  const isPrivateIpv4 = (hostname) => {
    const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
    if (!match) return false

    const octets = match.slice(1).map(Number)
    if (octets.some((part) => part > 255)) return false

    const [a, b] = octets
    if (a === 10) return true
    if (a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    return false
  }

  const isLocalIpv6 = (hostname) => {
    const value = hostname.toLowerCase()
    return value === '::1' || value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80')
  }

  const isBlockedHostname = (hostname) => {
    const value = hostname.toLowerCase()
    return (
      value === 'localhost' ||
      value === '0.0.0.0' ||
      value.endsWith('.local') ||
      value.endsWith('.internal') ||
      value.endsWith('.lan') ||
      value.endsWith('.home')
    )
  }

  const isValidUrl = (url) => {
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false

      const hostname = parsed.hostname
      if (!hostname) return false
      if (isBlockedHostname(hostname)) return false
      if (isPrivateIpv4(hostname)) return false
      if (isLocalIpv6(hostname)) return false
      if (!hostname.includes('.')) return false

      return true
    } catch {
      return false
    }
  }

  const getValidationMessage = (url) => {
    if (!url.trim()) return ''

    const normalized = normalizeUrl(url)
    try {
      const parsed = new URL(normalized)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'Please use an http or https URL.'
      }

      const hostname = parsed.hostname
      if (!hostname || isBlockedHostname(hostname) || isPrivateIpv4(hostname) || isLocalIpv6(hostname) || !hostname.includes('.')) {
        return 'Please use a public portfolio URL (localhost and internal links are not allowed).'
      }

      return ''
    } catch {
      return 'Please enter a valid URL.'
    }
  }

  const normalizedPortfolioLink = normalizeUrl(portfolioLink)
  const hasValidPortfolioLink = isValidUrl(normalizedPortfolioLink)
  const validationMessage = getValidationMessage(portfolioLink)

  const handleReview = () => {
    if (hasValidPortfolioLink) {
      sessionStorage.setItem('portfolioLink', normalizedPortfolioLink)
      sessionStorage.setItem('selectedRole', selectedRole)
      navigate('/results')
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
          <p className="text-white/80 text-sm mt-2 font-sans">Submit your portfolio URL and get structured UX feedback</p>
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

        {/* Portfolio Link Input */}
        <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
          <label htmlFor="portfolio-link" className="block text-white font-medium text-sm mb-3 font-sans">
            Portfolio URL
          </label>
          <input
            id="portfolio-link"
            type="url"
            value={portfolioLink}
            onChange={(e) => setPortfolioLink(e.target.value)}
            placeholder="https://yourportfolio.com"
            className="w-full rounded-lg bg-gray-900/70 border border-gray-600 text-white placeholder:text-gray-500 px-4 py-3 font-sans focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
          />
          {validationMessage && (
            <p className="text-red-300 text-xs mt-2 font-sans">{validationMessage}</p>
          )}
          {!validationMessage && hasValidPortfolioLink && (
            <p className="text-emerald-300 text-xs mt-2 font-sans">Public URL looks good.</p>
          )}
        </div>

        {/* Feedback Description */}
        <p className="text-white/70 text-sm text-center mt-6 font-sans">
          You'll receive a short UX critique covering clarity, readability, cognitive load, and accessibility.
        </p>

        {/* Review Button */}
        <button
          onClick={handleReview}
          disabled={!hasValidPortfolioLink}
          className={`w-full mt-6 py-3 rounded-lg font-sans text-white font-medium transition-all ${
            hasValidPortfolioLink
              ? 'bg-gray-800 hover:bg-gray-700 cursor-pointer'
              : 'bg-gray-800/50 cursor-not-allowed opacity-50'
          }`}
        >
          Review portfolio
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