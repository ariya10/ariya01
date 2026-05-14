import { Palette, Type, Sparkles, Wand2, ImageIcon } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editor-store";
import StylingPanel from "@/components/editor/StylingPanel";

const tabs = [
  { id: "position" as const, label: "Position" },
  { id: "effects" as const, label: "Effects" },
  { id: "animate" as const, label: "Animate" },
  { id: "style" as const, label: "Style" },
  { id: "image" as const, label: "Image" },
];

export default function CanvaRightPanel() {
  const { rightPanelTab, setRightPanelTab } = useEditorStore();

  // Map Canva tabs to existing StylingPanel tabs where possible.
  // Canva screenshot uses Position / Effects / Animate / etc.
  // Our current app already has Colors/Fonts/Effects/Animations/Image.
  const map: Record<(typeof tabs)[number]["id"], string> = {
    position: "fonts",
    effects: "effects",
    animate: "animations",
    style: "colors",
    image: "image",
  };

  return (
    <div className="h-full flex flex-col bg-[#F7F7F7] border-l border-black/10">
      <div className="px-3 py-3 border-b border-black/10 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] font-black uppercase tracking-widest text-black/60">
              Inspector
            </div>
            <div className="text-[16px] font-black text-black">Design</div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-lg border-2 border-black/15 bg-white hover:bg-black/5 text-black font-black text-[12px]"
            onClick={() => {
              // placeholder; existing editor doesn't have a "reset" action here
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Canva tab row */}
      <div className="px-3 py-2 border-b border-black/10 bg-white">
        <div className="flex items-center gap-2 overflow-x-auto">
          {tabs.map((t) => {
            const target = map[t.id];
            const active = rightPanelTab === target;
            return (
              <button
                key={t.id}
                onClick={() => setRightPanelTab(target)}
                className={cn(
                  "flex items-center justify-center h-9 px-3 rounded-xl border-2 font-black text-[12px] whitespace-nowrap transition-colors",
                  active
                    ? "border-black bg-black text-white"
                    : "border-black/15 bg-white text-black/70 hover:bg-black/5"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reuse existing StylingPanel content for now */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          <StylingPanel />
        </div>
      </ScrollArea>
    </div>
  );
}
