import { create } from "zustand";
import type { CustomizationOptions, SectionInstance } from "@/lib/portfolio-templates";
import { getDefaultCustomization, THEME_PRESETS } from "@/lib/portfolio-templates";

interface EditorState {
  // Customization
  customization: CustomizationOptions & Record<string, any>; // Relax type to allow colors, fonts, etc.
  // UI
  fullscreenOpen: boolean;
  editMode: boolean;
  leftPanelTab: string;
  rightPanelTab: string;
  viewport: string;
  selectedThemeId: string;
  selectedLayoutId: string;
  themeSearch: string;
  themeCategory: string;
  // History
  history: CustomizationOptions[];
  historyIndex: number;
}

interface EditorActions {
  // Customization
  setSectionInstances: (instances: SectionInstance[]) => void;
  setProfileImage: (url: string | null) => void;
  setTheme: (id: string) => void;
  setLayout: (id: string) => void;
  setColors: (colors: any) => void;
  setFonts: (fonts: any) => void;
  setAnimation: (animation: any) => void;
  setVisualStyle: (visualStyle: any) => void;
  setImageShape: (shape: any) => void;
  setImageSize: (size: any) => void;
  moveSection: (oldIndex: number, newIndex: number) => void;
  toggleSectionVisibility: (id: string) => void;
  setSectionVariant: (section: string, variant: string) => void;

  // UI
  setFullscreenOpen: (open: boolean) => void;
  toggleEditMode: () => void;
  setEditMode: (on: boolean) => void;
  setLeftPanelTab: (tab: string) => void;
  setRightPanelTab: (tab: string) => void;
  setViewport: (viewport: string) => void;
  setThemeSearch: (search: string) => void;
  setThemeCategory: (category: string) => void;

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: (customization: CustomizationOptions) => void;
}

const MAX_HISTORY = 50;

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  // Initial state
  customization: getDefaultCustomization(),
  fullscreenOpen: false,
  editMode: false,
  leftPanelTab: "templates",
  rightPanelTab: "colors",
  viewport: "desktop",
  selectedThemeId: getDefaultCustomization().themeId,
  selectedLayoutId: "minimal",
  themeSearch: "",
  themeCategory: "all",
  history: [getDefaultCustomization()],
  historyIndex: 0,

  // Customization
  setSectionInstances: (sectionInstances) => {
    const c = { ...get().customization, sectionInstances };
    set({ customization: c });
    get().pushHistory(c);
  },
  setProfileImage: (url) => {
    const c = { ...get().customization, profileImage: url };
    set({ customization: c });
    get().pushHistory(c);
  },
  setTheme: (id) => {
    const theme = THEME_PRESETS.find(t => t.id === id) || THEME_PRESETS[0];
    const c = { 
      ...get().customization, 
      themeId: id,
      colors: { ...theme.defaultColors }
    };
    set({ selectedThemeId: id, customization: c });
    get().pushHistory(c);
  },
  setLayout: (id) => set({ selectedLayoutId: id }),
  setColors: (colors) => set((s) => ({ customization: { ...s.customization, colors } })),
  setFonts: (fonts) => set((s) => ({ customization: { ...s.customization, fonts } })),
  setAnimation: (animation) => set((s) => ({ customization: { ...s.customization, animation } })),
  setVisualStyle: (visualStyle) => set((s) => ({ customization: { ...s.customization, visualStyle } })),
  setImageShape: (imageShape) => set((s) => ({ customization: { ...s.customization, imageShape } })),
  setImageSize: (imageSize) => set((s) => ({ customization: { ...s.customization, imageSize } })),
  moveSection: (oldIndex, newIndex) => {
    const instances = [...get().customization.sectionInstances];
    const [moved] = instances.splice(oldIndex, 1);
    instances.splice(newIndex, 0, moved);
    get().setSectionInstances(instances);
  },
  toggleSectionVisibility: (id) => {
    const instances = get().customization.sectionInstances.map((s) => s.id === id ? { ...s, visible: !s.visible } : s);
    get().setSectionInstances(instances);
  },
  setSectionVariant: (section, variant) => {
    const c = { ...get().customization, sectionVariants: { ...get().customization.sectionVariants, [section]: variant } };
    set({ customization: c });
  },

  // UI
  setFullscreenOpen: (fullscreenOpen) => set({ fullscreenOpen }),
  toggleEditMode: () => set((s) => ({ editMode: !s.editMode })),
  setEditMode: (on) => set({ editMode: on }),
  setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
  setViewport: (viewport) => set({ viewport }),
  setThemeSearch: (search) => set({ themeSearch: search }),
  setThemeCategory: (category) => set({ themeCategory: category }),

  // History
  pushHistory: (customization) => {
    const { history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(customization);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      set({ customization: { ...history[newIndex] }, historyIndex: newIndex });
    }
  },
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      set({ customization: { ...history[newIndex] }, historyIndex: newIndex });
    }
  },
}));
