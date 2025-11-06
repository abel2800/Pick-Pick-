package com.pickpick.ethiopia.ui.screens.maps

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.osmdroid.config.Configuration
import org.osmdroid.tileprovider.tilesource.TileSourceFactory
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.Marker

@Composable
fun MapScreen(
    pickupLocation: GeoPoint? = null,
    dropoffLocation: GeoPoint? = null,
    onLocationSelected: (GeoPoint) -> Unit = {}
) {
    val context = LocalContext.current
    var mapView by remember { mutableStateOf<MapView?>(null) }
    
    // Check location permissions
    val hasLocationPermission = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    
    LaunchedEffect(Unit) {
        // Configure OpenStreetMap
        Configuration.getInstance().load(context, context.getSharedPreferences("osmdroid", 0))
        Configuration.getInstance().userAgentValue = "PickPickApp"
    }
    
    Box(modifier = Modifier.fillMaxSize()) {
        if (hasLocationPermission) {
            AndroidView(
                factory = { ctx ->
                    MapView(ctx).apply {
                        setTileSource(TileSourceFactory.MAPNIK)
                        setMultiTouchControls(true)
                        controller.setZoom(15.0)
                        
                        // Set default location to Addis Ababa, Ethiopia
                        controller.setCenter(GeoPoint(9.1450, 38.7667))
                        
                        // Add pickup marker if provided
                        pickupLocation?.let { location ->
                            val pickupMarker = Marker(this)
                            pickupMarker.position = location
                            pickupMarker.title = "Pickup Location"
                            pickupMarker.setAnchor(Marker.ANCHOR_CENTER, Marker.ANCHOR_BOTTOM)
                            overlays.add(pickupMarker)
                        }
                        
                        // Add dropoff marker if provided
                        dropoffLocation?.let { location ->
                            val dropoffMarker = Marker(this)
                            dropoffMarker.position = location
                            dropoffMarker.title = "Dropoff Location"
                            dropoffMarker.setAnchor(Marker.ANCHOR_CENTER, Marker.ANCHOR_BOTTOM)
                            overlays.add(dropoffMarker)
                        }
                        
                        mapView = this
                    }
                },
                modifier = Modifier.fillMaxSize()
            )
        } else {
            // Permission request screen
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                verticalArrangement = Arrangement.Center
            ) {
                Text(
                    text = "Location Permission Required",
                    style = MaterialTheme.typography.headlineMedium
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = "Please allow location access to use the map feature.",
                    style = MaterialTheme.typography.bodyLarge
                )
                Spacer(modifier = Modifier.height(24.dp))
                Button(
                    onClick = {
                        // Request permission
                        ActivityCompat.requestPermissions(
                            context as ComponentActivity,
                            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION),
                            1
                        )
                    }
                ) {
                    Text("Grant Permission")
                }
            }
        }
        
        // Map controls overlay
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Top controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Card {
                    Text(
                        text = "📍 Addis Ababa",
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }
            
            // Bottom controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                Button(
                    onClick = {
                        // Center on current location
                        mapView?.controller?.setCenter(GeoPoint(9.1450, 38.7667))
                    }
                ) {
                    Text("My Location")
                }
                
                Button(
                    onClick = {
                        // Zoom in
                        mapView?.controller?.zoomIn()
                    }
                ) {
                    Text("Zoom In")
                }
                
                Button(
                    onClick = {
                        // Zoom out
                        mapView?.controller?.zoomOut()
                    }
                ) {
                    Text("Zoom Out")
                }
            }
        }
    }
}
