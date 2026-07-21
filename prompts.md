### day 2 propts

### Prompt 1 — Modern JavaScript Deep Dive

Act as a senior JavaScript engineer and teach me the following concepts from beginner to intermediate level: closures, hoisting, callback functions, Promises, async/await, and ES Modules. For each concept explain:

- What problem it solves
- How it works internally
- Real-world use cases
- Common mistakes
- Interview questions
- A practical code example

Finally, explain the evolution from callbacks → Promises → async/await and compare all three approaches.

---

### Prompt 2 — React Fundamentals

Act as a React mentor and teach me components, JSX, props, state, event handling, conditional rendering, and list rendering. For each topic:

- Explain the concept
- Show a working example
- Explain the code line by line
- Explain when to use it in real applications
- Highlight common beginner mistakes

Finally, build a small React application that demonstrates props, state, conditional rendering, and list rendering together.

---

### Prompt 3 — TypeScript for React Developers

Teach me TypeScript fundamentals required for React development. Cover:

- Primitive types
- Arrays and objects
- Function typing
- Interfaces
- Type aliases
- Generics

Compare interfaces vs type aliases, explain when each should be used, and provide practical examples for every concept.

---

### Prompt 4 — Understanding Vite and Modern Frontend Tooling

Explain what Vite is and why modern React applications use it. Cover:

- Native ES Modules
- Development server
- Bundling process
- Build process
- Hot Module Replacement (HMR)

Compare Vite with Create React App and explain what happens internally when running `npm run dev`.

---

### Prompt 5 — Practice, Assessment, and Implementation

Based on JavaScript, React, TypeScript, and Vite concepts, generate:

- Multiple-choice questions
- Short-answer questions
- Interview-style questions
- Small coding exercises

Then create a small React + TypeScript project that demonstrates components, props, state, conditional rendering, list rendering, interfaces, generics, Promises, and async/await.

### Day 3 Prompts

### Prompt 1

Create a React SPA using React Router with a shared layout containing a navbar, sidebar, and nested routes.

### Prompt 2

Build an attendance form using React Hook Form with client-side validation for required fields.

### Prompt 3

Integrate react-hot-toast to display success notifications after successful form submission.

### Prompt 4

Generate unit tests using Vitest and React Testing Library for the Navbar component and Attendance form validation.

### Day 4 Prompts

### Prompt 1

Refactor the attendance form so submitting it lifts state into a shared AttendanceContext (records + addRecord), instead of the toast-only mock submission from Day 3.

### Prompt 2

Write a custom hook, useAttendanceStats, that derives total/present/absent/late counts from the attendance records, and use it on the Dashboard page.

### Prompt 3

Create a typed API service layer (api/attendance.ts, api/students.ts) with stub functions returning mock data via Promise, matching the AttendanceForm and Student entities.

### Prompt 4

Set up TanStack Query and wire the Students page's student list through useQuery, with loading and error UI driven by React Query's own state.

### Prompt 5

Generate unit tests for the useAttendanceStats hook, the AttendanceContext state updates, and the api/students.ts stub.

### Week 2 Day 1 Prompts

### Prompt 1

Help me set up a Python virtual environment and scaffold a Django project inside a backend/ folder, with at least one app created via startapp.

### Prompt 2

Help me configure Ruff for the Django project and fix any lint errors it reports on the generated scaffold.

### Prompt 3

Help me verify the Django dev server runs correctly and generate a requirements.txt and .gitignore for the Python project.

### Week 2 Day 2 Prompts

### Prompt 1

Explain the HTTP request/response cycle, status code conventions (2xx/4xx/5xx), and what idempotency means for PUT vs POST, then help me build small Django views that deliberately demonstrate 200, 201, 400, and 404 depending on input.

### Prompt 2

Help me build a view that reads a request header and sets a custom response header, to make the request/response headers concept concrete.

### Prompt 3

Explain what Django middleware actually does between the URL dispatcher and the view, then help me write a small custom middleware that logs each request/response and times it, so I can see the effect directly instead of just reading about it.

### Prompt 4

Help me figure out why my POST/PUT requests were returning 403 instead of the status codes I coded, and explain the fix.

### Week 2 Day 3 Prompts

### Prompt 1

