"use client";

import { useState, useRef, useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FileUpload } from "@/components/FileUpload";
import { ConversionSettings } from "@/components/ConversionSettings";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);

  // Conversion settings
  const [duration, setDuration] = useState(4);
  const [fps, setFps] = useState(15);
  const [width, setWidth] = useState(480);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Handle file selection
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setGifUrl(null);
    setError(null);

    // Create URL for video preview
    const url = URL.createObjectURL(selectedFile);
    setVideoUrl(url);
  };

  // Get video duration when loaded
  useEffect(() => {
    if (videoRef.current && videoUrl) {
      const video = videoRef.current;
      const handleLoadedMetadata = () => {
        setVideoDuration(Math.floor(video.duration));
        if (video.duration < duration) {
          setDuration(Math.floor(video.duration));
        }
      };
      video.addEventListener("loadedmetadata", handleLoadedMetadata);
      return () => video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    }
  }, [videoUrl, duration]);

  // Handle conversion
  const handleConvert = async () => {
    if (!file) return;

    setIsConverting(true);
    setProgress(0);
    setError(null);
    setGifUrl(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("duration", duration.toString());
      formData.append("fps", fps.toString());
      formData.append("width", width.toString());

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 5, 90));
      }, 500);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/convert`, {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Conversion failed");
      }

      setProgress(100);

      // Get the GIF blob and create URL
      const blob = await response.blob();
      const gifBlobUrl = URL.createObjectURL(blob);
      setGifUrl(gifBlobUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred during conversion"
      );
    } finally {
      setIsConverting(false);
    }
  };

  // Handle download
  const handleDownload = async () => {
    if (!gifUrl || !file) return;

    try {
      // Fetch the blob from the URL
      const response = await fetch(gifUrl);
      const blob = await response.blob();

      // Create a new blob with explicit GIF type
      const gifBlob = new Blob([blob], { type: "image/gif" });

      // Create object URL from the blob
      const url = window.URL.createObjectURL(gifBlob);

      // Create filename with .gif extension
      const filename = `${file.name.replace(/\.[^/.]+$/, "")}.gif`;

      // Create temporary anchor and trigger download
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();

      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (err) {
      console.error("Download failed:", err);
      // Fallback: open in new tab
      window.open(gifUrl, "_blank");
    }
  };

  // Reset everything
  const handleReset = () => {
    setFile(null);
    setVideoUrl(null);
    setGifUrl(null);
    setError(null);
    setProgress(0);
    setDuration(4);
    setFps(15);
    setWidth(480);
  };

  return (
    <main className='min-h-screen bg-background'>
      {/* Animated gradient background */}
      <div className='fixed inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-1/2 -left-1/2 w-full h-full rounded-full bg-primary/5 blur-3xl animate-pulse' />
        <div
          className='absolute -bottom-1/2 -right-1/2 w-full h-full rounded-full bg-secondary/5 blur-3xl animate-pulse'
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className='relative z-10'>
        {/* Header */}
        <header className='border-b border-border bg-surface/50 backdrop-blur-md'>
          <div className='max-w-6xl mx-auto px-4 py-4 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 rounded-xl bg-primary/10'>
                <svg
                  className='w-8 h-8 text-primary'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                  strokeWidth={1.5}>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z'
                  />
                </svg>
              </div>
              <div>
                <h1 className='text-xl font-bold gradient-text'>Video to GIF</h1>
                <p className='text-xs text-text-muted'>Convert videos instantly</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Main content */}
        <div className='max-w-6xl mx-auto px-4 py-12'>
          {/* Hero section */}
          <div className='text-center mb-12'>
            <h2 className='text-4xl md:text-5xl font-bold text-foreground mb-4'>
              Convert Video to <span className='gradient-text'>GIF</span>
            </h2>
            <p className='text-lg text-text-muted max-w-2xl mx-auto'>
              Transform your videos into high-quality animated GIFs in seconds. Simple,
              fast, and completely free.
            </p>
          </div>

          <div className='grid lg:grid-cols-2 gap-8'>
            {/* Left column - Upload & Settings */}
            <div className='space-y-6'>
              {!file ? (
                <FileUpload onFileSelect={handleFileSelect} />
              ) : (
                <div className='space-y-6'>
                  {/* Video preview */}
                  <div className='rounded-2xl overflow-hidden bg-surface border border-border'>
                    <div className='p-4 border-b border-border flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        <div className='p-2 rounded-lg bg-primary/10'>
                          <svg
                            className='w-5 h-5 text-primary'
                            fill='none'
                            viewBox='0 0 24 24'
                            stroke='currentColor'>
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
                            />
                          </svg>
                        </div>
                        <div>
                          <p className='text-sm font-medium text-foreground truncate max-w-[200px]'>
                            {file.name}
                          </p>
                          <p className='text-xs text-text-muted'>
                            {(file.size / (1024 * 1024)).toFixed(2)} MB • {videoDuration}s
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleReset}
                        className='p-2 rounded-lg hover:bg-surface-hover transition-colors'
                        title='Remove video'>
                        <svg
                          className='w-5 h-5 text-text-muted'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'>
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M6 18L18 6M6 6l12 12'
                          />
                        </svg>
                      </button>
                    </div>
                    <div className='aspect-video bg-black'>
                      <video
                        ref={videoRef}
                        src={videoUrl || undefined}
                        controls
                        className='w-full h-full object-contain'
                      />
                    </div>
                  </div>

                  {/* Conversion settings */}
                  <ConversionSettings
                    duration={duration}
                    fps={fps}
                    width={width}
                    onDurationChange={setDuration}
                    onFpsChange={setFps}
                    onWidthChange={setWidth}
                    maxDuration={Math.min(videoDuration || 30, 30)}
                  />

                  {/* Convert button */}
                  <button
                    onClick={handleConvert}
                    disabled={isConverting}
                    className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300
                      ${
                        isConverting
                          ? "bg-primary/50 cursor-not-allowed"
                          : "bg-primary hover:bg-primary-hover hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/25"
                      }
                    `}>
                    {isConverting ? (
                      <span className='flex items-center justify-center gap-3'>
                        <svg
                          className='w-5 h-5 animate-spin'
                          fill='none'
                          viewBox='0 0 24 24'>
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          />
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          />
                        </svg>
                        Converting... {progress}%
                      </span>
                    ) : (
                      <span className='flex items-center justify-center gap-2'>
                        <svg
                          className='w-5 h-5'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                          strokeWidth={2}>
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M13 10V3L4 14h7v7l9-11h-7z'
                          />
                        </svg>
                        Convert to GIF
                      </span>
                    )}
                  </button>

                  {/* Progress bar */}
                  {isConverting && (
                    <div className='w-full h-2 rounded-full bg-surface overflow-hidden'>
                      <div
                        className='h-full bg-primary transition-all duration-300 pulse-glow'
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className='p-4 rounded-xl bg-red-500/10 border border-red-500/20'>
                  <p className='text-sm text-red-500 flex items-center gap-2'>
                    <svg
                      className='w-5 h-5 flex-shrink-0'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'>
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                      />
                    </svg>
                    {error}
                  </p>
                </div>
              )}
            </div>

            {/* Right column - GIF Result */}
            <div className='lg:sticky lg:top-8 lg:self-start'>
              <div className='rounded-2xl bg-surface border border-border overflow-hidden'>
                <div className='p-4 border-b border-border'>
                  <h3 className='font-semibold text-foreground flex items-center gap-2'>
                    <svg
                      className='w-5 h-5 text-primary'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                      strokeWidth={2}>
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                      />
                    </svg>
                    Generated GIF
                  </h3>
                </div>

                <div className='p-6'>
                  {gifUrl ? (
                    <div className='space-y-4'>
                      <div className='rounded-xl overflow-hidden bg-black/50 border border-border'>
                        <img
                          src={gifUrl}
                          alt='Generated GIF'
                          className='w-full object-contain max-h-[400px]'
                        />
                      </div>
                      <button
                        onClick={handleDownload}
                        className='w-full py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/25 flex items-center justify-center gap-2'>
                        <svg
                          className='w-5 h-5'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                          strokeWidth={2}>
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
                          />
                        </svg>
                        Download GIF
                      </button>
                    </div>
                  ) : (
                    <div className='aspect-video flex flex-col items-center justify-center text-center p-8 bg-surface-hover/50 rounded-xl border-2 border-dashed border-border'>
                      <div className='p-4 rounded-full bg-primary/10 mb-4'>
                        <svg
                          className='w-12 h-12 text-primary/50'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                          strokeWidth={1.5}>
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                          />
                        </svg>
                      </div>
                      <p className='text-text-muted'>Your GIF will appear here</p>
                      <p className='text-sm text-text-muted/70 mt-1'>
                        Upload a video and click Convert
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className='mt-6 grid grid-cols-3 gap-4'>
                {[
                  { icon: "⚡", label: "Fast" },
                  { icon: "🔒", label: "Private" },
                  { icon: "✨", label: "Free" },
                ].map((feature) => (
                  <div
                    key={feature.label}
                    className='p-4 rounded-xl bg-surface border border-border text-center hover:bg-surface-hover transition-colors'>
                    <span className='text-2xl'>{feature.icon}</span>
                    <p className='text-sm font-medium text-foreground mt-1'>
                      {feature.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className='border-t border-border bg-surface/50 mt-16'>
          <div className='max-w-6xl mx-auto px-4 py-6 text-center text-sm text-text-muted'>
            <p>© 2026 Video to GIF Converter. Made with 💜</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
