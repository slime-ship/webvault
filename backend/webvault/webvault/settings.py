"""
Django settings for WebVault project.
"""
from pathlib import Path
import os

import dj_database_url
from dotenv import load_dotenv
from corsheaders.defaults import default_headers


# ─────────────────────────────────────────────
# BASE PATHS
# ─────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent.parent

# Load environment variables from .env (dev only)
load_dotenv(BASE_DIR / '.env')


# ─────────────────────────────────────────────
# STORAGE CONFIG HELPER
# ─────────────────────────────────────────────
class SupabaseStorageConfig:
    """Reads Supabase S3 config from environment."""
    ENDPOINT = os.environ.get('SUPABASE_S3_ENDPOINT')
    REGION = os.environ.get('SUPABASE_S3_REGION', 'eu-west-1')
    ACCESS_KEY = os.environ.get('SUPABASE_S3_ACCESS_KEY')
    SECRET_KEY = os.environ.get('SUPABASE_S3_SECRET_KEY')
    BUCKET = os.environ.get('SUPABASE_S3_BUCKET', 'webvault-media')
    PUBLIC_URL = os.environ.get('SUPABASE_S3_PUBLIC_URL')

    @classmethod
    def is_configured(cls):
        return all([cls.ENDPOINT, cls.ACCESS_KEY, cls.SECRET_KEY, cls.PUBLIC_URL])


# ─────────────────────────────────────────────
# CORE
# ─────────────────────────────────────────────
SECRET_KEY = os.environ.get(
    'SECRET_KEY',
    'django-insecure-+@wm8qfdl5^jn*a@zsi02u=hxl46d8ek@t6t6(5x=urck#h!lu',
)

DEBUG = os.environ.get('DEBUG', 'True').lower() == 'true'


# ─────────────────────────────────────────────
# ALLOWED HOSTS
# ─────────────────────────────────────────────
ALLOWED_HOSTS = [
    # Railway
    'webvault-production-860e.up.railway.app',
    '.up.railway.app',
    # Production domain
    'webvault.online',
    'www.webvault.online',
    # Local
    'localhost',
    '127.0.0.1',
]

if DEBUG:
    ALLOWED_HOSTS.append('*')

# TEMPORARY: Allow all origins to test if CORS is the issue
CORS_ALLOW_ALL_ORIGINS = True

# ─────────────────────────────────────────────
# APPLICATIONS
# ─────────────────────────────────────────────
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party
    'rest_framework',
    'rest_framework.authtoken',
    'paystack',
    'corsheaders',
    'storages',

    # Local
    'marketplace',
    'accounts',
    'orders',
    'audit',
]


# ─────────────────────────────────────────────
# MIDDLEWARE
# ─────────────────────────────────────────────
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'webvault.middleware.RemoveServerHeaderMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]


# ─────────────────────────────────────────────
# URLS / WSGI / TEMPLATES
# ─────────────────────────────────────────────
ROOT_URLCONF = 'webvault.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'webvault.wsgi.application'


# ─────────────────────────────────────────────
# DATABASE — Supabase Postgres
# ─────────────────────────────────────────────
DATABASE_URL = os.environ.get('DATABASE_URL')
# Add this to your imports at the top of settings.py
import socket 

# ─────────────────────────────────────────────
# DATABASE — Supabase Postgres
# ─────────────────────────────────────────────
DATABASE_URL = os.environ.get('DATABASE_URL')

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL is not set. "
        "Add it to your .env file (Supabase Postgres connection string)."
    )

DATABASES = {
    'default': dj_database_url.parse(
        DATABASE_URL,
        conn_max_age=600,
        conn_health_checks=True,
        ssl_require=True,
    )
}

# ─────────────────────────────────────────────
# FIX: Force IPv4 to prevent Railway network issues
# ─────────────────────────────────────────────
db_host = DATABASES['default'].get('HOST')
if db_host and not db_host.replace('.', '').isdigit():
    try:
        # Resolve the hostname to an IPv4 address
        ipv4_address = socket.getaddrinfo(db_host, None, socket.AF_INET)[0][4][0]
        DATABASES['default']['HOST'] = ipv4_address
    except socket.gaierror:
        # Fallback to original host if IPv4 resolution fails
        pass


# ─────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────
AUTH_USER_MODEL = 'accounts.User'

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {'min_length': 10},
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
    {
        'NAME': 'accounts.validators.ComplexityValidator',
    },
]


# ─────────────────────────────────────────────
# UPLOAD LIMITS
# ─────────────────────────────────────────────
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024   # 10MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024   # 10MB


# ─────────────────────────────────────────────
# PAYSTACK
# ─────────────────────────────────────────────
PAYSTACK_PUBLIC_KEY = os.environ.get('PAYSTACK_PUBLIC_KEY')
PAYSTACK_PRIVATE_KEY = os.environ.get('PAYSTACK_SECRET_KEY')


# ─────────────────────────────────────────────
# PLATFORM COMMISSION
# ─────────────────────────────────────────────
PLATFORM_COMMISSION_RATE = float(os.environ.get('PLATFORM_COMMISSION_RATE', 0.10))


# ─────────────────────────────────────────────
# EXCHANGE RATE
# ─────────────────────────────────────────────
EXCHANGE_RATE_API_KEY = os.environ.get('EXCHANGE_RATE_API_KEY', '')
USD_TO_NGN_RATE = float(os.environ.get('USD_TO_NGN_RATE', 1600))


