export type Lang = "en" | "vi";

export interface CopyDict {
  nav: {
    overview: string;
    components: string;
    blocks: string;
    studios: string;
    templates: string;
    icons: string;
    skills: string;
    releases: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    installHint: string;
    deckTitle: string;
    deckHint: string;
    stats: {
      themes: string;
      components: string;
      hardware: string;
      icons: string;
    };
  };
  eras: {
    eyebrow: string;
    title: string;
    subtitle: string;
    applyBtn: string;
    activeBtn: string;
  };
  components: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabHardware: string;
    tabBase: string;
    tabIcons: string;
    searchIcons: string;
    liveBadge: string;
    searchPrefix: string;
    searchPlaceholder: string;
    clearFilter: string;
    emptyTitle: string;
    showAllBtn: string;
    categories: {
      all: string;
      baseForm: string;
      overlayNav: string;
      hardware: string;
      dataOps: string;
      aiDev: string;
      workspaceSaas: string;
      icons: string;
    };
  };
  studios: {
    eyebrow: string;
    title: string;
    subtitle: string;
    aiDeck: string;
    synthLab: string;
    missionRack: string;
  };
  templates: {
    eyebrow: string;
    title: string;
    subtitle: string;
    daw: string;
    fleet: string;
    bench: string;
  };
  ecosystem: {
    eyebrow: string;
    title: string;
    subtitle: string;
    shadcnTitle: string;
    cliTitle: string;
    mcpTitle: string;
    skillsTitle: string;
  };
  footer: {
    note: string;
    links: {
      releases: string;
      registry: string;
      llms: string;
      github: string;
    };
  };
}

