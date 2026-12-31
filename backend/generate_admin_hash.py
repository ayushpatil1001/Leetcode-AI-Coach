"""
Generate a bcrypt password hash for ADMIN_PASSWORD_HASH in backend/.env.

Usage (from backend/ directory with venv activated):
    python generate_admin_hash.py
"""

import getpass
import sys

from utils.auth import hash_password


def main():
    if "--visible" in sys.argv:
        password = input("Enter new admin password (visible): ")
        confirm = input("Confirm admin password (visible): ")
    else:
        print("(Note: characters are hidden while typing for security — type your password and press Enter.)")
        password = getpass.getpass("Enter new admin password: ")
        confirm = getpass.getpass("Confirm admin password: ")

    if len(password) < 8:
        raise SystemExit("Password must be at least 8 characters.")
    if password != confirm:
        raise SystemExit("Passwords do not match.")

    print("\nAdd this to backend/.env (and your hosting provider env vars):")
    print(f"ADMIN_PASSWORD_HASH={hash_password(password)}")


if __name__ == "__main__":
    main()
