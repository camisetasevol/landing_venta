'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Save, X, ArrowLeft, LogOut, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Remera } from '@/lib/types';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [remeras, setRemeras] = useState<Remera[]>([]);
  const [editingRemera, setEditingRemera] = useState<Remera | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Remera>>({});
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'remeras' | 'categorias' | 'talles'>('remeras');
  const [categorias, setCategorias] = useState<{ id: number; nombre: string }[]>([]);
  const [talles, setTalles] = useState<{ id: number; nombre: string }[]>([]);
  const [editingCategoria, setEditingCategoria] = useState<{ id: number; nombre: string } | null>(null);
  const [editingTalle, setEditingTalle] = useState<{ id: number; nombre: string } | null>(null);
  const [isCategoriaDialogOpen, setIsCategoriaDialogOpen] = useState(false);
  const [isTalleDialogOpen, setIsTalleDialogOpen] = useState(false);
  const [categoriaFormData, setCategoriaFormData] = useState({ nombre: '' });
  const [talleFormData, setTalleFormData] = useState({ nombre: '' });

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      loadRemeras();
      loadCategorias();
      loadTalles();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.toLowerCase() === 'admin' && password.toLowerCase() === 'adrian1980') {
      setIsAuthenticated(true);
      localStorage.setItem('adminAuth', 'true');
      setLoginError(false);
      loadRemeras();
      loadCategorias();
      loadTalles();
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adminAuth');
    setUsername('');
    setPassword('');
  };

  const loadRemeras = async () => {
    try {
      const response = await fetch('/api/remeras');
      const data = await response.json();
      setRemeras(data);
    } catch (error) {
      console.error('Error loading remeras:', error);
    }
  };

  const loadCategorias = async () => {
    try {
      const response = await fetch('/api/categorias');
      const data = await response.json();
      setCategorias(data);
    } catch (error) {
      console.error('Error loading categorias:', error);
    }
  };

  const loadTalles = async () => {
    try {
      const response = await fetch('/api/talles');
      const data = await response.json();
      setTalles(data);
    } catch (error) {
      console.error('Error loading talles:', error);
    }
  };

  const handleEdit = (remera: Remera) => {
    setEditingRemera(remera);
    setFormData(remera);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingRemera(null);
    setFormData({
      id: Date.now(),
      titulo: '',
      descripcion: '',
      categoria: '',
      imagenes: ['', '', ''],
      talles: talles.map(t => t.nombre),
      precio: 0,
      marketplaceLink: ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta remera?')) return;
    
    try {
      const response = await fetch('/api/remeras', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      
      if (response.ok) {
        loadRemeras();
      }
    } catch (error) {
      console.error('Error deleting remera:', error);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch('/api/remeras', {
        method: editingRemera ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        loadRemeras();
        setIsDialogOpen(false);
      }
    } catch (error) {
      console.error('Error saving remera:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleTalleToggle = (talle: string) => {
    const currentTalles = formData.talles || [];
    const newTalles = currentTalles.includes(talle)
      ? currentTalles.filter(t => t !== talle)
      : [...currentTalles, talle];
    setFormData({ ...formData, talles: newTalles });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (response.ok) {
        const data = await response.json();
        const newImagenes = [...(formData.imagenes || ['', '', ''])];
        newImagenes[index] = data.imageUrl;
        setFormData({ ...formData, imagenes: newImagenes });
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  // Categorías functions
  const handleAddCategoria = () => {
    setEditingCategoria(null);
    setCategoriaFormData({ nombre: '' });
    setIsCategoriaDialogOpen(true);
  };

  const handleEditCategoria = (categoria: { id: number; nombre: string }) => {
    setEditingCategoria(categoria);
    setCategoriaFormData({ nombre: categoria.nombre });
    setIsCategoriaDialogOpen(true);
  };

  const handleSaveCategoria = async () => {
    try {
      const response = await fetch('/api/categorias', {
        method: editingCategoria ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCategoria ? { ...categoriaFormData, id: editingCategoria.id } : categoriaFormData),
      });
      
      if (response.ok) {
        loadCategorias();
        setIsCategoriaDialogOpen(false);
      }
    } catch (error) {
      console.error('Error saving categoria:', error);
    }
  };

  const handleDeleteCategoria = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta categoría?')) return;
    
    try {
      const response = await fetch('/api/categorias', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      
      if (response.ok) {
        loadCategorias();
      }
    } catch (error) {
      console.error('Error deleting categoria:', error);
    }
  };

  // Talles functions
  const handleAddTalle = () => {
    setEditingTalle(null);
    setTalleFormData({ nombre: '' });
    setIsTalleDialogOpen(true);
  };

  const handleEditTalle = (talle: { id: number; nombre: string }) => {
    setEditingTalle(talle);
    setTalleFormData({ nombre: talle.nombre });
    setIsTalleDialogOpen(true);
  };

  const handleSaveTalle = async () => {
    try {
      const response = await fetch('/api/talles', {
        method: editingTalle ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTalle ? { ...talleFormData, id: editingTalle.id } : talleFormData),
      });
      
      if (response.ok) {
        loadTalles();
        setIsTalleDialogOpen(false);
      }
    } catch (error) {
      console.error('Error saving talle:', error);
    }
  };

  const handleDeleteTalle = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este talle?')) return;
    
    try {
      const response = await fetch('/api/talles', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      
      if (response.ok) {
        loadTalles();
      }
    } catch (error) {
      console.error('Error deleting talle:', error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center flex items-center justify-center gap-2">
              <Lock className="h-6 w-6" />
              Acceso Administrativo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Usuario</label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingrese su usuario"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Contraseña</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                />
              </div>
              {loginError && (
                <p className="text-red-500 text-sm">Usuario o contraseña incorrectos</p>
              )}
              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                Ingresar
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => window.location.href = '/'}
              >
                Volver al sitio
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => window.location.href = '/'}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Panel de Administración</h1>
          </div>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b pb-4">
          <Button
            variant={activeTab === 'remeras' ? 'default' : 'outline'}
            onClick={() => setActiveTab('remeras')}
            className={activeTab === 'remeras' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            Camisetas
          </Button>
          <Button
            variant={activeTab === 'categorias' ? 'default' : 'outline'}
            onClick={() => setActiveTab('categorias')}
            className={activeTab === 'categorias' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            Categorías
          </Button>
          <Button
            variant={activeTab === 'talles' ? 'default' : 'outline'}
            onClick={() => setActiveTab('talles')}
            className={activeTab === 'talles' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            Talles
          </Button>
        </div>

        {/* Camisetas Tab */}
        {activeTab === 'remeras' && (
          <>
            <div className="flex justify-end mb-4">
              <Button onClick={handleAdd} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Camiseta
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {remeras.map((remera) => (
            <Card key={remera.id} className="flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2">{remera.titulo}</CardTitle>
                  <Badge className="bg-gradient-to-r from-green-600 to-blue-600 shrink-0">
                    {remera.categoria}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-gray-600 mb-4 line-clamp-2 text-sm">{remera.descripcion}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-green-600">
                    ${remera.precio.toLocaleString()}
                  </span>
                  <div className="flex gap-1">
                    {remera.talles.map((talle) => (
                      <span key={talle} className="px-2 py-1 bg-gray-200 rounded text-xs">
                        {talle}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t">
                  <div className="flex gap-2">
                    <Button
                      size="lg"
                      onClick={() => handleEdit(remera)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <Pencil className="h-5 w-5 mr-2" />
                      Editar
                    </Button>
                    <Button
                      size="lg"
                      variant="destructive"
                      onClick={() => handleDelete(remera.id)}
                      className="px-4"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        </>
        )}

        {/* Categorías Tab */}
        {activeTab === 'categorias' && (
          <>
            <div className="flex justify-end mb-4">
              <Button onClick={handleAddCategoria} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Categoría
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {categorias.map((categoria) => (
                <Card key={categoria.id} className="flex flex-col">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">{categoria.nombre}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="mt-auto pt-4 border-t">
                      <div className="flex gap-2">
                        <Button
                          size="lg"
                          onClick={() => handleEditCategoria(categoria)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Pencil className="h-5 w-5 mr-2" />
                          Editar
                        </Button>
                        <Button
                          size="lg"
                          variant="destructive"
                          onClick={() => handleDeleteCategoria(categoria.id)}
                          className="px-4"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Talles Tab */}
        {activeTab === 'talles' && (
          <>
            <div className="flex justify-end mb-4">
              <Button onClick={handleAddTalle} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Talle
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {talles.map((talle) => (
                <Card key={talle.id} className="flex flex-col">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">{talle.nombre}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="mt-auto pt-4 border-t">
                      <div className="flex gap-2">
                        <Button
                          size="lg"
                          onClick={() => handleEditTalle(talle)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Pencil className="h-5 w-5 mr-2" />
                          Editar
                        </Button>
                        <Button
                          size="lg"
                          variant="destructive"
                          onClick={() => handleDeleteTalle(talle.id)}
                          className="px-4"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl w-[90vw] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRemera ? 'Editar Camiseta' : 'Agregar Camiseta'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Título</label>
                <Input
                  value={formData.titulo || ''}
                  onChange={(e) => handleInputChange('titulo', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Descripción</label>
                <Input
                  value={formData.descripcion || ''}
                  onChange={(e) => handleInputChange('descripcion', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Categoría</label>
                <select
                  value={formData.categoria || ''}
                  onChange={(e) => handleInputChange('categoria', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Seleccionar categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.nombre}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Precio</label>
                <Input
                  type="number"
                  value={formData.precio || 0}
                  onChange={(e) => handleInputChange('precio', parseInt(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Link Marketplace</label>
                <Input
                  value={formData.marketplaceLink || ''}
                  onChange={(e) => handleInputChange('marketplaceLink', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Imágenes</label>
                {formData.imagenes?.map((img, index) => (
                  <div key={index} className="mb-3">
                    <label className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-600 hover:bg-green-50 transition-colors">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-sm text-gray-600">Seleccionar imagen {index + 1}</span>
                      </div>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, index)}
                        className="hidden"
                      />
                    </label>
                    {img && (
                      <div className="flex items-center gap-2 mt-2">
                        <img
                          src={img}
                          alt={`Imagen ${index + 1}`}
                          className="w-20 h-20 object-cover rounded border"
                        />
                        <span className="text-xs text-gray-500">{img}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Talles</label>
                <div className="flex flex-wrap gap-2">
                  {talles.map((talle) => (
                    <button
                      key={talle.id}
                      type="button"
                      onClick={() => handleTalleToggle(talle.nombre)}
                      className={`px-4 py-2 rounded-lg border-2 ${
                        formData.talles?.includes(talle.nombre)
                          ? 'border-green-600 bg-green-600 text-white'
                          : 'border-gray-300'
                      }`}
                    >
                      {talle.nombre}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar
                </Button>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Categoria Dialog */}
        <Dialog open={isCategoriaDialogOpen} onOpenChange={setIsCategoriaDialogOpen}>
          <DialogContent className="max-w-md w-[90vw]">
            <DialogHeader>
              <DialogTitle>
                {editingCategoria ? 'Editar Categoría' : 'Agregar Categoría'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <Input
                  value={categoriaFormData.nombre}
                  onChange={(e) => setCategoriaFormData({ nombre: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSaveCategoria} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar
                </Button>
                <Button variant="outline" onClick={() => setIsCategoriaDialogOpen(false)}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Talle Dialog */}
        <Dialog open={isTalleDialogOpen} onOpenChange={setIsTalleDialogOpen}>
          <DialogContent className="max-w-md w-[90vw]">
            <DialogHeader>
              <DialogTitle>
                {editingTalle ? 'Editar Talle' : 'Agregar Talle'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <Input
                  value={talleFormData.nombre}
                  onChange={(e) => setTalleFormData({ nombre: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSaveTalle} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar
                </Button>
                <Button variant="outline" onClick={() => setIsTalleDialogOpen(false)}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
