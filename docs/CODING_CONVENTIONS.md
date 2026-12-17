# Huna Coding Conventions

This project is a static HTML/CSS/JavaScript prototype. Keep the Stitch screens recognizable and preserve their route, state and interaction behavior.

## Structure

- `pages/`: prototype pages and UI states, grouped by site area.
- `assets/js/`: shared route, prototype state, interaction, account, navigation and UI controllers.
- `assets/css/vendor/`, `assets/js/vendor/`, `assets/fonts/`: vendored export dependencies. Do not hand-edit generated vendor files.
- `assets/images/`: approved original assets, grouped by purpose.
- `data/`: shared mock and route-support data.
- `design-system/`: reference screens; `archive/`: historical screens outside the main user flow.
- `docs/`, `tests/`, `tools/`, `backups/`: project notes, browser checks, maintenance scripts and checkpoints.

## Naming

Use lowercase kebab-case for file and folder names. Use English `camelCase` for JavaScript variables and functions, and `UPPER_SNAKE_CASE` for fixed constants. Keep Vietnamese for user-facing content. Prefer semantic IDs and `data-*` attributes over positional selectors.

## HTML

Use two spaces, UTF-8, LF and a final newline. Keep a page's existing semantic regions and content order. Use anchors for navigation, buttons for actions, labels for form controls and meaningful `alt` text for informative images. Preserve Stitch utility classes; do not mass-convert Tailwind classes to custom CSS.

## CSS and design tokens

Keep global design values in the exported Tailwind configuration and existing CSS variables. Reuse current tokens for color, type, spacing, radius and layout. Prefer shared styles for genuinely repeated components and page styles only for page-specific rules. Keep inline styles only where runtime data or the original exported component requires them. Avoid broad selector changes and `!important`.

## JavaScript

Shared behavior belongs in `assets/js/`; page-specific controllers stay beside their screen until safely extracted. Use `addEventListener`, guard optional DOM nodes, keep route targets in `routes.json`, and access shared demo state through `HunaProto`. Do not persist passwords or real personal data. Payment, OTP, order and try-on services remain simulated.

## Add a page

1. Choose the existing `pages/` group and a kebab-case filename.
2. Start from the closest Huna screen and reuse its shell, tokens and global scripts.
3. Add the path to `routes.json`, preserving query parameters where needed.
4. Add the screen to crawl and the relevant end-to-end flow.
5. Run `python3 tools/build.py`, `npm test`, and `npm run test:visual` when markup or behavior changes.

## Edit a shared component

Find its shared controller in `assets/js/`, then verify every affected screen with browser interaction checks. Keep the DOM contract stable unless the controller, screen markup and tests are updated together.

## Run, format and build

Start the local server with `python3 tools/serve.py`; open `http://127.0.0.1:4173/`. Build the static bundle with `python3 tools/build.py`. `.editorconfig` and `.prettierrc.json` define UTF-8, LF and two-space indentation. Prettier is not installed in this project yet; when available, use `npx prettier --write index.html 'pages/**/*.html' 'design-system/**/*.html' 'assets/js/**/*.js'` and `npx prettier --check ...`. Do not format vendored assets or `dist/` as source.

## Known limits

Some original Google image URLs remain inaccessible in this environment. Archive screens are retained outside the primary flow. Interaction and screen audit reports list controls and states that still need direct browser testing.

## Quy ước chú thích mã nguồn (Code Comments)

- Sử dụng **tiếng Việt có dấu** cho toàn bộ chú thích trong mã nguồn do dự án HUNA phát triển (`website/`, `admin/`, `tools/`, `tests/`, `design-system/`, tệp cấu hình).
- Giữ nguyên tên biến, hàm, class, tên tệp và thuật ngữ kỹ thuật cần thiết (`API`, `CRUD`, `JSON`, `DOM`, `SKU`, `ID`, `Virtual Try-On`).
- Không sử dụng emoji trong chú thích; không bổ sung chú thích thừa cho đoạn code đã tự rõ nghĩa.
- Giữ nguyên các chỉ thị kỹ thuật (`<!-- @include ... -->`, `@type`, `@param`, `@returns`, `eslint-disable`, `@ts-ignore`, `@license`, shebang, `# -*- coding: utf-8 -*-`) và không chỉnh sửa mã nguồn thư viện bên thứ ba (`shared/vendor/`, `node_modules/`, `dist/`).
- Áp dụng thống nhất lâu dài cho mọi code mới và mọi phạm vi code cũ được chỉnh sửa ở các Phase tiếp theo (xem thêm `AGENTS.md`).
