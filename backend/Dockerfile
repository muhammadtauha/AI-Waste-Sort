FROM python:3.12-slim

WORKDIR /app

# CPU-only torch (default PyPI wheel pulls ~2.5GB of CUDA libs)
RUN pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu

COPY requirements-deploy.txt .
RUN pip install --no-cache-dir -r requirements-deploy.txt \
    && pip uninstall -y opencv-python 2>/dev/null || true

COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
