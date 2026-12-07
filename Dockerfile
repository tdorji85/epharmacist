# Install both dependencies and dev dependencies (needed for nodemon)
RUN npm install
RUN npm cache clean --force