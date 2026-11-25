import React, { useRef, useState, useEffect } from "react";
import {
  Camera,
  X,
  ShieldAlert,
  Upload,
  Video,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { soundService } from "../services/audioAlarm";

interface WebcamCctvModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIntrusionDetected: (payload: {
    photoUrl: string;
    cameraId: string;
    cameraName: string;
    location: string;
    aiAnalysis?: any;
  }) => void;
}

export const WebcamCctvModal: React.FC<WebcamCctvModalProps> = ({
  isOpen,
  onClose,
  onIntrusionDetected,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<string>("");
  const [scanError, setScanError] = useState<string | null>(null);
  const [clearanceReport, setClearanceReport] = useState<{
    reason: string;
    confidence: number;
    apparel?: string;
  } | null>(null);

  const startCamera = async () => {
    setCameraError(null);
    setScanError(null);
    setClearanceReport(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
    } catch (err: any) {
      setCameraError(
        err?.name === "NotAllowedError"
          ? "Camera permission denied. Upload a raster test photo below instead."
          : "Could not access local webcam. Upload a JPEG or PNG photo below instead."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setScanError(null);
      setClearanceReport(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const sendFrameToGemini = async (photoBase64: string) => {
    setScanError(null);
    setClearanceReport(null);
    setScanStatus("Analyzing frame with Gemini Vision engine...");

    const response = await fetch("/api/analyze-frame", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageBase64: photoBase64,
        cameraId: "CAM-01",
        cameraName: "Main Gate Alpha Checkpoint",
        location: "Primary campus vehicle & pedestrian barrier (East Ave)",
        zone: "Zone A: Perimeter Entry",
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      setScanError(
        data.error ||
          "Gemini Vision analysis unavailable. Check server configuration and try again."
      );
      return;
    }

    const analysis = data.analysis;
    if (analysis?.unauthorized) {
      soundService.playIntrusionSiren(2);
      onIntrusionDetected({
        photoUrl: photoBase64,
        cameraId: "CAM-01",
        cameraName: "Main Gate Alpha Checkpoint",
        location: "Primary campus vehicle & pedestrian barrier (East Ave)",
        aiAnalysis: analysis,
      });
      onClose();
    } else {
      soundService.playRadioChirp();
      setClearanceReport({
        reason:
          analysis?.reason ||
          "No unauthorized perimeter threat or badge anomaly detected in frame.",
        confidence: Math.round(Number(analysis?.confidence || 0.9) * 100) / 100,
        apparel: analysis?.personDescription?.apparel,
      });
    }
  };

  const handleCaptureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsScanning(true);
    setScanStatus("Capturing high-res CCTV frame...");
    soundService.playRadioChirp();

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoBase64 = canvas.toDataURL("image/jpeg", 0.85);
      await sendFrameToGemini(photoBase64);
    } catch (err: any) {
      setScanError(
        err?.message || "Frame capture or Gemini Vision network call failed."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setScanError("Please select a valid JPEG, PNG, or WebP photograph.");
      return;
    }

    setIsScanning(true);
    setScanStatus("Reading uploaded image...");
    setScanError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      try {
        await sendFrameToGemini(base64);
      } catch (err: any) {
        setScanError(
          err?.message || "Failed to send uploaded photo to Gemini Vision."
        );
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-2xl space-y-4"
      >
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h3 className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                LIVE CCTV WEBCAM &amp; GEMINI VISION SCAN
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Real-time frame inspection for CAM-01 (Main Gate Checkpoint)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close webcam scanner"
            className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Webcam Viewport */}
          <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 space-y-2">
                <Camera className="w-10 h-10 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-300">
                  {cameraError || "Camera feed disconnected"}
                </p>
                <button
                  onClick={startCamera}
                  className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-xs font-mono text-white cursor-pointer"
                >
                  Retry Camera
                </button>
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />

            {isScanning && (
              <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-xs font-mono font-bold text-white tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span>{scanStatus}</span>
                </div>
              </div>
            )}

            {cameraActive && !isScanning && (
              <>
                <div className="absolute top-3 left-3 bg-slate-950/85 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>LIVE STREAM: CAM-01 (MAIN GATE)</span>
                </div>
                <div className="absolute bottom-3 left-3 bg-slate-950/85 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-slate-300">
                  READY FOR GEMINI VISION SCAN
                </div>
              </>
            )}
          </div>

          {/* Honest AI Error Banner */}
          {scanError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}

          {/* Honest Authorized Clearance Banner */}
          {clearanceReport && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-mono font-bold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                <span>FRAME CLEARED — NO UNAUTHORIZED ENTRY FLAGGED</span>
              </div>
              <p className="text-slate-700 dark:text-slate-200">
                {clearanceReport.reason}
              </p>
              {clearanceReport.apparel && (
                <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  Observed: {clearanceReport.apparel}
                </p>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all">
              <Upload className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>Upload JPEG/PNG Frame</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>

              <button
                id="btn-scan-frame"
                disabled={!cameraActive || isScanning}
                onClick={handleCaptureAndAnalyze}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold font-mono transition-all shadow-sm cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>CAPTURE &amp; ANALYZE FRAME</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
