import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import DashboardLayout from './components/DashboardLayout';
import Scanner from './pages/Scanner';
import Analytics from './pages/Analytics';
import Education from './pages/Education';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Scanner />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="education" element={<Education />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
