# Free Global Access Options

You asked how to access the application from *outside* your local network (i.e., not just WiFi) for free. Here are the best methods:

## Option 1: Cloudflare Tunnel (Highly Recommended for College PC)
This is the **best free method** if you are hosting on your local PC or a college server.
- **Pros**: Free, Secure (HTTPS), No Port Forwarding needed (works behind college firewalls), Custom domain support.
- **Cons**: Your PC must stay ON.

### How to set it up:
1.  **Run the App**: Ensure your app is running (`npm run dev` or `pm2 start ...`) on port 3000.
2.  **Install Cloudflared**: Download `cloudflared` from Cloudflare's website.
3.  **Run Tunnel**:
    ```bash
    cloudflared tunnel --url http://localhost:3000
    ```
4.  **Get URL**: It will give you a temporary URL like `https://funny-name-123.trycloudflare.com`. Anyone can access this URL from anywhere in the world.

## Option 2: Deploy to Vercel (Best for "Set and Forget")
If you don't want to keep a PC running 24/7.
- **Pros**: Always online, 100% Free, Fast.
- **Cons**: **You CANNOT use SQLite**. You must switch to a cloud database like **Supabase** or **Neon** (Postgres).
- **Why?**: serverless platforms like Vercel delete your files (including `dev.db`) every time the server restarts/sleeps.

### Steps to Switch to Vercel:
1.  Create a free account on **Neon.tech** or **Supabase.com**.
2.  Get the Postgres Connection String.
3.  Update `schema.prisma` to use `provider = "postgresql"`.
4.  Update `.env` with the new `DATABASE_URL`.
5.  Push to GitHub.
6.  Import project in Vercel.

## Summary
- **Use Cloudflare Tunnel** if you want to keep using your current SQLite setup on the college machine.
- **Use Vercel + Postgres** if you want a professional cloud deployment that doesn't depend on your hardware.
