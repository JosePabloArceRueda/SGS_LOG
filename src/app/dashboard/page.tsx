'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import RouteForm from '@/components/RouteForm';
import RoutesList from '@/components/RoutesList';
import { RouteData, saveRouteToStorage, getRoutesFromStorage, deleteRouteFromStorage } from '@/lib/utils';

export default function DashboardPage() {
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, logout, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadRoutes();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadRoutes = () => {
    try {
      const savedRoutes = getRoutesFromStorage();
      setRoutes(savedRoutes);
      setError(null);
    } catch (error) {
      console.error('Error cargando rutas:', error);
      setError('Error al cargar las rutas guardadas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRouteAdd = (newRoute: RouteData) => {
    try {
      saveRouteToStorage(newRoute);
      setRoutes(prev => [...prev, newRoute]);
      setError(null);
    } catch (error) {
      console.error('Error guardando ruta:', error);
      setError('Error al guardar la ruta. Inténtalo de nuevo.');
    }
  };

  const handleRouteDelete = (routeId: string) => {
    try {
      deleteRouteFromStorage(routeId);
      setRoutes(prev => prev.filter(route => route.id !== routeId));
      setError(null);
    } catch (error) {
      console.error('Error eliminando ruta:', error);
      setError('Error al eliminar la ruta. Inténtalo de nuevo.');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // El useEffect redirigirá al login
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Sistema de Gestión de Rutas
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Bienvenido, <span className="font-medium">{user?.name}</span>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard de Emisiones CO₂
          </h2>
          <p className="text-gray-600">
            Gestiona tus rutas de transporte y calcula automáticamente las emisiones de dióxido de carbono.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Route Form - Left Column */}
          <div className="lg:col-span-1">
            <RouteForm onRouteAdd={handleRouteAdd} />
          </div>

          {/* Routes List - Right Column */}
          <div className="lg:col-span-2">
            <RoutesList 
              routes={routes} 
              onRouteDelete={handleRouteDelete}
            />
          </div>
        </div>

        {/* Information Section */}
        <div className="mt-12 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Información sobre el Cálculo de Emisiones
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">
                Factores de Emisión Utilizados:
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>Gasolina:</strong> 2.31 kg CO₂/L</li>
                <li>• <strong>Diesel:</strong> 2.68 kg CO₂/L</li>
                <li>• <strong>Electricidad:</strong> 0.5 kg CO₂/kWh</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">
                Fórmulas de Cálculo:
              </h4>
              <div className="text-sm text-gray-600 space-y-2">
                <div className="bg-gray-50 p-2 rounded">
                  <strong>Combustión:</strong> Consumo × Factor de emisión
                </div>
                <div className="bg-gray-50 p-2 rounded">
                  <strong>Eléctrico:</strong> Consumo × 0.5 kg CO₂/kWh
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <strong>Por ton-km:</strong> Emisiones ÷ (Carga × Distancia)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {routes.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
              <div className="text-2xl font-bold text-blue-600">{routes.length}</div>
              <div className="text-sm text-gray-600">Rutas Registradas</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
              <div className="text-2xl font-bold text-green-600">
                {routes.reduce((sum, route) => sum + route.distancia, 0).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">km Totales</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
              <div className="text-2xl font-bold text-purple-600">
                {routes.reduce((sum, route) => sum + route.cargaTransportada, 0).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Toneladas Transportadas</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
              <div className="text-2xl font-bold text-orange-600">
                {routes.filter(route => route.tipoTransporte === 'electrico').length}
              </div>
              <div className="text-sm text-gray-600">Rutas Eléctricas</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
