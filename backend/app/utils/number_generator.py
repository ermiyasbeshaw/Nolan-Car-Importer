"""Reference number generators"""

import random
import string
from datetime import datetime


def generate_reservation_number() -> str:
    """Generate unique reservation number like RES-20240115-ABCD"""
    date_part = datetime.utcnow().strftime("%Y%m%d")
    rand_part = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"RES-{date_part}-{rand_part}"


def generate_order_number() -> str:
    """Generate unique order number"""
    date_part = datetime.utcnow().strftime("%Y%m%d")
    rand_part = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"ORD-{date_part}-{rand_part}"


def generate_payment_number() -> str:
    """Generate unique payment number"""
    date_part = datetime.utcnow().strftime("%Y%m%d")
    rand_part = "".join(random.choices(string.digits, k=8))
    return f"PAY-{date_part}-{rand_part}"


def generate_invoice_number() -> str:
    """Generate unique invoice number"""
    date_part = datetime.utcnow().strftime("%Y%m")
    rand_part = "".join(random.choices(string.digits, k=6))
    return f"INV-{date_part}-{rand_part}"


def generate_import_request_number() -> str:
    """Generate unique import request number"""
    date_part = datetime.utcnow().strftime("%Y%m%d")
    rand_part = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"IMP-{date_part}-{rand_part}"
