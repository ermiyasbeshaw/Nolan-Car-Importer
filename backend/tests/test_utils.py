"""Utility function tests"""

import pytest
from app.utils.slugify import slugify, unique_slug
from app.utils.number_generator import (
    generate_reservation_number,
    generate_order_number,
    generate_payment_number,
    generate_invoice_number,
    generate_import_request_number,
)


def test_slugify_basic():
    assert slugify("Toyota Camry 2024") == "toyota-camry-2024"


def test_slugify_special_chars():
    assert slugify("BMW M3 (2023)!") == "bmw-m3-2023"


def test_slugify_multiple_spaces():
    assert slugify("  Hello   World  ") == "hello-world"


def test_slugify_empty():
    assert slugify("") == ""


def test_unique_slug_no_collision():
    existing = ["other-slug", "different-slug"]
    result = unique_slug("Toyota Camry", existing)
    assert result == "toyota-camry"


def test_unique_slug_with_collision():
    existing = ["toyota-camry", "other-slug"]
    result = unique_slug("Toyota Camry", existing)
    assert result == "toyota-camry-1"


def test_unique_slug_multiple_collisions():
    existing = ["toyota-camry", "toyota-camry-1", "toyota-camry-2"]
    result = unique_slug("Toyota Camry", existing)
    assert result == "toyota-camry-3"


def test_reservation_number_format():
    num = generate_reservation_number()
    assert num.startswith("RES-")
    parts = num.split("-")
    assert len(parts) == 3
    assert len(parts[1]) == 8  # date part YYYYMMDD


def test_order_number_format():
    num = generate_order_number()
    assert num.startswith("ORD-")


def test_payment_number_format():
    num = generate_payment_number()
    assert num.startswith("PAY-")


def test_invoice_number_format():
    num = generate_invoice_number()
    assert num.startswith("INV-")


def test_import_request_number_format():
    num = generate_import_request_number()
    assert num.startswith("IMP-")


def test_numbers_are_unique():
    """Generated numbers should be unique"""
    numbers = {generate_reservation_number() for _ in range(20)}
    assert len(numbers) == 20
