import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart';

class AppLocalizations {
  final Locale locale;
  
  AppLocalizations(this.locale);
  
  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }
  
  static const LocalizationsDelegate<AppLocalizations> delegate = _AppLocalizationsDelegate();
  
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates = [
    delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
  ];
  
  static const List<Locale> supportedLocales = [
    Locale('ar', 'IQ'),
    Locale('en', 'US'),
  ];
  
  // Common strings
  String get appTitle => _localizedValues[locale.languageCode]!['appTitle']!;
  String get welcome => _localizedValues[locale.languageCode]!['welcome']!;
  String get login => _localizedValues[locale.languageCode]!['login']!;
  String get register => _localizedValues[locale.languageCode]!['register']!;
  String get email => _localizedValues[locale.languageCode]!['email']!;
  String get password => _localizedValues[locale.languageCode]!['password']!;
  String get phone => _localizedValues[locale.languageCode]!['phone']!;
  String get name => _localizedValues[locale.languageCode]!['name']!;
  String get artisan => _localizedValues[locale.languageCode]!['artisan']!;
  String get customer => _localizedValues[locale.languageCode]!['customer']!;
  String get home => _localizedValues[locale.languageCode]!['home']!;
  String get profile => _localizedValues[locale.languageCode]!['profile']!;
  String get settings => _localizedValues[locale.languageCode]!['settings']!;
  String get logout => _localizedValues[locale.languageCode]!['logout']!;
  String get search => _localizedValues[locale.languageCode]!['search']!;
  String get categories => _localizedValues[locale.languageCode]!['categories']!;
  String get services => _localizedValues[locale.languageCode]!['services']!;
  String get book => _localizedValues[locale.languageCode]!['book']!;
  String get price => _localizedValues[locale.languageCode]!['price']!;
  String get rating => _localizedValues[locale.languageCode]!['rating']!;
  String get reviews => _localizedValues[locale.languageCode]!['reviews']!;
  String get location => _localizedValues[locale.languageCode]!['location']!;
  String get contact => _localizedValues[locale.languageCode]!['contact']!;
  String get about => _localizedValues[locale.languageCode]!['about']!;
  String get help => _localizedValues[locale.languageCode]!['help']!;
  String get privacy => _localizedValues[locale.languageCode]!['privacy']!;
  String get terms => _localizedValues[locale.languageCode]!['terms']!;
  
  static final Map<String, Map<String, String>> _localizedValues = {
    'ar': {
      'appTitle': 'حرفي',
      'welcome': 'مرحباً بك',
      'login': 'تسجيل الدخول',
      'register': 'إنشاء حساب',
      'email': 'البريد الإلكتروني',
      'password': 'كلمة المرور',
      'phone': 'رقم الهاتف',
      'name': 'الاسم',
      'artisan': 'حرفي',
      'customer': 'عميل',
      'home': 'الرئيسية',
      'profile': 'الملف الشخصي',
      'settings': 'الإعدادات',
      'logout': 'تسجيل الخروج',
      'search': 'البحث',
      'categories': 'الفئات',
      'services': 'الخدمات',
      'book': 'حجز',
      'price': 'السعر',
      'rating': 'التقييم',
      'reviews': 'التقييمات',
      'location': 'الموقع',
      'contact': 'التواصل',
      'about': 'حول',
      'help': 'المساعدة',
      'privacy': 'الخصوصية',
      'terms': 'الشروط',
    },
    'en': {
      'appTitle': 'Artisan Marketplace',
      'welcome': 'Welcome',
      'login': 'Login',
      'register': 'Register',
      'email': 'Email',
      'password': 'Password',
      'phone': 'Phone',
      'name': 'Name',
      'artisan': 'Artisan',
      'customer': 'Customer',
      'home': 'Home',
      'profile': 'Profile',
      'settings': 'Settings',
      'logout': 'Logout',
      'search': 'Search',
      'categories': 'Categories',
      'services': 'Services',
      'book': 'Book',
      'price': 'Price',
      'rating': 'Rating',
      'reviews': 'Reviews',
      'location': 'Location',
      'contact': 'Contact',
      'about': 'About',
      'help': 'Help',
      'privacy': 'Privacy',
      'terms': 'Terms',
    },
  };
}

class _AppLocalizationsDelegate extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();
  
  @override
  bool isSupported(Locale locale) {
    return ['ar', 'en'].contains(locale.languageCode);
  }
  
  @override
  Future<AppLocalizations> load(Locale locale) async {
    return AppLocalizations(locale);
  }
  
  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}
