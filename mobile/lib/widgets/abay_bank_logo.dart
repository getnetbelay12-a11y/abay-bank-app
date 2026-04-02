import 'package:flutter/material.dart';

class AbayBankLogo extends StatelessWidget {
  const AbayBankLogo({
    super.key,
    this.width = 120,
  });

  final double width;

  @override
  Widget build(BuildContext context) {
    return Image.asset(
      'assets/images/abay-bank-logo.png',
      width: width,
      fit: BoxFit.contain,
      errorBuilder: (context, error, stackTrace) {
        return SizedBox(
          width: width,
          child: const Text(
            'Abay Bank',
            textAlign: TextAlign.center,
          ),
        );
      },
    );
  }
}
