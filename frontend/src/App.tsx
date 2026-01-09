import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Keywords from './pages/Keywords'
import Sites from './pages/Sites'
import Tickets from './pages/Tickets'
import Matches from './pages/Matches'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/keywords" element={<Keywords />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/matches" element={<Matches />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App



