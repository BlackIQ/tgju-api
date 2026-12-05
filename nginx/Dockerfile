# Nginx
FROM nginx:latest

# Install libs
RUN apt-get update -y
RUN apt-get install -y --no-install-recommends curl
RUN rm -rf /var/lib/apt/lists/*

# Copy config files
COPY config/* /etc/nginx/conf.d/

# Copy the custom nginx.conf
COPY nginx.conf /etc/nginx/nginx.conf

# Create SSL directory
RUN mkdir -p /etc/nginx/ssl

# Copy SSL files
COPY ssl /etc/nginx/ssl

# Expose the container ports
EXPOSE 443
EXPOSE 80
