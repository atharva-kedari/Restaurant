# Backup and restore

The free Atlas tier has no automatic backups. Install **MongoDB Database Tools**, then back up daily.
Leave the password out of the address so the tool asks for it.

    mkdir backups
    mongodump --uri "mongodb+srv://USER@HOST/" --db restaurant_prod --gzip --archive=backups/2027-01-01.gz

Test a restore into a different database, so live data is untouched:

    mongorestore --uri "mongodb+srv://USER@HOST/" --gzip --archive=backups/2027-01-01.gz --nsFrom="restaurant_prod.*" --nsTo="restore_test.*"

The restoring user needs write access to `restore_test`. Compare document counts, then delete it.

- Backups hold customer mobile numbers and password hashes. Encrypt them, keep a copy off this computer and never commit them.
- Photos live in Cloudinary and customer logins in Clerk; this backup contains neither.
- Code lives in GitHub. Keep environment values in a password manager.
