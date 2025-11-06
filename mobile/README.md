# Pick Pick Mobile App

A native Android application built with Kotlin for the Pick Pick ride-hailing service in Ethiopia.

## Features

- **User Authentication**: Login and registration for riders and drivers
- **Ride Booking**: Request rides with pickup and destination selection
- **Real-time Tracking**: Live location updates and ride status
- **Driver Dashboard**: Driver management and ride acceptance
- **Payment Integration**: Support for multiple payment methods
- **Modern UI**: Material Design 3 with Jetpack Compose

## Tech Stack

- **Language**: Kotlin
- **UI Framework**: Jetpack Compose
- **Architecture**: MVVM with Repository pattern
- **Dependency Injection**: Koin
- **Networking**: Retrofit + OkHttp
- **Database**: Room
- **Real-time Communication**: Socket.IO
- **Maps**: Google Maps API
- **Location Services**: Google Play Services

## Project Structure

```
app/src/main/java/com/pickpick/ethiopia/
├── data/
│   ├── api/           # API service interfaces
│   ├── local/         # Room database and DAOs
│   ├── model/         # Data models
│   └── repository/    # Repository implementations
├── di/                # Dependency injection modules
├── service/           # Background services
├── ui/
│   ├── navigation/    # Navigation components
│   ├── screens/       # UI screens
│   └── theme/         # App theming
└── MainActivity.kt    # Main activity
```

## Setup Instructions

### Prerequisites

1. **Android Studio**: Latest version with Kotlin support
2. **Android SDK**: API level 24+ (Android 7.0+)
3. **Google Maps API Key**: For location services
4. **Backend Server**: Pick Pick backend running on localhost:3001

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd mobile
   ```

2. **Open in Android Studio**:
   - Open Android Studio
   - Select "Open an existing project"
   - Navigate to the mobile folder

3. **Configure Google Maps**:
   - Get a Google Maps API key from Google Cloud Console
   - Update `app/src/main/res/values/strings.xml`:
     ```xml
     <string name="google_maps_key">YOUR_GOOGLE_MAPS_API_KEY</string>
     ```

4. **Configure Backend URL**:
   - Update the base URL in `di/AppModule.kt` if needed
   - Default: `http://10.0.2.2:3001/api/` (for Android emulator)

5. **Build and Run**:
   - Sync project with Gradle files
   - Run the app on an emulator or device

## API Integration

The app connects to the Pick Pick backend API with the following endpoints:

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user

### Rides
- `POST /rides` - Create ride request
- `GET /rides` - Get user rides
- `POST /rides/{id}/accept` - Accept ride (driver)
- `POST /rides/{id}/start` - Start ride (driver)
- `POST /rides/{id}/complete` - Complete ride (driver)

### Drivers
- `POST /drivers/{id}/vehicle` - Register vehicle
- `PATCH /drivers/{id}/status` - Update driver status
- `GET /drivers` - Get available drivers

## Screens

### Authentication Screens
- **Splash Screen**: App loading and initialization
- **Login Screen**: User authentication
- **Register Screen**: New user registration

### Customer Screens
- **Customer Home**: Ride booking interface
- **Ride Request**: Pickup and destination selection
- **Ride Tracking**: Live ride tracking
- **Ride History**: Past rides

### Driver Screens
- **Driver Home**: Driver dashboard
- **Driver Profile**: Driver information
- **Vehicle Registration**: Vehicle details
- **Earnings**: Driver earnings

## Real-time Features

The app uses Socket.IO for real-time communication:

- **Ride Requests**: Instant ride request notifications
- **Location Updates**: Live driver location tracking
- **Status Updates**: Real-time ride status changes
- **Driver Availability**: Live driver online/offline status

## Permissions

The app requires the following permissions:

- `INTERNET` - API communication
- `ACCESS_FINE_LOCATION` - GPS location
- `ACCESS_COARSE_LOCATION` - Network location
- `CAMERA` - Profile photos
- `READ_EXTERNAL_STORAGE` - File access
- `WRITE_EXTERNAL_STORAGE` - File storage
- `ACCESS_NETWORK_STATE` - Network status
- `WAKE_LOCK` - Background processing
- `VIBRATE` - Notifications

## Testing

### Demo Credentials

Use these credentials for testing:

- **Rider**: `rider1@pickpick.app` / `rider123`
- **Driver**: `driver1@pickpick.app` / `driver123`
- **Admin**: `admin@pickpick.app` / `admin123`

### Test Scenarios

1. **User Registration**: Create new rider/driver accounts
2. **Ride Booking**: Request rides with different destinations
3. **Driver Acceptance**: Accept and complete rides
4. **Real-time Updates**: Test live location and status updates
5. **Payment Processing**: Test different payment methods

## Building for Production

1. **Generate Signed APK**:
   ```bash
   ./gradlew assembleRelease
   ```

2. **Generate App Bundle**:
   ```bash
   ./gradlew bundleRelease
   ```

3. **Configure ProGuard**:
   - Update `app/proguard-rules.pro` for release builds
   - Enable minification in `build.gradle`

## Troubleshooting

### Common Issues

1. **Build Errors**:
   - Ensure all dependencies are synced
   - Check Kotlin version compatibility
   - Verify Android SDK versions

2. **API Connection Issues**:
   - Check backend server is running
   - Verify network permissions
   - Test API endpoints manually

3. **Location Services**:
   - Enable location permissions
   - Check Google Play Services
   - Verify Google Maps API key

4. **Socket Connection**:
   - Check network connectivity
   - Verify Socket.IO server status
   - Test with different network conditions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Contact the development team
