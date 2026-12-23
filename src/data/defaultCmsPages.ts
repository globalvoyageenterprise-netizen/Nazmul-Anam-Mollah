// Default CMS page blueprints (compact single-source definitions expanded at runtime)
import type { CmsNavItem, CmsPageRecord, CmsPageSnapshot } from '../types';

interface RawDefaultPage {
  id: string;
  category: CmsPageRecord['category'];
  isCore: boolean;
  ts: string;
  by: string;
  snapshot: CmsPageSnapshot;
}

function cloneSnapshot(s: CmsPageSnapshot): CmsPageSnapshot {
  return JSON.parse(JSON.stringify(s)) as CmsPageSnapshot;
}

function buildDefaultCmsPage(raw: RawDefaultPage): CmsPageRecord {
  return {
    id: raw.id,
    category: raw.category,
    isCore: raw.isCore,
    draft: cloneSnapshot(raw.snapshot),
    published: cloneSnapshot(raw.snapshot),
    hasUnpublishedChanges: false,
    lastModifiedAt: raw.ts,
    lastModifiedBy: raw.by,
    lastPublishedAt: raw.ts,
    lastPublishedBy: raw.by,
    currentVersionNumber: 1,
    versions: [
      {
        versionId: `v1_${raw.id}`,
        versionNumber: 1,
        publishedAt: raw.ts,
        modifiedBy: raw.by,
        modifiedByEmail: 'system@nazmulanammollah.dev',
        summary: 'Initial published version',
        snapshot: cloneSnapshot(raw.snapshot),
      },
    ],
  };
}

export const DEFAULT_CMS_NAV_ITEMS: CmsNavItem[] = [
  {
    "id": "nav_about",
    "labelEn": "About",
    "labelBn": "সম্পর্কে",
    "path": "/about",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_biography",
    "labelEn": "Biography",
    "labelBn": "বায়োগ্রাফি",
    "path": "/biography",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_services",
    "labelEn": "Services",
    "labelBn": "সেবাসমূহ",
    "path": "/services",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_portfolio",
    "labelEn": "Portfolio",
    "labelBn": "পোর্টফোলিও",
    "path": "/portfolio",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_videos",
    "labelEn": "Videos",
    "labelBn": "ভিডিও",
    "path": "/videos",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_store",
    "labelEn": "Store",
    "labelBn": "স্টোর",
    "path": "/store",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_blog",
    "labelEn": "Journal",
    "labelBn": "ব্লগ",
    "path": "/blog",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_skills",
    "labelEn": "Skills",
    "labelBn": "দক্ষতা",
    "path": "/skills",
    "visible": true,
    "showInNavbar": false,
    "showInFooter": true
  },
  {
    "id": "nav_faq",
    "labelEn": "FAQ",
    "labelBn": "জিজ্ঞাসা",
    "path": "/faq",
    "visible": true,
    "showInNavbar": false,
    "showInFooter": true
  },
  {
    "id": "nav_contact",
    "labelEn": "Contact",
    "labelBn": "যোগাযোগ",
    "path": "/contact",
    "visible": true,
    "showInNavbar": true,
    "showInFooter": true
  },
  {
    "id": "nav_privacy",
    "labelEn": "Privacy Policy",
    "labelBn": "গোপনীয়তা নীতি",
    "path": "/privacy-policy",
    "visible": true,
    "showInNavbar": false,
    "showInFooter": true
  },
  {
    "id": "nav_terms",
    "labelEn": "Terms & Conditions",
    "labelBn": "শর্তাবলী",
    "path": "/terms",
    "visible": true,
    "showInNavbar": false,
    "showInFooter": true
  }
];

export const CORE_CMS_PAGE_IDS = new Set<string>(["home","about","biography","portfolio","projects","services","blog","blog-posts","videos","store","skills","contact","faq","privacy-policy","terms","header","navigation","footer"]);

