import React, { useState, useEffect } from 'react';
import { Smartphone, RotateCw, Wifi, Battery, Volume2, Signal, Bell, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PhoneShellProps {
  children: React.ReactNode;
  platform: 'ios' | 'android';
  setPlatform: (p: 'ios' | 'android') => void;
  showShell: boolean;
  setShowShell: (s: boolean) => void;
}

export default function PhoneShell({
  children,
  platform,
  setPlatform,
  showShell,
  setShowShell
}: PhoneShellProps) {
  const [time, setTime] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // Keep time synced with system clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12; // 12-hour format
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulate random campus voting notifications for realistic vibe
  useEffect(() => {
    const alerts = [
      "🔥 DJ K-Wave is trending at Stanford!",
      "🎉 Elena Rose just uploaded a new acoustic track!",
      "⚡ USC is catching up in the Campus Rankings!",
      "🎸 Sunset Surf clip just hit 100 upvotes!",
      "🎤 Golden Boyz verified as Campus Elite!",
      "🌟 A new hip-hop track was uploaded at UC Berkeley!"
    ];

    const triggerNotification = () => {
      const randomAlert = alerts[Math.floor(Math.random() * alerts.length)];
      setNotification(randomAlert);
      setTimeout(() => {
        setNotification(null);
      }, 4500);
    };

    const delay = Math.random() * 20000 + 15000; // between 15s and 35s
    const timer = setTimeout(triggerNotification, delay);
    return () => clearTimeout(timer);
  }, [notification]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex flex-col items-center justify-center p-0 md:p-6 transition-colors duration-500 overflow-hidden">
      {/* Platform and shell controllers for desktop inspect */}
      <div className="hidden lg:flex items-center gap-4 mb-4 bg-slate-900/85 backdrop-blur-md px-4 py-2 rounded-full border border-slate-800 shadow-xl z-50">
        <span className="text-xs font-semibold text-slate-400 font-display flex items-center gap-2">
          <Smartphone size={14} className="text-wave-pink" /> INSPECT HARNESS:
        </span>
        <div className="flex bg-slate-950 p-1 rounded-full border border-slate-800/80">
          <button
            onClick={() => setPlatform('ios')}
            className={`px-3 py-1 rounded-full text-xs font-medium font-sans transition-all duration-300 ${
              platform === 'ios'
                ? 'bg-gradient-to-r from-wave-pink to-wave-purple text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Apple iOS
          </button>
          <button
            onClick={() => setPlatform('android')}
            className={`px-3 py-1 rounded-full text-xs font-medium font-sans transition-all duration-300 ${
              platform === 'android'
                ? 'bg-gradient-to-r from-wave-purple to-wave-cyan text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Google Android
          </button>
        </div>

        <div className="h-4 w-px bg-slate-800" />

        <button
          onClick={() => setShowShell(!showShell)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
            showShell
              ? 'bg-slate-800 text-slate-200'
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
          }`}
        >
          <RotateCw size={12} className={showShell ? 'animate-spin-slow' : ''} />
          {showShell ? 'Full Screen View' : 'Show Device Frame'}
        </button>

        <div className="h-4 w-px bg-slate-800" />
        <span className="text-xs text-slate-500 flex items-center gap-1">
          <Info size={12} /> Live Multi-User Sync
        </span>
      </div>

      {/* Main container wrapper */}
      <div className="relative w-full flex justify-center items-center">
        {/* Real-time floating campus notification within the simulator */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 16, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: 'spring', damping: 15 }}
              className="absolute top-12 left-1/2 -translate-x-1/2 w-[90%] max-w-[340px] bg-slate-950/95 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-3.5 shadow-2xl z-50 flex items-start gap-2.5 cursor-pointer"
              onClick={() => setNotification(null)}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-wave-pink to-wave-purple flex items-center justify-center shrink-0">
                <Bell size={14} className="text-white animate-bounce" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-widest text-wave-pink font-display uppercase">CAMPUS BUZZ</span>
                  <span className="text-[9px] text-slate-500 font-mono">now</span>
                </div>
                <p className="text-xs text-slate-200 font-medium leading-normal mt-0.5">{notification}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {showShell ? (
          /* Sleek Phone Frame */
          <div
            className={`relative transition-all duration-500 bg-black shadow-[0_0_80px_rgba(139,92,246,0.15)] overflow-hidden ${
              platform === 'ios'
                ? 'w-[393px] h-[852px] rounded-[55px] border-[12px] border-slate-800' // iPhone 15 Pro resolution scale
                : 'w-[412px] h-[892px] rounded-[48px] border-[10px] border-slate-800' // Pixel 8 scale
            }`}
          >
            {/* Top Ear Piece (iOS only) */}
            {platform === 'ios' && (
              <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-900 rounded-b-md z-40" />
            )}

            {/* Hardware Side Buttons */}
            <div className="absolute top-36 -left-[14px] w-[4px] h-10 bg-slate-700 rounded-l-md" />
            <div className="absolute top-48 -left-[14px] w-[4px] h-14 bg-slate-700 rounded-l-md" />
            <div className="absolute top-66 -left-[14px] w-[4px] h-14 bg-slate-700 rounded-l-md" />
            <div className="absolute top-52 -right-[12px] w-[4px] h-16 bg-slate-700 rounded-r-md" />

            {/* Camera/Sensor Cutouts */}
            {platform === 'ios' ? (
              /* Dynamic Island */
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-7.5 bg-black rounded-full z-50 flex items-center justify-between px-3.5 shadow-inner">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-950/80 border border-slate-900 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#111827]" />
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#030712] opacity-40" />
              </div>
            ) : (
              /* Android Punch Hole Camera */
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-50 flex items-center justify-center border border-slate-900">
                <div className="w-1 h-1 rounded-full bg-[#1e293b]" />
              </div>
            )}

            {/* Platform Status Bar */}
            <div
              className={`absolute top-0 left-0 right-0 w-full flex items-center justify-between px-6.5 text-xs text-white z-40 font-semibold select-none ${
                platform === 'ios' ? 'h-11 pt-1.5' : 'h-12 pt-2'
              }`}
            >
              {/* Left Side Status */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] tracking-tight">{time.split(' ')[0]}</span>
                {platform === 'android' && <span className="text-[10px] text-slate-400">{time.split(' ')[1]}</span>}
              </div>

              {/* Right Side Status */}
              <div className="flex items-center gap-1.5 text-slate-100">
                <Signal size={12} className="opacity-90" />
                <span className="text-[9px] font-mono tracking-tighter opacity-80">5G</span>
                <Wifi size={12} className="opacity-90" />
                <div className="flex items-center gap-0.5">
                  <Battery size={14} className="opacity-95" />
                  {platform === 'ios' && <span className="text-[9px] font-medium opacity-80">88%</span>}
                </div>
              </div>
            </div>

            {/* Simulated Phone Content Wrapper */}
            <div
              className={`w-full h-full bg-[#0a0a0b] relative overflow-hidden flex flex-col ${
                platform === 'ios' ? 'pt-11 pb-8' : 'pt-12 pb-10'
              }`}
            >
              {children}
            </div>

            {/* Platform Bottom Navigation Indicators */}
            {platform === 'ios' ? (
              /* Home Screen Indicator bar */
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/70 rounded-full z-50 pointer-events-none" />
            ) : (
              /* Android Pill Navigation */
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-full flex justify-center items-center gap-20 z-50 pointer-events-none">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white/60" />
              </div>
            )}
          </div>
        ) : (
          /* Native Edge-to-Edge Browser Feed (Hiding device shell frame) */
          <div className="w-full max-w-md h-[92vh] md:h-[850px] bg-black border border-slate-900 rounded-none md:rounded-3xl shadow-2xl relative overflow-hidden flex flex-col">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
