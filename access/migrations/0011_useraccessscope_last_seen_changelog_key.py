from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('access', '0010_useraccessscope_last_seen_changelog_version'),
    ]

    operations = [
        migrations.RenameField(
            model_name='useraccessscope',
            old_name='last_seen_changelog_version',
            new_name='last_seen_changelog_key',
        ),
        migrations.AlterField(
            model_name='useraccessscope',
            name='last_seen_changelog_key',
            field=models.CharField(blank=True, default='', help_text='The most recent individual static/src/changelog.ts changeKey this user had already been shown in the "what\'s new" modal — see static/src/components/whats-new-modal.tsx and fleet_manager/user_views.py::UserViewSet.me. A key, not an APP_VERSION: some changes get appended to the current version\'s entry without a version bump, and those still need to show up as "new" individually. Blank means never shown yet, including every account that existed before this field did — the frontend treats that the same as "nothing to show, just stamp the latest key silently" rather than dumping the entire changelog history on everyone the first time this shipped.', max_length=64),
        ),
    ]