export const COPY: Record<Lang, CopyDict> = {
  en: {
    nav: {
      overview: "Overview",
      components: "Components",
      blocks: "Blocks",
      studios: "Studios",
      templates: "Templates",
      icons: "Icons",
      skills: "CLI · Skills",
      releases: "Releases",
    },
    hero: {
      badge: "REACT 19 · TAILWIND V4 · NON-PIXEL VECTOR HARDWARE",
      title: "Tactile hardware craft for modern web instruments.",
      subtitle:
        "One unified, accessible React API switching effortlessly across 5 industrial design eras — Dieter Rams, Field OLED, Eurorack, Avionics, and CRT Oscilloscope — with real rotary physics and playable Web Audio acoustics.",
      ctaPrimary: "Explore Live Studios",
      ctaSecondary: "Browse 113 Live Items",
      installHint:
        "Recommended: install any of 114 items directly via shadcn Registry URL. (@trungtien-org/dial-ui & CLI currently ship via GitHub / tarball; npmjs.org publish pending.)",
      deckTitle: "LIVE SYNTH INSTRUMENT · MODEL DL-02",
      deckHint: "Hit PLAY ARP, switch patch presets, play keys (A–K), twist knobs, or flip BOOST.",
      stats: {
        themes: "5 Eras × Light/Dark",
        components: "66 Accessible Base UI",
        hardware: "45 Hardware & App Blocks",
        icons: "71 Vector SVG Icons",
      },
    },
    eras: {
      eyebrow: "FIVE PHYSICAL HARDWARE LINEAGES",
      title: "Five distinct machines. One React library.",
      subtitle:
        "Each chassis below renders an authentic live faceplate in its native era — Braun speaker grille & ET-66 round keys, OP-1 CNC aluminum & OLED, brushed 3U Eurorack with corner screws & patch jacks, chamfered Avionics HUD with hazard stripes, and curved P31 CRT glass. Click any machine to transform the entire workspace.",
      applyBtn: "Activate Era",
      activeBtn: "Active Era",
    },
    components: {
      eyebrow: "100% LIVE REGISTRY SHOWCASE",
      title: "Every single component & block, live and interactive.",
      subtitle:
        "100% of dial-ui's 114 registry items (66 Base UI & Micro-Components + 45 Tactile Hardware, FieldRecorder, Data/Ops, AI/Dev & SaaS Blocks + 71 Vector Icons) rendered live with dedicated /docs/:slug pages, TS props tables, and one-click shadcn install.",
      tabHardware: "Hardware Blocks (16)",
      tabBase: "Base UI & Micro-Components (66)",
      tabIcons: "Technical Vector Icons (71)",
      searchIcons: "Filter 71 technical icons (e.g. wave, knob, radar, calendar)...",
      liveBadge: "ITEMS LIVE",
      searchPrefix: "FIND",
      searchPlaceholder: "Search 113 components & blocks (segmented, stepper, sparkline, knob, field-recorder)...",
      clearFilter: "Clear filter",
      emptyTitle: "No matching components",
      showAllBtn: "Show all items",
      categories: {
        all: "All",
        baseForm: "Base UI & Form",
        overlayNav: "Overlay & Navigation",
        hardware: "Signature Hardware",
        dataOps: "Data & Ops",
        aiDev: "AI & Dev",
        workspaceSaas: "Workspace & SaaS",
        icons: "Vector Icons",
      },
    },
    studios: {
      eyebrow: "SIGNATURE INTERACTIVE STUDIOS",
      title: "Real working instruments, not static screenshots.",
      subtitle:
        "Test tactile physics across AI inference tuning, Eurorack audio synthesis, TP-7 Field Recorder tape playback, and aerospace telemetry — all powered purely by dial-ui.",
      aiDeck: "AI Model Control Deck",
      synthLab: "Modular Patch Synth & Scope Lab",
      missionRack: "Mission Control Telemetry Rack",
    },
    templates: {
      eyebrow: "FULL-APP TEMPLATES",
      title: "Production-grade instrument workspaces.",
      subtitle:
        "Three complete multi-panel application templates that adapt cleanly to all 5 hardware themes in Light and Dark mode.",
      daw: "Audio Mastering Console",
      fleet: "AI Agent Fleet Telemetry",
      bench: "Field Instrument Workbench",
    },
    ecosystem: {
      eyebrow: "AI-NATIVE ECOSYSTEM · v2.4.0",
      title: "Install via shadcn Registry, standalone CLI, MCP, or Skills.",
      subtitle:
        "Designed for both human craftspeople and AI coding agents: 100% real shadcn /r/*.json endpoints with full-URL dependencies, llms.txt, offline-bundled stdio MCP server, and 8 modular dial-* skills.",
      shadcnTitle: "1. Direct shadcn Registry JSON (Recommended — Works Now)",
      cliTitle: "2. Standalone Package & CLI (@trungtien-org/dial-ui*)",
      mcpTitle: "3. Built-in Stdio MCP Server (Offline Bundled)",
      skillsTitle: "4. Modular AI Skills (8 dial-*)",
    },
    footer: {
      note: "dial-ui v2.4.0 — Open-source tactile hardware & analog synth UI library under trungtien-org. Crafted with smooth vector geometry, zero pixel art.",
      links: {
        releases: "Releases",
        registry: "Registry JSON",
        llms: "llms.txt",
        github: "GitHub",
      },
    },
  },
  vi: {
    nav: {
      overview: "Tổng quan",
      components: "Thành phần",
      blocks: "Khối",
      studios: "Phòng Lab",
      templates: "Mẫu App",
      icons: "Icon",
      skills: "CLI · Skills",
      releases: "Phát hành",
    },
    hero: {
      badge: "REACT 19 · TAILWIND V4 · PHẦN CỨNG VECTOR MƯỢT",
      title: "Nghệ thuật phần cứng xúc giác cho giao diện web hiện đại.",
      subtitle:
        "Một API React thống nhất và chuẩn tiếp cận, chuyển đổi tức thì qua 5 kỷ nguyên thiết kế công nghiệp — Dieter Rams, Field OLED, Eurorack, Buồng lái Avionics và Máy đo CRT — tích hợp vật lý núm xoay và đàn synth Web Audio chơi trực tiếp.",
      ctaPrimary: "Mở Phòng Lab Tương tác",
      ctaSecondary: "Khám phá 113 Mục Live",
      installHint:
        "Khuyên dùng: cài trực tiếp 114 mục qua URL Registry của shadcn. (Gói @trungtien-org/dial-ui & CLI hiện phân phối qua GitHub/tarball, chưa publish npmjs.org.)",
      deckTitle: "NHẠC CỤ SYNTH TRỰC TIẾP · MẪU DL-02",
      deckHint: "Nhấn PLAY ARP, đổi patch preset, bấm phím (A–K), xoay núm hoặc bật nắp BOOST.",
      stats: {
        themes: "5 Kỷ nguyên × Sáng/Tối",
        components: "66 Base UI & Micro-Components",
        hardware: "45 Khối Phần cứng & App",
        icons: "71 Icon Vector Kỹ thuật",
      },
    },
    eras: {
      eyebrow: "NĂM KỶ NGUYÊN PHẦN CỨNG VẬT LÝ",
      title: "Năm cỗ máy hoàn toàn khác biệt. Một thư viện React.",
      subtitle:
        "Mỗi thẻ là một mặt máy sống động ở chế độ bản địa chân thực nhất — nhôm ấm lỗ loa Braun ET-66, nhôm CNC & OLED đen sâu OP-1, nhôm phay xước 4 ốc vít Eurorack, buồng lái Avionics vát 45° sọc cảnh báo và kính CRT cong P31. Nhấn vào bất kỳ cỗ máy nào để biến hình toàn bộ trang.",
      applyBtn: "Kích hoạt",
      activeBtn: "Đang bật",
    },
    components: {
      eyebrow: "TRƯNG BÀY 100% REGISTRY TRỰC TIẾP",
      title: "Có gì khoe hết — 100% thành phần tương tác thật.",
      subtitle:
        "Toàn bộ 114 mục trong Registry của dial-ui (66 Base UI & Micro-Components + 45 khối Phần cứng, FieldRecorder, Dữ liệu/Ops, AI/Dev & SaaS + 71 Icon Vector) đều chạy demo trực tiếp kèm trang tài liệu riêng /docs/:slug, bảng props TypeScript và lệnh shadcn chạy ngay.",
      tabHardware: "Khối Phần cứng (16)",
      tabBase: "Base UI & Vi thành phần (66)",
      tabIcons: "Icon Vector Kỹ thuật (71)",
      searchIcons: "Lọc 71 icon kỹ thuật (VD: wave, knob, radar, calendar)...",
      liveBadge: "THÀNH PHẦN LIVE",
      searchPrefix: "TÌM",
      searchPlaceholder: "Tìm trong 113 thành phần & khối (segmented, stepper, sparkline, knob, field-recorder)...",
      clearFilter: "Xóa lọc",
      emptyTitle: "Không tìm thấy thành phần phù hợp",
      showAllBtn: "Hiện toàn bộ mục",
      categories: {
        all: "Tất cả",
        baseForm: "Base UI & Biểu mẫu",
        overlayNav: "Overlay & Điều hướng",
        hardware: "Phần cứng Đặc trưng",
        dataOps: "Dữ liệu & Vận hành",
        aiDev: "AI & Lập trình",
        workspaceSaas: "Không gian & SaaS",
        icons: "Icon Vector",
      },
    },
    studios: {
      eyebrow: "PHÒNG LAB TƯƠNG TÁC ĐẶC TRƯNG",
      title: "Nhạc cụ và bàn điều khiển hoạt động thật.",
      subtitle:
        "Trải nghiệm cảm giác cơ khí qua bàn chỉnh mô hình AI, tủ synth nối dây Eurorack phát âm thanh thật, máy ghi âm FieldRecorder và hệ thống đo đạc hàng không — tất cả dựng thuần bằng dial-ui.",
      aiDeck: "Bàn Điều khiển Mô hình AI",
      synthLab: "Phòng Synth Nối dây & Máy đo Sóng",
      missionRack: "Tủ Đo đạc Điều hành Sứ mệnh",
    },
    templates: {
      eyebrow: "MẪU ỨNG DỤNG HOÀN CHỈNH",
      title: "Không gian làm việc chuẩn thiết bị thực tế.",
      subtitle:
        "Ba mẫu ứng dụng đa bảng điều khiển tương tác trọn vẹn, tự động thích ứng mượt mà trên cả 5 theme phần cứng ở chế độ Sáng và Tối.",
      daw: "Bàn Mastering Âm thanh (DAW)",
      fleet: "Trung tâm Giám sát Đội AI Agent",
      bench: "Bàn Đo Kỹ thuật Trường (ET-66)",
    },
    ecosystem: {
      eyebrow: "HỆ SINH THÁI AI-NATIVE · v2.4.0",
      title: "Cài ngay qua shadcn Registry, CLI độc lập, MCP hoặc Skills.",
      subtitle:
        "Thiết kế cho cả kỹ sư giao diện lẫn AI coding agent: endpoint /r/*.json chuẩn shadcn với full-URL dependencies, llms.txt, máy chủ MCP stdio đóng gói sẵn tài nguyên offline và bộ 8 kỹ năng dial-*.",
      shadcnTitle: "1. shadcn Registry JSON Trực tiếp (Khuyên dùng — Chạy ngay)",
      cliTitle: "2. Gói Độc lập & CLI (@trungtien-org/dial-ui*)",
      mcpTitle: "3. Máy chủ MCP Stdio tích hợp sẵn (Offline)",
      skillsTitle: "4. Bộ 8 Kỹ năng AI Mô-đun (dial-*)",
    },
    footer: {
      note: "dial-ui v2.4.0 — Thư viện UI phần cứng xúc giác & synth analog mã nguồn mở thuộc trungtien-org. Đồ họa vector mượt chuẩn xác, hoàn toàn không phải pixel art.",
      links: {
        releases: "Phát hành",
        registry: "Registry JSON",
        llms: "llms.txt",
        github: "GitHub",
      },
    },
  },
};
