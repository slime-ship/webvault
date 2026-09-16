"""
Fernet-based encryption for sensitive handover credentials.
Every credential is encrypted at rest in the database.
"""
import json
from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings


class EncryptionError(Exception):
    """Raised when encryption/decryption fails."""


def _get_fernet():
    key = settings.CREDENTIAL_ENCRYPTION_KEY
    if not key:
        raise EncryptionError(
            'CREDENTIAL_ENCRYPTION_KEY is not configured.'
        )
    try:
        return Fernet(key.encode())
    except Exception as e:
        raise EncryptionError(f'Invalid encryption key: {e}')


def encrypt_credentials(data: dict) -> str:
    """
    Encrypt a dict of credentials.
    Expected shape: {'label_1': {'label': 'GitHub', 'value': 'ghp_xxx'}, ...}
    Returns a Fernet-encrypted token (string).
    """
    if not isinstance(data, dict):
        raise EncryptionError('Credentials must be a dict.')

    # Ensure each entry has the expected shape
    clean = {}
    for key, entry in data.items():
        if not isinstance(entry, dict):
            raise EncryptionError(f'Credential "{key}" must be a dict.')
        clean[key] = {
            'label': str(entry.get('label', key))[:100],
            'value': str(entry.get('value', ''))[:1000],
        }

    payload = json.dumps(clean).encode()
    f = _get_fernet()
    return f.encrypt(payload).decode()


def decrypt_credentials(token: str) -> dict:
    """
    Decrypt a Fernet token back into a dict of credentials.
    Returns {} if token is empty or invalid (defensive).
    """
    if not token:
        return {}

    f = _get_fernet()
    try:
        decrypted = f.decrypt(token.encode())
        return json.loads(decrypted.decode())
    except InvalidToken:
        raise EncryptionError('Credential token is invalid or corrupted.')
    except json.JSONDecodeError:
        raise EncryptionError('Credential payload is corrupted.')
