"""Pagination utilities"""

from typing import TypeVar, Generic, List
from pydantic import BaseModel

T = TypeVar("T")


class PageParams(BaseModel):
    """Pagination parameters"""
    page: int = 1
    per_page: int = 20

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.per_page


def paginate(items: List[T], total: int, page: int, per_page: int) -> dict:
    """Build paginated response dict"""
    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": max(1, (total + per_page - 1) // per_page),
    }
