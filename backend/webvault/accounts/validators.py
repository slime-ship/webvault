import re
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _


class ComplexityValidator:
    """
    Require at least 1 uppercase, 1 lowercase, 1 digit, and 1 symbol.
    """

    def validate(self, password, user=None):
        errors = []

        if not re.search(r'[A-Z]', password):
            errors.append('at least one uppercase letter')
        if not re.search(r'[a-z]', password):
            errors.append('at least one lowercase letter')
        if not re.search(r'\d', password):
            errors.append('at least one digit')
        if not re.search(r'[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/;`~]', password):
            errors.append('at least one special character')

        if errors:
            raise ValidationError(
                _("Password must contain: %(missing)s."),
                code='password_too_weak',
                params={'missing': ', '.join(errors)},
            )

    def get_help_text(self):
        return _(
            "Your password must be at least 10 characters and contain "
            "an uppercase letter, a lowercase letter, a digit, and a special character."
        )