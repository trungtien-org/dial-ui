import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CodeBlock,
} from "dial-ui";
import { INVENTORY_STATS } from "../catalog/stats";
import type { CopyDict, Lang } from "../i18n";

const SKILLS_PREVIEW = [
  { name: "dial-5eras-tokens", kind: "executable", descEn: "5 hardware themes & token audit script", descVi: "5 theme phần cứng & script kiểm toán token" },
  { name: "dial-tactile-knobs", kind: "playbook", descEn: "RotaryKnob, DetentFader & ARIA slider UX", descVi: "Tương tác kéo dọc, detent & ARIA cho núm xoay" },
  { name: "dial-synth-patching", kind: "executable", descEn: "Eurorack catenary patch preset generator", descVi: "Sinh cấu hình dây cắm Eurorack & máy đo sóng" },
  { name: "dial-web-audio-sfx", kind: "playbook", descEn: "Zero-asset mechanical Web Audio synthesis", descVi: "Tổng hợp âm thanh cơ khí không cần file audio" },
  { name: "dial-avionics-guards", kind: "playbook", descEn: "Two-step safety toggles & annunciators", descVi: "Công tắc nắp bảo vệ 2 bước & bảng cảnh báo" },
  { name: "dial-bilingual-tech-type", kind: "playbook", descEn: "Crisp EN/VI diacritics & tabular numbers", descVi: "Dấu tiếng Việt sắc nét & số liệu tabular" },
  { name: "dial-registry-authoring", kind: "executable", descEn: "@registry component scaffold generator", descVi: "Khởi tạo component chuẩn @registry JSON" },
  { name: "dial-mcp-integration", kind: "playbook", descEn: "Zero-dependency stdio MCP server config", descVi: "Cấu hình máy chủ MCP stdio cho AI agents" },
];

export function EcosystemSection({
  copy,
  lang,
}: {
  copy: CopyDict["ecosystem"];
  lang: Lang;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="dial-etched">{copy.eyebrow}</span>
        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
          {copy.title}
        </h1>
        <p className="max-w-3xl text-sm text-[var(--dial-muted)] leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{copy.shadcnTitle}</CardTitle>
              <Badge variant="success" dot>
                {lang === "vi" ? "CHẠY THẬT 100%" : "LIVE NOW"}
              </Badge>
            </div>
            <CardDescription>
              {lang === "vi"
                ? "Cài thẳng vào mọi dự án React 19 + Tailwind v4 với đầy đủ full-URL registryDependencies và alias @/."
                : "Install directly into any React 19 + Tailwind v4 app with full-URL registryDependencies and standard @/ aliases."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              language="bash"
              code={`npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-provider.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/field-recorder.json

# In your global CSS:
@import "./styles/dial/index.css";`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{copy.cliTitle}</CardTitle>
              <Badge variant="outline">
                {lang === "vi" ? "GITHUB / TARBALL" : "GITHUB / TARBALL"}
              </Badge>
            </div>
            <CardDescription>
              {lang === "vi"
                ? `Gói @trungtien-org/dial-ui & @trungtien-org/dial-ui-cli hiện phân phối qua GitHub/tarball (chưa publish lên npmjs.org). CLI đóng gói sẵn toàn bộ ${INVENTORY_STATS.totalRegistryItems} mục registry & ${INVENTORY_STATS.skillsCount} skills trong dist/assets/.`
                : `@trungtien-org/dial-ui & @trungtien-org/dial-ui-cli currently ship via GitHub / local tarball (not yet published on npmjs.org). CLI bundles all ${INVENTORY_STATS.totalRegistryItems} registry items & ${INVENTORY_STATS.skillsCount} skills inside dist/assets/.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              language="bash"
              code={`git clone https://github.com/trungtien-org/dial-ui.git
cd dial-ui && npm ci && npm run build

# Run standalone from any directory (e.g. /tmp):
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add rotary-knob field-recorder oscilloscope-canvas`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.mcpTitle}</CardTitle>
            <CardDescription>
              {lang === "vi"
                ? "7 công cụ MCP & 3 tài nguyên JSON-RPC 2.0 không cần thư viện ngoài, chạy độc lập từ mọi thư mục nhờ tài nguyên đóng gói sẵn."
                : "7 MCP tools & 3 JSON-RPC 2.0 resources with zero external runtime dependencies — runs standalone from any directory using bundled offline assets."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              filename="mcp.json"
              code={`{
  "mcpServers": {
    "dial-ui": {
      "command": "node",
      "args": ["/path/to/dial-ui/packages/cli/dist/index.js", "mcp"]
    }
  }
}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.skillsTitle}</CardTitle>
            <CardDescription>
              {lang === "vi"
                ? "Cài toàn bộ 8 kỹ năng bằng: node packages/cli/dist/index.js skill add all"
                : "Install all 8 skills via: node packages/cli/dist/index.js skill add all"}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {SKILLS_PREVIEW.map((skill) => (
              <div
                key={skill.name}
                className="dial-recessed flex flex-col gap-1 p-2.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                    {skill.name}
                  </span>
                  <Badge variant={skill.kind === "executable" ? "accent" : "outline"}>
                    {skill.kind === "executable" ? "EXEC" : "DOC"}
                  </Badge>
                </div>
                <span className="text-[11px] text-[var(--dial-muted)] leading-snug">
                  {lang === "vi" ? skill.descVi : skill.descEn}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
