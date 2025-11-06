import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class GoogleMapsService {
  private client: any;

  constructor() {
    // Google Maps client initialization would go here
    // For now, we'll use mock implementations
  }

  async getDistanceAndDuration(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) {
    try {
      // In a real implementation, you'd use the Google Maps Distance Matrix API
      // For this demo, we'll return mock data based on a simple distance calculation

      const distanceKm = this.calculateDistance(
        origin.lat,
        origin.lng,
        destination.lat,
        destination.lng
      );

      // Estimate duration based on distance (assuming average speed of 30 km/h in city)
      const durationSec = Math.round((distanceKm / 30) * 3600);

      return {
        distanceKm,
        durationSec,
      };
    } catch (error) {
      console.error('Error calculating distance:', error);
      throw new BadRequestException('Unable to calculate distance');
    }
  }

  async getDirections(origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) {
    try {
      // In a real implementation, you'd use the Google Maps Directions API
      // For this demo, we'll return a simple polyline

      const distanceKm = this.calculateDistance(
        origin.lat,
        origin.lng,
        destination.lat,
        destination.lng
      );

      // Create a simple straight-line polyline (in production, use proper routing)
      const polyline = this.encodePolyline([
        { lat: origin.lat, lng: origin.lng },
        { lat: destination.lat, lng: destination.lng },
      ]);

      return {
        polyline,
        distanceKm,
        durationSec: Math.round((distanceKm / 30) * 3600),
      };
    } catch (error) {
      console.error('Error getting directions:', error);
      throw new BadRequestException('Unable to get directions');
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    return distance;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private encodePolyline(points: Array<{ lat: number; lng: number }>): string {
    // Simplified polyline encoding - in production, use a proper polyline library
    let encoded = '';
    let prevLat = 0;
    let prevLng = 0;

    for (const point of points) {
      const lat = Math.round(point.lat * 100000);
      const lng = Math.round(point.lng * 100000);

      const dLat = lat - prevLat;
      const dLng = lng - prevLng;

      encoded += this.encodeValue(dLat) + this.encodeValue(dLng);

      prevLat = lat;
      prevLng = lng;
    }

    return encoded;
  }

  private encodeValue(value: number): string {
    value = value < 0 ? ~(value << 1) : value << 1;
    let encoded = '';

    while (value >= 0x20) {
      encoded += String.fromCharCode((0x20 | (value & 0x1f)) + 63);
      value >>= 5;
    }

    encoded += String.fromCharCode(value + 63);
    return encoded;
  }
}
