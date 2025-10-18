import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class LanguageProvider with ChangeNotifier {
  Locale _locale = const Locale('ar', 'IQ');
  bool _isRTL = true;
  
  Locale get locale => _locale;
  bool get isRTL => _isRTL;
  
  LanguageProvider() {
    _loadLanguage();
  }
  
  Future<void> _loadLanguage() async {
    final prefs = await SharedPreferences.getInstance();
    final languageCode = prefs.getString('language_code') ?? 'ar';
    final countryCode = prefs.getString('country_code') ?? 'IQ';
    
    _locale = Locale(languageCode, countryCode);
    _isRTL = languageCode == 'ar';
    notifyListeners();
  }
  
  Future<void> setLanguage(Locale locale) async {
    _locale = locale;
    _isRTL = locale.languageCode == 'ar';
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('language_code', locale.languageCode);
    await prefs.setString('country_code', locale.countryCode ?? '');
    
    notifyListeners();
  }
  
  void toggleLanguage() {
    if (_locale.languageCode == 'ar') {
      setLanguage(const Locale('en', 'US'));
    } else {
      setLanguage(const Locale('ar', 'IQ'));
    }
  }
}
