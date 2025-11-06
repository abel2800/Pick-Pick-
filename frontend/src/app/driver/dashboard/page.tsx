'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [availableRides, setAvailableRides] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [earnings, setEarnings] = useState(0);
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

  useEffect(() => {
    if (isOnline && currentLocation) {
      // Listen for nearby ride requests
      const interval = setInterval(() => {
        fetchNearbyRides();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isOnline, currentLocation]);

  const fetchNearbyRides = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/rides/nearby?lat=${currentLocation.lat}&lng=${currentLocation.lng}&radius=2`);
      if (response.ok) {
        const rides = await response.json();
        setAvailableRides(rides);
      }
    } catch (error) {
      console.error('Error fetching rides:', error);
    }
  };

  const toggleOnlineStatus = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/drivers/${user.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: isOnline ? 'offline' : 'online' })
      });

      if (response.ok) {
        setIsOnline(!isOnline);
        if (!isOnline) {
          fetchNearbyRides();
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const acceptRide = async (rideId) => {
    try {
      const response = await fetch(`http://localhost:3001/api/rides/${rideId}/accept`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const ride = await response.json();
        setActiveRide(ride);
        setAvailableRides([]);
      }
    } catch (error) {
      console.error('Error accepting ride:', error);
    }
  };

  const startRide = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/rides/${activeRide.id}/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const ride = await response.json();
        setActiveRide(ride);
      }
    } catch (error) {
      console.error('Error starting ride:', error);
    }
  };

  const completeRide = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/rides/${activeRide.id}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const ride = await response.json();
        setActiveRide(null);
        setEarnings(earnings + ride.fare);
      }
    } catch (error) {
      console.error('Error completing ride:', error);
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
          <h1 className="text-3xl font-bold">Driver Dashboard</h1>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-gray-300">Today's Earnings</div>
              <div className="text-2xl font-bold">{earnings} ETB</div>
            </div>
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Status Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-bold mb-4">Status</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Online Status</span>
                  <button
                    onClick={toggleOnlineStatus}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isOnline
                        ? 'bg-green-500 hover:bg-green-600'
                        : 'bg-gray-500 hover:bg-gray-600'
                    }`}
                  >
                    {isOnline ? 'Online' : 'Offline'}
                  </button>
                </div>
                <div className="text-sm text-gray-300">
                  Location: {currentLocation ? 'Detected' : 'Getting location...'}
                </div>
                <div className="text-sm text-gray-300">
                  Vehicle: {user.vehicle?.type || 'Not registered'}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeRide ? (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h2 className="text-xl font-bold mb-4">Active Ride</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-300">Customer</div>
                      <div className="font-semibold">{activeRide.customer?.name || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-300">Fare</div>
                      <div className="font-semibold">{activeRide.fare} ETB</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-300">Pickup Location</div>
                    <div className="font-semibold">{activeRide.pickupLocation?.address || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-300">Destination</div>
                    <div className="font-semibold">{activeRide.destination?.address || 'N/A'}</div>
                  </div>
                  <div className="flex space-x-4">
                    {activeRide.status === 'accepted' && (
                      <button
                        onClick={startRide}
                        className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded-lg"
                      >
                        Start Ride
                      </button>
                    )}
                    {activeRide.status === 'in_progress' && (
                      <button
                        onClick={completeRide}
                        className="bg-green-500 hover:bg-green-600 px-6 py-2 rounded-lg"
                      >
                        Complete Ride
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h2 className="text-xl font-bold mb-4">
                  {isOnline ? 'Available Rides' : 'Go Online to See Rides'}
                </h2>
                {isOnline ? (
                  <div className="space-y-4">
                    {availableRides.length > 0 ? (
                      availableRides.map((ride) => (
                        <div key={ride.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-semibold">{ride.customer?.name || 'Customer'}</div>
                              <div className="text-sm text-gray-300">
                                Distance: {ride.distance?.toFixed(1)} km
                              </div>
                              <div className="text-sm text-gray-300">
                                Fare: {ride.fare} ETB
                              </div>
                            </div>
                            <button
                              onClick={() => acceptRide(ride.id)}
                              className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg"
                            >
                              Accept
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-300 py-8">
                        No rides available in your area
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-300 py-8">
                    Go online to start receiving ride requests
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
