import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { TripProvider } from './context/TripContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollTopDownButtons } from './components/ScrollTopDownButtons';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <TripProvider>
        <div className="min-h-screen flex flex-col bg-[#FFF9EC] text-[#184243]">
          <Navbar />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <Footer />
          <ScrollTopDownButtons />
        </div>
      </TripProvider>
    </BrowserRouter>
  );
}
