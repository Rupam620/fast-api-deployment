# Stage 1: Build stage
FROM python:3.11-slim AS builder

WORKDIR /app

# Install system tools needed for building dependencies (e.g. gcc, compilers)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy and install python dependencies in the user directory
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2: Runtime stage
FROM python:3.11-slim AS runner

WORKDIR /app

# Install only runtime libraries (like libpq) without compilers
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Copy installed python dependencies from the builder stage
COPY --from=builder /root/.local /root/.local

# Ensure scripts installed by pip are in the PATH
ENV PATH=/root/.local/bin:$PATH

# Copy the application code
COPY . .

# Expose port 8000 for the FastAPI application
EXPOSE 8000

# Command to run the application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
