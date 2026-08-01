"""Slug generation utilities"""

import re
import unicodedata


def slugify(text: str) -> str:
    """
    Generate a URL-friendly slug from text.

    Args:
        text: Input text

    Returns:
        URL-friendly slug
    """
    # Normalize unicode
    text = unicodedata.normalize("NFKD", text)
    text = text.encode("ascii", "ignore").decode("ascii")
    # Lowercase
    text = text.lower()
    # Replace spaces and non-alphanumeric chars with hyphens
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[-\s]+", "-", text)
    return text.strip("-")


def unique_slug(base: str, existing_slugs: list[str]) -> str:
    """
    Generate a unique slug by appending a counter if needed.

    Args:
        base: Base text to slugify
        existing_slugs: List of already-used slugs

    Returns:
        Unique slug
    """
    slug = slugify(base)
    if slug not in existing_slugs:
        return slug
    counter = 1
    while f"{slug}-{counter}" in existing_slugs:
        counter += 1
    return f"{slug}-{counter}"
