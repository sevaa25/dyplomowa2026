<img width="800" height="450" alt="dyplom_3" src="https://github.com/user-attachments/assets/8d31e128-3b1a-4f0b-8e5d-a0dec9dbabfb" />
# 🧠 dyplomowa2026: Full-Stack Psychological Profiling Platform

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

A full-stack web application that handles the entire lifecycle of multidimensional psychological profiling, from multi-format test creation, smart version-based modification, and anonymized monitoring statistics on the researcher's side to test-taking, score normalization, and unique discussion threads for each test on the user's side.

## Why these technologies?
Instead of maintaining a separate REST API and carefully stripping payloads on every endpoint, I chose **Next.js (App Router)**. React Server Components fetch questions without scores directly from the database, while Server Actions handle all mutations behind a strict server-side trust boundary.

**TypeScript** paired with **Zod** ensures that runtime validation and compile-time types are never out of sync since every DTO in the app is inferred from a single Zod validation schema (`z.infer`). It also makes it super easy to pass deeply nested objects (metadata, categories, questions, comments, etc.) across client forms, Server Actions, and services without worrying about type mismatches at any given module in the application.

Preserving historical test versions and nested comment trees along with enforcing composite constraints and rolling back multi-table writes atomically on demand requires real ACID transactions and referential integrity at the database engine level. SQL is clearly a better option than NoSQL given the requirements, which is why **PostgreSQL** was chosen. **Prisma ORM** was picked for its ease of integration with **Next.js (App Router)** architecture.

