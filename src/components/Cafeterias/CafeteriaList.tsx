import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Cafeteria } from '../../types';
import { Coffee, MapPin, ChevronRight } from 'lucide-react';

interface CafeteriaListProps {
  onSelectCafeteria: (cafeteria: Cafeteria) => void;
}

export default function CafeteriaList({ onSelectCafeteria }: CafeteriaListProps) {
  const [cafeterias, setCafeterias] = useState<Cafeteria[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCafeterias();
  }, []);

  const loadCafeterias = async () => {
    try {
      const { data, error } = await supabase
        .from('cafeterias')
        .select('*')
        .order('name');

      if (error) throw error;
      setCafeterias(data || []);
    } catch (error) {
      console.error('Error loading cafeterias:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cafeterias.map((cafeteria) => (
        <div
          key={cafeteria.id}
          onClick={() => onSelectCafeteria(cafeteria)}
          className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer transform hover:-translate-y-1"
        >
          <div className="h-48 overflow-hidden bg-gray-200">
            {cafeteria.image_url ? (
              <img
                src={cafeteria.image_url}
                alt={cafeteria.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Coffee className="w-16 h-16 text-gray-400" />
              </div>
            )}
          </div>
          <div className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">{cafeteria.name}</h3>
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{cafeteria.description}</p>
            <div className="flex items-center text-gray-500 text-sm mb-4">
              <MapPin className="w-4 h-4 mr-2" />
              <span>{cafeteria.location}</span>
            </div>
            <button className="flex items-center justify-center w-full bg-orange-100 hover:bg-orange-200 text-orange-700 font-semibold py-2 px-4 rounded-lg transition">
              Ver Productos
              <ChevronRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
