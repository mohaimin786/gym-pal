# Turning on "Sign in with Google"

Forkbell works without this. Once it is on, people can sign in with Google and their log syncs between their
phone and computer. It takes about 15 minutes, needs no credit card, and stays on Firebase's free plan.

Firebase renames its menus now and then. If a name below doesn't match, the older name is in brackets.

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and sign in with the Google account that should own Forkbell.
2. Click **Create a project** (or **Add project**). Name it `Forkbell` and click **Continue**.
3. If it offers Gemini or AI help, you can skip it. Turn **Google Analytics off** (Forkbell doesn't use it).
4. Click **Create project**, wait, then click **Continue**.

## 2. Register the website

5. On the project's home page, click the **web icon `</>`** (under "Get started by adding Firebase to your app",
   or **Add app**, then **Web**).
6. App nickname: `Forkbell web`. Leave **Firebase Hosting unticked**. Click **Register app**.
7. Firebase shows some code with `const firebaseConfig = { ... }`. **Copy that block and send it to Claude**,
   or paste it into `src/firebase-config.ts` in place of `null`. It is not a password: every Firebase website
   sends these values to the browser. Then click **Continue to console**.

## 3. Turn on Google sign-in

8. In the left menu, open **Security, Authentication** (or **Build, Authentication**) and click **Get started**.
9. Open the **Sign-in method** tab, click **Google**, switch **Enable** on, choose your email as the
   **Project support email**, and click **Save**.
10. Open the **Settings** tab, then **Authorized domains**, and click **Add domain** for each web address
    Forkbell will use, without `https://`. For example `gympal.pk` and `www.gympal.pk`, plus
    `your-project.vercel.app` if you use Vercel. `localhost` is already there.

## 4. Create the database

11. In the left menu, open **Databases & Storage, Firestore** (or **Build, Firestore Database**) and click
    **Create database** (or **Add database**).
12. Choose **Standard edition**, click **Next**, and leave the database ID as **(default)**.
13. Pick the location nearest most of your users, for Pakistan for example Mumbai (`asia-south1`) or a Middle
    East location if listed, then **Next**. This cannot be changed later.
14. Choose **Production mode** and click **Create**.
15. When the database opens, click the **Rules** tab, delete what is there, paste everything from the
    `firestore.rules` file in this project, and click **Publish**. These rules let each person read and write
    only their own log.

## 5. Finish

16. Send the `firebaseConfig` block to Claude (or paste it as in step 7), and the site is rebuilt with the
    **Sign in with Google** button in Settings, in the sidebar and on the first setup step.
17. Once the site is live, sign in on your phone and on your computer, log something on one, and check that it
    appears on the other within a few seconds (or after pressing **Sync now** in Settings).

## Cost

Firebase's free **Spark** plan includes, each day, 50,000 database reads and 20,000 writes, plus 1 GB of
storage. A sync with nothing new costs one read, and each change someone logs costs a few writes, so the free
plan covers a few hundred active people a day. Firebase never charges on the Spark plan: if a limit is reached,
syncing pauses until the next day and everyone's log stays safe in their browser.

## If something goes wrong

The app explains sign-in problems in plain words, including what the site owner should fix, for example a
missing authorized domain (step 10), Google sign-in switched off (step 9), or rules not published (step 15).
