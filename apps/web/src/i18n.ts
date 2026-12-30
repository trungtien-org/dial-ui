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
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    installHint: string;
    deckTitle: string;
    deckHint: string;
    keysLabel: string;
    keysIdle: string;
    playArp: string;
    stopArp: string;
    chord: string;
    inventoryNote: string;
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
    searchIcons: string;
    liveBadge: string;
    searchPrefix: string;
    searchPlaceholder: string;
    clearFilter: string;
    resetAll: string;
    emptyTitle: string;
    emptyHint: string;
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
      components: "Catalog",
      blocks: "Blocks",
      studios: "Studios",
      templates: "Templates",
      icons: "Icons",
      skills: "CLI & MCP",
      releases: "Releases",
    },
    hero: {
      eyebrow: "Studio Instrument UI",
      title: "Playable hardware controls for React.",
      subtitle:
        "Play notes, twist coaxial encoders, or switch across 5 hardware eras in Light and Dark mode.",
      ctaPrimary: "Audition Catalog",
      ctaSecondary: "Open Studios",
      installHint:
        "Install any registry item directly via shadcn URL. MIT open-source; CLI and offline MCP ship via GitHub.",
      deckTitle: "DL-02 SYNTH",
      deckHint: "Drag knobs, press keys A–K, or lift BOOST. Synth audio plays independently of header UI click SFX.",
      keysLabel: "KEYBOARD · A–K / W·E·T·Y·U",
      keysIdle: "PRESS ANY KEY OR PLAY ARP",
      playArp: "PLAY ARP",
      stopArp: "STOP ARP",
      chord: "CHORD",
      inventoryNote:
        "Includes 1 CSS foundation (dial-styles), 2 core modules (dial-provider, dial-icons), 66 Base UI & micro-controls, and 49 hardware/app blocks.",
    },
    eras: {
      eyebrow: "FIVE HARDWARE LINEAGES",
      title: "Five distinct instruments. One React API.",
      subtitle:
        "Each specimen runs in its native material finish — matte aluminum Rams, flat CNC Field, brushed Eurorack, chamfered Avionics, and P31 CRT glass. Click any machine to switch the studio.",
      applyBtn: "Use Theme",
      activeBtn: "Active",
    },
    components: {
      eyebrow: "MODULE DRAWER & AUDITION BAY",
      title: "Select a module to audition live.",
      subtitle:
        "Filter by exact name, hardware alias (PatchBay, LevelMeter, XYPad), or category. Every module mounts live with era switching, JSX code, and a dedicated /docs/:slug reference.",
      searchIcons: "Filter technical SVG icons (e.g. wave, knob, radar, play)...",
      liveBadge: "LIVE",
      searchPrefix: "FIND",
      searchPlaceholder: "Search module or alias (button, xy-pad, PatchBay)...",
      clearFilter: "Clear",
      resetAll: "Reset",
      emptyTitle: "No matching modules",
      emptyHint: "Try a module name (button, rotary-knob), an alias (PatchBay, LevelMeter), or reset active filters.",
      showAllBtn: "Show all modules",
      categories: {
        all: "All",
        baseForm: "Base UI & Form",
        overlayNav: "Overlay & Nav",
        hardware: "Hardware & Synth",
        dataOps: "Data & Ops",
        aiDev: "AI & Dev",
        workspaceSaas: "Workspace & SaaS",
        icons: "Vector Icons",
      },
    },
    studios: {
      eyebrow: "INTERACTIVE STUDIOS",
      title: "Working instruments, not static mockups.",
      subtitle:
        "Test tactile controls across AI inference tuning, Eurorack modular synthesis with XY modulation, Field Recorder tape playback, and avionics telemetry.",
      aiDeck: "AI Model Control Deck",
      synthLab: "Modular Patch Synth & Scope Lab",
      missionRack: "Mission Control Telemetry Rack",
    },
    templates: {
      eyebrow: "FULL-APP TEMPLATES",
      title: "Production-grade instrument workspaces.",
      subtitle:
        "Three complete multi-panel workspaces built from dial-ui primitives, adapting cleanly across all 5 hardware themes in Light and Dark mode.",
      daw: "Audio Mastering Console",
      fleet: "AI Agent Fleet Telemetry",
      bench: "Field Instrument Workbench",
    },
    ecosystem: {
      eyebrow: "CLI · MCP · AI SKILLS",
      title: "Install via shadcn Registry, standalone CLI, MCP, or Skills.",
      subtitle:
        "Built for both developers and AI agents: shadcn-compatible /r/*.json endpoints with full-URL dependencies, llms.txt, offline-bundled stdio MCP server, and 8 modular dial-* skills.",
      shadcnTitle: "1. Direct shadcn Registry JSON (Recommended)",
      cliTitle: "2. Standalone Package & CLI (@trungtien-org/dial-ui*)",
      mcpTitle: "3. Built-in Stdio MCP Server (Offline Bundled)",
      skillsTitle: "4. Modular AI Skills (8 dial-*)",
    },
    footer: {
      note: "dial-ui — Open-source tactile hardware & analog synth UI library under trungtien-org. Smooth vector craft, zero pixel art.",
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
      components: "Danh mục",
      blocks: "Khối",
      studios: "Phòng Lab",
      templates: "Mẫu App",
      icons: "Icon",
      skills: "CLI & MCP",
      releases: "Phát hành",
    },
    hero: {
      eyebrow: "Nhạc cụ & Giao diện Phần cứng",
      title: "Chơi thử bộ tổng hợp âm thanh.",
      subtitle:
        "Bấm phím đàn, xoay núm hoặc đổi 5 phong cách thiết bị cho giao diện React.",
      ctaPrimary: "Xem thành phần",
      ctaSecondary: "Mở Phòng Lab",
      installHint:
        "Cài trực tiếp từng thành phần qua URL shadcn Registry. Mã nguồn mở MIT; gói CLI và MCP offline phân phối qua GitHub.",
      deckTitle: "DL-02 SYNTH",
      deckHint: "Xoay núm, bấm phím A–K hoặc mở nắp BOOST. Âm đàn phát khi chơi, tách riêng tiếng bấm nút ở thanh trên.",
      keysLabel: "BÀN PHÍM · A–K / W·E·T·Y·U",
      keysIdle: "BẤM PHÍM HOẶC CHẠY NHỊP",
      playArp: "CHẠY NHỊP",
      stopArp: "DỪNG NHỊP",
      chord: "HỢP ÂM",
      inventoryNote:
        "Gồm 1 gói CSS nền tảng (dial-styles), 2 gói lõi (dial-provider, dial-icons), 66 Base UI & vi điều khiển và 49 khối phần cứng/ứng dụng.",
    },
    eras: {
      eyebrow: "NĂM KỶ NGUYÊN PHẦN CỨNG",
      title: "Năm chất liệu thiết bị. Một thư viện React.",
      subtitle:
        "Mỗi mẫu chạy trực tiếp ở bề mặt bản địa — nhôm lì ấm Rams, nhôm CNC phẳng Field, mặt phay Eurorack, kính buồng lái Avionics và màn CRT P31. Nhấn vào mẫu bất kỳ để đổi toàn bàn làm việc.",
      applyBtn: "Áp dụng",
      activeBtn: "Đang bật",
    },
    components: {
      eyebrow: "NGĂN CHỌN MODULE & KHU AUDITION",
      title: "Chọn một module để thử trực tiếp.",
      subtitle:
        "Lọc theo tên chuẩn, tên phần cứng quen thuộc (PatchBay, LevelMeter, XYPad) hoặc nhóm chức năng. Module được gắn ngay vào bàn thử kèm đổi kỷ nguyên, mã JSX và trang /docs/:slug.",
      searchIcons: "Lọc icon kỹ thuật SVG (VD: wave, knob, radar, play)...",
      liveBadge: "TRỰC TIẾP",
      searchPrefix: "TÌM",
      searchPlaceholder: "Tìm tên hoặc alias (button, xy-pad, PatchBay)...",
      clearFilter: "Xóa",
      resetAll: "Đặt lại",
      emptyTitle: "Không có module phù hợp",
      emptyHint: "Thử tên chuẩn (button, rotary-knob), từ đồng nghĩa (PatchBay, LevelMeter) hoặc đặt lại bộ lọc.",
      showAllBtn: "Hiện tất cả module",
      categories: {
        all: "Tất cả",
        baseForm: "Base UI & Biểu mẫu",
        overlayNav: "Overlay & Điều hướng",
        hardware: "Phần cứng & Synth",
        dataOps: "Dữ liệu & Vận hành",
        aiDev: "AI & Lập trình",
        workspaceSaas: "Không gian & SaaS",
        icons: "Icon Vector",
      },
    },
    studios: {
      eyebrow: "PHÒNG LAB TƯƠNG TÁC",
      title: "Nhạc cụ và bàn điều khiển hoạt động thật.",
      subtitle:
        "Trải nghiệm tương tác xúc giác qua bàn chỉnh mô hình AI, tủ synth nối dây Eurorack kèm XYPad & ModulationMatrix, máy ghi âm FieldRecorder và tủ đo hàng không.",
      aiDeck: "Bàn Điều khiển Mô hình AI",
      synthLab: "Phòng Synth Nối dây & Máy đo Sóng",
      missionRack: "Tủ Đo đạc Điều hành Sứ mệnh",
    },
    templates: {
      eyebrow: "MẪU ỨNG DỤNG HOÀN CHỈNH",
      title: "Không gian làm việc chuẩn thiết bị thực tế.",
      subtitle:
        "Ba mẫu ứng dụng đa bảng điều khiển dựng thuần bằng dial-ui, tự động thích ứng mượt trên cả 5 theme phần cứng ở chế độ Sáng và Tối.",
      daw: "Bàn Mastering Âm thanh (DAW)",
      fleet: "Trung tâm Giám sát Đội AI Agent",
      bench: "Bàn Đo Kỹ thuật Trường (ET-66)",
    },
    ecosystem: {
      eyebrow: "CLI · MCP · KỸ NĂNG AI",
      title: "Cài ngay qua shadcn Registry, CLI độc lập, MCP hoặc Skills.",
      subtitle:
        "Thiết kế cho cả lập trình viên lẫn AI agent: endpoint /r/*.json chuẩn shadcn có full-URL dependencies, llms.txt, máy chủ MCP stdio đóng gói offline và bộ 8 kỹ năng dial-*.",
      shadcnTitle: "1. shadcn Registry JSON Trực tiếp (Khuyên dùng)",
      cliTitle: "2. Gói Độc lập & CLI (@trungtien-org/dial-ui*)",
      mcpTitle: "3. Máy chủ MCP Stdio tích hợp sẵn (Offline)",
      skillsTitle: "4. Bộ 8 Kỹ năng AI Mô-đun (dial-*)",
    },
    footer: {
      note: "dial-ui — Thư viện UI phần cứng xúc giác & synth analog mã nguồn mở thuộc trungtien-org. Đồ họa vector mượt chuẩn xác, hoàn toàn không phải pixel art.",
      links: {
        releases: "Phát hành",
        registry: "Registry JSON",
        llms: "llms.txt",
        github: "GitHub",
      },
    },
  },
};
