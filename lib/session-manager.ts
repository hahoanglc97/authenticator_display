// Session Management Utilities
export class SessionManager {
  private static readonly STORAGE_KEY = 'nurui_auth';
  private static readonly SESSION_DURATION = 30 * 60 * 1000; // 30 minutes
  private static readonly WARNING_THRESHOLD = 5 * 60 * 1000; // 5 minutes

  /**
   * Create a new session
   */
  static createSession(user: { email: string }): void {
    const sessionData = {
      user,
      timestamp: Date.now(),
      sessionId: this.generateSessionId(),
      expiresAt: Date.now() + this.SESSION_DURATION
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessionData));
    console.log('Session created:', {
      sessionId: sessionData.sessionId,
      expiresAt: new Date(sessionData.expiresAt),
      duration: this.SESSION_DURATION / 60000 + ' minutes'
    });
  }

  /**
   * Get current session data
   */
  static getSession(): any | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error reading session:', error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Check if session is valid
   */
  static isSessionValid(): boolean {
    const session = this.getSession();
    if (!session || !session.timestamp) return false;
    
    const now = Date.now();
    const isValid = now < session.expiresAt;
    
    if (!isValid) {
      console.log('Session expired at:', new Date(session.expiresAt));
      this.clearSession();
    }
    
    return isValid;
  }

  /**
   * Refresh/extend current session
   */
  static refreshSession(): boolean {
    const session = this.getSession();
    if (!session || !this.isSessionValid()) return false;
    
    const refreshedSession = {
      ...session,
      timestamp: Date.now(),
      sessionId: this.generateSessionId(),
      expiresAt: Date.now() + this.SESSION_DURATION
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(refreshedSession));
    console.log('Session refreshed:', {
      newSessionId: refreshedSession.sessionId,
      newExpiresAt: new Date(refreshedSession.expiresAt)
    });
    
    return true;
  }

  /**
   * Get remaining session time in milliseconds
   */
  static getTimeRemaining(): number {
    const session = this.getSession();
    if (!session || !session.expiresAt) return 0;
    
    const remaining = session.expiresAt - Date.now();
    return Math.max(0, remaining);
  }

  /**
   * Check if session is expiring soon
   */
  static isExpiringSoon(): boolean {
    return this.getTimeRemaining() <= this.WARNING_THRESHOLD;
  }

  /**
   * Clear session data
   */
  static clearSession(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    console.log('Session cleared');
  }

  /**
   * Generate unique session ID
   */
  private static generateSessionId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Format time remaining for display
   */
  static formatTimeRemaining(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  /**
   * Set up automatic session monitoring
   */
  static startSessionMonitoring(onExpiry: () => void, onWarning?: () => void): () => void {
    const interval = setInterval(() => {
      if (!this.isSessionValid()) {
        onExpiry();
        clearInterval(interval);
        return;
      }

      if (onWarning && this.isExpiringSoon()) {
        const remaining = this.getTimeRemaining();
        if (remaining <= this.WARNING_THRESHOLD && remaining > this.WARNING_THRESHOLD - 1000) {
          onWarning();
        }
      }
    }, 1000);

    // Return cleanup function
    return () => clearInterval(interval);
  }
}

// Example usage:
/*
// Create session
SessionManager.createSession({ email: 'user@example.com' });

// Check if valid
if (SessionManager.isSessionValid()) {
  console.log('User is authenticated');
}

// Get time remaining
const remaining = SessionManager.getTimeRemaining();
console.log('Session expires in:', SessionManager.formatTimeRemaining(remaining));

// Set up monitoring
const cleanup = SessionManager.startSessionMonitoring(
  () => console.log('Session expired!'),
  () => console.log('Session expiring soon!')
);

// Clean up when component unmounts
cleanup();
*/
