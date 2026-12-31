import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import CreateDrop from './pages/CreateDrop';
import ViewDrop from './pages/ViewDrop';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#fafafa]">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<CreateDrop />} />
            <Route path="/d/:code" element={<ViewDrop />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
