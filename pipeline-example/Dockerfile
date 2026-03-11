# =============================================================================
# DOCKERFILE - What each line does
# =============================================================================
# A Dockerfile is the recipe to build a Docker IMAGE. The image is a snapshot
# of your app + runtime. Kubernetes runs CONTAINERS from this image.
# =============================================================================

# --- Base image ---
# We start from an official Node.js image. "alpine" = small Linux, fewer MB.
# Everything we do below adds layers ON TOP of this.
FROM node:20-alpine

# --- Who maintains this (optional) ---
LABEL maintainer="your-team@company.com"

# --- Set working directory inside the container ---
# All following RUN/COPY/CMD commands run from /app inside the image.
WORKDIR /app

# --- Copy dependency list first ---
# We copy package.json (and package-lock.json if present) BEFORE copying full source.
# Why? Docker caches layers. If only code changes, we reuse the "npm install" layer.
COPY package*.json ./

# --- Install dependencies ---
# Runs inside the image. Only production deps if you use --omit=dev in real apps.
RUN npm install

# --- Copy application code ---
# After dependencies, we copy the rest. Any change in code invalidates only this layer.
COPY . .

# --- Expose port ---
# Document which port the app listens on. Does NOT publish it; that's done at run time.
EXPOSE 3000

# --- Default environment ---
# Can be overridden when running the container (e.g. in K8s Deployment).
ENV NODE_ENV=production
ENV PORT=3000

# --- Run the app when container starts ---
# Only one CMD per Dockerfile. When K8s starts a pod, it runs this command.
CMD ["node", "index.js"]
