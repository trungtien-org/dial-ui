import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CodeBlock,
} from "dial-ui";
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
        <h2 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
          {copy.title}
        </h2>
        <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{copy.npmTitle}</CardTitle>
            <CardDescription>
              {lang === "vi"
                ? "Cài đặt một lệnh duy nhất kèm CSS token đã biên dịch sẵn."
                : "Single-command install with pre-compiled Tailwind v4 hardware styles."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              language="bash"
              code={`npm install dial-ui

# In your root entry:
import "dial-ui/styles.css";
import { DialProvider, RotaryKnob, VuMeter } from "dial-ui";`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.cliTitle}</CardTitle>
            <CardDescription>
              {lang === "vi"
                ? "Chép thẳng mã nguồn về dự án qua @dial-ui/cli hoặc shadcn CLI."
                : "Copy source directly into your repo with automatic dependency resolution."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              language="bash"
              code={`npx @dial-ui/cli init
npx @dial-ui/cli add rotary-knob toggle-guard-switch oscilloscope-canvas

# Or directly with shadcn CLI:
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.mcpTitle}</CardTitle>
            <CardDescription>
              {lang === "vi"
                ? "7 công cụ MCP & 3 tài nguyên JSON-RPC 2.0 không cần thư viện ngoài."
                : "7 MCP tools & 3 JSON-RPC 2.0 resources with zero external runtime dependencies."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock
              filename="mcp.json"
              code={`{
  "mcpServers": {
    "dial-ui": {
      "command": "npx",
      "args": ["-y", "@dial-ui/cli", "mcp"]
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
                ? "Cài toàn bộ 8 kỹ năng bằng: npx @dial-ui/cli skill add all"
                : "Install all 8 skills via: npx @dial-ui/cli skill add all"}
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
