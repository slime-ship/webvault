#!/bin/bash
set -e

echo "Running migrations..."
python manage.py migrate --no-input

echo "Migrations complete."