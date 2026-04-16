import React from "react";
import { Link } from "wouter";
import { ShieldCheck, HeartPulse, ScanText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-full pb-20 pt-12 px-6 space-y-10">
      <header className="flex flex-col items-center text-center space-y-4 pt-8">
        <div className="bg-primary/10 p-4 rounded-full inline-flex mb-2">
          <HeartPulse className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          MediSafe AI
        </h1>
        <p className="text-muted-foreground text-base max-w-[280px] leading-relaxed">
          Your personal health companion. Understand your medications safely and instantly.
        </p>
      </header>

      <section className="space-y-4 flex-1">
        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-4">
            <div className="bg-blue-500/10 p-2 rounded-lg shrink-0">
              <ScanText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Quick Scanning</h3>
              <p className="text-sm text-muted-foreground mt-1 leading-snug">
                Point your camera at any medicine label to extract name and purpose instantly.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-4">
            <div className="bg-green-500/10 p-2 rounded-lg shrink-0">
              <ShieldCheck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Clear & Safe Info</h3>
              <p className="text-sm text-muted-foreground mt-1 leading-snug">
                Get doctor-approved insights on dosage, side effects, and food interactions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-4">
        <Link href="/scan">
          <Button size="lg" className="w-full h-14 rounded-xl text-lg shadow-primary/20 shadow-lg">
            Scan a Medicine
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
