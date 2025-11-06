package com.pickpick.ethiopia.data.repository

import com.pickpick.ethiopia.data.api.ApiService
import com.pickpick.ethiopia.data.model.*
import com.pickpick.ethiopia.data.local.PickPickDatabase
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

class PickPickRepository(
    private val apiService: ApiService,
    private val database: PickPickDatabase
) {
    
    // Authentication
    suspend fun register(request: RegisterRequest): Result<AuthResponse> {
        return try {
            val response = apiService.register(request)
            if (response.isSuccessful) {
                response.body()?.let { authResponse ->
                    // Save user to local database
                    database.userDao().insertUser(authResponse.user)
                    Result.success(authResponse)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Registration failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun login(request: LoginRequest): Result<AuthResponse> {
        return try {
            val response = apiService.login(request)
            if (response.isSuccessful) {
                response.body()?.let { authResponse ->
                    // Save user to local database
                    database.userDao().insertUser(authResponse.user)
                    Result.success(authResponse)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Login failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getCurrentUser(token: String): Result<User> {
        return try {
            val response = apiService.getCurrentUser(token)
            if (response.isSuccessful) {
                response.body()?.let { user ->
                    database.userDao().insertUser(user)
                    Result.success(user)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to get user: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // Rides
    suspend fun createRide(token: String, request: CreateRideRequest): Result<Ride> {
        return try {
            val response = apiService.createRide(token, request)
            if (response.isSuccessful) {
                response.body()?.let { ride ->
                    database.rideDao().insertRide(ride)
                    Result.success(ride)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to create ride: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getUserRides(token: String): Flow<List<Ride>> = flow {
        try {
            val response = apiService.getUserRides(token)
            if (response.isSuccessful) {
                response.body()?.let { rides ->
                    database.rideDao().insertRides(rides)
                    emit(database.rideDao().getAllRides())
                }
            }
        } catch (e: Exception) {
            // Emit cached rides on error
            emit(database.rideDao().getAllRides())
        }
    }
    
    suspend fun acceptRide(token: String, rideId: String): Result<Ride> {
        return try {
            val response = apiService.acceptRide(token, rideId)
            if (response.isSuccessful) {
                response.body()?.let { ride ->
                    database.rideDao().insertRide(ride)
                    Result.success(ride)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to accept ride: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun startRide(token: String, rideId: String): Result<Ride> {
        return try {
            val response = apiService.startRide(token, rideId)
            if (response.isSuccessful) {
                response.body()?.let { ride ->
                    database.rideDao().insertRide(ride)
                    Result.success(ride)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to start ride: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun completeRide(token: String, rideId: String, request: CompleteRideRequest): Result<Ride> {
        return try {
            val response = apiService.completeRide(token, rideId, request)
            if (response.isSuccessful) {
                response.body()?.let { ride ->
                    database.rideDao().insertRide(ride)
                    Result.success(ride)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to complete ride: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun cancelRide(token: String, rideId: String): Result<Ride> {
        return try {
            val response = apiService.cancelRide(token, rideId)
            if (response.isSuccessful) {
                response.body()?.let { ride ->
                    database.rideDao().insertRide(ride)
                    Result.success(ride)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to cancel ride: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // Drivers
    suspend fun registerVehicle(token: String, driverId: String, vehicle: Vehicle): Result<Vehicle> {
        return try {
            val response = apiService.registerVehicle(token, driverId, vehicle)
            if (response.isSuccessful) {
                response.body()?.let { vehicle ->
                    database.vehicleDao().insertVehicle(vehicle)
                    Result.success(vehicle)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to register vehicle: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun updateDriverStatus(token: String, driverId: String, request: UpdateDriverStatusRequest): Result<Driver> {
        return try {
            val response = apiService.updateDriverStatus(token, driverId, request)
            if (response.isSuccessful) {
                response.body()?.let { driver ->
                    database.driverDao().insertDriver(driver)
                    Result.success(driver)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to update driver status: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getAvailableDrivers(token: String, latitude: Double, longitude: Double, radius: Double = 5.0): Result<List<Driver>> {
        return try {
            val response = apiService.getAvailableDrivers(token, latitude, longitude, radius)
            if (response.isSuccessful) {
                response.body()?.let { drivers ->
                    database.driverDao().insertDrivers(drivers)
                    Result.success(drivers)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Failed to get drivers: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    // Payments
    suspend fun processPayment(token: String, request: PaymentRequest): Result<PaymentResponse> {
        return try {
            val response = apiService.processPayment(token, request)
            if (response.isSuccessful) {
                response.body()?.let { paymentResponse ->
                    Result.success(paymentResponse)
                } ?: Result.failure(Exception("Empty response"))
            } else {
                Result.failure(Exception("Payment failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
