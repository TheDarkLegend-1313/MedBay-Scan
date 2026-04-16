import React, { createContext, useContext, useState, ReactNode } from "react";
import { MedicineInfo } from "@workspace/api-client-react";

interface ScanState {
  medicineName: string | null;
  historyId: number | null;
  medicineInfo: MedicineInfo | null;
}

interface ScanContextType {
  scanResult: ScanState;
  setScanResult: (result: ScanState) => void;
  clearScanResult: () => void;
}

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export function ScanProvider({ children }: { children: ReactNode }) {
  const [scanResult, setScanState] = useState<ScanState>(() => {
    try {
      const stored = sessionStorage.getItem("medisafe_scan_result");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to parse scan result from session storage", e);
    }
    return {
      medicineName: null,
      historyId: null,
      medicineInfo: null,
    };
  });

  const setScanResult = (result: ScanState) => {
    setScanState(result);
    sessionStorage.setItem("medisafe_scan_result", JSON.stringify(result));
  };

  const clearScanResult = () => {
    setScanState({
      medicineName: null,
      historyId: null,
      medicineInfo: null,
    });
    sessionStorage.removeItem("medisafe_scan_result");
  };

  return (
    <ScanContext.Provider value={{ scanResult, setScanResult, clearScanResult }}>
      {children}
    </ScanContext.Provider>
  );
}

export function useScanState() {
  const context = useContext(ScanContext);
  if (context === undefined) {
    throw new Error("useScanState must be used within a ScanProvider");
  }
  return context;
}
