import sys
import os

# Add project root to Python path
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.append(ROOT_DIR)

import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", reload=True)
