# 🧠 dyplomowa2027: Full-Stack Psychological Profiling Platform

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

https://github.com/user-attachments/assets/ce4c83a9-4867-4251-90f4-514a30d1d5ac

Step 2 covers the test questions. Researchers pick a default question type and targeted profile, making creation fast and easy for one-dimensional tests. The created question includes pre-defined answer options that are the default for this question type. Of course, the researcher has complete freedom to change the contents at will.

https://github.com/user-attachments/assets/cb0e562d-3ed8-4e96-90cb-23ed72d8da7f

Only the currently focused question is fully expanded, while the rest are collapsed in order for better UX. Created question cards are easily reordered without triggering multiple rerenders across the application thanks to smart use of **React Hook Form** library on the array.

https://github.com/user-attachments/assets/e735681f-4839-4918-9306-fd6d1205ea5c

Once all the questions are in, the researcher can move on to step 3, assuming the newly formed questions array passes the validation. Each question has to have the text and at least two answer options with weights assigned to each of them.

Step 3 is the final step of the test creation. It gives valuable insight and serves as the last line of defence before the test is published. The researcher gets to see profile coverage bars, which could prove to be extremely useful in case one of the psychological profiles hasn't been attached to any question due to human error.

Also, a live preview of what each question would look like on the user's side during the test-taking process is available. If the researcher (admin) is not satisfied with the end result, they can go back to any of the previous steps with one click.

https://github.com/user-attachments/assets/10c39257-77e3-4976-8ccc-3118f53c3650

If everything is the way it should be, the publish button is right there at the very bottom. The platform would ask to confirm the intent of publishing one more time with a modal window, where the researcher has to choose whether to save the test as a draft or publish straight away.

https://github.com/user-attachments/assets/a1a05144-3ffe-4ea2-afcf-e4728117600f


- **Safe Versioning ("Clone & Retire"):** Since always editing a test that people have already taken in place will corrupt historical results, changes were split into two categories. Cosmetic edits (title, description, categories) update in place, while structural edits (questions, answers, weights) are locked by default and require manual unlock. Once saved, the old version is archived (`ARCHIWUM`), and a new version is created atomically. Users still can access their old results, but can't retake that particular version once it has been archived.

Updating already published tests with submissions using the "Clone & Retire" pattern:

https://github.com/user-attachments/assets/bcb2e31b-4c4f-4d95-904a-e9553deeb72a


- **Adaptive Question Layout Resolver:** During the user's attempt, a stateless resolver inspects the questions array on the fly and renders the optimal UI based on its contents: numeric scale bar, horizontal Likert scale, 2-column forced choice, or vertical list for longer SJT scenarios.

https://github.com/user-attachments/assets/48ce9ed9-9a5b-453a-9f31-411592aa3a54

- **Score Normalization & Retakes:** Raw scores across uneven scales are normalized to `[0%, 100%]` and benchmarked against the average of all attempts. Users can retake tests (automatically redirecting to the latest published version if an old one was archived), rate the test, and go to the discussion thread.

https://github.com/user-attachments/assets/2c2268c6-2057-4658-90fa-b80001e1a614

- **Discussion Thread:** Every test has its own threaded discussion forum. Only users who have actually completed the test can comment (preventing review bombing), while admins can moderate any thread with full cascade deletion.

https://github.com/user-attachments/assets/bc55f9bb-f3a7-40b2-95bf-edca628143f0


- **Private Profiles & Anonymous Monitoring:** User profiles hide emails and test history from everyone except the account owner, who can also edit the username and/or change the profile picture. The profile route shown from the owner's perspective:

https://github.com/user-attachments/assets/42d92754-ff5d-4080-932c-4145981cb58e

The profile route shown from the guest's perspective:

https://github.com/user-attachments/assets/61bebe75-bb95-4172-8062-712ffbad818c