# ─────────────────────────────────────────────
# INTERNATIONALIZATION
# ─────────────────────────────────────────────
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# ─────────────────────────────────────────────
# STATIC / MEDIA  (Django 6.x uses STORAGES dict)
# ─────────────────────────────────────────────
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

if DEBUG or not SupabaseStorageConfig.is_configured():
    # ─── Development: local filesystem ───
    MEDIA_URL = '/media/'
    MEDIA_ROOT = BASE_DIR / 'media'

    STORAGES = {
        'default': {
            'BACKEND': 'django.core.files.storage.FileSystemStorage',
        },
        'staticfiles': {
            'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage',
        },
    }
else:
    # ─── Production: Supabase S3 for media, Whitenoise for static ───
    AWS_ACCESS_KEY_ID = SupabaseStorageConfig.ACCESS_KEY
    AWS_SECRET_ACCESS_KEY = SupabaseStorageConfig.SECRET_KEY
    AWS_STORAGE_BUCKET_NAME = SupabaseStorageConfig.BUCKET
    AWS_S3_ENDPOINT_URL = SupabaseStorageConfig.ENDPOINT
    AWS_S3_REGION_NAME = SupabaseStorageConfig.REGION

    AWS_S3_FILE_OVERWRITE = False
    AWS_DEFAULT_ACL = None
    AWS_QUERYSTRING_AUTH = False
    AWS_S3_OBJECT_PARAMETERS = {
        'CacheControl': 'max-age=86400',
    }

    AWS_S3_CUSTOM_DOMAIN = SupabaseStorageConfig.PUBLIC_URL.replace('https://', '')
    MEDIA_URL = f"{SupabaseStorageConfig.PUBLIC_URL}/"

    STORAGES = {
        'default': {
            'BACKEND': 'storages.backends.s3boto3.S3Boto3Storage',
        },
        'staticfiles': {
            'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
        },
    }


# ─────────────────────────────────────────────
# EMAIL
# ─────────────────────────────────────────────
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'


# ─────────────────────────────────────────────
# DJANGO REST FRAMEWORK
# ─────────────────────────────────────────────
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/hour',
        'user': '1000/hour',
        'login': '5/min',
        'register': '3/hour',
        'payment': '10/hour',
        'order': '20/hour',
    },
}

if not DEBUG:
    REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'] = [
        'rest_framework.renderers.JSONRenderer',
    ]


# ─────────────────────────────────────────────
# CORS
# ─────────────────────────────────────────────
CORS_ALLOWED_ORIGINS = [
    # ─── Local development ───
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',

    # ─── Vercel frontend ───
    'https://webvault-eta.vercel.app',

    # ─── Railway backend (for direct API testing) ───
    'https://webvault-production-860e.up.railway.app',

    # ─── Production domain ───
    'https://webvault.online',
    'https://www.webvault.online',
]

# Regex rules — fallback for URLs that change often
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^https://.*\.vercel\.app$",         # any Vercel deploy
    r"^https://.*\.up\.railway\.app$",    # any Railway deploy
]

# ngrok only during development
if DEBUG:
    CORS_ALLOWED_ORIGIN_REGEXES += [
        r"^https://.*\.ngrok-free\.app$",
        r"^https://.*\.ngrok-free\.dev$",
        r"^https://.*\.ngrok\.io$",
    ]

CORS_ALLOW_HEADERS = list(default_headers) + [
    'x-paystack-signature',
]

CORS_ALLOW_METHODS = [
    'DELETE', 'GET', 'OPTIONS', 'PATCH', 'POST', 'PUT',
]

CORS_ALLOW_CREDENTIALS = False

# Cache preflight responses for 24 hours (faster requests)
CORS_PREFLIGHT_MAX_AGE = 86400

# Headers the browser can read from the response
CORS_EXPOSE_HEADERS = [
    'Content-Type',
    'X-CSRFToken',
]


# ─────────────────────────────────────────────
# CSRF TRUSTED ORIGINS
# ─────────────────────────────────────────────
# NOTE: No trailing slashes. Wildcards OK.
CSRF_TRUSTED_ORIGINS = [
    # Production
    'https://webvault.online',
    'https://www.webvault.online',
    'https://webvault-production-860e.up.railway.app',
    # Vercel
    'https://webvault-eta.vercel.app',
]

if DEBUG:
    CSRF_TRUSTED_ORIGINS += [
        # Local development
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
        # Wildcards for dev tools
        'https://*.vercel.app',
        'https://*.ngrok.io',
        'https://*.ngrok-free.app',
        'https://*.ngrok-free.dev',
    ]


# ─────────────────────────────────────────────
# PRODUCTION SECURITY
# ─────────────────────────────────────────────
if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    CSRF_COOKIE_SAMESITE = 'Lax'

    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'
    X_FRAME_OPTIONS = 'DENY'

# ─────────────────────────────────────────────
# CREDENTIAL ENCRYPTION
# ─────────────────────────────────────────────
CREDENTIAL_ENCRYPTION_KEY = os.environ.get('CREDENTIAL_ENCRYPTION_KEY', '')

if not CREDENTIAL_ENCRYPTION_KEY:
    if not DEBUG:
        raise ValueError(
            "CREDENTIAL_ENCRYPTION_KEY is required in production. "
            "Generate with: python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
        )
