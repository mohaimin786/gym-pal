# Gym Pal for Android

A Trusted Web Activity: a small Android app (about 0.5 MB) that opens the Gym Pal website full screen in
Chrome. It shows the live site, so it needs no update when the site changes. The built, signed file is
`public/gym-pal.apk`, served at `/gym-pal.apk`.

- Package name: `app.gympal.android`. Address: `HOST` in `app/build.gradle` (also in `res/xml/shortcuts.xml`).
- Chrome only opens it without an address bar while the site serves `/.well-known/assetlinks.json`
  (in `public/`), which names this package and the SHA-256 fingerprint of the signing key.
- The signing key (`gym-pal-android.keystore`) and its password are kept by the owner, never in this repo.
  An update must be signed with the same key, or phones refuse it as a different app.

## Build a new version

Needs JDK 17 or newer and the Android SDK (platform 36). Raise `versionCode` in `app/build.gradle`, then:

```
cd android
echo "sdk.dir=/path/to/android-sdk" > local.properties
GYMPAL_KEYSTORE=/path/to/gym-pal-android.keystore GYMPAL_KEYSTORE_PASSWORD=... ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../public/gym-pal.apk
```

Rebuild when the site moves to a new address, or to change the name, icon, colours or shortcuts.
