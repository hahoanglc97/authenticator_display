"use client";
import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { FloatingCard } from '@/components/ui/floating-card';
import GradientButton from '@/components/nurui/gradient-button';
import { Clock, RefreshCw, AlertTriangle } from 'lucide-react';

export function SessionStatus() {
  const { sessionTimeRemaining, refreshSession, isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return null;

  const formatTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const isExpiringSoon = sessionTimeRemaining < 5 * 60 * 1000; // Less than 5 minutes

  return (
    // <div className="fixed inset-0 flex items-center justify-center">
      <FloatingCard  glow hover className={isExpiringSoon ? 'border-yellow-500/30' : ''}>
        <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isExpiringSoon ? 'text-yellow-400' : 'text-green-400'}`} />
          <h4 className="text-sm font-semibold text-white">Session Status</h4>
        </div>
        
        <div className="space-y-2">
          <div className="items-center">
            <span className="text-xs text-gray-300">User: </span>
            <span className="text-xs text-green-400 font-mono">{user?.email}</span>
          </div>

          <div className="items-center">
            <span className="text-xs text-gray-300">Time remaining: </span>
            <span className={`text-xs font-mono ${isExpiringSoon ? 'text-yellow-400' : 'text-green-400'}`}>
              {formatTime(sessionTimeRemaining)}
            </span>
          </div>
          
          {isExpiringSoon && (
            <div className="flex items-center gap-1 text-yellow-400 text-xs">
              <AlertTriangle className="w-3 h-3" />
              <span>Session expiring soon!</span>
            </div>
          )}
        </div>
        
        <div className="pt-2">
          <GradientButton
            text="Extend Session"
            onClick={refreshSession}
            colors={["#10b981", "#059669"]}
            className="w-full text-xs"
          />
        </div>
      </div>
    </FloatingCard>
    // </div>
  );
}
