import { useMemo } from "react";
import { Layers as LayersIcon, Columns2, Layout, Sticker, Sparkles, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editor-store";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { SectionInstance } from "@/lib/portfolio-templates";
import { Eye, EyeOff, GripVertical, Search } from "lucide-react";

function SortableLayerRow({
  instance,
}: {
  instance: SectionInstance;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: instance.id });
  const toggleSectionVisibility = useEditorStore((s) => s.toggleSectionVisibility);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 0,
    opacity: isDragging ? 0.85 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-2 px-3 py-2 rounded-lg border transition-all",
        instance.visible
          ? "bg-white/5 border-white/10 hover:border-violet-500/30"
          : "bg-white/[0.02] border-white/5 opacity-60"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-200 touch-none"
        aria-label="Drag layer"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-bold text-slate-200 truncate">
          {instance.label || "Untitled"}
        </div>
      </div>

      <button
        onClick={() => toggleSectionVisibility(instance.id)}
        className="text-slate-500 hover:text-violet-300 transition-colors"
        aria-label={instance.visible ? "Hide layer" : "Show layer"}
      >
        {instance.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function CanvaLeftPanel() {
  const {
    customization,
    setLeftPanelTab,
    leftPanelTab,
    setSectionVariant,
    setLayout,
    viewport,
    setViewport,
    moveSection,
    selectedThemeId,
    setTheme,
  } = useEditorStore();

  const layers = useMemo(() => (customization.sectionInstances || []) as SectionInstance[], [customization.sectionInstances]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = layers.findIndex((s) => s.id === active.id);
    const newIndex = layers.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    moveSection(oldIndex, newIndex);
  };

  // Canva screenshot shows simple "Arrange" and "Layers" sections; this project already models layers.
  // We'll keep tabs: Arrange / Layers / Add.
  const tabs = [
    { id: "arrange", label: "Arrange", icon: <Columns2 className="w-3.5 h-3.5" /> },
    { id: "layers", label: "Layers", icon: <LayersIcon className="w-3.5 h-3.5" /> },
    { id: "add", label: "Add", icon: <Sticker className="w-3.5 h-3.5" /> },
  ] as const;

  return (
    <div className="h-full flex flex-col bg-[#F7F7F7] border-r border-black/10">
      {/* Header */}
      <div className="px-4 py-3 border-b border-black/10 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-10 h-10 rounded-xl border-2 border-black bg-white flex items-center justify-center font-black">
              ✦
            </span>
            <div className="leading-tight">
              <div className="text-[12px] font-black uppercase tracking-widest text-black/70">Builder</div>
              <div className="text-[14px] font-black text-black">Canvas</div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 border border-black/10 bg-white hover:bg-black/5 text-black"
            onClick={() => {
              // no lock state available in store; keep it as a UI-only placeholder
              // (can be wired later to a store action).
            }}
          >
            <span className="text-[12px] font-bold">⋯</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-3 py-2 border-b border-black/10 bg-white">
        <div className="grid grid-cols-3 gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setLeftPanelTab(t.id)}
              className={cn(
                "flex items-center justify-center gap-2 h-9 rounded-xl border-2 font-black text-[12px] transition-colors",
                leftPanelTab === t.id
                  ? "border-black bg-black text-white"
                  : "border-black/15 bg-white text-black/70 hover:bg-black/5"
              )}
            >
              {t.icon}
              <span className="hidden">{/* keep space */}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {leftPanelTab === "arrange" && (
            <div className="space-y-3">
              <div>
                <div className="text-[12px] font-black uppercase tracking-widest text-black/60 mb-2">Arrange</div>
                <div className="space-y-2">
                  <div className="text-[13px] font-bold text-black/80">
                    Drag layers in <span className="underline underline-offset-2">Layers</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button className="h-10 border-2 border-black bg-white hover:bg-black/5 text-black font-black" variant="outline">
                      <Layout className="w-4 h-4 mr-2" /> Tidy
                    </Button>
                    <Button className="h-10 border-2 border-black bg-white hover:bg-black/5 text-black font-black" variant="outline">
                      <Sparkles className="w-4 h-4 mr-2" /> Flip
                    </Button>
                  </div>
                  <div className="rounded-xl border-2 border-black/10 bg-white p-3">
                    <div className="text-[12px] font-bold">Viewport</div>
                    <div className="text-[11px] text-black/60 mt-1">Use existing editor viewport control</div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(["desktop", "tablet", "mobile"] as const).map((v) => (
                        <button
                          key={v}
                          onClick={() => setViewport(v)}
                          className={cn(
                            "h-9 rounded-lg border-2 font-black text-[11px] transition-colors",
                            viewport === v ? "border-black bg-black text-white" : "border-black/15 bg-white text-black/70 hover:bg-black/5"
                          )}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {leftPanelTab === "layers" && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <div className="text-[12px] font-black uppercase tracking-widest text-black/60">Layers</div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 border-2 border-black bg-white hover:bg-black/5 text-black font-black"
                    onClick={() => {
                      // no lock action in store; keep as placeholder
                    }}
                  >
                    Lock
                  </Button>
                </div>

                <div className="mt-2 relative">
                  <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-black/40" />
                  <input
                    className="w-full h-9 pl-8 pr-3 rounded-lg border-2 border-black/10 bg-white text-black font-bold text-[12px] outline-none focus:border-black"
                    placeholder="Search layers"
                    // no store-backed search; UI only
                  />
                </div>
              </div>

              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={layers.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2">
                    {layers.map((layer) => (
                      <SortableLayerRow key={layer.id} instance={layer} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              <div className="rounded-xl border-2 border-black/10 bg-white p-3">
                <div className="text-[12px] font-black uppercase tracking-widest text-black/60">Add</div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="h-10 border-2 border-black/20 bg-white hover:bg-black/5 text-black font-black"
                    onClick={() => setSectionVariant("skills", "default")}
                  >
                    Text
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 border-2 border-black/20 bg-white hover:bg-black/5 text-black font-black"
                    onClick={() => setSectionVariant("projects", "default")}
                  >
                    Image
                  </Button>
                </div>
              </div>
            </div>
          )}

          {leftPanelTab === "add" && (
            <div className="space-y-3">
              <div>
                <div className="text-[12px] font-black uppercase tracking-widest text-black/60 mb-2">Add</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Text", key: "skills", variant: "default" },
                    { label: "Heading", key: "experience", variant: "default" },
                    { label: "Image", key: "profile", variant: "default" },
                    { label: "Icon", key: "projects", variant: "default" },
                  ].map((x, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="h-12 border-2 border-black/15 bg-white hover:bg-black/5 text-black font-black"
                      onClick={() => {
                        if (x.key !== "profile") setSectionVariant(x.key, x.variant);
                      }}
                    >
                      {x.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border-2 border-black/10 bg-white p-3">
                <div className="text-[12px] font-black uppercase tracking-widest text-black/60">Templates</div>
                <div className="mt-2 text-[12px] font-bold text-black/80">Pick your theme in the editor tabs</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    className={cn(
                      "h-10 rounded-xl border-2 font-black text-[12px]",
                      selectedThemeId === "neo-brutalist" ? "border-black bg-black text-white" : "border-black/15 bg-white text-black/70 hover:bg-black/5"
                    )}
                    onClick={() => setTheme("neo-brutalist")}
                  >
                    Brutal
                  </button>
                  <button
                    className={cn(
                      "h-10 rounded-xl border-2 font-black text-[12px]",
                      selectedThemeId === "minimal-swiss" ? "border-black bg-black text-white" : "border-black/15 bg-white text-black/70 hover:bg-black/5"
                    )}
                    onClick={() => setTheme("minimal-swiss")}
                  >
                    Swiss
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
