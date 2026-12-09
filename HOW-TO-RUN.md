# Running SkillPath on your computer (VS Code)

1. Install Node.js (version 20 or newer) from https://nodejs.org
2. Unzip this folder and open it in VS Code (File > Open Folder).
3. Open the terminal in VS Code (Terminal > New Terminal) and run:

   ```
   npm install
   npm run dev
   ```

4. Open the address the terminal prints (usually http://localhost:8080 or http://localhost:5173).

## Pictures

All five pictures are real files in `src/assets/` (hero, laptop, rocket, gift, trophy).
They are part of this folder, so they keep showing without Lovable. To change one,
replace the file and keep the same name.

## Where things are

- Pages: `src/routes/`
- Skills, missions and project content: `src/data/skillpath.json`
- Each learner's name and progress are saved in their own browser on their own device.
