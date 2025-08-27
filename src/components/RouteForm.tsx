'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RouteData } from '@/lib/utils';
import dynamic from 'next/dynamic';

// Importación dinámica del componente del mapa para evitar problemas de SSR
const RouteMap = dynamic(() => import('@/components/RouteMap'), {
  ssr: false,
  loading: () => (
    <div className="h-96 w-full rounded-md bg-gray-100 flex items-center justify-center">
      <p className="text-gray-500">Cargando mapa...</p>
    </div>
  )
});

interface RouteFormProps {
  onRouteAdd: (route: RouteData) => void;
}

interface Location {
  lat: number;
  lng: number;
  name?: string;
}

export default function RouteForm({ onRouteAdd }: RouteFormProps) {
  const [formData, setFormData] = useState({
    origen: '',
    destino: '',
    tipoTransporte: '' as 'combustion' | 'electrico' | '',
    distancia: '',
    consumo: '',
    tipoCombustible: '' as 'gasolina' | 'diesel' | '',
    cargaTransportada: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [origin, setOrigin] = useState<Location | undefined>();
  const [destination, setDestination] = useState<Location | undefined>();
  const [mapDistance, setMapDistance] = useState<number>(0);
  const [useMapForDistance, setUseMapForDistance] = useState(false);

  // Actualizar campos de origen y destino cuando se seleccionen en el mapa
  useEffect(() => {
    if (origin) {
      setFormData(prev => ({ ...prev, origen: `Lat: ${origin.lat.toFixed(4)}, Lng: ${origin.lng.toFixed(4)}` }));
    }
  }, [origin]);

  useEffect(() => {
    if (destination) {
      setFormData(prev => ({ ...prev, destino: `Lat: ${destination.lat.toFixed(4)}, Lng: ${destination.lng.toFixed(4)}` }));
    }
  }, [destination]);

  // Actualizar distancia cuando se calcule desde el mapa
  useEffect(() => {
    if (useMapForDistance && mapDistance > 0) {
      setFormData(prev => ({ ...prev, distancia: mapDistance.toFixed(2) }));
    }
  }, [mapDistance, useMapForDistance]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.origen.trim()) {
      newErrors.origen = 'El origen es requerido';
    }

    if (!formData.destino.trim()) {
      newErrors.destino = 'El destino es requerido';
    }

    if (!formData.tipoTransporte) {
      newErrors.tipoTransporte = 'El tipo de transporte es requerido';
    }

    const distancia = parseFloat(formData.distancia);
    if (!formData.distancia || isNaN(distancia) || distancia <= 0) {
      newErrors.distancia = 'La distancia debe ser un número mayor a 0';
    }

    const consumo = parseFloat(formData.consumo);
    if (!formData.consumo || isNaN(consumo) || consumo <= 0) {
      newErrors.consumo = 'El consumo debe ser un número mayor a 0';
    }

    if (formData.tipoTransporte === 'combustion' && !formData.tipoCombustible) {
      newErrors.tipoCombustible = 'El tipo de combustible es requerido para vehículos de combustión';
    }

    const carga = parseFloat(formData.cargaTransportada);
    if (!formData.cargaTransportada || isNaN(carga) || carga <= 0) {
      newErrors.cargaTransportada = 'La carga transportada debe ser un número mayor a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    try {
      const route: RouteData = {
        id: Date.now().toString(),
        origen: formData.origen.trim(),
        destino: formData.destino.trim(),
        tipoTransporte: formData.tipoTransporte as 'combustion' | 'electrico',
        distancia: parseFloat(formData.distancia),
        consumo: parseFloat(formData.consumo),
        tipoCombustible: formData.tipoTransporte === 'combustion' ? (formData.tipoCombustible as 'gasolina' | 'diesel') : undefined,
        cargaTransportada: parseFloat(formData.cargaTransportada),
        fechaCreacion: new Date().toISOString(),
      };

      onRouteAdd(route);

      // Limpiar formulario
      setFormData({
        origen: '',
        destino: '',
        tipoTransporte: '',
        distancia: '',
        consumo: '',
        tipoCombustible: '',
        cargaTransportada: '',
      });
      setOrigin(undefined);
      setDestination(undefined);
      setMapDistance(0);
      setUseMapForDistance(false);
      setErrors({});
    } catch (error) {
      console.error('Error al agregar ruta:', error);
      setErrors({ general: 'Error al agregar la ruta. Inténtalo de nuevo.' });
    }

    setIsSubmitting(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Si se modifica manualmente la distancia, desactivar el uso del mapa
    if (field === 'distancia') {
      setUseMapForDistance(false);
    }
  };

  const handleOriginSelect = (location: Location) => {
    setOrigin(location);
    setErrors(prev => ({ ...prev, origen: '' }));
  };

  const handleDestinationSelect = (location: Location) => {
    setDestination(location);
    setErrors(prev => ({ ...prev, destino: '' }));
  };

  const handleDistanceCalculate = (calculatedDistance: number) => {
    setMapDistance(calculatedDistance);
    setUseMapForDistance(true);
    setErrors(prev => ({ ...prev, distancia: '' }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agregar Nueva Ruta</CardTitle>
        <CardDescription>
          Completa la información de la ruta para calcular las emisiones de CO₂
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && (
            <Alert variant="destructive">
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          {/* Mapa para seleccionar origen y destino */}
          <div className="space-y-2">
            <Label>Seleccionar Ruta en el Mapa</Label>
            <RouteMap
              onOriginSelect={handleOriginSelect}
              onDestinationSelect={handleDestinationSelect}
              onDistanceCalculate={handleDistanceCalculate}
              origin={origin}
              destination={destination}
            />
            <p className="text-sm text-gray-500">
              Haz clic en el mapa para seleccionar primero el origen y luego el destino
            </p>
          </div>

          {/* Origen y Destino */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="origen">Origen *</Label>
              <Input
                id="origen"
                type="text"
                placeholder="Selecciona en el mapa o escribe manualmente"
                value={formData.origen}
                onChange={(e) => handleInputChange('origen', e.target.value)}
                disabled={isSubmitting}
                className={errors.origen ? 'border-red-500' : ''}
              />
              {errors.origen && (
                <p className="text-sm text-red-600">{errors.origen}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="destino">Destino *</Label>
              <Input
                id="destino"
                type="text"
                placeholder="Selecciona en el mapa o escribe manualmente"
                value={formData.destino}
                onChange={(e) => handleInputChange('destino', e.target.value)}
                disabled={isSubmitting}
                className={errors.destino ? 'border-red-500' : ''}
              />
              {errors.destino && (
                <p className="text-sm text-red-600">{errors.destino}</p>
              )}
            </div>
          </div>

          {/* Tipo de Transporte */}
          <div className="space-y-2">
            <Label htmlFor="tipoTransporte">Tipo de Transporte *</Label>
            <Select
              value={formData.tipoTransporte}
              onValueChange={(value) => {
                handleInputChange('tipoTransporte', value);
                // Limpiar tipo de combustible si cambia a eléctrico
                if (value === 'electrico') {
                  handleInputChange('tipoCombustible', '');
                }
              }}
              disabled={isSubmitting}
            >
              <SelectTrigger className={errors.tipoTransporte ? 'border-red-500' : ''}>
                <SelectValue placeholder="Selecciona el tipo de transporte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="combustion">Vehículo de Combustión</SelectItem>
                <SelectItem value="electrico">Vehículo Eléctrico</SelectItem>
              </SelectContent>
            </Select>
            {errors.tipoTransporte && (
              <p className="text-sm text-red-600">{errors.tipoTransporte}</p>
            )}
          </div>

          {/* Distancia y Consumo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="distancia">Distancia (km) *</Label>
              <Input
                id="distancia"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Ej: 150.5"
                value={formData.distancia}
                onChange={(e) => handleInputChange('distancia', e.target.value)}
                disabled={isSubmitting || useMapForDistance}
                className={errors.distancia ? 'border-red-500' : ''}
              />
              {useMapForDistance && mapDistance > 0 && (
                <p className="text-sm text-green-600">
                  Distancia calculada automáticamente desde el mapa
                </p>
              )}
              {errors.distancia && (
                <p className="text-sm text-red-600">{errors.distancia}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="consumo">
                {formData.tipoTransporte === 'electrico' ? 'Consumo (kWh) *' : 'Consumo (L) *'}
              </Label>
              <Input
                id="consumo"
                type="number"
                step="0.1"
                min="0.1"
                placeholder={formData.tipoTransporte === 'electrico' ? 'Ej: 45.2' : 'Ej: 12.5'}
                value={formData.consumo}
                onChange={(e) => handleInputChange('consumo', e.target.value)}
                disabled={isSubmitting}
                className={errors.consumo ? 'border-red-500' : ''}
              />
              {errors.consumo && (
                <p className="text-sm text-red-600">{errors.consumo}</p>
              )}
            </div>
          </div>

          {/* Tipo de Combustible (solo para vehículos de combustión) */}
          {formData.tipoTransporte === 'combustion' && (
            <div className="space-y-2">
              <Label htmlFor="tipoCombustible">Tipo de Combustible *</Label>
              <Select
                value={formData.tipoCombustible}
                onValueChange={(value) => handleInputChange('tipoCombustible', value)}
                disabled={isSubmitting}
              >
                <SelectTrigger className={errors.tipoCombustible ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Selecciona el tipo de combustible" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gasolina">Gasolina</SelectItem>
                  <SelectItem value="diesel">Diesel</SelectItem>
                </SelectContent>
              </Select>
              {errors.tipoCombustible && (
                <p className="text-sm text-red-600">{errors.tipoCombustible}</p>
              )}
            </div>
          )}

          {/* Carga Transportada */}
          <div className="space-y-2">
            <Label htmlFor="cargaTransportada">Carga Transportada (toneladas) *</Label>
            <Input
              id="cargaTransportada"
              type="number"
              step="0.1"
              min="0.1"
              placeholder="Ej: 2.5"
              value={formData.cargaTransportada}
              onChange={(e) => handleInputChange('cargaTransportada', e.target.value)}
              disabled={isSubmitting}
              className={errors.cargaTransportada ? 'border-red-500' : ''}
            />
            {errors.cargaTransportada && (
              <p className="text-sm text-red-600">{errors.cargaTransportada}</p>
            )}
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Calculando emisiones...
              </>
            ) : (
              'Calcular y Agregar Ruta'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}