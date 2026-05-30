import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import CoralClassifier from './pages/CoralClassifier'
import FishIdentifier from './pages/FishIdentifier'
import ReefAnalysis from './pages/ReefAnalysis'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/coral-classifier" element={<CoralClassifier />} />
        <Route path="/fish-identifier" element={<FishIdentifier />} />
        <Route path="/reef-analysis" element={<ReefAnalysis />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  )
}