const RAW_DEFAULT_CMS_PAGES: RawDefaultPage[] = [
  {
    "id": "home",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Software Architecture, Mobile Hardware Servicing, China Spare Parts Import, and Quran & Science Essays.",
      "subtitleBn": "সফটওয়্যার আর্কিটেকচার, মোবাইল হার্ডওয়্যার সার্ভিসিং, চায়না পার্টস আমদানি এবং কুরআন ও বিজ্ঞান বিষয়ক প্রবন্ধ।",
      "descriptionEn": "Official digital flagship of Nazmul Anam Mollah — combining web systems engineering, hands-on smartphone diagnostics, direct Shenzhen parts sourcing, and analytical writing.",
      "descriptionBn": "নাজমুল আনাম মোল্লার অফিসিয়াল ডিজিটাল প্ল্যাটফর্ম — যেখানে সফটওয়্যার ইঞ্জিনিয়ারিং, স্মার্টফোন মেরামত, চায়না পার্টস আমদানি এবং বিশ্লেষণাত্মক প্রবন্ধ একত্রিত হয়েছে।",
      "badgeEn": "Flagship Platform",
      "badgeBn": "মূল প্ল্যাটফর্ম",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "Explore Portfolio",
      "primaryButtonLabelBn": "পোর্টফোলিও দেখুন",
      "primaryButtonLink": "/portfolio",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Nazmul Anam Mollah | Software Architect, Mobile Technician & Islamic Writer",
      "seoDescription": "Official platform of Nazmul Anam Mollah covering UI/UX engineering, smartphone repair lab, direct China mobile back shells & parts import, and Quran & Science writing.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Nazmul Anam Mollah — Engineering, Mobile Lab & Thought Leadership"
      ],
      "sections": [
        {
          "id": "sec_home_focus",
          "visible": true,
          "headingEn": "Integrated Digital Craft & Hardware Precision",
          "headingBn": "ডিজিটাল প্রযুক্তি ও হার্ডওয়্যার দক্ষতার সমন্বয়",
          "subheadingEn": "Core Practice Pillars",
          "subheadingBn": "কাজের মূল ক্ষেত্র",
          "bodyEn": "Every project combines clean architectural execution with practical reliability—whether launching web applications, diagnosing smartphone motherboards, importing genuine spare parts from China, or writing long-form essays bridging revelation and science.",
          "bodyBn": "প্রতিটি প্রজেক্টে যুক্ত থাকে পরিচ্ছন্ন আর্কিটেকচার ও বাস্তব নির্ভরযোগ্যতা—ওয়েব অ্যাপ্লিকেশন তৈরি, স্মার্টফোন বোর্ড সার্ভিসিং, চীন থেকে জেনুইন পার্টস আমদানি কিংবা কুরআন ও বিজ্ঞান বিষয়ক প্রবন্ধ রচনা।",
          "buttonLabelEn": "Explore Our Services",
          "buttonLabelBn": "সেবাসমূহ দেখুন",
          "buttonLink": "/services",
          "spacing": "standard",
          "layout": "stack"
        }
      ],
      "slug": "/",
      "titleEn": "Nazmul Anam Mollah — Engineering, Mobile Lab & Thought Leadership",
      "titleBn": "নাজমুল আনাম মোল্লা — টেকনোলজি, মোবাইল ল্যাব ও গবেষণামূলক লেখা"
    }
  },
  {
    "id": "about",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "A multidisciplinary studio uniting full-stack software engineering, smartphone diagnostics, direct China parts sourcing, and educational publishing.",
      "subtitleBn": "সফটওয়্যার ইঞ্জিনিয়ারিং, স্মার্টফোন ডায়াগনস্টিকস, চায়না পার্টস আমদানি এবং গবেষণামূলক প্রকাশনার একটি সমন্বিত প্ল্যাটফর্ম।",
      "descriptionEn": "Founded on clarity, technical honesty, and measurable craftsmanship, our work serves clients across digital product development, mobile repair engineering, and community knowledge sharing.",
      "descriptionBn": "স্বচ্ছতা, কারিগরি দক্ষতা ও গুণগত মানের ওপর ভিত্তি করে গড়ে ওঠা আমাদের এই উদ্যোগ ডিজিটাল প্রোডাক্ট, মোবাইল সার্ভিসিং এবং জ্ঞান চর্চায় সেবা প্রদান করে।",
      "badgeEn": "About",
      "badgeBn": "পরিচিতি",
      "heroImageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
      "heroImageAlt": "Nazmul Anam Mollah engineering and mobile repair workspace",
      "heroImageCaptionEn": "Precision diagnostics, engineering craft, and transparent client advisory.",
      "heroImageCaptionBn": "নির্ভুল ডায়াগনস্টিকস, প্রযুক্তিগত দক্ষতা ও নির্ভরযোগ্য সেবা।",
      "primaryButtonLabelEn": "Read Full Biography",
      "primaryButtonLabelBn": "সম্পূর্ণ বায়োগ্রাফি পড়ুন",
      "primaryButtonLink": "/biography",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "About Nazmul Anam Mollah & Practice Mission | Nazmul Anam Mollah",
      "seoDescription": "Founded on clarity, technical honesty, and measurable craftsmanship, our work serves clients across digital product development, mobile repair engineering, and community knowledge sharing.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "About Nazmul Anam Mollah & Practice Mission"
      ],
      "sections": [
        {
          "id": "sec_about_story",
          "visible": true,
          "headingEn": "Engineering With Purpose & Accountability",
          "headingBn": "উদ্দেশ্যমূলক ইঞ্জিনিয়ারিং ও জবাবদিহিতা",
          "subheadingEn": "How We Work",
          "subheadingBn": "কাজের পদ্ধতি",
          "bodyEn": "From custom web architecture and responsive UI systems to component-level mobile repair and direct Shenzhen spare parts logistics, every engagement prioritizes durability, clear documentation, and long-term trust.",
          "bodyBn": "কাস্টম ওয়েব আর্কিটেকচার ও রেসপন্সিভ UI সিস্টেম থেকে শুরু করে মোবাইল ফোনের মাদারবোর্ড সার্ভিসিং ও সরাসরি শেনজেন থেকে পার্টস আমদানি—প্রতিটি ধাপে স্থায়িত্ব ও বিশ্বাসযোগ্যতা বজায় রাখা হয়।",
          "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
          "imageAlt": "Direct China sourced mobile spare parts and housings",
          "imageCaptionEn": "Verified supplier sourcing from Shenzhen & Guangzhou",
          "imageCaptionBn": "শেনজেন ও গুয়াংজু থেকে যাচাইকৃত সাপ্লায়ার সোর্সিং",
          "buttonLabelEn": "Start a Conversation",
          "buttonLabelBn": "যোগাযোগ করুন",
          "buttonLink": "/contact",
          "spacing": "standard",
          "layout": "split-right"
        },
        {
          "id": "sec_about_values",
          "visible": true,
          "headingEn": "Three Guiding Commitments",
          "headingBn": "আমাদের তিনটি মূল অঙ্গীকার",
          "subheadingEn": "Core Principles",
          "subheadingBn": "নীতি ও মানদণ্ড",
          "bodyEn": "1. Genuine Parts & Transparent Diagnostics — Never compromising hardware safety.\n2. Clean, Accessible Web Systems — Built to WCAG AA contrast and modern speed.\n3. Evidence-Based Writing — Thoughtful commentary on Islam, science, and engineering.",
          "bodyBn": "১. আসল পার্টস ও স্বচ্ছ ডায়াগনস্টিকস — হার্ডওয়্যারের নিরাপত্তায় কোনো আপস নয়।\n২. পরিচ্ছন্ন ও অ্যাক্সেসিবল ওয়েব সিস্টেম — দ্রুত ও আধুনিক ব্যবহারযোগ্যতা।\n৩. তথ্যসমৃদ্ধ লেখালেখি — ইসলাম, বিজ্ঞান ও প্রযুক্তি নিয়ে সুচিন্তিত প্রবন্ধ।",
          "spacing": "standard",
          "layout": "stack"
        }
      ],
      "slug": "/about",
      "titleEn": "About Nazmul Anam Mollah & Practice Mission",
      "titleBn": "নাজমুল আনাম মোল্লা সম্পর্কে ও আমাদের লক্ষ্য"
    }
  },
  {
    "id": "biography",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Creative Technologist, Software Architect, Mobile Phone Hardware & Software Technician, China Parts Importer, and Author.",
      "subtitleBn": "ক্রিয়েটিভ টেকনোলজিস্ট, সফটওয়্যার আর্কিটেক্ট, মোবাইল হার্ডওয়্যার ও সফটওয়্যার টেকনিশিয়ান, চায়না পার্টস আমদানিকারক ও লেখক।",
      "descriptionEn": "Personal & professional biography detailing career journey, academic milestones, smartphone diagnostics practice, and analytical writing.",
      "descriptionBn": "পেশাগত অভিজ্ঞতা, শিক্ষাজীবন, মোবাইল সার্ভিসিং দক্ষতা এবং গবেষণামূলক লেখালেখির বিস্তারিত পরিচিতি।",
      "badgeEn": "Biography",
      "badgeBn": "বায়োগ্রাফি",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "View Portfolio",
      "primaryButtonLabelBn": "পোর্টফোলিও দেখুন",
      "primaryButtonLink": "/portfolio",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Nazmul Anam Mollah | Nazmul Anam Mollah",
      "seoDescription": "Personal & professional biography detailing career journey, academic milestones, smartphone diagnostics practice, and analytical writing.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Nazmul Anam Mollah"
      ],
      "sections": [],
      "slug": "/biography",
      "titleEn": "Nazmul Anam Mollah",
      "titleBn": "নাজমুল আনাম মোল্লা"
    }
  },
  {
    "id": "portfolio",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Explore work spanning UI/UX architecture, full-stack web engineering, graphic design, and enterprise digital solutions.",
      "subtitleBn": "UI/UX আর্কিটেকচার, ফুল-স্ট্যাক ওয়েব ইঞ্জিনিয়ারিং, গ্রাফিক ডিজাইন এবং এন্টারপ্রাইজ ডিজিটাল সলিউশনের কাজ দেখুন।",
      "descriptionEn": "Curated case studies demonstrating design precision, responsive engineering, and measurable client outcomes.",
      "descriptionBn": "পরিমিত ডিজাইন, আধুনিক ওয়েব ইঞ্জিনিয়ারিং এবং বাস্তব ফলাফলসমৃদ্ধ নির্বাচিত প্রজেক্টসমূহ।",
      "badgeEn": "Portfolio",
      "badgeBn": "পোর্টফোলিও",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Digital Products, Design Systems & Brand Craft | Nazmul Anam Mollah",
      "seoDescription": "Curated case studies demonstrating design precision, responsive engineering, and measurable client outcomes.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Digital Products, Design Systems & Brand Craft"
      ],
      "sections": [],
      "slug": "/portfolio",
      "titleEn": "Digital Products, Design Systems & Brand Craft",
      "titleBn": "ডিজিটাল প্রোডাক্ট, ডিজাইন সিস্টেম ও ব্র্যান্ড কাজ"
    }
  },
  {
    "id": "projects",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Featured technical builds, design architectures, and deployed production platforms.",
      "subtitleBn": "নির্বাচিত টেকনিক্যাল প্রজেক্ট, ডিজাইন আর্কিটেকচার ও প্রোডাকশন প্ল্যাটফর্ম।",
      "descriptionEn": "Inspect architecture breakdowns, technology stacks, and live deployments across our portfolio.",
      "descriptionBn": "প্রতিটি প্রজেক্টের প্রযুক্তিগত কাঠামো ও লাইভ আউটপুট দেখুন।",
      "badgeEn": "Projects Showcase",
      "badgeBn": "প্রজেক্ট প্রদর্শনী",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "Request Custom Project",
      "primaryButtonLabelBn": "প্রজেক্টের জন্য যোগাযোগ",
      "primaryButtonLink": "/contact",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Engineering & Product Case Studies | Nazmul Anam Mollah",
      "seoDescription": "Inspect architecture breakdowns, technology stacks, and live deployments across our portfolio.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Engineering & Product Case Studies"
      ],
      "sections": [],
      "slug": "/projects",
      "titleEn": "Engineering & Product Case Studies",
      "titleBn": "ইঞ্জিনিয়ারিং ও প্রোডাক্ট কেস স্টাডি"
    }
  },
  {
    "id": "services",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "End-to-end digital product creation paired with expert smartphone servicing and verified China parts logistics.",
      "subtitleBn": "আধুনিক ওয়েব ও ডিজিটাল প্রোডাক্ট ডেভেলপমেন্টের পাশাপাশি প্রফেশনাল মোবাইল সার্ভিসিং ও চায়না পার্টস সাপ্লাই।",
      "descriptionEn": "Choose from full-stack web applications, UI/UX design systems, board-level smartphone repair, or wholesale China mobile parts procurement.",
      "descriptionBn": "ওয়েব অ্যাপ্লিকেশন, UI/UX ডিজাইন, স্মার্টফোন হার্ডওয়্যার ও সফটওয়্যার সার্ভিসিং কিংবা পাইকারি চায়না পার্টস আমদানি সেবা নিন।",
      "badgeEn": "Services",
      "badgeBn": "সেবাসমূহ",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "Request a Quote",
      "primaryButtonLabelBn": "কোটেশন বা পরামর্শ নিন",
      "primaryButtonLink": "/contact",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Specialized Engineering, Mobile Lab & Sourcing Services | Nazmul Anam Mollah",
      "seoDescription": "Choose from full-stack web applications, UI/UX design systems, board-level smartphone repair, or wholesale China mobile parts procurement.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Specialized Engineering, Mobile Lab & Sourcing Services"
      ],
      "sections": [
        {
          "id": "sec_svc_web",
          "visible": true,
          "headingEn": "Full-Stack Web Platforms & UI/UX Architecture",
          "headingBn": "ফুল-স্ট্যাক ওয়েব প্ল্যাটফর্ম ও UI/UX আর্কিটেকচার",
          "subheadingEn": "01 · Digital Engineering",
          "subheadingBn": "০১ · ডিজিটাল ইঞ্জিনিয়ারিং",
          "bodyEn": "Custom TypeScript web applications, corporate brand flagships, CMS dashboards, bilingual experiences, and technical SEO optimization built for speed and reliability.",
          "bodyBn": "কাস্টম টাইপস্ক্রিপ্ট ওয়েব অ্যাপ, ব্র্যান্ড ওয়েবসাইট, CMS ড্যাশবোর্ড, দ্বিভাষিক সিস্টেম এবং উচ্চগতির SEO অপ্টিমাইজড ওয়েব প্ল্যাটফর্ম।",
          "buttonLabelEn": "View Case Studies",
          "buttonLabelBn": "প্রজেক্ট দেখুন",
          "buttonLink": "/portfolio",
          "spacing": "standard",
          "layout": "stack"
        },
        {
          "id": "sec_svc_mobile",
          "visible": true,
          "headingEn": "Smartphone Hardware Repair & Software Diagnostics",
          "headingBn": "স্মার্টফোন হার্ডওয়্যার মেরামত ও সফটওয়্যার সার্ভিসিং",
          "subheadingEn": "02 · Mobile Lab",
          "subheadingBn": "০২ · মোবাইল ল্যাব",
          "bodyEn": "Micro-soldering, display and charging IC diagnostics, firmware flashing, OS recovery, bootloader servicing, and component-level smartphone troubleshooting.",
          "bodyBn": "মাইক্রো-সোল্ডারিং, ডিসপ্লে ও চার্জিং আইসি মেরামত, ফার্মওয়্যার ফ্ল্যাশিং, OS রিকভারি এবং জটিল স্মার্টফোন সমস্যার সমাধান।",
          "imageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
          "imageAlt": "Smartphone diagnostic and repair workstation",
          "spacing": "standard",
          "layout": "split-left"
        },
        {
          "id": "sec_svc_import",
          "visible": true,
          "headingEn": "Direct China Mobile Back Shells & Spare Parts Import",
          "headingBn": "চীন থেকে সরাসরি মোবাইল ব্যাকশেল ও স্পেয়ার পার্টস আমদানি",
          "subheadingEn": "03 · Wholesale Sourcing",
          "subheadingBn": "০৩ · পাইকারি সোর্সিং",
          "bodyEn": "Direct Shenzhen and Guangzhou factory procurement for OEM-grade mobile back shells, rear glass housings, mid-frames, OLED/LCD assemblies, batteries, and charging flexes.",
          "bodyBn": "শেনজেন ও গুয়াংজু ফ্যাক্টরি থেকে সরাসরি অরিজিনাল-গ্রেড ব্যাকশেল, রিয়ার গ্লাস, মিড-ফ্রেম, OLED/LCD ডিসপ্লে, ব্যাটারি এবং চার্জিং ফ্লেক্স সরবরাহ।",
          "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
          "imageAlt": "Mobile back shells and OEM spare parts",
          "buttonLabelEn": "Visit Storefront Directory",
          "buttonLabelBn": "স্টোর ডিরেক্টরি দেখুন",
          "buttonLink": "/store",
          "spacing": "standard",
          "layout": "split-right"
        }
      ],
      "slug": "/services",
      "titleEn": "Specialized Engineering, Mobile Lab & Sourcing Services",
      "titleBn": "বিশেষায়িত সফটওয়্যার, মোবাইল ল্যাব ও সোর্সিং সেবাসমূহ"
    }
  },
  {
    "id": "blog",
    "category": "content",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Long-form writing on Quran and modern science, Islamic perspectives, smartphone hardware and software engineering, China parts sourcing, and technical SEO.",
      "subtitleBn": "কুরআন ও আধুনিক বিজ্ঞান, ইসলামিক জীবনদর্শন, মোবাইল হার্ডওয়্যার ও সফটওয়্যার সার্ভিসিং, চায়না পার্টস আমদানি এবং ডিজিটাল টেকনোলজি বিষয়ক বিস্তারিত লেখা।",
      "descriptionEn": "Search-indexed bilingual articles authored by Nazmul Anam Mollah.",
      "descriptionBn": "নাজমুল আনাম মোল্লার লেখা গবেষণামূলক ও প্রযুক্তি বিষয়ক দ্বিভাষিক প্রবন্ধসমূহ।",
      "badgeEn": "Editorial Journal",
      "badgeBn": "এডিটোরিয়াল ব্লগ",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Essays, Islamic Reflections & Technical Guides | Nazmul Anam Mollah",
      "seoDescription": "Search-indexed bilingual articles authored by Nazmul Anam Mollah.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Essays, Islamic Reflections & Technical Guides"
      ],
      "sections": [],
      "slug": "/blog",
      "titleEn": "Essays, Islamic Reflections & Technical Guides",
      "titleBn": "প্রবন্ধ, ইসলামিক গবেষণা ও টেকনোলজি গাইড"
    }
  },
  {
    "id": "blog-posts",
    "category": "content",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Browse categorized essays across Quran & Science, Mobile Repair Engineering, and Digital Systems.",
      "subtitleBn": "কুরআন ও বিজ্ঞান, মোবাইল ইঞ্জিনিয়ারিং এবং ডিজিটাল সিস্টেম বিভাগের সকল প্রকাশিত লেখা দেখুন।",
      "descriptionEn": "Complete archive of published articles and tutorials.",
      "descriptionBn": "সকল প্রকাশিত আর্টিকেল ও টিউটোরিয়ালের সম্পূর্ণ তালিকা।",
      "badgeEn": "Blog Posts Archive",
      "badgeBn": "ব্লগ আর্টিকেল আর্কাইভ",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "Browse Journal Filters",
      "primaryButtonLabelBn": "ব্লগ ফিল্টার দেখুন",
      "primaryButtonLink": "/blog",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "All Published Articles & Research Series | Nazmul Anam Mollah",
      "seoDescription": "Complete archive of published articles and tutorials.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "All Published Articles & Research Series"
      ],
      "sections": [],
      "slug": "/blog-posts",
      "titleEn": "All Published Articles & Research Series",
      "titleBn": "প্রকাশিত সকল প্রবন্ধ ও গবেষণা সিরিজ"
    }
  },
  {
    "id": "videos",
    "category": "content",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Smartphone diagnostics, hardware & software servicing demos, and technology tutorials.",
      "subtitleBn": "স্মার্টফোন ডায়াগনস্টিকস, হার্ডওয়্যার ও সফটওয়্যার সার্ভিসিং এবং টেকনোলজি গাইড।",
      "descriptionEn": "Watch video tutorials and live uploads from @anamztechzone.",
      "descriptionBn": "@anamztechzone চ্যানেলের সর্বশেষ ভিডিও এবং টিউটোরিয়াল দেখুন।",
      "badgeEn": "YouTube Channel · @anamztechzone",
      "badgeBn": "ইউটিউব চ্যানেল · @anamztechzone",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Video Channel & Technical Walkthroughs | Nazmul Anam Mollah",
      "seoDescription": "Watch video tutorials and live uploads from @anamztechzone.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Video Channel & Technical Walkthroughs"
      ],
      "sections": [],
      "slug": "/videos",
      "titleEn": "Video Channel & Technical Walkthroughs",
      "titleBn": "ভিডিও চ্যানেল ও টেকনিক্যাল টিউটোরিয়াল"
    }
  },
  {
    "id": "store",
    "category": "content",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Direct China-imported mobile back shells, displays, spare parts, and trusted partner storefronts.",
      "subtitleBn": "চীন থেকে সরাসরি আমদানিকৃত মোবাইল ব্যাকশেল, ডিসপ্লে ও স্পেয়ার পার্টস এবং আমাদের অনুমোদিত অনলাইন স্টোরসমূহ।",
      "descriptionEn": "Discover official online stores and technician-grade China mobile parts sourcing.",
      "descriptionBn": "অফিশিয়াল অনলাইন স্টোর ও টেকনিশিয়ান গ্রেড মোবাইল পার্টস সোর্সিং।",
      "badgeEn": "E-Commerce · Connected Storefronts",
      "badgeBn": "ই-কমার্স · অনুমোদিত স্টোর",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Official Storefronts & China Spare Parts Import | Nazmul Anam Mollah",
      "seoDescription": "Discover official online stores and technician-grade China mobile parts sourcing.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Official Storefronts & China Spare Parts Import"
      ],
      "sections": [],
      "slug": "/store",
      "titleEn": "Official Storefronts & China Spare Parts Import",
      "titleBn": "আমাদের স্টোর ও চায়না পার্টস ইমপোর্ট"
    }
  },
  {
    "id": "skills",
    "category": "content",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Core competencies across UI/UX design, full-stack development, smartphone hardware repair, and digital brand strategy.",
      "subtitleBn": "UI/UX ডিজাইন, ফুল-স্ট্যাক ডেভেলপমেন্ট, স্মার্টফোন হার্ডওয়্যার মেরামত এবং ডিজিটাল ব্র্যান্ড কৌশলে দক্ষতা।",
      "descriptionEn": "Verified proficiency matrix across technical and creative disciplines.",
      "descriptionBn": "কারিগরি ও সৃজনশীল দক্ষতার বিস্তারিত তালিকা।",
      "badgeEn": "Capabilities",
      "badgeBn": "দক্ষতা",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Design, Engineering & Strategic Depth | Nazmul Anam Mollah",
      "seoDescription": "Verified proficiency matrix across technical and creative disciplines.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Design, Engineering & Strategic Depth"
      ],
      "sections": [],
      "slug": "/skills",
      "titleEn": "Design, Engineering & Strategic Depth",
      "titleBn": "ডিজাইন, ইঞ্জিনিয়ারিং ও কৌশলগত দক্ষতা"
    }
  },
  {
    "id": "contact",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Reach out for mobile phone servicing, China parts wholesale sourcing, UI/UX product design, full-stack web architecture, or technical consulting.",
      "subtitleBn": "মোবাইল সার্ভিসিং, চায়না পার্টস পাইকারি আমদানি, UI/UX ও ওয়েব ডেভেলপমেন্ট অথবা টেকনিক্যাল পরামর্শের জন্য যোগাযোগ করুন।",
      "descriptionEn": "Direct email, phone, WhatsApp, Tawk.to live chat, and project inquiry submission form.",
      "descriptionBn": "সরাসরি ইমেইল, ফোন, হোয়াটসঅ্যাপ, Tawk.to লাইভ চ্যাট এবং প্রজেক্ট অনুসন্ধান ফর্ম।",
      "badgeEn": "Contact · Direct Inquiry",
      "badgeBn": "যোগাযোগ · সরাসরি পরামর্শ",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Let’s Architect Something Remarkable | Nazmul Anam Mollah",
      "seoDescription": "Direct email, phone, WhatsApp, Tawk.to live chat, and project inquiry submission form.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Let’s Architect Something Remarkable"
      ],
      "sections": [],
      "slug": "/contact",
      "titleEn": "Let’s Architect Something Remarkable",
      "titleBn": "চলুন একসাথে অসাধারণ কিছু গড়ে তুলি"
    }
  },
  {
    "id": "faq",
    "category": "core",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Clear answers regarding software projects, smartphone servicing turnaround, wholesale China spare parts orders, and editorial inquiries.",
      "subtitleBn": "সফটওয়্যার প্রজেক্ট, মোবাইল সার্ভিসিং সময়সীমা, পাইকারি চায়না পার্টস অর্ডার এবং ব্লগ সংক্রান্ত সাধারণ প্রশ্নের উত্তর।",
      "descriptionEn": "Everything clients and technicians ask before starting a project or wholesale order.",
      "descriptionBn": "প্রজেক্ট বা পাইকারি অর্ডার শুরুর আগে গ্রাহকদের সচরাচর প্রশ্নের উত্তর।",
      "badgeEn": "FAQ",
      "badgeBn": "সচরাচর জিজ্ঞাসা",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "Ask a Custom Question",
      "primaryButtonLabelBn": "নতুন প্রশ্ন করুন",
      "primaryButtonLink": "/contact",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Frequently Asked Questions | Nazmul Anam Mollah",
      "seoDescription": "Everything clients and technicians ask before starting a project or wholesale order.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Frequently Asked Questions"
      ],
      "sections": [
        {
          "id": "sec_faq_1",
          "visible": true,
          "headingEn": "How can I order wholesale China mobile back shells or spare parts?",
          "headingBn": "চীন থেকে আমদানিকৃত মোবাইল ব্যাকশেল ও পার্টস কীভাবে পাইকারি অর্ডার করবেন?",
          "subheadingEn": "Parts & Logistics",
          "subheadingBn": "পার্টস ও সরবরাহ",
          "bodyEn": "Send your required smartphone models, part grades, and estimated quantities via the Contact page or WhatsApp. We inspect supplier batches directly from Shenzhen and provide transparent pricing and delivery timelines.",
          "bodyBn": "যোগাযোগ পেজ বা হোয়াটসঅ্যাপে আপনার প্রয়োজনীয় মডেলের নাম, পার্টসের ধরন ও পরিমাণ জানান। শেনজেন থেকে সরাসরি মান যাচাইকৃত ব্যাচের মূল্য ও ডেলিভারি সময় জানিয়ে দেওয়া হয়।",
          "spacing": "compact",
          "layout": "stack"
        },
        {
          "id": "sec_faq_2",
          "visible": true,
          "headingEn": "Do you accept custom web development & UI/UX design projects?",
          "headingBn": "আপনি কি কাস্টম ওয়েব ডেভেলপমেন্ট ও UI/UX ডিজাইন প্রজেক্ট গ্রহণ করেন?",
          "subheadingEn": "Digital Services",
          "subheadingBn": "ডিজিটাল সেবা",
          "bodyEn": "Yes. We architect fast, responsive, bilingual web platforms, corporate portfolios, and custom admin dashboards with integrated SEO and secure authentication.",
          "bodyBn": "হ্যাঁ। আমরা দ্রুতগতির, রেসপন্সিভ, দ্বিভাষিক ওয়েব প্ল্যাটফর্ম, কর্পোরেট পোর্টফোলিও এবং SEO-সমৃদ্ধ কাস্টম অ্যাডমিন ড্যাশবোর্ড তৈরি করি।",
          "spacing": "compact",
          "layout": "stack"
        },
        {
          "id": "sec_faq_3",
          "visible": true,
          "headingEn": "How are mobile hardware and software repair jobs handled?",
          "headingBn": "মোবাইল হার্ডওয়্যার ও সফটওয়্যার সার্ভিসিং কীভাবে করা হয়?",
          "subheadingEn": "Mobile Lab",
          "subheadingBn": "মোবাইল ল্যাব",
          "bodyEn": "Every device undergoes structured diagnostics before any component replacement or firmware recovery. Customers receive clear condition notes, genuine part options, and warranty terms upfront.",
          "bodyBn": "যেকোনো পার্টস পরিবর্তন বা ফার্মওয়্যার ফ্ল্যাশিংয়ের আগে ডিভাইসটি পূর্ণাঙ্গ ডায়াগনস্টিকস করা হয় এবং গ্রাহককে স্পষ্ট অবস্থা ও ওয়ারেন্টি তথ্য জানানো হয়।",
          "spacing": "compact",
          "layout": "stack"
        }
      ],
      "slug": "/faq",
      "titleEn": "Frequently Asked Questions",
      "titleBn": "সচরাচর জিজ্ঞাসিত প্রশ্নাবলী"
    }
  },
  {
    "id": "privacy-policy",
    "category": "legal",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "How personal data, inquiry submissions, and reader accounts are collected, secured, and respected on this platform.",
      "subtitleBn": "এই প্ল্যাটফর্মে ব্যবহারকারীর তথ্য, যোগাযোগের বার্তা এবং অ্যাকাউন্ট ডেটা কীভাবে সংগ্রহ ও সুরক্ষিত রাখা হয়।",
      "descriptionEn": "Transparent privacy standards governing contact inquiries, user profiles, comments, and site analytics.",
      "descriptionBn": "যোগাযোগ ফর্ম, ব্যবহারকারীর প্রোফাইল, মন্তব্য এবং অ্যানালিটিক্স সংক্রান্ত গোপনীয়তা নীতিমালা।",
      "badgeEn": "Legal · Privacy",
      "badgeBn": "আইনি তথ্য · গোপনীয়তা",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Privacy Policy | Nazmul Anam Mollah",
      "seoDescription": "Transparent privacy standards governing contact inquiries, user profiles, comments, and site analytics.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Privacy Policy"
      ],
      "sections": [
        {
          "id": "sec_priv_collect",
          "visible": true,
          "headingEn": "1. Information We Collect",
          "headingBn": "১. আমরা যে তথ্য সংগ্রহ করি",
          "bodyEn": "When you submit a contact inquiry, subscribe to our editorial newsletter, or register an account, we collect only the name, email address, and message content you explicitly provide. Passwords are hashed using bcrypt and never stored in plaintext.",
          "bodyBn": "আপনি যখন যোগাযোগ ফর্ম পূরণ করেন, নিউজলেটারে সাবস্ক্রাইব করেন বা অ্যাকাউন্ট তৈরি করেন, তখন কেবল আপনার প্রদত্ত নাম, ইমেইল এবং বার্তা সংরক্ষণ করা হয়। পাসওয়ার্ড সর্বদা এনক্রিপ্টেড (bcrypt) অবস্থায় সুরক্ষিত থাকে।",
          "spacing": "compact",
          "layout": "stack"
        },
        {
          "id": "sec_priv_use",
          "visible": true,
          "headingEn": "2. How Your Data Is Used & Protected",
          "headingBn": "২. তথ্যের ব্যবহার ও নিরাপত্তা",
          "bodyEn": "Submitted inquiries are used strictly to respond to your service or project request. We never sell, rent, or trade visitor email addresses to third-party brokers. Admin actions and CMS mutations are protected by role-verified authentication.",
          "bodyBn": "আপনার প্রদত্ত তথ্য কেবল আপনার অনুরোধের উত্তর দেওয়া ও সেবা প্রদানের জন্য ব্যবহৃত হয়। আমরা কখনোই কোনো তৃতীয় পক্ষের কাছে ব্যবহারকারীর তথ্য বিক্রি বা শেয়ার করি না।",
          "spacing": "compact",
          "layout": "stack"
        },
        {
          "id": "sec_priv_contact",
          "visible": true,
          "headingEn": "3. Data Removal & Contact",
          "headingBn": "৩. তথ্য সংশোধন বা মুছে ফেলার অনুরোধ",
          "bodyEn": "You may request deletion of your account, submitted comments, or stored contact inquiries at any time by emailing our official contact address listed on the Contact page.",
          "bodyBn": "আপনি যেকোনো সময় যোগাযোগ পেজে প্রদত্ত অফিসিয়াল ইমেইলে বার্তা পাঠিয়ে আপনার অ্যাকাউন্ট বা সংরক্ষিত তথ্য মুছে ফেলার অনুরোধ করতে পারেন।",
          "buttonLabelEn": "Go to Contact Page",
          "buttonLabelBn": "যোগাযোগ পেজে যান",
          "buttonLink": "/contact",
          "spacing": "compact",
          "layout": "stack"
        }
      ],
      "slug": "/privacy-policy",
      "titleEn": "Privacy Policy",
      "titleBn": "গোপনীয়তা নীতি (Privacy Policy)"
    }
  },
  {
    "id": "terms",
    "category": "legal",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Guidelines governing usage of website content, technical advisory, hardware servicing estimates, and parts orders.",
      "subtitleBn": "ওয়েবসাইটের কনটেন্ট ব্যবহার, কারিগরি পরামর্শ, মোবাইল সার্ভিসিং এবং পার্টস অর্ডার সংক্রান্ত শর্তাবলী।",
      "descriptionEn": "Official terms of use for Nazmul Anam Mollah website, digital services, and spare parts inquiries.",
      "descriptionBn": "নাজমুল আনাম মোল্লার ওয়েবসাইট, ডিজিটাল সেবা ও পার্টস অনুসন্ধান সংক্রান্ত শর্তাবলী।",
      "badgeEn": "Legal · Terms",
      "badgeBn": "আইনি তথ্য · শর্তাবলী",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Terms & Conditions | Nazmul Anam Mollah",
      "seoDescription": "Official terms of use for Nazmul Anam Mollah website, digital services, and spare parts inquiries.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Terms & Conditions"
      ],
      "sections": [
        {
          "id": "sec_terms_ip",
          "visible": true,
          "headingEn": "1. Editorial & Intellectual Property",
          "headingBn": "১. কনটেন্ট ও মেধাস্বত্ব",
          "bodyEn": "All original articles, case studies, graphics, and software architecture notes published on this website belong to Nazmul Anam Mollah unless attributed otherwise. You may share links with proper attribution.",
          "bodyBn": "এই ওয়েবসাইটে প্রকাশিত সকল মৌলিক প্রবন্ধ, কেস স্টাডি এবং ডিজাইনের স্বত্ব নাজমুল আনাম মোল্লার সংরক্ষিত। সঠিক সূত্র উল্লেখ করে লিংক শেয়ার করা যাবে।",
          "spacing": "compact",
          "layout": "stack"
        },
        {
          "id": "sec_terms_services",
          "visible": true,
          "headingEn": "2. Technical Services & Spare Parts Quotations",
          "headingBn": "২. টেকনিক্যাল সার্ভিস ও পার্টস কোটেশন",
          "bodyEn": "All custom project scopes, repair turnaround timelines, and wholesale China spare parts quotations are confirmed in writing prior to work commencement or shipment dispatch.",
          "bodyBn": "যেকোনো কাস্টম প্রজেক্ট, মোবাইল মেরামতের সময়সীমা এবং পাইকারি পার্টসের মূল্য কাজ বা শিপমেন্ট শুরুর পূর্বে লিখিতভাবে চূড়ান্ত করা হয়।",
          "spacing": "compact",
          "layout": "stack"
        }
      ],
      "slug": "/terms",
      "titleEn": "Terms & Conditions",
      "titleBn": "শর্তাবলী (Terms & Conditions)"
    }
  },
  {
    "id": "header",
    "category": "chrome",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Top Navigation Bar & Quick-Response Header",
      "subtitleBn": "শীর্ষ নেভিগেশন বার ও কুইক-রেসপন্স হেডার",
      "descriptionEn": "Controls the global header brand wordmark, primary guest CTA button label, and header visibility.",
      "descriptionBn": "ওয়েবসাইটের উপরের হেডারের ব্র্যান্ড নাম ও প্রাথমিক বাটন নিয়ন্ত্রণ করে।",
      "badgeEn": "Global Site Chrome",
      "badgeBn": "গ্লোবাল হেডার",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Nazmul Anam Mollah | Nazmul Anam Mollah",
      "seoDescription": "Controls the global header brand wordmark, primary guest CTA button label, and header visibility.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Nazmul Anam Mollah"
      ],
      "sections": [],
      "slug": "/__header",
      "titleEn": "Nazmul Anam Mollah",
      "titleBn": "নাজমুল আনাম মোল্লা",
      "headerCtaGuestLabelEn": "",
      "headerCtaGuestLabelBn": "",
      "headerCtaGuestLink": ""
    }
  },
  {
    "id": "navigation",
    "category": "chrome",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Manage top header links and footer navigation links across every route.",
      "subtitleBn": "হেডার ও ফুটারে প্রদর্শিত নেভিগেশন লিংকসমূহ যোগ, পরিবর্তন বা পুনর্বিন্যাস করুন।",
      "descriptionEn": "Drag/reorder, rename in English and Bengali, or toggle visibility for any navigation item.",
      "descriptionBn": "যেকোনো মেনু আইটেমের ইংরেজি ও বাংলা নাম, পাথ এবং দৃশ্যমানতা নিয়ন্ত্রণ করুন।",
      "badgeEn": "Global Menu",
      "badgeBn": "গ্লোবাল নেভিগেশন",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Website Navigation Menu | Nazmul Anam Mollah",
      "seoDescription": "Drag/reorder, rename in English and Bengali, or toggle visibility for any navigation item.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Website Navigation Menu"
      ],
      "sections": [],
      "slug": "/__navigation",
      "titleEn": "Website Navigation Menu",
      "titleBn": "ওয়েবসাইট নেভিগেশন মেনু",
      "navItems": [
        {
          "id": "nav_about",
          "labelEn": "About",
          "labelBn": "সম্পর্কে",
          "path": "/about",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_biography",
          "labelEn": "Biography",
          "labelBn": "বায়োগ্রাফি",
          "path": "/biography",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_services",
          "labelEn": "Services",
          "labelBn": "সেবাসমূহ",
          "path": "/services",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_portfolio",
          "labelEn": "Portfolio",
          "labelBn": "পোর্টফোলিও",
          "path": "/portfolio",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_videos",
          "labelEn": "Videos",
          "labelBn": "ভিডিও",
          "path": "/videos",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_store",
          "labelEn": "Store",
          "labelBn": "স্টোর",
          "path": "/store",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_blog",
          "labelEn": "Journal",
          "labelBn": "ব্লগ",
          "path": "/blog",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_skills",
          "labelEn": "Skills",
          "labelBn": "দক্ষতা",
          "path": "/skills",
          "visible": true,
          "showInNavbar": false,
          "showInFooter": true
        },
        {
          "id": "nav_faq",
          "labelEn": "FAQ",
          "labelBn": "জিজ্ঞাসা",
          "path": "/faq",
          "visible": true,
          "showInNavbar": false,
          "showInFooter": true
        },
        {
          "id": "nav_contact",
          "labelEn": "Contact",
          "labelBn": "যোগাযোগ",
          "path": "/contact",
          "visible": true,
          "showInNavbar": true,
          "showInFooter": true
        },
        {
          "id": "nav_privacy",
          "labelEn": "Privacy Policy",
          "labelBn": "গোপনীয়তা নীতি",
          "path": "/privacy-policy",
          "visible": true,
          "showInNavbar": false,
          "showInFooter": true
        },
        {
          "id": "nav_terms",
          "labelEn": "Terms & Conditions",
          "labelBn": "শর্তাবলী",
          "path": "/terms",
          "visible": true,
          "showInNavbar": false,
          "showInFooter": true
        }
      ]
    }
  },
  {
    "id": "footer",
    "category": "chrome",
    "isCore": true,
    "ts": "2026-01-01T00:00:00.000Z",
    "by": "System Default",
    "snapshot": {
      "subtitleEn": "Creative Technologist, Software Architect, Mobile Technician & China Parts Importer.",
      "subtitleBn": "ক্রিয়েটিভ টেকনোলজিস্ট, সফটওয়্যার আর্কিটেক্ট, মোবাইল টেকনিশিয়ান ও চায়না পার্টস আমদানিকারক।",
      "descriptionEn": "Receive essays on engineering systems, Quran & Science, cybersecurity, and new portfolio releases.",
      "descriptionBn": "কুরআন ও বিজ্ঞান, মোবাইল টেক এবং নতুন প্রজেক্ট আপডেট ইমেইলে পেতে সাবস্ক্রাইব করুন।",
      "badgeEn": "Global Site Chrome",
      "badgeBn": "গ্লোবাল ফুটার",
      "heroImageUrl": "",
      "heroImageAlt": "",
      "heroImageCaptionEn": "",
      "heroImageCaptionBn": "",
      "primaryButtonLabelEn": "",
      "primaryButtonLabelBn": "",
      "primaryButtonLink": "",
      "backgroundColor": "",
      "surfaceColor": "",
      "textColor": "",
      "spacing": "standard",
      "typographyScale": "modern",
      "containerWidth": "standard",
      "seoTitle": "Nazmul Anam Mollah | Nazmul Anam Mollah",
      "seoDescription": "Receive essays on engineering systems, Quran & Science, cybersecurity, and new portfolio releases.",
      "seoKeywords": [
        "Nazmul Anam Mollah",
        "Nazmul Anam Mollah"
      ],
      "sections": [],
      "slug": "/__footer",
      "titleEn": "Nazmul Anam Mollah",
      "titleBn": "নাজমুল আনাম মোল্লা",
      "footerNewsletterTitleEn": "Newsletter & Social Channels",
      "footerNewsletterTitleBn": "নিউজলেটার ও সোশ্যাল চ্যানেল",
      "footerNewsletterDescEn": "Receive essays on engineering systems, Quran & Science, cybersecurity, and new portfolio releases.",
      "footerNewsletterDescBn": "কুরআন ও বিজ্ঞান, মোবাইল টেক, এবং নতুন প্রজেক্ট আপডেট ইমেইলে পেতে সাবস্ক্রাইব করুন।",
      "footerCopyrightEn": "All rights reserved.",
      "footerCopyrightBn": "সর্বস্বত্ব সংরক্ষিত।"
    }
  }
];

export const DEFAULT_CMS_PAGES: CmsPageRecord[] = RAW_DEFAULT_CMS_PAGES.map(buildDefaultCmsPage);
