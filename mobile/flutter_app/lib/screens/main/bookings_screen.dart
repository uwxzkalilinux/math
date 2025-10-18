import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/providers/language_provider.dart';
import '../../core/localization/app_localizations.dart';

class BookingsScreen extends StatelessWidget {
  const BookingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final languageProvider = Provider.of<LanguageProvider>(context);
    
    return Scaffold(
      appBar: AppBar(
        title: Text(languageProvider.isRTL ? 'الحجوزات' : 'Bookings'),
        automaticallyImplyLeading: false,
      ),
      body: const Center(
        child: Text('Bookings Screen - Coming Soon'),
      ),
    );
  }
}
