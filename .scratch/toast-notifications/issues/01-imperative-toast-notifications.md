# 01: Imperative toast notifications for API errors and in-place actions

**What to build:** Users see transient, auto-dismissing popup notifications (toasts) for general API errors and in-place action successes across the app, without pages or forms managing local error/notice state. Field-level validation continues to render inline under inputs, while unexpected or non-field API failures (authentication, sign-out, engagement forms, and saving a Scenario) trigger an imperative error popup, and in-place actions (such as saving a Scenario or submitting an engagement form) trigger a success popup. Popups remain visible even when a native modal dialog is open.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] `sonner` is installed in the frontend and a root `<Toaster />` is mounted inside a top-layer (`popover="manual"`) container so popups render above open native `<dialog>` modals.
- [x] An imperative notification helper exposes `info`, `success`, `warning`, and `error` methods with no component-level state management required at call sites.
- [x] `info` and `success` popups auto-dismiss after 10 seconds; `warning` and `error` popups auto-dismiss after 13 seconds; all popups pause their timer on hover and include a manual close button.
- [x] Popups appear bottom-right on desktop and top-center on mobile, stacking up to 3–4 visible popups at a time, styled to match the app's `stone`, `teal`, `rose`, and `amber` palette.
- [x] Non-field API errors in registration, sign-in, header sign-out, engagement forms, and saving a Scenario trigger an error popup instead of rendering local inline error text, while field-level validation errors remain inline under their inputs.
- [x] In-place actions (saving a Scenario and submitting engagement forms) trigger a success popup instead of leaving persistent inline status text, while auth redirects (sign-in, registration, sign-out) do not show a success popup.
- [x] Frontend typecheck/build and lint pass cleanly.