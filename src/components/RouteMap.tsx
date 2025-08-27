'use client';

import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix para los iconos de marcador en Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Location {
  lat: number;
  lng: number;
  name?: string;
}

interface RouteMapProps {
  onOriginSelect: (location: Location) => void;
  onDestinationSelect: (location: Location) => void;
  onDistanceCalculate: (distance: number) => void;
  origin?: Location;
  destination?: Location;
}

// Componente separado para manejar los clics en el mapa
function MapClickHandler({ 
  onOriginSelect, 
  onDestinationSelect, 
  origin, 
  destination, 
  onDistanceCalculate 
}: any) {
  const [clickCount, setClickCount] = useState(0);
  const [lastOrigin, setLastOrigin] = useState<Location | null>(null);
  const [lastDestination, setLastDestination] = useState<Location | null>(null);

  // Calcular distancia solo cuando ambos puntos cambian
  useEffect(() => {
    if (origin && destination) {
      // Evitar cálculos redundantes
      if (lastOrigin?.lat === origin.lat && lastOrigin?.lng === origin.lng &&
          lastDestination?.lat === destination.lat && lastDestination?.lng === destination.lng) {
        return;
      }
      
      // Cálculo de distancia usando la fórmula de Haversine
      const R = 6371; // Radio de la Tierra en km
      const dLat = (destination.lat - origin.lat) * Math.PI / 180;
      const dLon = (destination.lng - origin.lng) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const calculatedDistance = R * c;
      
      onDistanceCalculate(calculatedDistance);
      setLastOrigin(origin);
      setLastDestination(destination);
    }
  }, [origin, destination, onDistanceCalculate, lastOrigin, lastDestination]);

  useMapEvents({
    click(e) {
      const newLocation = { lat: e.latlng.lat, lng: e.latlng.lng };
      
      if (clickCount % 2 === 0) {
        // Primer clic: origen
        onOriginSelect(newLocation);
      } else {
        // Segundo clic: destino
        onDestinationSelect(newLocation);
      }
      
      setClickCount(prev => prev + 1);
    },
  });

  return null;
}

export default function RouteMap({ 
  onOriginSelect, 
  onDestinationSelect, 
  onDistanceCalculate,
  origin,
  destination 
}: RouteMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Memoizar los callbacks para evitar recrearlos en cada render
  const handleOriginSelect = useCallback((location: Location) => {
    onOriginSelect(location);
  }, [onOriginSelect]);

  const handleDestinationSelect = useCallback((location: Location) => {
    onDestinationSelect(location);
  }, [onDestinationSelect]);

  const handleDistanceCalculate = useCallback((distance: number) => {
    onDistanceCalculate(distance);
  }, [onDistanceCalculate]);

  if (!mounted) {
    return (
      <div className="h-96 w-full rounded-md bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Cargando mapa...</p>
      </div>
    );
  }

  return (
    <div className="h-96 w-full rounded-md overflow-hidden">
      <MapContainer
        center={[40.4168, -3.7038]} // Centro en Madrid, España
        zoom={6}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapClickHandler
          onOriginSelect={handleOriginSelect}
          onDestinationSelect={handleDestinationSelect}
          onDistanceCalculate={handleDistanceCalculate}
          origin={origin}
          destination={destination}
        />
        
        {origin && (
          <Marker position={[origin.lat, origin.lng]}>
            <Popup>Origen</Popup>
          </Marker>
        )}
        
        {destination && (
          <Marker position={[destination.lat, destination.lng]}>
            <Popup>Destino</Popup>
          </Marker>
        )}
      </MapContainer>
      
      {(origin || destination) && (
        <div className="mt-2 p-2 bg-white rounded-md shadow-sm text-sm">
          {origin && <p><strong>Origen:</strong> Lat: {origin.lat.toFixed(4)}, Lng: {origin.lng.toFixed(4)}</p>}
          {destination && <p><strong>Destino:</strong> Lat: {destination.lat.toFixed(4)}, Lng: {destination.lng.toFixed(4)}</p>}
          {origin && destination && (
            <p className="text-green-600 font-medium">
              <strong>Distancia calculada:</strong> {calculateDistance(origin, destination).toFixed(2)} km
            </p>
          )}
        </div>
      )}
      
      <div className="mt-2 text-sm text-gray-500">
        <p>Haz clic en el mapa para seleccionar origen y destino</p>
      </div>
    </div>
  );
}

// Función auxiliar para calcular distancia
function calculateDistance(origin: Location, destination: Location): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (destination.lat - origin.lat) * Math.PI / 180;
  const dLon = (destination.lng - origin.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}