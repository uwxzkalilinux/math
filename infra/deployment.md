# Deployment Guide

This guide covers deploying the Artisan Marketplace application to production.

## Prerequisites

- Firebase project set up
- Google Cloud Platform account
- Domain name (optional)
- SSL certificate (if using custom domain)

## 1. Mobile App Deployment

### Android (Google Play Store)

1. **Build Release APK**:
   ```bash
   cd mobile/flutter_app
   flutter build apk --release
   ```

2. **Build App Bundle**:
   ```bash
   flutter build appbundle --release
   ```

3. **Upload to Play Console**:
   - Go to [Google Play Console](https://play.google.com/console)
   - Create new application
   - Upload the `.aab` file
   - Fill in store listing details
   - Submit for review

### iOS (App Store)

1. **Build for iOS**:
   ```bash
   cd mobile/flutter_app
   flutter build ios --release
   ```

2. **Archive in Xcode**:
   - Open `ios/Runner.xcworkspace` in Xcode
   - Select "Any iOS Device" as target
   - Product > Archive
   - Upload to App Store Connect

3. **Submit to App Store**:
   - Go to [App Store Connect](https://appstoreconnect.apple.com)
   - Create new app
   - Upload build
   - Submit for review

## 2. Backend Deployment (Firebase Cloud Functions)

### Deploy Functions

```bash
cd backend/functions
npm install
npm run build
firebase deploy --only functions
```

### Environment Variables

Set environment variables for production:

```bash
firebase functions:config:set \
  stripe.secret_key="sk_live_..." \
  twilio.account_sid="AC..." \
  twilio.auth_token="..." \
  email.from="noreply@artisanmarketplace.com"
```

### Monitor Functions

```bash
# View logs
firebase functions:log

# View metrics
firebase functions:log --only api
```

## 3. Web App Deployment (Firebase Hosting)

### Build and Deploy

```bash
cd web/admin_dashboard
npm install
npm run build
firebase deploy --only hosting
```

### Custom Domain (Optional)

1. **Add Custom Domain**:
   ```bash
   firebase hosting:channel:deploy production --only hosting
   ```

2. **Configure DNS**:
   - Add A record pointing to Firebase hosting IP
   - Add CNAME record for www subdomain

3. **SSL Certificate**:
   - Firebase automatically provides SSL certificates
   - Custom domains get free SSL certificates

## 4. Database Setup

### Firestore Indexes

Create composite indexes for queries:

```bash
# Create indexes via Firebase CLI
firebase firestore:indexes
```

Required indexes:
- `users` collection: `userType + isActive`
- `bookings` collection: `userId + createdAt`
- `bookings` collection: `artisanId + status`
- `services` collection: `category + isActive`
- `reviews` collection: `artisanId + createdAt`

### Security Rules

Deploy security rules:

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage
```

## 5. Monitoring and Analytics

### Firebase Analytics

1. **Enable Analytics**:
   - Go to Firebase Console > Analytics
   - Enable Google Analytics
   - Configure events tracking

2. **Custom Events**:
   ```dart
   // Track booking creation
   FirebaseAnalytics.instance.logEvent(
     name: 'booking_created',
     parameters: {
       'service_category': 'carpentry',
       'booking_value': 150.0,
     },
   );
   ```

### Performance Monitoring

1. **Enable Performance**:
   - Add Firebase Performance SDK
   - Configure custom traces
   - Monitor app startup time

2. **Custom Traces**:
   ```dart
   final trace = FirebasePerformance.instance.newTrace('booking_flow');
   await trace.start();
   // ... booking logic
   await trace.stop();
   ```

### Crashlytics

1. **Enable Crashlytics**:
   - Add Firebase Crashlytics SDK
   - Configure crash reporting
   - Set up alerts

2. **Custom Logging**:
   ```dart
   FirebaseCrashlytics.instance.log('User started booking process');
   FirebaseCrashlytics.instance.recordError(error, stackTrace);
   ```

## 6. CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: |
          cd backend/functions
          npm install
          
      - name: Build functions
        run: |
          cd backend/functions
          npm run build
          
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: artisan-marketplace
```

### Flutter CI/CD

Create `.github/workflows/flutter.yml`:

```yaml
name: Flutter CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.16.0'
          
      - name: Install dependencies
        run: cd mobile/flutter_app && flutter pub get
        
      - name: Run tests
        run: cd mobile/flutter_app && flutter test
        
      - name: Build APK
        run: cd mobile/flutter_app && flutter build apk --release
```

## 7. Production Checklist

### Pre-deployment

- [ ] All tests passing
- [ ] Security rules configured
- [ ] Environment variables set
- [ ] Database indexes created
- [ ] SSL certificates configured
- [ ] Monitoring enabled
- [ ] Backup strategy implemented

### Post-deployment

- [ ] Smoke tests passed
- [ ] Performance monitoring active
- [ ] Error tracking configured
- [ ] Analytics working
- [ ] User feedback collection
- [ ] Support channels ready

## 8. Scaling Considerations

### Database Scaling

- Use Firestore composite indexes
- Implement pagination for large datasets
- Consider data archiving strategies
- Monitor query performance

### Functions Scaling

- Set appropriate memory limits
- Use connection pooling
- Implement caching strategies
- Monitor execution time

### Storage Scaling

- Implement image optimization
- Use CDN for static assets
- Set up automatic cleanup
- Monitor storage usage

## 9. Backup and Recovery

### Firestore Backup

```bash
# Create backup
gcloud firestore export gs://your-backup-bucket/backup-$(date +%Y%m%d)

# Restore from backup
gcloud firestore import gs://your-backup-bucket/backup-20240101
```

### Functions Backup

```bash
# Backup functions code
git tag v1.0.0
git push origin v1.0.0
```

## 10. Security Best Practices

### API Security

- Implement rate limiting
- Use API keys for external services
- Validate all inputs
- Use HTTPS everywhere

### Data Security

- Encrypt sensitive data
- Use secure authentication
- Implement proper authorization
- Regular security audits

### Monitoring

- Set up alerts for anomalies
- Monitor failed authentication attempts
- Track suspicious activities
- Regular security updates

## Troubleshooting

### Common Issues

1. **Deployment fails**: Check Firebase CLI version and permissions
2. **Functions timeout**: Increase timeout and memory limits
3. **Database errors**: Check security rules and indexes
4. **Storage upload fails**: Verify storage rules and file size limits

### Debug Commands

```bash
# Check deployment status
firebase projects:list

# View function logs
firebase functions:log --only api

# Test functions locally
firebase emulators:start

# Check hosting status
firebase hosting:channel:list
```
