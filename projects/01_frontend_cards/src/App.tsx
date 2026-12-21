import { Navigate, Route, Routes } from 'react-router';
import LandingPage from './pages/LandingPage';
import NotFoundPage from './pages/NotFoundPage';
import TrainerPage from './pages/TrainerPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/trainer" element={<Navigate to="/trainer/all" replace />} />
      <Route path="/trainer/:deckId" element={<TrainerPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
