# Dropdown close behavior — 2026-11-29

## Root cause

The desktop dropdown could remain visible after its state closed because a CSS `:focus-within` rule displayed the panel whenever its trigger still held focus. Clicking a navigation link outside the dropdown did not explicitly close every open menu.

## Fix

The panel is now visible only while its controlled open state is true. Pointer exit, focus leaving the dropdown, clicking any navigation link, and pressing Escape close it. The trigger now toggles on click; hover and Arrow Down still open it. Mobile links continue to close the navigation dialog when selected.

## Verification

Checked desktop pointer entry and exit, trigger click, navigation-link clicks, keyboard open and Escape, and mobile menu selection in a browser. TypeScript and the production build passed.
