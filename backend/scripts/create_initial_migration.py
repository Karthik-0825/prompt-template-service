"""Script to create initial database migration."""
import subprocess
import sys
from pathlib import Path

def main():
    """Create initial migration for prompt templates."""
    backend_dir = Path(__file__).resolve().parent.parent
    
    # Change to backend directory
    import os
    os.chdir(backend_dir)
    
    # Run alembic revision
    result = subprocess.run(
        ["alembic", "revision", "--autogenerate", "-m", "Initial migration for prompt templates"],
        capture_output=True,
        text=True
    )
    
    if result.returncode == 0:
        print("✓ Initial migration created successfully")
        print(result.stdout)
    else:
        print("✗ Failed to create migration")
        print(result.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
