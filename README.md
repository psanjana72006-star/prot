# SANJANA — The Open Notebook

Personal portfolio of **P Sanjana**.

- **Frontend:** React + Vite, GSAP (ScrollTrigger, Draggable), Lenis smooth scrolling
- **Backend:** Java 17+, Spring Boot 3, Spring Web (REST), Spring Data JPA, Maven
- **Database:** MySQL locally, TiDB Cloud (MySQL-compatible, free) when deployed
- **Email:** Brevo email API (free, 300 emails/day)
- **Hosting:** Render (free) using `render.yaml`; GitHub Actions tests every push

When someone sends a message from the **Write to me** form:

1. The message is checked and **saved in the database**, so nothing is ever lost.
2. It is **emailed to you** (`MAIL_TO`, default scpsanjana@gmail.com). Pressing **Reply** answers the visitor directly.
3. The visitor gets a short **"Thanks, I got your message"** email (turn off with `MAIL_SEND_CONFIRMATION=false`).
4. The same visitor can send at most 5 messages per 10 minutes, which stops spam bots from emptying your email quota.

```
sanjana-portfolio/
├── render.yaml               one-click deploy of both parts on Render
├── .github/workflows/ci.yml  runs backend tests + frontend build on every push
├── frontend/                 React app (what visitors see)
│   └── src/
│       ├── data/portfolio.js ← ALL text, projects, skills and links live here
│       ├── sections/         one component per chapter (Hero, Preface, CaseFiles, …)
│       ├── components/       reusable pieces (PlateText, Menu, Cursor, Loader, …)
│       ├── hooks/            useMagnetic, useMisregistration
│       ├── lib/              gsap setup, api.js (talks to Java), scroll, page turn
│       └── styles/           tokens.css (colours, fonts) and base.css
└── backend/                  Java Spring Boot API
    ├── Dockerfile            how Render builds and runs it
    ├── .env.example          template for your passwords and keys
    └── src/main/java/com/sanjana/portfolio/
        ├── controller/       ContactController  → POST /api/contact, GET /api/health
        ├── service/          ContactService, ContactNotifier (writes the emails), RateLimiter
        ├── email/            EmailSender, BrevoEmailSender, LogOnlyEmailSender
        ├── repository/       ContactMessageRepository → database access
        ├── model/            ContactMessage     → the contact_messages table
        ├── dto/              ContactRequest (validation rules), ContactResponse, ApiError
        ├── exception/        GlobalExceptionHandler → clean JSON errors
        └── config/           CorsConfig, EmailConfig
```

---

## Part A — Run it on your laptop (Linux Mint)

### A1. Install the tools (one time)

Open a terminal (Ctrl + Alt + T). Lines starting with `#` are explanations, not commands.

```bash
node -v        # need v20.19 or newer
java -version  # need 17 or newer
mvn -v         # Maven, the Java build tool

# If something is missing:
sudo apt update
sudo apt install openjdk-17-jdk maven git

# If node is older than v20.19, install a newer one with nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# close and reopen the terminal, then:
nvm install 22
```

### A2. Run the backend (no database or email account needed yet)

```bash
cd sanjana-portfolio/backend
mvn test                                            # automated tests: should end in BUILD SUCCESS
mvn spring-boot:run -Dspring-boot.run.profiles=dev  # API on http://localhost:8080
```

The `dev` profile uses a temporary in-memory database. With no Brevo key set, emails are **printed in this terminal** instead of being sent, so you can see exactly what you would receive. Stop the server with **Ctrl + C**.

### A3. Run the frontend

In a **second** terminal:

```bash
cd sanjana-portfolio/frontend
npm install
npm run dev        # open http://localhost:5173
```

Send a postcard from **Write to me**. The backend terminal prints two emails: one to you, and the confirmation to the visitor.

### A4. Send real emails from your laptop (optional)

Do **B2** below (Brevo) first, then:

```bash
cd sanjana-portfolio/backend
cp .env.example .env
nano .env            # set BREVO_API_KEY, MAIL_FROM and MAIL_TO. Save: Ctrl+O, Enter, Ctrl+X
set -a; source .env; set +a
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Now a message sent from the form arrives in your inbox.

---

## Part B — Put it online (free)

You'll create three free accounts: **GitHub** (stores the code), **Brevo** (sends emails), **TiDB Cloud** (database), plus **Render** (runs the site). About 30–45 minutes the first time.

### B1. Put the code on GitHub

Create an empty repository on github.com called `sanjana-portfolio` (no README). Then:

```bash
cd sanjana-portfolio
git init
git add .
git commit -m "First version of my portfolio"
git branch -M main
git remote add origin https://github.com/psanjana72006-star/sanjana-portfolio.git
git push -u origin main
```

Open the repository's **Actions** tab. After a few minutes both jobs should show a **green tick**: that means the Java tests passed and the React app built. A red cross means something failed; click it to see why.

`.env` files are in `.gitignore`, so your passwords are never uploaded.

### B2. Brevo (email)

1. Sign up at **brevo.com** (free plan).
2. **Verify your sender:** go to *Senders, Domains & Dedicated IPs → Senders → Add a sender*, enter **scpsanjana@gmail.com**, and confirm the code Brevo emails you.
3. **Create an API key:** go to *Settings → SMTP & API → API Keys → Generate a new API key*. Copy it somewhere safe (it's shown once).
4. A new Brevo account may need a short approval before it can send. If sending fails at first, check Brevo's notifications.

### B3. TiDB Cloud (database)

1. Sign up at **tidbcloud.com** and create a **Starter** cluster (free).
2. Open the cluster → **SQL Editor**, run: `CREATE DATABASE portfolio_db;`
3. Click **Connect** → choose **Java / JDBC**, set the database to `portfolio_db`, and click **Generate password**.
4. Copy three things: the **JDBC URL** (starts with `jdbc:mysql://…:4000/portfolio_db?sslMode=VERIFY_IDENTITY…`), the **username** (looks like `xxxxxxxx.root`) and the **password**.

