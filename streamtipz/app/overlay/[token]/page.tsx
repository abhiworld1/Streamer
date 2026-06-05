"use client";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

export default function OverlayPage({ params }: { params: { token: string } }) {
  const [alert, setAlert] = useState<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Connect to the socket server
    const socket = io({
      // path: "/api/socket/io", // uncomment if using custom nextjs socket handler
    });

    // We join a room based on the unique overlay token
    socket.emit("join-overlay", params.token);

    socket.on("donation", (data) => {
      setAlert(data);
      
      // Play TTS audio if available
      if (data.audioUrl) {
        if (!audioRef.current) {
          audioRef.current = new Audio(data.audioUrl);
        } else {
          audioRef.current.src = data.audioUrl;
        }
        audioRef.current.play().catch(console.error);
      }
      
      // Hide the alert after 8 seconds
      setTimeout(() => setAlert(null), 8000);
    });

    return () => {
      socket.disconnect();
    };
  }, [params.token]);

  if (!alert) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none p-12">
      <div className="animate-in zoom-in slide-in-from-bottom-8 duration-700 ease-out flex flex-col items-center bg-white/10 backdrop-blur-xl p-10 rounded-[3rem] border border-white/20 shadow-2xl drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
        
        {/* Animated Coin Element */}
        <div className="w-32 h-32 mb-6 bg-gradient-to-tr from-yellow-300 via-yellow-400 to-amber-600 rounded-full animate-bounce shadow-[0_0_50px_rgba(251,191,36,0.8)] border-4 border-yellow-200/50" />
        
        {/* Header */}
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tight text-center drop-shadow-md">
          {alert.donorName} donated {alert.currency} {alert.amount}!
        </h1>
        
        {/* TTS Message */}
        {alert.message && (
          <p className="mt-6 text-4xl font-medium text-white/95 text-center max-w-3xl leading-relaxed drop-shadow-sm">
            "{alert.message}"
          </p>
        )}
      </div>
    </div>
  );
}
