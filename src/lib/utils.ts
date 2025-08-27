import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Factores de emisión estándar (kg CO₂)
export const EMISSION_FACTORS = {
  gasolina: 2.31, // kg CO₂/L
  diesel: 2.68,   // kg CO₂/L
  electricidad: 0.5, // kg CO₂/kWh (factor promedio de red eléctrica)
} as const;

export interface RouteData {
  id: string;
  origen: string;
  destino: string;
  tipoTransporte: 'combustion' | 'electrico';
  distancia: number; // km
  consumo: number; // L o kWh
  tipoCombustible?: 'gasolina' | 'diesel';
  cargaTransportada: number; // toneladas
  fechaCreacion: string;
  // Campos opcionales para coordenadas geográficas
  origenCoords?: {
    lat: number;
    lng: number;
  };
  destinoCoords?: {
    lat: number;
    lng: number;
  };
}

export interface EmissionResult {
  emisionesTotales: number; // kg CO₂
  emisionesPorTonKm: number; // kg CO₂/ton-km
}

export function calculateEmissions(route: RouteData): EmissionResult {
  try {
    let emisionesTotales = 0;

    if (route.tipoTransporte === 'combustion') {
      if (!route.tipoCombustible) {
        throw new Error('Tipo de combustible requerido para vehículos de combustión');
      }
      
      const factor = EMISSION_FACTORS[route.tipoCombustible];
      emisionesTotales = route.consumo * factor;
    } else if (route.tipoTransporte === 'electrico') {
      emisionesTotales = route.consumo * EMISSION_FACTORS.electricidad;
    } else {
      throw new Error('Tipo de transporte no válido');
    }

    // Calcular emisiones por ton-km
    const cargaDistancia = route.cargaTransportada * route.distancia;
    
    if (cargaDistancia === 0) {
      throw new Error('La carga transportada y la distancia deben ser mayores a 0');
    }

    const emisionesPorTonKm = emisionesTotales / cargaDistancia;

    return {
      emisionesTotales: Math.round(emisionesTotales * 100) / 100, // Redondear a 2 decimales
      emisionesPorTonKm: Math.round(emisionesPorTonKm * 1000) / 1000, // Redondear a 3 decimales
    };
  } catch (error) {
    console.error('Error calculando emisiones:', error);
    throw error;
  }
}

export function formatEmissions(emissions: EmissionResult): string {
  return `${emissions.emisionesTotales} kg CO₂ (${emissions.emisionesPorTonKm} kg CO₂/ton-km)`;
}

export function saveRouteToStorage(route: RouteData): void {
  try {
    const routes = getRoutesFromStorage();
    routes.push(route);
    localStorage.setItem('routes', JSON.stringify(routes));
  } catch (error) {
    console.error('Error guardando ruta:', error);
    throw new Error('No se pudo guardar la ruta');
  }
}

export function getRoutesFromStorage(): RouteData[] {
  try {
    const routes = localStorage.getItem('routes');
    return routes ? JSON.parse(routes) : [];
  } catch (error) {
    console.error('Error cargando rutas:', error);
    return [];
  }
}

export function deleteRouteFromStorage(routeId: string): void {
  try {
    const routes = getRoutesFromStorage();
    const filteredRoutes = routes.filter(route => route.id !== routeId);
    localStorage.setItem('routes', JSON.stringify(filteredRoutes));
  } catch (error) {
    console.error('Error eliminando ruta:', error);
    throw new Error('No se pudo eliminar la ruta');
  }
}

// Funciones auxiliares para el manejo de coordenadas
export function extractCoordinatesFromText(locationText: string): { lat: number; lng: number } | null {
  if (!locationText) return null;
  
  try {
    const latMatch = locationText.match(/Lat: (-?\d+\.\d+)/);
    const lngMatch = locationText.match(/Lng: (-?\d+\.\d+)/);
    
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
}

export function isMapLocation(locationText: string): boolean {
  return locationText.includes('Lat:') && locationText.includes('Lng:');
}

export function formatCoordinates(lat: number, lng: number): string {
  return `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
}