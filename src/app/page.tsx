'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Sistema de Gestión de Rutas
              </h1>
            </div>
            <div className="flex space-x-4">
              <Button 
                variant="outline" 
                onClick={() => router.push('/login')}
              >
                Iniciar Sesión
              </Button>
              <Button 
                onClick={() => router.push('/register')}
              >
                Registrarse
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Calcula y Gestiona las Emisiones de CO₂ de tus Rutas de Transporte
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Herramienta profesional para el cálculo automático de emisiones de dióxido de carbono 
            en rutas de transporte, optimizando el impacto ambiental de tu logística.
          </p>
          <div className="flex justify-center space-x-4">
            <Button 
              size="lg" 
              onClick={() => router.push('/register')}
              className="px-8 py-3"
            >
              Comenzar Ahora
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => router.push('/login')}
              className="px-8 py-3"
            >
              Ya tengo cuenta
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">
                Cálculo Automático
              </CardTitle>
              <CardDescription>
                Calcula automáticamente las emisiones de CO₂ basado en tipo de vehículo, 
                combustible y distancia recorrida.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                <p>• Vehículos de combustión</p>
                <p>• Vehículos eléctricos</p>
                <p>• Factores de emisión estándar</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">
                Gestión de Rutas
              </CardTitle>
              <CardDescription>
                Registra y administra todas tus rutas de transporte con información 
                detallada de origen, destino y carga.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                <p>• Registro de rutas</p>
                <p>• Historial completo</p>
                <p>• Comparación de emisiones</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900">
                Interfaz Intuitiva
              </CardTitle>
              <CardDescription>
                Diseñada para personal no técnico, con formularios simples 
                y visualización clara de resultados.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                <p>• Fácil de usar</p>
                <p>• Validación automática</p>
                <p>• Resultados claros</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calculation Info */}
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Fórmulas de Cálculo
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Vehículos de Combustión
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-mono text-sm text-gray-700 mb-2">
                  Emisiones = Combustible (L) × Factor de emisión (kg CO₂/L)
                </p>
                <div className="text-sm text-gray-600">
                  <p>• Gasolina: 2.31 kg CO₂/L</p>
                  <p>• Diesel: 2.68 kg CO₂/L</p>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Vehículos Eléctricos
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-mono text-sm text-gray-700 mb-2">
                  Emisiones = Consumo (kWh) × Factor red eléctrica (kg CO₂/kWh)
                </p>
                <div className="text-sm text-gray-600">
                  <p>• Factor red eléctrica: 0.5 kg CO₂/kWh</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="font-mono text-sm text-blue-800">
                Emisiones por ton-km = Emisiones totales ÷ (Carga transportada × Distancia)
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>© 2024 Sistema de Gestión de Rutas - Prototipo para cálculo de emisiones CO₂</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
