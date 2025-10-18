# Firebase Setup Guide

This guide will help you set up Firebase for the Artisan Marketplace project.

## Prerequisites

- Node.js 18+ installed
- Firebase CLI installed (`npm install -g firebase-tools`)
- Google Cloud account
- Flutter SDK installed

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `artisan-marketplace`
4. Enable Google Analytics (optional)
5. Choose your region

## 2. Enable Firebase Services

### Authentication
1. Go to Authentication > Sign-in method
2. Enable Email/Password
3. Enable Phone authentication (optional)

### Firestore Database
1. Go to Firestore Database
2. Click "Create database"
3. Choose "Start in test mode" for development
4. Select your region

### Storage
1. Go to Storage
2. Click "Get started"
3. Choose "Start in test mode" for development
4. Select your region

### Cloud Functions
1. Go to Functions
2. Click "Get started"
3. Follow the setup instructions

## 3. Configure Firebase for Flutter

### Android Setup
1. Go to Project Settings > General
2. Add Android app
3. Enter package name: `com.artisanmarketplace`
4. Download `google-services.json`
5. Place it in `mobile/flutter_app/android/app/`

### iOS Setup
1. Add iOS app
2. Enter bundle ID: `com.artisanmarketplace`
3. Download `GoogleService-Info.plist`
4. Place it in `mobile/flutter_app/ios/Runner/`

## 4. Configure Firebase for Web (Admin Dashboard)

1. Go to Project Settings > General
2. Add Web app
3. Copy the config object
4. Create `.env.local` in `web/admin_dashboard/`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## 5. Deploy Cloud Functions

```bash
cd backend/functions
npm install
npm run build
firebase deploy --only functions
```

## 6. Security Rules

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Artisans can read/write their own data
    match /artisans/{artisanId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Services are readable by all authenticated users
    match /services/{serviceId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.artisanId;
    }
    
    // Bookings are readable by participants
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == resource.data.artisanId);
    }
    
    // Reviews are readable by all, writable by booking participants
    match /reviews/{reviewId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == resource.data.artisanId);
    }
  }
}
```

### Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can upload their own profile images
    match /users/{userId}/profile/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Artisans can upload service images
    match /artisans/{artisanId}/services/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == artisanId;
    }
  }
}
```

## 7. Environment Variables

Create `.env` files in each project:

### Mobile App
```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

### Backend Functions
```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
```

## 8. Testing

### Test Authentication
```bash
# Test user creation
curl -X POST https://your-project.cloudfunctions.net/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User","phone":"+1234567890","userType":"customer"}'
```

### Test Firestore
```bash
# Test data creation
curl -X POST https://your-project.cloudfunctions.net/api/artisans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Test Artisan","category":"Carpentry","location":{"latitude":33.3152,"longitude":44.3661,"address":"Baghdad, Iraq"}}'
```

## 9. Monitoring and Analytics

1. Enable Firebase Analytics
2. Set up Firebase Performance Monitoring
3. Configure Firebase Crashlytics
4. Set up Firebase Remote Config for feature flags

## 10. Production Considerations

- Set up proper security rules
- Configure CORS for web app
- Set up Firebase App Check for security
- Configure Firebase Hosting for web app
- Set up Firebase Cloud Messaging for notifications
- Configure Firebase A/B Testing
- Set up Firebase Predictions for user behavior

## Troubleshooting

### Common Issues

1. **Authentication not working**: Check if Email/Password is enabled
2. **Firestore permission denied**: Verify security rules
3. **Storage upload failed**: Check storage rules and file size limits
4. **Functions deployment failed**: Check Node.js version and dependencies

### Debug Commands

```bash
# Check Firebase CLI version
firebase --version

# Login to Firebase
firebase login

# Check project status
firebase projects:list

# Test functions locally
firebase emulators:start --only functions

# View logs
firebase functions:log
```
