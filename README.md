# حرفي - Artisan Marketplace

A comprehensive mobile marketplace platform connecting artisans with customers in Iraq, featuring full Arabic RTL support and modern technology stack.

## 🏗️ Project Overview

**حرفي** (Hirafi) is an "Uber for artisans" platform that enables customers to discover, book, and hire skilled artisans for various services. The platform supports both Arabic (RTL) and English languages, specifically designed for the Iraqi market.

### Key Features

- **🔍 Service Discovery**: Browse artisans by category, location, and ratings
- **📱 Mobile-First**: Cross-platform Flutter app for Android & iOS
- **🌐 RTL Support**: Full Arabic language support with right-to-left layout
- **💳 Payment Integration**: Secure payment processing
- **📊 Admin Dashboard**: Comprehensive management interface
- **🔔 Real-time Notifications**: Instant updates for bookings and messages
- **⭐ Rating System**: Customer reviews and artisan ratings
- **📍 Location Services**: GPS-based artisan discovery

## 🏛️ Architecture

```
artisan-marketplace/
├── mobile/flutter_app/          # Flutter mobile application
├── backend/functions/           # Firebase Cloud Functions (Node.js/TypeScript)
├── web/admin_dashboard/        # Next.js admin dashboard
└── infra/                      # Infrastructure documentation
```

## 🚀 Technology Stack

### Mobile App (Flutter)
- **Framework**: Flutter 3.16+ with Dart null-safety
- **State Management**: Provider
- **Backend**: Firebase (Auth, Firestore, Storage, Functions)
- **Maps**: Google Maps Flutter
- **Localization**: Flutter Intl with Arabic RTL support
- **UI**: Material Design 3 with custom RTL theme

### Backend (Firebase Cloud Functions)
- **Runtime**: Node.js 18
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: Firestore
- **Storage**: Firebase Storage
- **Authentication**: Firebase Auth
- **Payments**: Stripe integration
- **Notifications**: Firebase Cloud Messaging

### Admin Dashboard (Next.js)
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI
- **Charts**: Recharts
- **Authentication**: Firebase Auth

## 📱 Mobile App Features

### User Types
- **Customers**: Browse and book artisan services
- **Artisans**: Manage profile, services, and bookings

### Core Functionality
- User registration and authentication
- Profile management with photo uploads
- Service browsing with filters and search
- Real-time booking system
- In-app messaging and notifications
- Payment processing
- Rating and review system
- Location-based discovery

### Arabic RTL Support
- Complete right-to-left layout
- Arabic typography with Cairo font
- Localized content and UI
- Cultural considerations for Iraqi market

## 🛠️ Setup Instructions

### Prerequisites

- **Flutter SDK**: 3.16.0 or higher
- **Node.js**: 18.0.0 or higher
- **Firebase CLI**: Latest version
- **Git**: For version control

### 1. Clone Repository

```bash
git clone <repository-url>
cd artisan-marketplace
```

### 2. Firebase Setup

1. **Create Firebase Project**:
   ```bash
   firebase login
   firebase projects:create artisan-marketplace
   ```

2. **Initialize Firebase**:
   ```bash
   firebase init
   # Select: Functions, Firestore, Storage, Hosting
   ```

3. **Configure Services**:
   - Enable Authentication (Email/Password, Phone)
   - Create Firestore database
   - Set up Storage bucket
   - Configure Cloud Functions

### 3. Mobile App Setup

```bash
cd mobile/flutter_app

# Install dependencies
flutter pub get

# Configure Firebase
# Copy google-services.json to android/app/
# Copy GoogleService-Info.plist to ios/Runner/

# Run the app
flutter run
```

### 4. Backend Setup

```bash
cd backend/functions

# Install dependencies
npm install

# Build TypeScript
npm run build

# Deploy functions
firebase deploy --only functions
```

### 5. Admin Dashboard Setup

```bash
cd web/admin_dashboard

# Install dependencies
npm install

# Create environment file
cp .env.local.template .env.local
# Edit .env.local with your Firebase config

# Run development server
npm run dev
```

