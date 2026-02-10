# Recipe Management Page – Implementation Plan

## Overview

Build a single-page recipe manager that:
- Uses a **configurable API base URL** (default `http://localhost:8000`)
- Lets users **add authors** (POST `/users`) and **add/edit recipes** (POST `/recipes`, plus edit flows)
- Authors have **name** and **email**; recipes have **name**, **author_id**, and **ingredients** (string array)

**Stack (existing):** React 19, Vite 7, TypeScript, react-router-dom, styled-components.

---

## 1. Configurable base URL (default localhost:8000)

**Goal:** All API calls use one base URL that can be changed without code edits.

**Options:**

- **A. Vite env (recommended)**  
  - In project root: `.env` with `VITE_API_BASE_URL=http://localhost:8000`  
  - In code: `const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'`  
  - Document in README that changing `.env` (and restarting dev server) changes the API.

- **B. Config module**  
  - `src/config.ts` (or `src/config/api.ts`) exporting `API_BASE_URL` read from `import.meta.env.VITE_API_BASE_URL` with the same default.  
  - All API code imports from this file so the base URL is defined in one place.

**Deliverables:**
- `.env` with `VITE_API_BASE_URL=http://localhost:8000`
- `src/config.ts` (or equivalent) exporting `API_BASE_URL` used by all API calls

---

## 2. Types

**Location:** `src/types/` (e.g. `users.ts`, `recipes.ts` or a single `index.ts`).

- **User (Author)**  
  - `id` (number or string, per backend)  
  - `name: string`  
  - `email: string`  

- **Recipe**  
  - `id` (number or string, per backend)  
  - `name: string`  
  - `author_id: number | string`  
  - `ingredients: string[]`  

Add request/response types if the API returns extra fields (e.g. `created_at`); keep at least the above for the UI.

---

## 3. API layer

**Location:** `src/api/` (e.g. `client.ts` + `users.ts` + `recipes.ts`).

- **HTTP client**
  - One place that builds full URL: `API_BASE_URL + path` (e.g. `fetch(`${API_BASE_URL}/users`, { ... })`).
  - Centralizes headers (e.g. `Content-Type: application/json`) and optional error handling.

- **Users**
  - `createUser(data: { name: string; email: string })` → `POST /users`, body JSON, returns created user (or void if not needed).

- **Recipes**
  - `createRecipe(data: { name: string; author_id: number | string; ingredients: string[] })` → `POST /recipes`.
  - `updateRecipe(id, data)` → `PATCH /recipes/:id` or `PUT /recipes/:id` (match backend) with `name`, `author_id`, `ingredients`.
  - Optional: `getRecipes()` and `getUsers()` for listing (if backend provides GET endpoints) so the UI can show authors in a dropdown and a list of recipes to edit.

**Deliverables:**
- `src/api/client.ts` (or similar) using `API_BASE_URL`
- `src/api/users.ts` – `createUser`
- `src/api/recipes.ts` – `createRecipe`, `updateRecipe`, and optionally GET list endpoints

---

## 4. Add new users (authors) section

**Goal:** Form that calls POST `/users` with name and email.

- **UI:** Section titled e.g. “Add author” with:
  - Input: name  
  - Input: email (type `email`)  
  - Submit button  
- **Behavior:** On submit, call `createUser({ name, email })`. On success: show success message and optionally clear form or add the new author to local state so they appear in “Author” dropdowns. On failure: show error (e.g. under the form or toast).
- **State:** Local component state (or a small form state) is enough; no global store required unless you already use one.

**Deliverables:**
- Component (e.g. `AddAuthorForm` or `AddUserSection`) in `src/components/` or `src/features/recipes/`
- Wired to `createUser` and base URL via the API layer

---

## 5. Add new recipes section

**Goal:** Form that calls POST `/recipes` with name, author_id, and ingredients.

- **UI:** Section “Add recipe” with:
  - Input: recipe name  
  - Author: dropdown (or searchable select) listing authors. Populate from GET `/users` if available; otherwise from local state (authors added in this session + any preloaded list). Value = `author_id`.  
  - Ingredients: list of strings. UX options:  
    - Multiple text inputs with “Add ingredient”  
    - Single textarea (one ingredient per line)  
    - Tag-style input (add/remove chips)  
  - Submit button  
- **Behavior:** On submit, call `createRecipe({ name, author_id, ingredients })`. On success: message and optionally add recipe to the list below or clear form. On error: show error message.
- **Validation:** Ensure name non-empty, author selected, and ingredients array (can be empty if backend allows).

