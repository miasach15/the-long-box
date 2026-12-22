# Turning on polls and accounts

The site runs as plain files. Polls and accounts need a free Supabase project. It takes about 15 minutes.

## 1. Make the Supabase project

1. Go to supabase.com and sign up (free plan).
2. Click **New project**. Name it `longbox`, set a database password (save it somewhere), and pick the region closest to you.
3. Wait a minute while it sets up.

## 2. Create the database

1. In the left sidebar, open **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` from this folder, copy all of it, paste it in, and press **Run**.
3. You should see "Success". This creates the tables, the security rules, 4 open polls and 30 daily polls starting today.

## 2b. Already ran schema.sql before Marvel Twins was added?

Run `supabase/twins.sql` in the SQL Editor too. It adds the twin matching without touching your existing data.

## 3. Turn on sign-ins

1. Open **Authentication**, then **Sign In / Providers** (older dashboards call it **Providers**).
2. Make sure **Email** is on.
3. Turn on **Allow anonymous sign-ins**. This is what lets people vote without an account.
4. Open **Authentication**, then **URL Configuration**, and set **Site URL** to your domain, for example `https://thelongbox.com`. Confirmation emails link back here.

## 4. Connect the site

1. Open **Project Settings**, then **API** (or press **Connect** at the top).
2. Copy the **Project URL** and the **anon** key (newer dashboards call it the **publishable** key).
3. Paste them into `config.js`:

```js
window.LONGBOX_CONFIG = {
  supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
  supabaseAnonKey: 'paste-the-anon-key-here',
  contactEmail: 'an email you are OK showing publicly'
};
```

The anon key is meant to be public, and the security rules protect the data. **Never** paste the `service_role` or secret key into any file on the site.

## 5. Before you launch

- **Email:** Supabase's built-in email only reaches members of your own Supabase team. To let anyone sign up, turn off **Confirm email** under **Authentication** > **Sign In / Providers** > **Email**, then set `accountsOpen` to `true` in `config.js`. The trade-offs: people can type an address that is not theirs, and nobody can reset a forgotten password.
- **Later, with your own domain:** set up an email sender under **Authentication** > **Emails** > **SMTP Settings**, turn **Confirm email** back on, and change `emailReady` to `true` in `config.js`.
- **Spam protection:** turn on CAPTCHA under **Authentication** > **Attack Protection** (Cloudflare Turnstile is free). Then tell Claude, because the site code needs a small change to show the CAPTCHA.
- **Privacy page:** `privacy.html` describes exactly what the site stores. Keep it accurate if you add features.

## Adding more daily polls

The first 30 days are pre-loaded. To add more, run this in the SQL Editor (change the date and the text):

```sql
insert into public.polls (question, options, day) values
  ('Best Avengers movie?', array['The Avengers', 'Age of Ultron', 'Infinity War', 'Endgame'], '2027-01-18');
```

Each date can have one daily poll. Leave `day` out to make an always-open poll.

## What the site stores

| Data | Where | Who can see it |
| --- | --- | --- |
| Watch and reading ticks, quiz results | The visitor's browser | Only them |
| Poll votes (guest or account) | Supabase | Only the voter; everyone sees totals |
| Email, display name, favorite hero, synced watch list | Supabase | Only the account owner |
| Marvel Twins card (if switched on) | Supabase | Other members who switched it on: display name, quiz results, watched count and shared titles, never email |

## When you add your own domain

The pages tell search engines and social apps where the site lives. Once your domain works, replace `https://miasach15.github.io/the-long-box/` with your domain in every `.html` file (one find and replace).
