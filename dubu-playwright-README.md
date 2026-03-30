# DuBu Playwright E2E Tests

End-to-end test suite for [DuBu Restaurant](https://www.dubutofu.com), built with [Playwright](https://playwright.dev). Tests cover navigation, online ordering, reservations, and the menu/gallery — across desktop and mobile viewports.

> **Note:** The application source code is in a private repository. This repo contains only the Playwright test suite and CI configuration.

## Test Coverage

### Navigation (`navigation.spec.ts`)
- Navbar renders all section links (Home, About, Menu, Gallery, News, Contact)
- Order and Reserve buttons navigate to their respective pages
- Navbar style changes on scroll
- Desktop nav links scroll to page sections
- Mobile hamburger menu opens/closes
- Mobile menu links navigate to sections

### Online Ordering (`order.spec.ts`)
- Menu categories load and switch correctly
- Add items to cart (with and without options)
- Cart sidebar displays items
- Increase/decrease item quantity
- Remove individual items and clear entire cart
- Cart persists after page reload (localStorage)
- Checkout calls API and redirects to Square payment

### Reservations (`reservation.spec.ts`)
- All form fields render (name, email, phone, date, time, party size, special requests)
- Phone input auto-formats to (XXX) XXX-XXXX
- Date input enforces minimum date (today)
- Time and party size dropdowns have correct options
- Required field validation prevents empty submission
- Successful submission shows confirmation with details
- "New Reservation" button resets the form
- API error displays error message

### Menu & Gallery (`menu-gallery.spec.ts`)
- Menu thumbnail grid displays 7 menu page images
- Clicking thumbnail opens lightbox with page counter
- Lightbox close, next/prev, and keyboard navigation (arrow keys, Escape)
- Gallery grid displays 15 photos
- Gallery lightbox open, close, and keyboard navigation

## Tech Stack

- **Playwright** — cross-browser E2E testing
- **TypeScript** — type-safe test specs
- **GitHub Actions** — CI pipeline

## Browser Matrix

| Browser | Viewport |
|---------|----------|
| Chromium | Desktop (1280x720) |
| WebKit | iPhone 13 (390x844) |

## Setup

```bash
npm install
npx playwright install --with-deps chromium webkit
```

## Running Tests

```bash
# Run all tests
npx playwright test

# Run with UI mode
npx playwright test --ui

# Run a specific spec
npx playwright test e2e/order.spec.ts

# View HTML report
npx playwright show-report
```

## CI

Tests run automatically on push and PR to `main` via GitHub Actions. The workflow builds the app, installs Playwright browsers, runs the full suite, and uploads the HTML report as an artifact.

## Project Structure

```
e2e/
  navigation.spec.ts    # Nav, scroll, mobile menu
  order.spec.ts         # Cart, checkout, persistence
  reservation.spec.ts   # Form validation, submission, API mocking
  menu-gallery.spec.ts  # Lightbox, thumbnails, keyboard nav
playwright.config.ts    # Browser projects, base URL, webServer
.github/workflows/
  playwright.yml        # CI pipeline
```