**Deliverables:**
- Component `AddRecipeForm` (or `AddRecipeSection`) using the recipes API and authors list
- Author dropdown wired to users (from API or local state)

---

## 6. List and edit recipes

**Goal:** User can see recipes and modify name, author, and ingredients.

- **Data:** If backend has GET `/recipes` and GET `/users`, use them to load list of recipes and authors. Otherwise keep in-memory list (e.g. React state or context) of created recipes/authors for the session.
- **List:** Section “Recipes” showing each recipe (name, author name if available, ingredient count or preview). Each row/card has an “Edit” (or click) action.
- **Edit:** Inline form or modal/slide-out with:
  - Input: recipe name (pre-filled)  
  - Dropdown: author (pre-filled with current `author_id`)  
  - Ingredients: same UX as add (pre-filled with current list); user can add/remove/edit items  
  - Save / Cancel  
- **Behavior:** On Save, call `updateRecipe(id, { name, author_id, ingredients })`. On success, refresh list or update local state; on error, show message.

**Deliverables:**
- Component to list recipes (e.g. `RecipeList`)
- Component to edit a recipe (e.g. `EditRecipeForm` or `RecipeForm` in edit mode) calling `updateRecipe`
- Wire list + edit to GET recipes/users if available, or to local state

---

## 7. Page layout and routing

- **Route:** e.g. `/recipes` or `/` for the recipe management page.
- **Layout:** One page containing:
  1. Optional header/title (“Recipe manager”)
  2. **Add author** section
  3. **Add recipe** section
  4. **Recipes list** with edit
- **Navigation:** If the app has other routes, add a link to this page; otherwise render this as the main (or only) page.

**Deliverables:**
- Route(s) in `App.tsx` (or router config) for the recipe page
- Single page component that composes: Add author section, Add recipe section, Recipe list + edit

---

## 8. Styling and UX

- Use **styled-components** (already in package.json) for sections, forms, buttons, inputs, list.
- Keep accessibility in mind: labels for inputs, focus states, error messages associated with fields.
- Optional: loading states for POST/PATCH, disable submit while loading.

---

## 9. File structure (suggested)

```text
src/
  config.ts                 # API_BASE_URL
  types/
    users.ts                # User type
    recipes.ts              # Recipe type
  api/
    client.ts               # base URL + fetch helpers
    users.ts                # createUser, maybe getUsers
    recipes.ts              # createRecipe, updateRecipe, maybe getRecipes
  components/               # or features/recipes/
    AddAuthorForm.tsx
    AddRecipeForm.tsx
    RecipeList.tsx
    EditRecipeForm.tsx      # or inline in RecipeList
  pages/
    RecipeManagementPage.tsx  # composes sections above
  App.tsx                   # router + route to RecipeManagementPage
```

---

## 10. Implementation order

1. **Config + types** – base URL and User/Recipe types.  
2. **API layer** – client, `createUser`, `createRecipe`, `updateRecipe`; add GETs if backend has them.  
3. **Add author section** – form + POST `/users`.  
4. **Add recipe section** – form + author dropdown + POST `/recipes`; wire authors (from GET or state).  
5. **Recipes list** – display recipes (from GET or state).  
6. **Edit recipe** – form/modal + `updateRecipe`; wire to list.  
7. **Routing and page** – one page that composes all sections.  
8. **Polish** – loading, errors, validation, styled-components.

---

## 11. Backend assumptions

- **POST /users** – body `{ name, email }`, returns user (including `id`).  
- **POST /recipes** – body `{ name, author_id, ingredients }`, returns recipe (including `id`).  
- **PATCH or PUT /recipes/:id** – body can include `name`, `author_id`, `ingredients` (full or partial depending on backend).  
- If GET `/users` and GET `/recipes` exist, use them to populate dropdowns and list; otherwise rely on in-memory state for the session.

---

## Summary checklist

- [ ] Base URL configurable (e.g. `.env` + `config.ts`), default `http://localhost:8000`
- [ ] Types: User (name, email), Recipe (name, author_id, ingredients[])
- [ ] API: POST `/users`, POST `/recipes`, PATCH/PUT `/recipes/:id`
- [ ] Section: Add author (name, email) → POST `/users`
- [ ] Section: Add recipe (name, author, ingredients) → POST `/recipes`
- [ ] Section: List recipes; edit recipe (name, author, ingredients) → updateRecipe
- [ ] One recipe management page composing all sections
- [ ] Styling with styled-components and clear UX/accessibility

This plan gives you a clear order of work and ensures the base URL, users, and recipes (add + edit) are all covered. If you want, the next step can be implementing one of these sections (e.g. config + API + “Add author”) in your repo.
