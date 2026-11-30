from django.conf import settings
from django.db import models


class UserAccessScope(models.Model):
    """Restricts a user to specific locations/groups/players.

    Access cascades downward only: a location grants its groups and
    players, a group grants its players. A directly-scoped player does
    not grant access to its group or location. An empty scope (no rows
    in any of the three M2Ms) means unrestricted access — the default,
    matching pre-existing behaviour for every current user.
    """

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='access_scope',
    )
    locations = models.ManyToManyField(
        'locations.Location', blank=True, related_name='scoped_users',
    )
    groups = models.ManyToManyField(
        'groups.Group', blank=True, related_name='scoped_users',
    )
    players = models.ManyToManyField(
        'players.Player', blank=True, related_name='scoped_users',
    )
    admin_players = models.ManyToManyField(
        'players.Player', blank=True, related_name='admin_granted_users',
        help_text="Devices where this user (if role 'admin_viewer') has full "
                  "admin-equivalent control — independent of the visibility "
                  "scope above, which admin_viewer always ignores (same as "
                  "admin/superadmin, see access/scoping.py::is_restricted).",
    )
    receive_offline_alerts = models.BooleanField(
        default=True,
        help_text='Whether this user (if admin/superadmin) receives device-offline '
                   'alert emails. Only relevant if alert emails are enabled system-wide.',
    )
    can_delete_content = models.BooleanField(
        default=True,
        help_text='Whether this user (if editor/admin) may delete library content and '
                   'branding images. Superadmins are always allowed; viewers never are '
                   '(no write access at all). Lets an admin grant upload/edit rights '
                   'without also granting deletion rights.',
    )
    must_change_password = models.BooleanField(
        default=False,
        help_text='Set at user creation to force a password change before the user can '
                   'use the Fleet Manager. Cleared automatically once they change it via '
                   'the self-service change-password endpoint.',
    )
    force_mfa_enroll = models.BooleanField(
        default=False,
        help_text='Set at user creation to force MFA enrolment (TOTP or Duo) before the '
                   'user can use the Fleet Manager. Cleared automatically once either '
                   'enrolment is confirmed.',
    )
    require_dual_mfa = models.BooleanField(
        default=False,
        help_text='Self-service opt-in: require two challenges from two different MFA '
                   'providers to log in, not just one. Independent of (and additive to) '
                   'mfa.models.MFAPolicy\'s admin-set per-role requirement — either one '
                   'being true is enough to trigger it. Only takes effect once this user '
                   'has 2+ confirmed providers enrolled; with just one, login degrades to '
                   'that single factor rather than locking them out. See '
                   'mfa/policy.py::dual_mfa_required, the only reader.',
    )

    avatar = models.ImageField(
        upload_to='avatars/', blank=True, null=True,
        help_text='Fetched from Microsoft Graph (/me/photo) on every M365 login — '
                   'see fleet_manager/m365_backend.py::_fetch_avatar. Never set for '
                   'password/LDAP-only accounts (no equivalent source for those).',
    )
    pending_approval = models.BooleanField(
        default=False,
        help_text='Set when this account was auto-created by a first-time Microsoft 365 '
                   'login with no matching local account (see fleet_manager/m365_backend.py '
                   '::get_or_create_user) — the user is authenticated but has no role and no '
                   'access until an admin assigns one. Cleared automatically the moment any '
                   'role is assigned (see fleet_manager/serializers.py::_assign_role). Never '
                   'set for an account that already existed (pre-created or matched by '
                   'email) — those keep the existing "groupless == viewer" default.',
    )
    last_seen_changelog_key = models.CharField(
        max_length=64, blank=True, default='',
        help_text='The most recent individual static/src/changelog.ts changeKey this '
                   'user had already been shown in the "what\'s new" modal — see '
                   'static/src/components/whats-new-modal.tsx and fleet_manager/'
                   'user_views.py::UserViewSet.me. A key, not an APP_VERSION: some '
                   'changes get appended to the current version\'s entry without a '
                   'version bump, and those still need to show up as "new" individually. '
                   'Blank means never shown yet, including every account that existed '
                   'before this field did — the frontend treats that the same as '
                   '"nothing to show, just stamp the latest key silently" rather than '
                   'dumping the entire changelog history on everyone the first time '
                   'this shipped.',
    )

    def __str__(self):
        return f'Access scope for {self.user}'

    def is_restricted(self):
        return self.locations.exists() or self.groups.exists() or self.players.exists()
