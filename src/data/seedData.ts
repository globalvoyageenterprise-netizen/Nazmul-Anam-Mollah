import type {
  BiographyConfig,
  BlogPostItem,
  BlogPostType,
  EcommerceConfig,
  HomepageConfig,
  MediaAssetItem,
  ProductItem,
  ProjectItem,
  SeoConfig,
  ServiceItem,
  SiteMainConfig,
  SkillItem,
  VideosConfig,
} from '../types';

export interface JournalTopicOption {
  categoryEn: string;
  categoryBn: string;
  postType: BlogPostType;
}

export const JOURNAL_TOPICS: JournalTopicOption[] = [
  {
    "categoryEn": "IT News",
    "categoryBn": "আইটি নিউজ",
    "postType": "news"
  },
  {
    "categoryEn": "Quran & Science",
    "categoryBn": "কোরআন ও বিজ্ঞান",
    "postType": "islamic"
  },
  {
    "categoryEn": "Islamic Life",
    "categoryBn": "ইসলামিক জীবন",
    "postType": "islamic"
  },
  {
    "categoryEn": "Mobile Hardware",
    "categoryBn": "মোবাইল হার্ডওয়্যার",
    "postType": "guide"
  },
  {
    "categoryEn": "Tech & Software",
    "categoryBn": "টেক ও সফটওয়্যার",
    "postType": "guide"
  },
  {
    "categoryEn": "Cybersecurity",
    "categoryBn": "সাইবারসিকিউরিটি",
    "postType": "news"
  },
  {
    "categoryEn": "Web Development",
    "categoryBn": "ওয়েব ডেভেলপমেন্ট",
    "postType": "guide"
  },
  {
    "categoryEn": "UI/UX Architecture",
    "categoryBn": "UI/UX ডিজাইন",
    "postType": "article"
  },
  {
    "categoryEn": "Graphics Design",
    "categoryBn": "গ্রাফিক্স ডিজাইন",
    "postType": "article"
  },
  {
    "categoryEn": "SEO & Digital Growth",
    "categoryBn": "SEO ও ডিজিটাল গ্রোথ",
    "postType": "guide"
  }
];

export const DEMO_PRODUCTS: ProductItem[] = [
  {
    "id": "demo_prod_web_starter",
    "title": "Custom Business Website & SEO Launch Package",
    "category": "Digital Services",
    "platformName": "Shopify Direct Store",
    "price": 299,
    "currency": "USD",
    "stockStatus": "In Stock",
    "summary": "Responsive bilingual website with technical SEO, contact forms, and CMS setup.",
    "description": "Turnkey business or personal brand website designed for fast Core Web Vitals, clean mobile UX, and Google Search visibility.",
    "imageUrl": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg",
    "buyUrl": "https://www.shopify.com/",
    "featured": true
  },
  {
    "id": "demo_prod_coding_bootcamp",
    "title": "1-on-1 Web & Mobile Development Mentorship Pass",
    "category": "Training & Courses",
    "platformName": "Shopify Direct Store",
    "price": 49,
    "currency": "USD",
    "stockStatus": "In Stock",
    "summary": "Live full-stack web and smartphone app coding sessions with hands-on projects.",
    "description": "Structured practical training covering HTML, CSS, JavaScript, React, APIs, and smartphone troubleshooting workflows.",
    "imageUrl": "/assets/brand/nazmul-anam-mollah-web-mobile-coding-training.jpeg",
    "buyUrl": "https://www.shopify.com/",
    "featured": true
  },
  {
    "id": "demo_prod_oled_backshell",
    "title": "Universal OEM Rear Glass Back Shell Kit (Demo)",
    "category": "Mobile Back Shells & Parts",
    "platformName": "Daraz Flagship Store",
    "price": 1650,
    "currency": "BDT",
    "stockStatus": "Limited Run",
    "summary": "Precision-cut rear glass housing pack with pre-installed factory adhesive.",
    "description": "Demo inventory record for technician-grade China-imported smartphone back shells and camera bezels.",
    "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
    "buyUrl": "https://www.daraz.com.bd/",
    "featured": false
  }
];

export const DEFAULT_THEME_BACKGROUNDS: Record<'modern-tech-blue' | 'midnight-dark' | 'luxury-gold' | 'new-year-special' | 'ramadan-special', string> = {
  "modern-tech-blue": "/src/assets/images/theme_bg_blue_1797103281441.jpg",
  "midnight-dark": "/src/assets/images/theme_bg_dark_1797103281324.jpg",
  "luxury-gold": "/src/assets/images/theme_bg_gold_1797103282840.jpg",
  "new-year-special": "/src/assets/images/theme_bg_pink_1797103282008.jpg",
  "ramadan-special": "/src/assets/images/theme_bg_dark_1797103281324.jpg"
};

