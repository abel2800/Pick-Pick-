package com.pickpick.ethiopia.service

import android.Manifest
import android.app.Service
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.os.IBinder
import androidx.core.app.ActivityCompat
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationServices
import kotlinx.coroutines.*

class LocationService : Service() {
    
    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private var locationJob: Job? = null
    
    override fun onCreate() {
        super.onCreate()
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this)
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startLocationUpdates()
        return START_STICKY
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
    
    private fun startLocationUpdates() {
        if (ActivityCompat.checkSelfPermission(
                this,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) != PackageManager.PERMISSION_GRANTED && ActivityCompat.checkSelfPermission(
                this,
                Manifest.permission.ACCESS_COARSE_LOCATION
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }
        
        locationJob = CoroutineScope(Dispatchers.IO).launch {
            while (isActive) {
                try {
                    val location = getCurrentLocation()
                    location?.let { loc ->
                        // TODO: Send location to server
                        // TODO: Update UI with current location
                    }
                    delay(5000) // Update every 5 seconds
                } catch (e: Exception) {
                    // Handle location error
                }
            }
        }
    }
    
    private suspend fun getCurrentLocation(): Location? {
        return withContext(Dispatchers.Main) {
            try {
                if (ActivityCompat.checkSelfPermission(
                        this@LocationService,
                        Manifest.permission.ACCESS_FINE_LOCATION
                    ) == PackageManager.PERMISSION_GRANTED
                ) {
                    fusedLocationClient.lastLocation.result
                } else {
                    null
                }
            } catch (e: Exception) {
                null
            }
        }
    }
    
    override fun onDestroy() {
        super.onDestroy()
        locationJob?.cancel()
    }
}
