from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
import os
import uuid

from utils.auth import get_current_user_id

router = APIRouter()

UPLOAD_DIR = "/tmp/uploads" if os.getenv("VERCEL") else "uploads"
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


async def _save_image(file: UploadFile, prefix: str = "") -> str:
    _, ext = os.path.splitext(file.filename or "")
    ext = ext.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPG, JPEG, WEBP, and GIF images are allowed."
        )

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must be 5 MB or less."
        )

    filename = f"{prefix}{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    with open(filepath, "wb") as buffer:
        buffer.write(content)

    return f"/uploads/{filename}"


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user_id: int = Depends(get_current_user_id)
):
    url = await _save_image(file)
    return {"url": url}


@router.post("/banner")
async def upload_banner(
    file: UploadFile = File(...),
    current_user_id: int = Depends(get_current_user_id)
):
    url = await _save_image(file, prefix="banner_")
    return {"url": url}