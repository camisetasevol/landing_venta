'use client';

import { useState, useMemo, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TshirtCard from '@/components/TshirtCard';
import ChatWidget from '@/components/ChatWidget';
import remerasData from '@/data/remeras.json';
import categoriasData from '@/data/categorias.json';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTalle, setSelectedTalle] = useState<string | null>(null);
  const [selectedCategoria, setSelectedCategoria] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [categorias, setCategorias] = useState<{ id: number; nombre: string }[]>([]);

  useEffect(() => {
    setCategorias(categoriasData);
  }, []);

  const filteredRemeras = useMemo(() => {
    return remerasData.filter((remera) => {
      const matchesSearch = 
        remera.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remera.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remera.categoria.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTalle = !selectedTalle || remera.talles.includes(selectedTalle);
      
      const matchesCategoria = !selectedCategoria || remera.categoria === selectedCategoria;
      
      const matchesPrice = remera.precio >= priceRange.min && remera.precio <= priceRange.max;
      
      return matchesSearch && matchesTalle && matchesCategoria && matchesPrice;
    });
  }, [searchTerm, selectedTalle, selectedCategoria, priceRange]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedTalle(null);
    setSelectedCategoria(null);
    setPriceRange({ min: 0, max: 100000 });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Camisetas Evol
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Camisetas de fútbol exclusivas para verdaderos fanáticos. Viste la pasión del deporte
          </p>
        </section>

        {/* Filters Section */}
        <section className="mb-8 bg-white rounded-xl p-4 md:p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar por modelo
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Ej: Argentina, Brasil..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Categoria Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría
              </label>
              <select
                value={selectedCategoria || ''}
                onChange={(e) => setSelectedCategoria(e.target.value || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.nombre}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Talle Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por talle
              </label>
              <div className="flex flex-wrap gap-2">
                {['S', 'M', 'L', 'XL'].map((talle) => (
                  <button
                    key={talle}
                    onClick={() => setSelectedTalle(selectedTalle === talle ? null : talle)}
                    className={`px-3 py-2 md:px-4 rounded-lg border-2 transition-all text-sm ${
                      selectedTalle === talle
                        ? 'border-green-600 bg-green-600 text-white'
                        : 'border-gray-300 hover:border-green-600 text-gray-700'
                    }`}
                  >
                    {talle}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="md:col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio máximo: ${priceRange.max.toLocaleString()}
              </label>
              <Input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          {/* Clear Filters */}
          {(searchTerm || selectedTalle || priceRange.max < 100000) && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={clearFilters}
                className="text-gray-600"
              >
                <X className="h-4 w-4 mr-2" />
                Limpiar filtros
              </Button>
            </div>
          )}

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-600">
            {filteredRemeras.length} {filteredRemeras.length === 1 ? 'remera encontrada' : 'remeras encontradas'}
          </div>
        </section>

        {/* Catalog Section */}
        <section id="catalogo" className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">
            Nuestro Catálogo
          </h2>
          {filteredRemeras.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredRemeras.map((remera) => (
                <TshirtCard key={remera.id} remera={remera} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                No se encontraron remeras con los filtros seleccionados
              </p>
              <Button
                onClick={clearFilters}
                variant="outline"
                className="mt-4"
              >
                Limpiar filtros
              </Button>
            </div>
          )}
        </section>
      </main>

      <Footer />
      <ChatWidget />
    </div>
  );
}