export const DEFAULT_MAIN_CONFIG: SiteMainConfig = {
  "siteTitle": "Nazmul Anam Mollah",
  "tagline": "Professional Graphics Designer, Web Developer, Cybersecurity Enthusiast & Mobile Master",
  "taglineBn": "প্রফেশনাল গ্রাফিক্স ডিজাইনার, ওয়েব ডেভেলপার, সাইবারসিকিউরিটি অনুরাগী ও মোবাইল মাস্টার",
  "siteDescription": "Official personal brand, digital technology lab, portfolio, Islamic & tech blog, and mobile engineering hub of Nazmul Anam Mollah.",
  "siteDescriptionBn": "নাজমুল আনাম মোল্লার অফিশিয়াল পার্সোনাল ব্র্যান্ড, ডিজিটাল টেকনোলজি ল্যাব, পোর্টফোলিও, ইসলামিক ও টেক ব্লগ এবং মোবাইল ইঞ্জিনিয়ারিং প্ল্যাটফর্ম।",
  "logoText": "Nazmul Anam Mollah",
  "announcementText": "",
  "announcementEnabled": false,
  "contactEmail": "hello@nazmulanammollah.dev",
  "contactPhone": "+880 1700-000000",
  "whatsappNumber": "8801700000000",
  "location": "Dhaka · Remote Worldwide",
  "themeDefault": "light",
  "themeAccent": "luxury-gold",
  "themeAnimation": "auto",
  "themeAnimationEnabled": true,
  "themeAnimationIntensity": "medium",
  "themePrimaryColor": "",
  "themeSecondaryColor": "",
  "themeBgColor": "",
  "themeSurfaceColor": "",
  "themeTextColor": "",
  "themeButtonTextColor": "",
  "themeBackgrounds": {
    "modern-tech-blue": "/src/assets/images/theme_bg_blue_1797103281441.jpg",
    "midnight-dark": "/src/assets/images/theme_bg_dark_1797103281324.jpg",
    "luxury-gold": "/src/assets/images/theme_bg_gold_1797103282840.jpg",
    "new-year-special": "/src/assets/images/theme_bg_pink_1797103282008.jpg",
    "ramadan-special": "/src/assets/images/theme_bg_dark_1797103281324.jpg"
  },
  "tawkToEnabled": false,
  "tawkToPropertyId": "",
  "tawkToWidgetId": "default",
  "googleSearchConsoleCode": "",
  "googleAnalyticsId": "",
  "socialLinks": [
    {
      "platform": "LinkedIn",
      "label": "LinkedIn",
      "url": "https://linkedin.com/in/nazmulanammollah"
    },
    {
      "platform": "GitHub",
      "label": "GitHub",
      "url": "https://github.com/nazmulanammollah"
    },
    {
      "platform": "X",
      "label": "X (Twitter)",
      "url": "https://x.com/nazmulanammolla"
    },
    {
      "platform": "Facebook",
      "label": "Facebook",
      "url": "https://facebook.com/nazmulanammollah"
    },
    {
      "platform": "Instagram",
      "label": "Instagram",
      "url": "https://instagram.com/nazmulanammollah"
    },
    {
      "platform": "YouTube",
      "label": "YouTube",
      "url": "https://www.youtube.com/@anamztechzone"
    },
    {
      "platform": "Telegram",
      "label": "Telegram",
      "url": "https://t.me/nazmulanammollah"
    }
  ],
  "themeUpdatedAt": 1798040460613
};

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  "defaultTitle": "Nazmul Anam Mollah – Web Developer, Graphics Designer, Cybersecurity & Mobile Master",
  "defaultDescription": "Official platform of Nazmul Anam Mollah — Professional Graphics Designer, Web Developer, Cybersecurity Enthusiast, Professional Blogger, Mobile Master & Digital Technology Developer.",
  "defaultKeywords": [
    "Nazmul Anam Mollah",
    "Professional Graphics Designer",
    "Web Developer",
    "Cybersecurity Enthusiast",
    "Professional Blogger",
    "Mobile Master",
    "Digital Technology Developer",
    "China Mobile Parts Importer",
    "Anamz Tech Zone"
  ],
  "ogImage": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg",
  "twitterHandle": "@nazmulanammollah",
  "canonicalBaseUrl": "https://nazmulanammollah.dev",
  "robotsTxt": "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /adminnazmul\nDisallow: /dashboard\nSitemap: https://nazmulanammollah.dev/sitemap.xml",
  "sitemapEnabled": true,
  "structuredDataPersonName": "Nazmul Anam Mollah",
  "structuredDataJobTitle": "Professional Graphics Designer, Web Developer, Cybersecurity Enthusiast, Professional Blogger, Mobile Master & Digital Technology Developer",
  "pageOverrides": {
    "home": {
      "title": "Nazmul Anam Mollah – Web Developer, Graphics Designer & Mobile Master",
      "description": "Explore web development, graphic design, cybersecurity research, mobile hardware & software repair, China-imported spare parts, and articles by Nazmul Anam Mollah."
    },
    "biography": {
      "title": "Biography – Nazmul Anam Mollah",
      "description": "Personal journey, technical career, and digital craft of Nazmul Anam Mollah — Web Developer, Graphics Designer, Cybersecurity Enthusiast, and Mobile Master."
    },
    "portfolio": {
      "title": "Portfolio & Projects – Nazmul Anam Mollah",
      "description": "Selected UI/UX design systems, full-stack web applications, digital solutions, and brand identity projects."
    },
    "skills": {
      "title": "Skills & Expertise – Nazmul Anam Mollah",
      "description": "Technical mastery across Web Development, Graphics Design, Cybersecurity, Mobile Hardware & Software Repair, China Parts Sourcing, and Technical SEO."
    },
    "blog": {
      "title": "Editorial Journal, Quran & Science, & Tech Insights – Nazmul Anam Mollah",
      "description": "In-depth essays on technology, cybersecurity, Quran & Science reflections, frontend architecture, and search engine optimization."
    },
    "videos": {
      "title": "Tech Videos (@anamztechzone) – Nazmul Anam Mollah",
      "description": "Watch mobile software tutorials, hardware repair guides, tech reviews, and engineering walkthroughs from Anamz Tech Zone (@anamztechzone)."
    },
    "store": {
      "title": "China Mobile Back Shells, Spare Parts & Connected Stores – Nazmul Anam Mollah",
      "description": "Browse direct China-imported mobile back shells, rear glass housings, spare parts, technician tools, and our connected e-commerce stores."
    },
    "contact": {
      "title": "Contact – Nazmul Anam Mollah",
      "description": "Contact Nazmul Anam Mollah for web engineering, graphic design, mobile hardware & software servicing, or China mobile spare parts inquiries."
    }
  }
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    "id": "svc_web_eng",
    "titleEn": "Full-Stack Web Development",
    "titleBn": "ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট",
    "categoryEn": "Digital Engineering",
    "categoryBn": "ডিজিটাল ইঞ্জিনিয়ারিং",
    "summaryEn": "Fast, secure, SEO-ready websites, SaaS dashboards, and custom CMS platforms tailored to your brand.",
    "summaryBn": "দ্রুতগতির, নিরাপদ ও SEO-উপযোগী ওয়েবসাইট, SaaS ড্যাশবোর্ড এবং কাস্টম CMS প্ল্যাটফর্ম তৈরি।",
    "detailsEn": "End-to-end architecture using React, TypeScript, Node.js, and cloud databases with WCAG AA contrast, bilingual EN/BN support, and Google Search structured data.",
    "detailsBn": "React, TypeScript, Node.js ও ক্লাউড ডেটাবেস দিয়ে দ্বিভাষিক (বাংলা/ইংরেজি) ওয়েবসাইট, অ্যাডমিন প্যানেল ও টেকনিক্যাল SEO সম্পন্ন ফুল-স্ট্যাক সেবা।",
    "imageUrl": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg",
    "deliverablesEn": [
      "Responsive UI & Dark/Light CMS",
      "Technical SEO & Sitemap Setup",
      "Admin Dashboard & Cloud Database",
      "Speed & Core Web Vitals Optimization"
    ],
    "deliverablesBn": [
      "রেসপন্সিভ UI ও কাস্টম CMS",
      "টেকনিক্যাল SEO ও সাইটম্যাপ",
      "অ্যাডমিন ড্যাশবোর্ড ও ক্লাউড ডেটাবেস",
      "দ্রুতগতি ও পারফরম্যান্স অপটিমাইজেশন"
    ],
    "turnaroundEn": "1–4 Weeks",
    "turnaroundBn": "১–৪ সপ্তাহ",
    "ctaLabelEn": "Request Web Project",
    "ctaLabelBn": "ওয়েব প্রজেক্ট শুরু করুন"
  },
  {
    "id": "svc_cybersecurity",
    "titleEn": "Cybersecurity & Site Hardening",
    "titleBn": "সাইবারসিকিউরিটি ও সাইট হার্ডেনিং",
    "categoryEn": "Security & Trust",
    "categoryBn": "নিরাপত্তা ও সুরক্ষা",
    "summaryEn": "Practical security audits, Firestore/API rule hardening, authentication protection, and malware cleanup.",
    "summaryBn": "ওয়েবসাইট ও API সিকিউরিটি অডিট, অ্যাক্সেস কন্ট্রোল শক্তিশালীকরণ এবং ম্যালওয়্যার ও ভালনারেবিলিটি সমাধান।",
    "detailsEn": "Comprehensive review of web applications, database security rules, HTTPS headers, and auth flows to safeguard user records and prevent unauthorized access.",
    "detailsBn": "ওয়েব অ্যাপ, ডেটাবেস রুলস, অথেনটিকেশন এবং API এন্ডপয়েন্ট পরীক্ষা করে আপনার ব্যবসা ও গ্রাহকের ডেটা সুরক্ষিত রাখা হয়।",
    "imageUrl": "/src/assets/images/service_cyber_emblem_1798039676702.jpg",
    "deliverablesEn": [
      "Security Audit & Risk Report",
      "Database & Role Rule Hardening",
      "Backup & Recovery Setup",
      "Ongoing Protection Guidance"
    ],
    "deliverablesBn": [
      "সিকিউরিটি অডিট ও রিপোর্ট",
      "ডেটাবেস ও রোল পারমিশন হার্ডেনিং",
      "ব্যাকআপ ও রিকভারি সেটআপ",
      "নিরাপত্তা পরামর্শ ও গাইডলাইন"
    ],
    "turnaroundEn": "2–5 Days",
    "turnaroundBn": "২–৫ দিন",
    "ctaLabelEn": "Book Security Audit",
    "ctaLabelBn": "সিকিউরিটি অডিট বুক করুন"
  },
  {
    "id": "svc_uiux_brand",
    "titleEn": "UI/UX & Graphics Design",
    "titleBn": "UI/UX ও গ্রাফিক্স ডিজাইন",
    "categoryEn": "Design & Branding",
    "categoryBn": "ডিজাইন ও ব্র্যান্ডিং",
    "summaryEn": "Modern brand identities, social banners, marketing creatives, and high-converting interface prototypes.",
    "summaryBn": "আধুনিক ব্র্যান্ড আইডেন্টিটি, সোশ্যাল ব্যানার, মার্কেটিং ডিজাইন ও ইউজার-ফ্রেন্ডলি ইন্টারফেস প্রোটোটাইপ।",
    "detailsEn": "From visual identity guidelines and logo systems to complete Figma product interfaces built for clarity, readability, and effortless user flows.",
    "detailsBn": "লোগো, ব্র্যান্ড গাইডলাইন, সোশ্যাল মিডিয়া পোস্টার থেকে শুরু করে সম্পূর্ণ ওয়েব/অ্যাপ UI/UX ডিজাইন যা ব্র্যান্ডের মান বাড়ায়।",
    "imageUrl": "/src/assets/images/project_prism_brand_1797100965402.jpg",
    "deliverablesEn": [
      "Brand Identity & Logo Kit",
      "Web & Mobile UI Prototypes",
      "Social Media Banner Pack",
      "Print & Digital Ready Exports"
    ],
    "deliverablesBn": [
      "লোগো ও ব্র্যান্ড কিট",
      "ওয়েব ও মোবাইল UI প্রোটোটাইপ",
      "সোশ্যাল মিডিয়া ব্যানার প্যাক",
      "হাই-রেজোলিউশন প্রিন্ট/ডিজিটাল ফাইল"
    ],
    "turnaroundEn": "3–7 Days",
    "turnaroundBn": "৩–৭ দিন",
    "ctaLabelEn": "Start Design Brief",
    "ctaLabelBn": "ডিজাইন অর্ডার করুন"
  },
  {
    "id": "svc_mobile_hw",
    "titleEn": "Mobile Hardware Repair Lab",
    "titleBn": "মোবাইল হার্ডওয়্যার সার্ভিসিং ল্যাব",
    "categoryEn": "Hardware Servicing",
    "categoryBn": "হার্ডওয়্যার সার্ভিসিং",
    "summaryEn": "Precision smartphone display replacement, rear glass back shell fitting, battery service, and IC diagnostics.",
    "summaryBn": "স্মার্টফোন ডিসপ্লে পরিবর্তন, রিয়ার গ্লাস ব্যাকশেল ফিটিং, ব্যাটারি সার্ভিস ও সূক্ষ্ম বোর্ড/IC ডায়াগনস্টিকস।",
    "detailsEn": "Professional bench diagnostics for Android and iOS devices including charging flex replacement, housing restoration, and micro-soldering checks.",
    "detailsBn": "অ্যান্ড্রয়েড ও আইফোনের ডিসপ্লে, চার্জিং ফ্লেক্স, হাউজিং পরিবর্তন এবং মাদারবোর্ড ডায়াগনস্টিকস নির্ভরযোগ্য মানের পার্টস দিয়ে করা হয়।",
    "imageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
    "deliverablesEn": [
      "Full Hardware Diagnostic Check",
      "OEM Display & Back Shell Fitting",
      "Battery & Charging Port Repair",
      "Post-Repair Quality Testing"
    ],
    "deliverablesBn": [
      "সম্পূর্ণ হার্ডওয়্যার ডায়াগনস্টিক",
      "OEM ডিসপ্লে ও ব্যাকশেল ফিটিং",
      "ব্যাটারি ও চার্জিং পোর্ট রিপেয়ার",
      "রিপেয়ার-পরবর্তী কোয়ালিটি চেক"
    ],
    "turnaroundEn": "Same Day – 48h",
    "turnaroundBn": "একই দিন – ৪৮ ঘন্টা",
    "ctaLabelEn": "Schedule Repair",
    "ctaLabelBn": "সার্ভিসিং বুক করুন"
  },
  {
    "id": "svc_mobile_sw",
    "titleEn": "Mobile Software & Coding Training",
    "titleBn": "মোবাইল সফটওয়্যার ও কোডিং ট্রেনিং",
    "categoryEn": "Mobile Software & Training",
    "categoryBn": "মোবাইল সফটওয়্যার ও ট্রেনিং",
    "summaryEn": "Firmware recovery, OS troubleshooting, plus 1-on-1 web and mobile development mentorship.",
    "summaryBn": "ফার্মওয়্যার রিকভারি, OS সমস্যা সমাধান এবং ওয়েব ও মোবাইল অ্যাপ ডেভেলপমেন্টের প্র্যাকটিক্যাল ট্রেনিং।",
    "detailsEn": "Hands-on smartphone software support alongside practical coding classes covering HTML, CSS, JavaScript, React, Python, and app building.",
    "detailsBn": "স্মার্টফোন সফটওয়্যার সমাধানের পাশাপাশি একদম শুরু থেকে ফুল-স্ট্যাক ওয়েব ও মোবাইল অ্যাপ ডেভেলপমেন্ট শেখানো হয়।",
    "imageUrl": "/assets/brand/nazmul-anam-mollah-web-mobile-coding-training.jpeg",
    "deliverablesEn": [
      "Firmware & OS Recovery Support",
      "Full-Stack Web Coding Sessions",
      "Mobile App Fundamentals",
      "1-on-1 Practical Mentorship"
    ],
    "deliverablesBn": [
      "ফার্মওয়্যার ও OS রিকভারি",
      "ফুল-স্ট্যাক ওয়েব কোডিং ক্লাস",
      "মোবাইল অ্যাপ ফান্ডামেন্টালস",
      "১-অন-১ প্র্যাকটিক্যাল মেন্টরশিপ"
    ],
    "turnaroundEn": "Flexible Schedule",
    "turnaroundBn": "সুবিধামতো সময়",
    "ctaLabelEn": "Join Training / Support",
    "ctaLabelBn": "ট্রেনিং বা সাপোর্ট নিন"
  },
  {
    "id": "svc_china_parts",
    "titleEn": "China Direct Mobile Parts Import",
    "titleBn": "চায়না থেকে মোবাইল পার্টস ইমপোর্ট",
    "categoryEn": "Spare Parts Supply",
    "categoryBn": "স্পেয়ার পার্টস সাপ্লাই",
    "summaryEn": "Retail and wholesale sourcing of genuine-spec mobile back shells, displays, and repair components from China.",
    "summaryBn": "শেনজেন ও গুয়াংজু থেকে সরাসরি আমদানিকৃত মোবাইল ব্যাকশেল, ডিসপ্লে ও স্পেয়ার পার্টস খুচরা ও পাইকারি সরবরাহ।",
    "detailsEn": "Direct sourcing from verified Shenzhen and Guangzhou suppliers, bench-checked before delivery to ensure technician-grade fit and durability.",
    "detailsBn": "যাচাইকৃত চীনা সাপ্লায়ার থেকে সরাসরি সংগৃহীত এবং ল্যাব-টেস্টকৃত ব্যাকশেল, ক্যামেরা বেজেল, ব্যাটারি ও ডিসপ্লে পার্টস।",
    "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
    "deliverablesEn": [
      "Rear Glass Back Shells & Housings",
      "OLED/LCD Display Assemblies",
      "Technician Wholesale Lots",
      "Quality Verification Before Dispatch"
    ],
    "deliverablesBn": [
      "রিয়ার গ্লাস ব্যাকশেল ও হাউজিং",
      "OLED/LCD ডিসপ্লে অ্যাসেম্বলি",
      "টেকনিশিয়ান পাইকারি লট",
      "ডেলিভারির আগে কোয়ালিটি চেক"
    ],
    "turnaroundEn": "Stock & Pre-Order",
    "turnaroundBn": "স্টক ও প্রি-অর্ডার",
    "ctaLabelEn": "Request Wholesale List",
    "ctaLabelBn": "পাইকারি তালিকা চান"
  }
];

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  "heroName": "Nazmul Anam Mollah",
  "heroTagline": "Professional Graphics Designer, Web Developer, Cybersecurity Enthusiast & Mobile Master.",
  "heroTaglineBn": "প্রফেশনাল গ্রাফিক্স ডিজাইনার, ওয়েব ডেভেলপার, সাইবারসিকিউরিটি অনুরাগী ও মোবাইল মাস্টার।",
  "heroIntro": "Crafting secure full-stack web platforms, distinctive visual identities, smartphone hardware & software diagnostics, and thought-provoking technical and Islamic journalism.",
  "heroIntroBn": "নিরাপদ ফুল-স্ট্যাক ওয়েব প্ল্যাটফর্ম, অনন্য ভিজ্যুয়াল ব্র্যান্ডিং, স্মার্টফোন হার্ডওয়্যার ও সফটওয়্যার ডায়াগনস্টিকস এবং প্রযুক্তি ও ইসলামিক চিন্তামূলক লেখালেখিতে নিবেদিত।",
  "heroImage": "/assets/brand/nazmul-anam-mollah-portrait.jpg",
  "coverSlides": [
    {
      "id": "slide_it_services",
      "title": "Smartphone & Website Solutions – IT Services",
      "caption": "Full-stack web development, mobile diagnostics, and end-to-end digital solutions.",
      "imageUrl": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg"
    },
    {
      "id": "slide_coding_training",
      "title": "Coding & Development Training",
      "caption": "Become a web & mobile developer with practical full-stack mentorship and hands-on projects.",
      "imageUrl": "/assets/brand/nazmul-anam-mollah-web-mobile-coding-training.jpeg"
    }
  ],
  "heroRoles": [
    "Professional Graphics Designer",
    "Web Developer",
    "Cybersecurity Enthusiast",
    "Professional Blogger",
    "Mobile Master",
    "Digital Technology Developer"
  ],
  "heroRolesBn": [
    "প্রফেশনাল গ্রাফিক্স ডিজাইনার",
    "ওয়েব ডেভেলপার",
    "সাইবারসিকিউরিটি অনুরাগী",
    "প্রফেশনাল ব্লগার",
    "মোবাইল মাস্টার",
    "ডিজিটাল টেকনোলজি ডেভেলপার"
  ],
  "stats": [
    {
      "label": "Shipped Digital Products",
      "value": "48+",
      "unit": "Web & UI Systems"
    },
    {
      "label": "Years of Craft",
      "value": "7+",
      "unit": "Design & Engineering"
    },
    {
      "label": "Core Capabilities",
      "value": "18",
      "unit": "Multi-Disciplinary Skills"
    },
    {
      "label": "Client Retention",
      "value": "94%",
      "unit": "Multi-Year Partnerships"
    }
  ],
  "achievements": [
    {
      "id": "ach_1",
      "year": "2026",
      "title": "Lead Digital Architecture Award",
      "organization": "South Asia Digital Craft Summit",
      "description": "Recognized for unifying enterprise design systems with sub-second Core Web Vitals performance."
    },
    {
      "id": "ach_2",
      "year": "2025",
      "title": "Principal Systems Mentor",
      "organization": "Open Web Design Guild",
      "description": "Guided 35+ emerging designers and frontend engineers on accessibility, typography, and structured SEO."
    },
    {
      "id": "ach_3",
      "year": "2024",
      "title": "Featured Case Study — Spatial Analytics UI",
      "organization": "Modern Interface Annual",
      "description": "Selected among top 20 high-density data interfaces for clarity under real-time telemetry workloads."
    },
    {
      "id": "ach_4",
      "year": "2023",
      "title": "Organic Search Growth Milestone",
      "organization": "Enterprise SaaS Advisory",
      "description": "Scaled technical content architecture to 1.4M annual organic impressions across 120+ structured articles."
    }
  ],
  "testimonials": [
    {
      "id": "test_1",
      "name": "Tariqul Islam",
      "role": "VP of Engineering",
      "organization": "Nexus Telemetry Systems",
      "quote": "Before partnering with Nazmul, our analytics suite suffered from fragmented components and slow onboarding. He rebuilt our entire UI/UX architecture and design tokens, cutting new-feature delivery time by 45% within one quarter.",
      "outcome": "45% faster release velocity"
    },
    {
      "id": "test_2",
      "name": "Elena Vance",
      "role": "Managing Director",
      "organization": "Aether Digital Ventures",
      "quote": "Nazmul thinks simultaneously like a principal designer and a systems engineer. Our reimagined web platform lifted qualified enterprise inquiries by 140% in six months while achieving 99 Lighthouse performance scores.",
      "outcome": "+140% qualified inbound leads"
    },
    {
      "id": "test_3",
      "name": "Farhan Rahman",
      "role": "Co-Founder",
      "organization": "Prism Brand Collective",
      "quote": "From geometric typography systems to production-ready React code, Nazmul translated our brand philosophy into a cohesive digital flagship that immediately elevated investor and client confidence.",
      "outcome": "3.2x brand engagement lift"
    }
  ],
  "services": [
    {
      "id": "svc_web_eng",
      "titleEn": "Full-Stack Web Development",
      "titleBn": "ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট",
      "categoryEn": "Digital Engineering",
      "categoryBn": "ডিজিটাল ইঞ্জিনিয়ারিং",
      "summaryEn": "Fast, secure, SEO-ready websites, SaaS dashboards, and custom CMS platforms tailored to your brand.",
      "summaryBn": "দ্রুতগতির, নিরাপদ ও SEO-উপযোগী ওয়েবসাইট, SaaS ড্যাশবোর্ড এবং কাস্টম CMS প্ল্যাটফর্ম তৈরি।",
      "detailsEn": "End-to-end architecture using React, TypeScript, Node.js, and cloud databases with WCAG AA contrast, bilingual EN/BN support, and Google Search structured data.",
      "detailsBn": "React, TypeScript, Node.js ও ক্লাউড ডেটাবেস দিয়ে দ্বিভাষিক (বাংলা/ইংরেজি) ওয়েবসাইট, অ্যাডমিন প্যানেল ও টেকনিক্যাল SEO সম্পন্ন ফুল-স্ট্যাক সেবা।",
      "imageUrl": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg",
      "deliverablesEn": [
        "Responsive UI & Dark/Light CMS",
        "Technical SEO & Sitemap Setup",
        "Admin Dashboard & Cloud Database",
        "Speed & Core Web Vitals Optimization"
      ],
      "deliverablesBn": [
        "রেসপন্সিভ UI ও কাস্টম CMS",
        "টেকনিক্যাল SEO ও সাইটম্যাপ",
        "অ্যাডমিন ড্যাশবোর্ড ও ক্লাউড ডেটাবেস",
        "দ্রুতগতি ও পারফরম্যান্স অপটিমাইজেশন"
      ],
      "turnaroundEn": "1–4 Weeks",
      "turnaroundBn": "১–৪ সপ্তাহ",
      "ctaLabelEn": "Request Web Project",
      "ctaLabelBn": "ওয়েব প্রজেক্ট শুরু করুন"
    },
    {
      "id": "svc_cybersecurity",
      "titleEn": "Cybersecurity & Site Hardening",
      "titleBn": "সাইবারসিকিউরিটি ও সাইট হার্ডেনিং",
      "categoryEn": "Security & Trust",
      "categoryBn": "নিরাপত্তা ও সুরক্ষা",
      "summaryEn": "Practical security audits, Firestore/API rule hardening, authentication protection, and malware cleanup.",
      "summaryBn": "ওয়েবসাইট ও API সিকিউরিটি অডিট, অ্যাক্সেস কন্ট্রোল শক্তিশালীকরণ এবং ম্যালওয়্যার ও ভালনারেবিলিটি সমাধান।",
      "detailsEn": "Comprehensive review of web applications, database security rules, HTTPS headers, and auth flows to safeguard user records and prevent unauthorized access.",
      "detailsBn": "ওয়েব অ্যাপ, ডেটাবেস রুলস, অথেনটিকেশন এবং API এন্ডপয়েন্ট পরীক্ষা করে আপনার ব্যবসা ও গ্রাহকের ডেটা সুরক্ষিত রাখা হয়।",
      "imageUrl": "/src/assets/images/service_cyber_emblem_1798039676702.jpg",
      "deliverablesEn": [
        "Security Audit & Risk Report",
        "Database & Role Rule Hardening",
        "Backup & Recovery Setup",
        "Ongoing Protection Guidance"
      ],
      "deliverablesBn": [
        "সিকিউরিটি অডিট ও রিপোর্ট",
        "ডেটাবেস ও রোল পারমিশন হার্ডেনিং",
        "ব্যাকআপ ও রিকভারি সেটআপ",
        "নিরাপত্তা পরামর্শ ও গাইডলাইন"
      ],
      "turnaroundEn": "2–5 Days",
      "turnaroundBn": "২–৫ দিন",
      "ctaLabelEn": "Book Security Audit",
      "ctaLabelBn": "সিকিউরিটি অডিট বুক করুন"
    },
    {
      "id": "svc_uiux_brand",
      "titleEn": "UI/UX & Graphics Design",
      "titleBn": "UI/UX ও গ্রাফিক্স ডিজাইন",
      "categoryEn": "Design & Branding",
      "categoryBn": "ডিজাইন ও ব্র্যান্ডিং",
      "summaryEn": "Modern brand identities, social banners, marketing creatives, and high-converting interface prototypes.",
      "summaryBn": "আধুনিক ব্র্যান্ড আইডেন্টিটি, সোশ্যাল ব্যানার, মার্কেটিং ডিজাইন ও ইউজার-ফ্রেন্ডলি ইন্টারফেস প্রোটোটাইপ।",
      "detailsEn": "From visual identity guidelines and logo systems to complete Figma product interfaces built for clarity, readability, and effortless user flows.",
      "detailsBn": "লোগো, ব্র্যান্ড গাইডলাইন, সোশ্যাল মিডিয়া পোস্টার থেকে শুরু করে সম্পূর্ণ ওয়েব/অ্যাপ UI/UX ডিজাইন যা ব্র্যান্ডের মান বাড়ায়।",
      "imageUrl": "/src/assets/images/project_prism_brand_1797100965402.jpg",
      "deliverablesEn": [
        "Brand Identity & Logo Kit",
        "Web & Mobile UI Prototypes",
        "Social Media Banner Pack",
        "Print & Digital Ready Exports"
      ],
      "deliverablesBn": [
        "লোগো ও ব্র্যান্ড কিট",
        "ওয়েব ও মোবাইল UI প্রোটোটাইপ",
        "সোশ্যাল মিডিয়া ব্যানার প্যাক",
        "হাই-রেজোলিউশন প্রিন্ট/ডিজিটাল ফাইল"
      ],
      "turnaroundEn": "3–7 Days",
      "turnaroundBn": "৩–৭ দিন",
      "ctaLabelEn": "Start Design Brief",
      "ctaLabelBn": "ডিজাইন অর্ডার করুন"
    },
    {
      "id": "svc_mobile_hw",
      "titleEn": "Mobile Hardware Repair Lab",
      "titleBn": "মোবাইল হার্ডওয়্যার সার্ভিসিং ল্যাব",
      "categoryEn": "Hardware Servicing",
      "categoryBn": "হার্ডওয়্যার সার্ভিসিং",
      "summaryEn": "Precision smartphone display replacement, rear glass back shell fitting, battery service, and IC diagnostics.",
      "summaryBn": "স্মার্টফোন ডিসপ্লে পরিবর্তন, রিয়ার গ্লাস ব্যাকশেল ফিটিং, ব্যাটারি সার্ভিস ও সূক্ষ্ম বোর্ড/IC ডায়াগনস্টিকস।",
      "detailsEn": "Professional bench diagnostics for Android and iOS devices including charging flex replacement, housing restoration, and micro-soldering checks.",
      "detailsBn": "অ্যান্ড্রয়েড ও আইফোনের ডিসপ্লে, চার্জিং ফ্লেক্স, হাউজিং পরিবর্তন এবং মাদারবোর্ড ডায়াগনস্টিকস নির্ভরযোগ্য মানের পার্টস দিয়ে করা হয়।",
      "imageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
      "deliverablesEn": [
        "Full Hardware Diagnostic Check",
        "OEM Display & Back Shell Fitting",
        "Battery & Charging Port Repair",
        "Post-Repair Quality Testing"
      ],
      "deliverablesBn": [
        "সম্পূর্ণ হার্ডওয়্যার ডায়াগনস্টিক",
        "OEM ডিসপ্লে ও ব্যাকশেল ফিটিং",
        "ব্যাটারি ও চার্জিং পোর্ট রিপেয়ার",
        "রিপেয়ার-পরবর্তী কোয়ালিটি চেক"
      ],
      "turnaroundEn": "Same Day – 48h",
      "turnaroundBn": "একই দিন – ৪৮ ঘন্টা",
      "ctaLabelEn": "Schedule Repair",
      "ctaLabelBn": "সার্ভিসিং বুক করুন"
    },
    {
      "id": "svc_mobile_sw",
      "titleEn": "Mobile Software & Coding Training",
      "titleBn": "মোবাইল সফটওয়্যার ও কোডিং ট্রেনিং",
      "categoryEn": "Mobile Software & Training",
      "categoryBn": "মোবাইল সফটওয়্যার ও ট্রেনিং",
      "summaryEn": "Firmware recovery, OS troubleshooting, plus 1-on-1 web and mobile development mentorship.",
      "summaryBn": "ফার্মওয়্যার রিকভারি, OS সমস্যা সমাধান এবং ওয়েব ও মোবাইল অ্যাপ ডেভেলপমেন্টের প্র্যাকটিক্যাল ট্রেনিং।",
      "detailsEn": "Hands-on smartphone software support alongside practical coding classes covering HTML, CSS, JavaScript, React, Python, and app building.",
      "detailsBn": "স্মার্টফোন সফটওয়্যার সমাধানের পাশাপাশি একদম শুরু থেকে ফুল-স্ট্যাক ওয়েব ও মোবাইল অ্যাপ ডেভেলপমেন্ট শেখানো হয়।",
      "imageUrl": "/assets/brand/nazmul-anam-mollah-web-mobile-coding-training.jpeg",
      "deliverablesEn": [
        "Firmware & OS Recovery Support",
        "Full-Stack Web Coding Sessions",
        "Mobile App Fundamentals",
        "1-on-1 Practical Mentorship"
      ],
      "deliverablesBn": [
        "ফার্মওয়্যার ও OS রিকভারি",
        "ফুল-স্ট্যাক ওয়েব কোডিং ক্লাস",
        "মোবাইল অ্যাপ ফান্ডামেন্টালস",
        "১-অন-১ প্র্যাকটিক্যাল মেন্টরশিপ"
      ],
      "turnaroundEn": "Flexible Schedule",
      "turnaroundBn": "সুবিধামতো সময়",
      "ctaLabelEn": "Join Training / Support",
      "ctaLabelBn": "ট্রেনিং বা সাপোর্ট নিন"
    },
    {
      "id": "svc_china_parts",
      "titleEn": "China Direct Mobile Parts Import",
      "titleBn": "চায়না থেকে মোবাইল পার্টস ইমপোর্ট",
      "categoryEn": "Spare Parts Supply",
      "categoryBn": "স্পেয়ার পার্টস সাপ্লাই",
      "summaryEn": "Retail and wholesale sourcing of genuine-spec mobile back shells, displays, and repair components from China.",
      "summaryBn": "শেনজেন ও গুয়াংজু থেকে সরাসরি আমদানিকৃত মোবাইল ব্যাকশেল, ডিসপ্লে ও স্পেয়ার পার্টস খুচরা ও পাইকারি সরবরাহ।",
      "detailsEn": "Direct sourcing from verified Shenzhen and Guangzhou suppliers, bench-checked before delivery to ensure technician-grade fit and durability.",
      "detailsBn": "যাচাইকৃত চীনা সাপ্লায়ার থেকে সরাসরি সংগৃহীত এবং ল্যাব-টেস্টকৃত ব্যাকশেল, ক্যামেরা বেজেল, ব্যাটারি ও ডিসপ্লে পার্টস।",
      "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
      "deliverablesEn": [
        "Rear Glass Back Shells & Housings",
        "OLED/LCD Display Assemblies",
        "Technician Wholesale Lots",
        "Quality Verification Before Dispatch"
      ],
      "deliverablesBn": [
        "রিয়ার গ্লাস ব্যাকশেল ও হাউজিং",
        "OLED/LCD ডিসপ্লে অ্যাসেম্বলি",
        "টেকনিশিয়ান পাইকারি লট",
        "ডেলিভারির আগে কোয়ালিটি চেক"
      ],
      "turnaroundEn": "Stock & Pre-Order",
      "turnaroundBn": "স্টক ও প্রি-অর্ডার",
      "ctaLabelEn": "Request Wholesale List",
      "ctaLabelBn": "পাইকারি তালিকা চান"
    }
  ]
};

