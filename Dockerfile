# ─── Stage: Base Image ────────────────────────────────────────────────────────
FROM node:20-slim

# ─── System Dependencies for Chromium / Puppeteer ────────────────────────────
# These libraries are required for headless Chromium to run on Debian/Ubuntu-based
# Linux containers (including Render.com's Docker environment).
RUN apt-get update && apt-get install -y --no-install-recommends \
    # Core Chromium browser
    chromium \
    # NSS (Network Security Services) — required for TLS
    libnss3 \
    libnss3-tools \
    # ATK — accessibility toolkit (Chromium links against it)
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    # CUPS — print system stubs required by Chromium
    libcups2 \
    # X11 / display libraries
    libx11-xcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxrandr2 \
    libxrender1 \
    libxss1 \
    libxtst6 \
    # GTK / GDK
    libgtk-3-0 \
    # GLib
    libglib2.0-0 \
    # Pango (text rendering)
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    # Cairo (2D graphics)
    libcairo2 \
    libcairo-gobject2 \
    # ALSA (audio — even in headless, Chromium links it)
    libasound2 \
    # Fonts
    fonts-liberation \
    fonts-noto-color-emoji \
    # Miscellaneous
    libgbm1 \
    libdrm2 \
    wget \
    ca-certificates \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# ─── Environment ──────────────────────────────────────────────────────────────
# Tell whatsapp-web.js / Puppeteer where Chromium is installed
ENV CHROMIUM_PATH=/usr/bin/chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV NODE_ENV=production

# ─── App Setup ────────────────────────────────────────────────────────────────
WORKDIR /app

# Copy manifests first for Docker layer caching
COPY package.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy application source
COPY index.js ./

# ─── Session Volume ───────────────────────────────────────────────────────────
# Declare the session directory as a volume so it can be mounted on Render
# via a Persistent Disk, preventing re-authentication on every redeploy.
VOLUME ["/app/session"]

# ─── Run ──────────────────────────────────────────────────────────────────────
CMD ["node", "index.js"]
