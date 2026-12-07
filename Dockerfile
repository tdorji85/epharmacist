FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files and install dependencies (incl. dev deps for nodemon)
COPY package*.json ./
RUN npm install && npm cache clean --force

# Copy source code
COPY . .

# Expose port
EXPOSE ${PORT:-4001}

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

USER nextjs

# Start the application
CMD ["npm", "run", "start"]
