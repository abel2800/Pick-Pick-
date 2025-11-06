'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CustomerDashboard() {
  const [user, setUser] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState('');
  const [rideType, setRideType] = useState('standard');
  const [isRequestingRide, setIsRequestingRide] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Welcome, {user.firstName}!</h1>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              router.push('/auth/login');
            }}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

        {!activeRide ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <h2 className="text-2xl font-bold mb-6 text-center">Book a Ride</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Current Location</label>
                  <div className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg">
                    {currentLocation ? 'Location detected' : 'Getting your location...'}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Destination</label>
                  <input
                    type="text"
                    placeholder="Where do you want to go?"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Ride Type</label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'standard', name: 'Standard', price: '50 ETB' },
                      { id: 'executive', name: 'Executive', price: '80 ETB' },
                      { id: 'motorcycle', name: 'Motorcycle', price: '30 ETB' }
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setRideType(type.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          rideType === type.id
                            ? 'border-blue-500 bg-blue-500/20'
                            : 'border-white/20 hover:border-white/40'
                        }`}
                      >
                        <div className="font-semibold">{type.name}</div>
                        <div className="text-sm text-gray-300">{type.price}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={requestRide}
                  disabled={isRequestingRide || !currentLocation || !destination}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isRequestingRide ? 'Finding Driver...' : 'Request Ride'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <h2 className="text-2xl font-bold mb-6 text-center">Ride in Progress</h2>
              <div className="text-center">
                <div className="text-6xl mb-4">🚗</div>
                <p className="text-xl mb-2">Driver: {activeRide.driver?.name || 'Finding driver...'}</p>
                <p className="text-gray-300 mb-4">Vehicle: {activeRide.vehicle?.type || 'N/A'}</p>
                <p className="text-lg">Status: {activeRide.status}</p>
                <div className="mt-6">
                  <button
                    onClick={() => setActiveRide(null)}
                    className="bg-red-500 hover:bg-red-600 px-6 py-2 rounded-lg"
                  >
                    Cancel Ride
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
