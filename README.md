# Faces & Smiles — Dental and Orthodontic Clinic

A responsive React + Three.js landing page inspired by the supplied blue dental portfolio reference.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
npm run preview
```

## Tech
- React + Vite (JavaScript)
- Three.js for a procedural 3D tooth, diagnostic wireframe, scan frame and glowing laser plane
- Tailwind CSS v4 via the Vite plugin, with custom CSS for the visual system
- Lucide icons

## Scroll interaction
The hero section is a 260vh scroll stage with a 100vh sticky viewport. Scroll progress is passed into the Three.js scene; the luminous scan plane travels from the top to the bottom of the tooth as the visitor scrolls. The 3D tooth also subtly rotates during the scan.

## Before publishing
Replace the sample appointment email (`hello@facesandsmiles.com`) with the clinic's real contact, and add the clinic address, phone number, opening hours, doctor profiles, treatment photos, and any verified patient statistics. The current `1,500+` figure is placeholder marketing copy and should be confirmed or removed before launch.
