FROM php:8.2-cli-alpine

RUN apk add --no-cache git unzip sqlite-dev \
  && docker-php-ext-install pdo pdo_sqlite

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN composer install --no-interaction --prefer-dist --no-scripts --no-progress || true

EXPOSE 8000
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public"]
