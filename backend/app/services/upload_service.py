"""File upload service using Cloudinary"""

import logging
from typing import Optional
import cloudinary
import cloudinary.uploader
from app.core.config import settings
from app.core.exceptions import BadRequestException, ServiceUnavailableException

logger = logging.getLogger(__name__)

# Configure Cloudinary
cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)


class UploadService:
    """Cloudinary file upload service"""

    VEHICLE_FOLDER = "nolan-importer/vehicles"
    AVATAR_FOLDER = "nolan-importer/avatars"
    BLOG_FOLDER = "nolan-importer/blog"
    DOCUMENT_FOLDER = "nolan-importer/documents"

    async def upload_vehicle_image(
        self,
        file_bytes: bytes,
        vehicle_id: str,
        filename: str,
    ) -> dict:
        """
        Upload a vehicle image to Cloudinary.

        Returns:
            dict with url, thumbnail_url, public_id
        """
        self._validate_image(file_bytes, filename)
        try:
            result = cloudinary.uploader.upload(
                file_bytes,
                folder=f"{self.VEHICLE_FOLDER}/{vehicle_id}",
                public_id=filename.rsplit(".", 1)[0],
                overwrite=True,
                transformation=[
                    {"width": 1200, "height": 800, "crop": "fill", "quality": "auto"},
                ],
                eager=[
                    {"width": 400, "height": 280, "crop": "fill", "quality": "auto"},
                ],
            )
            thumbnail_url = (
                result["eager"][0]["secure_url"] if result.get("eager") else result["secure_url"]
            )
            return {
                "url": result["secure_url"],
                "thumbnail_url": thumbnail_url,
                "public_id": result["public_id"],
            }
        except Exception as e:
            logger.error(f"Cloudinary upload failed: {e}")
            raise ServiceUnavailableException("Image upload failed. Please try again.")

    async def upload_avatar(self, file_bytes: bytes, user_id: str) -> dict:
        """Upload user avatar"""
        self._validate_image(file_bytes, "avatar.jpg")
        try:
            result = cloudinary.uploader.upload(
                file_bytes,
                folder=self.AVATAR_FOLDER,
                public_id=str(user_id),
                overwrite=True,
                transformation=[
                    {"width": 200, "height": 200, "crop": "fill", "gravity": "face", "quality": "auto"},
                ],
            )
            return {"url": result["secure_url"], "public_id": result["public_id"]}
        except Exception as e:
            logger.error(f"Avatar upload failed: {e}")
            raise ServiceUnavailableException("Avatar upload failed.")

    async def upload_blog_image(self, file_bytes: bytes, filename: str) -> dict:
        """Upload blog featured image"""
        self._validate_image(file_bytes, filename)
        try:
            result = cloudinary.uploader.upload(
                file_bytes,
                folder=self.BLOG_FOLDER,
                transformation=[
                    {"width": 1200, "height": 630, "crop": "fill", "quality": "auto"},
                ],
            )
            return {"url": result["secure_url"], "public_id": result["public_id"]}
        except Exception as e:
            logger.error(f"Blog image upload failed: {e}")
            raise ServiceUnavailableException("Image upload failed.")

    async def delete_file(self, public_id: str) -> bool:
        """Delete a file from Cloudinary"""
        try:
            result = cloudinary.uploader.destroy(public_id)
            return result.get("result") == "ok"
        except Exception as e:
            logger.error(f"Cloudinary delete failed: {e}")
            return False

    def _validate_image(self, file_bytes: bytes, filename: str) -> None:
        """Validate image file"""
        if len(file_bytes) > settings.MAX_UPLOAD_SIZE:
            raise BadRequestException(
                f"File too large. Maximum size is {settings.MAX_UPLOAD_SIZE // 1_048_576}MB."
            )

        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
        allowed_exts = {"jpg", "jpeg", "png", "webp"}
        if ext not in allowed_exts:
            raise BadRequestException(
                f"Invalid file type. Allowed types: {', '.join(allowed_exts)}"
            )
