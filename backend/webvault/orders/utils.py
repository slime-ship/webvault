# orders/utils.py
import requests
from django.core.cache import cache
from django.conf import settings



# ─────────────────────────────────────────────
# PAYSTACK API HELPERS
# ─────────────────────────────────────────────

PAYSTACK_BASE_URL = 'https://api.paystack.co'


def _paystack_headers():
    return {
        'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}',
        'Content-Type': 'application/json',
    }


def fetch_nigerian_banks():
    """Fetch list of Nigerian banks from Paystack."""
    try:
        response = requests.get(
            f'{PAYSTACK_BASE_URL}/bank',
            params={'country': 'nigeria', 'currency': 'NGN'},
            headers=_paystack_headers(),
            timeout=15,
        )
        data = response.json()
        if data.get('status'):
            return data['data']
        return []
    except requests.RequestException:
        return []


def resolve_account_number(account_number, bank_code):
    """Resolve an account number to its account name."""
    try:
        response = requests.get(
            f'{PAYSTACK_BASE_URL}/bank/resolve',
            params={'account_number': account_number, 'bank_code': bank_code},
            headers=_paystack_headers(),
            timeout=15,
        )
        data = response.json()
        if data.get('status'):
            return data['data'].get('account_name')
        return None
    except requests.RequestException:
        return None


def create_transfer_recipient(name, account_number, bank_code):
    """Create a transfer recipient on Paystack. Returns recipient_code or None."""
    try:
        response = requests.post(
            f'{PAYSTACK_BASE_URL}/transferrecipient',
            json={
                'type': 'nuban',
                'name': name,
                'account_number': account_number,
                'bank_code': bank_code,
                'currency': 'NGN',
            },
            headers=_paystack_headers(),
            timeout=15,
        )
        data = response.json()
        if data.get('status'):
            return data['data'].get('recipient_code')
        return None
    except requests.RequestException:
        return None


def initiate_transfer(amount_naira, recipient_code, reason, reference):
    """Initiate a Paystack transfer. Amount in NGN (not kobo)."""
    try:
        response = requests.post(
            f'{PAYSTACK_BASE_URL}/transfer',
            json={
                'source': 'balance',
                'amount': int(round(amount_naira * 100)),  # kobo
                'recipient': recipient_code,
                'reason': reason,
                'reference': reference,
            },
            headers=_paystack_headers(),
            timeout=30,
        )
        data = response.json()
        if data.get('status'):
            return {
                'success': True,
                'transfer_code': data['data'].get('transfer_code'),
                'status': data['data'].get('status'),
            }
        return {
            'success': False,
            'error': data.get('message', 'Transfer failed'),
        }
    except requests.RequestException as e:
        return {'success': False, 'error': str(e)}

def get_live_usd_to_ngn_rate():
    # 1. Try cache
    cached_rate = cache.get('usd_to_ngn_rate')
    if cached_rate:
        return cached_rate

    api_key = settings.EXCHANGE_RATE_API_KEY

    if not api_key:
        print("[ExchangeRate-API] No API key. Using fallback.")
        return settings.USD_TO_NGN_RATE

    # 2. Fetch from ExchangeRate-API
    try:
        url = f"https://v6.exchangerate-api.com/v6/{api_key}/pair/USD/NGN"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()

        if data.get('result') == 'success':
            rate = float(data['conversion_rate'])
            cache.set('usd_to_ngn_rate', rate, timeout=3600)
            print(f"[ExchangeRate-API] Live rate: 1 USD = {rate} NGN")
            return rate
        else:
            print(f"[ExchangeRate-API] API error: {data.get('error-type')}")

    except requests.RequestException as e:
        print(f"[ExchangeRate-API] Request failed: {e}")
    except (KeyError, ValueError) as e:
        print(f"[ExchangeRate-API] Parsing error: {e}")

    # 3. Fallback
    print(f"[ExchangeRate-API] Fallback: {settings.USD_TO_NGN_RATE}")
    return settings.USD_TO_NGN_RATE