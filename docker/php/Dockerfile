FROM php:8.2-fpm

## Copy composer.lock and composer.json into the working directory
#COPY ../src/composer.lock ../src/composer.json /var/www/html/

# Set working directory
WORKDIR /var/www/html/
# Install dependencies for the operating system software
RUN echo "Acquire::Check-Valid-Until \"false\";\nAcquire::Check-Date \"false\";" | cat > /etc/apt/apt.conf.d/10no--check-valid-until
RUN apt-get update && apt-get install -y \
    build-essential \
    libpng-dev \
    libaio-dev \
    libjpeg62-turbo-dev \
    libfreetype6-dev \
    libldap2-dev \
    locales \
    zip \
    jpegoptim optipng pngquant gifsicle \
    vim \
    libzip-dev \
    unzip \
    git \
    libonig-dev \
    curl \
    supervisor \
    nano \
    inetutils-ping \
    telnet \
    htop \
    procps \
    net-tools

RUN apt-get clean && rm -rf /var/lib/apt/lists/*


RUN apt-get update && apt-get install -y wget \
    && wget http://ftp.debian.org/debian/pool/main/liba/libaio/libaio1_0.3.112-9_amd64.deb \
    && apt-get install -y ./libaio1_0.3.112-9_amd64.deb \
    && rm -rf ./libaio1_0.3.112-9_amd64.deb \
    && rm -rf /var/lib/apt/lists/*

# Install extensions for php
RUN docker-php-ext-install pcntl
RUN docker-php-ext-install pdo_mysql
RUN docker-php-ext-install mbstring
RUN docker-php-ext-install exif
RUN docker-php-ext-install zip
RUN docker-php-ext-install gd
RUN docker-php-ext-configure gd
RUN docker-php-ext-configure ldap --with-libdir=lib/x86_64-linux-gnu/
RUN docker-php-ext-install ldap

RUN docker-php-ext-configure calendar
RUN docker-php-ext-install calendar
# RUN pecl install -o -f redis && docker-php-ext-enable redis
RUN echo 'vm.overcommit_memory = 1' >> /etc/sysctl.conf


# Clear cache
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Install OCI8
RUN printf "log_errors = On \nerror_log = /dev/stderr\n" > /usr/local/etc/php/conf.d/php-logs.ini

ADD https://download.oracle.com/otn_software/linux/instantclient/19600/instantclient-basiclite-linux.x64-19.6.0.0.0dbru.zip /tmp/instantclient-basiclite-linux.x64-19.6.0.0.0dbru.zip
ADD https://download.oracle.com/otn_software/linux/instantclient/19600/instantclient-sdk-linux.x64-19.6.0.0.0dbru.zip /tmp/instantclient-sdk-linux.x64-19.6.0.0.0dbru.zip

RUN unzip /tmp/instantclient-basiclite-linux.x64-19.6.0.0.0dbru.zip -d /usr/local/
RUN unzip /tmp/instantclient-sdk-linux.x64-19.6.0.0.0dbru.zip -d /usr/local/

RUN ln -s /usr/local/instantclient_19_6 /usr/local/instantclient
RUN ln -s /usr/local/instantclient/lib* /usr/lib

RUN echo 'export LD_LIBRARY_PATH="/usr/local/instantclient"' >> /root/.bashrc
RUN echo 'umask 002' >> /root/.bashrc

#Use 'pecl install oci8' to install for PHP 8.2.
#Use 'pecl install oci8-3.2.1' to install for PHP 8.1.
#Use 'pecl install oci8-3.0.1' to install for PHP 8.0.
#Use 'pecl install oci8-2.2.0' to install for PHP 7.

RUN echo 'instantclient,/usr/local/instantclient' | pecl install oci8
RUN echo "extension=oci8.so" > /usr/local/etc/php/conf.d/php-oci8.ini

# Install Composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Setup Supervisor & Cron
RUN mkdir -p /var/log/supervisor /etc/supervisor/conf.d /etc/supervisor/logs
COPY ./docker/php/conf.d/supervisord.conf /etc/supervisor/conf.d
ADD ./docker/php/conf.d/crontab /etc/cron.d/laravel-cron
RUN chmod 0644 /etc/cron.d/laravel-cron && \
    touch /var/log/cron.log /var/log/cron.err.log

# Copy application files
COPY ../.. /var/www/html

# Set permissions
RUN if [ -d "/var/www/html/bootstrap" ]; then \
        chmod -R 775 /var/www/html/bootstrap; \
        chmod -R 777 /var/www/html/storage; \
        chmod -R 777 /var/www/html/storage/app; \
    fi

# Expose port and start php-fpm with supervisor
EXPOSE 9000
CMD ["/usr/bin/supervisord", "-n"]