The admin monitoring dashboard provides a set of useful statistics relevant to this specific test (attempt counts, completion times, ratings, etc.) without ever touching the users' private data.

https://github.com/user-attachments/assets/c04a8307-6a18-4e8e-bd0f-32beb3334e66

- **URL-Synced Catalog & Responsive UI:** Search queries, category filters, and pagination live in URL `searchParams` so links can be shared or reloaded without losing state, backed by a responsive layout.

https://github.com/user-attachments/assets/7a7bcc3f-e1a8-4978-b4f6-11effbd04f02


## More about the engineering
A few real-world problems popped up during development that shaped the architecture:

- **Beating HTTP 431 with a Lightweight JWT:** Early on, storing Base64 user avatars inside Auth.js JWT cookies caused cookie chunking past 4 KiB and eventually hit Node.js's 16 KiB header limit (`HTTP 431`). I stripped everything except `id`, `email`, and `rola` from the token (`delete token.picture`), keeping the encrypted session cookie at **584 B** (under 1 KiB). The navbar reads profile data directly on the server, and profile edits sync immediately via `revalidatePath("/", "layout")`.
- **In-Place Retakes Without Nuking Forum Threads:** Because forum comments are tied to a completed attempt (`Uczestnictwo`) with `ON DELETE CASCADE`, deleting an attempt on retake would wipe the user's forum posts and everyone else's replies. Instead, `submitTestDB` updates the attempt in place inside a single `prisma.$transaction`, replacing only answers and profile scores while keeping `UczestnictwoId` intact.
- **Flat Version Hierarchy & O(n) Forum Trees:** Every cloned test version points directly to the root `v1` record via `TestNadrzednyId` rather than forming a linked chain, so resolving the latest published version takes a single query. Similarly, since Prisma doesn't support unbounded recursive includes, the forum fetches all comments in one query sorted chronologically and reconstructs arbitrarily deep trees in `O(n)` using a `Map`.
- **Automated Verification (74 Playwright Tests):** Instead of relying on manual clicking, the entire app is verified by 74 automated tests across 14 spec files in Playwright:
  - **32 Unit Tests:** Zod `superRefine` rules, weight bounds, template generators (including reversed scales), and layout boundary thresholds (36 vs. 37 chars).
  - **18 Integration Tests:** Real PostgreSQL tests covering all 3 versioning paths, POMP edge cases (`Smax === Smin`), `P2002`/`P2003` constraints, ACID rollbacks, and `bcrypt` password storage.
  - **13 E2E Lifecycle Tests:** Proxy route protection, role isolation (`USER` vs. `ADMIN`), creator draft recovery, Clone & Retire unlock flow, and retakes.
  - **11 Audit & Security Tests:** Network/RSC payload inspection proving zero scoring weights leak during test-taking, PII audits on profiles and monitoring, a 20 KB avatar upload test asserting `< 1 KiB` JWT cookie size with zero `HTTP 431`s, URL filter persistence, and overflow checks at `768×1024`.

  <!-- INSERT MEDIA: Playwright test suite run screenshot -->

# Build
If you want to run the platform locally, inspect the code, or execute the Playwright test suite yourself, here's how to set it up.

First, you'll need these:
- **Node.js:** Version 18.0 or higher (with `npm` bundled).
- **PostgreSQL:** A running local or hosted PostgreSQL instance.
- **Git:** For cloning the repository.

<details>
<summary>Click here for build instructions</summary>

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sevaa25/](https://github.com/sevaa25/)<your-repo-name>
   cd <your-repo-name>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory with your PostgreSQL connection string:
   ```env
   DIRECT_URL="postgresql://user:password@localhost:5432/dbname"
   ```
   Create a `.env.local` file and generate your Auth.js secret (`npm exec auth secret`):
   ```env
   AUTH_SECRET="your-generated-secret"
   # Optional: OAuth credentials for Google / GitHub sign-in
   ```

4. **Initialize the database and seed demo tests:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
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
