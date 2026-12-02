# Divya Murti (divyamurti.com) — PRD

## Original problem statement
You are an experienced website designer who follows all the search engine optimisation requirements in a website and still develops impeccable and aesthetic looking websites with great animations. I want you to help me build a website called divyamurti.com. This is a website that will serve as a marketplace for gods and godesses idols made of makrana marble. The visitors can see the pictures of idols on the website but if they want to buy any idol, they need to submit their contact details in the form on the website. Currently use placeholders for the idol images. It should also have login functionality where the admin can log in and see all the enquiries that are there on the website. The admin dashboard should also have option to upload edit and delete the details of idols including their images. Also, the admin should be able to post blogs to increase the seo of the website.
Give me a complete plan how we are going to create this website and what will it look like. First get everything approved from me and only then I will ask you to start developing it
I also want the website to have an Indian temple like feel which looks really aesthetic as well with great animations. Also, I want the website to have great performance while having very low expenses and easy to maintain. Modify the plan accordingly. Can you just show me how it will look like so that I can approve? start working on backend only after I approve the design
Give me a index2.html having the design of website so that I can get a feel of website without backend, only then I will be able to take a decision.
Use emilkowalski and impeccable skills to build this website design to give it a feel of temple

## User choices
- Warm ivory marble + saffron / vermilion / gold
- Preview pages: Home, Catalogue, Idol detail + enquiry, Blog, About/Contact
- Enquiry: slide-in panel on idol detail
- English with Sanskrit/Hindi accents
- No WhatsApp button (form only)

## Architecture (proposed, awaiting approval)
- Frontend: React + Tailwind + framer-motion + Lenis, pre-rendered public pages for SEO (meta, OG, JSON-LD Product/Article/Breadcrumb, sitemap.xml, robots.txt, clean URLs /murtis/:slug, /journal/:slug)
- Backend: FastAPI + MongoDB. Collections: idols, enquiries, posts, admins
- Images: object storage, auto-converted to WebP + resized, lazy-loaded
- Admin: JWT login (single admin, seeded via env), dashboard: enquiries (status, export CSV), idols CRUD + multi-image upload, blog CRUD with rich text + SEO fields
- Optional: email notification on new enquiry (Resend)

## Implemented
- 2026-12-02: Design preview `/app/frontend/public/index2.html` (served at /index2.html). Temple-door intro, masked hero reveal, 3D tilt + spotlight hero, mandala, marquee, bento, arch-framed cards, craft section w/ parallax, journal, article w/ TOC+FAQ, about/contact, slide-in enquiry drawer (front-end only, NOT saved). 7 AI-generated placeholder idol images in /public/preview.
- 2026-12-02: Temple sounds added to preview (Web Audio synthesis, no audio files): "Enter the temple" (with sound) / "Enter quietly" door gate, bell on door open, tanpura + drone ambience with distant bells, nav sound toggle, clickable swinging hero bell, bell on enquiry success, falling marigold petals in hero. Admin login choice: email + password, single admin.
- 2026-12-02: Replaced synthesized tanpura/drone with user's uploaded music (public asset URL, loops, default volume 18%, fades in), added volume slider in nav, synthesized shankh (conch) on enquiry submit when sound is on (shankh later removed at user request).

## Backlog
- P0: Approve design → build React site, FastAPI APIs, admin auth, enquiries, idol CRUD + uploads, blog CRUD
- P1: SEO pre-rendering, sitemap, schema markup, email alert on enquiry
- P2: Hindi language toggle, enquiry CSV export, analytics

## Next tasks
- Await user approval / feedback on index2.html
