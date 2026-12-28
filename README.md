# Harada planner

Personal Harada method website: home page, Open Window 64 chart, long-term goal sheet, daily routines, diary and a 33-statement self-check with research-linked results, plus your own statements.

The self-check statements are original. They are not Takashi Harada's official 33 questions.

## Run locally
    npm install
    npm run dev

## Deploy on Vercel
1. Push this folder to your GitHub repository.
2. In Vercel choose Add New, Project, and import the repository.
3. Keep the detected Vite settings (build `npm run build`, output `dist`) and deploy.

## Data
Saved in the browser (`localStorage`). Settings has backup and restore; restore merges by newest change.
All reads and writes go through `src/store.ts`, and every record has `updatedAt`, ready for adding sync.
