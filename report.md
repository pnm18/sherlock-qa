## Review: Sauce Demo login tests

### 1. `tests/login.spec.ts`: unused import

- **Problem:** `LoginPage` is imported directly but never used. The `loginPage` fixture already provides the instance.
- **Why it matters:** Unused imports fail lint rules such as `@typescript-eslint/no-unused-vars` and add noise. Importing the class alongside the fixture also suggests two ways to get a `LoginPage`.
- **Fix:** Remove the import.

```ts
import { test, expect } from '../fixtures/base';
import { users } from '../test-data/users';
```

### 2. `tests/login.spec.ts`: unused `page` fixture in the second test

- **Problem:** `locked out user sees an error message` destructures `page` but never uses it.
- **Why it matters:** Same lint issue as above, and it implies a dependency that doesn't exist.
- **Fix:** Destructure only what is needed.

```ts
test('locked out user sees an error message', async ({ loginPage }) => {
```

### 3. `tests/login.spec.ts`: first test asserts only the URL

- **Problem:** `toHaveURL('/inventory.html')` is the only check that the login succeeded.
- **Why it matters:** The URL can change while the page fails to render, for example with a broken inventory list or a JavaScript error. The test would pass without proving the user reached a usable page.
- **Fix:** Add an assertion on an element that only appears after a successful login. This needs a stable locator, ideally a `data-test` attribute or role-based locator, plus a page object for the inventory page (see item 5).

```ts
await expect(page).toHaveURL('/inventory.html');
await expect(inventoryPage.title).toHaveText('Products');
```

### 4. `test-data/users.ts`: hard-coded credentials

- **Problem:** Usernames and passwords are committed as string literals.
- **Why it matters:** These are Sauce Demo's public demo accounts, so the risk here is low. The pattern is still a problem for a real application. Credentials in source get copied into other projects, and changing them means editing code.
- **Fix:** Read credentials from environment variables and fail fast if they are missing.

```ts
const required = (name: string) => {
    const value = process.env[name];
    if (!value) throw new Error(`Missing env var: ${name}`);
    return value;
};

export const users = {
    standard: {
        username: required('STANDARD_USER'),
        password: required('STANDARD_PASSWORD'),
    },
    lockedOut: {
        username: required('LOCKED_USER'),
        password: required('LOCKED_PASSWORD'),
    },
};
```

Load the `.env` file in `playwright.config.ts` (the dotenv lines are already commented out there).

### 5. `tests/login.spec.ts` and `pages/LoginPage.ts`: expected messages are hard-coded in the test, and there is no page object for post-login state

- **Problem:** The URL `'/inventory.html'` and the error text `'Sorry, this user has been locked out.'` are literals inside the test. There is also no page object for the inventory page, so the test has no way to express "logged in" except by checking a raw URL.
- **Why it matters:** Copy changes or route changes require editing test bodies. Without a page object, post-login assertions tend to get scattered and duplicated across specs.
- **Fix:** Add an `InventoryPage` object and move the expected strings to a shared constants file.

```ts
// pages/InventoryPage.ts
import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    readonly title: Locator;

    constructor(page: Page) {
        this.title = page.locator('[data-test="title"]');
    }
}
```

```ts
// test-data/messages.ts
export const messages = {
    lockedOutError: 'Sorry, this user has been locked out.',
};
```

### 6. `fixtures/base.ts`: teardown does nothing useful

- **Problem:** The "teardown" section only calls `console.log('test finished, cleaning up')`. No resources are released.
- **Why it matters:** The log line suggests cleanup happens when it does not. It also adds console noise to every test run.
- **Fix:** Remove the log line, or put real cleanup there (for example, clearing storage or logging out). Playwright already isolates browser contexts per test, so a teardown is often unnecessary.

```ts
loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
},
```

### 7. `fixtures/base.ts`: navigation is hidden inside the fixture

- **Problem:** The `loginPage` fixture calls `loginPage.goto()` before handing the object to the test.
- **Why it matters:** Any test that requests `loginPage` is navigated automatically. The navigation is not visible in the test body, and a future test that needs a different starting URL has to fight the fixture.
- **Fix:** Either make navigation explicit in each test (`await loginPage.goto()`), or keep the fixture but document that it opens the login page. The explicit option is clearer.

### 8. `tests/login.spec.ts`: repeated test structure

- **Problem:** Both tests repeat the same pattern: destructure fixtures, call `login` with a user from `users`, then assert. Only the user and assertion differ.
- **Why it matters:** This is minor at two tests, but it grows as the suite does.
- **Fix:** Once item 3 is addressed, a small helper or `test.describe` block can hold shared setup. Do not extract a helper until there are more than two or three similar tests.