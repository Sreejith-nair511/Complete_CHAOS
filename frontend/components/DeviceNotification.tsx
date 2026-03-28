"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, Zap, AlertCircle } from "lucide-react";

type DeviceNotificationProps = {
  deviceName: string;
  deviceStatus: string;
  previousDeviceName?: string;
};

export default function DeviceNotification({ deviceName, deviceStatus, previousDeviceName }: DeviceNotificationProps) {
  const [showNotification, setShowNotification] = useState(false);
  const [notificationType, setNotificationType] = useState<"connect" | "disconnect">("connect");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Detect device change
    if (previousDeviceName && previousDeviceName !== deviceName) {
      const isConnecting = deviceStatus === "ACTIVE" && deviceName !== "Detecting Device...";
      
      if (isConnecting) {
        setNotificationType("connect");
        setMessage(`🔌 ${deviceName} CONNECTED - COM Port Detected`);
        setShowNotification(true);
        
        // Auto-hide after 4 seconds
        setTimeout(() => setShowNotification(false), 4000);
      } else {
        setNotificationType("disconnect");
        setMessage(`⚠️ ${previousDeviceName} DISCONNECTED - Switching to simulation mode`);
        setShowNotification(true);
        
        // Auto-hide after 3 seconds
        setTimeout(() => setShowNotification(false), 3000);
      }
    }
  }, [deviceName, deviceStatus, previousDeviceName]);

  return (
    <AnimatePresence>
      {showNotification && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className={`fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-xl border-2 px-6 py-4 shadow-[0_0_60px_rgba(0,0,0,0.3)] backdrop-blur-xl ${
            notificationType === "connect"
              ? "border-emerald-500/60 bg-emerald-950/90 text-emerald-100"
              : "border-amber-500/60 bg-amber-950/90 text-amber-100"
          }`}
        >
          <div className="flex items-center gap-3">
            {notificationType === "connect" ? (
              <Wifi className="h-6 w-6 text-emerald-400" />
            ) : (
              <AlertCircle className="h-6 w-6 text-amber-400" />
            )}
            
            <div>
              <p className="text-sm font-bold">{message}</p>
              <p className="mt-0.5 text-xs opacity-80">
                {notificationType === "connect" 
                  ? "Edge device service activated · Microservices starting" 
                  : "Microservices continuing in simulation mode"}
              </p>
            </div>
            
            <button
              onClick={() => setShowNotification(false)}
              className="ml-4 rounded-lg bg-white/10 px-3 py-1 text-xs hover:bg-white/20"
            >
              Dismiss
            </button>
          </div>
          
          {/* Progress bar */}
          <motion.div
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ 
              duration: notificationType === "connect" ? 4 : 3,
              ease: "linear"
            }}
            className={`mt-3 h-1 rounded-full ${
              notificationType === "connect" ? "bg-emerald-400" : "bg-amber-400"
            }`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