export const DEFAULT_BIOGRAPHY_CONFIG: BiographyConfig = {
  "intro": "I am Nazmul Anam Mollah — a Professional Graphics Designer, Web Developer, Cybersecurity Enthusiast, Professional Blogger, Mobile Master, and Digital Technology Developer dedicated to precision engineering and meaningful digital craft.",
  "introBn": "আমি নাজমুল আনাম মোল্লা — একজন প্রফেশনাল গ্রাফিক্স ডিজাইনার, ওয়েব ডেভেলপার, সাইবারসিকিউরিটি অনুরাগী, প্রফেশনাল ব্লগার, মোবাইল মাস্টার এবং ডিজিটাল টেকনোলজি ডেভেলপার।",
  "professionalBackground": "Alongside seven years of web engineering, graphic design, and cybersecurity exploration, I work hands-on as a Mobile Master handling smartphone board-level troubleshooting, display & charging IC replacement, firmware flashing, and OS diagnostics. Through direct partnerships in China, we import OEM-grade mobile back shells, rear glass housings, OLED/LCD displays, and precision spare parts while publishing structured articles on technology, security, and Quran & Science.",
  "professionalBackgroundBn": "সাত বছরের ওয়েব ইঞ্জিনিয়ারিং, গ্রাফিক্স ডিজাইন ও সাইবারসিকিউরিটি গবেষণার পাশাপাশি আমি একজন মোবাইল মাস্টার হিসেবে স্মার্টফোন হার্ডওয়্যার রিপেয়ার, ফার্মওয়্যার ফ্ল্যাশিং ও ডায়াগনস্টিকস সেবা প্রদান করি। এছাড়া চায়না থেকে সরাসরি মোবাইল ব্যাক শেল ও স্পেয়ার পার্টস আমদানি এবং প্রযুক্তি ও কোরআন-বিজ্ঞান বিষয়ক ব্লগ লিখে থাকি।",
  "educationalBackground": "Rooted in Computer Science, Cybersecurity Principles, Mobile Hardware Diagnostics, and Visual Communication Design, my background bridges low-level smartphone hardware engineering with modern web architecture and SEO journalism.",
  "educationalBackgroundBn": "কম্পিউটার সায়েন্স, সাইবারসিকিউরিটি নীতিমালা, মোবাইল হার্ডওয়্যার ডায়াগনস্টিকস ও ভিজ্যুয়াল ডিজাইনের সমন্বয়ে আমার শিক্ষাগত ও কারিগরি ভিত্তি গড়ে উঠেছে।",
  "philosophy": "Whether architecting secure web software, designing a memorable brand identity, restoring a smartphone motherboard, or writing reflective research, precision and integrity always come first.",
  "philosophyBn": "নিরাপদ ওয়েব সফটওয়্যার তৈরি, গ্রাফিক্স ব্র্যান্ডিং, স্মার্টফোন মাদারবোর্ড মেরামত কিংবা গবেষণামূলক লেখা — প্রতিটি কাজেই নির্ভুলতা ও সততা আমার প্রথম অগ্রাধিকার।",
  "vision": "To empower individuals, technicians, and digital enterprises with reliable web platforms, modern visual design, trustworthy mobile hardware solutions, and high-impact bilingual knowledge.",
  "visionBn": "নির্ভরযোগ্য ওয়েব প্ল্যাটফর্ম, আধুনিক ডিজাইন, বিশ্বস্ত মোবাইল হার্ডওয়্যার সমাধান এবং মানসম্মত দ্বিভাষিক জ্ঞানের মাধ্যমে ব্যক্তি ও ব্যবসাকে এগিয়ে নেওয়া।",
  "interests": [
    "Web Development & Systems Architecture",
    "Graphics & Brand Identity Design",
    "Cybersecurity & Application Hardening",
    "Smartphone Hardware & Firmware Diagnostics",
    "China Direct Mobile Back Shells & Parts Sourcing",
    "Technical, Islamic & Quran-Science Blogging (@anamztechzone)"
  ],
  "careerJourney": [
    {
      "id": "car_1",
      "period": "2024 – Present",
      "role": "Mobile Hardware & Software Technician & China Parts Importer",
      "organization": "Anamz Tech Zone & Direct Import Supply",
      "location": "Dhaka / China Direct Sourcing",
      "summary": "Providing advanced smartphone hardware & software servicing while directly importing OEM-grade mobile back shells, rear glass housings, displays, and spare parts from China for technicians and e-commerce customers."
    },
    {
      "id": "car_2",
      "period": "2022 – 2024",
      "role": "Lead UI/UX Engineer & Mobile Software Specialist",
      "organization": "Nexus Spatial Labs",
      "location": "Remote / Dhaka",
      "summary": "Architected modular React & TypeScript platforms while supporting smartphone firmware diagnostics, software workflows, and technical tutorials on @anamztechzone."
    },
    {
      "id": "car_3",
      "period": "2020 – 2022",
      "role": "Senior Web Developer & Hardware Technician",
      "organization": "Aether Digital Agency",
      "location": "Dhaka",
      "summary": "Delivered 25+ responsive web platforms alongside smartphone software recovery, flashing solutions, and mobile hardware servicing."
    }
  ],
  "educationList": [
    {
      "id": "edu_1",
      "period": "2016 – 2020",
      "degree": "B.Sc. in Computer Science & Engineering",
      "institution": "National Institute of Technology & Design",
      "highlight": "Focused on Human-Computer Interaction, Web Systems, and Software Architecture."
    },
    {
      "id": "edu_2",
      "period": "2021",
      "degree": "Specialization in Interaction Design & Design Systems",
      "institution": "Interaction Design Foundation",
      "highlight": "Completed advanced coursework in visual hierarchy, usability testing, and design tokens."
    }
  ]
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    "id": "proj_nexus",
    "title": "Nexus Spatial Analytics Suite",
    "slug": "nexus-spatial-analytics",
    "category": "UI/UX Design",
    "summary": "High-density real-time enterprise telemetry interface engineered for zero visual fatigue.",
    "description": "Nexus Spatial Analytics required a unified visual language across six disparate monitoring modules. I conducted 18 operator workflow interviews, replaced cluttered modal flows with progressive split-pane inspection, and authored a 64-component token library in Figma and React. Operators reduced incident triage time by 41% while maintaining crisp legibility across 4K command displays.",
    "featuredImage": "/src/assets/images/project_nexus_ui_1797100965195.jpg",
    "gallery": [
      "/src/assets/images/project_nexus_ui_1797100965195.jpg",
      "/src/assets/images/blog_future_interfaces_1797100965487.jpg"
    ],
    "technologies": [
      "Figma",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion"
    ],
    "liveUrl": "https://nexus-demo.nazmulanammollah.dev",
    "sourceUrl": "https://github.com/nazmulanammollah",
    "completionDate": "2026-09",
    "featured": true,
    "clientName": "Nexus Telemetry Systems",
    "impactMetric": "41% faster incident triage",
    "orderIndex": 1
  },
  {
    "id": "proj_aether",
    "title": "Aether Technology Flagship",
    "slug": "aether-digital-platform",
    "category": "Website Development",
    "summary": "Editorial-grade corporate website and lead conversion architecture with 99 Lighthouse score.",
    "description": "Built from the ground up for Aether Ventures, this flagship platform pairs bold geometric typography with structured Schema.org metadata and ultra-lean asset delivery. Every case study routes dynamically with instant client transitions and zero layout shift, lifting qualified B2B inquiries by 140% in the first six months.",
    "featuredImage": "/src/assets/images/project_aether_web_1797100966174.jpg",
    "gallery": [
      "/src/assets/images/project_aether_web_1797100966174.jpg",
      "/src/assets/images/project_nexus_ui_1797100965195.jpg"
    ],
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Express",
      "Structured SEO"
    ],
    "liveUrl": "https://aether.nazmulanammollah.dev",
    "sourceUrl": "https://github.com/nazmulanammollah",
    "completionDate": "2026-06",
    "featured": true,
    "clientName": "Aether Digital Ventures",
    "impactMetric": "+140% qualified inbound leads",
    "orderIndex": 2
  },
  {
    "id": "proj_prism",
    "title": "Prism Monolith Brand Identity",
    "slug": "prism-editorial-identity",
    "category": "Graphics Design",
    "summary": "Tactile typographic identity system, print stationery guidelines, and modular grid standards.",
    "description": "Prism Collective needed a commanding visual identity bridging architectural print collateral and digital publications. I developed a strict Swiss-inspired 12-column grid manual, custom geometric monogram, deep navy and crisp slate color standards, and reusable editorial templates for investor decks and press kits.",
    "featuredImage": "/src/assets/images/project_prism_brand_1797100965402.jpg",
    "gallery": [
      "/src/assets/images/project_prism_brand_1797100965402.jpg"
    ],
    "technologies": [
      "Brand Strategy",
      "Editorial Grids",
      "Illustrator",
      "Typography"
    ],
    "liveUrl": "https://prism.nazmulanammollah.dev",
    "sourceUrl": "",
    "completionDate": "2026-03",
    "featured": true,
    "clientName": "Prism Brand Collective",
    "impactMetric": "3.2x engagement uplift",
    "orderIndex": 3
  },
  {
    "id": "proj_chronos",
    "title": "Chronos Editorial Commerce App",
    "slug": "chronos-commerce-engine",
    "category": "Web Applications",
    "summary": "Full-stack PWA storefront and inventory orchestration workspace with offline resilience.",
    "description": "Chronos is a full-stack commerce application built with real-time catalog indexing, keyboard-first cart drawer interactions, and service-worker asset caching. Designed for mobile and desktop parity with clean tabular pricing alignment.",
    "featuredImage": "/src/assets/images/blog_future_interfaces_1797100965487.jpg",
    "gallery": [
      "/src/assets/images/blog_future_interfaces_1797100965487.jpg"
    ],
    "technologies": [
      "React",
      "TypeScript",
      "PWA",
      "Firestore",
      "Tailwind CSS"
    ],
    "liveUrl": "https://chronos.nazmulanammollah.dev",
    "sourceUrl": "https://github.com/nazmulanammollah",
    "completionDate": "2025-11",
    "featured": false,
    "clientName": "Chronos Watchmakers",
    "impactMetric": "28% higher mobile checkout completion",
    "orderIndex": 4
  },
  {
    "id": "proj_vanguard",
    "title": "Vanguard SEO & Content Platform",
    "slug": "vanguard-seo-solution",
    "category": "Digital Solutions",
    "summary": "Automated technical SEO auditing, XML sitemap orchestration, and editorial publishing pipeline.",
    "description": "Engineered a digital publishing workflow for multi-author media teams that automates canonical tags, OpenGraph previews, keyword density diagnostics, and XML sitemap updates on publish.",
    "featuredImage": "/src/assets/images/project_nexus_ui_1797100965195.jpg",
    "gallery": [],
    "technologies": [
      "Node.js",
      "TypeScript",
      "Schema.org",
      "REST API"
    ],
    "liveUrl": "https://vanguard.nazmulanammollah.dev",
    "sourceUrl": "https://github.com/nazmulanammollah",
    "completionDate": "2025-08",
    "featured": false,
    "clientName": "Vanguard Media Group",
    "impactMetric": "1.4M annual organic impressions",
    "orderIndex": 5
  },
  {
    "id": "proj_lumina",
    "title": "Lumina Design Token Engine",
    "slug": "lumina-token-engine",
    "category": "Technology Projects",
    "summary": "Cross-theme semantic color and typography compiler supporting instant light/dark parity.",
    "description": "An open developer utility transforming Figma design variables into WCAG-verified Tailwind v4 CSS variables and TypeScript theme contracts.",
    "featuredImage": "/src/assets/images/project_aether_web_1797100966174.jpg",
    "gallery": [],
    "technologies": [
      "TypeScript",
      "Tailwind v4",
      "CSS Variables",
      "CLI"
    ],
    "liveUrl": "",
    "sourceUrl": "https://github.com/nazmulanammollah",
    "completionDate": "2025-04",
    "featured": false,
    "clientName": "Open Source Release",
    "impactMetric": "100% WCAG AA token compliance",
    "orderIndex": 6
  }
];

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    "id": "skill_mobile_hw",
    "name": "Mobile Phone Hardware Repair",
    "category": "Engineering & Web",
    "proficiency": 96,
    "description": "Board-level diagnostics, display/back-shell replacement, charging IC repair, and micro-soldering.",
    "orderIndex": 1
  },
  {
    "id": "skill_mobile_sw",
    "name": "Mobile Software, Flashing & Firmware",
    "category": "Engineering & Web",
    "proficiency": 97,
    "description": "Android & iOS firmware flashing, OS recovery, bootloader repair, FRP diagnostics, and software tuning.",
    "orderIndex": 2
  },
  {
    "id": "skill_china_import",
    "name": "China Mobile Parts & Back Shell Import",
    "category": "Strategy & Leadership",
    "proficiency": 95,
    "description": "Direct Shenzhen sourcing of OEM mobile back shells, rear glass housings, OLED displays, batteries, and spare parts.",
    "orderIndex": 3
  },
  {
    "id": "skill_uiux",
    "name": "UI/UX Design",
    "category": "Design & UX",
    "proficiency": 96,
    "description": "User research, wireframing, interaction flows, and high-craft interface systems.",
    "orderIndex": 4
  },
  {
    "id": "skill_webdesign",
    "name": "Web Design",
    "category": "Design & UX",
    "proficiency": 95,
    "description": "Editorial typography, grid choreography, visual hierarchy, and dual-theme aesthetics.",
    "orderIndex": 5
  },
  {
    "id": "skill_responsive",
    "name": "Responsive Design",
    "category": "Design & UX",
    "proficiency": 97,
    "description": "Fluid layouts engineered seamlessly across 375px mobile, tablet, and 1440px+ viewports.",
    "orderIndex": 6
  },
  {
    "id": "skill_graphic",
    "name": "Graphic Design",
    "category": "Brand & Growth",
    "proficiency": 90,
    "description": "Brand identity marks, visual systems, editorial collateral, and art direction.",
    "orderIndex": 7
  },
  {
    "id": "skill_htmlcssjs",
    "name": "HTML, CSS & JavaScript",
    "category": "Engineering & Web",
    "proficiency": 98,
    "description": "Semantic HTML5, modern CSS architecture, TypeScript, and ES2022 engineering.",
    "orderIndex": 8
  },
  {
    "id": "skill_webdev",
    "name": "Website Development",
    "category": "Engineering & Web",
    "proficiency": 95,
    "description": "Full-stack React, Express, API design, database modeling, and security hardening.",
    "orderIndex": 9
  },
  {
    "id": "skill_seo",
    "name": "SEO Optimization",
    "category": "Brand & Growth",
    "proficiency": 93,
    "description": "Technical SEO, Schema.org JSON-LD, XML sitemaps, Core Web Vitals, and semantic content.",
    "orderIndex": 10
  },
  {
    "id": "skill_branding",
    "name": "Digital Branding",
    "category": "Brand & Growth",
    "proficiency": 92,
    "description": "Positioning, narrative voice, visual identity systems, and cohesive brand ecosystems.",
    "orderIndex": 11
  },
  {
    "id": "skill_problem",
    "name": "Creative Problem Solving",
    "category": "Strategy & Leadership",
    "proficiency": 96,
    "description": "Translating ambiguous hardware, software, and business challenges into reliable solutions.",
    "orderIndex": 12
  }
];

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    "id": "post_quran_and_science",
    "title": "Scientific Signs in the Holy Quran & Cosmology: In Light of Modern Science",
    "titleEn": "Scientific Signs in the Holy Quran & Cosmology: In Light of Modern Science",
    "titleBn": "আল-কোরআনে বৈজ্ঞানিক নিদর্শন ও মহাবিশ্বের সৃষ্টিতত্ত্ব: আধুনিক বিজ্ঞানের আলোকে",
    "slug": "quran-and-science-cosmology",
    "excerpt": "An analytical exploration of cosmic expansion, human embryology, and foundational natural truths accurately reflected in the Holy Quran and confirmed by modern science.",
    "excerptEn": "An analytical exploration of cosmic expansion, human embryology, and foundational natural truths accurately reflected in the Holy Quran and confirmed by modern science.",
    "excerptBn": "মহাবিশ্বের সম্প্রসারণ, ভ্রূণতত্ত্ব এবং প্রাকৃতিক বিজ্ঞানের বিভিন্ন মৌলিক সত্য আল-কোরআনে যেভাবে নিখুঁতভাবে বিবৃত হয়েছে তার একটি গভীর বিশ্লেষণ।",
    "content": "## Quran and Science: Harmony of Truth Without Contradiction\n\nThe Holy Quran is not primarily a textbook of science; it is a book of divine guidance. Yet within its verses lie profound reflections on cosmology, embryology, oceanography, and astronomy that align remarkably with discoveries modern science made centuries later.\n\n## Expansion of the Universe & The Big Bang Model\n\nIn Surah Al-Anbiya (21:30), Allah asks:\n*\"Have those who disbelieved not considered that the heavens and the earth were a joined entity, and We separated them?\"*\n\nModern astrophysics and the Big Bang model confirm that the observable universe originated from a dense unified state and has been expanding ever since—a reality articulated in the Quran over fourteen centuries ago.\n\n## Human Embryology in Quranic Perspective\n\nIn Surah Al-Mu'minun (23:12–14), the sequential stages of human development—*Nutfah* (a drop of fluid), *Alaqah* (a clinging form), and *Mudghah* (a chewed-like substance)—are described with striking precision, resonating deeply with contemporary embryological research.\n\n### Core Research Takeaways\n1. Scientific alignment with the origin and expansion of the cosmos.\n2. The biological centrality of water and the staged development of human life.\n3. Intellectual reflection bridging faith and empirical inquiry.",
    "contentEn": "## Quran and Science: Harmony of Truth Without Contradiction\n\nThe Holy Quran is not primarily a textbook of science; it is a book of divine guidance. Yet within its verses lie profound reflections on cosmology, embryology, oceanography, and astronomy that align remarkably with discoveries modern science made centuries later.\n\n## Expansion of the Universe & The Big Bang Model\n\nIn Surah Al-Anbiya (21:30), Allah asks:\n*\"Have those who disbelieved not considered that the heavens and the earth were a joined entity, and We separated them?\"*\n\nModern astrophysics and the Big Bang model confirm that the observable universe originated from a dense unified state and has been expanding ever since—a reality articulated in the Quran over fourteen centuries ago.\n\n## Human Embryology in Quranic Perspective\n\nIn Surah Al-Mu'minun (23:12–14), the sequential stages of human development—*Nutfah* (a drop of fluid), *Alaqah* (a clinging form), and *Mudghah* (a chewed-like substance)—are described with striking precision, resonating deeply with contemporary embryological research.\n\n### Core Research Takeaways\n1. Scientific alignment with the origin and expansion of the cosmos.\n2. The biological centrality of water and the staged development of human life.\n3. Intellectual reflection bridging faith and empirical inquiry.",
    "contentBn": "## কোরআন ও বিজ্ঞান: কোনো বিরোধ নেই, রয়েছে সত্যের মেলবন্ধন\n\nপবিত্র আল-কোরআন কোনো বিজ্ঞানগ্রন্থ নয়, এটি হেদায়াত বা পথনির্দেশনার গ্রন্থ। তবে এর মধ্যে মহাবিশ্ব সৃষ্টি, ভ্রূণতত্ত্ব, সমুদ্রবিজ্ঞান এবং জ্যোতির্বিজ্ঞান সম্পর্কিত বহু বৈজ্ঞানিক সত্যের ইঙ্গিত রয়েছে, যা আধুনিক বিজ্ঞান বহু শতাব্দী পরে আবিষ্কার করেছে।\n\n## মহাবিশ্বের সম্প্রসারণ ও বিগ ব্যাং তত্ত্ব\n\nসূরা আল-আম্বিয়ার ৩০ নম্বর আয়াতে আল্লাহ তাআলা এরশাদ করেছেন:\n*\"অবিশ্বাসীরা কি লক্ষ্য করে না যে, আসমানসমূহ ও জমিন ওতপ্রোতভাবে মিশে ছিল, অতঃপর আমি উভয়কে পৃথক করে দিলাম?\"*\n\nআধুনিক জ্যোতির্বিজ্ঞান এবং বিগ ব্যাং (Big Bang) তত্ত্ব আজ নিশ্চিত করেছে যে সমগ্র মহাবিশ্ব একসময় একটি একক পুঞ্জীভূত অবস্থায় ছিল এবং পরবর্তীতে তা প্রসারিত হয়েছে। চৌদ্দশ বছর পূর্বে নাযিল হওয়া কোরআনের এই ঘোষণা বিজ্ঞানমনস্ক পাঠকদের অবাক করে।\n\n## মানব ভ্রূণতত্ত্ব ও কোরআনের বর্ণনা\n\nসূরা আল-মুমিনুনের ১২ থেকে ১৪ নম্বর আয়াতে মানব সৃষ্টির ধাপসমূহ—নুতফা (বিন্দু পানি), আলাকা (রক্তপিণ্ড), এবং মুদগাহ (গোশতের টুকরো)—খুব সুচারুভাবে বর্ণনা করা হয়েছে। আধুনিক এমব্রায়োলজি বা ভ্রূণতত্ত্বের গবেষণার সাথে এর নিখুঁত মিল প্রমাণ করে যে এই জ্ঞান সর্বজ্ঞ স্রষ্টা মহান আল্লাহর পক্ষ থেকেই অবতীর্ণ।\n\n### গবেষণার মূল বিষয়সমূহ\n1. মহাবিশ্বের সৃষ্টি ও সম্প্রসারণের বৈজ্ঞানিক সত্য।\n2. জীববিজ্ঞানে পানির ভূমিকা এবং মানব সৃষ্টির ভ্রূণতাত্ত্বিক ধাপ।\n3. বিজ্ঞানমনস্ক মননে কোরআনের বাণীর গভীর প্রভাব ও সত্যতা।",
    "featuredImage": "/src/assets/images/project_aether_web_1797100966174.jpg",
    "imageAlt": "Digital astronomy and cosmos scientific background",
    "category": "Quran & Science",
    "categoryEn": "Quran & Science",
    "categoryBn": "কোরআন ও বিজ্ঞান",
    "tags": [
      "Quran & Science",
      "Cosmology",
      "Islamic Research"
    ],
    "keywords": [
      "Quran and Science",
      "Big Bang in Quran",
      "Embryology in Quran",
      "Islamic Research",
      "কোরআন ও বিজ্ঞান"
    ],
    "seoTitle": "Scientific Signs in the Holy Quran & Cosmology | Nazmul Anam Mollah",
    "seoDescription": "Explore scientific reflections in the Holy Quran on cosmic expansion, the Big Bang, and human embryology alongside modern science.",
    "readingTimeMinutes": 7,
    "authorName": "Nazmul Anam Mollah",
    "status": "published",
    "publishedAt": "2026-12-01",
    "scheduledFor": "",
    "featured": true
  },
  {
    "id": "post_islamic_life_digital",
    "title": "Spiritual Discipline & Worship Balance in the Digital Age",
    "titleEn": "Spiritual Discipline & Worship Balance in the Digital Age",
    "titleBn": "ডিজিটাল যুগে আত্মশুদ্ধি ও ইবাদতের সুব্যবস্থাপনা: একজন মুসলিমের করণীয়",
    "slug": "islamic-life-digital-age-balance",
    "excerpt": "A practical guide for maintaining focus in daily worship, Quran reflection, and spiritual mindfulness amid smartphones and constant notifications.",
    "excerptEn": "A practical guide for maintaining focus in daily worship, Quran reflection, and spiritual mindfulness amid smartphones and constant notifications.",
    "excerptBn": "স্মার্টফোন ও সোশ্যাল মিডিয়ার যুগে কীভাবে ইবাদত, কোরআন তেলাওয়াত এবং আত্মশুদ্ধির ভারসাম্য বজায় রাখা যায় তার একটি সুন্দর জীবনমুখী নির্দেশিকা।",
    "content": "## Challenges of Worship in a Hyper-Connected Era\n\nIn today's digital landscape, the entire world sits in the palm of our hand. Without mindful boundaries, social feeds, alerts, and endless scrolling quietly consume the quiet hours meant for reflection and devotion.\n\n## Spiritual Clarity & Intentional Digital Detox\n\nIslam teaches balance and purposeful stewardship of time. While technology accelerates learning and livelihood, disciplined habits help safeguard tranquility of the heart through regular Quran recitation, remembrance (dhikr), and night prayer.\n\n### Actionable Habits\n- Dedicate at least one distraction-free hour daily to Quran study.\n- Silence non-essential social media notifications before prayer times.\n- Prioritize beneficial knowledge and community service over passive scrolling.",
    "contentEn": "## Challenges of Worship in a Hyper-Connected Era\n\nIn today's digital landscape, the entire world sits in the palm of our hand. Without mindful boundaries, social feeds, alerts, and endless scrolling quietly consume the quiet hours meant for reflection and devotion.\n\n## Spiritual Clarity & Intentional Digital Detox\n\nIslam teaches balance and purposeful stewardship of time. While technology accelerates learning and livelihood, disciplined habits help safeguard tranquility of the heart through regular Quran recitation, remembrance (dhikr), and night prayer.\n\n### Actionable Habits\n- Dedicate at least one distraction-free hour daily to Quran study.\n- Silence non-essential social media notifications before prayer times.\n- Prioritize beneficial knowledge and community service over passive scrolling.",
    "contentBn": "## আধুনিক প্রযুক্তির যুগে ইবাদতের চ্যালেঞ্জ\n\nআজকের ডিজিটাল যুগে আমাদের হাতের মুঠোয় গোটা বিশ্ব। সোশ্যাল মিডিয়া, নোটিফিকেশন এবং অনলাইন দুনিয়ার ব্যস্ততায় আমাদের মূল্যবান সময় কীভাবে পেরিয়ে যায় তা আমরা অনেক সময়ই বুঝতে পারি না। অথচ একজন মুমিনের জীবনে সময়ের সঠিক ব্যবহার অত্যন্ত গুরুত্বপূর্ণ।\n\n## আত্মশুদ্ধি ও ডিজিটাল ডিটক্স\n\nইসলাম আমাদের মধ্যপন্থা অবলম্বন করার শিক্ষা দেয়। প্রযুক্তি যেমন আমাদের জ্ঞান অর্জনে সাহায্য করে, তেমনি অতিরিক্ত ব্যবহার আমাদের ইবাদত ও মনঃসংযোগকে নষ্ট করতে পারে। নিয়মিত কোরআন তিলাওয়াত, জিকির এবং তাহাজ্জুদের মাধ্যমে অন্তরকে পরিশুদ্ধ রাখা জরুরি।\n\n### কার্যকারী টিপস\n- প্রতিদিন অন্তত ১ ঘণ্টা ফোন থেকে দূরে থেকে কোরআন অধ্যয়ন করুন।\n- অপ্রয়োজনীয় সোশ্যাল মিডিয়া নোটিফিকেশন বন্ধ রাখুন।\n- ডিজিটাল গেম বা বিনোদনের চেয়ে দ্বীনি ইলম অর্জনে সময় ব্যয় করুন।",
    "featuredImage": "/src/assets/images/project_prism_brand_1797100965402.jpg",
    "imageAlt": "Peaceful Islamic study environment with Quran and prayer beads",
    "category": "Islamic Life",
    "categoryEn": "Islamic Life",
    "categoryBn": "ইসলামিক জীবন",
    "tags": [
      "Islamic Life",
      "Mindfulness",
      "Digital Balance"
    ],
    "keywords": [
      "Islamic life",
      "Digital detox",
      "Spiritual focus",
      "Quran study",
      "ইসলামিক জীবন"
    ],
    "seoTitle": "Spiritual Discipline & Worship Balance in the Digital Age | Nazmul Anam Mollah",
    "seoDescription": "Learn how to balance daily worship, Quran reflection, and intentional screen habits in a modern smartphone-driven world.",
    "readingTimeMinutes": 5,
    "authorName": "Nazmul Anam Mollah",
    "status": "published",
    "publishedAt": "2026-11-25",
    "scheduledFor": "",
    "featured": true
  },
  {
    "id": "post_mobile_repair_parts",
    "title": "Smartphone Back Shells & Display Repair: Direct China Import Quality Guide",
    "titleEn": "Smartphone Back Shells & Display Repair: Direct China Import Quality Guide",
    "titleBn": "স্মার্টফোন ব্যাকশেল ও ডিসপ্লে রিপেয়ার: চায়না আমদানির কোয়ালিটি গাইড",
    "slug": "smartphone-backshell-display-china-import",
    "excerpt": "How to verify OEM-spec mobile back shells, rear glass housings, and display assemblies, plus direct Shenzhen & Guangzhou sourcing best practices.",
    "excerptEn": "How to verify OEM-spec mobile back shells, rear glass housings, and display assemblies, plus direct Shenzhen & Guangzhou sourcing best practices.",
    "excerptBn": "জেনুইন স্পেসিফিকেশনের মোবাইল ব্যাকশেল, রিয়ার গ্লাস হাউজিং এবং ডিসপ্লে প্যানেল চেনার উপায় ও চীন থেকে আমদানির কৌশল।",
    "content": "## Why Component Quality Defines Every Repair\n\nUsing low-grade aftermarket housings or unstable replacement displays compromises dust sealing, structural fit, and long-term customer trust. Technicians need consistent tolerances and verified glass coatings on every repair.\n\n## Advantages of Direct China Factory Sourcing\n\nImporting directly from vetted factories in Shenzhen and Guangzhou lets repair labs secure OEM-spec back shells, camera ring frames, and OLED modules at wholesale margins—raising repair quality and reliability.",
    "contentEn": "## Why Component Quality Defines Every Repair\n\nUsing low-grade aftermarket housings or unstable replacement displays compromises dust sealing, structural fit, and long-term customer trust. Technicians need consistent tolerances and verified glass coatings on every repair.\n\n## Advantages of Direct China Factory Sourcing\n\nImporting directly from vetted factories in Shenzhen and Guangzhou lets repair labs secure OEM-spec back shells, camera ring frames, and OLED modules at wholesale margins—raising repair quality and reliability.",
    "contentBn": "## মোবাইল রিপেয়ারিংয়ে সঠিক পার্টস নির্বাচন কেন জরুরি?\n\nগ্রাহকের স্মার্টফোন মেরামতের সময় সঠিক মানের ব্যাকশেল ও ডিসপ্লে ব্যবহার করা অত্যন্ত গুরুত্বপূর্ণ। লোকাল মার্কেটে অনেক সময় লো-কোয়ালিটি বা ডুপ্লিকেট পার্টস চলে আসে যা ফোনের স্থায়িত্ব নষ্ট করে।\n\n## চীন থেকে সরাসরি আমদানির সুবিধা\n\nশেনজেন ও গুয়াংজুর সরাসরি ফ্যাক্টরি থেকে জেনুইন ব্যাকশেল ও ওএলইডি ডিসপ্লে ইমপোর্ট করলে সেরা প্রাইসে প্রিমিয়াম কোয়ালিটি নিশ্চিত করা যায়। টেকনিশিয়ানদের জন্য এটি ব্যবসার মান বহু গুণে বাড়িয়ে দেয়।",
    "featuredImage": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
    "imageAlt": "Mobile repair technician workbench with precision tools and back shells",
    "category": "Mobile Hardware",
    "categoryEn": "Mobile Hardware",
    "categoryBn": "মোবাইল হার্ডওয়্যার",
    "tags": [
      "Mobile Repair",
      "China Parts",
      "Back Shells"
    ],
    "keywords": [
      "mobile back shell",
      "China mobile parts import",
      "OLED display repair",
      "smartphone spare parts"
    ],
    "seoTitle": "Smartphone Back Shells & Display Repair: China Import Guide | Nazmul Anam Mollah",
    "seoDescription": "Technician guide to identifying OEM-grade mobile back shells, rear glass housings, and direct China spare parts sourcing.",
    "readingTimeMinutes": 5,
    "authorName": "Nazmul Anam Mollah",
    "status": "published",
    "publishedAt": "2026-11-10",
    "scheduledFor": "",
    "featured": false
  },
  {
    "id": "post_tech_seo_bangla",
    "title": "Google Search Ranking Secrets: Technical SEO & Structured Schema Architecture",
    "titleEn": "Google Search Ranking Secrets: Technical SEO & Structured Schema Architecture",
    "titleBn": "গুগলে ওয়েবসাইট র‍্যাঙ্কিংয়ের সিক্রেট: টেকনিক্যাল এসইও ও স্ট্রাকচার্ড ডাটা",
    "slug": "technical-seo-google-ranking-bangla",
    "excerpt": "Practical implementation of Schema.org JSON-LD, clean canonical URLs, dynamic sitemaps, and Core Web Vitals for top search visibility.",
    "excerptEn": "Practical implementation of Schema.org JSON-LD, clean canonical URLs, dynamic sitemaps, and Core Web Vitals for top search visibility.",
    "excerptBn": "একটি ওয়েবসাইটকে গুগলে টপ র‍্যাঙ্কে নিয়ে যাওয়ার জন্য স্কিমা অর্গ (Schema.org), ক্যাননিক্যাল ইউআরএল এবং সাইটম্যাপের সঠিক ব্যবহার।",
    "content": "## Foundations of Sustainable Search Rankings\n\nGreat articles need sound technical foundations to rank consistently on Google. Clean semantic headings, fast first-paint speed, dynamic XML sitemaps, and Schema.org structured data help search engines index and feature your writing.",
    "contentEn": "## Foundations of Sustainable Search Rankings\n\nGreat articles need sound technical foundations to rank consistently on Google. Clean semantic headings, fast first-paint speed, dynamic XML sitemaps, and Schema.org structured data help search engines index and feature your writing.",
    "contentBn": "## গুগলে র‍্যাঙ্কিংয়ের মূল চাবিকাঠি\n\nএসইও (SEO) বা সার্চ ইঞ্জিন অপ্টিমাইজেশন ছাড়া ডিজিটাল দুনিয়ায় টিকে থাকা প্রায় অসম্ভব। সঠিক টেকনিক্যাল এসইও আর্কিটেকচার এবং ফাস্ট পেজ স্পিড গুগলের প্রথম পাতায় আসার পথ সুগম করে।",
    "featuredImage": "/src/assets/images/project_nexus_ui_1797100965195.jpg",
    "imageAlt": "SEO analytics dashboard and ranking metrics on screen",
    "category": "Tech & Software",
    "categoryEn": "Tech & Software",
    "categoryBn": "টেক ও সফটওয়্যার",
    "tags": [
      "Technical SEO",
      "Google Ranking",
      "Web Performance"
    ],
    "keywords": [
      "Technical SEO",
      "Google Ranking",
      "Schema.org JSON-LD",
      "Sitemap XML"
    ],
    "seoTitle": "Google Search Ranking Secrets: Technical SEO & Schema.org | Nazmul Anam Mollah",
    "seoDescription": "Master Technical SEO, Schema.org structured data, canonical URLs, and XML sitemaps for higher Google search rankings.",
    "readingTimeMinutes": 6,
    "authorName": "Nazmul Anam Mollah",
    "status": "published",
    "publishedAt": "2026-10-18",
    "scheduledFor": "",
    "featured": false
  }
];

