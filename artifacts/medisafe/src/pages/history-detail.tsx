import React from "react";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  Pill,
  Clock,
  Lightbulb,
  Utensils,
  AlertTriangle,
  Package,
  Heart,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetHistoryEntry, getGetHistoryEntryQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

const severityColor: Record<string, string> = {
  mild: "bg-yellow-100 text-yellow-800 border-yellow-200",
  moderate: "bg-orange-100 text-orange-800 border-orange-200",
  severe: "bg-red-100 text-red-800 border-red-200",
  none: "bg-green-100 text-green-800 border-green-200",
};

function InfoCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <div className="text-primary">{icon}</div>
        <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function HistoryDetailPage() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id ?? "0", 10);

  const { data: entry, isLoading, error } = useGetHistoryEntry(id, {
    query: { enabled: !!id, queryKey: getGetHistoryEntryQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-muted-foreground text-sm">Loading details...</p>
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center p-6 space-y-4 text-center">
        <Pill className="w-10 h-10 text-muted-foreground" />
        <h2 className="text-lg font-semibold text-foreground">Not found</h2>
        <p className="text-muted-foreground text-sm">Could not load this history entry.</p>
        <Button onClick={() => setLocation("/history")}>Back to History</Button>
      </div>
    );
  }

  const info = entry.medicineInfo as {
    medicineName: string;
    purpose: string;
    howToTake: string;
    dailyHealthTip: string;
    foodInteractions: Array<{ food: string; effect: string; severity: string }>;
    sideEffects: string[];
    warnings: string;
    storageInstructions: string;
  };

  return (
    <div className="flex flex-col min-h-full pb-28 pt-4 px-6 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 pt-4">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full shrink-0"
          onClick={() => setLocation("/history")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <p className="text-xs text-muted-foreground">
            Scanned {format(new Date(entry.scannedAt), "MMM d, yyyy")}
          </p>
          <h1 className="text-lg font-bold text-foreground leading-tight">{entry.medicineName}</h1>
        </div>
      </div>

      {/* Purpose */}
      <InfoCard icon={<Pill className="w-5 h-5" />} title="What It's For">
        <p className="text-foreground leading-relaxed text-sm">{info.purpose}</p>
      </InfoCard>

      {/* How to Take */}
      <InfoCard icon={<Clock className="w-5 h-5" />} title="How to Take">
        <p className="text-foreground leading-relaxed text-sm">{info.howToTake}</p>
      </InfoCard>

      {/* Daily Health Tip */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/20 border border-primary/20 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide">Daily Health Tip</h2>
        </div>
        <p className="text-foreground leading-relaxed text-sm">{info.dailyHealthTip}</p>
      </div>

      {/* Food Interactions */}
      <InfoCard icon={<Utensils className="w-5 h-5" />} title="Food Interactions">
        {info.foodInteractions && info.foodInteractions.length > 0 ? (
          <div className="space-y-3">
            {info.foodInteractions.map((interaction, idx) => (
              <div key={idx} className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-0 last:pb-0">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium text-sm text-foreground">{interaction.food}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${severityColor[interaction.severity] ?? severityColor.none}`}>
                      {interaction.severity}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">{interaction.effect}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No significant food interactions known.</p>
        )}
      </InfoCard>

      {/* Side Effects */}
      <InfoCard icon={<Heart className="w-5 h-5" />} title="Common Side Effects">
        {info.sideEffects && info.sideEffects.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {info.sideEffects.map((effect, idx) => (
              <span key={idx} className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full border border-border">
                {effect}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No common side effects listed.</p>
        )}
      </InfoCard>

      {/* Warnings */}
      <InfoCard icon={<AlertTriangle className="w-5 h-5 text-orange-500" />} title="Warnings">
        <p className="text-foreground leading-relaxed text-sm">{info.warnings}</p>
      </InfoCard>

      {/* Storage */}
      <InfoCard icon={<Package className="w-5 h-5" />} title="Storage Instructions">
        <p className="text-foreground leading-relaxed text-sm">{info.storageInstructions}</p>
      </InfoCard>
    </div>
  );
}
