import 'package:flutter/material.dart';

const Color abayPrimary = Color(0xFF024561);
const Color abayPrimaryDark = Color(0xFF033954);
const Color abaySecondary = Color(0xFF4FA2AB);
const Color abayAccent = Color(0xFFDCA55A);
const Color abayBackground = Color(0xFFF7FBFA);
const Color abaySurfaceAlt = Color(0xFFEEF4F5);
const Color abayBorder = Color(0xFFD6E3E6);
const Color abayCard = Colors.white;
const Color abayText = Color(0xFF0F2F3F);
const Color abayTextSoft = Color(0xFF5E7480);
const Color abaySuccess = Color(0xFF2F7A57);
const Color abaySuccessBg = Color(0xFFE7F2EC);
const Color abayWarning = Color(0xFFB07A2A);
const Color abayWarningBg = Color(0xFFF9F0E1);
const Color abayDanger = Color(0xFFB23A3A);
const Color abayDangerBg = Color(0xFFF9E8E8);
const Color abayInfo = abaySecondary;
const Color abayInfoBg = Color(0xFFE4F1F2);
const Color abaySecondarySoft = Color(0xFFDCECEF);
const Color abayAccentSoft = Color(0xFFF6ECD8);
const Color abayShadow = Color(0x140F2F3F);
const Color abayPrimarySoft = Color(0xFFE8F1F4);
const Color abayBorderStrong = Color(0xFFB8D0D6);
const Color abaySurfaceElevated = Color(0xFFF2F7F8);
const Color abayTextMutedDark = Color(0xFF48616C);

// Backward-compatible aliases for existing imports while screens migrate.
const Color abayPrimaryDeep = abayPrimaryDark;
const Color abayRoseTint = abaySecondarySoft;
const Color abaySurfaceTint = abaySurfaceAlt;
const Color abayMutedText = abayTextSoft;

final ThemeData abayBankTheme = ThemeData(
  useMaterial3: true,
  primaryColor: abayPrimary,
  scaffoldBackgroundColor: abayBackground,
  cardColor: abayCard,
  colorScheme: const ColorScheme(
    brightness: Brightness.light,
    primary: abayPrimary,
    onPrimary: Colors.white,
    secondary: abaySecondary,
    onSecondary: Colors.white,
    error: abayDanger,
    onError: Colors.white,
    surface: abayCard,
    onSurface: abayText,
    tertiary: abayAccent,
    onTertiary: abayText,
  ),
  textTheme: const TextTheme(
    headlineSmall: TextStyle(color: abayText, fontWeight: FontWeight.bold),
    titleLarge: TextStyle(color: abayText, fontWeight: FontWeight.bold),
    titleMedium: TextStyle(color: abayText, fontWeight: FontWeight.w600),
    bodyLarge: TextStyle(color: abayText, fontWeight: FontWeight.w400),
    bodyMedium: TextStyle(color: abayText, fontWeight: FontWeight.w400),
    bodySmall: TextStyle(color: abayTextSoft, fontWeight: FontWeight.w400),
    labelLarge: TextStyle(color: abayPrimary, fontWeight: FontWeight.w700),
  ),
  cardTheme: const CardThemeData(
    elevation: 0,
    color: abayCard,
    margin: EdgeInsets.zero,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.all(Radius.circular(20)),
      side: BorderSide(color: abayBorder),
    ),
  ),
  appBarTheme: const AppBarTheme(
    backgroundColor: Colors.white,
    foregroundColor: abayText,
    elevation: 0,
    centerTitle: false,
  ),
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: abaySurfaceAlt,
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: abayBorder),
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: abayBorder),
    ),
    focusedBorder: const OutlineInputBorder(
      borderRadius: BorderRadius.all(Radius.circular(16)),
      borderSide: BorderSide(color: abaySecondary, width: 1.6),
    ),
  ),
  elevatedButtonTheme: ElevatedButtonThemeData(
    style: ElevatedButton.styleFrom(
      backgroundColor: abayPrimary,
      foregroundColor: Colors.white,
      minimumSize: const Size.fromHeight(52),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  outlinedButtonTheme: OutlinedButtonThemeData(
    style: OutlinedButton.styleFrom(
      foregroundColor: abayPrimary,
      side: const BorderSide(color: abayPrimary),
      minimumSize: const Size.fromHeight(52),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  textButtonTheme: TextButtonThemeData(
    style: TextButton.styleFrom(
      foregroundColor: abayPrimary,
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(
      backgroundColor: abayPrimary,
      foregroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  bottomNavigationBarTheme: const BottomNavigationBarThemeData(
    backgroundColor: Colors.white,
    selectedItemColor: abayPrimary,
    unselectedItemColor: abayMutedText,
    elevation: 10,
    type: BottomNavigationBarType.fixed,
  ),
  navigationBarTheme: const NavigationBarThemeData(
    backgroundColor: Colors.white,
    indicatorColor: Color(0x1A4FA2AB),
    labelTextStyle: WidgetStatePropertyAll(TextStyle(fontWeight: FontWeight.w600)),
  ),
  chipTheme: ChipThemeData(
    backgroundColor: abaySecondarySoft,
    selectedColor: abayPrimarySoft,
    secondarySelectedColor: abayAccentSoft,
    side: const BorderSide(color: abayBorder),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    labelStyle: const TextStyle(color: abayPrimary, fontWeight: FontWeight.w600),
  ),
  dividerTheme: const DividerThemeData(
    color: abayBorder,
    thickness: 1,
    space: 1,
  ),
);