Help me model Student and AttendanceRecord with the Django ORM, matching the same domain as the CampusHub frontend, with a one-to-many relationship (a Student has many AttendanceRecords) via a ForeignKey.

### Prompt 2

Explain what makemigrations and migrate actually do, then help me generate and apply the migrations for the new models.

### Prompt 3

Help me install Django REST Framework and build full CRUD endpoints for both models using ModelViewSet and DefaultRouter, with minimal boilerplate.

### Prompt 4

Help me manually verify every CRUD endpoint (create, list, retrieve, update, partial update, delete) for both resources using curl, including checking that deleting a Student cascades to delete their AttendanceRecords.

### Week 2 Day 4 Prompts

### Prompt 1

Explain where validation belongs in a DRF project, then help me add a required-field check and a format check (student_id must be alphanumeric) to the Student serializer, and a date-not-in-the-future check plus a no-duplicate-attendance-per-day check to the AttendanceRecord serializer.

### Prompt 2

Help me confirm DRF's ModelViewSet already returns the correct status codes (201 create, 200 read/update, 204 delete, 400 invalid input, 404 not found) and verify each one manually with curl rather than assuming the defaults are correct.

### Prompt 3

Set up pytest-django and generate unit tests for both the Student and AttendanceRecord API endpoints, covering success cases, validation failures, and not-found cases. Review each generated test and run them to confirm they actually pass before accepting them.

### Week 2 Day 5 Prompts

### Prompt 1

Explain what CORS actually is and why the browser blocks the frontend's requests without it, then help me configure django-cors-headers so only the Vite dev server's origin is allowed.

### Prompt 2

Help me replace the frontend's mock API layer and mock data with real fetch calls to the Django CRUD API, including mapping the backend's snake_case response shape to the frontend's camelCase types.

### Prompt 3

The AttendanceContext I built in week 1 was a stand-in for a real backend - now that one exists, help me remove it and make React Query the single source of truth for attendance records instead.

### Prompt 4

Help me redesign the Mark Attendance page so the student is selected from a real dropdown (not free-text name/ID fields) and wire create, update, and delete against the real API, including a records list with edit/delete actions.

### Prompt 5

Help me manually verify the full CRUD flow end-to-end with both servers running - create, update, and delete an attendance record through the UI and confirm each change actually hit the database, not just the UI - and also verify the loading and error states are driven by real network behavior by stopping the backend and reloading.

### Week 3 Day 1 Prompts

### Prompt 1

Explain the difference between session-based auth and JWTs - why a token-based approach fits a stateless API better than server-side sessions - then help me install and configure djangorestframework-simplejwt in the existing Django project.

### Prompt 2

Help me build /api/auth/register/, /api/auth/login/, and /api/auth/refresh/ endpoints using Django's built-in User model and create_user() so passwords are hashed automatically, and explain what's actually inside a JWT (header, payload, signature) and why the signature matters.

### Prompt 3

Help me set DRF's default authentication/permission classes so every existing Week 2 CRUD endpoint requires a valid JWT and returns 401 when it doesn't, while keeping register/login/refresh public.

### Prompt 4

Explain the difference between an access token and a refresh token and why both are needed, then help me generate pytest tests for register/login/refresh (including failure cases) and confirm the Week 2 endpoints now return 401 without a token and 200 with one - review each generated test and run them to confirm they actually pass.

### Week 3 Day 2 Prompts

### Prompt 1

Explain the difference between authentication and authorization, and how DRF permission classes fit into the request lifecycle, then help me link a Student to a Django User (nullable one-to-one) so a login can be tied to "their own" data.

### Prompt 2

Help me write a custom DRF permission class where admins (is_staff) can do anything, but a regular authenticated user can only read and update their own linked record - not create or delete anything - and apply it to both the Student and AttendanceRecord viewsets.

### Prompt 3

Explain why checking permissions at the view level isn't enough if the queryset itself isn't scoped, then help me filter AttendanceRecordViewSet.get_queryset() so a non-admin only ever sees attendance records belonging to their own student, not everyone's.

### Prompt 4

Help me generate pytest tests proving: a non-admin gets 403 trying to create or delete a record, a non-admin's list only contains their own records, retrieving someone else's record 404s instead of 403 (queryset scoping vs object permission), and a non-admin can update their own record - review each and run them to confirm they actually pass.

