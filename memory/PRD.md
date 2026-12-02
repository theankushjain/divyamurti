# Divya Murti (divyamurti.com) — PRD

## Original problem statement
You are an experienced website designer who follows all the search engine optimisation requirements in a website and still develops impeccable and aesthetic looking websites with great animations. I want you to help me build a website called divyamurti.com. This is a website that will serve as a marketplace for gods and godesses idols made of makrana marble. The visitors can see the pictures of idols on the website but if they want to buy any idol, they need to submit their contact details in the form on the website. Currently use placeholders for the idol images. It should also have login functionality where the admin can log in and see all the enquiries that are there on the website. The admin dashboard should also have option to upload edit and delete the details of idols including their images. Also, the admin should be able to post blogs to increase the seo of the website.
Give me a complete plan how we are going to create this website and what will it look like. First get everything approved from me and only then I will ask you to start developing it
I also want the website to have an Indian temple like feel which looks really aesthetic as well with great animations. Also, I want the website to have great performance while having very low expenses and easy to maintain. Modify the plan accordingly. Can you just show me how it will look like so that I can approve? start working on backend only after I approve the design
Give me a index2.html having the design of website so that I can get a feel of website without backend, only then I will be able to take a decision.
Use emilkowalski and impeccable skills to build this website design to give it a feel of temple

Later: temple sounds; user's uploaded music as background (low default volume + slider); conch on submit added then removed; "Approve And Build".

## User choices
- Ivory marble + saffron / vermilion / gold; English with Sanskrit/Hindi accents; slide-in enquiry panel; form only (no WhatsApp)
- Admin login: email + password, single admin only

## Architecture
- Frontend: React (CRA) + framer-motion + Lenis + react-helmet-async + react-query. Design CSS in src/App.css (ported from index2.html), admin styles in src/admin.css
- Routes: / , /murtis (?deity=), /murtis/:slug, /journal, /journal/:slug, /about, /admin/login, /admin (overview, enquiries, murtis, journal, journal/:id)
- Backend: FastAPI (server.py), MongoDB collections users, login_attempts, idols, posts, enquiries, files
- Auth: JWT httpOnly cookies (access 2h + refresh 7d), bcrypt, brute-force lockout (5 tries / 15 min), admin seeded from env
- Images: Emergent object storage; uploads auto-converted to WebP (max 1600px), served via /api/files/{path} with long cache
- SEO: static head (title, description, canonical https://divyamurti.com, OG/Twitter, Organization JSON-LD, noscript), per-route Helmet meta, Product + Breadcrumb + Article JSON-LD, robots.txt, llms.txt, dynamic /api/sitemap.xml
- Sound: Web Audio bells + user's uploaded music (public asset URL), off until visitor opts in

## Implemented
- 2026-12-02: Design preview index2.html (+ sounds, music, slider)
- 2026-12-02: Full build — public site (home w/ temple doors intro, hero, bento, featured, craft, journal, CTA; catalogue w/ filters+search; idol detail w/ gallery, sizes, enquiry drawer; journal list & article w/ TOC; about/contact w/ form), backend APIs, admin dashboard (stats, enquiry inbox w/ status/notes/delete/CSV export, murti CRUD with multi-image upload & cover, journal CRUD w/ rich editor, cover, SEO fields + Google preview, draft/publish). Seeded 6 idols + 3 articles using placeholder images.
- 2026-12-02: Removed falling petals from hero; replaced with temple-window light rays (3 soft shimmering beams from top-right) + drifting, twinkling gold dust (46 desktop / 22 phone, hidden for reduced-motion).
- 2026-12-02: Gold dust swirls away from the mouse in the hero (desktop only) and drifts back. Replaced the deity-name marquee with a Shloka band: Shanti Mantra (सर्वे भवन्तु सुखिनः…) lighting word by word in maroon/gold on scroll, English meaning below, Hindu swastik symbols on both sides (one on phones). No leaf/lotus icons.

## Backlog
- P1: Email alert to admin on new enquiry; real contact details/founding story; real idol photos; share image 1200x630
- P1: Admin password change screen
- P2: Hindi language toggle, aarti mode, remember sound preference, testimonials

## Next tasks
- User to replace placeholders and photos; deploy with "Search Engine Crawling" toggle on; connect divyamurti.com domain; submit sitemap in Google Search Console
