import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import LprMarksPage from './pages/LprMarksPage';
import PaperClassPage from './pages/PaperClassPage';
import AdminPage from './pages/AdminPage';

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lpr-marks" element={<LprMarksPage />} />
          <Route path="/paper-class" element={<PaperClassPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
