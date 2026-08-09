import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { InterviewSetup } from './pages/InterviewSetup';
import { InterviewRoom } from './pages/InterviewRoom';
import { InterviewResults } from './pages/InterviewResults';

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/interview/setup" element={<InterviewSetup />} />
        <Route path="/interview/:sessionId" element={<InterviewRoom />} />
        <Route path="/interview/:sessionId/results" element={<InterviewResults />} />
      </Routes>
    </Router>
  );
};

export default App;
