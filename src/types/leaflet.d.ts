declare module 'leaflet' {
  export type Map = any;
  export type Marker = any;
  export type LayerGroup = any;
  export type LatLngExpression = [number, number] | { lat: number; lng: number };
  export type LatLngBoundsExpression = any;
  export type DivIcon = any;

  export function map(element: HTMLElement | string, options?: any): Map;
  export function tileLayer(urlTemplate: string, options?: any): any;
  export function marker(latlng: LatLngExpression, options?: any): Marker;
  export function layerGroup(layers?: any[]): LayerGroup;
  export function latLngBounds(latLngs: LatLngExpression[] | any, options?: any): LatLngBoundsExpression;
  export function divIcon(options?: any): DivIcon;

  const _default: any;
  export default _default;
}
