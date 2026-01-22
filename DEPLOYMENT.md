# Deployment Guide

Since this project uses **SQLite** (`dev.db`), it requires a host with a **persistent filesystem**. It cannot be deployed to standard serverless platforms like Vercel or Netlify without data loss (unless you switch to an external database like Postgres).

## Recommended Option: VPS (Virtual Private Server)
Best for: Low cost, full control, keeping SQLite.
Providers: DigitalOcean ($4/mo), Hetzner, AWS EC2, or Railway (with volume).

### Transfer Method: GitHub vs. Pendrive
**Recommendation**: **GitHub** is highly recommended.
- **Why?** It makes updates incredibly easy (`git pull`), provides a backup of your code, and is the industry standard.
- **Pendrive**: Use this only if the server has NO internet connection or you cannot set up Git. It is manual and harder to update.

### Deployment Steps (Ubuntu)

#### Step 1: Prepare the Server
1.  **Install Node.js (Version 20)**:
    ```bash
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    ```
2.  **Install Git (if not present)**:
    ```bash
    sudo apt-get install -y git
    ```

#### Step 2: Transfer Code
**Method A: Using GitHub (Recommended)**
1.  Push your local code to a GitHub repository.
2.  On the server:
    ```bash
    git clone <your-repo-url>
    cd activity-management-portal
    ```

**Method B: Using a Pendrive (Manual)**
1.  Copy your project folder to the pendrive (EXCLUDE `node_modules` and `.next` folder - they are huge and generated).
2.  Plug pendrive into the server and copy files:
    ```bash
    # Assuming pendrive is mounted at /media/usb
    cp -r /media/usb/activity-management-portal ~/
    cd ~/activity-management-portal
    ```

#### Step 3: Install & Build
Inside the project folder on the server:
```bash
# 1. Install dependencies
npm install

# 2. Generate Database Client
npx prisma generate

# 3. Build the application for production
npm run build
```

#### Step 4: Run Forever (PM2)
We use PM2 to keep the server running even if you disconnect or reboot.
```bash
# 1. Install PM2 globally
sudo npm install -g pm2

# 2. Start the app (running on port 3000 by default)
pm2 start npm --name "activity-portal" -- start

# 3. Freeze the process list for auto-restart on reboot
pm2 save
pm2 startup
# (Run the command output by 'pm2 startup' to finalize)
```
7.  **Setup Nginx (Reverse Proxy)**:
    - Install Nginx and configure it to proxy port 80 to port 3000.
    - Use `certbot` for free HTTPS.

## "Easy" Option: Local Network Hosting
If this is just for internal college use and you have a dedicated PC:
1.  Keep running `npm run start` on that PC.
2.  Find the PC's IP address (e.g., `192.168.1.50`).
3.  Others on the same WiFi can access it via `http://192.168.1.50:3000`.
4.  **Note**: Ensure the PC stays on.

## Option 3: Switch to Postgres (For Cloud Deployment)
If you want to use Vercel/Netlify:
1.  Set up a free Postgres DB on **Supabase** or **Neon**.
2.  Change `provider = "sqlite"` to `"postgresql"` in `schema.prisma`.
3.  Update `DATABASE_URL` in `.env`.
4.  Deploy to Vercel (free tier).
