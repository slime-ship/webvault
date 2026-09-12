"""
Django settings for webvault project.
"""
from pathlib import Path
import os
from dotenv import load_dotenv
from corsheaders.defaults import default_headers
import dj_database_url
# ─────────────────────────────────────────────
# BASE PATHS
# ─────────────────────────────────────────────

# ─────────────────────────────────────────────
# STORAGE CONFIG HELPERS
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

BASE_DIR = Path(__file__).resolve().parent.parent

# Load environment variables from .env
load_dotenv(BASE_DIR / '.env')


# ─────────────────────────────────────────────
# CORE
# ─────────────────────────────────────────────
SECRET_KEY = os.environ.get(
    'SECRET_KEY',
    'django-insecure-+@wm8qfdl5^jn*a@zsi02u=hxl46d8ek@t6t6(5x=urck#h!lu',
)

# IMPORTANT: define DEBUG before any `if DEBUG:` checks
DEBUG = os.environ.get('DEBUG', 'True').lower() == 'true'


# ─────────────────────────────────────────────
# ALLOWED HOSTS
# ─────────────────────────────────────────────
if DEBUG:
    ALLOWED_HOSTS = ['*', '.ngrok-free.app', '.ngrok-free.dev', '.ngrok.io']
else:
    ALLOWED_HOSTS = ['webvault.online', 'www.webvault.online']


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
    'webvault.middleware.RemoveServerHeaderMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',    
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'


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
# DATABASE
# ─────────────────────────────────────────────
# ─────────────────────────────────────────────
# DATABASE
# ─────────────────────────────────────────────
# Supabase Postgres (production + development)
DATABASE_URL = os.environ.get('DATABASE_URL')

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL is not set. "
        "Add it to your .env file (Supabase Postgres connection string)."
    )

DATABASES = {
    'default': dj_database_url.parse(
        DATABASE_URL,
        conn_max_age=600,              # Reuse connections for 10 minutes
        conn_health_checks=True,       # Verify connection before reuse
        ssl_require=True,              # Supabase requires SSL
    )
}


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
# STATIC / MEDIA
# ─────────────────────────────────────────────
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

# ─── Static files (Whitenoise in production, default in dev) ───
if DEBUG:
    STATICFILES_STORAGE = 'django.contrib.staticfiles.storage.StaticFilesStorage'
else:
    STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

# ─── Media files (local in dev, Supabase S3 in prod) ───
if DEBUG or not SupabaseStorageConfig.is_configured():
    # Local filesystem
    MEDIA_URL = '/media/'
    MEDIA_ROOT = BASE_DIR / 'media'
    DEFAULT_FILE_STORAGE = 'django.core.files.storage.FileSystemStorage'
else:
    # Supabase S3
    AWS_ACCESS_KEY_ID = SupabaseStorageConfig.ACCESS_KEY
    AWS_SECRET_ACCESS_KEY = SupabaseStorageConfig.SECRET_KEY
    AWS_STORAGE_BUCKET_NAME = SupabaseStorageConfig.BUCKET
    AWS_S3_ENDPOINT_URL = SupabaseStorageConfig.ENDPOINT
    AWS_S3_REGION_NAME = SupabaseStorageConfig.REGION

    AWS_S3_FILE_OVERWRITE = False
    AWS_DEFAULT_ACL = None
    AWS_QUERYSTRING_AUTH = False           # Public bucket → no signed URLs
    AWS_S3_OBJECT_PARAMETERS = {
        'CacheControl': 'max-age=86400',   # 1 day CDN cache
    }

    # Public URL pattern for uploaded files
    AWS_S3_CUSTOM_DOMAIN = SupabaseStorageConfig.PUBLIC_URL.replace('https://', '')
    MEDIA_URL = f"{SupabaseStorageConfig.PUBLIC_URL}/"

    DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'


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

# Disable browsable API in production
if not DEBUG:
    REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'] = [
        'rest_framework.renderers.JSONRenderer',
    ]


# ─────────────────────────────────────────────
# CORS
# ─────────────────────────────────────────────
CORS_ALLOWED_ORIGINS = [
    # Local development (Vite dev server)
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    # Local production preview / PWA testing (Vite preview)
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    # Production
    'https://webvault.online',
    'https://www.webvault.online',
]

# Allow ngrok subdomains during development
if DEBUG:
    CORS_ALLOWED_ORIGIN_REGEXES = [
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


# ─────────────────────────────────────────────
# CSRF TRUSTED ORIGINS
# ─────────────────────────────────────────────
# NOTE: No trailing slashes allowed here.
if DEBUG:
    CSRF_TRUSTED_ORIGINS = [
        # Local development
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        # Local production preview / PWA testing
        'http://localhost:4173',
        'http://127.0.0.1:4173',
        # ngrok
        'https://*.ngrok.io',
        'https://*.ngrok-free.app',
        'https://*.ngrok-free.dev',
    ]
else:
    CSRF_TRUSTED_ORIGINS = [
        'https://webvault.online',
        'https://www.webvault.online',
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