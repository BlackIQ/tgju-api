# Nginx
FROM nginx:1.31-trixie

# Switch Debian repository
RUN sed -i \
    's|deb.debian.org/debian|ftp.tr.debian.org/debian|g' \
    /etc/apt/sources.list.d/debian.sources

# Install libs
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl procps \
    && rm -rf /var/lib/apt/lists/*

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
