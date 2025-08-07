"use client";
import { ProtectedRoute } from '@/components/ui/protected-route';
import { useAuth } from '@/lib/auth-context';
import GradientButton from '@/components/nurui/gradient-button';
import { GoogleAuthenticator } from '@/components/ui/google-authenticator';
import { SessionStatus } from '@/components/ui/session-status';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-12">
            <div>
              <h1 className="text-5xl font-bold text-white mb-4">
                Welcome to Hehehehe
              </h1>
              <p className="text-xl text-gray-300">
                Hello, {user?.email}! This is a protected area.
              </p>
            </div>
            <div className="flex gap-4">
              <GradientButton
                text="Logout"
                onClick={logout}
                colors={["#ef4444", "#dc2626"]}
              />
            </div>
          </div>

          {/* Dashboard Content */}
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-8 mb-12">
            <div className="space-y-8">
              <SessionStatus />
              <GoogleAuthenticator 
                userEmail={user?.email || 'admin@nurui.com'} 
                serviceName="NurUI Dashboard"
              />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