## Platform features:
- **3-Step Test Creator Wizard:** Researchers can build tests across 6 psychological categories using built-in question templates (5/7-point Likert, frequency scales, multiple choice, forced choice, SJT, self-rating), fluid drag-and-drop question reordering, and live profile coverage bars. Every draft is stored in `localStorage` with **Zustand** automatically to protect the changes from network loss or an unwanted page refresh.

  Test creation starts by picking the primary test category in the admin panel. After the researcher has made a choice, the first step covering test metadata along with tested psychological profiles awaits.

  ![dyplom_1](https://github.com/user-attachments/assets/34d33fda-763e-447e-ad47-88d2b86aa659)

  Step 2 covers the test questions. Researchers pick a default question type and targeted profile, making creation fast and easy for one-dimensional tests. The created question includes pre-defined answer options that are the default for this question type. Of course, the researcher has complete freedom to change the contents at will.

  ![dyplom_2](https://github.com/user-attachments/assets/4eb0ca67-d87a-4cd8-a9f0-48e7da386b78)

  Only the currently focused question is fully expanded, while the rest are collapsed in order for better UX. Created question cards are easily reordered without triggering multiple rerenders across the application thanks to smart use of **React Hook Form** library on the array.

  ![dyplom_3](https://github.com/user-attachments/assets/a2b629ce-8b9d-41c8-8804-2310c3f53969)

  Once all the questions are in, the researcher can move on to step 3, assuming the newly formed questions array passes the validation. Each question has to have the text and at least two answer options with weights assigned to each of them.

  Step 3 is the final step of the test creation. It gives valuable insight and serves as the last line of defence before the test is published. The researcher gets to see profile coverage bars, which could prove to be extremely useful in case one of the psychological profiles hasn't been attached to any question due to human error.

  Also, a live preview of what each question would look like on the user's side during the test-taking process is available. If the researcher (admin) is not satisfied with the end result, they can go back to any of the previous steps with one click.

  ![dyplom_4](https://github.com/user-attachments/assets/ba682f13-a08e-45b7-98bc-5a84ff726ffb)

  If everything is the way it should be, the publish button is right there at the very bottom. The platform would ask to confirm the intent of publishing one more time with a modal window, where the researcher has to choose whether to save the test as a draft or publish straight away.

  ![dyplom_5](https://github.com/user-attachments/assets/e1d1c1f3-fbe9-45aa-b046-b75cdd52c068)

- **Safe Versioning ("Clone & Retire"):** Since always editing a test that people have already taken in place will corrupt historical results, changes were split into two categories. Cosmetic edits (title, description, categories) update in place, while structural edits (questions, answers, weights) are locked by default and require manual unlock. Once saved, the old version is archived (`ARCHIWUM`), and a new version is created atomically. Users still can access their old results, but can't retake that particular version once it has been archived.

  Updating already published tests with submissions using the "Clone & Retire" pattern:

  ![dyplom_6](https://github.com/user-attachments/assets/5d27308e-4deb-47a8-a776-57724063fb15)

- **Adaptive Question Layout Resolver:** During the user's attempt, a stateless resolver inspects the questions array on the fly and renders the optimal UI based on its contents: numeric scale bar, horizontal Likert scale, 2-column forced choice, or vertical list for longer SJT scenarios.

  ![dyplom_7](https://github.com/user-attachments/assets/c1896812-c408-45d9-b154-30d90c92abe7)

- **Score Normalization & Retakes:** Raw scores across uneven scales are normalized to `[0%, 100%]` and benchmarked against the average of all attempts. Users can retake tests (automatically redirecting to the latest published version if an old one was archived), rate the test, and go to the discussion thread.

  ![dyplom_8](https://github.com/user-attachments/assets/5704d2b1-9bbf-4e40-a464-23fa94f85e1e)

- **Discussion Forum:** Every test has its own threaded discussion forum. Only users who have actually completed the test can comment (preventing review bombing), while admins can moderate any thread with full cascade deletion.

  ![dyplom_9](https://github.com/user-attachments/assets/04baf576-b14f-4b4f-b8ef-9f72320560fc)

- **Private Profiles & Anonymous Monitoring:** User profiles hide emails and test history from everyone except the account owner, who can also edit the username and/or change the profile picture.

  **The profile route shown from the owner's perspective:**

  ![dyplom_10](https://github.com/user-attachments/assets/f1cf9c7e-2f13-4b48-8bcc-4cc991ba40ce)

  **The profile route shown from the guest's perspective:**

  ![dyplom_11](https://github.com/user-attachments/assets/2e7d269f-5f5a-4177-8708-d994f7472665)

  The admin monitoring dashboard provides a set of useful statistics relevant to this specific test (attempt counts, completion times, ratings, etc.) without ever touching the users' private data.

  ![dyplom_12](https://github.com/user-attachments/assets/c48a77a2-ff54-41f9-85e6-8db6f7e03ef7)

- **URL-Synced Catalog & Responsive UI:** Search queries, category filters, and pagination live in URL `searchParams` so links can be shared or reloaded without losing state, backed by a responsive layout.

  ![dyplom_13](https://github.com/user-attachments/assets/eef611a9-0db1-409d-9f8c-01632375a1a3)

## Engineering challenges
During development, a few crucial engineering challenges shaped the project's architecture:

- **HTTP 431:** Storing user avatars inside JWT cookies caused cookie chunking past 4 KiB and eventually hit Node.js's 16 KiB header limit (`HTTP 431`), which is why everything except vital auth fields (id, email, role) was removed from the token, including the profile picture. That kept the cookie at **584 B** (under 1 KiB). The navbar reads profile data directly on the server, and profile edits sync immediately via `revalidatePath("/", "layout")`.
- **Saving User's Forum Threads On Retake:** Since users' comments under that test's specific thread are tied to a completed attempt with `ON DELETE CASCADE`, replacing the attempt record completely on retake would wipe the user's comments. Instead, a specific service updates the existing attempt record in place inside a single transaction, replacing only answers and scores while keeping the rest intact (id, comments, rating, etc.).
- **Flattening Tests' Version Hierarchy & Forum Trees:** Every new test version points directly to the first one (`v1`) rather than forming a linked chain, so resolving the latest published version takes a single query. Also, since Prisma doesn't support unbounded recursive includes, the test's forum fetches all comments in one query. Then, they are sorted chronologically and reconstructed into arbitrarily deep trees in `O(n)` using a hash map.
- **Automated Verification (74 Playwright Tests):** The entire app is verified by 74 automated tests across 14 spec files in Playwright:
  - **32 Unit Tests:** Zod validation, answer's weight bounds, template generators (including reversed scales), and layout resolver boundary thresholds.
  - **18 Integration Tests:** PostgreSQL tests covering all versioning paths, POMP edge cases (`Smax === Smin`), ACID rollbacks, and `bcrypt` password storage.
  - **13 E2E Lifecycle Tests:** Proxy route protection, role-based access (`USER` vs. `ADMIN`), creator draft recovery, structural test edits, and retakes.
  - **11 Audit & Security Tests:** Payload inspection for scoring weights leak during test-taking, privacy audits on profiles and monitoring, a 20 KB avatar upload test asserting the cookie size and no instances of `HTTP 431`s, and URL filter persistence in the tests catalog.

# Build
If you want to run the platform locally, here's how to set it up.

First, you'll need these:
- **Node.js:** Version 18.0 or higher (with `npm` bundled).
- **PostgreSQL:** A running local or hosted PostgreSQL instance.
- **Git:** For cloning the repository.

<details>
<summary>Click here for build instructions</summary>

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sevaa25/dyplomowa2026](https://github.com/sevaa25/dyplomowa2026)
   cd dyplomowa2026
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory with your PostgreSQL connection strings, where `DIRECT_URL` is your unpooled connection used for migrations, and `DATABASE_URL` is your pooled connection used for regular application queries. For a local PostgreSQL instance, both values can be identical:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
   DIRECT_URL="postgresql://user:password@localhost:5432/dbname"
   ```
   Create a `.env.local` file and generate your Auth.js secret (`npm exec auth secret`):
   ```env
   AUTH_SECRET="your-generated-secret"
   # Optional: OAuth credentials for Google / GitHub sign-in
   ```

4. **Generate Prisma client, run a migration, and seed demo tests:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   ```
   Then run the project's seed script to populate the 6 test categories, starter accounts, and demo psychometric tests.

5. **Start the local server:**
   ```bash
   npm run dev
   ```
   For a production build, run `npm run build` followed by `npm run start`. The app will be available at `http://localhost:3000`.

6. **Run the automated test suite (optional):**
   ```bash
   npx playwright test --project=chromium --workers=1
   ```

</details>

# License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
