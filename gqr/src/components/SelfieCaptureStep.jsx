import { useEffect, useRef, useState } from "react";
import GlowButton from "./ui/GlowButton";

export default function SelfieCaptureStep({ onNext }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const width = video.videoWidth;
    const height = video.videoHeight;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, width, height);

    const imageData = canvas.toDataURL("image/png");

    setPhoto(imageData);
    stopCamera();
  };

  const retakePhoto = () => {
    setPhoto(null);
    startCamera();
  };

  return (
    <div className="relative  flex items-center justify-center  text-white px-6">

      <div className="w-full max-w-sm text-center">

        <h2 className="text-xl font-semibold mb-6">
          Capture Your Selfie
        </h2>

        {/* Camera Preview */}
        {!photo && (
          <div className="relative rounded-xl overflow-hidden border border-red-500">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full  object-cover"
            />
          </div>
        )}

        {/* Captured Photo */}
        {photo && (
          <div className="rounded-xl overflow-hidden border border-red-500">
            <img
              src={photo}
              alt="selfie"
              className="w-full h-[300px] object-cover"
            />
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        {/* Buttons */}
        <div className="mt-6 space-y-4">

          {!photo && (
            <button
              onClick={capturePhoto}
              className="w-full h-14 rounded-xl bg-red-600 text-lg font-semibold hover:bg-red-500 transition"
            >
              Capture Photo
            </button>
          )}

          {photo && (
            <>
              <button
                onClick={retakePhoto}
                className="w-full h-12 rounded-xl border border-red-500"
              >
                Retake
              </button>

              <GlowButton onClick={onNext}>
                Submit Selfie
              </GlowButton>
            </>
          )}

        </div>

      </div>
    </div>
  );
}