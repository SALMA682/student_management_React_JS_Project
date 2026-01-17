FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy all application files
COPY . .

# Create uploads directory if it doesn't exist
RUN mkdir -p uploads

# Expose port (adjust if your backend uses a different port)
EXPOSE 5000

# Start the server
CMD ["npm", "start"]
