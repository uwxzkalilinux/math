import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/providers/language_provider.dart';
import '../../core/localization/app_localizations.dart';
import '../../widgets/category_card.dart';
import '../../widgets/artisan_card.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = Provider.of<LanguageProvider>(context);
    
    return Scaffold(
      appBar: AppBar(
        title: Text(AppLocalizations.of(context).appTitle),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {
              // TODO: Navigate to notifications
            },
          ),
          IconButton(
            icon: const Icon(Icons.language),
            onPressed: () {
              languageProvider.toggleLanguage();
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: languageProvider.isRTL 
            ? CrossAxisAlignment.end 
            : CrossAxisAlignment.start,
          children: [
            // Welcome Section
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Theme.of(context).colorScheme.primary,
                    Theme.of(context).colorScheme.secondary,
                  ],
                  begin: languageProvider.isRTL 
                    ? Alignment.centerRight 
                    : Alignment.centerLeft,
                  end: languageProvider.isRTL 
                    ? Alignment.centerLeft 
                    : Alignment.centerRight,
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: languageProvider.isRTL 
                  ? CrossAxisAlignment.end 
                  : CrossAxisAlignment.start,
                children: [
                  Text(
                    AppLocalizations.of(context).welcome,
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    languageProvider.isRTL 
                      ? 'اكتشف أفضل الحرفيين في منطقتك' 
                      : 'Discover the best artisans in your area',
                    style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                      color: Colors.white70,
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Search Bar
            Container(
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.surface,
                borderRadius: BorderRadius.circular(12),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: TextField(
                decoration: InputDecoration(
                  hintText: languageProvider.isRTL 
                    ? 'ابحث عن خدمة أو حرفي...' 
                    : 'Search for service or artisan...',
                  prefixIcon: const Icon(Icons.search),
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 12,
                  ),
                ),
                onSubmitted: (value) {
                  // TODO: Navigate to search results
                },
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Categories Section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  AppLocalizations.of(context).categories,
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                TextButton(
                  onPressed: () {
                    // TODO: Navigate to all categories
                  },
                  child: Text(
                    languageProvider.isRTL ? 'عرض الكل' : 'View All',
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Categories Grid
            SizedBox(
              height: 120,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: 6,
                itemBuilder: (context, index) {
                  final categories = [
                    {'name': languageProvider.isRTL ? 'النجارة' : 'Carpentry', 'icon': Icons.build},
                    {'name': languageProvider.isRTL ? 'السباكة' : 'Plumbing', 'icon': Icons.plumbing},
                    {'name': languageProvider.isRTL ? 'الكهرباء' : 'Electrical', 'icon': Icons.electrical_services},
                    {'name': languageProvider.isRTL ? 'الدهان' : 'Painting', 'icon': Icons.format_paint},
                    {'name': languageProvider.isRTL ? 'الحدادة' : 'Blacksmithing', 'icon': Icons.construction},
                    {'name': languageProvider.isRTL ? 'الخياطة' : 'Tailoring', 'icon': Icons.content_cut},
                  ];
                  
                  return Padding(
                    padding: const EdgeInsets.only(right: 12),
                    child: CategoryCard(
                      name: categories[index]['name'] as String,
                      icon: categories[index]['icon'] as IconData,
                      onTap: () {
                        // TODO: Navigate to category
                      },
                    ),
                  );
                },
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Featured Artisans Section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  languageProvider.isRTL ? 'الحرفيين المميزين' : 'Featured Artisans',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                TextButton(
                  onPressed: () {
                    // TODO: Navigate to all artisans
                  },
                  child: Text(
                    languageProvider.isRTL ? 'عرض الكل' : 'View All',
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Featured Artisans List
            ListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: 3,
              itemBuilder: (context, index) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: ArtisanCard(
                    name: languageProvider.isRTL 
                      ? 'أحمد النجار' 
                      : 'Ahmed Al-Najjar',
                    category: languageProvider.isRTL 
                      ? 'نجار' 
                      : 'Carpenter',
                    rating: 4.8,
                    reviews: 124,
                    price: '50',
                    onTap: () {
                      // TODO: Navigate to artisan profile
                    },
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