export const DEFAULT_MEDIA_ASSETS: MediaAssetItem[] = [
  {
    "id": "media_portrait",
    "name": "Nazmul Anam Mollah Studio Portrait",
    "url": "/assets/brand/nazmul-anam-mollah-portrait.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 171911,
    "folder": "Brand",
    "altText": "Nazmul Anam Mollah — Web Developer, Graphics Designer & Mobile Master portrait",
    "uploadedByUid": "system"
  },
  {
    "id": "media_it_services_banner",
    "name": "Smartphone & Website Solutions IT Services Banner",
    "url": "/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg",
    "mimeType": "image/jpeg",
    "sizeBytes": 657186,
    "folder": "Brand",
    "altText": "Nazmul Anam Mollah Smartphone and Website Solutions IT Services banner",
    "uploadedByUid": "system"
  },
  {
    "id": "media_coding_training_banner",
    "name": "Web & Mobile Coding Training Banner",
    "url": "/assets/brand/nazmul-anam-mollah-web-mobile-coding-training.jpeg",
    "mimeType": "image/jpeg",
    "sizeBytes": 694651,
    "folder": "Brand",
    "altText": "Nazmul Anam Mollah Web and Mobile Coding Development Training banner",
    "uploadedByUid": "system"
  },
  {
    "id": "media_nexus",
    "name": "Nexus Spatial Analytics UI",
    "url": "/src/assets/images/project_nexus_ui_1797100965195.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 210000,
    "folder": "Portfolio",
    "altText": "Nexus Spatial Analytics dashboard monitor showcase",
    "uploadedByUid": "admin_primary"
  },
  {
    "id": "media_aether",
    "name": "Aether Technology Flagship",
    "url": "/src/assets/images/project_aether_web_1797100966174.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 198000,
    "folder": "Portfolio",
    "altText": "Aether digital agency website on aluminum laptop",
    "uploadedByUid": "admin_primary"
  },
  {
    "id": "media_prism",
    "name": "Prism Brand Identity Specimen",
    "url": "/src/assets/images/project_prism_brand_1797100965402.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 220000,
    "folder": "Portfolio",
    "altText": "Prism brand identity print stationery and grid specimen",
    "uploadedByUid": "admin_primary"
  },
  {
    "id": "media_studio",
    "name": "Future Interfaces Studio",
    "url": "/src/assets/images/blog_future_interfaces_1797100965487.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 260000,
    "folder": "Blog",
    "altText": "Glass architectural design studio at twilight",
    "uploadedByUid": "admin_primary"
  },
  {
    "id": "media_mobile_parts",
    "name": "China Mobile Back Shells & Spare Parts",
    "url": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 235000,
    "folder": "Store",
    "altText": "OEM smartphone rear glass back shells and replacement spare parts imported from China",
    "uploadedByUid": "admin_primary"
  },
  {
    "id": "media_repair_bench",
    "name": "Mobile Phone & Software Repair Workbench",
    "url": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
    "mimeType": "image/jpeg",
    "sizeBytes": 250000,
    "folder": "Workshop",
    "altText": "Mobile hardware micro-soldering and firmware diagnostic technician station",
    "uploadedByUid": "admin_primary"
  }
];

