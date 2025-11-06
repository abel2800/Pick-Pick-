package com.pickpick.ethiopia.data.api

import com.pickpick.ethiopia.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    
    // Authentication
    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>
    
    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>
    
    @POST("auth/refresh")
    suspend fun refreshToken(@Body request: RefreshTokenRequest): Response<AuthResponse>
    
    @GET("auth/me")
    suspend fun getCurrentUser(@Header("Authorization") token: String): Response<User>
    
    // Rides
    @POST("rides")
    suspend fun createRide(
        @Header("Authorization") token: String,
        @Body request: CreateRideRequest
    ): Response<Ride>
    
    @GET("rides")
    suspend fun getUserRides(@Header("Authorization") token: String): Response<List<Ride>>
    
    @POST("rides/{rideId}/accept")
    suspend fun acceptRide(
        @Header("Authorization") token: String,
        @Path("rideId") rideId: String
    ): Response<Ride>
    
    @POST("rides/{rideId}/start")
    suspend fun startRide(
        @Header("Authorization") token: String,
        @Path("rideId") rideId: String
    ): Response<Ride>
    
    @POST("rides/{rideId}/complete")
    suspend fun completeRide(
        @Header("Authorization") token: String,
        @Path("rideId") rideId: String,
        @Body request: CompleteRideRequest
    ): Response<Ride>
    
    @POST("rides/{rideId}/cancel")
    suspend fun cancelRide(
        @Header("Authorization") token: String,
        @Path("rideId") rideId: String
    ): Response<Ride>
    
    // Drivers
    @POST("drivers/{driverId}/vehicle")
    suspend fun registerVehicle(
        @Header("Authorization") token: String,
        @Path("driverId") driverId: String,
        @Body vehicle: Vehicle
    ): Response<Vehicle>
    
    @PATCH("drivers/{driverId}/status")
    suspend fun updateDriverStatus(
        @Header("Authorization") token: String,
        @Path("driverId") driverId: String,
        @Body request: UpdateDriverStatusRequest
    ): Response<Driver>
    
    @GET("drivers")
    suspend fun getAvailableDrivers(
        @Header("Authorization") token: String,
        @Query("latitude") latitude: Double,
        @Query("longitude") longitude: Double,
        @Query("radius") radius: Double = 5.0
    ): Response<List<Driver>>
    
    // Payments
    @POST("payments/process")
    suspend fun processPayment(
        @Header("Authorization") token: String,
        @Body request: PaymentRequest
    ): Response<PaymentResponse>
}

// Request/Response DTOs
data class RegisterRequest(
    val email: String,
    val password: String,
    val firstName: String,
    val lastName: String,
    val phone: String,
    val role: String
)

data class LoginRequest(
    val email: String,
    val password: String
)

data class RefreshTokenRequest(
    val refreshToken: String
)

data class AuthResponse(
    val accessToken: String,
    val refreshToken: String,
    val user: User
)

data class CreateRideRequest(
    val pickupLocation: Location,
    val dropoffLocation: Location,
    val paymentMethod: String
)

data class CompleteRideRequest(
    val fare: Double,
    val distance: Double,
    val duration: Int
)

data class UpdateDriverStatusRequest(
    val isOnline: Boolean,
    val currentLocation: Location? = null
)

data class PaymentRequest(
    val rideId: String,
    val amount: Double,
    val method: String
)

data class PaymentResponse(
    val success: Boolean,
    val transactionId: String? = null,
    val message: String
)
