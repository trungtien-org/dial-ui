import { Badge, Button } from "dial-ui";
import { ExternalLinkIcon } from "dial-ui/icons";
import type { Lang } from "../i18n";

interface ReleaseItem {
  version: string;
  date: string;
  tag: string;
  summaryEn: string;
  summaryVi: string;
  highlightsEn: string[];
  highlightsVi: string[];
}

const RELEASES: ReleaseItem[] = [
  {
    version: "v2.4.0 · Wave 7",
    date: "2026-12-30",
    tag: "LATEST",
    summaryEn:
      "Direct-link HTTP 200 static route emission for all 118 registry docs & public pages, single-tier header & mobile above-the-fold playable synth, calm separated documentation pages, ranked alias search, truthful real-data inventory counts, and 4 new hardware blocks (XYPad, ChannelStrip, TransportBar, ModulationMatrix).",
    summaryVi:
      "Xuất sẵn trang tĩnh HTTP 200 cho toàn bộ 118 trang tài liệu & đường dẫn public, gộp header 1 tầng & đưa đàn synth chơi trực tiếp lên màn đầu di động, tách bề mặt tài liệu dễ đọc khỏi demo, tìm kiếm xếp hạng kèm alias, đếm minh bạch từ dữ liệu thật và bổ sung 4 khối phần cứng mới (XYPad, ChannelStrip, TransportBar, ModulationMatrix).",
    highlightsEn: [
      "Static HTTP 200 route emission for all public routes and 118 /docs/:slug + /docs/components/:slug pages (including /docs/dial-styles) with route-specific canonical/title/meta tags and genuine HTTP 404 on unknown routes.",
      "Added 4 signature hardware blocks: XYPad (xy-pad), ChannelStrip (channel-strip), TransportBar (transport-bar), and ModulationMatrix (modulation-matrix) — wired live into the Modular Patch Synth Studio and Audio Mastering Console template.",
      "Streamlined header to a single 61px desktop bar and compact 78.5px mobile header, placing the playable Hero synth instrument above the fold on 390×844 mobile with zero overflow down to 320px.",
      "Upgraded Catalog with strict ranked search (exact > near > alias > category > description), Reset filters, and truthful breakdown (118 registry items = 3 foundation + 66 Base UI & micro-components + 49 blocks, 117/117 live interactive demos + 1 CSS foundation).",
    ],
    highlightsVi: [
      "Xuất sẵn route tĩnh HTTP 200 cho mọi đường dẫn public và đủ 118 trang /docs/:slug + /docs/components/:slug (kể cả /docs/dial-styles) kèm canonical/title/meta chuẩn, còn đường dẫn không tồn tại trả HTTP 404 thật.",
      "Bổ sung 4 khối phần cứng đặc trưng: XYPad (xy-pad), ChannelStrip (channel-strip), TransportBar (transport-bar) và ModulationMatrix (modulation-matrix) — tích hợp trực tiếp vào Phòng Synth và Mẫu Bàn Mastering DAW.",
      "Thu gọn header xuống 1 tầng 61px trên desktop và 78.5px trên di động, đưa đàn synth chơi trực tiếp lên màn đầu 390×844 và không tràn ngang ngay cả ở 320px.",
      "Nâng cấp Danh mục với bộ tìm kiếm xếp hạng chuẩn (khớp tuyệt đối > gần > alias > nhóm > mô tả), nút đặt lại bộ lọc và bảng giải thích rõ 118 mục registry (3 nền tảng + 66 Base UI & vi thành phần + 49 khối, 117/117 demo trực tiếp + 1 gói CSS).",
    ],
  },
  {
    version: "v2.4.0",
    date: "2026-12-30",
    tag: "CRAFT",
    summaryEn:
      "Tactile UI craft overhaul across all 5 hardware eras (surface theming, concentric alignment, tactile press detents 0.97/0.94/0.90, asymmetric view choreography, responsive mobile ergonomics) plus 12 essential hardware micro-components (114 registry items, 113/113 live).",
    summaryVi:
      "Đại tu thẩm mỹ & trải nghiệm xúc giác trên cả 5 kỷ nguyên (tối đa 2 lớp viền, bo góc đồng tâm, lực nhấn 0.97/0.94/0.90, đóng mở bất đối xứng, responsive di động) cùng 12 vi thành phần phần cứng mới (114 mục registry, 113/113 live).",
    highlightsEn: [
      "Added 12 standalone tactile micro-components: SegmentedSwitch (segmented-control), PrecisionStepper (number-stepper), StatusLed (status-dot), TechCallout (callout), CopyField (copy-field), InlineEdit (inline-edit), AvatarGroup (avatar-group), SignalRating (rating), OscSparkline (sparkline), SafetySlideSwitch (slide-to-confirm), ColorSwatchPicker (color-swatch-picker), and EmptyState (empty-state).",
      "Upgraded core CSS & DialProvider with native color-scheme light/dark sync, one-frame transition-storm suppression on era switches, concentric --dial-inner-radius tokens, canonical motion duration/easing tokens (120/180/280/410ms), asymmetric enter/exit choreography for Dialog/AlertDialog/Popover/Sheet/Drawer, and coarse-pointer >=44px touch targets + >=16px mobile inputs.",
      "Refactored FiveErasShowcase to 100% semantic --dial-* tokens inside scoped <DialProvider target='self'> machines — preserving all 5 distinct hardware silhouettes while passing 6/6 strict automated craft checkers (including responsive) with 0 issues across both packages/ui and apps/web.",
      "Added live MicroBenchSection on the Landing page and expanded Vitest & CLI/MCP test coverage across all 114 registry items.",
    ],
    highlightsVi: [
      "Bổ sung 12 vi thành phần phần cứng độc lập: SegmentedSwitch, PrecisionStepper, StatusLed, TechCallout, CopyField, InlineEdit, AvatarGroup, SignalRating, OscSparkline, SafetySlideSwitch, ColorSwatchPicker và EmptyState.",
      "Nâng cấp tokens.css & DialProvider: đồng bộ color-scheme sáng/tối, khử giật chuyển cảnh khi đổi theme, token bo góc đồng tâm, thang thời gian chuẩn (120/180/280/410ms), đóng mở bất đối xứng cho Dialog/Popover/Sheet/Drawer, vùng chạm >=44px và input di động >=16px.",
      "Chuẩn hóa FiveErasShowcase dùng 100% biến ngữ nghĩa --dial-* trong 5 thẻ DialProvider cô lập — giữ nguyên 5 cỗ máy vật lý khác biệt và đạt 6/6 bộ kiểm tra tự động = 0 lỗi trên cả packages/ui và apps/web.",
      "Bổ sung khu vực thực hành MicroBenchSection ngay trang chủ và mở rộng bộ kiểm thử Vitest & CLI/MCP cho toàn bộ 114 mục registry.",
    ],
  },
  {
    version: "v2.3.0",
    date: "2026-12-29",
    tag: "CRAFT",
    summaryEn:
      "Direct competitor field study & tactile hardware craft polish: stationary studio lighting on RotaryKnob, sculpted concave DetentFader with mouse-wheel parity, FieldRecorder 0.5x/1x/1.5x tape speed, PatchCableBoard drag-to-patch + animated CV pulses, Hero playable ARP/CHORD patch presets, and flagship README overhaul.",
    summaryVi:
      "Khảo sát trực tiếp đối thủ & nâng tầm độ chân thực phần cứng: ánh sáng kim loại cố định trên RotaryKnob, nắp fader vát lõm kèm cuộn chuột trên DetentFader, tốc độ băng 0.5x/1x/1.5x cho FieldRecorder, kéo-cắm dây & xung CV sống động trên PatchCableBoard, chế độ PLAY ARP/CHORD + 4 patch preset trên Hero, và viết lại README chuẩn chỉnh.",
    highlightsEn: [
      "RotaryKnob: decoupled stationary top-left studio lighting, conic brushed-aluminum sheen, and lower-right cast shadow from the rotating indicator notch; added calibrated major/minor vernier ticks, ergonomic vertical+diagonal drag, and live FINE Shift-drag readout.",
      "DetentFader: added sculpted dual-bevel concave metallic cap, highlighted magnetic detent ticks, and mouse-wheel scroll control with Shift fine-tuning.",
      "FieldRecorder: added brushed metallic platter sheen and live tape speed selector (0.5x lo-fi / 1x / 1.5x) modulating reel RPM, playback tempo, and Web Audio pitch.",
      "PatchCableBoard: added live pointer drag-to-patch catenary preview cables, machined hex-nut 3.5mm jack collars, and animated CV signal pulses along active cables (respecting prefers-reduced-motion).",
      "Hero Synth Instrument: added 4 quick-switch patch presets (BRAUN BELL, OP-1 LEAD, ACID 303, CRT DRONE), CHORD triad voice mode, and one-click PLAY ARP live arpeggiator synced to OscilloscopeCanvas & VuMeter.",
      "Published docs/competitor-study.md and overhauled README.md & package READMEs with fresh v2.3.0 showcase screenshots, complete 102-item catalog links, AI-Native CLI/MCP/Skills guide, and trungtien-org sister libraries matrix.",
    ],
    highlightsVi: [
      "RotaryKnob: tách rời ánh sáng kim loại phay xước và bóng đổ cố định khỏi vạch chỉ xoay; bổ sung vạch chia độ lớn/nhỏ, thao tác kéo mượt và nhãn FINE khi giữ Shift.",
      "DetentFader: nâng cấp nắp trượt vát lõm 2 mặt phản quang, nhấn mạnh vạch detent trung tâm và bổ sung điều khiển bằng con lăn chuột (hỗ trợ Shift chỉnh tinh).",
      "FieldRecorder: thêm lớp ánh kim loại cố định trên cuộn băng quay và nút chuyển tốc độ băng trực tiếp 0.5x / 1x / 1.5x thay đổi tốc độ quay & cao độ âm thanh thật.",
      "PatchCableBoard: hỗ trợ kéo dây trực tiếp từ giắc sang giắc kèm dây xem trước, cổ ren 3.5mm và các xung tín hiệu CV chạy dọc theo dây (tôn trọng prefers-reduced-motion).",
      "Đàn Synth trên Hero: thêm 4 patch preset chuyển tức thì (BRAUN BELL, OP-1 LEAD, ACID 303, CRT DRONE), chế độ hợp âm CHORD và nút PLAY ARP phát vòng arpeggio đồng bộ máy đo sóng & VU.",
      "Xuất bản docs/competitor-study.md và viết lại toàn diện README.md + README các gói với ảnh chụp v2.3.0 mới nhất, danh mục 102+ mục đầy đủ và bảng hệ sinh thái 7 thư viện trungtien-org.",
    ],
  },
  {
    version: "v2.2.0",
    date: "2026-12-29",
    tag: "DISTRIBUTION",
    summaryEn:
      "Production distribution overhaul, full SPA docs router, FieldRecorder block, playable landing synth, WCAG AA contrast across all 10 theme × mode pairs, and Knowns UI Skills (knu-*) compliance.",
    summaryVi:
      "Nâng cấp toàn diện kênh phân phối shadcn + CLI/MCP độc lập, bổ sung SPA Router & 101+ trang chi tiết, khối FieldRecorder mới, nhạc cụ chơi được ngay trên Landing, tương phản WCAG AA trên 10 tổ hợp và đạt chuẩn Knowns UI Skills.",
    highlightsEn: [
      "Migrated workspace scope to @trungtien-org/dial-ui & @trungtien-org/dial-ui-cli (v2.2.0) with MIT LICENSE in every package.",
      "100% real shadcn Registry compatibility: full-URL registryDependencies, @/ alias import rewriting, and auto-inferred npm dependencies.",
      "Bundled offline Registry JSON, llms.txt & 8 modular skills into packages/cli/dist/assets/ so CLI & MCP work from /tmp or any directory outside the monorepo.",
      "Added FieldRecorder block (spinning TP-7 tape reel, REC/PLAY/STOP, 16-segment VU, synth memo takes) and 1-octave playable synth keyboard on Landing.",
      "Added clean SPA routes (/components, /blocks, /docs/:slug, /studios, /templates, /icons, /skills, /releases, 404 Hardware404) + SEO assets (favicon.svg, OG meta, robots.txt, sitemap.xml).",
      "Fixed WCAG AA accent contrast across all 10 era × mode combinations, synced <html lang>, raised tiny 8–10px text to ≥ 11px, synced OS prefers-reduced-motion, and resolved all knu-* audit issues.",
    ],
    highlightsVi: [
      "Chuyển sang scope chung @trungtien-org/dial-ui & @trungtien-org/dial-ui-cli (v2.2.0), kèm LICENSE MIT trong từng gói.",
      "Tương thích thật 100% với shadcn CLI: registryDependencies dùng full URL, tự động đổi import sang alias @/ và kê đủ dependencies.",
      "Đóng gói sẵn r/*.json, llms.txt & 8 skills vào packages/cli/dist/assets/ để CLI & MCP chạy độc lập từ /tmp ngoài monorepo.",
      "Thêm block FieldRecorder (cuộn băng quay thật TP-7, REC/PLAY/STOP, VU 16 đoạn, ghi/phát synth) và đàn synth 1 quãng tám chơi được bằng chuột & bàn phím ngay trên Landing.",
      "Thêm SPA Router đầy đủ (/components, /blocks, /docs/:slug, /studios, /templates, /icons, /skills, /releases, trang 404 Hardware404) cùng favicon.svg, OG meta, robots.txt, sitemap.xml.",
      "Nâng tương phản WCAG AA trên cả 10 tổ hợp era × mode, đồng bộ <html lang>, xóa toàn bộ chữ 8–10px, lắng nghe prefers-reduced-motion và xử lý sạch các lỗi knu-*.",
    ],
  },
  {
    version: "v2.1.0",
    date: "2026-12-29",
    tag: "ERA CRAFT",
    summaryEn:
      "Deep architectural era differentiation across Rams, Field, Eurorack, Avionics, and Oscilloscope with distinct card, button, badge, input chrome and 5 live miniature machines.",
    summaryVi:
      "Phân tách sâu bản sắc vật lý cho cả 5 kỷ nguyên phần cứng (Rams, Field, Eurorack, Avionics, Oscilloscope) kèm thanh trạng thái đỉnh thích ứng và 5 cỗ máy sống động.",
    highlightsEn: [
      "Era-morphing .dial-card, .dial-btn, .dial-badge, and .dial-input structural tokens.",
      "FiveErasShowcase featuring 5 independent live hardware faceplates side-by-side.",
    ],
    highlightsVi: [
      "Biến hình đồng bộ .dial-card, .dial-btn, .dial-badge và .dial-input theo từng kỷ nguyên.",
      "Hàng 5 thẻ cỗ máy vật lý sống động chạy độc lập trong FiveErasShowcase.",
    ],
  },
  {
    version: "v2.0.0",
    date: "2026-12-28",
    tag: "CATALOG",
    summaryEn:
      "Expanded library to 101 registry items (54 Base UI primitives, 44 hardware & app blocks, 71 technical icons) with automated 100% live showcase coverage verification.",
    summaryVi:
      "Mở rộng lên 101 mục Registry (54 Base UI, 44 khối phần cứng & ứng dụng, 71 icon kỹ thuật) cùng kiểm tra tự động độ phủ showcase 100%.",
    highlightsEn: [
      "Added Data/Ops, AI/Dev, Workspace & SaaS hardware-crafted blocks.",
      "Added verify-showcase-coverage.mjs automated CI gate.",
    ],
    highlightsVi: [
      "Bổ sung các nhóm khối Dữ liệu/Ops, AI/Dev, Workspace & SaaS mang phong cách phần cứng.",
      "Thêm bước kiểm tra tự động verify-showcase-coverage.mjs trong CI.",
    ],
  },
  {
    version: "v1.0.0",
    date: "2026-12-28",
    tag: "FOUNDATION",
    summaryEn:
      "Initial launch of dial-ui: 5 tactile hardware themes, rotary/catenary/spring physics, zero-asset Web Audio synthesis, CLI, stdio MCP server, and 8 modular AI skills.",
    summaryVi:
      "Ra mắt dial-ui: 5 theme phần cứng xúc giác, vật lý núm xoay/dây cắm/kim VU, âm thanh Web Audio không cần file, CLI, máy chủ MCP stdio và 8 kỹ năng AI.",
    highlightsEn: [
      "DialProvider with root and isolated target='self' stage scoping.",
      "Core hardware blocks: RotaryKnob, DetentFader, ToggleGuardSwitch, OscilloscopeCanvas, PatchCableBoard.",
    ],
    highlightsVi: [
      "DialProvider hỗ trợ đồng bộ toàn trang và chế độ cô lập target='self'.",
      "Các khối lõi: RotaryKnob, DetentFader, ToggleGuardSwitch, OscilloscopeCanvas, PatchCableBoard.",
    ],
  },
];

