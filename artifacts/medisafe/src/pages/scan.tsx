import React, { useRef, useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Camera, X, RefreshCw, Loader2 } from "lucide-react";
import { useScanMedicine } from "@workspace/api-client-react";
import { useScanState } from "../contexts/scan-context";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  const [, setLocation] = useLocation();
  const { setScanResult } = useScanState();
  const { toast } = useToast();
  
  const scanMedicine = useScanMedicine();

  const startCamera = useCallback(async () => {
    try {
      setHasError(false);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCanPlay = () => {
    setIsCameraReady(true);
  };

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current || !isCameraReady) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext("2d");
    if (!context) return;
    
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Get base64 string
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
    const base64Data = dataUrl.split(",")[1];
    
    try {
      // Pause camera visual slightly for feedback
      video.pause();
      
      const result = await scanMedicine.mutateAsync({
        data: {
          imageBase64: base64Data,
          mimeType: "image/jpeg"
        }
      });
      
      setScanResult({
        medicineName: result.medicineName,
        historyId: result.historyId,
        medicineInfo: result.medicineInfo
      });
      
      setLocation("/purpose");
      
    } catch (error: any) {
      console.error("Scan failed", error);
      toast({
        title: "Scan failed",
        description: error?.message || "Could not read the label. Please try again.",
        variant: "destructive"
      });
      video.play();
    }
  };

  const handleClose = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setLocation("/");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col max-w-md mx-auto">
      {/* Top Bar */}
      <div className="absolute top-0 inset-x-0 p-4 pt-safe z-10 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-full" onClick={handleClose}>
          <X className="w-6 h-6" />
        </Button>
        <span className="text-white font-medium text-sm">Position label in frame</span>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Camera View */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {hasError ? (
          <div className="text-center p-6 text-white space-y-4">
            <Camera className="w-12 h-12 mx-auto text-white/50" />
            <p>Could not access camera.</p>
            <Button variant="secondary" onClick={startCamera}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onCanPlay={handleCanPlay}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-3/4 aspect-[3/4] border-2 border-white/50 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] flex flex-col justify-between p-4">
                <div className="flex justify-between">
                  <div className="w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl"></div>
                  <div className="w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl"></div>
                </div>
                <div className="flex justify-between">
                  <div className="w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl"></div>
                  <div className="w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl"></div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 inset-x-0 p-8 pb-safe bg-gradient-to-t from-black/80 via-black/40 to-transparent flex justify-center items-center">
        <button
          onClick={handleCapture}
          disabled={!isCameraReady || scanMedicine.isPending}
          className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center focus:outline-none focus:scale-95 transition-transform disabled:opacity-50"
        >
          {scanMedicine.isPending ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-white"></div>
          )}
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
