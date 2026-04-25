# Unit Test Plan for Sprint 3 (BokoHunter)

## Zunain Nazir

**Features being unit-tested:** Search Functionality and Spontaneous Event Generation

**Environments Used:** * Frontend (React Native): `Jest` & `@testing-library/react-native`
* Backend (Edge Functions): Native `Deno.test` with `--allow-env` and `--allow-net` flags.

### Frontend Tests (Jest)

**1. SearchService.fetchSearchResults(searchTerm)**
* **Testing Focus:** The API call execution, database decoupling, and error handling.
* **Fields Used:** `searchTerm` (String).
* **Return Objects:** Asserts that the method returns a mapped Array of objects containing exactly `{ id: String, title_or_name: String, search_type: String, extra_info: String }`.
* **Scenarios Tested:** * Returns a properly structured array when the RPC call succeeds via global Supabase mock.
    * Returns an empty array `[]` and blocks the network request when `search_term` is under 2 characters.
    * Catches and returns a defined error object when the Supabase network request fails.

**2. useDebounce(value, delay) Hook**
* **Testing Focus:** Time-based React state updates using fake timers.
* **Fields Used:** `value` (String), `delay` (Integer).
* **Return Objects:** `debouncedValue` (String).
* **Scenarios Tested:** Ensures the returned `debouncedValue` does not update until the exact millisecond delay has passed without further input modifications.

### Backend Tests (Deno)

**3. fetchAndEncodeImage(url)**
* **Testing Focus:** Network fetching and Base64 encoding.
* **Fields Used:** `url` (String).
* **Return Objects:** Returns an object structured as `{ inlineData: { data: String, mimeType: String } }`.
* **Scenarios Tested:** Successfully formats a PNG URL to `image/png` and a JPEG URL to `image/jpeg` using intercepted HTTP requests.

**4. handleRequest(req: Request) (Edge Function Handler)**
* *Note: Logic was extracted from `Deno.serve` into this named, exported function to enable isolated unit testing without spinning up a live server.*
* **Testing Focus:** HTTP routing, CORS headers, API payload processing, and AI safety guardrails. Requires injected mock environment variables (`SUPABASE_URL`, `GEMINI_API_KEY`).
* **Fields Used:** Simulated standard HTTP `Request` objects containing JSON bodies `{ lat: Number, lng: Number }`.
* **Return Objects:** HTTP `Response` Object containing JSON payload (`success` boolean and `eventDetails` object, or `error` string).
* **Scenarios Tested:**
    * Returns a `405 Method Not Allowed` when receiving a `GET` request.
    * Returns a `500` status with a safety block error message if Gemini's `promptFeedback` indicates a safety block.
    * Returns a `200` status with the successfully inserted database row object (`newDbEvent`) when Supabase RPC, Gemini AI, and Supabase Insert all succeed.

## Anubhav Dhungana

Features being unit-tested: Authentication Identity, Post Data Integrity, and Coordinate Persistence.

Code to Test: authWrapper utility, photoService, and SignUpScreen logic.

1. authWrapper.getUserId()

    Testing Focus: Session object parsing and identity retrieval.
    Fields Used: session.user.id (String).
    Return Objects: Returns a UUID String if a valid session exists, or null if unauthenticated.
    Scenarios to Test:
        Returns the correct UUID when a mocked Supabase session is present.
        Returns null when the session is empty or undefined.

2. photoService.submitPost(uri, metadata)

    Testing Focus: Complex metadata mapping and database record synchronization.
    Fields Used: uri (String), metadata (Object: { title, user_id, latitude, longitude }).
    Return Objects: { success: boolean, data: { photo: Object, post: Object } }.
    Scenarios to Test:
        Verify the return object contains the same latitude and longitude provided in input.
        Verify the user_id is correctly associated with both records in the return data.

3. SignUpScreen.handleSignUp() Logic

    Testing Focus: Profile synchronization between Auth and Public tables.
    Fields Used: email (String), password (String), name (String).
    Return Objects: Success/Error state updates.
    Scenarios to Test:
        Verify that a successful auth.signUp triggers a subsequent profiles table insertion.
        Ensure serverError state is populated if TxState email validation fails.

## Nojan Devkota

Feature being unit-tested: Push Notification Pipeline (Expo push notifications, deep-link routing, and the persisted in-app notification feed)

Code to Test: NotificationRouter.handleNotificationTap, notificationSetup.registerForPushNotificationsAsync, NotificationContext.addNotification (via NotificationProvider)

1. NotificationRouter.handleNotificationTap(response)

    File Under Test: src/utils/NotificationRouter.js
    Testing Focus: Strategy-pattern routing of notification tap events to the correct screen, including the safety fallback when an unknown type is received.
    Fields Used: response.notification.request.content.data.type (String), response.notification.request.content.data.eventId (String), and any additional payload fields forwarded as params.
    Return Objects: No direct return value — observable effect is a call to the mocked navigate(name, params) from NavigationRef. Assertions verify the screen name and params object passed in.
    Scenarios to Test:
        Routes type "GO_TO_MAP" with eventId "abc-123" to navigate("Map", { eventId: "abc-123" }).
        Routes type "GO_TO_REWARDS" by forwarding the full data object as params to navigate("Rewards", data).
        Falls back to navigate("Feed") and emits a console.warn when the type is unknown (e.g. "GO_TO_MARS").