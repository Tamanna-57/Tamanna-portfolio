# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS and JavaScript (the user's build brief, 2026-12-19), with Vite only if a build step is needed. Three.js (vendored r186) for the 3D street, the screen wall and the work book, allowed by the user in iteration 2; no Superdesign. Hosting: Vercel (said earlier); the domain is undecided.

## Users

- **Primary:** recruiters and engineering leads hiring an AI/ML and full-stack intern or new grad. Recruiters skim for about 30 seconds; engineering leads check depth (real numbers, what was built, links to code).
- **Secondary** (said earlier by the user): web clients who may hire Tamanna to build a website. They look at the live client sites.

## Product Purpose

Tamanna Arora's personal portfolio. Its job: get visitors to open her projects, then contact her. It should show the creative side a resume can't. Success means a visitor opens a project and then emails her.

## Positioning

A B.Tech CSE (AI/ML) student at Bennett University (2024 to 2028) who has shipped real systems: computer-vision models with measured precision, an IoT pipeline on live factory machines, and production websites for real companies. The portfolio is her own original work, with a mascot of her own.

## Operating Context

Visitors arrive from a resume, LinkedIn or GitHub, mostly on laptops, with phones a close second. They compare her against other student portfolios, which mostly look template-made.

## Capabilities and Constraints

- **Sections the user asked for:** Hero; Selected work (TerraViT, Traffic Violation AI, IoT Press Monitoring, SafeNet, plus two client websites: Khandelwal Busbar and Lehar Technologies); Experience; Skills (grouped, not a logo wall); Recognition; Contact.
- **Content source:** only "Portfolio Website Build/uploads/resume.pdf" (the user's build brief).
- **Open decision:** that resume lists the Lehar Technologies internship as "Feb 2026 to present". Earlier the same day, the user said Lehar ran Feb to Nov 2026 and that they've been at Metal Coatings (India) Ltd. since Nov 2026. Their newer resume also adds Prakriva and "Finalist, HackSynergy 2026". To be confirmed by the user.
- **Missing URLs:** LinkedIn, LeetCode and the Lehar Technologies site have not been given. GitHub user is Tamanna-57.

## Brand Commitments

- The walker is the user's own original mascot: a girl who wears specs and is not tall, walking through a line-art city that hints at her work (satellites and climate for TerraViT, traffic lights and cameras for the YOLO system, factory presses with sensors for the IoT pipeline).
- The reference for feel is pleurat.com. Its navbar must not be copied (the user dislikes it), and nothing is copied pixel for pixel.
- Public email: tamannaarora9313@gmail.com.
- Core message (the user's words): confidence. She can speak, convince people and solve their business problems. She doesn't claim full knowledge, but she has curiosity and takes accountability.
- Copy voice: plain and human. No "passionate", "innovative" or "leveraging".

## Evidence on Hand

From resume.pdf (real numbers only):
- **Traffic Violation AI:** 4 YOLO pipelines at 85 to 99.8% mAP@50; parking model at 99.8% precision / 99.9% recall at 285 FPS on 1,159 validation images; 8-class detector on 6,724 images (90.86% precision / 89.36% recall); driver monitoring at 92.1% mAP@50; PaddleOCR plates.
- **Lehar Technologies internship:** 10+ MES portals; eWayBill and GABA APIs; biometric attendance; 5 QR-code fault-reporting stations; press analytics with load time cut from 30s to under 6s; MQTT IoT pipeline from 14+ press machines; GCP (VMs, Firestore, Firebase); Khandelwal Busbar Industries website with a self-serve admin panel; Lehar Technologies website with an interactive Three.js model.
- **TerraViT:** Vision Transformers on satellite imagery; FastAPI + PyTorch backend; Next.js frontend. Third position at Project Showcase 2.0, Global AI Summit 2025.
- **SafeNet** (SIH project): multi-portal disaster-awareness platform for students, teachers, parents and admins; TypeScript, Node.js, MongoDB.
- **Roles:** General Secretary, ACM Research-Based Chapter (2025 to 2026); Media Head, Uphoria (2025 to 2026).
- **Certificates:** Google Computer Networks; Google Operating System; NPTEL Software Engineering; Infosys DSA.
- **Education:** B.Tech CSE with AI/ML, Bennett University, GPA 8.54. Class XII 80%, Class X 95%.
- **Live:** https://khandelwal-busar-group.vercel.app (to be confirmed as the Khandelwal Busbar site).
- **Absent, never to be fabricated:** testimonials, client logos, project screenshots for TerraViT, Traffic Violation AI, IoT press and SafeNet (labelled slots instead), and a portrait.

## Product Principles

1. Real numbers or nothing. Every metric on the page comes from the resume.
2. The work leads: projects come right after the hero, and every project gets one plain line and its real figures.
3. Show the creative side: the original mascot and city are hers, not a template.
4. Two moves only: open a project, then email her.

## Accessibility & Inclusion

WCAG 2.2 AA, including keyboard navigation and contrast. Full prefers-reduced-motion fallback, and content visible with JavaScript off (user's brief).
