# SDG Activity Management Portal

A simple guide to install and run the project.

## 1. Prerequisites (What you need)

Before starting, make sure you have these installed:

*   **Node.js** (Version 18+): [Download Here](https://nodejs.org/en/download/)
*   **Git**: [Download Here](https://git-scm.com/downloads) (Optional, if you already have the files)
*   **VS Code**: Recommended editor.

## 2. Installation (One-time setup)

Open your terminal (Command Prompt or PowerShell) in this folder and run:

```bash
# 1. Install all libraries/dependencies
npm install
```

## 3. Configuration & Database

1.  **Set up Environment Variables**:
    *   Creates a copy of the example environment file if you haven't already.
    *   (Manually copy `.env.example` to a new file named `.env` if needed, or stick with `.env.local`).

2.  **Initialize Database**:
    *   This creates the local SQLite database (`dev.db`).

    ```bash
    # Generate database client
    npx prisma generate

    # Push schema to database
    npx prisma db push
    ```

    *(Optional) To load default users (File: `prisma/seed.ts`):*
    ```bash
    npx prisma db seed
    ```

## 4. Running the Project

Start the application locally:

```bash
npm run dev
```

*   **Open in Browser**: [http://localhost:3000](http://localhost:3000)

## 5. Login Details

If you seeded the database, use these default credentials:

*   **Admin**:
    *   Username: `admin`
    *   Password: `admin2025`

*   **Faculty (Example)**:
    *   Username: `krishnappa`
    *   Password: `sdg2025`

---

## Troubleshooting

*   **Error: "Prisma Client has not been initialized"**: Run `npx prisma generate`.
*   **Database Locked**: Ensure no other program (like Prisma Studio) is using the `.db` file.