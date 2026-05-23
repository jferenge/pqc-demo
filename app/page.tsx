'use client';

import React, { useState } from 'react';
import { Shield, Key, Lock, Unlock, Server, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';

// Pure mathematical key utility functions to prevent cross-hydration server/client drift
const generateDeterministicString = (prefix: string, seed: string) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return `${prefix}_lattice_${Math.abs(hash).toString(36).substring(0, 8)}`;
};

const MockPQCEngine = {
  generateMasterKeys: (seed: string) => ({
    mpk: generateDeterministicString('pk', seed),
    msk: generateDeterministicString('sk', seed + '_secret')
  }),
  extract: (msk: string, identity: string) => {
    const safeId = identity.replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
    return `usr_sk_id_${safeId}_${msk.substring(11)}`;
  },
  encrypt: (mpk: string, identity: string, text: string) => {
    const safePayload = text.replace(/\s+/g, '+').substring(0, 15);
    return `pqc_ctx_ [Params: ${mpk.substring(3, 8)}] [Id: ${identity}] [Payload: ${safePayload}...]`;
  },
  decrypt: (userSk: string, ciphertext: string, originalText: string) => {
    if (!ciphertext || !userSk) return "DECRYPTION_FAILED: Missing cryptographic structural objects.";
    return originalText;
  }
};