## 🔧 Configuration

### Environment Variables

#### Mobile App
```dart
// lib/core/config/firebase_config.dart
class FirebaseConfig {
  static const String projectId = 'your-project-id';
  static const String apiKey = 'your-api-key';
  // ... other config
}
```

#### Backend Functions
```env
# .env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

#### Admin Dashboard
```env
# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

## 📊 Database Schema

### Collections

#### Users
```typescript
interface User {
  uid: string;
  email: string;
  name: string;
  phone: string;
  userType: 'customer' | 'artisan';
  profileImage?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  rating: number;
  totalReviews: number;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### Artisans
```typescript
interface Artisan {
  userId: string;
  name: string;
  category: string;
  bio?: string;
  services: Service[];
  location: Location;
  rating: number;
  totalBookings: number;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### Services
```typescript
interface Service {
  artisanId: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  category: string;
  images: string[];
  isAvailable: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### Bookings
```typescript
interface Booking {
  userId: string;
  artisanId: string;
  serviceId: string;
  scheduledDate: Timestamp;
  scheduledTime: string;
  address: string;
  location: Location;
  notes?: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  estimatedPrice: number;
  actualPrice?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 🔐 Security

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Artisans are readable by all, writable by owner
    match /artisans/{artisanId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Services are readable by all authenticated users
    match /services/{serviceId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.artisanId;
    }
    
    // Bookings are readable by participants only
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == resource.data.artisanId);
    }
  }
}
```

## 🚀 Deployment

### Mobile App

#### Android
```bash
# Build release APK
flutter build apk --release

# Build App Bundle for Play Store
flutter build appbundle --release
```

#### iOS
```bash
# Build for iOS
flutter build ios --release
# Archive in Xcode and upload to App Store Connect
```

### Backend
```bash
cd backend/functions
npm run build
firebase deploy --only functions
```

### Admin Dashboard
```bash
cd web/admin_dashboard
npm run build
firebase deploy --only hosting
```

## 📈 Monitoring & Analytics

### Firebase Analytics
- User engagement tracking
- Custom events for bookings and payments
- Conversion funnel analysis
- Geographic user distribution

### Performance Monitoring
- App startup time
- Network request performance
- Custom traces for critical user flows
- Crash reporting and error tracking

## 🧪 Testing

### Mobile App Testing
```bash
cd mobile/flutter_app

# Run unit tests
flutter test

# Run integration tests
flutter drive --target=test_driver/app.dart
```

### Backend Testing
```bash
cd backend/functions

# Run unit tests
npm test

# Run integration tests
npm run test:integration
```

### Web App Testing
```bash
cd web/admin_dashboard

# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow Flutter/Dart style guide
- Use TypeScript for backend and web
- Write comprehensive tests
- Document new features
- Follow Arabic RTL design principles

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- [Flutter Documentation](https://flutter.dev/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)

### Community
- [GitHub Issues](https://github.com/your-org/artisan-marketplace/issues)
- [Discord Community](https://discord.gg/your-community)
- [Email Support](mailto:support@artisanmarketplace.com)

## 🗺️ Roadmap

### Phase 1 (Current)
- [x] Basic user authentication
- [x] Artisan profile management
- [x] Service browsing and booking
- [x] Payment integration
- [x] Admin dashboard

### Phase 2 (Q2 2024)
- [ ] Real-time chat
- [ ] Push notifications
- [ ] Advanced search filters
- [ ] Multi-language support
- [ ] Offline functionality

### Phase 3 (Q3 2024)
- [ ] AI-powered recommendations
- [ ] Video calling for consultations
- [ ] Advanced analytics dashboard
- [ ] Mobile payments integration
- [ ] Social features

## 🙏 Acknowledgments

- Flutter team for the amazing framework
- Firebase team for the robust backend services
- Arabic typography community for RTL support
- Iraqi artisan community for inspiration

---

**Built with ❤️ for the Iraqi artisan community**