Spring Boot creates the `contact_messages` table automatically on first start.

### B4. Render (hosting)

1. Sign up at **render.com** with your GitHub account.
2. Click **New → Blueprint**, pick your `sanjana-portfolio` repository. Render reads `render.yaml` and proposes two services:
   - `sanjana-portfolio-api`: the Java backend
   - `sanjana-portfolio`: the React website
3. Fill in the values it asks for:

   | Name | Value |
   | --- | --- |
   | `DB_URL` | the JDBC URL from TiDB |
   | `DB_USERNAME` / `DB_PASSWORD` | from TiDB |
   | `BREVO_API_KEY` | from Brevo |
   | `MAIL_FROM` | scpsanjana@gmail.com (the verified sender) |
   | `APP_ALLOWED_ORIGINS` | `https://sanjana-portfolio.onrender.com` (your website's address) |
   | `VITE_API_BASE_URL` | `https://sanjana-portfolio-api.onrender.com` (your API's address) |

   If Render gives your services different addresses, use those (no `/` at the end).
4. Click **Apply**. The backend takes a few minutes to build the first time.
5. Check the API works: open `https://<your-api>.onrender.com/api/health`. It should say `{"status":"ok"}`.
6. **If you changed `VITE_API_BASE_URL` after the first build**, open the website service and click **Manual Deploy → Deploy latest commit**. The website reads that address only when it's built.

From now on, every `git push` redeploys automatically.

### B5. Test the live contact form (do this!)

1. Open your live website **on your phone** and send a message using a **different** email address from your own (a second Gmail, or ask a friend). That address is the "visitor".
2. Within a minute:
   - **Your inbox** (scpsanjana@gmail.com) gets "New portfolio message from …". Press **Reply**: it goes to the visitor's address.
   - **The visitor's inbox** gets "Thanks for your message".
3. Not there? Check the **Spam** folder and mark it *Not spam* (emails sent "from" a Gmail address through another service often land there at first).
4. Still nothing? Open Render → `sanjana-portfolio-api` → **Logs** and look for `Could not email`. The line says what Brevo answered (for example, sender not verified, or wrong API key). The message itself is still saved in the database.

---

## Good to know about the free plans

- **The backend sleeps** after 15 minutes without visitors and takes about a minute to wake up. The site pings it as soon as someone opens the page. If it's still waking when someone presses "post it", the postcard says so and waits. A paid Render instance (about $7/month) never sleeps.
- **Brevo free:** 300 emails a day (each message uses 2: yours and the confirmation). Emails include a small "Sent with Brevo" note.
- **To read saved messages:** TiDB Cloud → SQL Editor → `SELECT id, name, email, email_sent, created_at FROM portfolio_db.contact_messages ORDER BY id DESC;`

---

## Things only you can fill in

All in `frontend/src/data/portfolio.js` (search for `TODO`):

| What | Where |
| --- | --- |
| **Internship company name.** Your resume says "K-AKA Technology Services", your brief said "A-KAK Technology". Check your certificate. | `internship.company` |
| Wi-Fi Monitor description and technologies | `projects` → `wifi` |
| Technologies for PayPulse, To-Do List, Dossier, and what Dossier is | `projects` |
| GitHub links for each project | `projects[].link` |
| Diploma and SSLC years (optional) | `education[].year` |
| Favourite books and films (optional) | `favourites` |

Your phone number and home address are intentionally **not** on the website.

---

## Hidden extras

Double-click the page (ink blot) · type `sanjana` (confetti) · stay idle 20 s (doodles) · switch tabs (title changes). All animations switch off automatically when "Reduce motion" is on, and phones get simpler, swipe-friendly layouts.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Form says "Couldn't reach the server" | Backend not running, or `VITE_API_BASE_URL` is wrong (then redeploy the website) |
| Browser console shows a CORS error | `APP_ALLOWED_ORIGINS` must be exactly your website's address, `https://…`, no `/` at the end |
| Messages saved but no email | Render logs → `Could not email …`. Usually: sender not verified in Brevo, wrong `BREVO_API_KEY`, or check Spam |
| Backend crashes at start with `MAIL_FROM must be set` | You set `BREVO_API_KEY` but not `MAIL_FROM` |
| `Communications link failure` / `Access denied` | Check `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` from TiDB's Connect dialog |
| `Port 8080 already in use` (laptop) | Run with `PORT=8081 mvn spring-boot:run …` and set `VITE_API_BASE_URL=http://localhost:8081` |
| GitHub Actions shows a red cross | Click it to read the error, or paste it to me |
# prot
# prot
