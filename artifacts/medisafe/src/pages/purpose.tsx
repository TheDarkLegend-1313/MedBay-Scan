import React from "react";
import { useLocation } from "wouter";
import { Pill, ChevronRight, ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScanState } from "../contexts/scan-context";

export default function PurposePage() {
  const [, setLocation] = useLocation();
  const { scanResult } = useScanState();

  if (!scanResult.medicineName || !scanResult.medicineInfo) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center p-6 space-y-4 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground">No scan result</h2>
        <p className="text-muted-foreground text-sm">Please scan a medicine first.</p>
        <Button onClick={() => setLocation("/scan")}>
          Scan a Medicine
        </Button>
      </div>
    );
  }

  const { medicineName, medicineInfo } = scanResult;

  return (
    <div className="flex flex-col min-h-full pb-24 pt-4 px-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full shrink-0"
          onClick={() => setLocation("/")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <span className="text-sm font-medium text-muted-foreground">Scan Result</span>
      </div>

      {/* Medicine Name Card */}
      <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 space-y-3 text-center">
        <div className="bg-primary/15 p-3 rounded-full inline-flex mx-auto">
          <Pill className="w-7 h-7 text-primary" />
        </div>
        <div>
          <p className="text-xs font-medium text-primary uppercase tracking-wider mb-1">Medicine Identified</p>
          <h1 className="text-2xl font-bold text-foreground">{medicineName}</h1>
        </div>
      </div>

      {/* Purpose Card */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-3 shadow-sm">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Purpose / Indication</h2>
        <p className="text-foreground leading-relaxed text-base">{medicineInfo.purpose}</p>
      </div>

      {/* Info badge */}
      <div className="bg-blue-500/10 border border-blue-200 rounded-xl p-4 flex gap-3 items-start">
        <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700 leading-snug">
          Always consult your doctor or pharmacist before starting, stopping or changing your medication.
        </p>
      </div>

      <div className="flex-1" />

      {/* CTA */}
      <Button
        size="lg"
        className="w-full h-14 rounded-xl text-base shadow-md shadow-primary/20"
        onClick={() => setLocation("/result")}
      >
        View Full Medicine Details
        <ChevronRight className="w-5 h-5 ml-2" />
      </Button>
    </div>
  );
}
