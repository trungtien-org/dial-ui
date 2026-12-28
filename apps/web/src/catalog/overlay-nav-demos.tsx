import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Carousel,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  CommandMenu,
  ContextMenu,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HoverCard,
  Menubar,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ResizableSplit,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useDialToast,
} from "dial-ui";
import type { ShowcaseEntry } from "./types";

function PaginationLive() {
  const [page, setPage] = React.useState(3);
  return <Pagination page={page} totalPages={9} onPageChange={setPage} />;
}

function ToastLive() {
  const { notify } = useDialToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="primary"
        onClick={() =>
          notify({
            title: "TELEMETRY SYNCED",
            description: "All 4 bus channels calibrated at 48kHz.",
            tone: "success",
          })
        }
      >
        Success Toast
      </Button>
      <Button
        size="sm"
        variant="hardware"
        onClick={() =>
          notify({
            title: "THERMAL CAUTION",
            description: "Rack Bay 2 reached 48.5°C.",
            tone: "warning",
          })
        }
      >
        Warning Toast
      </Button>
    </div>
  );
}

export const OVERLAY_NAV_DEMOS: ShowcaseEntry[] = [
  {
    slug: "tabs",
    title: "Tabs",
    type: "ui",
    category: "overlay-nav",
    descEn: "Hardware bank selector tabs built on @base-ui/react with mechanical click feedback.",
    descVi: "Thanh chọn tab phân khu phần cứng trên nền @base-ui/react kèm âm thanh tách.",
    jsx: `<Tabs defaultValue="vco">\n  <TabsList><TabsTrigger value="vco">VCO</TabsTrigger><TabsTrigger value="vcf">VCF</TabsTrigger></TabsList>\n  <TabsContent value="vco">Oscillator stage</TabsContent>\n</Tabs>`,
    render: () => (
      <Tabs defaultValue="vco">
        <TabsList>
          <TabsTrigger value="vco">VCO</TabsTrigger>
          <TabsTrigger value="vcf">VCF</TabsTrigger>
          <TabsTrigger value="env">ENV</TabsTrigger>
        </TabsList>
        <TabsContent value="vco" className="dial-recessed mt-2 p-3 text-xs">
          Dual Saw/Sine Oscillator · Tracking 1V/Oct
        </TabsContent>
        <TabsContent value="vcf" className="dial-recessed mt-2 p-3 text-xs">
          24dB/Oct Resonant Ladder Filter
        </TabsContent>
        <TabsContent value="env" className="dial-recessed mt-2 p-3 text-xs">
          Fast Analog ADSR Envelope Generator
        </TabsContent>
      </Tabs>
    ),
  },
  {
    slug: "accordion",
    title: "Accordion",
    type: "ui",
    category: "overlay-nav",
    descEn: "Collapsible instrument inspection bays built on @base-ui/react.",
    descVi: "Khoang thông số đóng mở mượt trên nền @base-ui/react.",
    jsx: `<Accordion defaultValue={["a"]}>\n  <AccordionItem value="a"><AccordionTrigger>Audio Spec</AccordionTrigger><AccordionContent>48kHz / 24-bit</AccordionContent></AccordionItem>\n</Accordion>`,
    render: () => (
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>Audio Engine Spec</AccordionTrigger>
          <AccordionContent>
            Procedural Web Audio transients synthesized in real time — 0 bytes of audio assets.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Keyboard & ARIA</AccordionTrigger>
          <AccordionContent>
            Full Arrow, Home/End, Escape, and Shift fine-tune support.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    slug: "collapsible",
    title: "Collapsible",
    type: "ui",
    category: "overlay-nav",
    descEn: "Lightweight instrument inspection hatch built on @base-ui/react.",
    descVi: "Nắp mở kiểm tra thông số nhanh trên nền @base-ui/react.",
    jsx: `<Collapsible><CollapsibleTrigger>Inspect Rail Voltages</CollapsibleTrigger><CollapsibleContent>+12.04V / -11.98V</CollapsibleContent></Collapsible>`,
    render: () => (
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="dial-tactile inline-flex cursor-pointer items-center gap-2 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-3 py-1.5 font-mono text-xs font-semibold">
          Toggle Diagnostics Hatch
        </CollapsibleTrigger>
        <CollapsibleContent className="dial-screen mt-2 p-3 text-xs">
          +12V RAIL: 12.04V · -12V RAIL: -11.98V · +5V RAIL: 5.01V
        </CollapsibleContent>
      </Collapsible>
    ),
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    type: "ui",
    category: "overlay-nav",
    descEn: "Machined faceplate navigation trail with etched chevron separators.",
    descVi: "Đường dẫn điều hướng khắc mặt máy với mũi tên phân tách.",
    jsx: `<Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#">Rack</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>VCO-01</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>`,
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#rack" onClick={(e) => e.preventDefault()}>
              Rack-A
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#bus" onClick={(e) => e.preventDefault()}>
              Synth Bus
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>VCO-01</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
  },
  {
    slug: "pagination",
    title: "Pagination",
    type: "ui",
    category: "overlay-nav",
    descEn: "Calibrated page bank selector with tactile prev/next keys and smart ellipsis.",
    descVi: "Bộ phân trang kiểu ngân hàng kênh có nút tiến/lùi và dấu tỉnh lược thông minh.",
    jsx: `<Pagination page={3} totalPages={9} onPageChange={setPage} />`,
    render: () => <PaginationLive />,
  },
  {
    slug: "carousel",
    title: "Carousel",
    type: "ui",
    category: "overlay-nav",
    descEn: "Rack-bay slide deck with tactile prev/next push buttons and LED position bank.",
    descVi: "Trình chiếu khung rack có nút cơ chuyển trang và dải LED chỉ báo vị trí.",
    jsx: `<Carousel slides={[{ id: "1", title: "Rams SK4", content: "..." }]} />`,
    render: () => (
      <Carousel
        slides={[
          {
            id: "s1",
            title: "Braun / Dieter Rams",
            subtitle: "Warm matte aluminum & functional orange accents",
            content: <div className="dial-screen p-3 text-xs">ERA 01 · LESS BUT BETTER</div>,
          },
          {
            id: "s2",
            title: "Field OLED Portable",
            subtitle: "Bead-blasted finish & 4 color-coded rotary encoders",
            content: <div className="dial-screen p-3 text-xs">ERA 02 · POCKET INSTRUMENT</div>,
          },
          {
            id: "s3",
            title: "Tektronix CRT Vector",
            subtitle: "Smooth P31 phosphor traces & 10×8 graticules",
            content: <div className="dial-screen p-3 text-xs">ERA 05 · ANALOG PHOSPHOR</div>,
          },
        ]}
      />
    ),
  },
  {
    slug: "command-menu",
    title: "CommandMenu",
    type: "ui",
    category: "overlay-nav",
    descEn: "Global ⌘K hardware command palette with live filtering and keycap shortcuts.",
    descVi: "Hộp lệnh toàn cục ⌘K tìm nhanh thao tác với phím tắt cơ học.",
    jsx: `<CommandMenu items={[{ id: "cal", label: "Calibrate Oscilloscope", shortcut: "C" }]} />`,
    render: () => (
      <CommandMenu
        items={[
          { id: "cal", label: "Calibrate Oscilloscope", group: "Scope", shortcut: "C" },
          { id: "era", label: "Switch Era to Eurorack", group: "Theme", shortcut: "E" },
          { id: "patch", label: "Recall Patch Bank A-01", group: "Synth", shortcut: "P" },
          { id: "mute", label: "Toggle Procedural Audio", group: "Audio", shortcut: "M" },
        ]}
      />
    ),
  },
  {
    slug: "context-menu",
    title: "ContextMenu & Menubar",
    type: "ui",
    category: "overlay-nav",
    descEn: "Right-click machined hardware context menu paired with an instrument top Menubar.",
    descVi: "Menu chuột phải phần cứng kết hợp thanh trình đơn Menubar chuẩn thiết bị.",
    jsx: `<ContextMenu items={[{ id: "copy", label: "Copy Patch", shortcut: "⌘C" }]}>Right-click bay</ContextMenu>`,
    render: (lang) => (
      <div className="flex flex-col gap-2.5">
        <Menubar
          menus={[
            {
              id: "file",
              label: "Patch",
              items: [
                { id: "new", label: "New Patch", shortcut: "⌘N" },
                { id: "save", label: "Store Bank", shortcut: "⌘S" },
                { id: "sep", divider: true },
                { id: "reset", label: "Erase Slot", danger: true },
              ],
            },
            {
              id: "view",
              label: "Scope",
              items: [
                { id: "xy", label: "Lissajous X-Y" },
                { id: "grid", label: "Toggle Graticule" },
              ],
            },
          ]}
        />
        <ContextMenu
          items={[
            { id: "cal", label: "Calibrate Channel", shortcut: "C" },
            { id: "dup", label: "Duplicate Module", shortcut: "⌘D" },
            { id: "sep", divider: true },
            { id: "del", label: "Unplug & Remove", danger: true },
          ]}
        >
          <div className="dial-recessed border border-dashed border-[var(--dial-border-strong)] p-4 text-center font-mono text-xs text-[var(--dial-muted)]">
            {lang === "vi" ? "Nhấn chuột phải tại đây để mở ContextMenu" : "Right-click this rack bay for ContextMenu"}
          </div>
        </ContextMenu>
      </div>
    ),
  },
  {
    slug: "dropdown-menu",
    title: "DropdownMenu",
    type: "ui",
    category: "overlay-nav",
    descEn: "Contextual hardware command menu powered by @base-ui/react.",
    descVi: "Menu thả xuống chuẩn bàn phím trên nền @base-ui/react.",
    jsx: `<DropdownMenu><DropdownMenuTrigger render={<Button size="sm" />}>Actions</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Export JSON</DropdownMenuItem></DropdownMenuContent></DropdownMenu>`,
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="sm" variant="hardware" />}>
          Bus Actions ▾
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Snapshot Telemetry</DropdownMenuItem>
          <DropdownMenuItem>Export Calibration JSON</DropdownMenuItem>
          <DropdownMenuItem>Reset Peak Hold</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  {
    slug: "dialog",
    title: "Dialog",
    type: "ui",
    category: "overlay-nav",
    descEn: "Hardware inspection modal dialog built on @base-ui/react.",
    descVi: "Hộp thoại kiểm tra phần cứng xây dựng trên @base-ui/react.",
    jsx: `<Dialog><DialogTrigger render={<Button size="sm" />}>Open Dialog</DialogTrigger><DialogContent>...</DialogContent></Dialog>`,
    render: () => (
      <Dialog>
        <DialogTrigger render={<Button size="sm" variant="hardware" />}>
          Open Calibration Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>1V/Octave Calibration</DialogTitle>
            <DialogDescription>
              Verify voltage tracking across channels 1 through 4 before saving to EEPROM.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="primary" size="sm">Commit EEPROM</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    slug: "alert-dialog",
    title: "AlertDialog",
    type: "ui",
    category: "overlay-nav",
    descEn: "Critical hardware interlock confirmation dialog built on @base-ui/react.",
    descVi: "Hộp thoại xác nhận khóa an toàn phần cứng trên nền @base-ui/react.",
    jsx: `<AlertDialog><AlertDialogTrigger render={<Button variant="danger" size="sm" />}>Purge Bank</AlertDialogTrigger><AlertDialogContent>...</AlertDialogContent></AlertDialog>`,
    render: () => (
      <AlertDialog>
        <AlertDialogTrigger render={<Button size="sm" variant="danger" />}>
          Purge Preset Bank
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Confirm EEPROM Wipe?</AlertDialogTitle>
          <AlertDialogDescription>
            All 16 user patch slots will revert to factory defaults. This action cannot be undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button size="sm" variant="secondary" />}>
              Cancel
            </AlertDialogClose>
            <AlertDialogClose render={<Button size="sm" variant="danger" />}>
              Purge Bank
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  {
    slug: "drawer",
    title: "Drawer",
    type: "ui",
    category: "overlay-nav",
    descEn: "Slide-up bottom or right mechanical inspection drawer with machined grip handle.",
    descVi: "Ngăn kéo trượt cạnh dưới/phải có tay cầm rãnh cơ khí và phím ESC đóng.",
    jsx: `<Drawer title="Bus Diagnostics" trigger={<Button size="sm">Open Drawer</Button>}>...</Drawer>`,
    render: () => (
      <Drawer
        title="Signal Bus Diagnostics"
        description="Live rail telemetry and impedance check."
        trigger={<Button size="sm" variant="hardware">Open Bottom Drawer</Button>}
      >
        <div className="dial-screen p-4 text-xs">
          RAIL +12V: 12.04V · IMPEDANCE: 1.0 kΩ · TEMP: 38.2°C
        </div>
      </Drawer>
    ),
  },
  {
    slug: "sheet",
    title: "Sheet",
    type: "ui",
    category: "overlay-nav",
    descEn: "Slide-out side instrument drawer powered by @base-ui/react.",
    descVi: "Bảng trượt bên cạnh trên nền @base-ui/react.",
    jsx: `<Sheet><SheetTrigger render={<Button size="sm" />}>Inspect Sheet</SheetTrigger><SheetContent>...</SheetContent></Sheet>`,
    render: () => (
      <Sheet>
        <SheetTrigger render={<Button size="sm" variant="secondary" />}>
          Open Side Sheet
        </SheetTrigger>
        <SheetContent>
          <div className="mb-3 flex flex-col gap-1 pr-8">
            <SheetTitle className="font-[family-name:var(--dial-font-display)] text-lg font-bold text-[var(--dial-fg)]">
              Module Specification
            </SheetTitle>
            <SheetDescription className="text-xs text-[var(--dial-muted)]">
              Eurorack 3U · 12 HP · 65 mA draw
            </SheetDescription>
          </div>
          <div className="dial-screen mt-2 p-3 text-xs">
            ADC: 24-bit 96kHz · SNR: 112 dB
          </div>
        </SheetContent>
      </Sheet>
    ),
  },
  {
    slug: "popover",
    title: "Popover",
    type: "ui",
    category: "overlay-nav",
    descEn: "Floating calibration panel popover powered by @base-ui/react.",
    descVi: "Bảng thông số nổi Popover xây dựng trên @base-ui/react.",
    jsx: `<Popover><PopoverTrigger render={<Button size="sm" />}>Trim</PopoverTrigger><PopoverContent>Fine offset ±0.05V</PopoverContent></Popover>`,
    render: () => (
      <Popover>
        <PopoverTrigger render={<Button size="sm" variant="hardware" />}>
          Calibration Trim
        </PopoverTrigger>
        <PopoverContent className="w-64 text-xs">
          <div className="dial-etched mb-1">FINE OFFSET</div>
          <p className="text-[var(--dial-muted)]">
            Adjust DC offset in 1mV increments without leaving the main rack.
          </p>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    slug: "hover-card",
    title: "HoverCard",
    type: "ui",
    category: "overlay-nav",
    descEn: "Floating technical spec preview revealed on hover or keyboard focus.",
    descVi: "Thẻ thông số kỹ thuật xem trước khi rê chuột hoặc focus bàn phím.",
    jsx: `<HoverCard trigger={<Button size="sm">Hover Spec</Button>}>...</HoverCard>`,
    render: () => (
      <HoverCard
        trigger={
          <Button size="sm" variant="recessed">
            Hover Module DL-01
          </Button>
        }
      >
        <div className="dial-etched text-[var(--dial-accent)]">SPECIFICATION PREVIEW</div>
        <div className="mt-1 font-semibold text-[var(--dial-fg)]">DL-01 Vector Oscilloscope</div>
        <p className="mt-1 text-[var(--dial-muted)]">
          Dual-trace HiDPI Canvas beam with 10×8 technical graticule and XY Lissajous mode.
        </p>
      </HoverCard>
    ),
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    type: "ui",
    category: "overlay-nav",
    descEn: "Crisp technical specification tooltip powered by @base-ui/react.",
    descVi: "Chú thích thông số kỹ thuật sắc nét trên nền @base-ui/react.",
    jsx: `<Tooltip><TooltipTrigger render={<Button size="sm" />}>Hover me</TooltipTrigger><TooltipContent>Hold Shift for fine detent</TooltipContent></Tooltip>`,
    render: () => (
      <Tooltip>
        <TooltipTrigger render={<Button size="sm" variant="secondary" />}>
          Hover for Spec Hint
        </TooltipTrigger>
        <TooltipContent>Hold Shift while dragging for 0.1× fine control</TooltipContent>
      </Tooltip>
    ),
  },
  {
    slug: "toast",
    title: "Toast",
    type: "ui",
    category: "overlay-nav",
    descEn: "Annunciator toast notification queue with semantic tone LEDs and auto-dismiss.",
    descVi: "Thông báo nổi dạng bảng cảnh báo có đèn LED trạng thái và tự đóng.",
    jsx: `const { notify } = useDialToast();\nnotify({ title: "SYNCED", tone: "success" });`,
    render: () => <ToastLive />,
  },
  {
    slug: "scroll-area",
    title: "ScrollArea",
    type: "ui",
    category: "overlay-nav",
    descEn: "Machined hairline scrollbar container built on @base-ui/react.",
    descVi: "Khung cuộn có thanh trượt gia công mảnh trên nền @base-ui/react.",
    jsx: `<ScrollArea className="h-28">...</ScrollArea>`,
    render: () => (
      <ScrollArea className="dial-recessed h-28 p-2.5">
        <div className="flex flex-col gap-1.5 font-mono text-xs">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex justify-between border-b border-[var(--dial-border)] pb-1">
              <span>BUS-CH-0{i + 1}</span>
              <span className="text-[var(--dial-success)]">NOMINAL</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    ),
  },
  {
    slug: "resizable",
    title: "Resizable",
    type: "ui",
    category: "overlay-nav",
    wide: true,
    descEn: "Interactive machined rack partition with pointer-draggable anodized divider and keyboard steps.",
    descVi: "Vách ngăn rack kéo co giãn tỷ lệ thật bằng chuột hoặc phím mũi tên.",
    jsx: `<ResizableSplit defaultRatio={45} first={<div>Bay A</div>} second={<div>Bay B</div>} />`,
    render: () => (
      <ResizableSplit
        className="h-32"
        defaultRatio={45}
        first={
          <div className="flex h-full flex-col justify-between">
            <span className="dial-etched">BAY A · INPUT</span>
            <div className="dial-screen px-2.5 py-1.5 text-xs">48.0 kHz · STEREO</div>
          </div>
        }
        second={
          <div className="flex h-full flex-col justify-between">
            <span className="dial-etched">BAY B · ANALYZER</span>
            <div className="dial-screen px-2.5 py-1.5 text-xs">DRAG DIVIDER ← →</div>
          </div>
        }
      />
    ),
  },
];
