# EDMOR / Official React Bits Pro Liquid Ascii integration

The EDMOR HTML site remains Vanilla JS. This subfolder builds a small **React island** only for the licensed `LiquidAscii` widget; it does not migrate the site to React.

## Requirements
- Node.js 18+; recommended Node.js 22.
- A valid React Bits Pro/Starter license that includes this component.
- Environment variable `REACTBITS_LICENSE_KEY` (do not commit your key).

## Windows PowerShell
```powershell
cd reactbits-pro
Copy-Item .env.local.example .env.local
notepad .env.local   # Insert your own key locally
npm install
npx shadcn@latest add @reactbits-starter/liquid-ascii-tw
# Check the generated file path: src/components/ui/liquid-ascii.tsx
npm run build
```

The `components.json` in this folder configures both Pro registries with `Authorization: Bearer ${REACTBITS_LICENSE_KEY}`. The actual key lives exclusively in `.env.local`.

If the shadcn registry emits `LiquidAscii.tsx` or uses a different directory, **update the import in `src/entry.tsx`** to match the generated file before `npm run build`.

After build, the files `../edmor-liquid-ascii-pro.js` and `../edmor-liquid-ascii-pro.css` overwrite their placeholders, and the hero swaps from the self-authored ASCII fallback to the official licensed React Bits widget. Build the normal static `dist/` afterwards.

## Why fallback exists
The source code of the licensed component is not bundled here because no license key was supplied in this workspace. Until installed, the homepage immediately works using `liquid-ascii-edmor.js` (a separately authored non-Pro approximation).
