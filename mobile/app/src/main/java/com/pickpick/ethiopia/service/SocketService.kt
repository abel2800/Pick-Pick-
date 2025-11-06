package com.pickpick.ethiopia.service

import io.socket.client.IO
import io.socket.client.Socket
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import org.json.JSONObject

class SocketService {
    
    private var socket: Socket? = null
    private val _events = MutableSharedFlow<SocketEvent>()
    val events: SharedFlow<SocketEvent> = _events.asSharedFlow()
    
    fun connect(token: String) {
        try {
            val options = IO.Options().apply {
                auth = mapOf("token" to token)
            }
            
            socket = IO.socket("http://10.0.2.2:3001", options)
            
            socket?.on(Socket.EVENT_CONNECT) {
                // Connection established
            }
            
            socket?.on(Socket.EVENT_DISCONNECT) {
                // Connection lost
            }
            
            socket?.on("ride_requested") { args ->
                val data = args[0] as JSONObject
                // Handle ride request
            }
            
            socket?.on("ride_accepted") { args ->
                val data = args[0] as JSONObject
                // Handle ride accepted
            }
            
            socket?.on("ride_started") { args ->
                val data = args[0] as JSONObject
                // Handle ride started
            }
            
            socket?.on("ride_completed") { args ->
                val data = args[0] as JSONObject
                // Handle ride completed
            }
            
            socket?.on("driver_location_update") { args ->
                val data = args[0] as JSONObject
                // Handle driver location update
            }
            
            socket?.connect()
        } catch (e: Exception) {
            // Handle connection error
        }
    }
    
    fun disconnect() {
        socket?.disconnect()
        socket = null
    }
    
    fun emit(event: String, data: Any) {
        socket?.emit(event, data)
    }
    
    fun isConnected(): Boolean {
        return socket?.connected() ?: false
    }
}

sealed class SocketEvent {
    data class RideRequested(val rideData: JSONObject) : SocketEvent()
    data class RideAccepted(val rideData: JSONObject) : SocketEvent()
    data class RideStarted(val rideData: JSONObject) : SocketEvent()
    data class RideCompleted(val rideData: JSONObject) : SocketEvent()
    data class DriverLocationUpdate(val locationData: JSONObject) : SocketEvent()
    object Connected : SocketEvent()
    object Disconnected : SocketEvent()
}
