import React, { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Camera, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const isScanPage = location === "/scan";

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-background relative overflow-hidden shadow-2xl sm:border-x sm:border-border">
      <main className="flex-1 overflow-y-auto w-full relative">
        {children}
      </main>

      {!isScanPage && (
        <nav className="sticky bottom-0 w-full bg-card border-t border-border z-50 px-6 py-2 pb-safe flex items-center justify-between">
          <Link href="/" className={cn(
            "flex flex-col items-center p-2 rounded-xl transition-colors text-muted-foreground",
            location === "/" && "text-primary bg-primary/10"
          )}>
            <Home className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-medium">Home</span>
          </Link>

          <Link href="/scan" className="relative -top-5">
            <div className="bg-primary text-primary-foreground p-4 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95">
              <Camera className="w-6 h-6" />
            </div>
          </Link>

          <Link href="/history" className={cn(
            "flex flex-col items-center p-2 rounded-xl transition-colors text-muted-foreground",
            location.startsWith("/history") && "text-primary bg-primary/10"
          )}>
            <Clock className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-medium">History</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