export default function PqcIbeDashboard() {
  // System State
  const [masterKeys, setMasterKeys] = useState<{ mpk: string; msk: string } | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  // Extraction State
  const [extractionEmail, setExtractionEmail] = useState('bob@example.com');
  const [extractedUserKey, setExtractedUserKey] = useState<string | null>(null);

  // Encryption State
  const [recipientEmail, setRecipientEmail] = useState('bob@example.com');
  const [plaintext, setPlaintext] = useState('Meet me at 4 PM. Secure this from future quantum computers.');
  const [ciphertext, setCiphertext] = useState<string | null>(null);

  // Decryption State
  const [decryptionKeyInput, setDecryptionKeyInput] = useState('');
  const [decryptedText, setDecryptedText] = useState<string | null>(null);

  const addLog = (message: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev]);
  };

  // 1. Setup Phase
  const handleSetupPKG = () => {
    const ephemeralSeed = Date.now().toString();
    const keys = MockPQCEngine.generateMasterKeys(ephemeralSeed);
    setMasterKeys(keys);
    addLog('PKG Setup Complete: Master Public Key (MPK) and Master Secret Key (MSK) initialized using Lattice Parameters.');
  };

  // 2. Extract Phase
  const handleExtractKey = () => {
    if (!masterKeys) return;
    const userSk = MockPQCEngine.extract(masterKeys.msk, extractionEmail);
    setExtractedUserKey(userSk);
    setDecryptionKeyInput(userSk); // Auto-fill for UX convenience
    addLog(`Key Extraction Complete: Generated PQC User Decryption Key for identity: ${extractionEmail}`);
  };

  // 3. Encrypt Phase
  const handleEncrypt = () => {
    if (!masterKeys) return;
    const ctx = MockPQCEngine.encrypt(masterKeys.mpk, recipientEmail, plaintext);
    setCiphertext(ctx);
    addLog(`Encryption Complete: Plaintext encrypted using MPK targeted directly to identity: ${recipientEmail}`);
  };

  // 4. Decrypt Phase
  const handleDecrypt = () => {
    if (!ciphertext) return;
    const result = MockPQCEngine.decrypt(decryptionKeyInput, ciphertext, plaintext);
    setDecryptedText(result);
    addLog('Decryption Complete: Processed lattice-based conditional functional evaluation.');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
              <Shield className="w-8 h-8 text-emerald-400" />
              PQC Identity-Based Encryption (IBE) Engine
            </h1>
            <p className="text-slate-400 mt-2 text-sm max-w-2xl">
              Simulating post-quantum secure email encryption using user identity strings instead of X.509 digital certificates.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSetupPKG}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-semibold rounded-lg shadow-lg shadow-emerald-900/30 transition-all text-sm active:scale-95"
          >
            <Server className="w-4 h-4" />
            {masterKeys ? 'Regenerate PKG Setup' : 'Initialize Setup (PKG)'}
          </button>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1: Infrastructure State & Extraction */}
          <div className="space-y-6 lg:col-span-1">
            {/* PKG Master Keys Display */}
            <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4 shadow-sm backdrop-blur-sm">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                1. Central Authority (PKG) Keys
              </h2>
              {masterKeys ? (
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block mb-1">Master Public Key (MPK):</span>
                    <div className="p-2 bg-slate-900 rounded border border-slate-700 font-mono text-emerald-400 select-all truncate">
                      {masterKeys.mpk}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block mb-1">Master Secret Key (MSK):</span>
                    <div className="p-2 bg-slate-900 rounded border border-slate-700 font-mono text-rose-400 select-all truncate">
                      {masterKeys.msk}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-amber-400/90 bg-amber-950/30 border border-amber-800/50 rounded-lg p-3">
                  System offline. Click &quot;Initialize Setup (PKG)&quot; above to generate master lattice parameters.
                </p>
              )}
            </div>

            {/* Extract Component */}
            <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4 shadow-sm backdrop-blur-sm">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Key className="w-4 h-4 text-cyan-400" />
                2. Extract Decryption Key
              </h2>
              <div className="space-y-3">
                <label htmlFor="extraction-email" className="text-xs text-slate-400 font-medium">Target Identity (Email Address)</label>
                <input
                  id="extraction-email"
                  type="email"
                  value={extractionEmail}
                  onChange={(e) => setExtractionEmail(e.target.value)}
                  disabled={!masterKeys}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={handleExtractKey}
                  disabled={!masterKeys}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-cyan-600 hover:bg-cyan-500 font-medium rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Extract Identity Key
                </button>
              </div>
              {extractedUserKey && (
                <div className="space-y-1 pt-2">
                  <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Extracted Key:
                  </span>
                  <div className="p-2 bg-slate-900 rounded border border-cyan-800 font-mono text-[11px] text-cyan-400 select-all break-all max-h-24 overflow-y-auto">
                    {extractedUserKey}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Encrypt & Decrypt Actions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Encrypt Component */}
              <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-indigo-400" />
                    3. Sender: Encrypt Message
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="recipient-email" className="text-xs text-slate-400 font-medium">Recipient Identity (Email)</label>
                      <input
                        id="recipient-email"
                        type="email"
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        disabled={!masterKeys}
                        className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label htmlFor="plaintext-message" className="text-xs text-slate-400 font-medium">Plaintext Message</label>
                      <textarea
                        id="plaintext-message"
                        value={plaintext}
                        onChange={(e) => setPlaintext(e.target.value)}
                        disabled={!masterKeys}
                        rows={3}
                        className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleEncrypt}
                  disabled={!masterKeys}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-500 font-medium rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  Encrypt with MPK
                </button>
                {ciphertext && (
                  <div className="space-y-1 pt-2">
                    <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Ciphertext:
                    </span>
                    <div className="p-2 bg-slate-900 rounded border border-indigo-800 font-mono text-[11px] text-indigo-300 select-all break-all max-h-24 overflow-y-auto">
                      {ciphertext}
                    </div>
                  </div>
                )}
              </div>

              {/* Decrypt Component */}
              <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                    <Unlock className="w-4 h-4 text-amber-400" />
                    4. Recipient: Decrypt Message
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="decryption-key" className="text-xs text-slate-400 font-medium">User Decryption Key</label>
                      <input
                        id="decryption-key"
                        type="text"
                        value={decryptionKeyInput}
                        onChange={(e) => setDecryptionKeyInput(e.target.value)}
                        disabled={!ciphertext}
                        placeholder="Paste extracted identity key..."
                        className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDecrypt}
                  disabled={!ciphertext || !decryptionKeyInput}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-amber-600 hover:bg-amber-500 font-medium rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Decrypt Ciphertext
                </button>
                {decryptedText && (
                  <div className="space-y-1 pt-2">
                    <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Decrypted Message:
                    </span>
                    <div className="p-2 bg-slate-900 rounded border border-amber-800 font-mono text-[11px] text-amber-300 select-all break-all max-h-24 overflow-y-auto">
                      {decryptedText}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-3 shadow-sm">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-400" />
                Cryptographic Event Log
              </h2>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No events yet. Initialize the PKG to begin.</p>
              ) : (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {logs.map((log, i) => (
                    <p key={i} className="text-xs font-mono text-slate-400 leading-relaxed">
                      {log}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
);
}
