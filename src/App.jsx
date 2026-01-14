import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SubmissionScreen from './pages/SubmissionScreen'
import ResultsScreen from './pages/ResultsScreen'
import HistoryScreen from './pages/HistoryScreen'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SubmissionScreen />} />
        <Route path="/results" element={<ResultsScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
      </Routes>
    </Router>
  )
}

export default App