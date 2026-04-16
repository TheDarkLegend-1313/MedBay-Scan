import React from "react";
import { useLocation } from "wouter";
import { Clock, Pill, ChevronRight, ScanText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetHistory, getGetHistoryQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function HistoryPage() {
  const [, setLocation] = useLocation();
  const { data: history, isLoading, error } = useGetHistory({
    query: { queryKey: getGetHistoryQueryKey() },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-muted-foreground text-sm">Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center p-6 space-y-3 text-center">
        <p className="text-destructive text-sm">Failed to load history. Please try again.</p>
      </div>
    );
  }

  const entries = history ?? [];

  return (
    <div className="flex flex-col min-h-full pb-24 pt-4 px-6 space-y-4">
      {/* Header */}
      <div className="pt-4 pb-2">
        <h1 className="text-2xl font-bold text-foreground">Scan History</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {entries.length === 0 ? "No scans yet" : `${entries.length} medicine${entries.length !== 1 ? "s" : ""} scanned`}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col flex-1 items-center justify-center space-y-5 py-16 text-center">
          <div className="bg-muted rounded-full p-5">
            <Clock className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground text-lg">No scans yet</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Scan a medicine label to see it here.
            </p>
          </div>
          <Button
            onClick={() => setLocation("/scan")}
            className="mt-2 rounded-xl px-6"
          >
            <ScanText className="w-4 h-4 mr-2" />
            Scan a Medicine
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <button
              key={entry.id}
              onClick={() => setLocation(`/history/${entry.id}`)}
              className="w-full text-left bg-card border border-border rounded-2xl p-4 shadow-sm flex items-center gap-4 hover:border-primary/40 hover:shadow-md transition-all active:scale-[0.99]"
            >
              <div className="bg-primary/10 rounded-xl p-3 shrink-0">
                <Pill className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">{entry.medicineName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {format(new Date(entry.scannedAt), "MMM d, yyyy · h:mm a")}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
