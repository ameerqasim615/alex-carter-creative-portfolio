-- Demo seed: fictional persona and sample content only. Replace from the admin panel.

DELETE FROM favorites; DELETE FROM contact_messages; DELETE FROM project_images; DELETE FROM projects;

DELETE FROM blog_posts; DELETE FROM testimonials; DELETE FROM experience; DELETE FROM services; DELETE FROM skills; DELETE FROM profile; DELETE FROM users;

INSERT OR REPLACE INTO users (id,name,email,password_hash,role) VALUES (1,'Alex Carter (Demo Admin)','admin@alexcarter.demo','pbkdf2$100000$DKBn4gp2lEmvGbtooIpQ6Q==$3qHDb1K94zwTyEmBfxGJvytvRCUDp12JpPGumD1nT+M=','admin');
INSERT OR REPLACE INTO users (id,name,email,password_hash,role) VALUES (2,'Demo Visitor','user@alexcarter.demo','pbkdf2$100000$RXCgnKJlXj8J8Z5sBe+5gw==$Zu1ezBTw4JtiAJwwz7EXjuJ9IDnkGu/8bwM9p1akUHw=','user');

INSERT OR REPLACE INTO profile (id,display_name,headline,tagline,about,location,email,phone,avatar_url,hero_image_url,resume_url,availability,github_url,linkedin_url,twitter_url,dribbble_url,demo_notice) VALUES (1,'Alex Carter','Creative Developer & UI Designer','I design and build bold, fast, memorable digital products — interfaces people actually enjoy using.','Hello — I am Alex Carter, a fictional demo persona created to showcase this portfolio template. In a real deployment this section would introduce the actual owner: their story, working style and what they care about. Everything on this site — projects, testimonials, timeline and blog posts — is sample content stored in the database, so it can be edited or replaced in minutes from the admin panel without touching code.

The craft shown here is real though: a React + TypeScript frontend, a Cloudflare Workers API with JWT auth and role-based access, and a D1 (SQLite) database — all on free tiers.','Remote (demo)','hello@alexcarter.demo','+00 000 0000000 (demo)','https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=1200&q=80','https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',NULL,'Available for freelance projects (demo notice)',NULL,NULL,NULL,NULL,'Demo portfolio — Alex Carter is a fictional persona and all content is sample data. Replace it from the admin panel.');

INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (1,'React','Frontend','Core','Sparkles',0,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (2,'TypeScript','Frontend','Core','Sparkles',1,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (3,'Tailwind CSS','Frontend','Core','Sparkles',2,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (4,'Next.js','Frontend','Working knowledge','Sparkles',3,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (5,'Vue','Frontend','Exploring','Sparkles',4,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (6,'Node.js','Backend','Core','Sparkles',5,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (7,'Cloudflare Workers','Backend','Core','Sparkles',6,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (8,'REST APIs','Backend','Core','Sparkles',7,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (9,'PostgreSQL / D1','Backend','Working knowledge','Sparkles',8,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (10,'Figma','Design','Core','Sparkles',9,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (11,'UI Design','Design','Core','Sparkles',10,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (12,'Motion & Prototyping','Design','Working knowledge','Sparkles',11,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (13,'Git & GitHub','Tools','Core','Sparkles',12,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (14,'Docker','Tools','Exploring','Sparkles',13,1);
INSERT OR REPLACE INTO skills (id,name,category,level,icon,sort_order,is_visible) VALUES (15,'Testing (Vitest)','Tools','Working knowledge','Sparkles',14,1);

INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (1,'Web Application Development','Full-stack web apps from idea to deployment — auth, dashboards, APIs and databases included.','Code2','React + TypeScript frontend,REST API + database,Admin dashboard,Deployment & handover','From $X (demo pricing)',0,1);
INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (2,'UI / UX Design','Interfaces that look premium and stay effortless to use, designed in Figma and validated with prototypes.','PenTool','Research & wireframes,Design system,Interactive prototype,Developer handover','From $X (demo pricing)',1,1);
INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (3,'Landing Pages That Convert','Fast, animated marketing pages with clear storytelling and measurable calls to action.','Rocket','Copy structure,Custom design,Animations,SEO + analytics setup','From $X (demo pricing)',2,1);
INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (4,'E-commerce Experiences','Storefronts with product discovery, carts and checkout flows that feel instant.','ShoppingBag','Catalogue & search,Cart & checkout,Order admin,Payment integration','From $X (demo pricing)',3,1);
INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (5,'Portfolio & Personal Brands','A personal site like this one — projects, blog, testimonials and a CMS you control.','Briefcase','Custom design,Project CMS,Blog,Contact inbox','From $X (demo pricing)',4,1);
INSERT OR REPLACE INTO services (id,title,description,icon,deliverables,price_label,sort_order,is_visible) VALUES (6,'Performance & Accessibility Audits','Lighthouse-driven fixes for speed, SEO and accessibility on existing sites.','Gauge','Audit report,Core Web Vitals fixes,Accessibility fixes,Before / after metrics','From $X (demo pricing)',5,1);

INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (1,'nebula-analytics-dashboard','Nebula Analytics Dashboard','Web App','Real-time product analytics with custom charts, saved views and role-based workspaces.','A sample SaaS analytics product: event ingestion, cohort charts, saved dashboards and team roles. Built as a demo to show data-heavy UI patterns — virtualised tables, keyboard-first navigation and a dark chart theme that stays readable at a glance.

Highlights in this sample build: filter state synced to the URL, optimistic updates, and an admin area for managing workspaces.','https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80','React,TypeScript,Tailwind CSS,Cloudflare Workers,D1','Lead Developer (demo)','Demo project (sample)',2025,NULL,NULL,1,1,0);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (2,'aurora-commerce-storefront','Aurora Commerce Storefront','E-commerce','A fashion storefront with instant search, wishlist and a one-page checkout.','Sample e-commerce experience focused on discovery: faceted filters, quick-view drawers, wishlist sync and a checkout that never reloads the page. Product data, orders and customers are managed from an admin dashboard in this demo.

The design language pairs large editorial photography with a minimal grid so products stay the hero.','https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80','React,TypeScript,Stripe (demo),D1','Full-Stack Developer (demo)','Demo project (sample)',2025,NULL,NULL,1,1,1);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (3,'pulse-fitness-app-ui','Pulse Fitness App UI','Mobile','Mobile workout companion UI kit — plans, streaks and social challenges.','A concept mobile UI for tracking workouts: plan builder, streak calendar, live session screen and friend challenges. This demo project shows a complete design system — 40+ screens, components and motion specs — ready for a React Native build.','https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80','Figma,React Native (concept),Design System','UI Designer (demo)','Demo project (sample)',2024,NULL,NULL,1,1,2);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (4,'haven-real-estate-platform','Haven Real Estate Platform','Web App','Property search with map filters, saved homes and agent inquiries.','Sample property platform: search by city, type and budget, save favourites, book viewings and message agents. Includes an admin panel for listings, inquiries and users — the same full-stack pattern used across this portfolio series.','https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80','React,Hono,Cloudflare D1,JWT Auth','Full-Stack Developer (demo)','Demo project (sample)',2024,NULL,NULL,0,1,3);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (5,'lumen-brand-identity','Lumen Brand Identity','Branding','Complete identity for a fictional lighting studio — logo, type and packaging.','A branding case study for an invented studio: logo suite, colour system, typography, packaging and a mini brand-guidelines site. Every asset here is sample work created for this demo portfolio.','https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80','Illustrator,Figma,Brand Guidelines','Brand Designer (demo)','Demo project (sample)',2024,NULL,NULL,0,1,4);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (6,'orbit-saas-landing-page','Orbit SaaS Landing Page','UI/UX','Animated landing page with interactive product tour and pricing calculator.','A marketing page concept with scroll-driven storytelling, an interactive product tour and a pricing calculator. Built to demonstrate motion design that supports the message instead of distracting from it — all animations respect reduced-motion preferences.','https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80','React,Tailwind CSS,Framer Motion (concept)','Creative Developer (demo)','Demo project (sample)',2025,NULL,NULL,1,1,5);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (7,'atlas-travel-planner','Atlas Travel Planner','Web App','Trip planner with itinerary builder, budget tracker and shared boards.','Sample travel app: build day-by-day itineraries, track budgets per category and share boards with travel partners. Offline-friendly PWA patterns and map embeds are demonstrated in this demo build.','https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80','React,TypeScript,PWA,Maps API (demo)','Lead Developer (demo)','Demo project (sample)',2023,NULL,NULL,0,1,6);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (8,'echo-music-player-concept','Echo Music Player Concept','UI/UX','A minimal music player concept with visualiser and queue management.','Interface concept exploring how little UI a music player needs: gesture queue, ambient visualiser and lyrics mode. A design-led sample project with interactive prototypes.','https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80','Figma,Prototyping,Motion Design','UI Designer (demo)','Demo project (sample)',2023,NULL,NULL,0,1,7);
INSERT OR REPLACE INTO projects (id,slug,title,category,summary,description,cover_url,tech_stack,role,client_label,year,live_url,github_url,featured,is_published,sort_order) VALUES (9,'forge-devtools-website','Forge DevTools Website','E-commerce','Documentation-first website and pricing for a fictional developer tool.','Sample site for an invented devtool: docs with instant search, changelog, pricing with usage calculator and a checkout flow. Shows content-heavy layouts that stay fast and scannable.','https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80','React,MDX (concept),Tailwind CSS,Cloudflare Pages','Creative Developer (demo)','Demo project (sample)',2025,NULL,NULL,0,1,8);

INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (1,1,'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80','Nebula Analytics Dashboard cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (2,1,'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Nebula Analytics Dashboard gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (3,1,'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Nebula Analytics Dashboard gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (4,2,'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80','Aurora Commerce Storefront cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (5,2,'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Aurora Commerce Storefront gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (6,2,'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1200&q=80','Aurora Commerce Storefront gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (7,3,'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80','Pulse Fitness App UI cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (8,3,'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1200&q=80','Pulse Fitness App UI gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (9,3,'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80','Pulse Fitness App UI gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (10,4,'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80','Haven Real Estate Platform cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (11,4,'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80','Haven Real Estate Platform gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (12,4,'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Haven Real Estate Platform gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (13,5,'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80','Lumen Brand Identity cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (14,5,'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Lumen Brand Identity gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (15,5,'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Lumen Brand Identity gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (16,6,'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80','Orbit SaaS Landing Page cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (17,6,'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Orbit SaaS Landing Page gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (18,6,'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1200&q=80','Orbit SaaS Landing Page gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (19,7,'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80','Atlas Travel Planner cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (20,7,'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1200&q=80','Atlas Travel Planner gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (21,7,'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80','Atlas Travel Planner gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (22,8,'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80','Echo Music Player Concept cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (23,8,'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80','Echo Music Player Concept gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (24,8,'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Echo Music Player Concept gallery sample image',2);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (25,9,'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80','Forge DevTools Website cover (demo image)',0);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (26,9,'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Forge DevTools Website gallery sample image',1);
INSERT OR REPLACE INTO project_images (id,project_id,url,alt,sort_order) VALUES (27,9,'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Forge DevTools Website gallery sample image',2);

INSERT OR REPLACE INTO testimonials (id,author_name,author_role,company,quote,rating,avatar_url,is_visible,sort_order) VALUES (1,'Sarah Mitchell (demo)','Product Manager','Fictional Company A','Alex rebuilt our dashboard and support tickets about confusing screens dropped immediately. Clear communication, fast iterations, beautiful result — this is sample testimonial text.',5,'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',1,0);
INSERT OR REPLACE INTO testimonials (id,author_name,author_role,company,quote,rating,avatar_url,is_visible,sort_order) VALUES (2,'David Chen (demo)','Founder','Fictional Startup B','The rare mix of design taste and engineering rigour. Our landing page finally looks like the product we always imagined. Sample quote for demonstration only.',5,'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',1,1);
INSERT OR REPLACE INTO testimonials (id,author_name,author_role,company,quote,rating,avatar_url,is_visible,sort_order) VALUES (3,'Amelia Ross (demo)','Marketing Lead','Fictional Agency C','Delivered ahead of schedule with a CMS our whole team can use. Handover docs were excellent. Replace this demo testimonial with a real one.',5,'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',1,2);
INSERT OR REPLACE INTO testimonials (id,author_name,author_role,company,quote,rating,avatar_url,is_visible,sort_order) VALUES (4,'Omar Farouk (demo)','CTO','Fictional SaaS D','Clean code, honest estimates, no drama. The admin panel alone saved our ops team hours every week. Fictional sample testimonial.',4,'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',1,3);

INSERT OR REPLACE INTO experience (id,role,company,location,period_label,description,sort_order,is_visible) VALUES (1,'Senior Creative Developer (demo)','Fictional Studio North','Remote','2023 — Present','Leading design-engineering on client products: design systems, marketing sites and dashboards. Sample timeline entry — replace with real experience.',0,1);
INSERT OR REPLACE INTO experience (id,role,company,location,period_label,description,sort_order,is_visible) VALUES (2,'Full-Stack Developer (demo)','Fictional Agency Wave','Remote','2021 — 2023','Built e-commerce and SaaS products end to end, from database schema to animated frontend. Demo entry for layout purposes.',1,1);
INSERT OR REPLACE INTO experience (id,role,company,location,period_label,description,sort_order,is_visible) VALUES (3,'UI Designer (demo)','Fictional Product Lab','Hybrid','2019 — 2021','Designed mobile and web interfaces, ran usability tests and shipped a shared component library. Fictional sample role.',2,1);
INSERT OR REPLACE INTO experience (id,role,company,location,period_label,description,sort_order,is_visible) VALUES (4,'Freelance Designer & Developer (demo)','Self-employed (sample)','Remote','2017 — 2019','First client sites and brand identities; learned to scope, ship and support real projects. Demo timeline entry.',3,1);

INSERT OR REPLACE INTO blog_posts (id,slug,title,excerpt,content,cover_url,tags,author_name,reading_minutes,views,is_published) VALUES (1,'designing-dark-interfaces-that-stay-readable','Designing Dark Interfaces That Stay Readable','Dark themes fail when contrast is an afterthought. A practical system for surfaces, text and accents.','## Start with surfaces, not black
Pure black backgrounds make every card fight for attention. A near-black base with two or three slightly lighter surface levels gives depth without heavy shadows.

## Text needs three levels
Primary text near-white, secondary at roughly 70 percent, muted for captions. If everything is bright, nothing is important.

## Accents earn their place
Use one or two accent colours for actions and highlights only. When violet means clickable everywhere, users learn the interface in seconds.

This is a sample blog post shipped with the demo portfolio — replace it from the admin panel.','https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80','Design,UI,Dark Mode','Alex Carter (demo)',4,120,1);
INSERT OR REPLACE INTO blog_posts (id,slug,title,excerpt,content,cover_url,tags,author_name,reading_minutes,views,is_published) VALUES (2,'full-stack-on-free-tiers-cloudflare','Full-Stack on Free Tiers: React, Workers and D1','How this very portfolio runs a real API and database without a credit card.','## The stack
A React single-page app on Cloudflare Pages, a Hono API on Cloudflare Workers, and D1 — Cloudflare SQLite — for data. All three have generous free tiers.

## Auth without a service
Passwords are hashed with PBKDF2 through WebCrypto and sessions are signed JWTs, so there is no auth vendor to pay for.

## Why it matters
For portfolios, MVPs and client demos, free-tier full-stack means the demo link always works and costs nothing to keep alive.

Sample post — edit or delete it in the admin panel.','https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80','Cloudflare,Full-Stack,React','Alex Carter (demo)',5,157,1);
INSERT OR REPLACE INTO blog_posts (id,slug,title,excerpt,content,cover_url,tags,author_name,reading_minutes,views,is_published) VALUES (3,'portfolio-projects-that-get-you-hired','Portfolio Projects That Actually Get You Hired','Recruiters spend seconds per project. Here is how to make those seconds count.','## Show the outcome first
Lead with what the project does and for whom, then the tech. A one-line summary beats a paragraph of buzzwords.

## Prove depth
A live demo, an admin panel and a README with architecture notes signal real engineering far better than screenshots alone.

## Be honest
Label sample work as sample work. Trust is a feature — this demo portfolio labels its fictional content everywhere, and so should yours.

Demo blog content, ready to replace.','https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80','Career,Portfolio','Alex Carter (demo)',3,194,1);
INSERT OR REPLACE INTO blog_posts (id,slug,title,excerpt,content,cover_url,tags,author_name,reading_minutes,views,is_published) VALUES (4,'motion-design-without-the-motion-sickness','Motion Design Without the Motion Sickness','Animations should guide attention, not hijack it. Rules I follow on every build.','## Animate meaning, not decoration
Elements should move to show where they came from or where attention goes next.

## Respect reduced motion
A single media query can disable non-essential animation for users who ask for it. There is no excuse to skip it.

## Keep it fast
150 to 300 milliseconds feels responsive; anything longer feels like waiting.

Sample article shipped with the demo data.','https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80','Motion,UX,Accessibility','Alex Carter (demo)',4,231,1);
INSERT OR REPLACE INTO blog_posts (id,slug,title,excerpt,content,cover_url,tags,author_name,reading_minutes,views,is_published) VALUES (5,'from-figma-to-production-a-handover-checklist','From Figma to Production: A Handover Checklist','The gap between design and code is where quality leaks. A checklist that closes it.','## Tokens before screens
Colours, spacing and type scales as named tokens make implementation mechanical instead of interpretive.

## States are screens too
Empty, loading, error and overflow states deserve designs, not improvisation.

## Verify together
A short design QA pass on the real build catches the last ten percent that users actually notice.

Fictional demo post — replace with your own writing.','https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80','Figma,Process,Design Systems','Alex Carter (demo)',4,268,1);

INSERT OR REPLACE INTO contact_messages (id,user_id,name,email,subject,budget,message,is_read) VALUES (1,2,'Demo Visitor','user@alexcarter.demo','Project enquiry (demo)','$2k - $5k (demo)','Hi Alex, this is a sample message so the admin inbox is not empty. I would like a portfolio site like this one.',0);
INSERT OR REPLACE INTO contact_messages (id,user_id,name,email,subject,budget,message,is_read) VALUES (2,NULL,'Sample Sender','sender@example.com','Question (demo)','','Demo message number two — mark me read or delete me from the admin inbox.',1);
