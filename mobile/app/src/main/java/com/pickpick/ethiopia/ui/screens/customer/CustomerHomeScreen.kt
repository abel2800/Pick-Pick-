package com.pickpick.ethiopia.ui.screens.customer

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.pickpick.ethiopia.ui.navigation.Screen
import com.pickpick.ethiopia.ui.theme.PickPickPrimary
import org.osmdroid.util.GeoPoint

@Composable
fun CustomerHomeScreen(navController: NavController) {
    var currentLocation by remember { mutableStateOf("Addis Ababa, Ethiopia") }
    var destination by remember { mutableStateOf("") }
    var isRequestingRide by remember { mutableStateOf(false) }
    var showLocationPicker by remember { mutableStateOf(false) }
    var selectedLocation by remember { mutableStateOf<GeoPoint?>(null) }
    
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        // Top App Bar
        TopAppBar(
            title = { Text("Pick Pick") },
            actions = {
                IconButton(onClick = { /* TODO: Open profile */ }) {
                    Icon(Icons.Default.Person, contentDescription = "Profile")
                }
            }
        )
        
        // Main Content
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp)
        ) {
            // Welcome Message
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(
                    containerColor = PickPickPrimary
                )
            ) {
                Column(
                    modifier = Modifier.padding(16.dp)
                ) {
                    Text(
                        text = "Welcome back!",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onPrimary
                    )
                    Text(
                        text = "Where would you like to go today?",
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.8f)
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Location Input Section
            Card(
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp)
                ) {
                    Text(
                        text = "Plan Your Ride",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Current Location
                    OutlinedTextField(
                        value = currentLocation,
                        onValueChange = { currentLocation = it },
                        label = { Text("From") },
                        leadingIcon = {
                            Icon(Icons.Default.MyLocation, contentDescription = "Current Location")
                        },
                        modifier = Modifier.fillMaxWidth(),
                        readOnly = true
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Destination
                    OutlinedTextField(
                        value = destination,
                        onValueChange = { destination = it },
                        label = { Text("To") },
                        leadingIcon = {
                            Icon(Icons.Default.LocationOn, contentDescription = "Destination")
                        },
                        trailingIcon = {
                            IconButton(onClick = { showLocationPicker = true }) {
                                Icon(Icons.Default.Search, contentDescription = "Search Location")
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Enter your destination") },
                        readOnly = true,
                        onClick = { showLocationPicker = true }
                    )
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    // Request Ride Button
                    Button(
                        onClick = {
                            isRequestingRide = true
                            // TODO: Implement ride request logic
                            isRequestingRide = false
                        },
                        modifier = Modifier.fillMaxWidth(),
                        enabled = destination.isNotEmpty() && !isRequestingRide
                    ) {
                        if (isRequestingRide) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                color = MaterialTheme.colorScheme.onPrimary
                            )
                        } else {
                            Text("Request Ride")
                        }
                    }
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Quick Actions
            Text(
                text = "Quick Actions",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                QuickActionCard(
                    title = "Ride History",
                    icon = Icons.Default.History,
                    onClick = { /* TODO: Navigate to ride history */ }
                )
                
                QuickActionCard(
                    title = "Payment",
                    icon = Icons.Default.Payment,
                    onClick = { /* TODO: Navigate to payment */ }
                )
                
                QuickActionCard(
                    title = "Support",
                    icon = Icons.Default.Help,
                    onClick = { /* TODO: Navigate to support */ }
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Recent Rides
            Text(
                text = "Recent Rides",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(3) { index ->
                    RecentRideCard(
                        from = "Current Location",
                        to = "Destination ${index + 1}",
                        date = "Today",
                        fare = "ETB ${(50 + index * 25)}"
                    )
                }
            }
        }
    }
    
    // Location Picker Dialog
    if (showLocationPicker) {
        AlertDialog(
            onDismissRequest = { showLocationPicker = false },
            title = { Text("Select Destination") },
            text = {
                // Simple location list
                Column {
                    val locations = listOf(
                        "Addis Ababa University" to GeoPoint(9.0400, 38.7600),
                        "Bole Airport" to GeoPoint(8.9779, 38.7993),
                        "Mercato" to GeoPoint(9.0167, 38.7500),
                        "Meskel Square" to GeoPoint(9.0167, 38.7500),
                        "National Palace" to GeoPoint(9.0167, 38.7500)
                    )
                    
                    locations.forEach { (name, geoPoint) ->
                        Card(
                            onClick = {
                                destination = name
                                selectedLocation = geoPoint
                                showLocationPicker = false
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Default.LocationOn,
                                    contentDescription = "Location",
                                    tint = PickPickPrimary
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(name)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showLocationPicker = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}

@Composable
fun QuickActionCard(
    title: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        modifier = Modifier.size(100.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                modifier = Modifier.size(32.dp),
                tint = PickPickPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = title,
                fontSize = 12.sp,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun RecentRideCard(
    from: String,
    to: String,
    date: String,
    fare: String
) {
    Card(
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = from,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "to $to",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                )
                Text(
                    text = date,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f)
                )
            }
            
            Text(
                text = fare,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = PickPickPrimary
            )
        }
    }
}
