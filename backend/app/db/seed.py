"""Database seed data - creates default roles, permissions, and initial admin"""

import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import AsyncSessionLocal
from app.models.user import User, Role, Permission
from app.core.security import get_password_hash


ROLES = [
    {"name": "guest", "display_name": "Guest"},
    {"name": "customer", "display_name": "Customer"},
    {"name": "sales_agent", "display_name": "Sales Agent"},
    {"name": "inventory_manager", "display_name": "Inventory Manager"},
    {"name": "marketing_manager", "display_name": "Marketing Manager"},
    {"name": "finance_officer", "display_name": "Finance Officer"},
    {"name": "customer_support", "display_name": "Customer Support"},
    {"name": "general_manager", "display_name": "General Manager"},
    {"name": "system_administrator", "display_name": "System Administrator"},
]

PERMISSIONS = [
    # Vehicles
    {"name": "vehicles:read", "display_name": "Read Vehicles", "resource": "vehicles", "action": "read"},
    {"name": "vehicles:create", "display_name": "Create Vehicles", "resource": "vehicles", "action": "create"},
    {"name": "vehicles:update", "display_name": "Update Vehicles", "resource": "vehicles", "action": "update"},
    {"name": "vehicles:delete", "display_name": "Delete Vehicles", "resource": "vehicles", "action": "delete"},
    # Reservations
    {"name": "reservations:read", "display_name": "Read Reservations", "resource": "reservations", "action": "read"},
    {"name": "reservations:manage", "display_name": "Manage Reservations", "resource": "reservations", "action": "manage"},
    # Leads
    {"name": "leads:read", "display_name": "Read Leads", "resource": "leads", "action": "read"},
    {"name": "leads:manage", "display_name": "Manage Leads", "resource": "leads", "action": "manage"},
    # Users
    {"name": "users:read", "display_name": "Read Users", "resource": "users", "action": "read"},
    {"name": "users:manage", "display_name": "Manage Users", "resource": "users", "action": "manage"},
    # Blog
    {"name": "blog:read", "display_name": "Read Blog", "resource": "blog", "action": "read"},
    {"name": "blog:manage", "display_name": "Manage Blog", "resource": "blog", "action": "manage"},
    # Analytics
    {"name": "analytics:read", "display_name": "View Analytics", "resource": "analytics", "action": "read"},
    # Settings
    {"name": "settings:manage", "display_name": "Manage Settings", "resource": "settings", "action": "manage"},
]

# Map roles to their permissions
ROLE_PERMISSIONS = {
    "system_administrator": [p["name"] for p in PERMISSIONS],
    "general_manager": [p["name"] for p in PERMISSIONS if "settings" not in p["name"]],
    "inventory_manager": ["vehicles:read", "vehicles:create", "vehicles:update", "vehicles:delete"],
    "sales_agent": ["vehicles:read", "reservations:read", "reservations:manage", "leads:read", "leads:manage"],
    "marketing_manager": ["vehicles:read", "blog:read", "blog:manage", "analytics:read"],
    "finance_officer": ["reservations:read", "analytics:read"],
    "customer_support": ["vehicles:read", "reservations:read", "leads:read"],
    "customer": ["vehicles:read", "reservations:read", "blog:read"],
    "guest": ["vehicles:read", "blog:read"],
}


async def seed_database(db: AsyncSession) -> None:
    """Seed database with initial data"""
    print("Seeding database...")

    # Create permissions
    perm_map = {}
    for perm_data in PERMISSIONS:
        existing = await db.execute(
            select(Permission).where(Permission.name == perm_data["name"])
        )
        perm = existing.scalar_one_or_none()
        if not perm:
            perm = Permission(**perm_data)
            db.add(perm)
            await db.flush()
        perm_map[perm_data["name"]] = perm

    # Create roles and assign permissions
    role_map = {}
    for role_data in ROLES:
        existing = await db.execute(
            select(Role).where(Role.name == role_data["name"])
        )
        role = existing.scalar_one_or_none()
        if not role:
            role = Role(name=role_data["name"], display_name=role_data["display_name"])
            db.add(role)
            await db.flush()

        # Assign permissions
        perm_names = ROLE_PERMISSIONS.get(role_data["name"], [])
        role.permissions = [perm_map[n] for n in perm_names if n in perm_map]
        role_map[role_data["name"]] = role

    await db.flush()

    # Create default admin user
    admin_email = "admin@nolanimporter.com"
    existing_admin = await db.execute(
        select(User).where(User.email == admin_email)
    )
    if not existing_admin.scalar_one_or_none():
        admin = User(
            email=admin_email,
            password_hash=get_password_hash("Admin@123456"),
            first_name="System",
            last_name="Administrator",
            is_active=True,
            is_verified=True,
        )
        admin.roles = [role_map["system_administrator"]]
        db.add(admin)
        await db.flush()
        print(f"Created default admin: {admin_email}")

    await db.commit()
    print("Database seeded successfully.")


async def main():
    """Run seed standalone"""
    async with AsyncSessionLocal() as db:
        await seed_database(db)


if __name__ == "__main__":
    asyncio.run(main())
