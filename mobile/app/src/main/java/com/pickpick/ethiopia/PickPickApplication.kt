package com.pickpick.ethiopia

import android.app.Application
import io.insert-koin.koin-android.startKoin
import com.pickpick.ethiopia.di.appModule

class PickPickApplication : Application() {
    
    override fun onCreate() {
        super.onCreate()
        
        // Initialize Koin for dependency injection
        startKoin {
            modules(appModule)
        }
    }
}
