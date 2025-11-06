package com.pickpick.ethiopia.ui.screens.maps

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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.osmdroid.util.GeoPoint

@Composable
fun LocationPickerScreen(
    onLocationSelected: (String, GeoPoint) -> Unit,
    onBack: () -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedLocation by remember { mutableStateOf<String?>(null) }
    
    // Popular locations in Addis Ababa
    val popularLocations = listOf(
        "Addis Ababa University" to GeoPoint(9.0400, 38.7600),
        "Bole Airport" to GeoPoint(8.9779, 38.7993),
        "Mercato" to GeoPoint(9.0167, 38.7500),
        "Meskel Square" to GeoPoint(9.0167, 38.7500),
        "National Palace" to GeoPoint(9.0167, 38.7500),
        "Ethiopian National Museum" to GeoPoint(9.0167, 38.7500),
        "Holy Trinity Cathedral" to GeoPoint(9.0167, 38.7500),
        "Unity Park" to GeoPoint(9.0167, 38.7500),
        "Sheraton Addis" to GeoPoint(9.0167, 38.7500),
        "Hilton Addis Ababa" to GeoPoint(9.0167, 38.7500)
    )
    
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        // Top App Bar
        TopAppBar(
            title = { Text("Select Location") },
            navigationIcon = {
                IconButton(onClick = onBack) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                }
            }
        )
        
        // Search Bar
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Default.Search,
                    contentDescription = "Search",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.width(8.dp))
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search for a location...") },
                    modifier = Modifier.weight(1f),
                    singleLine = true
                )
            }
        }
        
        // Popular Locations
        Text(
            text = "Popular Locations in Addis Ababa",
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(16.dp)
        )
        
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(popularLocations.filter { 
                it.first.contains(searchQuery, ignoreCase = true) || searchQuery.isEmpty()
            }) { (locationName, geoPoint) ->
                LocationItem(
                    name = locationName,
                    address = "Addis Ababa, Ethiopia",
                    isSelected = selectedLocation == locationName,
                    onClick = {
                        selectedLocation = locationName
                        onLocationSelected(locationName, geoPoint)
                    }
                )
            }
        }
    }
}

@Composable
fun LocationItem(
    name: String,
    address: String,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = if (isSelected) 
                MaterialTheme.colorScheme.primaryContainer 
            else 
                MaterialTheme.colorScheme.surface
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.LocationOn,
                contentDescription = "Location",
                tint = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = name,
                    fontWeight = FontWeight.Medium,
                    fontSize = 16.sp
                )
                Text(
                    text = address,
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            if (isSelected) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = "Selected",
                    tint = MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}
