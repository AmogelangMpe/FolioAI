import { useState, useEffect } from 'react'

function Logo() {
  const [customLogo, setCustomLogo] = useState(null)

  useEffect(() => {
    // Check for custom logo files in order of preference
    // First check for logofolio.png, then standard logo files
    const checkLogo = async () => {
      // Check for logofolio.png first
      try {
        const logofolioResponse = await fetch('/logofolio.png', { method: 'HEAD' })
        if (logofolioResponse.ok) {
          setCustomLogo('/logofolio.png')
          return
        }
      } catch (error) {
        // Continue checking other formats
      }
      
      // Check for standard logo files
      const logoExtensions = ['svg', 'png', 'jpg', 'jpeg', 'webp']
      for (const ext of logoExtensions) {
        try {
          const response = await fetch(`/logo.${ext}`, { method: 'HEAD' })
          if (response.ok) {
            setCustomLogo(`/logo.${ext}`)
            return
          }
        } catch (error) {
          // Continue checking other formats
        }
      }
    }
    checkLogo()
  }, [])

  // If custom logo exists, use it
  if (customLogo) {
    return (
      <div className="flex items-center justify-center">
        <img 
          src={customLogo} 
          alt="FolioAI Logo" 
          className="max-h-16 w-auto"
          style={{ maxWidth: '120px' }}
          onError={() => setCustomLogo(null)}
        />
      </div>
    )
  }

  // Default SVG logo
  return (
    <div className="relative flex items-center justify-center">
      {/* Background curved element */}
      <div className="absolute">
        <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 10C30 15 15 25 15 40C15 55 30 65 50 70C70 65 85 55 85 40C85 25 70 15 50 10Z" fill="url(#bgGradient)" opacity="0.2"/>
          <defs>
            <linearGradient id="bgGradient" x1="15" y1="10" x2="85" y2="70" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6"/>
              <stop offset="1" stopColor="#8B5CF6"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      {/* AI Logo */}
      <div className="relative flex items-center gap-4 z-10">
        {/* A - Sharp upward-pointing arrow */}
        <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 2L4 38L12 38L18 22L24 38L32 38L18 2Z" fill="url(#gradientA)"/>
          <defs>
            <linearGradient id="gradientA" x1="18" y1="2" x2="18" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60A5FA"/>
              <stop offset="1" stopColor="#A78BFA"/>
            </linearGradient>
          </defs>
        </svg>
        
        {/* I - Vertical bar with circular top and circuit dots */}
        <div className="relative">
          <svg width="28" height="44" viewBox="0 0 28 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Vertical bar */}
            <rect x="12" y="8" width="4" height="32" fill="url(#gradientI)"/>
            {/* Circular element at top */}
            <circle cx="14" cy="6" r="4" fill="url(#gradientI)"/>
            
            {/* Circuit dots extending to the right from the circle */}
            <circle cx="20" cy="4" r="1.5" fill="url(#gradientDot)"/>
            <circle cx="24" cy="8" r="1.5" fill="url(#gradientDot)"/>
            <circle cx="22" cy="12" r="1.5" fill="url(#gradientDot)"/>
            <path d="M18.5 5.5L19.5 4.5M22.5 4.5L23.5 8.5M23.5 8.5L21.5 12.5" stroke="url(#gradientDot)" strokeWidth="1.2" strokeLinecap="round"/>
            
            <defs>
              <linearGradient id="gradientI" x1="14" y1="2" x2="14" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA"/>
                <stop offset="1" stopColor="#A78BFA"/>
              </linearGradient>
              <linearGradient id="gradientDot" x1="18" y1="2" x2="26" y2="14" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA"/>
                <stop offset="1" stopColor="#A78BFA"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  )
}

export default Logo