export const DEFAULT_VIDEOS_CONFIG: VideosConfig = {
  "channelUrl": "https://www.youtube.com/@anamztechzone",
  "channelHandle": "@anamztechzone",
  "channelTitle": "Anamz Tech Zone",
  "channelAvatar": "https://yt3.googleusercontent.com/eu45uvAOt3Y0OXZq7tNuf0bZLtBICnmN4gnKzgOkt9KUJAR3XWwd_69oe7TCHE6cUQR3G9NWnw=s900-c-k-c0x00ffffff-no-rj",
  "sectionTitle": "Anamz Tech Zone · Video Channel",
  "sectionSubtitle": "Anamz Tech Zone (ATZ) — technology tips, tricks, tutorials, mobile software guides, and solutions to common tech problems.",
  "videos": [
    {
      "id": "yt_R10fGCkMEjw",
      "title": "Get a new number from Brilliant App – Anamz Tech Zone",
      "rawTitle": "Get a new number from Brilliant App |Anamz Tech Zone|",
      "youtubeUrl": "https://www.youtube.com/watch?v=R10fGCkMEjw",
      "videoId": "R10fGCkMEjw",
      "category": "Anamz Tech Zone",
      "description": "#brilliant #brilliantphone #brilliant_new_number",
      "publishedAt": "2022-09-30",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/R10fGCkMEjw/hqdefault.jpg",
      "featured": true
    },
    {
      "id": "yt_He5sd8EIV4c",
      "title": "Cyberlink Power Director Open Problem – mfc110u.dll missing – System Error",
      "rawTitle": "Cyberlink Power Director Open Problem/mfc110u.dll missing/ System Error |ATZ|",
      "youtubeUrl": "https://www.youtube.com/watch?v=He5sd8EIV4c",
      "videoId": "He5sd8EIV4c",
      "category": "Anamz Tech Zone",
      "description": "Topic: Cyberlink Power Director Open Problem/mfc110u.dll missing/ System Error \n\nSource & Data Link :\nhttps://www.dll-files.com/mfc110u.dll.html\nhttps://www.dll-files.com/mfc110.dll.html\n\n\n\n\nMy Facebook Account : https://www.facebook.com/techmaster.nazmulanamm",
      "publishedAt": "2022-04-10",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/He5sd8EIV4c/hqdefault.jpg",
      "featured": true
    },
    {
      "id": "yt_mLzXotYgOuU",
      "title": "Freenom Domain Registration - All Error Solve 2022 Latest Update",
      "rawTitle": "Freenom Domain Registration - All Error Solve |ATZ| 2022 Latest Update",
      "youtubeUrl": "https://www.youtube.com/watch?v=mLzXotYgOuU",
      "videoId": "mLzXotYgOuU",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-12-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/mLzXotYgOuU/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_I9i8JnogYN0",
      "title": "How to create an animation move? – Anamz Tech Zone",
      "rawTitle": "How to create an animation move?",
      "youtubeUrl": "https://www.youtube.com/watch?v=I9i8JnogYN0",
      "videoId": "I9i8JnogYN0",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-12-02",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/I9i8JnogYN0/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_x-JE9ssmJt0",
      "title": "How to create a splash screen? – SKETCHWARE – Anamz Tech Zone",
      "rawTitle": "How to create a splash screen? |SKETCHWARE|",
      "youtubeUrl": "https://www.youtube.com/watch?v=x-JE9ssmJt0",
      "videoId": "x-JE9ssmJt0",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-12-01",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/x-JE9ssmJt0/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_STp1FI760s8",
      "title": "How to create button to any website – url – Sketchware",
      "rawTitle": "How to create button to any website/url | Sketchware | Anamz Tech Zone",
      "youtubeUrl": "https://www.youtube.com/watch?v=STp1FI760s8",
      "videoId": "STp1FI760s8",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-11-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/STp1FI760s8/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_w1ZDrCAWolA",
      "title": "How to create a simple browser – Create Your Own Browser – Sketchware",
      "rawTitle": "How to create a simple browser | Create Your Own Browser | Sketchware | Anamz Tech Zone",
      "youtubeUrl": "https://www.youtube.com/watch?v=w1ZDrCAWolA",
      "videoId": "w1ZDrCAWolA",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-11-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/w1ZDrCAWolA/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_NG0kTAk-PK8",
      "title": "How to create a button activity – Easy Activity Program – Sketchware",
      "rawTitle": "How to create a button activity | Easy Activity Program| Sketchware | Anamz Tech Zone",
      "youtubeUrl": "https://www.youtube.com/watch?v=NG0kTAk-PK8",
      "videoId": "NG0kTAk-PK8",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-11-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/NG0kTAk-PK8/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_knMW2VNNOz4",
      "title": "Transform Any Website (Website-Blog-YT Channel) Into App – Webview Tutorial -01 – Sketchware",
      "rawTitle": "Transform Any Website (Website-Blog-YT Channel) Into App | Webview Tutorial -01 | Sketchware |",
      "youtubeUrl": "https://www.youtube.com/watch?v=knMW2VNNOz4",
      "videoId": "knMW2VNNOz4",
      "category": "Anamz Tech Zone",
      "description": "Topics: Transform Any Website (Website-Blog-YT Channel) Into App | Webview Tutorial -01 | Sketchware App Builder | Anamz Tech Zone\n\nApps Link: shorturl.at/gBPV0",
      "publishedAt": "2021-11-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/knMW2VNNOz4/hqdefault.jpg",
      "featured": false
    },
    {
      "id": "yt_dEPnzWoVYNY",
      "title": "Create Your Own App With Sketchware – Apps Development Free Course – Intro",
      "rawTitle": "Create Your Own App With Sketchware |Apps Development Free Course| Intro",
      "youtubeUrl": "https://www.youtube.com/watch?v=dEPnzWoVYNY",
      "videoId": "dEPnzWoVYNY",
      "category": "Anamz Tech Zone",
      "description": "",
      "publishedAt": "2021-11-29",
      "duration": "YouTube",
      "thumbnailUrl": "https://i.ytimg.com/vi/dEPnzWoVYNY/hqdefault.jpg",
      "featured": false
    }
  ],
  "lastSyncedAt": "2026-12-23T17:02:48.946Z"
};

