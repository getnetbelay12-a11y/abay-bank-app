import 'package:flutter/material.dart';

import '../../../../widgets/abay_bank_logo.dart';
import '../../../../theme/abay_bank_theme.dart';

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              AbayBankLogo(width: 160),
              SizedBox(height: 20),
              Text(
                'Abay Bank',
                style: TextStyle(
                  color: abayPrimary,
                  fontSize: 28,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 0.4,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