export function ReleasesPage({
  lang,
  onNavigate,
}: {
  lang: Lang;
  onNavigate: (path: string) => void;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="dial-etched">
            {lang === "vi" ? "LỊCH SỬ PHIÊN BẢN & NHẬT KÝ THAY ĐỔI" : "RELEASES & CHANGELOG"}
          </span>
          <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {lang === "vi" ? "Các bản phát hành dial-ui" : "dial-ui Release History"}
          </h1>
          <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi"
              ? "Đồng bộ trực tiếp với CHANGELOG.md tại kho mã nguồn trungtien-org/dial-ui."
              : "Synchronized directly with CHANGELOG.md in trungtien-org/dial-ui."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => onNavigate("/docs/field-recorder")}>
            {lang === "vi" ? "Thử FieldRecorder mới" : "Try New FieldRecorder"}
          </Button>
          <a
            href="https://github.com/trungtien-org/dial-ui/blob/main/CHANGELOG.md"
            target="_blank"
            rel="noreferrer"
            className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 items-center gap-1.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-3 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)]"
          >
            CHANGELOG.md <ExternalLinkIcon size={12} />
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {RELEASES.map((rel) => (
          <article key={rel.version} className="dial-panel dial-card flex flex-col gap-3.5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dial-border)] pb-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-[family-name:var(--dial-font-mono)] text-xl font-bold text-[var(--dial-fg)]">
                  {rel.version}
                </h2>
                <Badge variant={rel.tag === "LATEST" ? "accent" : "outline"}>
                  {rel.tag}
                </Badge>
              </div>
              <time
                dateTime={rel.date}
                className="dial-tabular font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-muted)]"
              >
                {rel.date}
              </time>
            </div>

            <p className="text-sm text-[var(--dial-fg)] leading-relaxed">
              {lang === "vi" ? rel.summaryVi : rel.summaryEn}
            </p>

            <ul className="flex flex-col gap-1.5 text-xs text-[var(--dial-muted)] leading-relaxed">
              {(lang === "vi" ? rel.highlightsVi : rel.highlightsEn).map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--dial-accent)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
