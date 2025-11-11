FROM nginx:alpine

# Remove default nginx website and configuration
RUN rm -rf /var/www/html/* && \
    rm -f /etc/nginx/conf.d/default.conf

# Copy the public directory from your Laravel app
#COPY ./public /var/www/html/public
COPY --chown=nginx:nginx ./public /var/www/html/public

# Copy nginx configuration files
COPY ./docker/nginx/conf.d/ /etc/nginx/conf.d/
COPY ./docker/nginx/ssl/  /etc/nginx/ssl/
# Set proper permissions
#RUN chown -R nginx:nginx /var/www/html/public
#RUN chmod -R 775 /var/www/html/public



# Verify no default.conf exists in the final image
RUN ls -la /etc/nginx/conf.d/