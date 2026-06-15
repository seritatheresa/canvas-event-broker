# Canvas Event Broker - Modernized Dockerfile for 2025
# Mississippi Valley State University

# Oracle Instant Client Base (if needed for database connectivity)
# Build argument to allow customization
ARG ORACLE_BASE_IMAGE=node:20-bullseye

# Stage 1: Build
FROM ${ORACLE_BASE_IMAGE} as builder
LABEL maintainer="Mississippi Valley State University"
LABEL version="3.0.0"
LABEL description="Canvas Event Broker - Brokers academic events between Banner SIS and Canvas LMS"

# Set working directory
WORKDIR /home/node

# Copy package files
COPY --chown=node:node package*.json ./

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Stage 2: Runtime
FROM ${ORACLE_BASE_IMAGE}
LABEL maintainer="Mississippi Valley State University"

# Set environment defaults
ENV NODE_ENV=production
ENV NODE_APP_INSTANCE=production
ENV LOG_LEVEL=info

# Create non-root user
RUN useradd -m -s /bin/bash node
USER node
WORKDIR /home/node

# Copy node modules from builder
COPY --from=builder --chown=node:node /home/node/node_modules ./node_modules

# Copy application files
COPY --chown=node:node config ./config/
COPY --chown=node:node src ./src/
COPY --chown=node:node local-packages ./local-packages/
COPY --chown=node:node package.json package-lock.json ./

# Expose API port
EXPOSE 9080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:9080/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["npm", "start"]
