from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class LoginRateThrottle(AnonRateThrottle):
    scope = 'login'


class RegisterRateThrottle(AnonRateThrottle):
    scope = 'register'


class PaymentRateThrottle(UserRateThrottle):
    scope = 'payment'


class OrderRateThrottle(UserRateThrottle):
    scope = 'order'