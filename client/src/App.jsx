import { BrowserRouter, Routes, Route } from 'react-router';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import TimelinePage from './pages/TimeLinePage';
import './pages/style/App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;