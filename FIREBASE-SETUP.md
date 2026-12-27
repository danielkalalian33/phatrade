# Firebase setup (do this BEFORE uploading the new admin page)

The admin page now signs in with Firebase. Until these steps are done nobody can sign in.
The public site is not affected.

1. Open https://console.firebase.google.com and choose the project `phatrade-website`.
2. Build > Authentication > Get started > Sign-in method > Email/Password > Enable.
3. Authentication > Users > Add user. Enter your email and a new strong password.
   Do not reuse the old admin password: it is visible in the old page code.
4. Copy the "User UID" shown next to that user.
5. Build > Realtime Database > Rules. Copy the current rules somewhere safe, then paste the
   contents of `database.rules.json`, replacing PASTE_ADMIN_USER_UID_HERE with the UID. Publish.
6. Upload the new site, sign in to the admin page, and press Save once.

The new rules allow only that one account to change the content. Everyone can still read it.
If the database is also used by something other than this website, do not publish these rules
before adding that data to them.
