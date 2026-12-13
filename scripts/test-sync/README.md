# Sync tests

End-to-end tests of Google sign-in and sync, run against Firebase's local emulators with the app's real code.
Two browsers sign in to the same fake Google account, log things, and check that the logs match, that edits
merge, that deletions travel, that the rules keep other accounts out, and that deleting the account or
starting over behaves as Settings says.

Needs Java, the dev server and the emulators:

    npm run dev                                              # in the project folder, port 5173
    npx firebase-tools emulators:start --only auth,firestore --project demo-gympal --config scripts/test-sync/firebase.json
    node scripts/test-sync/test-sync.cjs
    node scripts/test-sync/test-reset.cjs

The app talks to the emulators only in development, when localStorage has `gympal:emulator` set to `1`
(the tests set it). `demo-state.json` is a made-up log: 13 weeks of workouts, food and weigh-ins.
