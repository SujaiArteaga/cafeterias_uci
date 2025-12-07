import { useAuth } from '../../contexts/AuthContext';
import { Coffee, LogOut, Shield, User } from 'lucide-react';

export default function Header() {
  const { userProfile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Coffee className="w-8 h-8 text-orange-600 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">Cafeterías UCI</h1>
              <p className="text-xs text-gray-600">Universidad de las Ciencias Informáticas</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                {userProfile.role === 'admin' ? (
                  <Shield className="w-5 h-5 text-orange-600" />
                ) : (
                  <User className="w-5 h-5 text-gray-600" />
                )}
                <div className="text-sm">
                  <p className="font-semibold text-gray-900">{userProfile.email}</p>
                  <p className="text-xs text-gray-600">
                    {userProfile.role === 'admin' ? 'Administrador' : 'Usuario'}
                  </p>
                </div>
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
