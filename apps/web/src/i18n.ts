export type Lang = "en" | "vi";

export interface CopyDict {
  nav: {
    overview: string;
    components: string;
    studios: string;
    templates: string;
    ecosystem: string;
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
    npmTitle: string;
    cliTitle: string;
    mcpTitle: string;
    skillsTitle: string;
  };
  footer: {
    note: string;
    links: {
      manifesto: string;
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
      studios: "Studios",
      templates: "Templates",
      ecosystem: "CLI · MCP · Skills",
    },
    hero: {
      badge: "REACT 19 · TAILWIND V4 · NON-PIXEL VECTOR HARDWARE",
      title: "Tactile hardware craft for modern web instruments.",
      subtitle:
        "One unified, accessible React API switching effortlessly across 5 industrial design eras — Dieter Rams, Field OLED, Eurorack, Avionics, and CRT Oscilloscope — with real rotary physics and zero-asset Web Audio acoustics.",
      ctaPrimary: "Explore Live Studios",
      ctaSecondary: "Browse 100 Live Components",
      installHint: "Dual distribution: npm package OR shadcn-compatible Registry JSON (101 items)",
      deckTitle: "LIVE BENCH INSTRUMENT · MODEL DL-02",
      deckHint: "Twist knobs, lift the safety guard, or switch hardware eras above.",
      stats: {
        themes: "5 Eras × Light/Dark",
        components: "54 Accessible Base UI",
        hardware: "44 Hardware & App Blocks",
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
        "100% of dial-ui's 101 registry items (54 Base UI + 44 Tactile Hardware, Data/Ops, AI/Dev & SaaS Blocks + 71 Vector Icons) rendered live below with search, category filters, JSX inspection, and one-click CLI install.",
      tabHardware: "Hardware Blocks (15)",
      tabBase: "Base UI Primitives (54)",
      tabIcons: "Technical Vector Icons (71)",
      searchIcons: "Filter 71 technical icons (e.g. wave, knob, radar, calendar)...",
    },
    studios: {
      eyebrow: "SIGNATURE INTERACTIVE STUDIOS",
      title: "Real working instruments, not static screenshots.",
      subtitle:
        "Test tactile physics across AI inference tuning, Eurorack audio synthesis, and aerospace telemetry — all powered purely by dial-ui.",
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
      eyebrow: "AI-NATIVE ECOSYSTEM",
      title: "Ship via npm, Registry JSON, CLI, MCP, or Skills.",
      subtitle:
        "Designed for both human craftspeople and AI coding agents: deterministic /r/*.json registry endpoints, llms.txt, zero-dependency stdio MCP server, and modular dial-* skills.",
      npmTitle: "1. Standalone npm Package",
      cliTitle: "2. CLI & shadcn Registry",
      mcpTitle: "3. Built-in Stdio MCP Server",
      skillsTitle: "4. Modular AI Skills (8 dial-*)",
    },
    footer: {
      note: "dial-ui — Open-source tactile hardware & analog synth UI library under trungtien-org. Crafted with smooth vector geometry, zero pixel art.",
      links: {
        manifesto: "Design Manifesto",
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
      studios: "Phòng Lab",
      templates: "Mẫu Ứng dụng",
      ecosystem: "CLI · MCP · Skills",
    },
    hero: {
      badge: "REACT 19 · TAILWIND V4 · PHẦN CỨNG VECTOR MƯỢT",
      title: "Nghệ thuật phần cứng xúc giác cho giao diện web hiện đại.",
      subtitle:
        "Một API React thống nhất và chuẩn tiếp cận, chuyển đổi tức thì qua 5 kỷ nguyên thiết kế công nghiệp — Dieter Rams, Field OLED, Eurorack, Buồng lái Avionics và Máy đo CRT — tích hợp vật lý núm xoay và âm thanh Web Audio không cần file.",
      ctaPrimary: "Mở Phòng Lab Tương tác",
      ctaSecondary: "Khám phá 100 Thành phần Live",
      installHint: "Phân phối kép: gói npm độc lập HOẶC Registry JSON tương thích shadcn (101 mục)",
      deckTitle: "BÀN ĐO TRỰC TIẾP · MẪU DL-02",
      deckHint: "Hãy xoay núm, bật nắp công tắc bảo vệ, hoặc đổi kỷ nguyên phần cứng phía trên.",
      stats: {
        themes: "5 Kỷ nguyên × Sáng/Tối",
        components: "54 Base UI Chuẩn A11y",
        hardware: "44 Khối Phần cứng & App",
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
        "Toàn bộ 101 mục trong Registry của dial-ui (54 Base UI + 44 khối Phần cứng, Dữ liệu/Ops, AI/Dev & SaaS + 71 Icon Vector) đều chạy demo trực tiếp ngay bên dưới với tìm kiếm nhanh, lọc nhóm, soi mã JSX và chép lệnh CLI.",
      tabHardware: "Khối Phần cứng (15)",
      tabBase: "Base UI Cơ bản (54)",
      tabIcons: "Icon Vector Kỹ thuật (71)",
      searchIcons: "Lọc 71 icon kỹ thuật (VD: wave, knob, radar, calendar)...",
    },
    studios: {
      eyebrow: "PHÒNG LAB TƯƠNG TÁC ĐẶC TRƯNG",
      title: "Nhạc cụ và bàn điều khiển hoạt động thật.",
      subtitle:
        "Trải nghiệm cảm giác cơ khí qua bàn chỉnh mô hình AI, tủ synth nối dây Eurorack phát âm thanh thật và hệ thống đo đạc hàng không — tất cả dựng thuần bằng dial-ui.",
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
      eyebrow: "HỆ SINH THÁI AI-NATIVE",
      title: "Cài đặt qua npm, Registry JSON, CLI, MCP hoặc Skills.",
      subtitle:
        "Thiết kế cho cả kỹ sư giao diện lẫn AI coding agent: endpoint /r/*.json chuẩn hóa, llms.txt, máy chủ MCP stdio không phụ thuộc ngoài và bộ 8 kỹ năng dial-* mô-đun.",
      npmTitle: "1. Gói npm Độc lập",
      cliTitle: "2. CLI & Registry tương thích shadcn",
      mcpTitle: "3. Máy chủ MCP Stdio tích hợp sẵn",
      skillsTitle: "4. Bộ 8 Kỹ năng AI Mô-đun (dial-*)",
    },
    footer: {
      note: "dial-ui — Thư viện UI phần cứng xúc giác & synth analog mã nguồn mở thuộc trungtien-org. Đồ họa vector mượt chuẩn xác, hoàn toàn không phải pixel art.",
      links: {
        manifesto: "Tuyên ngôn Thiết kế",
        registry: "Registry JSON",
        llms: "llms.txt",
        github: "GitHub",
      },
    },
  },
};
