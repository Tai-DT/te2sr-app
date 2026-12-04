import { LivePricing, SceneSpec, VideoVariant } from './types';

export const fmtVnd = (v: number): string =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}tr` : `${Math.round(v / 1000)}k`;

export function buildScenes(variant: VideoVariant, p: LivePricing): SceneSpec[] {
  if (variant === 'proof-vi') {
    return [
      {
        badge: 'Cảnh báo Play Console',
        tone: 'warning',
        title: 'Mắc kẹt vòng 14 ngày?',
        subtitle: 'Tải build lên chưa tính giờ — thiếu 1 tester thật là đồng hồ dừng ngay.',
        kind: 'hook_trap',
        proofImage: 'proof/01-playconsole-du-3-dieu-kien.jpg',
        proofAlt: 'Play Console 3 điều kiện Closed Testing',
        metrics: [
          { label: 'Tester yêu cầu', value: '12+ máy thật', accent: '#60A5FA' },
          { label: 'Thời gian chạy', value: '14 ngày liên tục', accent: '#34D399' },
        ],
        footerNote: `Google Play từ ${fmtVnd(p.playBasic.vnd)} · App Store từ ${fmtVnd(p.iosGuide.vnd)}`,
      },
      {
        badge: '100% Thiết bị Android thật',
        tone: 'primary',
        title: 'Không máy ảo, không bot farm',
        subtitle: '15–20 máy thật Samsung, Xiaomi, Pixel mở app tương tác hằng ngày suốt 14 ngày.',
        kind: 'proof_devices',
        proofImage: 'proof/02-playconsole-duoc-cap-quyen-phat-hanh.jpg',
        proofAlt: 'Play Console được cấp quyền phát hành chính thức',
        bullets: [
          '12 tester chính + 3 tester dự phòng thay thế miễn phí 12–24h',
          'Ảnh & log phản hồi thực tế phục vụ xét duyệt Production',
        ],
        footerNote: `Tài khoản cá nhân mới cần 12 tester × 14 ngày`,
      },
      {
        badge: 'Nghiệm thu & Questionnaire',
        tone: 'success',
        title: 'Đủ 3 điều kiện & Mở Production',
        subtitle: 'Hỗ trợ soạn trả lời bộ câu hỏi Play Console và đồng bộ cả App Store iOS.',
        kind: 'proof_logs',
        proofImage: 'proof/03-phat-hanh-3-quoc-gia.jpg',
        proofAlt: 'Phát hành ứng dụng đa quốc gia trên Google Play Console',
        bullets: [
          'Bảo hành chạy lại miễn phí từ gói Tiêu chuẩn',
          'Chia 2 đợt 50% + 50% từ gói Tiêu chuẩn trở lên',
        ],
        footerNote: `Phát hành đa quốc gia · Bảo hành theo điều kiện rõ ràng`,
      },
      {
        badge: 'Bảng giá ra mắt giai đoạn đầu',
        tone: 'primary',
        title: 'Lên Store nhanh — chi phí tối ưu',
        subtitle: 'Giá ưu đãi cho đợt khách đầu tiên, không chi phí ẩn.',
        kind: 'pricing_endcard',
        pricingCards: [
          { name: 'Google Play Testing', sub: '15–20 máy thật × 14 ngày', price: `Từ ${fmtVnd(p.playBasic.vnd)} ($${p.playBasic.usd})` },
          { name: 'App Store iOS', sub: 'Hướng dẫn đến trọn gói', price: `Từ ${fmtVnd(p.iosGuide.vnd)} ($${p.iosGuide.usd})` },
          { name: 'Combo 2 Store', sub: 'Play Standard + iOS Full', price: `${fmtVnd(p.combo.vnd)} ($${p.combo.usd})`, featured: true },
          { name: 'Marketing App', sub: 'ASO · Video · Seeding · Ads', price: `Từ ${fmtVnd(p.mktLaunch.vnd)} ($${p.mktLaunch.usd})` },
        ],
        ctaText: 'TE2SR.COM · Đặt lịch chạy ngay',
        footerNote: 'Hoàn 100% gói Cơ bản nếu không đủ 12 tester',
      },
    ];
  }

  if (variant === 'clock-en') {
    return [
      {
        badge: 'Play Console Reality Check',
        tone: 'warning',
        title: 'Build Upload Does NOT Start Day 1',
        subtitle: 'Google starts counting only after 12+ opted-in testers actively stay enrolled for 14 continuous days.',
        kind: 'hook_trap',
        proofImage: 'proof/01-playconsole-du-3-dieu-kien.jpg',
        proofAlt: 'Google Play Console closed testing criteria cleared',
        metrics: [
          { label: 'Active Devices', value: '15–20 Physical', accent: '#60A5FA' },
          { label: 'Continuous Run', value: '14 Days Unbroken', accent: '#34D399' },
        ],
        footerNote: `Closed Testing from $${p.playBasic.usd} · iOS from $${p.iosGuide.usd}`,
      },
      {
        badge: 'Real Hardware Guarantee',
        tone: 'primary',
        title: 'Zero Emulators. Zero Click Farms.',
        subtitle: 'Every seat runs on a real Android phone with 24h free backup swap if any tester drops.',
        kind: 'proof_devices',
        proofImage: 'proof/app-tren-store-link.png',
        proofAlt: 'Live app published on Google Play Store',
        bullets: [
          'Human feature testing + crash & UI feedback logs',
          'Protects your Google Play Integrity & developer trust score',
        ],
        footerNote: '100% physical Android hardware cohorts',
      },
      {
        badge: 'Production Access Cleared',
        tone: 'success',
        title: 'Custom Production Answers & Bug Logs',
        subtitle: 'We help craft concise Play Console Production questionnaire answers plus iOS App Store guidance.',
        kind: 'proof_logs',
        proofImage: 'proof/duoc-cap-quyen-link.png',
        proofAlt: 'Production access approved in Google Play Console',
        bullets: [
          'Free 14-day re-run warranty on Standard & Production Pro',
          '50% + 50% milestone split on Standard+ packages',
        ],
        footerNote: 'Structured QA deliverables ready for review',
      },
      {
        badge: 'Early-Stage Launch Pricing',
        tone: 'primary',
        title: 'Ship Both Stores Without Delays',
        subtitle: 'Transparent launch rates tailored for indie devs and early cohorts.',
        kind: 'pricing_endcard',
        pricingCards: [
          { name: 'Google Play Closed Test', sub: '15–20 real devices × 14d', price: `From $${p.playBasic.usd} (Pro $${p.playFull.usd})` },
          { name: 'App Store iOS', sub: 'Guided to Done-for-you', price: `From $${p.iosGuide.usd} (Full $${p.iosFull.usd})` },
          { name: 'Dual-Store Combo', sub: 'Play Standard + iOS Full', price: `$${p.combo.usd} (Save $15)`, featured: true },
          { name: 'App Marketing & ASO', sub: 'ASO · Video · Seeding · Ads', price: `From $${p.mktLaunch.usd} – $${p.mktAds.usd}` },
        ],
        ctaText: 'Book Your Cohort at TE2SR.COM',
        footerNote: 'Zero bots · Direct store fee paid to Google/Apple',
      },
    ];
  }

  if (variant === 'explainer-en') {
    return [
      {
        badge: 'End-to-End Mobile App Launch',
        tone: 'warning',
        title: 'From Closed Testing to Dual-Store Release',
        subtitle: 'Clear Google Play 12-tester closed testing, pass App Store review, and launch ASO under one team.',
        kind: 'hook_trap',
        proofImage: 'proof/du-3-dieu-kien-link.png',
        proofAlt: 'TE2SR 3 closed testing criteria passed',
        metrics: [
          { label: 'Play Closed Testing', value: '15–20 Devices / 14d', accent: '#60A5FA' },
          { label: 'Milestone Billing', value: '50% + 50% Split', accent: '#34D399' },
        ],
        footerNote: `Google Play from $${p.playBasic.usd} · iOS from $${p.iosGuide.usd}`,
      },
      {
        badge: 'Real Device Proof',
        tone: 'primary',
        title: 'Real Testers + Structured Feedback Logs',
        subtitle: 'Real Android hardware sessions keep your 14-day clock uninterrupted with actionable UX & crash logs.',
        kind: 'proof_devices',
        proofImage: 'proof/02-playconsole-duoc-cap-quyen-phat-hanh.jpg',
        proofAlt: 'Production approval on Google Play',
        bullets: [
          'Pre-flight Data Safety, Privacy Policy & Target API checks',
          'Bespoke Production Questionnaire drafting & free re-run backup',
        ],
        footerNote: '100% policy-compliant human testing',
      },
      {
        badge: 'App Store + Compliant Growth',
        tone: 'success',
        title: 'iOS Connect Setup & Launch Marketing',
        subtitle: 'Fix Guideline 2.1 / 4.2 hurdles, publish both stores, and launch with ASO & Remotion/OpenMontage promos.',
        kind: 'proof_logs',
        proofImage: 'proof/03-phat-hanh-3-quoc-gia.jpg',
        proofAlt: 'Multi-country Play Store release',
        bullets: [
          'Certificates, screenshots, privacy labels & rejection responses',
          '30+ ASO keywords, community seeding & Google/Apple Ads setup',
        ],
        footerNote: 'Strict ban on fake or incentivized 5-star reviews',
      },
      {
        badge: 'Transparent Early-Stage Pricing',
        tone: 'primary',
        title: 'Predictable Launch Pricing for Indie & Studio Apps',
        subtitle: 'Start with a single Play cohort or bundle both stores plus organic growth.',
        kind: 'pricing_endcard',
        pricingCards: [
          { name: 'Google Play Testing', sub: 'Basic / Standard / Pro', price: `$${p.playBasic.usd} · $${p.playStandard.usd} · $${p.playFull.usd}` },
          { name: 'App Store iOS', sub: 'Guided / Done-for-you', price: `$${p.iosGuide.usd} · $${p.iosFull.usd}` },
          { name: 'Dual-Store Combo', sub: 'Combo / Combo Pro', price: `$${p.combo.usd} · $${p.comboPro.usd}`, featured: true },
          { name: 'App Marketing', sub: 'Launch / Growth / Ads', price: `$${p.mktLaunch.usd} · $${p.mktGrowth.usd} · $${p.mktAds.usd}` },
        ],
        ctaText: 'Visit TE2SR.COM Today',
        footerNote: 'Bank VietQR & Binance Pay USDT supported',
      },
    ];
  }

  if (variant === 'marketing-vi') {
    return [
      {
        badge: 'App Marketing & Tăng Trưởng',
        tone: 'warning',
        title: 'App đã lên Store nhưng chưa có user?',
        subtitle: '90% app indie chìm vì thiếu ASO, ảnh chuyển đổi thấp và không có video ra mắt.',
        kind: 'marketing_hook',
        proofImage: 'proof/app-tren-store-link.png',
        proofAlt: 'App hiển thị trực tiếp trên Store',
        metrics: [
          { label: 'Từ khoá ASO', value: '30+ High-Intent', accent: '#60A5FA' },
          { label: 'Cam kết chính sách', value: '0 Bot · 0 Review Ảo', accent: '#34D399' },
        ],
        footerNote: `Gói Marketing giai đoạn đầu chỉ từ ${fmtVnd(p.mktLaunch.vnd)} ($${p.mktLaunch.usd})`,
      },
      {
        badge: 'ASO & Video Remotion/OpenMontage',
        tone: 'primary',
        title: 'Tối ưu Storefront & Video Promo 30–45s',
        subtitle: 'Nghiên cứu 30+ từ khoá, thiết kế 6 screenshot chuyển đổi cao & dựng video dọc chuyên nghiệp.',
        kind: 'marketing_aso',
        bullets: [
          'Chuẩn hoá Title, Subtitle, Short/Full Description song ngữ Việt–Anh',
          'Bản địa hoá đa ngôn ngữ + Landing Page giới thiệu app',
          'Video dọc 9:16 dựng bằng Remotion / OpenMontage cho TikTok, Reels & Shorts',
        ],
        footerNote: 'Tăng tỷ lệ click & cài đặt tự nhiên bền vững',
      },
      {
        badge: 'Seeding Thật & Chạy Ads Chuẩn',
        tone: 'success',
        title: 'Ra mắt cộng đồng & Google/Apple Ads',
        subtitle: 'Đưa app tới đúng người dùng qua Product Hunt, Reddit, nhóm Dev & chiến dịch tìm kiếm.',
        kind: 'marketing_seeding',
        bullets: [
          'Cài đặt Google App Campaigns & Apple Search Ads + Firebase/SKAdNetwork',
          '3 mẫu creative A/B + tối ưu CPI/ROAS liên tục 14 ngày đầu',
          'Tuyệt đối không dùng bot, click ảo hay mua review 5 sao vi phạm Store',
        ],
        footerNote: 'Ngân sách Ads khách trả trực tiếp cho Google/Apple',
      },
      {
        badge: 'Gói Marketing App Giai Đoạn Đầu',
        tone: 'primary',
        title: '3 Gói Tăng Trưởng — Chia 2 Đợt 50% + 50%',
        subtitle: 'Đầy đủ hợp đồng dịch vụ, bàn giao source & báo cáo chỉ số minh bạch.',
        kind: 'pricing_endcard',
        pricingCards: [
          { name: 'Launch ASO Kit', sub: '30+ từ khoá · 6 screenshot · Banner', price: `${fmtVnd(p.mktLaunch.vnd)} ($${p.mktLaunch.usd})` },
          { name: 'Growth & Seeding', sub: 'ASO 4 ngôn ngữ · Video Remotion · Seeding', price: `${fmtVnd(p.mktGrowth.vnd)} ($${p.mktGrowth.usd})`, featured: true },
          { name: 'Full Ads & Launch', sub: 'Full Growth + Google/Apple Ads 14 ngày', price: `${fmtVnd(p.mktAds.vnd)} ($${p.mktAds.usd})` },
        ],
        ctaText: 'Đăng ký tại TE2SR.COM/services/promotion',
        footerNote: 'Ưu đãi giai đoạn đầu · An toàn tài khoản 100%',
      },
    ];
  }

  if (variant === 'zalo-case-vi') {
    return [
      {
        badge: 'Câu hỏi thật từ Zalo',
        tone: 'primary',
        title: 'Test app thật hay chỉ bấm cho có?',
        subtitle: 'Chạy luồng thật trên thiết bị Android vật lý và bàn giao báo cáo lỗi UI/UX chi tiết.',
        kind: 'hook_trap',
        proofImage: 'proof/06-google-play-7min-workout.jpg',
        proofAlt: 'Thiết bị Android thật Samsung Galaxy đang test app trên Google Play',
        metrics: [
          { label: 'Thiết bị test', value: 'Android thật + ADB', accent: '#60A5FA' },
          { label: 'Nghiệm thu', value: 'File báo cáo UI/UX', accent: '#34D399' },
        ],
        footerNote: `Google Play từ ${fmtVnd(p.playBasic.vnd)} · App Store từ ${fmtVnd(p.iosGuide.vnd)}`,
      },
      {
        badge: 'Case debug bản Release',
        tone: 'warning',
        title: 'APK Debug mượt — Bản Store lại crash!',
        subtitle: 'Soi base.apk bằng apkanalyzer: phát hiện R8 xóa constructor Room *_Impl và gửi rule ProGuard fix kịp thời.',
        kind: 'proof_devices',
        proofImage: 'proof/01-playconsole-du-3-dieu-kien.jpg',
        proofAlt: 'Play Console closed testing production checks',
        bullets: [
          'Không bỏ mặc dev khi bản Closed Testing bị văng ngay màn hình mở đầu',
          'Hỗ trợ kiểm tra cấu hình nếu app không có màn hình tự đăng ký',
        ],
        footerNote: 'Kinh nghiệm hỗ trợ dev Việt 1-1 thực chiến',
      },
      {
        badge: '3 nhầm lẫn ngày đầu',
        tone: 'success',
        title: 'Play Console trễ 48h & Nhầm Internal',
        subtitle: 'Hai ngày đầu dashboard thường trễ số liệu — phân biệt kỹ Internal với Closed Testing & Tài khoản Tổ chức.',
        kind: 'proof_logs',
        proofImage: 'proof/04-playconsole-tong-quan.jpg',
        proofAlt: 'Play Console dashboard overview',
        bullets: [
          'Tài khoản Organization trên Play Store được miễn quy tắc 12 tester',
          'Giữ đủ 12+ máy tương tác đều sau mỗi lần cập nhật build giữa kỳ',
        ],
        footerNote: 'Cọc 50% khi đủ tester — 50% khi duyệt (gói từ 590k)',
      },
      {
        badge: 'Bảng giá minh bạch 50/50',
        tone: 'primary',
        title: 'Đồng hành tới khi app live chính thức',
        subtitle: 'Hỗ trợ trọn vòng Google Play, App Store iOS và ASO ra mắt tự nhiên.',
        kind: 'pricing_endcard',
        pricingCards: [
          { name: 'Google Play Testing', sub: '15–20 máy thật × 14 ngày', price: `Từ ${fmtVnd(p.playBasic.vnd)} ($${p.playBasic.usd})` },
          { name: 'App Store iOS', sub: 'Hướng dẫn đến trọn gói', price: `Từ ${fmtVnd(p.iosGuide.vnd)} ($${p.iosGuide.usd})` },
          { name: 'Combo 2 Store', sub: 'Play Standard + iOS Full', price: `${fmtVnd(p.combo.vnd)} ($${p.combo.usd})`, featured: true },
          { name: 'Marketing App', sub: 'ASO · Video · Seeding · Ads', price: `Từ ${fmtVnd(p.mktLaunch.vnd)} ($${p.mktLaunch.usd})` },
        ],
        ctaText: 'Nhắn Zalo hoặc đặt tại TE2SR.COM',
        footerNote: 'Bảo hành chạy lại miễn phí theo đúng chính sách từng gói',
      },
    ];
  }

  // marketing-en (16:9 / global)
  return [
    {
      badge: 'Policy-Compliant App Marketing',
      tone: 'warning',
      title: 'Approved on the Stores. Now Get Real Installs.',
      subtitle: 'Turn passive Store visitors into organic installs with ASO, motion video, and compliant launch seeding.',
      kind: 'marketing_hook',
      proofImage: 'proof/app-tren-store-link.png',
      proofAlt: 'Live mobile app published cleanly',
      metrics: [
        { label: 'Keyword Audit', value: '30+ ASO Terms', accent: '#60A5FA' },
        { label: 'Policy Safe', value: 'Zero Fake Reviews', accent: '#34D399' },
      ],
      footerNote: `Early-stage App Marketing from $${p.mktLaunch.usd}`,
    },
    {
      badge: 'ASO + Remotion/OpenMontage Video',
      tone: 'primary',
      title: 'Storefront Conversion Kit & Motion Promo Video',
      subtitle: 'High-converting titles, 6 branded Store screenshots, 4-language localization, and 30–45s motion video.',
      kind: 'marketing_aso',
      bullets: [
        'Top-5 competitor gap analysis & In-App Review API trigger setup',
        'Remotion / OpenMontage vertical & horizontal launch video + landing page',
      ],
      footerNote: 'Built to boost Play Store & App Store conversion rates',
    },
    {
      badge: 'Organic Launch & Search Ads Setup',
      tone: 'success',
      title: 'Community Seeding + Google/Apple Ads Tracking',
      subtitle: 'Launch across Product Hunt, Reddit & dev groups, plus Firebase/SKAdNetwork conversion tracking.',
      kind: 'marketing_seeding',
      bullets: [
        'Google App Campaigns & Apple Search Ads setup + 3 A/B creatives',
        '14-day impression, CPI & conversion optimization report',
      ],
      footerNote: 'Ad spend paid directly to Google/Apple — zero markup',
    },
    {
      badge: 'App Marketing Early-Stage Pricing',
      tone: 'primary',
      title: 'Launch, Seed & Scale Safely from $45',
      subtitle: 'Split 50% to start and 50% on deliverables handover.',
      kind: 'pricing_endcard',
      pricingCards: [
        { name: 'Launch ASO Kit', sub: '30+ ASO keywords · 6 screenshots', price: `$${p.mktLaunch.usd}` },
        { name: 'Growth & Seeding', sub: '4-Lang ASO · Motion Video · Seeding', price: `$${p.mktGrowth.usd}`, featured: true },
        { name: 'Full Ads & Launch', sub: 'Full Growth + 14d Ads Optimization', price: `$${p.mktAds.usd}` },
      ],
      ctaText: 'Start Growing at TE2SR.COM',
      footerNote: '100% policy-safe · Zero bots or incentivized ratings',
    },
  ];
}
