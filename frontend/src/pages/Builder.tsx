import { useMemo, useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Maximize2,
  X,
  Pencil,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import PortfolioPreview, { FullscreenPreview } from "@/components/PortfolioPreview";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";
import { ThemeRegistry, type PortfolioData } from "@/lib/portfolio-templates";
import { generatePortfolioHTML } from "@/lib/template-renderer";
import CanvaLeftPanel from "@/components/editor/CanvaLeftPanel";
import CanvaRightPanel from "@/components/editor/CanvaRightPanel";

export default function BuilderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as {
    parsedData: any;
    enhancedData: any;
    fileName: string;
  } | null;

  const {
    customization,
    fullscreenOpen,
    editMode,
    historyIndex,
    history,
    undo,
    redo,
    setFullscreenOpen,
    toggleEditMode,
  } = useEditorStore();

  const initialPortfolioData: PortfolioData = useMemo(() => {
    if (!state) {
      return {
        name: "John Doe",
        title: "Software Engineer",
        email: "john@example.com",
        phone: "",
        location: "San Francisco, CA",
        linkedin: "",
        github: "",
        website: "",
        summary: "Passionate software engineer with experience in building web applications.",
        bio: "I'm a passionate software engineer who loves building products that make a difference.",
        skills: ["JavaScript", "React", "Node.js", "Python"],
        experience: [{ company: "Tech Corp", role: "Software Engineer", duration: "2022 - Present", description: "Building scalable web applications", highlights: ["Led team of 5 engineers", "Improved performance by 40%"] }],
        education: [{ institution: "University of Technology", degree: "B.S. Computer Science", duration: "2018 - 2022", gpa: "3.8", highlights: ["Dean's List"] }],
        projects: [{ name: "Portfolio Builder", description: "AI-powered portfolio generator", technologies: ["React", "AI"], link: "" }],
        certifications: [],
        languages: ["English"],
        interests: ["Open Source"],
        profileImage: null,
      };
    }

    const { parsedData, enhancedData } = state;
    return {
      name: parsedData.name || "Your Name",
      title: parsedData.title || "Professional",
      email: parsedData.email || "",
      phone: parsedData.phone || "",
      location: parsedData.location || "",
      linkedin: parsedData.linkedin || "",
      github: parsedData.github || "",
      website: parsedData.website || "",
      summary: enhancedData?.enhanced_summary || parsedData.summary || "",
      bio: enhancedData?.enhanced_bio || parsedData.summary || "",
      skills: parsedData.skills || [],
      experience: (parsedData.experience || []).map((exp: any, i: number) => ({
        company: exp.company || "",
        role: enhancedData?.enhanced_experience?.[i]?.role || exp.role || "",
        duration: exp.duration || "",
        description: enhancedData?.enhanced_experience?.[i]?.enhanced_description || exp.description || "",
        highlights: exp.highlights || [],
      })),
      education: (parsedData.education || []).map((edu: any) => ({
        institution: edu.institution || "",
        degree: edu.degree || "",
        duration: edu.duration || "",
        gpa: edu.gpa || "",
        highlights: edu.highlights || [],
      })),
      projects: (parsedData.projects || []).map((proj: any, i: number) => ({
        name: proj.name || "",
        description: enhancedData?.enhanced_projects?.[i]?.enhanced_description || proj.description || "",
        technologies: enhancedData?.enhanced_projects?.[i]?.technologies || proj.technologies || [],
        link: proj.link || "",
      })),
      certifications: parsedData.certifications || [],
      languages: parsedData.languages || [],
      interests: parsedData.interests || [],
      profileImage: null,
    };
  }, [state]);

  const [portfolioData, setPortfolioData] = useState<PortfolioData>(initialPortfolioData);

  useEffect(() => { setPortfolioData(initialPortfolioData); }, [initialPortfolioData]);

  const handleFieldUpdate = useCallback((field: string, value: string) => {
    setPortfolioData((prev: any) => {
      const segments = field.split(".");
      const clone = { ...prev };
      let cursor = clone;
      for (let i = 0; i < segments.length - 1; i++) {
        const key = segments[i];
        cursor[key] = Array.isArray(cursor[key]) ? [...cursor[key]] : { ...cursor[key] };
        cursor = cursor[key];
      }
      cursor[segments[segments.length - 1]] = value;
      return clone;
    });
  }, []);

  const handleChangeImage = useCallback((field: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          const base64 = event.target.result;
          setPortfolioData((prev: any) => ({ ...prev, [field]: base64 }));
          toast.success("Image updated successfully!");
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }, []);

  const handlePublish = useCallback((format: 'json' | 'pdf' | 'html' = 'json') => {
    if (format === 'html' && customization.themeId === 'professional-minimal') {
       // Legacy static HTML export only supported for the original minimal template
       const html = generatePortfolioHTML(portfolioData, customization);
       const blob = new Blob([html], { type: "text/html" });
       const url = URL.createObjectURL(blob);
       const a = document.createElement("a");
       a.href = url;
       a.download = `${portfolioData.name.replace(/\s+/g, "_")}_Portfolio.html`;
       a.click();
       toast.success("Portfolio exported as static HTML!");
       return;
    }

    if (format === 'json') {
      const exportData = {
        portfolioData,
        customization
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${portfolioData.name.replace(/\s+/g, "_")}_Portfolio.json`;
      a.click();
      toast.success("Portfolio Data exported successfully!");
    } else if (format === 'pdf') {
      window.print();
      toast.success("Preparing PDF print dialogue...");
    } else {
      toast.info(`Format ${format} is not fully supported for this template.`);
    }
  }, [portfolioData, customization]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Build merged customization with latest profileImage so it persists across template switches
  const mergedCustomization = useMemo(() => ({
    ...customization,
    profileImage: portfolioData.profileImage ?? customization.profileImage ?? null,
  }), [customization, portfolioData.profileImage]);

  const selectedThemeName = useMemo(() => {
    const theme = ThemeRegistry.getById(customization.themeId);
    return theme ? theme.name : "Unknown Template";
  }, [customization.themeId]);

  return (
    <div className="h-screen flex flex-col bg-[#F7F7F7] text-slate-900">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-black/10 bg-white/80 backdrop-blur z-50">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white h-8 px-2" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="font-bold text-xs uppercase tracking-widest">Back</span>
          </Button>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Editing Draft</span>
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6">
           <div className="flex flex-col items-center">
              <span className="text-[9px] font-black text-violet-500 uppercase tracking-widest">Template</span>
              <span className="text-sm font-bold text-white tracking-tight">{selectedThemeName}</span>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 p-1 rounded-lg border border-white/5 mr-2">
             <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} className="h-7 w-7 text-slate-400 disabled:opacity-20"><Undo2 className="w-3.5 h-3.5"/></Button>
             <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} className="h-7 w-7 text-slate-400 disabled:opacity-20"><Redo2 className="w-3.5 h-3.5"/></Button>
          </div>
          <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-lg border border-white/5">
            <Button variant="ghost" size="sm" onClick={() => handlePublish('pdf')} className="h-8 text-[11px] font-bold text-slate-300 hover:text-white">Print / PDF</Button>
            <div className="w-[1px] h-4 bg-white/10" />
            <Button variant="ghost" size="sm" onClick={() => handlePublish('json')} className="h-8 text-[11px] font-bold text-slate-300 hover:text-white">Export Data (JSON)</Button>
          </div>
          <Button onClick={() => handlePublish('json')} className="bg-violet-600 hover:bg-violet-500 text-white font-bold gap-2 shadow-lg shadow-violet-600/20 px-6 h-8 text-xs">
            <Globe className="w-3.5 h-3.5" />
            Export Data
          </Button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar (Canva style) */}
        <aside className="w-72 md:w-80 border-r border-black/10 bg-[#F7F7F7] flex flex-col builder-sidebar overflow-y-auto" data-lenis-prevent>
          <CanvaLeftPanel />
        </aside>

        {/* Canvas */}
        <main className="flex-1 bg-[#020205] relative flex flex-col min-h-0">
          <div className="flex items-center justify-center px-6 py-2 bg-white border-b border-black/10 gap-3 builder-controls">
            <Button variant="ghost" size="sm" className={cn("h-7 text-[10px] font-bold uppercase tracking-widest", editMode ? "bg-violet-500/20 text-violet-400" : "text-slate-500")} onClick={toggleEditMode}>
               <Pencil className="w-3 h-3 mr-1.5" /> {editMode ? "Editing" : "Edit Preview"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 active:bg-white/10 border border-white/10"
              onClick={() => setFullscreenOpen(true)}
              aria-label="Open fullscreen preview"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto" data-lenis-prevent>
            <PortfolioPreview 
              data={portfolioData} 
              customization={mergedCustomization}
              editMode={editMode}
              onFieldUpdate={handleFieldUpdate} 
              onChangeImage={(field) => handleChangeImage(field)}
            />
          </div>
        </main>

        {/* Right Sidebar (Canva style) */}
        <aside className="w-72 md:w-80 border-l border-black/10 bg-[#F7F7F7] flex flex-col builder-sidebar overflow-y-auto" data-lenis-prevent>
          <CanvaRightPanel />
        </aside>
      </div>

      {/* Fullscreen Overlay — renders the actual React template, not a static iframe */}
      {fullscreenOpen && (
        <FullscreenPreview
          data={portfolioData}
          customization={mergedCustomization}
          onClose={() => setFullscreenOpen(false)}
        />
      )}
    </div>
  );
}
