'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RideRequestPage() {
  const [user, setUser] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState('');
  const [rideType, setRideType] = useState('standard');
  const [isRequestingRide, setIsRequestingRide] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [estimatedFare, setEstimatedFare] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      router.push('/auth/login');
    }

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, [router]);

  const calculateFare = async () => {
    if (!currentLocation || !destination) return;

    try {
      const response = await fetch('http://localhost:3001/api/fare/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          pickupLocation: currentLocation,
          destination: destination,
          rideType: rideType
        })
      });

      if (response.ok) {
        const data = await response.json();
        setEstimatedFare(data.fare);
      }
    } catch (error) {
      console.error('Error calculating fare:', error);
    }
  };

  useEffect(() => {
    if (currentLocation && destination) {
      calculateFare();
    }
  }, [currentLocation, destination, rideType]);

  const requestRide = async () => {
    if (!currentLocation || !destination) {
      alert('Please enter your destination');
      return;
    }

    setIsRequestingRide(true);
    try {
      const response = await fetch('http://localhost:3001/api/rides', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          pickupLocation: currentLocation,
          destination: destination,
          rideType: rideType
        })
      });

      if (response.ok) {
        const ride = await response.json();
        setActiveRide(ride);
        // Listen for driver updates via WebSocket
      } else {
        alert('Failed to request ride');
      }
    } catch (error) {
      console.error('Error requesting ride:', error);
      alert('Network error');
    } finally {
      setIsRequestingRide(false);
    }
  };

  if (!user) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Loading...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <h1 className="text-3xl font-bold mb-8 text-center">Book a Ride</h1>
            
            <div className="space-y-6">
              {/* Current Location */}
              <div>
                <label className="block text-sm font-medium mb-2">Current Location</label>
                <div className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg flex items-center">
                  <span className="text-green-400 mr-2">📍</span>
                  {currentLocation ? 'Location detected' : 'Getting your location...'}
                </div>
              </div>

              {/* Destination */}
              <div>
                <label className="block text-sm font-medium mb-2">Where to?</label>
                <input
                  type="text"
                  placeholder="Enter destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Ride Type Selection */}
              <div>
                <label className="block text-sm font-medium mb-4">Choose your ride</label>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { 
                      id: 'standard', 
                      name: 'Standard', 
                      description: 'Comfortable ride for everyday trips',
                      price: '50 ETB base',
                      icon: '🚗'
                    },
                    { 
                      id: 'executive', 
                      name: 'Executive', 
                      description: 'Premium ride with luxury vehicles',
                      price: '80 ETB base',
                      icon: '🚙'
                    },
                    { 
                      id: 'motorcycle', 
                      name: 'Motorcycle', 
                      description: 'Fast and affordable for short trips',
                      price: '30 ETB base',
                      icon: '🏍️'
                    }
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setRideType(type.id)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        rideType === type.id
                          ? 'border-blue-500 bg-blue-500/20'
                          : 'border-white/20 hover:border-white/40'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <span className="text-2xl">{type.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-lg">{type.name}</div>
                          <div className="text-sm text-gray-300">{type.description}</div>
                          <div className="text-sm text-blue-400 mt-1">{type.price}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Estimated Fare */}
              {estimatedFare > 0 && (
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Estimated Fare</span>
                    <span className="text-2xl font-bold">{estimatedFare} ETB</span>
                  </div>
                </div>
              )}

              {/* Request Ride Button */}
              <button
                onClick={requestRide}
                disabled={isRequestingRide || !currentLocation || !destination}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50 text-lg"
              >
                {isRequestingRide ? 'Finding Driver...' : 'Request Ride'}
              </button>

              {/* Active Ride Status */}
              {activeRide && (
                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-6 text-center">
                  <div className="text-4xl mb-4">🚗</div>
                  <h3 className="text-xl font-bold mb-2">Ride Requested!</h3>
                  <p className="text-gray-300 mb-4">Looking for nearby drivers...</p>
                  <div className="text-sm text-gray-300">
                    Driver: {activeRide.driver?.name || 'Finding driver...'}
                  </div>
                  <div className="text-sm text-gray-300">
                    Vehicle: {activeRide.vehicle?.type || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-300">
                    Status: {activeRide.status}
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => setActiveRide(null)}
                      className="bg-red-500 hover:bg-red-600 px-6 py-2 rounded-lg"
                    >
                      Cancel Ride
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
