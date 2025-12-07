import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Cafeteria, ComplaintSuggestion } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeft, MessageSquare, Lightbulb, AlertCircle } from 'lucide-react';

interface ComplaintFormProps {
  cafeteria: Cafeteria;
  onBack: () => void;
}

export default function ComplaintForm({ cafeteria, onBack }: ComplaintFormProps) {
  const [type, setType] = useState<'complaint' | 'suggestion'>('complaint');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [userComplaints, setUserComplaints] = useState<ComplaintSuggestion[]>([]);
  const { user, userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    loadUserComplaints();
  }, [cafeteria.id, user?.id]);

  const loadUserComplaints = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('complaints_suggestions')
        .select('*')
        .eq('cafeteria_id', cafeteria.id)
        .order('created_at', { ascending: false });

      if (!isAdmin) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setUserComplaints(data || []);
    } catch (error) {
      console.error('Error loading complaints:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const { error } = await supabase
        .from('complaints_suggestions')
        .insert([
          {
            cafeteria_id: cafeteria.id,
            user_id: user!.id,
            type,
            title,
            description,
          },
        ]);

      if (error) throw error;

      setSuccess(true);
      setTitle('');
      setDescription('');
      await loadUserComplaints();
    } catch (err) {
      setError('Error al enviar. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center text-orange-600 hover:text-orange-700 font-semibold mb-6 transition"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Volver a {cafeteria.name}
      </button>

      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quejas y Sugerencias</h1>
        <p className="text-gray-600 mb-6">Para {cafeteria.name}</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              ¡Tu {type === 'complaint' ? 'queja' : 'sugerencia'} ha sido enviada exitosamente!
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Tipo *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType('complaint')}
                className={`flex items-center justify-center py-4 px-6 rounded-lg border-2 transition ${
                  type === 'complaint'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <AlertCircle className="w-5 h-5 mr-2" />
                <span className="font-semibold">Queja</span>
              </button>
              <button
                type="button"
                onClick={() => setType('suggestion')}
                className={`flex items-center justify-center py-4 px-6 rounded-lg border-2 transition ${
                  type === 'suggestion'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <Lightbulb className="w-5 h-5 mr-2" />
                <span className="font-semibold">Sugerencia</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Título *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
              placeholder="Resumen breve"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Descripción *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
              placeholder="Describe tu queja o sugerencia en detalle..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      </div>

      {userComplaints.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {isAdmin ? 'Todas las Quejas y Sugerencias' : 'Mis Quejas y Sugerencias'}
          </h2>
          <div className="space-y-4">
            {userComplaints.map((complaint) => (
              <div
                key={complaint.id}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    {complaint.type === 'complaint' ? (
                      <div className="flex items-center text-red-600">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        <span className="font-semibold">Queja</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-blue-600">
                        <Lightbulb className="w-5 h-5 mr-2" />
                        <span className="font-semibold">Sugerencia</span>
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(complaint.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{complaint.title}</h3>
                <p className="text-gray-600">{complaint.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
