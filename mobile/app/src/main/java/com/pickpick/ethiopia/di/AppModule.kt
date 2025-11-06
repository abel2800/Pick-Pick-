package com.pickpick.ethiopia.di

import com.pickpick.ethiopia.data.api.ApiService
import com.pickpick.ethiopia.data.local.PickPickDatabase
import com.pickpick.ethiopia.data.repository.PickPickRepository
import com.pickpick.ethiopia.service.LocationService
import com.pickpick.ethiopia.service.SocketService
import org.koin.android.ext.koin.androidContext
import org.koin.dsl.module
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

val appModule = module {
    
    // Database
    single<PickPickDatabase> {
        androidx.room.Room.databaseBuilder(
            androidContext(),
            PickPickDatabase::class.java,
            "pickpick_database"
        ).build()
    }
    
    // Retrofit
    single<Retrofit> {
        Retrofit.Builder()
            .baseUrl("http://10.0.2.2:3001/api/") // Use 10.0.2.2 for Android emulator to access localhost
            .addConverterFactory(GsonConverterFactory.create())
            .build()
    }
    
    // API Service
    single<ApiService> {
        get<Retrofit>().create(ApiService::class.java)
    }
    
    // Repository
    single<PickPickRepository> {
        PickPickRepository(get(), get())
    }
    
    // Services
    single<LocationService> {
        LocationService(androidContext())
    }
    
    single<SocketService> {
        SocketService()
    }
}
