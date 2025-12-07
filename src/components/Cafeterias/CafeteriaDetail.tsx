import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Cafeteria, Product } from '../../types';
import { ArrowLeft, MapPin, MessageSquare, Package } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ProductCard from './ProductCard';
import ProductForm from './ProductForm';

interface CafeteriaDetailProps {
  cafeteria: Cafeteria;
  onBack: () => void;
  onShowComplaints: (cafeteria: Cafeteria) => void;
}

export default function CafeteriaDetail({ cafeteria, onBack, onShowComplaints }: CafeteriaDetailProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    loadProducts();
  }, [cafeteria.id]);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('cafeteria_id', cafeteria.id)
        .order('name');

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error al eliminar el producto');
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleProductSaved = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    loadProducts();
  };

  const availableProducts = products.filter((p) => p.available);
  const unavailableProducts = products.filter((p) => !p.available);

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center text-orange-600 hover:text-orange-700 font-semibold mb-6 transition"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Volver a Cafeterías
      </button>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        <div className="h-64 overflow-hidden bg-gray-200">
          {cafeteria.image_url ? (
            <img
              src={cafeteria.image_url}
              alt={cafeteria.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-24 h-24 text-gray-400" />
            </div>
          )}
        </div>
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{cafeteria.name}</h1>
          <p className="text-gray-600 mb-4">{cafeteria.description}</p>
          <div className="flex items-center text-gray-500 mb-6">
            <MapPin className="w-5 h-5 mr-2" />
            <span>{cafeteria.location}</span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => onShowComplaints(cafeteria)}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              Quejas y Sugerencias
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setShowProductForm(true);
                }}
                className="flex items-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                Agregar Producto
              </button>
            )}
          </div>
        </div>
      </div>

      {showProductForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <ProductForm
              cafeteriaId={cafeteria.id}
              product={editingProduct}
              onClose={() => {
                setShowProductForm(false);
                setEditingProduct(null);
              }}
              onSaved={handleProductSaved}
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
        </div>
      ) : (
        <div>
          {availableProducts.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Productos Disponibles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isAdmin={isAdmin}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                  />
                ))}
              </div>
            </div>
          )}

          {unavailableProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-400 mb-6">No Disponibles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60">
                {unavailableProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isAdmin={isAdmin}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                  />
                ))}
              </div>
            </div>
          )}

          {products.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No hay productos en esta cafetería</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
