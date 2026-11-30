#!/bin/sh
set -eu

psql --username "$POSTGRES_USER" --dbname postgres \
  --set=cc_migrator_password="$CC_MIGRATOR_PASSWORD" \
  --set=cc_api_password="$CC_API_PASSWORD" \
  --set=cc_keycloak_password="$KEYCLOAK_DB_PASSWORD" <<'SQL'
CREATE ROLE cc_migrator LOGIN PASSWORD :'cc_migrator_password';
CREATE ROLE cc_api LOGIN PASSWORD :'cc_api_password';
CREATE ROLE cc_keycloak LOGIN PASSWORD :'cc_keycloak_password';
CREATE DATABASE connect_contacts OWNER cc_migrator;
CREATE DATABASE keycloak OWNER cc_keycloak;
GRANT CONNECT ON DATABASE connect_contacts TO cc_api;
SQL

psql --username "$POSTGRES_USER" --dbname connect_contacts <<SQL
GRANT USAGE ON SCHEMA public TO cc_api;
SQL
