from django.core.exceptions import ValidationError


# Limits
MAX_IMAGE_SIZE_MB = 5
MAX_IMAGE_SIZE = MAX_IMAGE_SIZE_MB * 1024 * 1024  # bytes

ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
ALLOWED_IMAGE_CONTENT_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
]

ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
]


def validate_image_size(image):
    """Reject files larger than MAX_IMAGE_SIZE_MB."""
    if image.size > MAX_IMAGE_SIZE:
        raise ValidationError(
            f"Image size must not exceed {MAX_IMAGE_SIZE_MB}MB "
            f"(yours is {round(image.size / (1024 * 1024), 2)}MB)."
        )


def validate_image_extension(image):
    """Reject files with dangerous extensions."""
    name = image.name.lower()
    if not any(name.endswith(ext) for ext in ALLOWED_IMAGE_EXTENSIONS):
        raise ValidationError(
            f"Unsupported image format. Allowed: {', '.join(ALLOWED_IMAGE_EXTENSIONS)}."
        )


def validate_image_content_type(image):
    """Reject files with suspicious MIME types."""
    if hasattr(image, 'content_type'):
        if image.content_type not in ALLOWED_MIME_TYPES:
            raise ValidationError(
                f"Invalid image content type: {image.content_type}."
            )


def validate_image(image):
    """Run all image validations."""
    validate_image_size(image)
    validate_image_extension(image)
    validate_image_content_type(image)