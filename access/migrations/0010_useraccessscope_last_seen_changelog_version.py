from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('access', '0009_useraccessscope_admin_players'),
    ]

    operations = [
        migrations.AddField(
            model_name='useraccessscope',
            name='last_seen_changelog_version',
            field=models.CharField(blank=True, default='', help_text='The APP_VERSION this user had already been shown the "what\'s new" modal for — see static/src/components/whats-new-modal.tsx and fleet_manager/user_views.py::UserViewSet.me. Blank means never shown yet, including every account that existed before this field did — the frontend treats that the same as "nothing to show, just stamp the current version silently" rather than dumping the entire changelog history on everyone the first time this shipped.', max_length=32),
        ),
    ]
