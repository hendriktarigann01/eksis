# Hendrik Tarigan — Portfolio

A personal web developer portfolio built with semantic HTML, modern CSS, vanilla JavaScript, and Supabase for the contact form and live guestbook.

## Features

- **Responsive Layout**: Adapts across desktop, tablet, and mobile viewports.
- **Light & Dark Mode**: Theme toggle with preference persistence via `localStorage`.
- **Contact & Guestbook**: Submits visitor messages directly to Supabase and displays the latest entries in real time.
- **Accessible & Motion-Aware**: Keyboard-friendly navigation, semantic landmarks, and support for `prefers-reduced-motion`.

## Tech Stack

- **Frontend**: HTML5, CSS3 (Grid, Flexbox, Custom Properties), Vanilla JavaScript
- **Typography & Icons**: Inter, Figtree (Google Fonts), Font Awesome 6
- **Backend / Database**: [Supabase](https://supabase.com) (`@supabase/supabase-js` v2)

## Project Structure

```text
eksis/
├── index.html      # Main page markup
├── style.css       # Design tokens, layout, and responsive styles
├── main.js         # Theme toggle, UI interactions, and Supabase integration
├── profile.webp    # Profile portrait
└── favicon.ico     # Site icon
```

## Getting Started

Because this is a static site, no build step or local backend server is required:

1. Clone the repository:
   ```bash
   git clone https://github.com/hendriktarigann01/eksis.git
   ```
2. Open `index.html` directly in a browser, or serve the folder using a local static server (such as the VS Code **Live Server** extension).

## Supabase Configuration

The contact form and recent messages list connect to a Supabase `messages` table. To point the project to your own Supabase instance, update `SUPABASE_URL` and `SUPABASE_ANON_KEY` at the top of `main.js`, then run the following SQL in the Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS public.messages (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON public.messages
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access"
  ON public.messages
  FOR INSERT
  TO anon
  WITH CHECK (true);
```
