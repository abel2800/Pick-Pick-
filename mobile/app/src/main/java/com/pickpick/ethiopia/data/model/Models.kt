package com.pickpick.ethiopia.data.model

import android.os.Parcelable
import kotlinx.parcelize.Parcelize

@Parcelize
data class User(
    val id: String,
    val email: String,
    val firstName: String,
    val lastName: String,
    val phone: String,
    val role: UserRole,
    val profileImage: String? = null,
    val isActive: Boolean = true,
    val createdAt: String,
    val updatedAt: String
) : Parcelable

enum class UserRole {
    RIDER, DRIVER, ADMIN
}

@Parcelize
data class Location(
    val latitude: Double,
    val longitude: Double,
    val address: String? = null
) : Parcelable

@Parcelize
data class Ride(
    val id: String,
    val riderId: String,
    val driverId: String? = null,
    val pickupLocation: Location,
    val dropoffLocation: Location,
    val status: RideStatus,
    val fare: Double? = null,
    val distance: Double? = null,
    val duration: Int? = null,
    val requestedAt: String,
    val acceptedAt: String? = null,
    val startedAt: String? = null,
    val completedAt: String? = null,
    val paymentMethod: PaymentMethod? = null,
    val paymentStatus: PaymentStatus? = null
) : Parcelable

enum class RideStatus {
    REQUESTED, ACCEPTED, STARTED, COMPLETED, CANCELLED
}

enum class PaymentMethod {
    CASH, TELEBIRR, CBE, MOCK
}

enum class PaymentStatus {
    PENDING, COMPLETED, FAILED
}

@Parcelize
data class Vehicle(
    val id: String,
    val driverId: String,
    val make: String,
    val model: String,
    val year: Int,
    val color: String,
    val plateNumber: String,
    val capacity: Int,
    val isActive: Boolean = true
) : Parcelable

@Parcelize
data class Driver(
    val id: String,
    val user: User,
    val vehicle: Vehicle? = null,
    val currentLocation: Location? = null,
    val isOnline: Boolean = false,
    val rating: Double = 0.0,
    val totalRides: Int = 0
) : Parcelable
