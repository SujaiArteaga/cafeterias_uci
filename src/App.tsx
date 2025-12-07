import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Header from './components/Layout/Header';
import CafeteriaList from './components/Cafeterias/CafeteriaList';
import CafeteriaDetail from './components/Cafeterias/CafeteriaDetail';
import ComplaintForm from './components/Complaints/ComplaintForm';
import { Cafeteria } from './types';

function AppContent() {
  const { user, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);
  const [selectedCafeteria, setSelectedCafeteria] = useState<Cafeteria | null>(null);
  const [showComplaints, setShowComplaints] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return showRegister ? (
      <Register onToggleForm={() => setShowRegister(false)} />
    ) : (
      <Login onToggleForm={() => setShowRegister(true)} />
    );
  }

  const handleSelectCafeteria = (cafeteria: Cafeteria) => {
    setSelectedCafeteria(cafeteria);
    setShowComplaints(false);
  };

  const handleShowComplaints = (cafeteria: Cafeteria) => {
    setShowComplaints(true);
  };

  const handleBack = () => {
    if (showComplaints) {
      setShowComplaints(false);
    } else {
      setSelectedCafeteria(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showComplaints && selectedCafeteria ? (
          <ComplaintForm cafeteria={selectedCafeteria} onBack={handleBack} />
        ) : selectedCafeteria ? (
          <CafeteriaDetail
            cafeteria={selectedCafeteria}
            onBack={handleBack}
            onShowComplaints={handleShowComplaints}
          />
        ) : (
          <>
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Cafeterías de la UCI
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Explora las cafeterías disponibles en la Universidad de las Ciencias Informáticas
                y descubre sus productos
              </p>
            </div>
            <CafeteriaList onSelectCafeteria={handleSelectCafeteria} />
          </>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
