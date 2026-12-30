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
      eyebrow: "React 19 · Tailwind v4 · 5 Hardware Eras × Light/Dark",
      title: "Tactile hardware craft for modern web instruments.",
      subtitle:
        "One accessible React API spanning Dieter Rams, Field OLED, Eurorack, Avionics, and CRT Oscilloscope — with rotary physics and live Web Audio synthesis.",
      ctaPrimary: "Browse Catalog",
      ctaSecondary: "Open Studios",
      installHint:
        "Install any registry item directly via shadcn URL. MIT open-source; CLI/package ship via GitHub.",
      deckTitle: "LIVE SYNTH INSTRUMENT · DL-02",
      deckHint: "Play keys (A–K), start ARP, twist knobs, or flip BOOST.",
      keysLabel: "KEYS (A–K / W·E·T·Y·U)",
      keysIdle: "CLICK KEYS OR PLAY ARP",
      playArp: "PLAY ARP",
      stopArp: "STOP ARP",
      chord: "CHORD",
      inventoryNote:
        "Registry total includes 1 CSS foundation (dial-styles) plus all live interactive UI components and hardware/app blocks.",
    },
    eras: {
      eyebrow: "FIVE HARDWARE LINEAGES",
      title: "Five distinct machines. One React library.",
      subtitle:
        "Each card runs an isolated live faceplate in its native era — Braun grille & ET-66 keys, OP-1 CNC aluminum, brushed 3U Eurorack, chamfered Avionics HUD, and P31 CRT glass. Click any machine to switch the workspace.",
      applyBtn: "Activate Era",
      activeBtn: "Active Era",
    },
    components: {
      eyebrow: "INTERACTIVE REGISTRY CATALOG",
      title: "Live components, hardware blocks & foundations.",
      subtitle:
        "Search by exact component name, hardware alias (e.g. PatchBay, LevelMeter, XYPad), category, or description. Every item opens a dedicated /docs/:slug page with props and shadcn install.",
      searchIcons: "Filter technical SVG icons (e.g. wave, knob, radar, play)...",
      liveBadge: "LIVE DEMOS",
      searchPrefix: "SEARCH",
      searchPlaceholder: "Search by name or alias (e.g. button, xy-pad, PatchBay, LevelMeter)...",
      clearFilter: "Clear",
      resetAll: "Reset filters",
      emptyTitle: "No matching registry items",
      emptyHint: "Try searching a component name (button, rotary-knob), an alias (PatchBay, LevelMeter), or reset active filters.",
      showAllBtn: "Show all items",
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
      eyebrow: "React 19 · Tailwind v4 · 5 Kỷ nguyên Phần cứng × Sáng/Tối",
      title: "Nghệ thuật phần cứng xúc giác cho giao diện web hiện đại.",
      subtitle:
        "Một API React thống nhất chuyển đổi mượt qua Dieter Rams, Field OLED, Eurorack, Avionics và Máy đo CRT — tích hợp vật lý núm xoay và đàn synth Web Audio chơi trực tiếp.",
      ctaPrimary: "Mở Danh mục",
      ctaSecondary: "Vào Phòng Lab",
      installHint:
        "Cài trực tiếp từng mục qua URL shadcn Registry. Mã nguồn mở MIT; gói CLI phân phối qua GitHub.",
      deckTitle: "NHẠC CỤ SYNTH TRỰC TIẾP · DL-02",
      deckHint: "Bấm phím (A–K), chạy ARP, xoay núm hoặc bật nắp BOOST.",
      keysLabel: "PHÍM SYNTH (A–K / W·E·T·Y·U)",
      keysIdle: "BẤM PHÍM HOẶC CHẠY ARP",
      playArp: "CHẠY ARP",
      stopArp: "DỪNG ARP",
      chord: "HỢP ÂM",
      inventoryNote:
        "Tổng mục registry gồm 1 gói CSS nền tảng (dial-styles) cộng toàn bộ thành phần UI và khối phần cứng/ứng dụng có demo trực tiếp.",
    },
    eras: {
      eyebrow: "NĂM KỶ NGUYÊN PHẦN CỨNG",
      title: "Năm cỗ máy hoàn toàn khác biệt. Một thư viện React.",
      subtitle:
        "Mỗi thẻ chạy một mặt máy cô lập ở chế độ bản địa — lỗ loa Braun & phím tròn ET-66, nhôm CNC OP-1, tủ 3U Eurorack, buồng lái Avionics và kính CRT P31. Nhấn bất kỳ máy nào để đổi toàn trang.",
      applyBtn: "Kích hoạt",
      activeBtn: "Đang bật",
    },
    components: {
      eyebrow: "DANH MỤC REGISTRY TRỰC TIẾP",
      title: "Thành phần UI, khối phần cứng & nền tảng.",
      subtitle:
        "Tìm theo tên chuẩn, từ đồng nghĩa phần cứng (VD: PatchBay, LevelMeter, XYPad), nhóm hoặc mô tả. Mỗi mục có trang tài liệu /docs/:slug riêng kèm bảng props và lệnh shadcn.",
      searchIcons: "Lọc icon kỹ thuật SVG (VD: wave, knob, radar, play)...",
      liveBadge: "DEMO TRỰC TIẾP",
      searchPrefix: "TÌM",
      searchPlaceholder: "Tìm tên hoặc alias (VD: button, xy-pad, PatchBay, LevelMeter)...",
      clearFilter: "Xóa từ khóa",
      resetAll: "Đặt lại bộ lọc",
      emptyTitle: "Không tìm thấy mục phù hợp",
      emptyHint: "Thử tìm theo tên chuẩn (button, rotary-knob), tên quen thuộc (PatchBay, LevelMeter), hoặc đặt lại bộ lọc.",
      showAllBtn: "Hiện toàn bộ mục",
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
