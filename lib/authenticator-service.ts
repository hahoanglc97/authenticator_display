import { authenticator } from 'otplib';

export class AuthenticatorService {
  /**
   * Generate a new secret for the authenticator
   */
  static generateSecret(): string {
    return authenticator.generateSecret();
  }

  /**
   * Generate the current TOTP token for a given secret
   */
  static generateToken(secret: string): string {
    return authenticator.generate(secret);
  }

  /**
   * Verify if a token is valid for the given secret
   */
  static verifyToken(token: string, secret: string): boolean {
    try {
      return authenticator.verify({ token, secret });
    } catch (error) {
      console.error('Token verification error:', error);
      return false;
    }
  }

  /**
   * Generate QR code URI for Google Authenticator
   */
  static generateQRCodeUri(email: string, serviceName: string, secret: string): string {
    return authenticator.keyuri(email, serviceName, secret);
  }

  /**
   * Get time remaining until next token refresh (in seconds)
   */
  static getTimeRemaining(): number {
    const now = Math.floor(Date.now() / 1000);
    return 30 - (now % 30);
  }

  /**
   * Format token with space in the middle (123 456)
   */
  static formatToken(token: string): string {
    return `${token.slice(0, 3)} ${token.slice(3, 6)}`;
  }
}

// Example usage for future 2FA implementation:
/*
// Generate secret for user
const secret = AuthenticatorService.generateSecret();

// User enters token from their authenticator app
const userToken = "123456";

// Verify the token
const isValid = AuthenticatorService.verifyToken(userToken, secret);
if (isValid) {
  // Grant access
} else {
  // Deny access
}
*/
