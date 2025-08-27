'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RouteData, calculateEmissions, EmissionResult } from '@/lib/utils';

interface RoutesListProps {
  routes: RouteData[];
  onRouteDelete: (routeId: string) => void;
}

interface RouteWithEmissions extends RouteData {
  emissions: EmissionResult;
}

export default function RoutesList({ routes, onRouteDelete }: RoutesListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Calcular emisiones para todas las rutas y ordenar por menor impacto ambiental
  const routesWithEmissions: RouteWithEmissions[] = routes
    .map(route => {
      try {
        const emissions = calculateEmissions(route);
        return { ...route, emissions };
      } catch (error) {
        console.error('Error calculando emisiones para ruta:', route.id, error);
        return {
          ...route,
          emissions: { emisionesTotales: 0, emisionesPorTonKm: 0 }
        };
      }
    })
    .sort((a, b) => a.emissions.emisionesPorTonKm - b.emissions.emisionesPorTonKm);

  const handleDelete = async (routeId: string) => {
    setDeletingId(routeId);
    try {
      onRouteDelete(routeId);
    } catch (error) {
      console.error('Error eliminando ruta:', error);
    }
    setDeletingId(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransportTypeLabel = (type: 'combustion' | 'electrico') => {
    return type === 'combustion' ? 'Combustión' : 'Eléctrico';
  };

  const getFuelTypeLabel = (type?: 'gasolina' | 'diesel') => {
    if (!type) return '';
    return type === 'gasolina' ? 'Gasolina' : 'Diesel';
  };

  const getEmissionsBadgeVariant = (emisionesPorTonKm: number) => {
    if (emisionesPorTonKm <= 0.1) return 'default'; // Verde (bajo impacto)
    if (emisionesPorTonKm <= 0.3) return 'secondary'; // Amarillo (medio impacto)
    return 'destructive'; // Rojo (alto impacto)
  };

  // Función para determinar si una ubicación viene del mapa (contiene coordenadas)
  const isMapLocation = (location: string): boolean => {
    return location.includes('Lat:') && location.includes('Lng:');
  };

  // Función para extraer coordenadas de una ubicación
  const extractCoordinates = (location: string): { lat: number, lng: number } | null => {
    if (!isMapLocation(location)) return null;
    
    try {
      const latMatch = location.match(/Lat: (-?\d+\.\d+)/);
      const lngMatch = location.match(/Lng: (-?\d+\.\d+)/);
      
      if (latMatch && lngMatch) {
        return {
          lat: parseFloat(latMatch[1]),
          lng: parseFloat(lngMatch[1])
        };
      }
    } catch (error) {
      console.error('Error extrayendo coordenadas:', error);
    }
    
    return null;
  };

  if (routes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Rutas Registradas</CardTitle>
          <CardDescription>
            Aquí aparecerán las rutas que agregues con sus emisiones calculadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay rutas registradas
            </h3>
            <p className="text-gray-500">
              Agrega tu primera ruta usando el formulario de arriba para comenzar a calcular emisiones de CO₂.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rutas Registradas ({routes.length})</CardTitle>
          <CardDescription>
            Rutas ordenadas por menor impacto ambiental (emisiones por ton-km)
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Resumen de emisiones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumen de Emisiones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {routesWithEmissions.reduce((sum, route) => sum + route.emissions.emisionesTotales, 0).toFixed(2)}
              </div>
              <div className="text-sm text-blue-800">kg CO₂ Total</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {routesWithEmissions.length > 0 
                  ? (routesWithEmissions.reduce((sum, route) => sum + route.emissions.emisionesPorTonKm, 0) / routesWithEmissions.length).toFixed(3)
                  : '0.000'
                }
              </div>
              <div className="text-sm text-green-800">kg CO₂/ton-km Promedio</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {routesWithEmissions.reduce((sum, route) => sum + route.distancia, 0).toFixed(1)}
              </div>
              <div className="text-sm text-purple-800">km Total</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de rutas */}
      <div className="space-y-4">
        {routesWithEmissions.map((route, index) => {
          const origenCoords = extractCoordinates(route.origen);
          const destinoCoords = extractCoordinates(route.destino);
          
          return (
            <Card key={route.id} className="relative">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {index === 0 && (
                        <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">
                          Menor Impacto
                        </Badge>
                      )}
                      {route.origen} → {route.destino}
                    </CardTitle>
                    <CardDescription>
                      Registrada el {formatDate(route.fechaCreacion)}
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(route.id)}
                    disabled={deletingId === route.id}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {deletingId === route.id ? 'Eliminando...' : 'Eliminar'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Información de ubicación con coordenadas */}
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-700 mb-2">Ubicaciones:</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-green-600 font-medium">Origen:</span>
                        {origenCoords && (
                          <Badge variant="outline" className="text-xs">
                            Mapa
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm">{route.origen}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-red-600 font-medium">Destino:</span>
                        {destinoCoords && (
                          <Badge variant="outline" className="text-xs">
                            Mapa
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm">{route.destino}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Transporte</div>
                    <div className="flex items-center gap-2">
                      <span>{getTransportTypeLabel(route.tipoTransporte)}</span>
                      {route.tipoCombustible && (
                        <Badge variant="outline" className="text-xs">
                          {getFuelTypeLabel(route.tipoCombustible)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700">Distancia</div>
                    <div>{route.distancia} km</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700">Consumo</div>
                    <div>
                      {route.consumo} {route.tipoTransporte === 'electrico' ? 'kWh' : 'L'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700">Carga</div>
                    <div>{route.cargaTransportada} ton</div>
                  </div>
                </div>

                {/* Emisiones calculadas */}
                <div className="border-t pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Emisiones Totales:</span>
                      <span className="text-lg font-bold text-gray-900">
                        {route.emissions.emisionesTotales} kg CO₂
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">Emisiones por ton-km:</span>
                      <Badge variant={getEmissionsBadgeVariant(route.emissions.emisionesPorTonKm)}>
                        {route.emissions.emisionesPorTonKm} kg CO₂/ton-km
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Información adicional */}
      <Alert>
        <AlertDescription>
          <strong>Nota:</strong> Las rutas están ordenadas por menor impacto ambiental basado en las emisiones por tonelada-kilómetro. 
          Esto te ayuda a identificar las rutas más eficientes desde el punto de vista medioambiental.
          {routes.some(route => extractCoordinates(route.origen) || extractCoordinates(route.destino)) && (
            <span className="block mt-2">
              <Badge variant="outline" className="mr-1">Mapa</Badge> 
              indica que la ubicación fue seleccionada desde el mapa interactivo.
            </span>
          )}
        </AlertDescription>
      </Alert>
    </div>
  );
}