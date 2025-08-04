from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from pathlib import Path
from mutagen.mp3 import MP3
from mutagen.mp4 import MP4
import os
import base64
import uvicorn
from urllib.parse import unquote
import json
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class MediaItem(BaseModel):
    path: str
    title: str
    artist: str | None
    album: str | None
    cover: str | None

class Playlist(BaseModel):
    name: str
    tracks: list[str]

class DirectoryRequest(BaseModel):
    directory: str

class TrackRequest(BaseModel):
    path: str

# Inicializar MEDIA_DIRS y PLAYLISTS
MEDIA_JSON = Path("media.json")
PLAYLISTS_JSON = Path("playlists.json")
MEDIA_DIRS = []
playlists = []

def load_media_dirs():
    global MEDIA_DIRS
    try:
        if MEDIA_JSON.exists():
            with open(MEDIA_JSON, "r", encoding="utf-8") as f:
                data = json.load(f)
                MEDIA_DIRS = [Path(p) for p in data.get("directories", [])]
                logger.info(f"Loaded directories from media.json: {MEDIA_DIRS}")
    except Exception as e:
        logger.error(f"Error loading media.json: {e}")

def save_media_dirs():
    try:
        with open(MEDIA_JSON, "w", encoding="utf-8") as f:
            json.dump({"directories": [str(p) for p in MEDIA_DIRS]}, f, indent=2, ensure_ascii=False)
            logger.info(f"Saved directories to media.json: {MEDIA_DIRS}")
    except Exception as e:
        logger.error(f"Error saving media.json: {e}")

def load_playlists():
    global playlists
    try:
        if PLAYLISTS_JSON.exists():
            with open(PLAYLISTS_JSON, "r", encoding="utf-8") as f:
                data = json.load(f)
                playlists = [Playlist(**p) for p in data.get("playlists", [])]
                logger.info(f"Loaded playlists from playlists.json: {[p.name for p in playlists]}")
    except Exception as e:
        logger.error(f"Error loading playlists.json: {e}")

def save_playlists():
    try:
        with open(PLAYLISTS_JSON, "w", encoding="utf-8") as f:
            json.dump({"playlists": [p.dict() for p in playlists]}, f, indent=2, ensure_ascii=False)
            logger.info(f"Saved playlists to playlists.json: {[p.name for p in playlists]}")
    except Exception as e:
        logger.error(f"Error saving playlists.json: {e}")

# Cargar datos al iniciar
load_media_dirs()
load_playlists()

def get_media_info(file_path: Path) -> MediaItem:
    try:
        if file_path.suffix.lower() in [".mp3"]:
            audio = MP3(file_path)
            title = str(audio.get("TIT2", file_path.stem))
            artist = str(audio.get("TPE1", "")) if audio.get("TPE1") else None
            album = str(audio.get("TALB", "")) if audio.get("TALB") else None
            cover = None
            if "APIC:" in audio:
                cover_data = audio["APIC:"].data
                cover = base64.b64encode(cover_data).decode("utf-8")
            return MediaItem(path=str(file_path), title=title, artist=artist, album=album, cover=cover)
        elif file_path.suffix.lower() in [".mp4"]:
            video = MP4(file_path)
            title = str(video.get("\xa9nam", file_path.stem))
            artist = str(video.get("\xa9ART", "")) if video.get("\xa9ART") else None
            album = str(video.get("\xa9alb", "")) if video.get("\xa9alb") else None
            cover = None
            if "covr" in video:
                cover_data = video["covr"][0]
                cover = base64.b64encode(cover_data).decode("utf-8")
            return MediaItem(path=str(file_path), title=title, artist=artist, album=album, cover=cover)
        else:
            return MediaItem(path=str(file_path), title=file_path.stem, artist=None, album=None, cover=None)
    except Exception as e:
        logger.warning(f"Error reading metadata for {file_path}: {e}")
        return MediaItem(path=str(file_path), title=file_path.stem, artist=None, album=None, cover=None)

@app.get("/media")
async def get_media():
    media_items = []
    for media_dir in MEDIA_DIRS:
        try:
            for file_path in media_dir.rglob("*"):
                if file_path.suffix.lower() in [".mp3", ".mp4"]:
                    media_items.append(get_media_info(file_path))
        except Exception as e:
            logger.error(f"Error accessing directory {media_dir}: {e}")
    logger.info(f"Returning {len(media_items)} media items")
    return media_items

