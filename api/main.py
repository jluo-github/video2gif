"""
Video to GIF Converter API
FastAPI backend that converts video files to GIFs using moviepy
"""

import os
import tempfile
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from moviepy import VideoFileClip

app = FastAPI(
    title="Video to GIF Converter API",
    description="Convert video files to GIF format",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        # Add Vercel domain here when deployed
        # "https://your-app.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Allowed video extensions
ALLOWED_EXTENSIONS = {".mp4", ".webm", ".avi", ".mov", ".mkv", ".wmv", ".flv"}
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB


def validate_video_file(filename: str, file_size: int) -> None:
    """Validate uploaded video file"""
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024 * 1024)}MB"
        )


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "ok", "message": "Video to GIF Converter API is running"}


@app.post("/convert")
async def convert_video_to_gif(
    file: UploadFile = File(...),
    duration: int = Form(default=4),
    fps: int = Form(default=15),
    width: Optional[int] = Form(default=480)
):
    """
    Convert uploaded video file to GIF
    
    Parameters:
    - file: Video file (MP4, WebM, AVI, MOV, etc.)
    - duration: Duration of GIF in seconds (1-30, default: 4)
    - fps: Frames per second (5-30, default: 15)
    - width: Width of output GIF in pixels (200-800, default: 480)
    
    Returns:
    - GIF file as download
    """
    
    # Validate parameters
    duration = max(1, min(30, duration))
    fps = max(5, min(30, fps))
    width = max(200, min(800, width)) if width else None
    
    # Read file content and validate
    content = await file.read()
    validate_video_file(file.filename or "unknown.mp4", len(content))
    
    # Create temporary files for processing
    input_suffix = Path(file.filename or "video.mp4").suffix
    
    with tempfile.NamedTemporaryFile(suffix=input_suffix, delete=False) as input_temp:
        input_path = input_temp.name
        input_temp.write(content)
    
    output_path = tempfile.mktemp(suffix=".gif")
    
    try:
        # Load video and convert to GIF
        clip = VideoFileClip(input_path)
        
        # Calculate actual duration (don't exceed video length)
        actual_duration = min(duration, clip.duration)
        
        # Subclip to desired duration
        clip = clip.subclipped(0, actual_duration)
        
        # Resize if width specified
        if width and clip.w > width:
            clip = clip.resized(width=width)
        
        # Write GIF
        clip.write_gif(output_path, fps=fps)
        
        # Close clip to release resources
        clip.close()
        
        # Generate output filename
        original_name = Path(file.filename or "video.mp4").stem
        output_filename = f"{original_name}.gif"
        
        return FileResponse(
            path=output_path,
            media_type="image/gif",
            filename=output_filename,
            background=None  # Don't delete file until response is sent
        )
        
    except Exception as e:
        # Clean up on error
        if os.path.exists(output_path):
            os.unlink(output_path)
        raise HTTPException(status_code=500, detail=f"Conversion failed: {str(e)}")
    
    finally:
        # Clean up input file
        if os.path.exists(input_path):
            os.unlink(input_path)


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "max_file_size_mb": MAX_FILE_SIZE // (1024 * 1024),
        "allowed_extensions": list(ALLOWED_EXTENSIONS)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
