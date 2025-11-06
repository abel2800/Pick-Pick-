package com.pickpick.ethiopia.ui.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import com.pickpick.ethiopia.ui.screens.auth.LoginScreen
import com.pickpick.ethiopia.ui.screens.auth.RegisterScreen
import com.pickpick.ethiopia.ui.screens.customer.CustomerHomeScreen
import com.pickpick.ethiopia.ui.screens.driver.DriverHomeScreen
import com.pickpick.ethiopia.ui.screens.splash.SplashScreen

@Composable
fun AppNavigation(navController: NavHostController) {
    NavHost(
        navController = navController,
        startDestination = Screen.Splash.route
    ) {
        composable(Screen.Splash.route) {
            SplashScreen(navController = navController)
        }
        
        composable(Screen.Login.route) {
            LoginScreen(navController = navController)
        }
        
        composable(Screen.Register.route) {
            RegisterScreen(navController = navController)
        }
        
        composable(Screen.CustomerHome.route) {
            CustomerHomeScreen(navController = navController)
        }
        
        composable(Screen.DriverHome.route) {
            DriverHomeScreen(navController = navController)
        }
    }
}

sealed class Screen(val route: String) {
    object Splash : Screen("splash")
    object Login : Screen("login")
    object Register : Screen("register")
    object CustomerHome : Screen("customer_home")
    object DriverHome : Screen("driver_home")
    object RideRequest : Screen("ride_request")
    object RideTracking : Screen("ride_tracking")
    object DriverProfile : Screen("driver_profile")
    object VehicleRegistration : Screen("vehicle_registration")
    object Payment : Screen("payment")
    object RideHistory : Screen("ride_history")
}