### Week 3 Day 3 Prompts

### Prompt 1

Explain what CORS actually blocks and why localStorage vs an httpOnly cookie is a real security tradeoff for storing a JWT, then help me confirm the existing django-cors-headers config already allows the Authorization header from the Vite dev server origin.

### Prompt 2

Help me build a fetch wrapper that attaches Authorization: Bearer <token> to every API request, and on a 401 tries exactly one silent token refresh and retries the original request before giving up - explain why a real app does this instead of just logging the user out on the first 401.

### Prompt 3

Help me build Login and Register pages with react-hook-form that call the backend, store the returned JWTs, and redirect to the dashboard on success, plus an AuthContext so the rest of the app can check "is this user logged in" without prop-drilling.

### Prompt 4

Help me build a ProtectedRoute that checks for a real stored token (not mock state) and redirects to /login otherwise, wire it around the existing Dashboard/Students/Attendance routes, and generate tests for it plus the Login/Register forms and the fetch wrapper's refresh-and-retry behavior - review each and run them to confirm they actually pass.

### Week 3 Day 4 Prompts

### Prompt 1

Explain the difference between a unit test, an API test, and an integration test, then audit the existing pytest suite against five specific cases (401 unauthenticated, 403-or-filtered on another user's data, 400 with a meaningful error, 201 with the correct payload shape, 403 on delete by a non-owner) and tell me honestly which ones are only thinly covered.

### Prompt 2

Strengthen the create-endpoint tests so they actually assert on the response body shape (not just the status code and a DB count) - explain what a test that only checks status_code == 201 would fail to catch.

### Prompt 3

Help me write a genuine integration test that goes through the real HTTP auth handshake - register, then login for a fresh token, then use that token to create/read/delete a resource - instead of force_authenticate, plus a negative-control test proving the flow actually fails without ever logging in.

### Prompt 4

There's no CI in this repo yet - help me set up a GitHub Actions workflow that runs the backend's ruff+pytest and the frontend's eslint+tsc+vitest on every push and pull request, and explain why "tests pass locally" isn't the same guarantee as "tests pass in CI."

### Registration Approval Prompts

### Prompt 1

For a university attendance system, self-registration shouldn't grant instant access - explain how Django's is_active field already blocks login for free via the default auth backend, then help me make registration create an inactive account instead of an active one, and stop returning tokens from an account that can't use them yet.

### Prompt 2

Help me add a custom Django Admin action that lets an admin bulk-approve pending users (set is_active=True) from the existing admin site, instead of building a separate approval UI - explain why reusing Django Admin here is the right scope instead of a new in-app page.

### Prompt 3

Update the Register page and AuthContext so registering no longer logs the user in or stores tokens - it should show a "pending admin approval" message and send them to the login page instead of the dashboard, then update every test that assumed registration returned tokens.

### Prompt 4

Help me write tests proving the whole approval gate actually works: an unapproved user's login attempt returns 401, and the same user can log in successfully once is_active is flipped to true - review each assertion and confirm it would fail if the is_active check were removed.

### In-App Admin Portal Prompts

### Prompt 1

A JWT's payload doesn't carry is_staff by default - help me add a GET /api/auth/me/ endpoint so the frontend can ask "who am I, and am I an admin" after login, plus admin-only GET /api/auth/pending-users/ and POST /api/auth/pending-users/<id>/approve/ endpoints reusing DRF's built-in IsAdminUser permission.

### Prompt 2

Help me add isAdmin/isAdminLoading to AuthContext, fetched via /me whenever isAuthenticated becomes true (covers both fresh login and a page refresh with an existing token) - explain the loading-state edge case where an admin could get bounced off an admin-only page for a split second before the fetch resolves, and how to avoid it.

### Prompt 3

Build an AdminRoute (separate from the existing ProtectedRoute) that only admins can pass, a Pending Approvals page listing accounts awaiting approval with a per-row Approve button, and show the nav link only when isAdmin is true - regular authenticated users should see the rest of the portal but never this page or its link.

### Prompt 4

Help me write tests for AdminRoute (redirects non-admins, renders for admins) and the Approvals page (empty state, lists pending users, approve success/failure), and fix the existing Login/ProtectedRoute tests that now break because AuthContext calls the real /me endpoint whenever a token is present - review each assertion and confirm it would fail if the admin check were removed.

### Week 4 Day 1 Prompts

### Prompt 1

Explain the difference between a chatbot, a copilot, and an agent, and what the planner -> executor -> memory loop actually means in code, not just in theory - then help me install the Anthropic SDK and python-dotenv in the Django backend.

### Prompt 2

Help me wire up .env loading in Django settings so ANTHROPIC_API_KEY is never hardcoded or committed - add a backend/.env.example placeholder, confirm backend/.env is actually covered by .gitignore before creating it, and add the setting itself with a safe empty-string default.

### Prompt 3

Help me scaffold a new lightweight Django app for this called agents, and build a "hello agent" management command that sends one message to Claude and prints the response, with a clear error message (not a confusing crash) if the API key isn't set yet.

### Prompt 4

Explain chain-of-thought vs. the ReAct pattern (reasoning and acting in alternating steps) in plain terms, so I can write my own-words note on the difference between a chatbot and an agent for this ticket's acceptance criteria.

**My own-words note — what's the difference between a chatbot and an agent?**

A chatbot just answers whatever you ask it, one message at a time - it has no goal beyond replying to your last message, and it can't actually do anything outside the conversation. A copilot is a step up: it sits inside a tool and suggests the next thing you might want (like autocomplete), but you're still the one deciding and acting.

An agent is different because it's given a goal, not just a question, and it runs in a loop until that goal is done: it **plans** what to do first, **acts** by actually calling a tool (not just describing what it would do), **observes** what came back, and then **reasons about what to do next** based on that result - repeating this until the goal is actually finished, not just until it's produced one reply. That loop (plan -> act -> observe -> repeat) is the real difference. A chatbot's "memory" is just the current conversation; an agent's loop means each step's result actually changes what it decides to do next, the way I use tools step by step - reading a file, deciding what that means, then deciding the next action - instead of guessing the whole answer in one shot.

Function calling is what makes the "act" step reliable: instead of asking the model to describe an action in free text and hoping I parse it correctly, the model returns a structured, typed call (a specific tool name and arguments) that the code can execute directly - no guessing about formatting.

### Week 4 Day 2 Prompts

### Prompt 1

Help me design 3 "skills" (callable tools) for the CampusHub agent - get_attendance_summary, mark_attendance, get_at_risk_students - as real functions that call the actual Week 2/3 REST API over HTTP, not the Django ORM directly and not mocked data, so the agent is bound by the same endpoints and RBAC a human client would hit.

### Prompt 2

Explain the Anthropic tool-use JSON schema format (name, description, input_schema) and how the model decides which tool to call - then help me write the tool schemas so student_id refers to the human-readable roll number (like "S101") instead of the internal database id, since that's what a natural-language question would actually reference.

### Prompt 3

Help me build the full tool-use loop in a management command: send the question with the tool schemas, check stop_reason for "tool_use", run the matching skill function against the real running backend, send a tool_result back (including real error responses like a duplicate-record 400, not swallowing them), and repeat until Claude returns a final text answer.

### Prompt 4

Help me decide how the agent itself authenticates to call these endpoints - explain why logging it in as a real account through /api/auth/login/ (bound by that account's actual permissions) is safer than giving it a special bypass, and how to verify with real requests hitting the backend log that the skills aren't mocked.

**My own-words note — what makes a "skill" different from just writing a Python function?**

A skill is a normal function underneath, but it only becomes usable by the agent once it's described in a way the model can read *before* it runs anything - a name, a plain-language description of when to use it, and a schema for exactly which arguments it needs and what type each one is. That description is the whole interface: the model never sees my Python code, it only sees the schema, so if the description is vague or the argument names are unclear, the model will either pick the wrong tool or call it with bad arguments - the schema has to be as clear as documentation for a human, because it's the only thing standing in for one.

The other real difference is that registering a skill means wiring it into a loop, not just calling it once. When the model decides it needs a tool, it doesn't run my function itself - it stops and asks for it (stop_reason == "tool_use"), my code runs the real function and gets a real result (or a real error, like the backend rejecting a duplicate attendance record), and I have to hand that back to the model as a new message before it can keep reasoning. So a skill isn't just "a function the agent can call" - it's a function plus a contract for how results (and failures) get reported back into the conversation so the model can decide what to do next, instead of guessing.

### Week 4 Day 3 Prompts

### Prompt 1

Explain why an LLM's context window means I can't just keep appending every message to a conversation forever, then help me turn the one-shot ask_agent command into an interactive session that keeps a growing messages list across turns, so a follow-up like "how many times has he been present" can resolve "he" from a student named two turns earlier without repeating the ID.

### Prompt 2

Help me design a persistent key-value memory for the agent - explain why a plain JSON file is the right amount of complexity here instead of a database table or Redis, given the ticket only needs a handful of small facts, not a high-write-volume store.

### Prompt 3

Help me add a remember_fact tool the agent can call when the user asks it to remember something, and load whatever's already stored into the system prompt at the start of every session - explain why folding it into the system prompt (instead of only exposing a "recall_fact" tool the model has to think to call) is what actually makes a brand new session "already know" the fact without being told again.

### Prompt 4

Help me verify both kinds of memory are real, not just plausible-looking: prove in-context memory by piping a two-turn conversation into the REPL and checking the second turn's tool call uses the student ID from the first turn, and prove persistent memory by running two completely separate process invocations - one that stores a fact, and a second one afterward that recalls it - and checking the JSON file on disk in between.

**My own-words note — what's the actual difference between in-context memory and persistent memory?**

In-context memory is just the list of messages I keep re-sending on every request in a session - it's the entire reason "he" or "her" in a follow-up question can resolve to a student named three messages ago, because the model isn't remembering anything on its own between calls, it's re-reading the whole conversation every single time. That's also exactly why it's limited: every message in that list gets re-sent and re-read (and re-billed) on every turn, so a session that ran forever would eventually hit the context window's size limit - and even before it hits that wall, a huge history makes every response slower and more expensive for no benefit if most of it isn't relevant anymore. It also has a hard boundary: the instant the process exits, that list is gone. There's no "session 2" that remembers session 1 unless something wrote it down somewhere else.

Persistent memory is that "somewhere else" - a small file on disk that survives past the process exiting, so a brand new run, with an empty messages list and zero conversation history, can still open with "I know Ali Khan is flagged at-risk" because I load that file and fold it into the system prompt before the first message is even sent. The key design choice is that it isn't the same kind of memory at a bigger size - it has to be selective. I can't just dump the whole conversation into the JSON file the way in-context memory dumps every message into the request; only specific, named facts get written (and a stable key means updating a fact overwrites it instead of piling up duplicates), because persistent storage that isn't selective just becomes a second, permanent version of the same context-window problem I was trying to solve.

### Week 4 Day 4 Prompts

### Prompt 1

Explain why an agent shouldn't be trusted by default just because a skill exists for an action - then help me design a pre-hook for mark_attendance that blocks recording another Absent for a student who's already been absent 5+ times this month, unless the caller explicitly passes a confirm flag.

### Prompt 2

Help me build a post-hook that logs every tool call - not just the ones that succeed - to a plain text file using Python's logging module, with a timestamp, the tool name, its inputs, and the outcome, formatted so a person can open and read it directly instead of it being a JSON dump.

### Prompt 3

Help me wire both hooks into the tool-execution path in ask_agent so a blocked call never reaches the real backend, but still gets logged as BLOCKED, and every allowed call gets logged as OK or ERROR depending on what the real API actually returned.

### Prompt 4

Help me verify the pre-hook and audit log are both real: seed a student with 5 real Absent records this month, confirm a 6th attempt gets blocked and nothing is written to the database, confirm passing confirm=true lets it through, and then read the actual audit log file to check every attempt (including the blocked ones) is captured in a readable line, not JSON.

**My own-words note — what's the actual difference between a pre-hook and a post-hook, and why do both matter?**

A pre-hook runs *before* the real action happens and gets a genuine veto - it can look at what the agent is about to do and simply refuse, so a bad call never reaches the backend at all. That's what makes it a safety layer and not just a warning: the excessive-absences check doesn't ask the model to be careful, it makes the dangerous version of the call physically not happen unless something (a `confirm=true`) explicitly overrides it. A post-hook can't do any of that - by the time it runs, the action (or the block, or the failure) has already happened. All it can do is write down what occurred.

That's exactly why a post-hook still matters even though it can't stop anything: an audit trail's whole job is to answer "what did the agent actually do" after the fact, and that only works if it records *everything*, not just the successes. I made sure the post-hook logs blocked attempts and failed ones too - if it only logged the calls that went through cleanly, the log would tell a version of history where the agent never tried anything risky, which defeats the point of having an audit trail in the first place. Finding this out for real took catching my own mistake: while testing, I had several stray Django dev server processes left running from earlier sessions, all writing to the same local SQLite file at once, and the resulting data corruption (records with the wrong status, records missing entirely) looked at first like a bug in the hook logic itself. Tracing it back to duplicate processes rather than the actual code was a good reminder that "the output looks wrong" doesn't always mean the code I just wrote is wrong.

### Week 4 Day 5 Prompts

### Prompt 1

Help me add a file-read plugin that lets the agent read a .txt or .pdf file (using pypdf for PDF text extraction) - explain why it shouldn't be allowed to read any path on the filesystem just because the tool exists, and help me restrict it to one allowlisted folder with real path-traversal protection, not just a string prefix check.

### Prompt 2

Help me add a web-search plugin using a free, keyless API (DuckDuckGo's Instant Answer API) instead of a paid provider that needs signup - then help me debug why my first request came back empty, which turned out to be a missing User-Agent header, and confirm it returns real results for topics it covers and a clean error (not a crash) for ones it doesn't.

### Prompt 3

Help me add list_students and create_student as real skills (GET/POST /api/students/) so the agent has something to diff a file's contents against and something to act on the diff with, then help me build a real sample roster.pdf (using fpdf2 just to author the test fixture, not as a runtime dependency) so the file-read plugin has genuine PDF content to extract, not a renamed .txt.

### Prompt 4

Help me design and run a single prompt that forces at least 3 sequential tool calls where each one depends on the previous result - read the roster file, list the current students, diff them, then create only the ones that are missing - and also have the same prompt surface a fact stored back in ticket 3, so the demo proves memory, skills, plugins, and the ticket-4 audit log are all working together, not just individually.

**My own-words note — what's actually different between a "skill" and a "plugin," and what does multi-step reasoning look like in practice, not just in theory?**

Nothing about the *shape* changes - a plugin is registered in TOOL_SCHEMAS and SKILL_FUNCTIONS exactly the way a skill is, and the model can't tell the difference between calling read_file and calling mark_attendance; both are just a name, a schema, and a function. The real difference is where the risk lives. A skill like mark_attendance only ever talks to CampusHub's own API, so the worst it can do is something the backend's own permissions and validation already guard against. A plugin reaches further out - read_file touches the actual filesystem, web_search calls someone else's server - so the danger isn't "the agent misuses CampusHub," it's "the agent does something outside CampusHub's control entirely." That's why read_file needed its own guard (the allowlisted folder) even though nothing in ticket 4's hooks asked for one specifically - the "don't trust it by default" principle doesn't stop applying just because the new tool isn't touching attendance data.

Multi-step reasoning stopped being an abstract idea the moment I watched the roster demo run: the model didn't get a plan handed to it, it called read_file, actually looked at what came back, decided from that text which two entries might be new, called list_students to check against real data before assuming anything, and only *then* decided S104 and S105 specifically needed create_student - it didn't call create_student for S101 or S103 because the previous tool result told it not to. If list_students had come back differently, the third and fourth calls would have been different students. That's the actual test for whether something is multi-hop reasoning versus just several tool calls stapled together: would step 3 change if step 2's result had been different? Here it genuinely would have.

## [Multi-Agent] MCP, Multi-Agent Orchestration & Tool Design

### Day 1 — MCP Prompts

### Prompt 1

Explain MCP's actual architecture before I write any code - the transport model (stdio vs SSE), capability negotiation during initialize, and the three primitive types (resources, tools, prompts) - and why a standard protocol here removes the need for one bespoke integration per client (Claude Code, Cursor, a custom app all speaking the same thing).

### Prompt 2

Help me scaffold an MCP server for CampusHub using the official Python SDK's FastMCP - reusing the exact functions in agents/skills.py that the Week 4 agent already uses instead of writing a second copy of the same HTTP calls, so the MCP server and the CLI agent share one source of truth for "how CampusHub's API is called."

### Prompt 3

Help me design the resources and tools with good names and descriptions (students://list, attendance://summary/{student_id}, mark_attendance, get_at_risk_students) and structured error responses using FastMCP's ResourceError/ToolError, not raw exceptions - then wire mark_attendance through the same excessive-absence pre-hook and audit-log post-hook from Week 4 Day 4, so there's one safety layer and one audit trail regardless of whether the CLI agent or an MCP client is calling it.

### Prompt 4

Help me verify the server for real using the MCP Inspector CLI (tools/list, resources/list, resources/templates/list, resources/read, tools/call) against the actual running Django backend, not a mock - including a deliberately invalid call to confirm the structured error path actually returns isError: true with a clean message - then help me debug why npx kept failing to resolve the Inspector's own package.json when run from inside this repo's directory tree.

**My own-words note — what does MCP actually solve, and what's the real difference between a "skill" and an MCP tool?**

Before this ticket, "connect an AI to your app" meant writing custom glue code for whatever specific AI client you happened to be using - a ChatGPT plugin format, a LangChain tool, a hand-rolled tool-use loop like ask_agent.py. Every new client meant redoing that integration from scratch, even though the underlying action ("call GET /api/students/") never changed. MCP fixes this by standardizing the *shape* of that connection - one JSON-RPC protocol, one way to describe a tool's schema, one way to return an error - so any MCP-speaking client can talk to any MCP-speaking server with zero integration code specific to either side. That's the actual value: not that it makes tools smarter, but that it makes the wiring reusable.

Concretely, this meant I didn't write a second version of mark_attendance for MCP - campushub_server.py imports the exact same function from agents/skills.py that ask_agent.py already calls. The "MCP tool" isn't new logic, it's a thin adapter that describes an existing function in MCP's format and translates its exceptions into MCP's structured error shape. The one thing that genuinely is new is capability negotiation: an MCP client doesn't just start calling tools blindly, it first asks the server what it supports (via `initialize`), and the server answers with exactly what it exposes. That's what let the Inspector call `tools/list` and get back real JSON schemas without me writing any documentation by hand - the schema *is* the documentation, generated from the same function signatures the server actually runs.

### Day 2 — Multi-Agent Prompts

### Prompt 1

Explain the supervisor/worker pattern and why narrow, single-purpose tool sets are easier to debug than one agent holding every tool - then help me design a Reporter worker (list_students + get_attendance_summary only) and a Risk Analyser worker (get_at_risk_students only), each its own scoped tool-use loop, neither aware the other exists.

### Prompt 2

Help me design Pydantic schemas for each worker's output (WeeklyAttendanceReport, AtRiskReport) and wire model_validate_json into the hand-off point where the supervisor receives a worker's result - explain why this specific boundary (not inside the worker, not inside the supervisor's own reasoning) is where validation actually needs to happen to catch a worker's malformed output before it corrupts anything downstream.

### Prompt 3

Help me build a tracing layer that's distinct from Week 4's flat agent_audit.log - it needs an agent name and a latency on every line, because once a supervisor is calling workers that each call their own tools, "which agent did this" is the one thing a flat audit log can't answer, and that's exactly the question you need answered first when a multi-agent run breaks.

### Prompt 4

Help me build the supervisor itself: it has no direct API access, only two tools that are literally "run the Reporter worker" and "run the Risk Analyser worker" - walk me through why the supervisor deciding *which* worker(s) a goal needs (not always calling both) is what makes this routing and not just "run everything every time."

### Prompt 5 — the deliberate failure

Help me deliberately break the Reporter worker in a realistic way (not a syntax error - a schema mismatch, the kind a person actually makes) and predict, before running it, exactly what the trace log should show if my hand-off validation is working correctly.

**Deliberately introduced failure - what I broke, what the trace showed, how I fixed it:**

*What I broke:* I changed one word in REPORTER_TOOL_SCHEMAS's system prompt - told the Reporter worker to name a field `"presence_count"` instead of `"present"` in its final JSON, while leaving the Pydantic schema (`StudentAttendanceLine.present: int`) untouched. This is a realistic bug, not a fake one: it's exactly what happens when a prompt gets edited without updating the schema it's supposed to produce, or vice versa.

*What happened when I ran it:* The run didn't crash. The Reporter worker's own 9 tool calls (list_students + 8x get_attendance_summary) all succeeded normally - real data came back correctly for every student. The worker then produced valid JSON, just with the wrong field name. `WeeklyAttendanceReport.model_validate_json(raw)` inside `run_reporter_worker` raised a real `pydantic.ValidationError` ("8 validation errors for WeeklyAttendanceReport, students.0.present: Field required"), which propagated up into `supervisor.py`'s `_dispatch_worker`, was caught by the `except ValidationError` branch, and got logged to the trace as a single ERROR line for `supervisor -> run_reporter_worker`, alongside every prior OK line for the worker's own internal tool calls. The supervisor then didn't crash either - it received the validation error as a tool_result with `is_error: true`, reasoned about it, told the user the report generation failed and why, and *still went on to successfully run the Risk Analyser worker* and return a coherent partial answer.

*What the trace showed, and why it mattered:* Reading `multiagent_trace.log` top to bottom for that run, every `worker-reporter` line was OK with correct real data - which immediately rules out the backend, the tools, and the HTTP layer as the problem. The *only* ERROR line was `supervisor | run_reporter_worker | -> validation failed: ... students.0.present ... Field required`, appearing only after all 9 successful nested calls. That ordering is the entire diagnosis: everything below the validation boundary worked; only the hand-off itself failed. Without the trace, "the weekly report failed" could mean a dozen different things - a bad API call, an auth failure, a timeout. With it, I knew within one line exactly which JSON contract was violated and which field. The supervisor's own guess in its final answer ("this looks like a backend data issue") was actually *wrong* - a plausible-sounding guess an LLM makes without access to the trace - which is itself a good demonstration of why the trace log, not the agent's own explanation, is the source of truth when debugging a multi-agent system.

*The fix:* Reverted the field name back to `"present"` in `REPORTER_SYSTEM_PROMPT`, matching the schema. Re-ran the exact same goal - the trace showed a clean run end to end (all worker-reporter calls OK, `run_reporter_worker` OK, `run_risk_analyser_worker` OK), and the supervisor's final answer matched the correct, complete report.

*Two more real bugs found along the way (not deliberately introduced, just genuinely hit):* (1) The supervisor's first successful answer used emoji that this Windows terminal's cp1252 encoding couldn't print, crashing the command with `UnicodeEncodeError` right after printing "Supervisor:" - fixed by encoding the final answer with `errors="replace"` before writing it, so an unusual character degrades gracefully instead of crashing a otherwise-successful run. (2) Two separate login attempts took 5.1s and 6.0s respectively (Django's password hashing is deliberately slow), consistently exceeding httpx's ~5s default timeout and causing "Agent login failed: timed out" even though the login itself was working correctly, just slowly - fixed by setting an explicit 20s timeout on the login call in both `mcp_server/auth.py` and `ask_agent.py`. Neither of these was the assignment's required deliberate failure, but both were caught and fixed using the same "read the actual evidence, don't guess" instinct the tracing exercise is meant to build.

**My own-words note — supervisor/worker architecture, and why validation has to sit exactly at the hand-off.**

The value of narrow workers isn't really about safety in the Week 4 hooks sense - it's about the size of the thing you have to hold in your head when something goes wrong. A worker with two tools can fail in roughly two ways. One agent with every CampusHub tool available could fail in combinatorially more ways, and a trace line telling you "the agent called get_at_risk_students" wouldn't tell you *why* it was even trying to - was it supposed to be reporting, or analysing risk, or something else? Splitting by role means the trace log's `agent_name` column already answers "what was this agent even trying to do" before you've read a single input or output.

Validation belonging specifically at the hand-off, not earlier or later, is the actual lesson from the deliberate failure. I could have validated the raw tool results *inside* the worker instead - but that wouldn't have caught this bug at all, because every individual tool call was already correct; the bug was in how the *worker itself* assembled its final answer from those correct pieces. I could also have skipped validation and let the supervisor try to read the malformed JSON directly - but then the failure wouldn't announce itself as a clean, structured error, it would show up as the supervisor silently misinterpreting `presence_count` as something else, or hallucinating a `present` value that was never actually there, and I'd have no idea anything was wrong until someone noticed the report looked off. The hand-off is specifically where a worker's *promise* (its schema) meets the supervisor's *trust* in that promise - and that's exactly the seam where a broken contract needs to fail loudly instead of quietly.

