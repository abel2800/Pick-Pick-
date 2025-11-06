package com.pickpick.ethiopia.data.local

import androidx.room.*
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.pickpick.ethiopia.data.model.*

@Database(
    entities = [User::class, Ride::class, Driver::class, Vehicle::class],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class PickPickDatabase : RoomDatabase() {
    
    abstract fun userDao(): UserDao
    abstract fun rideDao(): RideDao
    abstract fun driverDao(): DriverDao
    abstract fun vehicleDao(): VehicleDao
    
    companion object {
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(database: SupportSQLiteDatabase) {
                // Add migration logic here when needed
            }
        }
    }
}

@Dao
interface UserDao {
    @Query("SELECT * FROM user WHERE id = :userId")
    suspend fun getUserById(userId: String): User?
    
    @Query("SELECT * FROM user LIMIT 1")
    suspend fun getCurrentUser(): User?
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertUser(user: User)
    
    @Query("DELETE FROM user")
    suspend fun deleteAllUsers()
}

@Dao
interface RideDao {
    @Query("SELECT * FROM ride ORDER BY requestedAt DESC")
    suspend fun getAllRides(): List<Ride>
    
    @Query("SELECT * FROM ride WHERE id = :rideId")
    suspend fun getRideById(rideId: String): Ride?
    
    @Query("SELECT * FROM ride WHERE riderId = :riderId ORDER BY requestedAt DESC")
    suspend fun getRidesByRiderId(riderId: String): List<Ride>
    
    @Query("SELECT * FROM ride WHERE driverId = :driverId ORDER BY requestedAt DESC")
    suspend fun getRidesByDriverId(driverId: String): List<Ride>
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRide(ride: Ride)
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRides(rides: List<Ride>)
    
    @Query("DELETE FROM ride")
    suspend fun deleteAllRides()
}

@Dao
interface DriverDao {
    @Query("SELECT * FROM driver WHERE id = :driverId")
    suspend fun getDriverById(driverId: String): Driver?
    
    @Query("SELECT * FROM driver WHERE isOnline = 1")
    suspend fun getOnlineDrivers(): List<Driver>
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDriver(driver: Driver)
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDrivers(drivers: List<Driver>)
    
    @Query("DELETE FROM driver")
    suspend fun deleteAllDrivers()
}

@Dao
interface VehicleDao {
    @Query("SELECT * FROM vehicle WHERE id = :vehicleId")
    suspend fun getVehicleById(vehicleId: String): Vehicle?
    
    @Query("SELECT * FROM vehicle WHERE driverId = :driverId")
    suspend fun getVehicleByDriverId(driverId: String): Vehicle?
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVehicle(vehicle: Vehicle)
    
    @Query("DELETE FROM vehicle")
    suspend fun deleteAllVehicles()
}

@TypeConverter
class Converters {
    @TypeConverter
    fun fromLocation(location: Location): String {
        return "${location.latitude},${location.longitude},${location.address ?: ""}"
    }
    
    @TypeConverter
    fun toLocation(locationString: String): Location {
        val parts = locationString.split(",")
        return Location(
            latitude = parts[0].toDouble(),
            longitude = parts[1].toDouble(),
            address = if (parts[2].isEmpty()) null else parts[2]
        )
    }
    
    @TypeConverter
    fun fromUserRole(role: UserRole): String = role.name
    
    @TypeConverter
    fun toUserRole(roleString: String): UserRole = UserRole.valueOf(roleString)
    
    @TypeConverter
    fun fromRideStatus(status: RideStatus): String = status.name
    
    @TypeConverter
    fun toRideStatus(statusString: String): RideStatus = RideStatus.valueOf(statusString)
    
    @TypeConverter
    fun fromPaymentMethod(method: PaymentMethod?): String? = method?.name
    
    @TypeConverter
    fun toPaymentMethod(methodString: String?): PaymentMethod? = 
        methodString?.let { PaymentMethod.valueOf(it) }
    
    @TypeConverter
    fun fromPaymentStatus(status: PaymentStatus?): String? = status?.name
    
    @TypeConverter
    fun toPaymentStatus(statusString: String?): PaymentStatus? = 
        statusString?.let { PaymentStatus.valueOf(it) }
}
