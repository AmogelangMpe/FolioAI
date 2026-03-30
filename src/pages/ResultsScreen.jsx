import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'

// OpenAI API Key must come from environment variables only.
const AI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY

function ResultsScreen() {
  const navigate = useNavigate()
  const [portfolioLink, setPortfolioLink] = useState('')
  const [selectedRole, setSelectedRole] = useState('Designer')
  const [critique, setCritique] = useState(null)
  const [previousScore, setPreviousScore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const link = sessionStorage.getItem('portfolioLink')
    const role = sessionStorage.getItem('selectedRole')
    
    if (!link) {
      navigate('/')
      return
    }
    
    setPortfolioLink(link)
    setSelectedRole(role || 'Designer')
    
    generateCritique(link, role || 'Designer')
  }, [navigate])

  const normalizeCritique = (data) => {
    const safeRules = Array.isArray(data?.rules) ? data.rules : []
    const safePlan = Array.isArray(data?.improvementPlan) ? data.improvementPlan : []

    return {
      overallScore: Number.isFinite(data?.overallScore) ? data.overallScore : 0,
      summary: data?.summary || 'No summary available.',
      rules: safeRules,
      pathTo100: data?.pathTo100 || 'Iterate on the highest-impact issues first, then re-check your usability and accessibility quality.',
      improvementPlan: safePlan
    }
  }

  const generateCritique = async (link, role) => {
    try {
      setLoading(true)
      setError(null)

      // Create the prompt based on role
      const roleContext = role === 'PM' 
        ? 'From a product management perspective, focus on user flow, conversion metrics, and task completion efficiency.'
        : role === 'Engineer'
        ? 'From an engineering perspective, focus on component hierarchy, interaction states, and implementation patterns.'
        : 'From a design perspective, focus on visual hierarchy, usability principles, and user experience.'

      const prompt = `You are a UX and portfolio evaluation expert. Analyze this portfolio website URL and provide a structured critique.

    Portfolio URL: ${link}

    If you cannot directly access the URL, infer likely UX strengths and gaps from portfolio best practices and clearly phrase your critique as practical recommendations.

${roleContext}

Provide your analysis in the following JSON format:
{
  "overallScore": <number between 0-100>,
  "summary": "<2-3 sentence summary of the overall UX quality>",
  "pathTo100": "<a short paragraph describing what must change to realistically reach 95-100>",
  "improvementPlan": [
    {
      "priority": <1-5 where 1 is highest>,
      "action": "<specific change to make>",
      "why": "<why this change improves UX outcomes>",
      "estimatedScoreGain": <number between 1-20>
    }
  ],
  "rules": [
    {
      "category": "Clarity of Action",
      "score": <number 0-100>,
      "description": "<detailed assessment of how clear primary actions are>",
      "impact": "<explanation of how this affects users>"
    },
    {
      "category": "Readability",
      "score": <number 0-100>,
      "description": "<detailed assessment of text legibility, contrast, and typography>",
      "impact": "<explanation of how this affects users>"
    },
    {
      "category": "Cognitive Load",
      "score": <number 0-100>,
      "description": "<detailed assessment of information density and visual complexity>",
      "impact": "<explanation of how this affects users>"
    },
    {
      "category": "Accessibility",
      "score": <number 0-100>,
      "description": "<detailed assessment of accessibility features and barriers>",
      "impact": "<explanation of how this affects users>"
    }
  ]
}

Be specific, constructive, and explain why issues may cause confusion. Focus on what impact problems could have on users, recruiters, or hiring managers.

For the improvementPlan, return 4-6 concrete actions sorted by highest impact first.`

      // Try using Vercel AI SDK approach
      // First, try with OpenAI endpoint (in case the key works directly)
      // If that fails, we'll need to use a different approach
      let response
      try {
        response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AI_API_KEY}`
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: prompt
                  }
                ]
              }
            ],
            response_format: { type: 'json_object' },
            max_tokens: 2000
          })
        })
      } catch (fetchError) {
        // If direct fetch fails, try alternative approach
        throw new Error(`Network error: ${fetchError.message}. The Vercel AI SDK key may need to be used server-side. For client-side usage, you may need an OpenAI API key.`)
      }

      if (!response.ok) {
        let errorData
        try {
          errorData = await response.json()
        } catch {
          errorData = { error: { message: await response.text() } }
        }
        console.error('API Error Response:', errorData)
        
        // Provide helpful error message
        if (response.status === 401) {
          throw new Error('Authentication failed. Vercel AI SDK keys (vck_...) are for server-side use only. Please use an OpenAI API key (sk-...) for client-side. Get one at: https://platform.openai.com/api-keys')
        } else if (response.status === 404) {
          throw new Error('API endpoint not found. Please check the API endpoint.')
        } else {
          const errorMsg = errorData.error?.message || response.statusText
          throw new Error(`API error (${response.status}): ${errorMsg}. Check the browser console for details.`)
        }
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content

      if (!content) {
        console.error('No content in response:', data)
        throw new Error('No response from AI')
      }

      // Parse the JSON response
      const critiqueData = JSON.parse(content)
      const normalizedCritique = normalizeCritique(critiqueData)
      
      // Validate and set the critique
      if (normalizedCritique.summary && normalizedCritique.rules.length > 0) {
        setCritique((prev) => {
          if (prev) setPreviousScore(prev.overallScore)
          return normalizedCritique
        })
      } else {
        throw new Error('Invalid response format from AI')
      }
    } catch (err) {
      console.error('Error generating critique:', err)
      setError(err.message || 'Failed to generate critique. Please try again.')
      // Fallback to mock data on error
      setCritique({
        overallScore: 72,
        summary: "Unable to generate AI critique. Please try again or check your connection.",
        pathTo100: "Start with improvements to clarity and readability, then reduce cognitive load and validate accessibility.",
        improvementPlan: [
          {
            priority: 1,
            action: 'Make your primary CTA obvious above the fold with stronger contrast and one clear action label.',
            why: 'Users decide quickly whether to continue. A clear CTA reduces hesitation and improves conversion.',
            estimatedScoreGain: 8
          },
          {
            priority: 2,
            action: 'Tighten typography scale and raise text contrast for all body copy and captions.',
            why: 'Better readability increases trust and helps recruiters scan your work faster.',
            estimatedScoreGain: 6
          },
          {
            priority: 3,
            action: 'Group related content and remove non-essential elements from the first screen.',
            why: 'Lower cognitive load makes navigation easier and highlights your strongest projects.',
            estimatedScoreGain: 5
          },
          {
            priority: 4,
            action: 'Add accessibility basics: focus states, semantic headings, alt text, and keyboard testing.',
            why: 'Accessible portfolios are more inclusive and perform better across devices and contexts.',
            estimatedScoreGain: 6
          }
        ],
        rules: [
          {
            category: "Clarity of Action",
            score: 68,
            description: "Analysis unavailable.",
            impact: "Please retry the analysis."
          },
          {
            category: "Readability",
            score: 75,
            description: "Analysis unavailable.",
            impact: "Please retry the analysis."
          },
          {
            category: "Cognitive Load",
            score: 65,
            description: "Analysis unavailable.",
            impact: "Please retry the analysis."
          },
          {
            category: "Accessibility",
            score: 78,
            description: "Analysis unavailable.",
            impact: "Please retry the analysis."
          }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-400/20 border-green-400/30'
    if (score >= 60) return 'bg-yellow-400/20 border-yellow-400/30'
    return 'bg-red-400/20 border-red-400/30'
  }

  if (loading || !critique) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-lg mb-4 font-sans">Analyzing your portfolio...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
        </div>
      </div>
    )
  }

  if (error && !critique) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="text-red-400 text-lg mb-4 font-sans">Error: {error}</div>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-all font-sans"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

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

        <div className="absolute top-6 right-6 flex items-center gap-2 text-white cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/history')}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 16C6.69 16 4 13.31 4 10C4 6.69 6.69 4 10 4C13.31 4 16 6.69 16 10C16 13.31 13.31 16 10 16Z" fill="currentColor"/>
            <path d="M10.5 6V10.25L13.5 12.5L12.75 13.75L9 11V6H10.5Z" fill="currentColor"/>
          </svg>
          <span className="text-sm font-medium">History</span>
        </div>

        <div className="pt-12 pb-8 flex flex-col items-center">
          <Logo />
          <h1 className="text-4xl font-serif text-white mt-4">FolioAI</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        {/* Portfolio URL */}
        {portfolioLink && (
          <div className="mb-8 bg-gray-800/50 rounded-xl p-4 border border-gray-700">
            <p className="text-white/60 text-xs uppercase tracking-wide mb-2 font-sans">Portfolio URL</p>
            <a
              href={portfolioLink}
              target="_blank"
              rel="noreferrer"
              className="text-blue-300 break-all hover:text-blue-200 font-sans"
            >
              {portfolioLink}
            </a>
          </div>
        )}

        {/* Overall Score */}
        <div className="mb-8 text-center">
          <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full border-2 ${getScoreBgColor(critique.overallScore)}`}>
            <span className={`text-5xl font-bold ${getScoreColor(critique.overallScore)}`}>
              {critique.overallScore}
            </span>
          </div>
          <p className="text-white/70 text-sm mt-4 font-sans">Overall UX Score</p>
          {previousScore !== null && (() => {
            const delta = critique.overallScore - previousScore
            if (delta === 0) return <p className="text-white/50 text-xs mt-1 font-sans">No change from last run</p>
            return (
              <p className={`text-sm mt-1 font-semibold font-sans ${delta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {delta > 0 ? `+${delta}` : delta} pts from last run
              </p>
            )
          })()}
        </div>

        {/* Summary */}
        <div className="mb-8 bg-gray-800/50 rounded-xl p-6">
          <h2 className="text-white text-xl font-semibold mb-3 font-sans">Summary</h2>
          <p className="text-white/80 leading-relaxed font-sans">{critique.summary}</p>
        </div>

        {/* Improvement Plan */}
        <div className="mb-8 bg-gray-800/50 rounded-xl p-6 border border-blue-400/20">
          <h2 className="text-white text-xl font-semibold mb-2 font-sans">How to Improve Toward 100</h2>
          <p className="text-white/70 leading-relaxed font-sans mb-5">{critique.pathTo100}</p>

          <div className="space-y-3">
            {critique.improvementPlan?.map((item, index) => (
              <div key={index} className="rounded-lg bg-gray-900/50 border border-gray-700 p-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <p className="text-white font-medium font-sans">{item.action}</p>
                  <div className="shrink-0 text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30 font-sans">
                    +{item.estimatedScoreGain || 0} pts
                  </div>
                </div>
                <p className="text-white/65 text-sm font-sans">Why: {item.why}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Rule-by-Rule Analysis */}
        <div className="space-y-6">
          <h2 className="text-white text-xl font-semibold mb-4 font-sans">Detailed Analysis</h2>
          
          {critique.rules.map((rule, index) => (
            <div key={index} className="bg-gray-800/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white text-lg font-semibold font-sans">{rule.category}</h3>
                <div className={`px-4 py-2 rounded-lg border ${getScoreBgColor(rule.score)}`}>
                  <span className={`text-2xl font-bold ${getScoreColor(rule.score)}`}>
                    {rule.score}
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-white/90 font-medium mb-2 font-sans">Assessment</h4>
                  <p className="text-white/70 leading-relaxed font-sans">{rule.description}</p>
                </div>
                
                <div>
                  <h4 className="text-white/90 font-medium mb-2 font-sans">User Impact</h4>
                  <p className="text-white/70 leading-relaxed font-sans">{rule.impact}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => generateCritique(portfolioLink, selectedRole)}
            className="flex-1 py-3 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-medium transition-all font-sans"
          >
            Re-run After Fixes
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 py-3 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-all font-sans"
          >
            Analyze Another Portfolio
          </button>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="text-center pb-6">
        <p className="text-white/50 text-xs font-sans">FolioAI can make mistakes. Check important info.</p>
      </div>
    </div>
  )
}

export default ResultsScreen