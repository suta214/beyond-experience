# Executive Demonstration Guide

A 6–8 minute walkthrough of Beyond Experience.

## Before the meeting

1. Set the brand name and logo in `.env.local` (see README), then run `npm.cmd run build`.
2. Start the site: `npm.cmd run preview`, then open http://localhost:4173 in Chrome or Edge, full screen (F11).
3. Use a laptop with a dedicated or recent integrated GPU, on mains power (battery saving lowers frame rates).
4. Scroll through the page once to warm the cache, then reload.
5. Keep English, or press **FR** in the top right to present in French.

## Talking points by section

| Section | Do | Say |
| --- | --- | --- |
| Intro | Let it play (or press Skip) | "The two curves of our logo open the story." |
| Hero | Move the mouse slowly | "This is a real 3D model built from code, not a video." |
| The ATM (Technology) | Scroll slowly through the 6 chapters; in the exploded view, click a hotspot | "Monitoring starts with the terminal: screen, connectivity, modules, maintenance." |
| Ecosystem | Click ATM-05 (offline), then ATM-02 (warning) | "One terminal becomes a network. Every flow converges on supervision." |
| Control center | Let the camera enter the room; in the console click **Simulate an incident**, then acknowledge and resolve it | "This is how an operator would see it: availability, incidents, action." |
| Intelligence | Click two or three use cases | "These are proposed directions for AI, not existing products." |
| Solutions | Hover the five areas | "The offer, told visually." |
| Closing | Show the headline; open Contact Us | "Connecting Technology. Empowering Banking." |

## What to say about the data

Every number, terminal ID and alert is **simulated** and labelled "Simulated data" or "Concept demonstration" on screen. Nothing connects to company systems. The AI section shows **proposals**.

## If something goes wrong

- 3D does not appear: the page keeps working with illustrations. Check that hardware acceleration is on in the browser settings.
- Animation stutters: close other tabs and plug in the laptop. The site lowers its own resolution under load.
- Need to jump ahead: use the top navigation; every link works.
