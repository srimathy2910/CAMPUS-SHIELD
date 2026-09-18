import React, { useRef, useState, useEffect } from "react";
import {
  Camera,
  X,
  ShieldAlert,
  Upload,
  RefreshCw,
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
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<string>("");

  // Start webcam
  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        err.name === "NotAllowedError"
          ? "Camera permission was denied. You can also upload a photo below."
          : "Could not access webcam. You can upload an image instead."
      );
      setCameraActive(false);
    }
  };

  // Stop webcam
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  // Capture frame from webcam & send to backend for AI detection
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

      setScanStatus("Analyzing with AI Vision Engine (Checking for unauthorized entry)...");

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

      soundService.playIntrusionSiren(2);
      onIntrusionDetected({
        photoUrl: photoBase64,
        cameraId: "CAM-01",
        cameraName: "Main Gate Alpha Checkpoint",
        location: "Primary campus vehicle & pedestrian barrier (East Ave)",
        aiAnalysis: data.analysis,
      });

      onClose();
    } catch (err: any) {
      console.error("Frame capture/analysis failed:", err);
      setScanStatus("Error analyzing frame. Using simulated detection.");
    } finally {
      setIsScanning(false);
    }
  };

  // File upload fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanStatus("Reading uploaded image...");

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setScanStatus("Analyzing image with Gemini Vision...");

      try {
        const response = await fetch("/api/analyze-frame", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64,
            cameraId: "CAM-01",
            cameraName: "Main Gate Alpha Checkpoint",
            location: "Primary campus vehicle & pedestrian barrier (East Ave)",
            zone: "Zone A: Perimeter Entry",
          }),
        });
        const data = await response.json();

        soundService.playIntrusionSiren(2);
        onIntrusionDetected({
          photoUrl: base64,
          cameraId: "CAM-01",
          cameraName: "Main Gate Alpha Checkpoint",
          location: "Primary campus vehicle & pedestrian barrier (East Ave)",
          aiAnalysis: data.analysis,
        });
        onClose();
      } catch (err) {
        console.error(err);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl space-y-4">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold font-mono text-white">
                LIVE CCTV CAMERA INTEGRATION & AI SCAN
              </h3>
              <p className="text-[11px] text-slate-400">
                Connect your device camera to simulate CAM-01 (Main Gate Checkpoint)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Webcam Viewport */}
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror"
              />
            ) : (
              <div className="text-center p-6 space-y-2">
                <Camera className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {cameraError || "Camera feed disconnected"}
                </p>
                <button
                  onClick={startCamera}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200"
                >
                  Retry Camera
                </button>
              </div>
            )}

            {/* Hidden canvas for snapshotting */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanning Overlay */}
            {isScanning && (
              <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-xs font-mono font-bold text-white tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span>{scanStatus}</span>
                </div>
              </div>
            )}

            {/* CCTV HUD lines */}
            {cameraActive && !isScanning && (
              <>
                <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>LIVE RTSP: CAM-01 (MAIN GATE)</span>
                </div>
                <div className="absolute bottom-3 left-3 bg-slate-950/80 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-slate-300">
                  READY FOR INTRUSION SCAN
                </div>
              </>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* File Upload Option */}
            <div>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 border border-slate-700 transition-all">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Test Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Capture & Scan Button */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={onClose}
                className="px-3 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
              >
                Cancel
              </button>

              <button
                id="btn-scan-frame"
                disabled={!cameraActive || isScanning}
                onClick={handleCaptureAndAnalyze}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold font-mono transition-all shadow-lg shadow-rose-950/50 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>SCAN & FLAG UNAUTHORIZED PERSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