export const DEFAULT_ECOMMERCE_CONFIG: EcommerceConfig = {
  "sectionTitle": "China Mobile Parts, Back Shells & Connected Stores",
  "sectionSubtitle": "We directly import OEM-grade mobile back shells, rear glass housings, OLED/LCD displays, batteries, and repair spare parts from China—available for retail and technician wholesale across our connected e-commerce platforms.",
  "platforms": [
    {
      "id": "plat_daraz",
      "name": "Daraz Flagship Store",
      "handle": "@anamztechzone",
      "tagline": "China-imported mobile back shells, spare parts & tech gear with nationwide Bangladesh delivery.",
      "storeUrl": "https://www.daraz.com.bd/",
      "region": "Bangladesh",
      "verified": true
    },
    {
      "id": "plat_amazon",
      "name": "Amazon Brand Storefront",
      "handle": "Anam Studio Gear",
      "tagline": "Curated workstation tools, audio hardware & technician accessories shipped worldwide.",
      "storeUrl": "https://www.amazon.com/",
      "region": "Global",
      "verified": true
    },
    {
      "id": "plat_shopify",
      "name": "Shopify Direct Store",
      "handle": "shop.nazmulanammollah.dev",
      "tagline": "Direct wholesale & retail storefront for China-sourced mobile housings, back shells & UI kits.",
      "storeUrl": "https://www.shopify.com/",
      "region": "Worldwide",
      "verified": true
    },
    {
      "id": "plat_pickaboo",
      "name": "Pickaboo Partner Hub",
      "handle": "Anamz Tech Partner",
      "tagline": "Authentic smartphone parts, back covers, displays & warranty-backed accessories.",
      "storeUrl": "https://www.pickaboo.com/",
      "region": "Bangladesh",
      "verified": true
    }
  ],
  "products": [
    {
      "id": "prod_china_backshell",
      "title": "OEM Smartphone Rear Back Shell & Housing Glass (China Direct Import)",
      "category": "Mobile Back Shells & Parts",
      "platformName": "Daraz Flagship Store",
      "price": 1450,
      "currency": "BDT",
      "stockStatus": "In Stock",
      "summary": "Factory-grade China-imported rear glass back shells & mid-frames for iPhone, Samsung, Xiaomi & Vivo.",
      "description": "Imported directly from vetted Shenzhen manufacturers with precision camera bezel cutouts, factory adhesive pre-applied, and multi-model wholesale packs available for mobile repair shops.",
      "imageUrl": "/src/assets/images/mobile_parts_backshell_1797104753272.jpg",
      "buyUrl": "https://www.daraz.com.bd/",
      "featured": true
    },
    {
      "id": "prod_china_parts_kit",
      "title": "China Direct OLED Display, Charging Flex & IC Spare Parts Lot",
      "category": "Mobile Back Shells & Parts",
      "platformName": "Pickaboo Partner Hub",
      "price": 2800,
      "currency": "BDT",
      "stockStatus": "In Stock",
      "summary": "Quality-checked replacement screens, charging port flex cables, and original-spec smartphone spare parts.",
      "description": "Sourced directly from China parts hubs and bench-tested in our repair lab before dispatch so mobile technicians receive zero-defect spare components.",
      "imageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
      "buyUrl": "https://www.pickaboo.com/",
      "featured": true
    },
    {
      "id": "prod_kbd_hub",
      "title": "Precision Matte Mechanical Keyboard & USB-C Dock Bundle",
      "category": "Workstation Gear",
      "platformName": "Daraz Flagship Store",
      "price": 12500,
      "currency": "BDT",
      "stockStatus": "In Stock",
      "summary": "Anodized CNC aluminum 75% tactile keyboard paired with an 8-in-1 4K USB-C desktop hub.",
      "description": "Engineered for developers and technicians who demand low-latency typing precision and single-cable laptop docking with 100W Power Delivery.",
      "imageUrl": "/src/assets/images/product_tech_workstation_1797103283146.jpg",
      "buyUrl": "https://www.daraz.com.bd/",
      "featured": true
    },
    {
      "id": "prod_audio_set",
      "title": "Auralis Studio Wireless ANC Headphones + Mini DAC",
      "category": "Audio Hardware",
      "platformName": "Amazon Brand Storefront",
      "price": 189,
      "currency": "USD",
      "stockStatus": "In Stock",
      "summary": "Reference-tuned wireless monitoring headphones paired with a brushed aluminum desktop DAC.",
      "description": "Balanced studio sound signature with hybrid active noise cancellation, 45-hour battery life, and zero-latency wired USB-C DAC mode.",
      "imageUrl": "/src/assets/images/product_audio_studio_1797103283359.jpg",
      "buyUrl": "https://www.amazon.com/",
      "featured": false
    },
    {
      "id": "prod_ui_kit",
      "title": "Nexus Spatial Design System & React UI Kit",
      "category": "Digital Products",
      "platformName": "Shopify Direct Store",
      "price": 79,
      "currency": "USD",
      "stockStatus": "In Stock",
      "summary": "120+ Figma & Tailwind v4 React components with WCAG AA light/dark semantic tokens.",
      "description": "Complete commercial license UI system including dashboard templates, tabular data tables, SEO helpers, and motion presets.",
      "imageUrl": "/src/assets/images/project_nexus_ui_1797100965195.jpg",
      "buyUrl": "https://www.shopify.com/",
      "featured": false
    },
    {
      "id": "prod_software_service",
      "title": "Mobile Software Flashing, Firmware & Board Diagnostic Pass",
      "category": "Technician Services",
      "platformName": "Shopify Direct Store",
      "price": 25,
      "currency": "USD",
      "stockStatus": "In Stock",
      "summary": "Professional mobile OS recovery, firmware restoration, and hardware diagnostic consultation.",
      "description": "Remote software diagnostic guidance or in-lab smartphone hardware & software repair covering Android and iOS devices.",
      "imageUrl": "/src/assets/images/mobile_repair_bench_1797104754163.jpg",
      "buyUrl": "https://www.shopify.com/",
      "featured": false
    }
  ]
};