@app.post("/directories")
async def add_directory(request: DirectoryRequest):
    try:
        dir_path = Path(unquote(request.directory))
        logger.info(f"Attempting to add directory: {dir_path}")
        if not dir_path.exists():
            logger.error(f"Directory does not exist: {dir_path}")
            raise HTTPException(status_code=400, detail=f"Directory does not exist: {request.directory}")
        if not dir_path.is_dir():
            logger.error(f"Not a directory: {dir_path}")
            raise HTTPException(status_code=400, detail=f"Not a directory: {request.directory}")
        if not os.access(dir_path, os.R_OK):
            logger.error(f"No read permissions for directory: {dir_path}")
            raise HTTPException(status_code=403, detail=f"No read permissions for directory: {request.directory}")
        if dir_path not in MEDIA_DIRS:
            MEDIA_DIRS.append(dir_path)
            save_media_dirs()
            logger.info(f"Directory added successfully: {dir_path}")
        return {"status": "success", "message": f"Directory added: {request.directory}"}
    except Exception as e:
        logger.error(f"Error adding directory {request.directory}: {e}")
        raise HTTPException(status_code=400, detail=f"Error adding directory: {str(e)}")

@app.get("/recommendations")
async def get_recommendations():
    subdirs = []
    for media_dir in MEDIA_DIRS:
        try:
            for subdir in media_dir.rglob("*"):
                if subdir.is_dir():
                    tracks = [
                        get_media_info(file_path)
                        for file_path in subdir.rglob("*")
                        if file_path.suffix.lower() in [".mp3", ".mp4"]
                    ]
                    subdirs.append({"name": subdir.name, "path": str(subdir), "tracks": tracks})
        except Exception as e:
            logger.error(f"Error accessing subdirectory in {media_dir}: {e}")
    logger.info(f"Returning {len(subdirs)} subdirectories")
    return subdirs

@app.get("/playlists")
async def get_playlists():
    return playlists

@app.post("/playlists")
async def create_playlist(playlist: Playlist):
    if any(p.name == playlist.name for p in playlists):
        raise HTTPException(status_code=400, detail="Playlist already exists")
    playlists.append(playlist)
    save_playlists()
    logger.info(f"Created playlist: {playlist.name}")
    return {"status": "success"}

@app.delete("/playlists/{name}")
async def delete_playlist(name: str):
    global playlists
    playlists = [p for p in playlists if p.name != name]
    save_playlists()
    logger.info(f"Deleted playlist: {name}")
    return {"status": "success"}

@app.post("/playlists/{name}/tracks")
async def add_track_to_playlist(name: str, track: TrackRequest):
    global playlists
    path = unquote(track.path)
    playlist = next((p for p in playlists if p.name == name), None)
    if not playlist:
        logger.error(f"Playlist not found: {name}")
        raise HTTPException(status_code=404, detail="Playlist not found")
    if path not in playlist.tracks:
        playlist.tracks.append(path)
        save_playlists()
        logger.info(f"Added track {path} to playlist {name}")
    return {"status": "success"}

@app.delete("/playlists/{name}/tracks/{path:path}")
async def remove_track_from_playlist(name: str, path: str):
    global playlists
    path = unquote(path)
    playlist = next((p for p in playlists if p.name == name), None)
    if not playlist:
        logger.error(f"Playlist not found: {name}")
        raise HTTPException(status_code=404, detail="Playlist not found")
    playlist.tracks = [t for t in playlist.tracks if t != path]
    save_playlists()
    logger.info(f"Removed track {path} from playlist {name}")
    return {"status": "success"}

@app.get("/media/stream/{path:path}")
async def stream_media(path: str):
    file_path = Path(unquote(path))
    if file_path.exists() and file_path.is_file():
        logger.info(f"Streaming media: {file_path}")
        return FileResponse(file_path, media_type="audio/mpeg" if file_path.suffix.lower() == ".mp3" else "video/mp4")
    logger.error(f"File not found: {file_path}")
    raise HTTPException(status_code=404, detail="File not found")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)