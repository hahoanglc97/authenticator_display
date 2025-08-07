"use client";
import React, { useState, useEffect } from 'react';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { FloatingCard } from '@/components/ui/floating-card';
import GradientButton from '@/components/nurui/gradient-button';
import { Copy, RefreshCw, QrCode, Shield } from 'lucide-react';

interface GoogleAuthenticatorProps {
  userEmail: string;
  serviceName?: string;
}

export function GoogleAuthenticator({ userEmail, serviceName = "NurUI Dashboard" }: GoogleAuthenticatorProps) {
  const [secret, setSecret] = useState<string>('');
  const [currentToken, setCurrentToken] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState<number>(30);
  const [showQR, setShowQR] = useState<boolean>(false);
  const [showImport, setShowImport] = useState<boolean>(false);
  const [importSecret, setImportSecret] = useState<string>('');
  const [isSetup, setIsSetup] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  // Generate secret and QR code on component mount
  useEffect(() => {
    // Check if secret exists in localStorage
    const savedSecret = localStorage.getItem('nurui_auth_secret');
    if (savedSecret) {
      setSecret(savedSecret);
      setIsSetup(true);
    }
  }, []);

  // Generate TOTP token every second
  useEffect(() => {
    if (!secret) return;

    const updateToken = () => {
      try {
        // Set authenticator options for better compatibility
        authenticator.options = {
          step: 30,        // 30-second window (standard)
          window: 1        // Allow 1 step tolerance
        };
        
        const token = authenticator.generate(secret);
        setCurrentToken(token);
        
        // Calculate time remaining (TOTP updates every 30 seconds)
        const now = Math.floor(Date.now() / 1000);
        const remaining = 30 - (now % 30);
        setTimeRemaining(remaining);
      } catch (error) {
        console.error('Error generating token:', error);
      }
    };

    updateToken();
    const interval = setInterval(updateToken, 1000);

    return () => clearInterval(interval);
  }, [secret]);


  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000); // Hide after 2 seconds
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const importExistingSecret = () => {
    if (importSecret.trim()) {
      const cleanSecret = importSecret.replace(/\s/g, '').toUpperCase();
      setSecret(cleanSecret);
      localStorage.setItem('nurui_auth_secret', cleanSecret);
      setIsSetup(true);
      setShowImport(false);
      setImportSecret('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Token Display */}
      <FloatingCard glow hover>
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">Google Authenticator</h3>
          </div>
          
          {isSetup && currentToken ? (
            <>
              <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                <div className="text-3xl font-mono text-green-400 tracking-widest mb-2">
                  {currentToken.slice(0, 3)} {currentToken.slice(3, 6)}
                </div>
                <div className="text-sm text-gray-400">
                  Refreshes in {timeRemaining}s
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${(timeRemaining / 30) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => copyToClipboard(currentToken)}
                  className={`inline-flex items-center gap-2 px-4 py-2 ${
                    copySuccess 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white rounded-lg transition-colors text-sm`}
                >
                  <Copy className="w-4 h-4" />
                  {copySuccess ? 'Copied!' : 'Copy Code'}
                </button>
                <button
                  onClick={() => setShowImport(!showImport)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm"
                >
                  📱 Import Existing
                </button>
              </div>
              
            </>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-gray-300">Set up Google Authenticator for your account</p>
              <div className="flex gap-2 justify-center">
                <GradientButton
                  text="Import Existing"
                  onClick={() => setShowImport(true)}
                  colors={["#7c3aed", "#5b21b6"]}
                />
              </div>
            </div>
          )}
        </div>
      </FloatingCard> 

      {/* Import Existing Secret */}
      {showImport && (
        <FloatingCard>
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white text-center">Import Existing Authenticator</h4>
            
            <div className="space-y-3 text-sm text-gray-300">
              <p>📱 <strong>From Google Authenticator:</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-4">
                <li>Open Google Authenticator app</li>
                <li>Tap the account you want to import</li>
                <li>Tap the pencil icon (Edit)</li>
                <li>Export accounts or view the secret key</li>
                <li>Copy the secret key and paste it below</li>
              </ol>
              
              <p className="mt-4">🔐 <strong>Or enter your backup secret key:</strong></p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Secret Key:</label>
                <input
                  type="text"
                  value={importSecret}
                  onChange={(e) => setImportSecret(e.target.value)}
                  placeholder="Enter your 32-character secret key (e.g., JBSWY3DPEHPK3PXP)"
                  className="w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 font-mono text-sm"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Secret should be 16+ characters, base32 encoded (A-Z, 2-7)
                </p>
              </div>

              <div className="flex gap-2 justify-center">
                <GradientButton
                  text="Import & Generate Codes"
                  onClick={importExistingSecret}
                  colors={["#10b981", "#059669"]}
                />
                <button
                  onClick={() => setShowImport(false)}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </FloatingCard>
      )}
    </div>
  );
}
